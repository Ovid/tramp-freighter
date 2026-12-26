import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { STAR_DATA } from '@game/data/star-data.js';
import * as saveFormat from '@game/save-format.js';
import {
  applyMigrations,
  migrateFromV4_1ToV5,
  migrateFromV5ToV6,
  migrateFromV6ToV7,
  migrateFromV7ToV7_1,
} from '@game/state/save-migrations.js';

// Simulates the next save-format bump before its migration step exists. Each
// step must stamp the version it produces, not the current one, or a later
// step keyed on that version would be skipped for every older save.
describe('migration chain after a save-format bump', () => {
  beforeEach(() => {
    vi.spyOn(saveFormat, 'SAVE_FORMAT_VERSION', 'get').mockReturnValue('8.0.0');
  });
  afterEach(() => vi.restoreAllMocks());

  it('the v4.1 step stamps 5.0.0, not the current version', () => {
    const result = migrateFromV4_1ToV5({ meta: { version: '4.1.0' } });

    expect(result.meta.version).toBe('5.0.0');
  });

  it('the v5 step stamps 6.0.0, not the current version', () => {
    const result = migrateFromV5ToV6({ meta: { version: '5.0.0' } });

    expect(result.meta.version).toBe('6.0.0');
  });

  it('the v6 step stamps 7.0.0, not the current version', () => {
    const result = migrateFromV6ToV7({ meta: { version: '6.0.0' } }, STAR_DATA);

    expect(result.meta.version).toBe('7.0.0');
  });

  it('the v7 step stamps 7.1.0, not the current version', () => {
    const result = migrateFromV7ToV7_1({ meta: { version: '7.0.0' } });

    expect(result.meta.version).toBe('7.1.0');
  });

  it('refuses a save the chain cannot bring to the current version', () => {
    expect(() =>
      applyMigrations({ meta: { version: '4.1.0' } }, STAR_DATA)
    ).toThrow('8.0.0');
  });
});
