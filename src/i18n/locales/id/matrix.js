/** @fileoverview Indonesian messages for the code viewer. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'matrix.open': 'Masuk ke Matrix',
  'matrix.back': 'Kembali ke permainan',
  'matrix.up': 'Naik',
  'matrix.loading': 'Memuat kode…',
  'matrix.failed':
    'Penampil kode tidak bisa diunduh. Periksa koneksimu, lalu kembali ke permainan dan buka lagi. Jika itu juga gagal, muat ulang halaman: permainanmu sudah tersimpan.',
  'matrix.trail.label': 'Posisimu',
  'matrix.trail.top': 'Kode',
  'matrix.trail.source': 'Kode sumber',
  'matrix.region.encounters.name': 'Insiden',
  'matrix.region.people.name': 'Tokoh dan cerita',
  'matrix.region.travel.name': 'Peta bintang dan perjalanan',
  'matrix.region.trade.name': 'Dagang dan kapal',
  'matrix.region.language.name': 'Bahasa dan suara',
  'matrix.region.state.name': 'Keadaan dan simpanan',
  'matrix.region.rules.name': 'Aturan dan alat',
  'matrix.region.screens.name': 'Layar dan kendali',
  'matrix.top.heading': 'Kode permainan ini sendiri',
  'matrix.top.intro':
    'Inilah kode di balik permainan yang sedang kamu mainkan. Setiap bintang adalah sebuah berkas; makin panjang berkasnya, makin besar bintangnya. Pilih satu wilayah untuk melihat berkas-berkasnya, lalu pilih satu berkas untuk melihat apa gunanya, apa yang menopangnya, dan seberapa baik pengujiannya. Atau seberapa buruk.',
  'matrix.top.beams':
    'Sinar-sinar itu bukan lubang cacing. Sinar menunjukkan wilayah mana yang saling bergantung; makin tebal sinarnya, makin banyak tautan di antara berkas-berkasnya.',
  'matrix.top.source':
    'Angka-angka ini berasal dari proyeknya sendiri, jadi kamu tidak perlu percaya begitu saja. Semuanya diukur saat versi ini dibuat. Jalankan “make cover” di salinan kodenya, dan kamu bisa memeriksa sendiri cakupan serta hasil pengujiannya.',
  'matrix.figures': 'Angka',
  'matrix.figure.files': 'Berkas kode',
  'matrix.figure.testFiles': 'Berkas pengujian',
  'matrix.figure.coverage': 'Cakupan pernyataan',
  'matrix.figure.decisions': 'Keputusan desain tercatat',
  'matrix.figure.untested': 'Berkas yang tidak diimpor langsung oleh pengujian',
  'matrix.figure.untestedNote':
    'Bukan berarti berkas itu tidak diuji. Banyak yang diuji lewat berkas lain yang memakainya.',
  'matrix.figure.lines': 'Baris',
  'matrix.figure.notMeasured': 'Tidak diukur',
  'matrix.figure.notMeasuredBuild': 'Tidak diukur di versi ini',
  'matrix.figure.unmeasured':
    '{count, number} berkas tidak diukur dan tidak dihitung.',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, number} baris',
  'matrix.fileCount': '{count, number} berkas',
  'matrix.linkCount': '{count, number} tautan',
  'matrix.weak.leastCovered': 'Berkas dengan cakupan terendah',
  'matrix.weak.notMeasured':
    'Cakupan tidak diukur di versi ini, jadi tidak ada angka jujur yang bisa ditampilkan di sini.',
  'matrix.weak.largest': 'Berkas terbesar',
  'matrix.regions': 'Wilayah',
  'matrix.decisions': 'Keputusan desain',
  'matrix.issues': 'Masalah yang diketahui',
  'matrix.issues.backlog': 'Daftar utama',
  'matrix.issues.reviews': 'Temuan sisa dari tinjauan kode',
  'matrix.issues.reviewsNote':
    'Belum ada yang memeriksanya. Sebagian mungkin keliru, sebagian lagi mungkin sudah basi.',
  'matrix.region.files': 'Berkas',
  'matrix.region.links': 'Wilayah tertaut',
  'matrix.region.noLinks': 'Tidak ada wilayah lain.',
  'matrix.file.uses': 'Memakai',
  'matrix.file.usedBy': 'Dipakai oleh',
  'matrix.file.noLinks': 'Tidak ada berkas di peta ini.',
  'matrix.file.tests': 'Pengujian yang mengimpornya',
  'matrix.file.noTests':
    'Tidak ada pengujian yang mengimpor berkas ini secara langsung. Bukan berarti tidak diuji, karena pengujian masih bisa menjangkaunya lewat berkas yang memakainya.',
  'matrix.region.encounters.about':
    'Perompak, pemeriksaan bea cukai, kerusakan mesin, dan panggilan darurat. Kode ini menentukan kapan semua itu terjadi, apa yang bisa kamu lakukan, dan apa akibatnya buatmu.',
  'matrix.region.people.about':
    'Orang-orang yang kamu temui, apa yang mereka katakan dan tawarkan, serta pekerjaan yang kamu ambil. Cerita-cerita sepanjang permainan juga ada di sini.',
  'matrix.region.travel.about':
    'Bintang-bintang, lubang cacing di antaranya, peta 3D, dan apa yang terjadi saat kamu melompat.',
  'matrix.region.trade.about':
    'Membeli, menjual, kargo, dan utang yang sedang kamu coba lunasi itu. Kapalmu juga ada di sini: bahan bakar, perbaikan, dan peningkatan.',
  'matrix.region.language.about':
    'Beginilah cara permainan ini berbicara dalam bahasa Inggris, Prancis, Jerman, Spanyol, Portugis, Mandarin, Jepang, Rusia, dan Indonesia. Semua suaranya juga dibuat di sini.',
  'matrix.region.state.about':
    'Semua yang diingat permainan tentang dirimu, beserta kode yang menyimpannya, memuatnya, dan memperbaikinya kalau ada yang salah.',
  'matrix.region.rules.about':
    'Alat dan aturan kecil yang menopang bagian lain permainan, seperti kalender dan keacakan yang bisa diulang persis sama.',
  'matrix.region.screens.about':
    'Layar judul, panel, dan tombol, beserta kode yang menentukan layar mana yang seharusnya sedang kamu lihat.',
  'matrix.source.open': 'Baca kode sumber',
  'matrix.source.loading': 'Memuat berkas…',
  'matrix.source.failed':
    'Berkas ini tidak bisa diunduh. Periksa koneksimu, lalu naik dan buka lagi. Jika itu juga gagal, muat ulang halaman: permainanmu sudah tersimpan.',
  'matrix.source.width': 'Lebar kode sumber',
  'matrix.sphere.failed':
    'Tampilan 3D tidak bisa digambar di peramban ini. Semua isinya juga ada dalam teks di sini.',
};
export default ID;
