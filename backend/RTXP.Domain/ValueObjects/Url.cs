using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.ValueObjects;

public sealed class Url : ValueObject
{
    public string Value { get; }

    private Url(string value)
    {
        Value = value;
    }

    public static Url Create(string value)
    {
        if (!Uri.TryCreate(value, UriKind.Absolute, out _))
            throw new ArgumentException("The URL is incorrect");

        return new Url(value);
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Value;
    }

    public override string ToString() => Value;
}
