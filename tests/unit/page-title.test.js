import { describe, it, expect } from 'vitest';
import { setLocale } from '@i18n/index.js';
import { getPageTitle } from '../../src/view-modes.js';

describe('getPageTitle', () => {
  it('returns base title for TITLE view mode', () => {
    expect(getPageTitle('TITLE')).toBe('Tramp Freighter Blues');
  });

  it('returns descriptive title for ORBIT view mode', () => {
    expect(getPageTitle('ORBIT')).toBe('Starmap - Tramp Freighter Blues');
  });

  it('returns descriptive title for STATION view mode', () => {
    expect(getPageTitle('STATION')).toBe('Station - Tramp Freighter Blues');
  });

  it('returns descriptive title for ENCOUNTER view mode', () => {
    expect(getPageTitle('ENCOUNTER')).toBe('Encounter - Tramp Freighter Blues');
  });

  it('returns descriptive titles for the remaining view modes', () => {
    expect(getPageTitle('SHIP_NAMING')).toBe(
      'Name Your Ship - Tramp Freighter Blues'
    );
    expect(getPageTitle('PAVONIS_RUN')).toBe(
      'Pavonis Run - Tramp Freighter Blues'
    );
    expect(getPageTitle('EPILOGUE')).toBe('Epilogue - Tramp Freighter Blues');
  });

  it('returns base title for unknown view mode', () => {
    expect(getPageTitle('UNKNOWN')).toBe('Tramp Freighter Blues');
  });

  it('titles the page in the active language', () => {
    setLocale('fr');
    expect(getPageTitle('ORBIT')).toBe(
      'Carte stellaire - Tramp Freighter Blues'
    );
  });
});
