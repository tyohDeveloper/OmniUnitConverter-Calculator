import { useEffect, useRef, type ReactNode } from 'react';

/** Spread as props so the built artifact keeps the literal "data-testid":"…" pair. */
type TestId = { 'data-testid': string };

interface OverlayDialogProps {
  /** Localized accessible name of the dialog. */
  name: string;
  /** Localized accessible name of the close button. */
  closeLabel: string;
  /** Literal test ids (scripts/testid-manifest.json checks the built artifact). */
  testIds: { backdrop: TestId; panel: TestId; close: TestId };
  /** Tailwind max-width class for the panel. */
  widthClass: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Modal dialog for the help and sources panels (AX-2, AX-3; #33). A native
 * <dialog> opened with showModal(): the page behind is inert, Escape closes it,
 * a click outside the panel closes it, and focus returns to the control that
 * was focused when it opened. Focus starts on the close button. It is mounted only while open.
 */
export function OverlayDialog({ name, closeLabel, testIds, widthClass, onClose, children }: OverlayDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    closeRef.current?.focus();
    return () => { if (dialog?.open) dialog.close(); opener?.focus(); };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={name}
      {...testIds.backdrop}
      className="fixed inset-0 z-[100] m-0 h-full w-full max-h-none max-w-none border-0 bg-black/50 p-4 text-foreground flex items-center justify-center"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`relative bg-card border border-border rounded-lg w-full ${widthClass} max-h-[85vh] overflow-y-auto shadow-xl`}
        {...testIds.panel}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          {...testIds.close}
          aria-label={closeLabel}
          className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-lg leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-hidden="true">×</span>
        </button>
        {children}
      </div>
    </dialog>
  );
}
