import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        {/* shrink-0: the logo never gets squeezed */}
        <Link href="/" className="shrink-0 font-display text-lg font-extrabold tracking-tight sm:text-xl">
          Podcast<span className="text-brand">Hub</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-ink/70 md:flex" aria-label="Main">
          <Link href="/#studios" className="hover:text-ink">
            Studios
          </Link>
          <a href="https://podcasthub.ae/pricing" className="hover:text-ink">
            Pricing
          </a>
          <a href="https://podcasthub.ae/location" className="hover:text-ink">
            Locations
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <a
            href="https://booking.podcasthub.ae"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-b from-brand to-brand-dark px-3.5 py-2 text-sm font-semibold text-white shadow-md shadow-brand/30 transition hover:-translate-y-0.5 sm:px-5 sm:py-2.5"
          >
            Book Now
            <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
