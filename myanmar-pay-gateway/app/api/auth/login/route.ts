import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/sheets-db';
import { setAuthCookie } from '@/lib/auth';

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const normalizedEmail = String(email ?? '').toLowerCase();

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@myanmarpay.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  if (normalizedEmail === adminEmail && password === adminPassword) {
    await setAuthCookie({ role: 'admin', email: adminEmail });
    return NextResponse.json({ role: 'admin', redirectTo: '/admin' });
  }

  const merchant = (await db.getMerchants()).find((m) => m.email === normalizedEmail);
  if (!merchant) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  const valid = await bcrypt.compare(String(password ?? ''), merchant.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  if (merchant.status === 'Pending') {
    return NextResponse.json(
      { error: 'Your merchant account is still Pending admin approval.' },
      { status: 403 }
    );
  }

  if (merchant.status === 'Rejected') {
    return NextResponse.json(
      { error: 'Your merchant application was rejected.' },
      { status: 403 }
    );
  }

  await setAuthCookie({
    role: 'merchant',
    merchantId: merchant.merchantId,
    email: merchant.email,
  });

  return NextResponse.json({ role: 'merchant', redirectTo: '/merchant' });
}
