/** @fileoverview Simplified Chinese narrative events, newsfeed, and economic events. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'narrative.dockworker.approach': '等候放行时，一名码头工人悄悄凑了过来。',
  'narrative.choice.mindOwnBusiness': '“少管闲事。”',
  'narrative.cole.message': '马库斯·科尔发来一条消息。',
  'narrative.dock_sol_first.0': '太阳系空间站。人类文明的心脏。',
  'narrative.dock_sol_first.1': '庞大。闪耀。昂贵。',
  'narrative.dock_sol_first.2': '你觉得自己非常渺小，也非常穷。',
  'narrative.dock_sol_first.choice.work': '该干活了。',
  'narrative.dock_barnards_first.0': '停靠夹锁合拢，船身一阵抖动。',
  'narrative.dock_barnards_first.1':
    '巴纳德星的空间站比你想象的小——是座改装过的采矿平台。',
  'narrative.dock_barnards_first.2':
    '一名码头工人挥手引你驶向3号泊位。她的工装上印着褪色的“陈”字。',
  'narrative.dock_barnards_first.choice.wave': '挥手回应，前往贸易站。',
  'narrative.dock_barnards_first.choice.introduce': '停下来自我介绍。',
  'narrative.dock_barnards_first.choice.ignore': '不理她，查看货物清单。',
  'narrative.dock_generic_rumor.tip':
    '“听说{system}的{good, select, grain {谷物} ore {矿石} tritium {氚} parts {零件} medicine {药品} electronics {电子产品} other {{good}}}价格涨上天了。随口一提。”',
  'narrative.dock_generic_rumor.vague': '“外面的行情在变。睁大眼睛吧。”',
  'narrative.dock_generic_rumor.choice.thanks': '“谢谢你的消息。”',
  'narrative.dock_beyond_the_lanes_rumor.0':
    '等候放行时，一名码头工人悄悄凑了过来。',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '“你跟那些老手聊过吗？有人赌咒发誓，说有些航线哪张星图上都没有。虫洞网络之外的地方。”',
  'narrative.dock_beyond_the_lanes_rumor.2':
    '她耸耸肩。“多半只是跑船人瞎扯。但谁知道呢？”',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '“有意思。上哪儿能打听到更多？”',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '“光是已知航线就够我操心的了。”',
  'narrative.dock_barnards_engineer_rumor.1':
    '“嘿，你用的是田中驱动器，对吧？听说设计者的女儿就在巴纳德星工作。在搞什么实验性驱动技术——能让飞船跑得比虫洞网络能到的地方还远。”',
  'narrative.dock_barnards_engineer_rumor.2':
    '他压低了声音。“不过，她挑合作对象可挑得很。”',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '“谢谢。也许值得去一趟。”',
  'narrative.dock_cheap_fuel.0': '停靠时，一名机械师注意到了你的燃料表。',
  'narrative.dock_cheap_fuel.1':
    '“快见底了吧？我可以私下给你加点。半价，什么都不问。”',
  'narrative.dock_cheap_fuel.choice.deal': '“成交。把燃料给我加到{fuel}。”',
  'narrative.dock_cheap_fuel.choice.no': '“不用了，我就喜欢刺激。”',
  'narrative.dock_region_sol_sphere.0':
    '太阳星域海关。每个泊位都排着队，每条队伍前都有一块写字夹板。',
  'narrative.dock_region_sol_sphere.1':
    '一名官员敲了敲表格。“泊位许可、货物申报、船体证明。除非有紧急情况？”',
  'narrative.dock_region_sol_sphere.choice.forms': '填好表格，排队等候。',
  'narrative.dock_region_sol_sphere.choice.jump': '编个紧急情况，插队。',
  'narrative.dock_region_centauri_cluster.0':
    '半人马星群靠收成过日子。停靠坪上摆着一张长桌，堆满了新鲜面包和薯类。',
  'narrative.dock_region_centauri_cluster.1':
    '一位农民招呼你过去。“坐。吃。在我们这儿，没人饿着肚子谈生意。”',
  'narrative.dock_region_centauri_cluster.choice.share': '坐下来一起吃。',
  'narrative.dock_region_centauri_cluster.choice.decline':
    '道声谢，继续办正事。',
  'narrative.dock_region_sirius_compact.0':
    '天狼星盟约的钱，总有办法把每个码头都变成宴会。今晚是一场盛宴，人人手里都端着酒杯。',
  'narrative.dock_region_sirius_compact.1':
    '一名侍者递给你一杯酒。“盟约敬所有来客。请务必赏光。”',
  'narrative.dock_region_sirius_compact.choice.toast': '举杯，诚心相敬。',
  'narrative.dock_region_sirius_compact.choice.slip':
    '走的时候顺手揣走银餐具。',
  'narrative.dock_region_eridani_federation.0':
    '工会纠察队围在船坞大门口。倒也不算堵门，只是站得非常近。',
  'narrative.dock_region_eridani_federation.1':
    '一名戴安全帽的女子指着你的船体。“联邦船坞正在停工。跑船的，请尊重纠察线。”',
  'narrative.dock_region_eridani_federation.choice.respect':
    '尊重纠察线，等待停工结束。',
  'narrative.dock_region_eridani_federation.choice.cross':
    '越过纠察线，照看你的货物。',
  'narrative.dock_region_outer_reach.0':
    '在外缘星域，没人问你运的是什么。一名男子靠在你气闸旁的一只货箱上，双手摆在明处。箱上的印字表明它属于空间站诊所。',
  'narrative.dock_region_outer_reach.1':
    '“你从没见过这只箱子。”他说，然后等着你走开。',
  'narrative.dock_region_outer_reach.choice.lookAway': '走开，什么也不说。',
  'narrative.dock_region_outer_reach.choice.tellClinic': '告诉诊所箱子在哪儿。',
  'narrative.jump_salvage.0': '传感器发出提示音。前方有碎片区。',
  'narrative.jump_salvage.1': '看着像个货柜。也许还是完好的。',
  'narrative.jump_salvage.choice.investigate': '查看残骸。',
  'narrative.jump_salvage.choice.keepMoving': '继续前进。',
  'narrative.jump_salvage_result.0': '你撬开了封口。里面是一箱备用零件。',
  'narrative.jump_salvage_result.1': '打捞权。谁捡到归谁。',
  'narrative.jump_salvage_result.choice.load': '装上船。',
  'narrative.jump_quiet_moment.0': '虫洞航行很平稳。平稳得异乎寻常。',
  'narrative.jump_quiet_moment.1': '有那么一刻，舷窗外的星星看起来近乎安详。',
  'narrative.jump_quiet_moment.2':
    '你好奇此刻还有多少货船船长也在外面，独自想着心事。',
  'narrative.jump_quiet_moment.choice.enjoy': '享受这份宁静。',
  'narrative.jump_quiet_moment.choice.work': '继续干活。',
  'narrative.jump_strange_signal.0': '通讯阵列捕捉到一个信号。很老。不断循环。',
  'narrative.jump_strange_signal.1':
    '听起来像求救信标，但加密方式已经过时了几百年。',
  'narrative.jump_strange_signal.2': '不管是谁发的，都早已不在了。',
  'narrative.jump_strange_signal.choice.log': '记下坐标，继续前进。',
  'narrative.jump_strange_signal.choice.ignore': '不去管它。不关你的事。',
  'narrative.time_debt_warning.1':
    '“您还欠着我钱{captainForm, select, masculine {，先生} feminine {，女士} other {}}。利息每月都在涨。债没还清之前，您赚的每一笔都有我一份。”',
  'narrative.time_debt_warning.choice.delete': '删除消息。',
  'narrative.cole_first_payment_hint.1':
    '“很好。您开窍了{captainForm, select, masculine {，先生} feminine {，女士} other {}}。”一阵停顿。“不过，还我钱只是第一步——真正脱离这种生活的船长？他们一路上都交对了朋友。”',
  'narrative.cole_first_payment_hint.choice.keepInMind': '“我会记住的。”',
  'narrative.cole_favor_offer.0': '马库斯·科尔的一条消息正等着你。',
  'narrative.cole_favor_offer.choice.take': '接下这活儿。',
  'narrative.time_news_broadcast.0':
    '新闻频道沙沙地响了起来，随后化为一片静电噪音。',
  'narrative.cond_low_fuel.0': '燃料警示灯一个劲地闪。',
  'narrative.cond_low_fuel.1': '你敲了敲它。它还在闪。',
  'narrative.cond_low_fuel.2': '燃料快见底了。',
  'narrative.cond_low_fuel.choice.topOff': '该把燃料加满了。',
  'narrative.cond_hull_damage.0': '一声低沉的呻吟在船体中回荡。',
  'narrative.cond_hull_damage.1': '上次打的补丁还撑着，但也只是勉强。',
  'narrative.cond_hull_damage.2': '再狠狠挨一下，你就得呼吸真空了。',
  'narrative.cond_hull_damage.choice.repair': '提醒自己：找个维修船坞。',
  'narrative.cond_debt_free.0': '你盯着账目。又看了一遍。',
  'narrative.cond_debt_free.1': '零。你什么都不欠了。',
  'narrative.cond_debt_free.2':
    '重担卸下了。自从买下这艘船以来，你第一次能喘口气。',
  'narrative.cond_debt_free.3': '也许该看看前方的空间站有什么机会了。',
  'narrative.cond_debt_free.choice.free': '我自由了。',
  'narrative.passenger_complaint_comfort.0': '乘客抱怨舱室太挤。',
  'narrative.passenger_complaint_comfort.1': '看得出来，对方很不舒服。',
  'narrative.passenger_complaint_comfort.choice.apologize':
    '道歉，并送上茶点。',
  'narrative.passenger_complaint_comfort.choice.freighter':
    '这是货船，不是游轮。',
  'narrative.passenger_complaint_comfort.choice.ignore': '不理会抱怨。',
  'narrative.passenger_wealthy_tip.0': '那位富豪乘客对你的服务印象深刻。',
  'narrative.passenger_wealthy_tip.1': '对方给了一笔慷慨的小费。',
  'narrative.passenger_wealthy_tip.choice.accept': '欣然收下。',
  'narrative.passenger_wealthy_tip.choice.decline': '礼貌谢绝。',
  'narrative.passenger_family_children.0': '孩子们开始坐不住了。',
  'narrative.passenger_family_children.1': '父母一脸歉意。',
  'narrative.passenger_family_children.choice.cockpit': '带他们参观驾驶舱。',
  'narrative.passenger_family_children.choice.snacks': '给他们一些零食。',
  'narrative.passenger_family_children.choice.ignore': '不去理会。',
  'narrative.dock_barnards_pre_tanaka.0': '你四处打听一位改装驱动器的工程师。',
  'narrative.dock_barnards_pre_tanaka.1':
    '一名码头技工打量着你。“田中？对，她在这儿。不过她不跟菜鸟飞行员说话。”',
  'narrative.dock_barnards_pre_tanaka.2':
    '“她要的是见过世面的飞行员——到过足够多的港口，证明自己不是只在一条航线上来回跑。”',
  'narrative.dock_barnards_pre_tanaka.choice.howMany': '“要去过多少港口才算？”',
  'narrative.dock_barnards_pre_tanaka.choice.back': '“我会回来的。”',
  'narrative.dock_barnards_pre_tanaka_followup.0':
    '“比你去过的多。”码头技工掰着手指数了数。',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '“多去些星系。熟悉熟悉这个网络。等你有了资历，她自然会注意到。”',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '“明白。我先多跑些地方。”',
  'narrative.tanaka_intro.0':
    '一名身穿工程师工装的女子看着你的船停靠。你走出气闸时，她迎了上来。',
  'narrative.tanaka_intro.1':
    '“田中驱动器。如果我没看错，是Ⅲ型{captainForm, select, masculine {，先生} feminine {，女士} other {}}。”',
  'narrative.tanaka_intro.2': '她绕着你的船走了一圈，手轻轻抚过船体。',
  'narrative.tanaka_intro.3':
    '“我是田中由纪。这台驱动器是我设计的。准确地说，是家父设计的。我做了改进。”',
  'narrative.tanaka_intro.choice.goodDrive': '“这是台好驱动器。很可靠。”',
  'narrative.tanaka_intro.choice.theTanaka': '“您就是那位田中？我听说过您。”',
  'narrative.tanaka_intro.choice.whatWant': '“您有什么事？”',
  'news.open': '新闻频道沙沙地响了起来。',
  'news.close': '信号消散在静电噪音中。',
  'news.listen': '继续听。',
  'news.off': '关掉。',
  'news.snippet.tradeDisputes':
    '“……内外殖民地之间的贸易争端仍在持续。商品价格依旧波动不定……”',
  'news.snippet.solAssembly':
    '“……太阳系议会今年第四次投票决定：推迟就‘是否举行投票’进行的投票……”',
  'news.snippet.altairChoir':
    '“……牛郎星居住舱合唱团在星际艺术节上夺得头奖，不过评委承认，传输延迟让现场环节‘很有意思’……”',
  'news.snippet.rossPark':
    '“……罗斯154的首座公园隆重开放。园内有一棵树。这棵树已经有了自己的粉丝团……”',
  'news.snippet.calendars':
    '“……提醒各位，外围殖民地的标准历法和太阳系的标准历法仍然相差三天，而两边的委员会都坚称错的是对方……”',
  'news.snippet.handball':
    '“……体育消息，鲸鱼座τ彗星队在零重力手球赛中再次落败，连败纪录延长至四十一场。球迷评价这支球队‘发挥稳定’……”',
  'news.snippet.lowGravity':
    '“……在低重力居住舱长大的孩子，如今已正式比他们的祖父母更高。据说外围殖民地的裁缝们都乐坏了……”',
  'news.snippet.lalandeFounding':
    '“……拉兰德21185定居点迎来五十周年纪念日。居民们正以传统方式庆祝：抱怨空气循环机……”',
  'news.snippet.keychain':
    '“……地球上的考古学家发现了可能是现存最古老的航天纪念品：一个火箭形状的塑料钥匙扣……”',
  'news.snippet.cat':
    '“……沃尔夫359居住舱的一只猫当选荣誉副市长。它上任后的第一项举措，就是把典礼用的木槌推下了桌子……”',
  'news.snippet.weather':
    '“……罗斯128居住环内的天气将温暖而略微潮湿，和每天一样，因为天气是由委员会决定的……”',
  'news.snippet.dialect':
    '“……语言学家报告称，长途船员之间正在形成一种新方言，主要由缩写词和叹气组成……”',
  'news.snippet.philharmonic':
    '“……南河三爱乐乐团的演出季重新开始，音乐厅的气密封条现已更换。请观众不要再自带头盔……”',
  'news.snippet.safetyManual':
    '“……一项调查发现，十个跑船人里有九个从没把安全手册从头到尾读过。第十个就是写手册的人……”',
  'news.snippet.nearby':
    '“……太阳系标准局发布了一份四百页的文件，对‘附近’一词作出定义……”',
  'news.snippet.oldestResident':
    '“……卡普坦星最年长的居民今天迎来一百一十二岁生日。她说自己长寿的秘诀，就是一次也没信任过气闸……”',
  'news.snippet.firstChild':
    '“……历史学家纪念首位在太阳系外出生的孩子诞生周年。她如今已经当了祖母，希望大家别再问这件事了……”',
  'news.snippet.hullBreach':
    '“……长寿剧集《船体破裂》迎来第九十季。评论家指出，剧中那艘虚构的飞船被重建的次数，已经超过史上任何一艘真船……”',
  'news.snippet.comet':
    '“……蛇夫座70业余天文俱乐部宣布发现一颗新彗星。经仔细检查，那是望远镜上的一块污渍。俱乐部坚持原有声明……”',
  'news.snippet.postal':
    '“……内圈星系邮政局提醒：收件地址只写‘殖民地’的包裹将一律退回寄件人……”',
  'news.snippet.danceFestival':
    '“……格鲁姆布里奇1618的零重力舞蹈节参加人数创下新高，回家路上扭伤脚踝的人数也创下新高……”',
  'news.snippet.coffee':
    '“……医学研究人员表示，喝循环咖啡的跑船人，寿命和不喝的一样长。只是感觉更漫长……”',
  'news.snippet.oldestFreighter':
    '“……人类太空中服役最久的货船迎来第一百二十个年头。船主说秘诀是‘耐心、补丁和死不承认’……”',
  'news.snippet.robot':
    '“……某空间站学校的学生用教室废料造出了一台能动的机器人。它已经就这些废料提出了投诉……”',
  'news.snippet.plugs':
    '“……经过多年谈判，内外殖民地终于就电源插头的形状达成统一标准。双方都宣称这是自己的胜利……”',
  'news.snippet.longestShift':
    '“……天狼星一名居住舱工程师创下连续值班时长的新纪录：七十二小时。主管们正在调查这是怎么做到的，以及为什么……”',
  'news.snippet.vacuumOde':
    '“……外围殖民地的诗人们正在比拼，看谁能写出最经典的真空颂。早期来稿被评价为‘空洞’……”',
  'news.snippet.spaceSmell':
    '“……一项新研究证实，太空闻起来隐约像烤焦的牛排和灼热的金属。已有几家空间站餐馆把它当作一种口味来宣传……”',
  'news.snippet.chess':
    '“……波江座ε国际象棋决赛以和棋告终，因为两位选手都在棋盘前睡着了。主办方宣布两人并列冠军，然后把他们送回了家……”',
  'news.snippet.signOff':
    '“……最后：无论今晚你身在哪个星系，都有人正仰望着你的那颗星，好奇那里是什么样子……”',
  'event.mining_strike.name': '矿工罢工',
  'event.mining_strike.description': '工人罢工——矿石和氚供应短缺',
  'event.medical_emergency.name': '医疗紧急状况',
  'event.medical_emergency.description': '疫情暴发，急需药品',
  'event.festival.name': '文化节',
  'event.festival.description': '庆典带动电子产品和谷物需求',
};
export default ZH_HANS;
