import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { MISSION_CONFIG } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Failing a job costs a fee and the station's work for a month; the player
// should read that before accepting, not first meet it in the Job Failed notice
describe('Job cards state what failing costs', () => {
  afterEach(() => {
    cleanup();
  });

  it('every card names its fee and the board ban', () => {
    const game = createRealGame({ navigation: true });
    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const cards = screen
      .getAllByRole('button', { name: 'Accept' })
      .map((btn) => btn.parentElement?.textContent ?? '');
    expect(cards.length).toBeGreaterThan(0);

    for (const card of cards) {
      // The separator follows the locale (ADR 0009), so keep only digits
      const pay = Number(
        card.match(/Pays:\s*₡([\d.,\s]+)/)?.[1].replace(/\D/g, '')
      );
      const fee = Math.ceil(pay * MISSION_CONFIG.ABANDON_FEE_RATE);
      expect(card).toMatch(
        new RegExp(
          `Miss the deadline or abandon: ₡${fee.toLocaleString('en')} fee, no work here for ${MISSION_CONFIG.BOARD_BAN_DAYS} days\\.`
        )
      );
    }
  });
});
