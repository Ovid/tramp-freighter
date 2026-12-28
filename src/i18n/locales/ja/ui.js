/** @fileoverview Japanese messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': '古びた船、重い借金、そして渡るべき星の海',
  'view.orbit': 'スターマップ',
  'view.station': 'ステーション',
  'view.encounter': '遭遇',
  'view.shipLost': '船の喪失',
  'view.pavonisRun': 'パヴォニスへの航海',
  'view.epilogue': 'エピローグ',
  'title.continueGame': '続きから',
  'title.newGame': '新しいゲーム',
  'title.version': 'v{version}',
  'title.loadError':
    'セーブデータを読み込めませんでした。新しいゲームを始めると上書きされます。',
  'title.loadError.corrupted': 'セーブデータが破損していて読み込めません。',
  'title.loadError.incompatible':
    'このバージョンでは読み込めないバージョンで保存されています。',
  'title.loadError.invalid':
    'このバージョンでは使えないデータが含まれています。',
  'title.loadError.unreadable': '読み込み中に問題が発生しました。',
  'title.loadError.copyKept':
    '読み込めなかったセーブデータのコピーを保管してあります。',
  'title.loadError.download': 'セーブデータをダウンロード',
  'title.rejectedSave.discard': 'コピーを破棄',
  'title.rejectedSave.confirmDiscard':
    'コピーは完全に削除されます。後で必要になりそうなら、先にダウンロードしてください。',
  'title.rejectedSave.discardConfirm': '破棄',
  'title.loadRepair.heading':
    'セーブデータに破損があったため、読み込み時に修復しました。',
  'title.loadRepair.credits':
    'クレジットを読み取れなかったため、0に戻しました。',
  'title.loadRepair.stats':
    '累計統計の一部を読み取れなかったため、0に戻しました。',
  'title.loadRepair.quirks': 'このバージョンにない船の癖を削除しました。',
  'title.loadRepair.upgrades':
    'このバージョンにないアップグレードを削除しました。',
  'title.confirmNewGame.title': '新しいゲームを始める',
  'title.confirmNewGame.message':
    '新しいゲームを始めると、今のセーブデータは上書きされます。続けますか？',
  'title.shipNaming.story':
    '長年貨物を運んできて、もう疲れました。望みはただ、どこか静かな場所で引退できるだけのクレジット。けれど船は古く、マーカス・コールには{debt}の借金があり、利息は今も膨らみ続けています。',
  'title.shipNaming.inputLabel': '船の名前',
  'title.shipNaming.hint':
    '省略可、{max, number}文字まで。空欄なら「{name}」になります。',
  'gameMode.label': 'モード',
  'gameMode.normal': 'ノーマル',
  'gameMode.normal.hint':
    '船を失っても救助されますが、大きな代償を払うことになります。',
  'gameMode.hard': 'ハード',
  'gameMode.hard.hint': '船を失うと死亡し、セーブデータは削除されます。',
  'title.shipNaming.confirm': '決定',
  'common.ok': 'OK',
  'common.cancel': 'キャンセル',
  'common.captain': '船長',
  'nav.distance': '{distance, number, ::.0}{unit}',
  'nav.distanceLy': '{distance, number, ::.0}光年',
  'nav.lightYears': '光年',
  'nav.lightYearsAbbr': '光年',
  'nav.connection.summary':
    '{distance, number, ::.0}光年 • 燃料{fuel} • {days}',
  'nav.connection.details': '{distance, number, ::.0}光年、燃料{fuel}、{days}',
  'common.percent': '{value, number}%',
  'common.credits': '₡{amount, number}',
  'common.creditRange': '₡{min, number}～₡{max, number}',
  'common.days': '{count, plural, other {#日}}',
  'cargo.salvaged': '回収品',
  'cargo.unknownOrigin': '不明',
  'danger.distress.description':
    '民間船が救難信号を発信しています。エンジンが故障し、助けを求めています。',
  'danger.combat.fleeFailed':
    '回避機動は失敗しました。海賊の攻撃が船体に命中しました。',
};
export default JA;
