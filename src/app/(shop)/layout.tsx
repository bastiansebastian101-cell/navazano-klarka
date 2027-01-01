import { ContactBar } from '@/components/layout/ContactLinks';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Popups } from '@/components/shop/Popups';
import { DeliveryCountdownBar } from '@/components/shop/DeliveryCountdownBar';
import { PromoBar } from '@/components/shop/PromoBar';
import { ChatWidget } from '@/components/shop/ChatWidget';
import { PartnerCodeCatcher } from '@/components/shop/PartnerCodeCatcher';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PromoBar />
      <DeliveryCountdownBar />
      <ContactBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <Popups />
      <ChatWidget />
      <PartnerCodeCatcher />
    </div>
  );
}
