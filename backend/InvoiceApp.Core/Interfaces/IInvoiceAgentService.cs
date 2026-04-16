using InvoiceApp.Core.DTOs;

namespace InvoiceApp.Core.Interfaces;

public interface IInvoiceAgentService
{
    Task<AgentChatResponse> ChatAsync(
        AgentChatRequest request,
        Guid userId,
        bool isSuperAdmin,
        CancellationToken ct = default);
}
