import { describe, expect, it } from 'vitest';

import FR from '@i18n/locales/fr/index.js';

import { CAPTAINS, catalogFor } from '../captain-forms.js';
import { shownTexts } from '../message-texts.js';
import { isVasquezLine, playerLineKeys } from '../player-lines.js';

/**
 * The player has no gender in the game, so no French line may give them one
 * unless they ask for masculine or feminine forms.
 * French marks gender on adjectives, past participles, articles, and forms of
 * address, so a careless "tu es prêt" or "mon pote" tells a female captain the
 * game assumed she is a man. Captain Vasquez has none either. Heuristic: it
 * catches the common shapes, not every possible one; a line that trips it but
 * is fine goes in ALLOWED.
 */

// Words that change with the gender of who they describe: the irregular
// ones, since AGREEING_ENDING catches most participles
const AGREEING = new Set([
  'prêt',
  'prête',
  'seul',
  'seule',
  'sûr',
  'sûre',
  'content',
  'contente',
  'ravi',
  'ravie',
  'mort',
  'morte',
  'fou',
  'folle',
  'bienvenu',
  'bienvenue',
  'certain',
  'certaine',
]);
const AGREEING_ENDING = /(é|ée|és|ées|eux|euse|if|ive|ien|ienne|eur|euse)$/u;

// Adverbs that sit between the verb and the word that agrees
const ADVERBS = String.raw`(?:\s+(?:pas|plus|bien|très|trop|vraiment|déjà|toujours|si|aussi|encore|enfin|donc|jamais))*`;

/** A word that follows one of the verb forms */
const after = (verbs) =>
  new RegExp(
    String.raw`(?<![\p{L}])(?:${verbs.join('|')})${ADVERBS}\s+([\p{L}]+)`,
    'giu'
  );

// "You are ...": a word after it agrees with the player
const TO_PLAYER = after([
  'tu es',
  't’es',
  'es-tu',
  'tu étais',
  'tu seras',
  'tu sembles',
  'tu as l’air',
  'tu te sens',
  'tu restes',
  'sois',
  'vous êtes',
  'êtes-vous',
  'vous étiez',
  'vous serez',
  'vous semblez',
  'vous avez l’air',
  'vous vous sentez',
  'vous restez',
  'soyez',
  // Vasquez has no gender either
  'Vasquez (?:est|était|semble|reste|a l’air|se sent)',
]);

// "I am ...", checked only in the player's own lines and Vasquez's
const BY_PLAYER = after([
  'je suis',
  'suis-je',
  'j’étais',
  'je serai',
  'je me sens',
  'je reste',
]);

// "I saw you": the participle agrees with the player as direct object. Only
// verbs whose object is direct: "je t'ai dit" never agrees
const SEEN = String.raw`${ADVERBS}\s+(?:vue?|eue?|prise?|surprise?|connue?|entendue?|attendue?|rencontrée?|reconnue?|remorquée?)(?![\p{L}])`;
const ABOUT_PLAYER = new RegExp(
  String.raw`(?<![\p{L}])(?:t’|vous )(?:ai|a|ont|avait|avais)${SEEN}`,
  'giu'
);
// "You got me", checked only in the player's own lines
const ABOUT_ME = new RegExp(
  String.raw`(?<![\p{L}])m’(?:as|avez|a|ont|avait|avais|aviez)${SEEN}`,
  'giu'
);

// Forms of address that name a gender, when used to address someone
const ADDRESS =
  /(?<![\p{L}])(?:mon|ma) (?:pote|gars|grand|grande|beau|belle|cher|chère|vieux|vieille|petit|petite|ami|amie)(?=\s*[,!?.;…»]|$)/giu;

// A gendered noun alone as a form of address: "Respecte la ligne, spatial."
const VOCATIVE =
  /, (?:petite?|gamine?|spatiale?|garçon|fiston)(?=\s*[,!?.;…»]|$)/giu;

