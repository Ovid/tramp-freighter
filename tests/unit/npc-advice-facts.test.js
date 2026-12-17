import { describe, it, expect } from 'vitest';
import { WHISPER_DIALOGUE } from '@game/data/dialogue/whisper.js';
import { ZARA_OSMAN_DIALOGUE } from '@game/data/dialogue/zara-osman.js';

// NPC answers must match what the game does, not what sounds plausible
describe('NPC advice facts', () => {
  it('Whisper ties the pirate draw to illegal jobs, not all illegal goods', () => {
    // Only mission cargo raises pirate odds (hasIllegalMissionCargo);
    // restricted trade goods affect inspections alone
    const text = WHISPER_DIALOGUE.what_draws_them.text();
    expect(text).not.toMatch(/illegal cargo/i);
    expect(text).toMatch(/discreet deliver/i);
  });

  it('Whisper names the one purchase that lowers pirate odds', () => {
    // The Advanced Sensor Array's pirateEncounterChance effect
    expect(WHISPER_DIALOGUE.what_draws_them.text()).toMatch(/sensor/i);
  });

  it('Whisper says authority standing lowers pirate odds', () => {
    // AUTHORITY_PIRATE_REDUCTION_SCALE: patrols look out for trusted captains
    expect(WHISPER_DIALOGUE.what_draws_them.text()).toMatch(/authorit/i);
  });

  it('Zara warns that a flooded market stays at the price floor', () => {
    // Recovery shrinks the surplus 5% a day, but getLocalModifier clamps
    // the price at LOCAL_MODIFIER_MIN, so a big glut shows no recovery
    // for days
    // The node inserts the recovery rate, so it builds its text when shown
    const text = ZARA_OSMAN_DIALOGUE.price_crashes.text();
    expect(text).not.toMatch(/of the damage fades/i);
    expect(text).toMatch(/rock bottom/i);
  });
});
