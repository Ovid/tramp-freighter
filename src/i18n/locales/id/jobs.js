/** @fileoverview Indonesian messages for the job board and job completion. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'jobs.board.close': 'Tutup papan pekerjaan',
  'jobs.board.title': 'Papan Pekerjaan',
  'jobs.board.accepted': 'Diterima: {title}',
  'jobs.board.priority': 'PRIORITAS',
  'jobs.board.passengerType':
    '{type, select, refugee {Pengungsi} business {Pebisnis} wealthy {Orang Kaya} scientist {Ilmuwan} family {Keluarga} other {{type}}}',
  'jobs.board.passengerLine': '“{line}”',
  'jobs.board.spaceRequired': 'Ruang yang Dibutuhkan: {count, number} unit',
  'jobs.board.cargo': 'Kargo: {quantity} {good}',
  'jobs.board.deliver': 'Antar: {quantity} {good}',
  'jobs.board.discreet': 'Pengiriman Rahasia',
  'jobs.board.deadline': 'Tenggat: {count, number} hari',
  'jobs.board.pays': 'Upah: {credits}',
  'jobs.board.saturatedTitle':
    'Pengangkut di rute ini sedang banyak, upah berkurang',
  'jobs.board.saturatedLabel':
    'Upah berkurang: pengangkut di rute ini sedang banyak',
  'jobs.board.onTimeBonus': '+{percent}% jika tiba tepat waktu',
  'jobs.board.failureCost':
    'Jika lewat tenggat atau ditinggalkan: denda {fee}, tidak ada pekerjaan di sini selama {days, number} hari.',
  'jobs.board.accept': 'Terima',
  'jobs.board.banned':
    'Kepala stasiun masih ingat kontrak yang tidak kamu selesaikan. Tidak ada pekerjaan untukmu di sini selama {days, number} hari lagi.',
  'jobs.board.empty': 'Tidak ada kontrak. Cek lagi besok.',
  'jobs.board.back': 'Kembali ke Stasiun',
  'jobs.route.direct': '1 lompatan, langsung',
  'jobs.route.multi': '{hops, number} lompatan, sekitar {days} hari perjalanan',
  'jobs.feasibility.impossible': 'Tenggat hampir mustahil dikejar',
  'jobs.feasibility.tight': 'Tenggat mepet',
  'jobs.complete.title': 'Pekerjaan Selesai!',
  'jobs.complete.disembarks': '{name} turun dari kapal.',
  'jobs.complete.satisfaction': 'Kepuasan: {value}% ({label})',
  'jobs.complete.satisfaction.verySatisfied': 'Sangat Puas',
  'jobs.complete.satisfaction.satisfied': 'Puas',
  'jobs.complete.satisfaction.neutral': 'Biasa Saja',
  'jobs.complete.satisfaction.dissatisfied': 'Tidak Puas',
  'jobs.complete.satisfaction.veryDissatisfied': 'Sangat Tidak Puas',
  'jobs.complete.payment': 'Pembayaran:',
  'jobs.complete.unpaid': 'Tidak dibayar. Reputasi di mata Cole +{rep}',
  'jobs.complete.fareCut': 'Ongkos dipotong karena penumpang tidak puas',
  'jobs.complete.onTimeBonus': 'Termasuk bonus tepat waktu',
  'jobs.complete.coleCut':
    'Potongan Cole: -{amount} (tidak mengurangi utangmu)',
  'jobs.complete.youReceive': 'Kamu menerima: {amount}',
  'jobs.complete.collect': 'Ambil Pembayaran',
};
export default ID;
