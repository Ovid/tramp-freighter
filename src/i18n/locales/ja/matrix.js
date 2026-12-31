/** @fileoverview Japanese messages for the code viewer. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'matrix.open': 'マトリックスに入る',
  'matrix.back': 'ゲームに戻る',
  'matrix.up': '上へ',
  'matrix.loading': 'コードを読み込み中……',
  'matrix.failed':
    'コードビューアーをダウンロードできませんでした。接続を確認し、ゲームに戻ってから開き直してください。それでも失敗する場合は、ページを再読み込みしてください。ゲームは保存されています。',
  'matrix.trail.label': '現在地',
  'matrix.trail.top': 'コード',
  'matrix.trail.source': 'ソース',
  'matrix.region.encounters.name': '遭遇',
  'matrix.region.people.name': '人々と物語',
  'matrix.region.travel.name': 'スターマップと移動',
  'matrix.region.trade.name': '交易と船',
  'matrix.region.language.name': '言語とサウンド',
  'matrix.region.state.name': 'ゲームの状態とセーブ',
  'matrix.region.rules.name': 'ルールとツール',
  'matrix.region.screens.name': '画面と操作',
  'matrix.top.heading': 'このゲーム自身のコード',
  'matrix.top.intro':
    '今遊んでいるゲームの裏側にあるコードです。星のひとつひとつがファイルで、長いファイルほど大きな星になります。領域を選ぶとファイルが表示され、ファイルを選ぶと、その役割、依存先、そしてどれだけきちんとテストされているかが分かります。あるいは、どれだけされていないかが。',
  'matrix.top.beams':
    '光の筋はワームホールではありません。どの領域が互いに依存しているかを示し、太いほどファイル間のつながりが多くなります。',
  'matrix.top.source':
    'これらはプロジェクト自身の数字ですから、鵜呑みにする必要はありません。このバージョンのビルド時に計測したものです。コードのコピーで「make cover」を実行すれば、カバレッジもテスト結果も自分で確かめられます。',
  'matrix.figures': '数値',
  'matrix.figure.files': 'コードファイル',
  'matrix.figure.testFiles': 'テストファイル',
  'matrix.figure.coverage': 'ステートメントカバレッジ',
  'matrix.figure.decisions': '記録された設計判断',
  'matrix.figure.untested': 'テストが直接読み込まないファイル',
  'matrix.figure.untestedNote':
    'テストされていないという意味ではありません。多くは、それを使うファイルを通じてテストされています。',
  'matrix.figure.lines': '行数',
  'matrix.figure.notMeasured': '未計測',
  'matrix.figure.notMeasuredBuild': 'このビルドでは未計測',
  'matrix.figure.unmeasured':
    '{count, plural, other {#個のファイルは計測されておらず、集計に含まれていません。}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, other {#行}}',
  'matrix.fileCount': '{count, plural, other {#ファイル}}',
  'matrix.linkCount': '{count, plural, other {リンク#件}}',
  'matrix.weak.leastCovered': 'カバレッジの低いファイル',
  'matrix.weak.notMeasured':
    'このビルドではカバレッジを計測していないため、正直に見せられるものがありません。',
  'matrix.weak.largest': '大きいファイル',
  'matrix.regions': '領域',
  'matrix.decisions': '設計判断',
  'matrix.issues': '既知の問題',
  'matrix.issues.backlog': 'メインのバックログ',
  'matrix.issues.reviews': 'コードレビューで残った指摘',
  'matrix.issues.reviewsNote':
    '誰も確認していません。間違っているものや、もう古いものもあるかもしれません。',
  'matrix.region.files': 'ファイル',
  'matrix.region.links': 'つながりのある領域',
  'matrix.region.noLinks': '他の領域はありません。',
  'matrix.file.uses': 'これが使うファイル',
  'matrix.file.usedBy': 'これを使うファイル',
  'matrix.file.noLinks': 'このマップ上のファイルはありません。',
  'matrix.file.tests': 'これを読み込むテスト',
  'matrix.file.noTests':
    'このファイルを直接読み込むテストはありません。ただし、これを使うファイルを通じてテストされることもあるため、テストされていないとは限りません。',
  'matrix.region.encounters.about':
    '海賊、税関検査、故障、救難信号。いつ起こるか、何ができるか、どんな代償を払うかを決めるコードです。',
  'matrix.region.people.about':
    '出会う人々と、その言葉や申し出、そして引き受ける依頼。ゲームを貫く物語もここにあります。',
  'matrix.region.travel.about':
    '恒星、その間を結ぶワームホール、3Dマップ、そしてジャンプしたときに起こること。',
  'matrix.region.trade.about':
    '売り買い、貨物、そして返済中のあの借金。燃料、修理、アップグレードといった船のこともここにあります。',
  'matrix.region.language.about':
    'ゲームが英語、フランス語、ドイツ語、スペイン語、ポルトガル語、インドネシア語、中国語、ロシア語、日本語を話せるのは、このコードのおかげです。音もすべてここで作られています。',
  'matrix.region.state.about':
    'ゲームがプレイヤーについて覚えていることすべてと、それを保存し、読み込み、問題が起きたときに修復するコードです。',
  'matrix.region.rules.about':
    '暦や、まったく同じ結果を再現できる乱数など、ゲームの他の部分を支える小さなツールとルールです。',
  'matrix.region.screens.about':
    'タイトル画面、各種の画面とボタン、そして今どの画面を表示すべきかを決めるコードです。',
  'matrix.source.open': 'ソースを読む',
  'matrix.source.loading': 'ファイルを読み込み中……',
  'matrix.source.failed':
    'このファイルをダウンロードできませんでした。接続を確認し、上へ戻ってから開き直してください。それでも失敗する場合は、ページを再読み込みしてください。ゲームは保存されています。',
  'matrix.source.width': 'ソースの表示幅',
  'matrix.sphere.failed':
    'このブラウザーでは3D表示を描画できません。内容はすべて、ここの文章でも読めます。',
};
export default JA;
