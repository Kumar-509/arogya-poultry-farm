import { NextResponse } from 'next/server';
import { createHash, timingSafeEqual } from 'node:crypto';

function digest(value) {
  return createHash('sha256').update(value).digest();
}

export function proxy(request) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== '1') return NextResponse.next();
  const password = process.env.DEMO_ACCESS_PASSWORD;
  if (!password) return new NextResponse('Demo access is not configured.', { status: 503 });
  const expected = 'Basic ' + Buffer.from('client:' + password).toString('base64');
  if (!timingSafeEqual(digest(request.headers.get('authorization') || ''), digest(expected))) {
    return new NextResponse('Client demo access required.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Arogya client demo", charset="UTF-8"', 'Cache-Control': 'no-store' },
    });
  }
  return NextResponse.next();
}
