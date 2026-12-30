/** @fileoverview Russian messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle':
    'Старый корабль, глубокий долг и небо, которое надо пересечь',
  'view.orbit': 'Звёздная карта',
  'view.station': 'Станция',
  'view.encounter': 'Встреча',
  'view.shipLost': 'Корабль потерян',
  'view.pavonisRun': 'Рейс к Павлину',
  'view.epilogue': 'Эпилог',
  'title.continueGame': 'Продолжить игру',
  'title.newGame': 'Новая игра',
  'title.version': 'v{version}',
  'title.loadError':
    'Не удалось загрузить сохранённую игру. Новая игра заменит её.',
  'title.loadError.corrupted':
    'Файл сохранения повреждён, прочитать его нельзя.',
  'title.loadError.incompatible':
    'Игра сохранена версией, которую эта прочитать не может.',
  'title.loadError.invalid':
    'В ней есть данные, которые эта версия игры не принимает.',
  'title.loadError.unreadable': 'При загрузке что-то пошло не так.',
  'title.loadError.copyKept':
    'Копия сохранения, которое не загрузилось, осталась. ',
  'title.loadError.download': 'Скачать сохранённую игру',
  'title.rejectedSave.discard': 'Удалить копию',
  'title.rejectedSave.confirmDiscard':
    'Копия будет удалена навсегда. Скачайте её, если она может ещё понадобиться.',
  'title.rejectedSave.discardConfirm': 'Удалить',
  'title.loadRepair.heading':
    'В сохранённой игре были повреждённые данные. При загрузке они исправлены.',
  'title.loadRepair.credits':
    'Не удалось прочитать ваши кредиты: их счёт обнулён.',
  'title.loadRepair.stats':
    'Часть общей статистики прочитать не удалось: она обнулена.',
  'title.loadRepair.quirks':
    'Удалена причуда корабля, которой эта версия игры не знает.',
  'title.loadRepair.upgrades':
    'Удалено улучшение, которого эта версия игры не знает.',
  'title.confirmNewGame.title': 'Новая игра',
  'title.confirmNewGame.message':
    'Новая игра сотрёт ваше сохранение. Продолжить?',
  'title.shipNaming.story':
    'Вы много лет возили грузы, и вы устали. Вам нужно одно: достаточно кредитов, чтобы уйти на покой в каком-нибудь тихом месте. Но корабль у вас старый, ваш долг Маркусу Коулу\u00a0— {debt}, и проценты капают.',
  'title.shipNaming.inputLabel': 'Название вашего корабля',
  'title.shipNaming.hint':
    'Необязательно, до {max, plural, one {# символа} few {# символов} many {# символов} other {# символа}}. Если оставить пустым, корабль будет называться {name}.',
  'gameMode.label': 'Режим',
  'gameMode.normal': 'Обычный',
  'gameMode.normal.hint':
    'Если вы потеряете корабль, вас спасут, но обойдётся это дорого.',
  'gameMode.hard': 'Сложный',
  'gameMode.hard.hint':
    'Если вы потеряете корабль, вы погибнете. Сохранение будет удалено.',
  'title.shipNaming.confirm': 'Подтвердить',
  'common.ok': 'ОК',
  'common.cancel': 'Отмена',
  'common.captain': 'Капитан',
  'nav.distance': '{distance, number, ::.0}\u00a0{unit}',
  'nav.distanceLy': '{distance, number, ::.0}\u00a0св.\u00a0г.',
  'nav.lightYears': 'светового года',
  'nav.lightYearsAbbr': 'св.\u00a0г.',
  'nav.connection.summary':
    '{distance, number, ::.0}\u00a0св.\u00a0г. • топливо: {fuel} • {days}',
  'nav.connection.details':
    '{distance, number, ::.0}\u00a0светового года, топливо: {fuel}, время: {days}',
  'common.percent': '{value, number}\u00a0%',
  'common.credits': '{amount, number}\u00a0₡',
  'common.creditRange': '{min, number}–{max, number}\u00a0₡',
  'common.days':
    '{count, plural, one {# день} few {# дня} many {# дней} other {# дня}}',
  'cargo.salvaged': 'Подобрано',
  'cargo.unknownOrigin': 'Неизвестно',
  'danger.distress.description':
    'Гражданское судно подаёт сигнал бедствия. У него отказали двигатели, нужна помощь.',
  'danger.combat.fleeFailed':
    'Манёвр уклонения не удался. Пираты попали по корпусу.',
};
export default RU;
