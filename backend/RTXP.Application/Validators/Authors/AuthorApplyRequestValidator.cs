using FluentValidation;
using RTXP.Application.DTOs.Authors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Validators.Authors;

public class AuthorApplyRequestValidator : AbstractValidator<AuthorApplyRequest>
{
    public AuthorApplyRequestValidator()
    {
        RuleFor(x => x.Reason).NotEmpty().MinimumLength(10).MaximumLength(2000);
        RuleFor(x => x.Experience).MaximumLength(500).When(x => x.Experience != null);
        RuleFor(x => x.PortfolioUrl)
            .Must(url => Uri.TryCreate(url, UriKind.Absolute, out _))
            .When(x => !string.IsNullOrWhiteSpace(x.PortfolioUrl))
            .WithMessage("PortfolioUrl is invalid.");
    }
}
