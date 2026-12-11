import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { ProductDetail } from '@/components/shop/ProductDetail';

export const dynamic = 'force-dynamic';

// Each product gets its own title, description and canonical URL in search results.
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    select: { nameCs: true, descriptionCs: true, imageUrls: true, active: true },
  });
  if (!product || !product.active) return {};
  const title = `${product.nameCs} | Rozvoz květin České Budějovice`;
  const description = (product.descriptionCs || `${product.nameCs} s rozvozem zdarma po Českých Budějovicích a okolí — doručení ještě dnes při objednávce do 12:00.`).slice(0, 160);
  const images = product.imageUrls[0] ? [{ url: product.imageUrls[0] }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/produkt/${params.id}` },
    openGraph: { title, description, url: `/produkt/${params.id}`, ...(images && { images }) },
  };
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { variants: { where: { active: true }, orderBy: { sortOrder: 'asc' } } },
  });
  if (!product || !product.active) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <ProductDetail product={product} />
    </div>
  );
}
