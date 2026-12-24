/**
 * @fileoverview Every NPC's dialogue tree by NPC id, and the check, run when a
 * new game is created, that the trees are well formed. How a conversation runs
 * is in game-dialogue.js.
 */

/** @internal */
export {
  validateDialogueTree,
  validateRequiredConstants,
} from './dialogue/validation.js';

import { CAPTAIN_VASQUEZ_DIALOGUE } from './dialogue/captain-vasquez.js';
import { DR_SARAH_KIM_DIALOGUE } from './dialogue/dr-sarah-kim.js';
import { FATHER_OKONKWO_DIALOGUE } from './dialogue/father-okonkwo.js';
import { LUCKY_LIU_DIALOGUE } from './dialogue/lucky-liu.js';
import { MARCUS_COLE_DIALOGUE } from './dialogue/marcus-cole.js';
import { RUSTY_RODRIGUEZ_DIALOGUE } from './dialogue/rusty-rodriguez.js';
import { STATION_MASTER_KOWALSKI_DIALOGUE } from './dialogue/station-master-kowalski.js';
import { YUKI_TANAKA_DIALOGUE } from './dialogue/tanaka-dialogue.js';
import {
  validateDialogueTree,
  validateRequiredConstants,
} from './dialogue/validation.js';
import { WEI_CHEN_DIALOGUE } from './dialogue/wei-chen.js';
import { WHISPER_DIALOGUE } from './dialogue/whisper.js';
import { YUMI_TANAKA_POSTCREDITS_DIALOGUE } from './dialogue/yumi-tanaka.js';
import { ZARA_OSMAN_DIALOGUE } from './dialogue/zara-osman.js';

/** @internal */
export {
  CAPTAIN_VASQUEZ_DIALOGUE,
  DR_SARAH_KIM_DIALOGUE,
  FATHER_OKONKWO_DIALOGUE,
  LUCKY_LIU_DIALOGUE,
  MARCUS_COLE_DIALOGUE,
  RUSTY_RODRIGUEZ_DIALOGUE,
  STATION_MASTER_KOWALSKI_DIALOGUE,
  WEI_CHEN_DIALOGUE,
  WHISPER_DIALOGUE,
  YUKI_TANAKA_DIALOGUE,
  ZARA_OSMAN_DIALOGUE,
};

export const ALL_DIALOGUE_TREES = {
  chen_barnards: WEI_CHEN_DIALOGUE,
  cole_sol: MARCUS_COLE_DIALOGUE,
  okonkwo_ross154: FATHER_OKONKWO_DIALOGUE,
  whisper_sirius: WHISPER_DIALOGUE,
  vasquez_epsilon: CAPTAIN_VASQUEZ_DIALOGUE,
  kim_tau_ceti: DR_SARAH_KIM_DIALOGUE,
  rodriguez_procyon: RUSTY_RODRIGUEZ_DIALOGUE,
  osman_luyten: ZARA_OSMAN_DIALOGUE,
  kowalski_alpha_centauri: STATION_MASTER_KOWALSKI_DIALOGUE,
  liu_wolf359: LUCKY_LIU_DIALOGUE,
  tanaka_barnards: YUKI_TANAKA_DIALOGUE,
  yumi_delta_pavonis: YUMI_TANAKA_POSTCREDITS_DIALOGUE,
};

/**
 * Checks the constants the trees need, then every tree. Run when a new game is
 * created, so a malformed tree stops that rather than a conversation; loading a
 * save doesn't run it.
 *
 * @throws {Error} On the first one that is invalid, naming its NPC
 */
export function validateAllDialogueTrees() {
  validateRequiredConstants();

  Object.entries(ALL_DIALOGUE_TREES).forEach(([npcId, tree]) => {
    try {
      validateDialogueTree(tree);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid dialogue tree for NPC '${npcId}': ${reason}`, {
        cause: error,
      });
    }
  });
}
