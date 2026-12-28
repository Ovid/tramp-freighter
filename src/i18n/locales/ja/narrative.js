/** @fileoverview Japanese narrative events, newsfeed, and economic events. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'narrative.dockworker.approach':
    '入港許可を待っていると、港湾作業員がすっと寄ってきた。',
  'narrative.choice.mindOwnBusiness': '「余計なお世話だ」',
  'narrative.cole.message': 'マーカス・コールからのメッセージだ。',
  'narrative.dock_sol_first.0': '太陽系ステーション。人類文明の中心。',
  'narrative.dock_sol_first.1': '巨大で、きらびやかで、何もかもが高い。',
  'narrative.dock_sol_first.2': '自分がひどくちっぽけで、ひどく貧しく思える。',
  'narrative.dock_sol_first.choice.work': 'さあ、仕事にかかろう。',
  'narrative.dock_barnards_first.0':
    'ドッキングクランプが、震えとともに噛み合った。',
  'narrative.dock_barnards_first.1':
    'バーナード星のステーションは、思っていたより小さい。採掘プラットフォームを改装したものだ。',
  'narrative.dock_barnards_first.2':
    '港湾作業員が3番ベイへ手招きしている。作業服には、かすれたステンシルで「チェン」とある。',
  'narrative.dock_barnards_first.choice.wave': '手を振り返し、交易所へ向かう。',
  'narrative.dock_barnards_first.choice.introduce': '足を止めて自己紹介する。',
  'narrative.dock_barnards_first.choice.ignore': '無視して積荷目録を確認する。',
  'narrative.dock_generic_rumor.tip':
    '「{system}じゃ{good, select, grain {穀物} ore {鉱石} tritium {トリチウム} parts {部品} medicine {医薬品} electronics {電子機器} other {{good}}}の値段が跳ね上がってるらしいぞ。まあ、聞いた話だけどな」',
  'narrative.dock_generic_rumor.vague':
    '「あちこちで相場が動いてる。目を光らせておくことだな」',
  'narrative.dock_generic_rumor.choice.thanks': '「教えてくれてありがとう」',
  'narrative.dock_beyond_the_lanes_rumor.0':
    '入港許可を待っていると、港湾作業員がすっと寄ってきた。',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '「古株連中と話したことある？　どのスターマップにも載ってない航路があるって、本気で言い張る人もいるの。ワームホール網の向こうの場所だって」',
  'narrative.dock_beyond_the_lanes_rumor.2':
    '彼女は肩をすくめた。「どうせ船乗りの与太話だろうけどね。でも、本当のところは誰にも分からないでしょ？」',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '「面白い。どこへ行けば、もっと聞ける？」',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '「知ってる航路の心配だけで手一杯だ」',
  'narrative.dock_barnards_engineer_rumor.1':
    '「なあ、あんたの船、タナカ・ドライブだろ？　設計者の娘がバーナード星で働いてるって聞いたぜ。実験的なドライブ技術をいじってるらしい。ワームホール網の想定を超えて、もっと遠くまで船を飛ばそうってやつだ」',
  'narrative.dock_barnards_engineer_rumor.2':
    '男は声を落とした。「ただ、組む相手にはうるさいそうだ」',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '「ありがとう。訪ねてみる価値はありそうだ」',
  'narrative.dock_cheap_fuel.0':
    'ドッキング中、整備士がこちらの燃料計に目を留めた。',
  'narrative.dock_cheap_fuel.1':
    '「ほとんど空じゃないか。帳簿に載せずに入れてやれるぞ。半額だ。詮索はなし」',
  'narrative.dock_cheap_fuel.choice.deal':
    '「乗った。燃料{fuel}まで入れてくれ」',
  'narrative.dock_cheap_fuel.choice.no':
    '「やめておく。スリルがある暮らしが好きなんだ」',
  'narrative.dock_region_sol_sphere.0':
    '太陽系圏の税関。どのベイにも行列があり、どの行列にもクリップボードがある。',
  'narrative.dock_region_sol_sphere.1':
    '係官が書類を指で叩いた。「停泊許可、貨物申告、船体証明。それとも緊急事態ですか？」',
  'narrative.dock_region_sol_sphere.choice.forms': '書類を書いて順番を待つ。',
  'narrative.dock_region_sol_sphere.choice.jump':
    '緊急事態をでっち上げて割り込む。',
  'narrative.dock_region_centauri_cluster.0':
    'ケンタウリ星団は収穫で回っている。発着場に長テーブルが据えられ、焼きたてのパンと芋が山と積まれていた。',
  'narrative.dock_region_centauri_cluster.1':
    '農夫が手招きした。「座んな。食ってけ。ここじゃ、腹を空かせたまま商売するやつはいねえよ」',
  'narrative.dock_region_centauri_cluster.choice.share':
    '座って食事を分け合う。',
  'narrative.dock_region_centauri_cluster.choice.decline':
    '礼を言って商売に戻る。',
  'narrative.dock_region_sirius_compact.0':
    'シリウス協定圏の金は、どの港も宴に変えてしまう。今夜は祝宴で、誰もがグラスを手にしている。',
  'narrative.dock_region_sirius_compact.1':
    '給仕がグラスを差し出した。「協定圏より、すべてのお客様に乾杯を。どうぞご一緒に」',
  'narrative.dock_region_sirius_compact.choice.toast': '心からグラスを掲げる。',
  'narrative.dock_region_sirius_compact.choice.slip':
    '帰りがけに銀食器を失敬する。',
  'narrative.dock_region_eridani_federation.0':
    '造船所の門を、労組のピケ隊が囲んでいる。塞いでいるわけではない。ただ、やけに近くに立っているだけだ。',
  'narrative.dock_region_eridani_federation.1':
    'ヘルメット姿の女が、こちらの船体を指さした。「連邦の造船所はストライキ中だ。ピケを尊重しな、船乗りさん」',
  'narrative.dock_region_eridani_federation.choice.respect':
    'ピケを尊重し、終わるまで待つ。',
  'narrative.dock_region_eridani_federation.choice.cross':
    'ピケを越えて、貨物の面倒を見る。',
  'narrative.dock_region_outer_reach.0':
    '外縁宙域では、誰も積荷のことを尋ねない。エアロックのそばで、男がコンテナに寄りかかっている。両手は見えるところに出したまま。ステンシルによれば、ステーションの診療所のものだ。',
  'narrative.dock_region_outer_reach.1':
    '「このコンテナは見なかった。いいな」男はそう言って、こちらが立ち去るのを待っている。',
  'narrative.dock_region_outer_reach.choice.lookAway': '何も言わずに立ち去る。',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'コンテナの場所を診療所に知らせる。',
  'narrative.jump_salvage.0': 'センサーが鳴った。前方に残骸が散らばっている。',
  'narrative.jump_salvage.1': '貨物コンテナらしい。無傷かもしれない。',
  'narrative.jump_salvage.choice.investigate': '残骸を調べる。',
  'narrative.jump_salvage.choice.keepMoving': 'そのまま進む。',
  'narrative.jump_salvage_result.0': '封をこじ開けた。中には予備部品が一箱。',
  'narrative.jump_salvage_result.1': '回収の権利は、見つけた者にある。',
  'narrative.jump_salvage_result.choice.load': '積み込む。',
  'narrative.jump_quiet_moment.0':
    'ワームホールの通過は滑らかだ。いつになく滑らかだ。',
  'narrative.jump_quiet_moment.1':
    'ほんのひととき、外の星々が穏やかにさえ見える。',
  'narrative.jump_quiet_moment.2':
    '今この瞬間、どれだけの貨物船の船長が、この宇宙で独り物思いにふけっているのだろう。',
  'narrative.jump_quiet_moment.choice.enjoy': '静けさを味わう。',
  'narrative.jump_quiet_moment.choice.work': '仕事に戻る。',
  'narrative.jump_strange_signal.0':
    '通信アレイが信号を拾った。古い。同じ内容を繰り返している。',
  'narrative.jump_strange_signal.1':
    '救難ビーコンのようだが、暗号方式は何世紀も前のものだ。',
  'narrative.jump_strange_signal.2':
    '何が発信したにせよ、とうの昔に消えている。',
  'narrative.jump_strange_signal.choice.log': '座標を記録して先へ進む。',
  'narrative.jump_strange_signal.choice.ignore':
    '無視する。関わることじゃない。',
  'narrative.time_debt_warning.1':
    '「借金はまだ残っています{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}。利息は毎月増えていきます。完済されるまで、稼ぎの一部は私がいただきます」',
  'narrative.time_debt_warning.choice.delete': 'メッセージを削除する。',
  'narrative.cole_first_payment_hint.1':
    '「結構。分かってきたようですね{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}」間があった。「ですが、私への返済は第一歩にすぎません――この暮らしから本当に抜け出した船長たちは、道すがら、しかるべき友人を作っていたのです」',
  'narrative.cole_first_payment_hint.choice.keepInMind': '「覚えておきます」',
  'narrative.cole_favor_offer.0':
    'マーカス・コールからのメッセージが届いている。',
  'narrative.cole_favor_offer.choice.take': '引き受ける。',
  'narrative.time_news_broadcast.0':
    'ニュースがザザッと流れ出し、やがて雑音に消えた。',
  'narrative.cond_low_fuel.0': '燃料警告灯がしつこく点滅している。',
  'narrative.cond_low_fuel.1': '叩いてみる。まだ点滅している。',
  'narrative.cond_low_fuel.2': '燃料はほとんど空だ。',
  'narrative.cond_low_fuel.choice.topOff': 'そろそろ燃料を満タンにしよう。',
  'narrative.cond_hull_damage.0': '低いうめきが船体に響き渡る。',
  'narrative.cond_hull_damage.1':
    '前回の継ぎ当てはまだ持っている。かろうじて。',
  'narrative.cond_hull_damage.2':
    'もう一度強くぶつければ、真空を吸うことになる。',
  'narrative.cond_hull_damage.choice.repair':
    '覚え書き：修理できる港を探すこと。',
  'narrative.cond_debt_free.0': '収支表を見つめる。もう一度読む。',
  'narrative.cond_debt_free.1': 'ゼロ。借金はもうない。',
  'narrative.cond_debt_free.2':
    '肩の荷が下りた。この船を買ってから初めて、息ができる。',
  'narrative.cond_debt_free.3':
    'この先のステーションにどんなチャンスが待っているか、見に行く頃合いかもしれない。',
  'narrative.cond_debt_free.choice.free': '自由だ。',
  'narrative.passenger_complaint_comfort.0':
    '乗客が、部屋が狭いと文句を言っている。',
  'narrative.passenger_complaint_comfort.1': '見るからに居心地が悪そうだ。',
  'narrative.passenger_complaint_comfort.choice.apologize':
    '謝って、飲み物と軽食を出す。',
  'narrative.passenger_complaint_comfort.choice.freighter':
    'これは貨物船だ。豪華客船じゃない。',
  'narrative.passenger_complaint_comfort.choice.ignore': '文句を聞き流す。',
  'narrative.passenger_wealthy_tip.0':
    '裕福な乗客は、もてなしに感心したようだ。',
  'narrative.passenger_wealthy_tip.1': 'チップをたっぷりはずんでくれるという。',
  'narrative.passenger_wealthy_tip.choice.accept': 'ありがたく受け取る。',
  'narrative.passenger_wealthy_tip.choice.decline': '丁重に断る。',
  'narrative.passenger_family_children.0': '子どもたちがぐずり始めた。',
  'narrative.passenger_family_children.1':
    '両親が申し訳なさそうな顔をしている。',
  'narrative.passenger_family_children.choice.cockpit': '操縦室を見せてやる。',
  'narrative.passenger_family_children.choice.snacks': 'お菓子をあげる。',
  'narrative.passenger_family_children.choice.ignore': '放っておく。',
  'narrative.dock_barnards_pre_tanaka.0':
    'ドライブの改造を手がけるエンジニアについて、聞いて回った。',
  'narrative.dock_barnards_pre_tanaka.1':
    '港の技術者が、こちらを品定めするように見た。「田中？　ああ、いるよ。でも、駆け出しのパイロットは相手にしない」',
  'narrative.dock_barnards_pre_tanaka.2':
    '「欲しいのは、この宙域を見てきたパイロットさ。一本の航路を行ったり来たりしてるだけじゃないって、寄った港の数で示せるようなね」',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '「いくつ港を回ればいい？」',
  'narrative.dock_barnards_pre_tanaka.choice.back': '「また来る」',
  'narrative.dock_barnards_pre_tanaka_followup.0':
    '「今より多くだね」技術者は指を折って数えた。',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '「もっと星系を回って、ワームホール網を知ることだよ。一人前になれば、田中のほうから気づくさ」',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '「分かった。まずはもっと見て回る」',
  'narrative.tanaka_intro.0':
    'エンジニアのつなぎを着た女が、船のドッキングを見守っていた。エアロックを出ると、彼女が近づいてくる。',
  'narrative.tanaka_intro.1':
    '「タナカ・ドライブ。見立て違いでなければ、マークIIIですね{captainForm, select, masculine {、ミスター} feminine {、マダム} other {}}」',
  'narrative.tanaka_intro.2':
    '彼女は船体に手を滑らせながら、船のまわりを一周した。',
  'narrative.tanaka_intro.3':
    '「田中ユキです。そのドライブは私が設計しました。いえ、設計したのは父です。私は改良しました」',
  'narrative.tanaka_intro.choice.goodDrive':
    '「いいドライブです。信頼できます」',
  'narrative.tanaka_intro.choice.theTanaka':
    '「あの田中さんですか？　お噂はかねがね」',
  'narrative.tanaka_intro.choice.whatWant': '「何のご用ですか？」',
  'news.open': 'ニュースがザザッと流れ出した。',
  'news.close': '信号は雑音に溶けて消えた。',
  'news.listen': '聞き続ける。',
  'news.off': '切る。',
  'news.snippet.tradeDisputes':
    '「……内縁と外縁の植民地の貿易紛争は、今も続いています。商品相場は依然として不安定です……」',
  'news.snippet.solAssembly':
    '「……太陽系議会は、採決を行うかどうかの採決を延期することを、今年4度目となる採決で決めました……」',
  'news.snippet.altairChoir':
    '「……アルタイルの居住区合唱団が、恒星間芸術祭で最優秀賞に輝きました。もっとも審査員は、通信の遅延で生中継の審査が『興味深い』ものになったと認めています……」',
  'news.snippet.rossPark':
    '「……ロス154で初めての公園が、盛大に開園しました。木が1本あります。その木には、早くもファンクラブができています……」',
  'news.snippet.calendars':
    '「……お知らせです。外縁植民地の標準暦と太陽系の標準暦は、今も3日ずれています。双方の委員会が、間違っているのは相手だと主張しています……」',
  'news.snippet.handball':
    '「……スポーツです。無重力ハンドボールのタウ・セチ・コメッツがまたも敗れ、連敗を41に伸ばしました。ファンはチームを『安定している』と評しています……」',
  'news.snippet.lowGravity':
    '「……低重力居住区で育った子どもたちの身長が、祖父母を超えたことが正式に確認されました。外縁植民地の仕立屋は、大喜びとのことです……」',
  'news.snippet.lalandeFounding':
    '「……ラランド21185の入植地が、50回目の創立記念日を迎えました。住民は伝統的な方法で祝っています。空気循環装置への文句です……」',
  'news.snippet.keychain':
    '「……地球の考古学者が、現存する最古の宇宙飛行みやげとみられる品を発掘しました。ロケット形のプラスチック製キーホルダーです……」',
  'news.snippet.cat':
    '「……ウォルフ359の居住区で飼われている猫が、名誉副市長に選ばれました。就任後初の仕事は、儀礼用の木槌を机から叩き落とすことでした……」',
  'news.snippet.weather':
    '「……ロス128の居住リング内は、暖かく、やや湿度が高いでしょう。毎日そうです。天気は委員会が決めていますので……」',
  'news.snippet.dialect':
    '「……長距離船の乗組員の間で新しい方言が生まれつつあると、言語学者が報告しました。大半が略語とため息でできているそうです……」',
  'news.snippet.philharmonic':
    '「……プロキオン・フィルハーモニーが、コンサートホールの気密シール交換を終え、公演を再開します。ヘルメットの持参は、もうお控えください……」',
  'news.snippet.safetyManual':
    '「……調査によると、船乗りの10人に9人は、安全マニュアルを最後まで読んだことがありません。残る1人は、マニュアルの著者でした……」',
  'news.snippet.nearby':
    '「……太陽系の規格局が、『近く』という言葉を定義する400ページの文書を公表しました……」',
  'news.snippet.oldestResident':
    '「……カプタイン星の最高齢の住民が、本日112歳になりました。長生きの秘訣は、エアロックを一度たりとも信用しなかったことだと、彼女は話しています……」',
  'news.snippet.firstChild':
    '「……太陽系の外で初めて子どもが生まれた日の記念日を、歴史家たちが祝っています。その子も今では祖母となり、もう誰にもその話を聞かれたくないそうです……」',
  'news.snippet.hullBreach':
    '「……長寿ドラマ『船体破損』の第90シーズンが始まります。批評家によれば、劇中の船は、史上のどの実在の船よりも多く造り直されています……」',
  'news.snippet.comet':
    '「……へびつかい座70番星のアマチュア天文クラブが、新しい彗星を発見したと発表しました。よく調べたところ、望遠鏡の汚れでした。クラブは発表を撤回しない方針です……」',
  'news.snippet.postal':
    '「……内縁星系郵便局からのお知らせです。宛先が『植民地』とだけ書かれた小包は、差出人にお返しします……」',
  'news.snippet.danceFestival':
    '「……グルームブリッジ1618の無重力ダンス祭は、過去最多の来場者を記録しました。帰り道で足首を捻挫した人の数も、過去最多でした……」',
  'news.snippet.coffee':
    '「……医学研究者によると、再生コーヒーを飲む船乗りの寿命は、飲まない船乗りと変わりません。長く感じるだけだそうです……」',
  'news.snippet.oldestFreighter':
    '「……人類圏最古の現役貨物船が、就航120年を迎えました。船主によれば、秘訣は『忍耐と、継ぎ当てと、現実逃避』だそうです……」',
  'news.snippet.robot':
    '「……ステーションの学校の生徒たちが、教室の廃材から動くロボットを組み立てました。ロボットは早速、廃材について苦情を申し立てています……」',
  'news.snippet.plugs':
    '「……長年の協議の末、内縁と外縁の植民地が、電源プラグの形を統一することで合意しました。双方が勝利を宣言しています……」',
  'news.snippet.longestShift':
    '「……シリウスの居住区で働く技術者が、連続勤務の最長記録を72時間に更新しました。上司たちは、その方法と、そもそもの理由を調べています……」',
  'news.snippet.vacuumOde':
    '「……外縁植民地の詩人たちが、真空に捧げる決定版の頌歌を競作しています。初期の応募作は『中身がない』と評されています……」',
  'news.snippet.spaceSmell':
    '「……宇宙は、焦げたステーキと熱い金属の匂いがほのかにすることが、新たな研究で確認されました。早くもこれを『味』として売り出したステーションの食堂もあります……」',
  'news.snippet.chess':
    '「……イプシロン・エリダニのチェス決勝は、両者が盤の前で眠り込んだため、引き分けとなりました。運営は二人とも優勝とし、家に帰しました……」',
  'news.snippet.signOff':
    '「……最後に。今夜あなたがどの星系にいても、どこかで誰かがその星を見上げ、どんなところだろうと思いを巡らせています……」',
  'event.mining_strike.name': '鉱山ストライキ',
  'event.mining_strike.description': '労働者がスト中――鉱石とトリチウムが品薄',
  'event.medical_emergency.name': '医療危機',
  'event.medical_emergency.description': '感染症の流行で、医薬品が至急必要',
  'event.festival.name': '文化祭典',
  'event.festival.description': '祝祭で電子機器と穀物の需要が増加',
};
export default JA;
