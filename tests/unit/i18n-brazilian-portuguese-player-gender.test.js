import { describe, expect, it } from 'vitest';

import PT_BR from '@i18n/locales/pt-BR/index.js';

import { shownTexts } from '../message-texts.js';
import { playerLineKeys } from '../player-lines.js';

/**
 * The player has no gender in the game, so no Portuguese line may give them
 * one: "bem-vindo", "você está pronto", and the player's own "obrigado" all
 * assume a man. Captain Vasquez has none either. Heuristic: it catches the
 * common shapes, not every one; a line that trips it but is fine goes in
 * ALLOWED.
 */

// Words in -o or -a that don't agree with anyone after "you are"
const NOT_AGREEING = new Set([
  'a',
  'o',
  'agora',
  'algo',
  'como',
  'fora',
  'justo',
  'mesmo',
  'nas',
  'nos',
  'para',
  'pouco',
  'pra',
  'quando',
  'uma',
]);
const AGREEING = /(?:[oa]s?|or|ora|ão|ã|ona|bom|mau)$/u;
// Gerunds ("está aprendendo") never agree
const GERUND = /ndo$/u;

const ADVERBS = String.raw`(?:\s+(?:muito|tão|mais|bem|já|ainda|sempre|quase|realmente|pouco|mesmo|também|um|uma))*`;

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

// "I am ...", checked only in the player's own lines
const BY_PLAYER = after('sou|estou|tô|estava|serei|fico|fiquei|fui|me sinto');
const THANKS = /(?<!\p{L})obrigad[oa](?!\p{L})/giu;

// Words that can only describe the player when said to them
const ADDRESS =
  /(?<!\p{L})(?:(?:bem-)vind[oa]s?|(?:car[oa]|meu|minha) (?:comandante|amig[oa])|vê-l[oa]|conhecê-l[oa]|ajudá-l[oa]|(?:um|uma|outro|outra|o|a) (?:comandante))(?!\p{L})/giu;

// The formal "you", which the captain may say to Father Okonkwo but nobody may
// say to the captain
const FORMAL =
  /(?<!\p{L})(?:[oa]|[dn][oa]|ao|à|pel[oa]|pr[oa]) senhora?(?!\p{L})/giu;

// A gendered noun as a form of address: "Sem problema, amigo."
const VOCATIVE =
  /, (?:amig[oa]|parceir[oa]|sóci[oa]|campe(?:ão|ã)|filh[oa]|garot[oa]|moç[oa]|irm(?:ão|ã)|viajante amig[oa]|companheir[oa]|cara|senhor|senhora)(?=\s*[,!?.;…”*]|$)/giu;

// An article or adjective would give Vasquez a gender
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

/** The gendered phrases in one message; player lines also check "estou" */
function playerGenderProblems(message, isPlayerLine) {
  const found = shownTexts(message, 'pt-BR').flatMap((text) => [
    ...(isPlayerLine
      ? [...agreeing(BY_PLAYER, text), ...(text.match(THANKS) ?? [])]
      : [
          ...agreeing(TO_PLAYER, text),
          ...agreeing(TO_PLAYER_BARE, text),
          ...agreeing(TO_PLAYER_WHEN, text),
          ...(text.match(FORMAL) ?? []),
        ]),
    ...(text.match(ADDRESS) ?? []),
    ...(isPlayerLine ? [] : (text.match(VOCATIVE) ?? [])),
    ...(text.match(VASQUEZ) ?? []),
  ]);
  // The options of a choice share the text around it
  return [...new Set(found)];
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
    ['Como posso ajudar o senhor hoje?', 'o senhor'],
    ['Isto é da senhora.', 'da senhora'],
    ['Você parece um pouco cansado.', 'Você parece um pouco cansado'],
    ['Você já está pronto?', 'Você já está pronto'],
    ['Você também é novo aqui.', 'Você também é novo'],
    ['Você deve estar cansada.', 'Você deve estar cansada'],
    ['Avise quando estiver pronto.', 'quando estiver pronto'],
    ['Você é um bom piloto.', 'Você é um bom'],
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

  it('accepts wording with no gender', () => {
    for (const text of [
      'Boas-vindas a bordo. Você é gente boa.',
      'Você está aprendendo, comandante. Que bom ver você.',
      '*está cansado* Entre.',
    ]) {
      expect(playerGenderProblems(text, false), text).toEqual([]);
    }
  });

  it('holds in every message', () => {
    const playerLines = playerLineKeys(PT_BR);
    const problems = Object.entries(PT_BR)
      .filter(([key]) => !ALLOWED.has(key))
      .flatMap(([key, message]) =>
        playerGenderProblems(message, playerLines.has(key)).map(
          (p) => `${key}: ${p}`
        )
      );
    expect(problems).toEqual([]);
  });

  it('allows only lines that still need it', () => {
    const playerLines = playerLineKeys(PT_BR);
    const stale = [...ALLOWED.keys()].filter(
      (key) =>
        !(key in PT_BR) ||
        playerGenderProblems(PT_BR[key], playerLines.has(key)).length === 0
    );
    expect(stale).toEqual([]);
  });
});
