using backend.Models;

namespace backend.Repositories.Interfaces;

public interface IPatientRepository
{
    Task<List<Patient>> GetAllAsync(string? search = null, string? gender = null, string? source = null);
    Task<Patient?> GetByIdAsync(int id);
    Task<Patient> CreateAsync(Patient patient);
    Task<Patient> UpdateAsync(Patient patient);
    Task<bool> DeleteAsync(int id);
    Task<int> GetCountAsync();
}
