import { describe, it, expect } from 'vitest';
import { CAPTAIN_VASQUEZ_DIALOGUE } from '../../src/game/data/dialogue/captain-vasquez.js';
import { STATION_MASTER_KOWALSKI_DIALOGUE } from '../../src/game/data/dialogue/station-master-kowalski.js';
import { RUSTY_RODRIGUEZ_DIALOGUE } from '../../src/game/data/dialogue/rusty-rodriguez.js';
import { DR_SARAH_KIM_DIALOGUE } from '../../src/game/data/dialogue/dr-sarah-kim.js';
import { ZARA_OSMAN_DIALOGUE } from '../../src/game/data/dialogue/zara-osman.js';
import { LUCKY_LIU_DIALOGUE } from '../../src/game/data/dialogue/lucky-liu.js';
import { WHISPER_DIALOGUE } from '../../src/game/data/dialogue/whisper.js';
import {
  REPUTATION_BOUNDS,
  NPC_BENEFITS_CONFIG,
} from '../../src/game/constants/npcs.js';

const LENDERS = {
  CAPTAIN_VASQUEZ_DIALOGUE,
  STATION_MASTER_KOWALSKI_DIALOGUE,
  RUSTY_RODRIGUEZ_DIALOGUE,
  DR_SARAH_KIM_DIALOGUE,
  ZARA_OSMAN_DIALOGUE,
  LUCKY_LIU_DIALOGUE,
  WHISPER_DIALOGUE,
};

describe('Lender loan reminders', () => {
  it.each(Object.entries(LENDERS))(
    '%s says "1 day", not "1 days", the day before a loan is due',
    (_name, dialogue) => {
      const loanDay = 10;
      const context = {
        npcState: { loanAmount: 500, loanDay },
        daysElapsed: loanDay + NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE - 1,
        karma: 0,
        factionReps: { civilians: 0, authorities: 0, outlaws: 0 },
      };
      const text = dialogue.greeting.text(REPUTATION_BOUNDS.WARM_MIN, context);
      expect(text).toMatch(/\b1 day\b/);
      expect(text).not.toMatch(/\b1 days\b/);
    }
  );
});
