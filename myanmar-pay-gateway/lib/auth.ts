import crypto from 'crypto';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'mmp_session';
const SECRET = process.env.SESSION_SECRET || 'dev-myanmarpay-secret-key';

export interface SessionPayload {
  role: 'merchant' | 'admin';
  merchantId?: string;
  email: string;
}

function sign(data: string): string {
  return crypto.createHmac('sha256', SECRET).update(data).digest('hex');
}

export async function setAuthCookie(payload: SessionPayload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = sign(encoded);
  const store = await cookies();
  store.set(COOKIE_NAME, `${encoded}.${signature}`, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

export async function clearAuthCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getAuthSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  const [encoded, signature] = raw.split('.');
  if (!encoded || !signature || sign(encoded) !== signature) return null;

  try {
    return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
  } catch {
    return null;
  }
}
