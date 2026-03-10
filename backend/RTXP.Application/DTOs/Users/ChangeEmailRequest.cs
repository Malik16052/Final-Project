using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Users;

public record ChangeEmailRequest(
    string NewEmail,
    string CurrentPassword
);
