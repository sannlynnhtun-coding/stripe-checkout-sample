namespace EcomStore.Web.Controllers;

[ApiController]
[Route("api/myanmarpay/webhook")]
public class MyanmarPayWebhookController : ControllerBase
{
    private readonly StoreDataService _store;

    public MyanmarPayWebhookController(StoreDataService store)
    {
        _store = store;
    }

    [HttpPost]
    public async Task<IActionResult> Handle()
    {
        using var reader = new StreamReader(Request.Body);
        var json = await reader.ReadToEndAsync();

        if (string.IsNullOrWhiteSpace(json))
            return BadRequest();

        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;

        var eventId = root.GetProperty("id").GetString() ?? string.Empty;
        var eventType = root.GetProperty("type").GetString() ?? string.Empty;

        if (!_store.TryMarkEventProcessed(eventId))
            return Ok();

        if (eventType == "payment.completed")
        {
            var obj = root.GetProperty("data").GetProperty("object");
            var mode = obj.GetProperty("mode").GetString();
            var provider = obj.GetProperty("provider").GetString() ?? "KBZPay";
            var txRef = obj.GetProperty("transaction_ref").GetString() ?? string.Empty;

            if (obj.TryGetProperty("metadata", out var metadata) &&
                metadata.TryGetProperty("OrderId", out var orderIdProp) &&
                long.TryParse(orderIdProp.GetString(), out var orderId))
            {
                var order = _store.GetOrder(orderId);
                if (order is not null)
                {
                    order.OrderStatus = "Paid";
                    order.StripePaymentIntentId = $"{provider}:{txRef}";

                    if (mode == "subscription")
                    {
                        _store.AddSubscription(
                            order.ProductName,
                            provider,
                            $"mm_sub_{txRef}");
                    }
                }
            }
        }

        return Ok();
    }
}
