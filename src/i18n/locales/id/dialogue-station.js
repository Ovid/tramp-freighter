/** @fileoverview Indonesian dialogue of the station NPCs Kim, Osman, Kowalski, and Liu. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    'Ceritakan tentang operasional stasiun.',
  'dialogue.kim_tau_ceti.greeting.askTip': 'Ada kiat operasional untuk saya?',
  'dialogue.kim_tau_ceti.greeting.requestLoan': 'Saya butuh pinjaman darurat.',
  'dialogue.kim_tau_ceti.greeting.repayLoan':
    'Saya mau melunasi pinjaman saya.',
  'dialogue.kim_tau_ceti.greeting.leave': 'Belum ada. Terima kasih.',
  'dialogue.kim_tau_ceti.station_operations':
    'Stasiun Tau Ceti beroperasi di bawah protokol efisiensi yang ketat sesuai Peraturan 47-B. Kami menjaga standar tertinggi untuk penanganan kargo, proses bea cukai, dan pemeliharaan kapal. Dokumentasi yang benar dan kepatuhan pada prosedur menjamin kelancaran operasional bagi semua pihak.',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    'Prosedur penting demi keselamatan.',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    'Efisiensi penting dalam berdagang.',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    'Kadang peraturan malah memperlambat.',
  'dialogue.kim_tau_ceti.station_operations.understand':
    'Saya mengerti. Terima kasih.',
  'dialogue.kim_tau_ceti.procedures_important':
    'Tepat sekali! {register, select, tu {Kamu} other {Anda}} memahami pentingnya operasional yang sistematis. Peraturan 23-C menyatakan dengan jelas bahwa prosedur yang benar mencegah 94% insiden operasional. Pedagang profesional {register, select, tu {sepertimu} other {seperti Anda}} sangat memudahkan pekerjaan saya.',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    'Saya suka stasiun yang dikelola dengan baik.',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    'Sistem yang baik menguntungkan semua orang.',
  'dialogue.kim_tau_ceti.efficiency_matters':
    'Tepat. Operasional yang efisien menguntungkan semua pihak: waktu proses lebih singkat, biaya lebih rendah, margin keselamatan lebih baik. Jika pedagang mengikuti protokol yang berlaku, kami bisa memproses permintaan 40% lebih cepat menurut metrik efisiensi terbaru.',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive':
    'Angka yang mengesankan.',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind': 'Akan saya ingat.',
  'dialogue.kim_tau_ceti.regulation_defense':
    'Saya memahami sudut pandang itu, tetapi pertimbangkan ini: Peraturan 15-D ada karena pemindahan kargo tanpa kendali menyebabkan tiga insiden besar pada tahun 2387. Prosedur ini ada untuk melindungi semuanya: pedagang, petugas stasiun, dan keutuhan kargo.',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    'Sisi keselamatannya belum terpikir oleh saya.',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    'Soal insiden itu ada benarnya.',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    'Menurut saya tetap berlebihan.',
  'dialogue.kim_tau_ceti.ask_tip':
    'Tentu. Efisiensi operasional meningkat melalui perencanaan yang baik dan kepatuhan pada protokol yang berlaku. Berikut sesuatu yang bisa membantu mengoptimalkan operasi dagang{register, select, tu {mu} other { Anda}}…',
  'dialogue.kim_tau_ceti.ask_tip.useful': 'Informasi itu sangat berguna.',
  'dialogue.kim_tau_ceti.ask_tip.thanks':
    'Terima kasih atas panduan operasionalnya.',
  'dialogue.kim_tau_ceti.request_loan.accept': 'Saya terima syaratnya.',
  'dialogue.kim_tau_ceti.request_loan.review':
    'Biar saya tinjau dulu syaratnya.',
  'dialogue.kim_tau_ceti.repay_loan.pay': 'Ini kreditnya.',
  'dialogue.kim_tau_ceti.repay_loan.later':
    'Saya butuh waktu lagi untuk mengumpulkan kreditnya.',
  'dialogue.kim_tau_ceti.greeting.family':
    'Selamat datang kembali{captainNamed, select, yes {, {captainName}} other {{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}}}! Selalu menyenangkan bekerja dengan pedagang yang begitu profesional. Standar operasional{register, select, tu {mu} other { Anda}} patut dicontoh. Apa yang bisa saya bantu hari ini?',
  'dialogue.kim_tau_ceti.greeting.trusted':
    'Senang bertemu lagi{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Kepatuhan{register, select, tu {mu} other { Anda}} yang konsisten pada protokol stasiun kami catat dan kami hargai. Apa yang bisa saya bantu?',
  'dialogue.kim_tau_ceti.greeting.friendly':
    'Halo! Sikap profesional{register, select, tu {mu} other { Anda}} terhadap operasional stasiun sungguh menyegarkan. Bagaimana kabar{register, select, tu {mu} other { Anda}}?',
  'dialogue.kim_tau_ceti.greeting.warm':
    'Selamat datang kembali di Stasiun Tau Ceti. Saya perhatikan {register, select, tu {kamu} other {Anda}} teliti soal prosedur. Ada keperluan apa hari ini?',
  'dialogue.kim_tau_ceti.greeting.neutral':
    'Selamat datang di Stasiun Tau Ceti{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Mohon pastikan semua dokumen lengkap. Ke mana saya bisa mengarahkan{register, select, tu {mu} other { Anda}}?',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '*Sesuai Peraturan Keuangan 12-A, pinjaman{register, select, tu {mu} other { Anda}} sebesar {amount} jatuh tempo hari ini. Pelunasan wajib dilakukan sebelum hari berakhir.*',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '*Pengingat keuangan: pinjaman{register, select, tu {mu} other { Anda}} sebesar {amount} jatuh tempo dalam {days} sesuai ketentuan standar.*',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*Kewajiban keuangan yang belum lunas: {amount}, tersisa {days} sesuai perjanjian.*',
  'dialogue.kim_tau_ceti.request_loan':
    'Permohonan pinjaman darurat… Sesuai Peraturan Keuangan 12-A, saya bisa menyetujui dana talangan darurat sebesar {amount, number} kredit untuk pedagang tepercaya dengan rekam operasional yang jelas. Berlaku ketentuan pelunasan standar {days, number} hari.',
  'dialogue.kim_tau_ceti.repay_loan':
    'Pelunasan pinjaman sedang diproses… Sesuai Peraturan Keuangan 12-A, saya konfirmasi penerimaan pelunasan{register, select, tu {mu} other { Anda}} sebesar {amount, number} kredit. Transaksi tercatat dan rekening{register, select, tu {mu} other { Anda}} kini bersih. Terima kasih atas ketepatan {register, select, tu {waktumu} other {waktu Anda}} dalam memenuhi kewajiban keuangan.',
  'dialogue.kim_tau_ceti.request_storage':
    'Layanan penitipan kargo tersedia berdasarkan Protokol Stasiun 8-C untuk pedagang tetap. Kami bisa menampung hingga {limit, number} unit di fasilitas penyimpanan aman kami. Semua barang dicatat dan dilacak sesuai prosedur inventaris standar.',
  'dialogue.kim_tau_ceti.request_storage.confirm': 'Itu akan sangat membantu.',
  'dialogue.kim_tau_ceti.request_storage.decline':
    'Baik, saya ingat ada layanan itu.',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    'Permohonan pengambilan kargo diterima. Sesuai Protokol Stasiun 8-C, saya bisa memindahkan barang titipan{register, select, tu {mu} other { Anda}} kembali ke kapal. Mohon diperhatikan bahwa kapasitas pemindahan dibatasi oleh sisa ruang kargo{register, select, tu {mu} other { Anda}} saat ini.',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline': 'Saya kosongkan tempat dulu.',
  'dialogue.kim_tau_ceti.region_talk':
    'Stasiun Tau Ceti berada di bawah Federasi Eridani dan perjanjian galangan serikat pekerjanya. Industri Federasi menghabiskan bahan bakar dalam jumlah besar, dan harga tritium menyesuaikan: tinggi. Sebaliknya, bijih logam surplus dan dijual di bawah rata-rata sektor. Keduanya perlu diperhitungkan dalam setiap manifes kargo.',
  'dialogue.osman_luyten.greeting.tradingBusiness':
    'Ceritakan soal bisnis dagang.',
  'dialogue.osman_luyten.greeting.askTip': 'Ada bocoran pasar buatku?',
  'dialogue.osman_luyten.greeting.requestLoan': 'Aku butuh pinjaman darurat.',
  'dialogue.osman_luyten.greeting.repayLoan': 'Aku mau melunasi pinjamanku.',
  'dialogue.osman_luyten.greeting.leave': 'Belum ada apa-apa. Sampai nanti.',
  'dialogue.osman_luyten.trading_business':
    'Dagang itu soal membaca arus, tahu kan? Pasar itu bernapas: mengembang, mengempis, bergeser ikut arus. Orang pintar mengikuti polanya, orang yang lebih pintar mendahuluinya. Bukan cuma beli murah jual mahal. Kamu harus tahu kapan arahnya bakal berbalik.',
  'dialogue.osman_luyten.trading_business.readPatterns':
    'Gimana caramu membaca pola pasar?',
  'dialogue.osman_luyten.trading_business.competition':
    'Kayaknya persaingannya ketat.',
  'dialogue.osman_luyten.trading_business.unpredictable':
    'Pasar kadang susah ditebak.',
  'dialogue.osman_luyten.trading_business.interesting':
    'Sudut pandang yang menarik.',
  'dialogue.osman_luyten.market_knowledge':
    'Nah, itu baru pertanyaan yang tepat! Semuanya soal koneksi, info, sama waktu. Pantau stasiun tambang. Kalau bijih logam mereka lagi melimpah, sistem kaya jadi tambang emasmu. Peristiwa ekonomi merambat di sektor ini kayak ombak. Tangkap ombaknya pas waktunya, dan kamu meluncur sampai untung.',
  'dialogue.osman_luyten.market_knowledge.askIntel':
    'Dari mana kamu dapat info pasar?',
  'dialogue.osman_luyten.market_knowledge.makesSense': 'Masuk akal banget.',
  'dialogue.osman_luyten.competition_talk':
    'Persaingan bikin kita tetap tajam dan pasar tetap jujur. Aku nggak masalah pedagang lain dapat untung, sektor ini cukup luas buat semua yang punya kemampuan. Yang bikin kesal itu amatiran yang menjatuhkan harga gara-gara jual panik. Dompet semua orang jadi kena.',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    'Gimana kalau harga lagi anjlok?',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    'Persaingan sehat bagus buat semua orang.',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    'Kalau menurutku, urus diri masing-masing saja.',
  'dialogue.osman_luyten.market_intel.keepFresh':
    'Bakal kujaga dataku tetap baru.',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    'Tunggu reda atau jual di tempat lain. Cerdas.',
  'dialogue.osman_luyten.market_unpredictable':
    'Benar banget! Pasar bisa berbalik lebih cepat daripada kapal di sumur gravitasi. Makanya kamu butuh banyak pegangan: kargo beragam, rute luwes, kenalan yang bisa dipercaya. Jangan pernah taruh semua kreditmu di satu dagangan, semanis apa pun kelihatannya. Kehampaan penuh sama pedagang yang belajar soal itu dengan cara pahit.',
  'dialogue.osman_luyten.market_unpredictable.diversify':
    'Diversifikasi memang strategi cerdas.',
  'dialogue.osman_luyten.market_unpredictable.thanks':
    'Nasihat bagus. Makasih.',
  'dialogue.osman_luyten.ask_tip':
    'Boleh dong! Aku selalu senang berbagi ilmu pasar sama sesama pedagang. Di bisnis ini info mengalir dua arah. Apa yang kamu tabur, itu yang kamu tuai. Nih, masih hangat dari jaringan dagang…',
  'dialogue.osman_luyten.ask_tip.worthCredits':
    'Info itu bisa bernilai banyak kredit.',
  'dialogue.osman_luyten.ask_tip.thanks': 'Makasih bocoran pasarnya, Zara.',
  'dialogue.osman_luyten.request_loan.accept': 'Setuju. Makasih banyak, Zara.',
  'dialogue.osman_luyten.request_loan.decline':
    'Biar kupikirkan dulu syaratnya.',
  'dialogue.osman_luyten.repay_loan.pay': 'Ini kreditnya. Makasih modalnya.',
  'dialogue.osman_luyten.repay_loan.later':
    'Aku butuh waktu lagi buat mengumpulkan kreditnya.',
  'dialogue.osman_luyten.greeting.family':
    'Hei, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {Mas} feminine {Mbak} other {Rekan}}}}! Selalu senang ketemu sesama pedagang yang sudah kayak keluarga. Bisnisku lancar. Kamu gimana? Siap cari untung besar bareng?',
  'dialogue.osman_luyten.greeting.trusted':
    'Wah, wah! Lihat siapa yang balik. Kamu sudah benar-benar menguasai permainan dagang ini, ya? Apa rencananya hari ini, {captainForm, select, masculine {Pak Bos} feminine {Bu Bos} other {Jagoan}}?',
  'dialogue.osman_luyten.greeting.friendly':
    'Hei, senang ketemu lagi! Kamu mulai punya insting pasar. Aku suka pedagang yang begitu. Ada apa ke sini?',
  'dialogue.osman_luyten.greeting.warm':
    'Balik lagi cari peluang, ya? Boleh juga. Pasar lagi menarik belakangan ini. Kamu mengincar apa?',
  'dialogue.osman_luyten.greeting.neutral':
    'Satu lagi pedagang yang mau kaya raya. Di sektor ini ada tempat buat siapa saja{captainForm, select, masculine {, Mas} feminine {, Mbak} other {}}… asal tahu caranya. Butuh apa?',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*Hei, soal pinjaman itu: {amount, number} kredit, dan jatuh temponya hari ini. Waktunya beres-beres, Rekan.*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*Cuma mengingatkan: kamu utang {amount, number} kredit, jatuh tempo dalam {days}. Jangan sampai kelewat, ya?*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*Oh, terus kamu masih utang {amount, number} kredit. Sisa waktunya {days}.*',
  'dialogue.osman_luyten.market_intel':
    'Ada dua cara{captainForm, select, masculine {, Mas} feminine {, Mbak} other {, Kawan}}. Terbang ke sana dan baca sendiri papan harganya. Nggak ada yang ngalahin mata sendiri. Atau beli dari makelar informasi, soalnya kamu nggak bisa ada di mana-mana sekaligus. Yang mana pun, cek tanggalnya. Harga yang umurnya lebih dari {days, number} hari itu bukan info lagi, tapi sejarah.',
  'dialogue.osman_luyten.price_crashes':
    'Gampang, aku nggak jual waktu harga lagi anjlok! Kalau kamu buang terlalu banyak kargo di satu pasar, harganya ambruk. Tapi pasar bisa pulih: kira-kira {percent, number}% kelebihannya hilang tiap hari. Tapi kalau dibanjiri habis-habisan, harganya mentok di dasar dulu sebelum mulai naik. Jadi tahan kargomu dan biarkan pulih, atau bawa ke tempat yang masih lapar. Jual panik itu buat amatiran.',
  'dialogue.osman_luyten.request_loan':
    'Pinjaman darurat? {amount, number} kredit… *bersandar di kursi* Dengar, aku pernah ada di posisimu. Kadang pasar kasih kejutan dan kamu butuh modal cepat. Bisa kutalangi, tapi syaratnya biasa: {days, number} hari, nggak ada perpanjangan. Setuju?',
  'dialogue.osman_luyten.repay_loan':
    'Mau melunasi pinjaman? *mengecek buku catatannya* Oke, {amount, number} kredit. Senang lihat kamu menepati janji. Itu yang membedakan profesional sama amatiran di bisnis ini. Dalam dagang, reputasi itu segalanya.',
  'dialogue.osman_luyten.request_storage':
    'Titip kargo? Bisa kuatur. Di pos ini ada tempat aman, sampai {limit, number} unit, suhunya terjaga, pokoknya lengkap. Anggap saja sopan santun sesama pedagang. Di bisnis ini kita harus saling jaga.',
  'dialogue.osman_luyten.request_storage.confirm': 'Itu bakal membantu banget.',
  'dialogue.osman_luyten.request_storage.decline': 'Makasih sudah menawarkan.',
  'dialogue.osman_luyten.retrieve_cargo':
    'Mau ambil kargo? Gampang, Bos. *berjalan ke gudang* Barangmu terkunci rapat: suhu terjaga, diawasi terus, paket lengkap. Biar kupindahkan lagi ke kapalmu. Kalau ruang kargomu mulai sesak, nanti kita cari jalan.',
  'dialogue.osman_luyten.retrieve_cargo.decline': 'Aku kosongkan tempat dulu.',
  'dialogue.osman_luyten.region_talk':
    'Pakta Sirius. Uang di mana-mana, tahu kan? Orang sini belinya umur, bukan barang. Obat-obatan laku mahal. Elektronik sebaliknya, murah langsung dari pabriknya. Baca arusnya: cip keluar, obat masuk.',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    'Ceritakan tentang mengelola stasiun ini.',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    'Ada kiat soal operasional stasiun untuk saya?',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan':
    'Saya butuh pinjaman darurat.',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan':
    'Saya mau melunasi pinjaman saya.',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    'Belum ada. Terima kasih, Kepala Stasiun.',
  'dialogue.kowalski_alpha_centauri.station_business':
    'Mengelola stasiun bukan pekerjaan yang gemerlap, tapi pekerjaan penting. Kami menjaga lampu tetap menyala, udara tetap mengalir, dan dermaga tetap lancar. Pedagang datang dan pergi, stasiun tetap berdiri. Butuh kecakapan, disiplin, dan rasa hormat pada prosedur. Di sini tidak ada tempat untuk koboi atau tukang pamer.',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    'Yang paling penting itu kecakapan.',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    'Standar penting demi keselamatan.',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    'Kedengarannya birokrasinya banyak.',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    'Saya mengerti. Terima kasih.',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    'Tepat. Saya tidak peduli orang itu muda atau tua, manusia atau bukan. Bisa berlabuh tanpa menggores lambung? Patuh pada protokol keselamatan? Bayar biaya tepat waktu? Itu yang penting. Di sini kecakapan yang membuat orang dihormati.',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    'Saya berusaha profesional dalam segala urusan.',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    'Standar yang baik menguntungkan semua orang.',
  'dialogue.kowalski_alpha_centauri.standards_important':
    'Benar. Standar bukan untuk mempersulit hidup, tapi untuk menjaga orang tetap hidup. Sudah terlalu banyak kecelakaan yang saya lihat karena prosedur asal-asalan, berlabuh terburu-buru, pemeriksaan keselamatan yang dilewati. Setiap peraturan di sini ditulis dengan darah seseorang. Ingat itu.',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    'Saya tidak pernah memandangnya begitu.',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    'Keselamatan memang harus selalu nomor satu.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    'Birokrasi? *menyipitkan mata* Begitulah amatiran menyebut prosedur yang benar. Kalau penunjang kehidupan kapal{register, select, tu {mu} other { Anda}} rusak dan {register, select, tu {kamu} other {Anda}} harus berlabuh darurat, {register, select, tu {kamu} other {Anda}} akan bersyukur ada “birokrasi” kami. Itulah yang membuat stasiun ini tetap jalan ketika yang lain kacau balau.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    '{captainRegister, select, tu {Kamu} other {Anda}} benar. Maaf atas ucapan saya tadi.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    'Saya tidak bermaksud meremehkan.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    'Tetap saja kelihatannya berbelit-belit.',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    'Kiat operasional stasiun? Boleh. Dua puluh tahun saya mengelola stasiun, jadi tahu sedikit soal kerja yang efisien. Ini mungkin membantu {register, select, tu {kamu} other {Anda}} bekerja lebih baik dengan petugas stasiun…',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful':
    'Informasi itu sangat berguna.',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks':
    'Terima kasih atas saran operasionalnya.',
  'dialogue.kowalski_alpha_centauri.request_loan.accept':
    'Saya terima syaratnya.',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    'Biar saya pertimbangkan dulu syaratnya.',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    'Ini kreditnya. Terima kasih atas pinjamannya.',
  'dialogue.kowalski_alpha_centauri.repay_loan.later':
    'Saya butuh waktu lagi untuk mengumpulkan seluruh jumlahnya.',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    'Nah, lihat siapa yang kembali! {register, select, tu {Kamu} other {Anda}} sudah terbukti sebagai profesional sejati, {captainName}. Stasiun ini berjalan lebih baik dengan pedagang {register, select, tu {sepertimu} other {seperti Anda}}. Perlu apa{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}?',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    'Senang bertemu lagi, Kapten. Sikap profesional{register, select, tu {mu} other { Anda}} terhadap operasional stasiun sudah saya catat. Apa yang bisa saya bantu hari ini?',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    '{register, select, tu {Kamu} other {Anda}} mulai jadi langganan di sini. Saya menghargai pedagang yang mengikuti prosedur dan menghormati stasiun. Ada keperluan apa?',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    'Kembali lagi rupanya. {register, select, tu {Kamu} other {Anda}} mulai paham cara kerja di sini. Bagus. Perlu apa?',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    'Pedagang lagi. Biaya labuh sudah dibayar{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}? Bagus. Bersikaplah profesional dan kita tidak akan punya masalah. Apa urusannya?',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '*Pinjaman{register, select, tu {mu} other { Anda}} sebesar {amount, number} kredit jatuh tempo hari ini, Kapten. Menurut aturan stasiun, harus dilunasi sebelum hari berakhir.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '*Pengingat: pinjaman{register, select, tu {mu} other { Anda}} sebesar {amount, number} kredit jatuh tempo dalam {days}. Aturan stasiun: tidak ada perpanjangan.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*Sisa pinjaman: {amount, number} kredit, tersisa {days} menurut aturan stasiun.*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    'Pinjaman darurat? {amount, number} kredit… *memeriksa catatan* Rekam operasional{register, select, tu {mu} other { Anda}} menunjukkan kecakapan dan bisa diandalkan. Dananya bisa saya setujui, tapi harus kembali dalam {days, number} hari. Aturan stasiun, tanpa pengecualian.',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    'Pelunasan pinjaman diterima. *memeriksa catatan stasiun* {amount, number} kredit, sesuai kesepakatan. Ketepatan {register, select, tu {waktumu} other {waktu Anda}} dalam urusan keuangan saya catat. Sikap profesional seperti ini yang membuat stasiun berjalan lancar.',
  'dialogue.kowalski_alpha_centauri.request_storage':
    'Penitipan kargo? Kami punya gudang aman untuk pedagang tetap. Hingga {limit, number} unit di gudang berikat kami. Layanan profesional untuk pedagang profesional. Berlaku protokol keamanan standar.',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm':
    'Itu akan sangat membantu.',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    'Terima kasih atas layanan profesionalnya.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    'Permintaan pengambilan kargo diproses. *membuka daftar inventaris stasiun* Barang{register, select, tu {mu} other { Anda}} aman di gudang berikat sesuai protokol standar. Pemindahan ke kapal{register, select, tu {mu} other { Anda}} dimulai. Perhatikan: kapasitas pemindahan dibatasi oleh sisa ruang kargo{register, select, tu {mu} other { Anda}} saat ini.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    'Saya kosongkan ruang kargo dulu.',
  'dialogue.kowalski_alpha_centauri.region_talk':
    'Gugus Centauri. Kebanyakan lahan tani perbatasan. Gandum yang kami tanam lebih banyak daripada yang kami makan, dan itu sedikit menurunkan harganya. Elektronik sebaliknya. Semua yang ada sirkuitnya datang dari tempat lain, dan ongkos jalannya dibebankan ke kami.',
  'dialogue.liu_wolf359.greeting.gamblingTalk': 'Ceritakan soal bisnis judi.',
  'dialogue.liu_wolf359.greeting.askTip': 'Ada kiat soal ambil risiko buatku?',
  'dialogue.liu_wolf359.greeting.requestLoan': 'Aku butuh pinjaman darurat.',
  'dialogue.liu_wolf359.greeting.repayLoan': 'Aku mau melunasi pinjamanku.',
  'dialogue.liu_wolf359.greeting.leave':
    'Belum ada apa-apa. Sampai ketemu, Lucky.',
  'dialogue.liu_wolf359.gambling_talk':
    'Judi? Ah, itu sebutan amatiran. Aku lebih suka “penilaian risiko terukur dengan potensi laba”. Kebanyakan orang main aman: taruhan kecil, yang pasti-pasti, hasil tetap. Tapi uang yang sebenarnya? Ada di peluang yang orang lain nggak berani sentuh. Risiko tinggi, hasil tinggi, Bos!',
  'dialogue.liu_wolf359.gambling_talk.philosophy':
    'Apa filosofimu soal mengambil risiko?',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds':
    'Gimana caramu menghitung peluang?',
  'dialogue.liu_wolf359.gambling_talk.preferSafe':
    'Kalau aku lebih suka investasi yang aman.',
  'dialogue.liu_wolf359.gambling_talk.interesting':
    'Sudut pandang yang menarik.',
  'dialogue.liu_wolf359.risk_philosophy':
    'Filosofiku? Sederhana: uang penakut nggak beranak. Kamu harus rela kehilangan semuanya buat menang besar. Tapi ini kuncinya: bukan berarti asal nekat. Kamu harus tahu kapan kartunya lagi memihak kamu, dan punya nyali buat pasang semuanya pas waktunya tepat.',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment':
    'Kapan kita tahu waktunya tepat?',
  'dialogue.liu_wolf359.risk_philosophy.courage':
    'Itu butuh keberanian sungguhan.',
  'dialogue.liu_wolf359.risk_philosophy.goBroke':
    'Kedengarannya kayak cara ampuh buat bangkrut.',
  'dialogue.liu_wolf359.right_moment':
    'Ha! Nggak ada yang bunyikan lonceng. Kamu yang harus baca. Hitung apa yang kamu tahu, tebak apa yang mereka tahu, dan perhatikan siapa yang keringatan. Waktu peluangnya bagus dan belum ada yang sadar, nah, itu waktumu. Kalau semua orang sudah ramai membicarakannya, kamu telat duduk di meja.',
  'dialogue.liu_wolf359.right_moment.earlyOrOut':
    'Datang duluan, atau nggak usah ikut.',
  'dialogue.liu_wolf359.odds_discussion':
    'Menghitung peluang? Di situ kebanyakan orang salah, mereka cuma lihat angkanya. Padahal peluang yang sebenarnya itu termasuk hal-hal yang nggak bisa dihitung: putus asa, serakah, takut, waktu. Kiriman yang di atas kertas kelihatan pasti rugi bisa jadi emas murni kalau kamu tahu orang yang tepat lagi kepepet.',
  'dialogue.liu_wolf359.odds_discussion.information':
    'Informasi termasuk dalam hitungannya.',
  'dialogue.liu_wolf359.odds_discussion.psychology':
    'Psikologi sama pentingnya dengan matematika.',
  'dialogue.liu_wolf359.odds_discussion.numbers':
    'Tapi angka nggak pernah bohong.',
  'dialogue.liu_wolf359.safe_investments':
    'Investasi aman? *terkekeh* Boleh, kamu dapat untung 3%, tidur nyenyak tiap malam, pensiun nyaman umur 70. Tapi selagi kamu main aman, orang lain yang menang besar. Hidup ini toh judi juga. Sekalian saja dibikin seru.',
  'dialogue.liu_wolf359.safe_investments.moreChances':
    'Mungkin aku harus lebih berani.',
  'dialogue.liu_wolf359.safe_investments.bothApproaches':
    'Dua-duanya ada benarnya.',
  'dialogue.liu_wolf359.safe_investments.steadyReturns':
    'Aku tetap pilih hasil yang pasti.',
  'dialogue.liu_wolf359.ask_tip':
    'Kiat ambil risiko? Oh, banyak! Kebanyakan pedagang pikirannya kecil, takut pasang besar waktu kartunya lagi panas. Tapi yang ini mungkin mengubah caramu melihat peluang…',
  'dialogue.liu_wolf359.ask_tip.worthCredits':
    'Itu bisa bernilai banyak kredit.',
  'dialogue.liu_wolf359.ask_tip.thanks': 'Makasih ilmu judinya, Lucky.',
  'dialogue.liu_wolf359.request_loan.accept':
    'Setuju. Makasih modalnya, Lucky.',
  'dialogue.liu_wolf359.request_loan.thinkOdds':
    'Biar kuhitung dulu peluangnya.',
  'dialogue.liu_wolf359.repay_loan.pay': 'Ini kreditnya. Makasih modalnya.',
  'dialogue.liu_wolf359.repay_loan.later':
    'Aku butuh waktu lagi buat mengumpulkan semuanya.',
  'dialogue.liu_wolf359.greeting.family':
    'Hei, {captainForm, select, masculine {sang raja sudah datang} feminine {sang ratu sudah datang} other {pemain kelas kakap}}! Selamat datang lagi di mejaku. Nyalimu sekarang sudah cukup buat main di liga besar. Mau main apa hari ini, {captainNamed, select, yes {{captainName}} other {Kawan}}?',
  'dialogue.liu_wolf359.greeting.trusted':
    'Wah, wah! Lihat siapa yang sudah jago main peluang. Kamu mulai ketagihan permainan ini, ya? Ada apa ke pojoknya Lucky?',
  'dialogue.liu_wolf359.greeting.friendly':
    'Hei, Bos! Senang ketemu {captainForm, select, masculine {pria} feminine {wanita} other {orang}} yang nggak takut ambil peluang. Bandar selalu menang, tapi pemain cerdas tahu kapan harus pasang besar. Apa langkahmu?',
  'dialogue.liu_wolf359.greeting.warm':
    'Balik lagi cari keseruan, ya? Aku suka pedagang yang begitu. Kata orang, keberuntungan memihak yang berani. Apa yang bisa Lucky bantu?',
  'dialogue.liu_wolf359.greeting.neutral':
    'Ada {captainForm, select, masculine {pria} feminine {wanita} other {pemain}} baru di meja ini. Pertanyaannya: mau ikut main, atau cuma nonton dari pinggir? Apa permainanmu, Kapten?',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*Soal modal yang kutalangi itu: {amount, number} kredit, jatuh tempo hari ini, dan bandar selalu menagih. Waktunya beres-beres, Bos.*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*Cuma mengingatkan soal modalmu: {amount, number} kredit, jatuh tempo dalam {days}. Jangan dibiarkan kelamaan, ya?*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*Oh, terus kamu masih utang {amount, number} kredit dari modal itu. Sisa waktunya {days}.*',
  'dialogue.liu_wolf359.request_loan':
    'Pinjaman darurat? *bersandar di kursi* {amount, number} kredit… Wah, menarik. Orang biasanya datang ke aku buat cari modal taruhan, bukan pinjaman. Tapi aku suka gayamu. Kadang kita harus gandakan taruhan waktu cipnya menipis. {days, number} hari buat balikin, syarat biasa. Ikut?',
  'dialogue.liu_wolf359.repay_loan':
    'Mau melunasi pinjaman? *menyeringai dan mengecek buku catatannya* {amount, number} kredit, pas jadwal. Aku suka pemain yang tahu kapan harus menguangkan cip dan membereskan utangnya. Berarti kamu paham permainannya. Bukan cuma soal menang besar, tapi soal tetap ada di meja.',
  'dialogue.liu_wolf359.request_storage':
    'Titip kargo? Beres, Bos. Ada tempat aman di belakang, sampai {limit, number} unit, jauh dari tangan panjang dan mata usil. Anggap saja bantuan sesama pemain. Kadang kemenangan harus disimpan dulu sebelum permainan besar berikutnya, kan?',
  'dialogue.liu_wolf359.request_storage.confirm':
    'Itu bakal membantu banget permainanku.',
  'dialogue.liu_wolf359.request_storage.decline':
    'Makasih sudah peduli sama sesama pemain.',
  'dialogue.liu_wolf359.retrieve_cargo':
    'Mau ambil simpananmu? *berjalan ke ruang belakang* Gampang, Bos. Barangmu terkunci rapat. Lebih aman dari kebanyakan bank, dan dua kali lebih tutup mulut. Biar kupindahkan kargomu ke kapal. Kalau ruang kargomu mulai penuh, nanti kita atur.',
  'dialogue.liu_wolf359.retrieve_cargo.decline': 'Aku kosongkan tempat dulu.',
  'dialogue.liu_wolf359.region_talk':
    'Pakta Sirius, Bos! Orang kaya yang mau hidup selamanya, dan mereka rela bayar lebih buat obat-obatan demi mencobanya. Elektronik? Harganya dibanting, produksinya jalan terus. Diskon buat cipnya, tip buat obatnya. Aturan bandar.',
};
export default ID;
