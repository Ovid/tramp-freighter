/**
 * @fileoverview Simplified Chinese messages for Yuki and Yumi Tanaka, and the karma and
 * faction asides other NPCs add.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'dialogue.tanaka_barnards.greeting.readyPavonis':
    '“我准备好踏上孔雀座之行了。”',
  'dialogue.tanaka_barnards.greeting.finalPreparations': '“说说最后的准备吧。”',
  'dialogue.tanaka_barnards.greeting.vasquezUnderstood':
    '“巴斯克斯明白了，会处理好的。”',
  'dialogue.tanaka_barnards.greeting.personalRequest': '“关于那个私人请求……”',
  'dialogue.tanaka_barnards.greeting.impressiveWork':
    '“{captainRegister, select, tu {你} other {您}}的手艺真了不起，田中。船的感觉都不一样了。”',
  'dialogue.tanaka_barnards.greeting.readyPrototype':
    '“我准备好安装原型机了。”',
  'dialogue.tanaka_barnards.greeting.worthTheTrip':
    '“找了一阵子，不过这趟值了。”',
  'dialogue.tanaka_barnards.greeting.whatDoYouNeed':
    '“{captainRegister, select, tu {你} other {您}}需要什么？”',
  'dialogue.tanaka_barnards.greeting.dataWorkedOut':
    '“数据管用就好。船在外面表现得很不错。”',
  'dialogue.tanaka_barnards.greeting.fieldTest':
    '“{captainRegister, select, tu {你} other {您}}提过需要做实地测试？”',
  'dialogue.tanaka_barnards.greeting.bringSupplies':
    '“我给{captainRegister, select, tu {你} other {您}}的研究带来了物资。”',
  'dialogue.tanaka_barnards.greeting.askWork':
    '说说{captainRegister, select, tu {你} other {您}}的工作吧。',
  'dialogue.tanaka_barnards.greeting.askYourself':
    '说说{captainRegister, select, tu {你} other {您}}自己吧。',
  'dialogue.tanaka_barnards.greeting.goodbye':
    '很高兴见到{captainRegister, select, tu {你} other {您}}。保重。',
  'dialogue.tanaka_barnards.about_work':
    '“我设计驱动系统。最初的田中驱动器是家父发明的——{register, select, tu {你} other {您}}船上那台就是。我一直在改进它。具体来说，是一种增程器，能把飞船送到虫洞网络之外。”她停顿了一下。“远得多的地方。”',
  'dialogue.tanaka_barnards.about_work.howFar': '“远多少？”',
  'dialogue.tanaka_barnards.about_work.ambitious': '“听起来雄心勃勃。”',
  'dialogue.tanaka_barnards.range_extender':
    '“孔雀座δ。距太阳系十九点八九光年。没有虫洞连接。殖民船花了好些年才慢慢开到那里。从来没有人一次跃迁就抵达。”她的眼睛亮了起来——这是你在她身上见过的唯一一丝情绪。“增程器让这成为可能。一次跃迁。单程。”',
  'dialogue.tanaka_barnards.range_extender.whyPavonis': '“为什么是孔雀座δ？”',
  'dialogue.tanaka_barnards.range_extender.oneWay':
    '“单程？这可是个重大的决定。”',
  'dialogue.tanaka_barnards.range_extender.leave': '“很有意思。我该走了。”',
  'dialogue.tanaka_barnards.why_pavonis':
    '“数据显示那里具备宜居条件。但不止如此——我姐姐去了那里。十年前，乘殖民船子午线号。单程。”她移开了目光。“我想找到她。”',
  'dialogue.tanaka_barnards.why_pavonis.hopeYouFind':
    '“希望{captainRegister, select, tu {你} other {您}}能找到她。”',
  'dialogue.tanaka_barnards.why_pavonis.mightNot': '“这么久了。她也许已经不——”',
  'dialogue.tanaka_barnards.might_not':
    '“我清楚概率。”她的声音冷若冰霜。“我做过详尽的计算。我已经知道的事，不需要{register, select, tu {你} other {您}}来教。”',
  'dialogue.tanaka_barnards.might_not.apologise': '“对不起。我不是有意——”',
  'dialogue.tanaka_barnards.might_not.fairEnough': '“说得也是。”',
  'dialogue.tanaka_barnards.one_way':
    '“是的。增程器只能使用一次。二十光年的跃迁，所需的能量……相当可观。除非孔雀座δ有虫洞设施，否则无法返回。”她耸耸肩。“多半没有。”',
  'dialogue.tanaka_barnards.one_way.wouldYouJump':
    '“即便如此，{captainRegister, select, tu {你} other {您}}也愿意跃迁？”',
  'dialogue.tanaka_barnards.one_way.goodLuck':
    '“那就祝{captainRegister, select, tu {你} other {您}}好运了。”',
  'dialogue.tanaka_barnards.backstory':
    '“家父是田中健二。他发明了以我们家姓氏命名的驱动器。我十二岁时，他在一次试飞中去世。”她的语气不带感情。“我继承了他的工作，把效率提高了百分之三十二。但增程器是我自己的设计。”',
  'dialogue.tanaka_barnards.backstory.proud':
    '“他会为{captainRegister, select, tu {你} other {您}}骄傲的。”',
  'dialogue.tanaka_barnards.backstory.askSister':
    '“{captainRegister, select, tu {你} other {您}}的姐姐后来怎么样了？”',
  'dialogue.tanaka_barnards.backstory.thanks':
    '“我明白了。谢谢{captainRegister, select, tu {你} other {您}}告诉我。”',
  'dialogue.tanaka_barnards.proud':
    '她沉默了很久。“也许吧。他看重成果，胜过感情。我也一样。”但她的神情中有某种东西，说明并非如此。',
  'dialogue.tanaka_barnards.proud.peopleMatter': '“成果重要。但人也重要。”',
  'dialogue.tanaka_barnards.proud.understand': '“我明白。”',
  'dialogue.tanaka_barnards.sister':
    '“由美。比我大三岁。才华横溢的生物学家。她谁也没告诉，就报名参加了子午线号的殖民任务。只留了张字条。”田中咬紧了牙关。“我已经十年没和她说过话了。子午线号没有能联系太阳系的通讯中继。”',
  'dialogue.tanaka_barnards.sister.reachPavonis':
    '“所以{captainRegister, select, tu {你} other {您}}才想去孔雀座δ。”',
  'dialogue.tanaka_barnards.sister.sympathy': '“我很遗憾。”',
  'dialogue.tanaka_barnards.mission_1_offer':
    '“我需要有人实地测试我最新的驱动器校准。用修改过的固件跃迁三次。{register, select, tu {你} other {您}}的船，{register, select, tu {你} other {您}}的航线。我只要遥测数据。”她举起一枚数据芯片。“报酬：一万信用点，外加引擎全面修复。”',
  'dialogue.tanaka_barnards.mission_1_offer.accept':
    '“我来做。跃迁三次，带回遥测数据。”',
  'dialogue.tanaka_barnards.mission_1_offer.later': '“现在不行。以后再说吧。”',
  'dialogue.tanaka_barnards.mission_1_accepted':
    '“很好。固件已经在上传了。照常飞平时的航线就行——芯片会自动记录一切。”她转回自己的工作台。“跃迁三次。然后回来。”',
  'dialogue.tanaka_barnards.mission_1_accepted.done': '“包在我身上。”',
  'dialogue.tanaka_barnards.mission_1_complete':
    '“数据非常好。谐波振荡与预测值的偏差在百分之二以内。”她下载遥测数据，转来报酬。“引擎已按承诺全面修复。”',
  'dialogue.tanaka_barnards.mission_1_complete.whatsNext': '“接下来呢？”',
  'dialogue.tanaka_barnards.mission_1_complete.pleasure': '“合作愉快。”',
  'dialogue.tanaka_barnards.mission_2_offer':
    '“增程器需要奇异物质——只在距太阳系十五光年以外的空间站才有的特定同位素。我需要五份样本。”她递给你一个扫描模块。“不是每座偏远空间站都有。停靠时，扫描器会给出提示。”',
  'dialogue.tanaka_barnards.mission_2_offer.keepEyesOpen': '“我会一路留意的。”',
  'dialogue.tanaka_barnards.mission_2_offer.lotOfSearching':
    '“听起来得找很久。”',
  'dialogue.tanaka_barnards.mission_2_accepted':
    '“扫描器会接入飞船的传感器。停靠偏远空间站时，一旦有可用的样本，它就会发出提醒。”她停顿了一下。“完成后的报酬：三万信用点，以及高级传感器升级。”',
  'dialogue.tanaka_barnards.mission_2_accepted.findThem': '“我会找到的。”',
  'dialogue.tanaka_barnards.mission_2_complete':
    '“五份样本都齐了。同位素特征……”她逐一仔细检查。“完美。它们将构成增程器反应工质的核心。”她为你的船装上了传感器升级。“这是{register, select, tu {你} other {您}}应得的{captainForm, select, masculine {，先生} feminine {，女士} other {}}。”',
  'dialogue.tanaka_barnards.mission_2_complete.whatComesNext':
    '“下一步是什么？”',
  'dialogue.tanaka_barnards.mission_3_offer':
    '“增程器原型机可以安装了。{register, select, tu {你} other {您}}的船必须状况良好——船体至少百分之七十，引擎至少百分之八十。”她审视着你的船。“我会亲自安装，然后运行诊断。”',
  'dialogue.tanaka_barnards.mission_3_offer.install':
    '“装吧。看看这台驱动器有多大本事。”',
  'dialogue.tanaka_barnards.mission_3_offer.repairFirst':
    '“我得先把船修好一点。”',
  'dialogue.tanaka_barnards.mission_3_accepted':
    '“安装完成。增程器在启动之前会保持休眠——不会干扰正常运行。”她擦了擦手。“给我一点时间运行诊断，然后我们谈谈。”',
  'dialogue.tanaka_barnards.mission_3_accepted.thankYou':
    '“谢谢{captainRegister, select, tu {你} other {您}}，田中。”',
  'dialogue.tanaka_barnards.mission_3_complete':
    '“所有读数正常。原型机很稳定。”她转来报酬，看你的眼神有了变化——带着某种近乎信任的东西。“我还有一件事想拜托{register, select, tu {你} other {您}}。一件私事。”',
  'dialogue.tanaka_barnards.mission_3_complete.nameIt': '“请说。”',
  'dialogue.tanaka_barnards.mission_3_complete.hearYouOut': '“我听着。”',
  'dialogue.tanaka_barnards.mission_4_offer':
    '“波江座ε的巴斯克斯船长认识我姐姐。很多年前，两人曾一起共事。”她犹豫了——这是你第一次见她拿不定主意。“我写了一封信。给由美的。万一……万一我们到达时，她在那里。能请{register, select, tu {你} other {您}}把信交给巴斯克斯吗？巴斯克斯会知道该怎么做。”',
  'dialogue.tanaka_barnards.mission_4_offer.deliverPersonally':
    '“当然。我会亲手送到。”',
  'dialogue.tanaka_barnards.mission_4_offer.takeCare': '“交给我吧。”',
  'dialogue.tanaka_barnards.mission_4_offer.moreYumi': '“先跟我多说说由美吧。”',
  'dialogue.tanaka_barnards.mission_4_offer.notHeadingThere':
    '“我暂时不往那边去。”',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory':
    '“由美是——曾经是——一位生物学家。才华横溢。十年前，她加入了子午线号的殖民任务。单程前往孔雀座δ。”田中小心地控制着自己的声音。“她没有道别就走了。只留下一张字条。”一阵停顿。“这封信里，是我从没对她说过的一切。如果巴斯克斯能想办法送到殖民地……”她的声音渐渐低了下去。“这对我很重要。比驱动器重要。比这一切都重要。”',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.getItThere':
    '“我会送到的。”',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.thinkAboutIt':
    '“我需要点时间考虑。”',
  'dialogue.tanaka_barnards.mission_4_accepted':
    '她递给你一枚封好的数据芯片，手微微颤抖。“这……只是一封信。十年来我早该说的话。”她挺直了身子。“巴斯克斯在波江枢纽站。波江座ε。”',
  'dialogue.tanaka_barnards.mission_4_accepted.makeSure': '“我一定会送到。”',
  'dialogue.tanaka_barnards.mission_4_complete':
    '“{register, select, tu {你} other {您}}送到了。”她的声音很轻。“那封信……对我来说，比什么都重要。”她平复了情绪。“等{register, select, tu {你} other {您}}可以着手最后的准备了，我们再谈。”',
  'dialogue.tanaka_barnards.mission_4_complete.wantToHear':
    '“她会想收到{captainRegister, select, tu {你} other {您}}的消息的。”',
  'dialogue.tanaka_barnards.mission_4_complete.gladICouldHelp':
    '“很高兴能帮上忙。”',
  'dialogue.tanaka_barnards.mission_5_offer.ready': '“我准备好了。动手吧。”',
  'dialogue.tanaka_barnards.mission_5_offer.moreTime': '“我还需要时间准备。”',
  'dialogue.tanaka_barnards.mission_5_accepted':
    '“增程器已完全校准。最后的部件也装好了。”她退后一步，端详着自己的作品。“这是家父的遗产。也是我的。现在，也是{register, select, tu {你} other {您}}的。”她把启动钥匙交给你。“等{register, select, tu {你} other {您}}准备好，我们就飞往孔雀座δ。一起。”',
  'dialogue.tanaka_barnards.mission_5_accepted.together': '“一起。”',
  'dialogue.tanaka_barnards.research_supply.gladToHelp': '“很高兴能帮上忙。”',
  'dialogue.tanaka_barnards.pavonis_ready':
    '“坐标已锁定。孔雀座δ。十九点八九光年。”她站在气闸前。“一旦启动增程器，就没有回头路了。这是单程跃迁。”她的声音十分平稳。“{register, select, tu {你} other {您}}确定吗？”',
  'dialogue.tanaka_barnards.pavonis_ready.letsFly': '“出发吧。”',
  'dialogue.tanaka_barnards.pavonis_ready.notYet': '“还不行。我需要更多时间。”',
  'dialogue.tanaka_barnards.greeting.line.noContext': '田中朝这边点了点头。',
  'dialogue.tanaka_barnards.greeting.line.ready':
    '“一切就绪。增程器已校准。船也准备好了。”她直视着你的眼睛。“{register, select, tu {你} other {您}}呢？”',
  'dialogue.tanaka_barnards.greeting.line.stage4Claimed':
    '“巴斯克斯收到了我的信。这就够了。”她转向驱动器的图纸。“等{register, select, tu {你} other {您}}可以着手最后的准备了，我们再谈。”',
  'dialogue.tanaka_barnards.greeting.line.stage4Delivered':
    '“信送到了。谢谢{register, select, tu {你} other {您}}。”她的声音平稳，眼神却诉说着更多。“等{register, select, tu {你} other {您}}可以着手最后的准备了，我们再谈。”',
  'dialogue.tanaka_barnards.greeting.line.stage4Pending':
    '“给巴斯克斯船长的信——{register, select, tu {你} other {您}}送到了吗？”她短暂地与你对视。“巴斯克斯在波江枢纽站。波江座ε。”',
  'dialogue.tanaka_barnards.greeting.line.stage3Claimed':
    '“原型机运行稳定。”她放下工具。“关于那个私人请求，{captainName}……”',
  'dialogue.tanaka_barnards.greeting.line.stage3Done':
    '“原型机已整合完毕。诊断结果没有问题。”她停顿了一下。“我还有一个请求。私人的。”',
  'dialogue.tanaka_barnards.greeting.line.stage2Claimed':
    '“样本保持稳定。反应工质已备妥。”她瞥了一眼你的船。“下一步是原型机。”',
  'dialogue.tanaka_barnards.greeting.line.stage2Done':
    '“{needed, number}份样本都找到了。做得非常好。”她仔细检查着。“同位素比例很完美。可以继续了。”',
  'dialogue.tanaka_barnards.greeting.line.stage2Progress':
    '“奇异物质还在搜寻中。需要{needed, number}份样本，目前找到{found, number}份。”她查看仪器。“继续搜寻距太阳系{distance, number}光年以外的空间站。”',
  'dialogue.tanaka_barnards.greeting.line.stage1Claimed':
    '“驱动器的改装部分表现良好。”她敲了敲读数屏。“我还有一项任务要交给{register, select, tu {你} other {您}}。”',
  'dialogue.tanaka_barnards.greeting.line.stage1Done':
    '“实地测试的数据非常好。驱动器的改装部分表现符合预期参数。”她竟然露出了微笑。“我还有一项任务要交给{register, select, tu {你} other {您}}。”',
  'dialogue.tanaka_barnards.greeting.line.stage1Progress':
    '“实地测试正在进行。还需跃迁{remaining, plural, other {#次}}，才能校准驱动器的谐波。”她专注地研究着读数。',
  'dialogue.tanaka_barnards.greeting.line.friendly':
    '“船长。”她微微点头。“感谢{register, select, tu {你} other {您}}常来。还有很多工作要做。”',
  'dialogue.tanaka_barnards.greeting.line.warm':
    '“{register, select, tu {你} other {您}}的船让我感兴趣。田中Ⅲ型驱动器是我比较满意的设计之一。”她打量着你。“也许我们可以互相帮助。”',
  'dialogue.tanaka_barnards.greeting.line.neutralHigh':
    '“船长。”她从工作中抬起头。“{register, select, tu {你} other {您}}一直送来物资，却从不要求回报。”一阵停顿。“这份可靠，我也许用得上。”',
  'dialogue.tanaka_barnards.greeting.line.neutralMid':
    '“又是{register, select, tu {你} other {您}}。”她没有抬头，但也没有转过身去。“{register, select, tu {你} other {您}}送来的东西……还算合用。”',
  'dialogue.tanaka_barnards.greeting.line.stranger':
    '“田中。工程师。”她伸出手，又收了回去。“我还有工作要做。除非{register, select, tu {你} other {您}}有正事{captainForm, select, masculine {，先生} feminine {，女士} other {}}？”',
  'dialogue.tanaka_barnards.hint.engine':
    '“{register, select, tu {你} other {您}}的驱动器运转不稳。引擎是这种状况，我不放心装上我的固件。”她瞥了一眼你的船。“调校好了，我们再谈。”',
  'dialogue.tanaka_barnards.hint.hull':
    '“{register, select, tu {你} other {您}}的船体伤得不轻。先修好，再谈下一步。”她的手抚过船壳上的一处凹痕。',
  'dialogue.tanaka_barnards.hint.debt':
    '“{register, select, tu {你} other {您}}还受制于科尔。先把债还清。”她双臂交叉。“我不和被人牵着线的人合作。”',
  'dialogue.tanaka_barnards.hint.credits':
    '“我的计划并不便宜。至少要有{credits, number}信用点，我们才能继续。”她瞥了一眼你的船。“继续做贸易吧。”',
  'dialogue.tanaka_barnards.hint.rep':
    '“我欣赏{register, select, tu {你} other {您}}，船长。但对接下来的事而言，我对{register, select, tu {你} other {您}}还不够了解。”她转回去继续工作。“常来{captainForm, select, masculine {，先生} feminine {，女士} other {}}。会有那一天的。”她瞥了一眼日渐空荡的货架。“电子产品消耗得比我申领的还快。药品也是。随便哪种，{quantity, number}单位只够我用{days, number}天。”',
  'dialogue.tanaka_barnards.research_supply.line.high1':
    '“每次送来物资，都让我离目标更近一步。我不会忘记的。”',
  'dialogue.tanaka_barnards.research_supply.line.high2':
    '“正是我需要的规格。可以用在约束装置的外壳上。谢谢{register, select, tu {你} other {您}}。”',
  'dialogue.tanaka_barnards.research_supply.line.mid1':
    '“{register, select, tu {你} other {您}}本不必这么做。但我不会假装这没有帮助。”',
  'dialogue.tanaka_barnards.research_supply.line.mid2':
    '“这省了我好几周的申领手续。多谢。”',
  'dialogue.tanaka_barnards.research_supply.line.low1':
    '“质量不错。可以用在耦合阵列上。”',
  'dialogue.tanaka_barnards.research_supply.line.low2':
    '“这些我用得上。驱动器原型机消耗部件的速度比我预计的快。”',
  'dialogue.tanaka_barnards.mission_5_offer':
    '“就是现在。最后阶段。”她站在你的船前，手里拿着工具。“要跃迁到孔雀座，{register, select, tu {你} other {您}}需要：零债务，{credits, number}信用点用于燃料和物资，船体百分之八十，引擎百分之九十。”她直视着你的眼睛。“还有我的信任。毫无保留的信任。”',
  'dialogue.tanaka_barnards.region_talk':
    '“这里是太阳星域。人太多，条例太多，还有全星区最好的实验室——所以我才在这里。药品便宜；实验室的产量超过核心地带的用量。谷物则不然。核心地带没有人有地方种。”',
  'dialogue.yumi_delta_pavonis.greeting.findYou':
    '“我大老远跑来找{captainRegister, select, tu {你} other {您}}。”',
  'dialogue.yumi_delta_pavonis.greeting.secretEnding': '“有隐藏结局吗？”',
  'dialogue.yumi_delta_pavonis.greeting.colony': '“孔雀座δ是个什么样的地方？”',
  'dialogue.yumi_delta_pavonis.greeting.sister':
    '“{captainRegister, select, tu {你} other {您}}妹妹经常提起{captainRegister, select, tu {你} other {您}}。”',
  'dialogue.yumi_delta_pavonis.greeting.job':
    '“那{captainRegister, select, tu {你} other {您}}在这儿到底做些什么？”',
  'dialogue.yumi_delta_pavonis.greeting.advice': '“对货船船长有什么建议吗？”',
  'dialogue.yumi_delta_pavonis.greeting.like': '“我喜欢这里。”',
  'dialogue.yumi_delta_pavonis.greeting.meridian': '“说说子午线号的航程吧。”',
  'dialogue.yumi_delta_pavonis.greeting.seeTanaka': '“我还能再见到田中吗？”',
  'dialogue.yumi_delta_pavonis.goodbye': '“再见。”',
  'dialogue.yumi_delta_pavonis.r1_find':
    '“真贴心。说真的。不过我在这儿都十年了。我又没走丢。由纪就是爱操心。”',
  'dialogue.yumi_delta_pavonis.r1_secret':
    '“这不是那种游戏。没有隐藏头目，片尾也没有续集彩蛋。只有我，和一大堆文书工作。”',
  'dialogue.yumi_delta_pavonis.r1_colony':
    '“灰尘大。经费少。饭难吃。不过是我们自己亲手建的，所以大家都假装喜欢。”',
  'dialogue.yumi_delta_pavonis.r2_sister':
    '“让我猜猜——她说我‘有干劲，但感情上难以亲近’。这是工程师的说法，意思是‘我想你’。”',
  'dialogue.yumi_delta_pavonis.r2_job':
    '“我管着三千人的殖民地，这颗星球每到星期二就想方设法要我们的命。跟项目管理差不多，只是辐射多一点。”',
  'dialogue.yumi_delta_pavonis.r2_advice':
    '“有啊。片尾名单一放，就走人。说真的，这话放在人生里也适用。”',
  'dialogue.yumi_delta_pavonis.r3_like':
    '“这儿真的什么都没有。我是片尾彩蛋里的一个NPC。我存在的全部意义就是这段对话。出去走走吧。”',
  'dialogue.yumi_delta_pavonis.r3_meridian':
    '“在殖民船上待了十年。你知道有什么娱乐吗？一个二十世纪电影数据库，还有一个会变纸牌戏法的家伙，叫道格。每一种纸牌戏法我都看过了，船长。”',
  'dialogue.yumi_delta_pavonis.r3_tanaka':
    '“她就在你船上啊，天才。……等等，她之后不跟你一起——？唉，我去跟开发者说说。”',
  'dialogue.yumi_delta_pavonis.greeting.line.round0':
    '“{captainForm, select, masculine {大哥，} feminine {大姐，} other {}}你还在啊？片尾名单都放完了。故事结束了。你到底在等什么？”',
  'dialogue.yumi_delta_pavonis.greeting.line.round1':
    '“哦，你又来了。片尾名单一放，大多数人都懂该走了。看来你不是大多数人。”',
  'dialogue.yumi_delta_pavonis.greeting.line.round2':
    '“不是吧？你还在这儿干什么？你难道就……住在菜单里？这是你的爱好？”',
  'dialogue.yumi_delta_pavonis.greeting.line.later':
    '“又是你。我开始觉得你没别的地方可去了。……我是说，你真的没有。游戏结束了。”',
  'dialogue.yumi_delta_pavonis.region_talk':
    '“外缘星域。氚很便宜，因为我们就坐在上面。备用零件贵得要命，因为这儿什么都坏。水循环器。气闸。第四面墙。”',
  'dialogue.faction.karma.veryGood.lawful':
    '{register, select, tu {你} other {您}}看起来很诚实。',
  'dialogue.faction.karma.veryGood.chaotic':
    '{register, select, tu {你} other {您}}看着……对这一带来说太干净了。',
  'dialogue.faction.karma.veryGood.neutral':
    '{register, select, tu {你} other {您}}身上有种让人信得过的气质。',
  'dialogue.faction.karma.good.lawful':
    '{register, select, tu {你} other {您}}看起来挺正派。',
  'dialogue.faction.karma.good.chaotic':
    '{register, select, tu {你} other {您}}看着像个守规矩的。',
  'dialogue.faction.karma.good.neutral':
    '{register, select, tu {你} other {您}}看起来挺可靠。',
  'dialogue.faction.karma.veryBad.lawful':
    '看{register, select, tu {你} other {您}}的眼神，就知道是个会惹麻烦的人。',
  'dialogue.faction.karma.veryBad.chaotic':
    '这才是真正懂得星区门道的{captainForm, select, masculine {男人} feminine {女人} other {人}}。',
  'dialogue.faction.karma.veryBad.neutral':
    '{register, select, tu {你} other {您}}看起来有点危险。',
  'dialogue.faction.karma.bad.lawful':
    '{register, select, tu {你} other {您}}看着像是我该提防的人。',
  'dialogue.faction.karma.bad.chaotic':
    '{register, select, tu {你} other {您}}看着像是懂得变通规矩的人。',
  'dialogue.faction.karma.bad.neutral':
    '{register, select, tu {你} other {您}}看起来经历过一些苦日子。',
  'dialogue.faction.attitude.veryHigh':
    '{register, select, tu {你} other {您}}是我们事业真正的{captainForm, select, masculine {弟兄} feminine {姊妹} other {朋友}}。',
  'dialogue.faction.attitude.high':
    '感谢{register, select, tu {你} other {您}}的支持。',
  'dialogue.faction.attitude.extremeLow':
    '{register, select, tu {你} other {您}}的名声早就传开了，而且不是什么好名声。',
  'dialogue.faction.attitude.veryLow':
    '对{register, select, tu {你} other {您}}的所作所为，我们……有些顾虑。',
};
export default ZH_HANS;
