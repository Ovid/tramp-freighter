import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen } from '@testing-library/react';
import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { coleFavorMission, createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

const completable = (mission) =>
  vi.spyOn(game, 'getCompletableMissions').mockReturnValue([mission]);

const passengerMission = {
  id: 'passenger_001',
  type: 'passenger',
  requirements: { destination: 4, deadline: 10, cargoSpace: 2 },
  rewards: { credits: 800 },
  passenger: {
    name: 'Dr. Chen',
    type: 'scientist',
    satisfaction: 75,
    line: 0,
  },
};

const cargoMission = {
  id: 'cargo_001',
  type: 'delivery',
  missionCargo: { good: 'registered_freight', quantity: 15 },
  requirements: { destination: 0, deadline: 7 },
  rewards: { credits: 200 },
};

describe('MissionCompleteNotifier passenger display', () => {
  beforeEach(() => {
    game = createRealGame();
    // No debt, so Cole takes no cut and the fare shown is the gross fare
    game.state.player.debt = 0;
    completable(passengerMission);
  });

  it('should show passenger name in delivery info', () => {
    render(<MissionCompleteNotifier />);
    expect(screen.getByText(/Dr\. Chen disembarks/)).toBeDefined();
  });

  // Cole's favor passenger is named by the template, not the saved job
  it("names Cole's favor passenger as he disembarks", () => {
    completable(coleFavorMission(game, 'cole_passenger'));
    render(<MissionCompleteNotifier />);
    expect(screen.getByText(/Mr\. Lisle disembarks/)).toBeDefined();
  });

  // A thumbnail: the full portrait would squeeze the small modal's text column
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
    completable(highSatMission);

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
    completable(mission);

    render(<MissionCompleteNotifier />);
    const text = document
      .querySelector('.passenger-satisfaction')
      .textContent.replace(/\s+/g, ' ')
      .trim();
    expect(text).toBe(`Satisfaction: ${satisfaction}% (${label})`);
  });

  it('should not show passenger info for cargo missions', () => {
    completable(cargoMission);

    render(<MissionCompleteNotifier />);
    expect(screen.queryByText(/disembarks/)).toBeNull();
    expect(screen.queryByText(/Satisfaction/)).toBeNull();
  });

  // The board quotes the fare without the bonus, so the higher pay needs a reason
  it('says the payment includes the on-time bonus', () => {
    completable({ ...passengerMission, grossCredits: 880, onTime: true });

    render(<MissionCompleteNotifier />);
    expect(screen.getByText('Includes on-time bonus')).toBeInTheDocument();
  });

  // The fare can pay less than the board quoted, and the bonus line alone would
  // read as if it had paid more
  it.each([
    [39, true],
    [40, false],
  ])('at satisfaction %i, says the fare was cut: %s', (satisfaction, isCut) => {
    completable({
      ...passengerMission,
      grossCredits: 640,
      onTime: true,
      passenger: { ...passengerMission.passenger, satisfaction },
    });

    render(<MissionCompleteNotifier />);
    const line = screen.queryByText('Fare reduced for low satisfaction');
    expect(line !== null).toBe(isCut);
  });
});
