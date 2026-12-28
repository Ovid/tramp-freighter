/**
 * @fileoverview Japanese messages for Yuki and Yumi Tanaka, and the karma and
 * faction asides other NPCs add.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'dialogue.tanaka_barnards.greeting.readyPavonis':
    '{captainRegister, select, tu {「パヴォニスへの航海、準備はできてる」} other {「パヴォニスへ向かう準備ができました」}}',
  'dialogue.tanaka_barnards.greeting.finalPreparations':
    '{captainRegister, select, tu {「最終準備について聞かせて」} other {「最終準備について聞かせてください」}}',
  'dialogue.tanaka_barnards.greeting.vasquezUnderstood':
    '{captainRegister, select, tu {「バスケスは分かってくれた。任せて大丈夫」} other {「バスケスは分かってくれました。任せて大丈夫です」}}',
  'dialogue.tanaka_barnards.greeting.personalRequest':
    '{captainRegister, select, tu {「例の個人的な頼みのことだけど……」} other {「例の個人的なご依頼のことですが……」}}',
  'dialogue.tanaka_barnards.greeting.impressiveWork':
    '{captainRegister, select, tu {「見事な腕だね、田中。船がまるで違う」} other {「見事な腕ですね、田中さん。船がまるで違います」}}',
  'dialogue.tanaka_barnards.greeting.readyPrototype':
    '{captainRegister, select, tu {「試作機を取り付ける準備はできてる」} other {「試作機を取り付ける準備ができました」}}',
  'dialogue.tanaka_barnards.greeting.worthTheTrip':
    '{captainRegister, select, tu {「探すのに少し手間取ったけど、行った甲斐はあった」} other {「探すのに少し手間取りましたが、行った甲斐はありました」}}',
  'dialogue.tanaka_barnards.greeting.whatDoYouNeed':
    '{captainRegister, select, tu {「何が必要？」} other {「何が必要ですか？」}}',
  'dialogue.tanaka_barnards.greeting.dataWorkedOut':
    '{captainRegister, select, tu {「データが役に立ってよかった。いい走りだったよ」} other {「データが役に立ってよかったです。いい走りでしたよ」}}',
  'dialogue.tanaka_barnards.greeting.fieldTest':
    '{captainRegister, select, tu {「実地試験が必要だって言ってたね」} other {「実地試験が必要だと言っていましたね」}}',
  'dialogue.tanaka_barnards.greeting.bringSupplies':
    '{captainRegister, select, tu {「研究用の物資を持ってきた」} other {「研究用の物資を持ってきました」}}',
  'dialogue.tanaka_barnards.greeting.askWork':
    '{captainRegister, select, tu {仕事のことを聞かせて。} other {お仕事のことを聞かせてください。}}',
  'dialogue.tanaka_barnards.greeting.askYourself':
    '{captainRegister, select, tu {あなた自身のことを聞かせて。} other {あなた自身のことを聞かせてください。}}',
  'dialogue.tanaka_barnards.greeting.goodbye':
    '{captainRegister, select, tu {会えてよかった。元気で。} other {お会いできてよかったです。お元気で。}}',
  'dialogue.tanaka_barnards.about_work':
    '{register, select, tu {「ドライブの設計をしているの。初代のタナカ・ドライブを作ったのは父。あなたの船に載っているものよ。私はその改良を続けてきた。具体的には、レンジエクステンダー。船をワームホール網の外まで飛ばせる装置よ」} other {「ドライブの設計をしています。初代のタナカ・ドライブを作ったのは父です。あなたの船に載っているものです。私はその改良を続けてきました。具体的には、レンジエクステンダー。船をワームホール網の外まで飛ばせる装置です」}}そこで間を置く。「{register, select, tu {ずっと遠くまで} other {ずっと遠くまで、です}}」',
  'dialogue.tanaka_barnards.about_work.howFar':
    '{captainRegister, select, tu {「どのくらい遠くまで？」} other {「どのくらい遠くまでですか？」}}',
  'dialogue.tanaka_barnards.about_work.ambitious':
    '{captainRegister, select, tu {「野心的だね」} other {「野心的ですね」}}',
  'dialogue.tanaka_barnards.range_extender':
    '{register, select, tu {「デルタ・パヴォニス。太陽系から19.89光年。ワームホール接続はない。植民船は何年もかけて、這うようにたどり着いた。一度のジャンプで渡った者は、まだ誰もいないわ」} other {「デルタ・パヴォニス。太陽系から19.89光年。ワームホール接続はありません。植民船は何年もかけて、這うようにたどり着きました。一度のジャンプで渡った者は、まだ誰もいません」}}その目が輝く。初めて見せた感情らしい感情だ。{register, select, tu {「レンジエクステンダーなら、それができる。一度のジャンプで。片道だけ」} other {「レンジエクステンダーなら、それができます。一度のジャンプで。片道だけですが」}}',
  'dialogue.tanaka_barnards.range_extender.whyPavonis':
    '{captainRegister, select, tu {「なぜデルタ・パヴォニスなの？」} other {「なぜデルタ・パヴォニスなのですか？」}}',
  'dialogue.tanaka_barnards.range_extender.oneWay':
    '{captainRegister, select, tu {「片道？　ずいぶんな覚悟だね」} other {「片道ですか？　相当な覚悟ですね」}}',
  'dialogue.tanaka_barnards.range_extender.leave':
    '{captainRegister, select, tu {「面白い話だった。そろそろ行くよ」} other {「面白いお話でした。そろそろ失礼します」}}',
  'dialogue.tanaka_barnards.why_pavonis':
    '{register, select, tu {「データを見るかぎり、居住に適した環境よ。でも、それだけじゃない。姉があそこへ行ったの。植民船メリディアンで、10年前に。片道の旅だった」} other {「データを見るかぎり、居住に適した環境です。ですが、それだけではありません。姉があそこへ行ったのです。植民船メリディアンで、10年前に。片道の旅でした」}}田中は目をそらす。{register, select, tu {「姉を見つけたいの」} other {「姉を見つけたいのです」}}',
  'dialogue.tanaka_barnards.why_pavonis.hopeYouFind':
    '{captainRegister, select, tu {「見つかるといいね」} other {「見つかるといいですね」}}',
  'dialogue.tanaka_barnards.why_pavonis.mightNot':
    '{captainRegister, select, tu {「10年は長い。もしかしたら、もう――」} other {「10年は長いです。もしかしたら、もう――」}}',
  'dialogue.tanaka_barnards.might_not':
    '{register, select, tu {「確率なら承知している」} other {「確率なら承知しています」}}氷のような声だった。{register, select, tu {「何度も計算したわ。私がとうに知っていることを、説教しようとしないで」} other {「何度も計算しました。私がとうに知っていることを、説教なさらないでください」}}',
  'dialogue.tanaka_barnards.might_not.apologise':
    '{captainRegister, select, tu {「ごめん。そんなつもりじゃ――」} other {「すみません。そんなつもりでは――」}}',
  'dialogue.tanaka_barnards.might_not.fairEnough':
    '{captainRegister, select, tu {「もっともだ」} other {「おっしゃるとおりです」}}',
  'dialogue.tanaka_barnards.one_way':
    '{register, select, tu {「ええ。レンジエクステンダーは使い切り。20光年のジャンプに要るエネルギーは……相当なものよ。デルタ・パヴォニスにワームホール設備がなければ、戻る手段はないわ」} other {「ええ。レンジエクステンダーは使い切りです。20光年のジャンプに要るエネルギーは……相当なものです。デルタ・パヴォニスにワームホール設備がなければ、戻る手段はありません」}}田中は肩をすくめる。{register, select, tu {「たぶん、ないわ」} other {「おそらく、ないでしょう」}}',
  'dialogue.tanaka_barnards.one_way.wouldYouJump':
    '{captainRegister, select, tu {「それでも跳ぶつもり？」} other {「それでも跳ぶのですか？」}}',
  'dialogue.tanaka_barnards.one_way.goodLuck':
    '{captainRegister, select, tu {「まあ、がんばって」} other {「まあ、ご健闘を祈ります」}}',
  'dialogue.tanaka_barnards.backstory':
    '{register, select, tu {「父は田中ケンジ。私たちの名を冠したドライブの発明者よ。私が12歳のとき、試験飛行で死んだ」} other {「父は田中ケンジ。私たちの名を冠したドライブの発明者です。私が12歳のとき、試験飛行で亡くなりました」}}感傷のない口調だった。{register, select, tu {「その仕事を私が継いだ。効率を32%高めたわ。でも、レンジエクステンダーは私自身の設計よ」} other {「その仕事を私が継ぎました。効率を32%高めました。ですが、レンジエクステンダーは私自身の設計です」}}',
  'dialogue.tanaka_barnards.backstory.proud':
    '{captainRegister, select, tu {「お父さんも誇りに思うよ」} other {「お父さんも誇りに思うはずです」}}',
  'dialogue.tanaka_barnards.backstory.askSister':
    '{captainRegister, select, tu {「お姉さんに何があったの？」} other {「お姉さんに何があったのですか？」}}',
  'dialogue.tanaka_barnards.backstory.thanks':
    '{captainRegister, select, tu {「そうか。話してくれてありがとう」} other {「そうですか。話してくれてありがとうございます」}}',
  'dialogue.tanaka_barnards.proud':
    '長い沈黙が流れる。{register, select, tu {「そうかもしれない。父は感傷より結果を重んじた。私も同じ」} other {「そうかもしれません。父は感傷より結果を重んじました。私も同じです」}}だが、その表情には、そうではないと語る何かがあった。',
  'dialogue.tanaka_barnards.proud.peopleMatter':
    '{captainRegister, select, tu {「結果は大事だ。でも、人も大事だよ」} other {「結果は大事です。でも、人も大事です」}}',
  'dialogue.tanaka_barnards.proud.understand':
    '{captainRegister, select, tu {「分かるよ」} other {「分かります」}}',
  'dialogue.tanaka_barnards.sister':
    '{register, select, tu {「ユミ。三つ上の姉。優秀な生物学者だった。誰にも言わずにメリディアンの植民団に志願したの。書き置きだけ残して」} other {「ユミ。三つ上の姉です。優秀な生物学者でした。誰にも言わずにメリディアンの植民団に志願しました。書き置きだけ残して」}}田中の顎がこわばる。{register, select, tu {「もう10年、口をきいていない。メリディアンには、太陽系への通信中継がないの」} other {「もう10年、話していません。メリディアンには、太陽系への通信中継がないのです」}}',
  'dialogue.tanaka_barnards.sister.reachPavonis':
    '{captainRegister, select, tu {「だからデルタ・パヴォニスへ行きたいんだね」} other {「だからデルタ・パヴォニスへ行きたいのですね」}}',
  'dialogue.tanaka_barnards.sister.sympathy':
    '{captainRegister, select, tu {「つらいね」} other {「おつらいですね」}}',
  'dialogue.tanaka_barnards.mission_1_offer':
    '{register, select, tu {「最新のドライブ調整を実地で試してくれる人が要るの。改造したファームウェアで、ジャンプを3回。あなたの船で、航路も任せる。欲しいのは計測データだけ」} other {「最新のドライブ調整を実地で試してくださる方が必要です。改造したファームウェアで、ジャンプを3回。あなたの船で、航路もお任せします。欲しいのは計測データだけです」}}データチップを掲げてみせる。{register, select, tu {「報酬は1万クレジットと、エンジンの完全修復」} other {「報酬は1万クレジットと、エンジンの完全修復です」}}',
  'dialogue.tanaka_barnards.mission_1_offer.accept':
    '{captainRegister, select, tu {「やるよ。ジャンプ3回と計測データだね」} other {「やります。ジャンプ3回と計測データですね」}}',
  'dialogue.tanaka_barnards.mission_1_offer.later':
    '{captainRegister, select, tu {「今はやめておく。またいつか」} other {「今はやめておきます。またいつか」}}',
  'dialogue.tanaka_barnards.mission_1_accepted':
    '{register, select, tu {「よかった。ファームウェアはもう転送中よ。いつもの航路を飛んで。チップがすべて自動で記録するわ」} other {「結構です。ファームウェアはもう転送中です。いつもの航路を飛んでください。チップがすべて自動で記録します」}}田中は作業台に向き直る。{register, select, tu {「ジャンプ3回。終わったら戻ってきて」} other {「ジャンプ3回。終わったら戻ってきてください」}}',
  'dialogue.tanaka_barnards.mission_1_accepted.done':
    '{captainRegister, select, tu {「任せて」} other {「お任せください」}}',
  'dialogue.tanaka_barnards.mission_1_complete':
    '{register, select, tu {「素晴らしいデータよ。高調波振動は予測値の2%以内に収まっている」} other {「素晴らしいデータです。高調波振動は予測値の2%以内に収まっています」}}計測データを取り込み、報酬を送金する。{register, select, tu {「約束どおり、エンジンは完全に修復しておいたわ」} other {「お約束どおり、エンジンは完全に修復しておきました」}}',
  'dialogue.tanaka_barnards.mission_1_complete.whatsNext':
    '{captainRegister, select, tu {「次は何をする？」} other {「次は何をしますか？」}}',
  'dialogue.tanaka_barnards.mission_1_complete.pleasure':
    '{captainRegister, select, tu {「いい取引だった」} other {「いい取引でした」}}',
  'dialogue.tanaka_barnards.mission_2_offer':
    '{register, select, tu {「レンジエクステンダーにはエキゾチック物質が要る。太陽系から15光年より先のステーションでしか見つからない、特定の同位体よ。サンプルが5つ必要なの」} other {「レンジエクステンダーにはエキゾチック物質が必要です。太陽系から15光年より先のステーションでしか見つからない、特定の同位体です。サンプルが5つ要ります」}}そう言ってスキャナーのモジュールを手渡す。{register, select, tu {「遠くのステーションすべてにあるわけじゃない。ドッキングすれば、このスキャナーが教えてくれるわ」} other {「遠くのステーションすべてにあるわけではありません。ドッキングすれば、このスキャナーが知らせます」}}',
  'dialogue.tanaka_barnards.mission_2_offer.keepEyesOpen':
    '{captainRegister, select, tu {「旅のついでに気をつけておくよ」} other {「旅のついでに気をつけておきます」}}',
  'dialogue.tanaka_barnards.mission_2_offer.lotOfSearching':
    '{captainRegister, select, tu {「ずいぶん探し回ることになりそうだね」} other {「ずいぶん探し回ることになりそうですね」}}',
  'dialogue.tanaka_barnards.mission_2_accepted':
    '{register, select, tu {「スキャナーは船のセンサーと連動する。遠くのステーションにドッキングしたとき、使えるサンプルがあれば知らせてくれるわ」} other {「スキャナーは船のセンサーと連動します。遠くのステーションにドッキングしたとき、使えるサンプルがあれば知らせます」}}少し間を置く。{register, select, tu {「報酬は完了時に、3万クレジットと高性能センサーへの換装」} other {「報酬は完了時に、3万クレジットと高性能センサーへの換装です」}}',
  'dialogue.tanaka_barnards.mission_2_accepted.findThem':
    '{captainRegister, select, tu {「見つけてくる」} other {「見つけてきます」}}',
  'dialogue.tanaka_barnards.mission_2_complete':
    '{register, select, tu {「サンプル5つ、全部ね。同位体の特性は……」} other {「サンプル5つ、確かに。同位体の特性は……」}}一つずつ念入りに確かめる。{register, select, tu {「完璧。これがレンジエクステンダーの推進剤の核になる」} other {「完璧です。これがレンジエクステンダーの推進剤の核になります」}}そして、船のセンサーを高性能なものに換装する。{register, select, tu {「あなたが勝ち取ったものよ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}」} other {「あなたが勝ち取ったものです{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}」}}',
  'dialogue.tanaka_barnards.mission_2_complete.whatComesNext':
    '{captainRegister, select, tu {「次はどうなる？」} other {「次はどうなりますか？」}}',
  'dialogue.tanaka_barnards.mission_3_offer':
    '{register, select, tu {「レンジエクステンダーの試作機を取り付ける準備ができたわ。船の状態が良くないと無理。船体は最低70%、エンジンは80%」} other {「レンジエクステンダーの試作機を取り付ける準備ができました。ただし、船の状態が良くなければなりません。船体は最低70%、エンジンは80%です」}}値踏みするように船を見る。{register, select, tu {「取り付けは私がやる。そのあと診断にかけるわ」} other {「取り付けは私がやります。そのあと診断にかけます」}}',
  'dialogue.tanaka_barnards.mission_3_offer.install':
    '{captainRegister, select, tu {「取り付けて。このドライブの実力を見てみよう」} other {「取り付けてください。このドライブの実力を見てみましょう」}}',
  'dialogue.tanaka_barnards.mission_3_offer.repairFirst':
    '{captainRegister, select, tu {「まず船をもっといい状態にしないと」} other {「まず船をもっといい状態にしてきます」}}',
  'dialogue.tanaka_barnards.mission_3_accepted':
    '{register, select, tu {「取り付け完了。起動するまで、レンジエクステンダーは休眠状態のまま。通常の航行には影響しないわ」} other {「取り付け完了です。起動するまで、レンジエクステンダーは休眠状態のままです。通常の航行には影響しません」}}田中は手を拭う。{register, select, tu {「少し待って。診断にかけるから、話はそのあと」} other {「少しお待ちください。診断にかけたら、お話ししましょう」}}',
  'dialogue.tanaka_barnards.mission_3_accepted.thankYou':
    '{captainRegister, select, tu {「ありがとう、田中」} other {「ありがとうございます、田中さん」}}',
  'dialogue.tanaka_barnards.mission_3_complete':
    '{register, select, tu {「数値はすべて正常。試作機は安定している」} other {「数値はすべて正常です。試作機は安定しています」}}報酬を送金した田中の眼差しは、これまでとは違う。信頼に近い何かがそこにある。{register, select, tu {「もう一つ、頼みたいことがあるの。個人的なことよ」} other {「もう一つ、お願いしたいことがあります。個人的なことです」}}',
  'dialogue.tanaka_barnards.mission_3_complete.nameIt':
    '{captainRegister, select, tu {「何でも言って」} other {「何でも言ってください」}}',
  'dialogue.tanaka_barnards.mission_3_complete.hearYouOut':
    '{captainRegister, select, tu {「話を聞くよ」} other {「お話を聞きます」}}',
  'dialogue.tanaka_barnards.mission_4_offer':
    '{register, select, tu {「イプシロン・エリダニのバスケス船長は、姉の知り合いなの。何年も前、同じ船に乗っていた」} other {「イプシロン・エリダニのバスケス船長は、姉の知り合いです。何年も前、同じ船に乗っていました」}}田中が言いよどむ。迷う姿を見るのは初めてだ。{register, select, tu {「手紙を書いたの。ユミに。もしも……もしも着いたとき、姉がそこにいたら。バスケスに届けてくれる？　どうすればいいか、分かってくれるはずよ」} other {「手紙を書きました。ユミに。もしも……もしも着いたとき、姉がそこにいたら。バスケスに届けていただけますか？　どうすればいいか、分かってくれるはずです」}}',
  'dialogue.tanaka_barnards.mission_4_offer.deliverPersonally':
    '{captainRegister, select, tu {「もちろん。この手で届けるよ」} other {「もちろんです。この手で届けます」}}',
  'dialogue.tanaka_barnards.mission_4_offer.takeCare':
    '{captainRegister, select, tu {「引き受けた」} other {「お引き受けします」}}',
  'dialogue.tanaka_barnards.mission_4_offer.moreYumi':
    '{captainRegister, select, tu {「先にユミのことをもっと聞かせて」} other {「先にユミさんのことをもっと聞かせてください」}}',
  'dialogue.tanaka_barnards.mission_4_offer.notHeadingThere':
    '{captainRegister, select, tu {「まだそっちへ行く予定はないんだ」} other {「まだそちらへ行く予定はありません」}}',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory':
    '{register, select, tu {「ユミは生物学者よ。……だった、と言うべきかしら。優秀だった。10年前、メリディアンの植民団に加わったの。デルタ・パヴォニスへの片道の旅に」} other {「ユミは生物学者です。……でした、と言うべきでしょうか。優秀でした。10年前、メリディアンの植民団に加わりました。デルタ・パヴォニスへの片道の旅に」}}田中は声を慎重に抑えている。{register, select, tu {「さよならも言わずに行ってしまった。書き置き一枚だけで」} other {「別れも言わずに行ってしまいました。書き置き一枚だけで」}}沈黙。{register, select, tu {「この手紙には、姉に言えなかったことがすべて書いてある。もしバスケスが、なんとか植民地に届けてくれたら……」} other {「この手紙には、姉に言えなかったことがすべて書いてあります。もしバスケスが、なんとか植民地に届けてくれたら……」}}言葉が途切れる。{register, select, tu {「私には大事なことなの。ドライブよりも。ほかの何よりも」} other {「私には大事なことなのです。ドライブよりも。ほかの何よりも」}}',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.getItThere':
    '{captainRegister, select, tu {「必ず届ける」} other {「必ず届けます」}}',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.thinkAboutIt':
    '{captainRegister, select, tu {「少し考えさせて」} other {「少し考えさせてください」}}',
  'dialogue.tanaka_barnards.mission_4_accepted':
    '封をしたデータチップを差し出す手が、かすかに震えている。{register, select, tu {「これは……ただの手紙よ。言うべきだったこと、10年分の」} other {「これは……ただの手紙です。言うべきだったこと、10年分の」}}田中は背筋を伸ばす。{register, select, tu {「バスケスはエリダニ・ハブにいる。イプシロン・エリダニよ」} other {「バスケスはエリダニ・ハブにいます。イプシロン・エリダニです」}}',
  'dialogue.tanaka_barnards.mission_4_accepted.makeSure':
    '{captainRegister, select, tu {「間違いなく届けるよ」} other {「間違いなく届けます」}}',
  'dialogue.tanaka_barnards.mission_4_complete':
    '{register, select, tu {「届けてくれたのね」} other {「届けてくださったのですね」}}静かな声だった。{register, select, tu {「あの手紙は……私のすべてなの」} other {「あの手紙は……私のすべてです」}}田中は気を取り直す。{register, select, tu {「最終準備に入れるようになったら、声をかけて」} other {「最終準備に入れるようになったら、お話ししましょう」}}',
  'dialogue.tanaka_barnards.mission_4_complete.wantToHear':
    '{captainRegister, select, tu {「お姉さんも、便りを待ってるはずだよ」} other {「お姉さんも、便りを待っているはずです」}}',
  'dialogue.tanaka_barnards.mission_4_complete.gladICouldHelp':
    '{captainRegister, select, tu {「力になれてよかった」} other {「お力になれてよかったです」}}',
  'dialogue.tanaka_barnards.mission_5_offer.ready':
    '{captainRegister, select, tu {「準備はできてる。やろう」} other {「準備はできています。やりましょう」}}',
  'dialogue.tanaka_barnards.mission_5_offer.moreTime':
    '{captainRegister, select, tu {「準備にもう少し時間が欲しい」} other {「準備にもう少し時間をください」}}',
  'dialogue.tanaka_barnards.mission_5_accepted':
    '{register, select, tu {「レンジエクステンダーの調整は完了。最後の部品も取り付けたわ」} other {「レンジエクステンダーの調整は完了です。最後の部品も取り付けました」}}一歩下がり、自分の仕事に見入る。{register, select, tu {「これは父の遺したもの。私のものでもある。そして今は、あなたのものよ」} other {「これは父の遺したものです。私のものでもあります。そして今は、あなたのものです」}}田中は起動キーを手渡す。{register, select, tu {「用意ができたら、デルタ・パヴォニスへ飛ぶわ。一緒に」} other {「ご用意ができたら、デルタ・パヴォニスへ飛びましょう。一緒に」}}',
  'dialogue.tanaka_barnards.mission_5_accepted.together': '「一緒に」',
  'dialogue.tanaka_barnards.research_supply.gladToHelp':
    '{captainRegister, select, tu {「役に立ててよかった」} other {「お役に立ててよかったです」}}',
  'dialogue.tanaka_barnards.pavonis_ready':
    '{register, select, tu {「座標は固定した。デルタ・パヴォニス。19.89光年」} other {「座標は固定しました。デルタ・パヴォニス。19.89光年です」}}田中はエアロックに立っている。{register, select, tu {「レンジエクステンダーを起動したら、もう戻れない。片道のジャンプよ」} other {「レンジエクステンダーを起動したら、もう戻れません。片道のジャンプです」}}その声には、わずかな揺らぎもない。{register, select, tu {「本当にいいのね？」} other {「本当によろしいですか？」}}',
  'dialogue.tanaka_barnards.pavonis_ready.letsFly':
    '{captainRegister, select, tu {「飛ぼう」} other {「飛びましょう」}}',
  'dialogue.tanaka_barnards.pavonis_ready.notYet':
    '{captainRegister, select, tu {「まだだ。もう少し時間が欲しい」} other {「まだです。もう少し時間をください」}}',
  'dialogue.tanaka_barnards.greeting.line.noContext':
    '田中がこちらに会釈する。',
  'dialogue.tanaka_barnards.greeting.line.ready':
    '{register, select, tu {「すべて整ったわ。レンジエクステンダーは調整済み。船も準備できている」} other {「すべて整いました。レンジエクステンダーは調整済み。船も準備できています」}}まっすぐに目を見る。{register, select, tu {「あなたは？」} other {「あなたはいかがですか？」}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Claimed':
    '{register, select, tu {「手紙はバスケスのもとにある。それで十分よ」} other {「手紙はバスケスのもとにあります。それで十分です」}}田中はドライブの設計図に向き直る。{register, select, tu {「最終準備に入れるようになったら、声をかけて」} other {「最終準備に入れるようになったら、お話ししましょう」}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Delivered':
    '{register, select, tu {「手紙を届けてくれたのね。ありがとう」} other {「手紙を届けてくださったのですね。ありがとうございます」}}声は落ち着いているが、目はそれ以上のことを語っている。{register, select, tu {「最終準備に入れるようになったら、声をかけて」} other {「最終準備に入れるようになったら、お話ししましょう」}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Pending':
    '{register, select, tu {「バスケス船長への手紙、もう届けてくれた？」} other {「バスケス船長への手紙は、もう届けていただけましたか？」}}一瞬だけ目を合わせる。{register, select, tu {「エリダニ・ハブにいるわ。イプシロン・エリダニよ」} other {「エリダニ・ハブにいます。イプシロン・エリダニです」}}',
  'dialogue.tanaka_barnards.greeting.line.stage3Claimed':
    '{register, select, tu {「試作機は安定しているわ」} other {「試作機は安定しています」}}田中は工具を置く。{register, select, tu {「例の個人的な頼みのことだけど、{captainNamed, select, yes {{captainName}} other {船長}}……」} other {「例の個人的なお願いのことですが、{captainNamed, select, yes {{captainName}さん} other {船長}}……」}}',
  'dialogue.tanaka_barnards.greeting.line.stage3Done':
    '{register, select, tu {「試作機の統合は完了。診断も異常なし」} other {「試作機の統合は完了しました。診断も異常ありません」}}少し間を置く。{register, select, tu {「もう一つ頼みがあるの。個人的な頼みよ」} other {「もう一つお願いがあります。個人的なお願いです」}}',
  'dialogue.tanaka_barnards.greeting.line.stage2Claimed':
    '{register, select, tu {「サンプルは安定している。推進剤の用意もできたわ」} other {「サンプルは安定しています。推進剤の用意もできました」}}船のほうへちらりと目をやる。{register, select, tu {「次は試作機よ」} other {「次は試作機です」}}',
  'dialogue.tanaka_barnards.greeting.line.stage2Done':
    '{register, select, tu {「サンプル{needed, number}つ、全部見つけたのね。見事だわ」} other {「サンプル{needed, number}つ、すべて見つけたのですね。お見事です」}}田中は丁寧に調べていく。{register, select, tu {「同位体比は完璧。先へ進めるわ」} other {「同位体比は完璧です。先へ進めます」}}',
  'dialogue.tanaka_barnards.greeting.line.stage2Progress':
    '{register, select, tu {「エキゾチック物質はまだ捜索中。サンプルは今のところ{needed, number}個のうち{found, number}個」} other {「エキゾチック物質はまだ捜索中です。サンプルは今のところ{needed, number}個のうち{found, number}個です」}}計器を確かめる。{register, select, tu {「太陽系から{distance, number}光年より先のステーションを探し続けて」} other {「太陽系から{distance, number}光年より先のステーションを探し続けてください」}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Claimed':
    '{register, select, tu {「ドライブの改造は問題なく持ちこたえているわ」} other {「ドライブの改造は問題なく持ちこたえています」}}計器の表示を指で叩く。{register, select, tu {「また頼みたい仕事があるの」} other {「またお願いしたい仕事があります」}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Done':
    '{register, select, tu {「実地試験のデータは上々。改造したドライブは想定の範囲内で動いている」} other {「実地試験のデータは上々です。改造したドライブは想定の範囲内で動いています」}}珍しいことに、田中が微笑む。{register, select, tu {「また頼みたい仕事があるの」} other {「またお願いしたい仕事があります」}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Progress':
    '{register, select, tu {「実地試験は進行中。ドライブの高調波を調整するには、あと{remaining, plural, other {#回}}のジャンプが必要よ」} other {「実地試験は進行中です。ドライブの高調波を調整するには、あと{remaining, plural, other {#回}}のジャンプが必要です」}}田中は計器の表示を食い入るように見つめている。',
  'dialogue.tanaka_barnards.greeting.line.friendly':
    '「船長」小さくうなずく。{register, select, tu {「何度も来てくれて感謝しているわ。やるべきことは山ほどあるの」} other {「何度もお越しいただき、感謝しています。やるべきことは山ほどあります」}}',
  'dialogue.tanaka_barnards.greeting.line.warm':
    '{register, select, tu {「あなたの船には興味があるの。タナカ・ドライブ・マークIII。私の設計の中でも出来のいいものよ」} other {「あなたの船には興味があります。タナカ・ドライブ・マークIII。私の設計の中でも出来のいいものです」}}田中はこちらを観察している。{register, select, tu {「お互い、力になれるかもしれないわね」} other {「お互い、力になれるかもしれません」}}',
  'dialogue.tanaka_barnards.greeting.line.neutralHigh':
    '「船長」田中が作業から顔を上げる。{register, select, tu {「いつも物資を持ってきてくれる。なのに、見返りを何も求めない」} other {「いつも物資を持ってきてくださいます。なのに、見返りを何も求めない」}}間。{register, select, tu {「その誠実さを、当てにさせてもらうかもしれないわ」} other {「その誠実さを、当てにさせていただくかもしれません」}}',
  'dialogue.tanaka_barnards.greeting.line.neutralMid':
    '{register, select, tu {「また来たのね」} other {「またいらしたのですか」}}顔は上げないが、背を向けもしない。{register, select, tu {「あなたの届け物は……悪くないわ」} other {「あなたの届け物は……悪くありません」}}',
  'dialogue.tanaka_barnards.greeting.line.stranger':
    '{register, select, tu {「田中。エンジニアよ」} other {「田中。エンジニアです」}}手を差し出しかけて、引っ込める。{register, select, tu {「仕事があるの。用件がないなら、これで{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}」} other {「仕事があります。ご用件がないのでしたら、これで{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}」}}',
  'dialogue.tanaka_barnards.hint.engine':
    '{register, select, tu {「ドライブの調子が悪いわね。そんな状態のエンジンに、私のファームウェアは任せられない」} other {「ドライブの調子が悪いようです。そんな状態のエンジンに、私のファームウェアは任せられません」}}船をちらりと見る。{register, select, tu {「整備してきて。話はそれから」} other {「整備してきてください。お話はそれからです」}}',
  'dialogue.tanaka_barnards.hint.hull':
    '{register, select, tu {「船体がひどく傷んでいるわ。次の話をする前に直してきて」} other {「船体がひどく傷んでいます。次の話をする前に直してきてください」}}田中は船体装甲のへこみを手でなぞる。',
  'dialogue.tanaka_barnards.hint.debt':
    '{register, select, tu {「まだコールに首根っこを押さえられているのね。先に片をつけて」} other {「まだコールに首根っこを押さえられていますね。先に片をつけてください」}}田中は腕を組む。{register, select, tu {「ひも付きの相手とは仕事をしないの」} other {「ひも付きの相手とは仕事をしません」}}',
  'dialogue.tanaka_barnards.hint.credits':
    '{register, select, tu {「考えていることには金がかかるの。先へ進むには、少なくとも{credits, number}クレジット必要よ」} other {「考えていることには費用がかかります。先へ進むには、少なくとも{credits, number}クレジット必要です」}}船をちらりと見る。{register, select, tu {「交易を続けて」} other {「交易を続けてください」}}',
  'dialogue.tanaka_barnards.hint.rep':
    '{register, select, tu {「あなたのことは気に入っているわ、船長。でも、この先のことを頼めるほど、まだよく知らない」} other {「あなたのことは気に入っています、船長。ですが、この先のことをお願いできるほど、まだよく存じ上げません」}}田中は作業に戻る。{register, select, tu {「また顔を見せて{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。いずれその時が来るわ」} other {「またお越しください{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。いずれその時が来ます」}}そして、残り少なくなった棚に目をやる。{register, select, tu {「電子機器は、申請が追いつかないほど早くなくなるの。医薬品もそう。どちらも{quantity, number}ユニットで{days, number}日しかもたない」} other {「電子機器は、申請が追いつかないほど早くなくなります。医薬品もそうです。どちらも{quantity, number}ユニットで{days, number}日しかもちません」}}',
  'dialogue.tanaka_barnards.research_supply.line.high1':
    '{register, select, tu {「届けてもらうたびに、目標へ近づいている。この恩は忘れない」} other {「届けていただくたびに、目標へ近づいています。このご恩は忘れません」}}',
  'dialogue.tanaka_barnards.research_supply.line.high2':
    '{register, select, tu {「まさに必要だった等級よ。格納容器の外殻に使えるわ。ありがとう」} other {「まさに必要だった等級です。格納容器の外殻に使えます。ありがとうございます」}}',
  'dialogue.tanaka_barnards.research_supply.line.mid1':
    '{register, select, tu {「ここまでしてくれなくてもよかったのに。でも、助からないふりはしないわ」} other {「ここまでしていただかなくてもよかったのです。ですが、助からないふりはしません」}}',
  'dialogue.tanaka_barnards.research_supply.line.mid2':
    '{register, select, tu {「これで申請書類の何週間分かが浮く。感謝するわ」} other {「これで申請書類の何週間分かが浮きます。感謝します」}}',
  'dialogue.tanaka_barnards.research_supply.line.low1':
    '{register, select, tu {「質がいいわ。結合アレイに使える」} other {「質がいいです。結合アレイに使えます」}}',
  'dialogue.tanaka_barnards.research_supply.line.low2':
    '{register, select, tu {「使わせてもらうわ。ドライブの試作機は、見込みより早く部品を食いつぶすの」} other {「使わせていただきます。ドライブの試作機は、見込みより早く部品を消耗します」}}',
  'dialogue.tanaka_barnards.mission_5_offer':
    '{register, select, tu {「いよいよね。最後の段階よ」} other {「いよいよです。最後の段階です」}}工具を手に、田中は船の前に立っている。{register, select, tu {「パヴォニスへ跳ぶ条件。借金はゼロ。燃料と物資に{credits, number}クレジット。船体80%、エンジン90%」} other {「パヴォニスへ跳ぶ条件を言います。借金はゼロ。燃料と物資に{credits, number}クレジット。船体80%、エンジン90%」}}まっすぐに目を見る。{register, select, tu {「そして、私の信頼。完全な信頼よ」} other {「そして、私の信頼。完全な信頼です」}}',
  'dialogue.tanaka_barnards.region_talk':
    '{register, select, tu {「ここは太陽系圏。人が多すぎるし、規制も多すぎる。でも研究所は宙域一よ。だから私はここにいる。医薬品は安い。中核で使い切れないほど研究所が作るから。穀物は安くない。中核には育てる土地なんて誰も持っていないもの」} other {「ここは太陽系圏です。人が多すぎますし、規制も多すぎます。ですが研究所は宙域一です。だから私はここにいます。医薬品は安価です。中核で使い切れないほど研究所が作りますから。穀物は安くありません。中核には育てる土地など誰も持っていません」}}',
  'dialogue.yumi_delta_pavonis.greeting.findYou':
    '{captainRegister, select, tu {「はるばる会いに来たよ」} other {「はるばる会いに来ました」}}',
  'dialogue.yumi_delta_pavonis.greeting.secretEnding':
    '{captainRegister, select, tu {「隠しエンディングはある？」} other {「隠しエンディングはありますか？」}}',
  'dialogue.yumi_delta_pavonis.greeting.colony':
    '{captainRegister, select, tu {「デルタ・パヴォニスはどんなところ？」} other {「デルタ・パヴォニスはどんなところですか？」}}',
  'dialogue.yumi_delta_pavonis.greeting.sister':
    '{captainRegister, select, tu {「妹さん、あなたの話ばかりしてるよ」} other {「妹さんは、あなたの話ばかりしていますよ」}}',
  'dialogue.yumi_delta_pavonis.greeting.job':
    '{captainRegister, select, tu {「で、ここでは実際どんな仕事を？」} other {「それで、ここでは実際どんなお仕事をしているのですか？」}}',
  'dialogue.yumi_delta_pavonis.greeting.advice':
    '{captainRegister, select, tu {「貨物船の船長に何か助言は？」} other {「貨物船の船長に何か助言はありますか？」}}',
  'dialogue.yumi_delta_pavonis.greeting.like':
    '{captainRegister, select, tu {「ここが気に入った」} other {「ここが気に入りました」}}',
  'dialogue.yumi_delta_pavonis.greeting.meridian':
    '{captainRegister, select, tu {「メリディアンの旅の話を聞かせて」} other {「メリディアンの旅の話を聞かせてください」}}',
  'dialogue.yumi_delta_pavonis.greeting.seeTanaka':
    '{captainRegister, select, tu {「田中にまた会えるかな」} other {「田中さんにまた会えるでしょうか？」}}',
  'dialogue.yumi_delta_pavonis.goodbye': '「さようなら」',
  'dialogue.yumi_delta_pavonis.r1_find':
    '「優しいね。ほんとに。でもあたし、10年ここにいるんだよ。迷子だったわけじゃない。ユキが心配性なだけ」',
  'dialogue.yumi_delta_pavonis.r1_secret':
    '「そういうゲームじゃないの。隠しボスはなし。スタッフロール後の続編フラグもなし。いるのはあたしと、書類の山だけ」',
  'dialogue.yumi_delta_pavonis.r1_colony':
    '「埃っぽい。予算がない。ご飯がまずい。でも自分たちで造ったから、気に入ってるふりをしてる」',
  'dialogue.yumi_delta_pavonis.r2_sister':
    '「当ててみようか。『意欲はあるが感情面で距離がある人』って言ってたでしょ。あれ、エンジニア語で『会いたい』って意味だから」',
  'dialogue.yumi_delta_pavonis.r2_job':
    '「3000人の植民地を切り盛りしてるの。毎週火曜に本気で殺しにくる惑星でね。まあ、プロジェクト管理みたいなもの。放射線は多めだけど」',
  'dialogue.yumi_delta_pavonis.r2_advice':
    '「あるよ。スタッフロールが流れたら、席を立つこと。ていうか、これ人生全般の助言ね」',
  'dialogue.yumi_delta_pavonis.r3_like':
    '「ここ、文字どおり何もないんだけど。あたしはスタッフロール後のおまけに出てくるNPC。存在のすべてがこの会話。外に出なよ」',
  'dialogue.yumi_delta_pavonis.r3_meridian':
    '「植民船で10年だよ。娯楽が何だったと思う？　20世紀の映画のデータベースと、カード手品のできるダグって男。この世のカード手品は全部見たよ、船長」',
  'dialogue.yumi_delta_pavonis.r3_tanaka':
    '「あんたの船に乗ってるでしょ、天才さん。……待って、あのあと一緒に来ないの？　もう、開発者に言っとく」',
  'dialogue.yumi_delta_pavonis.greeting.line.round0':
    '「まだいるの？　{captainForm, select, masculine {お兄さん、} feminine {お姉さん、} other {}}スタッフロールはもう流れたよ。物語はおしまい。いったい何を期待してるわけ？」',
  'dialogue.yumi_delta_pavonis.greeting.line.round1':
    '「あ、戻ってきた。普通はスタッフロールで察するんだけどね。どうやら普通じゃないみたい」',
  'dialogue.yumi_delta_pavonis.greeting.line.round2':
    '「本気？　まだここで何してるの？　もしかして……メニュー画面に住んでる？　そういう趣味？」',
  'dialogue.yumi_delta_pavonis.greeting.line.later':
    '「また来た。ほかに行くところがないんじゃないかって気がしてきたよ。……いや、文字どおりないんだけどね。ゲームは終わったんだから」',
  'dialogue.yumi_delta_pavonis.region_talk':
    '「ここは外縁宙域。トリチウムが安いのは、足元に埋まってるから。部品がバカ高いのは、何もかも壊れるから。浄水装置。エアロック。第四の壁」',
  'dialogue.faction.karma.veryGood.lawful':
    '{register, select, tu {正直そうな顔をしている。} other {正直そうなお顔をしています。}}',
  'dialogue.faction.karma.veryGood.chaotic':
    '{register, select, tu {この辺りにいるには……清廉すぎるように見える。} other {この辺りにいるには……清廉すぎるようにお見受けします。}}',
  'dialogue.faction.karma.veryGood.neutral':
    '{register, select, tu {信頼できる雰囲気がある。} other {信頼できる雰囲気をお持ちです。}}',
  'dialogue.faction.karma.good.lawful':
    '{register, select, tu {まともな人のようだ。} other {まともな方のようです。}}',
  'dialogue.faction.karma.good.chaotic':
    '{register, select, tu {規則を守る人に見える。} other {規則を守る方に見えます。}}',
  'dialogue.faction.karma.good.neutral':
    '{register, select, tu {頼りになりそうだ。} other {頼りになりそうです。}}',
  'dialogue.faction.karma.veryBad.lawful':
    '{register, select, tu {厄介事を抱えた目をしている。} other {厄介事を抱えた目をしていらっしゃいます。}}',
  'dialogue.faction.karma.veryBad.chaotic':
    '{register, select, tu {この宙域の本当の仕組みを知る{captainForm, select, masculine {男} feminine {女} other {人}}が来たようだ。} other {この宙域の本当の仕組みを知る{captainForm, select, masculine {男性} feminine {女性} other {方}}がいらしたようです。}}',
  'dialogue.faction.karma.veryBad.neutral':
    '{register, select, tu {危険な匂いがする。} other {危険な匂いがします。}}',
  'dialogue.faction.karma.bad.lawful':
    '{register, select, tu {用心したほうがよさそうな相手だ。} other {用心したほうがよさそうなお相手です。}}',
  'dialogue.faction.karma.bad.chaotic':
    '{register, select, tu {規則の曲げ方を心得ていそうだ。} other {規則の曲げ方を心得ていらっしゃるようです。}}',
  'dialogue.faction.karma.bad.neutral':
    '{register, select, tu {苦労をくぐり抜けてきたようだ。} other {苦労をくぐり抜けてこられたようです。}}',
  'dialogue.faction.attitude.veryHigh':
    '{register, select, tu {志を同じくする真の{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}だ。} other {志を同じくする真の{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}です。}}',
  'dialogue.faction.attitude.high':
    '{register, select, tu {支援に感謝している。} other {ご支援に感謝しています。}}',
  'dialogue.faction.attitude.extremeLow':
    '{register, select, tu {評判は聞いている。それも、悪い評判を。} other {お噂はかねがね伺っています。それも、悪い噂を。}}',
  'dialogue.faction.attitude.veryLow':
    '{register, select, tu {その行いには……懸念がある。} other {そちらの行いには……懸念があります。}}',
};
export default JA;
