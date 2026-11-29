import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The board holds no acceptance rule of its own, so Accept follows whatever
// the game's check answers, even an answer the board could not predict
describe('MissionBoardPanel follows the game check', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('turns Accept off, with the reason, when the game check refuses it', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    vi.spyOn(game, 'validateAcceptMission').mockReturnValue({
      valid: false,
      reason: 'Refused by the game',
    });

    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const buttons = screen.getAllByRole('button', { name: 'Accept' });
    expect(buttons.length).toBeGreaterThan(0);
    buttons.forEach((button) => expect(button).toBeDisabled());
    expect(screen.getAllByText('Refused by the game')).toHaveLength(
      buttons.length
    );
  });
});
