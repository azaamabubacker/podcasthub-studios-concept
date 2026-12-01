'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Columns3, X } from 'lucide-react';
import { LOCATIONS, SESSION_PRICE, USE_CASE_LABELS, getUseCases, type Studio } from '@/lib/studios';
import { useModal } from '@/lib/useModal';
import { track } from '@/lib/analytics';

/* ---------- Floating tray: shows the selected sets ---------- */

type TrayProps = {
  studios: Studio[];
  onRemove: (studio: Studio) => void;
  onClear: () => void;
  onOpen: () => void;
};

export function CompareTray({ studios, onRemove, onClear, onOpen }: TrayProps) {
  return (
    <AnimatePresence>
      {studios.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          // Leaves room on the right for the AI assistant button on mobile
          className="fixed bottom-5 left-4 right-24 z-30 flex items-center gap-3 rounded-full bg-surface p-2 pl-3 shadow-2xl ring-1 ring-ink/10 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
        >
          <div className="flex -space-x-3">
            {studios.map((studio) => (
              <button
                key={studio.id}
                type="button"
                onClick={() => onRemove(studio)}
                aria-label={`Remove ${studio.name}`}
                title={`Remove ${studio.name}`}
                className="relative h-9 w-9 overflow-hidden rounded-full ring-2 ring-surface"
              >
                <Image src={studio.poster} alt="" fill sizes="36px" className="object-cover" />
              </button>
            ))}
          </div>

          <span className="hidden whitespace-nowrap text-sm text-muted sm:block">{studios.length} of 3 selected</span>

          <button
            type="button"
            onClick={onOpen}
            disabled={studios.length < 2}
            className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-40"
          >
            <Columns3 className="h-4 w-4" aria-hidden="true" />
            {studios.length < 2 ? 'Pick 1 more' : `Compare ${studios.length}`}
          </button>
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear compare"
            className="rounded-full p-2 text-muted transition hover:bg-cream-dark hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Side-by-side comparison ---------- */

type ModalProps = {
  studios: Studio[];
  isOpen: boolean;
  onClose: () => void;
};

export function CompareModal({ studios, isOpen, onClose }: ModalProps) {
  return <AnimatePresence>{isOpen && <CompareView studios={studios} onClose={onClose} />}</AnimatePresence>;
}

function CompareView({ studios, onClose }: { studios: Studio[]; onClose: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModal(containerRef, onClose, closeRef);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        aria-hidden="true"
      />
      <motion.div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-title"
        tabIndex={-1}
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl bg-cream p-5 shadow-2xl focus:outline-none sm:p-8 md:rounded-3xl"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="compare-title" className="font-display text-2xl font-extrabold sm:text-3xl">
            Compare sets
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close compare"
            className="rounded-full bg-surface p-2 shadow-md transition hover:bg-cream-dark"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* One column per set; scrolls sideways on small phones */}
        <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${studios.length}, minmax(200px, 1fr))` }}
          >
            {studios.map((studio) => (
              <div key={studio.id} className="flex flex-col overflow-hidden rounded-2xl bg-surface ring-1 ring-ink/10">
                <div className="relative aspect-video">
                  <Image src={studio.poster} alt={studio.name} fill sizes="(max-width: 768px) 70vw, 33vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4 text-sm">
                  <div>
                    <p className="font-display text-lg font-bold leading-tight">{studio.name}</p>
                    <p className="text-brand">{studio.mood}</p>
                  </div>
                  <Row label="Location" value={`${LOCATIONS[studio.location].name}, ${LOCATIONS[studio.location].area}`} />
                  <Row label="Guests" value={studio.maxGuests === 1 ? 'Solo' : `Up to ${studio.maxGuests}`} />
                  <Row label="Best for" value={getUseCases(studio.id).map((u) => USE_CASE_LABELS[u]).join(', ')} />
                  <Row label="Features" value={studio.tags.join(' · ')} />
                  <Row label="Price" value={`AED ${SESSION_PRICE} / session`} />
                  <a
                    href={studio.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('book_clicked', { set: studio.id, source: 'compare' })}
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-brand to-brand-dark py-2.5 font-semibold text-white"
                  >
                    Book {studio.name}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-dashed border-cream-dark pt-2">
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-0.5 font-medium">{value}</p>
    </div>
  );
}
