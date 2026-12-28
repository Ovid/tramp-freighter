/**
 * @fileoverview Japanese dialogue of Rusty, Wei Chen, and Whisper, and the
 * storage lines every storage NPC shares.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'dialogue.storage.storeAsk':
    '{captainRegister, select, tu {貨物を預かってもらえる？} other {貨物を預かっていただけますか？}}',
  'dialogue.storage.retrieveAsk':
    '{captainRegister, select, tu {預けた貨物を引き取りたい。} other {預けた貨物を引き取りたいのですが。}}',
  'dialogue.storage.retrieveConfirm':
    '{captainRegister, select, tu {どれを引き取るか選ばせて。} other {どれを引き取るか選ばせてください。}}',
  'dialogue.rodriguez_procyon.request_storage':
    '貨物の預かりか？　いいぜ、店の奥に安全な置き場がある。{limit, number}ユニットまでなら、雨風からも覗き屋の目からも守ってやる。プロ同士のよしみってやつだ。整備士は助け合わなきゃな。レンチを握る側じゃなくてもよ。',
  'dialogue.rodriguez_procyon.request_storage.confirm': 'すごく助かる。',
  'dialogue.rodriguez_procyon.request_storage.decline':
    '気持ちだけもらっておくよ、ラスティ。',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    '荷を引き取るって？　任せな、{captainName}。*（奥へ引っ込む）*傷ひとつなく取ってあるぜ。今、船に積み直してやる。貨物室がきつくなったら、ひと声かけろ。何とかしてやるからよ。',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline': '先に空きを作ってくる。',
  'dialogue.rodriguez_procyon.greeting.family':
    'おいおい{captainNamed, select, yes {、{captainName}} other {}}！　よく帰ってきたな。船は機嫌よくやってるか？　ありゃいい娘だ。お前の面倒の見方で分かる。さて、今日はこのラスティに何の用だ？',
  'dialogue.rodriguez_procyon.greeting.trusted':
    'また会えて嬉しいぜ、{captainName}。お前の船、見るたびにいい顔になってるな。扱い方が分かってきたじゃねえか。で、今日はどうした？',
  'dialogue.rodriguez_procyon.greeting.friendly':
    'よう{captainForm, select, masculine {、兄ちゃん} feminine {、姉ちゃん} other {}}！　船はいい子にしてたか？　腕の確かな船長かどうかは、見りゃ分かるんだ。何か手伝うか？',
  'dialogue.rodriguez_procyon.greeting.warm':
    'また来たか。船の調子は悪くなさそうだな。よたよた転がり込んでくるポンコツどもよりはましだ。何が要る？',
  'dialogue.rodriguez_procyon.greeting.neutral':
    'また船が来て、また船長が来た。当ててやろうか{captainForm, select, masculine {、兄ちゃん} feminine {、姉ちゃん} other {}}。どこかが壊れて、今すぐどころか昨日のうちに直してほしかった、だろ？　どこが悪い？',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*貸した金のことだがな、船長……{amount, number}クレジット、今日が期限だ。船はお前を当てにしてるんだぜ。*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*忘れるなよ。{amount, number}クレジットの貸しがある。期限まであと{days, plural, other {#日}}だ。船もお前を頼りにしてるぜ。*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*それと、まだ{amount, number}クレジットの貸しが残ってるぞ。返す期限まであと{days, plural, other {#日}}だ。*',
  'dialogue.rodriguez_procyon.greeting.shipTalk': '船の整備について教えて。',
  'dialogue.rodriguez_procyon.greeting.askTip': '整備のコツは何かある？',
  'dialogue.rodriguez_procyon.greeting.requestLoan': '急ぎで金を借りたい。',
  'dialogue.rodriguez_procyon.greeting.repayLoan': '借りた金を返したい。',
  'dialogue.rodriguez_procyon.greeting.leave':
    '今は特にない。ありがとう、ラスティ。',
  'dialogue.rodriguez_procyon.ship_talk':
    '船ってのは生き物だ。本当に生きてるわけじゃねえが……性格がある。癖もあれば、機嫌もある。大事にしてやりゃ、無事に連れて帰ってくれる。ほったらかしにすりゃ、思いもしねえときに虚空の真ん中で立ち往生だ。船はお前に話しかけてる。聞き方を覚えりゃいいのさ。',
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    '船は大事にしてるつもりだよ。',
  'dialogue.rodriguez_procyon.ship_talk.maintenance': '定期整備は大切だね。',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    '私にとってはただの機械だよ。',
  'dialogue.rodriguez_procyon.ship_talk.interesting': '面白い見方だね。',
  'dialogue.rodriguez_procyon.ship_care':
    'そう来なくちゃな{captainForm, select, masculine {、兄ちゃん} feminine {、姉ちゃん} other {}}！　自分の船に敬意を払う船長か。外で荒れたとき、こいつはその優しさを思い出してくれるぜ。大事にしてくれた船長のために、限界を超えて踏ん張った船を何隻も見てきた。ただの整備じゃねえ。相棒ってことだ。',
  'dialogue.rodriguez_procyon.ship_care.team': '船とは一心同体だよ。',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'できる限りのことをしてやりたい。それだけの船だから。',
  'dialogue.rodriguez_procyon.maintenance_matters':
    'その通り！　定期整備は故障を防ぐだけのもんじゃねえ。まあ、それも大事だがな。船のリズムをつかむためのもんだ。エンジンの音が変わったとき。負荷で船体がたわむとき。生命維持の周期がずれたとき。それが分かるやつが、外で生き残る。',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    '具体的には、何に気をつければいい？',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks':
    'いい助言だ。ありがとう。',
  'dialogue.rodriguez_procyon.what_to_watch':
    '数字は三つ。体に叩き込め。船体が{hull, number}%を切ると、ジャンプ中に穴が開きかねねえ。積荷は真空行きだ。エンジンが{engine, number}%を切ると、星系の間で止まっちまうことがある。生命維持が{lifeSupport, number}%を切ると、息が詰まりだす。三つとも下回らせなけりゃ、この娘は絶対に裏切らねえ。',
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    '計器から目を離さないようにする。',
  'dialogue.rodriguez_procyon.just_machine':
    'ただの機械だと？　*（首を振る）*そこが間違いだ、{captainName}。ただの機械に、命を救ってくれる癖なんかつくもんか。ここ一番ってときに、仕様を超えて踏ん張ったりもしねえ。船は金属と回路の塊じゃねえ。お前の命綱だ。そのつもりで扱ってやれ。',
  'dialogue.rodriguez_procyon.just_machine.maybeRight': 'そうかもしれない。',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    '今の話、よく考えてみる。',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'それでも、ただの機械だと思う。',
  'dialogue.rodriguez_procyon.ask_tip':
    'もちろんだ、{captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {兄ちゃん} feminine {姉ちゃん} other {船長}}}}。船をいじって二十年、元気に飛ばしてやるコツも少しは身についた。こいつを覚えとけば、後で面倒が減るかもしれねえぞ……',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'おかげで面倒がだいぶ減りそうだ。',
  'dialogue.rodriguez_procyon.ask_tip.thanks': '整備の助言、ありがとう。',
  'dialogue.rodriguez_procyon.request_loan':
    '急ぎの金か。{amount, number}クレジット……*（つなぎで手を拭う）*まあ、船は直さなきゃならねえのに財布は空っぽ、って気持ちは分かる。その分は貸してやる。ただし、{days, plural, other {#日}}以内に返せ。それでいいな？',
  'dialogue.rodriguez_procyon.request_loan.accept':
    'その条件でいい。ありがとう。',
  'dialogue.rodriguez_procyon.request_loan.think': '少し考えさせて。',
  'dialogue.rodriguez_procyon.repay_loan':
    '金を返しに来たって？　*（つなぎで手を拭う）*約束を守るとは感心だ、{captainName}。{amount, number}クレジットだったな？　船も鼻が高いだろうよ。頼れる船長が好きだからな、あの娘は。',
  'dialogue.rodriguez_procyon.repay_loan.pay': 'はい、これ。助かったよ。',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    '用意するのに、もう少し時間が欲しい。',
  'dialogue.rodriguez_procyon.region_talk':
    '太陽系圏だ、若いの。人でごった返す中核で、規制は船体装甲より分厚い。いいところは、でかい研究所があることだ。医薬品が安いから、救急箱を満たしとけ。悪いところは、穀物が高いこと。人は多すぎるのに、畑ひとつありゃしねえ。ここへ穀物を運んできた船は、ずっと身軽になって、ずっと懐を温めて帰っていくぜ。',
  'dialogue.chen_barnards.greeting.friendly':
    'やあ、{captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {兄さん} feminine {姉さん} other {あんたか}}}}！　また会えて嬉しいよ。船の調子はどう？',
  'dialogue.chen_barnards.greeting.warm':
    'ああ、あんたか。商売はどう？　船はまだもってる？',
  'dialogue.chen_barnards.greeting.neutral':
    'また交易商か。ドッキング料は払った？　ならいい。何が要る{captainForm, select, masculine {、兄さん} feminine {、姉さん} other {}}？',
  'dialogue.chen_barnards.greeting.cold':
    'またあんたか。用があるなら早くして。仕事があるんだ。',
  'dialogue.chen_barnards.greeting.hostile':
    '揉め事はごめんだよ。用件だけ言って、さっさと行きな。',
  'dialogue.chen_barnards.greeting.smallTalk':
    'ちょっと話でもと思って。仕事はどう？',
  'dialogue.chen_barnards.greeting.askTip': '港湾作業員ならではのコツはある？',
  'dialogue.chen_barnards.greeting.aboutYou': 'あなたのことを聞かせて。',
  'dialogue.chen_barnards.greeting.badDeals':
    'まずい取引の怖さは、よく分かってる。',
  'dialogue.chen_barnards.greeting.authorities': '当局と揉めないコツはある？',
  'dialogue.chen_barnards.greeting.helpPeople':
    'できるときは、人を助けるようにしてる。',
  'dialogue.chen_barnards.greeting.boreStation':
    '「第7採掘ステーションって、どんなところ？」',
  'dialogue.chen_barnards.greeting.tanakaGossip':
    '「田中について何か知ってる？」',
  'dialogue.chen_barnards.greeting.tanakaProgress':
    '「最近、田中はどうしてる？」',
  'dialogue.chen_barnards.greeting.leave': '今は特にない。元気で。',
  'dialogue.chen_barnards.afterStory.advice': '何か助言はある？',
  'dialogue.chen_barnards.afterStory.thanks': '話してくれてありがとう。',
  'dialogue.chen_barnards.small_talk':
    '仕事は仕事さ。港は勝手に回っちゃくれない。船が来て、船が出てく。腕の確かな船長もいれば、そうじゃないのも……まあ、そのうち見分けがつくようになるよ。',
  'dialogue.chen_barnards.small_talk.boring': '退屈そうだ。',
  'dialogue.chen_barnards.small_talk.honest':
    'まっとうな仕事は、いい仕事だよ。',
  'dialogue.chen_barnards.small_talk.getBack':
    'そろそろ仕事に戻ってもらわないと。',
  'dialogue.chen_barnards.boring_response':
    '退屈？　あんたにはそうかもね。けど、船が無事に入る、荷がちゃんと行き先に着く……それが大事なんだ。派手じゃなくたって、大事なもんは大事さ。',
  'dialogue.chen_barnards.boring_response.sorry':
    'その通りだ。軽んじるつもりはなかった。',
  'dialogue.chen_barnards.boring_response.ifYouSay': 'そういうものかな。',
  'dialogue.chen_barnards.honest_work':
    'そういうこと。昔は、刺激がすべてだと思ってた。冒険、危険、大儲け……今は違う。堅い仕事、堅い稼ぎ、足の下には揺れない地面。悪くないもんだよ。',
  'dialogue.chen_barnards.honest_work.story': '何か訳がありそうだね。',
  'dialogue.chen_barnards.honest_work.wise':
    '含蓄のある言葉だ。話せてよかった。',
  'dialogue.chen_barnards.honest_work_story':
    'ウェイ・チェンはしばらくこちらを見つめた。「あるかもね。もっと親しくなったら、また聞きな」',
  'dialogue.chen_barnards.honest_work_story.holdYou': '分かった。約束だよ。',
  'dialogue.chen_barnards.backstory.trusted':
    '聞かれたから言うけど……昔は自分の船を持つ船長だった。「ラッキー・ストライク」号。他のやつが避ける危険を冒して、自分は頭が切れると思ってた。まずい相手と、まずい取引を一度しただけで……今じゃ港で働いてる。船はなくなって、乗組員も散り散り。でも、あたしはまだここにいる。',
  'dialogue.chen_barnards.backstory.other':
    '昔は自分の船があった。まずい取引に乗って、信じちゃいけない連中を信じた。何もかもなくしたよ。もう大昔の話さ。港はよくしてくれる。',
  'dialogue.chen_barnards.backstory.sorry': 'それは気の毒だったね。',
  'dialogue.chen_barnards.backstory.whatDeal': 'どんな取引だった？',
  'dialogue.chen_barnards.backstory.mistakes': '誰だって間違えるよ。',
  'dialogue.chen_barnards.backstory_2':
    'ありがと。とにかく、懲りたってこと。今は、他の船長が同じ間違いをしないように手を貸してる。何でも知ってる気でいる若いのが、大勢ここを通るからね。聞く耳があるなら、まともな助言をしてやるのさ。',
  'dialogue.chen_barnards.bad_deal':
    'あの取引？　書類は問題ないって仲介人が誓うもんだから、荷を運んだ。問題だらけだったよ。税関に船を差し押さえられて、仲介人は、あたしが出した金ごと消えた。とにかく、懲りたってこと。今は、他の船長が同じ間違いをしないように手を貸してる。',
  'dialogue.chen_barnards.wei_advice':
    '二つある。手を握る前に、相手が誰か知っとくこと。人に聞いて、経歴を調べな。それと、一回の仕事に全部賭けないこと。しくじっても痛いで済むだけの金は残しとく。沈んじまったら終わりだ。あたしにも誰か教えてくれりゃよかったのに。',
  'dialogue.chen_barnards.wei_advice.remember': '覚えておく。',
  'dialogue.chen_barnards.ask_tip':
    '港湾作業員のコツ？　いいよ。ここで何年も働いてるからね。荷と船を守るやり方なら、少しは知ってる。外で役に立ちそうなのをひとつ……',
  'dialogue.chen_barnards.ask_tip.helpful': 'すごく助かる。ありがとう！',
  'dialogue.chen_barnards.ask_tip.appreciate':
    '聞いておいてよかった。感謝する。',
  'dialogue.chen_barnards.bad_deal_sympathy':
    'ああ……目を見りゃ分かる。つらい選択をしてきたんだろ？　この宙域じゃ、きれいな道ばかり選べるとは限らない。生き残るために、やるしかないときもある。分かるよ。',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'そうなんだ。いい選択肢なんてないときもある。',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'できるときは、ましな選択をするようにしてる。',
  'dialogue.chen_barnards.bad_deal_sympathy.survival': 'まずは生き残ることだ。',
  'dialogue.chen_barnards.authority_advice':
    '当局に目をつけられた？　法と揉めた船長なら、いくらでも見てきたよ。一番の助言？　目立たず、罰金は払って、これ以上目につく真似はしないこと。放っておけば、たいていの恨みは時間が消してくれる。',
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'いい助言だ。忠告に感謝する。',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'まっとうでいるのも楽じゃない。向こうのせいでね。',
  'dialogue.chen_barnards.good_karma_response':
    'そりゃいいね。この宙域には、そういう人間がもっと要る。自分のことしか考えない船長が多すぎるんだ。人を助けりゃ、話は広まる。周りの見る目も変わってくるよ。',
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'お互いに助け合わないとね。',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'それが正しいことだと思うから。',
  'dialogue.chen_barnards.station_gossip.ready':
    '「奥の区画にエンジニアがいる。田中。だいたい一人でいるね。ドライブ関係の何かをやってるけど、あたしにはさっぱり」彼女は技術区画のほうへ目をやった。「あんたも結構あちこち回ってきたし、口をきいてくれるかもよ。次にドッキングしたとき、寄ってみな」',
  'dialogue.chen_barnards.station_gossip.notYet':
    '「奥の区画にエンジニアがいる。田中。だいたい一人でいるね。ドライブ関係の何かをやってるけど、あたしにはさっぱり」彼女は肩をすくめた。「ただ、誰とでも話すわけじゃない。航路をちゃんと回ってきた相手じゃないと、挨拶もしてくれないよ。まあ、無理もないさ」',
  'dialogue.chen_barnards.station_gossip.keepInMind': '「覚えておく」',
  'dialogue.chen_barnards.station_gossip.driveSystems': '「どんなドライブ？」',
  'dialogue.chen_barnards.drive_systems':
    '「知らないよ」ウェイ・チェンは肩をすくめた。「航続距離がどうとか、ぶつぶつ言ってるのを聞いたことはある。船を、本当なら行けるはずのない遠くまで飛ばすんだとさ。口をきいてくれるなら、自分で聞きな」',
  'dialogue.chen_barnards.drive_systems.maybe': '「そうしてみるかな」',
  'dialogue.chen_barnards.tanaka_gossip':
    '「研究の物資がいつも足りてないんだ。電子機器とか、医薬品とか。どっちかを{quantity, number}ユニット持ってけば、気に留めてくれるよ」ウェイ・チェンは声を落とした。「自分から頼むような人じゃないけど、断りもしないさ」',
  'dialogue.chen_barnards.tanaka_gossip.thanks':
    '「いいことを聞いた。ありがとう」',
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '「5ユニット？　それなら何とかなる」',
  'dialogue.chen_barnards.tanaka_progress':
    '「田中、あんたの名前を口にするようになったよ。打ち解けてきてるけど、用心深いからね。研究の物資を届け続けな。電子機器か医薬品。口には出さなくても、ちゃんと見てるから」',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '「続けてみる」',
  'dialogue.chen_barnards.tanaka_progress.headsUp':
    '「教えてくれてありがとう」',
  'dialogue.chen_barnards.region_talk':
    '太陽系圏。人だらけ、規則だらけ、検査官だらけ。ただ、でかい研究所があるから医薬品は安い。穀物？　穀物は高いよ。食わせる口が多すぎて、畑が足りない。',
  'dialogue.whisper_sirius.request_storage':
    '{register, select, tu {貨物の預かりね……大切な相手のために、安全な保管庫を用意してあるの。{limit, number}ユニットまで、戻る日まで確かに預かるわ。仲間内のサービスと思って。} other {貨物の預かりですか……大切なお客様のために、安全な保管庫を用意しております。{limit, number}ユニットまで、お戻りになる日まで確かにお預かりします。仲間内のサービスとお考えください。}}',
  'dialogue.whisper_sirius.request_storage.confirm':
    '{captainRegister, select, tu {とても助かる。} other {とても助かります。}}',
  'dialogue.whisper_sirius.request_storage.decline':
    '{captainRegister, select, tu {そういう手もあると覚えておく。} other {そういう手もあると覚えておきます。}}',
  'dialogue.whisper_sirius.retrieve_cargo':
    '{register, select, tu {貨物の引き取りね……ええ、大事に保管してあるわ。船へ移すわね。ただ、貨物室がいっぱいなら、一部はここに残すことになる。} other {貨物の引き取りですね……ええ、大事に保管してあります。船へお移ししましょう。ただ、貨物室がいっぱいなら、一部はこちらに残すことになります。}}',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    '{captainRegister, select, tu {先に空きを作ってくる。} other {先に空きを作ってきます。}}',
  'dialogue.whisper_sirius.greeting.trusted':
    '{captainNamed, select, yes {{captainName}さん、} other {{captainForm, select, masculine {ミスター、} feminine {マダム、} other {}}}}{register, select, tu {待っていたわ。話がある。} other {お待ちしていました。お話があります。}}',
  'dialogue.whisper_sirius.greeting.friendly':
    '{register, select, tu {会えて嬉しいわ。面白い話があるの。} other {お会いできて何よりです。面白い話があります。}}',
  'dialogue.whisper_sirius.greeting.warm':
    '{register, select, tu {あら、見知った顔ね。情報を探しに？} other {おや、見知ったお顔ですね。情報をお探しですか？}}',
  'dialogue.whisper_sirius.greeting.neutral':
    '{register, select, tu {ようこそ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私が扱うのは情報。何が必要かしら？} other {ようこそ{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。私が扱うのは情報です。何がご入り用でしょう？}}',
  'dialogue.whisper_sirius.greeting.cold':
    '{register, select, tu {情報は、ただではないの。} other {情報は、ただではありません。}}',
  'dialogue.whisper_sirius.greeting.wanted':
    '{register, select, tu {当局が、あなたに興味を持っているそうね。} other {当局が、あなたに興味を持っているそうですね。}}',
  'dialogue.whisper_sirius.greeting.outlaws':
    '{register, select, tu {裏の世界で、面白いつながりを作ったと聞いたわ。} other {裏の世界で、面白いつながりを作られたと聞いています。}}',
  'dialogue.whisper_sirius.greeting.clean':
    '{register, select, tu {汚れのない経歴は、いくつかの扉を開けてくれるものよ。} other {汚れのない経歴は、いくつかの扉を開けてくれるものですよ。}}',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '\n\n*{register, select, tu {貸した{credits}は、今日が期限。返済を待っているわ。} other {お貸しした{credits}は、本日が期限です。ご返済をお待ちしています。}}*',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '\n\n*{register, select, tu {念のために。貸した{credits}の期限まで、あと{days, plural, other {#日}}よ。} other {念のために申し上げます。お貸しした{credits}の期限まで、あと{days, plural, other {#日}}です。}}*',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*貸付残高：{credits}、残り{days, plural, other {#日}}。*',
  'dialogue.whisper_sirius.greeting.intel':
    '{captainRegister, select, tu {扱っている情報について教えて。} other {扱っている情報について教えてください。}}',
  'dialogue.whisper_sirius.greeting.askTip':
    '{captainRegister, select, tu {交易のコツはある？} other {交易のコツはありますか？}}',
  'dialogue.whisper_sirius.greeting.requestLoan':
    '{captainRegister, select, tu {急ぎでお金を借りたい。} other {急ぎでお金をお借りしたいのですが。}}',
  'dialogue.whisper_sirius.greeting.repayLoan':
    '{captainRegister, select, tu {借りたお金を返したい。} other {お借りしたお金を返しに来ました。}}',
  'dialogue.whisper_sirius.greeting.patrols':
    '{captainRegister, select, tu {当局の巡回パターンの情報が欲しい。} other {当局の巡回パターンの情報が必要です。}}',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    '{captainRegister, select, tu {無法者の動きについて、何か情報はある？} other {無法者の動きについて、何か情報はありますか？}}',
  'dialogue.whisper_sirius.greeting.allKinds':
    '{captainRegister, select, tu {いろいろな人間と取引していると聞いた。} other {いろいろな人間と取引していると聞きました。}}',
  'dialogue.whisper_sirius.greeting.leave':
    '{captainRegister, select, tu {今は特にない。また今度。} other {今は特にありません。また今度。}}',
  'dialogue.whisper_sirius.intel_business':
    '{register, select, tu {情報は、この宙域で最も価値のある商品よ。市場の状況、輸送の予定、税関の動き……何が、いつ、どこへ動くのか、私は知っている。正しく使えば、知識は利益になるわ。} other {情報は、この宙域で最も価値のある商品です。市場の状況、輸送の予定、税関の動き……何が、いつ、どこへ動くのか、私は知っています。正しく使えば、知識は利益になります。}}',
  'dialogue.whisper_sirius.intel_business.whatKind':
    '{captainRegister, select, tu {どんな情報がある？} other {どんな情報がありますか？}}',
  'dialogue.whisper_sirius.intel_business.cost':
    '{captainRegister, select, tu {料金はどのくらい？} other {料金はどのくらいですか？}}',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    '{captainRegister, select, tu {興味深い。また来るかもしれない。} other {興味深いですね。また来るかもしれません。}}',
  'dialogue.whisper_sirius.intel_details.trusted':
    '{register, select, tu {信頼できる相手には、事前に知らせているの。税関の一斉検査、検査の日程、取り締まりの傾向。積荷目録に……融通を利かせるための情報よ。} other {信頼できるお客様には、事前にお知らせしています。税関の一斉検査、検査の日程、取り締まりの傾向。積荷目録に……融通を利かせるための情報です。}}',
  'dialogue.whisper_sirius.intel_details.friendly':
    '{register, select, tu {市場の情報、輸送の記録、価格の動向。噂も耳に入る。確かなものも、そうでないものもね。付き合いの長い相手には、より良い情報源を回しているわ。} other {市場の情報、輸送の記録、価格の動向。噂も耳に入ります。確かなものも、そうでないものも。お付き合いの長いお客様には、より良い情報源をお回ししています。}}',
  'dialogue.whisper_sirius.intel_details.basic':
    '{register, select, tu {基本的な市場データ、輸送の予定、宙域の一般的なニュース。標準の内容よ。私との関係を築けば……より深い情報にも手が届くようになる。} other {基本的な市場データ、輸送の予定、宙域の一般的なニュース。標準の内容です。私との関係を築いていただければ……より深い情報にも手が届くようになります。}}',
  'dialogue.whisper_sirius.intel_details.useful':
    '{captainRegister, select, tu {とても役に立ちそうだ。} other {とても役に立ちそうです。}}',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    '{captainRegister, select, tu {情報は自分で集めるほうが好きだ。} other {情報は自分で集めるほうが好きです。}}',
  'dialogue.whisper_sirius.intel_prices.family':
    '家族には……情報は惜しみなく流れるもの。二人の成功への投資だと思って。',
  'dialogue.whisper_sirius.intel_prices.trusted':
    '{register, select, tu {信頼できる相手には優遇料金を。標準価格の15%引きよ。信頼は得がたい商品。それに見合うだけのお返しはするわ。} other {信頼できるお客様には優遇料金を。標準価格の15%引きです。信頼は得がたい商品。それに見合うだけのお返しはいたします。}}',
  'dialogue.whisper_sirius.intel_prices.warm':
    '{register, select, tu {常連には、ささやかな割引を。表示価格の10%引きよ。情報の商いでも、義理堅さには見返りがあるの。} other {常連のお客様には、ささやかな割引を。表示価格の10%引きです。情報の商いでも、義理堅さには見返りがあります。}}',
  'dialogue.whisper_sirius.intel_prices.standard':
    '{register, select, tu {標準料金よ。情報にはクレジットを、クレジットには情報を。単純な取引。} other {標準料金になります。情報にはクレジットを、クレジットには情報を。単純な取引です。}}',
  'dialogue.whisper_sirius.intel_prices.fair':
    '{captainRegister, select, tu {妥当なところだ。頼むことになるかもしれない。} other {妥当なところですね。お願いすることになるかもしれません。}}',
  'dialogue.whisper_sirius.intel_prices.keepInMind':
    '{captainRegister, select, tu {覚えておく。} other {覚えておきます。}}',
  'dialogue.whisper_sirius.ask_tip':
    '{register, select, tu {知識は、分かち合えば増えるもの。興味を引きそうな話があるわ……} other {知識は、分かち合えば増えるもの。興味を引きそうな話がありますよ……}}',
  'dialogue.whisper_sirius.ask_tip.appreciate':
    '{captainRegister, select, tu {情報に感謝する。} other {情報に感謝します。}}',
  'dialogue.whisper_sirius.ask_tip.useful':
    '{captainRegister, select, tu {役に立つ。ありがとう。} other {役に立ちます。ありがとうございます。}}',
  'dialogue.whisper_sirius.request_loan':
    '{register, select, tu {緊急の融資ね……{amount, number}クレジットは、小さな額ではないわ。でも、一度築いた信頼には応えなくては。用立てるわ。{days, plural, other {#日}}以内に返してもらう。それが条件よ。} other {緊急の融資ですか……{amount, number}クレジットは、小さな額ではありません。ですが、一度築いた信頼には応えなくては。ご用立てします。{days, plural, other {#日}}以内にご返済いただく。それが条件です。}}',
  'dialogue.whisper_sirius.request_loan.accept':
    '{captainRegister, select, tu {その条件でいい。} other {その条件でお願いします。}}',
  'dialogue.whisper_sirius.request_loan.think':
    '{captainRegister, select, tu {少し考えさせて。} other {少し考えさせてください。}}',
  'dialogue.whisper_sirius.repay_loan':
    '{register, select, tu {返済ね……ええ、記録にあるわ。約束どおり、{amount, number}クレジット。義理を欠かさない姿勢、覚えておくわ。ありがとう。} other {ご返済ですね……ええ、記録にあります。お約束どおり、{amount, number}クレジット。義理を欠かさないその姿勢、記憶に留め、感謝いたします。}}',
  'dialogue.whisper_sirius.repay_loan.pay':
    '{captainRegister, select, tu {はい、約束のクレジット。} other {こちらがお借りしたクレジットです。}}',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    '{captainRegister, select, tu {用意するのに、もう少し時間が欲しい。} other {用意するのに、もう少しお時間をください。}}',
  'dialogue.whisper_sirius.authority_intel':
    '{register, select, tu {巡回パターン……扱いの難しい情報ね。けれど、今の立場なら命綱になりうる。当局は決まった航路を通る。効率を考えれば、そうするしかないの。知っていることは話せるわ。ただし、この情報は割高よ。} other {巡回パターン……扱いの難しい情報です。けれど、今のお立場なら命綱になりうるでしょう。当局は決まった航路を通ります。効率を考えれば、そうするしかないのです。知っていることはお話しできます。ただし、この情報は割高です。}}',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    '{captainRegister, select, tu {借りられる手は何でも借りたい。} other {借りられる手は何でも借りたいんです。}}',
  'dialogue.whisper_sirius.authority_intel.layLow':
    '{captainRegister, select, tu {おとなしくしているほうがいいかもしれない。} other {おとなしくしているほうがいいかもしれません。}}',
  'dialogue.whisper_sirius.outlaw_intel':
    '{register, select, tu {無法者の動き……その汚れのない経歴で聞かれると、興味深いわ。当局なら、こういう情報に大金を払う。知られている密輸航路や海賊の隠れ家なら教えられる。でも、よく考えて。こういう知識は、周りの見る目を変えるものよ。} other {無法者の動き……汚れのない経歴の方に聞かれると、興味深いですね。当局なら、こういう情報に大金を払います。知られている密輸航路や海賊の隠れ家ならお教えできます。ですが、よくお考えください。こういう知識は、周りの見る目を変えるものです。}}',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    '{captainRegister, select, tu {どんな危険があるのか、知っておきたい。} other {どんな危険があるのか、知っておきたいんです。}}',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    '{captainRegister, select, tu {知らないほうが安全かもしれない。} other {知らないほうが安全かもしれませんね。}}',
  'dialogue.whisper_sirius.threats_out_there':
    '{register, select, tu {なら、よく聞いて。海賊は獲物を選ぶ。偶然出くわすわけではないの。最も安全な航路は{systems}。それでも、絶対ではないわ。太陽系から{distance, number}光年以内は係争宙域で、海賊がよく狩りに来る。その先は、海賊の縄張りよ。} other {では、よくお聞きください。海賊は獲物を選びます。偶然出くわすわけではありません。最も安全な航路は{systems}。それでも、絶対ではないのです。太陽系から{distance, number}光年以内は係争宙域で、海賊がよく狩りに来ます。その先は、海賊の縄張りです。}}',
  'dialogue.whisper_sirius.threats_out_there.whatElse':
    '{captainRegister, select, tu {他に、海賊を引き寄せるものは？} other {他に、海賊を引き寄せるものはありますか？}}',
  'dialogue.whisper_sirius.what_draws_them':
    '{register, select, tu {彼らは積荷目録を読む。{low}相当の積荷は目を引き、{high}相当なら目を離さない。エンジンが{engine, number}%を下回れば、逃げられないと知られる。それに、内密の荷を積んでいると……なぜか、いつも気づかれるの。いいセンサーアレイがあれば、見つかる前に見つけられる。無法者と付き合えば航路は穏やかになり、当局の信頼を得れば、巡回がそばにいてくれるわ。} other {彼らは積荷目録を読みます。{low}相当の積荷は目を引き、{high}相当なら目を離しません。エンジンが{engine, number}%を下回れば、逃げられないと知られます。それに、内密の荷を積んでいると……なぜか、いつも気づかれるのです。いいセンサーアレイがあれば、見つかる前に見つけられます。無法者と付き合えば航路は穏やかになり、当局の信頼を得れば、巡回がそばにいてくれます。}}',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    '{captainRegister, select, tu {これで、何に気をつければいいか分かった。} other {これで、何に気をつければいいか分かりました。}}',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    '{register, select, tu {ええ、そうよ。情報は宙域の隅々から流れてくる。あなたの……複雑な評判は、他の人には閉ざされた扉を開けるわ。{captainForm, select, masculine {「彼は味方」と言う者もいれば、「彼は敵」と言う者もいる。} feminine {「彼女は味方」と言う者もいれば、「彼女は敵」と言う者もいる。} other {味方と見る者もいれば、敵と見る者もいる。}}この商売では、とても興味深い存在よ。} other {ええ、そのとおりです。情報は宙域の隅々から流れてきます。あなたの……複雑な評判は、他の方には閉ざされた扉を開けます。{captainForm, select, masculine {「彼は味方」と言う者もいれば、「彼は敵」と言う者もいます。} feminine {「彼女は味方」と言う者もいれば、「彼女は敵」と言う者もいます。} other {味方と見る者もいれば、敵と見る者もいます。}}この商売では、とても興味深い存在です。}}',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    '{captainRegister, select, tu {選択肢は全部残しておきたい。} other {選択肢は全部残しておきたいんです。}}',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    '{captainRegister, select, tu {どちらかの側を選ばなければならないときもある。} other {どちらかの側を選ばなければならないときもあります。}}',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    '{captainRegister, select, tu {評判も道具のひとつだ。} other {評判も道具のひとつです。}}',
  'dialogue.whisper_sirius.region_talk':
    '{register, select, tu {シリウス協定圏。裕福で、安楽に老いていく場所。ここでは誰もがあと十年を欲しがる。その分、医薬品の値は上がるわ。逆に、電子機器はここで大量に作られている。その分、値は下がる。結論は自分で出して。} other {シリウス協定圏。裕福で、安楽に老いていく場所です。ここでは誰もがあと十年を欲しがります。その分、医薬品の値は上がります。逆に、電子機器はここで大量に作られています。その分、値は下がります。結論はご自分でお出しください。}}',
};
export default JA;
