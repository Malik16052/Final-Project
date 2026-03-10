using FluentValidation;
using RTXP.Application.DTOs.News;

namespace RTXP.Application.Validators.News;

public class UpdateNewsRequestValidator : AbstractValidator<UpdateNewsRequest>
{
    public UpdateNewsRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Title is required")
            .MinimumLength(5).WithMessage("Title must be at least 5 characters")
            .MaximumLength(250).WithMessage("Title cannot exceed 250 characters");

        RuleFor(x => x.Content)
            .NotEmpty().WithMessage("Content is required")
            .MinimumLength(20).WithMessage("Content must be at least 20 characters")
            .MaximumLength(50000).WithMessage("Content cannot exceed 50000 characters");

        RuleFor(x => x.Excerpt)
            .MaximumLength(500).WithMessage("Excerpt cannot exceed 500 characters")
            .When(x => x.Excerpt != null);

        RuleFor(x => x.CoverImageUrl)
            .MaximumLength(1000).WithMessage("Cover image URL cannot exceed 1000 characters")
            .Must(BeValidUrl).WithMessage("Cover image URL must be a valid URL")
            .When(x => !string.IsNullOrWhiteSpace(x.CoverImageUrl));

        RuleFor(x => x.CategoryId)
            .NotEmpty().WithMessage("Category is required");

        RuleFor(x => x.MediaIds)
            .Must(x => x == null || x.Count <= 50)
            .WithMessage("Maximum 50 media files can be attached");
    }

    private bool BeValidUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return true;
        
        return Uri.TryCreate(url, UriKind.Absolute, out _);
    }
}

