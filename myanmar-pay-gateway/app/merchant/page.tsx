import { redirect } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
import { db } from '@/lib/sheets-db';
import MerchantDashboardClient from './MerchantDashboardClient';

export const instant = false;

export default async function MerchantPage() {
  const session = await getAuthSession();
  if (!session || session.role !== 'merchant' || !session.merchantId) {
    redirect('/login');
  }

  const merchant = (await db.getMerchants()).find((m) => m.merchantId === session.merchantId);
  if (!merchant) redirect('/login');

  const urls = (await db.getMerchantUrls()).find((u) => u.merchantId === merchant.merchantId) ?? null;

  return (
    <MerchantDashboardClient
      merchant={{
        merchantId: merchant.merchantId,
        businessName: merchant.businessName,
        email: merchant.email,
        status: merchant.status,
        shopStatus: merchant.shopStatus,
        apiKey: merchant.apiKey,
      }}
      initialUrls={urls}
    />
  );
}
