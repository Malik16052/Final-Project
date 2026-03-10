using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.ValueObjects;

public sealed class FullName : ValueObject
{
    public string Value { get; }

    // EF Core üçün private constructor

    private FullName(string value)
    {
        Value = value;
    }

    public static FullName Create(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Full name cannot be empty");


        if (value.Length < 3)
            throw new ArgumentException("Full name must be at least 3 characters");

        if (value.Length > 200)
            throw new ArgumentException("Full name cannot exceed 200 characters");

        return new FullName(value.Trim());
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Value;
    }

    public override string ToString() => Value;
}
