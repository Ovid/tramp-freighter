/**
 * @fileoverview Japanese messages for the app shell, hooks, narrative, and
 * dialogue chrome.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} - Tramp Freighter Blues',
  'app.loading': '読み込み中……',
  'app.skipToMain': 'メインコンテンツへ移動',
  'app.hudLabel': 'ゲームのHUD',
  'app.devAdminLabel': '開発者用管理パネル',
  'app.otherTab.title': '別のタブでゲームを開いています',
  'app.otherTab.reload': '再読み込み',
  'app.boot.title': 'ゲームを読み込めませんでした',
  'app.boot.message':
    '起動中にエラーが発生しました。再試行で直ることがあります。何度も起きる場合は、下のエラーをご報告ください。',
  'app.boot.errorLabel': 'エラー：',
  'app.boot.retry': '再試行',
  'app.scanner.collected':
    'スキャナー：エキゾチック物質を検出。サンプルを採取しました。[{count}/{total}]',
  'app.scanner.alreadyScanned':
    'スキャナー：このステーションはスキャン済みです。',
  'app.scanner.notFound': 'スキャナー：エキゾチック物質はありません。',
  'app.passengerMood.delay': '乗客は遅れに不満を抱いています。',
  'app.passengerMood.combat': '乗客は戦闘におびえています。',
  'app.passengerMood.lowLifeSupport':
    '生命維持の低下で、乗客は不快な思いをしています。',
  'app.passengerMood.happier': '乗客の機嫌がよくなりました。',
  'app.passengerMood.lessHappy': '乗客の機嫌が悪くなりました。',
  'app.narrative.label': '物語イベント',
  'app.narrative.fuelCost': '燃料{fuel}',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed': '会話中に問題が発生したため、会話を終了しました。',
  'app.dialogue.pickerFailed': '問題が発生しました。もう一度お試しください。',
  'app.dialogue.close': '会話を終える',
  'app.dialogue.trust': '信頼度：{rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready {（準備完了！）} tier {（{tier}）} other {（次：{stage}、{threshold}で解放）}}',
  'app.dialogue.questProgress': 'クエストの進行度',
  'app.dialogue.yourResponse': '返答：',
  'app.dialogue.storeCargo': '{npc}に積荷を預ける',
  'app.dialogue.retrieveCargo': '{npc}から積荷を引き取る',
  'app.encounterOrchestration.failed':
    '遭遇中に問題が発生したため、遭遇を終了しました。',
  'app.encounterOutcome.noChangeInOdds': '戦闘に突入、勝率は変化なし',
  'app.encounterOutcome.crewEscalates':
    '敵の脅威度が「{tier, select, weak {弱い} moderate {中程度} strong {強い} other {危険}}」に上昇（戦闘の勝率−{percent}%）',
  'app.encounterOutcome.restrictedConfiscated': '税関が規制品を没収',
  'app.encounterOutcome.hiddenConfiscated': '隠し貨物が発見され、没収',
  'app.encounterOutcome.jobFailed': '依頼失敗、貨物を喪失――{job}',
  'app.encounterOutcome.jobKidnapped': '依頼失敗、乗客が連れ去られた――{job}',
};
export default JA;
