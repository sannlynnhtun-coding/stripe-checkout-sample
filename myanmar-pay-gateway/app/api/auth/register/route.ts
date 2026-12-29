import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { db } from '@/lib/sheets-db';

export async function POST(req: Request) {
  try {
    const { businessName, email, password, phone } = await req.json();

    if (!businessName || !email || !password || !phone) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const existing = (await db.getMerchants()).find(
      (m) => m.email.toLowerCase() === String(email).toLowerCase()
    );
    if (existing) {
      return NextResponse.json({ error: 'Email already registered.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const merchantId = `mch_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
    const apiKey = `mmp_live_${crypto.randomBytes(16).toString('hex')}`;

    await db.addMerchant({
      merchantId,
      businessName: String(businessName),
      email: String(email).toLowerCase(),
      passwordHash,
      phone: String(phone),
      status: 'Pending',
      apiKey,
      shopStatus: 'Inactive',
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      message: 'Registration submitted. Your account is Pending admin approval.',
      merchantId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
