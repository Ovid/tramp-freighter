/** @fileoverview Indonesian messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': 'Kapal tua, utang menumpuk, dan langit untuk diseberangi',
  'view.shipNaming': 'Beri Nama Kapalmu',
  'view.orbit': 'Peta Bintang',
  'view.station': 'Stasiun',
  'view.encounter': 'Insiden',
  'view.pavonisRun': 'Pelayaran Pavonis',
  'view.epilogue': 'Epilog',
  'title.continueGame': 'Lanjutkan Permainan',
  'title.newGame': 'Permainan Baru',
  'title.version': 'v{version}',
  'title.loadError':
    'Permainan tersimpan tidak bisa dimuat. Memulai permainan baru akan menggantikannya.',
  'title.loadError.corrupted':
    'Berkas simpanannya rusak dan tidak bisa dibaca.',
  'title.loadError.incompatible':
    'Permainan itu disimpan oleh versi yang tidak bisa dibaca versi ini.',
  'title.loadError.invalid':
    'Isinya memuat data yang tidak diterima versi permainan ini.',
  'title.loadError.unreadable': 'Terjadi kesalahan saat memuatnya.',
  'title.loadError.copyKept':
    'Salinan simpanan yang gagal dimuat tetap disimpan. ',
  'title.loadError.download': 'Unduh permainan tersimpan',
  'title.rejectedSave.discard': 'Buang salinan',
  'title.rejectedSave.confirmDiscard':
    'Salinan akan dihapus untuk selamanya. Unduh dulu jika mungkin masih kamu perlukan.',
  'title.rejectedSave.discardConfirm': 'Buang',
  'title.loadRepair.heading':
    'Ada data rusak dalam permainan tersimpanmu, dan sudah diperbaiki saat dimuat.',
  'title.loadRepair.credits':
    'Jumlah kreditmu tidak bisa dibaca dan diatur ulang menjadi nol.',
  'title.loadRepair.stats':
    'Beberapa statistik sepanjang permainan tidak bisa dibaca dan diatur ulang menjadi nol.',
  'title.loadRepair.quirks':
    'Tabiat kapal yang tidak dikenal versi permainan ini telah dihapus.',
  'title.loadRepair.upgrades':
    'Peningkatan yang tidak dikenal versi permainan ini telah dihapus.',
  'title.confirmNewGame.title': 'Mulai Permainan Baru',
  'title.confirmNewGame.message':
    'Memulai permainan baru akan menimpa simpanan yang ada. Lanjutkan?',
  'title.shipNaming.suggestion.serendipity': 'Kebetulan Indah',
  'title.shipNaming.suggestion.lucky_break': 'Nasib Mujur',
  'title.shipNaming.suggestion.second_chance': 'Kesempatan Kedua',
  'title.shipNaming.suggestion.wanderer': 'Pengembara',
  'title.shipNaming.suggestion.free_spirit': 'Jiwa Bebas',
  'title.shipNaming.suggestion.horizons_edge': 'Tepi Cakrawala',
  'title.shipNaming.suggestion.stardust_runner': 'Pelari Debu Bintang',
  'title.shipNaming.suggestion.cosmic_drifter': 'Kelana Kosmis',
  'title.shipNaming.title': 'Beri Nama Kapalmu',
  'title.shipNaming.story':
    'Sudah bertahun-tahun kamu mengangkut kargo, dan kamu lelah. Yang kamu inginkan hanyalah cukup kredit untuk pensiun di tempat yang tenang. Tapi kapalmu sudah tua, dan kamu berutang {debt} kepada Marcus Cole, dengan bunga yang terus berjalan.',
  'title.shipNaming.description': 'Kapalnya mau kamu beri nama apa?',
  'title.shipNaming.placeholder': 'Nama kapal…',
  'title.shipNaming.inputLabel': 'Nama kapal',
  'title.shipNaming.blank':
    'Kapalmu perlu nama. Ketik sendiri, atau pilih dari saran.',
  'title.shipNaming.suggestions': 'Saran:',
  'title.shipNaming.confirm': 'Konfirmasi',
  'common.ok': 'Oke',
  'common.cancel': 'Batal',
  'common.captain': 'Kapten',
  'nav.distance': '{distance, number, ::.0}\u00a0{unit}',
  'nav.distanceLy': '{distance, number, ::.0}\u00a0tc',
  'nav.lightYears': 'tahun cahaya',
  'nav.lightYearsAbbr': 'tc',
  'nav.connection.summary':
    '{distance, number, ::.0}\u00a0tc • {fuel} bahan bakar • {days}',
  'nav.connection.details':
    '{distance, number, ::.0} tahun cahaya, {fuel} bahan bakar, {days}',
  'common.percent': '{value, number}%',
  'common.credits': '₡{amount, number}',
  'common.creditRange': '₡{min, number}–₡{max, number}',
  'common.days': '{count, number} hari',
  'cargo.salvaged': 'Barang temuan',
  'cargo.unknownOrigin': 'Tidak diketahui',
  'danger.distress.description':
    'Sebuah kapal sipil memancarkan sinyal darurat. Mesinnya mati dan awaknya butuh bantuan.',
  'danger.combat.fleeFailed':
    'Manuver mengelak gagal. Tembakan perompak mengenai lambungmu.',
};
export default ID;
