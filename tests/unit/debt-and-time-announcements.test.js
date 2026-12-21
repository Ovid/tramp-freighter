import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { COLE_DEBT_CONFIG } from '../../src/game/constants/npcs.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';

// Pins what the player-facing facade does when debt or the day changes,
// independent of which manager stores the value.
describe('Debt and day changes, through the facade', () => {
  let game;
  /** @type {Array<[string, unknown]>} */
  let heard;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame();
    heard = [];
    for (const name of [
      EVENT_NAMES.DEBT_CHANGED,
      EVENT_NAMES.TIME_CHANGED,
      EVENT_NAMES.ACTIVE_EVENTS_CHANGED,
    ]) {
      game.subscribe(name, (payload) => heard.push([name, payload]));
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const debtEvents = () =>
    heard.filter(([name]) => name === EVENT_NAMES.DEBT_CHANGED);

  it('borrowing raises the debt and announces the new amount', () => {
    const before = game.state.player.debt;
    const draw = COLE_DEBT_CONFIG.DRAW_TIERS[0];

    expect(game.borrowFromCole(draw).success).toBe(true);

    expect(game.state.player.debt).toBe(before + draw);
    expect(debtEvents()).toEqual([[EVENT_NAMES.DEBT_CHANGED, before + draw]]);
  });

  it('a payment lowers the debt and announces the new amount', () => {
    const before = game.state.player.debt;
    const result = game.makeDebtPayment(COLE_DEBT_CONFIG.DRAW_TIERS[0]);

    expect(result.success).toBe(true);
    expect(game.state.player.debt).toBeLessThan(before);
    expect(debtEvents()).toEqual([
      [EVENT_NAMES.DEBT_CHANGED, game.state.player.debt],
    ]);
  });

  it('setting the debt directly stores and announces it', () => {
    game.setDebt(4321);

    expect(game.state.player.debt).toBe(4321);
    expect(debtEvents()).toEqual([[EVENT_NAMES.DEBT_CHANGED, 4321]]);
  });

  it('a trade withholding leaves the debt alone and announces nothing', () => {
    const before = game.state.player.debt;
    game.applyTradeWithholding(10000);

    expect(game.state.player.debt).toBe(before);
    expect(debtEvents()).toEqual([]);
  });

  it('a full interest period accrues interest and announces the new debt', () => {
    const before = game.state.player.debt;
    const day =
      game.state.player.daysElapsed + COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS;

    game.updateTime(day);

    expect(game.state.player.debt).toBeGreaterThan(before);
    expect(debtEvents()).toEqual([
      [EVENT_NAMES.DEBT_CHANGED, game.state.player.debt],
    ]);
  });

  it('advancing the day stores it and announces events, then the day last', () => {
    const day = game.state.player.daysElapsed + 1;

    game.updateTime(day);

    expect(game.state.player.daysElapsed).toBe(day);
    const names = heard.map(([name]) => name);
    expect(names.at(-1)).toBe(EVENT_NAMES.TIME_CHANGED);
    expect(heard.at(-1)).toEqual([EVENT_NAMES.TIME_CHANGED, day]);
    expect(names).toContain(EVENT_NAMES.ACTIVE_EVENTS_CHANGED);
  });

  it('a day that does not advance is stored and announced with no daily work', () => {
    const day = game.state.player.daysElapsed;
    const staleness = vi.spyOn(
      game.tradingManager,
      'incrementPriceKnowledgeStaleness'
    );

    game.updateTime(day);

    expect(staleness).not.toHaveBeenCalled();
    expect(heard).toEqual([[EVENT_NAMES.TIME_CHANGED, day]]);
  });

  it('on a new day, mission deadlines are checked before the debt tick', () => {
    const deadlines = vi.spyOn(game.missionManager, 'checkMissionDeadlines');
    const interest = vi.spyOn(game.debtManager, 'applyInterest');
    const checkpoint = vi.spyOn(game.debtManager, 'checkCheckpoint');

    game.updateTime(game.state.player.daysElapsed + 1);

    const deadlineAt = deadlines.mock.invocationCallOrder[0];
    expect(deadlineAt).toBeLessThan(interest.mock.invocationCallOrder[0]);
    expect(interest.mock.invocationCallOrder[0]).toBeLessThan(
      checkpoint.mock.invocationCallOrder[0]
    );
  });
});
