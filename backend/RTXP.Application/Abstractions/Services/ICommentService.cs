using RTXP.Application.DTOs.Comments;
using RTXP.Application.DTOs.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Services;

public interface ICommentService
{
    Task<CommentResponse> CreateAsync(Guid userId, CommentCreateRequest request, CancellationToken ct);
    Task<CommentResponse> UpdateAsync(Guid userId, Guid commentId, UpdateCommentRequest request, CancellationToken ct);
    Task DeleteAsync(Guid userId, Guid commentId, CancellationToken ct);

    Task<PagedResult<CommentResponse>> GetForContentAsync(
        Guid contentId,
        int contentType,
        PagedRequest request,
        CancellationToken ct);
}
