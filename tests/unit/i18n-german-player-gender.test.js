import { describe, expect, it } from 'vitest';

import DE from '@i18n/locales/de/index.js';

import { shownTexts } from '../message-texts.js';
import { isVasquezLine, playerLineKeys } from '../player-lines.js';

/**
 * The player has no gender in the game, so no German line may give them one.
 * An adjective after "du bist" never agrees, so the risk is in nouns ("mein
 * Freund", "ein guter Händler") and in the article of "Captain". Captain
 * Vasquez has no gender either. Heuristic: it catches the common shapes, not
 * every one; a line that trips it but is fine goes in ALLOWED.
 */

// Nouns for a person that have a masculine and a feminine form
const PERSON = String.raw`(?:Freund|Partner|Händler|Pilot(?:en)?|Spieler|Kunde|Klient(?:en)?|Schuldner|Kollege|Fremde[rn]?|Anfänger|Raumfahrer|Held(?:en)?|Schmuggler|Reisende[rn]?|Schurke|Neuling|Profi|Kumpel|Kerl|Mann)(?:in)?(?!\p{L})`;

const ARTICLE = String.raw`(?:der|die|den|dem|des|vom|zum|zur|beim|ein|eine[mnrs]?|kein|keine[mnrs]?|mein|meine[mnrs]?|dein|deine[mnrs]?|ihr|ihre[mnrs]?|jede[mnrs]?|diese[mnrs]?|unser|unsere[mnrs]?)`;

// "du bist ein echter Profi", "Sie sind die Händlerin"
const YOU_ARE = String.raw`(?:du bist|bist du|du wärst|du warst|Sie sind|sind Sie|Sie waren)`;
const TO_PLAYER = new RegExp(
  String.raw`(?<!\p{L})${YOU_ARE}(?: [\p{L}’]+){0,3} ${PERSON}`,
  'giu'
);
const I_AM = new RegExp(
  String.raw`(?<!\p{L})(?:ich bin|bin ich|ich war)(?: [\p{L}’]+){0,3} ${PERSON}`,
  'giu'
);

// "mein Freund", "Leute wie dich, Händler."
const ADDRESS = new RegExp(
  String.raw`(?<!\p{L})(?:mein(?:e|en|em|er)?|lieber?|alter?|guter?|von einem|für einen) (?:\p{L}+ )?(?:Freund|Partner|Kumpel|Junge)(?:in)?(?!\p{L})|, (?:${PERSON}|Kleiner?|Junge|Alter|Großer?)(?=\s*[,!?.;…“*]|$)|(?:einer|eine) wie (?:du|dich|dir|Sie|Ihnen)(?!\p{L})`,
  'giu'
);

// "der Captain", "ein guter Captain": an article genders the player and Vasquez
const CAPTAIN = new RegExp(
  String.raw`(?<!\p{L})${ARTICLE} (?:\p{L}+ )?Captain(?!\p{L})|(?<!\p{L})(?:des|(?:ein|kein|mein|dein|ihr|jed|dies|unser)es) (?:\p{L}+ )?Captains(?!\p{L})|(?<!\p{L})(?:der|die|den|dem|des|vom|zum|zur|beim) (?:\p{L}+ )?Vasquez(?!\p{L})`,
  'giu'
);

/** The gendered phrases in one message; player lines also check "ich bin" */
export function playerGenderProblems(message, isPlayerLine) {
  const found = shownTexts(message, 'de').flatMap((text) => [
    ...(text.match(TO_PLAYER) ?? []),
    ...(isPlayerLine ? (text.match(I_AM) ?? []) : []),
    ...(text.match(ADDRESS) ?? []),
    ...(text.match(CAPTAIN) ?? []),
  ]);
  // The options of a choice share the text around it
  return [...new Set(found)];
}

// Lines the heuristic flags that do not describe the player, each with why
/** @type {Map<string, string>} */
const ALLOWED = new Map();

const problemsIn = (key) =>
  playerGenderProblems(
    DE[key],
    // Vasquez, like the player, may not say "I am" with a gender
    playerLineKeys(DE).has(key) || isVasquezLine(key)
  );

describe('German never gives the player a gender', () => {
  it('catches each shape', () => {
    const npc = (text) => playerGenderProblems(text, false);
    expect(npc('Du bist ein guter Händler.')).toEqual([
      'Du bist ein guter Händler',
    ]);
    expect(npc('Hallo, mein Freund!')).toEqual(['mein Freund']);
    expect(npc('Alles klar, Kumpel?')).toEqual([', Kumpel']);
    expect(npc('Einer wie du schafft das.')).toEqual(['Einer wie du']);
    expect(npc('Das Wort eines Captains, der Captain.')).toEqual([
      'eines Captains',
      'der Captain',
    ]);
    expect(npc('Zum Captain, dein Captain, dieser Captain')).toEqual([
      'Zum Captain',
      'dein Captain',
      'dieser Captain',
    ]);
    expect(npc('Du bist ’n guter Händler.')).toEqual([
      'Du bist ’n guter Händler',
    ]);
    // The plural is safe
    expect(npc('Bewährte Captains, die Captains.')).toEqual([]);
    expect(npc('Sprich mit dem Vasquez.')).toEqual(['dem Vasquez']);
    expect(npc('Bei dem alten Vasquez.')).toEqual(['dem alten Vasquez']);
    expect(playerGenderProblems('Ich bin kein Anfänger.', true)).toEqual([
      'Ich bin kein Anfänger',
    ]);
    // An NPC may describe themselves
    expect(npc('Ich bin kein geduldiger Mann.')).toEqual([]);
    // Adjectives don't agree there, and Captain alone has no article
    expect(npc('Du bist bereit, Captain. Willkommen!')).toEqual([]);
  });

  it('holds in every German message', () => {
    const problems = Object.keys(DE)
      .filter((key) => !ALLOWED.has(key))
      .flatMap((key) => problemsIn(key).map((p) => `${key}: ${p}`));
    expect(problems).toEqual([]);
  });

  it('allows only lines that still need it', () => {
    expect(
      [...ALLOWED.keys()].filter(
        (key) => !(key in DE) || problemsIn(key).length === 0
      )
    ).toEqual([]);
  });
});
