namespace MyanmarPayMockup.Web.Services;

public class MyanmarPayStore
{
    private readonly ConcurrentDictionary<string, MyanmarPaySession> _sessions = new();
    private readonly ConcurrentQueue<MyanmarPayWebhookLog> _webhookLogs = new();

    public static readonly IReadOnlyList<(string Code, string Name, string Category)> SupportedProviders = new[]
    {
        ("KBZPay", "KBZPay", "Mobile Wallet"),
        ("AYAPay", "AYA Pay", "Mobile Wallet"),
        ("WavePay", "WavePay", "Mobile Wallet"),
        ("uabPay", "uabPay", "Mobile Wallet"),
        ("CBPay", "CB Pay", "Mobile Wallet"),
        ("MABBank", "MAB Bank (Mobile Banking)", "Bank Transfer"),
        ("YomaBank", "Yoma Bank (Next Mobile)", "Bank Transfer")
    };

    public void AddSession(MyanmarPaySession session)
    {
        _sessions[session.Id] = session;
    }

    public MyanmarPaySession? GetSession(string id)
    {
        _sessions.TryGetValue(id, out var session);
        return session;
    }

    public IReadOnlyList<MyanmarPaySession> GetAllSessions()
    {
        return _sessions.Values
            .OrderByDescending(x => x.CreatedUtc)
            .ToList();
    }

    public void AddWebhookLog(MyanmarPayWebhookLog log)
    {
        _webhookLogs.Enqueue(log);
    }

    public IReadOnlyList<MyanmarPayWebhookLog> GetWebhookLogs()
    {
        return _webhookLogs
            .OrderByDescending(x => x.SentUtc)
            .ToList();
    }
}
