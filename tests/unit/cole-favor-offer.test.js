import { describe, it, expect, vi } from 'vitest';
import { EVENT_NAMES } from '@game/event-names.js';
import { MISSION_CONFIG } from '@game/constants/missions.js';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { narrativeLine } from '@game/data/narrative-text.js';
import { createRealGame } from '../test-utils.js';

const BARNARDS_STAR = 4;

describe('Cole favor offer', () => {
  function withPendingFavor({ mandatory = false } = {}) {
    const game = createRealGame();
    const mission = game.debtManager.generateFavorMission();
    game.debtManager.getFinance().pendingFavor = { mission, mandatory };
    return { game, mission };
  }

  function dock(game) {
    const shown = vi.fn();
    game.subscribe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, shown);
    game.dock();
    return shown.mock.calls.map(([event]) => event);
  }

  it('names the fault when generated for a save with no finance record', () => {
    const offer = NARRATIVE_EVENTS.find((e) => e.id === 'cole_favor_offer');
    const game = createRealGame();
    delete game.state.player.finance;
    expect(() => offer.generateContent(game.state)).toThrow(
      'cole_favor_offer fired with no pending favor'
    );
  });

  it('offers a pending favor on dock', () => {
    const { game } = withPendingFavor();
    expect(dock(game).map((e) => e.id)).toContain('cole_favor_offer');
  });

  it('offers nothing when the job would not be accepted', () => {
    const { game } = withPendingFavor();
    for (let i = 0; i < MISSION_CONFIG.MAX_ACTIVE; i++) {
      game.state.missions.active.push({
        id: `job_${i}`,
        type: 'delivery',
        requirements: { destination: 1, deadline: 99 },
      });
    }
    expect(dock(game).map((e) => e.id)).not.toContain('cole_favor_offer');
  });

  // A checkpoint due mid-jump picks the destination before the ship lands,
  // so the pick can be the system the player is arriving in
  it('offers the job with a new destination when docked at the old one', () => {
    const { game, mission } = withPendingFavor();
    const arrival = mission.requirements.destination;
    game.state.player.currentSystem = arrival;

    expect(dock(game).map((e) => e.id)).toContain('cole_favor_offer');

    const pending = game.debtManager.getFinance().pendingFavor.mission;
    expect(pending.requirements.destination).not.toBe(arrival);
    expect(pending.destination.systemId).toBe(pending.requirements.destination);
    expect(game.resolveColeFavor('accept')).toBeNull();
    expect(game.state.missions.active).toHaveLength(1);
  });

  it('refuses to take the job while at its destination', () => {
    const { game, mission } = withPendingFavor();
    game.state.player.currentSystem = mission.requirements.destination;

    const reason = game.resolveColeFavor('accept');

    expect(reason).toEqual(expect.any(String));
    expect(game.debtManager.getFinance().pendingFavor).not.toBeNull();
    expect(game.state.missions.active).toHaveLength(0);
  });

  it('gives a mandatory favor no way to decline', () => {
    const optional = dock(withPendingFavor().game)[0];
    const mandatory = dock(withPendingFavor({ mandatory: true }).game)[0];
    expect(optional.content.choices).toHaveLength(2);
    expect(mandatory.content.choices).toHaveLength(1);
  });

  it('says what declining costs', () => {
    const [, decline] = dock(withPendingFavor().game)[0].content.choices;
    expect(narrativeLine(decline.costLabelKey, decline.params)).toBe(
      '+5 heat · Cole rep −2'
    );
  });

  it("shows the job's scene", () => {
    const { game, mission } = withPendingFavor();
    expect(dock(game)[0].content.art).toBe(`scene/${mission.templateId}`);
  });

  // Only one dock narrative shows per dock; a tie would fall to array order
  it('outranks every other dock narrative', () => {
    const offer = NARRATIVE_EVENTS.find((e) => e.id === 'cole_favor_offer');
    const others = NARRATIVE_EVENTS.filter(
      (e) => e.type === 'dock' && e !== offer
    );
    for (const e of others) expect(offer.priority).toBeGreaterThan(e.priority);
  });

  it('wins the dock over a high-priority first visit', () => {
    const game = createRealGame();
    game.state.player.currentSystem = BARNARDS_STAR;
    expect(dock(game).map((e) => e.id)).toEqual(['dock_barnards_first']);
    // Done with, so the next dock's narrative shows rather than queues
    const first = game.getCurrentNarrative();
    game.resolveNarrativeChoice(first, first.content.choices[0]);

    const mission = game.debtManager.generateFavorMission();
    game.debtManager.getFinance().pendingFavor = { mission, mandatory: false };

    expect(dock(game).map((e) => e.id)).toEqual(['cole_favor_offer']);
  });
});
