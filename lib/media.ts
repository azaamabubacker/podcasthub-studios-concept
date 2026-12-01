// Small helpers to respect the user's device settings

type NetworkInformation = { saveData?: boolean };

/** True when the phone is in "data saver" mode, so we shouldn't auto-play videos */
export function prefersDataSaver(): boolean {
  if (typeof navigator === 'undefined') return false;
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return connection?.saveData === true;
}

/** True when the user turned off animations in their OS settings */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
