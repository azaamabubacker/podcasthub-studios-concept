import { ArrowDown, ArrowRight, MapPin } from 'lucide-react';
import { STUDIOS } from '@/lib/studios';

const heroStudio = STUDIOS.find((s) => s.id === 'aura') ?? STUDIOS[0];

const STATS = [
  { value: String(STUDIOS.length), label: 'Sets' },
  { value: '3', label: 'Locations' },
  { value: '4K', label: 'Multi-cam' },
  { value: '440', label: 'From AED' },
];

export default function Hero() {
  return (
    <section className="relative isolate flex items-center overflow-hidden sm:min-h-[88vh]">
      <video
        src={heroStudio.video}
        poster={heroStudio.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-cream/30 via-cream/10 to-cream" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl rounded-[1.75rem] border border-white/40 bg-cream/80 p-5 shadow-2xl backdrop-blur-xl sm:rounded-[2rem] sm:p-12">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-surface/80 px-3 py-1.5 text-xs font-medium">
            <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            Media City · DIFC · SZR
          </span>

          <h1 className="mt-4 font-display text-[1.9rem] font-extrabold leading-[1.05] sm:mt-5 sm:text-6xl sm:leading-[1]">
            Your podcast,
            <br />
            filmed in{' '}
            <span className="relative inline-block text-brand">
              style
              <span
                className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-gold/80 sm:h-2"
                aria-hidden="true"
              />
            </span>
          </h1>

          {/* Short text on mobile, full text from sm (640px) up */}
          <p className="mt-3 text-sm text-ink/75 sm:hidden">4K multi-cam studios in Dubai. Book online in minutes.</p>
          <p className="mt-6 hidden text-lg leading-relaxed text-ink/75 sm:block">
            Cinematic sets, 4K multi-camera recording and a dedicated operator. Pick your set and book online in
            minutes.
          </p>

          {/* Side by side on mobile too: saves a whole row */}
          <div className="mt-5 flex gap-2 sm:mt-8 sm:gap-3">
            <a
              href="#studios"
              className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-brand to-brand-dark px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 sm:flex-none sm:px-7 sm:py-3.5 sm:text-base"
            >
              Find your set
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href="https://booking.podcasthub.ae"
              className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-ink/10 bg-surface px-4 py-3 text-sm font-semibold text-ink transition hover:border-ink/25 sm:flex-none sm:px-7 sm:py-3.5 sm:text-base"
            >
              Book now
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <dl className="mt-5 grid grid-cols-4 gap-2 border-t border-ink/10 pt-4 sm:mt-10 sm:gap-4 sm:pt-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[10px] uppercase tracking-wider text-muted sm:text-xs">{stat.label}</dt>
                <dd className="mt-0.5 whitespace-nowrap font-display text-sm font-extrabold sm:mt-1 sm:text-xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
