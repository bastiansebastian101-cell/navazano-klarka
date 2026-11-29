import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/requireAdmin';
import { normalizeCouponCode } from '@/lib/coupon';
import { partnerStats } from '@/lib/partners';

export async function GET(request: NextRequest) {
  if (!requireAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  return NextResponse.json({ partners: await partnerStats() });
}

export async function POST(request: NextRequest) {
  if (!requireAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => ({}));

  const partnerName = typeof body.partnerName === 'string' ? body.partnerName.trim().slice(0, 100) : '';
  const partnerContact = typeof body.partnerContact === 'string' ? body.partnerContact.trim().slice(0, 200) : '';
  const code = typeof body.code === 'string' ? normalizeCouponCode(body.code) : '';
  const discountPercent = body.discountPercent;
  const commissionPercent = body.commissionPercent;

  if (!partnerName) return NextResponse.json({ error: 'invalid_name' }, { status: 400 });
  if (!/^[A-Z0-9-]{3,30}$/.test(code)) return NextResponse.json({ error: 'invalid_code' }, { status: 400 });
  if (!Number.isInteger(discountPercent) || discountPercent < 1 || discountPercent > 50) {
    return NextResponse.json({ error: 'invalid_discount_value' }, { status: 400 });
  }
  if (!Number.isInteger(commissionPercent) || commissionPercent < 0 || commissionPercent > 50) {
    return NextResponse.json({ error: 'invalid_commission' }, { status: 400 });
  }

  try {
    const coupon = await prisma.coupon.create({
      data: {
        code,
        discountType: 'percentage',
        discountValue: discountPercent,
        active: true,
        partnerName,
        partnerContact: partnerContact || null,
        commissionPercent,
      },
    });
    return NextResponse.json({ coupon });
  } catch {
    return NextResponse.json({ error: 'code_taken' }, { status: 409 });
  }
}
