using FluentValidation;
using RTXP.Application.DTOs.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Validators.Common;

public class ContentCreateRequestValidator : AbstractValidator<ContentCreateRequest>
{
    public ContentCreateRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MinimumLength(5).MaximumLength(250);
        RuleFor(x => x.Content).NotEmpty().MinimumLength(20);
        RuleFor(x => x.Excerpt).MaximumLength(500).When(x => x.Excerpt != null);
        RuleFor(x => x.CoverImageUrl).MaximumLength(1000).When(x => x.CoverImageUrl != null);
        RuleFor(x => x.MediaIds)
            .Must(x => x == null || x.Count <= 50)
            .WithMessage("MediaIds can have a maximum of 50.");
    }
}
