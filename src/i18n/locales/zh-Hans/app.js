/**
 * @fileoverview Simplified Chinese messages for the app shell, hooks, narrative, and
 * dialogue chrome.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} - Tramp Freighter Blues',
  'app.loading': '正在加载游戏……',
  'app.skipToMain': '跳至主要内容',
  'app.hudLabel': '游戏状态栏',
  'app.devAdminLabel': '开发者管理面板',
  'app.otherTab.title': '已在另一标签页打开',
  'app.otherTab.reload': '重新加载',
  'app.boot.title': '游戏加载失败',
  'app.boot.message':
    '游戏启动时发生错误。重试也许有用；如果问题一直出现，请报告下方的错误信息。',
  'app.boot.errorLabel': '错误：',
  'app.boot.retry': '重试',
  'app.scanner.collected':
    '扫描器：检测到奇异物质。样本已采集。[{count}/{total}]',
  'app.scanner.alreadyScanned': '扫描器：此空间站已扫描过。',
  'app.scanner.notFound': '扫描器：此处没有奇异物质。',
  'app.passengerMood.delay': '乘客对延误感到不满。',
  'app.passengerMood.combat': '战斗吓坏了你的乘客。',
  'app.passengerMood.lowLifeSupport': '乘客感到不适。维生系统状况不佳。',
  'app.passengerMood.happier': '乘客的心情变好了。',
  'app.passengerMood.lessHappy': '乘客的心情变差了。',
  'app.narrative.label': '剧情事件',
  'app.narrative.fuelCost': '{fuel}燃料',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed': '这段对话出了问题，已被关闭。',
  'app.dialogue.pickerFailed': '出了点问题。请重试。',
  'app.dialogue.close': '关闭对话',
  'app.dialogue.trust': '信任：{rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready {（就绪！）} tier {（{tier}）} other {（下一阶段：{stage}，需达到{threshold}）}}',
  'app.dialogue.questProgress': '任务进度',
  'app.dialogue.yourResponse': '你的回应：',
  'app.dialogue.storeCargo': '向{npc}寄存货物',
  'app.dialogue.retrieveCargo': '从{npc}处取回货物',
  'app.encounterOrchestration.failed': '这次遭遇出了问题，已被取消。',
  'app.encounterOutcome.noChangeInOdds': '进入战斗，胜算不变',
  'app.encounterOutcome.crewEscalates':
    '海盗威胁升级为{tier, select, weak {弱} moderate {中等} strong {强} other {危险}}（战斗胜算−{percent}%）',
  'app.encounterOutcome.restrictedConfiscated': '管制货物被海关没收',
  'app.encounterOutcome.hiddenConfiscated': '暗舱货物被发现并没收',
  'app.encounterOutcome.jobFailed': '委托失败，货物已失——{job}',
  'app.encounterOutcome.jobKidnapped': '委托失败，乘客被掳走——{job}',
};
export default ZH_HANS;
