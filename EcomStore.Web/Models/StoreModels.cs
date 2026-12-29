namespace EcomStore.Web.Models;

public class ProductPriceItem
{
    public int ProductPriceId { get; set; }

    public string ProductName { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string StripePriceId { get; set; } = string.Empty;

    public string PriceType { get; set; } = "OneTime";

    public decimal Amount { get; set; }

    public string Currency { get; set; } = "USD";

    public string? BillingInterval { get; set; }
}

public class StoreOrder
{
    public long OrderId { get; set; }

    public string OrderNo { get; set; } = string.Empty;

    public int ProductPriceId { get; set; }

    public string ProductName { get; set; } = string.Empty;

    public int Quantity { get; set; }

    public decimal TotalAmount { get; set; }

    public string Currency { get; set; } = "USD";

    public string OrderStatus { get; set; } = "Pending";

    public string? StripeSessionId { get; set; }

    public string? StripePaymentIntentId { get; set; }

    public DateTime CreatedDateTime { get; set; } = DateTime.UtcNow;
}

public class StoreSubscription
{
    public long SubscriptionId { get; set; }

    public string ProductName { get; set; } = string.Empty;

    public string StripeCustomerId { get; set; } = string.Empty;

    public string StripeSubscriptionId { get; set; } = string.Empty;

    public string SubscriptionStatus { get; set; } = "Active";

    public DateTime CreatedDateTime { get; set; } = DateTime.UtcNow;

    public DateTime? CancelledDateTime { get; set; }
}

public class CreateMockSessionRequest
{
    public string Mode { get; set; } = "payment";

    public string ProductName { get; set; } = string.Empty;

    public decimal Amount { get; set; }

    public string Currency { get; set; } = "USD";

    public int Quantity { get; set; } = 1;

    public string? BillingInterval { get; set; }

    public string CustomerEmail { get; set; } = "customer@example.com";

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
