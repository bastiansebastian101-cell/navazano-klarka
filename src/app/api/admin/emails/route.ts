import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { SELLER } from '@/lib/seller';
import { listCampaigns, listRecipients, sendTest, sendToAll, unsubscribedCount, type CampaignInput } from '@/lib/campaign';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Admin: who would get the e-mail + past sends.
export async function GET(request: NextRequest) {
  if (!requireAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const [recipients, campaigns, unsubscribed] = await Promise.all([listRecipients(), listCampaigns(), unsubscribedCount()]);
  return NextResponse.json({ recipients, campaigns, unsubscribed, testTo: SELLER.email }, { headers: { 'Cache-Control': 'no-store' } });
}

// Admin: { action: 'test' | 'send', subject, message, buttonText?, buttonUrl? }
export async function POST(request: NextRequest) {
  if (!requireAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const input: CampaignInput = {
    subject: str(body.subject, 150),
    message: str(body.message, 5000),
    buttonText: str(body.buttonText, 60) || undefined,
    buttonUrl: str(body.buttonUrl, 500) || undefined,
  };
  if (!input.subject || !input.message) return NextResponse.json({ error: 'missing' }, { status: 400 });
  if (input.buttonUrl && !/^https:\/\//.test(input.buttonUrl)) return NextResponse.json({ error: 'bad_url' }, { status: 400 });

  try {
    if (body.action === 'test') {
      const ok = await sendTest(input, SELLER.email);
      return NextResponse.json({ ok, to: SELLER.email }, { status: ok ? 200 : 502 });
    }
    if (body.action === 'send') {
      if (body.confirm !== 'ODESLAT') return NextResponse.json({ error: 'not_confirmed' }, { status: 400 });
      const result = await sendToAll(input);
      return NextResponse.json({ ok: true, ...result });
    }
  } catch (err) {
    console.error('admin emails failed', err);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
  return NextResponse.json({ error: 'invalid' }, { status: 400 });
}
