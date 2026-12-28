/** @fileoverview Japanese messages for the repair panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'repair.system.hull': '船体',
  'repair.system.engine': 'エンジン',
  'repair.system.lifeSupport': '生命維持',
  'repair.panel.close': '修理画面を閉じる',
  'repair.panel.title': '修理――{system}',
  'repair.panel.errorTitle': '修理――エラー',
  'repair.panel.loadError':
    'システムデータのエラーにより、修理画面を読み込めませんでした。ゲームを再起動してください。',
  'repair.panel.back': 'ステーションに戻る',
  'repair.panel.repairFailed': '修理失敗：{reason}',
  'repair.panel.freeRepairCompleted': '無料修理完了：{message}',
  'repair.panel.freeRepairFailed': '無料修理失敗：{reason}',
  'repair.panel.patchApplied':
    '{system}に応急修理を施しました。+{days, plural, other {#日}}。',
  'repair.panel.patchFailed': '応急修理失敗：{reason}',
  'repair.panel.cannibalized':
    '他の系統の部品を流用して{system}を修理しました。',
  'repair.panel.cannibalizeFailed': '部品流用失敗：{reason}',
  'repair.panel.shipCondition': '船の状態',
  'repair.panel.hullIntegrity': '船体耐久度',
  'repair.panel.conditionLabel': '{label}：',
  'repair.panel.fullyRepaired': '修理の必要なし',
  'repair.panel.repairFull': '全回復（{cost}）',
  'repair.panel.repairAmount': '+{amount}%（{cost}）',
  'repair.panel.repairOptions': '修理メニュー',
  'repair.panel.repairAll': 'すべて全回復（{cost}）',
  'repair.panel.emergencyPatch': '応急修理',
  'repair.panel.emergencyWarning':
    '航行できる最低限の状態まで、その場しのぎの修理をします。1系統につき{days, plural, other {#日}}かかります。{passengers, select, yes {遅れると乗客の機嫌が悪くなり、運賃が下がります。} other {}}',
  'repair.panel.patchButton':
    '{system}を応急修理（+{days, plural, other {#日}}）',
  'repair.panel.cannibalizeHeading': '部品の流用',
  'repair.panel.cannibalizeWarning':
    '他の系統から部品を外して使います。50%の無駄が出ます（コスト1.5倍）。',
  'repair.panel.cannibalizeTarget': '{system}を修理（{current}% → {target}%）',
  'repair.panel.cannibalizeNeed': '流用元から{required}%が必要：',
  'repair.panel.donor': '{system}（{condition}%、最大{max}%）',
  'repair.panel.donorLabel': '{system}から流用',
  'repair.panel.cannibalizeButton': '流用する（{allocated}/{required}%）',
  'repair.panel.npcDiscountHeading': 'NPC割引を適用中',
  'repair.panel.npcDiscount': '{npc}の厚意で、修理が{percent}引きになります。',
  'repair.panel.discountIncluded': '上記の修理価格はすべて割引後の金額です。',
  'repair.panel.freeRepair': '無料修理',
  'repair.panel.tier.family': '「家族」：',
  'repair.panel.tier.trusted': '「信頼」：',
  'repair.panel.tierLimit': '船体損傷を最大{percent}%分修理',
  'repair.panel.tierLimitPerVisit':
    '船体損傷を最大{percent}%分修理（訪問ごとに1回）',
  'repair.panel.oncePerVisit': '訪問ごとに1回まで',
  'repair.panel.willRepair': '修理量：船体損傷{percent}',
  'repair.panel.noDamage': '修理する船体損傷はありません',
  'repair.panel.getFreeRepair': '無料修理を受ける',
  'repair.panel.requirementsHeading': '無料修理の条件',
  'repair.panel.requirementsNotMet': '条件を満たしていません',
  'repair.panel.tierRequirements': '必要な関係：',
  'repair.panel.noNpcs':
    'このステーションには、無料修理をしてくれるNPCがいません。',
};
export default JA;
