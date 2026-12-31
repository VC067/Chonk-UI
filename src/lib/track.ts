// Tiny analytics helper. Sends events to Google Analytics (gtag) and
// Microsoft Clarity when they are loaded. Safe to call anywhere.
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function track(event: string, params: Params = {}): void {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
    window.clarity?.("event", event);
  } catch {
    /* analytics must never break the page */
  }
}

// Any element with data-track="event_name" (plus optional data-track-*
// attributes) reports a click automatically.
export function initClickTracking(): void {
  if (typeof document === "undefined") return;
  document.addEventListener(
    "click",
    (e) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      const params: Params = {};
      for (const [k, v] of Object.entries(el.dataset)) {
        if (k.startsWith("track") && k !== "track") {
          params[k.slice(5).replace(/^./, (c) => c.toLowerCase())] = v;
        }
      }
      track(el.dataset.track as string, params);
    },
    { capture: true },
  );
}
