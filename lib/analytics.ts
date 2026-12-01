// One place for all tracking. PodcastHub already uses PostHog:
// when PostHog is loaded on the page, events go there. Otherwise, in development,
// we log them to the console so you can see them working.

type Properties = Record<string, string | number | boolean>;

declare global {
  interface Window {
    posthog?: { capture: (event: string, properties?: Properties) => void };
  }
}

export function track(event: string, properties?: Properties) {
  if (typeof window === 'undefined') return;
  if (window.posthog) {
    window.posthog.capture(event, properties);
  } else if (process.env.NODE_ENV === 'development') {
    console.info('[track]', event, properties ?? {});
  }
}
