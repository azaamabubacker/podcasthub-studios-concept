'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import StudioCard from '@/components/StudioCard';
import StudioDetail from '@/components/StudioDetail';
import TiltCard from '@/components/TiltCard';
import SocialProof from '@/components/SocialProof';
import MobileBookBar from '@/components/MobileBookBar';
import { CompareModal, CompareTray } from '@/components/Compare';
import FilterGroup, { type FilterOption } from '@/components/FilterGroup';
import {
  LOCATIONS,
  STUDIOS,
  USE_CASE_IDS,
  USE_CASE_LABELS,
  getUseCases,
  type LocationId,
  type Studio,
  type UseCase,
} from '@/lib/studios';
import { updateSearchParams, useSearchString } from '@/lib/useUrlState';
import { track } from '@/lib/analytics';

const LOCATION_IDS = Object.keys(LOCATIONS) as LocationId[];
const GUEST_VALUES = ['any', '1', '2', '3'] as const;

type LocationFilter = 'all' | LocationId;
type GuestFilter = (typeof GUEST_VALUES)[number];
type UseFilter = 'any' | UseCase;

const GUEST_OPTIONS: FilterOption<GuestFilter>[] = [
  { value: 'any', label: 'Any' },
  { value: '1', label: 'Solo' },
  { value: '2', label: '2 people' },
  { value: '3', label: '3–5 people' },
];

const USE_OPTIONS: FilterOption<UseFilter>[] = [
  { value: 'any', label: 'Any' },
  ...USE_CASE_IDS.map((id) => ({ value: id, label: USE_CASE_LABELS[id] })),
];

// Only accept known values from the URL (someone could type anything in it)
function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export default function StudioExplorer() {
  // The URL is the SINGLE SOURCE OF TRUTH for filters and the open set
  const search = useSearchString();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const location = pick<LocationFilter>(params.get('location'), ['all', ...LOCATION_IDS], 'all');
  const guests = pick<GuestFilter>(params.get('guests'), GUEST_VALUES, 'any');
  const useCase = pick<UseFilter>(params.get('use'), ['any', ...USE_CASE_IDS], 'any');
  const selected = STUDIOS.find((s) => s.id === params.get('set')) ?? null;

  // Compare is temporary, so local state is enough
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const compared = STUDIOS.filter((s) => compareIds.includes(s.id));

  // Did WE add the ?set= history entry? Then "close" = go back (so the back button stays clean)
  const openedHere = useRef(false);

  const setFilter = (key: string, value: string, defaultValue: string) => {
    updateSearchParams({ [key]: value === defaultValue ? null : value });
    track('filter_changed', { filter: key, value });
  };

  const openStudio = useCallback((studio: Studio) => {
    openedHere.current = true;
    updateSearchParams({ set: studio.id }, 'push'); // push: the back button closes the panel
    track('set_opened', { set: studio.id });
  }, []);

  const closeDetail = useCallback(() => {
    if (openedHere.current) {
      openedHere.current = false;
      window.history.back();
    } else {
      updateSearchParams({ set: null }); // opened from a shared link: just remove ?set=
    }
  }, []);

  const toggleCompare = useCallback((studio: Studio) => {
    setCompareIds((prev) => {
      if (prev.includes(studio.id)) return prev.filter((id) => id !== studio.id);
      if (prev.length >= 3) return prev;
      return [...prev, studio.id];
    });
  }, []);

  const openCompare = () => {
    setIsCompareOpen(true);
    track('compare_opened', { sets: compareIds.join(',') });
  };
  const closeCompare = useCallback(() => setIsCompareOpen(false), []);

  // DERIVED: calculated from the URL values ("neither" state nor ref)
  const filtered = useMemo(
    () =>
      STUDIOS.filter((studio) => {
        const matchesLocation = location === 'all' || studio.location === location;
        const matchesGuests = guests === 'any' || studio.maxGuests >= Number(guests);
        const matchesUse = useCase === 'any' || getUseCases(studio.id).includes(useCase);
        return matchesLocation && matchesGuests && matchesUse;
      }),
    [location, guests, useCase],
  );

  const locationOptions: FilterOption<LocationFilter>[] = [
    { value: 'all', label: 'All', count: STUDIOS.length },
    ...LOCATION_IDS.map((id) => ({
      value: id,
      label: LOCATIONS[id].name,
      count: STUDIOS.filter((s) => s.location === id).length,
    })),
  ];

  const resetFilters = () => updateSearchParams({ location: null, guests: null, use: null });

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="studios"
        aria-labelledby="studios-heading"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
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
            AED 440 per session. Tap <span className="font-semibold text-ink">Compare</span> to see up to 3 side by side.
          </p>
        </header>

        {/* ---------- Filters ---------- */}
        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-6 md:flex-row md:flex-wrap md:gap-8">
            <FilterGroup
              id="location"
              label="Location"
              options={locationOptions}
              value={location}
              onChange={(v) => setFilter('location', v, 'all')}
            />
            <FilterGroup
              id="use"
              label="Recording"
              options={USE_OPTIONS}
              value={useCase}
              onChange={(v) => setFilter('use', v, 'any')}
            />
            <FilterGroup
              id="guests"
              label="Guests"
              options={GUEST_OPTIONS}
              value={guests}
              onChange={(v) => setFilter('guests', v, 'any')}
            />
          </div>

          <p className="shrink-0 text-sm text-muted" aria-live="polite">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of {STUDIOS.length} sets
          </p>
        </div>

        {/* ---------- Grid ---------- */}
        <motion.div layout className="mt-8 grid gap-6 [perspective:1400px] sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((studio) => (
              <motion.div
                key={studio.id}
                layout
                className="reveal-3d h-full"
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <TiltCard>
                  <StudioCard
                    studio={studio}
                    onSelect={openStudio}
                    isCompared={compareIds.includes(studio.id)}
                    canCompare={compareIds.length < 3}
                    onToggleCompare={toggleCompare}
                  />
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* ---------- Empty state ---------- */}
        {filtered.length === 0 && (
          <div className="mt-8 rounded-3xl border-2 border-dashed border-cream-dark p-12 text-center">
            <p className="font-display text-xl font-bold">No set matches these filters</p>
            <p className="mt-2 text-muted">Try another location, recording type or number of guests.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Show all sets
            </button>
          </div>
        )}

        {/* ---------- Social proof (real case study) ---------- */}
        <SocialProof />

        {/* ---------- Overlays ---------- */}
        <StudioDetail studio={selected} onClose={closeDetail} />
        <CompareTray
          studios={compared}
          onRemove={toggleCompare}
          onClear={() => setCompareIds([])}
          onOpen={openCompare}
        />
        <CompareModal studios={compared} isOpen={isCompareOpen} onClose={closeCompare} />
        {/* The book bar hides while the compare tray is showing (same spot) */}
        <MobileBookBar hidden={compared.length > 0} />
      </section>
    </MotionConfig>
  );
}
