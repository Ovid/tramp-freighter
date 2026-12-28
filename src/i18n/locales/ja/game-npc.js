/**
 * @fileoverview Japanese messages for missions, quests, NPCs, debt, and
 * negotiation.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'game.mission.maxActiveWithTanaka':
    '進行中の依頼が上限に達しています（田中ユキの研究も1件に数えます）。',
  'game.mission.maxActive': '進行中の依頼が上限に達しています。',
  'game.mission.alreadyActive': 'この依頼はすでに受けています。',
  'game.mission.notOnBoard': 'その依頼はもう掲示板にありません。',
  'game.mission.noRoomForPassenger':
    'この乗客を乗せる貨物室の空きが足りません（必要{need}、空き{available}）。',
  'game.mission.noRoomForCargo':
    '依頼の貨物を積む空きが足りません（必要{need}、空き{available}）。',
  'game.mission.notAtPassengerDestination':
    'ここは乗客の目的地ではありません。',
  'game.mission.unknownType': '不明な種類の依頼です。',
  'game.mission.notAtDestination': 'ここは依頼の目的地ではありません。',
  'game.mission.cargoMissing': '依頼の貨物が貨物室にありません。',
  'game.mission.notEnoughCargo':
    '積荷の{good, select, grain {穀物} ore {鉱石} tritium {トリチウム} parts {部品} medicine {医薬品} electronics {電子機器} other {{good}}}が足りません。',
  'game.mission.notFound': '進行中の依頼に見つかりません。',
  'game.mission.notAbandonable': 'この依頼は放棄できません。',
  'game.mission.cole.cole_courier.offer':
    '{register, select, tu {「小さな荷物だ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私の言う場所へ運ぶ。封をしたまま届ける。中身は気にしない。それだけだ」} other {「小さな荷物です{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私の言う場所へ運ぶ。封をしたまま届ける。中身は気にしない。それだけです」}}',
  'game.mission.cole.cole_passenger.offer':
    '{register, select, tu {「友人を一人、乗せてもらいたい{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。彼は静けさを好む。私もだ」} other {「友人を一人、乗せていただきます{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。彼は静けさを好みます。私もです」}}',
  'game.mission.cole.cole_intimidation.offer':
    '{register, select, tu {「運ぶものはない{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私の言う場所にドッキングするだけだ。誰の差し金か、向こうには分かる」} other {「運ぶものはありません{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私の言う場所にドッキングするだけです。誰の差し金か、向こうには分かります」}}',
  'game.mission.cole.accept': '引き受ける。',
  'game.mission.cole.decline': '今回はやめておく。',
  'game.mission.cole.declineCost': '警戒度+{heat} · コールからの評判−{rep}',
  'game.mission.cole.destination':
    '目的地：{system}。{days, plural, other {#日}}。',
  'game.mission.cole.mandatory':
    '{register, select, tu {「これは頼みではない」} other {「これはお願いではありません」}}',
  'game.quest.notFound': 'クエストが見つかりません',
  'game.quest.alreadyComplete': 'クエストはすでに完了しています',
  'game.quest.cannotAdvance':
    '「{quest}」は、まだ段階{stage}から進められません',
  'game.quest.invalidStage': '無効な段階です',
  'game.quest.rewardsClaimed': '報酬は受け取り済みです',
  'game.quest.objectivesIncomplete': '目標が未達成です',
  'game.quest.notEligible': '条件を満たしていません',
  'game.quest.tanaka.title': '田中：{stage}',
  'game.quest.tanaka.pavonisRun': 'パヴォニスへの航海',
  'game.quest.tanaka.stageUnknown': '不明',
  'game.quest.tanaka.talkTo': '{system}で田中と話す',
  'game.quest.tanaka.returnTo': '{system}の田中のもとへ戻る',
  'game.quest.tanaka.jumps': 'ジャンプ{done}/{needed}',
  'game.quest.tanaka.samples': 'サンプル{done}/{needed}',
  'game.quest.tanaka.deliverTo': '{system}へ届ける',
  'game.quest.tanaka.repairEngine': 'エンジンを{value, number}%まで修理',
  'game.quest.tanaka.repairHull': '船体を{value, number}%まで修理',
  'game.quest.tanaka.payDebt': 'コールへの借金を完済する',
  'game.quest.tanaka.earn': '{amount}を用意する',
  'game.quest.tanaka.raiseTrust': '田中の信頼を{value}まで上げる',
  'game.debt.aboveMaxDraw': '借入上限を超えています',
  'game.debt.belowMinDraw': '借入下限に足りません',
  'game.debt.invalidDraw': '無効な借入額です',
  'game.debt.noDebt': '借金はありません',
  'game.debt.invalidPayment': '無効な返済額です',
  'game.debt.insufficientCredits': 'クレジットが足りません',
  'game.debt.cannotAffordFee': '返済額と手数料を払うクレジットが足りません',
  'game.debt.noFavorPending': 'コールからの頼み事はありません。',
  'game.debt.favorAtDestination':
    'コールの仕事は、その目的地では始められません。',
  'game.broker.systemNotFound': '星系が見つかりません',
  'game.broker.pricesCurrent': 'この星系の価格はすでに最新です',
  'game.broker.cannotAffordRumor': '噂を買うクレジットが足りません',
  'game.broker.cannotAffordIntelligence': '情報を買うクレジットが足りません',
  'game.broker.rumor.tanaka':
    '{system}にエンジニアがいる――田中って名だ。既知の航路の先まで船を飛ばせるドライブ技術を研究してるらしい。ただし、誰とでも話す相手じゃない。',
  'game.broker.rumor.event':
    '{system}で{event, select, mining_strike {労働争議が起きている} medical_emergency {医療危機が起きている} festival {祭りをやっている} other {市場が妙な動きをしている}}らしい。見に行く価値はあるかもな。',
  'game.broker.rumor.price':
    '今なら{system}で{good, select, grain {穀物} ore {鉱石} tritium {トリチウム} parts {部品} medicine {医薬品} electronics {電子機器} other {{good}}}が安く買えるって噂だ。',
  'game.broker.rumor.generic':
    '相場はいつも動いている。儲け話には目を光らせておけ。',
  'game.npc.tier.hostile': '敵対',
  'game.npc.tier.cold': '冷淡',
  'game.npc.tier.neutral': '中立',
  'game.npc.tier.warm': '好意',
  'game.npc.tier.friendly': '友好',
  'game.npc.tier.trusted': '信頼',
  'game.npc.tier.family': '家族',
  'game.npc.requiresWarm': '「好意」以上の関係が必要です（現在：{tier}）',
  'game.npc.requiresFriendly': '「友好」以上の関係が必要です（現在：{tier}）',
  'game.npc.requiresTrusted': '「信頼」以上の関係が必要です（現在：{tier}）',
  'game.npc.noTips': '今は教えてもらえる情報がありません',
  'game.npc.tipCooldown': '次の情報はまだです（あと{days}日）',
  'game.npc.notHere': '{name}はここにいません',
  'game.npc.notMet': 'まだ会ったことのない相手です',
  'game.npc.storageFull': '預かり枠がいっぱいです',
  'game.npc.unknownFavor': '不明な頼み事です：{favor}',
  'game.npc.favorCooldown': '最近頼み事をしたばかりです（あと{days}日）',
  'game.npc.loanOutstanding': '先に、今受けている融資を返済する必要があります',
  'game.npc.loanReceived': '緊急融資{amount}を受け取りました',
  'game.npc.noLoan': '返済する融資はありません',
  'game.npc.insufficientCredits': 'クレジットが足りません',
  'game.npc.loanRepaid': '借りた{amount}を返しました',
  'game.npc.nothingSelected': '何も選択されていません',
  'game.npc.invalidStack': '無効な積荷です',
  'game.npc.stackTwice': '同じ積荷が二度選択されています',
  'game.npc.badQuantity': '数量は1以上の整数にしてください',
  'game.npc.jobCargo': '依頼の貨物は預けられません',
  'game.npc.notEnoughInStack': '積荷の数量が足りません',
  'game.npc.storageLeft':
    '預かり枠の残りは{count, plural, other {#ユニット}}だけです',
  'game.npc.stored': '{name}に{count, plural, other {#ユニット}}預けました',
  'game.npc.noCargoSpace': '貨物室の空きが足りません',
  'game.npc.retrieved':
    '{name}から{count, plural, other {#ユニット}}引き取りました',
  'game.negotiation.counterCargo': '海賊と交渉し、差し出す量を減らさせました。',
  'game.negotiation.counterCredits': '海賊と交渉し、{amount}まで値切りました。',
  'game.negotiation.counterFailed': '海賊はその申し出が気に入らないようです。',
  'game.negotiation.medicineLie':
    '医薬品がないことを海賊に見破られ、嘘がばれました。',
  'game.negotiation.medicineSympathy':
    '海賊は医療任務に同情し、見逃してくれました。',
  'game.negotiation.medicineThenDemand':
    '海賊は医薬品のことを認めましたが、それでも支払いを要求しました。{demand}',
  'game.negotiation.medicineDemand':
    '海賊は医薬品のことを認めましたが、それでも支払いを要求しました。',
  'game.negotiation.tributePaid':
    '海賊の要求どおりに貢ぎ、無事に航行を続けました。',
  'game.negotiation.creditDemand':
    '海賊は積荷に興味を示さず、代わりに{amount}を要求しました。',
  'game.negotiation.passengerSeized':
    '支払えませんでした。海賊は乗客の{name}を連れ去りました。',
  'game.negotiation.shipDamaged':
    '支払えませんでした。海賊は去り際に{system, select, hull {船体} engine {エンジン} lifeSupport {生命維持} other {{system}}}に損傷を与えていきました。',
};
export default JA;
