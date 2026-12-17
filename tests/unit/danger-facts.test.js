import { describe, it, expect } from 'vitest';
import { safeSystemNames } from '@game/data/dialogue/danger-facts.js';
import { setLocale } from '@i18n/index.js';

describe('safeSystemNames', () => {
  it('lists the safe-zone systems by name, as an English list', () => {
    // From DANGER_CONFIG.ZONES.safe.systems [0, 1, 4]; update this if that list changes
    expect(safeSystemNames()).toBe("Sol, Alpha Centauri, and Barnard's Star");
  });

  it('lists them in the active language', () => {
    setLocale('fr');
    expect(safeSystemNames()).toBe(
      'Sol, Alpha du Centaure et Étoile de Barnard'
    );
  });
});
