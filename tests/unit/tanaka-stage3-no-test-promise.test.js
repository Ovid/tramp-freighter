import { describe, it, expect } from 'vitest';
import { t } from '@i18n/index.js';
import { YUKI_TANAKA_DIALOGUE } from '../../src/game/data/dialogue/tanaka-dialogue.js';

// Stage 3 has no objectives: Tanaka runs diagnostics on the spot and the
// reward is claimable at once. Promising a test sends the player looking
// for a flight that never comes.
describe('Tanaka Stage 3 promises no test', () => {
  it.each(['mission_3_offer', 'mission_3_complete'])('%s', (node) => {
    const { text, textKey } = YUKI_TANAKA_DIALOGUE[node];
    const body = textKey
      ? t(textKey)
      : typeof text === 'function'
        ? text(50, null)
        : text;
    expect(body).not.toMatch(/\btest/i);
  });
});
