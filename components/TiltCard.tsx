'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

// 3D tilt + a light reflection that follows the mouse
export default function TiltCard({ children }: { children: ReactNode }) {
  // MotionValues update styles WITHOUT re-rendering React (smooth at 60fps)
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(y, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-7, 7]), { stiffness: 200, damping: 20 });
  const lift = useSpring(1, { stiffness: 250, damping: 22 }); // slight "lift" towards you

  const glareX = useTransform(x, [0, 1], [0, 100]);
  const glareY = useTransform(y, [0, 1], [0, 100]);
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 25 });
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.22), transparent 60%)`;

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
    lift.set(1.02);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    x.set(0.5);
    y.set(0.5);
    lift.set(1);
    glareOpacity.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, scale: lift, transformPerspective: 900 }}
      className="relative h-full"
    >
      {children}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl"
        style={{ background: glare, opacity: glareOpacity }}
      />
    </motion.div>
  );
}
