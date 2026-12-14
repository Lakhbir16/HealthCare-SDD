using backend.Models;

namespace backend.Repositories.Interfaces;

public interface IPreAuthorizationRepository
{
    Task<List<PreAuthorization>> GetAllAsync(string? status = null, int? patientId = null);
    Task<PreAuthorization?> GetByIdAsync(int id);
    Task<PreAuthorization> CreateAsync(PreAuthorization preAuthorization);
    Task<PreAuthorization> UpdateAsync(PreAuthorization preAuthorization);
    Task<int> GetCountAsync();
}
