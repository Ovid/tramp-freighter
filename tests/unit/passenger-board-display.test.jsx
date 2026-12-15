import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen, cleanup } from '@testing-library/react';
import { MissionBoardPanel } from '../../src/features/missions/MissionBoardPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

const mockGetRouteIndicator = vi.fn(() => ({ hops: 2, totalDays: 6 }));

const passengerMission = {
  id: 'passenger_001',
  type: 'passenger',
  requirements: { destination: 13, deadline: 10, cargoSpace: 2 },
  rewards: { credits: 800 },
  passenger: {
    name: 'Dr. Chen',
    type: 'scientist',
    satisfaction: 50,
    line: 0,
  },
};

const cargoMission = {
  id: 'cargo_001',
  type: 'delivery',
  missionCargo: { good: 'grain', quantity: 15 },
  requirements: { destination: 0, deadline: 7 },
  destination: { systemId: 0 },
  rewards: { credits: 200 },
};

// A delivery of goods the player buys: no generator makes one any more
const tradeDelivery = {
  id: 'trade_001',
  type: 'delivery',
  requirements: { cargo: 'grain', quantity: 15, destination: 0, deadline: 7 },
  rewards: { credits: 200 },
};

const routedMission = {
  ...passengerMission,
  id: 'passenger_002',
  giverSystem: 0,
  destination: { systemId: 13 },
};

describe('MissionBoardPanel passenger rendering', () => {
  beforeEach(() => {
    cleanup();
    game = createRealGame();
    // The panel refreshes the board on mount. A board already refreshed
    // today is kept, so the jobs each test posts stay
    game.state.missions.boardLastRefresh = Math.floor(
      game.state.player.daysElapsed
    );
    // A fixed route, so the card text does not depend on the star map
    vi.spyOn(game, 'getRouteIndicator').mockImplementation(
      mockGetRouteIndicator
    );
  });

  it('should render passenger type capitalized', () => {
    game.state.missions.board = [passengerMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText('Scientist')).toBeInTheDocument();
  });

  it("shows the passenger's portrait thumbnail", () => {
    game.state.missions.board = [passengerMission];
    const { container } = render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(
      container.querySelector('img.portrait-thumb')?.getAttribute('src')
    ).toBe('/portraits/narrative/passenger_scientist.webp');
  });

  // Delivery pays more than the quoted fare when on time; say so up front
  it('notes the on-time bonus on a passenger card', () => {
    game.state.missions.board = [passengerMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText('+10% if delivered on time')).toBeInTheDocument();
  });

  it('should not note an on-time bonus on a cargo card', () => {
    game.state.missions.board = [cargoMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.queryByText(/on time/)).not.toBeInTheDocument();
  });

  it('should render passenger dialogue in quotes', () => {
    game.state.missions.board = [passengerMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Fascinating ship you have/)).toBeInTheDocument();
  });

  it('should render cargo space requirement for passengers', () => {
    game.state.missions.board = [passengerMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Space Required: 2 units/)).toBeInTheDocument();
  });

  it('should render deadline and reward for passenger missions', () => {
    game.state.missions.board = [passengerMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Deadline: 10 days/)).toBeInTheDocument();
    expect(screen.getByText(/800/)).toBeInTheDocument();
  });

  it('should render cargo details for delivery missions', () => {
    game.state.missions.board = [cargoMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Cargo: 15 Grain/)).toBeInTheDocument();
    expect(screen.getByText('Cargo Run: Grain to Sol')).toBeInTheDocument();
  });

  it("should render a trade delivery's goods", () => {
    game.state.missions.board = [tradeDelivery];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Deliver:/)).toBeInTheDocument();
    expect(screen.getByText(/15/)).toBeInTheDocument();
    // "grain" appears in title and details; verify at least one exists
    expect(screen.getAllByText(/grain/).length).toBeGreaterThanOrEqual(1);
  });

  it('should not render Deliver text for passenger missions', () => {
    game.state.missions.board = [passengerMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.queryByText(/Deliver:/)).not.toBeInTheDocument();
  });

  it('should render mixed board with both mission types', () => {
    game.state.missions.board = [passengerMission, cargoMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    // Passenger elements
    expect(screen.getByText('Scientist')).toBeInTheDocument();
    expect(screen.getByText(/Fascinating ship you have/)).toBeInTheDocument();
    // Cargo elements present (appears in title and details)
    expect(screen.getAllByText(/Grain/).length).toBeGreaterThanOrEqual(1);
  });

  it('names a passenger job that has no cargo space', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game.state.missions.board = [
      {
        ...passengerMission,
        requirements: { destination: 13, deadline: 10 },
      },
    ];
    expect(() => render(<MissionBoardPanel onClose={vi.fn()} />)).toThrow(
      'Passenger job passenger_001 has no passenger or cargo space'
    );
    console.error.mockRestore();
  });

  it('should show the route from the giver to the destination', () => {
    game.state.missions.board = [routedMission];
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(mockGetRouteIndicator).toHaveBeenCalledWith(0, 13);
    expect(screen.getByText(/2 hops .* ~6 days travel/)).toBeInTheDocument();
  });
});
