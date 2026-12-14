namespace backend.DTOs;

public class FrontDeskDashboardDto
{
    public int TotalPatients { get; set; }
    public int TodayRegistrations { get; set; }
    public int ManualRegistrations { get; set; }
    public int AiRegistrations { get; set; }
    public int TotalPreAuthorizations { get; set; }
    public int PendingPreAuthorizations { get; set; }
    public int ApprovedPreAuthorizations { get; set; }
    public List<GenderStatDto> GenderBreakdown { get; set; } = new List<GenderStatDto>();
    public List<DailyStatDto> DailyRegistrations { get; set; } = new List<DailyStatDto>();
    public List<PatientResponse> RecentPatients { get; set; } = new List<PatientResponse>();
    public List<PreAuthResponse> RecentPreAuthorizations { get; set; } = new List<PreAuthResponse>();
}

public class GenderStatDto
{
    public string Gender { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class DailyStatDto
{
    public string Date { get; set; } = string.Empty;
    public int ManualCount { get; set; }
    public int AiCount { get; set; }
    public int TotalCount { get; set; }
}
