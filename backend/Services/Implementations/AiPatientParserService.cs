using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using backend.DTOs;
using backend.Services.Interfaces;

namespace backend.Services.Implementations;

public class AiPatientParserService : IAiPatientParserService
{
    private readonly IConfiguration _configuration;
    private readonly IHttpClientFactory _httpClientFactory;

    public AiPatientParserService(IConfiguration configuration, IHttpClientFactory httpClientFactory)
    {
        _configuration = configuration;
        _httpClientFactory = httpClientFactory;
    }

    public async Task<AiExtractResponse> ExtractPatientInfoAsync(string rawText)
    {
        var apiKey = _configuration["AiSettings:ApiKey"];
        if (!string.IsNullOrWhiteSpace(apiKey))
        {
            var aiResult = await TryExtractWithOpenAiAsync(rawText, apiKey);
            if (aiResult != null)
            {
                aiResult.ExtractionMode = "OpenAI";
                aiResult.ExtractedFields = CollectPopulatedFields(aiResult);
                return aiResult;
            }
        }

        var fallbackResult = ParseWithRules(rawText);
        fallbackResult.ExtractionMode = "SmartParser";
        fallbackResult.ExtractedFields = CollectPopulatedFields(fallbackResult);
        return fallbackResult;
    }

    private async Task<AiExtractResponse?> TryExtractWithOpenAiAsync(string rawText, string apiKey)
    {
        try
        {
            var endpoint = _configuration["AiSettings:Endpoint"] ?? "https://api.openai.com/v1/chat/completions";
            var model = _configuration["AiSettings:Model"] ?? "gpt-4o-mini";
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

            var payload = new
            {
                model,
                response_format = new { type = "json_object" },
                messages = new object[]
                {
                    new
                    {
                        role = "system",
                        content = "Extract patient registration demographics from text as JSON with keys: firstName, lastName, age (number), dateOfBirth (YYYY-MM-DD or null), gender (Male/Female/Other), phone, email, address, city, state, postalCode, bloodGroup, emergencyContactName, emergencyContactPhone, insuranceProvider, insurancePolicyNumber, notes."
                    },
                    new
                    {
                        role = "user",
                        content = rawText
                    }
                }
            };

            var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
            var response = await client.PostAsync(endpoint, content);
            if (!response.IsSuccessStatusCode)
            {
                return null;
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(responseJson);
            var messageContent = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            if (string.IsNullOrWhiteSpace(messageContent))
            {
                return null;
            }

            return JsonSerializer.Deserialize<AiExtractResponse>(messageContent, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
        }
        catch
        {
            return null;
        }
    }

    private static AiExtractResponse ParseWithRules(string text)
    {
        var result = new AiExtractResponse();
        var normalized = text.Replace("\r\n", "\n");

        var nameValue = ExtractLabeledValue(normalized, new[] { "Patient Name", "Full Name", "Name", "Patient" });
        if (string.IsNullOrWhiteSpace(nameValue))
        {
            var proseName = Regex.Match(normalized, @"(?:patient|name is|for)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)");
            if (proseName.Success)
            {
                nameValue = proseName.Groups[1].Value.Trim();
            }
        }

        if (!string.IsNullOrWhiteSpace(nameValue))
        {
            var parts = nameValue.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            result.FirstName = parts.Length > 0 ? parts[0] : string.Empty;
            result.LastName = parts.Length > 1 ? string.Join(" ", parts.Skip(1)) : string.Empty;
        }

        var dobValue = ExtractLabeledValue(normalized, new[] { "DOB", "Date of Birth", "Birth Date" });
        if (!string.IsNullOrWhiteSpace(dobValue) && DateTime.TryParse(dobValue, out var dob))
        {
            result.DateOfBirth = dob;
            var today = DateTime.Today;
            var calculatedAge = today.Year - dob.Year;
            if (dob.Date > today.AddYears(-calculatedAge))
            {
                calculatedAge--;
            }
            result.Age = Math.Max(0, calculatedAge);
        }

        var ageValue = ExtractLabeledValue(normalized, new[] { "Age" });
        if (!string.IsNullOrWhiteSpace(ageValue))
        {
            var ageDigits = Regex.Match(ageValue, @"\d+");
            if (ageDigits.Success && int.TryParse(ageDigits.Value, out var parsedAge))
            {
                result.Age = parsedAge;
            }
        }
        else if (result.Age == 0)
        {
            var proseAge = Regex.Match(normalized, @"\b(\d{1,3})\s*(?:years?\s*old|yrs?\s*old|y/o|yo)\b", RegexOptions.IgnoreCase);
            if (proseAge.Success && int.TryParse(proseAge.Groups[1].Value, out var parsedProseAge))
            {
                result.Age = parsedProseAge;
            }
        }

        var genderValue = ExtractLabeledValue(normalized, new[] { "Gender", "Sex" });
        if (string.IsNullOrWhiteSpace(genderValue))
        {
            var proseGender = Regex.Match(normalized, @"\b(male|female|non-binary|other)\b", RegexOptions.IgnoreCase);
            if (proseGender.Success)
            {
                genderValue = proseGender.Groups[1].Value;
            }
        }

        if (!string.IsNullOrWhiteSpace(genderValue))
        {
            if (genderValue.StartsWith("m", StringComparison.OrdinalIgnoreCase))
            {
                result.Gender = "Male";
            }
            else if (genderValue.StartsWith("f", StringComparison.OrdinalIgnoreCase))
            {
                result.Gender = "Female";
            }
            else
            {
                result.Gender = "Other";
            }
        }

        var emailMatch = Regex.Match(normalized, @"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}");
        if (emailMatch.Success)
        {
            result.Email = emailMatch.Value.Trim();
        }

        var phoneValue = ExtractLabeledValue(normalized, new[] { "Phone", "Mobile", "Contact", "Tel", "Phone Number" });
        if (!string.IsNullOrWhiteSpace(phoneValue))
        {
            var phoneMatch = Regex.Match(phoneValue, @"[\+\d][\d\s\-\(\)]{7,18}\d");
            result.Phone = phoneMatch.Success ? phoneMatch.Value.Trim() : phoneValue.Trim();
        }
        else
        {
            var phoneMatch = Regex.Match(normalized, @"(\+?\d{1,3}[\s\-]?)?(\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{4})");
            if (phoneMatch.Success)
            {
                result.Phone = phoneMatch.Value.Trim();
            }
        }

        var addressValue = ExtractLabeledValue(normalized, new[] { "Address", "Street", "Residence" });
        if (!string.IsNullOrWhiteSpace(addressValue))
        {
            var addrParts = addressValue.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            result.Address = addrParts.Length > 0 ? addrParts[0] : addressValue;
            if (addrParts.Length >= 2)
            {
                result.City = addrParts[1];
            }
            if (addrParts.Length >= 3)
            {
                var stateZip = addrParts[2].Split(' ', StringSplitOptions.RemoveEmptyEntries);
                result.State = stateZip.Length > 0 ? stateZip[0] : string.Empty;
                if (stateZip.Length > 1)
                {
                    result.PostalCode = stateZip[1];
                }
            }
        }

        var cityValue = ExtractLabeledValue(normalized, new[] { "City" });
        if (!string.IsNullOrWhiteSpace(cityValue))
        {
            result.City = cityValue;
        }

        var stateValue = ExtractLabeledValue(normalized, new[] { "State" });
        if (!string.IsNullOrWhiteSpace(stateValue))
        {
            result.State = stateValue;
        }

        var postalValue = ExtractLabeledValue(normalized, new[] { "Postal Code", "Postal", "Zip Code", "Zip", "Pin Code" });
        if (!string.IsNullOrWhiteSpace(postalValue))
        {
            result.PostalCode = postalValue;
        }

        var bloodValue = ExtractLabeledValue(normalized, new[] { "Blood Group", "Blood Type", "Blood" });
        if (string.IsNullOrWhiteSpace(bloodValue))
        {
            var bloodMatch = Regex.Match(normalized, @"\b(AB|A|B|O)[+-]\b");
            if (bloodMatch.Success)
            {
                bloodValue = bloodMatch.Value;
            }
        }
        result.BloodGroup = bloodValue;

        var emergencyValue = ExtractLabeledValue(normalized, new[] { "Emergency Contact", "Emergency" });
        if (!string.IsNullOrWhiteSpace(emergencyValue))
        {
            var ecPhoneMatch = Regex.Match(emergencyValue, @"(\+?\d[\d\s\-\(\)]{7,18}\d)");
            if (ecPhoneMatch.Success)
            {
                result.EmergencyContactPhone = ecPhoneMatch.Value.Trim();
                result.EmergencyContactName = emergencyValue.Replace(ecPhoneMatch.Value, string.Empty).Trim(' ', '-', ',', '(', ')');
            }
            else
            {
                result.EmergencyContactName = emergencyValue;
            }
        }

        result.InsuranceProvider = ExtractLabeledValue(normalized, new[] { "Insurance Provider", "Insurance", "Insurer", "Payer" });
        result.InsurancePolicyNumber = ExtractLabeledValue(normalized, new[] { "Policy Number", "Policy No", "Policy", "Member ID" });

        var notesValue = ExtractLabeledValue(normalized, new[] { "Notes", "Chief Complaint", "Complaint", "Symptoms", "Reason" });
        if (!string.IsNullOrWhiteSpace(notesValue))
        {
            result.Notes = notesValue;
        }

        return result;
    }

    private static string? ExtractLabeledValue(string text, IEnumerable<string> labels)
    {
        foreach (var label in labels)
        {
            var pattern = $@"(?im)^\s*{Regex.Escape(label)}\s*[:\-]\s*(.+)$";
            var match = Regex.Match(text, pattern);
            if (match.Success)
            {
                return match.Groups[1].Value.Trim();
            }

            var inlinePattern = $@"(?i)\b{Regex.Escape(label)}\s*[:\-]\s*([^;\n]+)";
            var inlineMatch = Regex.Match(text, inlinePattern);
            if (inlineMatch.Success)
            {
                return inlineMatch.Groups[1].Value.Trim();
            }
        }

        return null;
    }

    private static List<string> CollectPopulatedFields(AiExtractResponse dto)
    {
        var fields = new List<string>();
        if (!string.IsNullOrWhiteSpace(dto.FirstName)) fields.Add("FirstName");
        if (!string.IsNullOrWhiteSpace(dto.LastName)) fields.Add("LastName");
        if (dto.Age > 0) fields.Add("Age");
        if (dto.DateOfBirth.HasValue) fields.Add("DateOfBirth");
        if (!string.IsNullOrWhiteSpace(dto.Gender)) fields.Add("Gender");
        if (!string.IsNullOrWhiteSpace(dto.Phone)) fields.Add("Phone");
        if (!string.IsNullOrWhiteSpace(dto.Email)) fields.Add("Email");
        if (!string.IsNullOrWhiteSpace(dto.Address)) fields.Add("Address");
        if (!string.IsNullOrWhiteSpace(dto.City)) fields.Add("City");
        if (!string.IsNullOrWhiteSpace(dto.State)) fields.Add("State");
        if (!string.IsNullOrWhiteSpace(dto.PostalCode)) fields.Add("PostalCode");
        if (!string.IsNullOrWhiteSpace(dto.BloodGroup)) fields.Add("BloodGroup");
        if (!string.IsNullOrWhiteSpace(dto.EmergencyContactName)) fields.Add("EmergencyContactName");
        if (!string.IsNullOrWhiteSpace(dto.EmergencyContactPhone)) fields.Add("EmergencyContactPhone");
        if (!string.IsNullOrWhiteSpace(dto.InsuranceProvider)) fields.Add("InsuranceProvider");
        if (!string.IsNullOrWhiteSpace(dto.InsurancePolicyNumber)) fields.Add("InsurancePolicyNumber");
        if (!string.IsNullOrWhiteSpace(dto.Notes)) fields.Add("Notes");
        return fields;
    }
}
