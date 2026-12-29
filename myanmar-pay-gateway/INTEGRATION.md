# MyanmarPay Gateway — Integration Guide

Base URL (Production): `https://myanmar-pay-gateway.vercel.app`

---

## 1. Merchant Onboarding & Activation Flow

Before your shop can create payment sessions, complete these 3 steps:

1. **Register**: Submit your business details at `/register` (`POST /api/auth/register`). Your account starts in `Pending` status (`shopStatus: Inactive`).
2. **Admin Approval**: A Gateway Admin approves your account at `/admin` (`POST /api/admin/merchants`). You can now sign in at `/login`.
3. **URL Verification**: In the Merchant Portal (`/merchant`), save your `shopUrl`, `successUrl`, `cancelUrl`, and `webhookUrl`, then click **Verify URLs & activate shop** (`POST /api/merchant/urls/verify`). Your `shopStatus` becomes `Active` and your `x-api-key` is unlocked.

---

## 2. Create a Payment Session

Call `POST /api/v1/payments/sessions` from your backend server with your `x-api-key` header, then redirect the customer to the returned `url`.

### Request

```bash
curl -X POST https://myanmar-pay-gateway.vercel.app/api/v1/payments/sessions \
  -H "Content-Type: application/json" \
  -H "x-api-key: mmp_live_YOUR_API_KEY" \
  -d '{
    "productName": "Developer License",
    "amount": 49000,
    "currency": "MMK"
  }'
```

### Response (`200 OK`)

```json
{
  "id": "mm_pay_8a3c4e1f...",
  "url": "https://myanmar-pay-gateway.vercel.app/pay/mm_pay_8a3c4e1f..."
}
```

### C# / ASP.NET Core Example

```csharp
var req = new HttpRequestMessage(
    HttpMethod.Post,
    "https://myanmar-pay-gateway.vercel.app/api/v1/payments/sessions");

req.Headers.Add("x-api-key", config["MyanmarPay:ApiKey"]);
req.Content = JsonContent.Create(new
{
    productName = "Developer License",
    amount = 49000,
    currency = "MMK"
});

var res = await httpClient.SendAsync(req);
var session = await res.Content.ReadFromJsonAsync<CreateSessionResponse>();
return Redirect(session!.Url);
```

---

## 3. Customer Checkout & 2-Step OTP

1. Customer lands on `/pay/{sessionId}`.
2. **Step 1**: Customer selects a Myanmar wallet or bank (`KBZPay`, `AYAPay`, `WavePay`, `uabPay`, `CBPay`, `MABBank`, `YomaBank`) and enters their phone number or account number.
3. **Step 2**: Gateway generates a 6-digit OTP (displayed via toast in sandbox) and verifies it before completing the payment.

---

## 4. Webhook Notification (`payment.completed`)

Upon OTP verification, MyanmarPay dispatches a `POST` request to your verified `webhookUrl` and redirects the customer to `successUrl?session_id={sessionId}`.

```json
{
  "id": "mmp_evt_4b9a1f2c...",
  "type": "payment.completed",
  "data": {
    "object": {
      "sessionId": "mm_pay_8a3c4e1f...",
      "merchantId": "mch_e72ea540c10a",
      "productName": "Developer License",
      "amount": 49000,
      "currency": "MMK",
      "provider": "KBZPay",
      "phoneOrAccount": "09 790 123 456",
      "status": "complete",
      "transactionRef": "MMTX-4F92A1B8C3D0"
    }
  }
}
```

Always return HTTP `200 OK` from your webhook handler and deduplicate by `id` (`mmp_evt_...`).

---

## 5. HTTP Status Codes

| Status | Meaning |
| ------ | ------- |
| `200`  | Request succeeded |
| `400`  | Missing required fields or invalid 6-digit OTP |
| `401`  | Missing or invalid `x-api-key` header |
| `403`  | Merchant not `Approved` or `shopStatus` is `Inactive` |
| `404`  | Payment session not found |
