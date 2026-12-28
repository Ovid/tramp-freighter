/** @fileoverview Indonesian messages for the repair panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'repair.system.hull': 'Lambung',
  'repair.system.engine': 'Mesin',
  'repair.system.lifeSupport': 'Penunjang Kehidupan',
  'repair.panel.close': 'Tutup panel perbaikan',
  'repair.panel.title': 'Perbaikan: {system}',
  'repair.panel.errorTitle': 'Perbaikan: Kesalahan',
  'repair.panel.loadError':
    'Kesalahan data sistem: panel perbaikan tidak bisa dimuat. Silakan mulai ulang permainan.',
  'repair.panel.back': 'Kembali ke Stasiun',
  'repair.panel.repairFailed': 'Perbaikan gagal: {reason}',
  'repair.panel.freeRepairCompleted': 'Perbaikan gratis selesai: {message}',
  'repair.panel.freeRepairFailed': 'Perbaikan gratis gagal: {reason}',
  'repair.panel.patchApplied':
    'Tambalan darurat dipasang pada {system}. +{days, number} hari.',
  'repair.panel.patchFailed': 'Tambalan darurat gagal: {reason}',
  'repair.panel.cannibalized':
    'Suku cadang sistem lain dikanibal untuk menambal {system}.',
  'repair.panel.cannibalizeFailed': 'Kanibalisasi gagal: {reason}',
  'repair.panel.shipCondition': 'Kondisi Kapal',
  'repair.panel.hullIntegrity': 'Integritas Lambung',
  'repair.panel.conditionLabel': '{label}:',
  'repair.panel.fullyRepaired': 'Kondisi prima',
  'repair.panel.repairFull': 'Penuh ({cost})',
  'repair.panel.repairAmount': '+{amount}% ({cost})',
  'repair.panel.repairOptions': 'Pilihan Perbaikan',
  'repair.panel.repairAll': 'Perbaiki Semua sampai Penuh ({cost})',
  'repair.panel.emergencyPatch': 'Tambalan Darurat',
  'repair.panel.emergencyWarning':
    'Perbaikan seadanya sampai kondisi minimum layak terbang. Butuh {days, number} hari per sistem.{passengers, select, yes { Penumpangmu akan kesal karena tertunda (ongkos berkurang).} other {}}',
  'repair.panel.patchButton': 'Tambal Darurat {system} (+{days, number} hari)',
  'repair.panel.cannibalizeHeading': 'Kanibalisasi Sistem',
  'repair.panel.cannibalizeWarning':
    'Korbankan suku cadang dari sistem lain. 50% terbuang sia-sia (biaya 1,5 kali).',
  'repair.panel.cannibalizeTarget':
    'Perbaiki {system} ({current}% → {target}%)',
  'repair.panel.cannibalizeNeed': 'Butuh {required}% dari donor:',
  'repair.panel.donor': '{system} ({condition}%, maks {max}%)',
  'repair.panel.donorLabel': 'Kanibal {system}',
  'repair.panel.cannibalizeButton': 'Kanibal ({allocated}/{required}%)',
  'repair.panel.npcDiscountHeading': 'Diskon NPC Berlaku',
  'repair.panel.npcDiscount':
    '{npc} memberimu diskon {percent} untuk layanan perbaikan.',
  'repair.panel.discountIncluded':
    'Semua harga perbaikan di atas sudah termasuk diskon ini.',
  'repair.panel.freeRepair': 'Perbaikan Gratis',
  'repair.panel.tier.family': 'Tingkat Keluarga: ',
  'repair.panel.tier.trusted': 'Tingkat Dipercaya: ',
  'repair.panel.tierLimit': 'Perbaikan kerusakan lambung hingga {percent}%',
  'repair.panel.tierLimitPerVisit':
    'Perbaikan kerusakan lambung hingga {percent}% (sekali per kunjungan)',
  'repair.panel.oncePerVisit': 'Hanya sekali per kunjungan',
  'repair.panel.willRepair': 'Akan diperbaiki: {percent} kerusakan lambung',
  'repair.panel.noDamage': 'Tidak ada kerusakan lambung untuk diperbaiki',
  'repair.panel.getFreeRepair': 'Ambil Perbaikan Gratis',
  'repair.panel.requirementsHeading': 'Syarat Perbaikan Gratis',
  'repair.panel.requirementsNotMet': 'Syarat belum terpenuhi',
  'repair.panel.tierRequirements': 'Syarat Tingkat:',
  'repair.panel.noNpcs':
    'Tidak ada NPC di stasiun ini yang bisa memberi perbaikan gratis.',
};
export default ID;
