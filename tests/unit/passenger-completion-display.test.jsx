import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';

vi.mock('../../src/hooks/useGameAction', () => ({
  useGameAction: vi.fn(),
}));

const stableMissions = { active: [], completed: [] };
vi.mock('../../src/hooks/useGameEvent.js', () => {
  const hooks = {
    useGameEvent: vi.fn(() => stableMissions),
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

import { useGameAction } from '../../src/hooks/useGameAction';

const passengerMission = {
  id: 'passenger_001',
  type: 'passenger',
  title: 'Passenger: Dr. Chen',
  requirements: { destination: 4, deadline: 10, cargoSpace: 2 },
  rewards: { credits: 800 },
  passenger: {
    name: 'Dr. Chen',
    type: 'scientist',
    satisfaction: 75,
    dialogue: 'Fascinating ship you have.',
  },
};

const cargoMission = {
  id: 'cargo_001',
  type: 'delivery',
  title: 'Cargo Run: grain to Sol',
  requirements: { cargo: 'grain', quantity: 15, destination: 0, deadline: 7 },
  rewards: { credits: 200 },
};

describe('MissionCompleteNotifier passenger display', () => {
  beforeEach(() => {
    useGameAction.mockReturnValue({
      completeMission: vi.fn(() => ({ success: true })),
      getCompletableMissions: vi.fn(() => [passengerMission]),
      calculateTradeWithholding: vi.fn((amount) => ({
        withheld: 0,
        playerReceives: amount,
      })),
    });
  });

  it('should show passenger name in delivery info', () => {
    render(<MissionCompleteNotifier />);
    expect(screen.getByText(/Dr\. Chen disembarks/)).toBeDefined();
  });

  // A thumbnail: the full portrait squeezed the small modal's text column
  it("shows the passenger's portrait thumbnail as they disembark", () => {
    render(<MissionCompleteNotifier />);
    expect(
      document.querySelector('img.portrait-thumb')?.getAttribute('src')
    ).toBe('/portraits/narrative/passenger_scientist.webp');
  });

  it('should show satisfaction percentage and label', () => {
    render(<MissionCompleteNotifier />);
    expect(screen.getByText(/75%/)).toBeDefined();
    expect(screen.getByText(/Satisfied/)).toBeDefined();
  });

  it('should show "Very Satisfied" for satisfaction >= 80', () => {
    const highSatMission = {
      ...passengerMission,
      passenger: { ...passengerMission.passenger, satisfaction: 85 },
    };
    useGameAction.mockReturnValue({
      completeMission: vi.fn(() => ({ success: true })),
      getCompletableMissions: vi.fn(() => [highSatMission]),
      calculateTradeWithholding: vi.fn((amount) => ({
        withheld: 0,
        playerReceives: amount,
      })),
    });

    render(<MissionCompleteNotifier />);
    expect(screen.getByText(/Very Satisfied/)).toBeDefined();
  });

  it.each([
    [80, 'Very Satisfied'],
    [79, 'Satisfied'],
    [60, 'Satisfied'],
    [59, 'Neutral'],
    [40, 'Neutral'],
    [39, 'Dissatisfied'],
    [20, 'Dissatisfied'],
    [19, 'Very Dissatisfied'],
  ])('labels satisfaction %i as "%s"', (satisfaction, label) => {
    const mission = {
      ...passengerMission,
      passenger: { ...passengerMission.passenger, satisfaction },
    };
    useGameAction.mockReturnValue({
      completeMission: vi.fn(() => ({ success: true })),
      getCompletableMissions: vi.fn(() => [mission]),
      calculateTradeWithholding: vi.fn((amount) => ({
        withheld: 0,
        playerReceives: amount,
      })),
    });

    render(<MissionCompleteNotifier />);
    const text = document
      .querySelector('.passenger-satisfaction')
      .textContent.replace(/\s+/g, ' ')
      .trim();
    expect(text).toBe(`Satisfaction: ${satisfaction}% (${label})`);
  });

  it('should not show passenger info for cargo missions', () => {
    useGameAction.mockReturnValue({
      completeMission: vi.fn(() => ({ success: true })),
      getCompletableMissions: vi.fn(() => [cargoMission]),
      calculateTradeWithholding: vi.fn((amount) => ({
        withheld: 0,
        playerReceives: amount,
      })),
    });

    render(<MissionCompleteNotifier />);
    expect(screen.queryByText(/disembarks/)).toBeNull();
    expect(screen.queryByText(/Satisfaction/)).toBeNull();
  });

  // The board quotes the fare without the bonus, so the higher pay needs a reason
  it('says the payment includes the on-time bonus', () => {
    useGameAction.mockReturnValue({
      completeMission: vi.fn(() => ({ success: true })),
      getCompletableMissions: vi.fn(() => [
        { ...passengerMission, grossCredits: 880, onTime: true },
      ]),
      calculateTradeWithholding: vi.fn((amount) => ({
        withheld: 0,
        playerReceives: amount,
      })),
    });

    render(<MissionCompleteNotifier />);
    expect(screen.getByText('Includes on-time bonus')).toBeInTheDocument();
  });
});
