using FluentValidation;
using RTXP.Application.DTOs.Comments;


namespace RTXP.Application.Validators.Comments;

public class UpdateCommentRequestValidator : AbstractValidator<UpdateCommentRequest>
{
    public UpdateCommentRequestValidator()
    {
        RuleFor(x => x.Text).NotEmpty().MaximumLength(2000);

    }
}
