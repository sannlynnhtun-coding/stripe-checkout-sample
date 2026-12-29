# Stripe Checkout Sample (ASP.NET Core MVC)

A sample solution demonstrating the **Stripe Hosted Checkout** workflow using two separate ASP.NET Core MVC applications:

1. **`EcomStore.Web`** (`http://localhost:5001`) — The e-commerce storefront with product catalog, order creation, checkout initiation, webhook receiver, and order/subscription management.
2. **`StripeMockup.Web`** (`http://localhost:5101`) — A mock Stripe server that simulates Stripe's Checkout Sessions API, Hosted Checkout payment page, and asynchronous webhook delivery.

---

## Project Structure

```text
StripeMockupSolution.slnx
├── EcomStore.Web/                  # E-Commerce Storefront (MVC)
│   ├── Controllers/
│   │   ├── ProductsController.cs   # Product & pricing catalog
│   │   ├── CheckoutController.cs   # Starts checkout, handles Success/Cancel redirects
│   │   ├── OrdersController.cs     # Order history & payment status
│   │   ├── SubscriptionsController.cs
│   │   └── StripeWebhookController.cs # Receives /api/stripe/webhook events
│   └── Services/
│       ├── StoreDataService.cs     # In-memory catalog, orders, subscriptions
│       └── StripeMockupClient.cs   # Typed HttpClient calling StripeMockup.Web
│
└── StripeMockup.Web/               # Mock Stripe Server (MVC)
    ├── Controllers/
    │   ├── SessionsApiController.cs   # POST /v1/checkout/sessions
    │   ├── CheckoutPageController.cs  # GET /pay/{id}, Complete & Cancel actions
    │   └── HomeController.cs          # Dashboard of sessions & webhook logs
    └── Services/
        ├── MockStripeStore.cs         # In-memory sessions & webhook logs
        └── WebhookDispatcherService.cs # Sends checkout.session.completed webhooks
```

---

## Checkout & Webhook Workflow Diagram

```mermaid
sequenceDiagram
    actor Customer
    participant Ecom as EcomStore.Web (:5001)
    participant Stripe as StripeMockup.Web (:5101)

    Customer->>Ecom: 1. Click "Buy Now" on a product/plan
    Ecom->>Ecom: 2. Create Pending Order
    Ecom->>Stripe: 3. POST /v1/checkout/sessions
    Stripe-->>Ecom: 4. Return Session ID & Hosted Checkout URL
    Ecom-->>Customer: 5. Redirect to /pay/{sessionId}

    Customer->>Stripe: 6. Submit card details & click "Pay"
    Stripe->>Ecom: 7. POST /api/stripe/webhook (checkout.session.completed)
    Ecom->>Ecom: 8. Mark Order "Paid" (& create Subscription if recurring)
    Ecom-->>Stripe: 9. 200 OK
    Stripe-->>Customer: 10. Redirect to /Checkout/Success?session_id=...
```

---

## Running the Applications

Start both applications in separate terminals:

```powershell
dotnet run --project StripeMockup.Web --launch-profile http
```

```powershell
dotnet run --project EcomStore.Web --launch-profile http
```

- **E-Commerce Storefront**: `http://localhost:5001`
- **Stripe Mockup Dashboard**: `http://localhost:5101`
