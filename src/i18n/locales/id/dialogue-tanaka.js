/** @fileoverview Indonesian messages for Yuki and Yumi Tanaka, and the karma and faction asides other NPCs add. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'dialogue.tanaka_barnards.greeting.readyPavonis':
    '“Saya siap untuk Pelayaran Pavonis.”',
  'dialogue.tanaka_barnards.greeting.finalPreparations':
    '“Ceritakan tentang persiapan akhirnya.”',
  'dialogue.tanaka_barnards.greeting.vasquezUnderstood':
    '“Vasquez mengerti. Pesannya akan diurus.”',
  'dialogue.tanaka_barnards.greeting.personalRequest':
    '“Soal permintaan pribadi itu…”',
  'dialogue.tanaka_barnards.greeting.impressiveWork':
    '“Hasil kerja{captainRegister, select, tu {mu} other { Anda}} mengesankan, Tanaka. Kapal saya terasa berbeda.”',
  'dialogue.tanaka_barnards.greeting.readyPrototype':
    '“Saya siap untuk pemasangan prototipe.”',
  'dialogue.tanaka_barnards.greeting.worthTheTrip':
    '“Perlu dicari-cari, tapi sepadan dengan perjalanannya.”',
  'dialogue.tanaka_barnards.greeting.whatDoYouNeed':
    '“Apa yang {captainRegister, select, tu {kamu} other {Anda}} butuhkan?”',
  'dialogue.tanaka_barnards.greeting.dataWorkedOut':
    '“Syukurlah datanya berguna. Kapalnya gesit di luar sana.”',
  'dialogue.tanaka_barnards.greeting.fieldTest':
    '“{captainRegister, select, tu {Kamu} other {Anda}} pernah bilang butuh uji lapangan?”',
  'dialogue.tanaka_barnards.greeting.bringSupplies':
    '“Saya membawa bahan untuk penelitian{captainRegister, select, tu {mu} other { Anda}}.”',
  'dialogue.tanaka_barnards.greeting.askWork':
    'Ceritakan tentang pekerjaan{captainRegister, select, tu {mu} other { Anda}}.',
  'dialogue.tanaka_barnards.greeting.askYourself':
    'Ceritakan tentang diri{captainRegister, select, tu {mu} other { Anda}}.',
  'dialogue.tanaka_barnards.greeting.goodbye':
    'Senang bertemu dengan{captainRegister, select, tu {mu} other { Anda}}. Jaga diri.',
  'dialogue.tanaka_barnards.about_work':
    '“Saya merancang sistem penggerak. Ayah saya yang menciptakan Penggerak Tanaka yang asli, yang ada di kapal{register, select, tu {mu} other { Anda}}. Saya mengerjakan penyempurnaannya. Khususnya, Penambah Jangkauan yang bisa membawa kapal melampaui jaringan lubang cacing.” Dia berhenti sejenak. “Jauh melampaui.”',
  'dialogue.tanaka_barnards.about_work.howFar': '“Seberapa jauh?”',
  'dialogue.tanaka_barnards.about_work.ambitious': '“Kedengarannya ambisius.”',
  'dialogue.tanaka_barnards.range_extender':
    '“Delta Pavonis. Sembilan belas koma delapan sembilan tahun cahaya dari Sol. Tidak ada koneksi lubang cacing. Kapal-kapal koloni butuh bertahun-tahun untuk merayap ke sana. Belum pernah ada yang mencapainya dalam satu lompatan.” Matanya berbinar, satu-satunya tanda emosi yang pernah kamu lihat darinya. “Penambah Jangkauan membuatnya mungkin. Satu lompatan. Satu arah.”',
  'dialogue.tanaka_barnards.range_extender.whyPavonis':
    '“Kenapa Delta Pavonis?”',
  'dialogue.tanaka_barnards.range_extender.oneWay':
    '“Satu arah? Itu keputusan besar.”',
  'dialogue.tanaka_barnards.range_extender.leave':
    '“Menarik. Saya harus jalan dulu.”',
  'dialogue.tanaka_barnards.why_pavonis':
    '“Datanya menunjukkan kondisi layak huni. Tapi lebih dari itu, kakak saya pergi ke sana. Dengan kapal koloni Meridian, sepuluh tahun lalu. Sekali jalan.” Dia memalingkan muka. “Saya ingin menemukannya.”',
  'dialogue.tanaka_barnards.why_pavonis.hopeYouFind': '“Semoga dia ketemu.”',
  'dialogue.tanaka_barnards.why_pavonis.mightNot':
    '“Itu waktu yang lama. Mungkin saja dia tidak…”',
  'dialogue.tanaka_barnards.might_not':
    '“Saya tahu probabilitasnya.” Suaranya sedingin es. “Sudah saya hitung dengan saksama. Jangan menggurui saya tentang hal yang sudah saya ketahui.”',
  'dialogue.tanaka_barnards.might_not.apologise':
    '“Maaf. Saya tidak bermaksud…”',
  'dialogue.tanaka_barnards.might_not.fairEnough': '“Baiklah.”',
  'dialogue.tanaka_barnards.one_way':
    '“Ya. Penambah Jangkauan hanya sekali pakai. Kebutuhan energi untuk lompatan 20 tahun cahaya itu… besar sekali. Tidak ada jalan pulang kecuali Delta Pavonis punya infrastruktur lubang cacing.” Dia mengangkat bahu. “Kemungkinan besar tidak.”',
  'dialogue.tanaka_barnards.one_way.wouldYouJump':
    '“Dan {captainRegister, select, tu {kamu} other {Anda}} tetap mau melompat?”',
  'dialogue.tanaka_barnards.one_way.goodLuck': '“Semoga berhasil, deh.”',
  'dialogue.tanaka_barnards.backstory':
    '“Ayah saya Kenji Tanaka. Dia menciptakan penggerak yang memakai nama kami. Meninggal dalam uji terbang waktu saya dua belas tahun.” Dia bicara tanpa sentimen. “Saya melanjutkan pekerjaannya. Menaikkan efisiensinya tiga puluh dua persen. Tapi Penambah Jangkauan adalah rancangan saya sendiri.”',
  'dialogue.tanaka_barnards.backstory.proud': '“Dia pasti bangga.”',
  'dialogue.tanaka_barnards.backstory.askSister':
    '“Apa yang terjadi dengan kakak{captainRegister, select, tu {mu} other { Anda}}?”',
  'dialogue.tanaka_barnards.backstory.thanks':
    '“Begitu. Terima kasih sudah mau bercerita.”',
  'dialogue.tanaka_barnards.proud':
    'Dia diam lama. “Mungkin. Dia lebih menghargai hasil daripada perasaan. Saya juga.” Tapi ada sesuatu di raut wajahnya yang berkata lain.',
  'dialogue.tanaka_barnards.proud.peopleMatter':
    '“Hasil itu penting. Tapi orang juga penting.”',
  'dialogue.tanaka_barnards.proud.understand': '“Saya mengerti.”',
  'dialogue.tanaka_barnards.sister':
    '“Yumi. Tiga tahun lebih tua. Ahli biologi yang cemerlang. Dia mendaftar untuk misi kolonisasi Meridian tanpa memberi tahu siapa pun. Cuma meninggalkan catatan.” Rahang Tanaka mengeras. “Sudah sepuluh tahun saya tidak bicara dengannya. Meridian tidak punya relai komunikasi ke Sol.”',
  'dialogue.tanaka_barnards.sister.reachPavonis':
    '“Itu sebabnya {captainRegister, select, tu {kamu} other {Anda}} ingin mencapai Delta Pavonis.”',
  'dialogue.tanaka_barnards.sister.sympathy': '“Saya ikut prihatin.”',
  'dialogue.tanaka_barnards.mission_1_offer':
    '“Saya butuh orang untuk menguji di lapangan kalibrasi penggerak terbaru saya. Tiga lompatan dengan firmware yang dimodifikasi. Kapal{register, select, tu {mu} other { Anda}}, rute{register, select, tu {mu} other { Anda}}. Saya hanya perlu data telemetrinya.” Dia mengangkat sebuah cip data. “Imbalannya: sepuluh ribu kredit dan pemulihan mesin sepenuhnya.”',
  'dialogue.tanaka_barnards.mission_1_offer.accept':
    '“Saya mau. Tiga lompatan, data telemetri.”',
  'dialogue.tanaka_barnards.mission_1_offer.later':
    '“Tidak sekarang. Mungkin nanti.”',
  'dialogue.tanaka_barnards.mission_1_accepted':
    '“Bagus. Firmware-nya sedang diunggah. Terbang saja di rute biasa. Cip ini akan merekam semuanya secara otomatis.” Dia kembali ke meja kerjanya. “Tiga lompatan. Lalu kembalilah.”',
  'dialogue.tanaka_barnards.mission_1_accepted.done':
    '“Anggap saja sudah beres.”',
  'dialogue.tanaka_barnards.mission_1_complete':
    '“Data yang luar biasa. Osilasi harmoniknya meleset tidak sampai dua persen dari nilai prediksi.” Dia mengunduh telemetrinya dan mengirim bayaranmu. “Mesin{register, select, tu {mu} other { Anda}} sudah dipulihkan sepenuhnya, sesuai janji.”',
  'dialogue.tanaka_barnards.mission_1_complete.whatsNext': '“Selanjutnya apa?”',
  'dialogue.tanaka_barnards.mission_1_complete.pleasure':
    '“Senang berbisnis dengan{captainRegister, select, tu {mu} other { Anda}}.”',
  'dialogue.tanaka_barnards.mission_2_offer':
    '“Penambah Jangkauan membutuhkan materi eksotis: isotop tertentu yang hanya ditemukan di stasiun yang lebih dari lima belas tahun cahaya dari Sol. Saya perlu lima sampel.” Dia menyerahkan modul pemindai kepadamu. “Tidak semua stasiun jauh memilikinya. Pemindai ini akan memberi tahu saat {register, select, tu {kamu} other {Anda}} berlabuh.”',
  'dialogue.tanaka_barnards.mission_2_offer.keepEyesOpen':
    '“Saya akan pasang mata selama perjalanan.”',
  'dialogue.tanaka_barnards.mission_2_offer.lotOfSearching':
    '“Kedengarannya harus banyak mencari.”',
  'dialogue.tanaka_barnards.mission_2_accepted':
    '“Pemindai ini terhubung dengan sensor kapal{register, select, tu {mu} other { Anda}}. Saat {register, select, tu {kamu} other {Anda}} berlabuh di stasiun yang jauh, ia akan memberi tanda kalau ada sampel yang memenuhi syarat.” Dia berhenti sejenak. “Bayaran setelah selesai: tiga puluh ribu kredit dan peningkatan sensor canggih.”',
  'dialogue.tanaka_barnards.mission_2_accepted.findThem':
    '“Pasti saya temukan.”',
  'dialogue.tanaka_barnards.mission_2_complete':
    '“Kelima sampel lengkap. Ciri isotopnya…” Dia memeriksanya satu per satu dengan teliti. “Sempurna. Ini akan menjadi inti massa reaksi Penambah Jangkauan.” Dia memasang peningkatan sensornya. “{register, select, tu {Kamu} other {Anda}} layak mendapatkannya{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}.”',
  'dialogue.tanaka_barnards.mission_2_complete.whatComesNext':
    '“Apa selanjutnya?”',
  'dialogue.tanaka_barnards.mission_3_offer':
    '“Prototipe Penambah Jangkauan siap dipasang. Kapal{register, select, tu {mu} other { Anda}} harus dalam kondisi baik: lambung paling sedikit tujuh puluh persen, mesin delapan puluh.” Dia menatap kapalmu dengan pandangan menilai. “Saya sendiri yang akan memasangnya, lalu menjalankan diagnostik.”',
  'dialogue.tanaka_barnards.mission_3_offer.install':
    '“Pasang saja. Mari kita lihat kemampuan penggerak ini.”',
  'dialogue.tanaka_barnards.mission_3_offer.repairFirst':
    '“Kapal saya harus dibereskan dulu.”',
  'dialogue.tanaka_barnards.mission_3_accepted':
    '“Pemasangan selesai. Penambah Jangkauan akan tetap nonaktif sampai diaktifkan. Ia tidak akan mengganggu operasi normal.” Dia menyeka tangannya. “Beri saya waktu sebentar untuk menjalankan diagnostik, lalu kita bicara.”',
  'dialogue.tanaka_barnards.mission_3_accepted.thankYou':
    '“Terima kasih, Tanaka.”',
  'dialogue.tanaka_barnards.mission_3_complete':
    '“Semua pembacaan normal. Prototipenya stabil.” Dia mengirim bayaranmu dan kini menatapmu dengan cara yang berbeda, dengan sesuatu yang mendekati kepercayaan. “Ada satu hal lagi yang saya butuhkan. Hal pribadi.”',
  'dialogue.tanaka_barnards.mission_3_complete.nameIt': '“Sebutkan saja.”',
  'dialogue.tanaka_barnards.mission_3_complete.hearYouOut': '“Saya dengarkan.”',
  'dialogue.tanaka_barnards.mission_4_offer':
    '“Kapten Vasquez di Epsilon Eridani mengenal kakak saya. Mereka pernah bertugas bersama, bertahun-tahun lalu.” Dia ragu, untuk pertama kalinya kamu melihatnya bimbang. “Saya menulis pesan. Untuk Yumi. Kalau-kalau… kalau-kalau dia ada di sana saat kita tiba. Maukah {register, select, tu {kamu} other {Anda}} mengantarkannya kepada Vasquez? Vasquez akan tahu apa yang harus dilakukan.”',
  'dialogue.tanaka_barnards.mission_4_offer.deliverPersonally':
    '“Tentu. Akan saya antar sendiri.”',
  'dialogue.tanaka_barnards.mission_4_offer.takeCare': '“Akan saya urus.”',
  'dialogue.tanaka_barnards.mission_4_offer.moreYumi':
    '“Ceritakan dulu lebih banyak tentang Yumi.”',
  'dialogue.tanaka_barnards.mission_4_offer.notHeadingThere':
    '“Saya belum akan ke arah sana.”',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory':
    '“Yumi adalah… dulu adalah… ahli biologi. Cemerlang. Sepuluh tahun lalu dia ikut misi koloni Meridian, sekali jalan ke Delta Pavonis.” Suaranya dijaga datar. “Dia pergi tanpa pamit. Cuma catatan.” Jeda. “Pesan ini berisi semua yang tidak pernah saya katakan. Kalau Vasquez bisa mengirimnya ke koloni…” Kalimatnya menggantung. “Ini penting bagi saya. Lebih dari penggerak itu. Lebih dari semua ini.”',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.getItThere':
    '“Akan saya antarkan.”',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.thinkAboutIt':
    '“Saya butuh waktu untuk memikirkannya.”',
  'dialogue.tanaka_barnards.mission_4_accepted':
    'Dia menyerahkan cip data yang tersegel. Tangannya sedikit gemetar. “Ini… cuma sepucuk surat. Isinya semua yang seharusnya saya katakan selama sepuluh tahun ini.” Dia menegakkan badan. “Vasquez ada di Simpul Eridani. Epsilon Eridani.”',
  'dialogue.tanaka_barnards.mission_4_accepted.makeSure':
    '“Akan saya pastikan sampai.”',
  'dialogue.tanaka_barnards.mission_4_complete':
    '“{register, select, tu {Kamu} other {Anda}} sudah mengantarkannya.” Suaranya pelan. “Pesan itu… berarti segalanya.” Dia menenangkan diri. “Kalau {register, select, tu {kamu} other {Anda}} sudah siap untuk persiapan akhir, kita perlu bicara.”',
  'dialogue.tanaka_barnards.mission_4_complete.wantToHear':
    '“Dia pasti ingin mendengar kabar {captainRegister, select, tu {darimu} other {dari Anda}}.”',
  'dialogue.tanaka_barnards.mission_4_complete.gladICouldHelp':
    '“Senang bisa membantu.”',
  'dialogue.tanaka_barnards.mission_5_offer.ready':
    '“Saya siap. Ayo kita lakukan.”',
  'dialogue.tanaka_barnards.mission_5_offer.moreTime':
    '“Saya butuh waktu lagi untuk bersiap.”',
  'dialogue.tanaka_barnards.mission_5_accepted':
    '“Penambah Jangkauan sudah terkalibrasi penuh. Komponen terakhirnya sudah saya pasang.” Dia mundur selangkah untuk mengagumi hasil kerjanya. “Ini warisan ayah saya. Warisan saya juga. Dan sekarang milik{register, select, tu {mu} other { Anda}}.” Dia menyerahkan kunci aktivasi kepadamu. “Kalau {register, select, tu {kamu} other {Anda}} sudah siap, kita terbang ke Delta Pavonis. Bersama-sama.”',
  'dialogue.tanaka_barnards.mission_5_accepted.together': '“Bersama-sama.”',
  'dialogue.tanaka_barnards.research_supply.gladToHelp':
    '“Senang bisa membantu.”',
  'dialogue.tanaka_barnards.pavonis_ready':
    '“Koordinatnya sudah terkunci. Delta Pavonis. Sembilan belas koma delapan sembilan tahun cahaya.” Dia berdiri di pintu kedap. “Begitu Penambah Jangkauan diaktifkan, tidak ada jalan pulang. Lompatannya hanya satu arah.” Suaranya benar-benar tenang. “{register, select, tu {Kamu} other {Anda}} yakin?”',
  'dialogue.tanaka_barnards.pavonis_ready.letsFly': '“Ayo terbang.”',
  'dialogue.tanaka_barnards.pavonis_ready.notYet':
    '“Belum. Saya butuh waktu lagi.”',
  'dialogue.tanaka_barnards.greeting.line.noContext': 'Tanaka mengangguk.',
  'dialogue.tanaka_barnards.greeting.line.ready':
    '“Semuanya sudah di tempatnya. Penambah Jangkauan sudah terkalibrasi. Kapal{register, select, tu {mu} other { Anda}} siap.” Dia menatap matamu. “{register, select, tu {Kamu} other {Anda}} sendiri?”',
  'dialogue.tanaka_barnards.greeting.line.stage4Claimed':
    '“Pesan saya sudah di tangan Vasquez. Itu cukup.” Dia beralih ke skema penggerak. “Kalau {register, select, tu {kamu} other {Anda}} sudah siap untuk persiapan akhir, kita perlu bicara.”',
  'dialogue.tanaka_barnards.greeting.line.stage4Delivered':
    '“{register, select, tu {Kamu} other {Anda}} sudah mengantarkan pesannya. Terima kasih.” Suaranya tenang, tetapi matanya berkata lebih banyak. “Kalau {register, select, tu {kamu} other {Anda}} sudah siap untuk persiapan akhir, kita perlu bicara.”',
  'dialogue.tanaka_barnards.greeting.line.stage4Pending':
    '“Pesan saya untuk Kapten Vasquez, sudah {register, select, tu {kamu} other {Anda}} antarkan?” Dia menatap matamu sekilas. “Vasquez ada di Simpul Eridani. Epsilon Eridani.”',
  'dialogue.tanaka_barnards.greeting.line.stage3Claimed':
    '“Prototipenya tetap stabil.” Dia meletakkan perkakasnya. “Soal permintaan pribadi itu, {captainName}…”',
  'dialogue.tanaka_barnards.greeting.line.stage3Done':
    '“Integrasi prototipe selesai. Hasil diagnostiknya bersih.” Dia berhenti sejenak. “Saya punya satu permintaan lagi. Permintaan pribadi.”',
  'dialogue.tanaka_barnards.greeting.line.stage2Claimed':
    '“Sampelnya tetap stabil. Massa reaksinya siap.” Dia melirik kapalmu. “Berikutnya prototipe.”',
  'dialogue.tanaka_barnards.greeting.line.stage2Done':
    '“{register, select, tu {Kamu} other {Anda}} menemukan semua {needed, number} sampel. Kerja yang luar biasa.” Dia memeriksanya dengan teliti. “Rasio isotopnya sempurna. Kita bisa lanjut.”',
  'dialogue.tanaka_barnards.greeting.line.stage2Progress':
    '“Pencarian materi eksotis masih berjalan. Sejauh ini ada {found, number} dari {needed, number} sampel.” Dia memeriksa instrumennya. “Teruslah mencari di stasiun yang lebih dari {distance, number} tahun cahaya dari Sol.”',
  'dialogue.tanaka_barnards.greeting.line.stage1Claimed':
    '“Modifikasi penggeraknya bertahan dengan baik.” Dia mengetuk layar pembacaannya. “Saya punya tugas lain untuk{register, select, tu {mu} other { Anda}}.”',
  'dialogue.tanaka_barnards.greeting.line.stage1Done':
    '“Data uji lapangannya bagus sekali. Modifikasi penggerak bekerja sesuai parameter yang diharapkan.” Dia benar-benar tersenyum. “Saya punya tugas lain untuk{register, select, tu {mu} other { Anda}}.”',
  'dialogue.tanaka_barnards.greeting.line.stage1Progress':
    '“Uji lapangan sedang berjalan. Perlu {remaining, number} lompatan lagi untuk mengalibrasi harmonik penggerak.” Dia mengamati layar pembacaannya dengan saksama.',
  'dialogue.tanaka_barnards.greeting.line.friendly':
    '“Kapten.” Anggukan singkat. “Saya menghargai kunjungan{register, select, tu {mu} other { Anda}} yang rutin. Masih banyak pekerjaan yang harus dilakukan.”',
  'dialogue.tanaka_barnards.greeting.line.warm':
    '“Kapal{register, select, tu {mu} other { Anda}} menarik bagi saya. Penggerak Tanaka Mark III termasuk rancangan saya yang lebih baik.” Dia mengamatimu. “Mungkin kita bisa saling membantu.”',
  'dialogue.tanaka_barnards.greeting.line.neutralHigh':
    '“Kapten.” Dia mengangkat wajah dari pekerjaannya. “{register, select, tu {Kamu} other {Anda}} terus membawakan bahan. {register, select, tu {Kamu} other {Anda}} tidak meminta apa-apa sebagai balasan.” Jeda. “Orang yang bisa diandalkan seperti itu mungkin berguna bagi saya.”',
  'dialogue.tanaka_barnards.greeting.line.neutralMid':
    '“{register, select, tu {Kamu} other {Anda}} lagi.” Dia tidak mengangkat wajah, tetapi juga tidak berpaling. “Kiriman{register, select, tu {mu} other { Anda}} selama ini… memadai.”',
  'dialogue.tanaka_barnards.greeting.line.stranger':
    '“Tanaka. Insinyur.” Dia mengulurkan tangan, lalu menariknya kembali. “Saya ada pekerjaan. Kecuali ada keperluan{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}?”',
  'dialogue.tanaka_barnards.hint.engine':
    '“Penggerak kapal{register, select, tu {mu} other { Anda}} kasar jalannya. Saya tidak akan memercayakan firmware saya pada mesin dalam kondisi seperti itu.” Dia melirik kapalmu. “Setel dulu mesinnya, baru kita bicara.”',
  'dialogue.tanaka_barnards.hint.hull':
    '“Lambung kapal{register, select, tu {mu} other { Anda}} babak belur. Tambal dulu sebelum kita membahas langkah berikutnya.” Dia menyusurkan tangan di penyok pada pelat kapalmu.',
  'dialogue.tanaka_barnards.hint.debt':
    '“{register, select, tu {Kamu} other {Anda}} masih dalam genggaman Cole. Bereskan itu dulu.” Dia bersedekap. “Saya tidak bekerja dengan orang yang lehernya masih terikat tali orang lain.”',
  'dialogue.tanaka_barnards.hint.credits':
    '“Rencana saya tidak murah. {register, select, tu {Kamu} other {Anda}} perlu paling sedikit {credits, number} kredit sebelum kita lanjut.” Dia melirik kapalmu. “Teruslah berdagang.”',
  'dialogue.tanaka_barnards.hint.rep':
    '“Saya mulai cocok {register, select, tu {denganmu} other {dengan Anda}}, Kapten. Tapi saya belum cukup mengenal{register, select, tu {mu} other { Anda}} untuk langkah berikutnya.” Dia kembali ke pekerjaannya. “Teruslah berkunjung{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Nanti juga sampai ke sana.” Dia melirik rak yang mulai kosong. “Elektronik saya habis sebelum permintaan berikutnya sempat saya ajukan. Obat-obatan juga. {quantity, number} unit, yang mana saja, cukup untuk {days, number} hari.”',
  'dialogue.tanaka_barnards.research_supply.line.high1':
    '“Setiap kiriman membuat saya makin dekat. Itu tidak akan saya lupakan.”',
  'dialogue.tanaka_barnards.research_supply.line.high2':
    '“Persis mutu yang saya butuhkan. Berguna untuk rumah penahannya. Terima kasih.”',
  'dialogue.tanaka_barnards.research_supply.line.mid1':
    '“{register, select, tu {Kamu} other {Anda}} tidak harus melakukan ini. Tapi saya tidak akan pura-pura bahwa ini tidak membantu.”',
  'dialogue.tanaka_barnards.research_supply.line.mid2':
    '“Ini menghemat berminggu-minggu urusan surat permintaan barang. Terima kasih.”',
  'dialogue.tanaka_barnards.research_supply.line.low1':
    '“Mutunya bagus. Ini bisa dipakai untuk rangkaian kopling.”',
  'dialogue.tanaka_barnards.research_supply.line.low2':
    '“Ini bisa saya pakai. Prototipe penggeraknya menghabiskan komponen lebih cepat daripada perkiraan saya.”',
  'dialogue.tanaka_barnards.mission_5_offer':
    '“Inilah saatnya. Tahap terakhir.” Dia berdiri di depan kapalmu dengan perkakas di tangan. “Untuk lompatan ke Pavonis, {register, select, tu {kamu} other {Anda}} perlu: utang nol, {credits, number} kredit untuk bahan bakar dan perbekalan, lambung delapan puluh persen, mesin sembilan puluh.” Dia menatap matamu. “Dan kepercayaan saya. Sepenuhnya.”',
  'dialogue.tanaka_barnards.region_talk':
    '“Ini Lingkar Sol. Terlalu banyak orang, terlalu banyak peraturan, dan laboratorium terbaik di sektor ini. Itu sebabnya saya di sini. Obat-obatan murah; laboratorium membuatnya lebih banyak daripada kebutuhan pusat. Gandum tidak. Di pusat tidak ada yang punya lahan untuk menanamnya.”',
  'dialogue.yumi_delta_pavonis.greeting.findYou':
    '“Saya datang sejauh ini untuk menemukan{captainRegister, select, tu {mu} other { Anda}}.”',
  'dialogue.yumi_delta_pavonis.greeting.secretEnding':
    '“Ada akhir cerita rahasia?”',
  'dialogue.yumi_delta_pavonis.greeting.colony':
    '“Delta Pavonis itu seperti apa?”',
  'dialogue.yumi_delta_pavonis.greeting.sister':
    '“Adik{captainRegister, select, tu {mu} other { Anda}} sering bercerita tentang{captainRegister, select, tu {mu} other { Anda}}.”',
  'dialogue.yumi_delta_pavonis.greeting.job':
    '“Jadi sebenarnya apa pekerjaan{captainRegister, select, tu {mu} other { Anda}} di sini?”',
  'dialogue.yumi_delta_pavonis.greeting.advice':
    '“Ada nasihat untuk seorang kapten kapal barang?”',
  'dialogue.yumi_delta_pavonis.greeting.like': '“Saya suka di sini.”',
  'dialogue.yumi_delta_pavonis.greeting.meridian':
    '“Ceritakan tentang pelayaran Meridian.”',
  'dialogue.yumi_delta_pavonis.greeting.seeTanaka':
    '“Apa saya akan bertemu Tanaka lagi?”',
  'dialogue.yumi_delta_pavonis.goodbye': '“Sampai jumpa.”',
  'dialogue.yumi_delta_pavonis.r1_find':
    '“Manis banget. Serius. Tapi aku sudah sepuluh tahun di sini. Aku nggak hilang. Yuki saja yang suka khawatir.”',
  'dialogue.yumi_delta_pavonis.r1_secret':
    '“Ini bukan permainan yang kayak begitu. Nggak ada bos tersembunyi. Nggak ada pancingan sekuel setelah kredit penutup. Cuma ada aku dan setumpuk berkas.”',
  'dialogue.yumi_delta_pavonis.r1_colony':
    '“Berdebu. Kurang dana. Makanannya parah. Tapi kami bangun sendiri, jadi kami pura-pura suka.”',
  'dialogue.yumi_delta_pavonis.r2_sister':
    '“Biar kutebak, dia bilang aku ‘gigih tapi tertutup secara emosional’. Dalam bahasa insinyur, itu artinya ‘aku kangen’.”',
  'dialogue.yumi_delta_pavonis.r2_job':
    '“Aku mengurus koloni berisi tiga ribu orang di planet yang tiap Selasa berusaha membunuh kami. Mirip manajemen proyek, cuma radiasinya lebih banyak.”',
  'dialogue.yumi_delta_pavonis.r2_advice':
    '“Ada. Kalau kredit penutupnya sudah jalan, pulanglah. Sebenarnya itu nasihat buat hidup juga.”',
  'dialogue.yumi_delta_pavonis.r3_like':
    '“Di sini benar-benar nggak ada apa-apa. Aku ini NPC di adegan setelah kredit penutup. Seluruh keberadaanku ya percakapan ini. Keluar rumah sana.”',
  'dialogue.yumi_delta_pavonis.r3_meridian':
    '“Sepuluh tahun di kapal koloni. Tahu hiburannya apa? Basis data film abad ke-20 dan seorang laki-laki bernama Doug yang bisa sulap kartu. Aku sudah lihat semua sulap kartu yang ada, Kapten.”',
  'dialogue.yumi_delta_pavonis.r3_tanaka':
    '“Dia ada di kapalmu, jenius. …Eh, tunggu, dia nggak ikut kamu setelah…? Haduh, nanti kubicarakan sama pengembangnya.”',
  'dialogue.yumi_delta_pavonis.greeting.line.round0':
    '“Masih di sini{captainForm, select, masculine {, Mas} feminine {, Mbak} other {}}? Kredit penutupnya sudah lewat. Ceritanya sudah tamat. Sebenarnya kamu menunggu apa, sih?”',
  'dialogue.yumi_delta_pavonis.greeting.line.round1':
    '“Oh, kamu balik lagi. Kebanyakan orang paham isyaratnya waktu kredit penutup jalan. Rupanya kamu bukan kebanyakan orang.”',
  'dialogue.yumi_delta_pavonis.greeting.line.round2':
    '“Serius? Ngapain masih di sini? Apa kamu memang… tinggal di dalam menu? Hobimu begitu?”',
  'dialogue.yumi_delta_pavonis.greeting.line.later':
    '“Kamu lagi. Aku mulai curiga kamu nggak punya tempat lain buat dituju. …Maksudku, memang nggak ada. Permainannya sudah tamat.”',
  'dialogue.yumi_delta_pavonis.region_talk':
    '“Tepian Luar. Tritium murah karena kami duduk di atasnya. Suku cadang mahalnya selangit karena di sini semuanya rusak. Mesin daur ulang air. Pintu kedap. Dinding keempat.”',
  'dialogue.faction.karma.veryGood.lawful':
    ' Kelihatannya {register, select, tu {kamu} other {Anda}} orang jujur.',
  'dialogue.faction.karma.veryGood.chaotic':
    ' {register, select, tu {Kamu} other {Anda}} kelihatan… terlalu bersih untuk daerah sini.',
  'dialogue.faction.karma.veryGood.neutral':
    ' Ada sesuatu pada diri{register, select, tu {mu} other { Anda}} yang bisa dipercaya.',
  'dialogue.faction.karma.good.lawful':
    ' Kelihatannya {register, select, tu {kamu} other {Anda}} orang baik-baik.',
  'dialogue.faction.karma.good.chaotic':
    ' Kelihatannya {register, select, tu {kamu} other {Anda}} tipe yang taat aturan.',
  'dialogue.faction.karma.good.neutral':
    ' Kelihatannya {register, select, tu {kamu} other {Anda}} bisa diandalkan.',
  'dialogue.faction.karma.veryBad.lawful':
    ' Sorot mata{register, select, tu {mu} other { Anda}} berbau masalah.',
  'dialogue.faction.karma.veryBad.chaotic':
    ' Nah, ini dia {captainForm, select, masculine {pria} feminine {wanita} other {orang}} yang tahu cara kerja sektor ini yang sebenarnya.',
  'dialogue.faction.karma.veryBad.neutral':
    ' Ada sesuatu yang berbahaya pada diri{register, select, tu {mu} other { Anda}}.',
  'dialogue.faction.karma.bad.lawful':
    ' Kelihatannya orang harus berhati-hati {register, select, tu {denganmu} other {dengan Anda}}.',
  'dialogue.faction.karma.bad.chaotic':
    ' Kelihatannya {register, select, tu {kamu} other {Anda}} tahu cara mengakali aturan.',
  'dialogue.faction.karma.bad.neutral':
    ' Kelihatannya {register, select, tu {kamu} other {Anda}} pernah melewati masa-masa berat.',
  'dialogue.faction.attitude.veryHigh':
    ' {register, select, tu {Kamu} other {Anda}} {captainForm, select, masculine {saudara seperjuangan} feminine {saudari seperjuangan} other {kawan seperjuangan}} kami yang sejati.',
  'dialogue.faction.attitude.high':
    ' Kami menghargai dukungan{register, select, tu {mu} other { Anda}}.',
  'dialogue.faction.attitude.extremeLow':
    ' Reputasi{register, select, tu {mu} other { Anda}} sudah lebih dulu sampai di sini, dan bukan reputasi yang bagus.',
  'dialogue.faction.attitude.veryLow':
    ' Kami punya… kekhawatiran soal kegiatan{register, select, tu {mu} other { Anda}}.',
};
export default ID;
