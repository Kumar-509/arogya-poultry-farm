import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminAuthenticated,
  safeEqualStrings,
} from '@/lib/adminSession';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request) {
  try {
    const adminPin = process.env.ADMIN_PIN;
    if (!adminPin) {
      return NextResponse.json(
        { success: false, message: 'Admin PIN is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const providedPin = String(body?.pin ?? '').trim();

    if (!providedPin || !safeEqualStrings(providedPin, adminPin.trim())) {
      return NextResponse.json(
        { success: false, message: 'Invalid Admin PIN.' },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({ success: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions(60 * 60 * 24, request));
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
  res.cookies.set(ADMIN_COOKIE_NAME, '', getAdminCookieOptions(0, request));
  return res;
}
