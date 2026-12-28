/** @fileoverview Japanese NPC names, roles, stations, and tips. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'npc.nameWithRole': '{name}（{role}）',
  'npc.chen_barnards.name': 'ウェイ・チェン',
  'npc.chen_barnards.role': '港湾作業員',
  'npc.chen_barnards.station': '第7採掘ステーション',
  'npc.chen_barnards.tip.0': '重い荷は航行中にずれる。しっかり固定しな。',
  'npc.chen_barnards.tip.1':
    'ドッキング料はステーションごとに違う。太陽系とアルファ・ケンタウリは割高だ。',
  'npc.chen_barnards.tip.2':
    '貨物室に積みすぎる船長もいる。荒れた宙域じゃ命取りだ。',
  'npc.cole_sol.name': 'マーカス・コール',
  'npc.cole_sol.role': '高利貸し',
  'npc.cole_sol.station': '太陽系中央ステーション',
  'npc.cole_sol.tip.0':
    '{register, select, tu {借金は利息が利息を生む。返せるときに、早めに返すことだ。} other {借金は利息が利息を生みます。返せるときに、早めのご返済を。}}',
  'npc.cole_sol.tip.1':
    '{register, select, tu {信用は道具だ。賢く使え。すがるものではない。} other {信用は道具です。賢く使うもので、すがるものではありません。}}',
  'npc.cole_sol.tip.2':
    '{register, select, tu {借金を元手に、大きな取引をする交易商もいる。危険だが、効果はある。} other {借金を元手に、大きな取引をする交易商もいます。危険ですが、効果はあります。}}',
  'npc.okonkwo_ross154.name': 'オコンクォ神父',
  'npc.okonkwo_ross154.role': '礼拝堂付き司祭',
  'npc.okonkwo_ross154.station': 'ロス154医療ステーション',
  'npc.okonkwo_ross154.tip.0':
    '{register, select, tu {辺境のステーションは、思いのほか高く医薬品を買ってくれるよ。慈しみと商いは、必ずしも相反するものではないんだ。} other {辺境のステーションは、思いのほか高く医薬品を買ってくれます。慈しみと商いは、必ずしも相反するものではありません。}}',
  'npc.okonkwo_ross154.tip.1':
    '{register, select, tu {穀物は儲からないと見過ごす交易商は多い。だが、外縁の星系で飢えた鉱夫たちは、いくらであろうと買うものだよ。} other {穀物は儲からないと見過ごす交易商は多いものです。ですが、外縁の星系で飢えた鉱夫たちは、いくらであろうと買うでしょう。}}',
  'npc.okonkwo_ross154.tip.2':
    '{register, select, tu {どうしても規制品を運ばねばならないなら、覚えておきなさい。中核星系を離れれば、当局の目は緩くなる。} other {どうしても規制品を運ばねばならないなら、覚えておいてください。中核星系を離れれば、当局の目は緩くなります。}}',
  'npc.whisper_sirius.name': 'ウィスパー',
  'npc.whisper_sirius.role': '情報屋',
  'npc.whisper_sirius.station': 'シリウス取引所',
  'npc.whisper_sirius.tip.0':
    '{register, select, tu {今週、プロキオンが鉱石を高値で買っている。} other {今週、プロキオンが鉱石を高値で買っています。}}',
  'npc.whisper_sirius.tip.1':
    '{register, select, tu {タウ・セチは避けて。検査が300%増えている。} other {タウ・セチはお避けください。検査が300%増えています。}}',
  'npc.whisper_sirius.tip.2':
    '{register, select, tu {ロス154で電子機器を探している者がいる。大口の買い手よ。} other {ロス154で電子機器を探している者がいます。大口の買い手です。}}',
  'npc.vasquez_epsilon.name': 'バスケス船長',
  'npc.vasquez_epsilon.role': '引退した交易商',
  'npc.vasquez_epsilon.station': 'エリダニ・ハブ',
  'npc.vasquez_epsilon.tip.0':
    'バーナード星はいつでも鉱石を欲しがってる。採掘ステーションだからね。',
  'npc.vasquez_epsilon.tip.1':
    '医薬品は太陽系で買って、シリウスで売るといい。金持ちぞろいだからね。ただし税関には気をつけて。あそこじゃ規制品だ。',
  'npc.vasquez_epsilon.tip.2':
    '燃料代さえ出せるなら、プロキオン航路は儲かるよ。',
  'npc.kim_tau_ceti.name': 'サラ・キム博士',
  'npc.kim_tau_ceti.role': 'ステーション管理官',
  'npc.kim_tau_ceti.station': 'タウ・セチ・ステーション',
  'npc.kim_tau_ceti.tip.0':
    '{register, select, tu {当ステーションの税関は厳格よ。積荷目録は正確に記載しておいて。} other {当ステーションの税関は厳格です。積荷目録は正確に記載してください。}}',
  'npc.kim_tau_ceti.tip.1':
    '{register, select, tu {ロス154の医薬品価格は安定している。計画を立てやすいわ。} other {ロス154の医薬品価格は安定しています。計画を立てやすいでしょう。}}',
  'npc.kim_tau_ceti.tip.2':
    '{register, select, tu {長距離航路では燃費が重要よ。エンジンのアップグレードを勧めるわ。} other {長距離航路では燃費が重要です。エンジンのアップグレードをお勧めします。}}',
  'npc.rodriguez_procyon.name': '「ラスティ」ロドリゲス',
  'npc.rodriguez_procyon.role': '整備士',
  'npc.rodriguez_procyon.station': 'プロキオン・デポ',
  'npc.rodriguez_procyon.tip.0':
    '船体を50%より下げるなよ。そこから先は修理代が跳ね上がる。',
  'npc.rodriguez_procyon.tip.1':
    'エンジンの劣化を甘く見るな。整備費は取っておけ。',
  'npc.rodriguez_procyon.tip.2':
    '生命維持は命綱だ。あの修理だけは絶対に後回しにするな。',
  'npc.osman_luyten.name': 'ザラ・オスマン',
  'npc.osman_luyten.role': '交易商',
  'npc.osman_luyten.station': 'ルイテン前哨基地',
  'npc.osman_luyten.tip.0':
    '採掘ステーションで安く仕入れて、金持ちの星系で高く売る。基本だよ。',
  'npc.osman_luyten.tip.1':
    '元手さえあれば、利幅は電子機器が一番。ただし、どこでも合法ってわけじゃないよ。',
  'npc.osman_luyten.tip.2':
    '経済イベントは要チェック。相場がガラッと動くからね。',
  'npc.kowalski_alpha_centauri.name': 'コワルスキー所長',
  'npc.kowalski_alpha_centauri.role': 'ステーション所長',
  'npc.kowalski_alpha_centauri.station': 'ケンタウリ・ステーション',
  'npc.kowalski_alpha_centauri.tip.0':
    '{register, select, tu {アルファ・ケンタウリは交通の要だ。たいていの品は売り買いできる。} other {アルファ・ケンタウリは交通の要です。たいていの品は売り買いできます。}}',
  'npc.kowalski_alpha_centauri.tip.1':
    '{register, select, tu {船の出入りが多い。値段は他所に負けん。} other {船の出入りが多いところです。値段は他所に負けません。}}',
  'npc.kowalski_alpha_centauri.tip.2':
    '{register, select, tu {船はきちんと整備しておけ。ここには基準がある。} other {船はきちんと整備しておくことです。ここには基準があります。}}',
  'npc.liu_wolf359.name': '「ラッキー」リウ',
  'npc.liu_wolf359.role': 'ギャンブラー',
  'npc.liu_wolf359.station': 'ウォルフ359ステーション',
  'npc.liu_wolf359.tip.0':
    '時には賭けに出なきゃな。リスクがでかけりゃ、見返りもでかい。',
  'npc.liu_wolf359.tip.1': '大勝負の貨物輸送があるって聞いたぜ。興味あるか？',
  'npc.liu_wolf359.tip.2':
    'いつも安全策じゃつまらねえ。運は度胸のあるやつに味方するのさ。',
  'npc.tanaka_barnards.name': '田中ユキ',
  'npc.tanaka_barnards.role': 'エンジニア',
  'npc.tanaka_barnards.station': '第7採掘ステーション',
  'npc.tanaka_barnards.tip.0':
    '{register, select, tu {船体の耐久度が高いほど、ドライブの効率は上がる。損傷した船は、構造抵抗を補うために燃料を無駄にするの。} other {船体の耐久度が高いほど、ドライブの効率は上がります。損傷した船は、構造抵抗を補うために燃料を浪費します。}}',
  'npc.tanaka_barnards.tip.1':
    '{register, select, tu {ワームホール網には規則性がある。船の少ない航路は海賊も少ない。その代わり、助けも来にくいわ。} other {ワームホール網には規則性があります。船の少ない航路は海賊も少ない。その代わり、助けも来にくくなります。}}',
  'npc.tanaka_barnards.tip.2':
    '{register, select, tu {部品は、製造元の中核星系では安い。遠くへ行くほど高くなるわ。} other {部品は、製造元の中核星系では安価です。遠くへ行くほど高くなります。}}',
  'npc.yumi_delta_pavonis.name': '田中ユミ',
  'npc.yumi_delta_pavonis.role': '植民地長官',
  'npc.yumi_delta_pavonis.station': 'デルタ・パヴォニス植民地',
  'npc.yumi_delta_pavonis.tip.0':
    'スタッフロール、もう流れたでしょ。ここにはほんとに何も残ってないよ。',
};
export default JA;
