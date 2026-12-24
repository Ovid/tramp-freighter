/**
 * @fileoverview The NPCs' fixed definitions. Their words and names are in the
 * message catalog, and what changes in play (reputation, loans) is in the game
 * state.
 */

import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import {
  NPC_INITIAL_REPUTATION,
  NPC_PERSONALITY_VALUES,
  NPC_VALIDATION,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';

/**
 * @param {import('@game/state/game-state').NPCDefinition} npc
 * @throws {Error} If a required field is missing, or `discountService` is
 *   neither a string nor null
 * @internal
 */
export function validateNPCDefinition(npc) {
  for (const field of NPC_VALIDATION.REQUIRED_FIELDS) {
    if (!(field in npc)) {
      throw new Error(
        `Invalid NPC definition: missing required field '${field}'`
      );
    }
  }

  for (const trait of NPC_VALIDATION.REQUIRED_PERSONALITY_TRAITS) {
    if (!(trait in npc.personality)) {
      throw new Error(
        `Invalid NPC definition: missing personality trait '${trait}'`
      );
    }
  }

  for (const prop of NPC_VALIDATION.REQUIRED_SPEECH_PROPERTIES) {
    if (!(prop in npc.speechStyle)) {
      throw new Error(
        `Invalid NPC definition: missing speechStyle property '${prop}'`
      );
    }
  }

  if (npc.discountService !== null && typeof npc.discountService !== 'string') {
    throw new Error(
      `Invalid NPC definition: discountService must be string or null`
    );
  }
}

/**
 * Dock worker: burned by trust once, so hard to win over, but deeply loyal once
 * won. Moved by respect rather than profit.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const WEI_CHEN = {
  id: 'chen_barnards',
  system: 4, // Barnard's Star
  personality: {
    trust: NPC_PERSONALITY_VALUES.TRUST_LOW,
    greed: NPC_PERSONALITY_VALUES.GREED_LOW,
    loyalty: NPC_PERSONALITY_VALUES.LOYALTY_HIGH,
    morality: NPC_PERSONALITY_VALUES.MORALITY_MODERATE,
  },
  speechStyle: {
    greeting: 'casual',
    vocabulary: 'simple',
    quirk: 'drops articles', // "Ship needs fuel" instead of "The ship needs fuel"
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'tu',
  captainRegister: 'tu',
  discountService: 'docking',
};

/**
 * Loan shark, and the game's villain: he puts profit before any relationship,
 * and his place at Sol makes him unavoidable.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 */
export const MARCUS_COLE = {
  id: 'cole_sol',
  system: 0, // Sol
  personality: {
    trust: NPC_PERSONALITY_VALUES.TRUST_VERY_LOW,
    greed: NPC_PERSONALITY_VALUES.GREED_VERY_HIGH,
    loyalty: NPC_PERSONALITY_VALUES.LOYALTY_LOW,
    morality: NPC_PERSONALITY_VALUES.MORALITY_LOW,
  },
  speechStyle: {
    greeting: 'formal',
    vocabulary: 'educated',
    quirk: 'short clipped sentences', // "Payment. Due. Now."
  },
  initialRep: NPC_INITIAL_REPUTATION.COLD, // Starts cold due to player debt
  register: 'vous',
  captainRegister: 'vous',
  discountService: 'debt',
};

/**
 * Chaplain and medic: welcoming to everyone, whatever the player has done, so a
 * safe first taste of what an NPC friendship brings.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 */
export const FATHER_OKONKWO = {
  id: 'okonkwo_ross154',
  system: 11, // Ross 154
  personality: {
    trust: NPC_PERSONALITY_VALUES.TRUST_HIGH,
    greed: NPC_PERSONALITY_VALUES.GREED_NONE,
    loyalty: NPC_PERSONALITY_VALUES.LOYALTY_VERY_HIGH,
    morality: NPC_PERSONALITY_VALUES.MORALITY_VERY_HIGH,
  },
  speechStyle: {
    greeting: 'warm',
    vocabulary: 'educated',
    quirk: 'religious metaphors', // "May your journey be blessed with fair winds"
  },
  initialRep: NPC_INITIAL_REPUTATION.WARM,
  register: 'vous',
  captainRegister: 'vous',
  discountService: 'medical',
};

/**
 * Information broker: useful but morally gray, so the player must weigh her
 * services against supporting her business.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const WHISPER = {
  id: 'whisper_sirius',
  system: 7, // Sirius
  personality: {
    trust: 0.5,
    greed: 0.7,
    loyalty: 0.5,
    morality: 0.4,
  },
  speechStyle: {
    greeting: 'formal',
    vocabulary: 'educated',
    quirk: 'cryptic measured tones',
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'vous',
  captainRegister: 'vous',
  discountService: 'intel',
};

/**
 * Retired trader and the player's mentor: starts friendly enough to be an easy
 * first friend, and offers trading tips rather than a discount.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const CAPTAIN_VASQUEZ = {
  id: 'vasquez_epsilon',
  system: 13, // Epsilon Eridani
  personality: {
    trust: 0.6,
    greed: 0.3,
    loyalty: 0.7,
    morality: 0.7,
  },
  speechStyle: {
    greeting: 'warm',
    vocabulary: 'simple',
    quirk: 'trading stories',
  },
  initialRep: 5,
  register: 'tu',
  captainRegister: 'vous',
  discountService: null,
};

/**
 * Station administrator: values competence and proper procedure, and warms only
 * to a player who shows both.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const DR_SARAH_KIM = {
  id: 'kim_tau_ceti',
  system: 31, // Tau Ceti
  personality: {
    trust: 0.4,
    greed: 0.5,
    loyalty: 0.6,
    morality: 0.8,
  },
  speechStyle: {
    greeting: 'formal',
    vocabulary: 'technical',
    quirk: 'regulation citations',
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'vous',
  captainRegister: 'vous',
  discountService: 'docking',
};

/**
 * Mechanic: gruff but good-hearted, cares more for good work than money, and
 * bends rules for those who treat him well.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const RUSTY_RODRIGUEZ = {
  id: 'rodriguez_procyon',
  system: 19, // Procyon
  personality: {
    trust: 0.7,
    greed: 0.4,
    loyalty: 0.8,
    morality: 0.5,
  },
  speechStyle: {
    greeting: 'gruff',
    vocabulary: 'technical',
    quirk: 'ship personification',
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'tu',
  captainRegister: 'tu',
  discountService: 'repair',
};

/**
 * Trader, and the player's competitive peer: rival or ally depending on how the
 * player treats her, and won't cheat but will take an advantage.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const ZARA_OSMAN = {
  id: 'osman_luyten',
  system: 34, // Luyten's Star
  personality: {
    trust: 0.5,
    greed: 0.6,
    loyalty: 0.6,
    morality: 0.5,
  },
  speechStyle: {
    greeting: 'casual',
    vocabulary: 'slang',
    quirk: 'trading jargon',
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'tu',
  captainRegister: 'tu',
  discountService: 'trade',
};

/**
 * Station master: skeptical of new traders, and a strong ally of those who
 * prove their competence.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const STATION_MASTER_KOWALSKI = {
  id: 'kowalski_alpha_centauri',
  system: 1, // Alpha Centauri
  personality: {
    trust: 0.3,
    greed: 0.4,
    loyalty: 0.7,
    morality: 0.7,
  },
  speechStyle: {
    greeting: 'gruff',
    vocabulary: 'simple',
    quirk: 'no-nonsense direct',
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'vous',
  captainRegister: 'vous',
  discountService: 'docking',
};

/**
 * Gambler: respects bold players, but follows the odds rather than friends, so
 * an unreliable ally.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const LUCKY_LIU = {
  id: 'liu_wolf359',
  system: 5, // Wolf 359
  personality: {
    trust: 0.6,
    greed: 0.8,
    loyalty: 0.4,
    morality: 0.3,
  },
  speechStyle: {
    greeting: 'casual',
    vocabulary: 'slang',
    quirk: 'gambling metaphors',
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'tu',
  captainRegister: 'tu',
  discountService: null, // Gambler, not service provider
};

/**
 * Engineer, and the endgame quest NPC: driven by her research, guarded, and
 * absolutely loyal once won. The tanaka_intro narrative event reveals her.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const YUKI_TANAKA = {
  id: 'tanaka_barnards',
  system: 4, // Barnard's Star
  personality: {
    trust: 0.2,
    greed: 0.1,
    loyalty: 0.9,
    morality: 0.8,
  },
  speechStyle: {
    greeting: 'formal',
    vocabulary: 'technical',
    quirk: 'Precise, measured speech. Never wastes words.',
  },
  initialRep: NPC_INITIAL_REPUTATION.NEUTRAL,
  register: 'vous',
  captainRegister: 'vous',
  discountService: null,
  questId: 'tanaka',
  hidden: true,
  revealFlag: 'tanaka_met',
};

/**
 * Colony director, and Yuki Tanaka's sister. The post-credits scene reveals her,
 * to joke about the game being over.
 *
 * @type {import('@game/state/game-state').NPCDefinition}
 * @internal
 */
export const YUMI_TANAKA_POSTCREDITS = {
  id: 'yumi_delta_pavonis',
  system: ENDGAME_CONFIG.DELTA_PAVONIS_ID,
  personality: {
    trust: NPC_PERSONALITY_VALUES.TRUST_HIGH,
    greed: NPC_PERSONALITY_VALUES.GREED_NONE,
    loyalty: NPC_PERSONALITY_VALUES.LOYALTY_HIGH,
    morality: NPC_PERSONALITY_VALUES.MORALITY_MODERATE,
  },
  speechStyle: {
    greeting: 'casual',
    vocabulary: 'simple',
    quirk: 'Fourth-wall-breaking irreverence.',
  },
  initialRep: REPUTATION_BOUNDS.WARM_MIN,
  register: 'tu',
  captainRegister: 'vous',
  discountService: null,
  hidden: true,
  revealFlag: 'post_credits',
};

/**
 * How the NPC and the captain address each other: family say tu (familiar),
 * whoever said vous (formal) before.
 * @param {import('@game/state/game-state').NPCDefinition} npc
 * @param {number} rep - The captain's standing with the NPC
 * @returns {{ register: 'tu' | 'vous', captainRegister: 'tu' | 'vous' }}
 */
export function formsOfAddress(npc, rep) {
  const family = rep >= REPUTATION_BOUNDS.FAMILY_MIN;
  return {
    register: family ? 'tu' : npc.register,
    captainRegister: family ? 'tu' : npc.captainRegister,
  };
}

/**
 * The game knows only the NPCs listed here.
 *
 * @type {import('@game/state/game-state').NPCDefinition[]}
 */
export const ALL_NPCS = [
  WEI_CHEN,
  MARCUS_COLE,
  FATHER_OKONKWO,
  WHISPER,
  CAPTAIN_VASQUEZ,
  DR_SARAH_KIM,
  RUSTY_RODRIGUEZ,
  ZARA_OSMAN,
  STATION_MASTER_KOWALSKI,
  LUCKY_LIU,
  YUKI_TANAKA,
  YUMI_TANAKA_POSTCREDITS,
];

/**
 * @param {string} npcId
 * @returns {import('@game/state/game-state').NPCDefinition}
 * @throws {Error} If no NPC has that id
 */
export function getNPCData(npcId) {
  const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
  if (!npcData) {
    throw new Error(`Unknown NPC ID: ${npcId}`);
  }
  return npcData;
}
