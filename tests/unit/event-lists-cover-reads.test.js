import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, it, expect, vi, afterEach } from 'vitest';
import { EVENT_NAMES } from '@game/event-names.js';
import { EVENT_STATE_MAP } from '@game/state/event-state-map.js';
import { ACHIEVEMENT_PROGRESS_EVENTS } from '@game/state/managers/achievements.js';
import { COMBAT_DISPLAY_EVENTS } from '@game/state/managers/combat.js';
import { ENCOUNTER_RISK_EVENTS } from '@game/state/managers/danger.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { CURRENT_NARRATIVE_EVENTS } from '@game/state/managers/event-engine.js';
import { ACTIVE_EVENT_DISPLAY_EVENTS } from '@game/state/managers/events.js';
import { INFO_BROKER_DISPLAY_EVENTS } from '@game/state/managers/info-broker.js';
import { INSPECTION_CHOICE_EVENTS } from '@game/state/managers/inspection.js';
import {
  ABANDON_PREVIEW_EVENTS,
  MISSION_BOARD_EVENTS,
} from '@game/state/managers/mission.js';
import {
  JUMPING_EVENTS,
  PREVIEW_JUMP_EVENTS,
} from '@game/state/managers/navigation.js';
import { NEGOTIATION_ODDS_EVENTS } from '@game/state/managers/negotiation.js';
import { NPC_DISPLAY_EVENTS } from '@game/state/managers/npc.js';
import { TAKEN_COSTS_EVENTS } from '@game/state/managers/outcome.js';
import { TANAKA_MISSION_DISPLAY_EVENTS } from '@game/state/managers/tanaka.js';
import { REFUEL_DISPLAY_EVENTS } from '@game/state/managers/refuel.js';
import { REPAIR_DISPLAY_EVENTS } from '@game/state/managers/repair.js';
import { STATS_SNAPSHOT_EVENTS } from '@game/state/managers/state.js';
import { TRADE_DISPLAY_EVENTS } from '@game/state/managers/trading.js';
import { createRealGame, acceptJob } from '../test-utils.js';

/**
 * Each *_EVENTS list must name an event for every piece of state its getters
 * read, or a panel showing the getter goes stale. The re-render test in
 * facade-getter-event-lists.test.jsx proves a listed event works; this one
 * finds a read no listed event covers.
 */

// State that changes with an event besides what its extractor reads, if it
// has one: JUMP_COMPLETED carries its own data, prices are set on arrival,
// and the market moves with a trade and recovers before the day's event
const SIGNALS = {
  [EVENT_NAMES.JUMP_COMPLETED]: [
    'stats.jumpsCompleted',
    'world.visitedSystems',
  ],
  [EVENT_NAMES.LOCATION_CHANGED]: ['world.currentSystemPrices'],
  [EVENT_NAMES.CARGO_CHANGED]: ['world.marketConditions'],
  [EVENT_NAMES.TIME_CHANGED]: ['world.marketConditions'],
};

// State with no event, and why a getter may read it anyway
const NO_EVENT = {
  'stats.creditsEarned': 'changes only in trade; the stats screen remounts',
  'stats.creditsWithheld': 'changes only in trade; the stats screen remounts',
  'stats.cargoHauled': 'changes only in trade; the stats screen remounts',
  'stats.charitableActs':
    'changes only in an encounter; the stats screen remounts',
  'world.dangerFlags': 'changes only in an encounter; its readers remount',
  'world.narrativeEvents.flags':
    'set on arrival or in dialogue, never while a station panel is open',
  'meta.seed': 'fixed for the whole game',
};

/** Records every state path read through the returned view */
function track(root, reads) {
  const wrap = (obj, path) =>
    new Proxy(obj, {
      get(target, key, receiver) {
        const value = Reflect.get(target, key, receiver);
        if (typeof key !== 'string' || typeof value === 'function') {
          return value;
        }
        const at = path ? `${path}.${key}` : key;
        reads.add(at);
        return value && typeof value === 'object' ? wrap(value, at) : value;
      },
    });
  return wrap(root, '');
}

/** The deepest paths `read` reaches in the game's state */
function readsOf(game, read) {
  const reads = new Set();
  const live = game.state;
  game.state = track(live, reads);
  try {
    read(game);
  } finally {
    game.state = live;
  }
  return leaves(reads);
}

/**
 * Drops the paths passed through on the way down, which would otherwise
 * cover every path below them
 *
 * @param {Set<string>} reads
 */
function leaves(reads) {
  const all = [...reads];
  return all.filter((p) => !all.some((q) => q.startsWith(`${p}.`)));
}

