import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { InstructionsModal } from '@features/instructions/InstructionsModal.jsx';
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
