using FluentValidation;
using RTXP.Application.DTOs.Users;

namespace RTXP.Application.Validators.Users;

public class ChangePasswordRequestValidator : AbstractValidator<ChangePasswordRequest>
{
    public ChangePasswordRequestValidator()
    {
        RuleFor(x => x.CurrentPassword)
            .NotEmpty()
            .WithMessage("Cari şifrə boş ola bilməz");

        RuleFor(x => x.NewPassword)
            .NotEmpty()
            .MinimumLength(8)
            .WithMessage("Yeni şifrə minimum 8 simvol olmalıdır")
            .MaximumLength(100)
            .WithMessage("Yeni şifrə maksimum 100 simvol ola bilər")
            .Matches(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)")
            .WithMessage("Yeni şifrə ən azı bir kiçik hərf, bir böyük hərf və bir rəqəm ehtiva etməlidir");

        RuleFor(x => x.NewPassword)
            .NotEqual(x => x.CurrentPassword)
            .WithMessage("Yeni şifrə cari şifrədən fərqli olmalıdır");
    }
}

