import { useAnnouncement } from '@/components/unit-converter/hooks/announcer';
import { useUiText } from '@/components/unit-converter/hooks/useUiText';

/**
 * The app's single polite live region (AX-2, #54); see hooks/announcer.ts.
 * No `role="status"`: Orca 50 treats text inserted into a status bar as a UI
 * update and does not read it unless focused (AX-8 finding F-5), while a
 * plain `aria-live` region is read by Orca, NVDA and VoiceOver.
 */
export function LiveAnnouncer() {
  const { key, text } = useAnnouncement();
  const t = useUiText();
  const message = key ? (text ? `${t(key)}: ${text}` : t(key)) : (text ?? '');
  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only" data-testid="text-live-announcer">
      {message}
    </div>
  );
}