// "A captain", "a fellow player", "a real pro": the article or adjective
// genders the player
const TRADE =
  /(?<![\p{L}])(?:(?:un|une) (?:autre )?(?:capitaine|pilote|inconnue?|joueur|joueuse)|(?:le|la|du|au|mon|ma|ton|ta|son|sa) capitaine|vraie? pro)(?![\p{L}])/giu;

/** Every word in text that agrees with whoever a verb in pattern describes */
const agreeing = (pattern, text) =>
  [...text.matchAll(pattern)]
    .filter(([, word]) => {
      const lower = word.toLowerCase();
      return AGREEING.has(lower) || AGREEING_ENDING.test(lower);
    })
    .map(([match]) => match);

/** The gendered phrases in one message; player lines also check "je suis" */
export function playerGenderProblems(message, isPlayerLine) {
  const found = shownTexts(message, 'fr').flatMap((text) => [
    ...agreeing(TO_PLAYER, text),
    ...(isPlayerLine ? agreeing(BY_PLAYER, text) : []),
    ...(text.match(ABOUT_PLAYER) ?? []),
    ...(isPlayerLine ? (text.match(ABOUT_ME) ?? []) : []),
    ...(text.match(ADDRESS) ?? []),
    ...(text.match(VOCATIVE) ?? []),
    ...(text.match(TRADE) ?? []),
  ]);
  // The options of a choice share the text around it
  return [...new Set(found)];
}

/** Which gender a phrase found above gives, by its article or its last word */
function genderOf(phrase) {
  const words = phrase.toLowerCase().match(/[\p{L}’]+/gu) ?? [];
  const last = words.at(-1) ?? '';
  if (/^(?:capitaine|pilote|pro|pote)$/u.test(last)) {
    return words.some((w) => /^(?:une|la|ma|ta|sa|vraie)$/u.test(w))
      ? 'feminine'
      : 'masculine';
  }
  // "ma belle", "vue", "prête", "sérieuse". It takes "autre" and "libre" for
  // feminine too, but no pattern above ends on either
  return /(?:ée?s?)$/u.test(last)
    ? /ées?$/u.test(last)
      ? 'feminine'
      : 'masculine'
    : /(?:te|de|le|ve|se|ne|ue|re|che|ie)s?$/u.test(last)
      ? 'feminine'
      : 'masculine';
}

// Lines the heuristic flags that do not describe the player, each with why
/** @type {Map<string, string>} */
const ALLOWED = new Map();

