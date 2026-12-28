/** @fileoverview Indonesian messages for the cargo manifest and cargo storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'cargo.units': '{count, number} unit',
  'cargo.perUnit': '{price}/unit',
  'cargo.capacity': 'Kapasitas:',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity} unit',
  'cargo.empty': 'Tidak ada kargo',
  'cargo.age': '{days, plural, =0 {hari ini} other {# hari lalu}}',
  'cargo.stack.qty': 'Jml: {qty}',
  'cargo.stack.qtyAndPrice': 'Jml: {qty} | Harga beli: {price}/unit',
  'cargo.manifest.close': 'Tutup manifes kargo',
  'cargo.manifest.title': 'MANIFES KARGO: {ship}',
  'cargo.manifest.capacitySplit':
    '(kargo: {cargo} + ruang penumpang: {passengers})',
  'cargo.manifest.passengers': 'Penumpang',
  'cargo.manifest.type': 'Jenis:',
  'cargo.manifest.passengerType':
    '{type, select, refugee {Pengungsi} business {Pebisnis} wealthy {Orang Kaya} scientist {Ilmuwan} family {Keluarga} other {Tidak diketahui}}',
  'cargo.manifest.cargoSpace': 'Ruang kargo:',
  'cargo.manifest.destination': 'Tujuan:',
  'cargo.manifest.satisfaction': 'Kepuasan:',
  'cargo.manifest.cargo': 'Kargo',
  'cargo.manifest.hiddenCompartment': 'Kompartemen tersembunyi',
  'cargo.manifest.totalValue': 'Nilai Total:',
  'cargo.manifest.illegal': 'Ilegal: disita bea cukai di semua sistem',
  'cargo.manifest.restricted': 'Dibatasi di sini: bisa disita bea cukai',
  'cargo.manifest.quantity': 'Jumlah:',
  'cargo.manifest.purchasedAt': 'Dibeli di:',
  'cargo.manifest.purchasePrice': 'Harga beli:',
  'cargo.manifest.purchased': 'Dibeli:',
  'cargo.manifest.currentValue': 'Nilai saat ini:',
  'cargo.jettison.button': 'Buang',
  'cargo.jettison.label': 'Buang {good}',
  'cargo.jettison.labelHidden': 'Buang {good} dari kompartemen tersembunyi',
  'cargo.jettison.units': 'Jumlah unit yang dibuang',
  'cargo.jettison.confirm': 'Konfirmasi pembuangan',
  'cargo.storage.emptyStore': 'Tidak ada kargo yang bisa dititipkan',
  'cargo.storage.emptyRetrieve': 'Ruang kargomu penuh',
  'cargo.storage.oneLess':
    '{mode, select, store {Titipkan} other {Ambil}} {good} satu unit lebih sedikit (harga beli {price, number} kredit)',
  'cargo.storage.oneMore':
    '{mode, select, store {Titipkan} other {Ambil}} {good} satu unit lebih banyak (harga beli {price, number} kredit)',
  'cargo.storage.asManyAsFit':
    '{mode, select, store {Titipkan} other {Ambil}} {good} sebanyak yang muat (harga beli {price, number} kredit)',
  'cargo.storage.max': 'Maks',
  'cargo.storage.jobCargo': 'Kargo Pekerjaan (tidak bisa dititipkan)',
  'cargo.storage.selectedStore':
    'Dipilih: {selected} / {limit} ({stored} sudah dititipkan)',
  'cargo.storage.selectedRetrieve':
    'Dipilih: {selected} / {limit} (sisa ruang kargo)',
  'cargo.storage.favorWarning':
    'Menitipkan kargo memakai jatah bantuan {npc}: tidak ada penitipan atau pinjaman lagi darinya selama {days, number} hari.',
  'cargo.storage.confirm':
    '{mode, select, store {Titipkan} other {Ambil}} {count, number} unit',
};
export default ID;
