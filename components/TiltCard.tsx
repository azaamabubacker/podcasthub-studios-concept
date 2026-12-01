'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

export default function TiltCard({ children }: { children: ReactNode }) {
  // Mouse position inside the card, from 0 to 1 (0.5 = centre).
  // MotionValues update the animation WITHOUT re-rendering React, so it's very smooth.
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  // Turn the mouse position into a small rotation, with a spring so it feels natural
  const rotateX = useSpring(useTransform(y, [0, 1], [6, -6]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-6, 6]), { stiffness: 200, damping: 20 });

  // Only tilt on devices with a real mouse, and if the user allows motion
  const enabledRef = useRef(false);
  useEffect(() => {
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    enabledRef.current = hasMouse && !reducedMotion;
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!enabledRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width);
    y.set((event.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0.5); // back to flat
    y.set(0.5);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}
