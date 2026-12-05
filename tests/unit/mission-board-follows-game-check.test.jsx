import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  cleanup,
  fireEvent,
  act,
} from '@testing-library/react';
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

  it('labels what a job pays as "Pays:"', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;

    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getAllByText(/^Pays:/).length).toBeGreaterThan(0);
  });
});

describe('MissionBoardPanel at a banned station', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('says why there is no work, and for how long', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    game.state.missions.boardBans[0] = game.state.player.daysElapsed + 23;

    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(
      screen.getByText(
        "The station master remembers the contract you didn't finish. No work for you here for another 23 days."
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
  });

  // The HUD's Abandon works while the board is open, so the acceptance
  // notice must not outlive the job it announced
  it('drops the "Accepted" notice when the job is abandoned with the board open', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;

    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);
    expect(screen.getByText(/^Accepted:/)).toBeInTheDocument();

    act(() => {
      game.abandonMission(game.state.missions.active[0].id);
    });

    expect(screen.queryByText(/^Accepted:/)).toBeNull();
  });
});
