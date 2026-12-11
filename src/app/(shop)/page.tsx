import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { Hero } from '@/components/shop/Hero';
import { FeaturedSection } from '@/components/shop/FeaturedSection';
import { ReviewsMarquee } from '@/components/shop/ReviewsMarquee';
import { publicName } from '@/lib/publicName';
import { HomeSeo } from '@/components/shop/HomeSeo';
import { cs } from '@/translations/cs';

// Only the homepage points to the root URL — each page sets its own canonical.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

// FAQ as structured data, so Google can show the questions directly in search results.
const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: cs.home.faq.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [featured, reviews] = await Promise.all([
    prisma.product.findMany({
      where: { active: true, featuredOnHome: true },
      orderBy: [{ position: { sort: 'asc', nulls: 'first' } }, { createdAt: 'desc' }],
      take: 12,
      include: { variants: { where: { active: true }, orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: { id: true, rating: true, comment: true, customerName: true },
    }),
  ]);

  return (
    <div>
      <Hero />
      {featured.length > 0 && <FeaturedSection products={featured} />}
      {/* only first name + last-name initial leave the server; full names stay in the admin */}
      <ReviewsMarquee reviews={reviews.map((r) => ({ ...r, customerName: publicName(r.customerName) }))} />
      <HomeSeo />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </div>
  );
}
