/**
 * @fileoverview Japanese messages for trading, ship, repair, and navigation
 * results.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'game.trade.invalidQuantity': '数量は1以上の整数にしてください',
  'game.trade.noMarketPrice': 'この商品には市場価格がありません',
  'game.trade.insufficientCredits': 'クレジットが足りません',
  'game.trade.noCargoSpace': '貨物室の空きが足りません',
  'game.trade.invalidStack': '無効な積荷です',
  'game.trade.jobCargo': '依頼の貨物は売れません',
  'game.trade.notEnoughInStack': '積荷の数量が足りません',
  'game.trade.noFence': 'これを買う故買屋はここにはいません',
  'game.ship.refuel.notPositive': '補給量は1以上にしてください',
  'game.ship.refuel.beyondCapacity': '燃料容量{max}を超えて補給できません',
  'game.ship.refuel.insufficientCredits': '補給するクレジットが足りません',
  'game.ship.repair.invalidSystem': '無効な系統です',
  'game.ship.repair.notPositive': '修理量は1以上にしてください',
  'game.ship.repair.atMax': 'この系統はすでに万全です',
  'game.ship.repair.insufficientCredits': '修理するクレジットが足りません',
  'game.ship.repair.exceedsMax': '修理量が上限を超えます',
  'game.ship.repair.allAtMax': 'すべての系統がすでに万全です',
  'game.ship.repair.insufficientCreditsAll': '全回復するクレジットが足りません',
  'game.ship.repair.notCritical':
    '{system, select, hull {船体} engine {エンジン} other {生命維持}}は危険な状態ではありません',
  'game.ship.repair.canAffordStandard':
    '通常の修理を払えるクレジットがあります',
  'game.ship.repair.donateOnce': '流用は1系統につき1回だけです',
  'game.ship.repair.invalidDonor': '無効な流用元です',
  'game.ship.repair.donateToItself':
    '{system, select, hull {船体} engine {エンジン} other {生命維持}}を同じ系統の修理には流用できません',
  'game.ship.repair.donationNotPositive': '流用量は1以上にしてください',
  'game.ship.repair.donorCritical':
    '{system, select, hull {船体} engine {エンジン} other {生命維持}}は危険な状態のため、流用できません',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {船体} engine {エンジン} other {生命維持}}が安全な最低限の状態を下回ります',
  'game.ship.repair.donationShort':
    '流用量の合計（{donated}）が足りません。{required}以上必要です',
  'game.ship.repair.requiresTrusted':
    '「信頼」以上の関係が必要です（現在：{tier}）',
  'game.ship.repair.freeUsed': '無料修理は訪問ごとに1回だけです',
  'game.ship.repair.invalidHullPercent': '無効な船体損傷の割合です',
  'game.ship.repair.noHullDamage': '修理する船体損傷はありません',
  'game.ship.repair.freeRepaired': '船体損傷を{percent}%修理しました',
  'game.ship.quirk.unknown': '不明な癖です',
  'game.ship.quirk.alreadyInstalled': 'この癖はすでにあります',
  'game.ship.quirk.notInstalled': 'この癖はありません',
  'game.ship.upgrade.unknown': '不明なアップグレードです',
  'game.ship.upgrade.alreadyInstalled':
    'このアップグレードはすでに装備しています',
  'game.ship.upgrade.notInstalled': 'このアップグレードは装備していません',
  'game.ship.upgrade.installed': '装備済み',
  'game.ship.warning.hull': 'ジャンプ中に貨物を失う恐れあり',
  'game.ship.warning.engine': 'ジャンプ失敗の恐れあり。早急な修理を推奨',
  'game.ship.warning.lifeSupport': '危険な状態。至急修理が必要',
  'game.ship.cargo.notEnoughInCargo': '積荷の数量が足りません',
  'game.ship.cargo.noHiddenSpace': '隠し区画の空きが足りません',
  'game.ship.cargo.notEnoughInHidden': '隠し貨物の数量が足りません',
  'game.ship.cargo.noRegularSpace': '貨物室の空きが足りません',
  'game.ship.cargo.abandonMission': '代わりに依頼を放棄してください',
  'game.nav.alreadyJumping': 'すでにジャンプ中です',
  'game.unexpectedError':
    '問題が発生しました。動作がおかしい場合は、ページを再読み込みしてください。',
  'game.nav.encounterBeforeJump': 'ジャンプの前に、遭遇を終わらせてください',
  'game.nav.encounterBeforeDock': 'ドッキングの前に、遭遇を終わらせてください',
  'game.nav.notDocked': '先にステーションにドッキングしてください',
  'game.nav.noStation': 'ここにはステーションがありません',
  'game.nav.noConnection':
    'この星系へのワームホール接続がありません。先に、つながっている星系へジャンプしてください。',
  'game.nav.invalidSystem': '無効な星系IDです',
  'game.nav.insufficientFuel':
    'このジャンプには燃料が足りません。ステーションで補給してください。',
  'game.nav.criticalSystem':
    '{system, select, hull {船体} engine {エンジン} other {生命維持}}（{value}%）',
  'game.nav.criticalDamage': '危険な状態：{systems}。出発前に修理が必要です。',
  'game.nav.starKind':
    '{kind, select, mainSequence {主系列星} redDwarf {赤色矮星} whiteDwarf {白色矮星} brownDwarf {褐色矮星} other {恒星}}',
  'game.ship.failure.notAChoice': '「{choice}」はここでは選べません',
  'game.ship.failure.luckDidNotUndo': '幸運はこの故障を打ち消しませんでした',
  'game.ship.failure.callForHelpCredits': '救助を呼ぶクレジットが足りません',
  'game.ship.failure.hullBreach':
    '船体に亀裂発生！　緊急隔壁は閉鎖しましたが、貨物室の空気が宇宙に噴き出しました。',
  'game.ship.failure.restartSuccess':
    '緊急再始動に成功！　エンジンは再び動き出しましたが、状態は悪化しました。',
  'game.ship.failure.restartFailed':
    '緊急再始動に失敗。エンジンの状態は悪化し、立ち往生したままです。',
  'game.ship.failure.callForHelp':
    '救助船が到着し、エンジンを修理しました。料金を請求され、日数も失いました。',
  'game.ship.failure.juryRigSuccess':
    '間に合わせの修理に成功！　その場しのぎの処置で、エンジンが再び動き出しました。',
  'game.ship.failure.juryRigFailed':
    '間に合わせの修理に失敗。エンジンの状態は悪化し、立ち往生したままです。',
  'game.ship.failure.lifeSupport':
    '生命維持に異常発生！　予備系統が作動しましたが、全体の状態は悪化しました。',
  'game.ship.effect.fuelConsumption':
    '燃料消費：{value, number, ::sign-except-zero}%',
  'game.ship.effect.hullDegradation':
    '船体の劣化：{value, number, ::sign-except-zero}%',
  'game.ship.effect.lifeSupportDrain':
    '生命維持の劣化：{value, number, ::sign-except-zero}%',
  'game.ship.effect.npcRepGain':
    '評判の上昇量：{value, number, ::sign-except-zero}%',
  'game.ship.effect.fuelCapacity':
    '燃料容量：{value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    '貨物容量：{value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    '隠し区画の容量：{value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility': '隣接星系の経済イベントが見える',
  'game.ship.effect.evasiveChance':
    '海賊や税関を振り切る確率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.distressChance':
    '救難信号の発生率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.combatHullDamage':
    '戦闘での船体損傷：{value, number, ::sign-except-zero}%',
  'game.ship.effect.luckyNegate':
    '戦闘の失敗や故障を帳消しにする確率：{value, number, ::sign-except-zero}%（カルマで変動）',
  'game.ship.effect.pirateEncounterChance':
    '海賊との遭遇率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.salvageChance':
    '残骸の発見率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.hiddenCargoDiscovery':
    '隠し貨物の発見率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.dumpCargoFuel':
    '「貨物投棄」の消費燃料：{value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title}（{costs}）',
  'game.ship.failedJob.factionRep':
    '{faction, select, authorities {当局} traders {交易商} outlaws {無法者} civilians {民間人} other {{faction}}}からの評判{change, number, ::sign-except-zero}',
  'game.ship.failedJob.coleRep':
    'コールからの評判{change, number, ::sign-except-zero}',
  'game.ship.failedJob.heat': '警戒度{change, number, ::sign-except-zero}',
  'game.ship.eventTimeLeft': '{days, plural, =0 {最終日} other {残り#日}}',
  'game.ship.date': '{year}-{month}-{day}',
};
export default JA;
