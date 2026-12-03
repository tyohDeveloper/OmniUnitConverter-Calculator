/**
 * Code-unit order for internal keys such as dimension names (C-43, PT-5;
 * issue #25). It does not read the user's locale.
 */
export const compareCodeUnits = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
