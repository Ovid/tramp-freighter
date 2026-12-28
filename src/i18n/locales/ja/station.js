/** @fileoverview Japanese messages for the station menu and arrival notices. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'station.menu.undock': '出港',
  'station.menu.services': 'サービス',
  'station.menu.backToStation': 'ステーションに戻る',
  'station.menu.title': '{system}\u200bステーション',
  'station.menu.system': '星系：',
  'station.menu.distanceFromSol': '太陽系からの距離：',
  'station.menu.jobBoard': '依頼掲示板',
  'station.menu.finance': '借金',
  'station.menu.trade': '交易',
  'station.menu.refuel': '燃料補給',
  'station.menu.repairs': '修理',
  'station.menu.infoBroker': '情報屋',
  'station.menu.upgrades': 'アップグレード',
  'station.menu.cargoManifest': '積荷目録',
  'station.menu.shipStatus': '船の状態',
  'station.jobFailed.title': '依頼失敗',
  'station.jobFailed.cargoLost': '{title}――貨物が失われました。',
  'station.jobFailed.kidnapped': '{title}――乗客が海賊に連れ去られました。',
  'station.jobFailed.late':
    '{title}――期限を過ぎました（目的地は{destination}）。',
  'station.jobFailed.fee': '違約金として{fee}を支払いました。',
  'station.jobFailed.ban':
    '{station}では{days, plural, other {#日間}}依頼を受けられません。',
  'station.people.title': '人々',
  'station.arrival.fee': 'ドッキング料：{fee}。',
  'station.arrival.feeDiscount':
    'ドッキング料：{fee}（{npc}の口利きで{discount, number}%引き）。',
  'station.arrival.debt': '借金が{amount}増えました。',
  'station.arrival.gift':
    'オコンクォ神父が医薬品を{qty, plural, other {#ユニット}}くれました：「{line}」',
  'station.arrival.giftNoRoom': 'オコンクォ神父：「{line}」',
};
export default JA;
