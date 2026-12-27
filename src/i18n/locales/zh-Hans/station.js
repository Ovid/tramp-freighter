/** @fileoverview Simplified Chinese messages for the station menu and arrival notices. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'station.menu.undock': '离站',
  'station.menu.services': '服务',
  'station.menu.backToStation': '返回空间站',
  'station.menu.title': '{system}空间站',
  'station.menu.system': '星系：',
  'station.menu.distanceFromSol': '距太阳系：',
  'station.menu.jobBoard': '委托板',
  'station.menu.finance': '财务',
  'station.menu.trade': '交易',
  'station.menu.refuel': '加注燃料',
  'station.menu.repairs': '维修',
  'station.menu.infoBroker': '情报商',
  'station.menu.upgrades': '升级',
  'station.menu.cargoManifest': '货物清单',
  'station.menu.shipStatus': '飞船状态',
  'station.jobFailed.title': '委托失败',
  'station.jobFailed.cargoLost': '{title}——委托货物已丢失。',
  'station.jobFailed.kidnapped': '{title}——海盗掳走了你的乘客。',
  'station.jobFailed.late': '{title}——已超过期限（目的地：{destination}）。',
  'station.jobFailed.fee': '你支付了{fee}违约金。',
  'station.jobFailed.ban':
    '{station}在{days, plural, other {#天}}内不会再给你委托。',
  'station.people.title': '人物',
  'station.arrival.fee': '停靠费{fee}。',
  'station.arrival.feeDiscount':
    '停靠费{fee}（{npc}为你减免{discount, number}%）。',
  'station.arrival.debt': '{amount}已计入你的债务。',
  'station.arrival.gift':
    '奥孔克沃神父给了你{qty, plural, other {#单位}}药品：“{line}”',
  'station.arrival.giftNoRoom': '奥孔克沃神父：“{line}”',
};
export default ZH_HANS;
