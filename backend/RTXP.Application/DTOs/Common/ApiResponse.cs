using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Common;

public record ApiResponse<T>(
    bool Success,
    string? Message,
    T? Data
)
{
    public static ApiResponse<T> Ok(T data, string? message = null)
        => new(true, message, data);

    public static ApiResponse<T> Fail(string message)
        => new(false, message, default);
}
