import { describe, expect, it } from 'vitest';

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { ALL_NPCS, FATHER_OKONKWO } from '@game/data/npc-data.js';
import { translatorFor } from '@i18n/index.js';
import PT_BR from '@i18n/locales/pt-BR/index.js';

import { playerLineKeys } from '../player-lines.js';

/**
 * One game term, one word, so the player recognises in dialogue what the
 * panels name. Each row is a rejected translation and the one the game uses.
 */
const REJECTED = [
  [/(?<!\p{L})capit(?:ão|ã|ães|ãs)(?!\p{L})/iu, 'comandante, with no gender'],
  [/(?<!\p{L})(?:navios?|barcos?|espaçonaves?)(?!\p{L})/iu, 'nave (ship)'],
  [/(?<!\p{L})fuselage(?:m|ns)/iu, 'casco (hull)'],
  [/suporte (?:à vida|vital)/iu, 'suporte de vida (life support)'],
  [/buracos? de verme/iu, 'buraco de minhoca (wormhole)'],
  [/(?<!\p{L})reabastec/iu, 'abastecer (refuel)'],
  [/(?<!\p{L})aduan/iu, 'alfândega (customs)'],
  [/(?<!\p{L})(?:acoplar|acoplad[oa]s?|docagem)(?!\p{L})/iu, 'atracar (dock)'],
  [/(?<!\p{L})(?:tarifa|taxa) de (?:doca|docagem)/iu, 'taxa de atracação'],
  [/(?<!\p{L})bodegas?(?!\p{L})/iu, 'porão (cargo hold)'],
  [/(?<!\p{L})(?:quadro|painel) de (?:trabalho|missõ)/iu, 'mural de trabalhos'],
  [/mercadorias? (?:regulad|controlad)/iu, 'mercadoria restrita'],
  [/(?<!\p{L})manias?(?!\p{L})/iu, 'peculiaridade (ship quirk)'],
  [/chamad[oa]s? de socorro/iu, 'pedido de socorro (distress call)'],
  [/(?<!\p{L})(?:upgrades?|aprimoramentos?)(?!\p{L})/iu, 'melhoria (upgrade)'],
  [/(?<!\p{L})(?:remédios?|medicina)(?!\p{L})/iu, 'medicamentos (medicine)'],
  [/(?<!\p{L})karma(?!\p{L})/iu, 'carma'],
  [/(?<!\p{L})usurári/iu, 'agiota (loan shark)'],
  [/ruptura (?:no|do) casco/iu, 'rombo no casco (hull breach)'],
  // Repairs sells a "Completo" beside it, so this read as one more repair
  [/^reparo completo$/iu, 'em perfeito estado (fully repaired)'],
  [/condição d[oa] (?:nave|motor)/iu, 'estado da nave, estado do motor'],
  [
    /(?:inteligência|análises?) de mercado/iu,
    'informações de mercado (market intelligence)',
  ],
  // Quitar is to pay the whole debt off, and the fee is on any payment
  [/quitaç(?:ão|ões) antecipad/iu, 'pagamento antecipado (early repayment)'],
  [
    /compaixão pel[oa]s/iu,
    'compaixão (medicamentos): the pity is for the player',
  ],
  // Tanaka projetou the drive: she designed it
  [/do que (?:eu )?projetei/iu, 'do que eu previa (than I projected)'],
  // "5 Tecnologia proibida" doesn't agree
  [/\{quantity\} \{good\}/u, '{quantity} × {good}'],
  // Sol is also the everyday word for the Sun, which always takes an article.
  // "No Sol" would be inside it, so a place is a Estação Sol or o sistema Sol.
  [
    /(?<!\p{L})(?:de|em|no|com|por|para|pra|até) Sol(?!\p{L})/iu,
    'do Sol, na Estação Sol, or no sistema Sol',
  ],
  // As a subject it takes no preposition to give it away
  [/[.!?] Sol \p{L}/u, 'Estação Sol, or o sistema Sol'],
  // "A rota de medicamentos do Sol pra Alfa Centauri" is medicine from the Sun
  [/(?<!\p{L})do Sol (?:para|pra) /iu, 'da Estação Sol para'],
  [
    /seu passageiro(?!\p{L})|passageiro levado|ele oferece uma gorjeta/iu,
    'sua passageira rica, quem viaja com você: the passenger can be a woman',
  ],
  [
    /colônia Meridian/iu,
    'missão de colonização da Meridian: the Meridian is the ship',
  ],
  // With no noun it is the occult, or the unknown
  [/(?<!\p{L})o oculto(?!\p{L})/iu, 'a carga oculta (hidden cargo)'],
  // Poupar erros is to spare the mistakes, not the people who would make them
  [/(?<!\p{L})poupar algu(?:ns|mas) d/iu, 'poupar alguém de (save from)'],
  [/minha criança/iu, 'alma querida, viajante: Okonkwo speaks to an adult'],
  // European Portuguese
  [
    /(?<!\p{L})(?:ecrãs?|ficheiros?|equipas?|telemóve(?:l|is)|connosco|registos?|facto|contactos?)(?!\p{L})/iu,
    'the Brazilian word or spelling',
  ],
  [
    /(?<!\p{L})(?:estou|está|estão|estava|estamos) a \p{L}+r(?!\p{L})/iu,
    'a gerund: está fazendo, never está a fazer',
  ],
];

