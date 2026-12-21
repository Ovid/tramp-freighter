import { beforeEach, describe, expect, it } from 'vitest';

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { TradingSystem } from '@game/game-trading.js';
import { gameDayToDate } from '@game/utils/date-utils.js';
import { formatShipEffects } from '@game/utils/ship-effects.js';
import { starKind } from '@game/utils/star-systems.js';
import { formatFailedJob } from '@game/mission-text.js';
import { eventTimeLeft } from '@game/utils/string-utils.js';
import { setLocale, t } from '@i18n/index.js';

import { createRealGame, outcomeText } from '../test-utils.js';

// French typography puts no-break spaces before % and :
const nbsp = (s) => s.replace(/\s/g, ' ');

describe('ship, trade and navigation messages in French', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
    setLocale('fr');
  });

  it('trading', () => {
    expect(game.validateBuy('grain', 0).reason).toBe(
      'La quantité doit être un nombre entier positif'
    );
    expect(TradingSystem.validatePurchase(0, 10, 1, 5).reason).toBe(
      'Crédits insuffisants'
    );
  });

  it('refuel', () => {
    expect(game.validateRefuel(0).reason).toBe(
      'La quantité de carburant doit être positive'
    );
  });

  it('repair', () => {
    expect(game.repairManager.validateRepair('hull', 0).reason).toBe(
      'La réparation doit être positive'
    );
  });

  it('ship', () => {
    expect(game.shipManager.addQuirk('no_such_quirk').reason).toBe(
      'Particularité inconnue'
    );
  });

  it('navigation', () => {
    const result = game.navigationSystem.validateJump(0, 0, 100);
    expect(result.reason).toMatch(/^Aucun trou de ver/);
  });

  it('critically damaged systems are listed in French', () => {
    const result = game.navigationSystem.validateJump(
      0,
      game.navigationSystem.getConnectedSystems(0)[0],
      100,
      100,
      null,
      [],
      1,
      { hull: 5, engine: 4, lifeSupport: 100 }
    );
    expect(nbsp(result.reason)).toBe(
      'Dommages critiques : Coque (5 %) et Moteur (4 %). Réparations requises avant le départ.'
    );
  });

  it('mechanical failure', () => {
    expect(
      outcomeText(game.mechanicalFailureManager.resolveHullBreach())
    ).toMatch(/^Brèche dans la coque/);
  });

  it('ship effects', () => {
    expect(nbsp(formatShipEffects({ fuelConsumption: 0.85 })[0])).toBe(
      'Consommation de carburant : -15 %'
    );
  });

  it('star kinds, units, event time and dates', () => {
    expect(starKind('M5')).toBe('naine rouge');
    expect(nbsp(t('cargo.units', { count: 2 }))).toBe('2 unités');
    expect(nbsp(eventTimeLeft({ endDay: 12 }, 10))).toBe('2 jours restants');
    expect(gameDayToDate(0)).toBe('20/06/2167');
  });

  it('a failed job lists its costs', () => {
    const job = {
      type: 'delivery',
      missionCargo: { good: 'prohibited_tech', quantity: 5 },
      requirements: { destination: 15 },
    };
    expect(formatFailedJob(job, { traders: -2 }, { rep: -5, heat: 0 })).toMatch(
      /\(-2 de réputation auprès des marchands et -5 de réputation auprès de Cole\)$/
    );
  });

  it('names the tier in French when a free repair needs more trust', () => {
    game.npcManager.ensureNPCState('cole_sol').rep =
      REPUTATION_BOUNDS.TRUSTED_MIN - 1;

    const { reason } = game.repairManager.canGetFreeRepair('cole_sol');

    expect(reason).toContain('Amical');
    expect(reason).not.toContain('Friendly');
  });
});
