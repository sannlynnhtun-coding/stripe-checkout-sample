import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/sheets-db';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const session = (await db.getPaymentSessions()).find((s) => s.sessionId === id);

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  if (body.action === 'request-otp') {
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    session.provider = String(body.provider || 'KBZPay');
    session.phoneOrAccount = String(body.phoneOrAccount || '');
    session.otp = otp;
    await db.updatePaymentSession(session);
    return NextResponse.json({ otp });
  }

  if (body.action === 'complete') {
    if (!session.otp || String(body.otpCode ?? '').trim() !== session.otp) {
      return NextResponse.json({ error: 'Invalid or missing OTP.' }, { status: 400 });
    }

    session.status = 'complete';
    session.transactionRef = `MMTX-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    await db.updatePaymentSession(session);

    const urls = (await db.getMerchantUrls()).find((u) => u.merchantId === session.merchantId);
    if (urls?.webhookUrl) {
      const eventId = `mmp_evt_${crypto.randomBytes(8).toString('hex')}`;
      let statusCode = 0;
      let success = false;
      try {
        const res = await fetch(urls.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: eventId,
            type: 'payment.completed',
            data: { object: session },
          }),
        });
        statusCode = res.status;
        success = res.ok;
      } catch {
        success = false;
      }

      await db.addWebhookLog({
        eventId,
        sessionId: session.sessionId,
        targetUrl: urls.webhookUrl,
        statusCode,
        success,
        sentAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      ok: true,
      redirectUrl: urls?.successUrl
        ? `${urls.successUrl}?session_id=${session.sessionId}`
        : '/',
    });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
