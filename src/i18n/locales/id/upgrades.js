/** @fileoverview Indonesian quirks and upgrades, and the upgrades panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'quirk.sticky_seal.name': 'Segel Kargo Lengket',
  'quirk.sticky_seal.description':
    'Pintu palka utamanya macet. Setiap. Kali. Dibuka.',
  'quirk.sticky_seal.flavor': 'Kamu sudah hafal di mana harus menendangnya.',
  'quirk.hot_thruster.name': 'Pendorong Panas',
  'quirk.hot_thruster.description':
    'Pendorong kirinya cepat panas. Boros bahan bakar, tetapi responsif.',
  'quirk.hot_thruster.flavor':
    'Kata para teknisi, “masih dalam batas toleransi”. Walau mepet sekali.',
  'quirk.sensitive_sensors.name': 'Sensor Peka',
  'quirk.sensitive_sensors.description':
    'Rangkaian sensornya menangkap apa saja. Puing, suar darurat, semuanya.',
  'quirk.sensitive_sensors.flavor': 'Kamu sudah bisa membedakannya. Biasanya.',
  'quirk.cramped_quarters.name': 'Kabin Sempit',
  'quirk.cramped_quarters.description': 'Ruang huninya… mungil. Mungil sekali.',
  'quirk.cramped_quarters.flavor': 'Setidaknya kamu tidak perlu berbagi.',
  'quirk.lucky_ship.name': 'Kapal Mujur',
  'quirk.lucky_ship.description':
    'Kapal ini sudah sering lolos dari kemungkinan terburuk.',
  'quirk.lucky_ship.flavor': 'Ketuk pelat lambung, amit-amit.',
  'quirk.fuel_sipper.name': 'Irit Bahan Bakar',
  'quirk.fuel_sipper.description':
    'Inti penggeraknya efisien. Pemilik sebelumnya sangat telaten.',
  'quirk.fuel_sipper.flavor':
    'Salah satu dari sedikit hal yang bekerja lebih baik daripada spesifikasinya.',
  'quirk.leaky_seals.name': 'Segel Bocor',
  'quirk.leaky_seals.description':
    'Segel lambungnya kurang beres. Aus pelan-pelan.',
  'quirk.leaky_seals.flavor':
    'Desisnya terdengar kalau kamu sedang di ruang kargo.',
  'quirk.smooth_talker.name': 'Tunggangan Si Mulut Manis',
  'quirk.smooth_talker.description':
    'Pemilik sebelumnya punya nama. Kamu ikut kecipratan.',
  'quirk.smooth_talker.flavor':
    'Orang ingat kapal ini. Biasanya sambil tersenyum.',
  'upgrade.extended_tank.name': 'Tangki Bahan Bakar Tambahan',
  'upgrade.extended_tank.description':
    'Tangki cadangan untuk perjalanan lebih jauh tanpa isi ulang.',
  'upgrade.extended_tank.tradeoff':
    'Tangki yang lebih besar lebih rentan terkena tembakan.',
  'upgrade.reinforced_hull.name': 'Pelat Lambung Diperkuat',
  'upgrade.reinforced_hull.description':
    'Pelat ekstra untuk menahan keausan dan tembakan.',
  'upgrade.reinforced_hull.tradeoff': 'Pelat ekstra memakan ruang kargo.',
  'upgrade.efficient_drive.name': 'Sistem Penggerak Efisien',
  'upgrade.efficient_drive.description':
    'Inti penggerak yang disetel agar lebih hemat bahan bakar per lompatan.',
  'upgrade.efficient_drive.tradeoff':
    'Dioptimalkan untuk efisiensi, bukan kecepatan.',
  'upgrade.expanded_hold.name': 'Ruang Kargo Diperluas',
  'upgrade.expanded_hold.description': 'Lebih banyak tempat untuk kargo.',
  'upgrade.expanded_hold.tradeoff': 'Kapal yang lebih berat kurang lincah.',
  'upgrade.smuggler_panels.name': 'Panel Penyelundup',
  'upgrade.smuggler_panels.description':
    'Kompartemen tersembunyi yang mungkin luput dari pemeriksa.',
  'upgrade.smuggler_panels.tradeoff':
    'Jika ketahuan, reputasimu di mata aparat turun.',
  'upgrade.advanced_sensors.name': 'Rangkaian Sensor Canggih',
  'upgrade.advanced_sensors.description':
    'Sensor jarak jauh. Kamu bisa melihat bahaya yang mendekat dan gejolak pasar di sistem sebelah.',
  'upgrade.medical_bay.name': 'Ruang Medis',
  'upgrade.medical_bay.description': 'Penunjang kehidupan aus lebih lambat.',
  'upgrade.medical_bay.tradeoff': 'Memakan ruang kargo.',
  'upgrade.range_extender.name': 'Penambah Jangkauan',
  'upgrade.range_extender.description':
    'Lompatan sekali jalan ke Delta Pavonis, di luar jaringan lubang cacing.',
  'upgrade.range_extender.tradeoff': 'Sekali pakai. Tidak ada jalan pulang.',
  'upgrades.panel.close': 'Tutup panel peningkatan',
  'upgrades.panel.title': 'Peningkatan Kapal: {system}',
  'upgrades.panel.credits': 'Kredit: ',
  'upgrades.panel.available': 'Peningkatan Tersedia',
  'upgrades.panel.allInstalled': 'Semua peningkatan sudah terpasang',
  'upgrades.panel.installed': 'Peningkatan Terpasang',
  'upgrades.panel.noneInstalled': 'Belum ada peningkatan terpasang',
  'upgrades.panel.back': 'Kembali ke Stasiun',
  'upgrades.panel.effects': 'Efek:',
  'upgrades.panel.tradeoff': 'Kekurangan:',
  'upgrades.panel.purchase': 'Beli',
  'upgrades.panel.currentCredits': 'Kredit Saat Ini:',
  'upgrades.panel.cost': 'Biaya:',
  'upgrades.panel.afterPurchase': 'Setelah Pembelian:',
  'upgrades.panel.permanent':
    '⚠ Peningkatan bersifat permanen dan tidak bisa dilepas',
  'upgrades.panel.confirm': 'Konfirmasi Pembelian',
};
export default ID;
