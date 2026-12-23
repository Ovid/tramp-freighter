import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { acceptJob } from '../test-utils.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { createDefaultMissionState } from '@game/state/state-defaults.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { ALL_QUESTS } from '@game/data/quest-definitions.js';
import { SAVE_KEY, SAVE_FORMAT_VERSION } from '@game/save-format.js';
import { DEFAULT_PREFERENCES, SOL_SYSTEM_ID } from '@game/constants/game.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';

// Pins which saves a real player can have on disk and what they load as, so
// stricter checks on load can be added without turning any of them away.

const BORROW_AMOUNT = 1000;
const BUY_QTY = 1;
const ROTATION_SPEED = 12;
const PLAYED_DAY = 7;
const QUEST_ID = 'tanaka';
const ACHIEVEMENT_ID = 'survival_1';

const ROUND_TRIP_SECTIONS = [
  'missions',
  'quests',
  'stats',
  'achievements',
  'preferences',
];

function newGame() {
  return new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
}

function freshSave() {
  const game = newGame();
  game.initNewGame();
  return structuredClone(game.state);
}

function loadFromDisk(save) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  const game = newGame();
  const loaded = game.loadGame();
  return { game, loaded };
}

describe('save loading compatibility', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('a save from a played game round-trips every subsystem through localStorage', async () => {
    const game = newGame();
    game.initNewGame();
    const nav = new NavigationSystem(STAR_DATA, WORMHOLE_DATA);
    const dest = nav.getConnectedSystems(SOL_SYSTEM_ID)[0];
    expect((await game.executeJump(dest)).success).toBe(true);
    if (game.getOpenEncounter()) game.abandonEncounter();
    game.dock();
    expect(game.buyGood('grain', BUY_QTY).success).toBe(true);
    const board = game.refreshMissionBoard();
    const mission = board.find((m) => m.type !== 'passenger') || board[0];
    expect(acceptJob(game, mission).success).toBe(true);
    game.setPreference('jumpWarningsEnabled', false);
    game.setPreference('autoRotationSpeed', ROTATION_SPEED);
    game.borrowFromCole(BORROW_AMOUNT);
    // Meets stage 1's requirements, so the save holds a started quest
    game.npcManager.ensureNPCState('tanaka_barnards').rep =
      ENDGAME_CONFIG.STAGE_1_REP;
    game.state.ship.engine = ENDGAME_CONFIG.STAGE_1_ENGINE;
    expect(game.advanceQuest(QUEST_ID).success).toBe(true);
    game.saveGame();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    expect(saved.player.finance.lastBorrowDay).toEqual(expect.any(Number));
    expect(saved.missions.active).toHaveLength(1);

    const game2 = newGame();
    const loaded = game2.loadGame();

    expect(game2.getLoadError()).toBeNull();
    expect(loaded).not.toBeNull();
    for (const section of ROUND_TRIP_SECTIONS) {
      expect(loaded[section]).toEqual(saved[section]);
    }
    expect(loaded.player.finance).toEqual(saved.player.finance);
    expect(loaded.player.currentSystem).toBe(dest);
    expect(loaded.player.debt).toBe(saved.player.debt);
  });

  const SECTION_DEFAULTS = {
    missions: createDefaultMissionState(),
    stats: {
      creditsEarned: 0,
      jumpsCompleted: 0,
      cargoHauled: 0,
      charitableActs: 0,
    },
    achievements: {},
    preferences: { ...DEFAULT_PREFERENCES },
  };

  it.each(Object.entries(SECTION_DEFAULTS))(
    'a current-version save without a %s section gets the default %s',
    (section, expected) => {
      const save = freshSave();
      delete save[section];

      const { game, loaded } = loadFromDisk(save);

      expect(game.getLoadError()).toBeNull();
      expect(loaded[section]).toEqual(expected);
    }
  );

  // Loading fills in a not-started (stage 0) entry for a quest, so an empty
  // quests section loads as "no quest started", not as {}.
  it('a current-version save without a quests section has no quest started', () => {
    const save = freshSave();
    delete save.quests;

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    for (const quest of ALL_QUESTS) {
      expect(game.getQuestStage(quest.id)).toBe(0);
    }
    expect(Object.keys(loaded.quests).sort()).toEqual(
      ALL_QUESTS.map((quest) => quest.id).sort()
    );
    for (const quest of Object.values(loaded.quests)) {
      expect(quest.stage).toBe(0);
    }
  });

  it('missions with active, completed, failed and board entries load intact', () => {
    const game = newGame();
    game.initNewGame();
    game.dock();
    const board = game.refreshMissionBoard();
    expect(acceptJob(game, board[0]).success).toBe(true);
    const save = structuredClone(game.state);
    save.missions.completed = ['mission_done_1'];
    save.missions.failed = ['mission_failed_1'];
    save.missions.completionHistory = [{ from: 0, to: 1, day: 2 }];
    save.missions.pendingFailureNotices = [
      {
        id: 'mission_failed_1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 0 },
        bannedFrom: 0,
        fee: 50,
      },
    ];
    expect(save.missions.board.length).toBeGreaterThan(0);

    const { game: game2, loaded } = loadFromDisk(save);

    expect(game2.getLoadError()).toBeNull();
    expect(loaded.missions).toEqual(save.missions);
  });

  it('a quest in progress with stage data loads intact', () => {
    const save = freshSave();
    save.quests = {
      [QUEST_ID]: {
        stage: 2,
        data: {
          jumpsCompleted: 3,
          exoticMaterials: 1,
          _rewardsClaimedStage: 1,
        },
        startedDay: 4,
        completedDay: null,
      },
    };

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    expect(loaded.quests).toEqual(save.quests);
    expect(game.getQuestStage(QUEST_ID)).toBe(2);
  });

  it('stats with non-zero counters and an unlocked achievement load intact', () => {
    const save = freshSave();
    save.player.daysElapsed = PLAYED_DAY;
    save.stats = {
      creditsEarned: 1234,
      jumpsCompleted: 11,
      cargoHauled: 56,
      charitableActs: 2,
    };
    save.achievements = {
      [ACHIEVEMENT_ID]: { unlocked: true, unlockedOnDay: 5 },
    };

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    expect(loaded.stats).toEqual(save.stats);
    expect(loaded.achievements[ACHIEVEMENT_ID]).toEqual({
      unlocked: true,
      unlockedOnDay: 5,
    });
  });

  it('preferences with both keys set load intact', () => {
    const save = freshSave();
    save.preferences = {
      jumpWarningsEnabled: false,
      autoRotationSpeed: ROTATION_SPEED,
    };

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    // Keys the save lacks are filled from the defaults
    expect(loaded.preferences).toEqual({
      ...save.preferences,
      restrictedExplained: false,
      regionsVisible: true,
      tutorialStep: null,
    });
    expect(game.getPreference('autoRotationSpeed')).toBe(ROTATION_SPEED);
  });

  it('a tutorial step survives the round trip', () => {
    const save = freshSave();
    save.preferences.tutorialStep = 'buy';

    const { game } = loadFromDisk(save);

    expect(game.getPreference('tutorialStep')).toBe('buy');
  });

  // A hint isn't worth refusing a save over
  it('a tutorial step this version does not know loads as null', () => {
    const save = freshSave();
    save.preferences.tutorialStep = 'no_such_step';

    const { game } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    expect(game.getPreference('tutorialStep')).toBeNull();
  });

  it('player finance with a lastBorrowDay set loads intact', () => {
    const save = freshSave();
    save.player.finance.lastBorrowDay = 3;
    save.player.finance.totalBorrowed = BORROW_AMOUNT;

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    expect(loaded.player.finance).toEqual(save.player.finance);
  });

  it('a save from before finance gets the starting record when it loads', () => {
    const save = freshSave();
    const startingFinance = save.player.finance;
    save.player.daysElapsed = PLAYED_DAY;
    delete save.player.finance;

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    expect(loaded.player.finance).toEqual({
      ...startingFinance,
      nextCheckpoint: PLAYED_DAY + startingFinance.nextCheckpoint,
    });
  });

  it('player finance without lastBorrowDay gets a null lastBorrowDay', () => {
    const save = freshSave();
    delete save.player.finance.lastBorrowDay;

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    expect(loaded.player.finance).toEqual({
      ...save.player.finance,
      lastBorrowDay: null,
    });
  });

  it.each([SOL_SYSTEM_ID, 4])(
    'a v1.0.0 save at system %i migrates to the current version and loads',
    (systemId) => {
      const v1Save = {
        player: {
          credits: 1000,
          debt: 5000,
          currentSystem: systemId,
          daysElapsed: 10,
        },
        ship: {
          name: 'Serendipity',
          fuel: 75,
          cargoCapacity: 50,
          cargo: [{ good: 'grain', qty: 10, purchasePrice: 10 }],
        },
        world: { visitedSystems: [SOL_SYSTEM_ID, systemId] },
        meta: { version: '1.0.0', timestamp: 0 },
      };

      const { game, loaded } = loadFromDisk(v1Save);

      expect(game.getLoadError()).toBeNull();
      expect(loaded).not.toBeNull();
      expect(loaded.meta.version).toBe(SAVE_FORMAT_VERSION);
      expect(loaded.player.currentSystem).toBe(systemId);
      expect(loaded.missions).toEqual(createDefaultMissionState());
      for (const quest of ALL_QUESTS) {
        expect(game.getQuestStage(quest.id)).toBe(0);
      }
      expect(loaded.preferences).toEqual({ ...DEFAULT_PREFERENCES });
    }
  );

  // The steps before 4.0.0 only fill defaults, which addStateDefaults fills on
  // every load anyway. If one of them starts doing real work, this fails.
  it.each(['1.0.0', '2.0.0', '2.1.0'])(
    'a %s save loads the same as that save stamped 4.0.0',
    (version) => {
      const oldSave = {
        player: {
          credits: 1000,
          debt: 5000,
          currentSystem: 4,
          daysElapsed: 10,
        },
        ship: {
          name: 'Serendipity',
          fuel: 75,
          cargoCapacity: 50,
          cargo: [
            { good: 'grain', qty: 10, purchasePrice: 10, purchaseSystem: 0 },
            { good: 'ore', qty: 5, buyPrice: 20 },
          ],
          quirks: ['not_a_quirk'],
          upgrades: ['not_an_upgrade'],
        },
        world: { visitedSystems: [SOL_SYSTEM_ID, 4] },
        meta: { version, timestamp: 0 },
      };
      const asV4 = structuredClone(oldSave);
      asV4.meta.version = '4.0.0';

      const migrated = loadFromDisk(oldSave).loaded;
      const skipped = loadFromDisk(asV4).loaded;

      expect(migrated).not.toBeNull();
      expect(migrated).toEqual(skipped);
    }
  );

  // The old pre-4.0.0 steps ran before validation and replaced an empty
  // section with its default, so such a save loaded rather than being refused
  it.each(['1.0.0', '2.0.0', '2.1.0'])(
    'a %s save with null sections loads like one without them',
    (version) => {
      const withoutSections = {
        player: {
          credits: 1000,
          debt: 5000,
          currentSystem: 4,
          daysElapsed: 10,
        },
        ship: {
          name: 'Serendipity',
          fuel: 75,
          cargoCapacity: 50,
          cargo: [],
        },
        world: { visitedSystems: [SOL_SYSTEM_ID, 4] },
        meta: { version, timestamp: 0 },
      };
      const withNulls = structuredClone(withoutSections);
      withNulls.player.factions = null;
      withNulls.ship.quirks = null;
      withNulls.ship.upgrades = null;
      withNulls.ship.hiddenCargo = null;
      withNulls.world.activeEvents = null;
      withNulls.npcs = null;
      withNulls.dialogue = null;

      const { game, loaded } = loadFromDisk(withNulls);

      expect(game.getLoadError()).toBeNull();
      expect(loaded).toEqual(loadFromDisk(withoutSections).loaded);
    }
  );

  it('every real star id is accepted as the current system', () => {
    const base = freshSave();
    const ids = STAR_DATA.map((s) => s.id);
    expect(ids).toContain(SOL_SYSTEM_ID);

    for (const id of ids) {
      const save = structuredClone(base);
      save.player.currentSystem = id;

      const { game, loaded } = loadFromDisk(save);

      expect(game.getLoadError(), `star id ${id}`).toBeNull();
      expect(loaded?.player.currentSystem, `star id ${id}`).toBe(id);
    }
  });
});
