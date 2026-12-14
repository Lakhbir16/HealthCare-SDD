using backend.DTOs;

namespace backend.Services.Interfaces;

public interface IPatientService
{
    Task<List<PatientResponse>> GetAllAsync(string? search = null, string? gender = null, string? source = null);
    Task<PatientResponse?> GetByIdAsync(int id);
    Task<PatientResponse> CreateAsync(CreatePatientRequest request);
    Task<PatientResponse?> UpdateAsync(int id, UpdatePatientRequest request);
    Task<bool> DeleteAsync(int id);
}
