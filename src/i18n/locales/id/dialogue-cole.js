/** @fileoverview Indonesian dialogue of Marcus Cole, Father Okonkwo, and Captain Vasquez. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'dialogue.cole_sol.greeting.debtCleared':
    '{register, select, tu {Kamu mengejutkan} other {Anda mengejutkan}} saya{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Kebanyakan tidak sampai sejauh ini. Saldo utang{register, select, tu {mu} other { Anda}} nol. Saya sempat ragu {register, select, tu {kamu} other {Anda}} sanggup.',
  'dialogue.cole_sol.greeting.heatCritical':
    '{register, select, tu {Kamu} other {Anda}} tahu kenapa kita bicara{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Tidak ada main-main lagi. Tidak ada alasan lagi. {register, select, tu {Lakukan} other {Anda akan melakukan}} persis apa yang saya katakan, atau modal saya akan saya tarik kembali dengan cara lain. Duduk.',
  'dialogue.cole_sol.greeting.heatHighNeutral':
    'Waktu{register, select, tu {mu} other { Anda}} hampir habis{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Saya sudah bersabar. Lebih dari bersabar. Tetapi kesabaran ada harganya, dan tagihannya segera jatuh tempo. Saya punya pekerjaan untuk{register, select, tu {mu} other { Anda}}.',
  'dialogue.cole_sol.greeting.heatHigh':
    'Saya sudah memperingatkan{register, select, tu {mu} other { Anda}}. Sudah saya peringatkan, dan {register, select, tu {kamu} other {Anda}} tidak mendengarkan{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Sekarang kita pakai cara saya. Saya punya pekerjaan untuk{register, select, tu {mu} other { Anda}}, dan {register, select, tu {kamu} other {Anda}} akan mengambilnya.',
  'dialogue.cole_sol.greeting.heatMediumWarm':
    'Saya memperhatikan angka-angka{register, select, tu {mu} other { Anda}}{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. {register, select, tu {Kamu} other {Anda}} punya potensi, tetapi arah utang{register, select, tu {mu} other { Anda}} membuat saya khawatir. Jangan paksa saya mengubah syaratnya.',
  'dialogue.cole_sol.greeting.heatMediumNeutral':
    'Saya melihat pola di rekening{register, select, tu {mu} other { Anda}}. Bukan pola yang saya sukai{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Kita perlu membahas jadwal pembayaran{register, select, tu {mu} other { Anda}}.',
  'dialogue.cole_sol.greeting.heatMedium':
    'Rekening{register, select, tu {mu} other { Anda}} bergerak ke arah yang salah. Saya memperhatikan hal seperti itu. Saya memperhatikan segalanya{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Kita harus bicara soal kewajiban{register, select, tu {mu} other { Anda}}.',
  'dialogue.cole_sol.greeting.heatLowWarm':
    'Ah, klien saya yang paling bisa diandalkan{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Rekening{register, select, tu {mu} other { Anda}} beres. Ada yang bisa saya bantu hari ini?',
  'dialogue.cole_sol.greeting.heatLowNeutral':
    'Tepat waktu{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Saya menghargai itu dari orang yang berutang. Ada perlu apa ke kantor saya?',
  'dialogue.cole_sol.greeting.heatLowCold':
    'Utang{register, select, tu {mu} other { Anda}} belum lunas. Saya harap {register, select, tu {kamu} other {Anda}} membawa kabar baik{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}.',
  'dialogue.cole_sol.greeting.heatLow':
    'Berani juga {register, select, tu {kamu} other {Anda}} menampakkan muka di sini{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Sebaiknya ini soal pembayaran.',
  'dialogue.cole_sol.greeting.askOpportunity':
    '{captainRegister, select, tu {Kamu} other {Anda}} pernah menyebut ada sesuatu yang mungkin layak saya lirik?',
  'dialogue.cole_sol.greeting.aboutDebt': 'Soal utang saya…',
  'dialogue.cole_sol.greeting.askTip': 'Ada kiat keuangan untuk saya?',
  'dialogue.cole_sol.greeting.discussBusiness':
    'Saya ingin membahas peluang bisnis.',
  'dialogue.cole_sol.greeting.whatJob': 'Pekerjaan apa?',
  'dialogue.cole_sol.greeting.listening': 'Saya mendengarkan.',
  'dialogue.cole_sol.greeting.leave': 'Cuma mampir. Saya pamit dulu.',
  'dialogue.cole_sol.debt_talk.critical':
    'Utang{register, select, tu {mu} other { Anda}} bukan lagi bahan perundingan. Itu fakta. Dan fakta punya akibat. Pertanyaannya hanya apakah akibat itu menguntungkan{register, select, tu {mu} other { Anda}} atau merugikan{register, select, tu {mu} other { Anda}}.',
  'dialogue.cole_sol.debt_talk.highNeutral':
    'Utang{register, select, tu {mu} other { Anda}} bertambah sementara pembayaran{register, select, tu {mu} other { Anda}} mandek. Saya sudah lebih dari adil. Jangan kira ketenangan saya ini kelemahan.',
  'dialogue.cole_sol.debt_talk.high':
    'Utang{register, select, tu {mu} other { Anda}} bertambah. Pembayaran{register, select, tu {mu} other { Anda}} tidak. Saya sudah lebih dari adil. Jangan kira ketenangan saya ini kelemahan.',
  'dialogue.cole_sol.debt_talk.medium':
    'Syaratnya sudah jelas saat {register, select, tu {kamu} other {Anda}} tanda tangan. Bunga berjalan. Pembayaran ditunggu. Saya sarankan {register, select, tu {kamu} other {Anda}} menyusun prioritas sesuai dengan itu.',
  'dialogue.cole_sol.debt_talk.lowWarm':
    'Tidak ada tunggakan di rekening{register, select, tu {mu} other { Anda}}. Syaratnya tetap seperti yang disepakati. Teruslah membayar secara teratur, dan tidak akan ada masalah di antara kita.',
  'dialogue.cole_sol.debt_talk.lowNeutral':
    'Seratus ribu kredit. Ditambah bunga. Syaratnya sudah jelas saat {register, select, tu {kamu} other {Anda}} tanda tangan. Saya menunggu pembayaran yang teratur. Gagal bayar itu… tidak bijaksana.',
  'dialogue.cole_sol.debt_talk.low':
    'Utang{register, select, tu {mu} other { Anda}} besar, dan riwayat pembayaran{register, select, tu {mu} other { Anda}} mengecewakan. Saya sarankan {register, select, tu {kamu} other {Anda}} mendahulukan urusan ini. Saya bukan orang yang sabar.',
  'dialogue.cole_sol.debt_talk.moreTime':
    'Saya butuh waktu lagi untuk membayar.',
  'dialogue.cole_sol.debt_talk.defiant':
    'Saya bayar kalau sudah bisa. Jangan ancam saya.',
  'dialogue.cole_sol.debt_talk.working': 'Saya mengerti. Sedang saya usahakan.',
  'dialogue.cole_sol.payment_plan':
    'Waktu adalah uang. Uang saya. Namun saya bukan orang yang tidak bisa diajak bicara. Teruslah berdagang. Bayar secara teratur. Tunjukkan kemajuan. Saya bisa sabar terhadap orang yang menunjukkan iktikad baik.',
  'dialogue.cole_sol.payment_plan.thanks': 'Terima kasih atas pengertiannya.',
  'dialogue.cole_sol.payment_plan.doBest': 'Akan saya usahakan sebaik mungkin.',
  'dialogue.cole_sol.defiant_response.heated':
    'Membangkang. Menyegarkan sekali. Dan bodoh sekali. {register, select, tu {Kamu} other {Anda}} rupanya lupa siapa yang memegang buku utang. Satu panggilan dari saya, dan setiap stasiun di sektor ini akan membekukan rekening{register, select, tu {mu} other { Anda}}. Pilih kata-kata{register, select, tu {mu} other { Anda}} berikutnya dengan sangat hati-hati.',
  'dialogue.cole_sol.defiant_response.neutral':
    'Ancaman? Saya bicara fakta. Fakta: {register, select, tu {kamu} other {Anda}} berutang kepada saya. Fakta: saya punya sumber daya yang tidak {register, select, tu {kamu} other {Anda}} miliki. Fakta: kerja sama lebih baik bagi kita berdua daripada perselisihan. Pertimbangkan posisi{register, select, tu {mu} other { Anda}} baik-baik.',
  'dialogue.cole_sol.defiant_response.cold':
    'Ancaman? Dari{register, select, tu {mu} other { Anda}}? Saya sudah menghancurkan orang-orang dengan kredit lebih banyak dan koneksi lebih luas daripada yang akan pernah {register, select, tu {kamu} other {Anda}} miliki. Kerja sama adalah satu-satunya pilihan{register, select, tu {mu} other { Anda}} yang masuk akal. Pertimbangkan baik-baik.',
  'dialogue.cole_sol.defiant_response.apologize':
    '{captainRegister, select, tu {Kamu} other {Anda}} benar. Saya minta maaf.',
  'dialogue.cole_sol.defiant_response.remember': 'Akan saya ingat itu.',
  'dialogue.cole_sol.business':
    'Bisnis. Ya. Saya menghargai orang yang langsung ke pokoknya. Saya punya koneksi di seluruh sektor. Informasi. Peluang. Untuk klien yang tepat, saya bisa memberi… arahan.',
  'dialogue.cole_sol.business.whatOpportunities': 'Peluang seperti apa?',
  'dialogue.cole_sol.business.anotherTime': 'Mungkin lain kali.',
  'dialogue.cole_sol.business_details':
    'Informasi pasar. Manifes kargo. Jadwal pelayaran. Pengetahuan adalah laba, jika dipakai dengan tepat. Tentu saja, layanan seperti itu membutuhkan kepercayaan. Dan kepercayaan harus diraih.',
  'dialogue.cole_sol.business_details.earnTrust':
    'Bagaimana cara meraih kepercayaan itu?',
  'dialogue.cole_sol.business_details.keepInMind': 'Akan saya ingat.',
  'dialogue.cole_sol.earning_trust':
    'Sederhana. Penuhi setiap tagihan. Cicil utang{register, select, tu {mu} other { Anda}}. Saya memperhatikan setiap kredit, dan saya lebih memperhatikan lagi ketika sisanya menjadi nol. Lewatkan satu tagihan, atau tolak ketika saya meminta bantuan, dan itu pun saya perhatikan. Kepercayaan adalah buku kas, Kapten. Jaga agar saldo{register, select, tu {mu} other { Anda}} tidak minus.',
  'dialogue.cole_sol.earning_trust.understood':
    'Mengerti. Bayar tepat waktu, tepati janji.',
  'dialogue.cole_sol.ask_tip':
    'Nasihat keuangan? Baiklah. Mengelola kredit adalah keahlian yang dikuasai segelintir pedagang saja. Utang adalah alat. Berbahaya di tangan yang salah, ampuh jika dipakai dengan benar. Ini mungkin bisa memperbaiki posisi keuangan{register, select, tu {mu} other { Anda}}…',
  'dialogue.cole_sol.ask_tip.valuable': 'Nasihat yang berharga. Terima kasih.',
  'dialogue.cole_sol.ask_tip.consider':
    'Akan saya pertimbangkan. Terima kasih.',
  'dialogue.cole_sol.cole_threat':
    'Sebuah pengiriman. Cukup sederhana untuk orang dengan… kemampuan {register, select, tu {sepertimu} other {seperti Anda}}. Sebuah paket harus sampai di tempat tertentu dalam waktu tertentu. Selesaikan, dan utang{register, select, tu {mu} other { Anda}} saya kurangi. Tolak, dan keadaan{register, select, tu {mu} other { Anda}} akan jadi jauh kurang nyaman.',
  'dialogue.cole_sol.cole_threat.take': 'Saya ambil pekerjaannya.',
  'dialogue.cole_sol.cole_threat.refuse': 'Saya bukan pesuruh siapa pun.',
  'dialogue.cole_sol.cole_threat.details': 'Bagaimana rinciannya?',
  'dialogue.cole_sol.comply':
    'Bagus. Sikap pragmatis cocok untuk{register, select, tu {mu} other { Anda}}. Lihat rinciannya di pekerjaan aktif{register, select, tu {mu} other { Anda}}. Antar tepat waktu dan utuh. Jangan tanya isinya. Jangan mampir-mampir. Kita saling mengerti.',
  'dialogue.cole_sol.comply.understood': 'Mengerti.',
  'dialogue.cole_sol.comply.willDeliver': 'Kiriman itu pasti sampai.',
  'dialogue.cole_sol.refuse_job':
    'Menolak pekerjaan dari pemberi utang. Berani. Bodoh, tetapi berani. Tawarannya tetap berlaku. Makin lama tidak akan makin baik. Begitu juga saldo rekening{register, select, tu {mu} other { Anda}}. Pikirkan baik-baik sebelum sisa kesabaran saya yang sedikit ini habis.',
  'dialogue.cole_sol.refuse_job.willDo': 'Baiklah. Saya kerjakan.',
  'dialogue.cole_sol.refuse_job.saidNo': 'Saya bilang tidak.',
  'dialogue.cole_sol.cole_demand':
    'Ini bukan permintaan. Ini bukan perundingan. Ada paket yang harus {register, select, tu {kamu} other {Anda}} antar. {register, select, tu {Kamu} other {Anda}} akan mengantarnya. Tujuan dan tenggatnya tidak bisa ditawar. Kalau gagal, saya mulai menyita aset{register, select, tu {mu} other { Anda}}. Dimulai dari kapal{register, select, tu {mu} other { Anda}}.',
  'dialogue.cole_sol.cole_demand.willHandle': 'Saya mengerti. Akan saya urus.',
  'dialogue.cole_sol.cole_demand.cannotTakeShip':
    'Kapal saya tidak boleh diambil.',
  'dialogue.cole_sol.comply_demand.neutral':
    'Kita sudah lama saling kenal. Hanya karena itulah {register, select, tu {kamu} other {Anda}} masih punya pilihan. Jangan sia-siakan kesempatan ini. Lihat pekerjaan aktif{register, select, tu {mu} other { Anda}}. Pergilah.',
  'dialogue.cole_sol.comply_demand.cold':
    'Utang{register, select, tu {mu} other { Anda}} milik saya. Jadwal{register, select, tu {mu} other { Anda}} milik saya. Sampai utang itu menjadi nol, prioritas{register, select, tu {mu} other { Anda}} pun milik saya. Lihat pekerjaan aktif{register, select, tu {mu} other { Anda}}. Sekarang tinggalkan kantor saya dan bereskan.',
  'dialogue.cole_sol.comply_demand.done': 'Anggap saja sudah beres.',
  'dialogue.cole_sol.debt_cleared':
    'Karena catatan{register, select, tu {mu} other { Anda}} sudah bersih, saya akan berbagi sesuatu. Ada seorang insinyur yang bekerja di Bintang Barnard. Teknologi lompatan eksperimental. Mungkin layak {register, select, tu {kamu} other {Anda}} datangi, berhubung sekarang {register, select, tu {kamu} other {Anda}} bebas.',
  'dialogue.cole_sol.debt_cleared.aboutEngineer':
    'Ceritakan lebih banyak tentang insinyur ini.',
  'dialogue.cole_sol.debt_cleared.futureBusiness':
    'Masih ada bisnis di antara kita nanti?',
  'dialogue.cole_sol.debt_cleared.done': 'Bagus. Urusan kita selesai.',
  'dialogue.cole_sol.tanaka_detail':
    'Namanya Tanaka. Bekerja di Bintang Barnard. Terobsesi dengan proyek penggerak lompatan eksperimental. Selalu mencari pilot untuk membantu uji lapangan. Mungkin ada baiknya {register, select, tu {kamu} other {Anda}} memperkenalkan diri.',
  'dialogue.cole_sol.tanaka_detail.lookInto': 'Akan saya cari tahu.',
  'dialogue.cole_sol.tanaka_detail.why':
    'Kenapa {captainRegister, select, tu {kamu} other {Anda}} memberi tahu saya?',
  'dialogue.cole_sol.tanaka_motive':
    'Sebut saja sopan santun antarprofesional. {register, select, tu {Kamu} other {Anda}} membayar utang. Itu layak mendapat… pertimbangan. Lagi pula, kalau proyeknya berhasil, ada uang di situ. Saya selalu punya kepentingan.',
  'dialogue.cole_sol.tanaka_motive.ofCourse':
    'Tentu saja. Terima kasih infonya.',
  'dialogue.cole_sol.future_business':
    'Mungkin. {register, select, tu {Kamu} other {Anda}} sudah terbukti bisa diandalkan. Itu bernilai dalam bidang saya. Kalau ada peluang, saya tahu harus mencari{register, select, tu {mu} other { Anda}} di mana.',
  'dialogue.cole_sol.future_business.keepInMind': 'Akan saya ingat.',
  'dialogue.cole_sol.future_business.ratherNot': 'Lebih baik tidak.',
  'dialogue.cole_sol.region_talk':
    'Lingkar Sol. Padat, penuh aturan, dan berlimpah dana. Laboratorium-laboratorium besar di sini menghasilkan obat-obatan berpeti-peti, jadi harganya murah. Gandum lain cerita: setiap mulut di pusat harus diberi makan oleh orang lain, dan pasar yang lapar mau membayar. Itu patut dicatat. Saya sudah mencatatnya.',
  'dialogue.okonkwo_ross154.greeting.friendly':
    '{captainName}, {captainForm, select, masculine {saudaraku} feminine {saudariku} other {sahabatku}} terkasih! Kehadiran{register, select, tu {mu} other { Anda}} membawa terang bagi stasiun ini. Apa yang bisa saya lakukan untuk{register, select, tu {mu} other { Anda}} hari ini? Sehatkah jiwa dan raga{register, select, tu {mu} other { Anda}}?',
  'dialogue.okonkwo_ross154.greeting.warm':
    'Selamat datang kembali, {captainForm, select, masculine {putraku} feminine {putriku} other {anakku}}. Hati saya senang melihat{register, select, tu {mu} other { Anda}} selamat. Kehampaan di antara bintang bisa terasa sepi. Pintu ini selalu terbuka untuk{register, select, tu {mu} other { Anda}}.',
  'dialogue.okonkwo_ross154.greeting.neutral':
    'Damai beserta{register, select, tu {mu} other { Anda}}, {captainForm, select, masculine {putraku} feminine {putriku} other {musafir}}. {register, select, tu {Kamu} other {Anda}} tampak lelah sesudah perjalanan. Mari, beristirahatlah sejenak. Apa yang bisa saya bantu?',
  'dialogue.okonkwo_ross154.greeting.cold':
    'Yang tersesat pun diterima di tempat ini. Beban apa pun yang {register, select, tu {kamu} other {Anda}} pikul, selalu ada harapan akan penebusan.',
  'dialogue.okonkwo_ross154.greeting.hostile':
    'Saya melihat luka di mata{register, select, tu {mu} other { Anda}}, {captainForm, select, masculine {putraku} feminine {putriku} other {anakku}}. Ini tempat penyembuhan. Kegelapan apa pun yang mengikuti{register, select, tu {mu} other { Anda}}, ia tidak bisa masuk ke sini.',
  'dialogue.okonkwo_ross154.greeting.askFaith':
    'Ceritakan tentang iman Pastor.',
  'dialogue.okonkwo_ross154.greeting.askHelp': 'Saya butuh sedikit bantuan.',
  'dialogue.okonkwo_ross154.greeting.leave': 'Cuma mampir. Terima kasih.',
  'dialogue.okonkwo_ross154.faith_talk':
    'Iman itu seperti navigasi, {captainForm, select, masculine {putraku} feminine {putriku} other {anakku}}. Ketika {register, select, tu {kamu} other {Anda}} tersesat dalam gelap di antara bintang-bintang, {register, select, tu {kamu} other {Anda}} butuh sesuatu yang menuntun pulang. Bagi sebagian orang, itu instrumen dan peta. Bagi yang lain, itu cahaya di dalam diri. Keduanya bisa mengantar{register, select, tu {mu} other { Anda}} dengan selamat sampai ke pelabuhan.',
  'dialogue.okonkwo_ross154.faith_talk.beautiful':
    'Indah sekali cara Pastor mengatakannya.',
  'dialogue.okonkwo_ross154.faith_talk.instruments':
    'Saya lebih percaya pada instrumen.',
  'dialogue.okonkwo_ross154.faith_talk.think': 'Akan saya renungkan.',
  'dialogue.okonkwo_ross154.agree':
    'Ada kebijaksanaan dalam diri{register, select, tu {mu} other { Anda}}, sahabatku. Alam semesta ini luas dan penuh keajaiban. Entah kita menemukan makna dalam tarian planet-planet atau dalam kebaikan orang asing, yang penting kita menemukannya. Hubungan. Tujuan. Kasih.',
  'dialogue.okonkwo_ross154.agree.thanks': 'Terima kasih atas pandangan itu.',
  'dialogue.okonkwo_ross154.agree.gift': 'Pastor memang pandai merangkai kata.',
  'dialogue.okonkwo_ross154.skeptical':
    'Di situ pun ada kebijaksanaan, {captainForm, select, masculine {putraku} feminine {putriku} other {anakku}}. Instrumen yang baik menyelamatkan nyawa. Namun komputer navigasi terbaik pun tidak bisa menjelaskan mengapa perjalanan itu berarti. Itu harus ditemukan sendiri oleh setiap jiwa.',
  'dialogue.okonkwo_ross154.skeptical.maybeRight': 'Mungkin Pastor benar.',
  'dialogue.okonkwo_ross154.skeptical.ownWay':
    'Mungkin kita semua menemukan jalan masing-masing.',
  'dialogue.okonkwo_ross154.help':
    'Tentu. Stasiun ini melayani semua yang mengarungi kehampaan. Pasokan medis, nasihat rohani, pelabuhan yang aman di tengah badai. Apa yang memberatkan hati{register, select, tu {mu} other { Anda}}?',
  'dialogue.okonkwo_ross154.help.whatHelp':
    'Bantuan seperti apa yang bisa Pastor berikan?',
  'dialogue.okonkwo_ross154.help.knowing':
    'Tahu Pastor ada di sini saja sudah membantu.',
  'dialogue.okonkwo_ross154.help_details':
    'Perawatan bagi tubuh, tuntunan bagi jiwa, dan kadang cukup telinga yang mau mendengar. Kehampaan di antara bintang memang dingin, tetapi kebaikan manusia bisa menghangatkan perjalanan yang paling gelap sekalipun. Tidak pernah {register, select, tu {kamu} other {Anda}} harus menghadapi kesusahan{register, select, tu {mu} other { Anda}} seorang diri.',
  'dialogue.okonkwo_ross154.help_details.meansMore':
    'Itu lebih berarti bagi saya daripada yang Pastor kira.',
  'dialogue.okonkwo_ross154.help_details.remember':
    'Terima kasih, Pastor. Akan saya ingat.',
  'dialogue.okonkwo_ross154.region_talk':
    'Gugus Centauri adalah tanah pertanian, {captainForm, select, masculine {putraku} feminine {putriku} other {anakku}}. Penduduknya menabur dan menuai di bawah cahaya pinjaman, dan panennya melimpah, jadi harga gandum sedikit lebih murah. Tetapi ladang tidak bisa menumbuhkan sirkuit, jadi harga elektronik sedikit lebih mahal. Setiap tempat diberi satu berkat dan diminta hidup tanpa berkat yang lain.',
  'dialogue.vasquez_epsilon.greeting.family':
    'Halo, {captainForm, select, masculine {saudaraku} feminine {saudariku} other {keluargaku}}! Sini, duduk sama aku{captainNamed, select, yes {, {captainName}} other {}}. Aku baru saja teringat masa lalu, waktu para pedagang masih saling menjaga. Bagaimana kapalmu?',
  'dialogue.vasquez_epsilon.greeting.trusted':
    '{captainName}, kawan kepercayaanku! Senang ketemu lagi. Puluhan tahun aku malang melintang di rute-rute ini, dan aku bisa lihat kamu termasuk orang baik. Ada apa ke sini?',
  'dialogue.vasquez_epsilon.greeting.friendly':
    'Hei, {captainNamed, select, yes {{captainName}} other {Kawan}}! Selalu senang ketemu sesama pedagang. Tiap kali kulihat, kamu makin mantap saja. Kapalmu lancar?',
  'dialogue.vasquez_epsilon.greeting.warm':
    'Oh, kamu lagi! Senang lihat kamu masih rajin jalan. Bagaimana rasanya hidup dari dagang?',
  'dialogue.vasquez_epsilon.greeting.letterDelivered':
    'Selamat datang lagi, {captainName}. Surat Yuki aman di tanganku. Ada yang bisa kubantu?',
  'dialogue.vasquez_epsilon.greeting.metBefore':
    'Selamat datang lagi, {captainName}. Ada yang bisa kubantu?',
  'dialogue.vasquez_epsilon.greeting.firstMeeting':
    'Selamat datang, Kapten. Aku Vasquez. Dulu aku juga mengangkut kargo lewat sistem-sistem ini. Ada yang bisa kubantu{captainForm, select, masculine {, Mas} feminine {, Mbak} other {}}?',
  'dialogue.vasquez_epsilon.greeting.goodKarma':
    'Aku bisa lihat kamu {captainForm, select, masculine {pria yang baik} feminine {wanita yang baik} other {orang baik}}. Sektor ini butuh lebih banyak pedagang sepertimu.',
  'dialogue.vasquez_epsilon.greeting.badKarma':
    'Sekarang kamu kelihatan lebih keras. Sektor ini memang bisa bikin orang begitu.',
  'dialogue.vasquez_epsilon.greeting.civilianFriend':
    'Kabarnya kamu suka menolong orang di luar sana. Itu baru semangat pedagang yang kukenal dulu.',
  'dialogue.vasquez_epsilon.greeting.loanDueToday':
    '*Kapten, pinjamanmu sebesar {amount} jatuh tempo hari ini. Nggak lupa, kan?*',
  'dialogue.vasquez_epsilon.greeting.loanDueSoon':
    '*Cuma mengingatkan sebagai kawan: pinjamanmu sebesar {amount} jatuh tempo dalam {days}.*',
  'dialogue.vasquez_epsilon.greeting.loanOwed':
    '*Oh ya, kamu masih utang {amount}. Sisa {days} buat melunasinya.*',
  'dialogue.vasquez_epsilon.greeting.tradingTalk':
    'Ceritakan soal berdagang di sektor ini.',
  'dialogue.vasquez_epsilon.greeting.askTip': 'Ada kiat dagang untuk saya?',
  'dialogue.vasquez_epsilon.greeting.backstory':
    'Ceritakan masa-masa {captainRegister, select, tu {kamu} other {Anda}} masih berdagang.',
  'dialogue.vasquez_epsilon.greeting.askLoan': 'Saya butuh pinjaman darurat.',
  'dialogue.vasquez_epsilon.greeting.repayLoan':
    'Saya mau melunasi pinjaman saya.',
  'dialogue.vasquez_epsilon.greeting.yukiMessage':
    '“Saya membawa pesan dari Yuki Tanaka.”',
  'dialogue.vasquez_epsilon.greeting.debtCleared':
    '“Utang saya sudah lunas. Sekarang apa?”',
  'dialogue.vasquez_epsilon.greeting.stillGreen': '“Saya masih hijau di sini.”',
  'dialogue.vasquez_epsilon.greeting.askBarnards':
    '“Ada kenalan yang menarik di Bintang Barnard?”',
  'dialogue.vasquez_epsilon.greeting.metEngineer':
    '“Saya ketemu insinyur itu di Bintang Barnard. Dia hampir tidak mau bicara dengan saya.”',
  'dialogue.vasquez_epsilon.greeting.tanakaTrust':
    '“Ada saran supaya Tanaka percaya pada saya?”',
  'dialogue.vasquez_epsilon.greeting.tanakaReady':
    '“Kata Tanaka, dia siap kapan pun saya siap.”',
  'dialogue.vasquez_epsilon.greeting.leave': 'Cuma mampir. Jaga diri, Kapten.',
  'dialogue.vasquez_epsilon.greeting.goodKarmaTalk':
    'Saya berusaha menolong orang kalau bisa.',
  'dialogue.vasquez_epsilon.greeting.badKarmaTalk':
    'Kadang di luar sana kita harus mengambil keputusan berat.',
  'dialogue.vasquez_epsilon.request_storage':
    'Titip kargo? Tentu saja! Aku punya tempat aman di simpul ini. Sampai {limit, number} unit, terjaga sampai kamu balik. Anggap saja bantuan sesama pedagang. Di dunia ini kita saling jaga.',
  'dialogue.vasquez_epsilon.request_storage.confirm':
    'Itu akan sangat membantu.',
  'dialogue.vasquez_epsilon.request_storage.decline':
    'Terima kasih atas tawarannya.',
  'dialogue.vasquez_epsilon.retrieve_cargo':
    'Mau ambil kargomu? Tentu saja! *memeriksa catatan penitipan* Barangmu aman, utuh semua. Biar kupindahkan lagi ke kapalmu. Kalau ruang kargomu mulai penuh, bilang saja. Nanti kita cari jalan keluarnya.',
  'dialogue.vasquez_epsilon.retrieve_cargo.decline':
    'Saya kosongkan tempat dulu.',
  'dialogue.vasquez_epsilon.trading_talk':
    'Ah, dagang! Tiga puluh tahun kujalani sebelum pensiun. Sektor ini fondasinya bagus: rutenya bisa diandalkan, permintaannya stabil. Kuncinya, pahami kebutuhan tiap sistem. Stasiun tambang selalu mau barang jadi, dan sistem pusat yang padat berani bayar mahal buat gandum.',
  'dialogue.vasquez_epsilon.trading_talk.routes':
    'Rute mana yang {captainRegister, select, tu {kamu} other {Anda}} sarankan?',
  'dialogue.vasquez_epsilon.trading_talk.fuel':
    'Biaya bahan bakar di rute panjang rasanya mahal.',
  'dialogue.vasquez_epsilon.trading_talk.thanks':
    'Terima kasih atas wawasannya.',
  'dialogue.vasquez_epsilon.route_advice':
    'Pertanyaan cerdas! Segitiga Sol, Alpha Centauri, dan Ross 154 itu pas buat pemula. Lompatannya pendek, untungnya lumayan. Kalau modalmu sudah cukup, bawa obat-obatan dari Sol ke Alpha Centauri, hasilnya bagus. Tapi awasi bahan bakarmu. Nggak ada yang lebih buruk daripada terdampar di antara dua sistem.',
  'dialogue.vasquez_epsilon.route_advice.avoid':
    'Ada rute yang harus dihindari?',
  'dialogue.vasquez_epsilon.route_advice.thanks':
    'Terima kasih atas nasihatnya.',
  'dialogue.vasquez_epsilon.fuel_costs':
    'Jangan ditanya! Bahan bakar itu musuh abadi pedagang. Di zamanku, kami menyusun rute seperti operasi militer: tiap lompatan dihitung, tiap ton kargo harus ada alasannya. Tingkatkan mesinmu kalau sudah bisa. Penghematannya bakal menutup biayanya sendiri.',
  'dialogue.vasquez_epsilon.fuel_costs.profitable':
    'Bagaimana cara menghitung rute yang menguntungkan?',
  'dialogue.vasquez_epsilon.fuel_costs.thanks': 'Nasihat bagus. Terima kasih.',
  'dialogue.vasquez_epsilon.ask_tip':
    'Tentu! Aku selalu senang berbagi dengan sesama pedagang. Nah, yang ini mungkin berguna di luar sana…',
  'dialogue.vasquez_epsilon.ask_tip.helpful': 'Informasi itu sangat membantu.',
  'dialogue.vasquez_epsilon.ask_tip.thanks': 'Terima kasih infonya, Kapten.',
  'dialogue.vasquez_epsilon.backstory.trusted':
    'Tiga puluh tahun mengangkut kargo di ruang yang dikenal. Mulai dari kapal angkut bobrok, pelan-pelan naik sampai punya kapal barang yang layak. Aku melihat sistem tumbuh lalu meredup, melihat rute dagang berubah. Tapi di luar sana masih ada ruang yang belum terjamah… tempat seperti Pavonis, yang memanggil para petualang.',
  'dialogue.vasquez_epsilon.backstory.other':
    'Aku sudah berdagang di rute-rute ini sejak sebagian stasiunnya belum dibangun. Mulai kecil-kecilan, kerja keras, setiap kredit ditabung. Pensiunku nyaman, tapi kadang aku rindu kebebasan di kehampaan. Debaran waktu perjalanan sukses, tahu kan rasanya?',
  'dialogue.vasquez_epsilon.backstory.pavonis': 'Ceritakan soal Pavonis.',
  'dialogue.vasquez_epsilon.backstory.retire':
    'Kenapa {captainRegister, select, tu {kamu} other {Anda}} pensiun?',
  'dialogue.vasquez_epsilon.backstory.career':
    'Perjalanan karier yang luar biasa.',
  'dialogue.vasquez_epsilon.pavonis_hints':
    'Pavonis… sudah bertahun-tahun aku nggak menyebut nama itu. Letaknya di luar sana, melewati rute yang dikenal. Katanya kaya mineral langka, tapi perjalanannya… buat mencobanya saja kamu butuh Penambah Jangkauan. Kebanyakan pedagang mengira itu dongeng, tapi aku pernah lihat peta-peta lama. Suatu hari nanti, orang dengan peralatan yang tepat dan nyali yang cukup bakal menempuhnya.',
  'dialogue.vasquez_epsilon.pavonis_hints.whereExtender':
    'Di mana saya bisa menemukan Penambah Jangkauan?',
  'dialogue.vasquez_epsilon.pavonis_hints.dangerous':
    'Kedengarannya perjalanan yang berbahaya.',
  'dialogue.vasquez_epsilon.range_extender_hint':
    'Itu pertanyaan sejuta kredit, ya? Penambah Jangkauan itu teknologi militer, dibatasi ketat. Tapi aku dengar desas-desus… ada kenalan di sistem luar yang mungkin kenal seseorang yang kenal seseorang. Bangun reputasimu, cari teman yang tepat, dan mungkin suatu hari kamu menemukan yang kamu cari.',
  'dialogue.vasquez_epsilon.range_extender_hint.appreciate':
    'Terima kasih sudah berbagi ini dengan saya.',
  'dialogue.vasquez_epsilon.range_extender_hint.keepInMind': 'Akan saya ingat.',
  'dialogue.vasquez_epsilon.retirement_story':
    'Umur, terutama. Refleks melambat, dan antariksa nggak memaafkan kesalahan. Lagi pula, tabunganku sudah cukup buat hidup nyaman. Tapi alasan sebenarnya? Aku mau membantu generasi pedagang berikutnya. Membagikan yang kupelajari, siapa tahu ada yang terhindar dari kesalahan yang dulu kubuat.',
  'dialogue.vasquez_epsilon.retirement_story.mistakes':
    'Kesalahan apa yang harus saya hindari?',
  'dialogue.vasquez_epsilon.retirement_story.generous':
    '{captainRegister, select, tu {Kamu} other {Anda}} murah hati sekali.',
  'dialogue.vasquez_epsilon.routes_to_avoid':
    'Dihindari? Tergantung seberapa besar nyalimu! {safeSystems} itu yang paling aman, perompak jarang mengusiknya. Tempat lain dalam radius {distance, number} tahun cahaya dari Sol masih diperebutkan, dan perompaknya cukup banyak, jadi perhitungkan itu. Lewat dari {distance, number} tahun cahaya, itu wilayah perompak. Uangnya bagus di sana, tapi berangkatlah dengan tangki penuh dan kargo yang kamu rela kehilangan.',
  'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome':
    'Untuk sementara saya main di dekat-dekat sini saja.',
  'dialogue.vasquez_epsilon.profitable_routes':
    'Hitungannya sederhana, kok. Ambil hasil dari kargonya, lalu kurangi ongkos bahan bakar buat lompatannya. Perjalanan jauh kelihatan menggiurkan sampai kamu hitung bahan bakarnya. Terus, jangan bawa muatan yang sama ke pasar yang sama berulang-ulang. Tiap kali kamu jual di situ, harganya merosot, dan butuh waktu buat pulih. Sebar daganganmu.',
  'dialogue.vasquez_epsilon.profitable_routes.runNumbers':
    'Akan saya hitung dulu sebelum melompat.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid':
    'Terutama tiga. Membiarkan tangki menipis: pernah kulihat kapten-kapten hebat terdampar dengan muatan penuh dan nggak bisa pulang. Menunda perbaikan demi menghemat beberapa kredit: kapal yang lelah mogoknya selalu di saat terburuk. Dan membawa harta lewat dari {distance, number} tahun cahaya dari Sol. Perompak bisa mencium bau muatan mahal. Belajarlah dari bekas lukaku, bukan dari lukamu sendiri.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt':
    'Bahan bakar, perbaikan, dan jangan pamer. Mengerti.',
  'dialogue.vasquez_epsilon.request_loan':
    'Pinjaman darurat? Yah, aku pernah ada di posisimu. Kadang kehampaan memberi kejutan dan kita butuh bantuan. {amount, number} kredit, dikembalikan dalam {days, number} hari. Aku percaya kamu bakal bayar. Kalau nggak, kita nggak akan ngobrol begini.',
  'dialogue.vasquez_epsilon.request_loan.accept':
    'Saya terima syaratnya. Terima kasih.',
  'dialogue.vasquez_epsilon.request_loan.think': 'Biar saya pikirkan dulu.',
  'dialogue.vasquez_epsilon.repay_loan':
    'Mau melunasi pinjaman? Tentu! *memeriksa catatan* {amount, number} kredit, sesuai jadwal. Aku menghargai pedagang yang menepati janji. Karena itulah dunia ini masih bisa jalan dengan saling percaya.',
  'dialogue.vasquez_epsilon.repay_loan.pay':
    'Ini kreditnya. Terima kasih atas bantuannya.',
  'dialogue.vasquez_epsilon.repay_loan.moreTime':
    'Saya butuh sedikit waktu lagi untuk mengumpulkan kreditnya.',
  'dialogue.vasquez_epsilon.good_karma_discussion':
    'Nah, semangat begitu yang mau kudengar! Tahu nggak, di zamanku para pedagang saling menjaga. Kami paham menolong orang itu bukan cuma bagus buat bisnis, tapi memang sudah seharusnya. Sektor ini jadi tempat yang lebih baik kalau ada orang sepertimu di luar sana.',
  'dialogue.vasquez_epsilon.good_karma_discussion.together':
    'Kita semua harus tetap kompak.',
  'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight':
    'Rasanya memang benar menolong selagi bisa.',
  'dialogue.vasquez_epsilon.bad_karma_discussion':
    'Aku bisa lihat beban di matamu, {captainName}. Sektor ini bisa kejam, dan kadang kita didesak ke sudut yang nggak pernah kita mau. Pernah kulihat pedagang baik mengambil keputusan buruk cuma supaya bisa bertahan. Yang penting, ingat kamu mau jadi orang seperti apa.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.survive':
    'Saya melakukan yang harus dilakukan supaya bertahan.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter':
    'Saya mau jadi lebih baik, tapi tidak selalu gampang.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices':
    'Kadang memang tidak ada pilihan yang bagus.',
  'dialogue.vasquez_epsilon.tanaka_message':
    'Vasquez membaca pesan itu perlahan. Raut wajahnya berubah, antara sedih dan mengerti. “Aku kenal Tanaka waktu itu. Sebelum kakaknya pergi. Bilang ke dia… bilang aku senang dia nggak pernah menyerah.”',
  'dialogue.vasquez_epsilon.tanaka_message.nod': 'Mengangguk dan pamit.',
  'dialogue.vasquez_epsilon.tanaka_message.delivered': 'Pesan tersampaikan.',
  'dialogue.vasquez_epsilon.explore_more':
    '“Kamu masih hijau. Kunjungi beberapa sistem lagi, lihat bagaimana jaringannya mengalir. Ada orang-orang menarik di luar sana, tapi mereka mau lihat dulu kamu sudah cukup makan asam garam.”',
  'dialogue.vasquez_epsilon.explore_more.recommend':
    '“Ada sistem yang {captainRegister, select, tu {kamu} other {Anda}} sarankan?”',
  'dialogue.vasquez_epsilon.explore_more.getOut':
    '“Saya akan mulai berkeliling.”',
  'dialogue.vasquez_epsilon.barnards_engineer':
    '“Kapalmu pakai penggerak Tanaka Mark III, kan? Kudengar putri perancangnya kerja di Bintang Barnard. Insinyur, namanya Tanaka, menggarap modifikasi penggerak.” Vasquez mencondongkan badan. “Insinyur seperti itu nggak tumbuh di pohon. Ada baiknya kamu kenalan.”',
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp':
    '“Akan saya cari dia kalau ke Bintang Barnard lagi.”',
  'dialogue.vasquez_epsilon.barnards_engineer.thanks':
    '“Terima kasih infonya, Kapten.”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint':
    'Utangmu lunas? Itu bukan hal kecil di sini. Dengar, ada orang yang harus kamu temui. Insinyur bernama Tanaka di Bintang Barnard. Dia menggarap penggerak lompatan eksperimental dan butuh pilot yang bisa dipercaya. Dengan catatan bersih begini, kamu persis {captainForm, select, masculine {pria} feminine {wanita} other {orang}} yang dia cari.',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut':
    '“Kedengarannya menarik. Akan saya cek.”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why':
    '“Kenapa menurut {captainRegister, select, tu {kamu} other {Anda}} dia mau dibantu saya?”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think':
    '“Terima kasih, Kapten. Akan saya pikirkan.”',
  'dialogue.vasquez_epsilon.tanaka_recommendation':
    'Karena selama ini aku memperhatikan caramu terbang. Kamu datang, kamu antar barangnya, kamu perlakukan orang dengan baik. Di sini itu lebih penting daripada ijazah. Tanaka nggak gampang percaya, tapi kalau kamu bawakan yang dia butuhkan, elektronik, obat-obatan, lama-lama dia cair juga. Sabar saja.',
  'dialogue.vasquez_epsilon.tanaka_recommendation.confidence':
    '“Terima kasih atas kepercayaannya.”',
  'dialogue.vasquez_epsilon.tanaka_recommendation.headThere':
    '“Saya akan ke Bintang Barnard kalau sempat.”',
  'dialogue.vasquez_epsilon.tanaka_advice':
    '“Tanaka? Ya, kepercayaannya nggak dibagikan gratis. Bawakan bahan penelitiannya, elektronik atau obat-obatan. {quantity, number} unit sekali jalan.” Vasquez mengetuk meja bar. “Datanglah terus. Dia bakal luluh kalau sudah lihat kamu serius.”',
  'dialogue.vasquez_epsilon.tanaka_advice.helpful':
    '“Sangat membantu. Terima kasih, Kapten.”',
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing':
    '“Akan terus saya bawakan bahannya.”',
  'dialogue.vasquez_epsilon.tanaka_patience':
    '“Membangun kepercayaan dengan orang seperti Tanaka itu butuh waktu. Terus datang, terus bantu penelitiannya. Bawakan bahan kalau bisa: elektronik, obat-obatan. Begitulah caranya dengan orang yang keras kepala.”',
  'dialogue.vasquez_epsilon.tanaka_patience.hearYou':
    '“Sabar bukan keahlian saya, tapi saya mengerti.”',
  'dialogue.vasquez_epsilon.tanaka_patience.keepAt': '“Akan saya teruskan.”',
  'dialogue.vasquez_epsilon.pavonis_prep':
    '“Dia siap kapan pun kamu siap. Tapi pelayaran seperti itu butuh kapal dalam kondisi puncak. Lambung kokoh, mesin nyaris sempurna, kredit cukup buat bahan bakar dan perbekalan, dan nggak ada utang yang membayangi. Bereskan dulu urusan rumahmu.”',
  'dialogue.vasquez_epsilon.pavonis_prep.squaredAway':
    '“Akan saya pastikan semuanya beres.”',
  'dialogue.vasquez_epsilon.pavonis_prep.howMany':
    '“Berapa kredit yang dibutuhkan?”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits':
    '“Paling sedikit {credits, number} kredit. Itu buat bahan bakar, perbekalan, dan jaga-jaga kalau ada yang nggak terduga. Selain itu kapalmu harus bebas utang. Nggak ada pemberi pinjaman yang rela kamu terbang ke kehampaan sambil masih berutang.”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading':
    '“Banyak juga. Sebaiknya saya mulai berdagang.”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt':
    '“Mengerti. Terima kasih, Kapten.”',
  'dialogue.vasquez_epsilon.region_talk':
    'Kamu ada di Federasi Eridani. Galangan serikat pekerja, kerja jujur, dan industri yang membakar bahan bakar seolah nggak ada hari esok. Bijih logam murah di sini, yang kami gali lebih banyak daripada yang bisa kami lebur. Yang mereka bayar mahal itu tritium. Bawa ke sini, kamu pasti untung.',
};
export default ID;
