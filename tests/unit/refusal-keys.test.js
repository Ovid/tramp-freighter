import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { t } from '@i18n/index.js';

// A refused action names its reason by catalog key, so callers can branch
// on it and draw it in whatever language is active.

describe('refusal keys', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
  });

  it('a refused purchase carries the key and params of its reason', () => {
    game.setCredits(0);

    const result = game.buyGood('grain', 1);

    expect(result.success).toBe(false);
    expect(result.reasonKey).toBe('game.trade.insufficientCredits');
    expect(t(result.reasonKey, result.reasonParams)).toBe(result.reason);
  });

  it('game code builds every refusal reason with refusal(), never bare t()', () => {
    const offenders = sources('src/game')
      .filter((f) => f !== join('src/game/utils/refusal.js'))
      .filter((f) => /\breason:\s*[^,;}]*?\bt\(/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('panels keep a refusal, not its text, so it can follow a language switch', () => {
    const offenders = sources('src/features').filter((f) =>
      /\bset\w+\(\s*\w+\.reason\s*\)/.test(readFileSync(f, 'utf8'))
    );
    expect(offenders).toEqual([]);
  });
});

/** @param {string} dir @returns {string[]} */
function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.jsx?$/.test(name) ? [path] : [];
  });
}
