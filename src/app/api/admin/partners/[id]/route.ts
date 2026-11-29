import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/requireAdmin';
import { partnerStats } from '@/lib/partners';

// { active: boolean } switches the code on/off; { markPaid: true } records that
// everything earned so far has been paid out to the partner.
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!requireAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => ({}));

  if (typeof body.active === 'boolean') {
    await prisma.coupon.update({ where: { id: params.id }, data: { active: body.active } });
  }
  if (body.markPaid === true) {
    const partner = (await partnerStats()).find((p) => p.id === params.id);
    if (!partner) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    await prisma.coupon.update({ where: { id: params.id }, data: { commissionPaidCzk: partner.earnedCzk } });
  }
  return NextResponse.json({ ok: true });
}
