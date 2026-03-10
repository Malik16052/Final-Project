using System.Security.Cryptography;

namespace RTXP.Infrastructure.Services.Auth;

/// <summary>
/// Password hash və verify servisi (BCrypt alternativi, PBKDF2 istifadə edir)
/// </summary>
public class PasswordHasher
{
    private const int SaltSize = 16; // 128 bit
    private const int KeySize = 32; // 256 bit
    private const int Iterations = 10000;
    private static readonly HashAlgorithmName _algorithm = HashAlgorithmName.SHA256;

    /// <summary>
    /// Password-u hash-ləyir
    /// </summary>
    public string HashPassword(string password)
    {
        // Salt yaradırıq
        byte[] salt = RandomNumberGenerator.GetBytes(SaltSize);
        
        // PBKDF2 ilə hash yaradırıq
        byte[] hash = Rfc2898DeriveBytes.Pbkdf2(
            password,
            salt,
            Iterations,
            _algorithm,
            KeySize);

        // Salt və hash-i birləşdirib base64 string olaraq qaytarırıq
        byte[] hashBytes = new byte[SaltSize + KeySize];
        Array.Copy(salt, 0, hashBytes, 0, SaltSize);
        Array.Copy(hash, 0, hashBytes, SaltSize, KeySize);

        return Convert.ToBase64String(hashBytes);
    }

    /// <summary>
    /// Password-u verify edir
    /// </summary>
    public bool VerifyPassword(string password, string hash)
    {
        try
        {
            // Hash-dən salt və key-i ayırırıq
            byte[] hashBytes = Convert.FromBase64String(hash);
            
            if (hashBytes.Length != SaltSize + KeySize)
                return false;

            byte[] salt = new byte[SaltSize];
            Array.Copy(hashBytes, 0, salt, 0, SaltSize);

            byte[] storedHash = new byte[KeySize];
            Array.Copy(hashBytes, SaltSize, storedHash, 0, KeySize);

            // Daxil edilmiş password-u hash-ləyirik
            byte[] hash2 = Rfc2898DeriveBytes.Pbkdf2(
                password,
                salt,
                Iterations,
                _algorithm,
                KeySize);

            // İki hash-i müqayisə edirik (timing attack-dan qorunmaq üçün)
            return CryptographicOperations.FixedTimeEquals(storedHash, hash2);
        }
        catch
        {
            return false;
        }
    }
}

