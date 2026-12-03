import { useEffect, useRef } from 'react';
import { announce } from './announcer';

/** Quiet time after the last change before a result is announced (#54). */
const RESULT_SETTLE_MS = 750;

/**
 * Announce a conversion result once it stops changing, so typing a value is
 * read once rather than per keystroke, and never in the same moment as the
 * visible update (AX-8 finding F-5). The first result after load (the
 * default value) is not announced; `null` means there is no result.
 */
export function useAnnounceResult(text: string | null): void {
  const seeded = useRef(false);
  useEffect(() => {
    if (!text) return;
    if (!seeded.current) { seeded.current = true; return; }
    announce({ key: 'Result', text }, RESULT_SETTLE_MS);
  }, [text]);
}
