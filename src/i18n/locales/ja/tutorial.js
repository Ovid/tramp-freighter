/** @fileoverview Japanese messages for the first-run tutorial. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'tutorial.title': '初めての航海',
  'tutorial.progress': '{step, number} / {total, number}',
  'tutorial.next': '次へ',
  'tutorial.skip': 'チュートリアルをスキップ',
  'tutorial.done': '完了',
  'tutorial.shrink': 'チュートリアルをたたむ',
  'tutorial.expand': 'チュートリアルを表示',
  'tutorial.replay': 'チュートリアルをもう一度見る',
  'tutorial.openBar': 'まず、画面上部のバーを開いてください。',
  'tutorial.closePanel':
    'この画面を閉じてから、画面上部のバーを開いてください。',
  'tutorial.closePanelFirst': '先に、この画面を閉じてください。',
  'tutorial.dock':
    '交易はステーションから始まります。{dock}を押して中に入りましょう。',
  'tutorial.dockFirst': '先に{dock}を押して、ステーションに入ってください。',
  'tutorial.finance':
    '{finance}を開くと、マーカス・コールへの借金の額と、次に利息がつく時期が分かります。',
  'tutorial.buy': '{trade}を開いて、他の星系で売る商品を買いましょう。',
  'tutorial.buyMedicine': '医薬品はここでは安く、他所ではもっと高く売れます。',
  'tutorial.buyRestricted':
    '{restricted}と表示された商品は、没収されて罰金を取られることがあります。今は手を出さないでおきましょう。規制される商品は星系ごとに違うので、ジャンプの前にも確認してください。',
  'tutorial.systemInfo':
    '{systemInfo}を押すとワームホール接続の一覧が出ます。ひとつ選びましょう。',
  'tutorial.pickFromList': '一覧からワームホール接続をひとつ選んでください。',
  'tutorial.pickMedicine':
    '{first}と{second}では、どちらも医薬品が認められています。',
  'tutorial.pickPanel':
    '星系の画面には、ジャンプに必要な燃料と日数が表示されます。積荷がその星系で規制されていれば、警告も出ます。',
  'tutorial.jump':
    '{jump}を押しましょう。積荷が規制されていると表示されたら、先に別の星系を選んでください。税関の罰金は、手持ちを超えることもあります。',
  'tutorial.sell':
    '{trade}で積荷を売りましょう。価格は星系ごとに違い、その差額が稼ぎになります。ドッキング中に{refuel}を済ませ、{repairs}も確認しておきましょう。',
  'tutorial.wrapUp':
    'これで基本は完璧です。メダルのボタンで{achievements}が見られます。歯車のボタンで開く{settings}には、サウンド、言語、ジャンプ警告、{instructions}、{replay}があります。',
  'tutorial.wrapUpOnMap': 'どちらのボタンもスターマップにあります。',
  'tutorial.wrapUpUndock':
    '{undock}を押すと、スターマップにどちらのボタンも表示されます。',
  'tutorial.skipped':
    'メダルのボタンで実績が見られます。歯車のボタンで設定を開くと、チュートリアルをもう一度見られます。',
  'tutorial.skippedOnMap':
    '実績と設定はスターマップにあります。チュートリアルは設定からもう一度見られます。',
  'tutorial.skippedAtStation':
    '{undock}を押すと、スターマップに実績と設定が表示されます。チュートリアルは設定からもう一度見られます。',
};
export default JA;
