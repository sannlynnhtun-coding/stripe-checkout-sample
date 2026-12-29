import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { db } from '@/lib/sheets-db';

export async function POST() {
  const session = await getAuthSession();
  if (!session || session.role !== 'merchant' || !session.merchantId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const urls = (await db.getMerchantUrls()).find((u) => u.merchantId === session.merchantId);
  if (!urls) {
    return NextResponse.json({ error: 'Please save your shop URLs first.' }, { status: 400 });
  }

  urls.verificationStatus = 'Verified';
  urls.verifiedAt = new Date().toISOString();
  await db.upsertMerchantUrls(urls);

  const merchant = (await db.getMerchants()).find((m) => m.merchantId === session.merchantId);
  if (merchant) {
    merchant.shopStatus = 'Active';
    await db.updateMerchant(merchant);
  }

  return NextResponse.json({ message: 'URLs verified! Your shop is now Active.' });
}
