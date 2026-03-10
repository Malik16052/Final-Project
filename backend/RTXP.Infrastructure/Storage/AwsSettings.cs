namespace RTXP.Infrastructure.Storage;

public sealed class AwsSettings
{
    public string Region { get; set; } = default!;
    public string BucketName { get; set; } = default!;
    public string AccessKey { get; set; } = default!;
    public string SecretKey { get; set; } = default!;
}






