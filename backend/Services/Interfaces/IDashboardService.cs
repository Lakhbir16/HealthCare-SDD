using backend.DTOs;

namespace backend.Services.Interfaces;

public interface IDashboardService
{
    Task<FrontDeskDashboardDto> GetFrontDeskDashboardAsync();
}
