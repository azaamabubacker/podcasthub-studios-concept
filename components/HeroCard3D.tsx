'use client';

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

// The hero glass card in 3D:
// 1. it tilts towards the mouse, with a soft light reflection (glare)
// 2. it tips back and fades a little as you scroll past it
export default function HeroCard3D({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // ---- 1. Mouse position inside the card (0 to 1) ----
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const tiltX = useSpring(useTransform(mouseY, [0, 1], [5, -5]), { stiffness: 150, damping: 20 });
  const tiltY = useSpring(useTransform(mouseX, [0, 1], [-5, 5]), { stiffness: 150, damping: 20 });

  // Glare follows the mouse
  const glareX = useTransform(mouseX, [0, 1], [0, 100]);
  const glareY = useTransform(mouseY, [0, 1], [0, 100]);
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 25 });
  const glare = useMotionTemplate`radial-gradient(600px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.28), transparent 55%)`;

  // ---- 2. Scroll: 0 when the card is centred, 1 when it has left the top ----
  const { scrollYProgress } = useScroll({ target: ref, offset: ['center center', 'end start'] });
  const scrollTilt = useTransform(scrollYProgress, [0, 1], [0, 22]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.35]);

  // Combine mouse tilt + scroll tilt into one rotation
  const rotateX = useTransform(() => tiltX.get() + scrollTilt.get());

  // Mouse effects only with a real mouse (not touch screens)
  const hasMouse = useRef(false);
  useEffect(() => {
    hasMouse.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!hasMouse.current || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width);
    mouseY.set((event.clientY - rect.top) / rect.height);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    glareOpacity.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={reduceMotion ? undefined : { rotateX, rotateY: tiltY, scale, opacity, transformPerspective: 1200 }}
      className={`relative ${className}`}
    >
      {children}
      {/* The light reflection: sits on top, never blocks clicks */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background: glare, opacity: glareOpacity }}
      />
    </motion.div>
  );
}
