import { describe, expect, it } from 'vitest';
import { spellingEqual } from './normalize';

describe('spellingEqual', () => {
  it('is case-insensitive', () => {
    expect(spellingEqual('Accountant', 'accountant')).toBe(true);
  });

  it('absorbs hyphen/space variation (spec DoD)', () => {
    // Regression: normalize() used to strip hyphens entirely, so
    // "Air-Conditioning" collapsed to "airconditioning" and never matched.
    expect(spellingEqual('Air-Conditioning', 'air conditioning')).toBe(true);
    expect(spellingEqual('air conditioning', 'air-conditioning')).toBe(true);
  });

  it('rejects genuinely different words', () => {
    expect(spellingEqual('heating', 'air conditioning')).toBe(false);
  });

  it('applies spellingMap substitutions', () => {
    expect(spellingEqual('colour', 'color', { colour: 'color' })).toBe(true);
  });
});
