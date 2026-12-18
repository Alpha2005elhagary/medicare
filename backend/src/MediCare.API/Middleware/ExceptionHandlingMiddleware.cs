using System.Text.Json;
using MediCare.Application.Common.Exceptions;
using MediCare.Domain.Exceptions;

namespace MediCare.API.Middleware;

/// <summary>
/// Converts exceptions raised by the layers below into a single JSON error shape:
/// { title, status, detail, message }. The React client reads "message".
/// </summary>
public sealed class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception exception)
        {
            if (context.Response.HasStarted)
            {
                _logger.LogError(exception, "The response already started; the exception cannot be written.");
                throw;
            }

            await WriteErrorResponseAsync(context, exception);
        }
    }

    private async Task WriteErrorResponseAsync(HttpContext context, Exception exception)
    {
        var (statusCode, title, message) = MapException(exception);

        if (statusCode == StatusCodes.Status500InternalServerError)
        {
            _logger.LogError(exception, "Unhandled exception for {Method} {Path}", context.Request.Method, context.Request.Path);
        }
        else
        {
            _logger.LogWarning("Handled {ExceptionType}: {Message}", exception.GetType().Name, exception.Message);
        }

        context.Response.Clear();
        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json; charset=utf-8";

        var problem = new
        {
            title,
            status = statusCode,
            detail = message,
            message,
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(problem));
    }

    private static (int StatusCode, string Title, string Message) MapException(Exception exception) => exception switch
    {
        NotFoundException => (StatusCodes.Status404NotFound, "Not Found", exception.Message),
        ConflictException => (StatusCodes.Status409Conflict, "Conflict", exception.Message),
        UnauthorizedException => (StatusCodes.Status401Unauthorized, "Unauthorized", exception.Message),
        DomainException => (StatusCodes.Status400BadRequest, "Bad Request", exception.Message),
        _ => (
            StatusCodes.Status500InternalServerError,
            "Internal Server Error",
            "An unexpected error occurred. Please try again later."),
    };
}
