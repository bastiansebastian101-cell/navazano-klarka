import crypto from 'crypto';
import { Resend } from 'resend';
import { prisma } from './db';

// "E-mail zákazníkům": one message from the admin to everyone who has ordered before.
// Two small tables created on first use (no migrations in this project):
//   EmailUnsubscribe — e-mails that clicked "odhlásit" and must never get these e-mails again
//   EmailCampaign    — log of what was sent, when and to how many people

const FROM = 'Navázáno by Klára <objednavky@navazano.cz>';
const BASE_URL = () => process.env.NEXT_PUBLIC_APP_URL || 'https://navazano.cz';

let ready = false;
async function ensureTables() {
  if (ready) return;
  await prisma.$executeRawUnsafe(
    `CREATE TABLE IF NOT EXISTS "EmailUnsubscribe" ("email" TEXT PRIMARY KEY, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`
  );
  await prisma.$executeRawUnsafe(
    `CREATE TABLE IF NOT EXISTS "EmailCampaign" ("id" SERIAL PRIMARY KEY, "subject" TEXT NOT NULL, "message" TEXT NOT NULL, "sentCount" INTEGER NOT NULL DEFAULT 0, "failedCount" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`
  );
  ready = true;
}

export type Recipient = { email: string; name: string };

const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/** Everyone who ordered (or asked for a custom bouquet) before, one row per e-mail, minus unsubscribed. */
export async function listRecipients(): Promise<Recipient[]> {
  await ensureTables();
  const [orders, requests, customers, unsub] = await Promise.all([
    prisma.order.findMany({ select: { email: true, customerName: true, createdAt: true } }),
    prisma.customRequest.findMany({ select: { email: true, name: true, createdAt: true } }),
    prisma.customer.findMany({ select: { email: true, name: true, createdAt: true } }),
    prisma.$queryRaw<{ email: string }[]>`SELECT "email" FROM "EmailUnsubscribe"`,
  ]);
  const blocked = new Set(unsub.map((u) => u.email));
  const latest = new Map<string, { name: string; at: number }>();
  const add = (email: string, name: string, at: Date) => {
    const key = email.trim().toLowerCase();
    if (!validEmail(key) || blocked.has(key)) return;
    const prev = latest.get(key);
    if (!prev || at.getTime() > prev.at) latest.set(key, { name: name.trim(), at: at.getTime() });
  };
  orders.forEach((o) => add(o.email, o.customerName, o.createdAt));
  requests.forEach((r) => add(r.email, r.name, r.createdAt));
  customers.forEach((c) => add(c.email, c.name, c.createdAt));
  return Array.from(latest, ([email, v]) => ({ email, name: v.name })).sort((a, b) => a.email.localeCompare(b.email));
}

// ----- unsubscribe links (signed, so nobody can unsubscribe someone else by guessing) -----
function secret(): string {
  const s = process.env.UNSUBSCRIBE_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error('UNSUBSCRIBE_SECRET or ADMIN_PASSWORD must be set');
  return s;
}
export function unsubscribeToken(email: string): string {
  return crypto.createHmac('sha256', secret()).update('unsub:' + email.toLowerCase()).digest('hex').slice(0, 32);
}
export function verifyUnsubscribe(email: string, token: string): boolean {
  const expected = Buffer.from(unsubscribeToken(email));
  const given = Buffer.from(token);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}
export function unsubscribeUrl(email: string): string {
  return `${BASE_URL()}/api/odhlasit?e=${encodeURIComponent(email)}&t=${unsubscribeToken(email)}`;
}
export async function unsubscribe(email: string) {
  await ensureTables();
  await prisma.$executeRaw`INSERT INTO "EmailUnsubscribe" ("email") VALUES (${email.toLowerCase()}) ON CONFLICT ("email") DO NOTHING`;
}

