'use client';

import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const toggleTheme = () => {
    // classList.toggle returns true if "dark" was ADDED
    const isDark = document.documentElement.classList.toggle('dark');
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light'); // remember the choice
    } catch {
      // private mode / storage blocked: the toggle still works for this visit
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="flex shrink-0 items-center gap-2 rounded-full border border-ink/10 bg-surface/70 p-1 transition sm:p-1.5 sm:pl-2.5 hover:border-ink/25"
    >
      {/* Icons switch with CSS (dark: classes), so the server and browser HTML always match */}
      <Moon className="hidden h-4 w-4 sm:block sm:dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-4 w-4 sm:dark:block" aria-hidden="true" />

      {/* The switch track + knob */}
      <span className="relative h-6 w-11 rounded-full bg-cream-dark transition-colors dark:bg-brand">
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 dark:translate-x-5" />
      </span>
    </button>
  );
}
