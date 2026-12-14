import { describe, expect, it, vi } from 'vitest';

import { addStateDefaults } from '@game/state/state-validators.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { createRealGame } from '../test-utils.js';

// No panel is open after a load, so a conversation saved mid-way must not
// come back as active
describe('loading a save mid-conversation', () => {
  it('loads with no active dialogue', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const state = structuredClone(createRealGame().state);
    state.dialogue = {
      currentNpcId: 'tanaka_barnards',
      currentNodeId: 'greeting',
      isActive: true,
      display: { text: 'Hello', choices: [] },
    };

    expect(addStateDefaults(state, STAR_DATA).dialogue).toEqual({
      currentNpcId: null,
      currentNodeId: null,
      isActive: false,
      display: null,
      interactionsAtOpen: null,
    });
    vi.restoreAllMocks();
  });
});
