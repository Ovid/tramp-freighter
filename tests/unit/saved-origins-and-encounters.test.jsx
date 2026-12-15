import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { setLocale } from '@i18n/index.js';

import { CargoManifestPanel } from '@features/cargo/CargoManifestPanel.jsx';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Where cargo came from, a distress call and a failed flee are saved as ids
 * and numbers; their text is built when shown, in the player's language.
 */
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

function lootedGame() {
  const game = createRealGame({ navigation: true });
  game.startEncounter({
    type: 'distress_call',
    encounter: game.distressManager.buildDistressCall(),
  });
  game.chooseEncounterOption('loot');
  return game;
}

describe('cargo origin', () => {
  afterEach(cleanup);

  it('a bought stack keeps its system id and no name', () => {
    const game = createRealGame();
    game.buyGood('ore', 1);
    const stack = game.getShip().cargo.find((s) => s.good === 'ore');
    expect(stack).toMatchObject({ buySystem: 0 });
    expect(stack).not.toHaveProperty('buySystemName');
  });

  it('a salvaged stack is marked salvaged', () => {
    const stack = lootedGame()
      .getShip()
      .cargo.find((s) => s.good === 'parts');
    expect(stack).toMatchObject({ salvaged: true });
    expect(stack).not.toHaveProperty('buySystemName');
  });

  it('the manifest names the origin in the active language', () => {
    const game = lootedGame();
    setLocale('fr');
    render(<CargoManifestPanel onClose={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getAllByText(/Sol/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Récupéré/).length).toBeGreaterThan(0);
  });
});

describe('open encounters', () => {
  afterEach(cleanup);

  it('a distress call holds no text, and its panel describes it in French', () => {
    const game = createRealGame({ navigation: true });
    const call = game.distressManager.buildDistressCall();
    expect(call).not.toHaveProperty('description');
    setLocale('fr');
    render(<DistressCallPanel distressCall={call} onChoice={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText(/émet un signal de détresse/)).toBeInTheDocument();
  });

  it('a failed flee keeps only its damage, and the panel explains it in French', () => {
    const game = createRealGame({ navigation: true });
    game.startEncounter(PIRATE);
    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      success: false,
      description: 'caught',
      costs: { hull: 10 },
      rewards: {},
    });
    game.chooseEncounterOption('flee');
    const { fleeFailed } = game.getOpenEncounter();
    expect(fleeFailed).toEqual({ hullDamage: 10 });

    setLocale('fr');
    render(
      <CombatPanel
        combat={PIRATE.encounter}
        onChoice={vi.fn()}
        fleeContext={{ fleeAttemptFailed: true, ...fleeFailed }}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(
      screen.getByText(/Les manœuvres d’évitement ont échoué/)
    ).toBeInTheDocument();
    // The damage stays bold inside the translated sentence
    expect(screen.getByText(/^-10\s%$/u).tagName).toBe('STRONG');
  });
});
