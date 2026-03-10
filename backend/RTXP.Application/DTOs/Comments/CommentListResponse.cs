using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Comments;

public record CommentListResponse(
    IReadOnlyList<CommentResponse> Items,
    int TotalCount
);