/** @param {readonly string[]} list */
function coveredBy(game, list) {
  return list.flatMap((event) => {
    const reads = new Set(SIGNALS[event] ?? []);
    EVENT_STATE_MAP[event]?.(track(game.state, reads));
    return leaves(reads);
  });
}

const under = (path, prefixes) =>
  prefixes.some((p) => path === p || path.startsWith(`${p}.`));

const SOL = 0;
const SIRIUS = 7;
const WHISPER = 'whisper_sirius';
// Electronics are restricted at Sol, and a fence deals with outlaw standing
// this high, so the quote reads everything it can
const FENCE_STANDING = 50;
const FENCED_STACK = {
  good: 'electronics',
  qty: 1,
  buyPrice: 1,
  buySystem: SIRIUS,
  buyDate: 0,
};

function gameForCheck() {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const game = createRealGame({ seed: 'event-lists-cover-reads' });
  game.refreshMissionBoard();
  return game;
}

/** Each list, with a call to each getter it serves */
const LISTS = {
  ACHIEVEMENT_PROGRESS_EVENTS: [
    ACHIEVEMENT_PROGRESS_EVENTS,
    (g) => g.getAchievementProgress(),
  ],
  STATS_SNAPSHOT_EVENTS: [STATS_SNAPSHOT_EVENTS, (g) => g.getStatsSnapshot()],
  COMBAT_DISPLAY_EVENTS: [
    COMBAT_DISPLAY_EVENTS,
    (g) => {
      g.getCombatOdds({ threatLevel: 'moderate' });
      g.getCombatHullDamage();
      g.validateCombatChoice('evasive');
    },
  ],
  ENCOUNTER_RISK_EVENTS: [
    ENCOUNTER_RISK_EVENTS,
    (g) => {
      g.startEncounter({
        type: 'pirate',
        encounter: { type: 'pirate', systemId: 0, threatLevel: 'moderate' },
      });
      g.getChoiceRisks();
      g.dangerManager.setEncounterPhase('combat');
      g.getChoiceRisks();
    },
  ],
  NEGOTIATION_ODDS_EVENTS: [
    NEGOTIATION_ODDS_EVENTS,
    (g) => g.getNegotiationOdds(),
  ],
  INSPECTION_CHOICE_EVENTS: [
    INSPECTION_CHOICE_EVENTS,
    (g) => {
      g.validateInspectionChoice('bribe');
      g.getHiddenCargoDiscoveryChance(SOL);
      g.getInspectionFleeChance();
    },
  ],
  INFO_BROKER_DISPLAY_EVENTS: [
    INFO_BROKER_DISPLAY_EVENTS,
    (g) => {
      const target = g.getConnectedSystems(SOL)[0];
      g.getIntelligenceCost(target);
      g.validateIntelligencePurchase(target);
      g.getRumorCost();
      g.listAvailableIntelligence();
    },
  ],
  NPC_DISPLAY_EVENTS: [
    NPC_DISPLAY_EVENTS,
    (g) => {
      g.getNPCRep(WHISPER);
      g.getNPCsHere();
      g.getBestServiceDiscount('trade');
    },
  ],
  MISSION_BOARD_EVENTS: [
    MISSION_BOARD_EVENTS,
    (g) => {
      g.validateAcceptMission(g.state.missions.board[0].id);
      g.getBoardBanDaysRemaining();
    },
  ],
  ABANDON_PREVIEW_EVENTS: [
    ABANDON_PREVIEW_EVENTS,
    (g) => g.previewAbandonMission(g.state.missions.active[0].id),
    (g) => acceptJob(g, g.state.missions.board[0]),
  ],
  COLE_FAVOR_PREVIEW_EVENTS: [
    COLE_FAVOR_PREVIEW_EVENTS,
    (g) => g.previewColeFavorFailure(true),
  ],
  ACTIVE_EVENT_DISPLAY_EVENTS: [
    ACTIVE_EVENT_DISPLAY_EVENTS,
    (g) => g.getActiveEventForSystem(SOL),
  ],
  // isJumping reads the coordinator's own flag, not game state
  JUMPING_EVENTS: [JUMPING_EVENTS, (g) => g.isJumping()],
  PREVIEW_JUMP_EVENTS: [
    PREVIEW_JUMP_EVENTS,
    (g) => g.previewJump(g.getConnectedSystems(SOL)[0]),
  ],
  REPAIR_DISPLAY_EVENTS: [
    REPAIR_DISPLAY_EVENTS,
    (g) => {
      g.getRepairAllCost();
      g.validateRepair('hull', 1);
      g.validateRepairAll();
      g.canGetFreeRepair(WHISPER);
    },
  ],
  TRADE_DISPLAY_EVENTS: [
    TRADE_DISPLAY_EVENTS,
    (g) => {
      g.getCurrentSystemPrices();
      g.getMaxBuyQuantity('grain');
      g.validateBuy('grain', 1);
      g.validateSell(0, 1);
      g.getStackSalePrice(FENCED_STACK);
      // A null quote returns before the fence's own reads
      expect(g.getFenceQuote(0, 1)).not.toBeNull();
      g.getCargoUsed();
      g.getCargoRemaining();
      g.getHiddenCargoCapacity();
      g.getHiddenCargoRemaining();
      g.validateMoveToHidden(0, 1);
      g.validateMoveToRegular(0, 1);
    },
    (g) => {
      g.state.player.factions.outlaws = FENCE_STANDING;
      g.updateCargo([FENCED_STACK]);
      g.updateHiddenCargo([{ ...FENCED_STACK }]);
    },
  ],
  TAKEN_COSTS_EVENTS: [
    TAKEN_COSTS_EVENTS,
    (g) => g.previewTakenCosts({ fuel: 5, hull: 5, credits: 5 }),
  ],
  REFUEL_DISPLAY_EVENTS: [
    REFUEL_DISPLAY_EVENTS,
    (g) => {
      g.getMaxRefuel();
      g.validateRefuel(5);
    },
  ],
  TANAKA_MISSION_DISPLAY_EVENTS: [
    TANAKA_MISSION_DISPLAY_EVENTS,
    (g) => g.getTanakaMissionDisplay(),
  ],
  CURRENT_NARRATIVE_EVENTS: [
    CURRENT_NARRATIVE_EVENTS,
    (g) => g.getCurrentNarrative(),
  ],
};

