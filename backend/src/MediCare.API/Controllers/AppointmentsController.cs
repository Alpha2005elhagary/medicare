using MediCare.Application.Abstractions;
using MediCare.Application.DTOs.Appointments;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediCare.API.Controllers;

/// <summary>
/// Appointment CRUD for the signed-in account. Every query is limited to the token owner.
/// </summary>
[ApiController]
[Route("api/appointments")]
[Authorize]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
public sealed class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _appointmentService;

    public AppointmentsController(IAppointmentService appointmentService)
    {
        _appointmentService = appointmentService;
    }

    /// <summary>Returns the appointments of the signed-in account.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<AppointmentDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<AppointmentDto>>> GetMine(CancellationToken cancellationToken)
    {
        var appointments = await _appointmentService.GetMyAppointmentsAsync(cancellationToken);
        return Ok(appointments);
    }

    /// <summary>Returns one appointment of the signed-in account.</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(AppointmentDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AppointmentDto>> GetMineById(int id, CancellationToken cancellationToken)
    {
        var appointment = await _appointmentService.GetMyAppointmentAsync(id, cancellationToken);
        return Ok(appointment);
    }

    /// <summary>Books a new appointment for the signed-in account.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(AppointmentDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AppointmentDto>> Create(
        [FromBody] CreateAppointmentRequest request,
        CancellationToken cancellationToken)
    {
        var created = await _appointmentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetMineById), new { id = created.Id }, created);
    }

    /// <summary>Reschedules an appointment of the signed-in account.</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(AppointmentDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AppointmentDto>> Update(
        int id,
        [FromBody] UpdateAppointmentRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _appointmentService.UpdateAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    /// <summary>Cancels and removes an appointment of the signed-in account.</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _appointmentService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
