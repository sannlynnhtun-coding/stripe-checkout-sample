namespace StripeMockup.Web.Controllers;

[Route("pay")]
public class CheckoutPageController : Controller
{
    private readonly MockStripeStore _store;
    private readonly WebhookDispatcherService _webhookDispatcher;

    public CheckoutPageController(
        MockStripeStore store,
        WebhookDispatcherService webhookDispatcher)
    {
        _store = store;
        _webhookDispatcher = webhookDispatcher;
    }

    [HttpGet("{id}")]
    public IActionResult Pay(string id)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound("Mock Stripe Checkout session not found.");

        return View(session);
    }

    [HttpPost("{id}/complete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Complete(string id, string? cardNumber)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound();

        if (session.Status == "open")
        {
            session.Status = "complete";
            session.PaymentStatus = "paid";
            session.StripeCustomerId ??= $"cus_mock_{Guid.NewGuid():N}"[..18];

            if (session.Mode == "subscription")
            {
                session.StripeSubscriptionId = $"sub_mock_{Guid.NewGuid():N}"[..18];
            }
            else
            {
                session.StripePaymentIntentId = $"pi_mock_{Guid.NewGuid():N}"[..18];
            }

            await _webhookDispatcher.DispatchCheckoutCompletedAsync(session);
        }

        var redirectUrl = session.SuccessUrl.Replace("{CHECKOUT_SESSION_ID}", session.Id);
        return Redirect(redirectUrl);
    }

    [HttpPost("{id}/cancel")]
    [ValidateAntiForgeryToken]
    public IActionResult Cancel(string id)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound();

        if (session.Status == "open")
            session.Status = "expired";

        return Redirect(session.CancelUrl);
    }
}
