/** @fileoverview Indonesian messages for trading, ship, repair, and navigation results. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'game.trade.invalidQuantity': 'Jumlah harus bilangan bulat positif',
  'game.trade.noMarketPrice': 'Barang ini tidak punya harga pasar',
  'game.trade.insufficientCredits': 'Kredit tidak cukup',
  'game.trade.noCargoSpace': 'Ruang kargo tidak cukup',
  'game.trade.invalidStack': 'Tumpukan kargo tidak valid',
  'game.trade.jobCargo': 'Kargo pekerjaan tidak bisa dijual',
  'game.trade.notEnoughInStack': 'Jumlah di tumpukan tidak cukup',
  'game.trade.noFence': 'Tidak ada penadah di sini yang mau membelinya',
  'game.ship.refuel.notPositive': 'Jumlah pengisian harus lebih dari nol',
  'game.ship.refuel.beyondCapacity':
    'Tidak bisa mengisi melebihi kapasitas {max}',
  'game.ship.refuel.insufficientCredits':
    'Kredit tidak cukup untuk mengisi bahan bakar',
  'game.ship.repair.invalidSystem': 'Jenis sistem tidak valid',
  'game.ship.repair.notPositive': 'Jumlah perbaikan harus lebih dari nol',
  'game.ship.repair.atMax': 'Kondisi sistem sudah maksimum',
  'game.ship.repair.insufficientCredits': 'Kredit tidak cukup untuk perbaikan',
  'game.ship.repair.exceedsMax': 'Perbaikan akan melebihi kondisi maksimum',
  'game.ship.repair.allAtMax': 'Kondisi semua sistem sudah maksimum',
  'game.ship.repair.insufficientCreditsAll':
    'Kredit tidak cukup untuk perbaikan penuh',
  'game.ship.repair.notCritical':
    '{system, select, hull {Lambung} engine {Mesin} other {Penunjang kehidupan}} tidak rusak kritis',
  'game.ship.repair.canAffordStandard': 'Kreditmu cukup untuk perbaikan biasa',
  'game.ship.repair.donateOnce':
    'Setiap sistem hanya bisa menjadi donor sekali',
  'game.ship.repair.invalidDonor': 'Jenis sistem donor tidak valid',
  'game.ship.repair.donateToItself':
    '{system, select, hull {Lambung} engine {Mesin} other {Penunjang kehidupan}} tidak bisa menjadi donor untuk dirinya sendiri',
  'game.ship.repair.donationNotPositive':
    'Jumlah dari donor harus lebih dari nol',
  'game.ship.repair.donorCritical':
    '{system, select, hull {Lambung} engine {Mesin} other {Penunjang kehidupan}} rusak kritis dan tidak bisa menjadi donor',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {Lambung} engine {Mesin} other {Penunjang kehidupan}} akan turun di bawah kondisi minimum yang aman',
  'game.ship.repair.donationShort':
    'Total dari donor ({donated}) tidak cukup, butuh paling sedikit {required}',
  'game.ship.repair.requiresTrusted':
    'Butuh hubungan tingkat Dipercaya (sekarang {tier})',
  'game.ship.repair.freeUsed':
    'Perbaikan gratis untuk kunjungan ini sudah dipakai',
  'game.ship.repair.invalidHullPercent':
    'Persentase kerusakan lambung tidak valid',
  'game.ship.repair.noHullDamage':
    'Tidak ada kerusakan lambung untuk diperbaiki',
  'game.ship.repair.freeRepaired': '{percent}% kerusakan lambung diperbaiki',
  'game.ship.quirk.unknown': 'Tabiat tidak dikenal',
  'game.ship.quirk.alreadyInstalled': 'Tabiat sudah ada',
  'game.ship.quirk.notInstalled': 'Tabiat tidak ada',
  'game.ship.upgrade.unknown': 'Peningkatan tidak dikenal',
  'game.ship.upgrade.alreadyInstalled': 'Peningkatan sudah terpasang',
  'game.ship.upgrade.notInstalled': 'Peningkatan belum terpasang',
  'game.ship.upgrade.installed': 'Sudah terpasang',
  'game.ship.warning.hull': 'Risiko kehilangan kargo saat melompat',
  'game.ship.warning.engine':
    'Risiko lompatan gagal: sebaiknya segera diperbaiki',
  'game.ship.warning.lifeSupport': 'Kondisi kritis: harus segera diperbaiki',
  'game.ship.cargo.notEnoughInCargo': 'Jumlah di ruang kargo tidak cukup',
  'game.ship.cargo.noHiddenSpace': 'Ruang kargo tersembunyi tidak cukup',
  'game.ship.cargo.notEnoughInHidden':
    'Jumlah di kargo tersembunyi tidak cukup',
  'game.ship.cargo.noRegularSpace': 'Ruang kargo biasa tidak cukup',
  'game.ship.cargo.abandonMission': 'Tinggalkan saja pekerjaannya',
  'game.nav.alreadyJumping': 'Sudah dalam lompatan',
  'game.unexpectedError':
    'Terjadi kesalahan. Jika permainan berjalan aneh, muat ulang halaman.',
  'game.nav.encounterBeforeJump': 'Selesaikan insidennya sebelum melompat',
  'game.nav.encounterBeforeDock': 'Selesaikan insidennya sebelum berlabuh',
  'game.nav.notDocked': 'Berlabuhlah di stasiun dulu',
  'game.nav.noStation': 'Tidak ada stasiun di sini',
  'game.nav.noConnection':
    'Tidak ada koneksi lubang cacing ke sistem ini. Lompat dulu ke sistem yang terhubung.',
  'game.nav.invalidSystem': 'ID sistem tidak valid',
  'game.nav.insufficientFuel':
    'Bahan bakar tidak cukup untuk lompatan ini. Isi dulu di stasiun.',
  'game.nav.criticalSystem':
    '{system, select, hull {Lambung} engine {Mesin} other {Penunjang kehidupan}} ({value}%)',
  'game.nav.criticalDamage':
    'Rusak kritis: {systems}. Harus diperbaiki sebelum berangkat.',
  'game.nav.starKind':
    '{kind, select, mainSequence {bintang deret utama} redDwarf {katai merah} whiteDwarf {katai putih} brownDwarf {katai cokelat} other {bintang}}',
  'game.ship.failure.notAChoice': '“{choice}” bukan pilihan di sini',
  'game.ship.failure.luckDidNotUndo':
    'Keberuntungan tidak membatalkan kerusakan ini',
  'game.ship.failure.callForHelpCredits':
    'Kredit tidak cukup untuk memanggil bantuan',
  'game.ship.failure.hullBreach':
    'Lambung jebol! Sekat darurat tertutup, tetapi isi ruang kargo tersedot ke angkasa.',
  'game.ship.failure.restartSuccess':
    'Nyala ulang darurat berhasil! Mesin hidup lagi, tetapi kondisinya menurun.',
  'game.ship.failure.restartFailed':
    'Nyala ulang darurat gagal. Kondisi mesin memburuk dan kamu masih terdampar.',
  'game.ship.failure.callForHelp':
    'Kapal tunda penyelamat datang dan memperbaiki mesinmu. Kamu membayar biaya layanan dan kehilangan waktu.',
  'game.ship.failure.juryRigSuccess':
    'Perbaikan seadanya berhasil! Tambal sulam itu membuat mesin hidup lagi.',
  'game.ship.failure.juryRigFailed':
    'Perbaikan seadanya gagal. Kondisi mesin memburuk dan kamu masih terdampar.',
  'game.ship.failure.lifeSupport':
    'Penunjang kehidupan terganggu! Sistem cadangan menyala, tetapi kondisi keseluruhannya menurun.',
  'game.ship.effect.fuelConsumption':
    'Konsumsi bahan bakar: {value, number, ::sign-except-zero}%',
  'game.ship.effect.hullDegradation':
    'Keausan lambung: {value, number, ::sign-except-zero}%',
  'game.ship.effect.lifeSupportDrain':
    'Keausan penunjang kehidupan: {value, number, ::sign-except-zero}%',
  'game.ship.effect.npcRepGain':
    'Reputasi yang diperoleh: {value, number, ::sign-except-zero}%',
  'game.ship.effect.fuelCapacity':
    'Kapasitas bahan bakar: {value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    'Kapasitas kargo: {value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    'Kapasitas kargo tersembunyi: {value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility':
    'Melihat peristiwa ekonomi di sistem yang terhubung',
  'game.ship.effect.evasiveChance':
    'Peluang lolos dari perompak atau bea cukai: {value, number, ::sign-except-zero}%',
  'game.ship.effect.distressChance':
    'Peluang keberhasilan panggilan darurat: {value, number, ::sign-except-zero}%',
  'game.ship.effect.combatHullDamage':
    'Kerusakan lambung dalam pertempuran: {value, number, ::sign-except-zero}%',
  'game.ship.effect.luckyNegate':
    'Peluang membatalkan kegagalan dalam pertempuran atau kerusakan mekanis: {value, number, ::sign-except-zero}%, dipengaruhi karma',
  'game.ship.effect.pirateEncounterChance':
    'Kemungkinan diadang perompak: {value, number, ::sign-except-zero}%',
  'game.ship.effect.salvageChance':
    'Peluang menemukan barang di antara puing: {value, number, ::sign-except-zero}%',
  'game.ship.effect.hiddenCargoDiscovery':
    'Kemungkinan kargo tersembunyi ditemukan: {value, number, ::sign-except-zero}%',
  'game.ship.effect.dumpCargoFuel':
    'Bahan bakar untuk Buang Kargo: {value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title} ({costs})',
  'game.ship.failedJob.factionRep':
    '{change, number, ::sign-except-zero} reputasi di mata {faction, select, authorities {aparat} traders {pedagang} outlaws {kaum kriminal} civilians {warga sipil} other {{faction}}}',
  'game.ship.failedJob.coleRep':
    '{change, number, ::sign-except-zero} reputasi di mata Cole',
  'game.ship.failedJob.heat': '{change, number, ::sign-except-zero} sorotan',
  'game.ship.eventTimeLeft':
    '{days, plural, =0 {Hari terakhir} other {sisa # hari}}',
  'game.ship.date': '{day}/{month}/{year}',
};
export default ID;
