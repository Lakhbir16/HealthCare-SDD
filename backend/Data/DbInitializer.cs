using backend.Models;
using backend.Services.Implementations;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

        if (!await context.Users.AnyAsync())
        {
            var users = new List<User>
            {
                new User
                {
                    FullName = "Sarah Jenkins",
                    Email = "frontdesk@care.com",
                    PasswordHash = AuthService.HashPassword("Password@123"),
                    Role = "FrontDesk"
                },
                new User
                {
                    FullName = "Dr. Michael Carter",
                    Email = "doctor@care.com",
                    PasswordHash = AuthService.HashPassword("Password@123"),
                    Role = "Doctor"
                },
                new User
                {
                    FullName = "Emily Thompson",
                    Email = "patient@care.com",
                    PasswordHash = AuthService.HashPassword("Password@123"),
                    Role = "Patient"
                },
                new User
                {
                    FullName = "David Wilson",
                    Email = "admin@care.com",
                    PasswordHash = AuthService.HashPassword("Password@123"),
                    Role = "Admin"
                }
            };

            context.Users.AddRange(users);
            await context.SaveChangesAsync();
        }

        if (!await context.Patients.AnyAsync())
        {
            var now = DateTime.UtcNow;
            var patients = new List<Patient>
            {
                new Patient
                {
                    PatientCode = "PAT-1001",
                    FirstName = "Emily",
                    LastName = "Thompson",
                    Age = 34,
                    DateOfBirth = new DateTime(1992, 4, 15),
                    Gender = "Female",
                    Phone = "555-234-8910",
                    Email = "emily.thompson@example.com",
                    Address = "742 Evergreen Terrace",
                    City = "Austin",
                    State = "TX",
                    PostalCode = "78701",
                    BloodGroup = "O+",
                    EmergencyContactName = "Mark Thompson",
                    EmergencyContactPhone = "555-234-8911",
                    InsuranceProvider = "BlueCross BlueShield",
                    InsurancePolicyNumber = "BCBS-884920",
                    RegistrationSource = "Manual",
                    Notes = "Annual wellness checkup and orthopedic referral",
                    CreatedAt = now.AddDays(-3)
                },
                new Patient
                {
                    PatientCode = "PAT-1002",
                    FirstName = "Robert",
                    LastName = "Martinez",
                    Age = 52,
                    DateOfBirth = new DateTime(1974, 8, 22),
                    Gender = "Male",
                    Phone = "555-390-1122",
                    Email = "robert.m@example.com",
                    Address = "1280 Oakridge Blvd",
                    City = "Austin",
                    State = "TX",
                    PostalCode = "78704",
                    BloodGroup = "A+",
                    EmergencyContactName = "Elena Martinez",
                    EmergencyContactPhone = "555-390-1123",
                    InsuranceProvider = "Aetna Health",
                    InsurancePolicyNumber = "AET-442109",
                    RegistrationSource = "AI",
                    Notes = "AI intake from referral letter for cardiac imaging",
                    CreatedAt = now.AddDays(-2)
                },
                new Patient
                {
                    PatientCode = "PAT-1003",
                    FirstName = "Sophia",
                    LastName = "Patel",
                    Age = 29,
                    DateOfBirth = new DateTime(1997, 11, 5),
                    Gender = "Female",
                    Phone = "555-781-4455",
                    Email = "sophia.patel@example.com",
                    Address = "410 Congress Ave",
                    City = "Austin",
                    State = "TX",
                    PostalCode = "78702",
                    BloodGroup = "B+",
                    EmergencyContactName = "Arjun Patel",
                    EmergencyContactPhone = "555-781-4456",
                    InsuranceProvider = "UnitedHealthcare",
                    InsurancePolicyNumber = "UHC-991024",
                    RegistrationSource = "AI",
                    Notes = "Migraine evaluation follow-up",
                    CreatedAt = now.AddDays(-1)
                },
                new Patient
                {
                    PatientCode = "PAT-1004",
                    FirstName = "James",
                    LastName = "Anderson",
                    Age = 61,
                    DateOfBirth = new DateTime(1965, 2, 18),
                    Gender = "Male",
                    Phone = "555-612-7733",
                    Email = "james.anderson@example.com",
                    Address = "890 Cedar Park Way",
                    City = "Cedar Park",
                    State = "TX",
                    PostalCode = "78613",
                    BloodGroup = "AB-",
                    EmergencyContactName = "Linda Anderson",
                    EmergencyContactPhone = "555-612-7734",
                    InsuranceProvider = "Cigna",
                    InsurancePolicyNumber = "CIG-312458",
                    RegistrationSource = "Manual",
                    Notes = "Knee replacement consultation",
                    CreatedAt = now.AddDays(-1)
                },
                new Patient
                {
                    PatientCode = "PAT-1005",
                    FirstName = "Olivia",
                    LastName = "Chen",
                    Age = 41,
                    DateOfBirth = new DateTime(1985, 6, 30),
                    Gender = "Female",
                    Phone = "555-908-3344",
                    Email = "olivia.chen@example.com",
                    Address = "205 Barton Springs Rd",
                    City = "Austin",
                    State = "TX",
                    PostalCode = "78704",
                    BloodGroup = "O-",
                    EmergencyContactName = "Daniel Chen",
                    EmergencyContactPhone = "555-908-3345",
                    InsuranceProvider = "BlueCross BlueShield",
                    InsurancePolicyNumber = "BCBS-771234",
                    RegistrationSource = "Manual",
                    Notes = "Routine physical therapy intake",
                    CreatedAt = now
                },
                new Patient
                {
                    PatientCode = "PAT-1006",
                    FirstName = "Liam",
                    LastName = "OConnor",
                    Age = 37,
                    DateOfBirth = new DateTime(1989, 9, 12),
                    Gender = "Male",
                    Phone = "555-443-9901",
                    Email = "liam.oconnor@example.com",
                    Address = "512 Lamar Blvd",
                    City = "Austin",
                    State = "TX",
                    PostalCode = "78703",
                    BloodGroup = "A-",
                    EmergencyContactName = "Claire OConnor",
                    EmergencyContactPhone = "555-443-9902",
                    InsuranceProvider = "Humana",
                    InsurancePolicyNumber = "HUM-550192",
                    RegistrationSource = "AI",
                    Notes = "Registered via AI intake form",
                    CreatedAt = now
                }
            };

            context.Patients.AddRange(patients);
            await context.SaveChangesAsync();

            var preAuths = new List<PreAuthorization>
            {
                new PreAuthorization
                {
                    RequestNumber = $"PA-{now.Year}-1001",
                    PatientId = patients[0].Id,
                    InsuranceProvider = "BlueCross BlueShield",
                    PolicyNumber = "BCBS-884920",
                    ProcedureCode = "CPT-73721",
                    ProcedureName = "MRI Lower Extremity Joint",
                    Diagnosis = "M23.20 - Derangement of meniscus",
                    Urgency = "Routine",
                    EstimatedCost = 1450.00m,
                    ClinicalNotes = "Persistent right knee pain for 6 weeks after sports injury.",
                    Status = "Approved",
                    SubmittedBy = "Sarah Jenkins",
                    SubmittedAt = now.AddDays(-2)
                },
                new PreAuthorization
                {
                    RequestNumber = $"PA-{now.Year}-1002",
                    PatientId = patients[1].Id,
                    InsuranceProvider = "Aetna Health",
                    PolicyNumber = "AET-442109",
                    ProcedureCode = "CPT-93306",
                    ProcedureName = "Transthoracic Echocardiogram",
                    Diagnosis = "I10 - Essential hypertension",
                    Urgency = "Urgent",
                    EstimatedCost = 980.00m,
                    ClinicalNotes = "Requested by cardiology for chest discomfort evaluation.",
                    Status = "Pending",
                    SubmittedBy = "Sarah Jenkins",
                    SubmittedAt = now.AddDays(-1)
                },
                new PreAuthorization
                {
                    RequestNumber = $"PA-{now.Year}-1003",
                    PatientId = patients[2].Id,
                    InsuranceProvider = "UnitedHealthcare",
                    PolicyNumber = "UHC-991024",
                    ProcedureCode = "CPT-70553",
                    ProcedureName = "MRI Brain with Contrast",
                    Diagnosis = "G43.909 - Migraine, unspecified",
                    Urgency = "Routine",
                    EstimatedCost = 2150.00m,
                    ClinicalNotes = "Chronic migraines unresponsive to first-line medication.",
                    Status = "In Review",
                    SubmittedBy = "Sarah Jenkins",
                    SubmittedAt = now.AddHours(-12)
                },
                new PreAuthorization
                {
                    RequestNumber = $"PA-{now.Year}-1004",
                    PatientId = patients[3].Id,
                    InsuranceProvider = "Cigna",
                    PolicyNumber = "CIG-312458",
                    ProcedureCode = "CPT-27447",
                    ProcedureName = "Total Knee Arthroplasty",
                    Diagnosis = "M17.11 - Unilateral primary osteoarthritis",
                    Urgency = "Urgent",
                    EstimatedCost = 18500.00m,
                    ClinicalNotes = "Severe osteoarthritis documented on weight-bearing X-rays.",
                    Status = "Pending",
                    SubmittedBy = "Sarah Jenkins",
                    SubmittedAt = now.AddHours(-3)
                }
            };

            context.PreAuthorizations.AddRange(preAuths);
            await context.SaveChangesAsync();
        }
    }
}
