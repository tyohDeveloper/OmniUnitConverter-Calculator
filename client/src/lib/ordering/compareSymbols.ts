const SYMBOL_COLLATOR = new Intl.Collator('en');

/**
 * Fixed English collation for unit symbols shown to the user (C-43, PT-5;
 * issue #25). It keeps the order the app has always shown (case-insensitive
 * first, so kat sorts before Pa) without depending on the browser's default
 * locale.
 */
export const compareSymbols = (a: string, b: string): number => SYMBOL_COLLATOR.compare(a, b);
