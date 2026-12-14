using backend.DTOs;
using backend.Models;
using backend.Repositories.Interfaces;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class PreAuthorizationService : IPreAuthorizationService
{
    private readonly IPreAuthorizationRepository _preAuthRepository;
    private readonly IPatientRepository _patientRepository;

    public PreAuthorizationService(
        IPreAuthorizationRepository preAuthRepository,
        IPatientRepository patientRepository)
    {
        _preAuthRepository = preAuthRepository;
        _patientRepository = patientRepository;
    }

    public async Task<List<PreAuthResponse>> GetAllAsync(string? status = null, int? patientId = null)
    {
        var items = await _preAuthRepository.GetAllAsync(status, patientId);
        return items.Select(MapToResponse).ToList();
    }

    public async Task<PreAuthResponse?> GetByIdAsync(int id)
    {
        var item = await _preAuthRepository.GetByIdAsync(id);
        return item == null ? null : MapToResponse(item);
    }

    public async Task<PreAuthResponse?> CreateAsync(CreatePreAuthRequest request, string submittedBy)
    {
        var patient = await _patientRepository.GetByIdAsync(request.PatientId);
        if (patient == null)
        {
            return null;
        }

        var year = DateTime.UtcNow.Year;
        var existingNumbers = (await _preAuthRepository.GetAllAsync())
            .Select(pa => pa.RequestNumber)
            .ToHashSet();
        var nextNumber = 1001 + existingNumbers.Count;
        while (existingNumbers.Contains($"PA-{year}-{nextNumber}"))
        {
            nextNumber++;
        }
        var requestNumber = $"PA-{year}-{nextNumber}";

        var preAuth = new PreAuthorization
        {
            RequestNumber = requestNumber,
            PatientId = request.PatientId,
            InsuranceProvider = request.InsuranceProvider.Trim(),
            PolicyNumber = request.PolicyNumber.Trim(),
            ProcedureCode = request.ProcedureCode.Trim().ToUpper(),
            ProcedureName = request.ProcedureName.Trim(),
            Diagnosis = request.Diagnosis.Trim(),
            Urgency = request.Urgency.Trim(),
            EstimatedCost = request.EstimatedCost,
            ClinicalNotes = string.IsNullOrWhiteSpace(request.ClinicalNotes) ? null : request.ClinicalNotes.Trim(),
            Status = "Pending",
            SubmittedBy = submittedBy,
            SubmittedAt = DateTime.UtcNow
        };

        var created = await _preAuthRepository.CreateAsync(preAuth);
        return MapToResponse(created);
    }

    public async Task<PreAuthResponse?> UpdateStatusAsync(int id, UpdatePreAuthStatusRequest request)
    {
        var item = await _preAuthRepository.GetByIdAsync(id);
        if (item == null)
        {
            return null;
        }

        item.Status = request.Status.Trim();
        item.UpdatedAt = DateTime.UtcNow;

        var updated = await _preAuthRepository.UpdateAsync(item);
        return MapToResponse(updated);
    }

    public static PreAuthResponse MapToResponse(PreAuthorization pa)
    {
        return new PreAuthResponse
        {
            Id = pa.Id,
            RequestNumber = pa.RequestNumber,
            PatientId = pa.PatientId,
            PatientCode = pa.Patient?.PatientCode ?? string.Empty,
            PatientName = pa.Patient == null ? string.Empty : $"{pa.Patient.FirstName} {pa.Patient.LastName}".Trim(),
            InsuranceProvider = pa.InsuranceProvider,
            PolicyNumber = pa.PolicyNumber,
            ProcedureCode = pa.ProcedureCode,
            ProcedureName = pa.ProcedureName,
            Diagnosis = pa.Diagnosis,
            Urgency = pa.Urgency,
            EstimatedCost = pa.EstimatedCost,
            ClinicalNotes = pa.ClinicalNotes,
            Status = pa.Status,
            SubmittedBy = pa.SubmittedBy,
            SubmittedAt = pa.SubmittedAt,
            UpdatedAt = pa.UpdatedAt
        };
    }
}
