using Microsoft.AspNetCore.Http;

namespace RTXP.Infrastructure.Storage;

public interface IS3StorageService
{
    Task<(string Key, string Url)> UploadAsync(IFormFile file, string folder, CancellationToken ct = default);
    Task DeleteAsync(string key, CancellationToken ct = default);
}






