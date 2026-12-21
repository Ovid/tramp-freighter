import { describe, expect, it } from 'vitest';

import { NARRATIVE_EVENT_CONFIG } from '@game/constants/narrative.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';

import { createRealGame } from '../test-utils.js';

describe('jump salvage chance', () => {
  const contextFor = (quirks) => {
    const game = createRealGame({ seed: 'salvage-chance' });
    game.state.ship.quirks = quirks;
    return game.encounterTriggerManager.buildJumpContext(0, game.state);
  };

  it('is the base chance on an ordinary ship', () => {
    expect(contextFor([]).chances.salvage_chance).toBeCloseTo(
      NARRATIVE_EVENT_CONFIG.JUMP_SALVAGE_BASE_CHANCE
    );
  });

  it('is raised by Sensitive Sensors', () => {
    expect(
      contextFor(['sensitive_sensors']).chances.salvage_chance
    ).toBeCloseTo(
      NARRATIVE_EVENT_CONFIG.JUMP_SALVAGE_BASE_CHANCE *
        SHIP_CONFIG.QUIRKS.sensitive_sensors.effects.salvageChance
    );
  });
});
