import { describe, it, expect } from 'vitest';
import { WHISPER_DIALOGUE } from '@game/data/dialogue/whisper.js';

// NPC answers must match what the game does, not what sounds plausible
describe('NPC advice facts', () => {
  it('Whisper ties the pirate draw to illegal jobs, not all illegal goods', () => {
    // Only mission cargo raises pirate odds (hasIllegalMissionCargo);
    // restricted trade goods affect inspections alone
    const text = WHISPER_DIALOGUE.threats_out_there.text;
    expect(text).not.toMatch(/illegal cargo/i);
    expect(text).toMatch(/discreet deliver/i);
  });

  it('Whisper names the one purchase that lowers pirate odds', () => {
    // The Advanced Sensor Array's pirateEncounterChance effect
    expect(WHISPER_DIALOGUE.threats_out_there.text).toMatch(/sensor/i);
  });
});
