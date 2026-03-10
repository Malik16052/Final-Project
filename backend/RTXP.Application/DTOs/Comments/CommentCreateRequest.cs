using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Comments;

public record CommentCreateRequest(
    ContentType ContentType,
    Guid ContentId,
    string Text,
    Guid? ParentId
);
