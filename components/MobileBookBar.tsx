'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SESSION_PRICE } from '@/lib/studios';
import { track } from '@/lib/analytics';

// Phone only: after scrolling past the hero, "Book now" is always one tap away
export default function MobileBookBar({ hidden }: { hidden: boolean }) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolledPastHero(window.scrollY > window.innerHeight * 0.7);
    window.addEventListener('scroll', onScroll, { passive: true }); // passive = smoother scrolling
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {scrolledPastHero && !hidden && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          // right-24 leaves room for the AI assistant button
          className="fixed bottom-5 left-4 right-24 z-30 flex items-center justify-between gap-3 rounded-full bg-surface p-2 pl-5 shadow-2xl ring-1 ring-ink/10 sm:hidden"
        >
          <span className="text-sm leading-tight">
            <span className="block text-xs text-muted">From</span>
            <span className="font-display font-extrabold">AED {SESSION_PRICE}</span>
          </span>
          <a
            href="https://booking.podcasthub.ae"
            onClick={() => track('book_clicked', { source: 'mobile_bar' })}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-brand to-brand-dark px-5 py-2.5 text-sm font-semibold text-white"
          >
            Book now
            <ArrowRight className="h-4 w-4" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
