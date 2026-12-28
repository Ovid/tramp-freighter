/** @fileoverview Indonesian messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'trade.panel.close': 'Tutup panel jual beli',
  'trade.panel.title': 'Jual Beli: {system}',
  'trade.panel.eventName': '{name}: ',
  'trade.panel.eventDetail': '{description} ({timeLeft})',
  'trade.panel.marketGoods': 'Barang di Pasar',
  'trade.panel.restricted': 'DIBATASI',
  'trade.panel.restrictedLabel': 'Dibatasi: {tooltip}',
  'trade.panel.restrictedTooltip':
    'Diatur ketat di zona ini. Ada risiko denda dan penyitaan saat pemeriksaan bea cukai. Penadah di sini membayar lebih kalau kaum kriminal mengenalmu, tetapi itu tidak luput dari perhatian aparat.',
  'trade.panel.dismissHint': 'Tutup penjelasan barang yang dibatasi',
  'trade.panel.gotIt': 'Mengerti',
  'trade.panel.buy': 'Beli {count}',
  'trade.panel.buyMax': 'Beli Maks',
  'trade.panel.yourCargo': 'Kargomu',
  'trade.panel.remaining': '(sisa ruang {remaining})',
  'trade.panel.importBonus':
    '{npc} membayar +{percent, number}% untuk barang impor',
  'trade.panel.jobCargo': 'Kargo Pekerjaan',
  'trade.panel.sell': 'Jual {count}',
  'trade.panel.sellAll': 'Jual Semua ({count})',
  'trade.panel.fence': 'Jual Gelap {count}',
  'trade.panel.fenceAll': 'Jual Gelap Semua ({count})',
  'trade.panel.moveToHidden': 'Sembunyikan',
  'trade.panel.moveToRegular': 'Kembalikan',
  'trade.panel.hiddenCargo': 'Kargo Tersembunyi',
  'trade.panel.show': 'Tampilkan',
  'trade.panel.hide': 'Tutup',
  'trade.panel.hiddenCapacity': 'Kapasitas Tersembunyi:',
  'trade.panel.noHiddenCargo': 'Tidak ada kargo tersembunyi',
  'trade.stack.details':
    'Jml: {qty} | Harga beli: {price}/unit di {system} ({age})',
  'trade.stack.unknownSystem': 'Sistem Tidak Dikenal',
  'trade.profit.noMarket': 'Tidak ada pasar untuk barang ini',
  'trade.profit.gain': 'Harga jual: {price}/unit | Untung: +{margin}/unit',
  'trade.profit.gainPercent':
    'Harga jual: {price}/unit | Untung: +{margin}/unit (+{percent, number}%)',
  'trade.profit.loss':
    'Harga jual: {price}/unit | Rugi: -{loss}/unit ({percent, number}%)',
  'trade.profit.breakEven': 'Harga jual: {price}/unit | Balik modal',
  'trade.feedback.saleWithheld':
    'Hasil penjualan: {revenue} · Potongan Cole: -{withheld} · Kamu menerima: {receives} (tidak mengurangi utangmu)',
  'trade.feedback.fenced':
    'Terjual ke penadah seharga {revenue}{authority, plural, =0 {} other { · −# Aparat}}{cut, plural, =0 {} other { · Potongan Cole: -{withheld} · Kamu menerima: {receives} (tidak mengurangi utangmu)}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} other { · −# Aparat}}',
  'trade.fence.buttonLabel':
    '{label} ke penadah seharga {credits}{authority, plural, =0 {} other {, reputasi di mata aparat turun #}}',
};
export default ID;
