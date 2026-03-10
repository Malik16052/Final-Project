using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.ValueObjects;

public class User
{
    public Guid Id { get; set; }

    public Email Email { get; private set; } = default!;
    public FullName FullName { get; private set; } = default!;

    public void UpdateName(string fullName)
    {
        FullName = FullName.Create(fullName);
    }
}

