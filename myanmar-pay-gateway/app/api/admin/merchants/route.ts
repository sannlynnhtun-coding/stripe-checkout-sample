import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { db } from '@/lib/sheets-db';

export async function GET() {
  const session = await getAuthSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [merchants, urls] = await Promise.all([db.getMerchants(), db.getMerchantUrls()]);
  const data = merchants.map((m) => ({
    ...m,
    passwordHash: undefined,
    urls: urls.find((u) => u.merchantId === m.merchantId) ?? null,
  }));

  return NextResponse.json({ merchants: data });
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { merchantId, action } = await req.json();
  const merchant = (await db.getMerchants()).find((m) => m.merchantId === merchantId);
  if (!merchant) {
    return NextResponse.json({ error: 'Merchant not found' }, { status: 404 });
  }

  merchant.status = action === 'approve' ? 'Approved' : 'Rejected';
  await db.updateMerchant(merchant);

  return NextResponse.json({ ok: true, status: merchant.status });
}
