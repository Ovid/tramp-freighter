/** @fileoverview Indonesian messages for the app shell, hooks, narrative, and dialogue chrome. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} - Tramp Freighter Blues',
  'app.loading': 'Memuat permainan…',
  'app.skipToMain': 'Langsung ke konten utama',
  'app.hudLabel': 'HUD permainan',
  'app.devAdminLabel': 'Panel admin pengembang',
  'app.otherTab.title': 'Permainan terbuka di tab lain',
  'app.otherTab.reload': 'Muat Ulang',
  'app.boot.title': 'Gagal Memuat Permainan',
  'app.boot.message':
    'Terjadi kesalahan saat permainan dimulai. Mencoba lagi mungkin membantu; jika terus terjadi, laporkan kesalahan di bawah ini.',
  'app.boot.errorLabel': 'Kesalahan: ',
  'app.boot.retry': 'Coba Lagi',
  'app.scanner.collected':
    'Pemindai: Materi eksotis terdeteksi. Sampel diambil. [{count}/{total}]',
  'app.scanner.alreadyScanned': 'Pemindai: Stasiun ini sudah dipindai.',
  'app.scanner.notFound': 'Pemindai: Tidak ada materi eksotis di sini.',
  'app.passengerMood.delay': 'Penumpangmu kesal karena keterlambatan ini.',
  'app.passengerMood.combat': 'Pertempuran itu membuat penumpangmu ketakutan.',
  'app.passengerMood.lowLifeSupport':
    'Penumpangmu tidak nyaman. Penunjang kehidupan menipis.',
  'app.passengerMood.happier': 'Penumpangmu lebih senang.',
  'app.passengerMood.lessHappy': 'Penumpangmu kurang senang.',
  'app.narrative.label': 'Peristiwa cerita',
  'app.narrative.fuelCost': '{fuel} bahan bakar',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed':
    'Ada masalah dengan percakapan ini, jadi percakapannya ditutup.',
  'app.dialogue.pickerFailed': 'Terjadi kesalahan. Silakan coba lagi.',
  'app.dialogue.close': 'Tutup percakapan',
  'app.dialogue.trust': 'Kepercayaan: {rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready { (Siap!)} tier { ({tier})} other { (Berikutnya: {stage} di {threshold})}}',
  'app.dialogue.questProgress': 'Kemajuan misi',
  'app.dialogue.yourResponse': 'Jawabanmu:',
  'app.dialogue.storeCargo': 'Titip kargo kepada {npc}',
  'app.dialogue.retrieveCargo': 'Ambil kargo dari {npc}',
  'app.encounterOrchestration.failed':
    'Ada masalah dengan insiden ini, jadi insidennya ditutup.',
  'app.encounterOutcome.noChangeInOdds': 'bertempur, peluang tidak berubah',
  'app.encounterOutcome.crewEscalates':
    'awak perompak makin ganas: {tier, select, weak {Lemah} moderate {Sedang} strong {Kuat} other {Berbahaya}} (−{percent}% peluang tempur)',
  'app.encounterOutcome.restrictedConfiscated':
    'Barang yang dibatasi disita bea cukai',
  'app.encounterOutcome.hiddenConfiscated':
    'Kargo tersembunyi ditemukan dan disita',
  'app.encounterOutcome.jobFailed': 'Pekerjaan gagal, kargonya hilang: {job}',
  'app.encounterOutcome.jobKidnapped':
    'Pekerjaan gagal, penumpangnya diculik: {job}',
};
export default ID;
