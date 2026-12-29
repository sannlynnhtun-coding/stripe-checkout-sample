namespace EcomStore.Web.Controllers;

[ApiController]
[Route("api/stripe/webhook")]
public class StripeWebhookController : ControllerBase
{
    private readonly StoreDataService _store;

    public StripeWebhookController(StoreDataService store)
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

        if (eventType == "checkout.session.completed")
        {
            var obj = root.GetProperty("data").GetProperty("object");
            var mode = obj.GetProperty("mode").GetString();
            var customerId = obj.GetProperty("customer").GetString() ?? "cus_mock";

            if (obj.TryGetProperty("metadata", out var metadata) &&
                metadata.TryGetProperty("OrderId", out var orderIdProp) &&
                long.TryParse(orderIdProp.GetString(), out var orderId))
            {
                var order = _store.GetOrder(orderId);
                if (order is not null)
                {
                    order.OrderStatus = "Paid";
                    if (obj.TryGetProperty("payment_intent", out var piProp) && piProp.ValueKind == JsonValueKind.String)
                        order.StripePaymentIntentId = piProp.GetString();

                    if (mode == "subscription" &&
                        obj.TryGetProperty("subscription", out var subProp) &&
                        subProp.ValueKind == JsonValueKind.String)
                    {
                        _store.AddSubscription(
                            order.ProductName,
                            customerId,
                            subProp.GetString()!);
                    }
                }
            }
        }

        return Ok();
    }
}
