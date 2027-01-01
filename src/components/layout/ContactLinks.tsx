'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { EMAIL_HREF, PHONE_HREF, SELLER, WHATSAPP_HREF } from '@/lib/seller';

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...stroke} aria-hidden="true" className="flex-shrink-0">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...stroke} aria-hidden="true" className="flex-shrink-0">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 10 7L22 7" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...stroke} aria-hidden="true" className="flex-shrink-0">
      <path d="M3 21l1.65-4.8A9 9 0 1 1 8 19.5L3 21z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5z" />
    </svg>
  );
}

/** Slim bar above the header. It scrolls away, so it takes no space from the sticky header. */
export function ContactBar() {
  const { t } = useLanguage();
  const link = 'inline-flex h-11 md:h-9 items-center gap-1.5 whitespace-nowrap font-medium text-ink hover:text-brand-dark transition-colors';

  return (
    <div className="border-b border-ink-lighter/20 bg-white text-[13px] md:text-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between md:justify-start gap-2 md:gap-6">
        <a href={PHONE_HREF} className={link}>
          <PhoneIcon />
          {SELLER.phone}
        </a>
        <a href={EMAIL_HREF} aria-label={`E-mail: ${SELLER.email}`} className={link}>
          <MailIcon />
          <span className="md:hidden">E-mail</span>
          <span className="hidden md:inline">{SELLER.email}</span>
        </a>
        <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={link}>
          <WhatsAppIcon />
          WhatsApp
        </a>
        <span className="hidden lg:inline ml-auto text-ink-light">{t.contact.hours}</span>
      </div>
    </div>
  );
}

/** Full contact block: footer and mobile menu. */
export function ContactDetails() {
  const { t } = useLanguage();
  const link = 'inline-flex min-h-[44px] items-center gap-2 font-semibold text-ink hover:text-brand-dark transition-colors';

  return (
    <div className="flex flex-col items-start">
      <a href={PHONE_HREF} className={`${link} text-lg`}>
        <PhoneIcon />
        {SELLER.phone}
      </a>
      <a href={EMAIL_HREF} className={link}>
        <MailIcon />
        {SELLER.email}
      </a>
      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F7A6C] px-5 font-semibold text-white transition-colors hover:bg-[#0B6257]"
      >
        <WhatsAppIcon />
        {t.contact.whatsapp}
      </a>
    </div>
  );
}
