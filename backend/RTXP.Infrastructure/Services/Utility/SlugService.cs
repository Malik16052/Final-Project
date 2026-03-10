using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Helpers;

namespace RTXP.Infrastructure.Services.Utility;

public class SlugService : ISlugService
{
    public string GenerateSlug(string title)
    {
        title = TransliterateAzerbaijani(title);
        return SlugHelper.Generate(title);
    }

    public async Task<string> GenerateUniqueSlugAsync<TEntity>(
        string title,
        Func<string, Task<TEntity?>> checkExistsBySlug,
        CancellationToken ct = default) where TEntity : class
    {
        var baseSlug = GenerateSlug(title);
        var slug = baseSlug;

        // checkExistsBySlug returns entity if exists, null otherwise
        var i = 2;
        while (await checkExistsBySlug(slug) != null)
        {
            ct.ThrowIfCancellationRequested();
            slug = $"{baseSlug}-{i}";
            i++;
        }

        return slug;
    }

    public bool IsValidSlug(string slug)
    {
        if (string.IsNullOrWhiteSpace(slug)) return false;
        // basic: lowercase letters, numbers, dashes
        return slug.All(ch => (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9') || ch == '-');
    }

    public string TransliterateAzerbaijani(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return string.Empty;

        // AZ -> latin
        return text
            .Replace("Ə", "E").Replace("ə", "e")
            .Replace("Ö", "O").Replace("ö", "o")
            .Replace("Ü", "U").Replace("ü", "u")
            .Replace("İ", "I").Replace("ı", "i")
            .Replace("Ç", "C").Replace("ç", "c")
            .Replace("Ş", "S").Replace("ş", "s")
            .Replace("Ğ", "G").Replace("ğ", "g");
    }
}


