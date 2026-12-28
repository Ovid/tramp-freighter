/** @fileoverview Indonesian messages for missions, quests, NPCs, debt, and negotiation. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'game.mission.maxActiveWithTanaka':
    'Jumlah pekerjaan aktifmu sudah maksimum (penelitian Yuki Tanaka dihitung satu).',
  'game.mission.maxActive': 'Jumlah pekerjaan aktifmu sudah maksimum.',
  'game.mission.alreadyActive': 'Pekerjaan ini sudah kamu ambil.',
  'game.mission.notOnBoard': 'Pekerjaan itu sudah tidak ada di papan.',
  'game.mission.noRoomForPassenger':
    'Ruang kargo tidak cukup untuk penumpang ini: butuh {need}, tersedia {available}.',
  'game.mission.noRoomForCargo':
    'Ruang kargo tidak cukup untuk kargo pekerjaan ini: butuh {need}, tersedia {available}.',
  'game.mission.notAtPassengerDestination':
    'Kamu belum berada di tempat tujuan penumpang.',
  'game.mission.unknownType': 'Jenis pekerjaan tidak dikenal.',
  'game.mission.notAtDestination':
    'Kamu belum berada di tempat tujuan pekerjaan.',
  'game.mission.cargoMissing':
    'Kargo pekerjaan sudah tidak ada di ruang kargomu.',
  'game.mission.notEnoughCargo':
    '{good, select, grain {Gandum} ore {Bijih logam} tritium {Tritium} parts {Suku cadang} medicine {Obat-obatan} electronics {Elektronik} other {{good}}} di ruang kargo tidak cukup.',
  'game.mission.notFound':
    'Pekerjaan tidak ditemukan di daftar pekerjaan aktif.',
  'game.mission.notAbandonable': 'Pekerjaan ini tidak bisa ditinggalkan.',
  'game.mission.cole.cole_courier.offer':
    '“Sebuah paket kecil{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Dikirim ke tempat yang saya tentukan, tiba dalam keadaan tersegel, dan isinya tidak pernah {register, select, tu {kamu} other {Anda}} pertanyakan.”',
  'game.mission.cole.cole_passenger.offer':
    '“Seorang teman saya butuh tumpangan{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Dia suka ketenangan. Saya juga.”',
  'game.mission.cole.cole_intimidation.offer':
    '“Tidak ada yang perlu dibawa{register, select, tu {} other {{captainForm, select, masculine {, Pak} feminine {, Bu} other {}}}}. Berlabuh saja di tempat yang saya sebutkan. Mereka akan tahu siapa yang mengirim {register, select, tu {kamu} other {Anda}}.”',
  'game.mission.cole.accept': 'Ambil pekerjaan itu.',
  'game.mission.cole.decline': 'Lain kali saja.',
  'game.mission.cole.declineCost':
    '+{heat} sorotan · Reputasi di mata Cole −{rep}',
  'game.mission.cole.destination': 'Tujuan: {system}. {days, number} hari.',
  'game.mission.cole.mandatory': '“Ini bukan permintaan.”',
  'game.quest.notFound': 'Misi tidak ditemukan',
  'game.quest.alreadyComplete': 'Misi sudah selesai',
  'game.quest.cannotAdvance': '{quest} belum bisa lanjut dari tahap {stage}',
  'game.quest.invalidStage': 'Tahap tidak valid',
  'game.quest.rewardsClaimed': 'Imbalan sudah diambil',
  'game.quest.objectivesIncomplete': 'Tujuan belum tercapai',
  'game.quest.notEligible': 'Belum memenuhi syarat',
  'game.quest.tanaka.title': 'Tanaka: {stage}',
  'game.quest.tanaka.pavonisRun': 'Pelayaran Pavonis',
  'game.quest.tanaka.stageUnknown': 'Tidak diketahui',
  'game.quest.tanaka.talkTo': 'Bicara dengan Tanaka di {system}',
  'game.quest.tanaka.returnTo': 'Temui lagi Tanaka di {system}',
  'game.quest.tanaka.jumps': '{done}/{needed} lompatan',
  'game.quest.tanaka.samples': '{done}/{needed} sampel',
  'game.quest.tanaka.deliverTo': 'Antar ke {system}',
  'game.quest.tanaka.repairEngine': 'Perbaiki mesin sampai {value, number}%',
  'game.quest.tanaka.repairHull': 'Perbaiki lambung sampai {value, number}%',
  'game.quest.tanaka.payDebt': 'Lunasi utang kepada Cole',
  'game.quest.tanaka.earn': 'Kumpulkan {amount}',
  'game.quest.tanaka.raiseTrust': 'Naikkan kepercayaan Tanaka sampai {value}',
  'game.debt.aboveMaxDraw': 'Jumlah melebihi batas pinjaman',
  'game.debt.belowMinDraw': 'Jumlah di bawah pinjaman minimum',
  'game.debt.invalidDraw': 'Jumlah pinjaman tidak valid',
  'game.debt.noDebt': 'Tidak ada utang',
  'game.debt.invalidPayment': 'Jumlah pembayaran tidak valid',
  'game.debt.insufficientCredits': 'Kredit tidak cukup',
  'game.debt.cannotAffordFee':
    'Kredit tidak cukup untuk pembayaran ini beserta biayanya',
  'game.debt.noFavorPending': 'Tidak ada permintaan yang menunggu.',
  'game.debt.favorAtDestination':
    'Pekerjaan Cole tidak bisa dimulai di tempat tujuannya sendiri.',
  'game.broker.systemNotFound': 'Sistem tidak ditemukan',
  'game.broker.pricesCurrent': 'Harga untuk sistem ini sudah terkini',
  'game.broker.cannotAffordRumor':
    'Kredit tidak cukup untuk membeli desas-desus',
  'game.broker.cannotAffordIntelligence':
    'Kredit tidak cukup untuk membeli informasi',
  'game.broker.rumor.tanaka':
    'Ada insinyur di {system}, namanya Tanaka. Dia mengerjakan teknologi penggerak yang bisa membawa kapal melampaui jalur yang dikenal. Tapi dia tidak mau bicara dengan sembarang orang.',
  'game.broker.rumor.event':
    'Kudengar di {system} sedang ada {event, select, mining_strike {masalah buruh} medical_emergency {krisis kesehatan} festival {perayaan} other {keadaan pasar yang tidak biasa}}. Mungkin layak ditengok.',
  'game.broker.rumor.price':
    'Kabarnya sekarang {good, select, grain {gandum} ore {bijih logam} tritium {tritium} parts {suku cadang} medicine {obat-obatan} electronics {elektronik} other {{good}}} bisa dibeli murah di {system}.',
  'game.broker.rumor.generic':
    'Pasar selalu berubah. Buka mata lebar-lebar, siapa tahu ada peluang.',
  'game.npc.tier.hostile': 'Bermusuhan',
  'game.npc.tier.cold': 'Dingin',
  'game.npc.tier.neutral': 'Netral',
  'game.npc.tier.warm': 'Hangat',
  'game.npc.tier.friendly': 'Bersahabat',
  'game.npc.tier.trusted': 'Dipercaya',
  'game.npc.tier.family': 'Keluarga',
  'game.npc.requiresWarm': 'Butuh hubungan tingkat Hangat (sekarang {tier})',
  'game.npc.requiresFriendly':
    'Butuh hubungan tingkat Bersahabat (sekarang {tier})',
  'game.npc.requiresTrusted':
    'Butuh hubungan tingkat Dipercaya (sekarang {tier})',
  'game.npc.noTips': 'NPC ini tidak punya kiat',
  'game.npc.tipCooldown': 'Belum bisa meminta kiat lagi (sisa {days} hari)',
  'game.npc.notHere': '{name} tidak ada di sini',
  'game.npc.notMet': 'NPC ini belum pernah ditemui',
  'game.npc.storageFull': 'Tempat penitipan penuh',
  'game.npc.unknownFavor': 'Jenis bantuan tidak dikenal: {favor}',
  'game.npc.favorCooldown': 'Baru saja meminta bantuan (tunggu {days} hari)',
  'game.npc.loanOutstanding': 'Pinjaman sebelumnya harus dilunasi dulu',
  'game.npc.loanReceived': 'Menerima pinjaman darurat {amount}',
  'game.npc.noLoan': 'Tidak ada pinjaman',
  'game.npc.insufficientCredits': 'Kredit tidak cukup',
  'game.npc.loanRepaid': 'Pinjaman {amount} dilunasi',
  'game.npc.nothingSelected': 'Belum ada yang dipilih',
  'game.npc.invalidStack': 'Tumpukan kargo tidak valid',
  'game.npc.stackTwice': 'Tumpukan kargo dipilih dua kali',
  'game.npc.badQuantity': 'Jumlah harus bilangan bulat positif',
  'game.npc.jobCargo': 'Kargo pekerjaan tidak bisa dititipkan',
  'game.npc.notEnoughInStack': 'Jumlah di tumpukan tidak cukup',
  'game.npc.storageLeft': 'Tempat penitipan hanya tersisa {count, number} unit',
  'game.npc.stored': '{count, number} unit dititipkan kepada {name}',
  'game.npc.noCargoSpace': 'Ruang kargo tidak cukup',
  'game.npc.retrieved': '{count, number} unit diambil dari {name}',
  'game.negotiation.counterCargo':
    'Tawar-menawar berhasil. Perompak mau menerima bayaran yang lebih rendah.',
  'game.negotiation.counterCredits':
    'Kamu berhasil menawar tuntutan perompak hingga {amount}.',
  'game.negotiation.counterFailed': 'Perompak tidak suka dengan tawaranmu.',
  'game.negotiation.medicineLie':
    'Perompak tahu kamu tidak punya obat-obatan. Kebohonganmu terbongkar.',
  'game.negotiation.medicineSympathy':
    'Perompak bersimpati pada misi medismu dan membiarkanmu lewat.',
  'game.negotiation.medicineThenDemand':
    'Perompak percaya kamu membawa obat-obatan, tetapi tetap menuntut bayaran. {demand}',
  'game.negotiation.medicineDemand':
    'Perompak percaya kamu membawa obat-obatan, tetapi tetap menuntut bayaran.',
  'game.negotiation.tributePaid':
    'Kamu membayar upeti yang dituntut perompak dan melanjutkan perjalanan dengan selamat.',
  'game.negotiation.creditDemand':
    'Perompak tidak butuh kargomu. Sebagai gantinya mereka menuntut {amount}.',
  'game.negotiation.passengerSeized':
    'Kamu tidak sanggup bayar. Perompak menculik penumpangmu, {name}.',
  'game.negotiation.shipDamaged':
    'Kamu tidak sanggup bayar. Perompak merusak {system, select, hull {lambung} engine {mesin} lifeSupport {penunjang kehidupan} other {{system}}} kapalmu sebelum pergi.',
};
export default ID;
