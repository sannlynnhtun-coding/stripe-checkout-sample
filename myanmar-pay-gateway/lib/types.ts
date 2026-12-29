export type MerchantStatus = 'Pending' | 'Approved' | 'Rejected';
export type ShopStatus = 'Inactive' | 'Active';
export type UrlVerificationStatus = 'Pending' | 'Verified';
export type SessionStatus = 'open' | 'complete' | 'cancelled';

export interface Merchant {
  merchantId: string;
  businessName: string;
  email: string;
  passwordHash: string;
  phone: string;
  status: MerchantStatus;
  apiKey: string;
  shopStatus: ShopStatus;
  createdAt: string;
}

export interface MerchantUrls {
  urlId: string;
  merchantId: string;
  shopUrl: string;
  successUrl: string;
  cancelUrl: string;
  webhookUrl: string;
  verificationStatus: UrlVerificationStatus;
  verifiedAt: string;
}

export interface PaymentSession {
  sessionId: string;
  merchantId: string;
  productName: string;
  amount: number;
  currency: string;
  provider: string;
  phoneOrAccount: string;
  otp: string;
  status: SessionStatus;
  transactionRef: string;
  createdAt: string;
}

export interface WebhookLog {
  eventId: string;
  sessionId: string;
  targetUrl: string;
  statusCode: number;
  success: boolean;
  sentAt: string;
}
