namespace EcomStore.Web.Services;

public class StoreDataService
{
    private long _nextOrderId = 1;
    private long _nextSubscriptionId = 1;

    private readonly List<ProductPriceItem> _catalog = new()
    {
        new ProductPriceItem
        {
            ProductPriceId = 1,
            ProductName = "Developer License",
            Description = "Lifetime single-developer license with full source access.",
            StripePriceId = "price_mock_dev_license",
            PriceType = "OneTime",
            Amount = 49.00m,
            Currency = "USD"
        },
        new ProductPriceItem
        {
            ProductPriceId = 2,
            ProductName = "Pro Monthly",
            Description = "Monthly recurring subscription with priority support.",
            StripePriceId = "price_mock_pro_monthly",
            PriceType = "Recurring",
            Amount = 19.00m,
            Currency = "USD",
            BillingInterval = "month"
        },
        new ProductPriceItem
        {
            ProductPriceId = 3,
            ProductName = "Pro Yearly",
            Description = "Annual recurring subscription (2 months free).",
            StripePriceId = "price_mock_pro_yearly",
            PriceType = "Recurring",
            Amount = 190.00m,
            Currency = "USD",
            BillingInterval = "year"
        }
    };

    private readonly ConcurrentDictionary<long, StoreOrder> _orders = new();
    private readonly ConcurrentDictionary<long, StoreSubscription> _subscriptions = new();
    private readonly ConcurrentDictionary<string, byte> _processedEvents = new();

    public IReadOnlyList<ProductPriceItem> GetCatalog() => _catalog;

    public ProductPriceItem? GetPrice(int productPriceId)
        => _catalog.FirstOrDefault(x => x.ProductPriceId == productPriceId);

    public StoreOrder CreateOrder(ProductPriceItem price, int quantity)
    {
        var orderId = Interlocked.Increment(ref _nextOrderId);
        var order = new StoreOrder
        {
            OrderId = orderId,
            OrderNo = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{orderId:D4}",
            ProductPriceId = price.ProductPriceId,
            ProductName = price.ProductName,
            Quantity = quantity,
            TotalAmount = price.Amount * quantity,
            Currency = price.Currency,
            OrderStatus = "Pending"
        };

        _orders[orderId] = order;
        return order;
    }

    public StoreOrder? GetOrder(long orderId)
    {
        _orders.TryGetValue(orderId, out var order);
        return order;
    }

    public IReadOnlyList<StoreOrder> GetOrders()
        => _orders.Values.OrderByDescending(x => x.CreatedDateTime).ToList();

    public IReadOnlyList<StoreSubscription> GetSubscriptions()
        => _subscriptions.Values.OrderByDescending(x => x.CreatedDateTime).ToList();

    public bool TryMarkEventProcessed(string eventId)
        => _processedEvents.TryAdd(eventId, 1);

    public void AddSubscription(string productName, string stripeCustomerId, string stripeSubscriptionId)
    {
        var subId = Interlocked.Increment(ref _nextSubscriptionId);
        _subscriptions[subId] = new StoreSubscription
        {
            SubscriptionId = subId,
            ProductName = productName,
            StripeCustomerId = stripeCustomerId,
            StripeSubscriptionId = stripeSubscriptionId,
            SubscriptionStatus = "Active"
        };
    }

    public bool CancelSubscription(long subscriptionId)
    {
        if (!_subscriptions.TryGetValue(subscriptionId, out var sub))
            return false;

        sub.SubscriptionStatus = "Cancelled";
        sub.CancelledDateTime = DateTime.UtcNow;
        return true;
    }
}
