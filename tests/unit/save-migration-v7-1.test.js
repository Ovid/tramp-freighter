import { describe, expect, it } from 'vitest';

import { passengerName } from '@game/mission-text.js';
import { SAVE_KEY } from '@game/save-format.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

/** A 7.0.0 save's passenger job: its name was saved as text */
const passengerJob = (id, name) => ({
  id,
  type: 'passenger',
  requirements: { destination: 0, deadline: 7, cargoSpace: 2 },
  destination: { systemId: 0 },
  deadlineDay: 30,
  rewards: { credits: 800, faction: { civilians: 5 } },
  passenger: {
    name,
    type: 'scientist',
    satisfaction: 50,
    satisfactionWeights: { speed: 0.5 },
    line: 0,
  },
});

/** Loads a 7.0.0 save with these missions, and returns what it became */
function loadMissions(missions) {
  const game = createRealGame();
  game.saveGame();
  const save = JSON.parse(localStorage.getItem(SAVE_KEY));
  save.meta.version = '7.0.0';
  Object.assign(save.missions, missions);
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  const state = game.loadGame();
  expect(state).not.toBeNull();
  return state.missions;
}

describe('a 7.0.0 save', () => {
  it('has its passengers named in Chinese wherever a job is kept', () => {
    const { active, board, pendingFailureNotices } = loadMissions({
      active: [passengerJob('passenger_1_1', 'Jun Tanaka')],
      board: [passengerJob('passenger_1_2', 'Ava Amir')],
      pendingFailureNotices: [passengerJob('passenger_1_3', 'Leo Chen')],
    });
    setLocale('zh-Hans');
    expect(
      [...active, ...board, ...pendingFailureNotices].map(passengerName)
    ).toEqual(['田中纯', '艾娃·阿米尔', '利奥·陈']);
    expect(active[0].passenger).not.toHaveProperty('name');
  });

  it.each(['Ada Okafor', 'Ava Lovelace', 'Ava Amir Reyes', 'Ava', ''])(
    'keeps the name "%s", which is not made of two known names',
    (name) => {
      const { active } = loadMissions({
        active: [passengerJob('passenger_1_1', name)],
      });
      expect(active[0].passenger).toMatchObject({ name });
      expect(active[0].passenger).not.toHaveProperty('firstName');
      expect(passengerName(active[0])).toBe(name);
    }
  );
});
