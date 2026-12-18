import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The game owns the narrative events waiting to be seen, so one waiting when
// the game is saved is still there after a reload.

/** A save of `game`, as localStorage would hold it */
const saved = (game) => JSON.parse(JSON.stringify(game.state));

describe('narrative queue', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a narrative that was waiting when the game was saved', () => {
    const game = createRealGame();
    game.dock();
    expect(game.getCurrentNarrative()?.id).toBe('dock_sol_first');

    const reloaded = createRealGame();
    reloaded.restoreState(saved(game));

    expect(reloaded.getCurrentNarrative()?.id).toBe('dock_sol_first');
  });

  it('resumes a chain at its next step after a reload, charging once', () => {
    const game = createRealGame();
    game.eventEngineManager.queueNarrative(game.getEventById('jump_salvage'));
    const head = game.getCurrentNarrative();
    const investigate = head?.content.choices?.[0];
    const fuel = game.state.ship.fuel;
    game.resolveNarrativeChoice(head, investigate);

    const reloaded = createRealGame();
    reloaded.restoreState(saved(game));

    expect(reloaded.getCurrentNarrative()?.id).toBe('jump_salvage_result');
    expect(reloaded.state.ship.fuel).toBe(fuel - 2);
  });

  it.each([null, 'dock_sol_first', {}, [7]])(
    'loads a save whose queue is %j as an empty queue',
    (pending) => {
      // An id that names no narrative is dropped with a warning
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const game = createRealGame();
      const save = saved(game);
      save.world.narrativeEvents.pending = pending;

      const reloaded = createRealGame();
      reloaded.restoreState(save);

      expect(reloaded.state.world.narrativeEvents.pending).toEqual([]);
    }
  );

  it('loads a save whose fired list is not a list as an empty list', () => {
    const game = createRealGame();
    const save = saved(game);
    save.world.narrativeEvents.fired = null;

    const reloaded = createRealGame();
    reloaded.restoreState(save);

    expect(reloaded.state.world.narrativeEvents.fired).toEqual([]);
  });

  it('drops queued ids that name no narrative event, so old saves load', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const save = saved(createRealGame());
    save.world.narrativeEvents.pending = ['no_such_event', 'dock_sol_first'];

    const reloaded = createRealGame();
    reloaded.restoreState(save);

    expect(reloaded.getCurrentNarrative()?.id).toBe('dock_sol_first');
    expect(reloaded.state.world.narrativeEvents.pending).toEqual([
      'dock_sol_first',
    ]);
  });

  it('does not queue a narrative that is already waiting', () => {
    const game = createRealGame();
    const salvage = game.getEventById('jump_salvage');
    game.eventEngineManager.queueNarrative(salvage);
    game.eventEngineManager.queueNarrative(salvage);

    expect(game.state.world.narrativeEvents.pending).toEqual(['jump_salvage']);
  });

  it('shows the next queued narrative once the head is done', () => {
    const game = createRealGame();
    game.eventEngineManager.queueNarrative(game.getEventById('jump_salvage'));
    game.eventEngineManager.queueNarrative(game.getEventById('dock_sol_first'));
    const head = game.getCurrentNarrative();
    const keepMoving = head?.content.choices?.[1];

    game.resolveNarrativeChoice(head, keepMoving);

    expect(game.getCurrentNarrative()?.id).toBe('dock_sol_first');
    expect(game.state.world.narrativeEvents.pending).toEqual([
      'dock_sol_first',
    ]);
  });
});
