import { COUNTRIES, DEFAULT_COUNTRY } from '../country';

describe('COUNTRIES (single source of truth)', () => {
  it('defaults to India (+91)', () => {
    expect(DEFAULT_COUNTRY).toBe(COUNTRIES[0]);
    expect(DEFAULT_COUNTRY.code).toBe('IN');
    expect(DEFAULT_COUNTRY.dialCode).toBe('+91');
  });

  it('has unique country codes', () => {
    const codes = COUNTRIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('has unique dial codes', () => {
    const dials = COUNTRIES.map((c) => c.dialCode);
    expect(new Set(dials).size).toBe(dials.length);
  });

  it('uses the ISO code GB (not UK) for the United Kingdom', () => {
    const codes: string[] = COUNTRIES.map((c) => c.code);
    expect(codes).not.toContain('UK');
    expect(codes).toContain('GB');
    expect(COUNTRIES.find((c) => c.dialCode === '+44')?.code).toBe('GB');
  });

  it('every entry has all required fields', () => {
    for (const c of COUNTRIES) {
      expect(c.code).toBeTruthy();
      expect(c.name).toBeTruthy();
      expect(c.dialCode).toMatch(/^\+\d+$/);
      expect(c.flag).toBeTruthy();
    }
  });
});
