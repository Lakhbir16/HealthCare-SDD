using backend.DTOs;

namespace backend.Services.Interfaces;

public interface IAiPatientParserService
{
    Task<AiExtractResponse> ExtractPatientInfoAsync(string rawText);
}
