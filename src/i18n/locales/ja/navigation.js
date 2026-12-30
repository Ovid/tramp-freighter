/** @fileoverview Japanese messages for the starmap and system panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'navigation.starMap.label':
    '3Dスターマップ――矢印キーで回転、プラスとマイナスでズーム',
  'navigation.rotationSpeed.valueText':
    '{value, plural, =0 {オフ} other {毎秒#度}}',
  'navigation.cameraControls.github': 'GitHub',
  'navigation.cameraControls.achievements': '実績',
  'navigation.cameraControls.toggleSettings': '設定を開閉',
  'navigation.cameraControls.settings': '設定',
  'navigation.cameraControls.starRotation': '自動回転',
  'navigation.cameraControls.boundary': '宙域境界',
  'navigation.cameraControls.regions': '地域',
  'navigation.cameraControls.antimatter': '反物質',
  'navigation.cameraControls.jumpWarnings': 'ジャンプ警告',
  'navigation.cameraControls.stations3d': '3Dステーション（試験機能）',
  'navigation.stations3dCrashed':
    '3Dステーションの描画中にゲームが予期せず終了したため、3Dステーションをオフにしました。設定でもう一度オンにできます。',
  'navigation.cameraControls.findStar': '星を検索',
  'navigation.cameraControls.findStarSystem': '星系を検索',
  'navigation.cameraControls.zoomIn': '拡大',
  'navigation.cameraControls.zoomOut': '縮小',
  'navigation.cameraControls.instructions': '遊び方',
  'navigation.mobileToolbar.label': 'スターマップの操作',
  'navigation.mobileToolbar.zoomOut': '縮小',
  'navigation.mobileToolbar.zoomIn': '拡大',
  'navigation.mobileToolbar.findPlaceholder': '検索……',
  'navigation.mobileToolbar.findStar': '星を検索',
  'navigation.regionLegend.label': '地域',
  'navigation.regionLegend.untinted': '{region}（または所属なし）',
  'navigation.systemPanel.stars': '恒星：',
  'navigation.systemPanel.starEntry': '{name}：{type}、{kind}',
  'navigation.systemPanel.jumpFailed': 'ジャンプ失敗：{reason}',
  'navigation.systemPanel.jumpError': 'ジャンプ中に問題が発生しました。',
  'navigation.systemPanel.close': '{name}の画面を閉じる',
  'navigation.systemPanel.spectralClass': 'スペクトル型：',
  'navigation.systemPanel.spectralValue': '{type}（{kind}）',
  'navigation.systemPanel.wormholes': 'ワームホール：',
  'navigation.systemPanel.distanceFromSol': '太陽系からの距離：',
  'navigation.systemPanel.region.label': '地域：',
  'navigation.systemPanel.region':
    '{region}：{character}。地域割引：{cheap}。地域割増：{dear}。',
  'navigation.systemPanel.securityLevel': '治安：',
  'navigation.systemPanel.dangerZone':
    '{zone, select, safe {安全} contested {係争中} dangerous {危険} other {{zone}}}',
  'navigation.systemPanel.station': 'ステーション：',
  'navigation.systemPanel.stationAvailable': 'あり',
  'navigation.systemPanel.stationNone': 'なし',
  'navigation.systemPanel.network': '航路網：',
  'navigation.systemPanel.onNetwork': 'ワームホール網内',
  'navigation.systemPanel.offNetwork': 'ワームホール網外',
  'navigation.systemPanel.jumpDistance': 'ジャンプ距離：',
  'navigation.systemPanel.fuelCost': '消費燃料：',
  'navigation.systemPanel.jumpTime': '所要日数：',
  'navigation.systemPanel.customsChance': '税関検査：',
  'navigation.systemPanel.onArrival': '到着時：',
  'navigation.systemPanel.arrivalCondition':
    '{system}：{now, number}% → {after, number}%',
  'navigation.systemPanel.arrivalCritical':
    '{system}：{now, number}% → {after, number}%（危険）',
  'navigation.systemPanel.jump': 'この星系へジャンプ',
  'navigation.systemPanel.connections': 'ワームホール接続',
  'navigation.systemPanel.noConnections': 'ワームホール接続なし',
  'navigation.systemPanel.eventAt': '{system}：{event}',
};
export default JA;
