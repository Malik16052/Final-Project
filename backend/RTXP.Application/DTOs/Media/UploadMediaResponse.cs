using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Media;

public record UploadMediaResponse(
    Guid MediaId,
    string Url
);
