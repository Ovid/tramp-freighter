import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MissionBoardPanel } from '../../src/features/missions/MissionBoardPanel.jsx';

vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvents: () => {},
    useGameEvent: vi.fn(),
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

vi.mock('../../src/hooks/useGameAction', () => ({
  useGameAction: vi.fn(),
}));

const mockGetRouteIndicator = vi.fn(() => ({ hops: 2, totalDays: 6 }));

vi.mock('../../src/context/GameContext', () => ({
  useGame: vi.fn(() => ({
    getRouteIndicator: mockGetRouteIndicator,
    getBoardBanDaysRemaining: () => 0,
  })),
}));

import { useGameEvent } from '../../src/hooks/useGameEvent';
import { useGameAction } from '../../src/hooks/useGameAction';

const passengerMission = {
  id: 'passenger_001',
  type: 'passenger',
  title: 'Passenger: Dr. Chen',
  description: 'Transport Dr. Chen to Epsilon Eridani.',
  requirements: { destination: 13, deadline: 10, cargoSpace: 2 },
  rewards: { credits: 800 },
  passenger: {
    name: 'Dr. Chen',
    type: 'scientist',
    satisfaction: 50,
    dialogue: 'Fascinating ship you have.',
  },
};

const cargoMission = {
  id: 'cargo_001',
  type: 'delivery',
  title: 'Cargo Run: grain to Sol',
  description: 'Standard delivery.',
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
    useGameAction.mockReturnValue({
      acceptMission: vi.fn(() => ({ success: true })),
      validateAcceptMission: vi.fn(() => ({ valid: true, reason: null })),
      refreshMissionBoard: vi.fn(),
    });
  });

  it('should render passenger type capitalized', () => {
    useGameEvent.mockReturnValue({ board: [passengerMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText('Scientist')).toBeInTheDocument();
  });

  it("shows the passenger's portrait thumbnail", () => {
    useGameEvent.mockReturnValue({ board: [passengerMission] });
    const { container } = render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(
      container.querySelector('img.portrait-thumb')?.getAttribute('src')
    ).toBe('/portraits/narrative/passenger_scientist.webp');
  });

  // Delivery pays more than the quoted fare when on time; say so up front
  it('notes the on-time bonus on a passenger card', () => {
    useGameEvent.mockReturnValue({ board: [passengerMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText('+10% if delivered on time')).toBeInTheDocument();
  });

  it('should not note an on-time bonus on a cargo card', () => {
    useGameEvent.mockReturnValue({ board: [cargoMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.queryByText(/on time/)).not.toBeInTheDocument();
  });

  it('should render passenger dialogue in quotes', () => {
    useGameEvent.mockReturnValue({ board: [passengerMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Fascinating ship you have/)).toBeInTheDocument();
  });

  it('should render cargo space requirement for passengers', () => {
    useGameEvent.mockReturnValue({ board: [passengerMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Space Required: 2 units/)).toBeInTheDocument();
  });

  it('should render deadline and reward for passenger missions', () => {
    useGameEvent.mockReturnValue({ board: [passengerMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Deadline: 10 days/)).toBeInTheDocument();
    expect(screen.getByText(/800/)).toBeInTheDocument();
  });

  it('should render cargo details for delivery missions', () => {
    useGameEvent.mockReturnValue({ board: [cargoMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.getByText(/Deliver:/)).toBeInTheDocument();
    expect(screen.getByText(/15/)).toBeInTheDocument();
    // "grain" appears in title and details; verify at least one exists
    expect(screen.getAllByText(/grain/).length).toBeGreaterThanOrEqual(1);
  });

  it('should not render Deliver text for passenger missions', () => {
    useGameEvent.mockReturnValue({ board: [passengerMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(screen.queryByText(/Deliver:/)).not.toBeInTheDocument();
  });

  it('should render mixed board with both mission types', () => {
    useGameEvent.mockReturnValue({
      board: [passengerMission, cargoMission],
    });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    // Passenger elements
    expect(screen.getByText('Scientist')).toBeInTheDocument();
    expect(screen.getByText(/Fascinating ship you have/)).toBeInTheDocument();
    // Cargo elements present (appears in title and details)
    expect(screen.getAllByText(/grain/).length).toBeGreaterThanOrEqual(1);
  });

  it('names a passenger job that has no cargo space', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    useGameEvent.mockReturnValue({
      board: [
        {
          ...passengerMission,
          requirements: { destination: 13, deadline: 10 },
        },
      ],
    });
    expect(() => render(<MissionBoardPanel onClose={vi.fn()} />)).toThrow(
      'Passenger job passenger_001 has no passenger or cargo space'
    );
    console.error.mockRestore();
  });

  it('should show the route from the giver to the destination', () => {
    useGameEvent.mockReturnValue({ board: [routedMission] });
    render(<MissionBoardPanel onClose={vi.fn()} />);
    expect(mockGetRouteIndicator).toHaveBeenCalledWith(0, 13);
    expect(screen.getByText(/2 hops .* ~6 days travel/)).toBeInTheDocument();
  });
});
