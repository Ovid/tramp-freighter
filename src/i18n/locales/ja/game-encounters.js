/**
 * @fileoverview Japanese messages for encounter results, failed saves, and Father
 * Okonkwo's gifts.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'game.combat.nothingToJettison': '貨物室に投棄できる物がありません',
  'game.combat.modifier.poorEngine': 'エンジンの不調',
  'game.combat.modifier.goodKarma': '善いカルマ',
  'game.combat.modifier.badKarma': '悪いカルマ',
  'game.combat.modifier.crew':
    '{tier, select, weak {弱い一味} moderate {中程度の一味} strong {強い一味} other {危険な一味}}',
  'game.combat.modifier.source':
    '{name}（{kind, select, quirk {癖} other {アップグレード}}）',
  'game.combat.evasive.success': '回避機動で海賊を振り切りました。',
  'game.combat.evasive.lucky':
    '幸運の船の本領発揮です。間一髪で海賊をかわしました。',
  'game.combat.evasive.failure':
    '回避機動は失敗しました。海賊の攻撃が船体に命中しました。',
  'game.combat.returnFire.success':
    '海賊を撃退しましたが、何発か食らいました。船体に真新しい弾痕が残っています。',
  'game.combat.returnFire.lucky':
    '幸運の船の本領発揮です。戦いの流れがこちらに傾きました。',
  'game.combat.returnFire.failure':
    '反撃は失敗しました。海賊が乗り込み、貨物室の積荷を根こそぎ奪っていきました。',
  'game.combat.dumpCargo':
    '貨物を投棄して海賊の気をそらし、無事に逃げ切りました。',
  'game.combat.distressCall.success':
    '巡視船が救難信号に応じ、海賊を追い払いました。',
  'game.combat.distressCall.lucky':
    '幸運の船の本領発揮です。土壇場で救難信号の出力が上がりました。',
  'game.combat.distressCall.failure':
    '巡視船からの応答はありません。待つ間に海賊の攻撃を受けました。',
  'game.danger.noEncounter': '進行中の遭遇はありません',
  'game.danger.notAChoice': '「{choice}」はここでは選べません',
  'game.danger.doneTalking': 'もう話し合いに応じる気はないようです。',
  'game.inspection.bribeUnaffordable': '賄賂を払うクレジットが足りません',
  'game.inspection.cooperate':
    '{finding, select, hidden {隠し区画が見つかりました。これは高くつきそうです。} restricted {検査官の表情が険しくなりました。規制品です。罰金は免れません。} other {検査が終わりました。すべて問題なし。検査官は満足げにうなずきました。}}',
  'game.inspection.bribeAccepted':
    '検査官はクレジットを懐に入れ、通してくれました。とはいえ、記録に残らないとは思えません。',
  'game.inspection.bribeRefused':
    '検査官はクレジットを突き返し、贈賄未遂の罰金を科して、全面検査を命じました。{finding, select, hidden {隠し区画が見つかりました。これは高くつきそうです。} restricted {検査官の表情が険しくなりました。規制品です。罰金は免れません。} other {ほかには何も見つかりませんでした。}}',
  'game.inspection.flee':
    'スロットルを叩き込み、振り切りました。緊急噴射で燃料を食い、船体がきしみました。',
  'game.inspection.fleeCaught':
    'スロットルを叩き込みましたが、巡視艇も同じ加速で追いすがってきました。抵抗したとして罰金を科され、検査官は全面検査を命じました。{finding, select, hidden {隠し区画が見つかりました。これは高くつきそうです。} restricted {検査官の表情が険しくなりました。規制品です。罰金は免れません。} other {ほかには何も見つかりませんでした。}}',
  'game.distress.noFuel': '救援に向かう燃料が足りません',
  'game.distress.noLifeSupport': '救援に向かうには生命維持が足りません',
  'game.distress.respond':
    '遭難船のエンジン修理を手伝いました。乗員は感謝し、謝礼を申し出てくれました。',
  'game.distress.ignore':
    '救難信号を無視して先を急ぎました。その決断が良心に重くのしかかります。',
  'game.distress.loot':
    '遭難船から部品をはぎ取りました。乗員はこの裏切りを忘れないでしょう。',
  'game.outcome.holdFull': '貨物室が満杯で、何も回収できませんでした。',
  'game.outcome.partialFit':
    '{total, plural, other {{total, number}ユニット}}のうち、積めたのは{fitted, number}ユニットだけでした。',
  'game.save.suspended':
    '別のタブでセーブデータが変更されたため、このタブでは保存を停止しました。ここで続けるには、再読み込みしてください。',
  'game.save.failed': '保存に失敗しました。進行状況が失われる恐れがあります',
  'game.config.okonkwo.gave.0':
    '{register, select, tu {人はこれを溜め込みと呼ぶ。私は慈悲と呼ぶよ。必要としている人に届けておくれ。検査官の目には触れないようにね} other {人はこれを溜め込みと呼びます。私は慈悲と呼びます。必要としている人に届けてください。検査官の目には触れないように}}',
  'game.config.okonkwo.gave.1':
    '{register, select, tu {持っていきなさい。病める人は、自分がどの宙域に生まれたかなど問わないものだよ} other {お持ちください。病める人は、自分がどの宙域に生まれたかなど問わないものです}}',
  'game.config.okonkwo.gave.2':
    '{register, select, tu {旅路のために、医薬品を少し。神とともに行きなさい。くれぐれも気をつけて} other {旅路のために、医薬品を少し差し上げます。神とともに、くれぐれも気をつけてお行きください}}',
  'game.config.okonkwo.gaveExtra.0':
    '{register, select, tu {今日はいつもより多いよ。主は与え給う。どうやら、寄付をくれる人たちもね} other {今日はいつもより多いですよ。主は与え給う。どうやら、寄付をなさる方々も同じようです}}',
  'game.config.okonkwo.gaveExtra.1':
    '{register, select, tu {分けられるだけ持っていきなさい。うちの棚より、外の誰かのほうがずっと必要としているからね} other {お分けできるだけお持ちください。ここの棚より、外の誰かのほうがずっと必要としていますから}}',
  'game.config.okonkwo.noRoom.0':
    '{register, select, tu {医薬品を用意していたのだが、貨物室がいっぱいだね。次は慈悲のために、少し場所を空けておいておくれ} other {医薬品を用意していたのですが、貨物室がいっぱいですね。次は慈悲のために、少し場所を空けておいてください}}',
  'game.config.okonkwo.noRoom.1':
    '{register, select, tu {場所がないのかい。では、これはここに置いておこう。ここでも同じように人の役に立つのだから} other {場所がありませんか。では、これはここに置いておきましょう。ここでも同じように人の役に立ちますから}}',
};
export default JA;
