using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreatePreAuthRequest
{
    [Required]
    public int PatientId { get; set; }

    [Required]
    [MaxLength(120)]
    public string InsuranceProvider { get; set; } = string.Empty;

    [Required]
    [MaxLength(80)]
    public string PolicyNumber { get; set; } = string.Empty;

    [Required]
    [MaxLength(40)]
    public string ProcedureCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string ProcedureName { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    public string Diagnosis { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Urgency { get; set; } = "Routine";

    public decimal EstimatedCost { get; set; }

    [MaxLength(600)]
    public string? ClinicalNotes { get; set; }
}

public class UpdatePreAuthStatusRequest
{
    [Required]
    [MaxLength(30)]
    public string Status { get; set; } = string.Empty;
}

public class PreAuthResponse
{
    public int Id { get; set; }
    public string RequestNumber { get; set; } = string.Empty;
    public int PatientId { get; set; }
    public string PatientCode { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string InsuranceProvider { get; set; } = string.Empty;
    public string PolicyNumber { get; set; } = string.Empty;
    public string ProcedureCode { get; set; } = string.Empty;
    public string ProcedureName { get; set; } = string.Empty;
    public string Diagnosis { get; set; } = string.Empty;
    public string Urgency { get; set; } = string.Empty;
    public decimal EstimatedCost { get; set; }
    public string? ClinicalNotes { get; set; }
    public string Status { get; set; } = string.Empty;
    public string SubmittedBy { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
