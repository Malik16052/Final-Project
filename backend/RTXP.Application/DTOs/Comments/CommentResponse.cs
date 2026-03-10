using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Comments;

public record CommentResponse(
    Guid Id,
    Guid UserId,
    string UserName,
    string Text,
    Guid? ParentId,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt,
    List<CommentResponse>? Replies = null
);
