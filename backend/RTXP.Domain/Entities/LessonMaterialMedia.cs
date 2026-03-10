using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.Entities;

public class LessonMaterialMedia
{
    public Guid LessonMaterialId { get; set; }
    public LessonMaterial LessonMaterial { get; set; } = default!;

    public Guid MediaId { get; set; }
    public Media Media { get; set; } = default!;

    public int SortOrder { get; set; } = 0;
    public string? Caption { get; set; }
}