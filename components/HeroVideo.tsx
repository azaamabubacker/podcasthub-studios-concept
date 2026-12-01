'use client';

import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { prefersDataSaver, prefersReducedMotion } from '@/lib/media';

// Background video:
// - plays only if data saver / reduced motion are off (otherwise the poster photo stays)
// - PARALLAX: it moves slower than the page and zooms in slightly, which creates depth
export default function HeroVideo({ src, poster }: { src: string; poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 220]);
  const scale = useTransform(scrollY, [0, 800], [1, 1.12]);

  useEffect(() => {
    if (prefersDataSaver() || prefersReducedMotion()) return;
    videoRef.current?.play().catch(() => {});
  }, []);

  return (
    <motion.video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      style={reduceMotion ? undefined : { y, scale }}
      className="absolute inset-0 -z-20 h-full w-full object-cover"
    />
  );
}
