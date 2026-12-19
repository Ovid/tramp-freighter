import { beforeEach, describe, expect, it } from 'vitest';

import { getKarmaLabel } from '@features/achievements/standing-labels.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { setLocale, t } from '@i18n/index.js';

import { createRealGame, outcomeText } from '../test-utils.js';

describe('encounter and save messages in French', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
    setLocale('fr');
  });

  it('combat outcomes', () => {
    expect(outcomeText(game.combatManager.resolveDumpCargo())).toBe(
      'La cargaison larguée a distrait les pirates, le temps de filer sans encombre.'
    );
  });

  it('a choice refused with no encounter open', () => {
    expect(game.chooseEncounterOption('fight')).toEqual({
      refused: true,
      reason: 'Aucune rencontre en cours',
      reasonKey: 'game.danger.noEncounter',
      reasonParams: {},
    });
  });

  it('inspection outcomes', () => {
    expect(
      outcomeText(game.inspectionManager.resolveInspectionFlee(0, 0))
    ).toMatch(/^Vous poussez les gaz à fond et décrochez/);
    expect(
      outcomeText(game.inspectionManager.resolveInspectionFlee(1, 1))
    ).toMatch(/^Vous poussez les gaz à fond, mais/);
  });

  it('distress outcomes and their badge', () => {
    const outcome = game.distressManager.resolveDistressIgnore();
    expect(t(outcome.badgeKey)).toBe('Pragmatique');
    expect(outcomeText(outcome)).toMatch(/^Vous avez ignoré/);
  });

  it('salvage that does not fit', () => {
    const messages = [];
    game.outcomeManager.mergeSalvage(
      game.state,
      [{ good: 'parts', qty: 10_000, buyPrice: 0 }],
      messages
    );
    expect(messages[0]).toMatch(/^Seules \d+ unités sur 10\s000 ont pu/);
  });

  it('the notice that another tab took over the save', () => {
    let notice;
    game.subscribe(EVENT_NAMES.SAVES_SUSPENDED, (data) => (notice = data));
    game.suspendSaves();
    // It is this tab that stopped saving, not the other one
    expect(notice.message).toContain('l’onglet actuel ne sauvegarde donc plus');
  });

  it('karma labels from their config ids', () => {
    expect(getKarmaLabel(100)).toBe('Irréprochable');
  });
});
