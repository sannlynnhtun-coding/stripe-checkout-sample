namespace MyanmarPayMockup.Web.Controllers;

[Route("pay")]
public class PayPageController : Controller
{
    private readonly MyanmarPayStore _store;
    private readonly MyanmarPayWebhookService _webhookService;

    public PayPageController(
        MyanmarPayStore store,
        MyanmarPayWebhookService webhookService)
    {
        _store = store;
        _webhookService = webhookService;
    }

    [HttpGet("{id}")]
    public IActionResult Pay(string id)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound("MyanmarPay session not found.");

        ViewBag.Providers = MyanmarPayStore.SupportedProviders;
        return View(session);
    }

    [HttpPost("{id}/complete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Complete(string id, string provider, string phoneOrAccount)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound();

        if (session.Status == "open")
        {
            session.Status = "complete";
            session.SelectedProvider = string.IsNullOrWhiteSpace(provider) ? "KBZPay" : provider;
            session.CustomerPhoneOrAccount = phoneOrAccount;
            session.TransactionRef = $"MMTX-{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid():N}"[..24];

            await _webhookService.DispatchPaymentCompletedAsync(session);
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
            session.Status = "cancelled";

        return Redirect(session.CancelUrl);
    }
}
