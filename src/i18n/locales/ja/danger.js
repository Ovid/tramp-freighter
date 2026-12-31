/** @fileoverview Japanese messages for the danger panels. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'danger.label': '{label}：',
  'danger.signedPercent': '{value, number, ::+?}%',
  'danger.threatLevel':
    '{level, select, weak {弱い} moderate {中程度} strong {強い} dangerous {危険} other {{level}}}',
  'danger.combat.title': '戦闘',
  'danger.combat.fleeFailedTitle': '回避失敗――逃げ切れませんでした',
  'danger.combat.fleeFailedDamage':
    '逃走に失敗し、船体が{damage}のダメージを受けました。戦闘はまだ続いています。どう反撃するか選んでください。',
  'danger.combat.statusHeading': '戦況',
  'danger.combat.threatLabel': '脅威度：',
  'danger.combat.statusDescription': '交戦中です。慎重に戦術を選んでください。',
  'danger.combat.conditionHeading': '船の状態',
  'danger.combat.hullLabel': '船体耐久度：',
  'danger.combat.hullReduced': '機動性低下',
  'danger.combat.hullNormal': '正常',
  'danger.combat.engineLabel': 'エンジンの状態：',
  'danger.combat.engineReduced': '回避能力低下',
  'danger.combat.engineNormal': '全出力可能',
  'danger.combat.fuelLabel': '燃料残量：',
  'danger.combat.fuelLow': '機動に制限あり',
  'danger.combat.fuelNormal': '戦闘には十分',
  'danger.combat.lifeSupportLabel': '生命維持：',
  'danger.combat.lifeSupportLow': '緊急プロトコル作動中',
  'danger.combat.lifeSupportNormal': '船内環境は安定',
  'danger.combat.modifiersHeading': '戦闘補正',
  'danger.combat.optionsHeading': '戦闘の選択肢',
  'danger.combat.evasiveName': '回避機動',
  'danger.combat.evasiveType': '防御',
  'danger.combat.evasiveDescription':
    '船の機動性とエンジン出力で敵の攻撃をかわし、離脱します。',
  'danger.combat.successLabel': '成功：',
  'danger.combat.failureLabel': '失敗：',
  'danger.combat.evasiveSuccess':
    '戦闘から離脱、燃料-{fuel}、エンジンの状態-{engine}%',
  'danger.combat.hullDamageOutcome': '船体損傷（-{damage}%）',
  'danger.combat.returnFireName': '反撃',
  'danger.combat.returnFireType': '攻撃',
  'danger.combat.returnFireDescription': '船の武装で敵と正面から撃ち合います。',
  'danger.combat.returnFireSuccess':
    '敵を撃退、船体-{hull}%、無法者の評判{rep}',
  'danger.combat.returnFireFailure':
    '大損害（船体-{hull}%）、貨物室の貨物と{credits}を失う',
  'danger.combat.returnFireFailureJobs':
    '大損害（船体-{hull}%）、貨物室の貨物と{credits}を失う。依頼失敗――{jobs}',
  'danger.combat.dumpCargoName': '貨物投棄',
  'danger.combat.dumpCargoType': '犠牲',
  'danger.combat.dumpCargoDescription':
    '貨物を投棄して敵の気をそらし、その隙に逃げます。',
  'danger.combat.successRateLabel': '成功率：',
  'danger.combat.cargoLostLabel': '失う貨物：',
  'danger.combat.cargoLostValue': '貨物の{percent}%、燃料{fuel}',
  'danger.combat.guaranteedLabel': '確実：',
  'danger.combat.dumpCargoOutcome':
    '戦闘から離脱、貨物の{percent}%を失う、船体損傷なし',
  'danger.combat.jobsFailedLabel': '失敗する依頼：',
  'danger.combat.distressName': '救難信号',
  'danger.combat.distressType': '緊急',
  'danger.combat.distressDescription':
    '緊急信号を発信し、救助や介入を待ちます。',
  'danger.combat.distressSuccess': '救援が到着、戦闘から離脱、当局の評判{rep}',
  'danger.combat.distressFailure': '応答なし、船体損傷（-{damage}%）',
  'danger.combat.baseRateLabel': '基本成功率：',
  'danger.combat.finalRateLabel': '最終成功率：',
  'danger.warning.closeLabel': 'ジャンプ警告を閉じる',
  'danger.warning.title': 'ジャンプ警告',
  'danger.warning.shipHeading': 'あなたの船',
  'danger.warning.shipCritical':
    '船体、エンジン、生命維持のどれかが到着時に0%なら、船は失われます。',
  'danger.warning.shipFatal': 'あなたの船はこのジャンプに耐えられません。',
  'danger.warning.destinationHeading': '目的地',
  'danger.warning.securityLabel': '治安：',
  'danger.warning.zoneName':
    '{zone, select, safe {安全} contested {係争中} dangerous {危険} other {不明}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {法執行機関の目が行き届き、海賊がほとんど出ない中核星系です。} contested {支配勢力が入り乱れる星系です。海賊の活動は中程度で、定期的に巡回があります。} dangerous {海賊が横行し、法執行機関の力が及びにくい辺境の星系です。} other {星系の区分は不明です。}}',
  'danger.warning.riskHeading': '危険度の評価',
  'danger.warning.pirateLabel': '海賊との遭遇',
  'danger.warning.pirateDescription': 'ジャンプ中に敵対的な海賊と遭遇する確率',
  'danger.warning.inspectionLabel': '税関検査',
  'danger.warning.inspectionDescription': '到着時に税関検査を受ける確率',
  'danger.warning.modifiersHeading': '危険度の補正',
  'danger.warning.cargoFactor': '貨物の価値が海賊との遭遇率に影響',
  'danger.warning.illegalCargoFactor': '依頼の違法な貨物が海賊を引き寄せる',
  'danger.warning.engineFactor': 'エンジンの状態が悪く、海賊に狙われやすい',
  'danger.warning.shipFactor': '船の特性により、海賊との遭遇率が低下',
  'danger.warning.authorityGoodFactor':
    '当局からの評判が良く、海賊と検査の危険が低下',
  'danger.warning.authorityPoorFactor':
    '当局からの評判が悪く、海賊と検査の危険が上昇',
  'danger.warning.outlawGoodFactor':
    '無法者からの評判が、一部の海賊を思いとどまらせることも',
  'danger.warning.outlawPoorFactor':
    '無法者からの評判が悪く、海賊がより攻撃的に',
  'danger.warning.restrictedHeading': '目的地での規制品',
  'danger.warning.restrictedGood':
    '{good}：検査を受けると、税関に没収される恐れがあります',
  'danger.warning.recommendationsHeading': '安全のための助言',
  'danger.warning.dangerousRec': '危険宙域――海賊の活発な活動が予想されます',
  'danger.warning.conditionRec': '船の各系統を良好な状態に保ちましょう',
  'danger.warning.contestedRec': '係争宙域――遭遇の危険は中程度です',
  'danger.warning.cargoRec': '貨物の価値と危険が見合うか考えましょう',
  'danger.warning.routeRec':
    'より安全に旅するには、{routes}を開いてワームホール接続を比べてみましょう',
  'danger.warning.acceptRisk': '危険を承知で進む',
  'danger.warning.proceed': '進む',
  'danger.warning.cancel': 'ジャンプを中止',
  'danger.risk.destroys': '船を失うおそれがあります',
  'danger.risk.leadsToLoss': '失敗すると、戦闘を生き延びられないかもしれません',
  'danger.distress.passengersLabel': '乗客：',
  'danger.distress.lowerFare': '運賃低下',
  'danger.distress.ignoreLabel': '救難信号を無視する',
  'danger.distress.title': '救難信号',
  'danger.distress.signalHeading': '緊急信号',
  'danger.distress.signalStrengthLabel': '信号強度：',
  'danger.distress.severity':
    '{severity, select, routine {通常} moderate {中程度} urgent {緊急} critical {危機的} other {不明}}',
  'danger.distress.typeLabel': '緊急事態の種類：',
  'danger.distress.callType':
    '{type, select, civilian_distress {一般遭難} other {不明な緊急事態}}',
  'danger.distress.transmissionLabel': '通信内容：',
  'danger.distress.vesselTypeLabel': '船種：',
  'danger.distress.vesselType': '民間輸送船',
  'danger.distress.crewLabel': '推定乗員数：',
  'danger.distress.crew': '3～5名',
  'danger.distress.signalAgeLabel': '発信からの経過時間：',
  'danger.distress.signalAge': '2.3時間',
  'danger.distress.resourcesHeading': 'こちらの状況',
  'danger.distress.fuelEnough': '救助には十分',
  'danger.distress.fuelShort': '燃料が不足',
  'danger.distress.lifeSupportEnough': '乗員の収容が可能',
  'danger.distress.lifeSupportShort': '生命維持に余裕なし',
  'danger.distress.creditsLabel': 'クレジット：',
  'danger.distress.potentialReward': '見込まれる謝礼：{credits}',
  'danger.distress.karmaLabel': '現在のカルマ：',
  'danger.distress.karmaDescription':
    '{tier, select, saint {英雄的な行いで名高い} good {人助けで知られている} neutral {善くも悪くもない} selfish {身勝手だと噂されている} other {冷酷非道と恐れられている}}',
  'danger.distress.reputationHeading': '評判',
  'danger.distress.civiliansLabel': '民間人：',
  'danger.distress.outlawsLabel': '無法者：',
  'danger.distress.responseHeading': '対応',
  'danger.distress.respondName': '救難信号に応じる',
  'danger.distress.respondType': '英雄的',
  'danger.distress.respondQuote':
    '「救難信号を受信しました。救援に向かっています。もう少しの辛抱です、すぐ着きます」',
  'danger.distress.resourceCostsHeading': '必要な資源：',
  'danger.distress.timeDelayLabel': '遅延：',
  'danger.distress.daysDelay': '+{days, plural, other {#日}}',
  'danger.distress.fuelCostLabel': '燃料消費：',
  'danger.distress.fuelCost': '燃料-{fuel}',
  'danger.distress.lifeSupportCostLabel': '生命維持への負荷：',
  'danger.distress.percentCost': '-{value}%',
  'danger.distress.rewardsHeading': '見返り：',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'カルマ：',
  'danger.distress.civilianRepLabel': '民間人の評判：',
  'danger.distress.outlawRepLabel': '無法者の評判：',
  'danger.distress.ignoreName': '信号を無視する',
  'danger.distress.ignoreType': '現実的',
  'danger.distress.ignoreQuote':
    '「関わっている余裕はない。予定の針路を維持する」',
  'danger.distress.consequencesHeading': '結果：',
  'danger.distress.benefitsHeading': '利点：',
  'danger.distress.resourcesLabel': '資源：',
  'danger.distress.noCost': '消費なし',
  'danger.distress.timeLabel': '時間：',
  'danger.distress.noDelay': '遅延なし',
  'danger.distress.lootName': '残骸を漁る',
  'danger.distress.lootType': '略奪',
  'danger.distress.lootQuote':
    '「あちらさんに、もう積荷は要らないようだ。せっかくだ、稼がせてもらおう」',
  'danger.distress.moralCostsHeading': '道義的代償：',
  'danger.distress.materialGainsHeading': '物的利益：',
  'danger.distress.salvageLabel': '回収品：',
  'danger.distress.salvageParts': '部品{qty}ユニット',
  'danger.distress.salvageOnePart': '部品1ユニット',
  'danger.distress.salvageNone': 'なし（貨物室が満杯）',
  'danger.distress.lootWarning': '⚠ この行いは宙域中の記憶に残ります',
  'danger.inspection.title': '税関検査',
  'danger.inspection.statusHeading': '検査の状況',
  'danger.inspection.typeLabel': '検査の種類：',
  'danger.inspection.severity':
    '{severity, select, routine {通常} thorough {入念} intensive {徹底} other {不明}}',
  'danger.inspection.description':
    '税関職員が通常の貨物検査を行っています。協力が求められます。',
  'danger.inspection.dialogue':
    '「検査のため、積荷目録をご用意ください。規制品はすべて申告が必要です」',
  'danger.inspection.manifestHeading': '積荷目録',
  'danger.inspection.declaredHeading': '申告済みの貨物',
  'danger.inspection.restricted': '規制品',
  'danger.inspection.legal': '合法',
  'danger.inspection.noCargo': '申告済みの貨物はありません',
  'danger.inspection.hiddenLabel': '隠し区画：',
  'danger.inspection.concealedItems': '{count, plural, other {隠匿品#点}}',
  'danger.inspection.discoveryRiskLabel': '発見される確率：',
  'danger.inspection.restrictedItemsLabel': '規制品：',
  'danger.inspection.securityLevel':
    '{level, select, maximum {最高} high {高い} standard {標準} minimal {最低} other {低い}}',
  'danger.inspection.authorityStandingLabel': '当局の評判：',
  'danger.inspection.optionsHeading': '対応の選択肢',
  'danger.inspection.cooperateName': '協力する',
  'danger.inspection.cooperateType': '順守',
  'danger.inspection.cooperateDescription':
    '検査に全面的に協力し、すべての貨物を正直に申告します。',
  'danger.inspection.outcomeLabel': '結果：',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {順守――規制品には罰金} hidden {順守――隠し貨物が見つかる恐れあり} other {確実に成功}}',
  'danger.inspection.detectedLabel': '発見された規制品：',
  'danger.inspection.hiddenDiscoveryLabel': '隠し貨物の発見：',
  'danger.inspection.chance': '確率{value}%',
  'danger.inspection.baseResultLabel': '基本の結果：',
  'danger.inspection.cooperateRep': '協力により当局の評判{rep}',
  'danger.inspection.restrictedGoodsLabel': '規制品：',
  'danger.inspection.restrictedPenalty':
    '罰金{fine}{hasDebt, select, yes {（うち{debt}は借金に加算）} other {}}、当局の評判{rep}、規制品は没収',
  'danger.inspection.hiddenFoundLabel': '隠し貨物が見つかった場合：',
  'danger.inspection.hiddenPenalty':
    '罰金{fine}{hasDebt, select, yes {（うち{debt}は借金に加算）} other {}}、当局の評判{authorityRep}、無法者の評判{outlawRep}、隠し貨物は没収{hasJobs, select, yes {。依頼失敗――{jobs}} other {}}',
  'danger.inspection.bribeName': '賄賂を渡す',
  'danger.inspection.bribeType': '買収',
  'danger.inspection.bribeDescription':
    '検査官にクレジットを握らせ、入念な検査を免れようとします。',
  'danger.inspection.successChanceLabel': '成功率：',
  'danger.inspection.attemptCostLabel': '費用：',
  'danger.inspection.bribeSuccess':
    '検査を回避、{cost}を支払う、当局の評判{rep}',
  'danger.inspection.bribeFailure':
    '{cost}を支払ったうえで全面検査。「協力する」と同じ罰金、没収、評判低下に加え、当局の評判{rep}{hasDebt, select, yes {（{debt}は借金に加算）} other {}}',
  'danger.inspection.fleeName': '逃走',
  'danger.inspection.fleeType': '回避',
  'danger.inspection.fleeDescription':
    'この宙域から離脱し、検査を逃れようとします。',
  'danger.inspection.immediateLabel': '直後の結果：',
  'danger.inspection.fleeRep': '検査への抵抗により当局の評判{rep}',
  'danger.inspection.burnLabel': '緊急噴射：',
  'danger.inspection.fleeCost': '燃料-{fuel}、船体-{hull}%',
  'danger.inspection.fleeSuccess': '検査を回避',
  'danger.inspection.fleeFailure':
    '{fine}を支払ったうえで全面検査。「協力する」と同じ罰金、没収、評判低下{hasDebt, select, yes {（{debt}は借金に加算）} other {}}',
  'danger.failure.title': '機械故障',
  'danger.failure.systemHeading': '系統の故障',
  'danger.failure.typeLabel': '故障の種類：',
  'danger.failure.type':
    '{type, select, hull_breach {船体の亀裂} engine_failure {エンジン故障} life_support {生命維持の異常} other {系統の不具合}}',
  'danger.failure.severityLabel': '深刻度：',
  'danger.failure.severity':
    '{severity, select, minor {軽微} moderate {中程度} serious {深刻} critical {危機的} emergency {緊急} other {不明}}',
  'danger.failure.luckyDescription':
    '幸運の船です。被害が出る前に、異常はひとりでに収まりました。',
  'danger.failure.description':
    '{type, select, hull_breach {船体に亀裂が見つかりました。構造強度が損なわれ、貨物室が宇宙空間にさらされています。} engine_failure {主エンジンが致命的な故障を起こし、停止しました。修理が終わるまで立ち往生です。} life_support {生命維持に致命的な障害が起きています。空気処理と環境制御が機能を失いつつあります。} other {原因不明の不具合が発生しました。}}',
  'danger.failure.alert':
    '{type, select, hull_breach {警報：船体に亀裂を検知。緊急隔壁を作動。} engine_failure {警報：主エンジン停止。推進系統は使用不能。} life_support {警報：生命維持が危機的状態。非常用酸素を作動。} other {警報：系統の不具合を検知。}}',
  'danger.failure.shipStatusHeading': '船の状態',
  'danger.failure.hullWeak': '構造の弱体化を検知',
  'danger.failure.hullStable': '船体は安定',
  'danger.failure.engineCritical': 'エンジンは危険な状態',
  'danger.failure.engineOperational': 'エンジンは稼働中',
  'danger.failure.lifeSupportFailing': '生命維持に障害',
  'danger.failure.lifeSupportStable': '船内環境は安定',
  'danger.failure.creditsLabel': '所持クレジット：',
  'danger.failure.optionsHeading': '修理の選択肢',
  'danger.failure.restartName': '緊急再始動',
  'danger.failure.restartType': '応急処置',
  'danger.failure.restartDescription':
    '緊急手順でエンジンの再始動を試みます。危険ですが、早く済みます。',
  'danger.failure.engineWearLabel': 'エンジンの消耗：',
  'danger.failure.restartSuccess': 'エンジン再始動、エンジンの状態-{engine}%',
  'danger.failure.repairFailed':
    'エンジンが動くまで漂流、{days, plural, other {#日}}の遅延{passengers, select, yes {、運賃低下} other {}}、エンジンの状態-{engine}%',
  'danger.failure.helpName': '救助を呼ぶ',
  'danger.failure.helpType': '専門家による修理',
  'danger.failure.helpDescription':
    '緊急サービスに連絡し、専門家に修理を頼みます。',
  'danger.failure.serviceCostLabel': '作業料金：',
  'danger.failure.helpOutcome':
    'エンジンは全回復、{days, plural, other {#日}}の遅延、-{credits}',
  'danger.failure.juryRigName': '間に合わせの修理',
  'danger.failure.juryRigType': '現場修理',
  'danger.failure.juryRigDescription':
    '手元の部品と工具で、その場しのぎの修理を試みます。',
  'danger.failure.juryRigSuccess':
    'エンジン稼働、{days, plural, other {#日}}の遅延{passengers, select, yes {、運賃低下} other {}}、エンジンの状態-{engine}%',
  'danger.failure.breachName': '船体亀裂による損傷',
  'danger.failure.breachType': '自動',
  'danger.failure.breachDescription':
    '船体の亀裂がただちに損傷を招き、貨物室の空気が宇宙に噴き出しました。',
  'danger.failure.immediateEffectsLabel': '直後の影響：',
  'danger.failure.breachEffects':
    '船体耐久度-{hull}%、貨物室の貨物は宇宙に流失',
  'danger.failure.recommendationLabel': '推奨：',
  'danger.failure.breachRecommendation':
    'これ以上悪化しないよう、最寄りのステーションで修理してください',
  'danger.failure.lifeSupportName': '生命維持の緊急事態',
  'danger.failure.lifeSupportType': '危機的',
  'danger.failure.lifeSupportDescription':
    '生命維持が機能を失いつつあります。緊急プロトコルが作動しました。',
  'danger.failure.lifeSupportEffects': '生命維持-{lifeSupport}%',
  'danger.failure.actionRequiredLabel': '至急の対応：',
  'danger.failure.lifeSupportAction':
    'ただちに最寄りのステーションへ向かい、生命維持を修理してください',
  'danger.failure.riskLabel': '危険：',
  'danger.failure.lifeSupportRisk':
    '修理せずに航行を続けると、乗員に死傷者が出る恐れがあります',
  'danger.failure.continue': '続ける',
  'danger.failure.acknowledge': '了解',
  'danger.negotiation.cargoDemand': '貨物の{percent}%',
  'danger.negotiation.cargoDescription':
    '海賊は貢ぎ物として、貨物の{percent}%を要求しています。',
  'danger.negotiation.creditsDescription':
    '交易用の貨物が少なすぎるため、海賊はクレジットを要求しています。',
  'danger.negotiation.counterCargo':
    '貨物の{demand}%ではなく{percent}%だけを支払う',
  'danger.negotiation.counterCredits':
    'クレジットの要求額が下がる（{credits}）',
  'danger.negotiation.title': '交渉',
  'danger.negotiation.situationHeading': '状況',
  'danger.negotiation.demandLabel': '海賊の要求：',
  'danger.negotiation.prompt':
    '「もう少し……お互い納得のいく取り決めにできないものかな？」',
  'danger.negotiation.positionHeading': 'こちらの立場',
  'danger.negotiation.cargoValueLabel': '貨物の価値：',
  'danger.negotiation.outlawStandingLabel': '無法者の評判：',
  'danger.negotiation.optionsHeading': '会話の選択肢',
  'danger.negotiation.counterName': '逆提案',
  'danger.negotiation.counterType': '駆け引き',
  'danger.negotiation.counterQuote':
    '「聞いて。そっちにも暮らしがあるのは分かる。でも、その額はきつい。もう少し手頃なところで手を打てない？」',
  'danger.negotiation.sympathyChanceLabel': '同情を得る確率：',
  'danger.negotiation.requiresLabel': '条件：',
  'danger.negotiation.medicineName': '医薬品の輸送を訴える',
  'danger.negotiation.medicineType': '人道的',
  'danger.negotiation.medicineQuote':
    '「待って！　外縁の星系の民間人に、医療物資を運んでいるんだ。これが届かなければ、人が死ぬ」',
  'danger.negotiation.medicineRequirement': '積荷に医薬品があること',
  'danger.negotiation.medicineSuccess': '海賊が同情し、見逃してくれる',
  'danger.negotiation.medicineFailure': '海賊は同情せず、元の貢ぎ物を要求する',
  'danger.negotiation.acceptName': '要求をのむ',
  'danger.negotiation.acceptCargoQuote':
    '「分かった、降参だ。貢ぎ物は払う。だから商売を続けさせてほしい」',
  'danger.negotiation.acceptCreditsQuote':
    '「わざわざ奪うほどの物は積んでいない。でも、クレジットなら払える……」',
  'danger.negotiation.varies': '状況による',
  'danger.negotiation.acceptOutcome': '貨物の{percent}%を支払い、安全に通過',
  'danger.negotiation.creditDemandLabel': 'クレジットの要求額：',
  'danger.negotiation.cantPayLabel': '支払えない場合：',
  'danger.negotiation.cantPayOutcome':
    '海賊が乗客を連れ去るか、船に損傷を与える恐れがあります',
  'danger.outcome.closeLabel': '遭遇の結果を閉じる',
  'danger.outcome.title': '遭遇の結果',
  'danger.outcome.resultHeading': '結果',
  'danger.outcome.encounterType':
    '{type, select, pirate {海賊との遭遇} inspection {税関検査} mechanical_failure {機械故障} distress_call {救難信号} other {遭遇}}',
  'danger.outcome.success': '成功',
  'danger.outcome.failure': '失敗',
  'danger.outcome.choiceLabel': '選んだ行動：',
  'danger.outcome.choice':
    '{choice, select, accept_demand {要求をのむ} acknowledge {了解} bribe {賄賂を渡す} call_for_help {救助を呼ぶ} cooperate {協力する} counter_proposal {逆提案} distress_call {救難信号} dump_cargo {貨物投棄} emergency_restart {緊急再始動} evasive {回避機動} fight {戦う} flee {逃走} ignore {信号を無視する} jury_rig {間に合わせの修理} loot {残骸を漁る} medicine_claim {医薬品の輸送を訴える} negotiate {交渉する} respond {救難信号に応じる} return_fire {反撃} surrender {降伏する} other {不明}}',
  'danger.outcome.resolved': '遭遇が終わりました。',
  'danger.outcome.consequencesHeading': '影響',
  'danger.outcome.resourcesHeading': '船と資源',
  'danger.outcome.resource':
    '{resource, select, hull {船体耐久度} engine {エンジンの状態} fuel {燃料} lifeSupport {生命維持} credits {クレジット} debt {借金に加算} cargo {貨物} days {遅延} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, plural, other {#日}}',
  'danger.outcome.holdEmptied': 'すべて喪失',
  'danger.outcome.cargoChange': '-{percent}%',
  'danger.outcome.fuelChange': '{change, number, ::+!}',
  'danger.outcome.percentChange': '{change, number, ::+!}%',
  'danger.outcome.moralHeading': '道義',
  'danger.outcome.factionHeading': '各勢力の評判',
  'danger.outcome.faction':
    '{faction, select, authorities {当局} traders {交易商} outlaws {無法者} civilians {民間人} other {{faction}}}',
  'danger.outcome.currentStandingLabel': '現在の評判：',
  'danger.outcome.effectsHeading': 'その他の影響',
  'danger.outcome.close': '閉じる',
  'danger.pirate.title': '海賊との遭遇',
  'danger.pirate.threatHeading': '脅威の評価',
  'danger.pirate.hullCause': '船体の損傷を見られています。',
  'danger.pirate.cargoDescription':
    '海賊が貢ぎ物として、貨物の{percent}%を要求しています。',
  'danger.pirate.hullLabel': '船体：',
  'danger.pirate.engineLabel': 'エンジン：',
  'danger.pirate.fuelLabel': '燃料：',
  'danger.pirate.modifiersHeading': '適用中の補正',
  'danger.pirate.optionsHeading': '戦術の選択肢',
  'danger.pirate.fightName': '戦う',
  'danger.pirate.fightType': '戦闘',
  'danger.pirate.fightDescription': '船の武装で海賊と直接戦います。',
  'danger.pirate.returnFireChanceLabel': '反撃の成功率：',
  'danger.pirate.fightSuccess':
    '成功：船体に軽い損傷（-{hull}%）、海賊を撃退、無法者の評判{rep}',
  'danger.pirate.fightFailure':
    '失敗：船体に大損傷（-{hull}%）、貨物室の貨物と{credits}を失う',
  'danger.pirate.fleeDescription':
    '回避機動とエンジン出力で逃げ切ろうとします。',
  'danger.pirate.evasiveChanceLabel': '回避の成功率：',
  'danger.pirate.fleeSuccess':
    '成功：無事に離脱、燃料-{fuel}、エンジンの状態-{engine}%',
  'danger.pirate.fleeFailure': '失敗：船体損傷（-{hull}%）、戦闘は続く',
  'danger.pirate.negotiateName': '交渉する',
  'danger.pirate.negotiateType': '対話',
  'danger.pirate.negotiateDescription':
    '話し合いと駆け引きで事態の打開を図ります。',
  'danger.pirate.counterChanceLabel': '逆提案：',
  'danger.pirate.medicineChanceLabel': '医療任務への同情：',
  'danger.pirate.counterCargo':
    '成功：支払いが減る（貨物の{demand}%ではなく{percent}%）',
  'danger.pirate.counterCredits':
    '成功：クレジットの要求額が下がる（{credits}）',
  'danger.pirate.failureLine': '失敗：{text}',
  'danger.pirate.doneTalking': 'もう話し合いに応じる気はないようです。',
  'danger.pirate.surrenderName': '降伏する',
  'danger.pirate.surrenderCargoDescription':
    '海賊の要求をのみ、貢ぎ物を払って安全に通してもらいます。',
  'danger.pirate.surrenderCreditsDescription':
    '交易用の貨物が少なすぎます。海賊は代わりにクレジットを要求してきます。',
  'danger.pirate.surrenderOutcome':
    '確実：貨物の{percent}%を支払い、安全に通過',
  'danger.pirate.creditDemand': 'クレジットの要求額：{range}',
  'danger.pirate.cantPay':
    '支払えない場合：海賊が乗客を連れ去るか、船に損傷を与える恐れがあります',
};
export default JA;
