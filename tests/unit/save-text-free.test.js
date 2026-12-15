import { describe, expect, it } from 'vitest';

import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { SAVE_KEY } from '@game/save-format.js';

import { createRealGame } from '../test-utils.js';

/**
 * A save holds ids and parameters, never text meant for the player: text is
 * built when shown, in the language the player has then. This lock finds
 * saved text even where it never went through t().
 */

/** String fields a save may hold: ids, types and names, never prose */
const ALLOWED = [
  /^meta\.(version|seed)$/,
  /^ship\.name$/,
  /\.id$/,
  /\.type$/,
  /\.templateId$/,
  /\.source$/,
  /\.giver$/,
  /\.passenger\.name$/,
  // Good ids, on cargo and on a mission's cargo
  /\.good$/,
  // Quirk ids
  /^ship\.quirks\[\]$/,
  // Ids of failed missions
  /^missions\.failed\[\]$/,
  // An open encounter's step, threat and option ids
  /^world\.openEncounter\.phase$/,
  /^world\.openEncounter\.encounter\.encounter\.threatLevel$/,
  /^world\.openEncounter\.encounter\.encounter\.options\[\]$/,
  // extend only with an id- or name-shaped field, never text. Never
  // buySystemName: it holds English star names and 'Salvaged'
];

const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

// Enough seeds that every Cole favor template comes up
const SEEDS = Array.from({ length: 12 }, (_, i) => `save-text-${i}`);

/** Paths of every string in a save, with array indexes as [] */
function strings(value, path = '', out = []) {
  if (typeof value === 'string') out.push(path);
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      const next = Array.isArray(value) ? `${path}[]` : path ? `${path}.${k}` : k;
      strings(v, next, out);
    }
  }
  return out;
}

const saved = (game) => {
  game.saveGame();
  return JSON.parse(localStorage.getItem(SAVE_KEY));
};

/**
 * A session with every mission kind on the board, in an active slot, as a
 * pending Cole favor and as a failure notice; salvaged cargo; and an open
 * encounter after a failed flee. A second save holds an open distress call.
 */
function sessionSaves(seed, seenTemplates) {
  const game = createRealGame({ seed });
  const board = game.refreshMissionBoard();
  const cargoRun = board.find((m) => m.missionCargo && !m.passenger);
  const passengerJob = board.find((m) => m.passenger);
  if (cargoRun) game.acceptMission(cargoRun);
  if (passengerJob) game.acceptMission(passengerJob);

  const favor = game.debtManager.generateFavorMission();
  seenTemplates.add(favor.templateId);
  game.state.player.finance.pendingFavor = { mission: favor, mandatory: false };

  // Past the first job's deadline, so its failure notice is pending
  const [first] = game.getActiveMissions();
  game.updateTime(game.getPlayer().daysElapsed + first.requirements.deadline + 1);
  game.checkMissionDeadlines();
  // The board refilled for the new day, with each kind on it again
  game.refreshMissionBoard();

  game.startEncounter({
    type: 'distress_call',
    encounter: game.distressManager.buildDistressCall(),
  });
  const distressSave = saved(game);
  game.chooseEncounterOption('loot');

  game.startEncounter(PIRATE);
  const fled = game.chooseEncounterOption('flee');
  return { session: saved(game), distressSave, fleeFailed: fled.kind === 'continued' };
}

describe('a save', () => {
  // Red until missions, notices, cargo and encounters store ids, not text
  // (docs/plans/2026-12-15-i18n-plan.md, Phase 2)
  it.fails('holds no display text', () => {
    const seen = new Set();
    const offenders = new Set();
    let fleeFailed = false;
    for (const seed of SEEDS) {
      const result = sessionSaves(seed, seen);
      fleeFailed ||= result.fleeFailed;
      for (const save of [result.session, result.distressSave]) {
        for (const path of strings(save)) {
          if (!ALLOWED.some((re) => re.test(path))) offenders.add(path);
        }
      }
    }
    expect(seen).toEqual(new Set(COLE_FAVOR_MISSIONS.map((m) => m.id)));
    expect(fleeFailed).toBe(true);
    expect([...offenders].sort()).toEqual([]);
  });
});
