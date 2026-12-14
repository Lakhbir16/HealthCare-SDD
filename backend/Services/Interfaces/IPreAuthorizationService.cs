using backend.DTOs;

namespace backend.Services.Interfaces;

public interface IPreAuthorizationService
{
    Task<List<PreAuthResponse>> GetAllAsync(string? status = null, int? patientId = null);
    Task<PreAuthResponse?> GetByIdAsync(int id);
    Task<PreAuthResponse?> CreateAsync(CreatePreAuthRequest request, string submittedBy);
    Task<PreAuthResponse?> UpdateStatusAsync(int id, UpdatePreAuthStatusRequest request);
}
