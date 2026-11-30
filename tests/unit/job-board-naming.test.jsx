import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { InstructionsModal } from '@features/instructions/InstructionsModal.jsx';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// "Mission" reads like a game-UI term and breaks the fourth wall; in the
// fiction a freighter captain takes paying jobs off a dockside board
describe('Jobs, not missions, in player-facing text', () => {
  afterEach(() => {
    cleanup();
  });

  it('the station menu offers the Job Board', () => {
    const game = createRealGame();
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByRole('button', { name: 'Job Board' })).toBeTruthy();
    expect(screen.queryByText(/Mission Board/)).toBeNull();
  });

  it('a missed deadline is reported as a failed job', () => {
    const game = createRealGame();
    game.state.missions.pendingFailureNotices.push({
      id: 'late_001',
      title: 'Cargo Run: parts to Sirius A',
      destination: 'Sirius A',
    });
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByText('Job Failed')).toBeTruthy();
    expect(screen.queryByText(/Mission/)).toBeNull();
  });

  it('the trade panel labels cargo carried for a job', () => {
    const game = createRealGame();
    game.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'run_a' },
    ];
    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByText('Job Cargo')).toBeTruthy();
    expect(screen.queryByText(/Mission/)).toBeNull();
  });

  it('the board panel is headed Job Board', () => {
    const game = createRealGame({ navigation: true });
    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByRole('heading', { name: 'Job Board' })).toBeTruthy();
    expect(screen.queryByText(/Mission Board/)).toBeNull();
  });

  it("the Captain's Briefing points players to the Job Board", () => {
    render(<InstructionsModal isOpen={true} onClose={() => {}} />);

    expect(screen.getByText('Job Board')).toBeTruthy();
    expect(screen.queryByText(/Mission Board/)).toBeNull();
  });
});
