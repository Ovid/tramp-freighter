/**
 * @fileoverview Japanese dialogue of the station NPCs Kim, Osman, Kowalski, and
 * Liu.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    '{captainRegister, select, tu {ステーションの運営について聞かせて。} other {ステーションの運営について聞かせてください。}}',
  'dialogue.kim_tau_ceti.greeting.askTip':
    '{captainRegister, select, tu {運航の助言を何かもらえる？} other {運航について、何か助言をいただけますか？}}',
  'dialogue.kim_tau_ceti.greeting.requestLoan':
    '{captainRegister, select, tu {緊急に融資を頼みたい。} other {緊急の融資をお願いします。}}',
  'dialogue.kim_tau_ceti.greeting.repayLoan':
    '{captainRegister, select, tu {借りた分を返したい。} other {お借りした分を返済します。}}',
  'dialogue.kim_tau_ceti.greeting.leave':
    '{captainRegister, select, tu {今は特にない。ありがとう。} other {今は特にありません。ありがとうございます。}}',
  'dialogue.kim_tau_ceti.station_operations':
    '{register, select, tu {タウ・セチ・ステーションは、規定47-Bに基づく厳格な効率基準で運営しているの。貨物の取り扱い、通関、船の整備、どれも最高水準を保っている。書類を整えて手順を守れば、誰にとっても運営は円滑になるわ。} other {当タウ・セチ・ステーションは、規定47-Bに基づく厳格な効率基準で運営しています。貨物の取り扱い、通関、船の整備、いずれも最高水準を維持しています。書類を整え、手順を守っていただければ、どなたにとっても運営は円滑になります。}}',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    '{captainRegister, select, tu {安全のためには手順が大切だ。} other {安全のためには手順が大切ですね。}}',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    '{captainRegister, select, tu {交易は効率がものを言う。} other {交易は効率がものを言いますからね。}}',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    '{captainRegister, select, tu {規定のせいで仕事が遅れることもある。} other {規定のせいで仕事が遅れることもあります。}}',
  'dialogue.kim_tau_ceti.station_operations.understand':
    '{captainRegister, select, tu {分かった。ありがとう。} other {分かりました。ありがとうございます。}}',
  'dialogue.kim_tau_ceti.procedures_important':
    '{register, select, tu {そのとおり！　体系的な運営の大切さを分かっているのね。規定23-Cにも、適切な手順が運営上の事故の94%を防ぐと明記されている。こういうプロの交易商がいると、私の仕事もずっと楽になるわ。} other {そのとおりです！　体系的な運営の大切さをご理解いただけていますね。規定23-Cにも、適切な手順が運営上の事故の94%を防ぐと明記されています。こうしたプロの交易商がいると、私の仕事もずっと楽になります。}}',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    '{captainRegister, select, tu {運営の行き届いたステーションはありがたい。} other {運営の行き届いたステーションはありがたいです。}}',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    '{captainRegister, select, tu {優れた仕組みは、みんなのためになる。} other {優れた仕組みは、みんなのためになります。}}',
  'dialogue.kim_tau_ceti.efficiency_matters':
    '{register, select, tu {まさにそう。効率的な運営は、すべての関係者の利益になる。処理時間の短縮、運営費の削減、安全余裕の向上。最新の効率指標によれば、交易商が所定の手順を守った場合、申請の処理は40%速くなるの。} other {まさにそのとおりです。効率的な運営は、すべての関係者の利益になります。処理時間の短縮、運営費の削減、安全余裕の向上。最新の効率指標によれば、交易商が所定の手順を守った場合、申請の処理は40%速くなります。}}',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive':
    '{captainRegister, select, tu {見事な数字だ。} other {見事な数字ですね。}}',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind':
    '{captainRegister, select, tu {覚えておく。} other {覚えておきます。}}',
  'dialogue.kim_tau_ceti.regulation_defense':
    '{register, select, tu {その見方も分かる。でも、考えてみて。規定15-Dがあるのは、管理されていない貨物の積み替えが、2387年に三件の重大事故を起こしたから。手順は、交易商も、職員も、貨物も、すべてを守るためにあるの。} other {そうしたご意見も理解できます。ですが、お考えください。規定15-Dがあるのは、管理されていない貨物の積み替えが、2387年に三件の重大事故を起こしたからです。手順は、交易商も、職員も、貨物も、すべてを守るためにあります。}}',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    '{captainRegister, select, tu {安全の面は考えていなかった。} other {安全の面は考えていませんでした。}}',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    '{captainRegister, select, tu {事故のことを言われると、もっともだ。} other {事故のお話は、もっともです。}}',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    '{captainRegister, select, tu {それでも、やりすぎに思える。} other {それでも、やりすぎに思えます。}}',
  'dialogue.kim_tau_ceti.ask_tip':
    '{register, select, tu {もちろん。運航の効率は、適切な計画と、所定の手順の順守によって高まる。交易の最適化に役立ちそうな情報があるわ……} other {承知しました。運航の効率は、適切な計画と、所定の手順の順守によって高まります。交易の最適化に役立つ情報をお伝えします……}}',
  'dialogue.kim_tau_ceti.ask_tip.useful':
    '{captainRegister, select, tu {とても役に立つ情報だ。} other {とても役に立つ情報です。}}',
  'dialogue.kim_tau_ceti.ask_tip.thanks':
    '{captainRegister, select, tu {運航の助言をありがとう。} other {運航についてのご助言、ありがとうございます。}}',
  'dialogue.kim_tau_ceti.request_loan.accept':
    '{captainRegister, select, tu {その条件で受ける。} other {その条件でお受けします。}}',
  'dialogue.kim_tau_ceti.request_loan.review':
    '{captainRegister, select, tu {先に条件を確認させて。} other {先に条件を確認させてください。}}',
  'dialogue.kim_tau_ceti.repay_loan.pay':
    '{captainRegister, select, tu {これが返済分のクレジットだ。} other {こちらが返済分のクレジットです。}}',
  'dialogue.kim_tau_ceti.repay_loan.later':
    '{captainRegister, select, tu {クレジットを用意するのに、もう少し時間が要る。} other {クレジットを用意するのに、もう少し時間が必要です。}}',
  'dialogue.kim_tau_ceti.greeting.family':
    'おかえりなさい{captainNamed, select, yes {、{captainName}さん} other {{captainForm, select, masculine {、サー} feminine {、マム} other {}}}}！　これほどプロ意識の高い交易商と仕事ができるのは、いつだって嬉しい。運航の水準も模範的よ。今日は何を手伝えばいい？',
  'dialogue.kim_tau_ceti.greeting.trusted':
    '{register, select, tu {また会えて嬉しいわ{captainForm, select, masculine {、サー} feminine {、マム} other {}}。ステーションの規約を一貫して守ってくれていること、記録に残しているし、感謝している。今日は何を手伝えばいい？} other {またお会いできて光栄です{captainForm, select, masculine {、サー} feminine {、マム} other {}}。ステーションの規約を一貫して守っていただいていること、記録に残し、感謝しております。本日はどのようなご用件でしょうか？}}',
  'dialogue.kim_tau_ceti.greeting.friendly':
    '{register, select, tu {こんにちは！　ステーションの運営にプロとして向き合ってくれて、清々しいくらいよ。調子はどう？} other {こんにちは！　ステーションの運営にプロとして向き合っていただき、清々しい思いです。その後、お変わりありませんか？}}',
  'dialogue.kim_tau_ceti.greeting.warm':
    '{register, select, tu {タウ・セチ・ステーションへおかえりなさい。手順をきちんと守っているのは、見て分かっている。今日はどんな用件？} other {タウ・セチ・ステーションへ、ようこそお戻りくださいました。手順をきちんと守っておられることは、把握しております。本日はどのようなご用件でしょうか？}}',
  'dialogue.kim_tau_ceti.greeting.neutral':
    'ようこそ、タウ・セチ・ステーションへ{captainForm, select, masculine {、サー} feminine {、マム} other {}}。{register, select, tu {書類に不備がないようにしておいて。どこへ案内すればいい？} other {書類に不備がないかご確認ください。どちらへご案内しましょうか？}}',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '*金融規定12-Aに基づく通知：融資{amount}の返済期限は本日。本日中の返済が必要。*',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '*融資に関する通知：標準条件により、{amount}の返済期限まであと{days}。*',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*未返済の融資：{amount}。契約上の残り期間は{days}。*',
  'dialogue.kim_tau_ceti.request_loan':
    '{register, select, tu {緊急融資の申請ね……。金融規定12-Aにより、運航実績のある信頼できる交易商には、{amount, number}クレジットの緊急前貸しを承認できる。返済は標準の{days, number}日以内よ。} other {緊急融資の申請ですね……。金融規定12-Aにより、運航実績のある信頼できる交易商には、{amount, number}クレジットの緊急前貸しを承認できます。返済には、標準の{days, number}日以内という条件が適用されます。}}',
  'dialogue.kim_tau_ceti.repay_loan':
    '{register, select, tu {返済を処理中……。金融規定12-Aに基づき、{amount, number}クレジットの返済を確認したわ。取引は記録済みで、口座に未払いはない。速やかに返してくれて、ありがとう。} other {返済を処理しています……。金融規定12-Aに基づき、{amount, number}クレジットの返済を確認しました。取引は記録済みで、口座に未払いはありません。速やかなご返済に感謝いたします。}}',
  'dialogue.kim_tau_ceti.request_storage':
    '{register, select, tu {貨物の保管は、ステーション規約8-Cにより、実績のある交易商に提供しているの。厳重な保管施設で、{limit, number}ユニットまで預かれる。品物はすべて、標準の在庫手順で記録して追跡するわ。} other {貨物の保管は、ステーション規約8-Cにより、実績のある交易商に提供しています。厳重な保管施設で、{limit, number}ユニットまでお預かりできます。品物はすべて、標準の在庫手順で記録し、追跡します。}}',
  'dialogue.kim_tau_ceti.request_storage.confirm':
    '{captainRegister, select, tu {とても助かる。} other {とても助かります。}}',
  'dialogue.kim_tau_ceti.request_storage.decline':
    '{captainRegister, select, tu {そういうサービスがあると知れてよかった。} other {そういうサービスがあると知れてよかったです。}}',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    '{register, select, tu {貨物の引き取り申請、確認したわ。ステーション規約8-Cに基づき、預かった品物を船へ移せる。ただし、移せる量は貨物室の今の空きまでよ。} other {貨物の引き取り申請を確認しました。ステーション規約8-Cに基づき、お預かりした品物を船へお移しできます。なお、移せる量は貨物室の現在の空きまでとなります。}}',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline':
    '{captainRegister, select, tu {先に空きを作ってくる。} other {先に空きを作ってきます。}}',
  'dialogue.kim_tau_ceti.region_talk':
    '{register, select, tu {タウ・セチ・ステーションはエリダニ連邦に属し、連邦の造船所労組協定の対象でもあるの。連邦の工業は燃料の消費が激しいから、トリチウムの価格もそれ相応に高い。逆に鉱石は余っていて、宙域の平均より安く売られている。積荷目録を作るときは、両方とも計算に入れておいて。} other {タウ・セチ・ステーションはエリダニ連邦に属し、連邦の造船所労組協定の対象でもあります。連邦の工業は燃料の消費が激しく、トリチウムの価格もそれ相応に高くなっています。逆に鉱石は余っており、宙域の平均より安く売られています。積荷目録の作成時には、両方とも計算に入れてください。}}',
  'dialogue.osman_luyten.greeting.tradingBusiness':
    '交易の商売について聞かせて。',
  'dialogue.osman_luyten.greeting.askTip': '市場の耳寄りな話、何かない？',
  'dialogue.osman_luyten.greeting.requestLoan': '緊急に金を借りたい。',
  'dialogue.osman_luyten.greeting.repayLoan': '借りた金を返したい。',
  'dialogue.osman_luyten.greeting.leave': '今は特にない。またあとで。',
  'dialogue.osman_luyten.trading_business':
    '交易ってのはさ、流れを読むのがすべてなんだ。市場は呼吸してる。膨らんで、縮んで、潮目で動く。賢い金は値動きを追うけど、もっと賢い金はその先回りをする。安く買って高く売るだけじゃない。潮の変わり目を知ることだよ。',
  'dialogue.osman_luyten.trading_business.readPatterns':
    '値動きはどうやって読む？',
  'dialogue.osman_luyten.trading_business.competition': '競争が厳しそうだ。',
  'dialogue.osman_luyten.trading_business.unpredictable':
    '市場は読めないこともある。',
  'dialogue.osman_luyten.trading_business.interesting': '面白い見方だ。',
  'dialogue.osman_luyten.market_knowledge':
    'いいとこ突くね！　大事なのは人脈と情報と、タイミング。採掘ステーションを見てな。鉱石がだぶついてるときは、金持ちの星系が金脈になる。経済イベントは波みたいに宙域じゅうへ広がるんだ。うまく乗れば、そのままボロ儲けさ。',
  'dialogue.osman_luyten.market_knowledge.askIntel':
    '市場の情報はどこで仕入れてる？',
  'dialogue.osman_luyten.market_knowledge.makesSense': 'すごく納得がいく。',
  'dialogue.osman_luyten.competition_talk':
    '競争があるから腕も鈍らないし、相場もまともでいられる。ほかの交易商が稼ぐのは構わないよ。腕があるなら、誰が来たってこの宙域は狭くない。でも、素人が狼狽売りで相場を崩すのは勘弁だね。みんなの儲けが吹っ飛ぶんだから。',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    '相場が崩れたらどうする？',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    '公正な競争はみんなのためになる。',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    '交易商はみんな、自分の身は自分で守るものだ。',
  'dialogue.osman_luyten.market_intel.keepFresh':
    '情報はこまめに更新しておく。',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    '待つか、よそで売るか。賢いやり方だ。',
  'dialogue.osman_luyten.market_unpredictable':
    'ほんとそれ！　相場なんて、重力井戸に落ちた船より早くひっくり返る。だから手はいくつも持っとくんだ。積荷は散らす、航路は柔軟に、人脈はしっかり。どんなにおいしく見えても、ひとつの取引に全財産は突っ込まないこと。それを痛い目見て覚えた交易商が、宇宙にはごろごろしてるよ。',
  'dialogue.osman_luyten.market_unpredictable.diversify': '分散は賢い戦略だ。',
  'dialogue.osman_luyten.market_unpredictable.thanks':
    'いい助言だ。ありがとう。',
  'dialogue.osman_luyten.ask_tip':
    'いいよ！　同業になら、市場の知恵は喜んで分けるさ。この商売、情報は持ちつ持たれつだからね。ほら、交易網から入ったばかりのネタだよ……',
  'dialogue.osman_luyten.ask_tip.worthCredits':
    'その情報、かなりの金になりそうだ。',
  'dialogue.osman_luyten.ask_tip.thanks': '市場の情報、ありがとう、ザラ。',
  'dialogue.osman_luyten.request_loan.accept': '決まりだ。恩に着るよ、ザラ。',
  'dialogue.osman_luyten.request_loan.decline': 'その条件、少し考えさせて。',
  'dialogue.osman_luyten.repay_loan.pay':
    'これがその金だ。元手を貸してくれてありがとう。',
  'dialogue.osman_luyten.repay_loan.later':
    'クレジットをかき集めるのに、もう少し時間が要る。',
  'dialogue.osman_luyten.greeting.family':
    'やあ、{captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {兄さん} feminine {姉さん} other {相棒}}}}！　商売の世界で家族に会えるのは、いつだって嬉しいね。こっちは堅調だけど、そっちはどう？　一緒にがっつり稼ぐ準備はできてる？',
  'dialogue.osman_luyten.greeting.trusted':
    'おやおや！　誰かと思えば。すっかり交易のコツをつかんだみたいだね。今日はどう攻めるの、{captainForm, select, masculine {旦那} feminine {姐さん} other {やり手さん}}？',
  'dialogue.osman_luyten.greeting.friendly':
    'おっ、また会えて嬉しいよ！　市場の感覚がつかめてきたみたいだね。そういう交易商、好きだな。今日はどうしたの？',
  'dialogue.osman_luyten.greeting.warm':
    'また一勝負しに来たんだ？　いい度胸だね。このところ相場が面白くてさ。どんな手で行くの？',
  'dialogue.osman_luyten.greeting.neutral':
    'ひと山当てたい交易商が、またひとり。この宙域には誰にだって居場所があるよ……腕さえあればね。で、何が要るの{captainForm, select, masculine {、兄さん} feminine {、姉さん} other {}}？',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*ねえ、貸した金のことだけど、{amount, number}クレジット、今日が期限だよ。清算の時間だね、相棒。*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*念のため言っとくけど、貸しは{amount, number}クレジット、期限まであと{days}。忘れないでよ？*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*あ、それと、貸しがまだ{amount, number}クレジットあるからね。残りは{days}。*',
  'dialogue.osman_luyten.market_intel':
    '手はふたつだね、{captainForm, select, masculine {兄さん} feminine {姉さん} other {相棒}}。現地へ飛んで、自分で価格表を見る。自分の目に勝るものはないよ。あちこち同時には行けないってときは、情報屋から買う。どっちにしても日付は見ること。{days, number}日より古い値段は情報じゃない、歴史だよ。',
  'dialogue.osman_luyten.price_crashes':
    '簡単さ。崩れた相場じゃ売らない！　ひとつの市場に荷を流しすぎれば、値は落ちる。でも市場は立ち直るんだ。だぶついた分の{percent, number}%くらいが、毎日はけていく。ただ、派手に流しすぎると、しばらく底値に張りついたまま、なかなか上がってこない。だから荷を抱えて戻るのを待つか、まだ欲しがってるとこへ運ぶ。狼狽売りは素人のやることさ。',
  'dialogue.osman_luyten.request_loan':
    '緊急に借りたい？　{amount, number}クレジットか……*（椅子の背にもたれる）*ま、あたしも同じ目に遭ったことがあるよ。相場に裏をかかれて、すぐに元手が要るってことはある。立て替えてあげるけど、条件はいつもどおり。{days, number}日、延長なし。乗る？',
  'dialogue.osman_luyten.repay_loan':
    '返しに来たんだ？　*（帳簿を確かめる）*よし、{amount, number}クレジット。約束を守ってくれて嬉しいよ。この商売、プロと素人の違いはそこだからね。交易は評判がすべてさ。',
  'dialogue.osman_luyten.request_storage':
    '荷を預けたい？　うん、なんとかなるよ。この前哨基地に安全な置き場があるんだ。{limit, number}ユニットまで、温度管理も何もかも込み。交易商どうしのよしみってやつさ。この商売、お互い助け合わなきゃね。',
  'dialogue.osman_luyten.request_storage.confirm': 'それは本当に助かる。',
  'dialogue.osman_luyten.request_storage.decline':
    '同業のよしみ、ありがたく思うよ。',
  'dialogue.osman_luyten.retrieve_cargo':
    '荷を引き取る？　お安いご用だよ。*（倉庫へ向かう）*しっかり鍵をかけて、温度管理に監視つき、至れり尽くせりさ。船に積み直してあげる。貨物室がきつくなってきたら、相談に乗るよ。',
  'dialogue.osman_luyten.retrieve_cargo.decline': '先に空きを作ってくる。',
  'dialogue.osman_luyten.region_talk':
    'ここはシリウス協定圏。どこもかしこも金だらけ、でしょ？　この辺の連中が買うのは物じゃない、寿命さ。だから医薬品は割増で動く。電子機器は逆で、作ったそばから安く流れてくる。流れを読みな。チップは持ち出し、薬は持ち込み。',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    '{captainRegister, select, tu {このステーションの運営について聞かせて。} other {このステーションの運営について聞かせてください。}}',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    '{captainRegister, select, tu {ステーションとの付き合い方で、何か助言はある？} other {ステーションとの付き合い方で、何か助言はありますか？}}',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan':
    '{captainRegister, select, tu {緊急に融資を頼みたい。} other {緊急の融資をお願いします。}}',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan':
    '{captainRegister, select, tu {借りた分を返したい。} other {お借りした分を返済します。}}',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    '{captainRegister, select, tu {今は特にない。ありがとう、所長。} other {今は特にありません。ありがとうございます、所長。}}',
  'dialogue.kowalski_alpha_centauri.station_business':
    '{register, select, tu {ステーションの運営は華のある仕事じゃない。だが大事な仕事だ。明かりを絶やさず、空気を回し、ドックを空けておく。交易商は来ては去るが、ステーションは残る。必要なのは腕と、規律と、手順への敬意だ。無鉄砲や自信過剰の居場所はない。} other {ステーションの運営は華のある仕事ではありません。だが大事な仕事です。明かりを絶やさず、空気を回し、ドックを空けておく。交易商は来ては去りますが、ステーションは残ります。必要なのは腕と、規律と、手順への敬意です。無鉄砲や自信過剰の居場所はありません。}}',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    '{captainRegister, select, tu {何より大事なのは腕だ。} other {何より大事なのは腕です。}}',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    '{captainRegister, select, tu {安全のためには基準が大切だ。} other {安全のためには基準が大切です。}}',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    '{captainRegister, select, tu {ずいぶんお役所仕事に聞こえる。} other {ずいぶんお役所仕事に聞こえます。}}',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    '{captainRegister, select, tu {分かった。ありがとう。} other {分かりました。ありがとうございます。}}',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    '{register, select, tu {そのとおりだ。若かろうが年寄りだろうが、人間だろうがなかろうが、どうでもいい。船体をこすらずにドッキングできるか。安全規約を守るか。料金を期日どおりに払うか。大事なのはそこだ。ここでは、腕のある者が敬意を得る。} other {そのとおりです。若かろうが年寄りだろうが、人間だろうがなかろうが、どうでもいい。船体をこすらずにドッキングできますか。安全規約を守りますか。料金を期日どおりに払いますか。大事なのはそこです。ここでは、腕のある者が敬意を得ます。}}',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    '{captainRegister, select, tu {どんな取引でも、プロらしくあろうとしている。} other {どんな取引でも、プロらしくあろうと心がけています。}}',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    '{captainRegister, select, tu {しっかりした基準は、みんなのためになる。} other {しっかりした基準は、みんなのためになります。}}',
  'dialogue.kowalski_alpha_centauri.standards_important':
    '{register, select, tu {そうだ。基準は人を困らせるためにあるんじゃない。人を死なせないためにある。雑な手順、焦ったドッキング、省かれた安全点検。そのせいで起きた事故を嫌というほど見てきた。ここの規則は、一つ残らず誰かの血で書かれている。覚えておけ。} other {そうです。基準は人を困らせるためのものではありません。人を死なせないためのものです。雑な手順、焦ったドッキング、省かれた安全点検。そのせいで起きた事故を嫌というほど見てきました。ここの規則は、一つ残らず誰かの血で書かれています。覚えておくことです。}}',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    '{captainRegister, select, tu {そんなふうに考えたことはなかった。} other {そんなふうに考えたことはありませんでした。}}',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    '{captainRegister, select, tu {安全は常に最優先であるべきだ。} other {安全は常に最優先であるべきです。}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    '{register, select, tu {お役所仕事？　*（目を細める）*素人は、まともな手順をそう呼ぶ。船の生命維持が止まって緊急ドッキングが要るとき、その「お役所仕事」に感謝することになる。何もかも滅茶苦茶になったとき、このステーションを動かし続けるのはそれだ。} other {お役所仕事？　*（目を細める）*素人は、まともな手順をそう呼びます。船の生命維持が止まって緊急ドッキングが必要になれば、その「お役所仕事」に感謝することになります。何もかも滅茶苦茶になったとき、このステーションを動かし続けるのはそれです。}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    '{captainRegister, select, tu {そのとおりだ。さっきの発言は謝る。} other {おっしゃるとおりです。先ほどの発言はお詫びします。}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    '{captainRegister, select, tu {軽んじるつもりはなかった。} other {軽んじるつもりはありませんでした。}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    '{captainRegister, select, tu {それでも、面倒な手続きが多すぎる気がする。} other {それでも、面倒な手続きが多すぎる気がします。}}',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    '{register, select, tu {ステーション運営の助言か。いいだろう。二十年もステーションを預かっていれば、効率のいい回し方も少しは覚える。職員とうまくやるのに役立つ話がある……} other {ステーション運営の助言ですか。いいでしょう。二十年もステーションを預かっていれば、効率のいい回し方も少しは覚えます。職員とうまくやるのに役立つ話があります……}}',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful':
    '{captainRegister, select, tu {とても役に立つ情報だ。} other {とても役に立つ情報です。}}',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks':
    '{captainRegister, select, tu {運営の助言をありがとう。} other {運営についてのご助言、ありがとうございます。}}',
  'dialogue.kowalski_alpha_centauri.request_loan.accept':
    '{captainRegister, select, tu {その条件で受ける。} other {その条件でお受けします。}}',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    '{captainRegister, select, tu {先に条件を考えさせて。} other {先に条件を検討させてください。}}',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    '{captainRegister, select, tu {これが返済分のクレジットだ。貸してくれてありがとう。} other {こちらが返済分のクレジットです。ご融資ありがとうございました。}}',
  'dialogue.kowalski_alpha_centauri.repay_loan.later':
    '{captainRegister, select, tu {全額を用意するのに、もう少し時間が要る。} other {全額を用意するのに、もう少し時間が必要です。}}',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    'ほう、帰ってきたか！　本物のプロだと、自分で証明してみせたな、{captainNamed, select, yes {{captainName}} other {船長}}。こういう交易商がいると、ステーションの回りもよくなる。何が必要だ{captainForm, select, masculine {、サー} feminine {、マム} other {}}？',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    '{register, select, tu {また会えて何よりだ、船長。ステーションへのプロらしい姿勢は、よく見ている。今日は何の用だ？} other {またお会いできて何よりです、船長。ステーションへのプロらしい姿勢は、よく見ています。今日はどんなご用ですか？}}',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    '{register, select, tu {すっかり常連だな。手順を守り、ステーションに敬意を払う交易商はありがたい。何の用だ？} other {すっかり常連ですね。手順を守り、ステーションに敬意を払う交易商はありがたい。何のご用ですか？}}',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    '{register, select, tu {また来たか。ここのやり方が分かってきたようだな。結構。何が必要だ？} other {また来ましたね。ここのやり方が分かってきたようです。結構。何が必要ですか？}}',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    '{register, select, tu {また交易商か。ドッキング料は払ったか{captainForm, select, masculine {、サー} feminine {、マム} other {}}？　よし。プロらしく振る舞っていれば、問題は起きない。用件は？} other {また交易商ですか。ドッキング料は払いましたか{captainForm, select, masculine {、サー} feminine {、マム} other {}}？　結構。プロらしく振る舞っていれば、問題は起きません。ご用件は？}}',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '*船長、融資{amount, number}クレジットの返済期限は今日。ステーションの方針により、今日のうちに返済のこと。*',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '*念のため。融資{amount, number}クレジットの返済期限まで、あと{days}。ステーションの方針により、延長なし。*',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*未返済の融資：{amount, number}クレジット。ステーションの方針により、残り{days}。*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    '{register, select, tu {緊急融資か。{amount, number}クレジット……*（記録を確かめる）*運航記録を見るかぎり、腕も信用もある。前貸しは承認できるが、{days, number}日以内に返してもらう。ステーションの方針だ。例外はない。} other {緊急融資ですか。{amount, number}クレジット……*（記録を確かめる）*運航記録を見るかぎり、腕も信用もあります。前貸しは承認できますが、{days, number}日以内に返済してもらいます。ステーションの方針です。例外はありません。}}',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    '{register, select, tu {返済を確認した。*（ステーションの記録を確かめる）*{amount, number}クレジット、約束どおりだ。期日を守る姿勢は記録しておく。こういうプロの振る舞いが、ステーションを滞りなく動かす。} other {返済を確認しました。*（ステーションの記録を確かめる）*{amount, number}クレジット、約束どおりです。期日を守る姿勢は記録しておきます。こういうプロの振る舞いが、ステーションを滞りなく動かします。}}',
  'dialogue.kowalski_alpha_centauri.request_storage':
    '{register, select, tu {貨物の保管か。実績のある交易商には、厳重な保管場所を用意している。保税倉庫に{limit, number}ユニットまで。プロの交易商には、プロのサービスを。通常の保安規約が適用される。} other {貨物の保管ですか。実績のある交易商には、厳重な保管場所を用意しています。保税倉庫に{limit, number}ユニットまで。プロの交易商には、プロのサービスを。通常の保安規約が適用されます。}}',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm':
    '{captainRegister, select, tu {とても助かる。} other {とても助かります。}}',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    '{captainRegister, select, tu {プロのサービスに感謝する。} other {プロのサービスに感謝します。}}',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    '{register, select, tu {貨物の引き取り申請を処理した。*（ステーションの在庫を呼び出す）*品物は標準の規約どおり、保税倉庫で保管してある。船への移送を始める。移せる量は、貨物室の今の空きまでだ。} other {貨物の引き取り申請を処理しました。*（ステーションの在庫を呼び出す）*品物は標準の規約どおり、保税倉庫で保管してあります。船への移送を始めます。移せる量は、貨物室の現在の空きまでです。}}',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    '{captainRegister, select, tu {先に貨物室を空けてくる。} other {先に貨物室を空けてきます。}}',
  'dialogue.kowalski_alpha_centauri.region_talk':
    '{register, select, tu {ケンタウリ星団だ。ほとんどが辺境の農場でな。食べる以上に穀物が穫れるから、値段も少し下がる。電子機器はその逆だ。回路の入ったものは何もかもよそから来る。その運び賃まで取られる。} other {ケンタウリ星団です。ほとんどが辺境の農場です。食べる以上に穀物が穫れるので、値段も少し下がります。電子機器はその逆です。回路の入ったものは何もかもよそから来ます。その運び賃まで取られます。}}',
  'dialogue.liu_wolf359.greeting.gamblingTalk':
    'ギャンブル稼業について聞かせて。',
  'dialogue.liu_wolf359.greeting.askTip': '賭けに出るコツ、何かない？',
  'dialogue.liu_wolf359.greeting.requestLoan': '緊急に金を借りたい。',
  'dialogue.liu_wolf359.greeting.repayLoan': '借りた金を返したい。',
  'dialogue.liu_wolf359.greeting.leave': '今は特にない。またね、ラッキー。',
  'dialogue.liu_wolf359.gambling_talk':
    'ギャンブル？　よせよ、そいつは素人の呼び方だ。俺に言わせりゃ「利益の見込める計算ずくのリスク評価」さ。たいていの連中は安全に張る。小さく賭けて、堅いとこを選んで、地道に稼ぐ。だが本当の金はどこにあると思う？　みんながビビって手を出せねえ勝ち目を読むことさ。でかく張って、でかく勝つんだよ！',
  'dialogue.liu_wolf359.gambling_talk.philosophy':
    'リスクを取ることへの哲学は？',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds':
    '勝ち目はどうやって計算する？',
  'dialogue.liu_wolf359.gambling_talk.preferSafe':
    '私はもっと安全な投資のほうがいい。',
  'dialogue.liu_wolf359.gambling_talk.interesting': '面白い見方だ。',
  'dialogue.liu_wolf359.risk_philosophy':
    '俺の哲学？　単純さ。怯えた金は金を生まねえ。でかく勝ちたきゃ、全部失う覚悟が要る。だがな、ここが肝心だ。無茶をしろって話じゃねえ。札が自分に向いてる時を見極めて、ここぞって瞬間に全額張る度胸を持てってことさ。',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment':
    'ここぞって瞬間は、どうすれば分かる？',
  'dialogue.liu_wolf359.risk_philosophy.courage': '本物の度胸が要る。',
  'dialogue.liu_wolf359.risk_philosophy.goBroke': '破産への近道に聞こえる。',
  'dialogue.liu_wolf359.right_moment':
    'ハッ！　誰も鐘なんか鳴らしちゃくれねえよ。自分で読むんだ。知ってることを数えて、相手が知ってることを推し量って、誰が冷や汗かいてるか見る。勝ち目があって、まだ誰も気づいてねえ。それがここぞって瞬間さ。みんなが噂してるようなら、もう席に着くのが遅すぎる。',
  'dialogue.liu_wolf359.right_moment.earlyOrOut':
    '早く動くか、手を出さないか。',
  'dialogue.liu_wolf359.odds_discussion':
    '勝ち目の計算？　そこでたいていのやつは間違える。数字しか見ねえんだ。だが本当の勝ち目には、数字にできねえもんが入ってる。焦り、欲、恐怖、タイミング。帳面の上じゃ大損の貨物輸送も、しかるべき連中が切羽詰まってると知ってりゃ、お宝に化けるかもしれねえ。',
  'dialogue.liu_wolf359.odds_discussion.information': '情報も計算のうちだ。',
  'dialogue.liu_wolf359.odds_discussion.psychology':
    '心理は数学と同じくらい大事だ。',
  'dialogue.liu_wolf359.odds_discussion.numbers': 'でも、数字は嘘をつかない。',
  'dialogue.liu_wolf359.safe_investments':
    '安全な投資？　*（くすくす笑う）*そりゃあ、3%の利回りで夜はぐっすり、70で悠々引退ってわけだ。だが、そうやって堅く張ってる間に、よその誰かが大当たりを引いてる。どのみち人生はギャンブルさ。どうせなら面白くしようぜ。',
  'dialogue.liu_wolf359.safe_investments.moreChances':
    'もっと賭けに出るべきかもしれない。',
  'dialogue.liu_wolf359.safe_investments.bothApproaches':
    'どちらのやり方にも一理ある。',
  'dialogue.liu_wolf359.safe_investments.steadyReturns':
    '地道に稼ぐほうでいく。',
  'dialogue.liu_wolf359.ask_tip':
    '賭けに出るコツ？　おう、いくらでもあるぜ！　たいていの交易商は考えが小せえ。札が熱いときに、でかく張るのを怖がる。だが、こいつを聞けばチャンスの見方が変わるかもな……',
  'dialogue.liu_wolf359.ask_tip.worthCredits': 'それはかなりの金になりそうだ。',
  'dialogue.liu_wolf359.ask_tip.thanks':
    'ギャンブルの知恵をありがとう、ラッキー。',
  'dialogue.liu_wolf359.request_loan.accept':
    '決まりだ。元手を貸してくれて恩に着るよ、ラッキー。',
  'dialogue.liu_wolf359.request_loan.thinkOdds': '先に勝ち目を考えさせて。',
  'dialogue.liu_wolf359.repay_loan.pay':
    'これがその金だ。元手を貸してくれてありがとう。',
  'dialogue.liu_wolf359.repay_loan.later':
    '全額を用意するのに、もう少し時間が要る。',
  'dialogue.liu_wolf359.greeting.family':
    'よう、{captainForm, select, masculine {キングのお出まし} feminine {クイーンのお出まし} other {大勝負師のお出まし}}だ！　俺のテーブルへおかえり。もう大舞台で張れるだけの肝が据わったな。今日は何に賭ける、{captainNamed, select, yes {{captainName}} other {相棒}}？',
  'dialogue.liu_wolf359.greeting.trusted':
    'おやおや！　勝ち目の読み方を覚えたやつのお出ましだ。すっかり勝負の味を覚えちまったな？　ラッキーの縄張りに何の用だ？',
  'dialogue.liu_wolf359.greeting.friendly':
    'よう{captainForm, select, masculine {、旦那} feminine {、姐さん} other {}}！　賭けを怖がらねえやつに会えるのは嬉しいね。勝つのはいつも胴元だが、賢い客はでかく張る時を心得てる。どう張る？',
  'dialogue.liu_wolf359.greeting.warm':
    'また一勝負しに来たのか？　そういう交易商は好きだぜ。運は度胸のあるやつに味方するって言うしな。ラッキーに何の用だ？',
  'dialogue.liu_wolf359.greeting.neutral':
    '{captainForm, select, masculine {旦那がまた一人} feminine {姐さんがまた一人} other {客がまた一人}}、テーブルに着いたな。問題は、勝負しに来たのか、脇で見物するだけなのかだ。どのゲームで遊ぶ、船長？',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*貸した元手の話だが、{amount, number}クレジット、期限は今日だ。胴元は必ず取り立てる。清算の時間だぜ。*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*元手の件、念のためだ。{amount, number}クレジット、期限まであと{days}。いつまでも張りっぱなしにするなよ？*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*おっと、あの元手の貸しがまだ{amount, number}クレジット残ってるぜ。残りは{days}だ。*',
  'dialogue.liu_wolf359.request_loan':
    '緊急に借りたい？　*（椅子の背にもたれる）*{amount, number}クレジットか……こいつは面白え。俺のとこに来る連中が欲しがるのは賭けの元手で、借金じゃねえ。だが、そのやり方は気に入った。チップが足りねえときこそ、倍賭けってこともある。返すのは{days, number}日以内、いつもの条件だ。乗るか？',
  'dialogue.liu_wolf359.repay_loan':
    '返しに来たのか？　*（にやりと笑って帳簿を確かめる）*{amount, number}クレジット、期日どおりだ。引き際を心得て、きっちり借金を清算する。そういう客は好きだぜ{captainForm, select, masculine {、旦那} feminine {、姐さん} other {}}。勝負ってもんを分かってる証拠だ。でかく勝つだけじゃねえ、勝負の席に残り続けることさ。',
  'dialogue.liu_wolf359.request_storage':
    '荷を預けたい？　いいとも。奥に安全な場所がある。{limit, number}ユニットまで、手癖の悪い連中からも、覗き屋からも守ってやる。勝負師どうしの貸しってことにしとけ。次の大勝負の前に、勝ち分を隠しときたいこともあるだろ？',
  'dialogue.liu_wolf359.request_storage.confirm':
    'それは勝負の大きな助けになる。',
  'dialogue.liu_wolf359.request_storage.decline':
    '勝負師仲間への気遣い、ありがとう。',
  'dialogue.liu_wolf359.retrieve_cargo':
    '隠した荷を引き取る？　*（奥の部屋へ向かう）*お安いご用だ。しっかり鍵をかけてある。そこらの銀行より堅いし、口の堅さは倍だ。船に積み直してやるよ。貨物室がきつくなってきたら、相談に乗るぜ。',
  'dialogue.liu_wolf359.retrieve_cargo.decline': '先に空きを作ってくる。',
  'dialogue.liu_wolf359.region_talk':
    'シリウス協定圏へようこそ！　永遠に生きたい金持ちばっかりでな、そのための医薬品には上乗せで払う。電子機器？　次から次へと作るから値引きだ。チップは割引、薬にはご祝儀。それがここのハウスルールさ。',
};
export default JA;
