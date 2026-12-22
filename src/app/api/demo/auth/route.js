import { NextResponse } from 'next/server';
import { demoAuth, demoEnabled } from '@/lib/demoStore';
import { isHttpsRequest } from '@/lib/adminSession';

export async function POST(request) {
  if (!demoEnabled) return new Response(null, { status: 404 });
  try {
    const { action, body = {} } = await request.json();
    const token = request.cookies.get('arogya_demo_session')?.value;
    const { sessionToken, ...result } = demoAuth(action, body, token);
    const response = NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
    if (sessionToken || action === 'signOut') {
      response.cookies.set('arogya_demo_session', sessionToken || '', {
        httpOnly: true, sameSite: 'lax', secure: isHttpsRequest(request),
        path: '/', maxAge: sessionToken ? 86400 : 0,
      });
    }
    return response;
  } catch {
    return NextResponse.json({ data: null, error: { message: 'Invalid demo request.' } }, { status: 400 });
  }
}
