using backend.DTOs;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "FrontDesk,Admin,Doctor")]
public class PatientsController : ControllerBase
{
    private readonly IPatientService _patientService;
    private readonly IAiPatientParserService _aiParserService;

    public PatientsController(IPatientService patientService, IAiPatientParserService aiParserService)
    {
        _patientService = patientService;
        _aiParserService = aiParserService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? gender, [FromQuery] string? source)
    {
        var patients = await _patientService.GetAllAsync(search, gender, source);
        return Ok(patients);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var patient = await _patientService.GetByIdAsync(id);
        if (patient == null)
        {
            return NotFound(new { message = "Patient not found." });
        }

        return Ok(patient);
    }

    [HttpPost]
    [Authorize(Roles = "FrontDesk,Admin")]
    public async Task<IActionResult> Create([FromBody] CreatePatientRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var created = await _patientService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "FrontDesk,Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePatientRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var updated = await _patientService.UpdateAsync(id, request);
        if (updated == null)
        {
            return NotFound(new { message = "Patient not found." });
        }

        return Ok(updated);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "FrontDesk,Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _patientService.DeleteAsync(id);
        if (!deleted)
        {
            return NotFound(new { message = "Patient not found." });
        }

        return NoContent();
    }

    [HttpPost("ai-extract")]
    [Authorize(Roles = "FrontDesk,Admin")]
    public async Task<IActionResult> AiExtract([FromBody] AiExtractRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var extracted = await _aiParserService.ExtractPatientInfoAsync(request.RawText);
        return Ok(extracted);
    }
}
