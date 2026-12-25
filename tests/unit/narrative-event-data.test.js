import { describe, it, expect } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { NARRATIVE_EVENTS } from '../../src/game/data/narrative-events.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { PASSENGER_CONFIG } from '../../src/game/constants/missions.js';

describe('Narrative Event Data', () => {
  it('should export a non-empty array', () => {
    expect(Array.isArray(NARRATIVE_EVENTS)).toBe(true);
    expect(NARRATIVE_EVENTS.length).toBeGreaterThan(0);
  });

  it('should have unique IDs', () => {
    const ids = NARRATIVE_EVENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  NARRATIVE_EVENTS.forEach((event) => {
    describe(`event: ${event.id}`, () => {
      it('should have required fields', () => {
        expect(event.id).toEqual(expect.any(String));
        expect(event.id.length).toBeGreaterThan(0);
        expect(['dock', 'jump', 'time', 'condition', 'chain']).toContain(
          event.type
        );
        expect(event.category).toBe('narrative');
        expect(event.priority).toEqual(expect.any(Number));
      });

      it('should have a trigger with chance', () => {
        // Chain events don't need triggers
        if (event.type === 'chain') return;
        // A named chance is resolved from the jump context at roll time
        if (typeof event.trigger?.chance === 'string') {
          expect(event.trigger.chance).toMatch(/_chance$/);
          return;
        }
        // A computed chance depends on state; its own event tests cover it
        if (typeof event.trigger?.chance === 'function') return;
        expect(event.trigger).toEqual(
          expect.objectContaining({ chance: expect.any(Number) })
        );
        expect(event.trigger.chance).toBeGreaterThan(0);
        expect(event.trigger.chance).toBeLessThanOrEqual(1);
      });

      it('should have content with text and choices', () => {
        expect(event.content).toEqual(
          expect.objectContaining({
            text: expect.any(Array),
            choices: expect.any(Array),
          })
        );
        expect(event.content.text.length).toBeGreaterThan(0);
        expect(event.content.choices.length).toBeGreaterThan(0);
      });

      it('should have valid choice structure', () => {
        event.content.choices.forEach((choice) => {
          expect(typeof choice.text).toBe('string');
          expect(choice).toHaveProperty('next');
          expect(choice).toHaveProperty('effects');
        });
      });
    });
  });

  describe('dock_cheap_fuel event', () => {
    const cheapFuel = NARRATIVE_EVENTS.find((e) => e.id === 'dock_cheap_fuel');

    it('Deal choice should reward fuel when costing credits', () => {
      const dealChoice = cheapFuel.content.choices.find(
        (c) => c.effects.costs.credits > 0
      );
      expect(dealChoice.effects.rewards.fuelMinimum).toBeGreaterThan(0);
    });

    it('Deal costs half the local station price for the top-up', () => {
      // Ross 154 is a mid-range system: 30 credits per unit of fuel at the station.
      const ross154 = STAR_DATA.find((s) => starName(s.id) === 'Ross 154');
      const state = {
        player: { currentSystem: ross154.id },
        ship: { fuel: 19 },
      };

      const { choices } = cheapFuel.generateContent(state, STAR_DATA);
      const deal = choices.find((c) => c.effects.costs.credits > 0);

      // 11% at 30/% is 330 at the station; half is 165.
      expect(deal.effects.costs.credits).toBe(165);
      expect(deal.effects.rewards.fuelMinimum).toBe(30);
      // The price shows as a cost tag; the text says how much fuel it buys.
      expect(deal.text).toBe('"Deal. Fill me to 30 fuel."');
    });
  });

  describe('dock_region_outer_reach', () => {
    const welcome = NARRATIVE_EVENTS.find(
      (e) => e.id === 'dock_region_outer_reach'
    );

    it('offers no job, because saying yes would not give one', () => {
      const fullText = [
        ...welcome.content.text,
        ...welcome.content.choices.map((c) => c.text),
      ].join(' ');
      expect(fullText).not.toMatch(/needs moving|say yes|your hold/i);
    });
  });

  describe('time_debt_warning text', () => {
    const debtWarning = NARRATIVE_EVENTS.find(
      (e) => e.id === 'time_debt_warning'
    );

    it('should not threaten actions that are not implemented', () => {
      const fullText = debtWarning.content.text.join(' ');
      expect(fullText).not.toMatch(/come looking|come find|hunt you/i);
    });

    it('claims no change on arrival: it can come days after the first interest, with the withholding as it was', () => {
      const fullText = debtWarning.content.text.join(' ');
      expect(fullText).not.toMatch(/grace|starts|heavier|just got/i);
    });

    it('should fire only once (narrative milestone, not recurring)', () => {
      expect(debtWarning.once).toBe(true);
    });
  });

  describe('cargo reward schema', () => {
    const eventsWithCargo = NARRATIVE_EVENTS.flatMap((event) =>
      event.content.choices
        .filter((c) => c.effects?.rewards?.cargo)
        .map((c) => ({
          eventId: event.id,
          choiceText: c.text,
          cargo: c.effects.rewards.cargo,
        }))
    );

    eventsWithCargo.forEach(({ eventId, choiceText, cargo }) => {
      it(`${eventId} choice "${choiceText}" uses canonical cargo fields`, () => {
        cargo.forEach((item) => {
          expect(item).toHaveProperty('good');
          expect(item).toHaveProperty('qty');
          expect(item).toHaveProperty('buyPrice');
          expect(item).not.toHaveProperty('type');
          expect(item).not.toHaveProperty('quantity');
          expect(item).not.toHaveProperty('purchasePrice');
        });
      });
    });
  });

  describe('breadcrumb events', () => {
    it('should include dock_barnards_engineer_rumor event', () => {
      const event = NARRATIVE_EVENTS.find(
        (e) => e.id === 'dock_barnards_engineer_rumor'
      );
      expect(event).toBeDefined();
      expect(event.type).toBe('dock');
      expect(event.once).toBe(true);
    });

    it('should include dock_beyond_the_lanes_rumor event', () => {
      const event = NARRATIVE_EVENTS.find(
        (e) => e.id === 'dock_beyond_the_lanes_rumor'
      );
      expect(event).toBeDefined();
      expect(event.type).toBe('dock');
      expect(event.once).toBe(true);
    });

    it('should include dock_barnards_pre_tanaka event', () => {
      const event = NARRATIVE_EVENTS.find(
        (e) => e.id === 'dock_barnards_pre_tanaka'
      );
      expect(event).toBeDefined();
      expect(event.type).toBe('dock');
      expect(event.once).toBe(true);
      expect(event.trigger.system).toBe(4);
    });

    it('dock_barnards_engineer_rumor requires 5+ systems and tanaka_met not set', () => {
      const event = NARRATIVE_EVENTS.find(
        (e) => e.id === 'dock_barnards_engineer_rumor'
      );
      const conditions = event.trigger.condition;
      expect(Array.isArray(conditions)).toBe(true);
      const systemsCondition = conditions.find(
        (c) => c.type === 'systems_visited_count'
      );
      const flagCondition = conditions.find((c) => c.type === 'flag_not_set');
      expect(systemsCondition).toBeDefined();
      expect(systemsCondition.value).toBe(5);
      expect(flagCondition).toBeDefined();
      expect(flagCondition.flag).toBe('tanaka_met');
    });

    it('dock_beyond_the_lanes_rumor requires 3+ systems visited', () => {
      const event = NARRATIVE_EVENTS.find(
        (e) => e.id === 'dock_beyond_the_lanes_rumor'
      );
      const conditions = event.trigger.condition;
      expect(Array.isArray(conditions)).toBe(true);
      const systemsCondition = conditions.find(
        (c) => c.type === 'systems_visited_count'
      );
      expect(systemsCondition).toBeDefined();
      expect(systemsCondition.value).toBe(3);
    });

    it("dock_barnards_pre_tanaka requires Barnard's Star and tanaka_met not set", () => {
      const event = NARRATIVE_EVENTS.find(
        (e) => e.id === 'dock_barnards_pre_tanaka'
      );
      expect(event.trigger.system).toBe(4);
      const conditions = event.trigger.condition;
      expect(Array.isArray(conditions)).toBe(true);
      const flagCondition = conditions.find((c) => c.type === 'flag_not_set');
      expect(flagCondition).toBeDefined();
      expect(flagCondition.flag).toBe('tanaka_met');
    });

    it('tanaka_intro has higher priority than dock_barnards_pre_tanaka', () => {
      const preTanaka = NARRATIVE_EVENTS.find(
        (e) => e.id === 'dock_barnards_pre_tanaka'
      );
      const tanakaIntro = NARRATIVE_EVENTS.find((e) => e.id === 'tanaka_intro');
      expect(tanakaIntro.priority).toBeGreaterThan(preTanaka.priority);
    });
  });

  it('shows the passenger on board when a passenger complains', () => {
    const complaint = NARRATIVE_EVENTS.find(
      (e) => e.id === 'passenger_complaint_comfort'
    );
    const state = {
      missions: {
        active: [
          { type: 'delivery' },
          { type: 'passenger', passenger: { type: 'scientist' } },
        ],
      },
    };
    expect(complaint.generateContent(state).art).toBe(
      'narrative/passenger_scientist'
    );
  });

  describe('time_news_broadcast', () => {
    const news = NARRATIVE_EVENTS.find((e) => e.id === 'time_news_broadcast');
    const stateOn = (day, system = 0) => ({
      player: { daysElapsed: day, currentSystem: system },
      meta: { seed: '' },
    });

    it('generates a broadcast where Keep listening plays the next snippet', () => {
      const content = news.generateContent(stateOn(20));
      const listen = content.choices.find((c) => c.text === 'Keep listening.');
      expect(listen.nextEvent.id).toBe('time_news_broadcast');
      expect(listen.nextEvent.content.text[0]).not.toBe(content.text[1]);
    });

    it('is the same broadcast for the same day and system', () => {
      expect(news.generateContent(stateOn(20.4))).toEqual(
        news.generateContent(stateOn(20.9))
      );
    });

    it('varies from day to day', () => {
      const openers = new Set(
        Array.from(
          { length: 10 },
          (_, day) => news.generateContent(stateOn(day)).text[1]
        )
      );
      expect(openers.size).toBeGreaterThan(1);
    });
  });

  describe('passenger_family_children choices', () => {
    const event = NARRATIVE_EVENTS.find(
      (e) => e.id === 'passenger_family_children'
    );
    const choice = (text) => event.content.choices.find((c) => c.text === text);

    // Free cockpit reaches the 60 band from 50; only paid snacks reach it
    // from just below 50, after a drop.
    it('snacks cost more and please more than the cockpit', () => {
      expect(choice('Show them the cockpit.').effects).toEqual({
        costs: {},
        rewards: { passengerSatisfaction: 10 },
      });
      expect(choice('Give them some snacks.').effects).toEqual({
        costs: { credits: 100 },
        rewards: { passengerSatisfaction: 18 },
      });
    });

    // A delay is the biggest single drop a family takes, so snacks must lift
    // even that back to the 60 band; the cockpit must not.
    it('after a delay drop only snacks reaches the 60 band for a family', () => {
      const { INITIAL_SATISFACTION, TYPES, SATISFACTION_IMPACTS } =
        PASSENGER_CONFIG;
      const { SATISFIED } = PASSENGER_CONFIG.SATISFACTION_THRESHOLDS;
      const afterDelay =
        INITIAL_SATISFACTION -
        Math.round(
          SATISFACTION_IMPACTS.DELAY * TYPES.family.satisfactionWeights.speed
        );
      const reward = (text) =>
        choice(text).effects.rewards.passengerSatisfaction;

      expect(
        afterDelay + reward('Give them some snacks.')
      ).toBeGreaterThanOrEqual(SATISFIED);
      expect(afterDelay + reward('Show them the cockpit.')).toBeLessThan(
        SATISFIED
      );
    });
  });
});
