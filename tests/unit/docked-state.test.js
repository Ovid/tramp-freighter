import { describe, it, expect, vi } from 'vitest';
import { STAR_DATA } from '@game/data/star-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { SAVE_KEY } from '@game/save-format.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { createRealGame, holdJump } from '../test-utils.js';

// Being docked is game state, so every way in and out of the station agrees
// with what the game will let the player do there.

describe('docked state', () => {
  it('starts undocked, and follows dock and undock', () => {
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
    expect(game.isDocked()).toBe(false);

    expect(game.dock().success).toBe(true);
    expect(game.isDocked()).toBe(true);

    game.undock();
    expect(game.isDocked()).toBe(false);
  });

  // The Dock button is not the only caller, so the game refuses itself
  it('refuses to dock where there is no station, and stays in orbit', () => {
    const game = createRealGame();
    game.undock();
    game.updateLocation(STAR_DATA.find((s) => !(s.st > 0)).id);

    expect(game.dock()).toMatchObject({
      success: false,
      reasonKey: 'game.nav.noStation',
    });
    expect(game.isDocked()).toBe(false);
  });

  it('refuses to dock while a jump plays out, and stays in orbit', async () => {
    const game = createRealGame();
    const finish = holdJump(game);

    expect(game.dock()).toMatchObject({
      success: false,
      reasonKey: 'game.nav.alreadyJumping',
    });
    expect(game.isDocked()).toBe(false);

    await finish();
    expect(game.dock().success).toBe(true);
  });

  it('a jump undocks the ship, and a refused jump leaves it docked', async () => {
    const game = createRealGame();
    game.dock();
    const here = game.getPlayer().currentSystem;
    const unconnected = STAR_DATA.find(
      (s) => s.id !== here && !game.getConnectedSystems(here).includes(s.id)
    ).id;

    expect((await game.executeJump(unconnected)).success).toBe(false);
    expect(game.isDocked()).toBe(true);

    const undocked = vi.fn();
    game.subscribe(EVENT_NAMES.UNDOCKED, undocked);
    const target = game.getConnectedSystems(here)[0];
    expect((await game.executeJump(target)).success).toBe(true);
    expect(game.isDocked()).toBe(false);
    expect(undocked).toHaveBeenCalledTimes(1);
  });

  it('the credits leave the ship docked at the colony', () => {
    const game = createRealGame();
    game.enterPostCredits();
    expect(game.isDocked()).toBe(true);
  });

  it('Continue resumes in orbit, unless the game is past the credits', () => {
    const game = createRealGame();
    game.dock();
    game.resumeGame();
    expect(game.isDocked()).toBe(false);

    game.setNarrativeFlag('post_credits');
    game.resumeGame();
    expect(game.isDocked()).toBe(true);
  });

  it('a save from before docking was tracked loads undocked', () => {
    const saved = createRealGame();
    const state = JSON.parse(JSON.stringify(saved.getState()));
    delete state.player.docked;
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));

    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(game.loadGame()).toBeTruthy();
    expect(game.isDocked()).toBe(false);
    localStorage.clear();
  });
});
