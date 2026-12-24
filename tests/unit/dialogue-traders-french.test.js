import { beforeEach, describe, expect, it } from 'vitest';

import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { TANAKA_SUPPLY_CONFIG } from '@game/constants/missions.js';
import { showDialogue } from '@game/game-dialogue.js';
import { LOCALES, setLocale, translatorFor } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

describe('Rusty, Wei Chen and Whisper in French', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
    setLocale('fr');
  });

  it('Rusty greets in French', () => {
    const shown = showDialogue('rodriguez_procyon', 'greeting', game);
    expect(shown.text).toContain('Encore un vaisseau, encore un équipage.');
    expect(shown.choices.map((c) => c.text)).toContain(
      'Rien pour l’instant. Merci, Rusty.'
    );
  });

  it('Wei Chen greets in French', () => {
    const shown = showDialogue('chen_barnards', 'greeting', game);
    expect(shown.text).toContain('Nouvel arrivage.');
    expect(shown.choices.map((c) => c.text)).toContain(
      'Rien pour l’instant. Prends soin de toi.'
    );
  });

  it('Whisper greets in French', () => {
    const shown = showDialogue('whisper_sirius', 'greeting', game);
    expect(shown.text).toContain('Bienvenue. Je fais commerce d’informations.');
    expect(shown.choices.map((c) => c.text)).toContain(
      'Parlez-moi de vos services de renseignement.'
    );
  });

  it('the shared storage lines come in French with the limit', () => {
    const shown = showDialogue('whisper_sirius', 'request_storage', game);
    expect(shown.text).toMatch(
      new RegExp(`Jusqu’à ${NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT}\\sunités`)
    );
  });

  it("Wei Chen's supply-count choice states TANAKA_SUPPLY_CONFIG.QUANTITY", () => {
    // Choice text takes no parameters, so the catalog holds the number itself
    for (const lang of Object.keys(LOCALES)) {
      expect(
        translatorFor(lang)('dialogue.chen_barnards.tanaka_gossip.canManage')
      ).toMatch(new RegExp(`(?<!\\d)${TANAKA_SUPPLY_CONFIG.QUANTITY}(?!\\d)`));
    }
  });
});
