/** @fileoverview Indonesian messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'shipLoss.rescued.title': 'Diselamatkan',
  'shipLoss.died.title': 'Hilang bersama kapal',
  'shipLoss.system':
    '{system, select, hull {Lambung kapal jebol.} engine {Mesin kapal mati total.} other {Penunjang kehidupan mati total.}}',
  'shipLoss.cause.jump': 'Kapal hilang dalam lompatan ke {system}.',
  'shipLoss.cause.fleePirates':
    'Kapal hilang saat kabur dari perompak di {system}.',
  'shipLoss.cause.fightPirates':
    'Kapal hilang saat melawan perompak di {system}.',
  'shipLoss.cause.fleeCustoms':
    'Kapal hilang saat kabur dari bea cukai di {system}.',
  'shipLoss.rescued.tow':
    'Tim penyelamat menderek kapalmu. Marcus Cole membayar mereka, dan dia ingin uangnya kembali.',
  'shipLoss.bill.title': 'Harga yang Harus Dibayar',
  'shipLoss.bill.cargo': 'Kargo hilang:',
  'shipLoss.bill.cargoItem': '{qty, number} × {good}',
  'shipLoss.bill.jobs': 'Pekerjaan gagal:',
  'shipLoss.bill.credits': 'Kredit hilang:',
  'shipLoss.bill.fine': 'Denda ditambahkan ke utang:',
  'shipLoss.bill.time': 'Waktu terbuang:',
  'shipLoss.bill.interest': 'Bunga bertambah:',
  'shipLoss.bill.tow': 'Biaya derek:',
  'shipLoss.bill.stake': 'Pinjaman untuk memulai lagi:',
  'shipLoss.bill.debt': 'Utangmu kepada Cole sekarang:',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': 'Diperbaiki seadanya hingga {percent, number}%:',
  'shipLoss.bill.missedCheckIn': 'Kamu melewatkan tagihan Cole.',
  'shipLoss.bill.favorLapsed': 'Kamu tidak menjawab permintaan Cole.',
  'shipLoss.bill.favorOffered': 'Cole punya permintaan untukmu.',
  'shipLoss.bill.defaulted':
    'Kamu tidak melunasi pinjamanmu tepat waktu. Pemberi pinjaman: {npc}.',
  'shipLoss.died.ship': 'Kapal:',
  'shipLoss.died.captain': 'Kapten:',
  'shipLoss.died.system': 'Sistem:',
};
export default ID;
