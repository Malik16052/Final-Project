using Amazon;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace RTXP.Infrastructure.Storage;

public sealed class S3StorageService : IS3StorageService
{
    private readonly AwsSettings _aws;
    private readonly IAmazonS3 _s3;

    public S3StorageService(IOptions<AwsSettings> awsOptions)
    {
        _aws = awsOptions.Value;

        var cfg = new AmazonS3Config
        {
            RegionEndpoint = RegionEndpoint.GetBySystemName(_aws.Region)
        };

        _s3 = new AmazonS3Client(_aws.AccessKey, _aws.SecretKey, cfg);
    }

    public async Task<(string Key, string Url)> UploadAsync(IFormFile file, string folder, CancellationToken ct = default)
    {
        if (file.Length == 0)
            throw new InvalidOperationException("Empty file.");

        // Təhlükəsizlik: content-type yoxla
        var allowed = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "image/png","image/jpeg","image/webp","application/pdf","video/mp4"
        };
        if (!allowed.Contains(file.ContentType))
            throw new InvalidOperationException($"File type not allowed: {file.ContentType}");

        var ext = Path.GetExtension(file.FileName);
        var safeFolder = folder.Trim('/');

        var key = $"{safeFolder}/{DateTime.UtcNow:yyyy/MM}/{Guid.NewGuid():N}{ext}";

        await using var stream = file.OpenReadStream();

        var put = new PutObjectRequest
        {
            BucketName = _aws.BucketName,
            Key = key,
            InputStream = stream,
            ContentType = file.ContentType,
            // Private saxlayırıq (default)
            CannedACL = S3CannedACL.Private
        };

        await _s3.PutObjectAsync(put, ct);

        var url = $"https://{_aws.BucketName}.s3.{_aws.Region}.amazonaws.com/{key}";
        return (key, url);
    }

    public async Task DeleteAsync(string key, CancellationToken ct = default)
    {
        var req = new DeleteObjectRequest
        {
            BucketName = _aws.BucketName,
            Key = key
        };

        await _s3.DeleteObjectAsync(req, ct);
    }
}






