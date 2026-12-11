import { NextRequest, NextResponse } from 'next/server';
import { unsubscribe, verifyUnsubscribe } from '@/lib/campaign';

export const dynamic = 'force-dynamic';

const page = (title: string, text: string, status = 200) =>
  new NextResponse(
    `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="font-family:sans-serif;background:#fdf6f8;margin:0;padding:48px 16px;text-align:center;color:#222">
<div style="max-width:440px;margin:0 auto;background:#fff;border-radius:16px;padding:32px 24px">
<h1 style="font-size:22px;margin:0 0 12px">${title}</h1><p style="line-height:1.6;color:#555">${text}</p>
<a href="https://navazano.cz" style="display:inline-block;margin-top:16px;color:#d9578f">navazano.cz</a></div></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  );

async function handle(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('e') ?? '';
  const token = req.nextUrl.searchParams.get('t') ?? '';
  if (!email || !token || !verifyUnsubscribe(email, token)) {
    return page('Odkaz nefunguje', 'Odkaz pro odhlášení je neplatný. Napište nám prosím na navazanocz@gmail.com a odhlásíme vás ručně.', 400);
  }
  await unsubscribe(email);
  return page('Odhlášeno ✓', 'Už vám nebudeme posílat novinky e-mailem. E-maily k vašim objednávkám vám ale chodit budou dál.');
}

// GET: link in the e-mail. POST: one-click unsubscribe from Gmail / Outlook (List-Unsubscribe-Post).
export const GET = handle;
export const POST = handle;
