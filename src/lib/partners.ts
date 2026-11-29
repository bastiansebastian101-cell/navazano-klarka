import { prisma } from './db';

// Partner (affiliate) codes are ordinary coupons with partner fields set.
// Commission counts only delivered orders; open orders are shown as "pending".
export async function partnerStats() {
  const partners = await prisma.coupon.findMany({
    where: { partnerName: { not: null } },
    orderBy: { createdAt: 'desc' },
  });
  const orders = partners.length
    ? await prisma.order.findMany({
        where: { couponId: { in: partners.map((p) => p.id) } },
        select: { couponId: true, status: true, totalCzk: true },
      })
    : [];

  return partners.map((p) => {
    const mine = orders.filter((o) => o.couponId === p.id);
    const delivered = mine.filter((o) => o.status === 'delivered');
    const pending = mine.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled');
    const salesCzk = delivered.reduce((s, o) => s + o.totalCzk, 0);
    const pendingSalesCzk = pending.reduce((s, o) => s + o.totalCzk, 0);
    const earnedCzk = Math.round((salesCzk * (p.commissionPercent ?? 0)) / 100);
    return {
      ...p,
      deliveredOrders: delivered.length,
      pendingOrders: pending.length,
      salesCzk,
      pendingSalesCzk,
      earnedCzk,
      owedCzk: Math.max(0, earnedCzk - p.commissionPaidCzk),
    };
  });
}

export type PartnerWithStats = Awaited<ReturnType<typeof partnerStats>>[number];
