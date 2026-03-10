namespace RTXP.Infrastructure.Persistence.Configuration;

public class AwsS3Settings
{
    public string Region { get; set; } = default!;
    public string BucketName { get; set; } = default!;
    public string AccessKey { get; set; } = default!;
    public string SecretKey { get; set; } = default!;
}


