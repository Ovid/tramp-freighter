/**
 * @fileoverview Japanese quirks and upgrades, and messages for the upgrades
 * panel.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'quirk.sticky_seal.name': '固着する貨物ハッチ',
  'quirk.sticky_seal.description':
    '主貨物ハッチが引っかかる。毎回。必ず。例外なく。',
  'quirk.sticky_seal.flavor': 'どこを蹴れば開くか、もう体が覚えている。',
  'quirk.hot_thruster.name': '過熱スラスター',
  'quirk.hot_thruster.description':
    '左舷スラスターが熱くなりやすい。燃料は余分に食うが、反応はいい。',
  'quirk.hot_thruster.flavor': '技師いわく「許容範囲内」。ぎりぎりで。',
  'quirk.sensitive_sensors.name': '敏感なセンサー',
  'quirk.sensitive_sensors.description':
    'センサーが何でも拾う。残骸も、救難ビーコンも、片っ端から。',
  'quirk.sensitive_sensors.flavor': '聞き分けられるようになった。だいたいは。',
  'quirk.cramped_quarters.name': '手狭な居住区',
  'quirk.cramped_quarters.description':
    '居住空間は……こぢんまりしている。とても。',
  'quirk.cramped_quarters.flavor': '少なくとも、誰かと分け合う必要はない。',
  'quirk.lucky_ship.name': '幸運の船',
  'quirk.lucky_ship.description': '不利な状況を何度も切り抜けてきた船。',
  'quirk.lucky_ship.flavor': '船体を叩いて、幸運を祈る。',
  'quirk.fuel_sipper.name': '低燃費',
  'quirk.fuel_sipper.description':
    '高効率のドライブコア。前の持ち主は几帳面だった。',
  'quirk.fuel_sipper.flavor': '仕様以上に動く、数少ない部分のひとつ。',
  'quirk.leaky_seals.name': '気密漏れ',
  'quirk.leaky_seals.description': '船体の気密が甘く、少しずつ劣化する。',
  'quirk.leaky_seals.flavor': '貨物室にいると、ヒューヒューと音が聞こえる。',
  'quirk.smooth_talker.name': '口達者の船',
  'quirk.smooth_talker.description':
    '前の持ち主は有名人だった。その評判のおこぼれにあずかれる。',
  'quirk.smooth_talker.flavor':
    '人はこの船を覚えている。たいていは、いい思い出として。',
  'upgrade.extended_tank.name': '増設燃料タンク',
  'upgrade.extended_tank.description': '補給の間隔を延ばす補助タンク。',
  'upgrade.extended_tank.tradeoff': 'タンクが大きいぶん、攻撃に弱くなる。',
  'upgrade.reinforced_hull.name': '強化船体装甲',
  'upgrade.reinforced_hull.description': '劣化と攻撃に備える追加装甲。',
  'upgrade.reinforced_hull.tradeoff': '追加装甲が貨物室を圧迫する。',
  'upgrade.efficient_drive.name': '高効率ドライブ',
  'upgrade.efficient_drive.description':
    'ジャンプごとの燃料消費を抑えるよう調整されたドライブコア。',
  'upgrade.efficient_drive.tradeoff': '速度より効率を優先。',
  'upgrade.expanded_hold.name': '拡張貨物室',
  'upgrade.expanded_hold.description': '貨物室の積載量を増やす。',
  'upgrade.expanded_hold.tradeoff': '船が重くなり、機動性が落ちる。',
  'upgrade.smuggler_panels.name': '密輸用隠しパネル',
  'upgrade.smuggler_panels.description': '検査官の目を逃れやすい隠し区画。',
  'upgrade.smuggler_panels.tradeoff': '見つかると、当局からの評判が下がる。',
  'upgrade.advanced_sensors.name': '高性能センサーアレイ',
  'upgrade.advanced_sensors.description':
    '長距離センサー。迫る危険も、隣の星系の相場の動きも見える。',
  'upgrade.medical_bay.name': '医務室',
  'upgrade.medical_bay.description': '生命維持の劣化を遅らせる。',
  'upgrade.medical_bay.tradeoff': '貨物室を圧迫する。',
  'upgrade.range_extender.name': 'レンジエクステンダー',
  'upgrade.range_extender.description':
    'ワームホール網の彼方、デルタ・パヴォニスへの片道ジャンプ。',
  'upgrade.range_extender.tradeoff': '使えるのは一度きり。戻ることはできない。',
  'upgrades.panel.close': 'アップグレード画面を閉じる',
  'upgrades.panel.title': 'アップグレード――{system}',
  'upgrades.panel.credits': 'クレジット：',
  'upgrades.panel.available': '購入できるアップグレード',
  'upgrades.panel.allInstalled': 'すべて装備済みです',
  'upgrades.panel.installed': '装備中のアップグレード',
  'upgrades.panel.noneInstalled': '装備中のアップグレードはありません',
  'upgrades.panel.back': 'ステーションに戻る',
  'upgrades.panel.effects': '効果：',
  'upgrades.panel.tradeoff': '代償：',
  'upgrades.panel.purchase': '購入',
  'upgrades.panel.currentCredits': '現在のクレジット：',
  'upgrades.panel.cost': '費用：',
  'upgrades.panel.afterPurchase': '購入後の残高：',
  'upgrades.panel.permanent': '⚠ 一度装備したアップグレードは取り外せません',
  'upgrades.panel.confirm': '購入を確定',
};
export default JA;
