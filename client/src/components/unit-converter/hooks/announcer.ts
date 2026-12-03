import { useSyncExternalStore } from 'react';

/**
 * One polite live region for the whole app (AX-2, #54). Views and hooks call
 * `announce`; `LiveAnnouncer` renders the message. `key` is a UI translation
 * key shown before `text` ("Copied: 5 km"); `text` is data and stays as is.
 *
 * Messages are written after a delay, so they never change in the same
 * moment as the visible value. Orca drops a live-region update that arrives
 * with another text change as a duplicate (AX-8 finding F-5). Each call
 * replaces any pending message; the region is cleared first so a repeated
 * message is announced again.
 */
export interface Announcement { key?: string; text?: string }

const EMPTY: Announcement = {};
let current: Announcement = EMPTY;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: Announcement): void {
  current = next;
  listeners.forEach((l) => l());
}

export function announce(message: Announcement, delayMs = 150): void {
  if (timer !== undefined) clearTimeout(timer);
  set(EMPTY);
  timer = setTimeout(() => { timer = undefined; set(message); }, delayMs);
}

/** Write to the clipboard and announce what was copied. */
export function copyText(text: string): void {
  void navigator.clipboard.writeText(text);
  announce({ key: 'Copied', text });
}

export function useAnnouncement(): Announcement {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => current,
    () => EMPTY,
  );
}
