/** @fileoverview Indonesian messages for achievements, quests, and the epilogue. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'achievement.exploration_1.name': 'Langkah Pertama',
  'achievement.exploration_1.description':
    'Kunjungi {target, number} sistem bintang',
  'achievement.exploration_2.name': 'Perintis Jalan',
  'achievement.exploration_2.description':
    'Kunjungi {target, number} sistem bintang',
  'achievement.exploration_3.name': 'Pemeta Bintang',
  'achievement.exploration_3.description':
    'Kunjungi {target, number} sistem bintang',
  'achievement.exploration_4.name': 'Pengelana Galaksi',
  'achievement.exploration_4.description':
    'Kunjungi semua sistem bintang yang bisa dijangkau',
  'achievement.trading_1.name': 'Uang Receh',
  'achievement.trading_1.description':
    'Peroleh {target, number} kredit dari berdagang',
  'achievement.trading_2.name': 'Saudagar',
  'achievement.trading_2.description':
    'Peroleh {target, number} kredit dari berdagang',
  'achievement.trading_3.name': 'Juragan Dagang',
  'achievement.trading_3.description':
    'Peroleh {target, number} kredit dari berdagang',
  'achievement.trading_4.name': 'Taipan',
  'achievement.trading_4.description':
    'Peroleh {target, number} kredit dari berdagang',
  'achievement.social_1.name': 'Sahabat Pertama',
  'achievement.social_1.description':
    'Raih status Dipercaya dari {target, number} NPC',
  'achievement.social_2.name': 'Lingkaran Dalam',
  'achievement.social_2.description':
    'Raih status Dipercaya dari {target, number} NPC',
  'achievement.social_3.name': 'Banyak Kenalan',
  'achievement.social_3.description':
    'Raih status Dipercaya dari {target, number} NPC',
  'achievement.social_4.name': 'Kesayangan Semua Orang',
  'achievement.social_4.description':
    'Raih status Dipercaya dari {target, number} NPC',
  'achievement.survival_1.name': 'Pilot Pemula',
  'achievement.survival_1.description': 'Selesaikan {target, number} lompatan',
  'achievement.survival_2.name': 'Kapten Berpengalaman',
  'achievement.survival_2.description': 'Selesaikan {target, number} lompatan',
  'achievement.survival_3.name': 'Veteran Lubang Cacing',
  'achievement.survival_3.description': 'Selesaikan {target, number} lompatan',
  'achievement.survival_4.name': 'Pejalan Kehampaan',
  'achievement.survival_4.description': 'Selesaikan {target, number} lompatan',
  'achievement.danger_1.name': 'Penyintas',
  'achievement.danger_1.description':
    'Hadapi {target, number} insiden berbahaya',
  'achievement.danger_2.name': 'Penuh Bekas Luka',
  'achievement.danger_2.description':
    'Hadapi {target, number} insiden berbahaya',
  'achievement.danger_3.name': 'Tahan Banting',
  'achievement.danger_3.description':
    'Hadapi {target, number} insiden berbahaya',
  'achievement.danger_4.name': 'Susah Mati',
  'achievement.danger_4.description':
    'Hadapi {target, number} insiden berbahaya',
  'achievement.moral_1.name': 'Mulai Memihak',
  'achievement.moral_1.description':
    'Capai karma sebesar {target, number}, baik ataupun buruk',
  'achievement.moral_2.name': 'Teguh Pendirian',
  'achievement.moral_2.description':
    'Capai karma sebesar {target, number}, baik ataupun buruk',
  'achievement.moral_3.name': 'Yakin Sepenuhnya',
  'achievement.moral_3.description':
    'Capai karma sebesar {target, number}, baik ataupun buruk',
  'achievement.moral_4.name': 'Legenda',
  'achievement.moral_4.description':
    'Capai karma sebesar {target, number}, baik ataupun buruk',
  'quest.tanaka.stage.1': 'Uji Lapangan',
  'quest.tanaka.stage.2': 'Bahan Langka',
  'quest.tanaka.stage.3': 'Sang Prototipe',
  'quest.tanaka.stage.4': 'Permintaan Pribadi',
  'quest.tanaka.stage.5': 'Persiapan Akhir',
  'epilogue.arrival':
    'Delta Pavonis memenuhi jendela kapalmu, matahari jingga yang lebih hangat daripada Sol, entah bagaimana terasa ramah meski jaraknya mustahil. Penambah Jangkauan terbatuk lalu mati, tugas satu-satunya sudah tuntas. Dua puluh tahun cahaya dari semua yang kamu kenal.',
  'epilogue.tanaka.family':
    'Suara Tanaka terdengar lewat radio, tenang seperti biasa. “Kita berhasil.” Jeda. Yang terpanjang yang pernah kamu dengar darinya. “Terima kasih{captainNamed, select, yes {, {captainName}} other {}}. Untuk segalanya.” Terdengar senyum yang tidak akan pernah dia perlihatkan.',
  'epilogue.tanaka.trusted':
    '“Lompatan berhasil, terkonfirmasi,” lapor Tanaka dari ruang mesin. Profesional seperti biasa. Tapi saat kamu menoleh, dia sedang menatap ke luar jendela dengan mata berkaca-kaca. “Kakak saya ada di bawah sana. Entah di mana.”',
  'epilogue.reputation.remembered':
    'Kabar menyebar cepat, bahkan 20 tahun cahaya dari Sol. Di jaringan sana, orang masih mengingat {captainNamed, select, yes {nama {captainName}} other {kamu}}: pedagang yang menepati janji, yang menolong di saat genting. Kamu tidak dilupakan.',
  'epilogue.reputation.free':
    'Kamu berhasil. Itu yang penting. Jaringan terus berjalan tanpamu. Kapal datang dan pergi. Pedagang silih berganti. Namamu memudar. Tapi kamu di sini. Kamu bebas. Itu sudah cukup.',
  'epilogue.reputation.default':
    'Jaringan terus berjalan tanpamu. Ada yang akan mengingat namamu, ada yang tidak. Tapi kamu sudah menyeberangi kehampaan. Kamu menempuh pelayaran yang mustahil. Dan itu tidak bisa dirampas siapa pun darimu.',
  'epilogue.reflection.good':
    'Lebih sering daripada tidak, kamu memilih jalan yang lebih berat. Menolong ketika bisa berpaling. Memberi ketika bisa mengambil. Delta Pavonis terasa seperti sesuatu yang layak kamu dapatkan, bukan sekadar kamu capai.',
  'epilogue.reflection.bad':
    'Kamu bertahan hidup. Di kehampaan antarbintang, bertahan hidup punya moralnya sendiri. Setiap pilihanmu membuatmu tetap terbang. Dan kini kamu sudah terbang lebih jauh daripada yang dikira mungkin oleh siapa pun.',
  'epilogue.reflection.neutral':
    'Bukan orang suci, bukan pula penjahat. Hanya {captainForm, select, masculine {seorang pria yang menjadi kapten kapal barang dan} feminine {seorang wanita yang menjadi kapten kapal barang dan} other {seorang kapten kapal barang yang}} melakukan apa yang harus dilakukan. Bintang-bintang tidak mengingatmu. Mungkin orang-orang di antaranya mengingatmu. Dan kini ada bintang baru di atas kepala.',
};
export default ID;
