using backend.DTOs;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class DashboardService : IDashboardService
{
    private readonly IPatientRepository _patientRepository;
    private readonly IPreAuthorizationRepository _preAuthRepository;

    public DashboardService(
        IPatientRepository patientRepository,
        IPreAuthorizationRepository preAuthRepository)
    {
        _patientRepository = patientRepository;
        _preAuthRepository = preAuthRepository;
    }

    public async Task<FrontDeskDashboardDto> GetFrontDeskDashboardAsync()
    {
        var patients = await _patientRepository.GetAllAsync();
        var preAuths = await _preAuthRepository.GetAllAsync();
        var today = DateTime.UtcNow.Date;

        var genderBreakdown = patients
            .GroupBy(p => string.IsNullOrWhiteSpace(p.Gender) ? "Other" : p.Gender)
            .Select(g => new GenderStatDto
            {
                Gender = g.Key,
                Count = g.Count()
            })
            .OrderByDescending(g => g.Count)
            .ToList();

        var dailyStats = Enumerable.Range(0, 7)
            .Select(offset => today.AddDays(-6 + offset))
            .Select(date =>
            {
                var dayPatients = patients.Where(p => p.CreatedAt.Date == date).ToList();
                var manualCount = dayPatients.Count(p => p.RegistrationSource == "Manual");
                var aiCount = dayPatients.Count(p => p.RegistrationSource == "AI");
                return new DailyStatDto
                {
                    Date = date.ToString("MMM dd"),
                    ManualCount = manualCount,
                    AiCount = aiCount,
                    TotalCount = dayPatients.Count
                };
            })
            .ToList();

        return new FrontDeskDashboardDto
        {
            TotalPatients = patients.Count,
            TodayRegistrations = patients.Count(p => p.CreatedAt.Date == today),
            ManualRegistrations = patients.Count(p => p.RegistrationSource == "Manual"),
            AiRegistrations = patients.Count(p => p.RegistrationSource == "AI"),
            TotalPreAuthorizations = preAuths.Count,
            PendingPreAuthorizations = preAuths.Count(pa => pa.Status == "Pending" || pa.Status == "In Review"),
            ApprovedPreAuthorizations = preAuths.Count(pa => pa.Status == "Approved"),
            GenderBreakdown = genderBreakdown,
            DailyRegistrations = dailyStats,
            RecentPatients = patients.Take(5).Select(PatientService.MapToResponse).ToList(),
            RecentPreAuthorizations = preAuths.Take(5).Select(PreAuthorizationService.MapToResponse).ToList()
        };
    }
}
