namespace MyanmarPayMockup.Web.Controllers;

[ApiController]
[Route("v1/payments/sessions")]
public class PaymentsApiController : ControllerBase
{
    private readonly MyanmarPayStore _store;

    public PaymentsApiController(MyanmarPayStore store)
    {
        _store = store;
    }

    [HttpPost]
    public IActionResult Create([FromBody] CreateMyanmarPaySessionRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.SuccessUrl) || string.IsNullOrWhiteSpace(request.CancelUrl))
            return BadRequest("SuccessUrl and CancelUrl are required.");

        var sessionId = $"mm_pay_{Guid.NewGuid():N}";
        var session = new MyanmarPaySession
        {
            Id = sessionId,
            Mode = request.Mode,
            ProductName = request.ProductName,
            Amount = request.Amount,
            Currency = request.Currency,
            Quantity = request.Quantity,
            BillingInterval = request.BillingInterval,
            ClientReferenceId = request.ClientReferenceId,
            SuccessUrl = request.SuccessUrl,
            CancelUrl = request.CancelUrl,
            WebhookUrl = request.WebhookUrl,
            Metadata = request.Metadata
        };

        _store.AddSession(session);

        var baseUrl = $"{Request.Scheme}://{Request.Host}";
        var checkoutUrl = $"{baseUrl}/pay/{sessionId}";

        return Ok(new CreateMyanmarPaySessionResponse
        {
            Id = sessionId,
            Url = checkoutUrl
        });
    }
}
