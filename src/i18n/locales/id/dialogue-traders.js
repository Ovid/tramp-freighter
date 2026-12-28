/** @fileoverview Indonesian dialogue for Rusty, Wei Chen, and Whisper, and the storage lines every storage NPC shares. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'dialogue.storage.storeAsk': 'Boleh titip kargo di sini?',
  'dialogue.storage.retrieveAsk':
    '{captainRegister, select, tu {Aku mau ambil kargo yang kutitipkan} other {Saya mau mengambil kargo yang saya titipkan}}.',
  'dialogue.storage.retrieveConfirm':
    'Biar {captainRegister, select, tu {kupilih} other {saya pilih}} dulu mana yang mau {captainRegister, select, tu {kubawa} other {saya bawa}}.',
  'dialogue.rodriguez_procyon.request_storage':
    'Titip kargo? Bisa, ada tempat aman di belakang bengkel. Sampai {limit, number} unit, aman dari cuaca dan mata usil. Anggap saja bantuan sesama orang kapal. Kita ini harus saling jaga, biarpun kamu bukan yang pegang kunci inggris.',
  'dialogue.rodriguez_procyon.request_storage.confirm':
    'Wah, itu sangat membantu.',
  'dialogue.rodriguez_procyon.request_storage.decline':
    'Makasih tawarannya, Rusty.',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    'Mau ambil kargo? Beres, {captainName}. *berjalan ke belakang* Barangmu aman, utuh semua. Biar kumuat lagi ke kapalmu. Kalau ruang kargomu sudah sesak, bilang saja. Nanti kita cari jalan.',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline':
    'Aku kosongkan tempat dulu.',
  'dialogue.rodriguez_procyon.greeting.family':
    'Wah, wah{captainNamed, select, yes {, {captainName}} other {}}! Lihat siapa yang pulang. Kapalmu baik-baik sama kamu, kan? Dia kapal bagus, kelihatan dari caramu merawatnya. Apa yang bisa dibantu Rusty tua ini hari ini?',
  'dialogue.rodriguez_procyon.greeting.trusted':
    'Senang ketemu lagi, {captainName}. Tiap kali kulihat, kapalmu makin cakep. Kamu mulai paham cara memperlakukannya. Ada perlu apa ke bengkelku?',
  'dialogue.rodriguez_procyon.greeting.friendly':
    'Hei, halo{captainForm, select, masculine {, Mas} feminine {, Mbak} other {}}! Kapalnya nggak rewel, kan? Aku selalu tahu kalau seorang kapten paham kerjaannya. Ada yang bisa kubantu?',
  'dialogue.rodriguez_procyon.greeting.warm':
    'Balik lagi, ya? Kapalmu lumayan juga. Lebih mending daripada kaleng karatan yang suka terseok-seok masuk sini. Butuh apa?',
  'dialogue.rodriguez_procyon.greeting.neutral':
    'Kapal lagi, kapten lagi. Biar kutebak{captainForm, select, masculine {, Mas} feminine {, Mbak} other {}}: ada yang rusak dan maunya beres kemarin. Apa masalahnya?',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*Soal pinjaman itu, Kapten… {amount, number} kredit, dan jatuh temponya hari ini. Kapalmu butuh kapten yang bisa dipegang omongannya.*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*Jangan lupa, kamu masih utang {amount, number} kredit, jatuh tempo {days, number} hari lagi. Kapalmu mengandalkanmu.*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*Oh ya, kamu masih utang {amount, number} kredit. Sisa {days, number} hari buat melunasinya.*',
  'dialogue.rodriguez_procyon.greeting.shipTalk':
    'Ceritakan soal merawat kapal.',
  'dialogue.rodriguez_procyon.greeting.askTip': 'Ada kiat perawatan buatku?',
  'dialogue.rodriguez_procyon.greeting.requestLoan':
    'Aku butuh pinjaman darurat.',
  'dialogue.rodriguez_procyon.greeting.repayLoan':
    'Aku mau melunasi pinjamanku.',
  'dialogue.rodriguez_procyon.greeting.leave':
    'Belum ada apa-apa. Makasih, Rusty.',
  'dialogue.rodriguez_procyon.ship_talk':
    'Kapal itu makhluk hidup, tahu nggak. Bukan secara harfiah, tapi… mereka punya watak. Tabiat. Suasana hati. Rawat baik-baik, dia bakal bawa kamu pulang dengan selamat. Telantarkan, dia bakal bikin kamu terdampar di kehampaan pas kamu paling nggak siap. Kapalmu itu bicara sama kamu. Tinggal kamunya mau belajar mendengar atau nggak.',
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    'Aku berusaha merawat kapalku baik-baik.',
  'dialogue.rodriguez_procyon.ship_talk.maintenance':
    'Perawatan rutin itu penting.',
  'dialogue.rodriguez_procyon.ship_talk.justMachine': 'Buatku itu cuma mesin.',
  'dialogue.rodriguez_procyon.ship_talk.interesting':
    'Sudut pandang yang menarik.',
  'dialogue.rodriguez_procyon.ship_care':
    'Nah, itu yang mau kudengar! Kapten yang menghargai kapalnya. Dia bakal ingat kebaikan itu kalau keadaan di luar sana jadi gawat. Aku pernah lihat kapal melampaui batas kemampuannya demi kapten yang memperlakukannya dengan benar. Ini bukan sekadar perawatan. Ini kemitraan.',
  'dialogue.rodriguez_procyon.ship_care.team': 'Aku dan kapalku satu tim.',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'Dia pantas dapat perawatan terbaik.',
  'dialogue.rodriguez_procyon.maintenance_matters':
    'Betul! Perawatan rutin itu bukan cuma soal mencegah mogok, walau itu juga penting. Ini soal memahami irama kapalmu. Waktu bunyi mesinnya beda, waktu lambungnya melentur kena tekanan, waktu siklus penunjang kehidupannya berubah. Di luar sana, pengetahuan yang bikin kamu tetap hidup.',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    'Apa saja yang harus kuperhatikan?',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks':
    'Nasihat bagus. Terima kasih.',
  'dialogue.rodriguez_procyon.what_to_watch':
    'Tiga angka. Hafalkan. Lambung di bawah {hull, number}%, dia bisa jebol di tengah lompatan dan kargomu lenyap ke ruang hampa. Mesin di bawah {engine, number}%, dia bisa ngambek di antara dua sistem. Penunjang kehidupan di bawah {lifeSupport, number}%, dia mulai mencekikmu. Jaga dia di atas ketiganya, dan dia nggak akan pernah mengecewakanmu.',
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    'Bakal kuawasi terus penunjuknya.',
  'dialogue.rodriguez_procyon.just_machine':
    'Cuma mesin? *menggeleng* Nah, di situ kamu salah, {captainName}. Mesin nggak punya tabiat yang bisa menyelamatkan nyawamu. Mesin nggak melampaui spesifikasinya di saat kamu paling butuh. Kapalmu itu lebih dari logam dan sirkuit. Dia tali nyawamu. Mulailah memperlakukannya begitu.',
  'dialogue.rodriguez_procyon.just_machine.maybeRight': 'Mungkin kamu benar.',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    'Akan kupikirkan kata-katamu.',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'Buatku tetap cuma mesin.',
  'dialogue.rodriguez_procyon.ask_tip':
    'Beres, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {Mas} feminine {Mbak} other {Kapten}}}}. Dua puluh tahun mengurus kapal, ada juga yang kupelajari soal menjaga mereka tetap sehat. Nih, siapa tahu bisa bikin urusan ke depannya lebih gampang…',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'Itu bisa menghindarkanku dari banyak masalah.',
  'dialogue.rodriguez_procyon.ask_tip.thanks': 'Makasih nasihat perawatannya.',
  'dialogue.rodriguez_procyon.request_loan':
    'Pinjaman darurat, ya? {amount, number} kredit… *mengelap tangan ke baju kerja* Dengar, aku tahu rasanya waktu kapal butuh perbaikan tapi dompet kosong. Bisa kupinjami, tapi harus balik dalam {days, number} hari. Setuju?',
  'dialogue.rodriguez_procyon.request_loan.accept':
    'Aku terima syaratnya. Terima kasih.',
  'dialogue.rodriguez_procyon.request_loan.think': 'Biar kupikir-pikir dulu.',
  'dialogue.rodriguez_procyon.repay_loan':
    'Mau melunasi pinjaman? *mengelap tangan ke baju kerja* Senang lihat kamu menepati janji, {captainName}. {amount, number} kredit, kan? Kapalmu pasti bangga. Dia suka kalau kaptennya bisa diandalkan.',
  'dialogue.rodriguez_procyon.repay_loan.pay':
    'Ini kreditnya. Makasih bantuannya.',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    'Aku butuh waktu sedikit lagi buat mengumpulkan kreditnya.',
  'dialogue.rodriguez_procyon.region_talk':
    'Lingkar Sol. Pusat yang sesak, aturannya lebih tebal dari pelat lambung. Enaknya, laboratorium besar semua di sini. Obat-obatan murah, jadi isi kotak P3K-mu. Nggak enaknya, gandum mahal. Kebanyakan orang, sepetak kebun pun nggak ada. Kapal yang bawa gandum ke sini pulangnya jauh lebih enteng dan jauh lebih kaya.',
  'dialogue.chen_barnards.greeting.friendly':
    'Hei, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {Mas} feminine {Mbak} other {Kawan}}}}! Senang ketemu lagi. Kapal sehat?',
  'dialogue.chen_barnards.greeting.warm':
    'Oh, kamu. Dagang lancar? Kapal masih utuh?',
  'dialogue.chen_barnards.greeting.neutral':
    'Pedagang lagi. Biaya labuh sudah dibayar? Bagus. Perlu apa{captainForm, select, masculine {, Mas} feminine {, Mbak} other {}}?',
  'dialogue.chen_barnards.greeting.cold':
    'Kamu lagi. Cepat saja urusannya. Banyak kerjaan.',
  'dialogue.chen_barnards.greeting.hostile':
    'Nggak mau cari masalah. Bilang perlu apa, terus jalan.',
  'dialogue.chen_barnards.greeting.smallTalk':
    'Cuma mau ngobrol. Kerjaan gimana?',
  'dialogue.chen_barnards.greeting.askTip':
    'Ada kiat dari orang dermaga buatku?',
  'dialogue.chen_barnards.greeting.aboutYou': 'Ceritakan soal dirimu.',
  'dialogue.chen_barnards.greeting.badDeals':
    'Aku paham risikonya salah ambil kesepakatan.',
  'dialogue.chen_barnards.greeting.authorities':
    'Ada saran biar nggak berurusan sama aparat?',
  'dialogue.chen_barnards.greeting.helpPeople':
    'Aku berusaha bantu orang kalau bisa.',
  'dialogue.chen_barnards.greeting.boreStation':
    '“Stasiun Bor 7 ini sebenarnya tempat apa?”',
  'dialogue.chen_barnards.greeting.tanakaGossip': '“Tahu sesuatu soal Tanaka?”',
  'dialogue.chen_barnards.greeting.tanakaProgress':
    '“Tanaka gimana kabarnya belakangan ini?”',
  'dialogue.chen_barnards.greeting.leave': 'Belum ada apa-apa. Jaga diri, ya.',
  'dialogue.chen_barnards.afterStory.advice': 'Ada nasihat buatku?',
  'dialogue.chen_barnards.afterStory.thanks': 'Makasih sudah mau cerita.',
  'dialogue.chen_barnards.small_talk':
    'Namanya juga kerja. Dermaga nggak jalan sendiri. Kapal datang, kapal pergi. Ada kapten yang paham kerjaannya, ada yang… yah, lama-lama kelihatan bedanya.',
  'dialogue.chen_barnards.small_talk.boring': 'Kedengarannya membosankan.',
  'dialogue.chen_barnards.small_talk.honest':
    'Kerja jujur itu kerja yang baik.',
  'dialogue.chen_barnards.small_talk.getBack':
    'Ya sudah, silakan lanjut kerja.',
  'dialogue.chen_barnards.boring_response':
    'Membosankan? Buatmu mungkin. Tapi tiap kapal yang berlabuh selamat, tiap muatan yang sampai di tujuan… itu ada artinya. Nggak semua hal harus seru biar penting.',
  'dialogue.chen_barnards.boring_response.sorry':
    'Kamu benar. Aku nggak bermaksud meremehkan.',
  'dialogue.chen_barnards.boring_response.ifYouSay': 'Terserah kamu saja.',
  'dialogue.chen_barnards.honest_work':
    'Betul. Dulu kukira yang penting itu serunya. Petualangan, risiko, untung besar… sekarang sudah kapok. Kerja tetap, upah tetap, kaki menapak di lantai. Itu ada harganya.',
  'dialogue.chen_barnards.honest_work.story': 'Kayaknya ada ceritanya, nih.',
  'dialogue.chen_barnards.honest_work.wise':
    'Kata-kata bijak. Makasih obrolannya.',
  'dialogue.chen_barnards.honest_work_story':
    'Wei Chen menatapmu lama. “Mungkin ada. Tanya lagi nanti, kalau aku sudah lebih kenal kamu.”',
  'dialogue.chen_barnards.honest_work_story.holdYou': 'Oke. Kupegang janjimu.',
  'dialogue.chen_barnards.backstory.trusted':
    'Berhubung kamu tanya… dulu aku kapten kapal sendiri. Namanya “Lucky Strike”. Merasa pintar, berani ambil risiko yang orang lain nggak mau. Sekali salah kesepakatan, sama orang yang salah, dan… yah, sekarang kerja di dermaga. Kapal hilang, awak bubar. Tapi aku masih di sini.',
  'dialogue.chen_barnards.backstory.other':
    'Dulu pernah punya kapal sendiri. Salah ambil kesepakatan, percaya orang yang salah. Habis semuanya. Tapi itu cerita lama. Dermaga ini baik sama aku.',
  'dialogue.chen_barnards.backstory.sorry': 'Aku ikut sedih mendengarnya.',
  'dialogue.chen_barnards.backstory.whatDeal': 'Kesepakatan macam apa?',
  'dialogue.chen_barnards.backstory.mistakes': 'Semua orang pernah salah.',
  'dialogue.chen_barnards.backstory_2':
    'Makasih. Intinya, sudah dapat pelajaran. Sekarang bantu kapten lain biar nggak jatuh di lubang yang sama. Banyak anak muda jagoan lewat sini, merasa sudah tahu segalanya. Kukasih nasihat baik, kalau mereka mau dengar.',
  'dialogue.chen_barnards.bad_deal':
    'Kesepakatan itu? Angkut kargo buat makelar yang sumpah surat-suratnya bersih. Ternyata nggak. Bea cukai menahan kapal, makelarnya kabur bawa semua modalku. Intinya, sudah dapat pelajaran. Sekarang bantu kapten lain biar nggak jatuh di lubang yang sama.',
  'dialogue.chen_barnards.wei_advice':
    'Dua hal. Kenali dulu orangnya sebelum salaman. Tanya-tanya, cek rekam jejaknya. Terus, jangan pernah pertaruhkan semuanya di satu perjalanan. Sisakan cukup, biar kalau salah langkah cuma perih, bukan tenggelam. Coba dulu ada yang kasih tahu aku begitu.',
  'dialogue.chen_barnards.wei_advice.remember': 'Bakal kuingat.',
  'dialogue.chen_barnards.ask_tip':
    'Kiat orang dermaga? Boleh. Bertahun-tahun kerja di sini, ada juga yang dipelajari soal jaga kargo sama kapal. Nih, mungkin berguna di luar sana…',
  'dialogue.chen_barnards.ask_tip.helpful': 'Itu sangat membantu. Makasih!',
  'dialogue.chen_barnards.ask_tip.appreciate':
    'Bagus buat diingat. Makasih, ya.',
  'dialogue.chen_barnards.bad_deal_sympathy':
    'Ya… kelihatan dari matamu. Kamu pernah harus ambil keputusan berat, kan? Sektor ini nggak selalu kasih pilihan yang bersih. Kadang orang cuma melakukan yang perlu biar tetap hidup. Aku paham.',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'Betul. Kadang memang nggak ada pilihan yang bagus.',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'Aku berusaha lebih baik kalau bisa.',
  'dialogue.chen_barnards.bad_deal_sympathy.survival':
    'Yang penting bertahan hidup dulu.',
  'dialogue.chen_barnards.authority_advice':
    'Diganggu aparat? Dengar, sudah banyak kapten yang kulihat bentrok sama hukum. Saran terbaik? Jangan menonjol, bayar denda, dan jangan kasih mereka alasan lagi buat melirikmu. Kebanyakan dendam reda sendiri dimakan waktu, asal dibiarkan.',
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'Nasihat bagus. Makasih peringatannya.',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'Kadang mereka sendiri yang bikin susah jadi orang bersih.',
  'dialogue.chen_barnards.good_karma_response':
    'Senang dengarnya. Sektor butuh lebih banyak orang begitu. Kebanyakan kapten cuma mikirin diri sendiri. Kalau kamu bantu orang, kabarnya menyebar. Ngaruh ke cara orang melihatmu.',
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'Kita semua harus saling jaga.',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'Rasanya memang itu yang benar.',
  'dialogue.chen_barnards.station_gossip.ready':
    '“Ada insinyur kerja di ruang belakang. Tanaka. Lebih suka sendiri. Ngutak-atik sistem penggerak, nggak nyampe otakku.” Dia melirik ke arah bagian teknik. “Kamu sudah cukup banyak keliling, mungkin dia mau bicara sama kamu. Coba tengok kalau berlabuh lagi.”',
  'dialogue.chen_barnards.station_gossip.notYet':
    '“Ada insinyur kerja di ruang belakang. Tanaka. Lebih suka sendiri. Ngutak-atik sistem penggerak, nggak nyampe otakku.” Dia mengangkat bahu. “Tapi nggak sembarang orang diajak bicara. Dia mau lihat dulu kamu benar-benar sudah keliling jaringan, baru dilirik. Wajar, sih.”',
  'dialogue.chen_barnards.station_gossip.keepInMind': '“Bakal kuingat.”',
  'dialogue.chen_barnards.station_gossip.driveSystems':
    '“Sistem penggerak macam apa?”',
  'dialogue.chen_barnards.drive_systems':
    '“Nggak tahu.” Wei Chen mengangkat bahu. “Pernah kudengar dia bergumam soal jangkauan. Bikin kapal pergi lebih jauh dari yang semestinya. Tanya saja sendiri, kalau dia mau bicara.”',
  'dialogue.chen_barnards.drive_systems.maybe': '“Mungkin nanti kutanya.”',
  'dialogue.chen_barnards.tanaka_gossip':
    '“Dia selalu kekurangan bahan buat penelitiannya. Elektronik, obat-obatan, yang begitu-begitu. Bawakan {quantity, number} unit, yang mana saja, pasti dia perhatikan.” Wei Chen merendahkan suara. “Bukan tipe yang minta tolong, tapi nggak bakal menolak juga.”',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '“Oh, begitu. Makasih.”',
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '“5 unit? Bisa kuusahakan.”',
  'dialogue.chen_barnards.tanaka_progress':
    '“Tanaka belakangan suka sebut namamu. Mulai cair, tapi masih hati-hati. Terus saja bawakan bahan penelitiannya. Elektronik atau obat-obatan. Dia perhatikan, biarpun nggak bilang.”',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '“Bakal kuteruskan.”',
  'dialogue.chen_barnards.tanaka_progress.headsUp': '“Makasih infonya.”',
  'dialogue.chen_barnards.region_talk':
    'Lingkar Sol. Sesak, aturan di mana-mana, pemeriksa di mana-mana. Tapi laboratoriumnya besar, jadi obat-obatan murah. Gandum? Mahal. Kebanyakan mulut, kekurangan tanah.',
  'dialogue.whisper_sirius.request_storage':
    'Penitipan kargo… Saya punya fasilitas aman untuk klien yang saya hargai. Hingga {limit, number} unit, terjaga sampai {register, select, tu {kamu} other {Anda}} kembali. Anggaplah ini layanan antarrekan.',
  'dialogue.whisper_sirius.request_storage.confirm':
    'Itu akan sangat membantu.',
  'dialogue.whisper_sirius.request_storage.decline':
    'Baik, saya ingat pilihan itu.',
  'dialogue.whisper_sirius.retrieve_cargo':
    'Pengambilan kargo… Ya, barang{register, select, tu {mu} other { Anda}} aman di tangan saya. Mari saya pindahkan kembali ke kapal{register, select, tu {mu} other { Anda}}. Perlu diingat, jika ruang kargo{register, select, tu {mu} other { Anda}} penuh, sebagian barang mungkin harus tetap tinggal di sini.',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    'Saya kosongkan tempat dulu.',
  'dialogue.whisper_sirius.greeting.trusted':
    'Saya sudah menunggu{register, select, tu {mu} other { Anda}}{captainNamed, select, yes {, {captainName}} other {{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}}}. Kita perlu bicara.',
  'dialogue.whisper_sirius.greeting.friendly':
    'Senang bertemu {register, select, tu {denganmu} other {dengan Anda}}. Saya punya sesuatu yang menarik.',
  'dialogue.whisper_sirius.greeting.warm':
    'Ah, wajah yang saya kenal. Mencari informasi?',
  'dialogue.whisper_sirius.greeting.neutral':
    'Selamat datang{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}. Saya berurusan dengan informasi. Apa yang dibutuhkan?',
  'dialogue.whisper_sirius.greeting.cold': 'Informasi ada harganya.',
  'dialogue.whisper_sirius.greeting.wanted':
    'Saya dengar aparat mulai menaruh minat pada{register, select, tu {mu} other { Anda}}.',
  'dialogue.whisper_sirius.greeting.outlaws':
    'Kabarnya {register, select, tu {kamu} other {Anda}} menjalin beberapa hubungan menarik di dunia bawah.',
  'dialogue.whisper_sirius.greeting.clean':
    'Catatan bersih {register, select, tu {sepertimu} other {seperti milik Anda}} membuka pintu-pintu tertentu.',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '\n\n*Pinjaman{register, select, tu {mu} other { Anda}} sebesar {credits} jatuh tempo hari ini. Pelunasannya saya nantikan.*',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '\n\n*Sekadar mengingatkan: pinjaman{register, select, tu {mu} other { Anda}} sebesar {credits} jatuh tempo dalam {days, number} hari.*',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*Sisa pinjaman: {credits}, tersisa {days, number} hari.*',
  'dialogue.whisper_sirius.greeting.intel':
    'Ceritakan tentang layanan informasi{captainRegister, select, tu {mu} other { Anda}}.',
  'dialogue.whisper_sirius.greeting.askTip': 'Ada kiat dagang untuk saya?',
  'dialogue.whisper_sirius.greeting.requestLoan':
    'Saya butuh pinjaman darurat.',
  'dialogue.whisper_sirius.greeting.repayLoan':
    'Saya mau melunasi pinjaman saya.',
  'dialogue.whisper_sirius.greeting.patrols':
    'Saya butuh informasi tentang pola patroli aparat.',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    'Ada informasi tentang kegiatan kaum kriminal?',
  'dialogue.whisper_sirius.greeting.allKinds':
    'Saya dengar {captainRegister, select, tu {kamu} other {Anda}} berurusan dengan segala macam orang.',
  'dialogue.whisper_sirius.greeting.leave': 'Belum ada. Sampai lain waktu.',
  'dialogue.whisper_sirius.intel_business':
    'Informasi adalah komoditas paling berharga di sektor ini. Keadaan pasar, jadwal pelayaran, pola bea cukai… Saya tahu apa yang bergerak, ke mana, dan kapan. Pengetahuan yang dipakai dengan tepat akan menjadi laba.',
  'dialogue.whisper_sirius.intel_business.whatKind':
    'Informasi seperti apa yang {captainRegister, select, tu {kamu} other {Anda}} punya?',
  'dialogue.whisper_sirius.intel_business.cost':
    'Berapa tarif layanan{captainRegister, select, tu {mu} other { Anda}}?',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    'Menarik. Mungkin saya akan kembali.',
  'dialogue.whisper_sirius.intel_details.trusted':
    'Untuk klien tepercaya, saya memberi peringatan dini. Razia bea cukai, jadwal pemeriksaan, pola penindakan. Informasi yang membuat manifes kargo tetap… luwes.',
  'dialogue.whisper_sirius.intel_details.friendly':
    'Informasi pasar, manifes pelayaran, tren harga. Saya juga mendengar desas-desus, sebagian lebih bisa dipercaya daripada yang lain. Untuk klien tetap, saya membagikan sumber yang lebih baik.',
  'dialogue.whisper_sirius.intel_details.basic':
    'Data pasar dasar, jadwal pelayaran, berita umum sektor. Paket informasi standar. Jalinlah hubungan dengan saya, dan informasi yang… lebih dalam akan terbuka.',
  'dialogue.whisper_sirius.intel_details.useful': 'Itu bisa sangat berguna.',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    'Saya lebih suka mencari informasi sendiri.',
  'dialogue.whisper_sirius.intel_prices.family':
    'Untuk keluarga… informasi mengalir bebas. Anggaplah ini investasi bagi keberhasilan kita bersama.',
  'dialogue.whisper_sirius.intel_prices.trusted':
    'Klien tepercaya mendapat tarif khusus. Lima belas persen di bawah harga standar. Kepercayaan adalah komoditas langka. Saya menghargainya dengan sepantasnya.',
  'dialogue.whisper_sirius.intel_prices.warm':
    'Klien tetap menikmati potongan kecil. Sepuluh persen di bawah tarif yang tertera. Kesetiaan ada untungnya, bahkan dalam perdagangan informasi.',
  'dialogue.whisper_sirius.intel_prices.standard':
    'Tarif standar berlaku. Kredit untuk informasi, informasi untuk kredit. Transaksi sederhana.',
  'dialogue.whisper_sirius.intel_prices.fair':
    'Cukup adil. Mungkin saya akan butuh layanan{captainRegister, select, tu {mu} other { Anda}}.',
  'dialogue.whisper_sirius.intel_prices.keepInMind': 'Akan saya ingat.',
  'dialogue.whisper_sirius.ask_tip':
    'Pengetahuan yang dibagi adalah pengetahuan yang berlipat ganda. Ada sesuatu yang mungkin menarik bagi{register, select, tu {mu} other { Anda}}…',
  'dialogue.whisper_sirius.ask_tip.appreciate':
    'Terima kasih atas informasinya.',
  'dialogue.whisper_sirius.ask_tip.useful': 'Berguna. Terima kasih.',
  'dialogue.whisper_sirius.request_loan':
    'Pinjaman darurat… {amount, number} kredit bukan jumlah kecil. Namun kepercayaan, sekali terjalin, harus dihormati. Bisa saya atur, dengan pengertian bahwa pelunasannya saya terima dalam {days, number} hari.',
  'dialogue.whisper_sirius.request_loan.accept': 'Saya terima syaratnya.',
  'dialogue.whisper_sirius.request_loan.think': 'Biar saya pikirkan dulu.',
  'dialogue.whisper_sirius.repay_loan':
    'Pelunasan pinjaman… Ya, catatannya ada. {amount, number} kredit, sesuai kesepakatan. Ketepatan {register, select, tu {waktumu} other {waktu Anda}} saya catat dan saya hargai.',
  'dialogue.whisper_sirius.repay_loan.pay': 'Ini kreditnya.',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    'Saya butuh waktu lagi untuk mengumpulkan kreditnya.',
  'dialogue.whisper_sirius.authority_intel':
    'Pola patroli… Informasi yang peka. Tetapi bagi orang dalam posisi{register, select, tu {mu} other { Anda}}, bisa menentukan hidup mati. Aparat mengikuti rute yang bisa ditebak. Mereka terpaksa, demi efisiensi. Saya bisa membagikan yang saya tahu, tetapi informasi ini tidak murah.',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    'Saya butuh semua bantuan yang ada.',
  'dialogue.whisper_sirius.authority_intel.layLow':
    'Mungkin lebih baik saya bersembunyi dulu.',
  'dialogue.whisper_sirius.outlaw_intel':
    'Kegiatan kaum kriminal… Dengan catatan{register, select, tu {mu} other { Anda}} yang bersih, permintaan ini jadi menarik. Aparat akan membayar mahal untuk informasi seperti itu. Saya bisa memberi rincian rute penyelundupan dan sarang perompak yang diketahui, tetapi pikirkan baik-baik. Pengetahuan semacam ini mengubah cara orang memandang{register, select, tu {mu} other { Anda}}.',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    'Saya perlu tahu ancaman apa saja yang ada di luar sana.',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    'Mungkin lebih aman tidak tahu.',
  'dialogue.whisper_sirius.threats_out_there':
    'Kalau begitu, dengarkan baik-baik. Perompak memilih mangsanya; mereka tidak menemukannya secara kebetulan. {systems} adalah jalur teraman, meski di sana pun tidak ada yang pasti. Dalam radius {distance, number} tahun cahaya dari Sol, jalur-jalurnya diperebutkan, dan perompak sering berburu di situ. Lebih jauh dari itu, jalurnya milik perompak.',
  'dialogue.whisper_sirius.threats_out_there.whatElse':
    'Apa lagi yang menarik mereka?',
  'dialogue.whisper_sirius.what_draws_them':
    'Mereka membaca manifes: ruang kargo senilai {low} menarik lirikan mereka, dan yang senilai {high} menahan pandangan mereka. Mesin di bawah {engine, number}% memberi tahu mereka bahwa {register, select, tu {kamu} other {Anda}} tidak bisa lari. Dan pengiriman rahasia di ruang kargo{register, select, tu {mu} other { Anda}}… entah bagaimana, mereka selalu tahu. Rangkaian sensor yang bagus membantu; {register, select, tu {kamu} other {Anda}} melihat mereka sebelum mereka melihat {register, select, tu {kamu} other {Anda}}. Bergaullah dengan kaum kriminal, dan jalur-jalur itu jadi lebih ramah; raih kepercayaan aparat, dan patroli mereka tidak akan jauh.',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    'Kalau begitu, saya tahu apa yang harus diwaspadai.',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    'Memang. Informasi mengalir dari segala penjuru sektor. Reputasi{register, select, tu {mu} other { Anda}} yang… rumit membuka pintu yang tertutup bagi orang lain. Ada yang memandang{register, select, tu {mu} other { Anda}} sebagai kawan, ada pula yang memandang{register, select, tu {mu} other { Anda}} sebagai musuh. Dalam pekerjaan saya, itu membuat{register, select, tu {mu} other { Anda}} sangat menarik.',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    'Saya berusaha membiarkan semua pilihan terbuka.',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    'Kadang orang harus memilih pihak.',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    'Reputasi hanyalah alat.',
  'dialogue.whisper_sirius.region_talk':
    'Pakta Sirius. Kaya, dan menua dengan nyaman. Semua orang di sini menginginkan sepuluh tahun lagi, dan itu menambah harga obat-obatan. Elektronik sebaliknya: mereka membuatnya berlimpah, dan itu memangkas harganya. Silakan tarik kesimpulan sendiri.',
};
export default ID;
