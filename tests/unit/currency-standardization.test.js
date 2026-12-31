import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import EN from '@i18n/locales/en/index.js';
import { TRANSLATIONS } from '../translations.js';

describe('Currency Standardization (#15)', () => {
  it('ResourceBar should display ₡ prefix for credits', () => {
    const source = readFileSync('src/features/hud/ResourceBar.jsx', 'utf-8');
    expect(source).toContain('formatCredits(credits)');
  });

  it('ResourceBar should display ₡ prefix for debt', () => {
    const source = readFileSync('src/features/hud/ResourceBar.jsx', 'utf-8');
    expect(source).toContain('formatCredits(debt)');
  });

  it('Career statistics should display ₡ prefix for credits earned', () => {
    const source = readFileSync('src/components/CareerStats.jsx', 'utf-8');
    expect(source).toContain('formatCredits(stats.creditsEarned)');
  });

  describe.each(Object.entries({ en: EN, ...TRANSLATIONS }))(
    'the %s catalog',
    (_code, catalog) => {
      const using = (pattern) =>
        Object.entries(catalog).filter(([, text]) => pattern.test(text));

      it('never writes an amount with ¢', () => {
        expect(using(/¢/)).toEqual([]);
      });

      it('never writes an amount with cr', () => {
        expect(using(/(?<!\p{L})cr(?!\p{L})/iu)).toEqual([]);
      });
    }
  );
});
