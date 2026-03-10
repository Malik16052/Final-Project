using System;
using FluentValidation;
using RTXP.Application.DTOs.Users;

namespace RTXP.Application.Validators.Users;

public class UpdateMeRequestValidator : AbstractValidator<UpdateMeRequest>
{
    public UpdateMeRequestValidator()
    {
        RuleFor(x => x.FullName)
            .MinimumLength(3).WithMessage("Full name must be at least 3 characters")
            .MaximumLength(200).WithMessage("Full name cannot exceed 200 characters")
            .Matches(@"^[a-zA-ZəƏıİöÖüÜçÇşŞğĞ\s]+$")
            .WithMessage("Full name can only contain letters and spaces")
            .When(x => !string.IsNullOrWhiteSpace(x.FullName));

        RuleFor(x => x.AvatarUrl)
            .MaximumLength(5000).WithMessage("Avatar URL cannot exceed 5000 characters")
            .Must(url => string.IsNullOrWhiteSpace(url) ||
                Uri.TryCreate(url, UriKind.Absolute, out _) ||
                url.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
            .WithMessage("Avatar URL must be a valid URL or data URI")
            .When(x => !string.IsNullOrWhiteSpace(x.AvatarUrl));

        RuleFor(x => x.Bio)
            .MaximumLength(1000).WithMessage("Bio cannot exceed 1000 characters")
            .When(x => !string.IsNullOrWhiteSpace(x.Bio));
    }
}

