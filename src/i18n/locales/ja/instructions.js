/** @fileoverview Japanese messages for the captain's briefing. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'instructions.modal.title': '船長への手引き',
  'instructions.goal.heading': '目標',
  'instructions.goal.retire':
    '太陽系宙域のワームホール航路で、長年貨物を運んできました。損な取引、危険な遭遇、そして船を飛ばし続けるための果てしない出費。もう、くたくたです。望みはただ、どこか静かな場所で引退して、二度と積荷目録を見ずに済むだけのクレジット。',
  'instructions.goal.debt':
    '問題がひとつ。マーカス・コールに10万クレジットの借金があり、彼は気の長い男ではありません。利息は今も増えています。条件を見て慌てる前に、どこかのステーションで{finance}メニューを確認しておきましょう。',
  'instructions.goal.reputation':
    '賢く交易し、借金を返し、評判を築きましょう。ここで長く生き残る交易商は、金があるだけではありません。頼れる人を知っているのです。既知の航路の先に道があるという噂もありますが、見知らぬ相手に教える人はいません。信用は自分で勝ち取るものです。',
  'instructions.goal.clearDebt':
    '借金を完済すれば、この宙域には{more}かもしれません。',
  'instructions.goal.clearDebtMore': '思いもよらないものが待っている',
  'instructions.goal.cargo':
    '貨物室には穀物が20ユニットあります。元手には十分ですが、穀物や鉱石のような原材料は利幅が薄いものです。本当に儲かるのは、{electronics}、{parts}、{medicine}といった製品です。星系によっては規制されている商品があり、税関に没収されたうえ、手持ちを超える罰金を科されることもあります。買う前に{restricted}の印を、ジャンプの前に星系の画面を確認しましょう。何を運んでいるかは{manifest}で分かります。',
  'instructions.goal.electronics': '電子機器',
  'instructions.goal.parts': '部品',
  'instructions.goal.medicine': '医薬品',
  'instructions.navigation.heading': '航行',
  'instructions.navigation.travel':
    'スターマップには、ワームホール航路で結ばれた99の星系と、135の実在の恒星が表示されます。移動するには、クイックアクセスの{systemInfo}ボタンを押します。星系の詳細とワームホール接続が表示され、そこからジャンプできます。ジャンプのたびに燃料を使い、日数が進みます。',
  'instructions.navigation.buttons':
    'メダルのボタンで{achievements}を、歯車のボタンで{settings}を開けます。',
  'instructions.ship.heading': '船',
  'instructions.ship.defaultName': 'この船',
  'instructions.ship.quirks':
    '{shipName}は中古のタナカ・マークIII型貨物船です。中古の船には必ず癖があります。燃費がいいかもしれませんし、レンガのように鈍いかもしれません。どんな癖がついてきたかは、{shipStatus}で確認しましょう。',
  'instructions.ship.wear':
    'ジャンプのたびに船は消耗し、傷んだ部分ほど早く消耗します。20%以下は危険な状態です。次のジャンプの前に修理しましょう。船体、エンジン、生命維持のどれかが0%になると、船は失われます。ノーマルでは救助されますが、貨物と依頼と3週間を失い、曳航費がコールへの借金に加わります。ハードでは死亡し、セーブデータは削除されます。',
  'instructions.stations.heading': 'ステーション',
  'instructions.stations.dock':
    'ステーションのある星系では、クイックアクセスの{dock}ボタンを押すと中に入れます。商品の売り買い、燃料補給、船の修理ができます。価格は星系ごとに違います。安く買って、高く売りましょう。',
  'instructions.stations.infoBroker':
    '{infoBroker}は、近くの星系の噂や価格データといった市場の情報を売っています。当てずっぽうで飛ばずに賢く交易したいなら、払う価値はあります。',
  'instructions.stations.jobBoard':
    '{jobBoard}には、貨物輸送や旅客輸送の依頼が並びます。報酬は到着時に支払われ、前払いの費用はかかりません。交易と並行する副収入に最適です。',
  'instructions.stations.people':
    'ステーションにいる{people}と話しましょう。親しくなれば、助言をくれたり、力を貸してくれたり、思わぬ扉を開いてくれたりします。',
  'instructions.stations.peopleLabel': '人々',
  'instructions.science.heading': '科学の話',
  'instructions.science.realStars':
    'このゲームの星は、太陽系から20光年以内に実在する星系です。色と相対的な大きさは、できる限り正確に再現しました。ただし、最も小さな星も見えるように、最小の大きさを決めてあります。ほとんどは赤色矮星で、暗すぎて肉眼では見えません。近代天文学が登場するまで、存在すら知られていませんでした。',
  'instructions.science.catalogue':
    'この星図のもとになったのは、恒星までの距離をはるかに精密に測った宇宙望遠鏡ガイアより前の、古い恒星カタログです。その後、新しい観測で20光年以内と分かった近隣の星を18個加えました。その大半は、冷たく暗いためにそれまで見つからなかった褐色矮星です。一方、ガイアの観測で、3つの星が20光年の線の外に出ました。太陽系からの実際の距離は、LP 944-20が約21光年、ウォルフ1481が約20.4光年、L 674-15が約26.5光年です。これらは古い星図の位置に残してあります。星図は描き直せても、いい交易路はなかなか見つかりませんから。',
  'instructions.science.antimatter':
    '設定メニューの「反物質」表示は、単に色を反転させたものです。実際には、反物質の宇宙も私たちの宇宙とほとんど同じに見えるでしょう。光は、それ自身が反粒子なのですから。違いは、もし本当にそこにいたら、触れた瞬間に体中の原子が対消滅することです。眺めるなら、こちら側からどうぞ。',
};
export default JA;
