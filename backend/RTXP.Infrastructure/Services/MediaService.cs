using Amazon;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using Amazon.S3.Transfer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Media;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;
using RTXP.Infrastructure.Persistence.Configuration;

namespace RTXP.Infrastructure.Services;

public class MediaService : IMediaService
{
    private readonly AppDbContext _context;
    private readonly IAmazonS3 _s3Client;
    private readonly AwsS3Settings _awsSettings;
    private readonly AWSCredentials _credentials;

    public MediaService(
        AppDbContext context,
        IAmazonS3? s3Client,
        IOptions<AwsS3Settings> awsSettings)
    {
        _context = context;
        _awsSettings = awsSettings.Value;

        if (s3Client == null)
        {
            throw new InvalidOperationException(
                "AWS S3 client is not configured. Please check your AWS settings in appsettings.json");
        }

        if (string.IsNullOrWhiteSpace(_awsSettings.BucketName) ||
            string.IsNullOrWhiteSpace(_awsSettings.AccessKey) ||
            string.IsNullOrWhiteSpace(_awsSettings.SecretKey))
        {
            throw new InvalidOperationException(
                "AWS S3 settings are not properly configured. Please check your appsettings.json");
        }

        _credentials = new BasicAWSCredentials(_awsSettings.AccessKey, _awsSettings.SecretKey);
        _s3Client = s3Client;
    }

    public async Task<UploadMediaResponse> UploadAsync(Stream fileStream, UploadMediaRequest request, Guid userId)
    {
        // Generate unique filename
        var fileExtension = Path.GetExtension(request.FileName);
        var s3Key = $"media/{Guid.NewGuid()}{fileExtension}";

        // Copy stream to MemoryStream to allow retry on PermanentRedirect
        MemoryStream? memoryStream = null;
        Stream streamToUse = fileStream;

        try
        {
            // Always copy to MemoryStream to ensure we can retry if needed
            memoryStream = new MemoryStream();
            await fileStream.CopyToAsync(memoryStream);
            memoryStream.Position = 0;
            streamToUse = memoryStream;

            try
            {
                await UploadToS3Async(streamToUse, request, s3Key, _s3Client);

                // Use configured region for URL generation
                var region = _s3Client.Config.RegionEndpoint?.SystemName ?? _awsSettings.Region;

                string s3Url = region == "us-east-1"
                    ? $"https://{_awsSettings.BucketName}.s3.amazonaws.com/{s3Key}"
                    : $"https://{_awsSettings.BucketName}.s3.{region}.amazonaws.com/{s3Key}";

                // Determine media type
                var mediaType = DetermineMediaType(request.ContentType);

                // Save to database
                var media = new Media
                {
                    Id = Guid.NewGuid(),
                    Url = s3Url, // Store direct S3 URL in DB for presigned URL generation
                    Type = mediaType,
                    MimeType = request.ContentType,
                    SizeBytes = request.Size,
                    OriginalFileName = request.FileName,
                    UploadedByUserId = userId,
                    CreatedAt = DateTimeOffset.UtcNow
                };

                _context.Media.Add(media);
                await _context.SaveChangesAsync();

                // Return proxy URL instead of direct S3 URL for private bucket
                var proxyUrl = $"/api/media/{media.Id}/serve";
                return new UploadMediaResponse(media.Id, proxyUrl);
            }
            catch (AmazonS3Exception ex) when (ex.ErrorCode == "PermanentRedirect" || ex.StatusCode == System.Net.HttpStatusCode.MovedPermanently)
            {
                // Retry with configured region (should be eu-north-1)
                string correctRegion = _awsSettings.Region ?? "eu-north-1";

                streamToUse.Position = 0;
                using var redirectedClient = CreateS3Client(correctRegion);
                await UploadToS3Async(streamToUse, request, s3Key, redirectedClient);

                string s3Url = correctRegion == "us-east-1"
                    ? $"https://{_awsSettings.BucketName}.s3.amazonaws.com/{s3Key}"
                    : $"https://{_awsSettings.BucketName}.s3.{correctRegion}.amazonaws.com/{s3Key}";

                var mediaType = DetermineMediaType(request.ContentType);

                var media = new Media
                {
                    Id = Guid.NewGuid(),
                    Url = s3Url, // Store direct S3 URL in DB for presigned URL generation
                    Type = mediaType,
                    MimeType = request.ContentType,
                    SizeBytes = request.Size,
                    OriginalFileName = request.FileName,
                    UploadedByUserId = userId,
                    CreatedAt = DateTimeOffset.UtcNow
                };

                _context.Media.Add(media);
                await _context.SaveChangesAsync();

                // Return proxy URL instead of direct S3 URL for private bucket
                var proxyUrl = $"/api/media/{media.Id}/serve";
                return new UploadMediaResponse(media.Id, proxyUrl);
            }
        }
        catch (AmazonS3Exception ex)
        {
            throw new Exception($"AWS S3 error: {ex.Message}. ErrorCode: {ex.ErrorCode}, StatusCode: {ex.StatusCode}", ex);
        }
        catch (Exception ex)
        {
            throw new Exception($"Failed to upload media: {ex.Message}", ex);
        }
        finally
        {
            if (memoryStream != null)
            {
                await memoryStream.DisposeAsync();
            }
        }
    }

