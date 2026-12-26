/** @fileoverview Simplified Chinese NPC names, roles, stations, and tips. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'npc.nameWithRole': '{name}（{role}）',
  'npc.chen_barnards.name': '陈薇',
  'npc.chen_barnards.role': '码头工人',
  'npc.chen_barnards.station': '7号钻探站',
  'npc.chen_barnards.tip.0': '重货在航行途中会移位。绑牢点。',
  'npc.chen_barnards.tip.1': '停靠费每个站不一样。太阳系和半人马座α收得最贵。',
  'npc.chen_barnards.tip.2': '有些船长把货舱塞得太满。遇上乱子可就糟了。',
  'npc.cole_sol.name': '马库斯·科尔',
  'npc.cole_sol.role': '高利贷商人',
  'npc.cole_sol.station': '太阳系中央站',
  'npc.cole_sol.tip.0': '债务会利滚利。有能力，就早还。',
  'npc.cole_sol.tip.1': '信贷是工具。要用得明智，别用得狼狈。',
  'npc.cole_sol.tip.2': '有些商人借债来跑大单。有风险，但有效。',
  'npc.okonkwo_ross154.name': '奥孔克沃神父',
  'npc.okonkwo_ross154.role': '驻站神父',
  'npc.okonkwo_ross154.station': '罗斯154医疗站',
  'npc.okonkwo_ross154.tip.0':
    '边疆的空间站收购药品，出价比{register, select, tu {你} other {您}}想的要高。慈悲与生意，未必总是相悖。',
  'npc.okonkwo_ross154.tip.1':
    '许多商人嫌谷物利薄。可外围星系的矿工饿着肚子，再贵也得买。',
  'npc.okonkwo_ross154.tip.2':
    '如果{register, select, tu {你} other {您}}非得运送管制货物，要知道，出了核心星系，当局就看得没那么紧了。',
  'npc.whisper_sirius.name': '低语者',
  'npc.whisper_sirius.role': '情报商',
  'npc.whisper_sirius.station': '天狼星交易所',
  'npc.whisper_sirius.tip.0': '本周，南河三正在高价收购矿石。',
  'npc.whisper_sirius.tip.1': '避开鲸鱼座τ。那里的检查增加了300%。',
  'npc.whisper_sirius.tip.2': '罗斯154有人在找电子产品。是个大买家。',
  'npc.vasquez_epsilon.name': '巴斯克斯船长',
  'npc.vasquez_epsilon.role': '退休商人',
  'npc.vasquez_epsilon.station': '波江枢纽站',
  'npc.vasquez_epsilon.tip.0': '巴纳德星永远缺矿石。采矿站嘛，你懂的。',
  'npc.vasquez_epsilon.tip.1':
    '在太阳系买药品，到天狼星卖。那边有钱人多。不过要当心海关：药品在那儿受管制。',
  'npc.vasquez_epsilon.tip.2': '只要付得起燃料钱，跑南河三这条线很赚。',
  'npc.kim_tau_ceti.name': '莎拉·金博士',
  'npc.kim_tau_ceti.role': '空间站行政主管',
  'npc.kim_tau_ceti.station': '鲸鱼座τ站',
  'npc.kim_tau_ceti.tip.0': '本站海关管理严格。请确保货物清单准确无误。',
  'npc.kim_tau_ceti.tip.1': '罗斯154的药品价格稳定，便于制订计划。',
  'npc.kim_tau_ceti.tip.2': '长途航线上，燃料效率至关重要。建议升级引擎。',
  'npc.rodriguez_procyon.name': '“老锈”罗德里格斯',
  'npc.rodriguez_procyon.role': '机械师',
  'npc.rodriguez_procyon.station': '南河三维修站',
  'npc.rodriguez_procyon.tip.0':
    '别让船体掉到50%以下。再往下，修起来可就贵了。',
  'npc.rodriguez_procyon.tip.1': '引擎损耗可不是说着玩的。留点钱做保养。',
  'npc.rodriguez_procyon.tip.2': '维生系统性命攸关。该修的千万别拖。',
  'npc.osman_luyten.name': '扎拉·奥斯曼',
  'npc.osman_luyten.role': '商人',
  'npc.osman_luyten.station': '鲁坦前哨站',
  'npc.osman_luyten.tip.0': '在采矿站低价进，到有钱的星系高价出。',
  'npc.osman_luyten.tip.1':
    '只要本钱够，电子产品的利润最肥。不过，不是哪儿都合法。',
  'npc.osman_luyten.tip.2': '多留意经济事件，价格会跟着大起大落。',
  'npc.kowalski_alpha_centauri.name': '科瓦尔斯基站长',
  'npc.kowalski_alpha_centauri.role': '站长',
  'npc.kowalski_alpha_centauri.station': '半人马站',
  'npc.kowalski_alpha_centauri.tip.0':
    '半人马座α是交通枢纽。大多数货物在这儿都好买好卖。',
  'npc.kowalski_alpha_centauri.tip.1': '我们这儿船来船往，价格有竞争力。',
  'npc.kowalski_alpha_centauri.tip.2': '把船保养好。我们这儿是有标准的。',
  'npc.liu_wolf359.name': '“好运”刘',
  'npc.liu_wolf359.role': '赌徒',
  'npc.liu_wolf359.station': '沃尔夫359站',
  'npc.liu_wolf359.tip.0': '有时候就得冒点险。风险越大，赚得越多。',
  'npc.liu_wolf359.tip.1': '我听说有一趟高赌注的货运。有兴趣吗？',
  'npc.liu_wolf359.tip.2': '别老是求稳。好运偏爱胆大的人。',
  'npc.tanaka_barnards.name': '田中由纪',
  'npc.tanaka_barnards.role': '工程师',
  'npc.tanaka_barnards.station': '7号钻探站',
  'npc.tanaka_barnards.tip.0':
    '船体完整度越高，驱动器的效率就越高。受损的船要额外消耗燃料来抵消结构阻力。',
  'npc.tanaka_barnards.tip.1':
    '虫洞网络有其规律。有些航线来往的船少，海盗也就少，但能指望的救援同样少。',
  'npc.tanaka_barnards.tip.2':
    '零件产自核心星系，在那里很便宜。离得越远，价格越高。',
  'npc.yumi_delta_pavonis.name': '田中由美',
  'npc.yumi_delta_pavonis.role': '殖民地主管',
  'npc.yumi_delta_pavonis.station': '孔雀座δ殖民地',
  'npc.yumi_delta_pavonis.tip.0':
    '制作人员名单都放完了。这儿真的没别的事可做了。',
};
export default ZH_HANS;
