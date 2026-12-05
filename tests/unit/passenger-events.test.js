import { describe, it, expect } from 'vitest';
import { NARRATIVE_EVENTS } from '../../src/game/data/narrative-events.js';
import { EventEngineManager } from '../../src/game/state/managers/event-engine.js';

describe('Passenger Narrative Events', () => {
  const passengerEvents = NARRATIVE_EVENTS.filter((e) =>
    e.id.startsWith('passenger_')
  );

  it('should define passenger comfort complaint event', () => {
    const event = NARRATIVE_EVENTS.find(
      (e) => e.id === 'passenger_complaint_comfort'
    );
    expect(event).toBeDefined();
    expect(event.type).toBe('jump');
    expect(event.category).toBe('narrative');
    expect(event.trigger.condition.type).toBe('has_passenger');
    expect(event.trigger.chance).toBe(0.15);
    expect(event.content.choices.length).toBeGreaterThanOrEqual(2);
  });

  it('should define wealthy passenger tip event', () => {
    const event = NARRATIVE_EVENTS.find(
      (e) => e.id === 'passenger_wealthy_tip'
    );
    expect(event).toBeDefined();
    expect(event.type).toBe('dock');
    expect(event.trigger.condition.type).toBe('has_wealthy_passenger');
    expect(event.content.choices.length).toBeGreaterThanOrEqual(2);
  });

  it('scales the wealthy tip with the fare and the passenger satisfaction', () => {
    const event = NARRATIVE_EVENTS.find(
      (e) => e.id === 'passenger_wealthy_tip'
    );
    const tipAt = (satisfaction) => {
      const content = event.generateContent({
        missions: {
          active: [
            {
              type: 'passenger',
              rewards: { credits: 1488 },
              passenger: { type: 'wealthy', satisfaction },
            },
          ],
        },
      });
      return content.choices[0].effects.rewards.credits;
    };
    // Half the fare at full satisfaction, scaled down from there.
    expect(tipAt(50)).toBe(372);
    expect(tipAt(100)).toBe(744);
  });

  it('makes a wealthy tip less likely as satisfaction falls', () => {
    const tipFires = (satisfaction, roll) => {
      const state = {
        player: { daysElapsed: 10 },
        missions: {
          active: [
            {
              type: 'passenger',
              rewards: { credits: 1488 },
              passenger: { type: 'wealthy', satisfaction },
            },
          ],
        },
        world: { narrativeEvents: { fired: [], cooldowns: {}, flags: {} } },
      };
      const engine = new EventEngineManager({
        getState: () => state,
        getOwnState: () => state.world.narrativeEvents,
      });
      engine.registerEvent(
        NARRATIVE_EVENTS.find((e) => e.id === 'passenger_wealthy_tip')
      );
      return engine.checkEvents('dock', {}, () => roll) !== null;
    };
    // 50% at full satisfaction, 25% at the starting satisfaction.
    expect(tipFires(100, 0.3)).toBe(true);
    expect(tipFires(50, 0.3)).toBe(false);
    expect(tipFires(50, 0.2)).toBe(true);
  });

  it('should define family children event', () => {
    const event = NARRATIVE_EVENTS.find(
      (e) => e.id === 'passenger_family_children'
    );
    expect(event).toBeDefined();
    expect(event.type).toBe('jump');
    expect(event.trigger.condition.type).toBe('has_family_passenger');
    expect(event.trigger.chance).toBe(0.2);
    expect(event.content.choices.length).toBeGreaterThanOrEqual(2);
  });

  it('should have valid structure for all passenger events', () => {
    expect(passengerEvents.length).toBe(3);
    for (const event of passengerEvents) {
      expect(event.category).toBe('narrative');
      expect(event.content.text.length).toBeGreaterThan(0);
      expect(event.content.choices.length).toBeGreaterThan(0);
      for (const choice of event.content.choices) {
        expect(choice.text).toEqual(expect.any(String));
        expect(choice.text.length).toBeGreaterThan(0);
        expect(choice).toHaveProperty('effects');
      }
    }
  });
});
