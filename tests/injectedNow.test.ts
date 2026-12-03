import { describe, it, expect } from 'vitest';
import { Temporal } from '@/lib/temporal/temporal';
import { defaultInputValueForCategory } from '@/lib/calculator/defaultInputValueForCategory';
import { computeTimeConversion } from '@/lib/calculator/computeTimeConversion';
import { computeDateConversion } from '@/lib/calculator/computeDateConversion';

// Issue #26: PURE takes the current moment from its caller (C-3), so "now"
// results are exact for a given input instead of depending on the clock.
const NOW = Temporal.ZonedDateTime.from('2026-08-05T23:42:30+00:00[UTC]');

describe('injected now', () => {
  it('default input uses the given moment', () => {
    expect(defaultInputValueForCategory('timezone', NOW)).toBe('23:42');
    expect(defaultInputValueForCategory('date_calendar', NOW)).toBe('2026-08-05');
    expect(defaultInputValueForCategory('length', NOW)).toBe('1');
  });

  it('default input uses the date in the given zone', () => {
    const tokyo = NOW.withTimeZone('Asia/Tokyo');
    expect(defaultInputValueForCategory('date_calendar', tokyo)).toBe('2026-08-06');
  });

  it('empty time input converts the given moment', () => {
    expect(computeTimeConversion({ value: '', fromUnit: 'utc', toUnit: 'asia_tokyo', now: NOW })).toBe('08:42 +1d');
  });

  it('a time of day uses today in the from-zone of the given moment', () => {
    expect(computeTimeConversion({ value: '10:00', fromUnit: 'asia_tokyo', toUnit: 'utc', now: NOW })).toBe('01:00');
  });

  it('empty date input is the date of the given moment', () => {
    const empty = computeDateConversion({ value: '', fromUnit: 'common', toUnit: 'common', language: 'en', now: NOW });
    const pinned = computeDateConversion({ value: '2026-08-05', fromUnit: 'common', toUnit: 'common', language: 'en', now: NOW });
    expect(empty).toBe(pinned);
  });
});
