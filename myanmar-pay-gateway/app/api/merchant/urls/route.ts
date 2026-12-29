import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAuthSession } from '@/lib/auth';
import { db } from '@/lib/sheets-db';

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session || session.role !== 'merchant' || !session.merchantId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { shopUrl, successUrl, cancelUrl, webhookUrl } = await req.json();
  if (!shopUrl || !successUrl || !cancelUrl || !webhookUrl) {
    return NextResponse.json({ error: 'All URLs are required.' }, { status: 400 });
  }

  await db.upsertMerchantUrls({
    urlId: `url_${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`,
    merchantId: session.merchantId,
    shopUrl: String(shopUrl),
    successUrl: String(successUrl),
    cancelUrl: String(cancelUrl),
    webhookUrl: String(webhookUrl),
    verificationStatus: 'Pending',
    verifiedAt: '',
  });

  return NextResponse.json({ message: 'URLs saved. Please verify your URLs to activate your shop.' });
}
