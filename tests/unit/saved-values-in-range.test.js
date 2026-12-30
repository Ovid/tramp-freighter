import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { STAR_DATA } from '@game/data/star-data.js';
import { MAX_SAVED_DAY } from '@game/save-format.js';
import { checkSave } from '@game/state/save-structure.js';
import { gameDayToDate } from '@game/utils/date-utils.js';

import { createRealGame } from '../test-utils.js';

const ENCOUNTERS = {
  pirate: { systemId: 0, threatLevel: 'strong', demandPercent: 20 },
  inspection: { systemId: 0, severity: 'thorough' },
  mechanical_failure: {
    type: 'hull_breach',
    systemId: 0,
    severity: 40,
    luckyNegated: false,
  },
  distress_call: { type: 'civilian_distress', options: ['respond', 'ignore'] },
};

let state;
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  state = JSON.parse(JSON.stringify(createRealGame().state));
});
afterEach(() => vi.restoreAllMocks());

const loads = () => checkSave(structuredClone(state), STAR_DATA).valid;
const open = (type, fields) => {
  state.world.openEncounter = {
    encounter: { type, encounter: { id: 'e', type, ...fields } },
    phase: 'initial',
    escalated: false,
  };
};

it.each(Object.keys(ENCOUNTERS))('loads during a %s', (type) => {
  open(type, ENCOUNTERS[type]);
  expect(loads()).toBe(true);
});

it.each(
  Object.entries(ENCOUNTERS).flatMap(([type, fields]) =>
    Object.keys(fields).map((field) => [type, field])
  )
)('refuses a %s with an unknown %s', (type, field) => {
  for (const value of [{}, 'x', null]) {
    if (field === 'type' && type === 'distress_call' && value === 'x') continue;
    open(type, { ...ENCOUNTERS[type], [field]: value });
    expect(loads(), JSON.stringify(value)).toBe(false);
  }
});

// ['pirate'] reads as 'pirate' wherever it is turned into a string, but equals
// it nowhere, so no panel would open
it.each([
  ['pirate', 'threatLevel'],
  ['mechanical_failure', 'type'],
])('refuses a %s whose %s is in a list', (type, field) => {
  open(type, { ...ENCOUNTERS[type], [field]: [ENCOUNTERS[type][field]] });
  expect(loads()).toBe(false);
});

it.each(Object.keys(ENCOUNTERS))(
  'refuses a %s whose kind is in a list',
  (type) => {
    open(type, ENCOUNTERS[type]);
    state.world.openEncounter.encounter.type = [type];
    expect(loads()).toBe(false);
  }
);

it('loads a day up to the last one it can date', () => {
  state.player.daysElapsed = MAX_SAVED_DAY;
  expect(loads()).toBe(true);
  expect(gameDayToDate(MAX_SAVED_DAY)).toMatch(/^\d{4,}-\d\d-\d\d$/);
  state.player.daysElapsed = MAX_SAVED_DAY + 1;
  expect(loads()).toBe(false);
});
