'use client';

import { motion } from 'framer-motion';

export type FilterOption<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

type Props<T extends string> = {
  id: string;
  label: string;
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export default function FilterGroup<T extends string>({ id, label, options, value, onChange }: Props<T>) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>

      {/* Outer div scrolls sideways on small screens; scrollbar hidden */}
      <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-1 rounded-full bg-cream-dark/70 p-1" role="group" aria-label={label}>
          {options.map((option) => {
            const isActive = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(option.value)}
                className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                  isActive ? 'text-white' : 'text-ink/70 hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${id}-pill`}
                    className="absolute inset-0 rounded-full bg-gradient-to-b from-brand to-brand-dark shadow-md"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {option.label}
                  {option.count !== undefined && (
                    <span className={`text-xs ${isActive ? 'text-white/70' : 'text-muted'}`}>{option.count}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
