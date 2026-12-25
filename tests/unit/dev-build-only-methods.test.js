import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { FACTION_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';

// The coordinator gates its development-only methods itself, so a production
// build refuses them whoever calls.

const AMOUNT = 4321;
const NPC_ID = 'tanaka_barnards';
const QUIRK_ID = Object.keys(SHIP_CONFIG.QUIRKS)[0];
const UPGRADE_ID = Object.keys(SHIP_CONFIG.UPGRADES)[0];
const FACTION = FACTION_CONFIG.FACTIONS[0];
const OTHER_STAR = STAR_DATA.find((s) => s.id !== SOL_SYSTEM_ID).id;

const CALLS = [
  ['setCredits', (g) => g.setCredits(AMOUNT)],
  ['updateCredits', (g) => g.updateCredits(AMOUNT)],
  ['setDebt', (g) => g.setDebt(AMOUNT)],
  ['updateDebt', (g) => g.updateDebt(AMOUNT)],
  ['setFuel', (g) => g.setFuel(1)],
  ['updateFuel', (g) => g.updateFuel(1)],
  ['addQuirk', (g) => g.addQuirk(QUIRK_ID)],
  ['removeQuirk', (g) => g.removeQuirk(g.getShip().quirks[0])],
  ['addUpgrade', (g) => g.addUpgrade(UPGRADE_ID)],
  ['removeUpgrade', (g) => g.removeUpgrade(UPGRADE_ID)],
  ['addToCargoArray', (g) => g.addToCargoArray([], { good: 'grain' }, 1)],
  ['updateHiddenCargo', (g) => g.updateHiddenCargo([])],
  ['setNpcRep', (g) => g.setNpcRep(NPC_ID, AMOUNT)],
  ['setKarma', (g) => g.setKarma(1)],
  ['setFactionRep', (g) => g.setFactionRep(FACTION, 1)],
  ['devTeleport', (g) => g.devTeleport(OTHER_STAR)],
  ['updateLocation', (g) => g.updateLocation(OTHER_STAR)],
  ['updateCargo', (g) => g.updateCargo([])],
  ['updateTime', (g) => g.updateTime(1)],
  ['updateShipCondition', (g) => g.updateShipCondition(1, 1, 1)],
  ['updateMarketConditions', (g) => g.updateMarketConditions(0, 'grain', 1)],
  ['updatePriceKnowledge', (g) => g.updatePriceKnowledge(OTHER_STAR, {})],
  ['updateActiveEvents', (g) => g.updateActiveEvents([])],
  ['updateQuestData', (g) => g.updateQuestData('tanaka', 'x', 1)],
  ['setDialogueState', (g) => g.setDialogueState(NPC_ID, 'greeting')],
  ['clearHiddenCargo', (g) => g.clearHiddenCargo()],
  ['setEventCooldown', (g) => g.setEventCooldown('x', 1)],
  ['setNarrativeFlag', (g) => g.setNarrativeFlag('x')],
  ['markEventFired', (g) => g.markEventFired('x')],
  ['incrementDangerFlag', (g) => g.incrementDangerFlag('piratesFought')],
  [
    'incrementPriceKnowledgeStaleness',
    (g) => g.incrementPriceKnowledgeStaleness(1),
  ],
];

describe('development-only coordinator methods in a production build', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
    vi.stubEnv('DEV', false);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each(CALLS)('%s refuses and changes nothing', (_name, call) => {
    const before = JSON.stringify(game.state);

    expect(() => call(game)).toThrow();
    expect(JSON.stringify(game.state)).toBe(before);
  });
});
