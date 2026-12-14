using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "FrontDesk,Admin")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("frontdesk")]
    public async Task<IActionResult> GetFrontDeskDashboard()
    {
        var dashboard = await _dashboardService.GetFrontDeskDashboardAsync();
        return Ok(dashboard);
    }
}
