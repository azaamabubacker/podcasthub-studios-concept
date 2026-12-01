import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarCheck, MapPin, MessageCircle, Sparkles, Tag, Users } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import AiAssistant from '@/components/AiAssistant';
import { LOCATIONS, SESSION_PRICE, STUDIOS, USE_CASE_LABELS, getUseCases, whatsappLink } from '@/lib/studios';

// In Next.js 15+, params is a Promise
type PageProps = { params: Promise<{ id: string }> };

// Build one static page per set at build time: /studios/view, /studios/aura, ...
export function generateStaticParams() {
  return STUDIOS.map((studio) => ({ id: studio.id }));
}
export const dynamicParams = false; // any other id = 404

// Unique title + description per set = better Google results and link previews
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const studio = STUDIOS.find((s) => s.id === id);
  if (!studio) return {};
  const location = LOCATIONS[studio.location];
  const title = `${studio.name} podcast set · ${location.name}, ${location.area} | PodcastHub Dubai`;
  return {
    title,
    description: studio.description,
    openGraph: { title, description: studio.description, images: [studio.poster] },
  };
}

export default async function StudioPage({ params }: PageProps) {
  const { id } = await params;
  const studio = STUDIOS.find((s) => s.id === id);
  if (!studio) notFound();

  const location = LOCATIONS[studio.location];
  const useCases = getUseCases(studio.id);
  const sameLocation = STUDIOS.filter((s) => s.location === studio.location && s.id !== studio.id);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <Link href="/#studios" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All sets
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          {/* Media */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-video overflow-hidden rounded-3xl bg-black">
              <video
                src={studio.video}
                poster={studio.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {studio.photos.map((photo, index) => (
                <div key={photo} className="relative aspect-video overflow-hidden rounded-2xl">
                  <Image
                    src={photo}
                    alt={`${studio.name} set, photo ${index + 1}`}
                    fill
                    sizes="(max-width: 1024px) 50vw, 30vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col gap-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand">{studio.mood}</p>
              <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight">{studio.name}</h1>
            </div>
            <p className="leading-relaxed text-ink/80">{studio.description}</p>

            {useCases.length > 0 && (
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
                <span className="text-muted">Best for</span>
                {useCases.map((u) => (
                  <span key={u} className="font-semibold">
                    {USE_CASE_LABELS[u]}
                  </span>
                ))}
              </p>
            )}

            <ul className="flex flex-wrap gap-2">
              {studio.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-surface px-3 py-1 text-xs font-medium ring-1 ring-ink/10">
                  {tag}
                </li>
              ))}
            </ul>

            <dl className="divide-y divide-dashed divide-cream-dark rounded-2xl bg-surface p-4 text-sm shadow-sm">
              <Fact icon={<MapPin className="h-4 w-4" />} label="Location" value={`${location.name}, ${location.area}`} />
              <Fact
                icon={<Users className="h-4 w-4" />}
                label="Guests"
                value={studio.maxGuests === 1 ? 'Solo (1 guest)' : `Up to ${studio.maxGuests} guests`}
              />
              <Fact icon={<Tag className="h-4 w-4" />} label="Price" value={`AED ${SESSION_PRICE} / session`} />
            </dl>

            <a
              href={studio.bookingUrl}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-brand to-brand-dark py-3.5 font-semibold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5"
            >
              Book this set
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={whatsappLink(`Hi PodcastHub! I'm interested in the ${studio.name} set at ${location.name}.`)}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-cream-dark bg-surface py-3 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4 text-green-600" aria-hidden="true" />
                Ask us
              </a>
              <a
                href={whatsappLink(`Hi PodcastHub! I'd like a free studio tour to see the ${studio.name} set.`)}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-cream-dark bg-surface py-3 text-sm font-semibold"
              >
                <CalendarCheck className="h-4 w-4 text-brand" aria-hidden="true" />
                Free tour
              </a>
            </div>
          </div>
        </div>

        {/* Other sets at the same location */}
        {sameLocation.length > 0 && (
          <section aria-labelledby="more-title" className="mt-16">
            <h2 id="more-title" className="font-display text-2xl font-extrabold">
              More sets at {location.name}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {sameLocation.map((s) => (
                <Link
                  key={s.id}
                  href={`/studios/${s.id}`}
                  className="group overflow-hidden rounded-2xl bg-surface ring-1 ring-ink/10 transition hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3]">
                    <Image src={s.poster} alt="" fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <p className="font-display font-bold">{s.name}</p>
                    <p className="text-sm text-brand">{s.mood}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <AiAssistant />
    </>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
      <dt className="flex items-center gap-2 text-muted">
        <span className="text-brand">{icon}</span>
        {label}
      </dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
