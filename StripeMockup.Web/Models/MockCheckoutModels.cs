namespace StripeMockup.Web.Models;

public class MockCheckoutSession
{
    public string Id { get; set; } = string.Empty;

    public string Mode { get; set; } = "payment";

    public string ProductName { get; set; } = string.Empty;

    public decimal Amount { get; set; }

    public string Currency { get; set; } = "USD";

    public int Quantity { get; set; } = 1;

    public string? BillingInterval { get; set; }

    public string CustomerEmail { get; set; } = string.Empty;

    public string? ClientReferenceId { get; set; }

    public string SuccessUrl { get; set; } = string.Empty;

    public string CancelUrl { get; set; } = string.Empty;

    public string WebhookUrl { get; set; } = string.Empty;

    public Dictionary<string, string> Metadata { get; set; } = new();

    public string Status { get; set; } = "open";

    public string PaymentStatus { get; set; } = "unpaid";

    public string? StripeCustomerId { get; set; }

    public string? StripePaymentIntentId { get; set; }

    public string? StripeSubscriptionId { get; set; }

    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
}

public class CreateMockSessionRequest
{
    public string Mode { get; set; } = "payment";

    public string ProductName { get; set; } = string.Empty;

    public decimal Amount { get; set; }

    public string Currency { get; set; } = "USD";

    public int Quantity { get; set; } = 1;

    public string? BillingInterval { get; set; }

    public string CustomerEmail { get; set; } = string.Empty;

    public string? ClientReferenceId { get; set; }

    public string SuccessUrl { get; set; } = string.Empty;

    public string CancelUrl { get; set; } = string.Empty;

    public string WebhookUrl { get; set; } = string.Empty;

    public Dictionary<string, string> Metadata { get; set; } = new();
}

public class CreateMockSessionResponse
{
    public string Id { get; set; } = string.Empty;

    public string Url { get; set; } = string.Empty;
}

public class WebhookDeliveryLog
{
    public string EventId { get; set; } = string.Empty;

    public string EventType { get; set; } = string.Empty;

    public string TargetUrl { get; set; } = string.Empty;

    public int? StatusCode { get; set; }

    public bool Success { get; set; }

    public string? ErrorMessage { get; set; }

    public DateTime SentUtc { get; set; } = DateTime.UtcNow;
}
