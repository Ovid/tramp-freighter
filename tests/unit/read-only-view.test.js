import { describe, it, expect } from 'vitest';
import { readOnlyView } from '../../src/game/state/read-only-view.js';

describe('readOnlyView', () => {
  it('refuses a write and leaves the state unchanged', () => {
    const state = { player: { credits: 100 } };

    expect(() => {
      readOnlyView(state).player = null;
    }).toThrow(TypeError);
    expect(state.player.credits).toBe(100);
  });

  it('refuses writes at any depth, including array mutators', () => {
    const state = { player: { credits: 100 }, ship: { cargo: [{ qty: 5 }] } };
    const view = readOnlyView(state);

    expect(() => {
      view.player.credits = 0;
    }).toThrow(TypeError);
    expect(() => view.ship.cargo.push({ qty: 1 })).toThrow(TypeError);
    expect(() => {
      delete view.ship.cargo[0].qty;
    }).toThrow(TypeError);
    expect(state).toEqual({
      player: { credits: 100 },
      ship: { cargo: [{ qty: 5 }] },
    });
  });

  it('reads see live values, and the same object always gives the same view', () => {
    const state = { ship: { cargo: [{ qty: 5 }] } };
    const view = readOnlyView(state);
    const cargoBefore = view.ship.cargo;

    state.ship.cargo[0].qty = 9;

    expect(view.ship.cargo[0].qty).toBe(9);
    expect(view.ship.cargo).toBe(cargoBefore);
    expect(readOnlyView(state)).toBe(view);
  });

  it('reads a frozen object held in state without breaking proxy rules', () => {
    const prefs = Object.freeze({ sound: Object.freeze({ volume: 3 }) });
    const view = readOnlyView({ preferences: prefs });

    expect(view.preferences.sound.volume).toBe(3);
  });

  it('returns a view as is instead of wrapping it again', () => {
    const view = readOnlyView({ ship: { fuel: 50 } });

    expect(readOnlyView(view)).toBe(view);
    expect(readOnlyView(view).ship).toBe(view.ship);
  });

  it('passes null through, as before a game exists', () => {
    expect(readOnlyView(null)).toBeNull();
  });
});
