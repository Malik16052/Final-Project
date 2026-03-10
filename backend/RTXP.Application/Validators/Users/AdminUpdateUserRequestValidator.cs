using FluentValidation;
using RTXP.Application.DTOs.Users;

namespace RTXP.Application.Validators.Users;

public class AdminUpdateUserRequestValidator : AbstractValidator<AdminUpdateUserRequest>
{
    public AdminUpdateUserRequestValidator()
    {
        RuleFor(x => x.FullName)
            .MinimumLength(3).WithMessage("Full name must be at least 3 characters")
            .MaximumLength(200).WithMessage("Full name cannot exceed 200 characters")
            .Matches(@"^[a-zA-ZəƏıİöÖüÜçÇşŞğĞ\s]+$")
            .WithMessage("Full name can only contain letters and spaces")
            .When(x => !string.IsNullOrWhiteSpace(x.FullName));

        // IsBlocked və Role optional-dır, əlavə validation lazım deyil
        // Amma istəsəniz əlavə business logic əlavə edə bilərsiniz
    }
}

