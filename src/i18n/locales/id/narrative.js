/** @fileoverview Indonesian narrative events, newsfeed, and economic events. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'narrative.dockworker.approach':
    'Seorang pekerja dermaga mendekat pelan-pelan selagi kamu menunggu izin.',
  'narrative.choice.mindOwnBusiness': '“Urus saja urusanmu sendiri.”',
  'narrative.cole.message': 'Pesan dari Marcus Cole.',
  'narrative.dock_sol_first.0': 'Stasiun Sol. Jantung peradaban manusia.',
  'narrative.dock_sol_first.1': 'Raksasa. Berkilauan. Mahal.',
  'narrative.dock_sol_first.2': 'Kamu merasa sangat kecil, dan sangat miskin.',
  'narrative.dock_sol_first.choice.work': 'Saatnya bekerja.',
  'narrative.dock_barnards_first.0':
    'Penjepit dermaga mengunci dengan sentakan.',
  'narrative.dock_barnards_first.1':
    'Stasiun Barnard lebih kecil daripada yang kamu bayangkan: anjungan tambang yang dirombak.',
  'narrative.dock_barnards_first.2':
    'Seorang pekerja dermaga melambai dan mengarahkanmu ke Dermaga 3. Di baju kerjanya tertera “CHEN” dengan cat sablon yang sudah pudar.',
  'narrative.dock_barnards_first.choice.wave':
    'Balas melambai dan pergi ke pos dagang.',
  'narrative.dock_barnards_first.choice.introduce':
    'Berhenti untuk memperkenalkan diri.',
  'narrative.dock_barnards_first.choice.ignore':
    'Abaikan dia dan periksa manifes kargo.',
  'narrative.dock_generic_rumor.tip':
    '“Kudengar harga {good, select, grain {gandum} ore {bijih logam} tritium {tritium} parts {suku cadang} medicine {obat-obatan} electronics {elektronik} other {{good}}} di {system} lagi meroket. Sekadar info.”',
  'narrative.dock_generic_rumor.vague':
    '“Pasar lagi bergejolak. Pasang mata baik-baik.”',
  'narrative.dock_generic_rumor.choice.thanks': '“Makasih infonya.”',
  'narrative.dock_beyond_the_lanes_rumor.0':
    'Seorang pekerja dermaga mendekat pelan-pelan selagi kamu menunggu izin.',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '“Pernah ngobrol sama orang-orang lama? Ada yang berani sumpah kalau ada rute yang nggak tercatat di peta bintang mana pun. Tempat-tempat di luar jaringan lubang cacing.”',
  'narrative.dock_beyond_the_lanes_rumor.2':
    'Dia mengangkat bahu. “Mungkin cuma bualan orang antariksa. Tapi siapa tahu?”',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '“Menarik. Di mana aku bisa dengar lebih banyak?”',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '“Rute yang sudah dikenal saja sudah cukup bikin pusing.”',
  'narrative.dock_barnards_engineer_rumor.1':
    '“Hei, kapalmu pakai penggerak Tanaka, kan? Kudengar putri perancangnya kerja di Bintang Barnard. Dia menggarap teknologi penggerak eksperimental, biar kapal bisa pergi lebih jauh daripada jaringan lubang cacing.”',
  'narrative.dock_barnards_engineer_rumor.2':
    'Dia merendahkan suara. “Tapi dia pilih-pilih soal teman kerja.”',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '“Makasih. Mungkin layak kukunjungi.”',
  'narrative.dock_cheap_fuel.0':
    'Seorang mekanik memperhatikan penunjuk bahan bakarmu saat kamu berlabuh.',
  'narrative.dock_cheap_fuel.1':
    '“Tangki hampir kering, ya? Bisa kuisi tanpa lewat pembukuan. Setengah harga, nggak usah banyak tanya.”',
  'narrative.dock_cheap_fuel.choice.deal': '“Setuju. Isi sampai {fuel}.”',
  'narrative.dock_cheap_fuel.choice.no':
    '“Nggak, makasih. Aku suka hidup penuh bahaya.”',
  'narrative.dock_region_sol_sphere.0':
    'Bea cukai Lingkar Sol. Di setiap dermaga ada antrean, dan di setiap antrean ada papan jepit.',
  'narrative.dock_region_sol_sphere.1':
    'Seorang petugas mengetuk formulir. “Izin sandar, laporan kargo, surat keterangan lambung. Kecuali ini keadaan darurat?”',
  'narrative.dock_region_sol_sphere.choice.forms':
    'Isi formulirnya dan tunggu giliran.',
  'narrative.dock_region_sol_sphere.choice.jump':
    'Karang keadaan darurat dan serobot antrean.',
  'narrative.dock_region_centauri_cluster.0':
    'Gugus Centauri hidup dari panen. Sebuah meja panjang digelar di pelataran dermaga, penuh roti hangat dan umbi-umbian.',
  'narrative.dock_region_centauri_cluster.1':
    'Seorang petani melambai memanggilmu. “Duduk. Makan. Di sini tidak ada yang berdagang dengan perut kosong.”',
  'narrative.dock_region_centauri_cluster.choice.share':
    'Duduk dan ikut makan bersama.',
  'narrative.dock_region_centauri_cluster.choice.decline':
    'Ucapkan terima kasih dan lanjutkan urusanmu.',
  'narrative.dock_region_sirius_compact.0':
    'Uang Pakta Sirius selalu bisa mengubah dermaga mana pun menjadi pesta. Malam ini pesta gala, dengan gelas di setiap tangan.',
  'narrative.dock_region_sirius_compact.1':
    'Seorang pramusaji menawarimu segelas minuman. “Pakta bersulang untuk semua tamu. Mari bergabung.”',
  'narrative.dock_region_sirius_compact.choice.toast':
    'Angkat gelas dengan tulus.',
  'narrative.dock_region_sirius_compact.choice.slip':
    'Kantongi peralatan makan perak sambil jalan keluar.',
  'narrative.dock_region_eridani_federation.0':
    'Barisan pemogok serikat mengelilingi gerbang galangan. Tidak bisa dibilang menghalangi, cuma berdiri sangat dekat.',
  'narrative.dock_region_eridani_federation.1':
    'Seorang perempuan berhelm proyek menunjuk lambung kapalmu. “Galangan Federasi sedang mogok kerja. Hormati barisan kami, Kapten.”',
  'narrative.dock_region_eridani_federation.choice.respect':
    'Hormati pemogokan dan tunggu sampai selesai.',
  'narrative.dock_region_eridani_federation.choice.cross':
    'Terobos barisan dan urus kargomu.',
  'narrative.dock_region_outer_reach.0':
    'Di Tepian Luar tidak ada yang bertanya apa muatanmu. Seorang laki-laki bersandar pada sebuah peti di dekat pintu kedap kapalmu, kedua tangannya terlihat jelas. Tulisan di peti itu menunjukkan bahwa isinya milik klinik stasiun.',
  'narrative.dock_region_outer_reach.1':
    '“Kamu tidak pernah melihat peti ini,” katanya, lalu menunggumu berlalu.',
  'narrative.dock_region_outer_reach.choice.lookAway':
    'Terus berjalan dan tutup mulut.',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'Beri tahu klinik di mana petinya.',
  'narrative.jump_salvage.0':
    'Sensormu berdenting. Ada hamparan puing di depan.',
  'narrative.jump_salvage.1': 'Sepertinya peti kemas. Mungkin masih utuh.',
  'narrative.jump_salvage.choice.investigate': 'Periksa puing-puing itu.',
  'narrative.jump_salvage.choice.keepMoving': 'Lanjut jalan.',
  'narrative.jump_salvage_result.0':
    'Kamu membongkar segelnya. Isinya sepeti suku cadang.',
  'narrative.jump_salvage_result.1':
    'Hak atas barang temuan. Siapa yang menemukan, dia yang punya.',
  'narrative.jump_salvage_result.choice.load': 'Angkut ke kapal.',
  'narrative.jump_quiet_moment.0':
    'Perjalanan di lubang cacing ini mulus. Mulusnya tidak biasa.',
  'narrative.jump_quiet_moment.1':
    'Sejenak, bintang-bintang di luar tampak hampir damai.',
  'narrative.jump_quiet_moment.2':
    'Kamu bertanya-tanya, berapa banyak kapten kapal barang lain yang saat ini ada di luar sana, sendirian dengan pikiran mereka.',
  'narrative.jump_quiet_moment.choice.enjoy': 'Nikmati keheningan.',
  'narrative.jump_quiet_moment.choice.work': 'Kembali bekerja.',
  'narrative.jump_strange_signal.0':
    'Antena komunikasimu menangkap sinyal. Tua. Berulang-ulang.',
  'narrative.jump_strange_signal.1':
    'Kedengarannya seperti suar darurat, tetapi enkripsinya sudah ketinggalan zaman berabad-abad.',
  'narrative.jump_strange_signal.2':
    'Apa pun yang mengirimnya sudah lama tiada.',
  'narrative.jump_strange_signal.choice.log': 'Catat koordinatnya dan lanjut.',
  'narrative.jump_strange_signal.choice.ignore': 'Abaikan. Bukan urusanmu.',
  'narrative.time_debt_warning.1':
    '“Anda masih berutang kepada saya{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}. Bunga bertambah setiap bulan, dan saya mengambil bagian saya dari penghasilan Anda sampai utang itu lunas.”',
  'narrative.time_debt_warning.choice.delete': 'Hapus pesan.',
  'narrative.cole_first_payment_hint.1':
    '“Bagus. Anda mulai mengerti{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}.” Jeda sejenak. “Tetapi membayar utang kepada saya baru langkah pertama. Para kapten yang benar-benar bisa keluar dari hidup seperti ini? Mereka berteman dengan orang-orang yang tepat di sepanjang jalan.”',
  'narrative.cole_first_payment_hint.choice.keepInMind': '“Akan saya ingat.”',
  'narrative.cole_favor_offer.0': 'Ada pesan dari Marcus Cole menunggumu.',
  'narrative.cole_favor_offer.choice.take': 'Ambil pekerjaan itu.',
  'narrative.time_news_broadcast.0':
    'Siaran berita terdengar di sela bunyi gemeresik, lalu tenggelam dalam derau.',
  'narrative.cond_low_fuel.0': 'Lampu peringatan bahan bakar terus berkedip.',
  'narrative.cond_low_fuel.1': 'Kamu mengetuknya. Masih berkedip.',
  'narrative.cond_low_fuel.2': 'Tangkimu hampir kering.',
  'narrative.cond_low_fuel.choice.topOff': 'Saatnya mengisi tangki.',
  'narrative.cond_hull_damage.0': 'Erangan berat bergema di sepanjang lambung.',
  'narrative.cond_hull_damage.1':
    'Tambalan yang kemarin masih bertahan, tetapi sudah payah.',
  'narrative.cond_hull_damage.2':
    'Sekali lagi terbentur keras, kamu akan menghirup ruang hampa.',
  'narrative.cond_hull_damage.choice.repair':
    'Catatan untuk diri sendiri: cari tempat perbaikan.',
  'narrative.cond_debt_free.0':
    'Kamu menatap neraca itu. Membacanya sekali lagi.',
  'narrative.cond_debt_free.1': 'Nol. Kamu tidak berutang apa-apa.',
  'narrative.cond_debt_free.2':
    'Beban itu terangkat. Untuk pertama kalinya sejak membeli kapal ini, kamu bisa bernapas lega.',
  'narrative.cond_debt_free.3':
    'Mungkin sudah waktunya melihat peluang apa yang ditawarkan stasiun-stasiun di depan sana.',
  'narrative.cond_debt_free.choice.free': 'Aku bebas.',
  'narrative.passenger_complaint_comfort.0':
    'Penumpangmu mengeluhkan kabin yang sempit.',
  'narrative.passenger_complaint_comfort.1': 'Jelas sekali dia tidak nyaman.',
  'narrative.passenger_complaint_comfort.choice.apologize':
    'Minta maaf dan tawarkan makanan kecil.',
  'narrative.passenger_complaint_comfort.choice.freighter':
    'Ini kapal barang, bukan kapal pesiar.',
  'narrative.passenger_complaint_comfort.choice.ignore': 'Abaikan keluhannya.',
  'narrative.passenger_wealthy_tip.0':
    'Penumpangmu yang kaya terkesan dengan layananmu.',
  'narrative.passenger_wealthy_tip.1': 'Dia menawarkan tip yang besar.',
  'narrative.passenger_wealthy_tip.choice.accept': 'Terima dengan sopan.',
  'narrative.passenger_wealthy_tip.choice.decline': 'Tolak dengan halus.',
  'narrative.passenger_family_children.0': 'Anak-anak mulai gelisah.',
  'narrative.passenger_family_children.1':
    'Orang tua mereka tampak tidak enak hati.',
  'narrative.passenger_family_children.choice.cockpit':
    'Ajak mereka melihat kokpit.',
  'narrative.passenger_family_children.choice.snacks': 'Beri mereka camilan.',
  'narrative.passenger_family_children.choice.ignore': 'Biarkan saja.',
  'narrative.dock_barnards_pre_tanaka.0':
    'Kamu bertanya ke sana kemari tentang seorang insinyur yang menggarap modifikasi penggerak.',
  'narrative.dock_barnards_pre_tanaka.1':
    'Seorang teknisi dermaga mengamatimu dari atas ke bawah. “Tanaka? Ya, dia di sini. Tapi dia nggak mau bicara sama pilot yang masih hijau.”',
  'narrative.dock_barnards_pre_tanaka.2':
    '“Dia maunya pilot yang sudah kenal sektor ini. Yang sudah mampir ke cukup banyak pelabuhan, bukan cuma bolak-balik di satu jalur.”',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '“Berapa pelabuhan maksudnya?”',
  'narrative.dock_barnards_pre_tanaka.choice.back': '“Aku akan kembali.”',
  'narrative.dock_barnards_pre_tanaka_followup.0':
    '“Lebih banyak daripada punyamu sekarang.” Teknisi dermaga itu menghitung dengan jarinya.',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '“Kunjungi lebih banyak sistem. Kenali jaringannya. Dia bakal tahu kalau kamu sudah cukup makan asam garam.”',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '“Oke. Aku jelajahi dulu lebih banyak tempat.”',
  'narrative.tanaka_intro.0':
    'Seorang perempuan berbaju kerja insinyur mengamati kapalmu berlabuh. Dia menghampiri saat kamu keluar dari pintu kedap.',
  'narrative.tanaka_intro.1':
    '“Penggerak Tanaka. Mark III, kalau saya tidak salah{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}.”',
  'narrative.tanaka_intro.2':
    'Dia berjalan mengitari kapalmu sambil menyusurkan tangan di lambungnya.',
  'narrative.tanaka_intro.3':
    '“Saya Yuki Tanaka. Saya yang merancang penggerak itu. Tepatnya, ayah saya yang merancangnya. Saya yang menyempurnakannya.”',
  'narrative.tanaka_intro.choice.goodDrive':
    '“Penggerak yang bagus. Bisa diandalkan.”',
  'narrative.tanaka_intro.choice.theTanaka':
    '“Tanaka yang ITU? Saya pernah dengar tentang Anda.”',
  'narrative.tanaka_intro.choice.whatWant': '“Anda mau apa?”',
  'news.open': 'Siaran berita terdengar di sela bunyi gemeresik.',
  'news.close': 'Sinyalnya tenggelam dalam derau.',
  'news.listen': 'Terus dengarkan.',
  'news.off': 'Matikan.',
  'news.snippet.tradeDisputes':
    '“…sengketa dagang antara koloni dalam dan koloni luar masih berlanjut. Harga komoditas tetap bergejolak…”',
  'news.snippet.solAssembly':
    '“…Majelis Sol, untuk keempat kalinya tahun ini, memutuskan lewat pemungutan suara untuk menunda pemungutan suara tentang perlu tidaknya mengadakan pemungutan suara…”',
  'news.snippet.altairChoir':
    '“…paduan suara habitat Altair meraih juara pertama di Festival Seni Antarbintang, meski para juri mengakui bahwa jeda transmisi membuat babak langsungnya ‘menarik’…”',
  'news.snippet.rossPark':
    '“…taman umum pertama di Ross 154 dibuka dengan meriah. Isinya satu pohon. Pohon itu sudah punya klub penggemar…”',
  'news.snippet.calendars':
    '“…sekadar mengingatkan, kalender baku koloni luar dan kalender baku Sol masih berselisih tiga hari, dan kedua panitia bersikeras bahwa yang keliru adalah pihak sebelah…”',
  'news.snippet.handball':
    '“…dari dunia olahraga, Tau Ceti Comets kembali kalah di cabang bola tangan tanpa gravitasi dan memperpanjang rentetan kekalahannya menjadi empat puluh satu pertandingan. Para penggemar menyebut tim ini ‘konsisten’…”',
  'news.snippet.lowGravity':
    '“…anak-anak yang dibesarkan di habitat bergravitasi rendah kini resmi lebih tinggi daripada kakek-nenek mereka. Para penjahit di seluruh koloni luar kabarnya girang bukan main…”',
  'news.snippet.lalandeFounding':
    '“…permukiman Lalande 21185 merayakan hari jadinya yang kelima puluh. Warga memperingatinya dengan cara tradisional: mengeluhkan mesin daur ulang udara…”',
  'news.snippet.keychain':
    '“…para arkeolog di Bumi menemukan benda yang mungkin merupakan suvenir penerbangan antariksa tertua yang masih ada: gantungan kunci plastik berbentuk roket…”',
  'news.snippet.cat':
    '“…seekor kucing habitat di Wolf 359 terpilih sebagai wakil wali kota kehormatan. Tindakan pertamanya setelah menjabat adalah menjatuhkan palu sidang dari meja…”',
  'news.snippet.weather':
    '“…cuaca di dalam cincin habitat Ross 128 hari ini hangat dan agak lembap, sama seperti setiap hari, karena cuacanya ditentukan oleh panitia…”',
  'news.snippet.dialect':
    '“…para ahli bahasa melaporkan munculnya dialek baru di kalangan awak kapal jarak jauh. Isinya sebagian besar singkatan dan helaan napas…”',
  'news.snippet.philharmonic':
    '“…Filharmonik Procyon memulai lagi musim konsernya setelah segel tekanan gedungnya diganti. Penonton diminta berhenti membawa helm sendiri…”',
  'news.snippet.safetyManual':
    '“…menurut survei, sembilan dari sepuluh orang antariksa belum pernah membaca buku panduan keselamatan sampai tamat. Yang kesepuluh adalah penulisnya…”',
  'news.snippet.nearby':
    '“…Departemen Standar Sol menerbitkan dokumen setebal empat ratus halaman yang mendefinisikan kata ‘dekat’…”',
  'news.snippet.oldestResident':
    '“…penduduk tertua di Bintang Kapteyn genap berusia seratus dua belas tahun hari ini. Rahasia umur panjangnya, katanya, tidak pernah sekali pun memercayai pintu kedap udara…”',
  'news.snippet.firstChild':
    '“…para sejarawan memperingati kelahiran anak pertama di luar Sol. Dia kini sudah menjadi nenek, dan ingin semua orang berhenti menanyakannya…”',
  'news.snippet.hullBreach':
    '“…drama berumur panjang ‘Lambung Jebol’ memasuki musim kesembilan puluh. Para kritikus mencatat bahwa kapal rekaan itu kini sudah dibangun ulang lebih sering daripada kapal sungguhan mana pun dalam sejarah…”',
  'news.snippet.comet':
    '“…klub astronomi amatir 70 Ophiuchi mengumumkan penemuan komet baru. Setelah diperiksa lebih teliti, ternyata itu noda di teleskop. Klub tersebut tetap pada pengumumannya…”',
  'news.snippet.postal':
    '“…imbauan dari Layanan Pos Sistem Dalam: paket yang alamatnya hanya ditulis ‘koloni’ akan dikembalikan kepada pengirim…”',
  'news.snippet.danceFestival':
    '“…Groombridge 1618 mencatat rekor jumlah pengunjung di festival tari tanpa gravitasinya, dan rekor jumlah pergelangan kaki terkilir dalam perjalanan pulang…”',
  'news.snippet.coffee':
    '“…menurut para peneliti medis, orang antariksa yang minum kopi daur ulang berumur sama panjangnya dengan yang tidak. Hanya terasa lebih lama…”',
  'news.snippet.oldestFreighter':
    '“…kapal barang tertua yang masih beroperasi di wilayah manusia genap seratus dua puluh tahun mengabdi. Kata pemiliknya, rahasianya adalah ‘kesabaran, tambalan, dan pura-pura tidak tahu’…”',
  'news.snippet.robot':
    '“…para siswa sekolah stasiun berhasil merakit robot dari barang bekas di kelas. Robot itu sudah mengajukan keluhan soal barang bekasnya…”',
  'news.snippet.plugs':
    '“…setelah bertahun-tahun berunding, koloni dalam dan koloni luar menyepakati satu standar bentuk colokan listrik. Kedua pihak menyebutnya kemenangan…”',
  'news.snippet.longestShift':
    '“…seorang insinyur habitat di Sirius mencetak rekor baru giliran kerja tanpa henti terlama: tujuh puluh dua jam. Para atasan sedang menyelidiki bagaimana caranya, dan juga untuk apa…”',
  'news.snippet.vacuumOde':
    '“…para penyair di seluruh koloni luar berlomba menulis syair pujian terbaik bagi ruang hampa. Karya-karya awal yang masuk dinilai ‘kosong’…”',
  'news.snippet.spaceSmell':
    '“…penelitian baru memastikan bahwa antariksa berbau samar seperti steik gosong dan logam panas. Beberapa kedai stasiun sudah mengiklankannya sebagai varian rasa…”',
  'news.snippet.chess':
    '“…final catur Epsilon Eridani berakhir seri setelah kedua finalis tertidur di depan papan. Panitia menetapkan keduanya sebagai juara bersama dan menyuruh mereka pulang…”',
  'news.snippet.signOff':
    '“…dan yang terakhir: di sistem mana pun Anda berada malam ini, ada seseorang di luar sana yang sedang menatap bintang Anda dan bertanya-tanya seperti apa rasanya di sana…”',
  'event.mining_strike.name': 'Mogok Tambang',
  'event.mining_strike.description':
    'Pekerja mogok sehingga bijih logam dan tritium langka',
  'event.medical_emergency.name': 'Darurat Medis',
  'event.medical_emergency.description':
    'Wabah membuat obat-obatan sangat dibutuhkan',
  'event.festival.name': 'Festival Budaya',
  'event.festival.description':
    'Perayaan mendongkrak permintaan elektronik dan gandum',
};
export default ID;
