/**
 * @fileoverview The danger encounters as event definitions: when each may
 * fire, and which goes first. GameCoordinator registers them with the event
 * engine, and the encounters' own managers play them out.
 */

import { NARRATIVE_EVENT_CONFIG } from '@game/constants/narrative.js';

const {
  DANGER_PRIORITY_PIRATE,
  DANGER_PRIORITY_INSPECTION,
  DANGER_PRIORITY_MECHANICAL,
  DANGER_PRIORITY_DISTRESS,
} = NARRATIVE_EVENT_CONFIG;

/**
 * A string `chance` is a key that EncounterTriggerManager fills in on each
 * jump. DangerManager works out the pirate and inspection odds. Mechanical
 * failure and distress are rolled first by their own managers, so their
 * chance is certain or impossible.
 *
 * @type {import('@game/state/game-state').EventDefinition[]}
 */
export const DANGER_EVENTS = [
  {
    id: 'danger_pirate',
    type: 'jump',
    category: 'danger',
    trigger: { system: null, condition: null, chance: 'pirate_chance' },
    once: false,
    cooldown: 0,
    priority: DANGER_PRIORITY_PIRATE,
    encounter: { generator: 'pirate' },
  },
  {
    id: 'danger_inspection',
    type: 'jump',
    category: 'danger',
    trigger: { system: null, condition: null, chance: 'inspection_chance' },
    once: false,
    cooldown: 0,
    priority: DANGER_PRIORITY_INSPECTION,
    encounter: { generator: 'inspection' },
  },
  {
    id: 'danger_mechanical',
    type: 'jump',
    category: 'danger',
    trigger: { system: null, condition: null, chance: 'mechanical_chance' },
    once: false,
    cooldown: 0,
    priority: DANGER_PRIORITY_MECHANICAL,
    encounter: { generator: 'mechanical_failure' },
  },
  {
    id: 'danger_distress',
    type: 'jump',
    category: 'danger',
    trigger: { system: null, condition: null, chance: 'distress_chance' },
    once: false,
    cooldown: 0,
    priority: DANGER_PRIORITY_DISTRESS,
    encounter: { generator: 'distress_call' },
  },
];
