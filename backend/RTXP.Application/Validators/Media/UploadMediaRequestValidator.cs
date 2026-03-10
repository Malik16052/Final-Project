using FluentValidation;
using RTXP.Application.DTOs.Media;

namespace RTXP.Application.Validators.Media;

public class UploadMediaRequestValidator : AbstractValidator<UploadMediaRequest>
{
    private static readonly string[] AllowedImageTypes = 
    { 
        "image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp" 
    };
    
    private static readonly string[] AllowedVideoTypes = 
    { 
        "video/mp4", "video/mpeg", "video/quicktime", "video/webm" 
    };
    
    private static readonly string[] AllowedAudioTypes = 
    { 
        "audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg" 
    };
    
    private static readonly string[] AllowedDocumentTypes = 
    { 
        "application/pdf",
        "application/msword", // .doc
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" // .docx
    };

    private static readonly string[] AllAllowedTypes = AllowedImageTypes
        .Concat(AllowedVideoTypes)
        .Concat(AllowedAudioTypes)
        .Concat(AllowedDocumentTypes)
        .ToArray();

    public UploadMediaRequestValidator()
    {
        RuleFor(x => x.FileName)
            .NotEmpty().WithMessage("File name is required")
            .MaximumLength(500).WithMessage("File name cannot exceed 500 characters")
            .Must(BeValidFileName).WithMessage("File name contains invalid characters");

        RuleFor(x => x.ContentType)
            .NotEmpty().WithMessage("Content type is required")
            .Must(BeAllowedContentType).WithMessage($"File type not allowed. Allowed types: images, videos, audio, PDF, DOC, DOCX");

        RuleFor(x => x.Size)
            .GreaterThan(0).WithMessage("File size must be greater than 0")
            .LessThanOrEqualTo(100 * 1024 * 1024).WithMessage("File size cannot exceed 100MB");

        // Əlavə validation-lar content type-a görə
        When(x => AllowedImageTypes.Contains(x.ContentType.ToLower()), () =>
        {
            RuleFor(x => x.Size)
                .LessThanOrEqualTo(10 * 1024 * 1024).WithMessage("Image size cannot exceed 10MB");
        });

        When(x => AllowedVideoTypes.Contains(x.ContentType.ToLower()), () =>
        {
            RuleFor(x => x.Size)
                .LessThanOrEqualTo(100 * 1024 * 1024).WithMessage("Video size cannot exceed 100MB");
        });

        When(x => AllowedAudioTypes.Contains(x.ContentType.ToLower()), () =>
        {
            RuleFor(x => x.Size)
                .LessThanOrEqualTo(20 * 1024 * 1024).WithMessage("Audio size cannot exceed 20MB");
        });

        When(x => AllowedDocumentTypes.Contains(x.ContentType.ToLower()), () =>
        {
            RuleFor(x => x.Size)
                .LessThanOrEqualTo(10 * 1024 * 1024).WithMessage("Document size cannot exceed 10MB");
        });
    }

    private bool BeValidFileName(string fileName)
    {
        if (string.IsNullOrWhiteSpace(fileName))
            return false;

        // Qadağan edilmiş simvollar
        char[] invalidChars = Path.GetInvalidFileNameChars();
        return !fileName.Any(c => invalidChars.Contains(c));
    }

    private bool BeAllowedContentType(string contentType)
    {
        return AllAllowedTypes.Contains(contentType.ToLower());
    }
}

