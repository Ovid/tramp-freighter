import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { FACTION_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';

// Pins what each coordinator method the dev admin panel calls does in a
// development build, so moving where they live keeps the panel working.

const CREDITS = 4321;
const DEBT = 1234;
const FUEL = 42;
const NPC_REP = 55;
const KARMA = 17;
const FACTION_REP = 23;
const NPC_ID = 'tanaka_barnards';
const QUIRK_ID = Object.keys(SHIP_CONFIG.QUIRKS)[0];
const UPGRADE_ID = Object.keys(SHIP_CONFIG.UPGRADES)[0];
const FACTION = FACTION_CONFIG.FACTIONS[0];
const OTHER_STAR = STAR_DATA.find((s) => s.id !== SOL_SYSTEM_ID).id;

describe('dev admin panel coordinator methods', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
  });

  it('setCredits sets the credits', () => {
    game.setCredits(CREDITS);
    expect(game.getPlayer().credits).toBe(CREDITS);
  });

  it('setDebt sets the debt', () => {
    game.setDebt(DEBT);
    expect(game.getPlayer().debt).toBe(DEBT);
  });

  it('setFuel sets the fuel', () => {
    game.setFuel(FUEL);
    expect(game.getShip().fuel).toBe(FUEL);
  });

  it('addQuirk and removeQuirk add and remove a quirk', () => {
    game.removeQuirk(QUIRK_ID);
    game.addQuirk(QUIRK_ID);
    expect(game.getShip().quirks).toContain(QUIRK_ID);
    game.removeQuirk(QUIRK_ID);
    expect(game.getShip().quirks).not.toContain(QUIRK_ID);
  });

  it('removeUpgrade removes an installed upgrade', () => {
    game.addUpgrade(UPGRADE_ID);
    expect(game.getShip().upgrades).toContain(UPGRADE_ID);
    game.removeUpgrade(UPGRADE_ID);
    expect(game.getShip().upgrades).not.toContain(UPGRADE_ID);
  });

  it('setNpcRep sets an NPC reputation', () => {
    game.setNpcRep(NPC_ID, NPC_REP);
    expect(game.getNPCRep(NPC_ID)).toBe(NPC_REP);
  });

  it('setKarma sets karma', () => {
    game.setKarma(KARMA);
    expect(game.getKarma()).toBe(KARMA);
  });

  it('setFactionRep sets a faction reputation', () => {
    game.setFactionRep(FACTION, FACTION_REP);
    expect(game.getFactionReps()[FACTION]).toBe(FACTION_REP);
  });

  it('devTeleport moves the player to the system', () => {
    game.devTeleport(OTHER_STAR);
    expect(game.getCurrentSystem().id).toBe(OTHER_STAR);
  });
});
