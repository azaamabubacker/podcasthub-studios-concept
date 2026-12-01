'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { ArrowRight, CalendarCheck, MapPin, MessageCircle, Play, Sparkles, Tag, Users, X } from 'lucide-react';
import {
  LOCATIONS,
  SESSION_PRICE,
  USE_CASE_LABELS,
  getUseCases,
  whatsappLink,
  type Studio,
} from '@/lib/studios';
import { useModal } from '@/lib/useModal';
import { track } from '@/lib/analytics';

type Props = {
  studio: Studio | null;
  onClose: () => void;
};

export default function StudioDetail({ studio, onClose }: Props) {
  return (
    <AnimatePresence>{studio && <Panel key={studio.id} studio={studio} onClose={onClose} />}</AnimatePresence>
  );
}

type MediaItem = 'video' | number;

function Panel({ studio, onClose }: { studio: Studio; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dragControls = useDragControls();
  const [activeMedia, setActiveMedia] = useState<MediaItem>('video');
  const [videoFailed, setVideoFailed] = useState(false);

  const location = LOCATIONS[studio.location];
  const useCases = getUseCases(studio.id);

  // Focus trap, Escape, scroll lock, focus restore (shared hook)
  useModal(panelRef, onClose, closeButtonRef);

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
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-detail-title"
        tabIndex={-1}
        // Swipe down to close (mobile): dragging starts only from the handle below
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onClose();
        }}
        className="relative grid max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl bg-cream shadow-2xl focus:outline-none md:grid-cols-[1.4fr_1fr] md:rounded-3xl"
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Drag handle (mobile only). touch-none stops the page scrolling while dragging */}
        <div
          className="col-span-full flex cursor-grab touch-none justify-center pb-1 pt-3 active:cursor-grabbing md:hidden"
          onPointerDown={(event) => dragControls.start(event)}
          aria-hidden="true"
        >
          <span className="h-1.5 w-12 rounded-full bg-ink/20" />
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 rounded-full bg-surface/90 p-2 text-ink shadow-md backdrop-blur transition hover:bg-surface focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
        >
          <X className="h-5 w-5" />
        </button>

        {/* ---------- Media ---------- */}
        <div className="flex flex-col gap-3 p-3 md:p-4">
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
            {activeMedia === 'video' && !videoFailed ? (
              <video
                key={studio.video}
                src={studio.video}
                poster={studio.poster}
                autoPlay
                muted
                loop
                playsInline
                onError={() => setVideoFailed(true)} // fall back to the photo
                className="h-full w-full object-cover"
              />
            ) : (
              <Image
                src={activeMedia === 'video' ? studio.poster : studio.photos[activeMedia]}
                alt={`${studio.name} podcast set`}
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover"
              />
            )}
          </div>

          <div className="flex gap-2">
            {!videoFailed && (
              <Thumbnail
                src={studio.poster}
                label="Video"
                isActive={activeMedia === 'video'}
                onClick={() => setActiveMedia('video')}
                isVideo
              />
            )}
            {studio.photos.map((photo, index) => (
              <Thumbnail
                key={photo}
                src={photo}
                label={`Photo ${index + 1}`}
                isActive={activeMedia === index}
                onClick={() => setActiveMedia(index)}
              />
            ))}
          </div>
        </div>

        {/* ---------- Info ---------- */}
        <div className="flex flex-col gap-5 p-6 pt-2 md:py-8 md:pl-2 md:pr-8">
          <div className="pr-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand">{studio.mood}</p>
            <h2 id="studio-detail-title" className="mt-2 font-display text-3xl font-extrabold leading-tight">
              {studio.name}
            </h2>
            <Link href={`/studios/${studio.id}`} className="mt-1 inline-block text-sm font-medium text-brand hover:underline">
              View full page
            </Link>
          </div>

          <p className="leading-relaxed text-ink/80">{studio.description}</p>

          {useCases.length > 0 && (
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
              <span className="text-muted">Best for</span>
              {useCases.map((useCase) => (
                <span key={useCase} className="font-semibold">
                  {USE_CASE_LABELS[useCase]}
                </span>
              ))}
            </p>
          )}

          <ul className="flex flex-wrap gap-2">
            {studio.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink/80 ring-1 ring-ink/10">
                {tag}
              </li>
            ))}
          </ul>

          <dl className="divide-y divide-dashed divide-cream-dark rounded-2xl bg-surface p-4 text-sm shadow-sm">
            <InfoRow icon={<MapPin className="h-4 w-4" />} label="Location" value={`${location.name}, ${location.area}`} />
            <InfoRow
              icon={<Users className="h-4 w-4" />}
              label="Guests"
              value={studio.maxGuests === 1 ? 'Solo (1 guest)' : `Up to ${studio.maxGuests} guests`}
            />
            <InfoRow icon={<Tag className="h-4 w-4" />} label="Price" value={`AED ${SESSION_PRICE} / session`} />
          </dl>

          <div className="mt-auto flex flex-col gap-3">
            <a
              href={studio.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('book_clicked', { set: studio.id, source: 'detail_panel' })}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-brand to-brand-dark py-3.5 font-semibold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
            >
              Book this set
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={whatsappLink(`Hi PodcastHub! I'm interested in the ${studio.name} set at ${location.name}. Can you tell me more?`)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('whatsapp_clicked', { set: studio.id })}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-cream-dark bg-surface py-3 text-sm font-semibold text-ink transition hover:border-ink/20"
              >
                <MessageCircle className="h-4 w-4 text-green-600" />
                Ask us
              </a>
              <a
                href={whatsappLink(`Hi PodcastHub! I'd like to book a free studio tour to see the ${studio.name} set at ${location.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('tour_clicked', { set: studio.id })}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-cream-dark bg-surface py-3 text-sm font-semibold text-ink transition hover:border-ink/20"
              >
                <CalendarCheck className="h-4 w-4 text-brand" />
                Free tour
              </a>
            </div>

            <p className="text-center text-xs text-muted">Same price at every location · 20-minute studio tours, no commitment</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Thumbnail({
  src,
  label,
  isActive,
  onClick,
  isVideo = false,
}: {
  src: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
  isVideo?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={isActive}
      className={`relative aspect-video w-24 overflow-hidden rounded-xl transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30 ${
        isActive ? 'ring-2 ring-brand ring-offset-2 ring-offset-cream' : 'opacity-60 hover:opacity-100'
      }`}
    >
      <Image src={src} alt="" fill sizes="96px" className="object-cover" />
      {isVideo && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/30">
          <Play className="h-4 w-4 fill-white text-white" />
        </span>
      )}
    </button>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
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
