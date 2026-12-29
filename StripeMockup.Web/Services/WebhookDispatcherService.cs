namespace StripeMockup.Web.Services;

public class WebhookDispatcherService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly MockStripeStore _store;

    public WebhookDispatcherService(
        IHttpClientFactory httpClientFactory,
        MockStripeStore store)
    {
        _httpClientFactory = httpClientFactory;
        _store = store;
    }

    public async Task DispatchCheckoutCompletedAsync(MockCheckoutSession session)
    {
        if (string.IsNullOrWhiteSpace(session.WebhookUrl))
            return;

        var eventId = $"evt_mock_{Guid.NewGuid():N}";
        var payload = new
        {
            id = eventId,
            type = "checkout.session.completed",
            created = DateTimeOffset.UtcNow.ToUnixTimeSeconds(),
            data = new
            {
                @object = new
                {
                    id = session.Id,
                    mode = session.Mode,
                    payment_status = session.PaymentStatus,
                    customer = session.StripeCustomerId,
                    payment_intent = session.StripePaymentIntentId,
                    subscription = session.StripeSubscriptionId,
                    client_reference_id = session.ClientReferenceId,
                    amount_total = (long)(session.Amount * session.Quantity * 100),
                    currency = session.Currency.ToLowerInvariant(),
                    metadata = session.Metadata
                }
            }
        };

        var log = new WebhookDeliveryLog
        {
            EventId = eventId,
            EventType = "checkout.session.completed",
            TargetUrl = session.WebhookUrl
        };

        try
        {
            var client = _httpClientFactory.CreateClient();
            var json = JsonSerializer.Serialize(payload);
            using var content = new StringContent(json, Encoding.UTF8, "application/json");
            content.Headers.Add("Stripe-Mock-Signature", "mock_sig_valid");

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
