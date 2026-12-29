import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/sheets-db';

export async function POST(req: Request) {
  const apiKey = req.headers.get('x-api-key');
  if (!apiKey) {
    return NextResponse.json({ error: 'Missing x-api-key header' }, { status: 401 });
  }

  const merchant = (await db.getMerchants()).find((m) => m.apiKey === apiKey);
  if (!merchant) {
    return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
  }

  if (merchant.status !== 'Approved' || merchant.shopStatus !== 'Active') {
    return NextResponse.json(
      { error: 'Merchant shop is not Active. Please complete admin approval and URL verification.' },
      { status: 403 }
    );
  }

  const { productName, amount, currency = 'MMK' } = await req.json();
  if (!productName || !amount) {
    return NextResponse.json({ error: 'productName and amount are required' }, { status: 400 });
  }

  const sessionId = `mm_pay_${crypto.randomUUID().replace(/-/g, '')}`;
  await db.addPaymentSession({
    sessionId,
    merchantId: merchant.merchantId,
    productName: String(productName),
    amount: Number(amount),
    currency: String(currency),
    provider: '',
    phoneOrAccount: '',
    otp: '',
    status: 'open',
    transactionRef: '',
    createdAt: new Date().toISOString(),
  });

  const origin = new URL(req.url).origin;
  return NextResponse.json({
    id: sessionId,
    url: `${origin}/pay/${sessionId}`,
  });
}
