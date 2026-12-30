/** @fileoverview Simplified Chinese messages for the code viewer. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'matrix.open': '进入矩阵',
  'matrix.back': '返回游戏',
  'matrix.up': '上一级',
  'matrix.loading': '正在加载代码……',
  'matrix.failed':
    '无法下载代码查看器。请检查网络连接，返回游戏后再重新打开。如果仍然失败，请重新加载页面：你的游戏已经保存。',
  'matrix.trail.label': '当前位置',
  'matrix.trail.top': '代码',
  'matrix.trail.source': '源代码',
  'matrix.region.encounters.name': '遭遇',
  'matrix.region.people.name': '人物与故事',
  'matrix.region.travel.name': '星图与航行',
  'matrix.region.trade.name': '贸易与飞船',
  'matrix.region.language.name': '语言与声音',
  'matrix.region.state.name': '游戏状态与存档',
  'matrix.region.rules.name': '规则与工具',
  'matrix.region.screens.name': '画面与控件',
  'matrix.top.heading': '这个游戏自身的代码',
  'matrix.top.intro':
    '这就是你正在玩的游戏背后的代码。每颗星都是一个文件，文件越长，星就越大。选择一个区域，查看其中的文件，再选择一个文件，看看它做什么、依赖什么，以及测试得有多好。或者有多糟。',
  'matrix.top.beams':
    '这些光束不是虫洞。它们显示哪些区域相互依赖，光束越粗，两边文件之间的联系就越多。',
  'matrix.top.source':
    '这些都是项目自己的数据，所以你不必盲目相信。它们是在构建此版本时测得的。在代码副本中运行“make cover”，你就能亲自核对覆盖率和测试结果。',
  'matrix.figures': '数据',
  'matrix.figure.files': '代码文件',
  'matrix.figure.testFiles': '测试文件',
  'matrix.figure.coverage': '语句覆盖率',
  'matrix.figure.decisions': '已记录的设计决策',
  'matrix.figure.untested': '没有测试直接导入的文件',
  'matrix.figure.untestedNote':
    '这并不表示它们未经测试。其中许多是通过使用它们的文件来测试的。',
  'matrix.figure.lines': '行数',
  'matrix.figure.notMeasured': '未测量',
  'matrix.figure.notMeasuredBuild': '此次构建未测量',
  'matrix.figure.unmeasured':
    '{count, plural, other {#个文件未测量，不计入统计。}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, other {#行}}',
  'matrix.fileCount': '{count, plural, other {#个文件}}',
  'matrix.linkCount': '{count, plural, other {#处联系}}',
  'matrix.weak.leastCovered': '覆盖率最低的文件',
  'matrix.weak.notMeasured':
    '此次构建没有测量覆盖率，所以这里没有什么能如实展示的。',
  'matrix.weak.largest': '最大的文件',
  'matrix.regions': '区域',
  'matrix.decisions': '设计决策',
  'matrix.issues': '已知问题',
  'matrix.issues.backlog': '主待办列表',
  'matrix.issues.reviews': '代码审查遗留的发现',
  'matrix.issues.reviewsNote':
    '这些还没有人核实。有些可能是错的，有些可能已经过时。',
  'matrix.region.files': '文件',
  'matrix.region.links': '相关区域',
  'matrix.region.noLinks': '没有其他区域。',
  'matrix.file.uses': '使用以下文件',
  'matrix.file.usedBy': '被以下文件使用',
  'matrix.file.noLinks': '此图上没有相关文件。',
  'matrix.file.tests': '导入它的测试',
  'matrix.file.noTests':
    '没有测试直接导入此文件。这并不表示它未经测试，因为测试仍然可以通过使用它的文件触及它。',
  'matrix.region.encounters.about':
    '海盗、海关检查、故障和求救信号。这部分代码决定它们何时发生、你能如何应对，以及要付出什么代价。',
  'matrix.region.people.about':
    '你遇到的人、他们说的话和提供的帮助，以及你接下的委托。贯穿整个游戏的故事也在这里。',
  'matrix.region.travel.about':
    '恒星、恒星之间的虫洞、3D星图，以及跃迁时发生的一切。',
  'matrix.region.trade.about':
    '买入、卖出、货物，还有你努力偿还的那笔债。你的飞船也在这里：燃料、维修和升级。',
  'matrix.region.language.about':
    '游戏就是靠这部分说英语、法语、德语、西班牙语、葡萄牙语、印尼语、日语、俄语和中文的。所有声音也由它产生。',
  'matrix.region.state.about':
    '游戏记得的关于你的一切，以及负责保存、读取和在出错时修复它们的代码。',
  'matrix.region.rules.about':
    '游戏其他部分所依赖的小工具和规则，例如日历和可以精确重现的随机数。',
  'matrix.region.screens.about':
    '标题画面、面板和按钮，以及决定你该看到哪个画面的代码。',
  'matrix.source.open': '阅读源代码',
  'matrix.source.loading': '正在加载文件……',
  'matrix.source.failed':
    '无法下载此文件。请检查网络连接，返回上一级后再重新打开。如果仍然失败，请重新加载页面：你的游戏已经保存。',
  'matrix.source.width': '源代码宽度',
  'matrix.sphere.failed':
    '此浏览器无法绘制3D视图。上面的所有内容在这里的文字中也都有。',
};
export default ZH_HANS;
