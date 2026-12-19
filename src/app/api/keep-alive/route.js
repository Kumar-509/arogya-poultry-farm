import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET() {
  try {
    const { error } = await supabaseAdmin.from('egg_packs').select('id').limit(1);
    if (error) {
      return NextResponse.json({ ok: false, status: 'degraded' }, { status: 503 });
    }
    return NextResponse.json({
      ok: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ ok: false, status: 'error' }, { status: 503 });
  }
}
