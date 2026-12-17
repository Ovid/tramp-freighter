import { describe, expect, it } from 'vitest';

import { buildColeFavorOffer } from '@game/data/cole-missions.js';
import { InformationBroker } from '@game/game-information-broker.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

// Game messages are built when an action runs, so each reads the active
// language at that moment
describe('mission, quest, NPC, debt and negotiation messages in French', () => {
  it('refuses to abandon an unknown job in French', () => {
    const game = createRealGame();
    setLocale('fr');
    expect(game.missionManager.abandonMission('nope').reason).toBe(
      'Mission introuvable parmi les missions actives.'
    );
  });

  it('names a missing quest in French', () => {
    const game = createRealGame();
    setLocale('fr');
    expect(game.questManager.advanceQuest('nope').reason).toBe(
      'Quête introuvable'
    );
  });

  it('refuses a payment with no debt in French', () => {
    const game = createRealGame();
    game.state.player.debt = 0;
    setLocale('fr');
    expect(game.debtManager.quotePayment(100).reason).toBe(
      'Aucune dette en cours'
    );
  });

  it('refuses intelligence on an unknown system in French', () => {
    const game = createRealGame();
    setLocale('fr');
    expect(game.infoBrokerManager.validateIntelligencePurchase(-1).reason).toBe(
      'Système introuvable'
    );
    expect(InformationBroker.validatePurchase(10, 0).reason).toBe(
      'Crédits insuffisants pour les renseignements'
    );
  });

  it('says an NPC is not here in French', () => {
    const game = createRealGame();
    setLocale('fr');
    expect(game.npcManager.notHereReason('tanaka_barnards')).toMatch(
      /n’est pas là$/
    );
  });

  it('describes a failed intel offer in French', () => {
    const game = createRealGame();
    setLocale('fr');
    const outcome = game.negotiationManager.resolveIntelOffer(
      {},
      { world: { flags: {} }, player: { karma: 0 } },
      0
    );
    expect(outcome.description).toBe(
      'Vous n’avez rien qui intéresse les pirates.'
    );
  });

  it("writes Cole's favor offer in French", () => {
    const game = createRealGame();
    const mission = game.debtManager.generateFavorMission();
    setLocale('fr');
    const offer = buildColeFavorOffer({ mission, mandatory: true });
    expect(offer.text.at(-1)).toBe('« Ce n’est pas une demande. »');
    expect(offer.choices[0].text).toBe('Accepter le boulot.');
  });
});
