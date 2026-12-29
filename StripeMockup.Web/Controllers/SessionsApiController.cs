namespace StripeMockup.Web.Controllers;

[ApiController]
[Route("v1/checkout/sessions")]
public class SessionsApiController : ControllerBase
{
    private readonly MockStripeStore _store;

    public SessionsApiController(MockStripeStore store)
    {
        _store = store;
    }

    [HttpPost]
    public IActionResult Create([FromBody] CreateMockSessionRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.SuccessUrl) || string.IsNullOrWhiteSpace(request.CancelUrl))
            return BadRequest("SuccessUrl and CancelUrl are required.");

        var sessionId = $"cs_test_{Guid.NewGuid():N}";
        var session = new MockCheckoutSession
        {
            Id = sessionId,
            Mode = request.Mode,
            ProductName = request.ProductName,
            Amount = request.Amount,
            Currency = request.Currency,
            Quantity = request.Quantity,
            BillingInterval = request.BillingInterval,
            CustomerEmail = request.CustomerEmail,
            ClientReferenceId = request.ClientReferenceId,
            SuccessUrl = request.SuccessUrl,
            CancelUrl = request.CancelUrl,
            WebhookUrl = request.WebhookUrl,
            Metadata = request.Metadata
        };

        _store.AddSession(session);

        var baseUrl = $"{Request.Scheme}://{Request.Host}";
        var checkoutUrl = $"{baseUrl}/pay/{sessionId}";

        return Ok(new CreateMockSessionResponse
        {
            Id = sessionId,
            Url = checkoutUrl
        });
    }
}
