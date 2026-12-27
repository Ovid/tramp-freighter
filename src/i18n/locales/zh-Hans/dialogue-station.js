/**
 * @fileoverview Simplified Chinese dialogue of the station NPCs Kim, Osman, Kowalski, and
 * Liu.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    '请介绍一下空间站的运营情况。',
  'dialogue.kim_tau_ceti.greeting.askTip': '有什么运营方面的建议吗？',
  'dialogue.kim_tau_ceti.greeting.requestLoan': '我需要一笔紧急借款。',
  'dialogue.kim_tau_ceti.greeting.repayLoan': '我想还借款。',
  'dialogue.kim_tau_ceti.greeting.leave':
    '现在没什么事。谢谢{captainRegister, select, tu {你} other {您}}。',
  'dialogue.kim_tau_ceti.station_operations':
    '根据第47-B号条例，鲸鱼座τ站执行严格的效率规程。我们在货物装卸、海关手续和船舶维护方面保持最高标准。文件齐全、遵守程序，才能保障各方顺利运作。',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    '程序对安全很重要。',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    '做贸易，效率很重要。',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    '有时候，条例会拖慢进度。',
  'dialogue.kim_tau_ceti.station_operations.understand':
    '我明白了。谢谢{captainRegister, select, tu {你} other {您}}。',
  'dialogue.kim_tau_ceti.procedures_important':
    '正是如此！{register, select, tu {你} other {您}}明白系统化运作的重要性。第23-C号条例明确指出，规范的程序可预防94%的运营事故。有{register, select, tu {你} other {您}}这样专业的商人，我的工作轻松多了。',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    '我欣赏管理有序的空间站。',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    '好的制度对大家都有利。',
  'dialogue.kim_tau_ceti.efficiency_matters':
    '完全正确。高效运营对各方都有利——缩短处理时间，降低运营成本，提高安全余量。根据我们最新的效率指标，商人遵守既定规程时，处理申请的速度可提高40%。',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive': '这些数字很了不起。',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind': '我会记住的。',
  'dialogue.kim_tau_ceti.regulation_defense':
    '我理解这种看法，但请考虑一点：第15-D号条例之所以存在，是因为2387年失控的货物转运导致了三起重大事故。这些程序是为了保护所有人——商人、空间站人员，以及货物的完整。',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    '我没有考虑到安全方面。',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    '关于事故，{captainRegister, select, tu {你} other {您}}说得有道理。',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    '我还是觉得管得有点过头。',
  'dialogue.kim_tau_ceti.ask_tip':
    '当然。周密的计划和对既定规程的遵守，能提高运营效率。以下信息应有助于优化{register, select, tu {你} other {您}}的贸易运营……',
  'dialogue.kim_tau_ceti.ask_tip.useful': '这条信息非常有用。',
  'dialogue.kim_tau_ceti.ask_tip.thanks':
    '谢谢{captainRegister, select, tu {你} other {您}}的运营指导。',
  'dialogue.kim_tau_ceti.request_loan.accept': '我接受这些条件。',
  'dialogue.kim_tau_ceti.request_loan.review': '让我先看看条款。',
  'dialogue.kim_tau_ceti.repay_loan.pay': '信用点在这儿。',
  'dialogue.kim_tau_ceti.repay_loan.later': '我还需要时间筹钱。',
  'dialogue.kim_tau_ceti.greeting.family':
    '欢迎回来{captainNamed, select, yes {，{captainName}} other {{captainForm, select, masculine {，先生} feminine {，女士} other {}}}}！和你这样专业的商人合作，总是一件愉快的事。你的运营水准堪称典范。今天有什么可以帮你的？',
  'dialogue.kim_tau_ceti.greeting.trusted':
    '很高兴再次见到您{captainForm, select, masculine {，先生} feminine {，女士} other {}}。您一贯遵守本站规程，我们已记录在案，并深表赞赏。有什么可以帮您的？',
  'dialogue.kim_tau_ceti.greeting.friendly':
    '您好！您在空间站事务上的专业态度，令人耳目一新。近来一切可好？',
  'dialogue.kim_tau_ceti.greeting.warm':
    '欢迎再次来到鲸鱼座τ站。我注意到您很重视规范程序。今天来此有何事务？',
  'dialogue.kim_tau_ceti.greeting.neutral':
    '欢迎来到鲸鱼座τ站{captainForm, select, masculine {，先生} feminine {，女士} other {}}。请确保所有文件齐备。请问您需要办理什么事务？',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '*根据第12-A号财务条例，{register, select, tu {你} other {您}}的{amount}借款今日到期。请于今日之内归还。*',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '*财务提醒：根据标准条款，{register, select, tu {你} other {您}}的{amount}借款将在{days}后到期。*',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*未结清的财务义务：{amount}，按协议剩余{days}。*',
  'dialogue.kim_tau_ceti.request_loan':
    '紧急借款申请……根据第12-A号财务条例，对于具有良好运营记录的可信商人，我可以批准{amount, number}信用点的紧急预支款。适用{days, number}天的标准还款条款。',
  'dialogue.kim_tau_ceti.repay_loan':
    '正在处理还款……根据第12-A号财务条例，我确认已收到{register, select, tu {你} other {您}}归还的{amount, number}信用点。交易已登记，账户现已结清。感谢{register, select, tu {你} other {您}}及时履行财务义务。',
  'dialogue.kim_tau_ceti.request_storage':
    '根据第8-C号空间站规程，信誉良好的商人可使用货物寄存服务。我们的安全仓库最多可容纳{limit, number}单位。所有物品均按标准库存程序登记并追踪。',
  'dialogue.kim_tau_ceti.request_storage.confirm': '那会很有帮助。',
  'dialogue.kim_tau_ceti.request_storage.decline': '知道有这项服务就好。',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    '货物取回申请已受理。根据第8-C号空间站规程，我可以将寄存物品转回{register, select, tu {你} other {您}}的船上。请注意，可转运的数量取决于{register, select, tu {你} other {您}}货舱当前的可用空间。',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline': '我先腾些空间。',
  'dialogue.kim_tau_ceti.region_talk':
    '鲸鱼座τ站隶属波江联邦，受其工会船坞协议约束。联邦工业的燃料消耗相当可观，氚的价格也因此偏高。相反，矿石供过于求，售价低于星区平均水平。制订货物清单时，两者都应考虑在内。',
  'dialogue.osman_luyten.greeting.tradingBusiness': '跟我说说做买卖的事吧。',
  'dialogue.osman_luyten.greeting.askTip': '有什么市场消息吗？',
  'dialogue.osman_luyten.greeting.requestLoan': '我急需借一笔钱。',
  'dialogue.osman_luyten.greeting.repayLoan': '我想还借款。',
  'dialogue.osman_luyten.greeting.leave': '现在没什么事。回头见。',
  'dialogue.osman_luyten.trading_business':
    '做买卖，看的就是走势，懂吧？市场是会呼吸的——涨、缩、跟着潮水走。聪明钱跟着规律跑，更聪明的钱跑在规律前头。不光是低买高卖——得知道潮水什么时候要转向。',
  'dialogue.osman_luyten.trading_business.readPatterns': '市场规律要怎么看？',
  'dialogue.osman_luyten.trading_business.competition': '听起来竞争很激烈。',
  'dialogue.osman_luyten.trading_business.unpredictable':
    '市场有时候很难预料。',
  'dialogue.osman_luyten.trading_business.interesting': '这想法挺有意思。',
  'dialogue.osman_luyten.market_knowledge':
    '这才问到点子上了！靠的是人脉、情报和时机。盯紧采矿站——它们矿石堆成山的时候，有钱的星系就是你的金矿。经济事件会像波浪一样传遍整个星区。踩准了浪头，就能一路冲到发财。',
  'dialogue.osman_luyten.market_knowledge.askIntel': '你的市场情报从哪儿来？',
  'dialogue.osman_luyten.market_knowledge.makesSense': '很有道理。',
  'dialogue.osman_luyten.competition_talk':
    '有竞争，咱们才不会松懈，市场才不会乱来。别的商人赚钱，我不介意——星区大得很，有本事的都有份。可我介意外行慌里慌张地抛货，把价格砸下去。那会害得大家都没钱赚。',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    '价格崩盘的时候，你怎么办？',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    '公平竞争对大家都好。',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    '要我说，各凭本事，各顾各的。',
  'dialogue.osman_luyten.market_intel.keepFresh': '我会让数据保持最新的。',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    '要么等，要么换个地方卖。高明。',
  'dialogue.osman_luyten.market_unpredictable':
    '可不是嘛！市场翻脸比掉进重力井的船还快。所以你得多留几手——货要分散，航线要灵活，人脉要靠得住。看着再诱人，也别把全部信用点押在一笔买卖上。虚空里到处都是吃过这种亏的商人。',
  'dialogue.osman_luyten.market_unpredictable.diversify':
    '分散风险，策略不错。',
  'dialogue.osman_luyten.market_unpredictable.thanks': '好建议。谢了。',
  'dialogue.osman_luyten.ask_tip':
    '没问题！跟同行分享点市场门道，我最乐意了。这一行，消息是有来有往的——你帮我，我帮你。贸易网里刚出炉的热乎消息……',
  'dialogue.osman_luyten.ask_tip.worthCredits': '这情报能值不少信用点。',
  'dialogue.osman_luyten.ask_tip.thanks': '谢谢你的市场消息，扎拉。',
  'dialogue.osman_luyten.request_loan.accept': '成交。谢谢你，扎拉。',
  'dialogue.osman_luyten.request_loan.decline': '让我想想这些条件。',
  'dialogue.osman_luyten.repay_loan.pay': '信用点在这儿。谢谢你借我本钱。',
  'dialogue.osman_luyten.repay_loan.later': '我还需要时间凑钱。',
  'dialogue.osman_luyten.greeting.family':
    '嘿，{captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {老弟} feminine {妹子} other {搭档}}}}！在生意场上见到自家人，总是高兴。我这边生意挺稳——你呢？准备好一起赚大钱了吗？',
  'dialogue.osman_luyten.greeting.trusted':
    '哎哟{captainForm, select, masculine {，帅哥} feminine {，美女} other {}}！瞧瞧谁回来了。做买卖这一套，你是真上手了，对吧？今天打算怎么干，高手？',
  'dialogue.osman_luyten.greeting.friendly':
    '嘿，又见到你了，真好！你开始摸到市场的脉搏了。我就喜欢这样的商人。今天怎么过来了？',
  'dialogue.osman_luyten.greeting.warm':
    '又想来赚一笔？佩服。最近的行情挺有意思。你有什么打算？',
  'dialogue.osman_luyten.greeting.neutral':
    '又一个想发财的商人。这片星区容得下所有人……只要你懂行。需要什么{captainForm, select, masculine {，帅哥} feminine {，美女} other {}}？',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*嘿，那笔借款——{amount, number}信用点，今天到期。该结账了，搭档。*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*提醒一下——你欠我{amount, number}信用点，{days}后到期。可别忘了，嗯？*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*哦，你还欠我{amount, number}信用点——还剩{days}。*',
  'dialogue.osman_luyten.market_intel':
    '两条路，{captainForm, select, masculine {帅哥} feminine {美女} other {朋友}}。飞过去，自己看价格牌——什么都比不上亲眼所见。要是没法同时到处跑，就找情报商买。不管哪条，记得看日期。超过{days, number}天的价格不叫情报，那叫历史。',
  'dialogue.osman_luyten.price_crashes':
    '简单——我不在崩盘的时候卖！往一个市场里倒太多货，价格就垮。可市场会恢复：过剩的货每天大约消化{percent, number}%。不过，要是灌得太狠，价格会在谷底趴上一阵才往上爬。所以，要么捂着货等它恢复，要么运到还缺货的地方去。慌里慌张抛货，那是外行干的事。',
  'dialogue.osman_luyten.request_loan':
    '急着借钱？{amount, number}信用点……*（往椅背上一靠）*听着，我也有过你这种时候——市场有时会打你个措手不及，你急需本钱。这钱我可以垫，不过照标准条件来——{days, number}天，不延期。成交？',
  'dialogue.osman_luyten.repay_loan':
    '来还钱？*（翻了翻账本）*对，{amount, number}信用点。你说话算话，真好——在这一行，内行和外行就差在这儿。做买卖，信誉就是一切。',
  'dialogue.osman_luyten.request_storage':
    '存货？行，这事我能办。前哨站这儿有块安全的地方——最多{limit, number}单位，恒温恒湿，样样齐全。就当是同行之间的礼数。干这行的，得互相照应。',
  'dialogue.osman_luyten.request_storage.confirm': '那可真帮了我大忙。',
  'dialogue.osman_luyten.request_storage.decline': '同行的好意，心领了。',
  'dialogue.osman_luyten.retrieve_cargo':
    '取货？没问题，朋友。*（往仓库走去）*你的东西锁得严严实实——恒温恒湿，全程监控，全套服务。我这就让人转回你船上。要是货舱挤了，咱们再想办法。',
  'dialogue.osman_luyten.retrieve_cargo.decline': '我先腾点地方。',
  'dialogue.osman_luyten.region_talk':
    '天狼星盟约。到处都是钱，懂吧？这儿的人买的是寿命，不是东西——药品溢价走货。电子产品是反着来的，刚下线就便宜。看懂走势：电子产品运出去，药品运进来。',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    '说说管理这座空间站的事吧。',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    '空间站运作上，有什么建议吗？',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan': '我急需借一笔钱。',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan': '我想还借款。',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    '现在没什么事。谢谢{captainRegister, select, tu {你} other {您}}，站长。',
  'dialogue.kowalski_alpha_centauri.station_business':
    '管理空间站不是什么风光的活儿，但很重要。灯要亮着，空气要流通，泊位要畅通。商人来来去去，空间站一直都在。靠的是能力、纪律，还有对规程的尊重。这里容不下莽撞和逞能的人。',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    '能力才是最重要的。',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    '标准对安全很重要。',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    '听起来官僚得很。',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    '我明白了。谢谢{captainRegister, select, tu {你} other {您}}。',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    '没错。年轻还是年老，是人还是别的什么，我不在乎。停靠的时候会不会刮到船体？守不守安全规程？按不按时交费？这才重要。在这里，有能力才有人敬重。',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    '我做事一向力求专业。',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    '好的标准对大家都有利。',
  'dialogue.kowalski_alpha_centauri.standards_important':
    '对。定标准不是为了为难人——是为了让人活着。程序马虎，停靠匆忙，安全检查当耳边风，这样的事故我见得太多了。这里的每一条规定，都是用血写成的。记住这一点。',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    '我从没这样想过。',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    '安全永远第一。',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    '官僚？*（眯起眼睛）*外行才这么叫正规程序。等{register, select, tu {你} other {您}}的维生系统坏了，需要紧急停靠的时候，就会感谢我们这套“官僚”了。天塌下来，空间站还能运转，靠的就是它。',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    '{captainRegister, select, tu {你} other {您}}说得对。我为刚才的话道歉。',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    '我没有轻视的意思。',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    '我还是觉得繁文缛节太多。',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    '空间站运作的建议？行。管了二十年空间站，怎么高效运作，我学到了一些。有一条，也许能帮{register, select, tu {你} other {您}}跟站里的人打好交道……',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful': '这条信息非常有用。',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks':
    '谢谢{captainRegister, select, tu {你} other {您}}的建议。',
  'dialogue.kowalski_alpha_centauri.request_loan.accept': '我接受这些条件。',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    '让我先考虑一下条件。',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    '信用点在这儿。谢谢{captainRegister, select, tu {你} other {您}}借钱给我。',
  'dialogue.kowalski_alpha_centauri.repay_loan.later': '我还需要时间凑齐全款。',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    '瞧，谁回来了！{captainName}，{captainForm, select, masculine {你是个说话算话的男人} feminine {你是个说话算话的女人} other {你已经证明了自己是真正的行家}}。有你这样的商人，这座空间站运转得更好。需要什么？',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    '很高兴再见到您，船长。您在站里办事专业，我记着呢。今天有什么能帮您的？',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    '您快成这里的常客了。守规程、尊重空间站的商人，我很欣赏。今天来有什么事？',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    '又来了。这里的规矩，您慢慢摸清了。很好。需要什么？',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    '又一个商人。停靠费交了吗{captainForm, select, masculine {，先生} feminine {，女士} other {}}？好。公事公办，我们就不会有麻烦。您来办什么事？',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '*船长，{register, select, tu {你} other {您}}的{amount, number}信用点借款今天到期。按空间站规定，今天之内必须还清。*',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '*提醒：{register, select, tu {你} other {您}}的{amount, number}信用点借款将在{days}后到期。空间站规定——概不延期。*',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*未偿还借款：{amount, number}信用点，按空间站规定剩余{days}。*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    '紧急借款？{amount, number}信用点……*（查看记录）*从记录看，{register, select, tu {你} other {您}}有能力，也可靠。这笔预支我可以批，但{days, number}天之内必须归还。空间站规定——没有例外。',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    '还款收到。*（查看空间站记录）*{amount, number}信用点，如约归还。{register, select, tu {你} other {您}}按时履行财务义务，我记下了。有这样的专业态度，空间站才能顺利运转。',
  'dialogue.kowalski_alpha_centauri.request_storage':
    '寄存货物？信誉好的商人，我们提供安全仓储。保税仓库里最多{limit, number}单位。专业的服务，给专业的商人。适用标准安保规程。',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm': '那会很有帮助。',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    '谢谢{captainRegister, select, tu {你} other {您}}的专业服务。',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    '取货申请已处理。*（调出空间站库存）*东西按标准规程存放在保税仓库。现在开始转运到{register, select, tu {你} other {您}}的船上。注意，能转多少，要看{register, select, tu {你} other {您}}货舱现在的情况。',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    '我先给货舱腾点地方。',
  'dialogue.kowalski_alpha_centauri.region_talk':
    '半人马星群。大多是边疆农场。谷物种得比吃得多，价格就低一些。电子产品正相反。凡是带电路的东西，都是从别处运来的，路费也得我们掏。',
  'dialogue.liu_wolf359.greeting.gamblingTalk': '跟我说说赌博这行吧。',
  'dialogue.liu_wolf359.greeting.askTip': '关于冒险，有什么诀窍吗？',
  'dialogue.liu_wolf359.greeting.requestLoan': '我急需借一笔钱。',
  'dialogue.liu_wolf359.greeting.repayLoan': '我想还借款。',
  'dialogue.liu_wolf359.greeting.leave': '现在没什么事。回头见，好运刘。',
  'dialogue.liu_wolf359.gambling_talk':
    '赌博？不不，外行才这么叫。我更喜欢叫它“有盈利潜力的精算风险评估”。你看，大多数人都求稳——小注，稳赢，细水长流。可真正的大钱？在于看懂那些别人吓得不敢碰的赔率。高风险，高回报，这才叫过瘾！',
  'dialogue.liu_wolf359.gambling_talk.philosophy': '关于冒险，你有什么心得？',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds': '你怎么计算胜算？',
  'dialogue.liu_wolf359.gambling_talk.preferSafe': '我更喜欢稳妥的投资。',
  'dialogue.liu_wolf359.gambling_talk.interesting': '这想法挺有意思。',
  'dialogue.liu_wolf359.risk_philosophy':
    '我的心得？简单——缩手缩脚赢不了钱。想赢大的，就得输得起全部。但关键在这儿——这可不是蛮干。你得知道什么时候牌面对你有利，时机一到，就有胆子全押上去。',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment': '怎么知道时机到了？',
  'dialogue.liu_wolf359.risk_philosophy.courage': '这需要真正的勇气。',
  'dialogue.liu_wolf359.risk_philosophy.goBroke': '听起来很容易倾家荡产。',
  'dialogue.liu_wolf359.right_moment':
    '哈！没人会敲钟提醒你，年轻人。得自己看。想清楚你知道什么，猜猜他们知道什么，再瞧瞧谁在冒汗。胜算不错，别人又还没注意到——那就是你的时机。要是人人都在议论，你上桌就晚了。',
  'dialogue.liu_wolf359.right_moment.earlyOrOut': '要么趁早，要么别碰。',
  'dialogue.liu_wolf359.odds_discussion':
    '计算胜算？大多数人就错在这儿——他们只看数字。真正的胜算，还包括那些没法量化的东西：绝望、贪婪、恐惧、时机。一趟账面上必亏的货运，要是你知道谁正急得火烧眉毛，说不定就是一座金矿。',
  'dialogue.liu_wolf359.odds_discussion.information': '情报也是其中一环。',
  'dialogue.liu_wolf359.odds_discussion.psychology': '心理和数学一样重要。',
  'dialogue.liu_wolf359.odds_discussion.numbers': '不过，数字不会骗人。',
  'dialogue.liu_wolf359.safe_investments':
    '稳妥的投资？*（轻笑）*行啊，赚你那3%的回报，晚上睡个好觉，七十岁舒舒服服退休。可你在那儿求稳的时候，别人正在赚大钱。反正人生就是一场赌局——不如赌得有意思点。',
  'dialogue.liu_wolf359.safe_investments.moreChances': '也许我该多冒点险。',
  'dialogue.liu_wolf359.safe_investments.bothApproaches': '两种做法都有道理。',
  'dialogue.liu_wolf359.safe_investments.steadyReturns': '我还是要稳稳的回报。',
  'dialogue.liu_wolf359.ask_tip':
    '冒险的诀窍？哦，我多的是！你看，大多数商人眼光太小——手气正旺的时候，偏偏不敢下大注。不过有句话，说不定能让你换个眼光看机会……',
  'dialogue.liu_wolf359.ask_tip.worthCredits': '这能值不少信用点。',
  'dialogue.liu_wolf359.ask_tip.thanks': '谢谢你的赌场智慧，好运刘。',
  'dialogue.liu_wolf359.request_loan.accept': '成交。谢谢你的赌本，好运刘。',
  'dialogue.liu_wolf359.request_loan.thinkOdds': '让我先算算胜算。',
  'dialogue.liu_wolf359.repay_loan.pay': '信用点在这儿。谢谢你的赌本。',
  'dialogue.liu_wolf359.repay_loan.later': '我还需要时间凑齐全款。',
  'dialogue.liu_wolf359.greeting.family':
    '嘿，{captainForm, select, masculine {赌王驾到} feminine {赌后驾到} other {大玩家}}！欢迎回到我的赌桌。你现在有胆子上大场面了。今天玩什么，{captainNamed, select, yes {{captainName}} other {搭档}}？',
  'dialogue.liu_wolf359.greeting.trusted':
    '哎哟！瞧瞧谁学会看赔率了。你玩出瘾来了，对吧？什么风把你吹到好运刘这儿来了？',
  'dialogue.liu_wolf359.greeting.friendly':
    '嘿，{captainForm, select, masculine {老弟} feminine {妹子} other {朋友}}！见到不怕碰运气的人，真高兴。庄家永远赢，可聪明的玩家知道什么时候该下大注。你打算怎么玩？',
  'dialogue.liu_wolf359.greeting.warm':
    '又想来玩两把？我就喜欢这样的商人。俗话说，好运偏爱胆大的人。好运刘能帮你什么？',
  'dialogue.liu_wolf359.greeting.neutral':
    '桌上又来了个玩家。问题是——{captainForm, select, masculine {老弟，} feminine {妹子，} other {}}你是来玩的，还是只在边上看热闹？你玩什么，船长？',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*我垫给你的那笔赌本——{amount, number}信用点，今天到期，庄家收账从不手软。该结清了，朋友。*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*提醒一下你那笔赌本——{amount, number}信用点，{days}后到期。别一直押着不动，嗯？*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*哦，那笔赌本你还欠我{amount, number}信用点——还剩{days}。*',
  'dialogue.liu_wolf359.request_loan':
    '急着借钱？*（往椅背上一靠）*{amount, number}信用点……这就有意思了。来找我的，大多是要赌本，不是借钱。不过我喜欢你的作风——有时候筹码不够，就得加倍下注。{days, number}天还清，标准条件。干不干？',
  'dialogue.liu_wolf359.repay_loan':
    '来还钱？*（咧嘴一笑，翻了翻账本）*{amount, number}信用点，正好按时。知道什么时候收手、把账结清，我就喜欢这样的玩家。说明你懂这个游戏{captainForm, select, masculine {，老弟} feminine {，妹子} other {}}——不光是赢大的，还得一直留在桌上。',
  'dialogue.liu_wolf359.request_storage':
    '存货？没问题，朋友。后头有块安全的地方——最多{limit, number}单位，没人顺手牵羊，也没人偷看。就当是玩家之间帮个忙。下一场大赌局之前，总得先把赢来的藏好，对吧？',
  'dialogue.liu_wolf359.request_storage.confirm': '那对我的牌局可大有帮助。',
  'dialogue.liu_wolf359.request_storage.decline': '谢谢你照应同桌的玩家。',
  'dialogue.liu_wolf359.retrieve_cargo':
    '来取你的家当？*（往后屋走去）*没问题，朋友。你的货锁得严严实实——比大多数银行还安全，嘴也严一倍。我这就让人把货转回你船上。要是货舱挤了，细节好商量。',
  'dialogue.liu_wolf359.retrieve_cargo.decline': '我先腾点地方。',
  'dialogue.liu_wolf359.region_talk':
    '天狼星盟约，好地方啊！一群想长生不老的有钱人，为了试试运气，买药品都肯多掏钱。电子产品？打折，他们成批成批地造。筹码打折，救命药加价。这就是庄家的规矩。',
};
export default ZH_HANS;
