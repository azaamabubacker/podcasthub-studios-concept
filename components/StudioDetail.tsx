'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, MapPin, Users, ArrowRight, MessageCircle, Play, Tag } from 'lucide-react';
import { LOCATIONS, type Studio } from '@/lib/studios';

const WHATSAPP_NUMBER = '971521342699'; // from their website footer

type Props = {
  studio: Studio | null;
  onClose: () => void;
};

// The outer component only handles show/hide + the exit animation
export default function StudioDetail({ studio, onClose }: Props) {
  return (
    <AnimatePresence>
      {/* key={studio.id}: a NEW panel for each studio, so its internal state resets */}
      {studio && <Panel key={studio.id} studio={studio} onClose={onClose} />}
    </AnimatePresence>
  );
}

type MediaItem = 'video' | number; // "video", or the index of a photo

function Panel({ studio, onClose }: { studio: Studio; onClose: () => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [activeMedia, setActiveMedia] = useState<MediaItem>('video');
  const location = LOCATIONS[studio.location];

  const whatsappText = encodeURIComponent(
    `Hi PodcastHub! I'm interested in the ${studio.name} set at ${location.name}. Can you tell me more?`,
  );

  // Runs when the panel opens; the cleanup runs when it closes
  useEffect(() => {
    // 1. Remember what was focused, so we can return focus when closing (accessibility)
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    // 2. Stop the page behind from scrolling
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 3. Close with the Escape key
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      {/* Backdrop: click outside to close */}
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        aria-hidden="true"
      />

      {/* The panel */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-detail-title"
        className="relative grid max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl bg-cream shadow-2xl md:grid-cols-[1.4fr_1fr] md:rounded-3xl"
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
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
            {activeMedia === 'video' ? (
              <video
                key={studio.video}
                src={studio.video}
                poster={studio.poster}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <Image
                src={studio.photos[activeMedia]}
                alt={`${studio.name}, photo ${activeMedia + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover"
              />
            )}
          </div>

          {/* Thumbnails */}
          <div className="flex gap-2">
            <Thumbnail
              src={studio.poster}
              label="Video"
              isActive={activeMedia === 'video'}
              onClick={() => setActiveMedia('video')}
              isVideo
            />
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
        <div className="flex flex-col gap-5 p-6 md:py-8 md:pl-2 md:pr-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand">{studio.mood}</p>
            <h2 id="studio-detail-title" className="mt-2 font-display text-3xl font-extrabold leading-tight">
              {studio.name}
            </h2>
          </div>

          <p className="leading-relaxed text-ink/80">{studio.description}</p>

          <ul className="flex flex-wrap gap-2">
            {studio.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink/80 ring-1 ring-ink/10"
              >
                {tag}
              </li>
            ))}
          </ul>

          {/* Key facts, styled like the receipt card in the booking app */}
          <dl className="divide-y divide-dashed divide-cream-dark rounded-2xl bg-surface p-4 text-sm shadow-sm">
            <InfoRow
              icon={<MapPin className="h-4 w-4" />}
              label="Location"
              value={`${location.name}, ${location.area}`}
            />
            <InfoRow
              icon={<Users className="h-4 w-4" />}
              label="Guests"
              value={studio.maxGuests === 1 ? 'Solo (1 guest)' : `Up to ${studio.maxGuests} guests`}
            />
            <InfoRow icon={<Tag className="h-4 w-4" />} label="Price" value="AED 440 / session" />
          </dl>

          <div className="mt-auto flex flex-col gap-3">
            <a
              href={studio.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-brand to-brand-dark py-3.5 font-semibold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
            >
              Book this set
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-cream-dark bg-surface py-3 text-sm font-semibold text-ink transition hover:border-ink/20"
            >
              <MessageCircle className="h-4 w-4 text-green-600" />
              Ask on WhatsApp
            </a>
            <p className="text-center text-xs text-muted">Same price at every location · Free studio tours available</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------- Small helper components ---------- */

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
