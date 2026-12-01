'use client';

import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import StudioCard from '@/components/StudioCard';
import StudioDetail from '@/components/StudioDetail';
import TiltCard from '@/components/TiltCard';
import FilterGroup, { type FilterOption } from '@/components/FilterGroup';
import { LOCATIONS, STUDIOS, type LocationId, type Studio } from '@/lib/studios';

type LocationFilter = 'all' | LocationId;
type GuestFilter = 'any' | '1' | '2' | '3';

const GUEST_OPTIONS: FilterOption<GuestFilter>[] = [
  { value: 'any', label: 'Any' },
  { value: '1', label: 'Solo' },
  { value: '2', label: '2 people' },
  { value: '3', label: '3–5 people' },
];

export default function StudioExplorer() {
  // STATE: only what the USER chooses
  const [location, setLocation] = useState<LocationFilter>('all');
  const [guests, setGuests] = useState<GuestFilter>('any');
  const [selected, setSelected] = useState<Studio | null>(null);

  // Stable function, so the panel's useEffect doesn't re-run on every render
  const closeDetail = useCallback(() => setSelected(null), []);

  // DERIVED: calculated from state ("neither")
  const filtered = useMemo(
    () =>
      STUDIOS.filter((studio) => {
        const matchesLocation = location === 'all' || studio.location === location;
        const matchesGuests = guests === 'any' || studio.maxGuests >= Number(guests);
        return matchesLocation && matchesGuests;
      }),
    [location, guests],
  );

  const locationOptions: FilterOption<LocationFilter>[] = [
    { value: 'all', label: 'All', count: STUDIOS.length },
    ...(Object.keys(LOCATIONS) as LocationId[]).map((id) => ({
      value: id,
      label: LOCATIONS[id].name,
      count: STUDIOS.filter((s) => s.location === id).length,
    })),
  ];

  const resetFilters = () => {
    setLocation('all');
    setGuests('any');
  };

  return (
    // reducedMotion="user": respects the user's "reduce motion" OS setting
    <MotionConfig reducedMotion="user">
      <section
        id="studios"
        aria-labelledby="studios-heading"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
      >
        {/* ---------- Heading ---------- */}
        <header className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">Studio Sets</p>
          <h2 id="studios-heading" className="mt-3 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl">
            Find your{' '}
            <span className="relative inline-block text-brand">
              perfect set
              <span className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-gold/80" aria-hidden="true" />
            </span>
          </h2>
          <p className="mt-5 text-lg text-muted">
            {STUDIOS.length} cinematic sets across Media City, DIFC and Sheikh Zayed Road. Same price everywhere, from
            AED 440 per session.
          </p>
        </header>

        {/* ---------- Filters ---------- */}
        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
            <FilterGroup
              id="location"
              label="Location"
              options={locationOptions}
              value={location}
              onChange={setLocation}
            />
            <FilterGroup id="guests" label="Guests" options={GUEST_OPTIONS} value={guests} onChange={setGuests} />
          </div>

          <p className="text-sm text-muted" aria-live="polite">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of {STUDIOS.length} sets
          </p>
        </div>

        {/* ---------- Grid ---------- */}
        <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((studio) => (
              <motion.div
                key={studio.id}
                layout
                className="h-full"
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <TiltCard>
                  <StudioCard studio={studio} onSelect={setSelected} />
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* ---------- Empty state ---------- */}
        {filtered.length === 0 && (
          <div className="mt-8 rounded-3xl border-2 border-dashed border-cream-dark p-12 text-center">
            <p className="font-display text-xl font-bold">No set matches both filters</p>
            <p className="mt-2 text-muted">Try another location or number of guests.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Show all sets
            </button>
          </div>
        )}

        {/* ---------- Detail panel ---------- */}
        <StudioDetail studio={selected} onClose={closeDetail} />
      </section>
    </MotionConfig>
  );
}
