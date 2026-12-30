/** @fileoverview Indonesian messages for the starmap and system panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'navigation.starMap.label':
    'Peta Bintang 3D: gunakan tombol panah untuk memutar, plus dan minus untuk memperbesar atau memperkecil',
  'navigation.rotationSpeed.valueText':
    '{value, plural, =0 {Mati} other {# derajat per detik}}',
  'navigation.cameraControls.github': 'GitHub',
  'navigation.cameraControls.achievements': 'Pencapaian',
  'navigation.cameraControls.toggleSettings': 'Buka atau tutup pengaturan',
  'navigation.cameraControls.settings': 'Pengaturan',
  'navigation.cameraControls.starRotation': 'Rotasi Bintang',
  'navigation.cameraControls.boundary': 'Batas',
  'navigation.cameraControls.regions': 'Wilayah',
  'navigation.cameraControls.antimatter': 'Antimateri',
  'navigation.cameraControls.jumpWarnings': 'Peringatan Lompatan',
  'navigation.cameraControls.stations3d': 'Stasiun 3D (eksperimental)',
  'navigation.stations3dCrashed':
    'Permainan tertutup tiba-tiba saat menggambar stasiun 3D, jadi stasiun 3D sekarang dimatikan. Kamu bisa menyalakannya lagi di pengaturan.',
  'navigation.cameraControls.findStar': 'Cari Bintang',
  'navigation.cameraControls.findStarSystem': 'Cari sistem bintang',
  'navigation.cameraControls.zoomIn': 'Perbesar',
  'navigation.cameraControls.zoomOut': 'Perkecil',
  'navigation.cameraControls.instructions': 'Petunjuk',
  'navigation.mobileToolbar.label': 'Kendali peta bintang',
  'navigation.mobileToolbar.zoomOut': 'Perkecil',
  'navigation.mobileToolbar.zoomIn': 'Perbesar',
  'navigation.mobileToolbar.findPlaceholder': 'Cari…',
  'navigation.mobileToolbar.findStar': 'Cari bintang',
  'navigation.regionLegend.label': 'Wilayah',
  'navigation.regionLegend.untinted': '{region} (atau di luar wilayah)',
  'navigation.systemPanel.stars': 'Bintang:',
  'navigation.systemPanel.starEntry': '{name}: {type}, {kind}',
  'navigation.systemPanel.jumpFailed': 'Lompatan gagal: {reason}',
  'navigation.systemPanel.jumpError': 'Terjadi kesalahan saat melompat.',
  'navigation.systemPanel.close': 'Tutup panel {name}',
  'navigation.systemPanel.spectralClass': 'Kelas Spektrum:',
  'navigation.systemPanel.spectralValue': '{type} ({kind})',
  'navigation.systemPanel.wormholes': 'Lubang cacing:',
  'navigation.systemPanel.distanceFromSol': 'Jarak dari Sol:',
  'navigation.systemPanel.region.label': 'Wilayah:',
  'navigation.systemPanel.region':
    '{region}: {character}. Diskon wilayah: {cheap}. Tambahan harga wilayah: {dear}.',
  'navigation.systemPanel.securityLevel': 'Tingkat Keamanan:',
  'navigation.systemPanel.dangerZone':
    '{zone, select, safe {Aman} contested {Diperebutkan} dangerous {Berbahaya} other {{zone}}}',
  'navigation.systemPanel.station': 'Stasiun:',
  'navigation.systemPanel.stationAvailable': 'Ada',
  'navigation.systemPanel.stationNone': 'Tidak ada',
  'navigation.systemPanel.network': 'Jaringan:',
  'navigation.systemPanel.onNetwork': 'Di dalam jaringan lubang cacing',
  'navigation.systemPanel.offNetwork': 'Di luar jaringan lubang cacing',
  'navigation.systemPanel.jumpDistance': 'Jarak Lompatan:',
  'navigation.systemPanel.fuelCost': 'Bahan Bakar:',
  'navigation.systemPanel.jumpTime': 'Waktu Lompatan:',
  'navigation.systemPanel.customsChance': 'Pemeriksaan Bea Cukai:',
  'navigation.systemPanel.onArrival': 'Saat tiba:',
  'navigation.systemPanel.arrivalCondition':
    '{system} {now, number}% → {after, number}%',
  'navigation.systemPanel.arrivalCritical':
    '{system} {now, number}% → {after, number}% (kritis)',
  'navigation.systemPanel.jump': 'Lompat ke Sistem Ini',
  'navigation.systemPanel.connections': 'Koneksi Lubang Cacing',
  'navigation.systemPanel.noConnections': 'Tidak ada koneksi lubang cacing',
  'navigation.systemPanel.eventAt': '{event} di {system}',
};
export default ID;
