import { describe, expect, it } from 'vitest';

import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { SAVE_KEY } from '@game/save-format.js';
import { LOCALES, setLocale } from '@i18n/index.js';

import { createRealGame, acceptJob } from '../test-utils.js';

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
  // The job a mission cargo stack belongs to
  /\.missionId$/,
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
      const next = Array.isArray(value)
        ? `${path}[]`
        : path
          ? `${path}.${k}`
          : k;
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
 * A session with every mission kind on the board, in an active slot and as a
 * failure notice; salvaged cargo; and an open encounter after a failed flee.
 * Earlier saves hold the full board, a Cole favor pending and then accepted,
 * and an open distress call.
 */
function sessionSaves(seed, seenTemplates) {
  const game = createRealGame({ seed });
  const board = game.refreshMissionBoard();
  const cargoRun = board.find((m) => m.missionCargo && !m.passenger);
  const passengerJob = board.find((m) => m.passenger);
  if (cargoRun) acceptJob(game, cargoRun);
  if (passengerJob) acceptJob(game, passengerJob);
  // Before the failure below bans this system's board
  const boardSave = saved(game);

  const favor = game.debtManager.generateFavorMission();
  seenTemplates.add(favor.templateId);
  game.state.player.finance.pendingFavor = { mission: favor, mandatory: false };
  const pendingSave = saved(game);
  game.debtManager.acceptFavor();
  const activeSave = saved(game);

  // Past the first job's deadline, so its failure notice is pending
  const [first] = game.getActiveMissions();
  game.updateTime(
    game.getPlayer().daysElapsed + first.requirements.deadline + 1
  );
  game.checkMissionDeadlines();
  game.startEncounter({
    type: 'distress_call',
    encounter: game.distressManager.buildDistressCall(),
  });
  const distressSave = saved(game);
  game.chooseEncounterOption('loot');

  game.startEncounter(PIRATE);
  const fled = game.chooseEncounterOption('flee');
  return {
    saves: [boardSave, pendingSave, activeSave, distressSave, saved(game)],
    fleeFailed: fled.kind === 'continued',
  };
}

/** Which kind of job a saved active mission is */
const kindOf = (mission) =>
  mission.source === 'cole'
    ? 'cole'
    : mission.passenger
      ? 'passenger'
      : 'cargo';

describe('a save', () => {
  it('holds no display text', () => {
    const seen = new Set();
    const offenders = new Set();
    const activeKinds = new Set();
    let pendingFavors = 0;
    let fleeFailed = false;
    for (const seed of SEEDS) {
      const result = sessionSaves(seed, seen);
      fleeFailed ||= result.fleeFailed;
      for (const save of result.saves) {
        for (const m of save.missions.active) activeKinds.add(kindOf(m));
        if (save.player.finance.pendingFavor) pendingFavors++;
        for (const path of strings(save)) {
          if (!ALLOWED.some((re) => re.test(path))) offenders.add(path);
        }
      }
    }
    expect(seen).toEqual(new Set(COLE_FAVOR_MISSIONS.map((m) => m.id)));
    // Not per seed: some boards offer no passenger job
    expect(activeKinds).toEqual(new Set(['cargo', 'passenger', 'cole']));
    expect(pendingFavors).toBe(SEEDS.length);
    expect(fleeFailed).toBe(true);
    expect([...offenders].sort()).toEqual([]);
  });

  // Guards text a later change sends through t() and then saves
  it('is the same in every language', () => {
    const save = (lang) => {
      setLocale(lang);
      const saves = sessionSaves(SEEDS[0], new Set()).saves;
      for (const s of saves) delete s.meta.timestamp;
      return saves;
    };
    const english = save('en');
    for (const lang of Object.keys(LOCALES)) {
      expect(save(lang), lang).toEqual(english);
    }
  });
});
