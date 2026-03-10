namespace RTXP.WebApi.Options;

public class StorageOptions
{
    public string Provider { get; set; } = "S3"; // "S3" | "Local"
    public string? BaseUrl { get; set; }
}


