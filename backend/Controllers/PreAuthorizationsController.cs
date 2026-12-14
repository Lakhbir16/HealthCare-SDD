using System.Security.Claims;
using backend.DTOs;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "FrontDesk,Admin,Doctor")]
public class PreAuthorizationsController : ControllerBase
{
    private readonly IPreAuthorizationService _preAuthService;

    public PreAuthorizationsController(IPreAuthorizationService preAuthService)
    {
        _preAuthService = preAuthService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] int? patientId)
    {
        var items = await _preAuthService.GetAllAsync(status, patientId);
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _preAuthService.GetByIdAsync(id);
        if (item == null)
        {
            return NotFound(new { message = "Pre-authorization request not found." });
        }

        return Ok(item);
    }

    [HttpPost]
    [Authorize(Roles = "FrontDesk,Admin")]
    public async Task<IActionResult> Create([FromBody] CreatePreAuthRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var submittedBy = User.FindFirstValue(ClaimTypes.Name) ?? "Front Desk";
        var created = await _preAuthService.CreateAsync(request, submittedBy);
        if (created == null)
        {
            return NotFound(new { message = "Selected patient not found." });
        }

        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}/status")]
    [Authorize(Roles = "FrontDesk,Admin")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdatePreAuthStatusRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var updated = await _preAuthService.UpdateStatusAsync(id, request);
        if (updated == null)
        {
            return NotFound(new { message = "Pre-authorization request not found." });
        }

        return Ok(updated);
    }
}
