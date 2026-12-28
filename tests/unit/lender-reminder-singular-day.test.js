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
import { LOCALES, setLocale, withParams } from '@i18n/index.js';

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

  const { LOAN_REPAYMENT_DEADLINE, LOAN_REMINDER_DAYS } = NPC_BENEFITS_CONFIG;
  const DAYS_SINCE_LOAN = {
    owed: LOAN_REPAYMENT_DEADLINE - LOAN_REMINDER_DAYS - 1,
    'due soon': LOAN_REPAYMENT_DEADLINE - 1,
    'due today': LOAN_REPAYMENT_DEADLINE,
  };

  describe.each(Object.entries({ RUSTY_RODRIGUEZ_DIALOGUE, WHISPER_DIALOGUE }))(
    '%s',
    (_name, dialogue) => {
      it.each(Object.entries(DAYS_SINCE_LOAN))(
        'puts a loan that is %s in its own paragraph in every language',
        (_status, daysElapsed) => {
          const greeting = (npcState) =>
            dialogue.greeting.text(REPUTATION_BOUNDS.WARM_MIN, {
              npcState,
              daysElapsed,
              karma: 0,
              factionReps: { civilians: 0, authorities: 0, outlaws: 0 },
            });
          for (const lang of Object.keys(LOCALES)) {
            setLocale(lang);
            for (const form of ['tu', 'vous']) {
              withParams({ register: form, captainRegister: form }, () => {
                const plain = greeting({ loanAmount: null, loanDay: null });
                const reminded = greeting({ loanAmount: 500, loanDay: 0 });
                expect(reminded.startsWith(`${plain}\n\n`), lang).toBe(true);
              });
            }
          }
        }
      );
    }
  );
});
