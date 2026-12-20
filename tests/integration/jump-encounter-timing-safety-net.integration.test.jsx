import { describe, it, expect, afterEach, vi } from 'vitest';
import { useEffect, useState } from 'react';
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
  waitFor,
} from '@testing-library/react';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { GameProvider, useGame } from '@context/GameContext.jsx';
import { StarmapProvider } from '@context/StarmapContext.jsx';
import { useEncounterOrchestration } from '@hooks/useEncounterOrchestration.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { VIEW_MODES } from '@/view-modes.js';
import { noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A jump made from the real system panel, with the real encounter roll, and
// an animation this test steps by hand. The encounter the jump meets stays
// hidden until the animation's near-end point, wherever the jump is announced.

const MAX_SEED = 300;

function newGame(seed) {
  const game = createRealGame({ seed });
  game.setPreference('jumpWarningsEnabled', false);
  return game;
}

function firstNeighbour(game) {
  return game.getConnectedSystems(game.getPlayer().currentSystem)[0];
}

/** A seed whose first jump meets an encounter, found rather than assumed */
async function seedWhoseFirstJumpMeetsAnEncounter() {
  for (let seed = 1; seed <= MAX_SEED; seed++) {
    const game = newGame(seed);
    let met = false;
    game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, () => {
      met = true;
    });
    await game.executeJump(firstNeighbour(game));
    if (met && game.getOpenEncounter()) return seed;
  }
  throw new Error(
    `No seed up to ${MAX_SEED} meets an encounter on its first jump`
  );
}

/** Steps a jump animation by hand: near end, then finished */
function steppedAnimation() {
  const steps = { nearEnd: () => {}, finish: () => {} };
  let animating = false;
  const system = {
    get isAnimating() {
      return animating;
    },
    inputLockManager: { isInputLocked: () => animating },
    playJumpAnimation: (_from, _to, onNearEnd) => {
      animating = true;
      steps.nearEnd = onNearEnd;
      return new Promise((resolve) => {
        steps.finish = () => {
          animating = false;
          resolve();
        };
      });
    },
  };
  return { system, steps };
}

/** Wires the panel to the encounter hook the way App does */
function JumpHarness({ target }) {
  const game = useGame();
  const [mode, setMode] = useState(VIEW_MODES.ORBIT);
  const orchestration = useEncounterOrchestration(game, null);
  const { registerSetViewMode } = orchestration;
  useEffect(() => registerSetViewMode(setMode), [registerSetViewMode]);
  return (
    <>
      <output data-testid="mode">{mode}</output>
      <SystemPanel
        viewingSystemId={target}
        onClose={() => {}}
        onJumpStart={orchestration.handleJumpStart}
        onJumpComplete={orchestration.handleJumpComplete}
      />
    </>
  );
}

describe('an encounter met on a jump', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('appears at the animation near-end point, not before', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const seed = await seedWhoseFirstJumpMeetsAnEncounter();
    const game = newGame(seed);
    const { system, steps } = steppedAnimation();
    game.setAnimationSystem(system);
    render(
      <GameProvider game={game}>
        <StarmapProvider value={noopStarmap}>
          <JumpHarness target={firstNeighbour(game)} />
        </StarmapProvider>
      </GameProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /jump to system/i }));
    await waitFor(() => expect(game.getOpenEncounter()).not.toBeNull());
    expect(screen.getByTestId('mode')).toHaveTextContent(VIEW_MODES.ORBIT);

    act(() => steps.nearEnd());
    expect(screen.getByTestId('mode')).toHaveTextContent(VIEW_MODES.ENCOUNTER);

    await act(async () => steps.finish());
  });
});
