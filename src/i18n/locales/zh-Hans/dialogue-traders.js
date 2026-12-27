/**
 * @fileoverview Simplified Chinese dialogue of Rusty, Wei Chen, and Whisper, and the
 * storage lines every storage NPC shares.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'dialogue.storage.storeAsk': '能帮我存些货吗？',
  'dialogue.storage.retrieveAsk': '我想取回寄存的货物。',
  'dialogue.storage.retrieveConfirm': '让我挑挑要拿哪些。',
  'dialogue.rodriguez_procyon.request_storage':
    '存货？行啊，我铺子后头有块稳妥的地方。最多{limit, number}单位，风吹不着，也没人偷看。就当是同行之间帮个忙——咱们靠船吃饭的得互相照应，哪怕我是修船的，你是开船的。',
  'dialogue.rodriguez_procyon.request_storage.confirm': '那可帮了大忙了。',
  'dialogue.rodriguez_procyon.request_storage.decline': '心领了，老锈。',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    '取货？没问题，{captainName}。*（往后头走去）*你的东西都好好的。我这就给你装回船上。要是货舱挤不下，说一声——咱们总有办法。',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline': '我先腾点地方。',
  'dialogue.rodriguez_procyon.greeting.family':
    '哎哟{captainNamed, select, yes {，{captainName}} other {}}！瞧瞧谁回来了。你的船最近对你不错吧？她是个好姑娘——看你怎么照顾她，我就知道。今天老锈能帮你点什么？',
  'dialogue.rodriguez_procyon.greeting.trusted':
    '又见面了，{captainName}。每次见到你的船，她都更精神了。你学会怎么好好待她了。今天来我铺子有什么事？',
  'dialogue.rodriguez_procyon.greeting.friendly':
    '嘿{captainForm, select, masculine {，小伙子} feminine {，姑娘} other {}}！你的船还听话吧？船长懂不懂行，我一眼就看得出来。要我帮什么忙？',
  'dialogue.rodriguez_procyon.greeting.warm':
    '又来了啊？你的船看着还行。比那些一瘸一拐挪进来的破铜烂铁强。要点什么？',
  'dialogue.rodriguez_procyon.greeting.neutral':
    '又一艘船，又一个船长。让我猜猜{captainForm, select, masculine {，小伙子} feminine {，姑娘} other {}}——有东西坏了，还恨不得昨天就修好。出什么毛病了？',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*那笔借款，船长……{amount, number}信用点，今天到期。你的船需要你说话算话。*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*别忘了——你欠我{amount, number}信用点，{days, plural, other {#天}}后到期。你的船可指望着你呢。*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*对了，你还欠我{amount, number}信用点——还剩{days, plural, other {#天}}。*',
  'dialogue.rodriguez_procyon.greeting.shipTalk': '跟我讲讲飞船保养吧。',
  'dialogue.rodriguez_procyon.greeting.askTip': '有什么保养诀窍吗？',
  'dialogue.rodriguez_procyon.greeting.requestLoan': '我急需借一笔钱。',
  'dialogue.rodriguez_procyon.greeting.repayLoan': '我想还借款。',
  'dialogue.rodriguez_procyon.greeting.leave': '现在没什么事。谢了，老锈。',
  'dialogue.rodriguez_procyon.ship_talk':
    '船是活物，知道吗？倒不是说真的活着，可是……她们有性格，有怪癖，有脾气。好好待她，她就平平安安送你回家。怠慢了她，她就趁你最没防备的时候把你撂在虚空里。你的船在跟你说话——你得学会听。',
  'dialogue.rodriguez_procyon.ship_talk.takeCare': '我一直尽量好好照顾我的船。',
  'dialogue.rodriguez_procyon.ship_talk.maintenance': '定期保养很重要。',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    '对我来说，它就是台机器。',
  'dialogue.rodriguez_procyon.ship_talk.interesting': '这想法挺有意思。',
  'dialogue.rodriguez_procyon.ship_care':
    '这话我爱听{captainForm, select, masculine {，小伙子} feminine {，姑娘} other {}}！懂得尊重自己船的船长。等外头情况不妙的时候，她会记得你的好。我见过有些船，为了善待她们的船长，硬是撑过了极限。这不光是保养——你跟她是搭档。',
  'dialogue.rodriguez_procyon.ship_care.team': '我和我的船是一个团队。',
  'dialogue.rodriguez_procyon.ship_care.deserves': '她值得我尽全力照顾。',
  'dialogue.rodriguez_procyon.maintenance_matters':
    '没错！定期保养不光是为了不出故障——当然那也重要。关键是要摸清你这艘船的节奏。引擎的声音变了，船体受力时微微变形，维生系统的循环不一样了。在外头，懂得多才活得久。',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    '具体该留意些什么？',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks': '好建议。谢谢。',
  'dialogue.rodriguez_procyon.what_to_watch':
    '三个数，背熟了。船体低于{hull, number}%，她可能跃迁到一半就裂开——货全得丢进真空。引擎低于{engine, number}%，她可能在两个星系之间撂挑子。维生系统低于{lifeSupport, number}%，她就要让你喘不上气了。三样都别掉到这些数以下，她绝不会辜负你。',
  'dialogue.rodriguez_procyon.what_to_watch.gauges': '我会盯着她的仪表。',
  'dialogue.rodriguez_procyon.just_machine':
    '就是台机器？*（摇摇头）*这你就错了，{captainNamed, select, yes {{captainName}} other {船长}}。机器可不会长出救你一命的怪癖。机器可不会在你最需要的时候硬撑过极限。你的船不只是金属和电路——她是你的命根子。最好从现在起就这么待她。',
  'dialogue.rodriguez_procyon.just_machine.maybeRight': '也许你说得对。',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt': '我会想想你说的话。',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    '对我来说还是台机器。',
  'dialogue.rodriguez_procyon.ask_tip':
    '没问题，{captainNamed, select, yes {{captainName}} other {船长}}。修了二十年船，怎么让她们健健康康的，我多少懂一点。有句话{captainForm, select, masculine {，小伙子} feminine {，姑娘} other {}}，说不定以后能给你省点麻烦……',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble': '这能给我省不少麻烦。',
  'dialogue.rodriguez_procyon.ask_tip.thanks': '谢谢你的保养建议。',
  'dialogue.rodriguez_procyon.request_loan':
    '急着借钱？{amount, number}信用点……*（在工装上擦了擦手）*唉，船要修、兜里又没钱，那滋味我懂。这钱我可以先垫给你，但{days, plural, other {#天}}之内得还我。公道吧？',
  'dialogue.rodriguez_procyon.request_loan.accept': '我接受这些条件。谢谢。',
  'dialogue.rodriguez_procyon.request_loan.think': '让我先想想。',
  'dialogue.rodriguez_procyon.repay_loan':
    '来还钱？*（在工装上擦了擦手）*说话算话，好样的，{captainName}。{amount, number}信用点，对吧？你的船会为你骄傲的——她就喜欢靠得住的人。',
  'dialogue.rodriguez_procyon.repay_loan.pay': '钱在这儿。谢谢你帮忙。',
  'dialogue.rodriguez_procyon.repay_loan.moreTime': '我还需要点时间凑钱。',
  'dialogue.rodriguez_procyon.region_talk':
    '这儿是太阳星域，年轻人。核心地带挤得要命，规矩比船壳还厚。好处是有大实验室——药品便宜，正好把医药箱塞满。坏处是谷物贵得很。人太多，连一块农田都看不见。运谷物进来的船，走的时候轻了一大截，钱袋可鼓了一大截。',
  'dialogue.chen_barnards.greeting.friendly':
    '嘿，{captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {老弟} feminine {妹子} other {朋友}}}}！又见面了，真好。船还听话吧？',
  'dialogue.chen_barnards.greeting.warm': '哦，是你。生意咋样？船没散架吧？',
  'dialogue.chen_barnards.greeting.neutral':
    '又一个跑买卖的。停靠费交了？行。要啥{captainForm, select, masculine {，老弟} feminine {，妹子} other {}}？',
  'dialogue.chen_barnards.greeting.cold': '又是你。有事快说。我还得干活。',
  'dialogue.chen_barnards.greeting.hostile': '不想惹麻烦。有事说事，说完走人。',
  'dialogue.chen_barnards.greeting.smallTalk': '就是聊聊。活儿怎么样？',
  'dialogue.chen_barnards.greeting.askTip': '码头上有什么门道能教教我吗？',
  'dialogue.chen_barnards.greeting.aboutYou': '说说你自己吧。',
  'dialogue.chen_barnards.greeting.badDeals': '坏买卖有多大风险，我懂。',
  'dialogue.chen_barnards.greeting.authorities':
    '怎么才能不惹上当局？有什么建议吗？',
  'dialogue.chen_barnards.greeting.helpPeople': '能帮人的时候，我尽量帮。',
  'dialogue.chen_barnards.greeting.boreStation': '“7号钻探站是怎么回事？”',
  'dialogue.chen_barnards.greeting.tanakaGossip': '“你了解田中吗？”',
  'dialogue.chen_barnards.greeting.tanakaProgress': '“田中最近怎么样？”',
  'dialogue.chen_barnards.greeting.leave': '现在没什么事。保重。',
  'dialogue.chen_barnards.afterStory.advice': '能给我点建议吗？',
  'dialogue.chen_barnards.afterStory.thanks': '谢谢你跟我说这些。',
  'dialogue.chen_barnards.small_talk':
    '活儿就是活儿。码头不会自己转。船来，船走。有的船长懂行，有的嘛……待久了，一眼就分得出。',
  'dialogue.chen_barnards.small_talk.boring': '听着挺无聊的。',
  'dialogue.chen_barnards.small_talk.honest': '踏实的活儿就是好活儿。',
  'dialogue.chen_barnards.small_talk.getBack': '不耽误你干活了。',
  'dialogue.chen_barnards.boring_response':
    '无聊？对你来说也许吧。可每艘船平安停靠，每批货送到地方……这些都要紧。不是非得刺激才算重要。',
  'dialogue.chen_barnards.boring_response.sorry':
    '你说得对。我没有看不起的意思。',
  'dialogue.chen_barnards.boring_response.ifYouSay': '你说是就是吧。',
  'dialogue.chen_barnards.honest_work':
    '就是。以前觉得刺激才是一切。冒险，赌一把，赚大钱……后来懂了。活儿稳，钱稳，脚下的地也稳。这就值了。',
  'dialogue.chen_barnards.honest_work.story': '听起来背后有故事。',
  'dialogue.chen_barnards.honest_work.wise': '说得真好。谢谢你陪我聊。',
  'dialogue.chen_barnards.honest_work_story':
    '陈薇看了你好一会儿。“也许有吧。等我跟你再熟点，再来问我。”',
  'dialogue.chen_barnards.honest_work_story.holdYou': '行。那我可记住了。',
  'dialogue.chen_barnards.backstory.trusted':
    '既然你问了……我以前有自己的船，自己当船长。“鸿运号”。觉得自己聪明，别人不敢冒的险我敢。跟错的人做了一笔坏买卖，然后……唉，现在我在码头干活。船没了，船员散了。可我还在。',
  'dialogue.chen_barnards.backstory.other':
    '以前有过自己的船。做了笔坏买卖，信错了人。全赔光了。都是老早的事了。码头待我不薄。',
  'dialogue.chen_barnards.backstory.sorry': '遇上这种事，真替你难过。',
  'dialogue.chen_barnards.backstory.whatDeal': '是什么样的坏买卖？',
  'dialogue.chen_barnards.backstory.mistakes': '谁都会犯错。',
  'dialogue.chen_barnards.backstory_2':
    '谢了。总之，学到教训了。现在我帮别的船长避免犯同样的错。好多年轻气盛的来这儿，以为自己什么都懂。他们肯听，我就劝两句。',
  'dialogue.chen_barnards.bad_deal':
    '那笔买卖？替一个中间商跑货，他拍胸脯说手续干净。不干净。海关扣了船，中间商卷了我全部家当跑了。总之，学到教训了。现在我帮别的船长避免犯同样的错。',
  'dialogue.chen_barnards.wei_advice':
    '两条。成交之前，先弄清对方是谁——多打听，查查底细。还有，别把全部家当押在一趟上。留够本钱，坏买卖让你疼一下，不至于要你命。当年要有人跟我说就好了。',
  'dialogue.chen_barnards.wei_advice.remember': '我会记住的。',
  'dialogue.chen_barnards.ask_tip':
    '码头上的门道？行。在这儿干了好些年，怎么保住货、保住船，学了几样。有一条，说不定在外头用得上……',
  'dialogue.chen_barnards.ask_tip.helpful': '真有用。谢谢！',
  'dialogue.chen_barnards.ask_tip.appreciate': '知道了。多谢。',
  'dialogue.chen_barnards.bad_deal_sympathy':
    '嗯……从你眼睛里看得出来。你做过一些艰难的选择，是吧？这片星区不是总给你干干净净的路。有时候，为了活下去，该做的就得做。我懂。',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    '没错。有时候根本没有好的选择。',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    '能做得更好的时候，我会尽力。',
  'dialogue.chen_barnards.bad_deal_sympathy.survival': '活下去最要紧。',
  'dialogue.chen_barnards.authority_advice':
    '当局找你麻烦？唉，跟官家闹僵的船长，我见多了。最好的办法？低调点，交罚款，别再给他们由头盯上你。你肯等，时间一长，大多数过节也就淡了。',
  'dialogue.chen_barnards.authority_advice.goodAdvice': '好建议。谢谢你提醒。',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    '有时候他们让人想清白都难。',
  'dialogue.chen_barnards.good_karma_response':
    '那挺好。这片星区就缺这样的人。太多船长只顾自己。你帮了别人，话会传开。别人怎么看你，就不一样了。',
  'dialogue.chen_barnards.good_karma_response.lookOut': '大家都得互相照应。',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    '我觉得这么做是对的。',
  'dialogue.chen_barnards.station_gossip.ready':
    '“后面泊位有个工程师。姓田中。平时不怎么跟人来往。搞驱动系统什么的——我一点也不懂。”她朝工程区瞥了一眼。“你也跑过不少地方了，她没准真肯跟你聊。下回停靠，去看看。”',
  'dialogue.chen_barnards.station_gossip.notYet':
    '“后面泊位有个工程师。姓田中。平时不怎么跟人来往。搞驱动系统什么的——我一点也不懂。”她耸耸肩。“不过她不是谁都搭理。得先看你真在虫洞网络里跑过，才肯理你。也不能怪她。”',
  'dialogue.chen_barnards.station_gossip.keepInMind': '“我会记住的。”',
  'dialogue.chen_barnards.station_gossip.driveSystems': '“什么样的驱动系统？”',
  'dialogue.chen_barnards.drive_systems':
    '“说不上来。”陈薇耸耸肩。“有回听她嘀咕航程什么的。让船跑到它本来跑不到的地方。你自己问她吧，要是她肯搭理你。”',
  'dialogue.chen_barnards.drive_systems.maybe': '“也许我会的。”',
  'dialogue.chen_barnards.tanaka_gossip':
    '“她做研究，老是缺东西。电子产品，药品——这一类的。随便哪样，带{quantity, number}单位给她，她会记着。”陈薇压低了声音。“她不是会开口求人的人，但也不会拒绝。”',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '“知道了。谢谢。”',
  'dialogue.chen_barnards.tanaka_gossip.canManage': '“5单位？我办得到。”',
  'dialogue.chen_barnards.tanaka_progress':
    '“田中最近提过你的名字。她慢慢放下戒心了，不过还是很小心。接着给她带研究用的东西——电子产品或者药品。她嘴上不说，心里有数。”',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '“我会坚持的。”',
  'dialogue.chen_barnards.tanaka_progress.headsUp': '“谢谢你告诉我。”',
  'dialogue.chen_barnards.region_talk':
    '太阳星域。挤，到处是规矩，到处是检查员。不过大实验室多，药品就便宜。谷物？谷物贵。嘴太多，地太少。',
  'dialogue.whisper_sirius.request_storage':
    '寄存货物……我为重要的客户备有安全的场所。最多{limit, number}单位，妥善保管，直到{register, select, tu {你} other {您}}回来。权当同道之间的一点服务。',
  'dialogue.whisper_sirius.request_storage.confirm': '那会很有帮助。',
  'dialogue.whisper_sirius.request_storage.decline': '知道有这个选择就好。',
  'dialogue.whisper_sirius.retrieve_cargo':
    '取回货物……是的，{register, select, tu {你} other {您}}的东西都妥善保管着。我这就让人转回船上。请留意，如果货舱已满，有些东西可能得继续寄存。',
  'dialogue.whisper_sirius.retrieve_cargo.decline': '我先腾些空间。',
  'dialogue.whisper_sirius.greeting.trusted':
    '我一直在等{register, select, tu {你} other {您}}{captainNamed, select, yes {，{captainName}} other {{captainForm, select, masculine {，先生} feminine {，女士} other {}}}}。我们需要谈谈。',
  'dialogue.whisper_sirius.greeting.friendly':
    '很高兴见到{register, select, tu {你} other {您}}。我有些有意思的东西。',
  'dialogue.whisper_sirius.greeting.warm': '啊，一张熟面孔。来找情报？',
  'dialogue.whisper_sirius.greeting.neutral':
    '欢迎{captainForm, select, masculine {，先生} feminine {，女士} other {}}。我经营的是情报。{register, select, tu {你} other {您}}需要什么？',
  'dialogue.whisper_sirius.greeting.cold': '情报是要花信用点的。',
  'dialogue.whisper_sirius.greeting.wanted':
    '听说，当局对{register, select, tu {你} other {您}}产生了兴趣。',
  'dialogue.whisper_sirius.greeting.outlaws':
    '有传言说，{register, select, tu {你} other {您}}在地下世界结交了一些有意思的人。',
  'dialogue.whisper_sirius.greeting.clean':
    '{register, select, tu {你} other {您}}那清白的记录，能打开某些门。',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '\n\n*{register, select, tu {你} other {您}}的{credits}借款今日到期。请按约归还。*',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '\n\n*提醒：{register, select, tu {你} other {您}}的{credits}借款将在{days, plural, other {#天}}后到期。*',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*未偿还借款：{credits}，剩余{days, plural, other {#天}}。*',
  'dialogue.whisper_sirius.greeting.intel':
    '说说{captainRegister, select, tu {你} other {您}}的情报服务吧。',
  'dialogue.whisper_sirius.greeting.askTip': '有什么做买卖的消息吗？',
  'dialogue.whisper_sirius.greeting.requestLoan': '我急需借一笔钱。',
  'dialogue.whisper_sirius.greeting.repayLoan': '我想还借款。',
  'dialogue.whisper_sirius.greeting.patrols': '我需要当局巡逻规律的情报。',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    '有关于法外之徒动向的情报吗？',
  'dialogue.whisper_sirius.greeting.allKinds':
    '听说{captainRegister, select, tu {你} other {您}}跟各种各样的人都打交道。',
  'dialogue.whisper_sirius.greeting.leave': '现在没什么事。下次再见。',
  'dialogue.whisper_sirius.intel_business':
    '情报，是这片星区最值钱的商品。市场行情，船期安排，海关的规律……什么东西往哪里去，何时动身，我都知道。用得其所，知识就是利润。',
  'dialogue.whisper_sirius.intel_business.whatKind':
    '{captainRegister, select, tu {你} other {您}}有什么样的情报？',
  'dialogue.whisper_sirius.intel_business.cost':
    '{captainRegister, select, tu {你} other {您}}的服务收费多少？',
  'dialogue.whisper_sirius.intel_business.maybeBack': '有意思。我也许会再来。',
  'dialogue.whisper_sirius.intel_details.trusted':
    '对信赖的客户，我会提前示警。海关清查，检查安排，执法规律。这些情报，能让货物清单变得……灵活。',
  'dialogue.whisper_sirius.intel_details.friendly':
    '市场情报，货运清单，价格走势。我也听得到传闻——有些比另一些可靠。对老客户，我会分享更好的来源。',
  'dialogue.whisper_sirius.intel_details.basic':
    '基本市场数据，船期安排，星区的一般新闻。标准的情报套餐。与我建立起关系，就能接触到……更深层的情报。',
  'dialogue.whisper_sirius.intel_details.useful': '这可能非常有用。',
  'dialogue.whisper_sirius.intel_details.ownInfo': '我更喜欢自己收集情报。',
  'dialogue.whisper_sirius.intel_prices.family':
    '对家人……情报自由流动。权当是对你我共同成功的投资。',
  'dialogue.whisper_sirius.intel_prices.trusted':
    '信赖的客户享有优惠价。比标准价低百分之十五。信赖是稀有商品——我自当相应回报。',
  'dialogue.whisper_sirius.intel_prices.warm':
    '老客户可享小小的折扣。比标价低百分之十。忠诚自有其特权，情报行当也不例外。',
  'dialogue.whisper_sirius.intel_prices.standard':
    '按标准价收费。信用点换情报，情报换信用点。简单的交易。',
  'dialogue.whisper_sirius.intel_prices.fair':
    '很公道。我也许会需要{captainRegister, select, tu {你} other {您}}的服务。',
  'dialogue.whisper_sirius.intel_prices.keepInMind': '我会记住的。',
  'dialogue.whisper_sirius.ask_tip':
    '分享出去的知识，会成倍增长。我这里有一样东西，{register, select, tu {你} other {您}}也许会感兴趣……',
  'dialogue.whisper_sirius.ask_tip.appreciate':
    '多谢{captainRegister, select, tu {你} other {您}}的情报。',
  'dialogue.whisper_sirius.ask_tip.useful': '很有用。谢谢。',
  'dialogue.whisper_sirius.request_loan':
    '紧急借款……{amount, number}信用点可不是小数目。但信赖一旦建立，就当珍重。我可以安排，前提是在{days, plural, other {#天}}之内归还。',
  'dialogue.whisper_sirius.request_loan.accept': '我接受这些条件。',
  'dialogue.whisper_sirius.request_loan.think': '让我考虑一下。',
  'dialogue.whisper_sirius.repay_loan':
    '归还借款……是的，我看到记录了。{amount, number}信用点，如约。{register, select, tu {你} other {您}}履约及时，我记下了，也很欣赏。',
  'dialogue.whisper_sirius.repay_loan.pay': '信用点在这儿。',
  'dialogue.whisper_sirius.repay_loan.moreTime': '我还需要时间筹钱。',
  'dialogue.whisper_sirius.authority_intel':
    '巡逻规律……敏感的情报。但对处在{register, select, tu {你} other {您}}这种境地的人来说，也许性命攸关。当局走的是可以预测的路线——为了效率，不得不如此。我可以分享我所知道的，但这类情报价格不菲。',
  'dialogue.whisper_sirius.authority_intel.needHelp': '能得到的帮助我都需要。',
  'dialogue.whisper_sirius.authority_intel.layLow': '也许我该避避风头。',
  'dialogue.whisper_sirius.outlaw_intel':
    '法外之徒的动向……以{register, select, tu {你} other {您}}清白的记录，这个请求倒很有意思。当局会为这种情报出高价。我可以提供已知走私路线和海盗巢穴的详情，但请三思——知道这些，会改变别人看待{register, select, tu {你} other {您}}的眼光。',
  'dialogue.whisper_sirius.outlaw_intel.threats': '我得知道外面有什么威胁。',
  'dialogue.whisper_sirius.outlaw_intel.ignorance': '也许不知道更安全。',
  'dialogue.whisper_sirius.threats_out_there':
    '那就仔细听好。海盗挑选猎物，而不是偶然撞上。{systems}一带的航线最安全，不过即便那里，也没有绝对的把握。距太阳系{distance, number}光年以内，其余都是争议区域，海盗时常出猎。再往外，便是海盗的天下。',
  'dialogue.whisper_sirius.threats_out_there.whatElse': '还有什么会引来他们？',
  'dialogue.whisper_sirius.what_draws_them':
    '他们会看货物清单：舱里的货价值{low}，会引来他们的目光；价值{high}，会让他们移不开眼。引擎低于{engine, number}%，等于告诉他们{register, select, tu {你} other {您}}跑不掉。而货舱里若有低调运送的货……他们似乎总能知道。好的传感器阵列有帮助：先看见他们，才不会先被他们看见。与法外之徒为伍，航线会变得友善；赢得当局的信赖，巡逻队便不会离得太远。',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    '那我就知道该提防什么了。',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    '的确如此。情报从星区的每个角落流来。{register, select, tu {你} other {您}}那……复杂的名声，能打开对别人紧闭的门。{captainForm, select, masculine {有人说：“他是朋友。”也有人说：“他是敌人。”} feminine {有人说：“她是朋友。”也有人说：“她是敌人。”} other {有人视{register, select, tu {你} other {您}}为朋友，有人视{register, select, tu {你} other {您}}为敌人。}}在我这一行，像{register, select, tu {你} other {您}}这样的人，格外值得留意。',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    '我尽量给自己留好每一条路。',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    '有时候总得选边站。',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    '名声不过是另一种工具。',
  'dialogue.whisper_sirius.region_talk':
    '天狼星盟约。富有，并在安逸中老去。这里人人都想再活十年，药品的价格也因此高出一截。电子产品则相反，他们大量生产，价格便低了一截。其中的意味，请自行体会。',
};
export default ZH_HANS;