    private async Task<string> GetBucketRegionAsync()
    {
        // Trust configured region first (user knows it's eu-north-1)
        var configuredRegion = _awsSettings.Region ?? "eu-north-1";

        try
        {
            // Optionally verify by detecting bucket location
            using var probeClient = new AmazonS3Client(_credentials, RegionEndpoint.USEast1);
            var locationResponse = await probeClient.GetBucketLocationAsync(new GetBucketLocationRequest
            {
                BucketName = _awsSettings.BucketName
            });

            var location = locationResponse.Location;

            // If location is a specific region name (not constraint), use it
            // Otherwise, trust the configured region
            if (!string.IsNullOrEmpty(location) &&
                location != "EU" &&
                location != "US" &&
                !string.IsNullOrWhiteSpace(location))
            {
                // Location is a specific region like "eu-north-1"
                return location;
            }

            // If location is "EU" or "US" constraint, or empty, use configured region
            return configuredRegion;
        }
        catch
        {
            // If detection fails, use configured region
            return configuredRegion;
        }
    }

    public async Task<bool> DeleteAsync(Guid mediaId)
    {
        var media = await _context.Media.FindAsync(mediaId);
        if (media == null)
            return false;

        try
        {
            // Extract S3 key from URL
            var s3Key = ExtractS3KeyFromUrl(media.Url);

            // Delete from S3
            var deleteRequest = new DeleteObjectRequest
            {
                BucketName = _awsSettings.BucketName,
                Key = s3Key
            };

            try
            {
                await _s3Client.DeleteObjectAsync(deleteRequest);
            }
            catch (AmazonS3Exception ex) when (IsPermanentRedirect(ex, out var region))
            {
                using var redirectedClient = CreateS3Client(region);
                await redirectedClient.DeleteObjectAsync(deleteRequest);
            }

            // Delete from database
            _context.Media.Remove(media);
            await _context.SaveChangesAsync();

            return true;
        }
        catch (Exception ex)
        {
            throw new Exception($"Failed to delete media: {ex.Message}", ex);
        }
    }

    public async Task<MediaResponse?> GetByIdAsync(Guid mediaId)
    {
        var media = await _context.Media
            .AsNoTracking()
            .FirstOrDefaultAsync(m => m.Id == mediaId);

        if (media == null)
            return null;

        // Return proxy URL instead of direct S3 URL for private objects
        // Use relative URL - frontend will handle it with helper function or API base URL
        var proxyUrl = $"/api/media/{media.Id}/serve";

        return new MediaResponse
        {
            Id = media.Id,
            Url = proxyUrl, // Use proxy URL instead of direct S3 URL
            Type = media.Type,
            MimeType = media.MimeType,
            SizeBytes = media.SizeBytes,
            OriginalFileName = media.OriginalFileName,
            CreatedAt = media.CreatedAt
        };
    }

    public async Task<string> GetPresignedUrlAsync(string s3Key, int expirationMinutes = 60)
    {
        try
        {
            // Get media from database to retrieve Content-Type
            // S3 key format: media/{guid}.{ext}
            var media = await _context.Media
                .AsNoTracking()
                .FirstOrDefaultAsync(m => m.Url.Contains(s3Key) || m.Url.EndsWith(s3Key));

            var request = new GetPreSignedUrlRequest
            {
                BucketName = _awsSettings.BucketName,
                Key = s3Key,
                Expires = DateTime.UtcNow.AddMinutes(expirationMinutes),
                Verb = HttpVerb.GET
            };

            // Set Content-Type if available (important for browser rendering)
            if (media != null && !string.IsNullOrWhiteSpace(media.MimeType))
            {
                request.ResponseHeaderOverrides = new ResponseHeaderOverrides
                {
                    ContentType = media.MimeType
                };
            }

            return await Task.FromResult(_s3Client.GetPreSignedURL(request));
        }
        catch (Exception ex)
        {
            throw new Exception($"Failed to generate presigned URL: {ex.Message}", ex);
        }
    }

