'use client';

import { ContactDetails } from '@/components/layout/ContactLinks';
import { useLanguage } from '@/contexts/LanguageContext';
import { SELLER } from '@/lib/seller';

// Delivery areas — shown in the footer so customers (and search engines) see where we deliver.
const CITY_DISTRICTS = ['Suché Vrbné', 'Čtyři Dvory', 'Máj', 'Vltava', 'Rožnov', 'Nemanice', 'Mladé'];
const NEARBY_TOWNS = [
  'Hluboká nad Vltavou',
  'Rudolfov',
  'Litvínovice',
  'Srubec',
  'Boršov nad Vltavou',
  'Hrdějovice',
  'Dobrá Voda u Českých Budějovic',
  'Zliv',
];

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-ink-lighter/20 bg-cream mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="font-display text-xl text-ink">{t.contact.title}</h3>
          <div className="mt-2">
            <ContactDetails />
          </div>
        </div>
        <div className="text-ink">
          <h3 className="font-display text-xl">{t.contact.hoursTitle}</h3>
          <p className="mt-3 font-semibold">{t.contact.hours}</p>
          <p className="mt-1 text-sm text-ink-light">{t.contact.online}</p>
          <address className="mt-4 not-italic">{SELLER.shopName}, {SELLER.city}</address>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 text-center sm:text-left">
        <h3 className="font-display text-base text-ink">{t.footer.areasTitle}</h3>
        <p className="mt-1 text-sm text-ink-light">{t.footer.areasText}</p>
        <p className="mt-2 text-sm text-ink-light leading-relaxed">
          <strong className="font-medium text-ink">České Budějovice</strong> ({CITY_DISTRICTS.join(', ')}) ·{' '}
          {NEARBY_TOWNS.join(' · ')}
        </p>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-display text-lg text-brand">Navázáno by Klára</span>
        <div className="flex items-center gap-4">
          <a
            href="https://www.facebook.com/share/19MtZK7uGb/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="text-ink-light hover:text-brand transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
            </svg>
          </a>
          <a
            href="https://www.instagram.com/navazano.byklara/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="text-ink-light hover:text-brand transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </div>
        <p className="text-sm text-ink-light">
          © {new Date().getFullYear()} Navázáno by Klára. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
