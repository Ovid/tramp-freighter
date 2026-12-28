import { describe, expect, it } from 'vitest';

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { ALL_NPCS, FATHER_OKONKWO } from '@game/data/npc-data.js';
import { translatorFor } from '@i18n/index.js';
import ID from '@i18n/locales/id/index.js';

import { FAMILIAR, FORMAL } from '../indonesian-address.js';
import { shownTexts } from '../message-texts.js';
import { playerLineKeys } from '../player-lines.js';

/**
 * One game term, one word, so the player recognises in dialogue what the
 * panels name. Each row is a rejected translation and the one the game uses.
 */
const REJECTED = [
  [/hutang|piutang/iu, 'utang (debt)'],
  [/(?<!\p{L})badan kapal/iu, 'lambung (hull)'],
  [/(?:pendukung|penyokong) (?:ke)?hidup/iu, 'penunjang kehidupan'],
  [/lubang (?:ulat|hitam)/iu, 'lubang cacing (wormhole)'],
  [/bajak/iu, 'perompak (pirates)'],
  [/barang(?: yang)? terbatas/iu, 'barang yang dibatasi (restricted)'],
  [/(?<!\p{L})(?:lintah darat|tengkulak)/iu, 'rentenir (loan shark)'],
  [/(?<!\p{L})(?:broker|perantara) informasi/iu, 'makelar informasi'],
  [/(?<!\p{L})(?:upgrade|di-?upgrade)/iu, 'peningkatan (upgrade)'],
  [/(?<!\p{L})(?:cargo|wormhole|fuel)(?!\p{L})/iu, 'the Indonesian word'],
  [/(?<!\p{L})(?:merapat|biaya dok)/iu, 'berlabuh, biaya labuh (docking)'],
  // Lambung is also the stomach
  [/lambungmu/iu, 'lambung kapalmu (your hull)'],
  [/penunjang kehidupan darurat/iu, 'gangguan penunjang kehidupan (failure)'],
  [/beres-beres/iu, 'lunasi, bayar (settle a debt)'],
  [/jalur kredit/iu, 'fasilitas kredit (a jalur is a wormhole lane)'],
  [/tombol piala/iu, 'tombol medali: the button shows a medal'],
  // English idioms copied word for word
  [
    /lebih sering daripada tidak|tumbuh di pohon|pilot hijau|menyegarkan|nyaris tidak(?!\p{L}| \p{L})|tip yang murah hati|mendengung hidup|tali nyawa|urusan rumah|(?<!\p{L})uang yang sebenarnya|jauh kurang/iu,
    'what an Indonesian would say',
  ],
  // Good Indonesian that says something else than the English
  [/hanya meleset/iu, 'meleset tidak sampai (within, an upper bound)'],
  [
    /kebanyakan (?:orang, sepetak|kapten cuma)/iu,
    'terlalu banyak: kebanyakan before a noun is also "most"',
  ],
  [/catatan bersih seperti/iu, 'catatanmu yang bersih (your clean record)'],
  [
    /melewati rute yang dikenal/iu,
    'di luar rute: melewati is also "by way of"',
  ],
  // Malaysian Malay, and Malay senses of words Indonesian also has
  [
    /(?<!\p{L})(?:kerana|cuba|mencuba|beza|berbeza|wang|polis|bilik|kereta|syarikat|tarikh|tetapan|perisian|kakitangan|pejabat|cakap|bercakap|sahaja|taklimat|awak (?:mahu|punya|boleh)|mahu|hendaklah|muat turun|laman web|tandas|percuma|senarai|pautan|semasa ini|manakala|bateri|enjin|ubat|hospital|doktor|nombor|kualiti|aktiviti|universiti)(?!\p{L})/iu,
    'the Indonesian word, not the Malay',
  ],
  // Jakarta slang
  [
    /(?<!\p{L})(?:gue|gua|gw|lu|lo|elo|elu|bokap|nyokap|cuy|anjir)(?!\p{L})/iu,
    'aku and kamu: nobody here is from Jakarta',
  ],
  // Common misspellings
  [
    /(?<!\p{L})(?:di (?:ambil|beli|jual|buat|kirim|pakai)|resiko|ijin|nasehat|praktek|sekedar|hembus|jaman|analisa|aktifitas|kwalitas|faham|antri|milyar)(?!\p{L})/iu,
    'the standard spelling',
  ],
];

