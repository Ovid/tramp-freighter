import { describe, it, expect, beforeEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const SIRIUS = 5;
const REWARD = 216;

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

describe('MissionCompleteNotifier', () => {
  beforeEach(() => {
    game = createRealGame();
    // Docked at the destination with the job's cargo aboard: completable
    game.state.player.currentSystem = SIRIUS;
    game.state.ship.cargo = [
      { good: 'parts', qty: 24, buyPrice: 0, missionId: 'delivery_001' },
    ];
    game.state.missions.active = [
      {
        id: 'delivery_001',
        type: 'delivery',
        title: 'Cargo Run: parts to Sirius A',
        requirements: { destination: SIRIUS },
        missionCargo: { good: 'parts', quantity: 24 },
        rewards: { credits: REWARD },
      },
    ];
  });

  it('should auto-show completion dialog when completable missions exist on dock', () => {
    render(<MissionCompleteNotifier />);
    expect(screen.getByText('Job Complete!')).toBeInTheDocument();
    expect(
      screen.getByText(/Cargo Run: parts to Sirius A/)
    ).toBeInTheDocument();
    expect(screen.getByText(new RegExp(String(REWARD)))).toBeInTheDocument();
  });

  it('claims the job through the real game and closes', () => {
    const creditsBefore = game.state.player.credits;
    render(<MissionCompleteNotifier />);
    fireEvent.click(screen.getByText('Collect Payment'));
    expect(game.state.missions.active).toEqual([]);
    expect(game.state.player.credits).toBeGreaterThan(creditsBefore);
    expect(screen.queryByText('Job Complete!')).not.toBeInTheDocument();
  });

  it('should render nothing when no completable missions exist', () => {
    game.state.ship.cargo = [];
    const { container } = render(<MissionCompleteNotifier />);
    expect(container.innerHTML).toBe('');
  });
});
