import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { SELLER } from '@/lib/seller';
import { addContacts, listCampaigns, listRecipients, removeContact, sendTest, sendToAll, unsubscribedCount, type CampaignInput } from '@/lib/campaign';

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

  // add people by hand: text with one person per line, "Jméno, email" or just "email"
  if (body.action === 'add') {
    const text = typeof body.text === 'string' ? body.text.slice(0, 50000) : '';
    const rows = text
      .split(/\r?\n/)
      .map((line: string) => line.trim())
      .filter(Boolean)
      .map((line: string) => {
        const email = line.match(/[^\s,;<>]+@[^\s,;<>]+/)?.[0] ?? line;
        const name = line.replace(email, '').replace(/[,;<>]/g, ' ').replace(/\s+/g, ' ').trim();
        return { email, name };
      });
    if (!rows.length) return NextResponse.json({ error: 'missing' }, { status: 400 });
    return NextResponse.json(await addContacts(rows));
  }
  if (body.action === 'remove') {
    if (typeof body.email !== 'string') return NextResponse.json({ error: 'invalid' }, { status: 400 });
    await removeContact(body.email);
    return NextResponse.json({ ok: true });
  }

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
