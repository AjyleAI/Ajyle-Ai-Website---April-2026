// The free 30-minute call. /book redirects to Zoom Scheduler and keeps the
// query string, so each placement carries its own ?src= tag.
export const BOOKING_URL = "https://www.ajyle.ai/book";

export function bookHref(src?: string, extra?: Record<string, string>) {
  if (!src) return BOOKING_URL;
  const q = new URLSearchParams({ src, ...(extra || {}) });
  return `${BOOKING_URL}?${q.toString()}`;
}
