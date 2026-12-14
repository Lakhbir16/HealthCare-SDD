using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class Patient
{
    public int Id { get; set; }

    [Required]
    [MaxLength(30)]
    public string PatientCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(80)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(80)]
    public string LastName { get; set; } = string.Empty;

    [Range(0, 150)]
    public int Age { get; set; }

    public DateTime? DateOfBirth { get; set; }

    [Required]
    [MaxLength(20)]
    public string Gender { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(150)]
    public string? Email { get; set; }

    [Required]
    [MaxLength(250)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(80)]
    public string City { get; set; } = string.Empty;

    [MaxLength(80)]
    public string State { get; set; } = string.Empty;

    [MaxLength(20)]
    public string PostalCode { get; set; } = string.Empty;

    [MaxLength(10)]
    public string? BloodGroup { get; set; }

    [MaxLength(100)]
    public string? EmergencyContactName { get; set; }

    [MaxLength(30)]
    public string? EmergencyContactPhone { get; set; }

    [MaxLength(120)]
    public string? InsuranceProvider { get; set; }

    [MaxLength(80)]
    public string? InsurancePolicyNumber { get; set; }

    [Required]
    [MaxLength(20)]
    public string RegistrationSource { get; set; } = "Manual";

    [MaxLength(500)]
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    public ICollection<PreAuthorization> PreAuthorizations { get; set; } = new List<PreAuthorization>();
}
