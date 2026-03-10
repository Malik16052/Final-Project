using FluentValidation;
using RTXP.Application.DTOs.Lessons;

namespace RTXP.Application.Validators.Lessons;

public class UpdateLessonRequestValidator : AbstractValidator<UpdateLessonRequest>
{
    public UpdateLessonRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Lesson title is required")
            .MinimumLength(5).WithMessage("Lesson title must be at least 5 characters")
            .MaximumLength(250).WithMessage("Lesson title cannot exceed 250 characters");

        RuleFor(x => x.Content)
            .NotEmpty().WithMessage("Lesson content is required")
            .MinimumLength(100).WithMessage("Lesson content must be at least 100 characters")
            .MaximumLength(100000).WithMessage("Lesson content cannot exceed 100000 characters");

        RuleFor(x => x.Excerpt)
            .MaximumLength(500).WithMessage("Excerpt cannot exceed 500 characters")
            .When(x => x.Excerpt != null);

        RuleFor(x => x.CoverImageUrl)
            .MaximumLength(1000).WithMessage("Cover image URL cannot exceed 1000 characters")
            .Must(BeValidUrl).WithMessage("Cover image URL must be a valid URL")
            .When(x => !string.IsNullOrWhiteSpace(x.CoverImageUrl));

        RuleFor(x => x.MediaIds)
            .Must(x => x == null || x.Count <= 100)
            .WithMessage("Maximum 100 media files can be attached to a lesson");
    }

    private bool BeValidUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return true;
        
        return Uri.TryCreate(url, UriKind.Absolute, out _);
    }
}