// "Estrela de Barnard" takes an article, so a bare star name cannot follow a
// preposition: "em Estrela de Barnard". "No sistema {system}" can.
const BARE_STAR_NAME =
  /(?<!\p{L})(?:a|ao|de|do|da|em|no|na|que|para|pra|até|desde|por) \{(?:system|systemName|destination|giver|station)\}/iu;
// Always Delta Pavonis, which takes no article
const FIXED_STAR = ['endgame.postCredits.colony'];

// "Chefe de Estação Kowalski" takes one too: "a Chefe de Estação …"
const BARE_NPC_NAME =
  /(?<!\p{L})(?:a|de|em|para|pra|com|por|sem) \{(?:npc|npcName|name)\}/iu;

// Contractions of casual speech, and te beside você
const CASUAL =
  /(?<!\p{L})(?:tá|tô|cê|pra|pras|pro|pros|te|teu|tua|contigo|né|peraí)(?!\p{L})/iu;
const FORMAL_IDS = ALL_NPCS.filter((npc) => npc.register === 'vous').map(
  (npc) => npc.id
);

// What formal characters say outside a conversation
const ALSO_SPOKEN = {
  cole_sol: [
    'game.mission.cole.',
    'narrative.time_debt_warning.',
    'narrative.cole_first_payment_hint.',
  ],
  okonkwo_ross154: ['game.config.okonkwo.'],
  tanaka_barnards: [
    'narrative.tanaka_intro.',
    'endgame.pavonisRun.',
    'epilogue.tanaka.',
  ],
};

const keysMatching = (pattern, keys = Object.keys(PT_BR)) =>
  keys.filter((key) => pattern.test(PT_BR[key]));

describe('Brazilian Portuguese wording', () => {
  it.each(REJECTED)('never uses %s: the game says %s', (pattern) => {
    expect(keysMatching(pattern)).toEqual([]);
  });

  it('puts no bare star name after a preposition', () => {
    expect(keysMatching(BARE_STAR_NAME)).toEqual(FIXED_STAR);
  });

  it('puts no bare NPC name after a preposition', () => {
    expect(keysMatching(BARE_NPC_NAME)).toEqual([]);
  });

  // Everyone says você, because the formal o senhor or a senhora would give
  // the player a gender. So a formal character sounds formal by the wording.
  it.each(FORMAL_IDS)('%s uses no casual contractions', (id) => {
    const playerLines = playerLineKeys(PT_BR);
    const prefixes = [
      `dialogue.${id}.`,
      `npc.${id}.tip.`,
      ...(ALSO_SPOKEN[id] ?? []),
    ];
    const lines = prefixes.map((prefix) =>
      Object.keys(PT_BR).filter(
        (key) => key.startsWith(prefix) && !playerLines.has(key)
      )
    );
    // A prefix that matches nothing would quietly check nothing
    expect(prefixes.filter((_, i) => lines[i]?.length === 0)).toEqual([]);
    const spoken = lines.flat();
    expect(keysMatching(CASUAL, spoken)).toEqual([]);
  });

  it('has the captain call Father Okonkwo o senhor, never você', () => {
    const lines = [...playerLineKeys(PT_BR)].filter((key) =>
      key.startsWith(`dialogue.${FATHER_OKONKWO.id}.`)
    );
    expect(lines.length).toBeGreaterThan(0);
    expect(keysMatching(/(?<!\p{L})vocês?(?!\p{L})/iu, lines)).toEqual([]);
  });

  it.each(Object.keys(PASSENGER_CONFIG.TYPES))(
    'calls a %s passenger the same on the job board and in the manifest',
    (type) => {
      const t = translatorFor('pt-BR');
      expect(t('cargo.manifest.passengerType', { type })).toBe(
        t('jobs.board.passengerType', { type })
      );
    }
  );
});
