import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import MarketingPage from './(marketing)/page';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <MarketingHeader />
      <main>
        <MarketingPage />
      </main>
      <MarketingFooter />
    </div>
  );
}
