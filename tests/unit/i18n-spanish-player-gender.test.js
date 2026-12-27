import { describe, expect, it } from 'vitest';

import ES from '@i18n/locales/es/index.js';

import { CAPTAINS, catalogFor } from '../captain-forms.js';
import { shownTexts } from '../message-texts.js';
import { isVasquezLine, playerLineKeys } from '../player-lines.js';

/**
 * The player has no gender in the game, so no Spanish line may give them one
 * unless they ask for masculine or feminine forms:
 * "bienvenido", "estás listo", and "amigo" all assume a man. Captain Vasquez
 * has none either. Heuristic: it catches the common shapes, not every one; a
 * line that trips it but is fine goes in ALLOWED.
 */

// Words in -o or -a that don't agree with anyone after "you are"
const NOT_AGREEING = new Set([
  'a',
  'ahora',
  'algo',
  'aprendiendo',
  'cómo',
  'como',
  'cuando',
  // "Sigues los protocolos", "eres justo la persona"
  'los',
  'las',
  'justo',
  'lo',
  'poco',
  'pero',
  'ya',
]);
const AGREEING = /(?:[oa]s?|or|ora|ón|ona)$/u;
// Gerunds ("estás aprendiendo") never agree
const GERUND = /ndo$/u;

const ADVERBS = String.raw`(?:\s+(?:muy|tan|más|bien|ya|aún|siempre|todavía|demasiado|realmente|un|una))*`;

/** A word that follows one of the verb forms */
const after = (verbs) =>
  new RegExp(
    String.raw`(?<!\p{L})(?:${verbs.join('|')})${ADVERBS}\s+(?!buena gente|poca cosa)(\p{L}+)`,
    'giu'
  );

// "You are ...": a word after it agrees with the player
const TO_PLAYER = after([
  'eres',
  'estás',
  'estabas',
  'estarás',
  'serás',
  'pareces',
  'te ves',
  'te sientes',
  'sigues',
  'quedas',
  'quedaste',
  'usted es',
  'usted está',
  // Vasquez has no gender either
  'Vasquez (?:es|está|estaba|parece|se ve|se siente|sigue|queda|quedó)',
]);

// Formal Spanish usually drops usted, leaving a verb that fits anyone, so it
// counts only where a sentence starts with it: "Está listo, comandante"
const TO_PLAYER_FORMAL = new RegExp(
  String.raw`(?<=^\s*|[.!?…¿¡“:—]\s*|\*\s+)(?:está|estaba|estará|será|parece|se ve|se siente|sigue|queda|quedó)${ADVERBS}\s+(?!buena gente)(\p{L}+)|(?<=¿\s*)es${ADVERBS}\s+(\p{L}+)`,
  'giu'
);

// "I am ...", checked only in the player's own lines and Vasquez's
const BY_PLAYER = after(['soy', 'estoy', 'estaba', 'seré', 'me siento']);

// Words that can only describe the player when said to them. Le is the polite
// object that has no gender: "me alegra verle", never "verlo" or "verla"
const ADDRESS =
  /(?<!\p{L})(?:pasar (?:inadvertid|desapercibid)[oa]s?|(?<!la )bienvenid[oa]s?|(?:querid[oa]|mi) amig[oa]|verl[oa]|encontrarl[oa]|conocerl[oa]|ayudarl[oa]|(?:un|una|otro|otra) (?:comandante|comerciante|piloto|jugador|jugadora)|(?:el|la|del|al) comandante(?! Vasquez)|(?:cada|algún|ningún|buen) amig[oa])(?!\p{L})/giu;

// A gendered noun as a form of address: "Sin problema, amigo."
const VOCATIVE =
  /, (?:amig[oa]|soci[oa]|campe(?:ón|ona)|hij[oa]|chic[oa]|muchach[oa]|herman[oa]|viajer[oa]|compañer[oa]|jef[ea])(?=\s*[,!?.;…”*]|$)/giu;

// An article or adjective would give Vasquez a gender
const VASQUEZ = /(?<!\p{L})(?:el|la|del|al) (?:comandante )?Vasquez/giu;

const agreeing = (pattern, text) =>
  [...text.matchAll(pattern)]
    .filter(([, ...words]) => {
      const lower = words.find(Boolean).toLowerCase();
      return (
        AGREEING.test(lower) && !GERUND.test(lower) && !NOT_AGREEING.has(lower)
      );
    })
    .map(([match]) => match);

/** The gendered phrases in one message; player lines also check "estoy" */
export function playerGenderProblems(message, isPlayerLine) {
  const found = shownTexts(message, 'es').flatMap((text) => [
    ...agreeing(TO_PLAYER, text),
    ...agreeing(TO_PLAYER_FORMAL, text),
    ...(isPlayerLine ? agreeing(BY_PLAYER, text) : []),
    ...(text.match(ADDRESS) ?? []),
    ...(text.match(VOCATIVE) ?? []),
    ...(text.match(VASQUEZ) ?? []),
  ]);
  // The options of a choice share the text around it
  return [...new Set(found)];
}

