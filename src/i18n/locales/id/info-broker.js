/** @fileoverview Indonesian messages for the information broker. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'infoBroker.panel.close': 'Tutup panel makelar informasi',
  'infoBroker.panel.title': 'Makelar Informasi: {systemName}',
  'infoBroker.panel.sections': 'Bagian makelar informasi',
  'infoBroker.panel.purchaseTab': 'Beli Informasi',
  'infoBroker.panel.marketDataTab': 'Data Pasar',
  'infoBroker.panel.rumors': 'Desas-desus Pasar',
  'infoBroker.panel.rumorsDescription':
    'Beli desas-desus untuk mendapat petunjuk tentang keadaan pasar dan peluang.',
  'infoBroker.panel.buyRumor': 'Beli Desas-desus ({cost})',
  'infoBroker.panel.rumorPurchased': 'Desas-desus berhasil dibeli',
  'infoBroker.panel.intelligence': 'Informasi Sistem',
  'infoBroker.panel.intelligenceDescription':
    'Beli daftar harga pasar terkini di sistem yang terhubung.',
  'infoBroker.panel.noIntelligence':
    'Tidak ada sistem yang informasinya bisa dibeli.',
  'infoBroker.panel.intelligencePurchased':
    'Informasi tentang {systemName} berhasil dibeli',
  'infoBroker.panel.unknownSystem': 'Sistem Tidak Dikenal',
  'infoBroker.panel.wasCost': ' (semula {cost})',
  'infoBroker.panel.current': 'Terkini',
  'infoBroker.panel.purchase': 'Beli',
  'infoBroker.panel.discountApplied': 'Diskon NPC Berlaku',
  'infoBroker.panel.discount':
    '{npcName} memberimu diskon {percent} untuk layanan informasi.',
  'infoBroker.panel.discountIncluded':
    'Semua harga di atas sudah termasuk diskon ini.',
  'infoBroker.panel.knownPrices': 'Harga Hari Ini di Sistem yang Diketahui',
  'infoBroker.panel.noMarketData':
    'Belum ada data pasar. Beli informasi atau kunjungi sistem lain untuk mengumpulkan data harga.',
  'infoBroker.panel.back': 'Kembali ke Stasiun',
  'infoBroker.source.visited': 'Dikunjungi',
  'infoBroker.source.broker': 'Makelar Informasi',
  'infoBroker.source.orbit': 'Hanya dari orbit',
  'infoBroker.source.unknown': 'Tidak diketahui',
  'infoBroker.visit.neverDocked': 'Pernah dikunjungi, belum pernah berlabuh',
  'infoBroker.visit.noData': 'Tidak ada data harga',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {Harga terkini} other {Terakhir dikunjungi # hari lalu}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {Harga terkini} other {Laporan dibeli # hari lalu}}',
};
export default ID;
