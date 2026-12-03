/** DOM id shared by the two calculator mode switches; only one is mounted at a time. */
export const MODE_SWITCH_ID = 'calculator-mode-switch';

/**
 * Moves keyboard focus to the mode switch of the calculator mode that has just
 * been selected. The other header mounts on the next render, so the switch that
 * was pressed is gone; without this, focus would fall back to the document body
 * (AX-3).
 */
export function focusModeSwitch(): void {
  requestAnimationFrame(() => document.getElementById(MODE_SWITCH_ID)?.focus());
}
