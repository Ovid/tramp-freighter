import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { DevAdminPanel } from '../../src/features/dev-admin/DevAdminPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createTestGame } from '../test-utils.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { INTELLIGENCE_CONFIG } from '../../src/game/constants/economy.js';
import { SAVE_KEY } from '../../src/game/save-format.js';

// Pins what the managers that read the whole state root produce, so a change
// to how they reach that root cannot change their results unnoticed.
describe('State root readers safety net', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.clear();
    game = createTestGame();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('buying intelligence debits exactly the quoted cost and records broker prices for that system', () => {
    game.updateCredits(10000);
    const cost = game.getIntelligenceCost(1);

    const result = game.purchaseIntelligence(1);

    expect(result.success).toBe(true);
    expect(game.getPlayer().credits).toBe(10000 - cost);
    const entry = game.getPriceKnowledge()[1];
    expect(entry.source).toBe(INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER);
    expect(Object.keys(entry.prices).length).toBeGreaterThan(0);
  });

  it('saving writes the current state, restamped, with no dialogue', () => {
    game.updateCredits(1234);

    expect(game.saveGame()).toBe(true);

    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    const current = JSON.parse(JSON.stringify(game.getState()));
    expect(saved.player.credits).toBe(1234);
    expect(typeof saved.meta.timestamp).toBe('number');
    delete saved.meta.timestamp;
    delete current.meta.timestamp;
    // A load replaces the dialogue, so it isn't saved
    delete current.dialogue;
    expect(saved).toEqual(current);
  });

  it('the dev panel rep input starts at the rep the NPC already has', () => {
    ALL_NPCS.forEach((npc) => game.setNpcRep(npc.id, 37));
    const { container } = render(<DevAdminPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const npcSection = Array.from(
      container.querySelectorAll('.dev-admin-section')
    ).find((section) => section.textContent.includes('NPC Reputation'));
    const customSelect = npcSection.querySelector('.custom-select');
    fireEvent.click(customSelect.querySelector('.custom-select-trigger'));
    fireEvent.click(customSelect.querySelector('.custom-select-option'));

    expect(npcSection.querySelector('input[type="number"]').value).toBe('37');
  });
});
