using FluentValidation;
using RTXP.Application.DTOs.Users;

namespace RTXP.Application.Validators.Users;

public class ChangeEmailRequestValidator : AbstractValidator<ChangeEmailRequest>
{
    public ChangeEmailRequestValidator()
    {
        RuleFor(x => x.NewEmail)
            .NotEmpty().WithMessage("New email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MaximumLength(200).WithMessage("Email cannot exceed 200 characters");

        RuleFor(x => x.CurrentPassword)
            .NotEmpty().WithMessage("Current password is required for email change");
    }
}