/** Colloquial words that formal characters never say */
const CASUAL =
  /(?<!\p{L})(?:nggak|enggak|gak|ga|udah|aja|gimana|kayak|makasih|banget|bikin|nih|dong|deh|sih|tuh|mas|mbak|aku|ku(?:ambil|antar|atur|awasi|bagikan|bantu|bawa|bayar|beri|buat|dengar|hitung|ingat|jaga|jamin|kasih|kenal|kira|lihat|mau|pegang|pikir|pinjami|tahu|talangi|tanya|tebak|urus)\p{L}*)(?!\p{L})/iu;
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

// The texts, not the message, whose placeholders have English names
const keysMatching = (pattern, keys = Object.keys(ID)) =>
  keys.filter((key) =>
    shownTexts(ID[key], 'id').some((text) => pattern.test(text))
  );

describe('Indonesian wording', () => {
  // Indonesian puts prefixes on verbs, and ku- is aku on the front of one
  it.each(['Kamu berhutang ₡500.', 'Kapal itu dibajak.'])(
    'rejects %s, whatever the prefix',
    (text) => {
      expect(REJECTED.some(([pattern]) => pattern.test(text))).toBe(true);
    }
  );

  it('counts ku- as aku, and Mas and Mbak, but not words that only look like them', () => {
    expect('Ada yang bisa kubantu?').toMatch(CASUAL);
    expect('Silakan, Mbak.').toMatch(CASUAL);
    expect('Logam mulia, emas.').not.toMatch(CASUAL);
    expect('Kunjungan itu kurang lama, kuncinya hilang.').not.toMatch(CASUAL);
  });

  it.each(REJECTED)('never uses %s: the game says %s', (pattern) => {
    expect(keysMatching(pattern)).toEqual([]);
  });

  it.each(FORMAL_IDS)('%s uses no casual words, and says saya', (id) => {
    const playerLines = playerLineKeys(ID);
    const prefixes = [
      `dialogue.${id}.`,
      `npc.${id}.tip.`,
      ...(ALSO_SPOKEN[id] ?? []),
    ];
    const lines = prefixes.map((prefix) =>
      Object.keys(ID).filter(
        (key) => key.startsWith(prefix) && !playerLines.has(key)
      )
    );
    // A prefix that matches nothing would quietly check nothing
    expect(prefixes.filter((_, i) => lines[i]?.length === 0)).toEqual([]);
    expect(keysMatching(CASUAL, lines.flat())).toEqual([]);
  });

  it('has the captain call Father Okonkwo Pastor, never Anda or kamu', () => {
    const lines = [...playerLineKeys(ID)].filter((key) =>
      key.startsWith(`dialogue.${FATHER_OKONKWO.id}.`)
    );
    expect(lines.length).toBeGreaterThan(0);
    for (const pattern of [FORMAL, FAMILIAR, /(?<!\p{L})Bapak(?!\p{L})/iu]) {
      expect(keysMatching(pattern, lines)).toEqual([]);
    }
  });

  // The notice shows one of these alone, so each must name what was offered
  it('has Father Okonkwo say in every refusal that the gift is medicine', () => {
    const refusals = Object.keys(ID).filter((key) =>
      key.startsWith('game.config.okonkwo.noRoom.')
    );
    expect(refusals.length).toBeGreaterThan(0);
    expect(keysMatching(/obat-obatan/iu, refusals)).toEqual(refusals);
  });

  it.each(Object.keys(PASSENGER_CONFIG.TYPES))(
    'calls a %s passenger the same on the job board and in the manifest',
    (type) => {
      const t = translatorFor('id');
      expect(t('cargo.manifest.passengerType', { type })).toBe(
        t('jobs.board.passengerType', { type })
      );
    }
  );
});
