/** @fileoverview Japanese messages for achievements, quests, and the epilogue. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'achievement.exploration_1.name': '最初の一歩',
  'achievement.exploration_1.description': '星系を{target, number}か所訪れる',
  'achievement.exploration_2.name': '道を拓く者',
  'achievement.exploration_2.description': '星系を{target, number}か所訪れる',
  'achievement.exploration_3.name': '星図を描く者',
  'achievement.exploration_3.description': '星系を{target, number}か所訪れる',
  'achievement.exploration_4.name': '銀河の放浪者',
  'achievement.exploration_4.description': '到達できる星系をすべて訪れる',
  'achievement.trading_1.name': '小銭稼ぎ',
  'achievement.trading_1.description': '交易で{target, number}クレジット稼ぐ',
  'achievement.trading_2.name': '一人前の交易商',
  'achievement.trading_2.description': '交易で{target, number}クレジット稼ぐ',
  'achievement.trading_3.name': '交易王',
  'achievement.trading_3.description': '交易で{target, number}クレジット稼ぐ',
  'achievement.trading_4.name': '大富豪',
  'achievement.trading_4.description': '交易で{target, number}クレジット稼ぐ',
  'achievement.social_1.name': '最初の友',
  'achievement.social_1.description':
    '{target, plural, other {#人}}のNPCと「信頼」の関係になる',
  'achievement.social_2.name': '気の置けない仲間',
  'achievement.social_2.description':
    '{target, plural, other {#人}}のNPCと「信頼」の関係になる',
  'achievement.social_3.name': '広い人脈',
  'achievement.social_3.description':
    '{target, plural, other {#人}}のNPCと「信頼」の関係になる',
  'achievement.social_4.name': '誰からも愛されて',
  'achievement.social_4.description':
    '{target, plural, other {#人}}のNPCと「信頼」の関係になる',
  'achievement.survival_1.name': '新米パイロット',
  'achievement.survival_1.description': 'ジャンプを{target, number}回行う',
  'achievement.survival_2.name': '熟練の船長',
  'achievement.survival_2.description': 'ジャンプを{target, number}回行う',
  'achievement.survival_3.name': 'ワームホールの古強者',
  'achievement.survival_3.description': 'ジャンプを{target, number}回行う',
  'achievement.survival_4.name': '虚空を渡る者',
  'achievement.survival_4.description': 'ジャンプを{target, number}回行う',
  'achievement.danger_1.name': '生還者',
  'achievement.danger_1.description':
    '危険な遭遇を{target, number}回切り抜ける',
  'achievement.danger_2.name': '歴戦の傷跡',
  'achievement.danger_2.description':
    '危険な遭遇を{target, number}回切り抜ける',
  'achievement.danger_3.name': '百戦錬磨',
  'achievement.danger_3.description':
    '危険な遭遇を{target, number}回切り抜ける',
  'achievement.danger_4.name': '不死身',
  'achievement.danger_4.description':
    '危険な遭遇を{target, number}回切り抜ける',
  'achievement.moral_1.name': '旗色を示す',
  'achievement.moral_1.description': 'カルマの絶対値を{target, number}にする',
  'achievement.moral_2.name': '貫く覚悟',
  'achievement.moral_2.description': 'カルマの絶対値を{target, number}にする',
  'achievement.moral_3.name': '揺るがぬ信念',
  'achievement.moral_3.description': 'カルマの絶対値を{target, number}にする',
  'achievement.moral_4.name': '伝説',
  'achievement.moral_4.description': 'カルマの絶対値を{target, number}にする',
  'quest.tanaka.stage.1': '実地試験',
  'quest.tanaka.stage.2': '希少素材',
  'quest.tanaka.stage.3': '試作機',
  'quest.tanaka.stage.4': '個人的な頼み',
  'quest.tanaka.stage.5': '最終準備',
  'epilogue.arrival':
    'デルタ・パヴォニスが舷窓いっぱいに広がる。橙色の恒星。太陽よりもあたたかく、途方もない距離を隔ててなお、なぜか迎え入れてくれるように見える。ただ一度の役目を終えたレンジエクステンダーが、咳き込むように止まった。知っていたすべてから、20光年。',
  'epilogue.tanaka.family':
    '通信機から、いつもどおり落ち着いた田中の声が届く。「着いたわ」沈黙。これまで聞いた中で、いちばん長い沈黙。「ありがとう{captainNamed, select, yes {、{captainName}} other {}}。何もかも」決して見せようとしない微笑みが、声の向こうに聞こえた。',
  'epilogue.tanaka.trusted':
    '「ジャンプの成功を確認しました」機関室から田中が報告する。いつもどおりの仕事ぶりだ。だが振り向くと、田中は目に涙を浮かべて舷窓の外を見つめていた。「姉があそこにいます。どこかに」',
  'epilogue.reputation.remembered':
    '太陽系から20光年離れていても、噂は早い。ワームホール網の人々は{captainNamed, select, yes {{captainName}という名を} other {あなたを}}覚えている。約束を守り、ここぞという時に力を貸してくれた{captainForm, select, masculine {男の交易商} feminine {女の交易商} other {交易商}}として。忘れられてはいない。',
  'epilogue.reputation.free':
    'たどり着いた。大事なのはそれだけだ。あなたがいなくても、ワームホール網は動き続ける。船がドッキングし、出港する。交易商が来ては去る。あなたの名は薄れていく。だが、あなたはここにいる。自由だ。それで十分だ。',
  'epilogue.reputation.default':
    'あなたがいなくても、ワームホール網は続いていく。名前を覚えている者もいれば、忘れる者もいるだろう。だが、あなたは虚空を渡った。不可能な航海をやり遂げた。それだけは、誰にも奪えない。',
  'epilogue.reflection.good':
    'あなたは何度も、険しいほうの道を選んだ。背を向けることもできたのに、手を差し伸べた。奪うこともできたのに、与えた。デルタ・パヴォニスは、ただたどり着いた場所ではなく、勝ち取った場所のように思える。',
  'epilogue.reflection.bad':
    'あなたは生き延びた。星々のあいだの虚空では、生き延びることこそが道徳だ。どの選択も、飛び続けるためのものだった。そして今、誰もが不可能だと思った遠くまで飛んできた。',
  'epilogue.reflection.neutral':
    '聖人でも、悪党でもない。{captainForm, select, masculine {貨物船の船長として、やるべきことをやった一人の男} feminine {貨物船の船長として、やるべきことをやった一人の女} other {やるべきことをやった、ただの貨物船の船長}}だ。星々はあなたを覚えていない。だが、星々のあいだに生きる人々は、覚えているかもしれない。そして今、頭上には新しい星がある。',
};
export default JA;