afterEach(() => vi.restoreAllMocks());

describe('each event list covers the state its getters read', () => {
  it.each(Object.entries(LISTS))('%s', (name, [list, read, prepare]) => {
    const game = gameForCheck();
    prepare?.(game);
    const covered = coveredBy(game, list);

    const missing = readsOf(game, read).filter(
      (path) => !under(path, covered) && !under(path, Object.keys(NO_EVENT))
    );

    expect(missing).toEqual([]);
  });
});

describe('every event list is checked', () => {
  it('names each exported *_EVENTS list of the managers', () => {
    const modules = import.meta.glob('/src/game/state/managers/*.js', {
      eager: true,
    });
    const exported = Object.values(modules).flatMap((module) =>
      Object.keys(module).filter((name) => name.endsWith('_EVENTS'))
    );

    expect(exported.sort()).toEqual(Object.keys(LISTS).sort());
  });
});

// Files that call a listed getter without subscribing to its events, because
// they read it once in a handler and show nothing from it
const READ_IN_HANDLER = {
  JUMPING_EVENTS: ['src/hooks/useGameSound.js', 'src/App.jsx'],
};

// A list's sample calls also use these to find their arguments
const NOT_SERVED = ['getConnectedSystems'];

// The dev panel is left out: it is not in a production build
const UI_FILES = [
  'src/App.jsx',
  ...['src/features', 'src/components', 'src/hooks'].flatMap((root) =>
    readdirSync(root, { recursive: true }).map((f) => join(root, String(f)))
  ),
]
  .filter((f) => /\.jsx?$/.test(f) && !f.includes('dev-admin'))
  .map((file) => ({ file, text: readFileSync(file, 'utf8') }));

/** The events `text` names, in a list or one by one. */
function eventsNamedIn(text) {
  const inLists = Object.entries(LISTS)
    .filter(([name]) => text.includes(name))
    .flatMap(([, [list]]) => list);
  const alone = [...text.matchAll(/\bEVENT_NAMES\.(\w+)/g)].map(
    ([, key]) => EVENT_NAMES[key]
  );
  return new Set([...inLists, ...alone]);
}

describe('a file that calls a getter subscribes to every event in its list', () => {
  it.each(Object.entries(LISTS))('%s', (name, [list, read]) => {
    const getters = [...String(read).matchAll(/\bg\.(\w+)\(/g)]
      .map(([, getter]) => getter)
      .filter((getter) => !NOT_SERVED.includes(getter));
    const calls = new RegExp(`\\bgame\\.(${getters.join('|')})\\(`);

    const stale = UI_FILES.filter(({ file, text }) => {
      if (!calls.test(text)) return false;
      const named = eventsNamedIn(text);
      return (
        !list.every((event) => named.has(event)) &&
        !READ_IN_HANDLER[name]?.includes(file)
      );
    });

    expect(stale.map(({ file }) => file)).toEqual([]);
  });
});
