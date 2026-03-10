using RTXP.Application.DTOs.Users;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Auth;

public record AuthResponse
(
    string AccessToken,
    UserMeResponse User,
    DateTimeOffset ExpiresAt

);
