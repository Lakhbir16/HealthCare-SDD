using backend.Data;
using backend.Models;
using backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories.Implementations;

public class PreAuthorizationRepository : IPreAuthorizationRepository
{
    private readonly AppDbContext _context;

    public PreAuthorizationRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<PreAuthorization>> GetAllAsync(string? status = null, int? patientId = null)
    {
        var query = _context.PreAuthorizations
            .Include(pa => pa.Patient)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status) && status != "All")
        {
            query = query.Where(pa => pa.Status == status);
        }

        if (patientId.HasValue)
        {
            query = query.Where(pa => pa.PatientId == patientId.Value);
        }

        return await query.OrderByDescending(pa => pa.SubmittedAt).ToListAsync();
    }

    public async Task<PreAuthorization?> GetByIdAsync(int id)
    {
        return await _context.PreAuthorizations
            .Include(pa => pa.Patient)
            .FirstOrDefaultAsync(pa => pa.Id == id);
    }

    public async Task<PreAuthorization> CreateAsync(PreAuthorization preAuthorization)
    {
        _context.PreAuthorizations.Add(preAuthorization);
        await _context.SaveChangesAsync();
        return (await GetByIdAsync(preAuthorization.Id))!;
    }

    public async Task<PreAuthorization> UpdateAsync(PreAuthorization preAuthorization)
    {
        _context.PreAuthorizations.Update(preAuthorization);
        await _context.SaveChangesAsync();
        return (await GetByIdAsync(preAuthorization.Id))!;
    }

    public async Task<int> GetCountAsync()
    {
        return await _context.PreAuthorizations.CountAsync();
    }
}
