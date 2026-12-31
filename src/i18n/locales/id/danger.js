/** @fileoverview Indonesian messages for the danger panels. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'danger.label': '{label}:',
  'danger.signedPercent': '{value, number, ::+?}%',
  'danger.threatLevel':
    '{level, select, weak {Lemah} moderate {Sedang} strong {Kuat} dangerous {Berbahaya} other {{level}}}',
  'danger.combat.title': 'Pertempuran',
  'danger.combat.fleeFailedTitle': 'GAGAL MENGELAK: KAMU TIDAK BISA KABUR',
  'danger.combat.fleeFailedDamage':
    'Lambung rusak {damage} saat upaya kabur gagal. Kamu masih dalam pertempuran. Pilih cara melawan.',
  'danger.combat.statusHeading': 'Status Tempur',
  'danger.combat.threatLabel': 'Tingkat Ancaman:',
  'danger.combat.statusDescription':
    'Kamu sedang bertempur. Pilih tindakan taktismu dengan cermat.',
  'danger.combat.conditionHeading': 'Kondisi Kapal',
  'danger.combat.hullLabel': 'Integritas Lambung:',
  'danger.combat.hullReduced': 'Kelincahan berkurang',
  'danger.combat.hullNormal': 'Beroperasi normal',
  'danger.combat.engineLabel': 'Status Mesin:',
  'danger.combat.engineReduced': 'Kemampuan mengelak berkurang',
  'danger.combat.engineNormal': 'Tenaga penuh tersedia',
  'danger.combat.fuelLabel': 'Cadangan Bahan Bakar:',
  'danger.combat.fuelLow': 'Ruang manuver terbatas',
  'danger.combat.fuelNormal': 'Cukup untuk bertempur',
  'danger.combat.lifeSupportLabel': 'Penunjang Kehidupan:',
  'danger.combat.lifeSupportLow': 'Protokol darurat aktif',
  'danger.combat.lifeSupportNormal': 'Lingkungan stabil',
  'danger.combat.modifiersHeading': 'Faktor Pertempuran',
  'danger.combat.optionsHeading': 'Pilihan Tempur',
  'danger.combat.evasiveName': 'Manuver Mengelak',
  'danger.combat.evasiveType': 'Bertahan',
  'danger.combat.evasiveDescription':
    'Gunakan kelincahan kapal dan tenaga mesin untuk menghindari tembakan musuh dan meloloskan diri.',
  'danger.combat.successLabel': 'Berhasil:',
  'danger.combat.failureLabel': 'Gagal:',
  'danger.combat.evasiveSuccess':
    'Lolos dari pertempuran, -{fuel} bahan bakar, -{engine}% kondisi mesin',
  'danger.combat.hullDamageOutcome': 'Lambung rusak (-{damage}%)',
  'danger.combat.returnFireName': 'Balas Menembak',
  'danger.combat.returnFireType': 'Menyerang',
  'danger.combat.returnFireDescription':
    'Hadapi musuh langsung dengan sistem persenjataan kapalmu.',
  'danger.combat.returnFireSuccess':
    'Musuh terusir, -{hull}% lambung, {rep} reputasi di mata kaum kriminal',
  'danger.combat.returnFireFailure':
    'Rusak berat (-{hull}% lambung), kehilangan isi ruang kargo dan {credits}',
  'danger.combat.returnFireFailureJobs':
    'Rusak berat (-{hull}% lambung), kehilangan isi ruang kargo dan {credits}; pekerjaan gagal—{jobs}',
  'danger.combat.dumpCargoName': 'Buang Kargo',
  'danger.combat.dumpCargoType': 'Pengorbanan',
  'danger.combat.dumpCargoDescription':
    'Buang kargo untuk mengalihkan perhatian musuh dan membuka jalan kabur.',
  'danger.combat.successRateLabel': 'Peluang Berhasil:',
  'danger.combat.cargoLostLabel': 'Kargo Hilang:',
  'danger.combat.cargoLostValue': '{percent}% kargo, {fuel} bahan bakar',
  'danger.combat.guaranteedLabel': 'Pasti:',
  'danger.combat.dumpCargoOutcome':
    'Lolos dari pertempuran, kehilangan {percent}% kargo, lambung tidak rusak',
  'danger.combat.jobsFailedLabel': 'Pekerjaan gagal:',
  'danger.combat.distressName': 'Panggilan Darurat',
  'danger.combat.distressType': 'Darurat',
  'danger.combat.distressDescription':
    'Pancarkan sinyal darurat dan berharap ada yang datang menolong.',
  'danger.combat.distressSuccess':
    'Pertolongan datang, lolos dari pertempuran, {rep} reputasi di mata aparat',
  'danger.combat.distressFailure':
    'Tidak ada jawaban, lambung rusak (-{damage}%)',
  'danger.combat.baseRateLabel': 'Peluang Dasar:',
  'danger.combat.finalRateLabel': 'Peluang Akhir:',
  'danger.warning.closeLabel': 'Tutup peringatan lompatan',
  'danger.warning.title': 'Peringatan Lompatan',
  'danger.warning.shipHeading': 'Kapalmu',
  'danger.warning.shipCritical':
    'Jika ada sistem yang kondisinya 0% saat tiba, kapal akan hilang.',
  'danger.warning.shipFatal': 'Kapalmu tidak akan selamat dari lompatan ini.',
  'danger.warning.destinationHeading': 'Tujuan',
  'danger.warning.securityLabel': 'Tingkat Keamanan:',
  'danger.warning.zoneName':
    '{zone, select, safe {Aman} contested {Diperebutkan} dangerous {Berbahaya} other {Tidak diketahui}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {Sistem pusat dengan penegakan hukum yang kuat dan sedikit perompak.} contested {Sistem yang diperebutkan, dengan perompak yang cukup aktif dan patroli rutin.} dangerous {Sistem perbatasan dengan banyak perompak dan penegakan hukum yang terbatas.} other {Klasifikasi sistem tidak diketahui.}}',
  'danger.warning.riskHeading': 'Penilaian Risiko',
  'danger.warning.pirateLabel': 'Hadangan Perompak',
  'danger.warning.pirateDescription':
    'Kemungkinan diadang perompak selama lompatan',
  'danger.warning.inspectionLabel': 'Pemeriksaan Bea Cukai',
  'danger.warning.inspectionDescription':
    'Kemungkinan diperiksa bea cukai setibanya di tujuan',
  'danger.warning.modifiersHeading': 'Faktor Risiko',
  'danger.warning.cargoFactor':
    'Nilai kargo memengaruhi kemungkinan diadang perompak',
  'danger.warning.illegalCargoFactor':
    'Kargo pekerjaan yang ilegal mengundang lebih banyak perompak',
  'danger.warning.engineFactor':
    'Kondisi mesin yang buruk menaikkan risiko perompak',
  'danger.warning.shipFactor':
    'Kapalmu mengurangi kemungkinan diadang perompak',
  'danger.warning.authorityGoodFactor':
    'Reputasi baik di mata aparat mengurangi risiko perompak dan pemeriksaan',
  'danger.warning.authorityPoorFactor':
    'Reputasi buruk di mata aparat menaikkan risiko perompak dan pemeriksaan',
  'danger.warning.outlawGoodFactor':
    'Reputasi di mata kaum kriminal bisa membuat sebagian perompak segan',
  'danger.warning.outlawPoorFactor':
    'Reputasi buruk di mata kaum kriminal membuat perompak lebih agresif',
  'danger.warning.restrictedHeading': 'Dibatasi di tempat tujuan',
  'danger.warning.restrictedGood':
    '{good}: bisa disita bea cukai jika kamu diperiksa',
  'danger.warning.recommendationsHeading': 'Saran Keselamatan',
  'danger.warning.dangerousRec':
    'Zona berbahaya: perompak diperkirakan sangat aktif',
  'danger.warning.conditionRec': 'Pastikan sistem kapal dalam kondisi baik',
  'danger.warning.contestedRec':
    'Zona yang diperebutkan: risiko insiden sedang',
  'danger.warning.cargoRec':
    'Timbang nilai kargo dengan risiko yang sanggup kamu tanggung',
  'danger.warning.routeRec':
    'Untuk perjalanan yang lebih aman, buka {routes} dan bandingkan koneksi lubang cacingmu',
  'danger.warning.acceptRisk': 'Terima Risiko & Lanjut',
  'danger.warning.proceed': 'Lanjut',
  'danger.warning.cancel': 'Batalkan Lompatan',
  'danger.risk.destroys': 'Bisa menghancurkan kapalmu',
  'danger.risk.leadsToLoss':
    'Jika ini gagal, kamu mungkin tidak selamat dari pertempuran',
  'danger.distress.passengersLabel': 'Penumpang:',
  'danger.distress.lowerFare': 'Ongkos berkurang',
  'danger.distress.ignoreLabel': 'Abaikan panggilan darurat',
  'danger.distress.title': 'Panggilan Darurat',
  'danger.distress.signalHeading': 'Sinyal Darurat',
  'danger.distress.signalStrengthLabel': 'Tingkat Kedaruratan:',
  'danger.distress.severity':
    '{severity, select, routine {Rutin} moderate {Sedang} urgent {Mendesak} critical {Kritis} other {Tidak diketahui}}',
  'danger.distress.typeLabel': 'Jenis Keadaan Darurat:',
  'danger.distress.callType':
    '{type, select, civilian_distress {Keadaan Darurat Umum} other {Keadaan Darurat Tak Dikenal}}',
  'danger.distress.transmissionLabel': 'Transmisi:',
  'danger.distress.vesselTypeLabel': 'Jenis Kapal:',
  'danger.distress.vesselType': 'Angkutan Sipil',
  'danger.distress.crewLabel': 'Perkiraan Awak:',
  'danger.distress.crew': '3–5 orang',
  'danger.distress.signalAgeLabel': 'Sejak Sinyal Dikirim:',
  'danger.distress.signalAge': '2,3 jam',
  'danger.distress.resourcesHeading': 'Sumber Dayamu',
  'danger.distress.fuelEnough': 'Cukup untuk menolong',
  'danger.distress.fuelShort': 'Cadangan bahan bakar tidak cukup',
  'danger.distress.lifeSupportEnough': 'Sanggup menampung awak tambahan',
  'danger.distress.lifeSupportShort': 'Kapasitas penunjang kehidupan terbatas',
  'danger.distress.creditsLabel': 'Kredit:',
  'danger.distress.potentialReward': 'Kemungkinan imbalan: {credits}',
  'danger.distress.karmaLabel': 'Karma Saat Ini:',
  'danger.distress.karmaDescription':
    '{tier, select, saint {Termasyhur karena tindakan heroik} good {Dikenal suka menolong} neutral {Tidak dikenal baik ataupun buruk} selfish {Dikenal mementingkan diri sendiri} other {Ditakuti karena kejam dan tidak kenal ampun}}',
  'danger.distress.reputationHeading': 'Reputasi',
  'danger.distress.civiliansLabel': 'Warga sipil:',
  'danger.distress.outlawsLabel': 'Kriminal:',
  'danger.distress.responseHeading': 'Tanggapanmu',
  'danger.distress.respondName': 'Jawab Panggilan Darurat',
  'danger.distress.respondType': 'Heroik',
  'danger.distress.respondQuote':
    '“Panggilan darurat Anda kami terima dan kami segera ke sana. Bertahanlah, bantuan sedang menuju tempat Anda.”',
  'danger.distress.resourceCostsHeading': 'Biaya:',
  'danger.distress.timeDelayLabel': 'Waktu Tertunda:',
  'danger.distress.daysDelay': '+{days, number} hari',
  'danger.distress.fuelCostLabel': 'Konsumsi Bahan Bakar:',
  'danger.distress.fuelCost': '-{fuel} bahan bakar',
  'danger.distress.lifeSupportCostLabel': 'Beban Penunjang Kehidupan:',
  'danger.distress.percentCost': '-{value}%',
  'danger.distress.rewardsHeading': 'Imbalan:',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'Karma:',
  'danger.distress.civilianRepLabel': 'Reputasi di Mata Warga Sipil:',
  'danger.distress.outlawRepLabel': 'Reputasi di Mata Kaum Kriminal:',
  'danger.distress.ignoreName': 'Abaikan Panggilan',
  'danger.distress.ignoreType': 'Pragmatis',
  'danger.distress.ignoreQuote':
    '“Kita tidak bisa ikut campur. Lanjutkan sesuai jalur yang direncanakan.”',
  'danger.distress.consequencesHeading': 'Akibat:',
  'danger.distress.benefitsHeading': 'Keuntungan:',
  'danger.distress.resourcesLabel': 'Sumber daya:',
  'danger.distress.noCost': 'Tanpa biaya',
  'danger.distress.timeLabel': 'Waktu:',
  'danger.distress.noDelay': 'Tidak tertunda',
  'danger.distress.lootName': 'Jarah Kapal Itu',
  'danger.distress.lootType': 'Pemangsa',
  'danger.distress.lootQuote':
    '“Kelihatannya mereka tidak butuh kargonya lagi. Sekalian saja perjalanan ini dibuat untung.”',
  'danger.distress.moralCostsHeading': 'Harga Moral:',
  'danger.distress.materialGainsHeading': 'Keuntungan Materi:',
  'danger.distress.salvageLabel': 'Kargo Jarahan:',
  'danger.distress.salvageParts': '{qty} suku cadang',
  'danger.distress.salvageOnePart': '1 suku cadang',
  'danger.distress.salvageNone': 'Tidak ada: ruang kargo penuh',
  'danger.distress.lootWarning':
    '⚠ Seluruh sektor akan mengingat perbuatan ini',
  'danger.inspection.title': 'Pemeriksaan Bea Cukai',
  'danger.inspection.statusHeading': 'Status Pemeriksaan',
  'danger.inspection.typeLabel': 'Jenis Pemeriksaan:',
  'danger.inspection.severity':
    '{severity, select, routine {Rutin} thorough {Menyeluruh} intensive {Intensif} other {Tidak diketahui}}',
  'danger.inspection.description':
    'Petugas bea cukai sedang melakukan pemeriksaan kargo standar. Kamu diharapkan bekerja sama.',
  'danger.inspection.dialogue':
    '“Mohon siapkan manifes kargo Anda untuk diperiksa. Semua barang yang dibatasi wajib dilaporkan.”',
  'danger.inspection.manifestHeading': 'Manifes Kargo',
  'danger.inspection.declaredHeading': 'Kargo yang Dilaporkan',
  'danger.inspection.restricted': 'DIBATASI',
  'danger.inspection.legal': 'Legal',
  'danger.inspection.noCargo': 'Tidak ada kargo yang dilaporkan',
  'danger.inspection.hiddenLabel': 'Kompartemen Tersembunyi:',
  'danger.inspection.concealedItems': '{count, number} barang tersembunyi',
  'danger.inspection.discoveryRiskLabel': 'Risiko Ketahuan:',
  'danger.inspection.restrictedItemsLabel': 'Barang yang Dibatasi:',
  'danger.inspection.securityLevel':
    '{level, select, maximum {Maksimum} high {Tinggi} standard {Standar} minimal {Minimal} other {Rendah}}',
  'danger.inspection.authorityStandingLabel': 'Reputasi di Mata Aparat:',
  'danger.inspection.optionsHeading': 'Pilihan Tanggapan',
  'danger.inspection.cooperateName': 'Bekerja Sama',
  'danger.inspection.cooperateType': 'Patuh',
  'danger.inspection.cooperateDescription':
    'Patuhi pemeriksaan sepenuhnya dan laporkan semua kargo dengan jujur.',
  'danger.inspection.outcomeLabel': 'Hasil:',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {Patuh, tetapi ada denda untuk barang yang dibatasi} hidden {Patuh, tetapi kargo tersembunyi bisa ditemukan} other {Pasti Berhasil}}',
  'danger.inspection.detectedLabel': 'Barang yang Dibatasi Ditemukan:',
  'danger.inspection.hiddenDiscoveryLabel': 'Kargo Tersembunyi Ditemukan:',
  'danger.inspection.chance': 'kemungkinan {value}%',
  'danger.inspection.baseResultLabel': 'Hasil Dasar:',
  'danger.inspection.cooperateRep':
    '{rep} reputasi di mata aparat karena bekerja sama',
  'danger.inspection.restrictedGoodsLabel': 'Barang yang Dibatasi:',
  'danger.inspection.restrictedPenalty':
    'Denda {fine}{hasDebt, select, yes { ({debt} ditambahkan ke utang)} other {}}, {rep} reputasi di mata aparat, barang disita',
  'danger.inspection.hiddenFoundLabel': 'Jika Kargo Tersembunyi Ditemukan:',
  'danger.inspection.hiddenPenalty':
    'Denda {fine}{hasDebt, select, yes { ({debt} ditambahkan ke utang)} other {}}, {authorityRep} reputasi di mata aparat, {outlawRep} reputasi di mata kaum kriminal, kargo tersembunyi disita{hasJobs, select, yes {; pekerjaan gagal—{jobs}} other {}}',
  'danger.inspection.bribeName': 'Coba Menyuap',
  'danger.inspection.bribeType': 'Korupsi',
  'danger.inspection.bribeDescription':
    'Tawarkan kredit kepada pemeriksa untuk menghindari pemeriksaan menyeluruh.',
  'danger.inspection.successChanceLabel': 'Peluang Berhasil:',
  'danger.inspection.attemptCostLabel': 'Biaya Percobaan:',
  'danger.inspection.bribeSuccess':
    'Terhindar dari pemeriksaan, bayar {cost}, {rep} reputasi di mata aparat',
  'danger.inspection.bribeFailure':
    'Bayar {cost}, lalu pemeriksaan penuh, dengan denda, penyitaan, dan penurunan reputasi seperti pada pilihan Bekerja Sama, {rep} reputasi di mata aparat{hasDebt, select, yes { ({debt} ditambahkan ke utang)} other {}}',
  'danger.inspection.fleeName': 'Kabur',
  'danger.inspection.fleeType': 'Mengelak',
  'danger.inspection.fleeDescription':
    'Coba hindari pemeriksaan dengan melarikan diri dari area ini.',
  'danger.inspection.immediateLabel': 'Akibat Langsung:',
  'danger.inspection.fleeRep':
    '{rep} reputasi di mata aparat karena melawan pemeriksaan',
  'danger.inspection.burnLabel': 'Pacu Darurat:',
  'danger.inspection.fleeCost': '-{fuel} bahan bakar, -{hull}% lambung',
  'danger.inspection.fleeSuccess': 'Terhindar dari pemeriksaan',
  'danger.inspection.fleeFailure':
    'Bayar {fine}, lalu pemeriksaan penuh, dengan denda, penyitaan, dan penurunan reputasi seperti pada pilihan Bekerja Sama{hasDebt, select, yes { ({debt} ditambahkan ke utang)} other {}}',
  'danger.failure.title': 'Kerusakan Mekanis',
  'danger.failure.systemHeading': 'Kerusakan Sistem',
  'danger.failure.typeLabel': 'Jenis Kerusakan:',
  'danger.failure.type':
    '{type, select, hull_breach {Lambung Jebol} engine_failure {Mesin Mati} life_support {Gangguan Penunjang Kehidupan} other {Gangguan Sistem}}',
  'danger.failure.severityLabel': 'Tingkat Keparahan:',
  'danger.failure.severity':
    '{severity, select, minor {Ringan} moderate {Sedang} serious {Serius} critical {Kritis} emergency {Darurat} other {Tidak diketahui}}',
  'danger.failure.luckyDescription':
    'Kapal mujur. Gangguannya hilang sendiri sebelum sempat merusak apa pun.',
  'danger.failure.description':
    '{type, select, hull_breach {Lambung terdeteksi jebol. Integritas struktur terganggu dan ruang kargo terbuka ke angkasa.} engine_failure {Mesin utama mengalami kerusakan kritis dan tidak lagi berfungsi. Kapal terdampar sampai perbaikan selesai.} life_support {Sistem penunjang kehidupan mengalami kerusakan kritis. Pengolah udara dan pengatur lingkungan mulai gagal.} other {Terjadi gangguan sistem yang tidak diketahui.}}',
  'danger.failure.alert':
    '{type, select, hull_breach {PERINGATAN: Lambung jebol. Sekat darurat diaktifkan.} engine_failure {PERINGATAN: Mesin utama mati. Sistem pendorong kapal tidak berfungsi.} life_support {PERINGATAN: Penunjang kehidupan kritis. Cadangan oksigen darurat diaktifkan.} other {PERINGATAN: Gangguan sistem terdeteksi.}}',
  'danger.failure.shipStatusHeading': 'Status Kapal',
  'danger.failure.hullWeak': 'Kelemahan struktur terdeteksi',
  'danger.failure.hullStable': 'Lambung stabil',
  'danger.failure.engineCritical': 'Kondisi mesin kritis',
  'danger.failure.engineOperational': 'Mesin berfungsi',
  'danger.failure.lifeSupportFailing': 'Penunjang kehidupan mulai gagal',
  'danger.failure.lifeSupportStable': 'Lingkungan stabil',
  'danger.failure.creditsLabel': 'Kredit Tersedia:',
  'danger.failure.optionsHeading': 'Pilihan Perbaikan',
  'danger.failure.restartName': 'Nyalakan Ulang Darurat',
  'danger.failure.restartType': 'Cara Cepat',
  'danger.failure.restartDescription':
    'Coba nyalakan ulang mesin dengan protokol darurat. Berisiko, tetapi cepat.',
  'danger.failure.engineWearLabel': 'Keausan Mesin:',
  'danger.failure.restartSuccess':
    'Mesin menyala lagi, -{engine}% kondisi mesin',
  'danger.failure.repairFailed':
    'Terkatung-katung sampai mesin hidup, tertunda +{days, number} hari{passengers, select, yes {, ongkos berkurang} other {}}, -{engine}% kondisi mesin',
  'danger.failure.helpName': 'Panggil Bantuan',
  'danger.failure.helpType': 'Perbaikan Profesional',
  'danger.failure.helpDescription':
    'Hubungi layanan darurat untuk perbaikan profesional.',
  'danger.failure.serviceCostLabel': 'Biaya Layanan:',
  'danger.failure.helpOutcome':
    'Mesin diperbaiki sepenuhnya, tertunda +{days, number} hari, -{credits}',
  'danger.failure.juryRigName': 'Perbaikan Seadanya',
  'danger.failure.juryRigType': 'Perbaikan Lapangan',
  'danger.failure.juryRigDescription':
    'Coba perbaiki seadanya dengan suku cadang dan perkakas yang ada.',
  'danger.failure.juryRigSuccess':
    'Mesin berfungsi, tertunda +{days, number} hari{passengers, select, yes {, ongkos berkurang} other {}}, -{engine}% kondisi mesin',
  'danger.failure.breachName': 'Kerusakan akibat Lambung Jebol',
  'danger.failure.breachType': 'Otomatis',
  'danger.failure.breachDescription':
    'Lambung yang jebol langsung menimbulkan kerusakan dan isi ruang kargo tersedot ke angkasa.',
  'danger.failure.immediateEffectsLabel': 'Akibat Langsung:',
  'danger.failure.breachEffects':
    '-{hull}% integritas lambung, isi ruang kargo hilang ke angkasa',
  'danger.failure.recommendationLabel': 'Saran:',
  'danger.failure.breachRecommendation':
    'Cari perbaikan di stasiun terdekat agar kerusakan tidak makin parah',
  'danger.failure.lifeSupportName': 'Gangguan Penunjang Kehidupan',
  'danger.failure.lifeSupportType': 'Kritis',
  'danger.failure.lifeSupportDescription':
    'Sistem penunjang kehidupan mulai gagal. Protokol darurat diaktifkan.',
  'danger.failure.lifeSupportEffects': '-{lifeSupport}% penunjang kehidupan',
  'danger.failure.actionRequiredLabel': 'Perlu Tindakan Segera:',
  'danger.failure.lifeSupportAction':
    'Segera menuju stasiun terdekat untuk memperbaiki penunjang kehidupan',
  'danger.failure.riskLabel': 'Risiko:',
  'danger.failure.lifeSupportRisk':
    'Terus beroperasi tanpa perbaikan bisa memakan korban di antara awak',
  'danger.failure.continue': 'Lanjut',
  'danger.failure.acknowledge': 'Mengerti',
  'danger.negotiation.cargoDemand': '{percent}% kargo',
  'danger.negotiation.cargoDescription':
    'Perompak menuntut {percent}% kargomu sebagai upeti.',
  'danger.negotiation.creditsDescription':
    'Kargo daganganmu terlalu sedikit, jadi perompak menuntut kredit.',
  'danger.negotiation.counterCargo':
    'Bayar {percent}% kargo saja, bukan {demand}%',
  'danger.negotiation.counterCredits': 'Tuntutan kredit dikurangi ({credits})',
  'danger.negotiation.title': 'Perundingan',
  'danger.negotiation.situationHeading': 'Situasi',
  'danger.negotiation.demandLabel': 'Tuntutan Perompak:',
  'danger.negotiation.prompt':
    '“Barangkali kita bisa mencapai kesepakatan yang lebih… masuk akal?”',
  'danger.negotiation.positionHeading': 'Posisimu',
  'danger.negotiation.cargoValueLabel': 'Nilai kargo:',
  'danger.negotiation.outlawStandingLabel': 'Reputasi di Mata Kaum Kriminal:',
  'danger.negotiation.optionsHeading': 'Pilihan Percakapan',
  'danger.negotiation.counterName': 'Tawar Balik',
  'danger.negotiation.counterType': 'Tawar-menawar',
  'danger.negotiation.counterQuote':
    '“Begini, aku paham kalian juga harus cari makan, tapi itu kemahalan. Bagaimana kalau kita ambil angka yang lebih masuk akal?”',
  'danger.negotiation.sympathyChanceLabel': 'Peluang Mendapat Simpati:',
  'danger.negotiation.requiresLabel': 'Syarat:',
  'danger.negotiation.medicineName': 'Alasan Obat-obatan',
  'danger.negotiation.medicineType': 'Kemanusiaan',
  'danger.negotiation.medicineQuote':
    '“Tunggu! Aku membawa pasokan medis untuk warga sipil di sistem luar. Kalau ini tidak sampai, orang-orang akan mati.”',
  'danger.negotiation.medicineRequirement': 'Obat-obatan di ruang kargo',
  'danger.negotiation.medicineSuccess':
    'Perompak bersimpati dan membiarkanmu lewat',
  'danger.negotiation.medicineFailure':
    'Perompak tidak tergerak dan tetap menuntut upeti semula',
  'danger.negotiation.acceptName': 'Turuti Tuntutan',
  'danger.negotiation.acceptCargoQuote':
    '“Baiklah, kalian menang. Kubayar upetinya. Biarkan saja aku melanjutkan urusanku.”',
  'danger.negotiation.acceptCreditsQuote':
    '“Tidak ada muatan yang sepadan buat kalian, tapi aku bisa bayar pakai kredit…”',
  'danger.negotiation.varies': 'Bervariasi',
  'danger.negotiation.acceptOutcome':
    'Bayar {percent}% kargo, lewat dengan aman',
  'danger.negotiation.creditDemandLabel': 'Tuntutan kredit:',
  'danger.negotiation.cantPayLabel': 'Jika tidak sanggup bayar:',
  'danger.negotiation.cantPayOutcome':
    'Perompak bisa menculik penumpang atau merusak kapal',
  'danger.outcome.closeLabel': 'Tutup hasil insiden',
  'danger.outcome.title': 'Hasil Insiden',
  'danger.outcome.resultHeading': 'Hasil',
  'danger.outcome.encounterType':
    '{type, select, pirate {Hadangan Perompak} inspection {Pemeriksaan Bea Cukai} mechanical_failure {Kerusakan Mekanis} distress_call {Panggilan Darurat} other {Insiden}}',
  'danger.outcome.success': 'Berhasil',
  'danger.outcome.failure': 'Gagal',
  'danger.outcome.choiceLabel': 'Pilihanmu:',
  'danger.outcome.choice':
    '{choice, select, accept_demand {Turuti Tuntutan} acknowledge {Mengerti} bribe {Suap} call_for_help {Panggil Bantuan} cooperate {Bekerja Sama} counter_proposal {Tawar Balik} distress_call {Panggilan Darurat} dump_cargo {Buang Kargo} emergency_restart {Nyalakan Ulang Darurat} evasive {Mengelak} fight {Lawan} flee {Kabur} ignore {Abaikan} jury_rig {Perbaikan Seadanya} loot {Jarah} medicine_claim {Alasan Obat-obatan} negotiate {Berunding} respond {Jawab Panggilan} return_fire {Balas Menembak} surrender {Menyerah} other {Tidak diketahui}}',
  'danger.outcome.resolved': 'Insiden selesai.',
  'danger.outcome.consequencesHeading': 'Akibat',
  'danger.outcome.resourcesHeading': 'Kapal & Sumber Daya',
  'danger.outcome.resource':
    '{resource, select, hull {Integritas Lambung} engine {Kondisi Mesin} fuel {Bahan Bakar} lifeSupport {Penunjang Kehidupan} credits {Kredit} debt {Ditambahkan ke Utang} cargo {Kargo} days {Waktu Tertunda} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, number} hari',
  'danger.outcome.holdEmptied': 'Ruang kargo kosong',
  'danger.outcome.cargoChange': '-{percent}% kargo',
  'danger.outcome.fuelChange': '{change, number, ::+!} bahan bakar',
  'danger.outcome.percentChange': '{change, number, ::+!}%',
  'danger.outcome.moralHeading': 'Moral',
  'danger.outcome.factionHeading': 'Reputasi Faksi',
  'danger.outcome.faction':
    '{faction, select, authorities {Aparat} traders {Pedagang} outlaws {Kriminal} civilians {Warga Sipil} other {{faction}}}',
  'danger.outcome.currentStandingLabel': 'Reputasi Saat Ini:',
  'danger.outcome.effectsHeading': 'Akibat Lain',
  'danger.outcome.close': 'Tutup',
  'danger.pirate.title': 'Hadangan Perompak',
  'danger.pirate.threatHeading': 'Penilaian Ancaman',
  'danger.pirate.hullCause': 'Mereka sudah melihat lambung kapalmu yang rusak.',
  'danger.pirate.cargoDescription':
    'Perompak menuntut {percent}% kargomu sebagai upeti.',
  'danger.pirate.hullLabel': 'Lambung:',
  'danger.pirate.engineLabel': 'Mesin:',
  'danger.pirate.fuelLabel': 'Bahan bakar:',
  'danger.pirate.modifiersHeading': 'Faktor Aktif',
  'danger.pirate.optionsHeading': 'Pilihan Taktis',
  'danger.pirate.fightName': 'Lawan',
  'danger.pirate.fightType': 'Tempur',
  'danger.pirate.fightDescription':
    'Hadapi perompak dalam pertempuran langsung dengan senjata kapalmu.',
  'danger.pirate.returnFireChanceLabel': 'Peluang Balas Menembak:',
  'danger.pirate.fightSuccess':
    'Berhasil: Lambung rusak ringan (-{hull}%), perompak terusir, {rep} reputasi di mata kaum kriminal',
  'danger.pirate.fightFailure':
    'Gagal: Lambung rusak berat (-{hull}%), kehilangan isi ruang kargo dan {credits}',
  'danger.pirate.fleeDescription':
    'Coba lolos dengan manuver mengelak dan tenaga mesin.',
  'danger.pirate.evasiveChanceLabel': 'Peluang Mengelak:',
  'danger.pirate.fleeSuccess':
    'Berhasil: Lolos dengan selamat, -{fuel} bahan bakar, -{engine}% kondisi mesin',
  'danger.pirate.fleeFailure':
    'Gagal: Lambung rusak (-{hull}%), dan kamu masih dalam pertempuran',
  'danger.pirate.negotiateName': 'Berunding',
  'danger.pirate.negotiateType': 'Percakapan',
  'danger.pirate.negotiateDescription':
    'Coba selesaikan situasi ini dengan bicara dan tawar-menawar.',
  'danger.pirate.counterChanceLabel': 'Tawar Balik:',
  'danger.pirate.medicineChanceLabel': 'Alasan Obat-obatan:',
  'danger.pirate.counterCargo':
    'Berhasil: Pembayaran dikurangi ({percent}% kargo, bukan {demand}%)',
  'danger.pirate.counterCredits':
    'Berhasil: Tuntutan kredit dikurangi ({credits})',
  'danger.pirate.failureLine': 'Gagal: {text}',
  'danger.pirate.doneTalking': 'Mereka sudah tidak mau bicara.',
  'danger.pirate.surrenderName': 'Menyerah',
  'danger.pirate.surrenderCargoDescription':
    'Turuti tuntutan perompak dan bayar upetinya agar bisa lewat dengan aman.',
  'danger.pirate.surrenderCreditsDescription':
    'Kargo daganganmu terlalu sedikit. Perompak akan menuntut kredit sebagai gantinya.',
  'danger.pirate.surrenderOutcome':
    'Pasti: Bayar {percent}% kargo, lewat dengan aman',
  'danger.pirate.creditDemand': 'Tuntutan kredit: {range}',
  'danger.pirate.cantPay':
    'Jika kamu tidak sanggup bayar: perompak bisa menculik penumpang atau merusak kapal',
};
export default ID;
