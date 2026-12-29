namespace EcomStore.Web.Controllers;

public class CheckoutController : Controller
{
    private readonly StoreDataService _store;
    private readonly StripeMockupClient _stripeMockup;
    private readonly MyanmarPayMockupClient _myanmarPayMockup;
    private readonly IConfiguration _configuration;

    public CheckoutController(
        StoreDataService store,
        StripeMockupClient stripeMockup,
        MyanmarPayMockupClient myanmarPayMockup,
        IConfiguration configuration)
    {
        _store = store;
        _stripeMockup = stripeMockup;
        _myanmarPayMockup = myanmarPayMockup;
        _configuration = configuration;
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Start(
        int productPriceId,
        int quantity = 1,
        string paymentGateway = "stripe")
    {
        if (quantity <= 0)
            return BadRequest("Invalid quantity.");

        var price = _store.GetPrice(productPriceId);
        if (price is null)
            return NotFound("Product price not found.");

        var order = _store.CreateOrder(price, quantity);
        var ecomBaseUrl = _configuration["EcomStore:BaseUrl"] ?? $"{Request.Scheme}://{Request.Host}";
        var isMyanmarPay = string.Equals(paymentGateway, "myanmarpay", StringComparison.OrdinalIgnoreCase);

        var sessionRequest = new CreateMockSessionRequest
        {
            Mode = price.PriceType == "Recurring" ? "subscription" : "payment",
            ProductName = price.ProductName,
            Amount = price.Amount,
            Currency = price.Currency,
            Quantity = quantity,
            BillingInterval = price.BillingInterval,
            CustomerEmail = "customer@example.com",
            ClientReferenceId = order.OrderNo,
            SuccessUrl = $"{ecomBaseUrl}/Checkout/Success?session_id={{CHECKOUT_SESSION_ID}}",
            CancelUrl = $"{ecomBaseUrl}/Checkout/Cancel",
            WebhookUrl = isMyanmarPay
                ? $"{ecomBaseUrl}/api/myanmarpay/webhook"
                : $"{ecomBaseUrl}/api/stripe/webhook",
            Metadata = new Dictionary<string, string>
            {
                ["OrderId"] = order.OrderId.ToString(),
                ["ProductPriceId"] = price.ProductPriceId.ToString()
            }
        };

        var session = isMyanmarPay
            ? await _myanmarPayMockup.CreatePaymentSessionAsync(sessionRequest)
            : await _stripeMockup.CreateCheckoutSessionAsync(sessionRequest);

        if (session is null || string.IsNullOrWhiteSpace(session.Url))
        {
            order.OrderStatus = "CheckoutCreationFailed";
            return BadRequest($"Unable to create mock checkout session. Ensure {(isMyanmarPay ? "MyanmarPayMockup.Web" : "StripeMockup.Web")} is running.");
        }

        order.StripeSessionId = session.Id;
        return Redirect(session.Url);
    }

    [HttpGet]
    public IActionResult Success(string? session_id)
    {
        ViewBag.SessionId = session_id;
        var order = string.IsNullOrWhiteSpace(session_id)
            ? null
            : _store.GetOrders().FirstOrDefault(x => x.StripeSessionId == session_id);

        return View(order);
    }

    [HttpGet]
    public IActionResult Cancel()
    {
        return View();
    }
}
