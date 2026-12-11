import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import './globals.css';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CartProvider } from '@/contexts/CartContext';
import { SELLER } from '@/lib/seller';
import { GoogleAdsTag } from '@/components/analytics/GoogleAdsTag';
import { ClarityTag } from '@/components/analytics/ClarityTag';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-playfair',
  display: 'swap',
});

const TITLE = 'Rozvoz květin České Budějovice ZDARMA | Kytice růží | Navázáno by Klára';
const DESCRIPTION = 'Rozvoz květin po Českých Budějovicích ZDARMA — kytice růží, kytice k narozeninám i k výročí, ručně vázané z čerstvých květin. Objednejte do 12:00 – doručení ještě dnes, do 15:00 – zítra.';

export const metadata: Metadata = {
  metadataBase: new URL('https://navazano.cz'),
  title: TITLE,
  description: DESCRIPTION,
  keywords: 'květiny České Budějovice, květinářství České Budějovice, kytice České Budějovice, rozvoz květin České Budějovice, rozvoz květin zdarma, doručení květin ještě dnes, kytice růží, rozvoz růží České Budějovice, kytice k narozeninám, květiny k výročí, smuteční kytice České Budějovice, pohřební věnce, donáška květin, online květinářství, vánoční kytice, vánoční květiny, květinový dárek',
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://navazano.cz',
    siteName: 'Navázáno by Klára',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    locale: 'cs_CZ',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og-image.png'],
  },
};

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Florist',
  name: 'Navázáno by Klára',
  description:
    'Květinářství v Českých Budějovicích — ručně vázané kytice, květiny a květinové dárky s rozvozem zdarma po Českých Budějovicích a okolí.',
  telephone: SELLER.phone.replace(/\s/g, ''),
  email: SELLER.email,
  sameAs: ['https://www.instagram.com/navazano.byklara/', 'https://www.facebook.com/share/19MtZK7uGb/'],
  paymentAccepted: 'Cash, Bank transfer',
  currenciesAccepted: 'CZK',
  image: 'https://navazano.cz/og-image.png',
  url: 'https://navazano.cz',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Pražská tř. 1586/9',
    postalCode: '370 04',
    addressLocality: 'České Budějovice',
    addressCountry: 'CZ',
  },
  areaServed: [
    { '@type': 'City', name: 'České Budějovice' },
    { '@type': 'AdministrativeArea', name: 'Českobudějovicko (PSČ 370–373)' },
    // nearby towns and villages inside the delivery area (PSČ 370–373), so local searches like "květiny Hluboká" match
    ...[
      'Hluboká nad Vltavou',
      'Rudolfov',
      'Adamov',
      'Litvínovice',
      'Srubec',
      'Boršov nad Vltavou',
      'Dobrá Voda u Českých Budějovic',
      'Hrdějovice',
      'Úsilné',
      'Homole',
      'Roudné',
      'Hosín',
      'Lišov',
      'Zliv',
      'Ledenice',
      'Planá',
      'Vrábče',
      'Dubné',
    ].map((name) => ({ '@type': 'City', name })),
  ],
  priceRange: '$$',
  // what the shop sells, so Google can match searches like "kytice růží České Budějovice"
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Kytice a květiny s rozvozem zdarma po Českých Budějovicích',
    itemListElement: ['Kytice růží', 'Kytice k narozeninám', 'Kytice k výročí', 'Vánoční kytice', 'Smuteční kytice', 'Pohřební věnce', 'Kytice na míru'].map((name) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: `${name} s rozvozem České Budějovice` },
    })),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="cs" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
      </head>
      <body className="font-sans bg-cream text-ink">
        <LanguageProvider>
          <CartProvider>{children}</CartProvider>
        </LanguageProvider>
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
      <GoogleAdsTag />
      <ClarityTag />
    </html>
  );
}
