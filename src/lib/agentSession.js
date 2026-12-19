import crypto from 'crypto';
import { cookies } from 'next/headers';
import { isHttpsRequest, safeEqualStrings } from '@/lib/adminSession';

export const AGENT_COOKIE_NAME = 'arogya_agent_session';
const SESSION_TTL_MS = 18 * 60 * 60 * 1000; // 18 hours shift

function getSigningSecret() {
  const base =
    process.env.DELIVERY_AGENT_SECRET ||
    process.env.DELIVERY_AGENT_PIN ||
    process.env.ADMIN_PIN ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base) return null;
  return crypto.createHash('sha256').update(`arogya-agent-hmac-v1:${base}`).digest();
}

export function createAgentSessionToken(agentName = 'Farm Rider', agentPhone = '') {
  const secret = getSigningSecret();
  if (!secret) throw new Error('Agent session secret is not configured.');
  const payload = Buffer.from(
    JSON.stringify({
      role: 'delivery_agent',
      name: String(agentName || 'Farm Rider').slice(0, 60),
      phone: String(agentPhone || '').slice(0, 20),
      exp: Date.now() + SESSION_TTL_MS,
    }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifyAgentSessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const secret = getSigningSecret();
  if (!secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  if (!safeEqualStrings(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (
      parsed?.role === 'delivery_agent' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    ) {
      return { name: parsed.name || 'Farm Rider', phone: parsed.phone || '' };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAgentSession() {
  const store = await cookies();
  const token = store.get(AGENT_COOKIE_NAME)?.value;
  return verifyAgentSessionToken(token);
}

export function getAgentCookieOptions(maxAgeSeconds = 60 * 60 * 18, request = null) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