/** Which gender a phrase found above gives, by its article or its last word */
function genderOf(phrase) {
  const words = phrase.toLowerCase().match(/\p{L}+/gu) ?? [];
  const last = words.at(-1) ?? '';
  if (/^(?:comandante|comerciante|piloto)$/u.test(last)) {
    return words.some((w) => /^(?:la|una|otra)$/u.test(w))
      ? 'feminine'
      : 'masculine';
  }
  return /as?$/u.test(last) ? 'feminine' : 'masculine';
}

// Lines the heuristic flags that do not describe the player, each with why
const ALLOWED = new Map([
  ['narrative.jump_salvage.1', 'the container found in the wreck'],
  ['dialogue.kowalski_alpha_centauri.greeting.leave', 'Kowalski is he/him'],
  ['dialogue.tanaka_barnards.why_pavonis', 'her sister Yumi'],
  ['dialogue.yumi_delta_pavonis.greeting.findYou', 'Yumi is she/her'],
]);

describe('Spanish never gives the player a gender', () => {
  it('catches each shape', () => {
    const npc = (text) => playerGenderProblems(text, false);
    const player = (text) => playerGenderProblems(text, true);
    expect(npc('Eres buena gente. Le doy la bienvenida.')).toEqual([]);
    expect(npc('¿Estás listo?')).toEqual(['Estás listo']);
    expect(npc('Eres muy buena.')).toEqual(['Eres muy buena']);
    expect(npc('Bienvenido a bordo.')).toEqual(['Bienvenido']);
    expect(npc('Me alegra verlo.')).toEqual(['verlo']);
    expect(player('Debería pasar inadvertido.')).toEqual(['pasar inadvertido']);
    expect(npc('Sin problema, amigo.')).toEqual([', amigo']);
    // The end of an option is the end of what the player reads
    expect(
      npc('{register, select, tu {Hola, amigo} other {Buen día}}')
    ).toEqual([', amigo']);
    expect(npc('¿Está listo, comandante?')).toEqual(['Está listo']);
    // After a stage direction or a dash, but not inside one
    expect(npc('*consulta los registros* Está listo, comandante.')).toEqual([
      'Está listo',
    ]);
    expect(npc('Un momento —está listo.')).toEqual(['está listo']);
    expect(npc('*está cansado* Pase.')).toEqual([]);
    expect(npc('¿Es nueva por aquí?')).toEqual(['Es nueva']);
    expect(npc('Habla con la comandante Vasquez.')).toEqual([
      'la comandante Vasquez',
    ]);
    expect(npc('La palabra del comandante.')).toEqual(['del comandante']);
    expect(npc('Vasquez parece cansado.')).toEqual(['Vasquez parece cansado']);
    expect(player('Estoy lista.')).toEqual(['Estoy lista']);
    // An NPC may describe themselves; only the player's
    // lines and Vasquez's are checked
    expect(npc('Estoy cansada.')).toEqual([]);
    expect(npc('Estás aprendiendo. Eres fiable. Me alegra verle.')).toEqual([]);
  });

  // What each captain reads; one who asked for no form is given no gender,
  // with or without a name
  const problemsFor = (captain) => {
    const playerLines = playerLineKeys(ES);
    return Object.entries(catalogFor(ES, captain))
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
    ['Estás listo', 'masculine'],
    ['Estás lista', 'feminine'],
    ['Eres muy buena', 'feminine'],
    [', campeona', 'feminine'],
    ['verlo', 'masculine'],
    ['una comandante', 'feminine'],
    ['del comandante', 'masculine'],
  ])('tells that "%s" is %s', (phrase, gender) => {
    expect(genderOf(phrase)).toBe(gender);
  });

  it('checks the answer to Tanaka before the Pavonis run as the player', () => {
    const playerLines = playerLineKeys(ES);
    for (const key of [
      'endgame.pavonisRun.confirm',
      'endgame.pavonisRun.notYet',
    ]) {
      expect(
        playerGenderProblems('SÍ, ESTOY LISTO', playerLines.has(key)),
        key
      ).toEqual(['ESTOY LISTO']);
    }
  });

  it('allows only lines that still need it', () => {
    const playerLines = playerLineKeys(ES);
    const stale = [...ALLOWED.keys()].filter(
      (key) =>
        !(key in ES) ||
        playerGenderProblems(
          ES[key],
          playerLines.has(key) || isVasquezLine(key)
        ).length === 0
    );
    expect(stale).toEqual([]);
  });
});
