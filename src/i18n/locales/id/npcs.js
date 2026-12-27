/** @fileoverview Indonesian NPC names, roles, stations, and tips. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'npc.nameWithRole': '{name} ({role})',
  'npc.chen_barnards.name': 'Wei Chen',
  'npc.chen_barnards.role': 'Pekerja Dermaga',
  'npc.chen_barnards.station': 'Stasiun Bor 7',
  'npc.chen_barnards.tip.0':
    'Kargo berat suka bergeser di jalan. Ikat yang kencang.',
  'npc.chen_barnards.tip.1':
    'Biaya labuh beda-beda tiap stasiun. Sol sama Alpha Centauri paling mahal.',
  'npc.chen_barnards.tip.2':
    'Ada kapten yang suka menjejalkan muatan. Bukan ide bagus di jalur yang ganas.',
  'npc.cole_sol.name': 'Marcus Cole',
  'npc.cole_sol.role': 'Rentenir',
  'npc.cole_sol.station': 'Pusat Sol',
  'npc.cole_sol.tip.0': 'Utang beranak pinak. Bayar lebih awal selagi bisa.',
  'npc.cole_sol.tip.1':
    'Kredit adalah alat. Gunakan dengan bijak, bukan karena putus asa.',
  'npc.cole_sol.tip.2':
    'Sebagian pedagang memakai utang untuk muatan yang lebih besar. Berisiko, tetapi ampuh.',
  'npc.okonkwo_ross154.name': 'Pastor Okonkwo',
  'npc.okonkwo_ross154.role': 'Rohaniwan',
  'npc.okonkwo_ross154.station': 'Pusat Medis Ross 154',
  'npc.okonkwo_ross154.tip.0':
    'Stasiun-stasiun di perbatasan membayar obat-obatan lebih mahal daripada yang {register, select, tu {kamu} other {Anda}} kira. Belas kasih dan perniagaan tidak selalu bertentangan.',
  'npc.okonkwo_ross154.tip.1':
    'Banyak pedagang mengabaikan gandum karena dianggap tidak menguntungkan. Padahal para penambang yang lapar di sistem luar akan membayar berapa pun yang perlu.',
  'npc.okonkwo_ross154.tip.2':
    'Jika {register, select, tu {kamu} other {Anda}} terpaksa membawa barang yang dibatasi, ketahuilah bahwa aparat tidak terlalu awas di luar sistem-sistem pusat.',
  'npc.whisper_sirius.name': 'Whisper',
  'npc.whisper_sirius.role': 'Makelar Informasi',
  'npc.whisper_sirius.station': 'Bursa Sirius',
  'npc.whisper_sirius.tip.0':
    'Pekan ini Procyon membeli bijih logam dengan harga tinggi.',
  'npc.whisper_sirius.tip.1':
    'Hindari Tau Ceti. Pemeriksaan di sana naik 300%.',
  'npc.whisper_sirius.tip.2':
    'Ada yang mencari elektronik di Ross 154. Pembeli besar.',
  'npc.vasquez_epsilon.name': 'Kapten Vasquez',
  'npc.vasquez_epsilon.role': 'Pensiunan Pedagang',
  'npc.vasquez_epsilon.station': 'Simpul Eridani',
  'npc.vasquez_epsilon.tip.0':
    'Bintang Barnard selalu butuh bijih logam. Namanya juga stasiun tambang.',
  'npc.vasquez_epsilon.tip.1':
    'Beli obat-obatan di Sol, jual di Sirius. Orang kaya semua. Tapi awas bea cukai: di sana barang itu dibatasi.',
  'npc.vasquez_epsilon.tip.2':
    'Jalur Procyon itu menguntungkan, asal kamu sanggup beli bahan bakarnya.',
  'npc.kim_tau_ceti.name': 'Dr. Sarah Kim',
  'npc.kim_tau_ceti.role': 'Administrator Stasiun',
  'npc.kim_tau_ceti.station': 'Stasiun Tau Ceti',
  'npc.kim_tau_ceti.tip.0':
    'Bea cukai di sini ketat. Pastikan manifes kargo {register, select, tu {kamu} other {Anda}} akurat.',
  'npc.kim_tau_ceti.tip.1':
    'Harga obat-obatan di Ross 154 stabil. Cocok untuk perencanaan.',
  'npc.kim_tau_ceti.tip.2':
    'Efisiensi bahan bakar penting di rute panjang. Tingkatkan mesin {register, select, tu {kamu} other {Anda}}.',
  'npc.rodriguez_procyon.name': '“Rusty” Rodriguez',
  'npc.rodriguez_procyon.role': 'Mekanik',
  'npc.rodriguez_procyon.station': 'Depo Procyon',
  'npc.rodriguez_procyon.tip.0':
    'Jangan biarkan lambung turun di bawah 50%. Lewat dari situ, ongkos perbaikannya mahal.',
  'npc.rodriguez_procyon.tip.1':
    'Mesin itu pasti aus. Sisihkan uang buat perawatan.',
  'npc.rodriguez_procyon.tip.2':
    'Penunjang kehidupan itu urusan hidup mati. Jangan pernah tunda perbaikannya.',
  'npc.osman_luyten.name': 'Zara Osman',
  'npc.osman_luyten.role': 'Pedagang',
  'npc.osman_luyten.station': 'Pos Luyten',
  'npc.osman_luyten.tip.0':
    'Beli murah di stasiun tambang, jual mahal di sistem kaya.',
  'npc.osman_luyten.tip.1':
    'Untung paling tebal ada di elektronik, kalau modalmu cukup. Tapi nggak di semua tempat legal, lho.',
  'npc.osman_luyten.tip.2':
    'Pantau peristiwa ekonomi. Harga bisa jungkir balik gara-gara itu.',
  'npc.kowalski_alpha_centauri.name': 'Kepala Stasiun Kowalski',
  'npc.kowalski_alpha_centauri.role': 'Kepala Stasiun',
  'npc.kowalski_alpha_centauri.station': 'Stasiun Centauri',
  'npc.kowalski_alpha_centauri.tip.0':
    'Alpha Centauri itu simpul perdagangan. Cocok untuk jual beli hampir semua barang.',
  'npc.kowalski_alpha_centauri.tip.1':
    'Lalu lintas di sini ramai. Harganya bersaing.',
  'npc.kowalski_alpha_centauri.tip.2':
    'Rawat kapal {register, select, tu {kamu} other {Anda}} baik-baik. Di sini ada standar.',
  'npc.liu_wolf359.name': '“Lucky” Liu',
  'npc.liu_wolf359.role': 'Penjudi',
  'npc.liu_wolf359.station': 'Stasiun Wolf 359',
  'npc.liu_wolf359.tip.0':
    'Kadang kita harus berani ambil risiko. Taruhan besar, hasil besar.',
  'npc.liu_wolf359.tip.1':
    'Aku dengar ada kiriman kargo dengan taruhan tinggi. Tertarik?',
  'npc.liu_wolf359.tip.2':
    'Jangan main aman terus. Keberuntungan memihak yang berani.',
  'npc.tanaka_barnards.name': 'Yuki Tanaka',
  'npc.tanaka_barnards.role': 'Insinyur',
  'npc.tanaka_barnards.station': 'Stasiun Bor 7',
  'npc.tanaka_barnards.tip.0':
    'Penggerak kapal {register, select, tu {kamu} other {Anda}} bekerja lebih efisien saat integritas lambung tinggi. Kapal yang rusak memboroskan bahan bakar untuk mengimbangi hambatan struktural.',
  'npc.tanaka_barnards.tip.1':
    'Jaringan lubang cacing punya pola. Sebagian rute lebih sepi, artinya perompak lebih sedikit, tetapi pilihan penyelamatan juga lebih sedikit.',
  'npc.tanaka_barnards.tip.2':
    'Suku cadang murah di sistem-sistem pusat, tempat pembuatannya. Makin jauh ke luar, makin mahal.',
  'npc.yumi_delta_pavonis.name': 'Yumi Tanaka',
  'npc.yumi_delta_pavonis.role': 'Direktur Koloni',
  'npc.yumi_delta_pavonis.station': 'Koloni Delta Pavonis',
  'npc.yumi_delta_pavonis.tip.0':
    'Kredit penutupnya sudah lewat. Serius, nggak ada lagi yang bisa dikerjakan di sini.',
};
export default ID;
