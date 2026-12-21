import { describe, it, expect, beforeEach } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

let game;
let finance;

// Puts the game at a due checkpoint with the given heat. A missed payment
// adds HEAT_MISSED_CHECKPOINT first, so pick heat that stays in its tier.
function atCheckpoint(heat) {
  finance.heat = heat;
  game.state.player.daysElapsed = finance.nextCheckpoint;
}

const HIGH = COLE_DEBT_CONFIG.HEAT_TIER_MEDIUM_MAX + 1;
const CRITICAL = COLE_DEBT_CONFIG.HEAT_TIER_HIGH_MAX + 1;

beforeEach(() => {
  game = createRealGame();
  finance = game.debtManager.getFinance();
});

describe('Cole favor at checkpoints', () => {
  it('stores an optional favor at high heat', () => {
    atCheckpoint(HIGH);
    game.debtManager.checkCheckpoint();
    expect(finance.pendingFavor.mandatory).toBe(false);
    expect(finance.pendingFavor.mission.source).toBe('cole');
  });

  it('stores a mandatory favor at critical heat', () => {
    atCheckpoint(CRITICAL);
    game.debtManager.checkCheckpoint();
    expect(finance.pendingFavor.mandatory).toBe(true);
  });

  it('stores no favor at medium heat', () => {
    atCheckpoint(COLE_DEBT_CONFIG.HEAT_TIER_LOW_MAX + 1);
    game.debtManager.checkCheckpoint();
    expect(finance.pendingFavor).toBeFalsy();
  });

  it('offers no favor while a Cole job is active', () => {
    game.state.missions.active.push({
      id: 'cole_courier_0',
      source: 'cole',
      type: 'delivery',
      requirements: { destination: 1, deadline: 21 },
    });
    atCheckpoint(CRITICAL);
    game.debtManager.checkCheckpoint();
    expect(finance.pendingFavor ?? null).toBeNull();
  });

  it('expires a Cole job before the checkpoint in the same tick', () => {
    const day = game.state.player.daysElapsed;
    finance.nextCheckpoint = day + 1;
    finance.heat = CRITICAL;
    game.state.missions.active.push({
      id: 'cole_courier_0',
      source: 'cole',
      type: 'delivery',
      mandatory: true,
      deadlineDay: day,
      requirements: { destination: 1, deadline: 21 },
    });

    game.updateTime(day + 1);

    expect(finance.pendingFavor?.mandatory).toBe(true);
  });

  it('declines an unanswered favor at the next checkpoint', () => {
    finance.pendingFavor = {
      mission: { id: 'x', source: 'cole' },
      mandatory: false,
    };
    atCheckpoint(COLE_DEBT_CONFIG.HEAT_TIER_LOW_MAX + 1);
    const heat = finance.heat;
    const repBefore = game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep;

    game.debtManager.checkCheckpoint();

    expect(finance.heat).toBe(
      heat +
        COLE_DEBT_CONFIG.HEAT_MISSED_CHECKPOINT +
        COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR
    );
    expect(game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep).toBe(
      repBefore +
        COLE_DEBT_CONFIG.REP_MISSED_CHECKPOINT +
        COLE_DEBT_CONFIG.REP_DECLINE_FAVOR
    );
  });

  it('fails an unanswered mandatory favor at the next checkpoint', () => {
    finance.pendingFavor = {
      mission: { id: 'x', source: 'cole' },
      mandatory: true,
    };
    // From zero, so the added heat stays below the tier that stores a new favor
    atCheckpoint(0);
    const heat = finance.heat;
    const repBefore = game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep;

    game.debtManager.checkCheckpoint();

    expect(finance.heat).toBe(
      heat +
        COLE_DEBT_CONFIG.HEAT_MISSED_CHECKPOINT +
        COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY
    );
    expect(game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep).toBe(
      repBefore +
        COLE_DEBT_CONFIG.REP_MISSED_CHECKPOINT +
        COLE_DEBT_CONFIG.REP_FAVOR_FAIL
    );
    expect(finance.pendingFavor).toBeNull();
  });

  it('clears a pending favor when the debt is paid off', () => {
    finance.pendingFavor = { mission: { id: 'x' }, mandatory: false };
    game.state.player.credits = game.state.player.debt * 2;
    game.debtManager.makePayment(game.state.player.debt);
    expect(finance.pendingFavor).toBeNull();
  });

  it('accepting a favor starts the job, marked mandatory, and clears it', () => {
    atCheckpoint(CRITICAL);
    game.debtManager.checkCheckpoint();
    const { mission } = finance.pendingFavor;

    expect(game.debtManager.acceptFavor().success).toBe(true);

    const active = game.state.missions.active.find((m) => m.id === mission.id);
    expect(active.mandatory).toBe(true);
    expect(finance.pendingFavor).toBeNull();
  });
});

describe('Finance change payload', () => {
  it('gives subscribers no way to change the live pending favor', () => {
    let payload;
    game.subscribe('financeChanged', (data) => {
      payload = data;
    });
    atCheckpoint(CRITICAL);
    game.debtManager.checkCheckpoint();

    expect(() => {
      payload.pendingFavor.mandatory = false;
    }).toThrow(TypeError);

    expect(finance.pendingFavor.mandatory).toBe(true);
  });

  it('gives no way to change it on load either, when every state event is sent again', () => {
    atCheckpoint(CRITICAL);
    game.debtManager.checkCheckpoint();
    let payload;
    game.subscribe('financeChanged', (data) => {
      payload = data;
    });
    game._emitAllStateEvents(game.state);

    expect(() => {
      payload.pendingFavor.mandatory = false;
    }).toThrow(TypeError);

    expect(finance.pendingFavor.mandatory).toBe(true);
  });
});
