/** @fileoverview Japanese messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'components.customSelect.placeholder': '選択してください',
  'components.customSelect.filter': '絞り込み',
  'components.customSelect.noMatches': '該当なし',
  'components.languageSelect.label': '言語',
  'components.languageSelect.failed':
    '{language}を読み込めませんでした。接続を確認して、もう一度お試しください。それでも失敗する場合は、ページを再読み込みしてください。',
  'components.captainName.label': '船長の名前',
  'components.captainName.hint':
    '省略可、{max, number}文字まで。空欄なら「船長」と呼ばれます。',
  'components.captainName.tooLong':
    'その名前は{count, number}文字です。{max, number}文字以内にしてください。',
  'components.captainName.invalid':
    'その名前には、見えない文字か制御文字が含まれています。入力し直すか、別の名前にしてください。',
  'components.captainName.save': '名前を保存',
  'components.captainName.saved': '名前を保存しました。',
  'components.captainForm.label': 'どのように呼ばれたいですか？',
  'components.captainForm.neutral': 'ニュートラル',
  'components.captainForm.masculine': '男性としての呼び方（ミスター、兄さん）',
  'components.captainForm.feminine': '女性としての呼び方（マダム、姉さん）',
  'components.captainForm.hint':
    'ゲーム内での呼ばれ方だけが変わります。いつでも変更できます。',
  'components.errorBoundary.heading': '問題が発生しました',
  'components.errorBoundary.message':
    'アプリケーションでエラーが発生しました。ページを再読み込みすると直ることがあります。',
  'components.errorBoundary.errorLabel': 'エラー：',
  'components.errorBoundary.componentStack': 'コンポーネントスタック',
  'components.errorBoundary.close': '閉じる',
  'components.errorBoundary.closeMessage':
    'この画面を表示できませんでした。閉じるとゲームを続けられます。',
  'components.errorBoundary.mapMessage':
    '星図を表示できません。表示にはWebGL 2が必要です。ゲームを再読み込みして、もう一度お試しください。直らない場合は、ブラウザを更新するか、ブラウザの設定でハードウェアアクセラレーションをオンにしてください。このメッセージを閉じて、星図なしで続けることもできます。',
  'components.errorBoundary.reload': 'アプリケーションを再読み込み',
  'components.modal.close': '画面を閉じる',
  'components.confirmModal.title': '確認',
  'components.notification.dismiss': '通知を閉じる',
};
export default JA;
