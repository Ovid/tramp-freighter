import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { ActiveMissions } from '../../src/features/hud/ActiveMissions.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

beforeEach(() => {
  game = createRealGame();
  game.state.missions = {
    active: [
      {
        id: 'delivery_001',
        type: 'delivery',
        giverSystem: 0,
        deadlineDay: 27,
        requirements: {
          destination: 4,
          deadline: 21,
        },
        destination: { systemId: 4 },
        missionCargo: { good: 'registered_freight', quantity: 24 },
        rewards: { credits: 216 },
      },
      {
        id: 'delivery_002',
        type: 'passenger',
        deadlineDay: 30,
        requirements: {
          destination: 7,
          deadline: 24,
          cargoSpace: 3,
        },
        destination: { systemId: 7 },
        passenger: {
          name: 'Niko Garcia',
          type: 'family',
          satisfaction: 50,
          line: 0,
        },
        rewards: { credits: 300 },
      },
      {
        id: 'delivery_003',
        type: 'delivery',
        deadlineDay: 35,
        requirements: {
          destination: 7,
          deadline: 28,
        },
        destination: { systemId: 7 },
        missionCargo: {
          good: 'unmarked_crates',
          quantity: 5,
        },
        rewards: { credits: 400 },
      },
    ],
    completed: [],
    failed: [],
    board: [],
  };
  game.state.player.daysElapsed = 6;
  game.state.ship.cargo = [
    { good: 'parts', qty: 10 },
    { good: 'tritium', qty: 5 },
    {
      good: 'registered_freight',
      qty: 24,
      buyPrice: 0,
      missionId: 'delivery_001',
    },
    {
      good: 'unmarked_crates',
      qty: 5,
      buyPrice: 0,
      missionId: 'delivery_003',
    },
  ];
});

describe('ActiveMissions HUD - Cargo Progress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // A delivery of goods the player buys: no generator makes one any more
    game.state.missions.active.push({
      id: 'delivery_004',
      type: 'delivery',
      giverSystem: 0,
      deadlineDay: 27,
      requirements: {
        cargo: 'parts',
        quantity: 24,
        destination: 4,
        deadline: 21,
      },
      destination: { systemId: 4 },
      rewards: { credits: 216 },
    });
  });

  it('should display cargo progress for delivery missions with cargo requirements', () => {
    render(<ActiveMissions />);
    // Mission with cargo requirement should show progress: 10/24 parts
    expect(screen.getByText(/10\/24 parts/)).toBeInTheDocument();
  });

  it('should not display cargo progress for missions without cargo requirements', () => {
    render(<ActiveMissions />);
    // Passenger mission has no cargo requirement - no progress line
    const missionItems = screen.getAllByText(/remaining/);
    expect(missionItems).toHaveLength(4);
    // Only one cargo progress line should exist
    const cargoProgress = screen.queryAllByText(/\/\d+/);
    expect(cargoProgress).toHaveLength(1);
  });
});

describe('ActiveMissions HUD - Abandon Mission', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('is headed Active Jobs', () => {
    render(<ActiveMissions />);
    expect(screen.getByRole('heading', { name: 'Active Jobs' })).toBeTruthy();
  });

  it('should show an abandon button for each active mission', () => {
    render(<ActiveMissions />);
    const abandonButtons = screen.getAllByText('Abandon');
    expect(abandonButtons).toHaveLength(3);
  });

  it('should show confirmation dialog when abandon is clicked', () => {
    render(<ActiveMissions />);
    const abandonButtons = screen.getAllByText('Abandon');
    fireEvent.click(abandonButtons[0]);
    expect(screen.getByText('Abandon Job?')).toBeInTheDocument();
    expect(
      screen.getByText(/Sol won't offer you work for 30 days\./)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep Job' })).toBeTruthy();
    // Modal message contains the mission title in quotes
    expect(
      screen.getByText(
        /Abandon "Cargo Run: Registered Freight to Barnard's Star"/
      )
    ).toBeInTheDocument();
  });
});

describe('ActiveMissions HUD - Destination Display', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display destination for each active mission', () => {
    const { container } = render(<ActiveMissions />);
    const destinations = container.querySelectorAll('.mission-hud-destination');
    expect(destinations).toHaveLength(3);
    expect(destinations[0].textContent).toContain("Barnard's Star");
    expect(destinations[1].textContent).toContain('Sirius');
    expect(destinations[2].textContent).toContain('Sirius');
  });
});

describe('ActiveMissions HUD - Rumor Warning', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Missions carry no stored illegal flag: the warning follows the good, as
  // customs and rumors do
  it('should display rumor warning for missions with illegal cargo in hold', () => {
    const { container } = render(<ActiveMissions />);
    const warnings = container.querySelectorAll('.mission-hud-rumor');
    expect(warnings).toHaveLength(1);
    expect(warnings[0].textContent).toContain('Rumors spreading');
  });
});
