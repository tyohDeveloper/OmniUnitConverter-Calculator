import { describe, it, expect } from 'vitest';
import { compareCodeUnits } from '@/lib/ordering/compareCodeUnits';
import { compareSymbols } from '@/lib/ordering/compareSymbols';
import { SI_DERIVED_UNITS } from '@/lib/units/siDerivedUnitsCatalog';
import { getDimensionSignature } from '@/lib/units/getDimensionSignature';
import type { DimensionalFormula } from '@/lib/units/dimensionalFormula';

// Issue #25: PURE orderings are declared and do not read the default locale.
const DIMENSIONS: (keyof DimensionalFormula)[] = [
  'length', 'mass', 'time', 'current', 'temperature', 'amount', 'intensity', 'angle', 'solid_angle',
];

describe('compareCodeUnits', () => {
  it('orders by UTF-16 code unit, uppercase before lowercase', () => {
    expect(['b', 'B', 'a', 'A'].sort(compareCodeUnits)).toEqual(['A', 'B', 'a', 'b']);
    expect(compareCodeUnits('x', 'x')).toBe(0);
  });

  it('gives dimension names the same order English collation gave', () => {
    const before = [...DIMENSIONS].sort((a, b) => a.localeCompare(b, 'en'));
    expect([...DIMENSIONS].sort(compareCodeUnits)).toEqual(before);
  });

  it('makes dimension signatures independent of key insertion order', () => {
    expect(getDimensionSignature({ time: -2, mass: 1, length: 1 }))
      .toBe(getDimensionSignature({ length: 1, mass: 1, time: -2 }));
    expect(getDimensionSignature({ mass: 1, length: 1, time: -2 })).toBe('length:1,mass:1,time:-2');
  });
});

describe('compareSymbols', () => {
  const symbols = SI_DERIVED_UNITS.map((u) => u.symbol);

  it('keeps the case-insensitive order users saw before', () => {
    expect(['Pa', 'kat', 'N', 'lm'].sort(compareSymbols)).toEqual(['kat', 'lm', 'N', 'Pa']);
  });

  it('matches English collation for every derived-unit symbol', () => {
    const before = [...symbols].sort((a, b) => a.localeCompare(b, 'en'));
    expect([...symbols].sort(compareSymbols)).toEqual(before);
  });

  it('does not follow a locale with a different collation', () => {
    // Swedish sorts ä after z; the declared order must not.
    expect(['ä', 'z'].sort(compareSymbols)).toEqual(['ä', 'z']);
    expect(['ä', 'z'].sort((a, b) => a.localeCompare(b, 'sv'))).toEqual(['z', 'ä']);
  });
});
