/** @fileoverview Simplified Chinese messages for achievements, quests, and the epilogue. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'achievement.exploration_1.name': '第一步',
  'achievement.exploration_1.description': '造访{target, number}个星系',
  'achievement.exploration_2.name': '探路者',
  'achievement.exploration_2.description': '造访{target, number}个星系',
  'achievement.exploration_3.name': '星图绘制者',
  'achievement.exploration_3.description': '造访{target, number}个星系',
  'achievement.exploration_4.name': '银河漫游者',
  'achievement.exploration_4.description': '造访所有可到达的星系',
  'achievement.trading_1.name': '零花钱',
  'achievement.trading_1.description': '通过贸易赚取{target, number}信用点',
  'achievement.trading_2.name': '生意人',
  'achievement.trading_2.description': '通过贸易赚取{target, number}信用点',
  'achievement.trading_3.name': '贸易巨头',
  'achievement.trading_3.description': '通过贸易赚取{target, number}信用点',
  'achievement.trading_4.name': '商业大亨',
  'achievement.trading_4.description': '通过贸易赚取{target, number}信用点',
  'achievement.social_1.name': '第一位朋友',
  'achievement.social_1.description':
    '与{target, plural, other {#名人物}}达到“信赖”关系',
  'achievement.social_2.name': '核心圈子',
  'achievement.social_2.description':
    '与{target, plural, other {#名人物}}达到“信赖”关系',
  'achievement.social_3.name': '人脉广泛',
  'achievement.social_3.description':
    '与{target, plural, other {#名人物}}达到“信赖”关系',
  'achievement.social_4.name': '人见人爱',
  'achievement.social_4.description':
    '与{target, plural, other {#名人物}}达到“信赖”关系',
  'achievement.survival_1.name': '新手飞行员',
  'achievement.survival_1.description': '完成{target, number}次跃迁',
  'achievement.survival_2.name': '老练船长',
  'achievement.survival_2.description': '完成{target, number}次跃迁',
  'achievement.survival_3.name': '虫洞老手',
  'achievement.survival_3.description': '完成{target, number}次跃迁',
  'achievement.survival_4.name': '虚空行者',
  'achievement.survival_4.description': '完成{target, number}次跃迁',
  'achievement.danger_1.name': '幸存者',
  'achievement.danger_1.description': '化解{target, number}次危险遭遇',
  'achievement.danger_2.name': '伤痕累累',
  'achievement.danger_2.description': '化解{target, number}次危险遭遇',
  'achievement.danger_3.name': '久经沙场',
  'achievement.danger_3.description': '化解{target, number}次危险遭遇',
  'achievement.danger_4.name': '打不死',
  'achievement.danger_4.description': '化解{target, number}次危险遭遇',
  'achievement.moral_1.name': '选边站',
  'achievement.moral_1.description': '善恶值向任一方向达到{target, number}',
  'achievement.moral_2.name': '立场坚定',
  'achievement.moral_2.description': '善恶值向任一方向达到{target, number}',
  'achievement.moral_3.name': '忠实信徒',
  'achievement.moral_3.description': '善恶值向任一方向达到{target, number}',
  'achievement.moral_4.name': '传奇',
  'achievement.moral_4.description': '善恶值向任一方向达到{target, number}',
  'quest.tanaka.stage.1': '实地测试',
  'quest.tanaka.stage.2': '稀有材料',
  'quest.tanaka.stage.3': '原型机',
  'quest.tanaka.stage.4': '私人请求',
  'quest.tanaka.stage.5': '最后的准备',
  'epilogue.arrival':
    '孔雀座δ填满了你的舷窗——一轮橙色的恒星，比太阳更暖，尽管远得不可思议，却莫名令人感到亲切。增程器噼啪几声，熄灭了，它唯一的使命已经完成。你所熟悉的一切，都在二十光年之外。',
  'epilogue.tanaka.family':
    '田中的声音从通讯器里传来，一如既往地平稳。“我们成功了。”一阵停顿——你从没听她停顿过这么久。“谢谢你{captainNamed, select, yes {，{captainName}} other {}}。谢谢你做的一切。”你听得出那抹她绝不会让人看见的微笑。',
  'epilogue.tanaka.trusted':
    '“跃迁成功，已确认。”田中从工程舱报告，一如既往地专业。但当你转过身，她正凝视着舷窗外，眼里含着泪水。“我姐姐就在下面。在某个地方。”',
  'epilogue.reputation.remembered':
    '消息传得很快，即使距太阳系二十光年也一样。虫洞网络里的人们记得{captainNamed, select, yes {{captainName}这个名字} other {你}}——{captainForm, select, masculine {那位经商守信、在关键时刻伸出援手的先生。} feminine {那位经商守信、在关键时刻伸出援手的女士。} other {那个信守诺言、在关键时刻伸出援手的商人。}}你没有被遗忘。',
  'epilogue.reputation.free':
    '你做到了。这才是最重要的。没有你，虫洞网络照样运转。船只停靠又离去。商人来来往往。你的名字渐渐淡去。但你在这里。你自由了。这就够了。',
  'epilogue.reputation.default':
    '没有你，虫洞网络照样运转。有些人会记得你的名字，有些人不会。但你穿越了虚空，完成了不可能的航程。这是谁也夺不走的。',
  'epilogue.reflection.good':
    '你往往选择了更艰难的路。本可以转身离开时，你伸出了援手。本可以索取时，你选择了给予。孔雀座δ不仅是你抵达的地方，更像是你赢得的归宿。',
  'epilogue.reflection.bad':
    '你活了下来。在群星之间的虚空里，生存本身就是一种道德。你做的每一个选择，都让你继续飞行。如今，你飞到了谁也不曾想过的远方。',
  'epilogue.reflection.neutral':
    '既非圣人，也非恶棍——只是{captainForm, select, masculine {一个身为货船船长、做了该做之事的男人} feminine {一个身为货船船长、做了该做之事的女人} other {一个做了该做之事的货船船长}}。群星不会记得你。但群星之间的人，也许会。而现在，你的头顶有了一颗新的恒星。',
};
export default ZH_HANS;
