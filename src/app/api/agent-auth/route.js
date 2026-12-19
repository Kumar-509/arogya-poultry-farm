import { NextResponse } from 'next/server';
import {
  AGENT_COOKIE_NAME,
  createAgentSessionToken,
  getAgentCookieOptions,
  getAgentSession,
} from '@/lib/agentSession';
import { safeEqualStrings } from '@/lib/adminSession';

export async function GET() {
  const agent = await getAgentSession();
  return NextResponse.json({
    authenticated: Boolean(agent),
    agent: agent || null,
  });
}

export async function POST(request) {
  try {
    const agentPin = process.env.DELIVERY_AGENT_PIN;
    if (!agentPin) {
      return NextResponse.json(
        { success: false, message: 'Delivery Agent PIN is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const providedPin = String(body?.pin ?? '').trim();
    const agentName = String(body?.name ?? 'Farm Rider').trim() || 'Farm Rider';
    const agentPhone = String(body?.phone ?? '').trim();

    if (!providedPin || !safeEqualStrings(providedPin, agentPin.trim())) {
      return NextResponse.json(
        { success: false, message: 'Invalid Delivery Agent PIN.' },
        { status: 401 }
      );
    }

    const token = createAgentSessionToken(agentName, agentPhone);
    const res = NextResponse.json({
      success: true,
      agent: { name: agentName, phone: agentPhone },
    });
    res.cookies.set(AGENT_COOKIE_NAME, token, getAgentCookieOptions(60 * 60 * 18, request));
    return res;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Authentication error.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const res = NextResponse.json({ success: true });
  res.cookies.set(AGENT_COOKIE_NAME, '', getAgentCookieOptions(0, request));
  return res;
}
