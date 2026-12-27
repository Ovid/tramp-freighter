import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App.jsx';
import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';

const BARNARDS_STAR = 4;
const SIRIUS = 7;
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
        requirements: { destination: SIRIUS },
        missionCargo: { good: 'parts', quantity: 24 },
        rewards: { credits: REWARD },
      },
    ];
  });

  it('should auto-show completion dialog when completable missions exist on dock', () => {
    render(<MissionCompleteNotifier />);
    expect(screen.getByText('Job Complete!')).toBeInTheDocument();
    expect(screen.getByText(/Cargo Run: Parts to Sirius/)).toBeInTheDocument();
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

describe('a job due where a story scene is waiting', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, so the starmap's boundary reports its failure
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  async function orbitWithJobDue() {
    game = createRealGame();
    render(<App />);
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Serendipity'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByText('Skip tutorial'));
    game.state.player.currentSystem = BARNARDS_STAR;
    game.state.ship.cargo = [
      { good: 'parts', qty: 5, buyPrice: 0, missionId: 'delivery_002' },
    ];
    game.state.missions.active = [
      {
        id: 'delivery_002',
        type: 'delivery',
        requirements: { destination: BARNARDS_STAR },
        missionCargo: { good: 'parts', quantity: 5 },
        rewards: { credits: REWARD },
      },
    ];
  }

  it('plays the scene first, then pays the job', async () => {
    await orbitWithJobDue();

    fireEvent.click(screen.getByText('Dock'));
    const scene = await screen.findByRole('dialog');
    expect(game.getCurrentNarrative()).not.toBeNull();
    expect(screen.queryByText('Job Complete!')).not.toBeInTheDocument();
    expect(scene).toContainElement(document.activeElement);

    while (game.getCurrentNarrative()) {
      fireEvent.click(
        screen.getByText(game.getCurrentNarrative().content.choices[0].text)
      );
    }
    expect(screen.getByText('Job Complete!')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement);

    fireEvent.click(screen.getByText('Collect Payment'));
    expect(game.state.missions.active).toEqual([]);
  });

  it('pays the job though the scene crashes', async () => {
    await orbitWithJobDue();
    // A scene with no content is one its panel can't draw
    const broken = { ...NARRATIVE_EVENTS[0], content: null };
    vi.spyOn(game, 'getCurrentNarrative').mockReturnValue(broken);

    fireEvent.click(screen.getByText('Dock'));
    expect(screen.getByText(/TypeError/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Collect Payment'));
    expect(game.state.missions.active).toEqual([]);
  });
});
