/**
 * @fileoverview Japanese dialogue of Marcus Cole, Father Okonkwo, and Captain
 * Vasquez.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'dialogue.cole_sol.greeting.debtCleared':
    '{register, select, tu {驚かされた{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。ここまで来る者はめったにいない。残高はゼロだ。そんな力があるとは思っていなかった。} other {驚かされました{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。ここまで来る方はめったにいません。残高はゼロです。それほどの力がおありとは、思っていませんでした。}}',
  'dialogue.cole_sol.greeting.heatCritical':
    '{register, select, tu {なぜ私がここにいるか、分かっているはずだ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。駆け引きは終わりだ。言い訳も終わりだ。私の言うとおりにしろ。一つ残らず。さもなければ、投資は別の方法で回収する。座れ。} other {なぜ私がここにいるか、お分かりでしょう{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。駆け引きは終わりです。言い訳も終わりです。私の言うとおりにしていただきます。一つ残らず。さもなければ、投資は別の方法で回収します。お座りください。}}',
  'dialogue.cole_sol.greeting.heatHighNeutral':
    '{register, select, tu {時間がなくなってきた{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私は辛抱してきた。十分すぎるほどに。だが、辛抱には値段がある。その支払日が近い。仕事を一つ頼む。} other {時間がなくなってきました{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私は辛抱してきました。十分すぎるほどに。ですが、辛抱には値段があります。その支払日が近い。仕事を一つお願いします。}}',
  'dialogue.cole_sol.greeting.heatHigh':
    '{register, select, tu {警告はした。警告したのに、聞かなかった{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。ここからは私のやり方で進める。仕事がある。引き受けてもらう。} other {警告はしました。警告したのに、お聞きにならなかった{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。ここからは私のやり方で進めます。仕事があります。引き受けていただきます。}}',
  'dialogue.cole_sol.greeting.heatMediumWarm':
    '{register, select, tu {数字は見せてもらっている{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。見込みはある。だが、借金の推移が気がかりだ。条件を見直すような真似はさせないでほしい。} other {数字は拝見しています{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。見込みはあります。ですが、借金の推移が気がかりです。条件を見直すような真似は、させないでください。}}',
  'dialogue.cole_sol.greeting.heatMediumNeutral':
    '{register, select, tu {口座に、ある傾向が見えてきた。好ましくない傾向だ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。返済計画について話す必要がある。} other {口座に、ある傾向が見えてきました。好ましくない傾向です{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。返済計画について話す必要があります。}}',
  'dialogue.cole_sol.greeting.heatMedium':
    '{register, select, tu {口座の動きが、よくない方向に向かっている。私はそういうことに気づく。何にでも気づく{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。果たすべき義務について話そう。} other {口座の動きが、よくない方向に向かっています。私はそういうことに気づきます。何にでも気づきます{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。果たすべき義務について、お話ししましょう。}}',
  'dialogue.cole_sol.greeting.heatLowWarm':
    '{register, select, tu {ああ、最も信頼できる顧客のお出ましだ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。口座に問題はない。今日は何の用だろう。} other {ああ、最も信頼できるお客様です{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。口座に問題はありません。今日はどのようなご用件でしょうか。}}',
  'dialogue.cole_sol.greeting.heatLowNeutral':
    '{register, select, tu {時間に正確な{captainForm, select, masculine {紳士} feminine {淑女} other {人}}だ。借り手のそういうところは評価する。私のオフィスに、何の用だろう。} other {時間に正確な{captainForm, select, masculine {紳士} feminine {淑女} other {方}}です。借り手のそういうところは評価します。私のオフィスに、どのようなご用件でしょうか。}}',
  'dialogue.cole_sol.greeting.heatLowCold':
    '{register, select, tu {借金はまだ残っている。よい知らせがあるものと信じている{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。} other {借金はまだ残っています。よい知らせがあるものと信じています{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。}}',
  'dialogue.cole_sol.greeting.heatLow':
    '{register, select, tu {ここに顔を出すとは、大した度胸だ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。返済の話であってほしいものだ。} other {ここに顔をお出しになるとは、大した度胸です{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。返済のお話であることを願います。}}',
  'dialogue.cole_sol.greeting.askOpportunity':
    '{captainRegister, select, tu {いい話があると言っていたけど？} other {いいお話があるとのことでしたが？}}',
  'dialogue.cole_sol.greeting.aboutDebt':
    '{captainRegister, select, tu {借金のことなんだけど……} other {借金のことですが……}}',
  'dialogue.cole_sol.greeting.askTip':
    '{captainRegister, select, tu {お金のことで、何か助言はある？} other {お金のことで、何か助言はありますか？}}',
  'dialogue.cole_sol.greeting.discussBusiness':
    '{captainRegister, select, tu {商売の話がしたい。} other {商売の話をしたいのですが。}}',
  'dialogue.cole_sol.greeting.whatJob':
    '{captainRegister, select, tu {どんな仕事？} other {どんな仕事ですか？}}',
  'dialogue.cole_sol.greeting.listening':
    '{captainRegister, select, tu {聞こう。} other {伺います。}}',
  'dialogue.cole_sol.greeting.leave':
    '{captainRegister, select, tu {様子を見に寄っただけだ。もう行くよ。} other {様子を見に寄っただけです。もう行きます。}}',
  'dialogue.cole_sol.debt_talk.critical':
    '{register, select, tu {借金はもう、交渉の議題ではない。事実だ。そして事実には結果が伴う。問題は一つ。その結果が味方になるか、敵になるかだ。} other {借金はもう、交渉の議題ではありません。事実です。そして事実には結果が伴います。問題は一つ。その結果が味方になるか、敵になるかです。}}',
  'dialogue.cole_sol.debt_talk.highNeutral':
    '{register, select, tu {残高は増え、返済は滞っている。私は十分すぎるほど公正だった。この落ち着きを、弱さと取り違えないことだ。} other {残高は増え、返済は滞っています。私は十分すぎるほど公正でした。この落ち着きを、弱さと取り違えないことです。}}',
  'dialogue.cole_sol.debt_talk.high':
    '{register, select, tu {残高は増える。返済は増えない。私は十分すぎるほど公正だった。この落ち着きを、弱さと取り違えないことだ。} other {残高は増える。返済は増えない。私は十分すぎるほど公正でした。この落ち着きを、弱さと取り違えないことです。}}',
  'dialogue.cole_sol.debt_talk.medium':
    '{register, select, tu {署名したとき、条件は明白だった。利息は積み重なる。返済は義務だ。それを踏まえて、優先順位をつけるといい。} other {署名なさったとき、条件は明白でした。利息は積み重なります。返済は義務です。それを踏まえて、優先順位をおつけください。}}',
  'dialogue.cole_sol.debt_talk.lowWarm':
    '{register, select, tu {返済に遅れはない。条件は合意のとおりだ。このまま定期的に返済を続ければ、何の問題も起こらない。} other {返済に遅れはありません。条件は合意のとおりです。このまま定期的に返済をお続けになれば、何の問題も起こりません。}}',
  'dialogue.cole_sol.debt_talk.lowNeutral':
    '{register, select, tu {10万クレジット。それに利息。署名したとき、条件は明白だった。定期的な返済を期待している。踏み倒すのは……賢明ではない。} other {10万クレジット。それに利息。署名なさったとき、条件は明白でした。定期的な返済を期待しています。踏み倒すのは……賢明ではありません。}}',
  'dialogue.cole_sol.debt_talk.low':
    '{register, select, tu {借金は大きい。返済の実績は乏しい。これを最優先にするよう勧める。私は気の長い男ではない。} other {借金は大きい。返済の実績は乏しい。これを最優先になさるようお勧めします。私は気の長い男ではありません。}}',
  'dialogue.cole_sol.debt_talk.moreTime':
    '{captainRegister, select, tu {返すのに、もう少し時間が要る。} other {返すのに、もう少し時間が必要です。}}',
  'dialogue.cole_sol.debt_talk.defiant':
    '{captainRegister, select, tu {返せるときに返す。脅すのはやめてほしい。} other {返せるときに返します。脅すのはやめてください。}}',
  'dialogue.cole_sol.debt_talk.working':
    '{captainRegister, select, tu {分かってる。何とかしているところだ。} other {分かりました。何とかしているところです。}}',
  'dialogue.cole_sol.payment_plan':
    '{register, select, tu {時は金なり。私の金だ。とはいえ、私も分からず屋ではない。交易を続ける。定期的に返済する。成果を見せる。誠意を示す相手になら、私も待てる。} other {時は金なり。私の金です。とはいえ、私も分からず屋ではありません。交易を続ける。定期的に返済する。成果を見せる。誠意を示す相手になら、私も待てます。}}',
  'dialogue.cole_sol.payment_plan.thanks':
    '{captainRegister, select, tu {分かってくれてありがとう。} other {ご理解に感謝します。}}',
  'dialogue.cole_sol.payment_plan.doBest':
    '{captainRegister, select, tu {最善を尽くすよ。} other {最善を尽くします。}}',
  'dialogue.cole_sol.defiant_response.heated':
    '{register, select, tu {反抗。新鮮だ。そして愚かだ。帳簿を握っているのが誰か、忘れたらしい。私が一本連絡を入れれば、宙域中のステーションが口座を凍結する。次の言葉は、よくよく選ぶことだ。} other {反抗。新鮮です。そして愚かです。帳簿を握っているのが誰か、お忘れのようです。私が一本連絡を入れれば、宙域中のステーションが口座を凍結します。次の言葉は、よくよくお選びください。}}',
  'dialogue.cole_sol.defiant_response.neutral':
    '{register, select, tu {脅し？　私が扱うのは事実だ。事実、そちらは私に借金がある。事実、私にはそちらにない力がある。事実、対立するより協力するほうが、互いのためになる。自分の立場をよく考えることだ。} other {脅し？　私が扱うのは事実です。事実、そちらは私に借金がある。事実、私にはそちらにない力がある。事実、対立するより協力するほうが、互いのためになる。ご自分の立場を、よくお考えください。}}',
  'dialogue.cole_sol.defiant_response.cold':
    '{register, select, tu {脅し？　その身で、私を？　もっと金を持ち、もっと顔の利く者たちを、私は何人も破滅させてきた。残された道は協力だけだ。よく考えることだ。} other {脅し？　その身で、私を？　もっと金を持ち、もっと顔の利く者たちを、私は何人も破滅させてきました。残された道は協力だけです。よくお考えください。}}',
  'dialogue.cole_sol.defiant_response.apologize':
    '{captainRegister, select, tu {そのとおりだ。謝る。} other {おっしゃるとおりです。謝ります。}}',
  'dialogue.cole_sol.defiant_response.remember':
    '{captainRegister, select, tu {今の言葉、覚えておく。} other {今の言葉、覚えておきます。}}',
  'dialogue.cole_sol.business':
    '{register, select, tu {商売。いいだろう。率直なのは好ましい。私は宙域中に顔が利く。情報。商機。ふさわしい顧客には……手引きをしてもいい。} other {商売。いいでしょう。率直なのは好ましい。私は宙域中に顔が利きます。情報。商機。ふさわしいお客様には……手引きをいたします。}}',
  'dialogue.cole_sol.business.whatOpportunities':
    '{captainRegister, select, tu {どんな商機？} other {どんな商機ですか？}}',
  'dialogue.cole_sol.business.anotherTime':
    '{captainRegister, select, tu {また今度にする。} other {また今度にします。}}',
  'dialogue.cole_sol.business_details':
    '{register, select, tu {市場の情報。積荷目録。運航予定。知識は、正しく使えば利益になる。もちろん、こうした便宜には信頼が要る。そして信頼は、勝ち取るものだ。} other {市場の情報。積荷目録。運航予定。知識は、正しく使えば利益になります。もちろん、こうした便宜には信頼が必要です。そして信頼は、勝ち取るものです。}}',
  'dialogue.cole_sol.business_details.earnTrust':
    '{captainRegister, select, tu {その信頼は、どうすれば勝ち取れる？} other {その信頼は、どうすれば勝ち取れますか？}}',
  'dialogue.cole_sol.business_details.keepInMind':
    '{captainRegister, select, tu {覚えておく。} other {覚えておきます。}}',
  'dialogue.cole_sol.earning_trust':
    '{register, select, tu {簡単だ。返済確認のたびに、必ず払う。借金を減らしていく。私は1クレジットも見逃さない。残高がゼロになれば、なおさら見逃さない。返済確認をすっぽかしたり、私の頼みを断ったりすれば、それも見逃さない。信頼は帳簿だ、船長。黒字にしておくことだ。} other {簡単です。返済確認のたびに、必ず払う。借金を減らしていく。私は1クレジットも見逃しません。残高がゼロになれば、なおさら見逃しません。返済確認をすっぽかしたり、私の頼みを断ったりすれば、それも見逃しません。信頼は帳簿です、船長。黒字にしておくことです。}}',
  'dialogue.cole_sol.earning_trust.understood':
    '{captainRegister, select, tu {分かった。期日に払って、約束は守る。} other {分かりました。期日に払って、約束は守ります。}}',
  'dialogue.cole_sol.ask_tip':
    '{register, select, tu {金の助言か。いいだろう。借り入れを使いこなせる交易商は少ない。借金は道具だ。下手な者が持てば危険で、正しく使えば力になる。懐具合がよくなりそうな話を一つ……} other {お金の助言ですか。いいでしょう。借り入れを使いこなせる交易商は少ないものです。借金は道具です。下手な者が持てば危険で、正しく使えば力になります。懐具合がよくなりそうな話を一つ……}}',
  'dialogue.cole_sol.ask_tip.valuable':
    '{captainRegister, select, tu {貴重な助言だ。ありがとう。} other {貴重な助言です。ありがとうございます。}}',
  'dialogue.cole_sol.ask_tip.consider':
    '{captainRegister, select, tu {考えてみる。ありがとう。} other {考えてみます。ありがとうございます。}}',
  'dialogue.cole_sol.cole_threat':
    '{register, select, tu {配達だ。その……能力なら、簡単なことだ。小包を、決まった場所へ、決まった期限までに届ける。終われば借金を減らす。断れば、居心地はずいぶんと悪くなる。} other {配達です。その……能力なら、簡単なことです。小包を、決まった場所へ、決まった期限までに届ける。終われば借金を減らします。お断りになれば、居心地はずいぶんと悪くなります。}}',
  'dialogue.cole_sol.cole_threat.take':
    '{captainRegister, select, tu {その仕事、引き受ける。} other {その仕事、引き受けます。}}',
  'dialogue.cole_sol.cole_threat.refuse':
    '{captainRegister, select, tu {誰の使い走りもしない。} other {誰の使い走りもしません。}}',
  'dialogue.cole_sol.cole_threat.details':
    '{captainRegister, select, tu {詳しい内容は？} other {詳しい内容を教えてください。}}',
  'dialogue.cole_sol.comply':
    '{register, select, tu {よろしい。現実的なのは似合っている。詳細は進行中の依頼を見ること。期限どおりに、欠けることなく届ける。中身は詮索しない。寄り道もしない。これで話は通じたはずだ。} other {よろしい。現実的なのはお似合いです。詳細は進行中の依頼をご覧ください。期限どおりに、欠けることなく届ける。中身は詮索しない。寄り道もしない。これで話は通じたはずです。}}',
  'dialogue.cole_sol.comply.understood':
    '{captainRegister, select, tu {分かった。} other {分かりました。}}',
  'dialogue.cole_sol.comply.willDeliver':
    '{captainRegister, select, tu {荷は必ず届ける。} other {荷は必ず届けます。}}',
  'dialogue.cole_sol.refuse_job':
    '{register, select, tu {債権者の仕事を断る。大胆だ。愚かだが、大胆だ。話はまだ生きている。待っても条件はよくならない。口座の残高もだ。わずかに残った私の辛抱が尽きる前に、よく考えることだ。} other {債権者の仕事を断る。大胆です。愚かですが、大胆です。話はまだ生きています。待っても条件はよくなりません。口座の残高もです。わずかに残った私の辛抱が尽きる前に、よくお考えください。}}',
  'dialogue.cole_sol.refuse_job.willDo':
    '{captainRegister, select, tu {仕方ない。やるよ。} other {仕方ありません。やります。}}',
  'dialogue.cole_sol.refuse_job.saidNo':
    '{captainRegister, select, tu {断ると言った。} other {お断りすると言いました。}}',
  'dialogue.cole_sol.cole_demand':
    '{register, select, tu {これは頼みではない。交渉でもない。届けるべき小包がある。必ず届けてもらう。目的地も期限も、譲る気はない。しくじれば、資産の処分を始める。まずは船からだ。} other {これはお願いではありません。交渉でもありません。届けるべき小包があります。必ず届けていただきます。目的地も期限も、譲る気はありません。しくじれば、資産の処分を始めます。まずは船からです。}}',
  'dialogue.cole_sol.cole_demand.willHandle':
    '{captainRegister, select, tu {分かった。片づける。} other {分かりました。片づけます。}}',
  'dialogue.cole_sol.cole_demand.cannotTakeShip':
    '{captainRegister, select, tu {船は渡さない。} other {船は渡しません。}}',
  'dialogue.cole_sol.comply_demand.neutral':
    '{register, select, tu {私たちには、これまでの付き合いがある。まだ選択肢が残っている理由は、それだけだ。この機会を無駄にするな。進行中の依頼を確認しろ。行け。} other {私たちには、これまでの付き合いがあります。まだ選択肢が残っている理由は、それだけです。この機会を無駄になさらないことです。進行中の依頼をご確認ください。では、行ってください。}}',
  'dialogue.cole_sol.comply_demand.cold':
    '{register, select, tu {借金は私のものだ。予定も私のものだ。残高がゼロになるまで、何を優先するかも私が決める。進行中の依頼を確認しろ。さあ、このオフィスを出て、終わらせてこい。} other {借金は私のものです。予定も私のものです。残高がゼロになるまで、何を優先するかも私が決めます。進行中の依頼をご確認ください。さあ、このオフィスを出て、終わらせてきてください。}}',
  'dialogue.cole_sol.comply_demand.done':
    '{captainRegister, select, tu {任せておいて。} other {お任せください。}}',
  'dialogue.cole_sol.debt_cleared':
    '{register, select, tu {きれいな身になったところで、一つ教えよう。バーナード星で働くエンジニアがいる。実験的なジャンプ技術だ。自由になった今なら、時間を割く価値があるかもしれない。} other {きれいな身になられたところで、一つお教えします。バーナード星で働くエンジニアがいます。実験的なジャンプ技術です。自由になられた今なら、時間を割く価値があるかもしれません。}}',
  'dialogue.cole_sol.debt_cleared.aboutEngineer':
    '{captainRegister, select, tu {そのエンジニアのことを、もっと聞かせてほしい。} other {そのエンジニアのことを、もっと聞かせてください。}}',
  'dialogue.cole_sol.debt_cleared.futureBusiness':
    '{captainRegister, select, tu {今後、また一緒に商売をすることは？} other {今後、また一緒に商売をすることはありますか？}}',
  'dialogue.cole_sol.debt_cleared.done':
    '{captainRegister, select, tu {よし。これで終わりだ。} other {結構です。これで終わりにしましょう。}}',
  'dialogue.cole_sol.tanaka_detail':
    '{register, select, tu {名は田中。バーナード星で働いている。実験的なジャンプドライブの計画に取り憑かれている。実地試験に手を貸すパイロットを、いつも探している。顔を出す価値はあるかもしれない。} other {名は田中。バーナード星で働いています。実験的なジャンプドライブの計画に取り憑かれています。実地試験に手を貸すパイロットを、いつも探しています。顔をお出しになる価値はあるかもしれません。}}',
  'dialogue.cole_sol.tanaka_detail.lookInto':
    '{captainRegister, select, tu {当たってみる。} other {当たってみます。}}',
  'dialogue.cole_sol.tanaka_detail.why':
    '{captainRegister, select, tu {どうして私にそんな話を？} other {どうして私にそんな話をするんですか？}}',
  'dialogue.cole_sol.tanaka_motive':
    '{register, select, tu {仕事上の礼儀、とでも言っておこう。借金を返した。それは相応の……配慮に値する。それに、彼女の計画が成功すれば金になる。私には必ず、狙いがある。} other {仕事上の礼儀、とでも申しておきましょう。借金を完済なさった。それは相応の……配慮に値します。それに、彼女の計画が成功すれば金になります。私には必ず、狙いがあります。}}',
  'dialogue.cole_sol.tanaka_motive.ofCourse':
    '{captainRegister, select, tu {そうだろうと思った。情報をありがとう。} other {そうだろうと思いました。情報をありがとうございます。}}',
  'dialogue.cole_sol.future_business':
    '{register, select, tu {あるかもしれない。頼りになることは証明された。この稼業では、それは価値だ。機会があれば、居場所は分かっている。} other {あるかもしれません。頼りになる方だと証明されました。この稼業では、それは価値です。機会があれば、居場所は分かっています。}}',
  'dialogue.cole_sol.future_business.keepInMind':
    '{captainRegister, select, tu {覚えておく。} other {覚えておきます。}}',
  'dialogue.cole_sol.future_business.ratherNot':
    '{captainRegister, select, tu {遠慮しておく。} other {遠慮しておきます。}}',
  'dialogue.cole_sol.region_talk':
    '{register, select, tu {太陽系圏。過密で、規制が厳しく、資金は潤沢だ。大手の研究所が医薬品を山ほど作るから、安く手に入る。穀物は別だ。中核の住民は残らず、誰かに食わせてもらうしかない。飢えた市場は金を払う。書き留めておく価値がある。私は書き留めた。} other {太陽系圏。過密で、規制が厳しく、資金は潤沢です。大手の研究所が医薬品を山ほど作るので、安く手に入ります。穀物は別です。中核の住民は残らず、誰かに食べさせてもらうしかない。飢えた市場は金を払います。書き留めておく価値があります。私は書き留めました。}}',
  'dialogue.okonkwo_ross154.greeting.friendly':
    '{register, select, tu {{captainNamed, select, yes {{captainName}、} other {}}我が親愛なる{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ！　来てくれると、このステーションに光が差すよ。今日はどうしたのかな。心も体も、健やかかい？} other {{captainNamed, select, yes {{captainName}さん、} other {}}我が親愛なる{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ！　来てくださると、このステーションに光が差します。今日は何をいたしましょう。心も体も、健やかですか？}}',
  'dialogue.okonkwo_ross154.greeting.warm':
    '{register, select, tu {おかえり、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。無事な姿を見られて、心からうれしいよ。星々のあいだの虚空は、時に寂しいものだ。ここではいつでも歓迎するよ。} other {おかえりなさい、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。無事な姿を見られて、心からうれしく思います。星々のあいだの虚空は、時に寂しいものです。ここではいつでも歓迎しますよ。}}',
  'dialogue.okonkwo_ross154.greeting.neutral':
    '{register, select, tu {安らぎがともにあるように、{captainForm, select, masculine {旅の兄弟} feminine {旅の姉妹} other {旅の人}}よ。長旅で疲れているようだね。さあ、少し休んでいきなさい。何か力になれるかな。} other {安らぎがともにありますように、{captainForm, select, masculine {旅の兄弟} feminine {旅の姉妹} other {旅の方}}。長旅でお疲れのようですね。どうぞ、少し休んでいってください。何かお力になれますか？}}',
  'dialogue.okonkwo_ross154.greeting.cold':
    '{register, select, tu {ここでは、道に迷った者も歓迎されるよ。どんな重荷を背負っていても、救いの望みは必ずある。} other {ここでは、道に迷った方も歓迎されます。どんな重荷を背負っていても、救いの望みは必ずありますよ。}}',
  'dialogue.okonkwo_ross154.greeting.hostile':
    '{register, select, tu {その目に痛みが見えるよ、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。ここは癒しの場所だ。どんな闇がついてこようと、ここへは入れない。} other {その目に痛みが見えます、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。ここは癒しの場所です。どんな闇がついてこようと、ここへは入れません。}}',
  'dialogue.okonkwo_ross154.greeting.askFaith':
    '{captainRegister, select, tu {信仰の話を聞かせて。} other {信仰の話を聞かせてください。}}',
  'dialogue.okonkwo_ross154.greeting.askHelp':
    '{captainRegister, select, tu {少し助けてほしい。} other {少し助けていただきたいのですが。}}',
  'dialogue.okonkwo_ross154.greeting.leave':
    '{captainRegister, select, tu {通りかかっただけ。ありがとう。} other {通りかかっただけです。ありがとうございます。}}',
  'dialogue.okonkwo_ross154.faith_talk':
    '{register, select, tu {信仰は航法に似ているよ、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。星々のあいだの闇で迷ったとき、帰り道を示してくれるものが要る。ある人には、それは計器と星図だ。別の人には、内なる光だ。どちらも、無事に港へ導いてくれるよ。} other {信仰は航法に似ています、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。星々のあいだの闇で迷ったとき、帰り道を示してくれるものが必要です。ある人には、それは計器と星図です。別の人には、内なる光です。どちらも、無事に港へ導いてくれますよ。}}',
  'dialogue.okonkwo_ross154.faith_talk.beautiful':
    '{captainRegister, select, tu {美しいたとえだね。} other {美しいたとえですね。}}',
  'dialogue.okonkwo_ross154.faith_talk.instruments':
    '{captainRegister, select, tu {私は計器を頼るほうがいい。} other {私は計器を頼るほうがいいです。}}',
  'dialogue.okonkwo_ross154.faith_talk.think':
    '{captainRegister, select, tu {考えてみる。} other {考えてみます。}}',
  'dialogue.okonkwo_ross154.agree':
    '{register, select, tu {賢い人だね、我が友よ。宇宙は広く、驚きに満ちている。惑星の舞いに意味を見いだすのも、見知らぬ人の親切に見いだすのもいい。大切なのは、見いだすことだよ。つながり。生きる目的。愛。} other {賢い方ですね、我が友よ。宇宙は広く、驚きに満ちています。惑星の舞いに意味を見いだすのも、見知らぬ人の親切に見いだすのもいいでしょう。大切なのは、見いだすことです。つながり。生きる目的。愛。}}',
  'dialogue.okonkwo_ross154.agree.thanks':
    '{captainRegister, select, tu {そういう見方を教えてくれてありがとう。} other {そういう見方を教えてくださって、ありがとうございます。}}',
  'dialogue.okonkwo_ross154.agree.gift':
    '{captainRegister, select, tu {言葉の才があるね、神父。} other {言葉の才がおありですね、神父様。}}',
  'dialogue.okonkwo_ross154.skeptical':
    '{register, select, tu {それもまた知恵だよ、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。よい計器は命を救う。けれど、どんなに優れた航法コンピューターも、旅がなぜ大切なのかは教えてくれない。それは、それぞれの魂が自分で見つけるしかないんだ。} other {それもまた知恵です、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。よい計器は命を救います。けれど、どんなに優れた航法コンピューターも、旅がなぜ大切なのかは教えてくれません。それは、それぞれの魂が自分で見つけるしかないのです。}}',
  'dialogue.okonkwo_ross154.skeptical.maybeRight':
    '{captainRegister, select, tu {それは、そうかもしれない。} other {それは、そうかもしれません。}}',
  'dialogue.okonkwo_ross154.skeptical.ownWay':
    '{captainRegister, select, tu {誰もが自分の道を見つけるんだろうね。} other {誰もが自分の道を見つけるんでしょうね。}}',
  'dialogue.okonkwo_ross154.help':
    '{register, select, tu {もちろんだよ、大切な友よ。このステーションは、虚空を旅するすべての人のためにある。医薬品も、心の相談も、嵐をしのぐ港もある。何が心にかかっているのかな。} other {もちろんですよ、大切な友よ。このステーションは、虚空を旅するすべての人のためにあります。医薬品も、心の相談も、嵐をしのぐ港もあります。何が心にかかっているのですか？}}',
  'dialogue.okonkwo_ross154.help.whatHelp':
    '{captainRegister, select, tu {どんな助けをしてくれるの？} other {どんな助けをしてくださるのですか？}}',
  'dialogue.okonkwo_ross154.help.knowing':
    '{captainRegister, select, tu {いてくれると思うだけで、救われる。} other {いてくださると思うだけで、救われます。}}',
  'dialogue.okonkwo_ross154.help_details':
    '{register, select, tu {体には治療を、心には導きを。時には、ただ耳を傾けるだけのこともある。星々のあいだの虚空は冷たい。けれど人の優しさは、どんなに暗い旅路も温めてくれる。悩みに独りで向き合うことはないんだよ。} other {体には治療を、心には導きを。時には、ただ耳を傾けるだけのこともあります。星々のあいだの虚空は冷たい。けれど人の優しさは、どんなに暗い旅路も温めてくれます。悩みに独りで向き合うことはありませんよ。}}',
  'dialogue.okonkwo_ross154.help_details.meansMore':
    '{captainRegister, select, tu {その言葉に、どれほど救われることか。} other {その言葉に、どれほど救われることでしょう。}}',
  'dialogue.okonkwo_ross154.help_details.remember':
    '{captainRegister, select, tu {ありがとう、神父。覚えておく。} other {ありがとうございます、神父様。覚えておきます。}}',
  'dialogue.okonkwo_ross154.region_talk':
    '{register, select, tu {ケンタウリ星団は農業の地だよ、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。人々は借りものの光の下で種をまき、刈り入れる。実りは豊かだから、穀物の値は少し下がる。けれど畑に電子回路は実らない。だから電子機器の値は少し上がる。どの土地も恵みを一つ授かり、別の一つは我慢するよう求められているんだ。} other {ケンタウリ星団は農業の地です、{captainForm, select, masculine {兄弟} feminine {姉妹} other {友}}よ。人々は借りものの光の下で種をまき、刈り入れます。実りは豊かですから、穀物の値は少し下がります。けれど畑に電子回路は実りません。だから電子機器の値は少し上がります。どの土地も恵みを一つ授かり、別の一つは我慢するよう求められているのです。}}',
  'dialogue.vasquez_epsilon.greeting.family':
    'やあ、{captainForm, select, masculine {兄さん} feminine {姉さん} other {うちの家族}}のお帰りだね！　さあ、{captainNamed, select, yes {{captainName}、} other {}}隣に座って。交易商がみんな助け合っていた昔のことを、ちょうど思い出していたんだ。船の調子はどう？',
  'dialogue.vasquez_epsilon.greeting.trusted':
    '{captainNamed, select, yes {{captainName}、} other {}}信頼する我が友よ！　また会えてうれしいよ。何十年もこの航路を回ってきたからね、いい人かどうかは見れば分かるのさ。今日はどうしたの？',
  'dialogue.vasquez_epsilon.greeting.friendly':
    'やあ、{captainNamed, select, yes {{captainName}} other {友よ}}！　交易商仲間に会うのは、いつだってうれしいね。会うたびに自信がついてきてる。船は快調かい？',
  'dialogue.vasquez_epsilon.greeting.warm':
    'おや、また来たね！　元気に飛び回っているようで何よりだ。交易暮らしはどうだい？',
  'dialogue.vasquez_epsilon.greeting.letterDelivered':
    'おかえり、{captainName}。ユキの手紙は、大事に預かっているよ。今日はどうしたの？',
  'dialogue.vasquez_epsilon.greeting.metBefore':
    'おかえり、{captainName}。今日はどうしたの？',
  'dialogue.vasquez_epsilon.greeting.firstMeeting':
    'ようこそ、船長。私はバスケス。昔はこのあたりの星系で貨物を運んでいたんだ。{captainForm, select, masculine {兄さん、} feminine {姉さん、} other {}}何か力になれることはあるかい？',
  'dialogue.vasquez_epsilon.greeting.goodKarma':
    '{captainForm, select, masculine {兄さん、} feminine {姉さん、} other {}}いい人だってことは見れば分かるよ。この宙域には、そういう交易商がもっと必要だ。',
  'dialogue.vasquez_epsilon.greeting.badKarma':
    '顔つきが険しくなったね。この宙域は、人をそんなふうにしてしまうことがある。',
  'dialogue.vasquez_epsilon.greeting.civilianFriend':
    'あちこちで人助けをしているそうだね。それこそ、私の知っている交易商の心意気だよ。',
  'dialogue.vasquez_epsilon.greeting.loanDueToday':
    '*船長、貸した{amount}は今日が期限だよ。忘れてはいないだろうね？*',
  'dialogue.vasquez_epsilon.greeting.loanDueSoon':
    '*念のために言っておくよ。貸した{amount}の期限まで、あと{days}だ。*',
  'dialogue.vasquez_epsilon.greeting.loanOwed':
    '*そうそう、まだ{amount}貸したままだよ。期限まで、あと{days}だ。*',
  'dialogue.vasquez_epsilon.greeting.tradingTalk':
    '{captainRegister, select, tu {この宙域の交易のことを教えて。} other {この宙域の交易のことを教えてください。}}',
  'dialogue.vasquez_epsilon.greeting.askTip':
    '{captainRegister, select, tu {交易のコツを何か教えて。} other {交易のコツを何か教えてください。}}',
  'dialogue.vasquez_epsilon.greeting.backstory':
    '{captainRegister, select, tu {現役だった頃の話を聞かせて。} other {現役だった頃の話を聞かせてください。}}',
  'dialogue.vasquez_epsilon.greeting.askLoan':
    '{captainRegister, select, tu {急ぎでお金を借りたい。} other {急ぎでお金を借りたいんです。}}',
  'dialogue.vasquez_epsilon.greeting.repayLoan':
    '{captainRegister, select, tu {借りたお金を返したい。} other {借りたお金を返したいんです。}}',
  'dialogue.vasquez_epsilon.greeting.yukiMessage':
    '{captainRegister, select, tu {「田中ユキから手紙を預かってきた」} other {「田中ユキさんから手紙を預かってきました」}}',
  'dialogue.vasquez_epsilon.greeting.debtCleared':
    '{captainRegister, select, tu {「借金を完済した。次はどうしよう」} other {「借金を完済しました。次はどうすればいいでしょう」}}',
  'dialogue.vasquez_epsilon.greeting.stillGreen':
    '{captainRegister, select, tu {「まだまだ駆け出しで」} other {「まだまだ駆け出しなんです」}}',
  'dialogue.vasquez_epsilon.greeting.askBarnards':
    '{captainRegister, select, tu {「バーナード星に面白い人はいる？」} other {「バーナード星に面白い人はいますか？」}}',
  'dialogue.vasquez_epsilon.greeting.metEngineer':
    '{captainRegister, select, tu {「バーナード星のあのエンジニアに会った。ほとんど口をきいてくれなかった」} other {「バーナード星のあのエンジニアに会いました。ほとんど口をきいてくれませんでした」}}',
  'dialogue.vasquez_epsilon.greeting.tanakaTrust':
    '{captainRegister, select, tu {「田中の信頼を得るには、どうしたらいいと思う？」} other {「田中さんの信頼を得るには、どうしたらいいですか？」}}',
  'dialogue.vasquez_epsilon.greeting.tanakaReady':
    '{captainRegister, select, tu {「田中は、こっちの準備さえできればいつでもいいって」} other {「田中さんは、こちらの準備さえできればいつでもいいそうです」}}',
  'dialogue.vasquez_epsilon.greeting.leave':
    '{captainRegister, select, tu {様子を見に寄っただけ。元気でね、船長。} other {様子を見に寄っただけです。お元気で、船長。}}',
  'dialogue.vasquez_epsilon.greeting.goodKarmaTalk':
    '{captainRegister, select, tu {できるときは、人を助けるようにしてる。} other {できるときは、人を助けるようにしています。}}',
  'dialogue.vasquez_epsilon.greeting.badKarmaTalk':
    '{captainRegister, select, tu {厳しい選択を迫られるときもある。} other {厳しい選択を迫られるときもあります。}}',
  'dialogue.vasquez_epsilon.request_storage':
    '荷物の預かり？　もちろんいいとも！　このハブに安全な場所を持っているんだ。{limit, number}ユニットまで、戻るまで大事に預かるよ。交易商どうしの頼み事だと思ってくれればいい。この商売は助け合いだからね。',
  'dialogue.vasquez_epsilon.request_storage.confirm':
    '{captainRegister, select, tu {すごく助かる。} other {とても助かります。}}',
  'dialogue.vasquez_epsilon.request_storage.decline':
    '{captainRegister, select, tu {気持ちだけもらっておく。} other {お気持ちだけいただきます。}}',
  'dialogue.vasquez_epsilon.retrieve_cargo':
    '荷物の引き取りだね？　もちろん！　*（預かり記録を確かめる）*ちゃんと無事に預かっているよ。船に積み直そう。貨物室がいっぱいになりそうなら言って。何とかするからさ。',
  'dialogue.vasquez_epsilon.retrieve_cargo.decline':
    '{captainRegister, select, tu {先に場所を空けてくる。} other {先に場所を空けてきます。}}',
  'dialogue.vasquez_epsilon.trading_talk':
    'ああ、交易か！　引退するまで30年やったよ。この宙域は土台がいい。航路は確かだし、需要も安定している。肝心なのは、星系ごとに何が必要かをつかむことだね。採掘ステーションはいつでも工業製品を欲しがるし、人の多い中核星系は穀物に高値をつけるよ。',
  'dialogue.vasquez_epsilon.trading_talk.routes':
    '{captainRegister, select, tu {お勧めの航路は？} other {お勧めの航路はありますか？}}',
  'dialogue.vasquez_epsilon.trading_talk.fuel':
    '{captainRegister, select, tu {長い航路は燃料代が高くつくね。} other {長い航路は燃料代が高くつきますね。}}',
  'dialogue.vasquez_epsilon.trading_talk.thanks':
    '{captainRegister, select, tu {勉強になった。ありがとう。} other {勉強になりました。ありがとうございます。}}',
  'dialogue.vasquez_epsilon.route_advice':
    'いい質問だ！　太陽系、アルファ・ケンタウリ、ロス154を結ぶ三角航路は、駆け出しには堅いよ。ジャンプは短く、利幅もいい。元手ができたら、太陽系からアルファ・ケンタウリへ医薬品を運ぶといい稼ぎになる。ただし燃料には気をつけて。星系のあいだで立ち往生するほどひどいことはないからね。',
  'dialogue.vasquez_epsilon.route_advice.avoid':
    '{captainRegister, select, tu {避けたほうがいい航路は？} other {避けたほうがいい航路はありますか？}}',
  'dialogue.vasquez_epsilon.route_advice.thanks':
    '{captainRegister, select, tu {助言をありがとう。} other {助言をありがとうございます。}}',
  'dialogue.vasquez_epsilon.fuel_costs':
    'まったくだよ！　燃料は交易商の永遠の敵だ。私の若い頃は、軍事作戦みたいに航路を練ったものさ。ジャンプは一回ごとに計算して、貨物は1トンまで無駄にしなかった。余裕ができたらエンジンをアップグレードするといい。燃費のよさは、必ず元が取れるよ。',
  'dialogue.vasquez_epsilon.fuel_costs.profitable':
    '{captainRegister, select, tu {儲かる航路は、どうやって割り出すの？} other {儲かる航路は、どうやって割り出すんですか？}}',
  'dialogue.vasquez_epsilon.fuel_costs.thanks':
    '{captainRegister, select, tu {いい助言だ。ありがとう。} other {いい助言です。ありがとうございます。}}',
  'dialogue.vasquez_epsilon.ask_tip':
    'もちろん！　交易商仲間に知っていることを教えるのは、いつでも大歓迎だよ。役に立ちそうな話を一つ……',
  'dialogue.vasquez_epsilon.ask_tip.helpful':
    '{captainRegister, select, tu {すごく役に立つ情報だ。} other {とても役に立つ情報です。}}',
  'dialogue.vasquez_epsilon.ask_tip.thanks':
    '{captainRegister, select, tu {教えてくれてありがとう、船長。} other {教えてくださってありがとうございます、船長。}}',
  'dialogue.vasquez_epsilon.backstory.trusted':
    '30年、既知宙域で貨物を運んできた。ぼろぼろの運搬船から始めて、まともな貨物船を持つまでになったよ。星系が栄えてはさびれ、交易路が移り変わるのを見てきた。それでも、まだ誰も行っていない宙域がある。パヴォニスのように、冒険心のある者を呼ぶ場所がね。',
  'dialogue.vasquez_epsilon.backstory.other':
    'ここらのステーションがいくつかまだ影も形もない頃から、この航路で交易をしてきたのさ。小さく始めて、懸命に働いて、1クレジットも無駄にせず貯めた。楽に引退できたけど、虚空の自由が恋しくなることもある。うまくいった航海の、あの高揚感がね。',
  'dialogue.vasquez_epsilon.backstory.pavonis':
    '{captainRegister, select, tu {パヴォニスのことを教えて。} other {パヴォニスのことを教えてください。}}',
  'dialogue.vasquez_epsilon.backstory.retire':
    '{captainRegister, select, tu {どうして引退を？} other {どうして引退したんですか？}}',
  'dialogue.vasquez_epsilon.backstory.career':
    '{captainRegister, select, tu {大した経歴だね。} other {大した経歴ですね。}}',
  'dialogue.vasquez_epsilon.pavonis_hints':
    'パヴォニス……その名前を口にするのは何年ぶりだろう。既知の航路のずっと先にある星だ。希少な鉱物が豊富だと言われているけど、旅がね……挑むだけでもレンジエクステンダーが要る。たいていの交易商は作り話だと思っている。でも私は古い星図を見たんだ。いつか、しかるべき装備と度胸のある誰かが、あの航海をやってのけるよ。',
  'dialogue.vasquez_epsilon.pavonis_hints.whereExtender':
    '{captainRegister, select, tu {レンジエクステンダーはどこで手に入る？} other {レンジエクステンダーはどこで手に入りますか？}}',
  'dialogue.vasquez_epsilon.pavonis_hints.dangerous':
    '{captainRegister, select, tu {危険な旅になりそうだ。} other {危険な旅になりそうですね。}}',
  'dialogue.vasquez_epsilon.range_extender_hint':
    'そこが百万クレジットの難問だね。レンジエクステンダーは軍の技術で、規制がとても厳しい。でも、こんな噂がある……外縁の星系に、つてのつてをたどれる人間がいるらしい。評判を築いて、いい友達を作ることだね。そうすればいつか、探しものが見つかるかもしれない。',
  'dialogue.vasquez_epsilon.range_extender_hint.appreciate':
    '{captainRegister, select, tu {教えてくれて感謝してる。} other {教えてくださって感謝します。}}',
  'dialogue.vasquez_epsilon.range_extender_hint.keepInMind':
    '{captainRegister, select, tu {覚えておく。} other {覚えておきます。}}',
  'dialogue.vasquez_epsilon.retirement_story':
    'まあ、年だね。反射は鈍るし、宇宙は失敗を許してくれない。不自由なく暮らせるだけの蓄えもあった。でも本当の理由はね、次の世代の交易商を助けたかったんだ。学んだことを伝えれば、私と同じ失敗から何人かは救えるかもしれないだろう？',
  'dialogue.vasquez_epsilon.retirement_story.mistakes':
    '{captainRegister, select, tu {避けるべき失敗って？} other {どんな失敗を避けるべきですか？}}',
  'dialogue.vasquez_epsilon.retirement_story.generous':
    '{captainRegister, select, tu {心が広いね。} other {心の広い方ですね。}}',
  'dialogue.vasquez_epsilon.routes_to_avoid':
    '避ける航路か。度胸しだいだね！　{safeSystems}は、これ以上ないくらい安全だ。海賊もめったに手を出さない。太陽系から{distance, number}光年以内のほかの場所は係争宙域で、海賊が出るものと考えて計画を立てるところだ。{distance, number}光年を越えたら、そこは海賊の縄張りさ。稼ぎはいいけど、燃料は満タンにして、失っても困らない積荷で行くことだね。',
  'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome':
    '{captainRegister, select, tu {しばらくは近場にしておく。} other {しばらくは近場にしておきます。}}',
  'dialogue.vasquez_epsilon.profitable_routes':
    '単純な算数だよ。貨物で入る分から、ジャンプにかかる燃料代を引けばいい。長距離はおいしそうに見えるけど、燃料代を計算するまでの話さ。それから、同じ荷を同じ市場に何度も持ち込まないこと。売るたびに値が下がって、戻るまでしばらくかかる。商売はあちこちに散らすんだ。',
  'dialogue.vasquez_epsilon.profitable_routes.runNumbers':
    '{captainRegister, select, tu {ジャンプの前に計算してみる。} other {ジャンプの前に計算してみます。}}',
  'dialogue.vasquez_epsilon.mistakes_to_avoid':
    '大きく三つだね。まず、燃料をぎりぎりまで減らすこと。貨物室は満杯なのに帰れなくなった、腕のいい船長を何人も見たよ。次に、わずかなクレジットを惜しんで修理を先延ばしにすること。くたびれた船は最悪のときに壊れる。最後に、太陽系から{distance, number}光年より先へお宝を運ぶこと。海賊は、高い積荷のにおいを嗅ぎつける。傷は自分で作らずに、私の傷から学ぶことだね。',
  'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt':
    '{captainRegister, select, tu {燃料、修理、お宝は見せびらかさない。分かった。} other {燃料、修理、お宝は見せびらかさない。分かりました。}}',
  'dialogue.vasquez_epsilon.request_loan':
    '急ぎの借金か。私にも覚えがあるよ。虚空に不意打ちを食らって、助けが要るときはあるものさ。{amount, number}クレジット、返済は{days, number}日以内。返してくれると信じているよ。でなければ、こんな話はしていないからね。',
  'dialogue.vasquez_epsilon.request_loan.accept':
    '{captainRegister, select, tu {その条件で借りる。ありがとう。} other {その条件でお借りします。ありがとうございます。}}',
  'dialogue.vasquez_epsilon.request_loan.think':
    '{captainRegister, select, tu {先に少し考えさせて。} other {先に少し考えさせてください。}}',
  'dialogue.vasquez_epsilon.repay_loan':
    '返済だね？　もちろん！　*（記録を確かめる）*{amount, number}クレジット、期限どおりだ。約束を守る交易商はありがたいよ。この商売は、そうやって信頼で回っているんだ。',
  'dialogue.vasquez_epsilon.repay_loan.pay':
    '{captainRegister, select, tu {これがそのクレジット。助けてくれてありがとう。} other {これがそのクレジットです。助けてくださってありがとうございました。}}',
  'dialogue.vasquez_epsilon.repay_loan.moreTime':
    '{captainRegister, select, tu {クレジットを用意するのに、もう少し時間が要る。} other {クレジットを用意するのに、もう少し時間をください。}}',
  'dialogue.vasquez_epsilon.good_karma_discussion':
    'そういう心意気が聞きたかった！　私の若い頃は、交易商どうし助け合ったものさ。人を助けるのは、商売にいいだけじゃない。正しいことだと、みんな分かっていた。そういう人が飛び回っていると、この宙域はよくなるよ。',
  'dialogue.vasquez_epsilon.good_karma_discussion.together':
    '{captainRegister, select, tu {みんなで力を合わせないとね。} other {みんなで力を合わせないといけませんね。}}',
  'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight':
    '{captainRegister, select, tu {助けられるときは助けたい。それだけのことだよ。} other {助けられるときは助けたい。それだけのことです。}}',
  'dialogue.vasquez_epsilon.bad_karma_discussion':
    '目を見れば、背負っているものの重さが分かるよ、{captainName}。この宙域は残酷なところがあって、望みもしない瀬戸際に人を追い込むことがある。いい交易商が、生き延びるために悪い選択をするのも見てきた。大切なのは、どんな人間でありたいかを忘れないことだよ。',
  'dialogue.vasquez_epsilon.bad_karma_discussion.survive':
    '{captainRegister, select, tu {生き延びるために、やるべきことをやってる。} other {生き延びるために、やるべきことをやっています。}}',
  'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter':
    '{captainRegister, select, tu {もっとまともでいたい。でも、簡単じゃないときもある。} other {もっとまともでいたいです。でも、簡単ではないときもあります。}}',
  'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices':
    '{captainRegister, select, tu {いい選択肢がないときもある。} other {いい選択肢がないときもあります。}}',
  'dialogue.vasquez_epsilon.tanaka_message':
    'バスケスは手紙をゆっくりと読む。悲しみと理解のあいだのような何かが、その顔をよぎる。「田中のことは昔から知っているよ。お姉さんが旅立つ前からね。伝えてほしい……諦めずにいてくれてうれしい、と」',
  'dialogue.vasquez_epsilon.tanaka_message.nod': 'うなずいて立ち去る。',
  'dialogue.vasquez_epsilon.tanaka_message.delivered':
    '{captainRegister, select, tu {確かに届けたよ。} other {確かにお届けしました。}}',
  'dialogue.vasquez_epsilon.explore_more':
    '「まだ青いね。もういくつか星系を回って、航路網の流れをつかむといい。面白い連中はいるけど、まずは一人前になったところを見たがるものさ」',
  'dialogue.vasquez_epsilon.explore_more.recommend':
    '{captainRegister, select, tu {「お勧めの星系は？」} other {「お勧めの星系はありますか？」}}',
  'dialogue.vasquez_epsilon.explore_more.getOut':
    '{captainRegister, select, tu {「行ってみるよ」} other {「行ってみます」}}',
  'dialogue.vasquez_epsilon.barnards_engineer':
    '「その船、タナカ・ドライブのマークIIIだろう？　設計者の娘がバーナード星で働いているそうだよ。田中というエンジニアで、ドライブの改造か何かをやっている」バスケスが身を乗り出す。「ああいうエンジニアは、そうそういるものじゃない。挨拶しておいて損はないよ」',
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp':
    '{captainRegister, select, tu {「今度バーナード星に行ったら訪ねてみる」} other {「今度バーナード星に行ったら訪ねてみます」}}',
  'dialogue.vasquez_epsilon.barnards_engineer.thanks':
    '{captainRegister, select, tu {「教えてくれてありがとう、船長」} other {「教えてくださってありがとうございます、船長」}}',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint':
    '借金を完済したって？　このあたりじゃ、なかなかできることじゃないよ。聞いて、{captainForm, select, masculine {兄さん、} feminine {姉さん、} other {}}会っておくといい相手がいるんだ。バーナード星の、田中というエンジニアさ。実験的なジャンプドライブに取り組んでいて、信頼できるパイロットを探している。きれいな身になった今なら、まさに探している人材だよ。',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut':
    '{captainRegister, select, tu {「面白そうだ。行ってみる」} other {「面白そうですね。行ってみます」}}',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why':
    '{captainRegister, select, tu {「どうして私の助けを欲しがると思うの？」} other {「どうして私の助けを欲しがると思うんですか？」}}',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think':
    '{captainRegister, select, tu {「ありがとう、船長。考えてみる」} other {「ありがとうございます、船長。考えてみます」}}',
  'dialogue.vasquez_epsilon.tanaka_recommendation':
    'ずっと飛びっぷりを見てきたからさ。ちゃんと現れて、ちゃんと届けて、人にまともに接している。このあたりじゃ、肩書きよりそれが物を言うんだ。田中はなかなか人を信じない。でも、必要なものを持っていけば打ち解けてくれるよ。電子機器とか、医薬品とかね。とにかく辛抱強くいくことだ。',
  'dialogue.vasquez_epsilon.tanaka_recommendation.confidence':
    '{captainRegister, select, tu {「信じてくれてありがとう」} other {「信じてくださってありがとうございます」}}',
  'dialogue.vasquez_epsilon.tanaka_recommendation.headThere':
    '{captainRegister, select, tu {「行けるときにバーナード星へ向かう」} other {「行けるときにバーナード星へ向かいます」}}',
  'dialogue.vasquez_epsilon.tanaka_advice':
    '「田中か。そうだね、ただで信頼をくれる相手じゃない。研究の物資を持っていくといい。電子機器か医薬品を、一度に{quantity, number}ユニットだ」バスケスがカウンターを指で叩く。「まめに顔を出すことだね。本気だと分かれば、心を開いてくれるよ」',
  'dialogue.vasquez_epsilon.tanaka_advice.helpful':
    '{captainRegister, select, tu {「助かる。ありがとう、船長」} other {「助かります。ありがとうございます、船長」}}',
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing':
    '{captainRegister, select, tu {「これからも物資を届ける」} other {「これからも物資を届けます」}}',
  'dialogue.vasquez_epsilon.tanaka_patience':
    '「田中のような人と信頼を築くには、時間がかかるよ。何度も顔を出して、研究を手伝い続けることだ。持っていけるときは物資を届ける。電子機器や医薬品をね。頑固な相手には、それが一番さ」',
  'dialogue.vasquez_epsilon.tanaka_patience.hearYou':
    '{captainRegister, select, tu {「気が長いほうじゃないけど、分かった」} other {「気が長いほうではありませんが、分かりました」}}',
  'dialogue.vasquez_epsilon.tanaka_patience.keepAt':
    '{captainRegister, select, tu {「続けてみる」} other {「続けてみます」}}',
  'dialogue.vasquez_epsilon.pavonis_prep':
    '「田中のほうは、いつでも準備ができている。でも、あれほどの航海だ。船は万全にしておかないとね。船体は頑丈、エンジンはほぼ完璧、燃料と物資を買えるだけのクレジット、そして借金はなし。まずは身辺を整えることだよ」',
  'dialogue.vasquez_epsilon.pavonis_prep.squaredAway':
    '{captainRegister, select, tu {「全部きちんと片づけておく」} other {「全部きちんと片づけておきます」}}',
  'dialogue.vasquez_epsilon.pavonis_prep.howMany':
    '{captainRegister, select, tu {「クレジットはどれくらい要る？」} other {「クレジットはどれくらい必要ですか？」}}',
  'dialogue.vasquez_epsilon.pavonis_prep_credits':
    '「少なくとも{credits, number}クレジットだね。燃料と物資、それに不測の事態への備えだ。それから、借金があってはいけない。貸した金を残したまま虚空へ飛び去らせてくれる貸し手なんて、いないからね」',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading':
    '{captainRegister, select, tu {「大金だ。交易に励まないと」} other {「大金ですね。交易に励まないといけません」}}',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt':
    '{captainRegister, select, tu {「分かった。ありがとう、船長」} other {「分かりました。ありがとうございます、船長」}}',
  'dialogue.vasquez_epsilon.region_talk':
    'ここはエリダニ連邦だよ。労組の造船所と、まっとうな仕事と、明日などないみたいに燃料を燃やす産業の地さ。鉱石は安い。製錬しきれないほど掘っているからね。高く売れるのはトリチウムだ。運んでくれば、いい稼ぎになるよ。',
};
export default JA;
