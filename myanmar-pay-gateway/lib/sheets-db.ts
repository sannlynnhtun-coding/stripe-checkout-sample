import { google } from 'googleapis';
import type { Merchant, MerchantUrls, PaymentSession, WebhookLog } from './types';

// In-memory fallback when Google Sheets env vars are not configured
const memoryStore = {
  merchants: [] as Merchant[],
  merchantUrls: [] as MerchantUrls[],
  paymentSessions: [] as PaymentSession[],
  webhookLogs: [] as WebhookLog[],
};

function isSheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SPREADSHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY
  );
}

function cleanEnv(value: string | undefined): string {
  if (!value) return '';
  let v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1);
  }
  return v.trim();
}

function getSpreadsheetId(): string {
  return cleanEnv(process.env.GOOGLE_SPREADSHEET_ID);
}

async function getSheetsClient() {
  const email = cleanEnv(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL);
  const key = cleanEnv(process.env.GOOGLE_PRIVATE_KEY).replace(/\\n/g, '\n');
  const auth = new google.auth.JWT({
    email,
    key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
}

async function readSheetRows(sheetName: string): Promise<string[][]> {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: getSpreadsheetId(),
    range: `${sheetName}!A2:Z`,
  });
  return (res.data.values as string[][]) ?? [];
}

async function appendSheetRow(sheetName: string, values: (string | number | boolean)[]) {
  const sheets = await getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: getSpreadsheetId(),
    range: `${sheetName}!A:Z`,
    valueInputOption: 'RAW',
    requestBody: { values: [values] },
  });
}

async function updateSheetRow(sheetName: string, rowIndexZeroBased: number, values: (string | number | boolean)[]) {
  const sheets = await getSheetsClient();
  const rowNumber = rowIndexZeroBased + 2; // +1 for 1-based, +1 for header row
  await sheets.spreadsheets.values.update({
    spreadsheetId: getSpreadsheetId(),
    range: `${sheetName}!A${rowNumber}:Z${rowNumber}`,
    valueInputOption: 'RAW',
    requestBody: { values: [values] },
  });
}

export const db = {
  async getMerchants(): Promise<Merchant[]> {
    if (!isSheetsConfigured()) return memoryStore.merchants;
    const rows = await readSheetRows('Merchants');
    return rows.map((r) => ({
      merchantId: r[0] ?? '',
      businessName: r[1] ?? '',
      email: r[2] ?? '',
      passwordHash: r[3] ?? '',
      phone: r[4] ?? '',
      status: (r[5] as Merchant['status']) ?? 'Pending',
      apiKey: r[6] ?? '',
      shopStatus: (r[7] as Merchant['shopStatus']) ?? 'Inactive',
      createdAt: r[8] ?? '',
    }));
  },

  async addMerchant(m: Merchant): Promise<void> {
    if (!isSheetsConfigured()) {
      memoryStore.merchants.push(m);
      return;
    }
    await appendSheetRow('Merchants', [
      m.merchantId, m.businessName, m.email, m.passwordHash,
      m.phone, m.status, m.apiKey, m.shopStatus, m.createdAt,
    ]);
  },

  async updateMerchant(m: Merchant): Promise<void> {
    if (!isSheetsConfigured()) {
      const idx = memoryStore.merchants.findIndex((x) => x.merchantId === m.merchantId);
      if (idx >= 0) memoryStore.merchants[idx] = m;
      return;
    }
    const all = await this.getMerchants();
    const idx = all.findIndex((x) => x.merchantId === m.merchantId);
    if (idx >= 0) {
      await updateSheetRow('Merchants', idx, [
        m.merchantId, m.businessName, m.email, m.passwordHash,
        m.phone, m.status, m.apiKey, m.shopStatus, m.createdAt,
      ]);
    }
  },

  async getMerchantUrls(): Promise<MerchantUrls[]> {
    if (!isSheetsConfigured()) return memoryStore.merchantUrls;
    const rows = await readSheetRows('MerchantUrls');
    return rows.map((r) => ({
      urlId: r[0] ?? '',
      merchantId: r[1] ?? '',
      shopUrl: r[2] ?? '',
      successUrl: r[3] ?? '',
      cancelUrl: r[4] ?? '',
      webhookUrl: r[5] ?? '',
      verificationStatus: (r[6] as MerchantUrls['verificationStatus']) ?? 'Pending',
      verifiedAt: r[7] ?? '',
    }));
  },

  async upsertMerchantUrls(u: MerchantUrls): Promise<void> {
    if (!isSheetsConfigured()) {
      const idx = memoryStore.merchantUrls.findIndex((x) => x.merchantId === u.merchantId);
      if (idx >= 0) memoryStore.merchantUrls[idx] = u;
      else memoryStore.merchantUrls.push(u);
      return;
    }
    const all = await this.getMerchantUrls();
    const idx = all.findIndex((x) => x.merchantId === u.merchantId);
    const row = [
      u.urlId, u.merchantId, u.shopUrl, u.successUrl,
      u.cancelUrl, u.webhookUrl, u.verificationStatus, u.verifiedAt,
    ];
    if (idx >= 0) await updateSheetRow('MerchantUrls', idx, row);
    else await appendSheetRow('MerchantUrls', row);
  },

  async getPaymentSessions(): Promise<PaymentSession[]> {
    if (!isSheetsConfigured()) return memoryStore.paymentSessions;
    const rows = await readSheetRows('PaymentSessions');
    return rows.map((r) => ({
      sessionId: r[0] ?? '',
      merchantId: r[1] ?? '',
      productName: r[2] ?? '',
      amount: Number(r[3] ?? 0),
      currency: r[4] ?? 'USD',
      provider: r[5] ?? '',
      phoneOrAccount: r[6] ?? '',
      otp: r[7] ?? '',
      status: (r[8] as PaymentSession['status']) ?? 'open',
      transactionRef: r[9] ?? '',
      createdAt: r[10] ?? '',
    }));
  },

  async addPaymentSession(s: PaymentSession): Promise<void> {
    if (!isSheetsConfigured()) {
      memoryStore.paymentSessions.push(s);
      return;
    }
    await appendSheetRow('PaymentSessions', [
      s.sessionId, s.merchantId, s.productName, s.amount, s.currency,
      s.provider, s.phoneOrAccount, s.otp, s.status, s.transactionRef, s.createdAt,
    ]);
  },

  async updatePaymentSession(s: PaymentSession): Promise<void> {
    if (!isSheetsConfigured()) {
      const idx = memoryStore.paymentSessions.findIndex((x) => x.sessionId === s.sessionId);
      if (idx >= 0) memoryStore.paymentSessions[idx] = s;
      return;
    }
    const all = await this.getPaymentSessions();
    const idx = all.findIndex((x) => x.sessionId === s.sessionId);
    if (idx >= 0) {
      await updateSheetRow('PaymentSessions', idx, [
        s.sessionId, s.merchantId, s.productName, s.amount, s.currency,
        s.provider, s.phoneOrAccount, s.otp, s.status, s.transactionRef, s.createdAt,
      ]);
    }
  },

  async addWebhookLog(log: WebhookLog): Promise<void> {
    if (!isSheetsConfigured()) {
      memoryStore.webhookLogs.push(log);
      return;
    }
    await appendSheetRow('WebhookLogs', [
      log.eventId, log.sessionId, log.targetUrl, log.statusCode, log.success, log.sentAt,
    ]);
  },
};
