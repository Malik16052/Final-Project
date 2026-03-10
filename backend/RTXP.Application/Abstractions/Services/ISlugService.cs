namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// URL slug yaratma və idarə etmə servisi
/// </summary>
public interface ISlugService
{
    /// <summary>
    /// Title-dan slug yaradır
    /// Məsələn: "Hello World" -> "hello-world"
    /// </summary>
    string GenerateSlug(string title);

    /// <summary>
    /// Slug-ın unikal olmasını təmin edir
    /// Əgər eyni slug varsa, sonuna rəqəm əlavə edir: "hello-world-2"
    /// </summary>
    Task<string> GenerateUniqueSlugAsync<TEntity>(string title, Func<string, Task<TEntity?>> checkExistsBySlug, CancellationToken ct = default)
        where TEntity : class;

    /// <summary>
    /// Slug-ı validate edir
    /// </summary>
    bool IsValidSlug(string slug);

    /// <summary>
    /// Azərbaycan hərflərini latın hərflərinə çevirir
    /// Məsələn: "Xəbər" -> "xeber"
    /// </summary>
    string TransliterateAzerbaijani(string text);
}