describe('French never gives the player a gender', () => {
  it('catches each shape', () => {
    expect(playerGenderProblems('Tu es prêt ?', false)).toEqual(['Tu es prêt']);
    expect(playerGenderProblems('Vous êtes vraiment fatiguée.', false)).toEqual(
      ['Vous êtes vraiment fatiguée']
    );
    expect(playerGenderProblems('Salut, mon pote !', false)).toEqual([
      'mon pote',
    ]);
    expect(playerGenderProblems('La Sphère de Sol, petit.', false)).toEqual([
      ', petit',
    ]);
    expect(
      playerGenderProblems('Respecte la ligne, spatial. »', false)
    ).toEqual([', spatial']);
    expect(
      playerGenderProblems('Un conseil pour un capitaine ?', false)
    ).toEqual(['un capitaine']);
    expect(
      playerGenderProblems('Elle compte sur son capitaine.', false)
    ).toEqual(['son capitaine']);
    expect(playerGenderProblems('La parole du capitaine.', false)).toEqual([
      'du capitaine',
    ]);
    expect(
      playerGenderProblems('Merci d’aider un autre joueur.', true)
    ).toEqual(['un autre joueur']);
    expect(playerGenderProblems('Du travail de vrai pro.', false)).toEqual([
      'vrai pro',
    ]);
    expect(playerGenderProblems('Je suis désolé.', true)).toEqual([
      'Je suis désolé',
    ]);
    expect(playerGenderProblems('Vasquez semble fatigué.', false)).toEqual([
      'Vasquez semble fatigué',
    ]);
    // An NPC may describe themselves; only the player's
    // lines and Vasquez's are checked
    expect(playerGenderProblems('Je suis désolée.', false)).toEqual([]);
    expect(playerGenderProblems('Je t’ai vu piloter.', false)).toEqual([
      't’ai vu',
    ]);
    expect(playerGenderProblems('Il vous a remorqué.', false)).toEqual([
      'vous a remorqué',
    ]);
    expect(playerGenderProblems('Vous m’avez eu.', true)).toEqual([
      'm’avez eu',
    ]);
    expect(playerGenderProblems('Tu m’as surpris.', false)).toEqual([]);
    expect(playerGenderProblems('Je t’ai dit non.', false)).toEqual([]);
    // The end of an option is the end of what the player reads
    expect(
      playerGenderProblems(
        '{register, select, tu {Salut, petit} other {Bonjour}}',
        false
      )
    ).toEqual([', petit']);
    expect(
      playerGenderProblems('Tu es fiable, et vous êtes là.', false)
    ).toEqual([]);
    expect(playerGenderProblems('Mon pote Kowalski dit oui.', false)).toEqual(
      []
    );
  });

  // What each captain reads; one who asked for no form is given no gender,
  // with or without a name
  const problemsFor = (captain) => {
    const playerLines = playerLineKeys(FR);
    return Object.entries(catalogFor(FR, captain))
      .filter(([key]) => !ALLOWED.has(key))
      .flatMap(([key, message]) =>
        // Vasquez, like the player, may not say "I am" with a gender
        playerGenderProblems(
          message,
          playerLines.has(key) || isVasquezLine(key)
        ).map((problem) => ({ key, problem }))
      );
  };

  it.each(CAPTAINS.filter(({ form }) => form === 'neutral'))(
    'holds in every message by default (named: $named)',
    (captain) => {
      expect(problemsFor(captain)).toEqual([]);
    }
  );

  it.each(CAPTAINS.filter(({ form }) => form !== 'neutral'))(
    'keeps to the $form forms once the player asks for them (named: $named)',
    (captain) => {
      const other = captain.form === 'masculine' ? 'feminine' : 'masculine';
      expect(
        problemsFor(captain).filter(
          ({ problem }) =>
            // Vasquez has no gender whatever the player's is
            /Vasquez/.test(problem) || genderOf(problem) === other
        )
      ).toEqual([]);
    }
  );

  it.each([
    ['tu es prêt', 'masculine'],
    ['tu es prête', 'feminine'],
    ['vous êtes sérieuse', 'feminine'],
    ['vous êtes fatigué', 'masculine'],
    ['vous êtes fatiguée', 'feminine'],
    ['ma grande', 'feminine'],
    ['mon vieux', 'masculine'],
    ['mon pote', 'masculine'],
    ['t’ai vue', 'feminine'],
    ['un capitaine', 'masculine'],
    ['une autre pilote', 'feminine'],
  ])('tells that "%s" is %s', (phrase, gender) => {
    expect(genderOf(phrase)).toBe(gender);
  });

  it('checks the answer to Tanaka before the Pavonis run as the player', () => {
    const playerLines = playerLineKeys(FR);
    for (const key of [
      'endgame.pavonisRun.confirm',
      'endgame.pavonisRun.notYet',
    ]) {
      expect(
        playerGenderProblems('OUI, JE SUIS PRÊT', playerLines.has(key)),
        key
      ).toEqual(['JE SUIS PRÊT']);
    }
  });

  it('allows only lines that still need it', () => {
    const playerLines = playerLineKeys(FR);
    const stale = [...ALLOWED.keys()].filter(
      (key) =>
        !(key in FR) ||
        playerGenderProblems(
          FR[key],
          playerLines.has(key) || isVasquezLine(key)
        ).length === 0
    );
    expect(stale).toEqual([]);
  });
});
