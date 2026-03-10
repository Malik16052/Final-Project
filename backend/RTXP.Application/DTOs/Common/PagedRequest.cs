using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Common;

public record PagedRequest(int Page = 1, int PageSize = 10)
{
    public int Skip => (Page <= 1 ? 0 : (Page - 1) * PageSize);
}