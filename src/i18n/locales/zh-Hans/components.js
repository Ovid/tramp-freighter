/** @fileoverview Simplified Chinese messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'components.customSelect.placeholder': '-- 请选择 --',
  'components.customSelect.filter': '筛选',
  'components.customSelect.noMatches': '没有匹配项',
  'components.languageSelect.label': '语言',
  'components.languageSelect.failed':
    '无法加载{language}。请检查网络连接后重试。如果仍然失败，请重新加载页面。',
  'components.captainName.label': '船长的名字',
  'components.captainName.hint':
    '选填，最多{max, number}个字符。留空则称呼你为“船长”。',
  'components.captainName.tooLong':
    '这个名字有{count, number}个字符，最多只能用{max, number}个。',
  'components.captainName.invalid':
    '这个名字含有隐藏字符或控制字符。请重新输入，或换一个名字。',
  'components.captainName.save': '保存名字',
  'components.captainName.saved': '名字已保存。',
  'components.captainForm.label': '你希望游戏如何称呼你？',
  'components.captainForm.neutral': '中性',
  'components.captainForm.masculine': '男性称呼（先生、他）',
  'components.captainForm.feminine': '女性称呼（女士、她）',
  'components.captainForm.hint': '这只影响游戏对你的称呼方式，随时可以更改。',
  'components.errorBoundary.heading': '出了点问题',
  'components.errorBoundary.message':
    '程序发生错误。你可以尝试重新加载页面来恢复。',
  'components.errorBoundary.errorLabel': '错误：',
  'components.errorBoundary.componentStack': '组件堆栈',
  'components.errorBoundary.close': '关闭',
  'components.errorBoundary.closeMessage': '此窗口无法显示。关闭后可继续游戏。',
  'components.errorBoundary.mapMessage':
    '无法显示星图。星图需要WebGL 2。请重新加载游戏再试一次。如果仍然不行，请更新浏览器，或在浏览器设置中开启硬件加速。你也可以关闭此消息，不用星图继续游戏。',
  'components.errorBoundary.reload': '重新加载程序',
  'components.modal.close': '关闭窗口',
  'components.confirmModal.title': '确认',
  'components.notification.dismiss': '关闭通知',
};
export default ZH_HANS;
