namespace StripeMockup.Web.Services;

public class MockStripeStore
{
    private readonly ConcurrentDictionary<string, MockCheckoutSession> _sessions = new();
    private readonly ConcurrentQueue<WebhookDeliveryLog> _webhookLogs = new();

    public void AddSession(MockCheckoutSession session)
    {
        _sessions[session.Id] = session;
    }

    public MockCheckoutSession? GetSession(string id)
    {
        _sessions.TryGetValue(id, out var session);
        return session;
    }

    public IReadOnlyList<MockCheckoutSession> GetAllSessions()
    {
        return _sessions.Values
            .OrderByDescending(x => x.CreatedUtc)
            .ToList();
    }

    public void AddWebhookLog(WebhookDeliveryLog log)
    {
        _webhookLogs.Enqueue(log);
    }

    public IReadOnlyList<WebhookDeliveryLog> GetWebhookLogs()
    {
        return _webhookLogs
            .OrderByDescending(x => x.SentUtc)
            .ToList();
    }
}
