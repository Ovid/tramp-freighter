import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { ActiveMissions } from '../../src/features/hud/ActiveMissions.jsx';
import { createRealGame } from '../test-utils.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { TANAKA_MISSION_DISPLAY_EVENTS } from '@game/state/managers/quest-manager.js';
import { useGame } from '../../src/context/GameContext.jsx';
import { useGameEvents } from '../../src/hooks/useGameEvent.js';

// Re-renders on the list alone. ActiveMissions also subscribes to some of
// these events directly, which would hide an event missing from the list.
function TanakaListProbe() {
  const game = useGame();
  useGameEvents(TANAKA_MISSION_DISPLAY_EVENTS);
  return <p>{game.getTanakaMissionDisplay()?.progress}</p>;
}

// The Tanaka hint names a ship, debt, credit or trust requirement, but the
// HUD only re-rendered on job, time, cargo and quest events. With a Repair
// or Finance panel open, the hint stayed stale after the player met it.
describe('ActiveMissions Tanaka hint refresh', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  // Stage 4 claimed: each case leaves exactly one Stage 5 requirement unmet.
  function blockedGame(unmet) {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'tanaka-hud-refresh' });
    const quest = game.questManager.getQuestState('tanaka');
    quest.stage = 4;
    Object.assign(quest.data, {
      messageDelivered: 1,
      _rewardsClaimedStage: 4,
    });
    game.state.npcs.tanaka_barnards = {
      rep: ENDGAME_CONFIG.STAGE_5_REP,
      flags: [],
      interactions: 0,
      lastInteraction: null,
    };
    game.state.player.debt = 0;
    game.state.player.credits = ENDGAME_CONFIG.VICTORY_CREDITS;
    game.state.ship.hull = ENDGAME_CONFIG.STAGE_5_HULL;
    game.state.ship.engine = ENDGAME_CONFIG.STAGE_5_ENGINE;
    unmet(game.state, quest);
    return game;
  }

  it.each([
    [
      'engine repaired',
      (s) => (s.ship.engine = ENDGAME_CONFIG.STAGE_5_ENGINE - 1),
      (g) =>
        g.updateShipCondition(
          g.state.ship.hull,
          ENDGAME_CONFIG.STAGE_5_ENGINE,
          g.state.ship.lifeSupport
        ),
    ],
    [
      'hull repaired',
      (s) => (s.ship.hull = ENDGAME_CONFIG.STAGE_5_HULL - 1),
      (g) =>
        g.updateShipCondition(
          ENDGAME_CONFIG.STAGE_5_HULL,
          g.state.ship.engine,
          g.state.ship.lifeSupport
        ),
    ],
    ['debt paid', (s) => (s.player.debt = 1), (g) => g.updateDebt(0)],
    [
      'credits earned',
      (s) => (s.player.credits = ENDGAME_CONFIG.VICTORY_CREDITS - 1),
      (g) => g.updateCredits(ENDGAME_CONFIG.VICTORY_CREDITS),
    ],
    [
      'trust raised',
      (s) => (s.npcs.tanaka_barnards.rep = ENDGAME_CONFIG.STAGE_5_REP - 1),
      (g) => g.setNpcRep('tanaka_barnards', ENDGAME_CONFIG.STAGE_5_REP),
    ],
    [
      'personal request delivered',
      (_s, quest) => (quest.data.messageDelivered = 0),
      (g) => g.updateQuestData('tanaka', 'messageDelivered', 1),
    ],
  ])('updates when the %s', (_label, unmet, meet) => {
    const game = blockedGame(unmet);
    render(
      <GameProvider game={game}>
        <ActiveMissions />
        <TanakaListProbe />
      </GameProvider>
    );
    expect(screen.queryAllByText(/^Return to Tanaka/)).toHaveLength(0);

    act(() => meet(game));

    expect(screen.getAllByText(/^Return to Tanaka/)).toHaveLength(2);
  });
});
