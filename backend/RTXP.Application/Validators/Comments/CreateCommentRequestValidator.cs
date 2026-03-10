using FluentValidation;
using RTXP.Application.DTOs.Comments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Validators.Comments;

public class CreateCommentRequestValidator : AbstractValidator<CommentCreateRequest>
{
    public CreateCommentRequestValidator()
    {
        RuleFor(x => x.ContentId).NotEmpty();
        RuleFor(x => x.Text).NotEmpty().MaximumLength(2000);
    }
}
