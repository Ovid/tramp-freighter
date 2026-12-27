import { describe, expect, it } from 'vitest';

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { translatorFor } from '@i18n/index.js';
import ALL_FORMS from '@i18n/locales/es/index.js';

import { catalogFor } from '../captain-forms.js';

// What a captain with no name reads by default: capitán and capitana are only
// for a player who asks for them
const ES = catalogFor(ALL_FORMS);

/**
 * One game term, one Spanish word, so the player recognises in dialogue what
 * the panels name. Each row is a rejected translation and the one the game
 * uses. Vocabulary is neutral Latin American.
 */
const REJECTED = [
  [/capit[aá]n(?:a|es|as)?(?!\p{L})/iu, 'comandante, which has no gender'],
  [/(?<!\p{L})barcos?(?!\p{L})/iu, 'nave (ship)'],
  [/(?<!\p{L})buques?(?!\p{L})/iu, 'nave (ship)'],
  [/(?<!\p{L})fuselaje/iu, 'casco (hull)'],
  [/cargamento de (?:trabajo|misión)/iu, 'carga de trabajos (job cargo)'],
  [
    /reabastec|(?<!\p{L})repost|(?<!\p{L})recarga(?:r|s)? (?:de )?combustible/iu,
    'cargar combustible',
  ],
  [/(?<!\p{L})malos? tratos?(?!\p{L})/iu, 'mal negocio; mal trato is abuse'],
  [/(?<!\p{L})peristas?(?!\p{L})/iu, 'traficante (fence)'],
  [/(?<!\p{L})mono(?!\p{L})/iu, 'overol; a mono is a monkey'],
  [/(?<!\p{L})apaño/iu, 'arreglo improvisado'],
  [/profesionalidad/iu, 'profesionalismo'],
  [/(?<!\p{L})(?:los|de|diez) espaciales(?!\p{L})/iu, 'navegantes (spacers)'],
  [/llamadas? de auxilio/iu, 'llamada de socorro (distress call)'],
  [/soporte de vida/iu, 'soporte vital (life support)'],
  [/agujeros? de lombriz/iu, 'agujero de gusano (wormhole)'],
  [/mercanc[ií]as? (?:regulada|controlada)s?/iu, 'mercancía restringida'],
  [/extensor de (?:rango|autonomía)/iu, 'extensor de alcance'],
  [/(?<!\p{L})manías?(?!\p{L})/iu, 'peculiaridad (ship quirk)'],
  [/tablero de (?:trabajos|misiones)/iu, 'tablón de trabajos (job board)'],
  [/tasas? de (?:atraque|muelle)/iu, 'tarifa de atraque (docking fee)'],
  [/(?<!\p{L})coste/iu, 'costo'],
  [/(?<!\p{L})ordenador(?:es)?(?!\p{L})/iu, 'computadora'],
  [
    /(?<!\p{L})(?:vosotr[oa]s|os|vuestr[oa]s?)(?!\p{L})/iu,
    'ustedes, never vosotros',
  ],
  [/(?<!\p{L})(?:coger|cog[ei]s?)(?!\p{L})/iu, 'tomar, which is safe anywhere'],
  [
    /(?<!\p{L})(?:el|al|del|un) (?:inspector|agente)(?!\p{L})/iu,
    'la inspectora, una agente: the portrait is a woman',
  ],
  [
    /(?<!\p{L})comprado a(?!\p{L})/iu,
    'precio de compra: a good has no fixed gender',
  ],
  [/(?<!\p{L})confiscarlo(?!\p{L})/iu, 'confiscación, or mercancía … la'],
  [/(?<!\p{L})medicinas?(?!\p{L})/iu, 'medicamentos (medicine)'],
  [/compasión por/iu, 'compasión (medicamentos): the pity is for the player'],
  [/sonar con desprecio/iu, 'restarle importancia (sound dismissive)'],
  [/más o menos para/iu, 'las teclas más y menos: más o menos is roughly'],
  [
    /\{(?:Refugio|Lujo)\}/iu,
    'persona refugiada, persona adinerada: a passenger is a person',
  ],
  [
    /^(?:restringid|regulad)[oa]s?(?!\p{L})/iu,
    'restricción, or mercancía restringida: a good has no fixed gender',
  ],
  [
    /vuelve con tanaka/iu,
    'vuelve a ver a Tanaka: vuelve con can mean take her back there',
  ],
  [
    /(?<!\p{L})(?:tu|al|este|del) pasajero(?!\p{L})/iu,
    'quien viaja contigo, tu pasajera adinerada: the passenger can be a woman',
  ],
  [
    /alguna duda/iu,
    '¿Es tu decisión final?: the button that agrees says sí, which would mean doubt',
  ],
  [
    /probabilidad de llamadas de socorro/iu,
    'probabilidad de éxito de la llamada: the call is the player’s own',
  ],
];

// "Estrella de Barnard" takes an article, so a bare star name cannot follow a
// preposition or que: "a Estrella de Barnard". "El sistema {system}" can.
const BARE_STAR_NAME =
  /(?<!\p{L})(?:a|al|de|del|en|que|para|hacia|desde|hasta) \{(?:system|systemName|destination|giver|station)\}/iu;
// Always Delta Pavonis, which takes no article
const FIXED_STAR = ['endgame.postCredits.colony'];

// "Jefe de estación Kowalski" takes an article too: "a Jefe de estación ..."
const BARE_NPC_NAME =
  /(?<!\p{L})(?:a|de|en|para|con|por|sin) \{(?:npc|npcName|name)\}/iu;
// A passenger's name
const FIXED_NPC = ['mission.passenger.description'];

// So does one that a verb follows, or that a comma sets beside a noun: "Sr.
// Lisle desembarca". After a colon it needs none.
const SUBJECT_NAME = /^\{name\} \p{L}|(?:,|(?<!\p{L})que) \{name\}/iu;
// Only Marcus Cole, who has no title
const FIXED_SUBJECT = ['hud.activeMissions.abandon.npc'];

const keysMatching = (pattern) =>
  Object.keys(ES).filter((key) => pattern.test(ES[key]));

describe('Spanish wording', () => {
  it.each(REJECTED)('never uses %s: the game says %s', (pattern) => {
    expect(keysMatching(pattern)).toEqual([]);
  });

  it('puts no bare star name after a preposition', () => {
    expect(keysMatching(BARE_STAR_NAME)).toEqual(FIXED_STAR);
  });

  it('puts no bare NPC name after a preposition', () => {
    expect(keysMatching(BARE_NPC_NAME).sort()).toEqual(FIXED_NPC);
  });

  it('puts no bare name where a title would need an article', () => {
    expect(keysMatching(SUBJECT_NAME)).toEqual(FIXED_SUBJECT);
  });

  it.each(Object.keys(PASSENGER_CONFIG.TYPES))(
    'calls a %s passenger the same on the job board and in the manifest',
    (type) => {
      const t = translatorFor('es');
      expect(t('cargo.manifest.passengerType', { type })).toBe(
        t('jobs.board.passengerType', { type })
      );
    }
  );
});
