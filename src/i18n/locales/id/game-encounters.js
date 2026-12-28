/** @fileoverview Indonesian messages for encounter results, failed saves, and Father Okonkwo’s gifts. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'game.combat.nothingToJettison': 'Tidak ada kargo untuk dibuang',
  'game.combat.modifier.poorEngine': 'Kondisi Mesin Buruk',
  'game.combat.modifier.goodKarma': 'Karma Baik',
  'game.combat.modifier.badKarma': 'Karma Buruk',
  'game.combat.modifier.crew':
    '{tier, select, weak {Awak Perompak Lemah} moderate {Awak Perompak Sedang} strong {Awak Perompak Kuat} other {Awak Perompak Berbahaya}}',
  'game.combat.modifier.source':
    '{name} ({kind, select, quirk {tabiat} other {peningkatan}})',
  'game.combat.evasive.success':
    'Kamu berhasil lolos dari perompak dengan manuver mengelak.',
  'game.combat.evasive.lucky':
    'Sistem kapal mujurmu membantumu lolos dari perompak di detik terakhir.',
  'game.combat.evasive.failure':
    'Manuver mengelak gagal. Tembakan perompak mengenai lambung kapalmu.',
  'game.combat.returnFire.success':
    'Kamu mengusir perompak, tetapi sempat terkena beberapa tembakan. Ada goresan baru di lambung kapalmu.',
  'game.combat.returnFire.lucky':
    'Sistem kapal mujurmu membalikkan jalannya pertempuran sehingga kamu unggul.',
  'game.combat.returnFire.failure':
    'Tembakan balasanmu gagal. Perompak naik ke kapal dan menguras ruang kargo.',
  'game.combat.dumpCargo':
    'Kamu membuang kargo untuk mengalihkan perhatian perompak dan lolos dengan selamat.',
  'game.combat.distressCall.success':
    'Patroli menjawab panggilan darurat dan mengusir perompak.',
  'game.combat.distressCall.lucky':
    'Sistem kapal mujurmu memperkuat sinyal darurat di detik terakhir.',
  'game.combat.distressCall.failure':
    'Patroli tidak menjawab. Perompak menyerang selagi kamu menunggu.',
  'game.danger.noEncounter': 'Tidak ada insiden yang sedang berlangsung',
  'game.danger.notAChoice': '“{choice}” bukan pilihan di sini',
  'game.danger.doneTalking': 'Mereka sudah tidak mau bicara.',
  'game.inspection.bribeUnaffordable': 'Kredit tidak cukup untuk menyuap',
  'game.inspection.cooperate':
    '{finding, select, hidden {Mereka menemukan kompartemen tersembunyimu. Ini bakal mahal.} restricted {Raut wajah pemeriksa mengeras. Barang yang dibatasi. Pasti ada denda.} other {Pemeriksaan selesai. Semuanya beres. Pemeriksa mengangguk puas.}}',
  'game.inspection.bribeAccepted':
    'Pemeriksa mengantongi kreditmu dan mempersilakanmu lewat. Rasanya kejadian ini tetap akan tercatat di suatu tempat.',
  'game.inspection.bribeRefused':
    'Pemeriksa menolak kreditmu, mendendamu karena mencoba menyuap, dan memerintahkan pemeriksaan penuh. {finding, select, hidden {Mereka menemukan kompartemen tersembunyimu. Ini bakal mahal.} restricted {Raut wajah pemeriksa mengeras. Barang yang dibatasi. Pasti ada denda.} other {Tidak ada temuan lain.}}',
  'game.inspection.flee':
    'Kamu menginjak gas dan melesat pergi. Pacu darurat itu menghabiskan bahan bakar dan mengguncang lambung.',
  'game.inspection.fleeCaught':
    'Kamu menginjak gas, tetapi kapal patroli mampu mengimbangi. Kamu didenda karena melawan, dan pemeriksa memerintahkan pemeriksaan penuh. {finding, select, hidden {Mereka menemukan kompartemen tersembunyimu. Ini bakal mahal.} restricted {Raut wajah pemeriksa mengeras. Barang yang dibatasi. Pasti ada denda.} other {Tidak ada temuan lain.}}',
  'game.distress.noFuel': 'Bahan bakar tidak cukup untuk menolong',
  'game.distress.noLifeSupport':
    'Penunjang kehidupan tidak cukup untuk menolong',
  'game.distress.respond':
    'Kamu membantu kapal yang kesulitan itu memperbaiki mesinnya. Mereka berterima kasih dan memberimu imbalan.',
  'game.distress.ignore':
    'Kamu mengabaikan panggilan darurat dan melanjutkan perjalanan. Keputusan itu membebani hati nuranimu.',
  'game.distress.loot':
    'Kamu mempreteli kapal yang sedang kesulitan itu untuk diambil suku cadangnya. Awaknya tidak akan melupakan pengkhianatanmu.',
  'game.outcome.holdFull': 'Ruang kargomu penuh. Tidak ada yang bisa diambil.',
  'game.outcome.partialFit':
    'Hanya muat {fitted, number} dari {total, number} unit.',
  'game.save.suspended':
    'Simpanan diubah di tab lain, jadi tab ini berhenti menyimpan. Muat ulang untuk melanjutkan di sini.',
  'game.save.failed': 'Gagal menyimpan. Kemajuan permainanmu bisa hilang',
  'game.config.okonkwo.gave.0':
    'Mereka menyebutnya menimbun. Saya menyebutnya belas kasih. Bawalah kepada yang membutuhkan, dan jauhkan dari mata para pemeriksa.',
  'game.config.okonkwo.gave.1':
    'Ambillah ini. Orang sakit tidak bertanya di zona mana mereka dilahirkan.',
  'game.config.okonkwo.gave.2':
    'Sedikit obat-obatan untuk bekal di jalan. Semoga Tuhan menyertai perjalanan ini, dan berhati-hatilah.',
  'game.config.okonkwo.gaveExtra.0':
    'Hari ini lebih banyak daripada biasanya. Tuhan selalu mencukupkan, dan rupanya para donatur juga.',
  'game.config.okonkwo.gaveExtra.1':
    'Ambillah yang bisa kami sisihkan. Ada orang di luar sana yang lebih membutuhkannya daripada rak-rak kami.',
  'game.config.okonkwo.noRoom.0':
    'Saya punya obat-obatan untuk{register, select, tu {mu} other { Anda}}, tetapi ruang kargo{register, select, tu {mu} other { Anda}} penuh. Lain kali, sediakanlah sedikit tempat untuk belas kasih.',
  'game.config.okonkwo.noRoom.1':
    'Tidak ada tempat? Kalau begitu, biarlah obat-obatan ini tinggal di sini. Di sini pun semuanya tetap mendatangkan kebaikan.',
};
export default ID;
