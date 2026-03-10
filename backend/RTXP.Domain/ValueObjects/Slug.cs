using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace RTXP.Domain.ValueObjects;

public sealed class Slug : ValueObject
{
    public string Value { get; }

    private Slug(string value)
    {
        Value = value;
    }

    public static Slug Create(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentNullException("Slug cannot be empty");

        value = value.Trim().ToLowerInvariant();
        value = Regex.Replace(value, @"[^a-z0-9\-]", "-");
        value = Regex.Replace(value, @"-+", "-").Trim('-');

        if (value.Length < 3)
            throw new ArgumentException("Slug is too short");

        return new Slug(value);
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Value;
    }

    public override string ToString() => Value;

}