// ----- the e-mail itself -----
export type CampaignInput = { subject: string; message: string; buttonText?: string; buttonUrl?: string };

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const firstName = (full: string) => {
  const f = full.trim().split(/\s+/)[0] ?? '';
  return f ? f.charAt(0).toLocaleUpperCase('cs-CZ') + f.slice(1) : '';
};

export function renderCampaign(input: CampaignInput, to: Recipient) {
  const name = firstName(to.name);
  // {jmeno} in the text becomes the customer's first name
  const body = esc(input.message.replace(/\{jmeno\}/gi, name || ''))
    .split(/\n{2,}/)
    .map((p) => `<p style="color:#111;font-size:15px;line-height:1.6;margin:0 0 14px;">${p.replace(/\n/g, '<br>')}</p>`)
    .join('');
  const button =
    input.buttonText && input.buttonUrl
      ? `<a href="${esc(input.buttonUrl)}" style="display:inline-block;margin-top:8px;background:#F582B3;color:#fff;text-decoration:none;font-weight:600;padding:12px 28px;border-radius:999px;">${esc(input.buttonText)}</a>`
      : '';
  const unsub = unsubscribeUrl(to.email);
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#fff;">
      <h2 style="color:#111;margin:0 0 16px;">${name ? `Dobrý den, ${esc(name)},` : 'Dobrý den,'}</h2>
      ${body}
      ${button}
      <p style="color:#111;font-size:15px;margin-top:28px;">Klára<br><span style="color:#999;font-size:13px;">Navázáno by Klára · navazano.cz</span></p>
      <p style="color:#aaa;font-size:11px;line-height:1.5;margin-top:32px;border-top:1px solid #eee;padding-top:12px;">
        Tento e-mail jste dostali, protože jste u nás v minulosti nakoupili.
        Nechcete už od nás dostávat novinky? <a href="${unsub}" style="color:#aaa;">Odhlásit odběr</a>.
      </p>
    </div>`;
  return {
    from: FROM,
    to: to.email,
    subject: input.subject.replace(/\{jmeno\}/gi, name || '').trim(),
    html,
    headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
}

function resend(): Resend {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY missing');
  return new Resend(process.env.RESEND_API_KEY);
}

/** Test e-mail to one address (the shop's own). */
export async function sendTest(input: CampaignInput, to: string): Promise<boolean> {
  const { error } = await resend().emails.send(renderCampaign(input, { email: to, name: 'Klára' }));
  if (error) console.error('campaign test failed', error);
  return !error;
}

/** Send to every recipient, 100 per batch call; logs the campaign. */
export async function sendToAll(input: CampaignInput): Promise<{ sent: number; failed: number }> {
  const recipients = await listRecipients();
  const client = resend();
  let sent = 0;
  let failed = 0;
  for (let i = 0; i < recipients.length; i += 100) {
    const chunk = recipients.slice(i, i + 100);
    const { error } = await client.batch.send(chunk.map((r) => renderCampaign(input, r)));
    if (error) {
      console.error('campaign batch failed', error);
      failed += chunk.length;
    } else sent += chunk.length;
  }
  await prisma.$executeRaw`INSERT INTO "EmailCampaign" ("subject", "message", "sentCount", "failedCount") VALUES (${input.subject}, ${input.message}, ${sent}, ${failed})`;
  return { sent, failed };
}

export async function listCampaigns() {
  await ensureTables();
  return prisma.$queryRaw<{ id: number; subject: string; sentCount: number; failedCount: number; createdAt: Date }[]>`
    SELECT "id", "subject", "sentCount", "failedCount", "createdAt" FROM "EmailCampaign" ORDER BY "id" DESC LIMIT 20`;
}

export async function unsubscribedCount(): Promise<number> {
  await ensureTables();
  const [row] = await prisma.$queryRaw<{ n: number }[]>`SELECT COUNT(*)::int AS n FROM "EmailUnsubscribe"`;
  return row?.n ?? 0;
}
