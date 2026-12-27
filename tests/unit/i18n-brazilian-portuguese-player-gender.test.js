import { describe, expect, it } from 'vitest';

import PT_BR from '@i18n/locales/pt-BR/index.js';

import { CAPTAINS, catalogFor } from '../captain-forms.js';
import { shownTexts } from '../message-texts.js';
import { isVasquezLine, playerLineKeys } from '../player-lines.js';

/**
 * The player has no gender in the game, so no Portuguese line may give them
 * one unless they ask for masculine or feminine forms: "bem-vindo", "você está pronto", and the player's own "obrigado" all
 * assume a man. Captain Vasquez has none either. Heuristic: it catches the
 * common shapes, not every one; a line that trips it but is fine goes in
 * ALLOWED.
 */

// Words in -o or -a that don't agree with anyone after "you are"
const NOT_AGREEING = new Set([
  'a',
  'o',
  'abaixo',
  'acima',
  'agora',
  'algo',
  'ao',
  'aos',
  'como',
  'da',
  'das',
  'do',
  'dos',
  'fora',
  'justo',
  'melhor',
  'mesmo',
  'na',
  'nas',
  'no',
  'nos',
  'numa',
  'para',
  'perto',
  'pessoa',
  'pouco',
  'pra',
  'quando',
  'tudo',
  'uma',
]);
const AGREEING = /(?:[oa]s?|or|ora|ão|ã|ona|bom|mau)$/u;
// Gerunds ("está aprendendo") never agree. ADVERBS skips ficando and sendo,
// because the word after them does: "está ficando cansado"
const GERUND = /ndo$/u;

const ADVERBS = String.raw`(?:\s+(?:muito|tão|mais|bem|já|ainda|sempre|quase|realmente|ficando|sendo|pouco|mesmo|também|um|uma))*`;

/** A word that follows one of the verb forms */
const after = (verbs, before = String.raw`(?<!\p{L})`) =>
  new RegExp(
    String.raw`${before}(?:${verbs})${ADVERBS}\s+(?!boa gente|gente boa)(\p{L}+)`,
    'giu'
  );

const STATE =
  'é|está|tá|estava|tava|estará|será|era|foi|parece|fica|ficou|ficará|continua|anda|se sente|estiver|esteja|seja|for|fosse|(?:deve|vai|pode) (?:estar|ser|ficar)';

const TO_PLAYER = after(
  `(?:você|cê)(?: (?:não|já|ainda|também|sempre|nunca))* (?:${STATE})`
);
// Not "se for", which is as often about a thing: "Se for descoberto"
const TO_PLAYER_WHEN = after('(?:quando|se|assim que) (?:estiver|ficar)');
// With você dropped the verb fits anyone, so it counts only where a sentence
// starts with it and asks or tells: "Está pronto?"
const TO_PLAYER_BARE = after(
  'está|tá|parece',
  String.raw`(?<=^\s*|[.!?…“—]\s*|\*\s+)`
);

// "I am ...", checked only in the player's own lines and Vasquez's
const BY_SPEAKER = after('sou|estou|tô|estava|serei|fico|fiquei|fui|me sinto');
const THANKS = /(?<!\p{L})obrigad[oa](?!\p{L})/giu;

// Words that can only describe the player when said to them
const ADDRESS =
  /(?<!\p{L})(?:(?:bem-)vind[oa]s?|(?:car[oa]|meu|minha) (?:comandante|amig[oa])|vê-l[oa]|conhecê-l[oa]|ajudá-l[oa]|(?:um|uma|outro|outra|[oa]|[dn][oa]|ao|à|pel[oa]|pr[oa]) comandante)(?!\p{L})/giu;

// The formal "you", which the captain may say to Father Okonkwo but nobody may
// say to the captain
const FORMAL =
  /(?<!\p{L})(?:[oa]|[dn][oa]|ao|à|pel[oa]|pr[oa]) senhora?(?!\p{L})/giu;

// A gendered noun as a form of address: "Sem problema, amigo."
const VOCATIVE =
  /, (?:amig[oa]|parceir[oa]|sóci[oa]|campe(?:ão|ã)|filh[oa]|garot[oa]|moç[oa]|irm(?:ão|ã)|viajante amig[oa]|companheir[oa]|cara|senhor|senhora)(?=\s*[,!?.;…”*]|$)/giu;

// "Vasquez parece cansado" would give Vasquez a gender, whoever says it
const ABOUT_VASQUEZ = after(`Vasquez (?:${STATE})`);

// So would an article
const VASQUEZ =
  /(?<!\p{L})(?:o|a|do|da|ao|à|no|na|pelo|pela|pro|pra) (?:comandante )?Vasquez/giu;

const agreeing = (pattern, text) =>
  [...text.matchAll(pattern)]
    .filter(([, word]) => {
      const lower = word.toLowerCase();
      return (
        AGREEING.test(lower) && !GERUND.test(lower) && !NOT_AGREEING.has(lower)
      );
    })
    .map(([match]) => match);

/**
 * The gendered phrases in one message; the player's lines and Vasquez's also
 * check "estou"
 */
