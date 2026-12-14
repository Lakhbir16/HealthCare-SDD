using backend.DTOs;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class PatientService : IPatientService
{
    private readonly IPatientRepository _patientRepository;

    public PatientService(IPatientRepository patientRepository)
    {
        _patientRepository = patientRepository;
    }

    public async Task<List<PatientResponse>> GetAllAsync(string? search = null, string? gender = null, string? source = null)
    {
        var patients = await _patientRepository.GetAllAsync(search, gender, source);
        return patients.Select(MapToResponse).ToList();
    }

    public async Task<PatientResponse?> GetByIdAsync(int id)
    {
        var patient = await _patientRepository.GetByIdAsync(id);
        return patient == null ? null : MapToResponse(patient);
    }

    public async Task<PatientResponse> CreateAsync(CreatePatientRequest request)
    {
        var existingCodes = (await _patientRepository.GetAllAsync())
            .Select(p => p.PatientCode)
            .ToHashSet();
        var nextNumber = 1001 + existingCodes.Count;
        while (existingCodes.Contains($"PAT-{nextNumber}"))
        {
            nextNumber++;
        }
        var patientCode = $"PAT-{nextNumber}";

        var patient = new Patient
        {
            PatientCode = patientCode,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Age = request.Age,
            DateOfBirth = request.DateOfBirth,
            Gender = request.Gender.Trim(),
            Phone = request.Phone.Trim(),
            Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim(),
            Address = request.Address.Trim(),
            City = request.City.Trim(),
            State = request.State.Trim(),
            PostalCode = request.PostalCode.Trim(),
            BloodGroup = string.IsNullOrWhiteSpace(request.BloodGroup) ? null : request.BloodGroup.Trim(),
            EmergencyContactName = string.IsNullOrWhiteSpace(request.EmergencyContactName) ? null : request.EmergencyContactName.Trim(),
            EmergencyContactPhone = string.IsNullOrWhiteSpace(request.EmergencyContactPhone) ? null : request.EmergencyContactPhone.Trim(),
            InsuranceProvider = string.IsNullOrWhiteSpace(request.InsuranceProvider) ? null : request.InsuranceProvider.Trim(),
            InsurancePolicyNumber = string.IsNullOrWhiteSpace(request.InsurancePolicyNumber) ? null : request.InsurancePolicyNumber.Trim(),
            RegistrationSource = request.RegistrationSource == "AI" ? "AI" : "Manual",
            Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        var created = await _patientRepository.CreateAsync(patient);
        return MapToResponse(created);
    }

    public async Task<PatientResponse?> UpdateAsync(int id, UpdatePatientRequest request)
    {
        var patient = await _patientRepository.GetByIdAsync(id);
        if (patient == null)
        {
            return null;
        }

        patient.FirstName = request.FirstName.Trim();
        patient.LastName = request.LastName.Trim();
        patient.Age = request.Age;
        patient.DateOfBirth = request.DateOfBirth;
        patient.Gender = request.Gender.Trim();
        patient.Phone = request.Phone.Trim();
        patient.Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim();
        patient.Address = request.Address.Trim();
        patient.City = request.City.Trim();
        patient.State = request.State.Trim();
        patient.PostalCode = request.PostalCode.Trim();
        patient.BloodGroup = string.IsNullOrWhiteSpace(request.BloodGroup) ? null : request.BloodGroup.Trim();
        patient.EmergencyContactName = string.IsNullOrWhiteSpace(request.EmergencyContactName) ? null : request.EmergencyContactName.Trim();
        patient.EmergencyContactPhone = string.IsNullOrWhiteSpace(request.EmergencyContactPhone) ? null : request.EmergencyContactPhone.Trim();
        patient.InsuranceProvider = string.IsNullOrWhiteSpace(request.InsuranceProvider) ? null : request.InsuranceProvider.Trim();
        patient.InsurancePolicyNumber = string.IsNullOrWhiteSpace(request.InsurancePolicyNumber) ? null : request.InsurancePolicyNumber.Trim();
        patient.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();
        patient.UpdatedAt = DateTime.UtcNow;

        var updated = await _patientRepository.UpdateAsync(patient);
        return MapToResponse(updated);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        return await _patientRepository.DeleteAsync(id);
    }

    public static PatientResponse MapToResponse(Patient patient)
    {
        return new PatientResponse
        {
            Id = patient.Id,
            PatientCode = patient.PatientCode,
            FirstName = patient.FirstName,
            LastName = patient.LastName,
            FullName = $"{patient.FirstName} {patient.LastName}".Trim(),
            Age = patient.Age,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender,
            Phone = patient.Phone,
            Email = patient.Email,
            Address = patient.Address,
            City = patient.City,
            State = patient.State,
            PostalCode = patient.PostalCode,
            BloodGroup = patient.BloodGroup,
            EmergencyContactName = patient.EmergencyContactName,
            EmergencyContactPhone = patient.EmergencyContactPhone,
            InsuranceProvider = patient.InsuranceProvider,
            InsurancePolicyNumber = patient.InsurancePolicyNumber,
            RegistrationSource = patient.RegistrationSource,
            Notes = patient.Notes,
            CreatedAt = patient.CreatedAt,
            UpdatedAt = patient.UpdatedAt,
            PreAuthorizationCount = patient.PreAuthorizations?.Count ?? 0
        };
    }
}
