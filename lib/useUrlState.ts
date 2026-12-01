'use client';

import { useSyncExternalStore } from 'react';

// Keeps filters and the open set IN THE URL, e.g. ?location=s-tower&set=aura
// - users can share a link to a set
// - the phone's back button closes the panel instead of leaving the site

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener); // browser back/forward
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

const getSnapshot = () => window.location.search;
const getServerSnapshot = () => ''; // on the server there is no URL query yet

/** The current "?..." part of the URL. Re-renders when it changes. */
export function useSearchString() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Update some query params. "push" adds a history entry (back button undoes it). */
export function updateSearchParams(updates: Record<string, string | null>, mode: 'push' | 'replace' = 'replace') {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === '') params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;

  if (mode === 'push') window.history.pushState(null, '', url);
  else window.history.replaceState(null, '', url);

  listeners.forEach((listener) => listener());
}