function playerGenderProblems(message, isPlayerLine, saidByVasquez = false) {
  const found = shownTexts(message, 'pt-BR').flatMap((text) => [
    ...(isPlayerLine || saidByVasquez
      ? [...agreeing(BY_SPEAKER, text), ...(text.match(THANKS) ?? [])]
      : []),
    ...(isPlayerLine
      ? []
      : [
          ...agreeing(TO_PLAYER, text),
          ...agreeing(TO_PLAYER_BARE, text),
          ...agreeing(TO_PLAYER_WHEN, text),
          ...(text.match(FORMAL) ?? []),
        ]),
    ...(text.match(ADDRESS) ?? []),
    ...(isPlayerLine ? [] : (text.match(VOCATIVE) ?? [])),
    ...(text.match(VASQUEZ) ?? []),
    ...agreeing(ABOUT_VASQUEZ, text),
  ]);
  // The options of a choice share the text around it
  return [...new Set(found)];
}

/** Which gender a phrase found above gives, by its article or its last word */
function genderOf(phrase) {
  const words = phrase.toLowerCase().match(/\p{L}+/gu) ?? [];
  const last = words.at(-1) ?? '';
  if (/^comandante$/u.test(last)) {
    return words.some((w) =>
      /^(?:uma|outra|a|da|na|à|pela|pra|cara|minha)$/u.test(w)
    )
      ? 'feminine'
      : 'masculine';
  }
  // "Cara" as a form of address is a noun, and means a man
  if (last === 'cara') return 'masculine';
  return /(?:as?|ã)$/u.test(last) ? 'feminine' : 'masculine';
}

// Lines the heuristic flags that do not describe the player, each with why
const ALLOWED = new Map([
  ['game.config.okonkwo.gaveExtra.0', 'O Senhor is God'],
]);

describe('Brazilian Portuguese never gives the player a gender', () => {
  it.each([
    ['Você está pronto?', 'Você está pronto'],
    ['Você é muito boa nisso.', 'Você é muito boa'],
    ['Está pronta, comandante?', 'Está pronta'],
    ['*consulta os registros* Está pronto.', 'Está pronto'],
    ['Bem-vindo a bordo.', 'Bem-vindo'],
    ['Que bom conhecê-lo.', 'conhecê-lo'],
    ['Sem problema, amigo.', ', amigo'],
    ['Fale com a comandante Vasquez.', 'a comandante Vasquez'],
    ['A palavra do comandante.', 'do comandante'],
    ['Como posso ajudar o senhor hoje?', 'o senhor'],
    ['Isto é da senhora.', 'da senhora'],
    ['Você parece um pouco cansado.', 'Você parece um pouco cansado'],
    ['Você já está pronto?', 'Você já está pronto'],
    ['Você também é novo aqui.', 'Você também é novo'],
    ['Você deve estar cansada.', 'Você deve estar cansada'],
    ['Avise quando estiver pronto.', 'quando estiver pronto'],
    ['Você é um bom piloto.', 'Você é um bom'],
    ['Você está ficando cansado.', 'Você está ficando cansado'],
    ['Você está sendo procurado.', 'Você está sendo procurado'],
    ['Vasquez parece cansado.', 'Vasquez parece cansado'],
  ])('catches %s', (message, problem) => {
    expect(playerGenderProblems(message, false)).toContain(problem);
  });

  it.each([
    ['Obrigado pela dica.', 'Obrigado'],
    ['Estou cansada.', 'Estou cansada'],
    ['Fico agradecido.', 'Fico agradecido'],
  ])('catches the player saying %s', (message, problem) => {
    expect(playerGenderProblems(message, true)).toEqual([problem]);
    // An NPC has a gender, and may say it
    expect(playerGenderProblems(message, false)).toEqual([]);
  });

  it('catches Vasquez giving Vasquez a gender', () => {
    const vasquez = (text) => playerGenderProblems(text, false, true);
    expect(vasquez('Estou aposentado há anos.')).toEqual(['Estou aposentado']);
    expect(vasquez('Obrigada, comandante.')).toEqual(['Obrigada']);
  });

  it('accepts wording with no gender', () => {
    for (const text of [
      'Boas-vindas a bordo. Você é gente boa.',
      'Você está aprendendo, comandante. Que bom ver você.',
      '*está cansado* Entre.',
      'Você está na estação. Está tudo certo. Você é uma pessoa confiável.',
      'Quando estiver no sistema Sol, atraque.',
    ]) {
      expect(playerGenderProblems(text, false), text).toEqual([]);
    }
  });

  // What each captain reads; one who asked for no form is given no gender,
  // with or without a name
  const problemsFor = (captain) => {
    const playerLines = playerLineKeys(PT_BR);
    return Object.entries(catalogFor(PT_BR, captain))
      .filter(([key]) => !ALLOWED.has(key))
      .flatMap(([key, message]) =>
        // Vasquez, like the player, may not say "I am" with a gender
        playerGenderProblems(
          message,
          playerLines.has(key),
          isVasquezLine(key)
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
    ['Você está pronto', 'masculine'],
    ['Você está pronta', 'feminine'],
    ['conhecê-la', 'feminine'],
    [', campeã', 'feminine'],
    [', campeão', 'masculine'],
    [', cara', 'masculine'],
    ['Obrigada', 'feminine'],
    ['a comandante', 'feminine'],
    ['do comandante', 'masculine'],
  ])('tells that "%s" is %s', (phrase, gender) => {
    expect(genderOf(phrase)).toBe(gender);
  });

  it('allows only lines that still need it', () => {
    const playerLines = playerLineKeys(PT_BR);
    const stale = [...ALLOWED.keys()].filter(
      (key) =>
        !(key in PT_BR) ||
        playerGenderProblems(
          PT_BR[key],
          playerLines.has(key),
          isVasquezLine(key)
        ).length === 0
    );
    expect(stale).toEqual([]);
  });
});
