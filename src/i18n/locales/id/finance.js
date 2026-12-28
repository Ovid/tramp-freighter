/** @fileoverview Indonesian messages for Cole’s credit line. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'finance.panel.close': 'Tutup panel keuangan',
  'finance.panel.title': 'Fasilitas Kredit Cole',
  'finance.panel.debtOverview': 'Ringkasan Utang',
  'finance.panel.outstanding': 'Sisa utang:',
  'finance.panel.withholding': 'Potongan:',
  'finance.panel.withholdingRate':
    '{percent, number}% dari laba dagang dan upah pekerjaan',
  'finance.panel.interest': 'Bunga:',
  'finance.panel.interestRate':
    '{percent, number}% setiap {period, plural, =1 {hari} other {# hari}}',
  'finance.panel.interestRateWithGoodwill':
    '{percent, number}% setiap {period, plural, =1 {hari} other {# hari}} (−{discount, number}%, kebaikan hati Cole)',
  'finance.panel.nextInterest': 'Bunga berikutnya:',
  'finance.panel.notApplicable': '–',
  'finance.panel.coleAttention': 'Sorotan Cole:',
  'finance.panel.heatLow': 'Rendah',
  'finance.panel.heatMedium': 'Sedang',
  'finance.panel.heatHigh': 'Tinggi',
  'finance.panel.heatCritical': 'Kritis',
  'finance.panel.heat': '{tier} ({heat, number}/{max, number})',
  'finance.panel.nextCheckIn': 'Tagihan berikutnya:',
  'finance.panel.checkInPaid': '{days, number} hari · sudah bayar',
  'finance.panel.checkInUnpaid': '{days, number} hari · belum bayar',
  'finance.panel.checkInAdvice':
    'Bayar berapa pun sebelum setiap tagihan. Melewatkan tagihan menaikkan sorotan Cole, dan itu menaikkan potongan serta bunga. Pembayaran yang lebih besar meredakannya lebih cepat.',
  'finance.panel.makePayment': 'Lakukan Pembayaran',
  'finance.panel.earlyRepaymentFee':
    'Pembayaran lebih awal: dikenai biaya proses {percent, number}%.',
  'finance.panel.pay': 'Bayar {amount}',
  'finance.panel.payWithFee': 'Bayar {amount} {fee}',
  'finance.panel.tierFee': '(+ biaya {fee})',
  'finance.panel.payAll': 'Lunasi ({amount})',
  'finance.panel.payAllWithFee': 'Lunasi ({amount} {fee})',
  'finance.panel.payAllFee': '+ biaya {fee}',
  'finance.panel.emergencyCredit': 'Kredit Darurat',
  'finance.panel.borrowWarning':
    'Meminjam menaikkan potongan dan menarik sorotan Cole.',
  'finance.panel.available': 'Tersedia:',
  'finance.panel.upTo': 'hingga {amount}',
  'finance.panel.borrow': 'Pinjam {amount}',
  'finance.panel.borrowed': 'Meminjam {amount} dari Cole',
  'finance.panel.paidInFull': 'Utang lunas!',
  'finance.panel.paid': 'Membayar utang sebesar {amount}',
  'finance.panel.paidWithFee':
    'Membayar utang sebesar {amount} (+ biaya {fee})',
};
export default ID;
