using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class PreAuthorization
{
    public int Id { get; set; }

    [Required]
    [MaxLength(30)]
    public string RequestNumber { get; set; } = string.Empty;

    [Required]
    public int PatientId { get; set; }

    public Patient? Patient { get; set; }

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

    [Column(TypeName = "decimal(18,2)")]
    public decimal EstimatedCost { get; set; }

    [MaxLength(600)]
    public string? ClinicalNotes { get; set; }

    [Required]
    [MaxLength(30)]
    public string Status { get; set; } = "Pending";

    [Required]
    [MaxLength(100)]
    public string SubmittedBy { get; set; } = string.Empty;

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }
}
