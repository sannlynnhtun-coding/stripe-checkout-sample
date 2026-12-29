namespace MyanmarPayMockup.Web.Services;

public class MyanmarPayWebhookService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly MyanmarPayStore _store;

    public MyanmarPayWebhookService(
        IHttpClientFactory httpClientFactory,
        MyanmarPayStore store)
    {
        _httpClientFactory = httpClientFactory;
        _store = store;
    }

    public async Task DispatchPaymentCompletedAsync(MyanmarPaySession session)
    {
        if (string.IsNullOrWhiteSpace(session.WebhookUrl))
            return;

        var eventId = $"mmp_evt_{Guid.NewGuid():N}";
        var payload = new
        {
            id = eventId,
            type = "payment.completed",
            created = DateTimeOffset.UtcNow.ToUnixTimeSeconds(),
            data = new
            {
                @object = new
                {
                    id = session.Id,
                    mode = session.Mode,
                    provider = session.SelectedProvider ?? "KBZPay",
                    transaction_ref = session.TransactionRef,
                    client_reference_id = session.ClientReferenceId,
                    amount_total = session.Amount * session.Quantity,
                    currency = session.Currency,
                    metadata = session.Metadata
                }
            }
        };

        var log = new MyanmarPayWebhookLog
        {
            EventId = eventId,
            EventType = "payment.completed",
            Provider = session.SelectedProvider ?? "KBZPay",
            TargetUrl = session.WebhookUrl
        };

        try
        {
            var client = _httpClientFactory.CreateClient();
            var json = JsonSerializer.Serialize(payload);
            using var content = new StringContent(json, Encoding.UTF8, "application/json");
            content.Headers.Add("MyanmarPay-Signature", "mock_mm_sig_valid");

            var response = await client.PostAsync(session.WebhookUrl, content);
            log.StatusCode = (int)response.StatusCode;
            log.Success = response.IsSuccessStatusCode;

            if (!response.IsSuccessStatusCode)
                log.ErrorMessage = $"HTTP {(int)response.StatusCode}";
        }
        catch (Exception ex)
        {
            log.Success = false;
            log.ErrorMessage = ex.Message;
        }

        _store.AddWebhookLog(log);
    }
}
