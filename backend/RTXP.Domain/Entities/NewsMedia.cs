using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.Entities;

public class NewsMedia
{
    public Guid NewsId { get; set; }
    public News News { get; set; } = default!;

    public Guid MediaId { get; set; }
    public Media Media { get; set; } = default!;

    // məsələn: gallery order / caption
    public int SortOrder { get; set; } = 0;
    public string? Caption { get; set; }
}
