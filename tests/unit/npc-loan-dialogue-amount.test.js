import { describe, it, expect } from 'vitest';
import { NPC_BENEFITS_CONFIG } from '../../src/game/constants/npcs.js';
import { CAPTAIN_VASQUEZ_DIALOGUE } from '../../src/game/data/dialogue/captain-vasquez.js';
import { DR_SARAH_KIM_DIALOGUE } from '../../src/game/data/dialogue/dr-sarah-kim.js';
import { LUCKY_LIU_DIALOGUE } from '../../src/game/data/dialogue/lucky-liu.js';
import { RUSTY_RODRIGUEZ_DIALOGUE } from '../../src/game/data/dialogue/rusty-rodriguez.js';
import { STATION_MASTER_KOWALSKI_DIALOGUE } from '../../src/game/data/dialogue/station-master-kowalski.js';
import { WHISPER_DIALOGUE } from '../../src/game/data/dialogue/whisper.js';
import { ZARA_OSMAN_DIALOGUE } from '../../src/game/data/dialogue/zara-osman.js';

// At the x10 credit scale the loan is a four-digit sum, and an ungrouped
// "5000" reads differently from every other credit amount in the game.
const LENDERS = {
  'Captain Vasquez': CAPTAIN_VASQUEZ_DIALOGUE,
  'Dr. Sarah Kim': DR_SARAH_KIM_DIALOGUE,
  'Lucky Liu': LUCKY_LIU_DIALOGUE,
  'Rusty Rodriguez': RUSTY_RODRIGUEZ_DIALOGUE,
  'Station Master Kowalski': STATION_MASTER_KOWALSKI_DIALOGUE,
  Whisper: WHISPER_DIALOGUE,
  'Zara Osman': ZARA_OSMAN_DIALOGUE,
};

describe('NPC emergency loan dialogue', () => {
  const grouped =
    NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT.toLocaleString('en');

  for (const [name, dialogue] of Object.entries(LENDERS)) {
    for (const node of ['request_loan', 'repay_loan']) {
      it(`${name} ${node} shows the grouped loan amount`, () => {
        // A node that inserts the amount builds its text when shown
        const { text } = dialogue[node];
        const shown = typeof text === 'function' ? text() : text;
        expect(shown).toContain(grouped);
      });
    }
  }
});
