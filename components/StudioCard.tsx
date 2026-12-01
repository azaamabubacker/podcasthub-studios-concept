'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Check, ImageOff, MapPin, Play, Plus, Users } from 'lucide-react';
import { LOCATIONS, type Studio } from '@/lib/studios';
import { prefersDataSaver, prefersReducedMotion } from '@/lib/media';

type Props = {
  studio: Studio;
  onSelect: (studio: Studio) => void;
  isCompared: boolean;
  canCompare: boolean; // false when 3 sets are already selected
  onToggleCompare: (studio: Studio) => void;
};

function startVideo(video: HTMLVideoElement | null, onStart: () => void) {
  if (!video || prefersDataSaver()) return; // respect data saver mode
  video.play().then(onStart).catch(() => {});
}

function stopVideo(video: HTMLVideoElement | null, onStop: () => void) {
  if (!video) return;
  video.pause();
  video.currentTime = 0;
  onStop();
}

export default function StudioCard({ studio, onSelect, isCompared, canCompare, onToggleCompare }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const location = LOCATIONS[studio.location];

  // On touch devices (no hover), play when the card is mostly visible
  useEffect(() => {
    const isTouch = window.matchMedia('(hover: none)').matches;
    if (!isTouch || prefersReducedMotion() || !cardRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) startVideo(videoRef.current, () => setIsPlaying(true));
        else stopVideo(videoRef.current, () => setIsPlaying(false));
      },
      { threshold: 0.6 },
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  const handleStart = () => startVideo(videoRef.current, () => setIsPlaying(true));
  const handleStop = () => stopVideo(videoRef.current, () => setIsPlaying(false));

  return (
    <article
      ref={cardRef}
      onMouseEnter={handleStart}
      onMouseLeave={handleStop}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-surface shadow-sm ring-1 ring-ink/10 transition-shadow duration-300 hover:shadow-xl"
    >
      {/* ---------- Media ---------- */}
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-dark">
        {imageFailed ? (
          // Fallback if the photo can't load: never show a broken image
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
            <ImageOff className="h-8 w-8" aria-hidden="true" />
            <span className="text-xs">Photo unavailable</span>
          </div>
        ) : (
          <Image
            src={studio.poster}
            alt={`${studio.name} podcast set at ${location.name}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImageFailed(true)}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}

        {!videoFailed && (
          <video
            ref={videoRef}
            src={studio.video}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              isPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-surface/85 px-3 py-1.5 text-xs font-medium text-ink backdrop-blur-md">
          <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          {location.name}
        </span>

        {/* Compare toggle */}
        <button
          type="button"
          onClick={() => onToggleCompare(studio)}
          disabled={!isCompared && !canCompare}
          aria-pressed={isCompared}
          aria-label={isCompared ? `Remove ${studio.name} from compare` : `Add ${studio.name} to compare`}
          title={!isCompared && !canCompare ? 'You can compare up to 3 sets' : undefined}
          className={`absolute right-4 top-4 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isCompared ? 'bg-brand text-white' : 'bg-surface/85 text-ink hover:bg-surface'
          }`}
        >
          {isCompared ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {isCompared ? 'Added' : 'Compare'}
        </button>

        {!videoFailed && (
          <span
            className={`absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-xs text-white backdrop-blur-md transition-opacity duration-300 ${
              isPlaying ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <Play className="h-3 w-3 fill-white" aria-hidden="true" />
            Preview
          </span>
        )}
      </div>

      {/* ---------- Content ---------- */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold leading-tight">{studio.name}</h3>
            <p className="mt-1 text-sm font-medium text-brand">{studio.mood}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-sm text-muted">
            <Users className="h-4 w-4" aria-hidden="true" />
            {studio.maxGuests === 1 ? 'Solo' : `Up to ${studio.maxGuests}`}
          </span>
        </div>

        <ul className="flex flex-wrap gap-2">
          {studio.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-cream-dark/70 px-3 py-1 text-xs text-ink/80">
              {tag}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => onSelect(studio)}
          onFocus={handleStart}
          onBlur={handleStop}
          className="mt-auto rounded-full border-2 border-brand py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
        >
          Explore set
        </button>
      </div>
    </article>
  );
}
