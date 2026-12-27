/**
 * @fileoverview Simplified Chinese dialogue of Marcus Cole, Father Okonkwo, and Captain
 * Vasquez.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'dialogue.cole_sol.greeting.debtCleared':
    '{register, select, tu {你} other {您}}让我意外了{captainForm, select, masculine {，先生} feminine {，女士} other {}}。大多数人走不到这一步。{register, select, tu {你} other {您}}的账目，归零了。我本来没想到{register, select, tu {你} other {您}}有这个本事。',
  'dialogue.cole_sol.greeting.heatCritical':
    '{register, select, tu {你} other {您}}知道我为何而来{captainForm, select, masculine {，先生} feminine {，女士} other {}}。别再耍花样。别再找借口。{register, select, tu {你} other {您}}要照我说的做，一字不差。否则，我会用别的办法收回投资。坐下。',
  'dialogue.cole_sol.greeting.heatHighNeutral':
    '{register, select, tu {你} other {您}}的时间不多了{captainForm, select, masculine {，先生} feminine {，女士} other {}}。我一直很有耐心。非常有耐心。但耐心是有价的，{register, select, tu {你} other {您}}那份快到期了。我有件差事给{register, select, tu {你} other {您}}。',
  'dialogue.cole_sol.greeting.heatHigh':
    '我警告过{register, select, tu {你} other {您}}。我警告过，{register, select, tu {你} other {您}}不听{captainForm, select, masculine {，先生} feminine {，女士} other {}}。现在，按我的规矩来。我有件差事给{register, select, tu {你} other {您}}。{register, select, tu {你} other {您}}会接的。',
  'dialogue.cole_sol.greeting.heatMediumWarm':
    '我一直在看{register, select, tu {你} other {您}}的数字{captainForm, select, masculine {，先生} feminine {，女士} other {}}。{register, select, tu {你} other {您}}有潜力，但债务的走向令我担忧。别逼我调整条款。',
  'dialogue.cole_sol.greeting.heatMediumNeutral':
    '{register, select, tu {你} other {您}}的账目，开始显出一种规律。我不喜欢的那种{captainForm, select, masculine {，先生} feminine {，女士} other {}}。我们得谈谈还款安排。',
  'dialogue.cole_sol.greeting.heatMedium':
    '{register, select, tu {你} other {您}}的账目，走势不对。这种事我会注意到。什么事我都会注意到{captainForm, select, masculine {，先生} feminine {，女士} other {}}。该谈谈{register, select, tu {你} other {您}}的义务了。',
  'dialogue.cole_sol.greeting.heatLowWarm':
    '啊，{captainForm, select, masculine {先生，} feminine {女士，} other {}}我最可靠的客户。账目一切正常。今天有何贵干？',
  'dialogue.cole_sol.greeting.heatLowNeutral':
    '{register, select, tu {你} other {您}}很准时{captainForm, select, masculine {，先生} feminine {，女士} other {}}。欠债的人能这样，我欣赏。来我办公室，有什么事？',
  'dialogue.cole_sol.greeting.heatLowCold':
    '债务仍未还清{captainForm, select, masculine {，先生} feminine {，女士} other {}}。想必{register, select, tu {你} other {您}}带来了好消息。',
  'dialogue.cole_sol.greeting.heatLow':
    '{register, select, tu {你} other {您}}还敢在这儿露面，胆子不小{captainForm, select, masculine {，先生} feminine {，女士} other {}}。最好是来还钱的。',
  'dialogue.cole_sol.greeting.askOpportunity':
    '{captainRegister, select, tu {你} other {您}}说过，有件事也许值得我花时间？',
  'dialogue.cole_sol.greeting.aboutDebt': '关于我的债务……',
  'dialogue.cole_sol.greeting.askTip': '有什么理财建议吗？',
  'dialogue.cole_sol.greeting.discussBusiness': '我想谈谈生意上的机会。',
  'dialogue.cole_sol.greeting.whatJob': '什么样的差事？',
  'dialogue.cole_sol.greeting.listening': '我在听。',
  'dialogue.cole_sol.greeting.leave': '只是过来看看。我这就走。',
  'dialogue.cole_sol.debt_talk.critical':
    '{register, select, tu {你} other {您}}的债务，不再是谈判的话题。它是事实。而事实，有后果。唯一的问题是，这些后果对{register, select, tu {你} other {您}}有利，还是不利。',
  'dialogue.cole_sol.debt_talk.highNeutral':
    '欠款在涨，还款却停滞不前。我已经够公道了。别把我的冷静当成软弱。',
  'dialogue.cole_sol.debt_talk.high':
    '欠款在涨。还款没有。我已经够公道了。别把我的冷静当成软弱。',
  'dialogue.cole_sol.debt_talk.medium':
    '签字的时候，条款写得很清楚。利息会累积。还款要按时。孰轻孰重，建议{register, select, tu {你} other {您}}自己掂量。',
  'dialogue.cole_sol.debt_talk.lowWarm':
    '账目没有拖欠。条款照旧。继续按时还款，我们之间就不会有麻烦。',
  'dialogue.cole_sol.debt_talk.lowNeutral':
    '十万信用点。外加利息。签字的时候，条款写得很清楚。我要的是按时还款。违约，恐怕……很不明智。',
  'dialogue.cole_sol.debt_talk.low':
    '债务数额不小，还款记录却很难看。我劝{register, select, tu {你} other {您}}把这件事放在首位。我不是有耐心的人。',
  'dialogue.cole_sol.debt_talk.moreTime': '我需要更多时间来还钱。',
  'dialogue.cole_sol.debt_talk.defiant': '有钱了我自然会还。别威胁我。',
  'dialogue.cole_sol.debt_talk.working': '我明白。我正在想办法。',
  'dialogue.cole_sol.payment_plan':
    '时间就是金钱。我的金钱。不过，我并非不讲道理。继续做买卖。按时还款。拿出进展。对有诚意的人，我可以有耐心。',
  'dialogue.cole_sol.payment_plan.thanks':
    '谢谢{captainRegister, select, tu {你} other {您}}的体谅。',
  'dialogue.cole_sol.payment_plan.doBest': '我会尽力的。',
  'dialogue.cole_sol.defiant_response.heated':
    '反抗。真新鲜。也真愚蠢。{register, select, tu {你} other {您}}似乎忘了账本在谁手里。我打一个电话，全星区的空间站都会冻结{register, select, tu {你} other {您}}的账户。接下来要说什么，好好想清楚。',
  'dialogue.cole_sol.defiant_response.neutral':
    '威胁？我只讲事实。事实：{register, select, tu {你} other {您}}欠我钱。事实：我有{register, select, tu {你} other {您}}没有的资源。事实：合作比对抗对双方都好。好好想想自己的处境。',
  'dialogue.cole_sol.defiant_response.cold':
    '威胁？就凭{register, select, tu {你} other {您}}？比{register, select, tu {你} other {您}}更有钱、更有门路的人，我都毁掉过。合作，是{register, select, tu {你} other {您}}唯一可行的选择。好好想想。',
  'dialogue.cole_sol.defiant_response.apologize':
    '{captainRegister, select, tu {你} other {您}}说得对。我道歉。',
  'dialogue.cole_sol.defiant_response.remember': '我会记住的。',
  'dialogue.cole_sol.business':
    '生意。好。我欣赏直截了当。我的人脉遍布星区。情报。机会。对合适的客户，我可以提供……指点。',
  'dialogue.cole_sol.business.whatOpportunities': '什么样的机会？',
  'dialogue.cole_sol.business.anotherTime': '改天再说吧。',
  'dialogue.cole_sol.business_details':
    '市场情报。货物清单。船期安排。用得其所，知识就是利润。当然，这类服务需要信任。而信任，要靠自己赢得。',
  'dialogue.cole_sol.business_details.earnTrust': '怎样才能赢得这份信任？',
  'dialogue.cole_sol.business_details.keepInMind': '我会记住的。',
  'dialogue.cole_sol.earning_trust':
    '简单。每次核查都要过关。把欠款还下来——每一个信用点我都看在眼里，归零的时候，我看得更清楚。错过一次核查，或者拒绝我托付的差事，我同样看在眼里。信任是一本账，船长。别让自己那本出现赤字。',
  'dialogue.cole_sol.earning_trust.understood': '明白。按时还款，信守承诺。',
  'dialogue.cole_sol.ask_tip':
    '理财建议？也好。管理信贷是门本事，掌握它的商人不多。债务是工具——落在不该用的人手里很危险，用对了则很强大。有一点，也许能改善{register, select, tu {你} other {您}}的财务状况……',
  'dialogue.cole_sol.ask_tip.valuable': '很宝贵的建议。谢谢。',
  'dialogue.cole_sol.ask_tip.consider': '我会考虑的。谢谢。',
  'dialogue.cole_sol.cole_threat':
    '送一样东西。以{register, select, tu {你} other {您}}的……能力，够简单了。有个包裹，要在规定的时间，送到指定的地方。办成了，我减免一部分债务。拒绝，{register, select, tu {你} other {您}}的日子会难过得多。',
  'dialogue.cole_sol.cole_threat.take': '这差事我接了。',
  'dialogue.cole_sol.cole_threat.refuse': '我不给任何人跑腿。',
  'dialogue.cole_sol.cole_threat.details': '具体是什么情况？',
  'dialogue.cole_sol.comply':
    '很好。务实很适合{register, select, tu {你} other {您}}。具体情况，看进行中的委托。按时，足量，送到。别问里面是什么。别绕路。彼此心里有数就好。',
  'dialogue.cole_sol.comply.understood': '明白。',
  'dialogue.cole_sol.comply.willDeliver': '东西一定送到。',
  'dialogue.cole_sol.refuse_job':
    '拒绝债主给的活儿。有胆量。愚蠢，但有胆量。这个提议仍然有效。等下去，条件不会变好。{register, select, tu {你} other {您}}的账户余额也不会。我的耐心所剩无几。趁它还在，好好想想。',
  'dialogue.cole_sol.refuse_job.willDo': '行吧。我做。',
  'dialogue.cole_sol.refuse_job.saidNo': '我说了，不干。',
  'dialogue.cole_sol.cole_demand':
    '这不是请求。这不是谈判。{register, select, tu {你} other {您}}有个包裹要送。{register, select, tu {你} other {您}}会送到的。目的地和期限，没有商量余地。失败了，我就开始变卖{register, select, tu {你} other {您}}的资产。先从船开始。',
  'dialogue.cole_sol.cole_demand.willHandle': '我明白。我会办妥的。',
  'dialogue.cole_sol.cole_demand.cannotTakeShip':
    '{captainRegister, select, tu {你} other {您}}不能拿走我的船。',
  'dialogue.cole_sol.comply_demand.neutral':
    '我们打过交道，{register, select, tu {你} other {您}}和我。正因如此，{register, select, tu {你} other {您}}才还有选择。别浪费这次机会。去看进行中的委托。去吧。',
  'dialogue.cole_sol.comply_demand.cold':
    '{register, select, tu {你} other {您}}的债是我的。{register, select, tu {你} other {您}}的日程是我的。余额归零之前，{register, select, tu {你} other {您}}先做什么后做什么，也由我说了算。去看进行中的委托。现在，离开我的办公室，把事办好。',
  'dialogue.cole_sol.comply_demand.done': '包在我身上。',
  'dialogue.cole_sol.debt_cleared':
    '既然账已两清，我就透露一件事。巴纳德星有位工程师。实验性跃迁技术。既然{register, select, tu {你} other {您}}自由了，也许值得花点时间。',
  'dialogue.cole_sol.debt_cleared.aboutEngineer': '再说说这位工程师。',
  'dialogue.cole_sol.debt_cleared.futureBusiness': '我们以后还有生意可做吗？',
  'dialogue.cole_sol.debt_cleared.done': '好。那就到此为止。',
  'dialogue.cole_sol.tanaka_detail':
    '姓田中。在巴纳德星工作。痴迷于某个实验性跃迁驱动项目。一直在找飞行员帮忙做实地测试。也许值得去认识一下。',
  'dialogue.cole_sol.tanaka_detail.lookInto': '我会去看看。',
  'dialogue.cole_sol.tanaka_detail.why':
    '{captainRegister, select, tu {你} other {您}}为什么告诉我这些？',
  'dialogue.cole_sol.tanaka_motive':
    '权当是同行间的礼数。{register, select, tu {你} other {您}}还清了债。这换来了一定的……关照。再说，她的项目要是成了，就有钱可赚。我做事，总有我的算盘。',
  'dialogue.cole_sol.tanaka_motive.ofCourse':
    '那是自然。谢谢{captainRegister, select, tu {你} other {您}}的消息。',
  'dialogue.cole_sol.future_business':
    '也许吧。{register, select, tu {你} other {您}}证明了自己可靠。在我这一行，这很有价值。有机会的时候，我知道去哪儿找{register, select, tu {你} other {您}}。',
  'dialogue.cole_sol.future_business.keepInMind': '我会记住的。',
  'dialogue.cole_sol.future_business.ratherNot': '还是算了吧。',
  'dialogue.cole_sol.region_talk':
    '太阳星域。拥挤，管制严格，资金雄厚。这里的大实验室成箱地生产药品，所以卖得便宜。谷物是另一回事：核心地带的每张嘴，都得靠别人来喂，而饥饿的市场肯出钱。这值得记下。我记下了。',
  'dialogue.okonkwo_ross154.greeting.friendly':
    '{captainNamed, select, yes {{captainName}，} other {}}我亲爱的{captainForm, select, masculine {弟兄} feminine {姊妹} other {朋友}}！{register, select, tu {你} other {您}}一来，这座空间站都亮堂了。今天我能为{register, select, tu {你} other {您}}做些什么？身心都还安好吗？',
  'dialogue.okonkwo_ross154.greeting.warm':
    '欢迎回来，{captainForm, select, masculine {弟兄} feminine {姊妹} other {朋友}}。看到{register, select, tu {你} other {您}}平安，我满心欢喜。群星之间的虚空有时很孤独——这里永远欢迎{register, select, tu {你} other {您}}。',
  'dialogue.okonkwo_ross154.greeting.neutral':
    '愿平安与{register, select, tu {你} other {您}}同在，{captainForm, select, masculine {远行的弟兄} feminine {远行的姊妹} other {远行的人}}。看{register, select, tu {你} other {您}}一路风尘，想必累了。请歇一歇吧。我能帮{register, select, tu {你} other {您}}什么？',
  'dialogue.okonkwo_ross154.greeting.cold':
    '在这里，迷途的人也受欢迎。无论{register, select, tu {你} other {您}}背负着什么重担，救赎的希望总是在的。',
  'dialogue.okonkwo_ross154.greeting.hostile':
    '我在{register, select, tu {你} other {您}}眼中看见了痛苦，{captainForm, select, masculine {弟兄} feminine {姊妹} other {朋友}}。这里是疗愈之地。无论什么黑暗跟随着{register, select, tu {你} other {您}}，都进不了这扇门。',
  'dialogue.okonkwo_ross154.greeting.askFaith':
    '说说{captainRegister, select, tu {你} other {您}}的信仰吧。',
  'dialogue.okonkwo_ross154.greeting.askHelp': '我需要一些帮助。',
  'dialogue.okonkwo_ross154.greeting.leave':
    '只是路过。谢谢{captainRegister, select, tu {你} other {您}}。',
  'dialogue.okonkwo_ross154.faith_talk':
    '信仰就像导航，{captainForm, select, masculine {弟兄} feminine {姊妹} other {朋友}}。迷失在群星间的黑暗里时，总要有什么来指引归途。对有些人来说，是仪器和星图。对另一些人来说，是内心的光。两者都能带{register, select, tu {你} other {您}}平安归港。',
  'dialogue.okonkwo_ross154.faith_talk.beautiful': '这话说得真美。',
  'dialogue.okonkwo_ross154.faith_talk.instruments': '我更愿意相信仪器。',
  'dialogue.okonkwo_ross154.faith_talk.think': '我会想想的。',
  'dialogue.okonkwo_ross154.agree':
    '{register, select, tu {你} other {您}}很有智慧，我的朋友。宇宙浩瀚，充满奇迹。无论我们是在行星的舞步中，还是在陌生人的善意中找到意义，重要的是找到了它。联结。使命。爱。',
  'dialogue.okonkwo_ross154.agree.thanks':
    '谢谢{captainRegister, select, tu {你} other {您}}，让我换了个角度看问题。',
  'dialogue.okonkwo_ross154.agree.gift':
    '{captainRegister, select, tu {你} other {您}}口才真好，神父。',
  'dialogue.okonkwo_ross154.skeptical':
    '这也是一种智慧，{captainForm, select, masculine {弟兄} feminine {姊妹} other {朋友}}。好仪器能救命。可是，再好的导航计算机，也说不出这趟旅程为何重要。那要靠每个灵魂自己去寻找。',
  'dialogue.okonkwo_ross154.skeptical.maybeRight':
    '也许{captainRegister, select, tu {你} other {您}}说得对。',
  'dialogue.okonkwo_ross154.skeptical.ownWay': '我想，人人都会找到自己的路。',
  'dialogue.okonkwo_ross154.help':
    '当然，亲爱的朋友。这座空间站服务于所有穿越虚空的人。药品，心灵的慰藉，风暴中的避风港。是什么压在{register, select, tu {你} other {您}}的心上？',
  'dialogue.okonkwo_ross154.help.whatHelp':
    '{captainRegister, select, tu {你} other {您}}能提供什么样的帮助？',
  'dialogue.okonkwo_ross154.help.knowing':
    '知道有{captainRegister, select, tu {你} other {您}}在这里，就已经是帮助了。',
  'dialogue.okonkwo_ross154.help_details':
    '身体有医治，心灵有指引，有时只是有人倾听。群星之间的虚空是冰冷的，但人的善意，能温暖最黑暗的旅程。{register, select, tu {你} other {您}}永远不必独自面对苦难。',
  'dialogue.okonkwo_ross154.help_details.meansMore':
    '这对我的意义，{captainRegister, select, tu {你} other {您}}想象不到。',
  'dialogue.okonkwo_ross154.help_details.remember':
    '谢谢{captainRegister, select, tu {你} other {您}}，神父。我会记住的。',
  'dialogue.okonkwo_ross154.region_talk':
    '半人马星群是农家之地，{captainForm, select, masculine {弟兄} feminine {姊妹} other {朋友}}。这里的人借着别处的光播种、收割，收成丰厚，谷物的价格便减了几分。可田里长不出电路，电子产品的价格便添了几分。每个地方都得了一样恩赐，也都得学会少一样。',
  'dialogue.vasquez_epsilon.greeting.family':
    '哎呀，{captainForm, select, masculine {是老弟你来了} feminine {是妹子你来了} other {是家里人来了}}！来，{captainNamed, select, yes {{captainName}，} other {}}陪我坐坐。我正想着从前的日子呢，那时候商人们都互相照应。你的船待你怎么样？',
  'dialogue.vasquez_epsilon.greeting.trusted':
    '{captainNamed, select, yes {{captainName}，} other {}}我信得过的朋友！又见到你了，真好。知道吗，这些航线我跑了几十年，看得出来，你是个好人。今天怎么过来了？',
  'dialogue.vasquez_epsilon.greeting.friendly':
    '嘿，{captainNamed, select, yes {{captainName}} other {朋友}}！见到同行总是高兴。每次见你，都比上次更有底气了。船跑得还顺吧？',
  'dialogue.vasquez_epsilon.greeting.warm':
    '哦，又是你！看到你还在外面跑，真好。买卖做得怎么样？',
  'dialogue.vasquez_epsilon.greeting.letterDelivered':
    '欢迎回来，{captainName}。由纪的信在我这儿，放心吧。我能帮你什么？',
  'dialogue.vasquez_epsilon.greeting.metBefore':
    '欢迎回来，{captainNamed, select, yes {{captainName}} other {船长}}。我能帮你什么？',
  'dialogue.vasquez_epsilon.greeting.firstMeeting':
    '欢迎，船长。我是巴斯克斯——以前也在这些星系跑货运。{captainForm, select, masculine {老弟，} feminine {妹子，} other {}}我能帮你什么？',
  'dialogue.vasquez_epsilon.greeting.goodKarma':
    '看得出来，{captainForm, select, masculine {老弟，} feminine {妹子，} other {}}你是个好人——这片星区需要更多你这样的商人。',
  'dialogue.vasquez_epsilon.greeting.badKarma':
    '你身上多了股狠劲儿。这片星区能把人变成这样。',
  'dialogue.vasquez_epsilon.greeting.civilianFriend':
    '听说你在外面一直帮助别人。这才是我记忆里的商人精神。',
  'dialogue.vasquez_epsilon.greeting.loanDueToday':
    '*船长，你那笔{amount}的借款今天到期。相信你没忘吧？*',
  'dialogue.vasquez_epsilon.greeting.loanDueSoon':
    '*友情提醒——你那笔{amount}的借款再过{days}就到期了。*',
  'dialogue.vasquez_epsilon.greeting.loanOwed':
    '*对了，你还欠我{amount}——还剩{days}。*',
  'dialogue.vasquez_epsilon.greeting.tradingTalk': '跟我说说这片星区的贸易吧。',
  'dialogue.vasquez_epsilon.greeting.askTip': '有什么做买卖的消息吗？',
  'dialogue.vasquez_epsilon.greeting.backstory':
    '说说{captainRegister, select, tu {你} other {您}}当年跑船的日子吧。',
  'dialogue.vasquez_epsilon.greeting.askLoan': '我急需借一笔钱。',
  'dialogue.vasquez_epsilon.greeting.repayLoan': '我想还借款。',
  'dialogue.vasquez_epsilon.greeting.yukiMessage': '“我带来了田中由纪的信。”',
  'dialogue.vasquez_epsilon.greeting.debtCleared': '“我的债还清了。接下来呢？”',
  'dialogue.vasquez_epsilon.greeting.stillGreen': '“我在这儿还是个新手。”',
  'dialogue.vasquez_epsilon.greeting.askBarnards':
    '“巴纳德星那边有什么有意思的人吗？”',
  'dialogue.vasquez_epsilon.greeting.metEngineer':
    '“我见到了巴纳德星的那位工程师。她几乎没理我。”',
  'dialogue.vasquez_epsilon.greeting.tanakaTrust':
    '“怎么才能赢得田中的信任？有什么建议吗？”',
  'dialogue.vasquez_epsilon.greeting.tanakaReady':
    '“田中说她准备好了，就等我了。”',
  'dialogue.vasquez_epsilon.greeting.leave': '只是来打个招呼。保重，船长。',
  'dialogue.vasquez_epsilon.greeting.goodKarmaTalk': '能帮人的时候，我尽量帮。',
  'dialogue.vasquez_epsilon.greeting.badKarmaTalk':
    '在外面，有时候不得不做艰难的选择。',
  'dialogue.vasquez_epsilon.request_storage':
    '存货？当然行！我在枢纽站有块安全的地方。最多{limit, number}单位，妥妥当当，等你回来取。就当是商人之间帮个忙——干这行的，得互相照应。',
  'dialogue.vasquez_epsilon.request_storage.confirm': '那可帮了大忙了。',
  'dialogue.vasquez_epsilon.request_storage.decline':
    '谢谢{captainRegister, select, tu {你} other {您}}的好意。',
  'dialogue.vasquez_epsilon.retrieve_cargo':
    '取货？当然！*（翻看寄存记录）*你的东西都好好的。我这就让人转回你船上。要是货舱快满了，告诉我一声——总有办法。',
  'dialogue.vasquez_epsilon.retrieve_cargo.decline': '我先腾点地方。',
  'dialogue.vasquez_epsilon.trading_talk':
    '啊，贸易！退休前我干了整整三十年。这片星区底子好——航线可靠，需求稳定。关键是摸清每个星系需要什么。采矿站永远缺制成品，而拥挤的核心星系肯出高价买谷物。',
  'dialogue.vasquez_epsilon.trading_talk.routes':
    '{captainRegister, select, tu {你} other {您}}推荐哪些航线？',
  'dialogue.vasquez_epsilon.trading_talk.fuel': '长途航线的燃料费好像很高。',
  'dialogue.vasquez_epsilon.trading_talk.thanks':
    '谢谢{captainRegister, select, tu {你} other {您}}的指点。',
  'dialogue.vasquez_epsilon.route_advice':
    '问得好！太阳系、半人马座α、罗斯154这个三角，很适合新手。跃迁距离短，利润不错。等有了本钱，从太阳系运药品到半人马座α也很赚。不过要盯紧燃料——最糟糕的事，莫过于被困在两个星系之间。',
  'dialogue.vasquez_epsilon.route_advice.avoid': '有什么该避开的航线吗？',
  'dialogue.vasquez_epsilon.route_advice.thanks':
    '谢谢{captainRegister, select, tu {你} other {您}}的建议。',
  'dialogue.vasquez_epsilon.fuel_costs':
    '可不是嘛！燃料永远是商人的死对头。我们那会儿，规划航线就像打仗——每次跃迁都要算，每吨货都要值。有条件就升级引擎。效率高了，本钱自己会赚回来。',
  'dialogue.vasquez_epsilon.fuel_costs.profitable': '怎么算一条航线赚不赚？',
  'dialogue.vasquez_epsilon.fuel_costs.thanks':
    '好建议。谢谢{captainRegister, select, tu {你} other {您}}。',
  'dialogue.vasquez_epsilon.ask_tip':
    '当然！我懂的东西，总是乐意跟同行分享。有一条，也许在外面能帮上你……',
  'dialogue.vasquez_epsilon.ask_tip.helpful': '这消息很有帮助。',
  'dialogue.vasquez_epsilon.ask_tip.thanks':
    '谢谢{captainRegister, select, tu {你} other {您}}的消息，船长。',
  'dialogue.vasquez_epsilon.backstory.trusted':
    '在已知空间跑了三十年货运。从一艘破旧的运输船起家，一步步换上了像样的货船。见过星系兴旺又衰落，看着贸易航线一点点变化。可外面还有没人探索过的地方……像孔雀座这样的地方，在召唤爱冒险的人。',
  'dialogue.vasquez_epsilon.backstory.other':
    '我跑这些航线的时候，有些空间站还没建起来呢。从小买卖做起，拼命干活，一个信用点一个信用点地攒。退休后过得挺舒服，可有时候还是想念虚空里的自由。跑成一趟好买卖的那股兴奋劲儿，你懂吧？',
  'dialogue.vasquez_epsilon.backstory.pavonis': '跟我说说孔雀座。',
  'dialogue.vasquez_epsilon.backstory.retire':
    '{captainRegister, select, tu {你} other {您}}为什么退休？',
  'dialogue.vasquez_epsilon.backstory.career': '听起来，这些年真是精彩。',
  'dialogue.vasquez_epsilon.pavonis_hints':
    '孔雀座……这名字我好些年没提过了。它就在外面，在已知航线之外。据说那里稀有矿物丰富，可那趟路……没有增程器，连试都别想试。大多数商人当它是传说，但我见过旧星图。总有一天，会有人带着合适的装备和足够的勇气，跑成那一趟。',
  'dialogue.vasquez_epsilon.pavonis_hints.whereExtender': '哪儿能找到增程器？',
  'dialogue.vasquez_epsilon.pavonis_hints.dangerous': '听起来是趟危险的旅程。',
  'dialogue.vasquez_epsilon.range_extender_hint':
    '这可是个价值百万信用点的问题，对吧？增程器是军用技术，管制极严。不过我听过一些传闻……外围星系的某些人，也许认识什么人，而那人又认识什么人。积累声望，交对朋友，说不定哪天，你就能找到你要找的东西。',
  'dialogue.vasquez_epsilon.range_extender_hint.appreciate':
    '谢谢{captainRegister, select, tu {你} other {您}}告诉我这些。',
  'dialogue.vasquez_epsilon.range_extender_hint.keepInMind': '我会记住的。',
  'dialogue.vasquez_epsilon.retirement_story':
    '主要是年纪大了。反应慢了，而太空从不原谅失误。再说，我攒的钱也够安稳过日子了。可真正的原因？我想帮帮下一代商人。把学到的东西传下去，也许能让几个人少犯我犯过的错。',
  'dialogue.vasquez_epsilon.retirement_story.mistakes': '哪些错误该避免？',
  'dialogue.vasquez_epsilon.retirement_story.generous':
    '{captainRegister, select, tu {你} other {您}}真是慷慨。',
  'dialogue.vasquez_epsilon.routes_to_avoid':
    '避开？那得看你胆子有多大！{safeSystems}算是最安全的了——海盗很少去那儿。距太阳系{distance, number}光年以内的其他地方都是争议区域，海盗不少，出门得有准备。过了{distance, number}光年，那就是海盗的地盘。那边钱好赚，不过去的时候要加满燃料，货舱里也只装赔得起的东西。',
  'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome':
    '那我先在家门口转转。',
  'dialogue.vasquez_epsilon.profitable_routes':
    '其实就是简单的算术。算出这批货能赚多少，再减去跃迁花的燃料钱。长途看着诱人，一算燃料就不一样了。还有，别老把同样的货往同一个市场里送——每卖一次，价格就跌一点，要过一阵才能回来。多换几个地方做买卖。',
  'dialogue.vasquez_epsilon.profitable_routes.runNumbers':
    '跃迁之前，我会先算一算。',
  'dialogue.vasquez_epsilon.mistakes_to_avoid':
    '主要有三个。燃料用到见底——我见过很好的船长，满舱的货，却回不了家。为了省几个信用点拖着不修——疲惫的船，总在最糟的时候坏掉。还有，带着一大笔财富跑到距太阳系{distance, number}光年之外。海盗闻得到值钱货舱的味道。拿我的伤疤当教训，别等自己添了伤疤才懂。',
  'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt':
    '燃料，维修，还有财不外露。记住了。',
  'dialogue.vasquez_epsilon.request_loan':
    '紧急借款？唉，我也有过这种时候——虚空有时会给你出个难题，你就需要人拉一把。{amount, number}信用点，{days, number}天之内还。我相信你还得上，不然咱们也不会谈这个了。',
  'dialogue.vasquez_epsilon.request_loan.accept':
    '我接受这些条件。谢谢{captainRegister, select, tu {你} other {您}}。',
  'dialogue.vasquez_epsilon.request_loan.think': '让我先想想。',
  'dialogue.vasquez_epsilon.repay_loan':
    '来还钱？好！*（查看记录）*{amount, number}信用点，正好按时。我欣赏信守承诺的商人——这一行就靠信任撑着。',
  'dialogue.vasquez_epsilon.repay_loan.pay':
    '信用点在这儿。谢谢{captainRegister, select, tu {你} other {您}}帮忙。',
  'dialogue.vasquez_epsilon.repay_loan.moreTime': '我还需要点时间凑钱。',
  'dialogue.vasquez_epsilon.good_karma_discussion':
    '我就爱听这种话！知道吗，我们那会儿，商人们互相照应。大家明白，帮助别人不光对生意有好处——那本来就是对的事。有你这样的人在外面，这片星区才更好。',
  'dialogue.vasquez_epsilon.good_karma_discussion.together': '大家都得团结。',
  'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight':
    '能帮就帮，我觉得这才对。',
  'dialogue.vasquez_epsilon.bad_karma_discussion':
    '看得出你眼里的沉重，{captainName}。这片星区有时很残酷，会把我们逼进从没想过要进的死角。我见过好商人为了活下去，做了坏选择。重要的是，别忘了你想成为什么样的人。',
  'dialogue.vasquez_epsilon.bad_karma_discussion.survive':
    '为了活下去，该做的我就得做。',
  'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter':
    '我想做得更好，可并不总是那么容易。',
  'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices':
    '有时候根本没有好的选择。',
  'dialogue.vasquez_epsilon.tanaka_message':
    '巴斯克斯慢慢读着信，神情变了——介于悲伤和理解之间。“我那时候就认识田中了。在她姐姐离开之前。告诉她……告诉她，我很高兴她从没放弃。”',
  'dialogue.vasquez_epsilon.tanaka_message.nod': '点点头，告辞离开。',
  'dialogue.vasquez_epsilon.tanaka_message.delivered': '信已送到。',
  'dialogue.vasquez_epsilon.explore_more':
    '“你还嫩着呢。再多跑几个星系——看看这张网络是怎么运转的。外面有不少有意思的人，不过他们得先看到你有了资历。”',
  'dialogue.vasquez_epsilon.explore_more.recommend':
    '“{captainRegister, select, tu {你} other {您}}有什么推荐的星系吗？”',
  'dialogue.vasquez_epsilon.explore_more.getOut': '“我这就去闯闯。”',
  'dialogue.vasquez_epsilon.barnards_engineer':
    '“你的船装的是田中Ⅲ型驱动器吧？听说设计者的女儿在巴纳德星工作。一位姓田中的工程师——在搞驱动器改装。”巴斯克斯凑近了些。“这样的工程师可不是到处都有。值得去认识一下。”',
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp':
    '“下次到巴纳德星，我去找她。”',
  'dialogue.vasquez_epsilon.barnards_engineer.thanks':
    '“谢谢{captainRegister, select, tu {你} other {您}}的消息，船长。”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint':
    '你把债还清了？在这一带，这可不是小事。听着，{captainForm, select, masculine {老弟，} feminine {妹子，} other {}}有个人你该见见。巴纳德星有位姓田中的工程师。她在研究一种实验性跃迁驱动器——需要一位信得过的飞行员。你现在无债一身轻，正是她要找的那种人。',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut':
    '“听起来有意思。我去看看。”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why':
    '“{captainRegister, select, tu {你} other {您}}为什么觉得她会要我帮忙？”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think':
    '“谢谢{captainRegister, select, tu {你} other {您}}，船长。我会考虑的。”',
  'dialogue.vasquez_epsilon.tanaka_recommendation':
    '因为我一直在看你怎么跑船。你说到就到，货送得到，待人也好。在这儿，这比什么资格证都管用。田中不轻易信任人，但只要给她带去需要的东西——电子产品、药品——她会慢慢热络起来的。耐心点就好。',
  'dialogue.vasquez_epsilon.tanaka_recommendation.confidence':
    '“谢谢{captainRegister, select, tu {你} other {您}}这么信任我。”',
  'dialogue.vasquez_epsilon.tanaka_recommendation.headThere':
    '“有机会我就去巴纳德星。”',
  'dialogue.vasquez_epsilon.tanaka_advice':
    '“田中？是啊，她的信任可不白给。给她带研究用的物资——电子产品或者药品。每次{quantity, number}单位。”巴斯克斯敲了敲吧台。“常去露面。等她看出你是认真的，自然会改变态度。”',
  'dialogue.vasquez_epsilon.tanaka_advice.helpful':
    '“很有帮助。谢谢{captainRegister, select, tu {你} other {您}}，船长。”',
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing':
    '“我会继续给她带物资。”',
  'dialogue.vasquez_epsilon.tanaka_patience':
    '“要让田中这样的人信任你，得花时间。常去露面，继续帮她做研究。有机会就带点物资——电子产品，药品。跟倔脾气的人打交道，就得这样。”',
  'dialogue.vasquez_epsilon.tanaka_patience.hearYou':
    '“耐心不是我的强项，不过我听进去了。”',
  'dialogue.vasquez_epsilon.tanaka_patience.keepAt': '“我会坚持的。”',
  'dialogue.vasquez_epsilon.pavonis_prep':
    '“她准备好了，就等你。不过跑那样一趟——你的船得处在最佳状态。船体结实，引擎近乎完美，信用点够买燃料和物资，身上也不能背着债。先把自己的事料理好。”',
  'dialogue.vasquez_epsilon.pavonis_prep.squaredAway':
    '“我会把一切都安排妥当。”',
  'dialogue.vasquez_epsilon.pavonis_prep.howMany': '“大概要多少信用点？”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits':
    '“至少{credits, number}信用点。燃料、物资，再加上应付意外的余量。还有，你得无债一身轻。没有哪个债主会让你欠着钱飞进虚空。”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading':
    '“真不少。我得赶紧做买卖了。”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt':
    '“明白了。谢谢{captainRegister, select, tu {你} other {您}}，船长。”',
  'dialogue.vasquez_epsilon.region_talk':
    '你现在是在波江联邦。工会船坞，本分活计，还有没命烧燃料的工业。这儿矿石便宜——挖得多，炼都炼不完。他们肯花钱买的是氚。运点过来，准有得赚。',
};
export default ZH_HANS;
