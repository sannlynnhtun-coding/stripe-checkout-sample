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

    [HttpPost("{id}/request-otp")]
    [ValidateAntiForgeryToken]
    public IActionResult RequestOtp(string id, string provider, string phoneOrAccount)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound();

        session.SelectedProvider = string.IsNullOrWhiteSpace(provider) ? "KBZPay" : provider;
        session.CustomerPhoneOrAccount = phoneOrAccount;
        session.GeneratedOtp = Random.Shared.Next(100000, 999999).ToString();

        return RedirectToAction(nameof(Otp), new { id });
    }

    [HttpGet("{id}/otp")]
    public IActionResult Otp(string id)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound("MyanmarPay session not found.");

        if (string.IsNullOrWhiteSpace(session.GeneratedOtp))
            return RedirectToAction(nameof(Pay), new { id });

        return View(session);
    }

    [HttpPost("{id}/send-otp")]
    public IActionResult SendOtp(string id)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound();

        var otp = Random.Shared.Next(100000, 999999).ToString();
        session.GeneratedOtp = otp;

        return Ok(new { otp });
    }

    [HttpPost("{id}/complete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Complete(string id, string? otpCode)
    {
        var session = _store.GetSession(id);
        if (session is null)
            return NotFound();

        if (string.IsNullOrWhiteSpace(session.GeneratedOtp) ||
            !string.Equals(otpCode?.Trim(), session.GeneratedOtp, StringComparison.Ordinal))
        {
            TempData["OtpError"] = "Invalid or missing OTP. Please enter the 6-digit code.";
            return RedirectToAction(nameof(Otp), new { id });
        }

        if (session.Status == "open")
        {
            session.Status = "complete";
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
