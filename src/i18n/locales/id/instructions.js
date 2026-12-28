/** @fileoverview Indonesian messages for the captain’s briefing. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'instructions.modal.title': 'Pengarahan untuk Kapten',
  'instructions.goal.heading': 'Tujuanmu',
  'instructions.goal.retire':
    'Bertahun-tahun kamu mengangkut kargo lewat jalur lubang cacing di Sektor Sol. Kesepakatan buruk, insiden berbahaya, dan biaya perawatan kapal yang tidak ada habisnya sudah meninggalkan bekas. Kamu lelah. Yang kamu inginkan hanyalah cukup kredit untuk pensiun di tempat yang tenang dan tidak pernah lagi melihat manifes kargo.',
  'instructions.goal.debt':
    'Hanya ada satu masalah: kamu berutang seratus ribu kredit kepada Marcus Cole, dan dia bukan orang yang sabar. Bunganya terus berjalan. Buka menu {finance} di stasiun mana pun sebelum syarat-syaratnya mengejutkanmu.',
  'instructions.goal.reputation':
    'Berdaganglah dengan cerdik, cicil utangmu, dan bangun reputasi. Pedagang yang bertahan paling lama di sini bukan cuma kaya, mereka juga kenal orang-orang yang tepat. Ada desas-desus tentang rute di luar jalur yang dikenal, tetapi tidak ada yang mau membaginya dengan orang asing. Rebut dulu kepercayaan mereka.',
  'instructions.goal.clearDebt':
    'Lunasi utangmu, dan sektor ini mungkin {more}.',
  'instructions.goal.clearDebtMore':
    'menawarkan lebih banyak daripada yang kamu kira',
  'instructions.goal.cargo':
    'Di ruang kargomu ada 20 unit gandum. Cukup untuk memulai, tetapi komoditas mentah seperti gandum dan bijih logam untungnya tipis. Untung besarnya ada di barang jadi: {electronics}, {parts}, {medicine}. Sebagian barang dibatasi di sistem tertentu; bea cukai bisa menyitanya dan mendendamu lebih dari uang yang kamu punya. Jadi, cari tanda {restricted} sebelum membeli dan periksa panel sistem sebelum melompat. {manifest} menunjukkan apa saja yang sedang kamu angkut.',
  'instructions.goal.electronics': 'elektronik',
  'instructions.goal.parts': 'suku cadang',
  'instructions.goal.medicine': 'obat-obatan',
  'instructions.navigation.heading': 'Navigasi',
  'instructions.navigation.travel':
    'Peta bintang menampilkan 135 bintang sungguhan di 99 sistem, yang terhubung oleh jalur lubang cacing. Untuk bepergian, klik tombol {systemInfo} di panel Akses Cepat untuk melihat rincian sebuah sistem, koneksi lubang cacingnya, dan pilihan untuk melompat ke sana. Setiap lompatan memakan bahan bakar dan waktu.',
  'instructions.navigation.buttons':
    'Tombol medali menampilkan {achievements}. Tombol roda gigi membuka {settings}.',
  'instructions.ship.heading': 'Kapalmu',
  'instructions.ship.defaultName': 'Kapalmu',
  'instructions.ship.quirks':
    '{shipName} adalah kapal bekas, sebuah kapal barang Tanaka Mark III. Setiap kapal bekas punya tabiat: mungkin irit bahan bakar, mungkin kalau dibelokkan rasanya seperti mengemudikan batu bata. Buka {shipStatus} untuk melihat tabiat kapalmu.',
  'instructions.ship.wear':
    'Setiap lompatan membuat kapal aus, dan sistem yang sudah aus rusak lebih cepat. Pada 20% atau kurang, sebuah sistem dalam keadaan kritis: perbaiki sebelum melompat lagi. Jika lambung, mesin, atau penunjang kehidupan mencapai 0%, kapal hilang. Dalam permainan normal kamu diselamatkan, tetapi kehilangan kargo, pekerjaan, dan tiga minggu, dan Cole menambahkan biaya derek ke utangmu. Dalam permainan sulit kamu mati, dan simpanan dihapus.',
  'instructions.stations.heading': 'Stasiun',
  'instructions.stations.dock':
    'Saat berada di sistem yang punya stasiun, klik tombol {dock} di panel Akses Cepat untuk masuk ke sana. Di dalamnya kamu bisa berdagang, mengisi bahan bakar, dan memperbaiki kapal. Harga di setiap sistem berbeda. Beli murah, jual mahal.',
  'instructions.stations.infoBroker':
    '{infoBroker} menjual informasi pasar: desas-desus dan data harga di sistem-sistem terdekat. Sepadan dengan harganya kalau kamu mau berdagang dengan cerdik, bukan meraba-raba dalam gelap.',
  'instructions.stations.jobBoard':
    '{jobBoard} memuat kontrak kargo dan penumpang. Upahnya dibayar saat tiba dan tidak ada biaya di muka. Lumayan sebagai tambahan di samping berdagang.',
  'instructions.stations.people':
    'Bicaralah dengan {people} di stasiun. Jalin hubungan, dan mereka akan berbagi kiat, menawarkan bantuan, dan membukakan peluang yang tidak pernah kamu sangka ada.',
  'instructions.stations.peopleLabel': 'Orang-orang',
  'instructions.science.heading': 'Sisi Ilmiahnya',
  'instructions.science.realStars':
    'Bintang-bintang dalam permainan ini adalah sistem sungguhan dalam radius 20 tahun cahaya dari Sol. Warna dan ukuran relatifnya kami buat seakurat mungkin, dengan ukuran minimum agar yang terkecil tetap terlihat. Kebanyakan adalah katai merah, terlalu redup untuk dilihat dengan mata telanjang. Sebelum ada astronomi modern, kita bahkan tidak tahu bintang-bintang itu ada.',
  'instructions.science.catalogue':
    'Peta kami berawal dari katalog bintang lama, yang dibuat sebelum teleskop antariksa Gaia mengukur jarak bintang dengan jauh lebih teliti. Sejak itu kami menambahkan 18 tetangga yang menurut survei lebih baru berada dalam radius 20 tahun cahaya, kebanyakan katai cokelat yang dulu terlalu dingin dan redup untuk ditemukan. Gaia juga menggeser tiga bintang kami melewati batas 20 tahun cahaya: LP 944-20 sebenarnya berjarak sekitar 21 tahun cahaya dari Sol, Wolf 1481 sekitar 20,4, dan L 674-15 sekitar 26,5. Kami membiarkannya di tempat yang ditunjukkan peta lama. Peta bisa digambar ulang; rute dagang yang bagus lebih susah dicari.',
  'instructions.science.antimatter':
    'Tampilan antimateri di menu pengaturan sebenarnya cuma membalik warna. Pada kenyataannya, alam semesta antimateri mungkin akan tampak hampir sama dengan alam semesta kita. Soalnya, cahaya adalah antipartikel dari dirinya sendiri. Bedanya, kalau kamu benar-benar berada di sana, setiap atom tubuhmu akan musnah begitu bersentuhan. Jadi, nikmati saja pemandangannya dari sisi sini.',
};
export default ID;