    public async Task<string> GetPresignedUrlByMediaIdAsync(Guid mediaId, int expirationMinutes = 60)
    {
        var media = await _context.Media
            .AsNoTracking()
            .FirstOrDefaultAsync(m => m.Id == mediaId);

        if (media == null)
            throw new Exception($"Media with ID {mediaId} not found");

        // Extract S3 key from original S3 URL stored in database
        var uri = new Uri(media.Url);
        var s3Key = uri.AbsolutePath.TrimStart('/');

        var request = new GetPreSignedUrlRequest
        {
            BucketName = _awsSettings.BucketName,
            Key = s3Key,
            Expires = DateTime.UtcNow.AddMinutes(expirationMinutes),
            Verb = HttpVerb.GET
        };

        // Set Content-Type for proper browser rendering
        if (!string.IsNullOrWhiteSpace(media.MimeType))
        {
            request.ResponseHeaderOverrides = new ResponseHeaderOverrides
            {
                ContentType = media.MimeType
            };
        }

        return await Task.FromResult(_s3Client.GetPreSignedURL(request));
    }

    private MediaType DetermineMediaType(string contentType)
    {
        return contentType.ToLower() switch
        {
            var ct when ct.StartsWith("image/") => MediaType.Image,
            var ct when ct.StartsWith("video/") => MediaType.Video,
            var ct when ct.StartsWith("audio/") => MediaType.Audio,
            "application/pdf" => MediaType.Pdf,
            "application/msword" => MediaType.Other, // .doc
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document" => MediaType.Other, // .docx
            _ => MediaType.Other
        };
    }

    private string ExtractS3KeyFromUrl(string url)
    {
        // Extract key from S3 URL
        // Example: https://bucket.s3.region.amazonaws.com/media/file.jpg -> media/file.jpg
        var uri = new Uri(url);
        return uri.AbsolutePath.TrimStart('/');
    }

    private async Task UploadToS3Async(Stream fileStream, UploadMediaRequest request, string s3Key, IAmazonS3 client)
    {
        var uploadRequest = new TransferUtilityUploadRequest
        {
            InputStream = fileStream,
            Key = s3Key,
            BucketName = _awsSettings.BucketName,
            ContentType = request.ContentType,
            CannedACL = S3CannedACL.Private
        };

        var transferUtility = new TransferUtility(client);
        await transferUtility.UploadAsync(uploadRequest);
    }

    private AmazonS3Client CreateS3Client(string region)
    {
        var s3Config = new AmazonS3Config
        {
            RegionEndpoint = RegionEndpoint.GetBySystemName(region),
            ForcePathStyle = false,
            UseHttp = false
        };

        return new AmazonS3Client(_credentials, s3Config);
    }

    private static bool IsPermanentRedirect(AmazonS3Exception ex, out string region)
    {
        // AmazonS3Exception does not expose ResponseHeaders.
        // The correct region is often provided in the ex.Message for PermanentRedirect errors.
        // Try to extract the region from the message as a fallback.
        region = string.Empty;

        if ((ex.ErrorCode == "PermanentRedirect" ||
             ex.StatusCode == System.Net.HttpStatusCode.MovedPermanently) &&
            !string.IsNullOrWhiteSpace(ex.Message))
        {
            // Try to extract region from the message, e.g. "...region 'eu-west-1'..."
            var marker = "region '";
            var idx = ex.Message.IndexOf(marker, StringComparison.OrdinalIgnoreCase);
            if (idx >= 0)
            {
                var start = idx + marker.Length;
                var end = ex.Message.IndexOf('\'', start);
                if (end > start)
                {
                    region = ex.Message.Substring(start, end - start);
                }
            }
        }

        return (ex.ErrorCode == "PermanentRedirect" ||
                ex.StatusCode == System.Net.HttpStatusCode.MovedPermanently)
               && !string.IsNullOrWhiteSpace(region);
    }
}

