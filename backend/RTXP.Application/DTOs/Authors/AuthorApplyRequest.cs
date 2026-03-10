using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Authors;

public record AuthorApplyRequest(
    string Reason,
    string? Experience,
    string? PortfolioUrl
);
