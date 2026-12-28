import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { GameProvider, useGame } from '../../src/context/GameContext.jsx';
import { useGameEvents } from '../../src/hooks/useGameEvent.js';
import { createRealGame } from '../test-utils.js';
import { COLE_DEBT_CONFIG, REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { STATS_SNAPSHOT_EVENTS } from '@game/state/managers/state.js';
import { ACHIEVEMENT_PROGRESS_EVENTS } from '@game/state/managers/achievements.js';
import { COMBAT_DISPLAY_EVENTS } from '@game/state/managers/combat.js';
import { ENCOUNTER_RISK_EVENTS } from '@game/state/managers/danger.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { CURRENT_NARRATIVE_EVENTS } from '@game/state/managers/event-engine.js';
import { ACTIVE_EVENT_DISPLAY_EVENTS } from '@game/state/managers/events.js';
import { INFO_BROKER_DISPLAY_EVENTS } from '@game/state/managers/info-broker.js';
import { INSPECTION_CHOICE_EVENTS } from '@game/state/managers/inspection.js';
import {
  ABANDON_PREVIEW_EVENTS,
  MISSION_BOARD_EVENTS,
} from '@game/state/managers/mission.js';
import { PREVIEW_JUMP_EVENTS } from '@game/state/managers/navigation.js';
import { NEGOTIATION_ODDS_EVENTS } from '@game/state/managers/negotiation.js';
import { NPC_DISPLAY_EVENTS } from '@game/state/managers/npc.js';
import { TAKEN_COSTS_EVENTS } from '@game/state/managers/outcome.js';
import { REFUEL_DISPLAY_EVENTS } from '@game/state/managers/refuel.js';
import { REPAIR_DISPLAY_EVENTS } from '@game/state/managers/repair.js';
import { TRADE_DISPLAY_EVENTS } from '@game/state/managers/trading.js';

const SOL = 0;
const LUYTENS_STAR = 34;
const OSMAN = 'osman_luyten';
const SIRIUS = 7;
const WHISPER = 'whisper_sirius';

// Re-renders on the list alone and shows the getter's result, so a read the
// list misses leaves the text stale. The panels also subscribe to some of
// these events for values they show, which would hide a gap in the list.
function Probe({ events, read }) {
  const game = useGame();
  useGameEvents(events);
  return <p data-testid="probe">{JSON.stringify(read(game))}</p>;
}

function shown() {
  return JSON.parse(screen.getByTestId('probe').textContent);
}

function setup(events, read, prepare = () => {}) {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const game = createRealGame({ seed: 'getter-lists' });
  prepare(game);
  render(
    <GameProvider game={game}>
      <Probe events={events} read={read} />
    </GameProvider>
  );
  return game;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('each facade getter event list re-renders on each of its events', () => {
  const lists = {
    ACHIEVEMENT_PROGRESS_EVENTS,
    STATS_SNAPSHOT_EVENTS,
    COMBAT_DISPLAY_EVENTS,
    ENCOUNTER_RISK_EVENTS,
    NEGOTIATION_ODDS_EVENTS,
    INSPECTION_CHOICE_EVENTS,
    INFO_BROKER_DISPLAY_EVENTS,
    NPC_DISPLAY_EVENTS,
    MISSION_BOARD_EVENTS,
    ABANDON_PREVIEW_EVENTS,
    COLE_FAVOR_PREVIEW_EVENTS,
    ACTIVE_EVENT_DISPLAY_EVENTS,
    PREVIEW_JUMP_EVENTS,
    REPAIR_DISPLAY_EVENTS,
    TRADE_DISPLAY_EVENTS,
    TAKEN_COSTS_EVENTS,
    REFUEL_DISPLAY_EVENTS,
    CURRENT_NARRATIVE_EVENTS,
  };
  const cases = Object.entries(lists).flatMap(([name, list]) =>
    list.map((event) => [name, event, list])
  );

  it.each(cases)('%s on %s', (_name, event, list) => {
    let renders = 0;
    const game = setup(list, () => ++renders);
    const before = renders;

    act(() => game.emit(event));

    expect(renders).toBeGreaterThan(before);
  });
});

describe('a getter result refreshes when one thing it reads changes', () => {
  it('the stats snapshot counts the day as it passes', () => {
    const game = setup(
      STATS_SNAPSHOT_EVENTS,
      (g) => g.getStatsSnapshot().daysElapsed
    );
    const before = shown();

    act(() => game.updateTime(before + 1));

    expect(shown()).toBe(before + 1);
  });

  it('the refuel limit follows the fuel in the tank', () => {
    const game = setup(
      REFUEL_DISPLAY_EVENTS,
      (g) => g.getMaxRefuel(),
      (g) => g.updateFuel(50)
    );
    const before = shown();

    act(() => game.updateFuel(60));

    expect(shown()).toBeLessThan(before);
  });

  it("the Cole favor preview follows Cole's standing", () => {
    const game = setup(COLE_FAVOR_PREVIEW_EVENTS, (g) =>
      g.previewColeFavorFailure(true)
    );
    const before = shown();

    act(() =>
      game.setNpcRep(COLE_DEBT_CONFIG.COLE_NPC_ID, REPUTATION_BOUNDS.MIN)
    );

    expect(shown()).not.toEqual(before);
  });

  it('the Cole favor preview adds heat once there is debt', () => {
    const game = setup(
      COLE_FAVOR_PREVIEW_EVENTS,
      (g) => g.previewColeFavorFailure(true),
      (g) => g.updateDebt(0)
    );
    const before = shown();

    act(() => game.updateDebt(1000));

    expect(shown()).not.toEqual(before);
  });

  it('achievement progress counts karma as it changes', () => {
    const game = setup(ACHIEVEMENT_PROGRESS_EVENTS, (g) =>
      g.getAchievementProgress().map((a) => a.current)
    );
    const before = shown();

    act(() => game.modifyKarma(20, 'test'));

    expect(shown()).not.toEqual(before);
  });

  it('achievement progress counts an NPC who becomes trusted', () => {
    const game = setup(ACHIEVEMENT_PROGRESS_EVENTS, (g) =>
      g.getAchievementProgress().map((a) => a.current)
    );
    const before = shown();

    act(() => game.setNpcRep(OSMAN, REPUTATION_BOUNDS.TRUSTED_MIN));

    expect(shown()).not.toEqual(before);
  });

  it('the trade discount appears once the NPC warms', () => {
    const game = setup(
      NPC_DISPLAY_EVENTS,
      (g) => g.getBestServiceDiscount('trade').discount,
      (g) => (g.state.player.currentSystem = LUYTENS_STAR)
    );
    expect(shown()).toBe(0);

    act(() => game.setNpcRep(OSMAN, REPUTATION_BOUNDS.TRUSTED_MIN));

    expect(shown()).toBeGreaterThan(0);
  });

  it("the trade discount appears on arrival at the NPC's station", () => {
    const game = setup(
      NPC_DISPLAY_EVENTS,
      (g) => g.getBestServiceDiscount('trade').discount,
      (g) => g.setNpcRep(OSMAN, REPUTATION_BOUNDS.TRUSTED_MIN)
    );
    expect(shown()).toBe(0);

    act(() => game.updateLocation(LUYTENS_STAR));

    expect(shown()).toBeGreaterThan(0);
  });

  it('an imported stack sells higher once the trade NPC warms', () => {
    const stack = {
      good: 'grain',
      qty: 1,
      buyPrice: 1,
      buySystem: SOL,
      buyDate: 0,
    };
    const game = setup(
      TRADE_DISPLAY_EVENTS,
      (g) => g.getStackSalePrice(stack),
      (g) => (g.state.player.currentSystem = LUYTENS_STAR)
    );
    const before = shown();

    act(() => game.setNpcRep(OSMAN, REPUTATION_BOUNDS.TRUSTED_MIN));

    expect(shown()).toBeGreaterThan(before);
  });

  it('the rumor price drops once the intel NPC warms', () => {
    const game = setup(
      INFO_BROKER_DISPLAY_EVENTS,
      (g) => g.getRumorCost(),
      (g) => (g.state.player.currentSystem = SIRIUS)
    );
    const before = shown();

    act(() => game.setNpcRep(WHISPER, REPUTATION_BOUNDS.TRUSTED_MIN));

    expect(shown()).toBeLessThan(before);
  });

  it('the broker lists a new economic event once sensors can see it', () => {
    const game = setup(
      INFO_BROKER_DISPLAY_EVENTS,
      (g) => g.listAvailableIntelligence(),
      (g) => g.state.ship.upgrades.push('advanced_sensors')
    );
    const before = shown();
    const target = game.navigationSystem.getConnectedSystems(SOL)[0];

    act(() =>
      game.updateActiveEvents([
        {
          id: 'mining_strike_test',
          type: 'mining_strike',
          systemId: target,
          startDay: 0,
          endDay: 10,
          modifiers: { ore: 1.5 },
        },
      ])
    );

    expect(shown()).not.toEqual(before);
  });

  it('the board ban counts down as days pass', () => {
    const game = setup(
      MISSION_BOARD_EVENTS,
      (g) => g.getBoardBanDaysRemaining(),
      (g) => (g.state.missions.boardBans[SOL] = 5)
    );
    expect(shown()).toBe(5);

    act(() => game.updateTime(1));

    expect(shown()).toBe(4);
  });

  it('the board ban lifts on leaving the banned station', () => {
    const game = setup(
      MISSION_BOARD_EVENTS,
      (g) => g.getBoardBanDaysRemaining(),
      (g) => (g.state.missions.boardBans[SOL] = 5)
    );
    expect(shown()).toBe(5);

    act(() => game.updateLocation(LUYTENS_STAR));

    expect(shown()).toBe(0);
  });

  it('the free repair is offered again on a new day', () => {
    const game = setup(
      REPAIR_DISPLAY_EVENTS,
      (g) => g.canGetFreeRepair(OSMAN).available,
      (g) => {
        g.state.player.currentSystem = LUYTENS_STAR;
        g.setNpcRep(OSMAN, REPUTATION_BOUNDS.TRUSTED_MIN);
        g.state.npcs[OSMAN].lastFreeRepairDay = g.state.player.daysElapsed;
      }
    );
    expect(shown()).toBe(false);

    act(() => game.updateTime(game.state.player.daysElapsed + 1));

    expect(shown()).toBe(true);
  });
});
