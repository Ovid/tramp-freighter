/** @fileoverview Indonesian messages for the station menu and arrival notices. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'station.menu.undock': 'Bertolak',
  'station.menu.services': 'Layanan',
  'station.menu.backToStation': 'Kembali ke stasiun',
  'station.menu.title': 'Stasiun {system}',
  'station.menu.system': 'Sistem: ',
  'station.menu.distanceFromSol': 'Jarak dari Sol: ',
  'station.menu.jobBoard': 'Papan Pekerjaan',
  'station.menu.finance': 'Keuangan',
  'station.menu.trade': 'Jual Beli',
  'station.menu.refuel': 'Isi Bahan Bakar',
  'station.menu.repairs': 'Perbaikan',
  'station.menu.infoBroker': 'Makelar Info',
  'station.menu.upgrades': 'Peningkatan',
  'station.menu.cargoManifest': 'Manifes Kargo',
  'station.menu.shipStatus': 'Status Kapal',
  'station.jobFailed.title': 'Pekerjaan Gagal',
  'station.jobFailed.cargoLost': '{title}. Kargonya hilang.',
  'station.jobFailed.kidnapped': '{title}. Penumpangmu diculik perompak.',
  'station.jobFailed.late':
    '{title}. Tenggatnya sudah lewat (tujuan: {destination}).',
  'station.jobFailed.fee': 'Kamu membayar denda pemutusan kontrak {fee}.',
  'station.jobFailed.ban':
    '{station} tidak akan memberimu pekerjaan selama {days, number} hari.',
  'station.people.title': 'ORANG-ORANG',
  'station.arrival.fee': 'Biaya labuh {fee}.',
  'station.arrival.feeDiscount':
    'Biaya labuh {fee} (diskon {discount, number}% lewat {npc}).',
  'station.arrival.debt': '{amount} ditambahkan ke utangmu.',
  'station.arrival.gift':
    'Pastor Okonkwo memberimu {qty, number} unit obat-obatan: “{line}”',
  'station.arrival.giftNoRoom': 'Pastor Okonkwo: “{line}”',
};
export default ID;
