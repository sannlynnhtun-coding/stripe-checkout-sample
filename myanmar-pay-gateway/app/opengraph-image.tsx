import { ImageResponse } from 'next/og';

export const alt = 'MyanmarPay Gateway — Myanmar Wallet & Bank Payment API';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: '#f7f9fc',
          color: '#192136',
          fontFamily: 'sans-serif',
          borderTop: '10px solid #2356d6',
        }}
      >
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                background: '#2356d6',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontSize: '26px',
                fontWeight: 800,
              }}
            >
              M
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '26px', fontWeight: 700, letterSpacing: '-0.02em' }}>
                MyanmarPay Gateway
              </span>
              <span style={{ fontSize: '16px', color: '#5c667d' }}>
                myanmar-pay-gateway.vercel.app
              </span>
            </div>
          </div>

          <div
            style={{
              padding: '8px 16px',
              background: '#192136',
              color: '#93b8fa',
              borderRadius: '6px',
              fontSize: '16px',
              fontFamily: 'monospace',
            }}
          >
            POST /api/v1/payments/sessions
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '960px' }}>
          <div
            style={{
              fontSize: '56px',
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: '#192136',
            }}
          >
            Myanmar wallet &amp; bank payments, gated by verified shops.
          </div>
          <div style={{ fontSize: '22px', color: '#475269', lineHeight: 1.45 }}>
            Merchant onboarding, admin approval, callback URL verification, and 2-step OTP checkout in one REST API.
          </div>
        </div>

        {/* Bottom ruled provider strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #d9e0ec',
            paddingTop: '24px',
            fontSize: '18px',
            fontFamily: 'monospace',
            color: '#2356d6',
          }}
        >
          <span>KBZPay · AYA Pay · WavePay · uabPay · CB Pay · MAB · Yoma</span>
          <span style={{ color: '#5c667d' }}>REST + Webhooks</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
