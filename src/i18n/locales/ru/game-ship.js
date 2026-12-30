/**
 * @fileoverview Russian messages for trading, ship, repair, and navigation results.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'game.trade.invalidQuantity':
    'Количество должно быть целым положительным числом',
  'game.trade.noMarketPrice': 'У этого товара нет рыночной цены',
  'game.trade.insufficientCredits': 'Недостаточно кредитов',
  'game.trade.noCargoSpace': 'Не хватает места в трюме',
  'game.trade.invalidStack': 'Недопустимая партия груза',
  'game.trade.jobCargo': 'Груз по заказу нельзя продать',
  'game.trade.notEnoughInStack': 'В партии нет такого количества',
  'game.trade.noFence': 'Здесь ни один скупщик этого не возьмёт',
  'game.ship.refuel.notPositive': 'Объём заправки должен быть больше нуля',
  'game.ship.refuel.beyondCapacity':
    'Нельзя заправить больше, чем вмещает бак ({max})',
  'game.ship.refuel.insufficientCredits': 'Не хватает кредитов на заправку',
  'game.ship.repair.invalidSystem': 'Недопустимый тип системы',
  'game.ship.repair.notPositive': 'Объём ремонта должен быть больше нуля',
  'game.ship.repair.atMax': 'Система уже в идеальном состоянии',
  'game.ship.repair.insufficientCredits': 'Не хватает кредитов на ремонт',
  'game.ship.repair.exceedsMax': 'Ремонт превысил бы максимальное состояние',
  'game.ship.repair.allAtMax': 'Все системы уже в идеальном состоянии',
  'game.ship.repair.insufficientCreditsAll':
    'Не хватает кредитов на полный ремонт',
  'game.ship.repair.notCritical':
    '{system, select, hull {Корпус} engine {Двигатель} other {Жизнеобеспечение}}: критических повреждений нет',
  'game.ship.repair.canAffordStandard':
    'Вам хватает кредитов на обычный ремонт',
  'game.ship.repair.donateOnce':
    'Каждую систему можно использовать как донора только один раз',
  'game.ship.repair.invalidDonor': 'Недопустимый тип системы-донора',
  'game.ship.repair.donateToItself':
    '{system, select, hull {Корпус} engine {Двигатель} other {Жизнеобеспечение}}: система не может быть донором для самой себя',
  'game.ship.repair.donationNotPositive':
    'Отдаваемый объём должен быть больше нуля',
  'game.ship.repair.donorCritical':
    '{system, select, hull {Корпус} engine {Двигатель} other {Жизнеобеспечение}}: критические повреждения, донором быть не может',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {Корпус} engine {Двигатель} other {Жизнеобеспечение}}: состояние упало бы ниже безопасного минимума',
  'game.ship.repair.donationShort':
    'Отдано слишком мало ({donated})\u00a0— нужно не меньше {required}',
  'game.ship.repair.requiresTrusted':
    'Нужен уровень отношений «Доверие» (сейчас: {tier})',
  'game.ship.repair.freeUsed':
    'Бесплатный ремонт за этот визит уже использован',
  'game.ship.repair.invalidHullPercent':
    'Недопустимый процент повреждения корпуса',
  'game.ship.repair.noHullDamage': 'Корпус не нуждается в ремонте',
  'game.ship.repair.freeRepaired':
    'Устранено повреждений корпуса: {percent}\u00a0%',
  'game.ship.quirk.unknown': 'Неизвестная причуда',
  'game.ship.quirk.alreadyInstalled': 'Эта причуда у корабля уже есть',
  'game.ship.quirk.notInstalled': 'У корабля нет этой причуды',
  'game.ship.upgrade.unknown': 'Неизвестное улучшение',
  'game.ship.upgrade.alreadyInstalled': 'Улучшение уже установлено',
  'game.ship.upgrade.notInstalled': 'Улучшение не установлено',
  'game.ship.upgrade.installed': 'Уже установлено',
  'game.ship.warning.hull': 'Риск потерять груз во время прыжка',
  'game.ship.warning.engine':
    'Риск сбоя при прыжке\u00a0— рекомендуется немедленный ремонт',
  'game.ship.warning.lifeSupport':
    'Критическое состояние\u00a0— нужен срочный ремонт',
  'game.ship.cargo.notEnoughInCargo': 'В трюме нет такого количества',
  'game.ship.cargo.noHiddenSpace': 'Не хватает места в тайнике',
  'game.ship.cargo.notEnoughInHidden': 'В тайнике нет такого количества',
  'game.ship.cargo.noRegularSpace': 'Не хватает места в обычном трюме',
  'game.ship.cargo.abandonMission': 'Вместо этого откажитесь от заказа',
  'game.nav.alreadyJumping': 'Прыжок уже идёт',
  'game.nav.shipLost': 'Ваш корабль потерян',
  'game.unexpectedError':
    'Что-то пошло не так. Если игра ведёт себя странно, перезагрузите страницу.',
  'game.nav.encounterBeforeJump': 'Прежде чем прыгать, завершите встречу',
  'game.nav.encounterBeforeDock': 'Прежде чем стыковаться, завершите встречу',
  'game.nav.notDocked': 'Сначала пристыкуйтесь к станции',
  'game.nav.noStation': 'Здесь нет станции',
  'game.nav.noConnection':
    'С этой системой нет связи через червоточину. Сначала прыгните в соседнюю с ней систему.',
  'game.nav.invalidSystem': 'Недопустимый идентификатор системы',
  'game.nav.insufficientFuel':
    'Не хватает топлива для этого прыжка. Заправьтесь на станции.',
  'game.nav.starKind':
    '{kind, select, mainSequence {звезда главной последовательности} redDwarf {красный карлик} whiteDwarf {белый карлик} brownDwarf {коричневый карлик} other {звезда}}',
  'game.ship.failure.notAChoice': 'Здесь нет варианта «{choice}»',
  'game.ship.failure.luckDidNotUndo': 'Удача не отменила эту поломку',
  'game.ship.failure.callForHelpCredits':
    'Не хватает кредитов, чтобы вызвать помощь',
  'game.ship.failure.hullBreach':
    'Пробоина в корпусе! Аварийные переборки закрылись, но содержимое трюма выбросило в космос.',
  'game.ship.failure.restartSuccess':
    'Аварийный перезапуск удался! Двигатель снова работает, но его состояние ухудшилось.',
  'game.ship.failure.restartFailed':
    'Аварийный перезапуск не удался. Вы дрейфовали {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}, прежде чем двигатель снова заработал, причём в худшем состоянии.',
  'game.ship.failure.callForHelp':
    'Прибыл спасательный буксир, и ваш двигатель отремонтировали. С вас взяли плату за услуги, и вы потеряли время.',
  'game.ship.failure.juryRigSuccess':
    'Ремонт подручными средствами удался! Двигатель, починенный на живую нитку, снова работает.',
  'game.ship.failure.juryRigFailed':
    'Ремонт подручными средствами не удался. Чтобы снова запустить двигатель, понадобилось время ({days, plural, one {# день} few {# дня} many {# дней} other {# дня}}), и теперь он в худшем состоянии.',
  'game.ship.failure.lifeSupport':
    'Авария жизнеобеспечения! Включились резервные системы, но общее состояние ухудшилось.',
  'game.ship.effect.fuelConsumption':
    'Расход топлива: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.hullDegradation':
    'Износ корпуса: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.lifeSupportDrain':
    'Износ жизнеобеспечения: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.npcRepGain':
    'Прирост репутации: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.fuelCapacity':
    'Ёмкость бака: {value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    'Вместимость трюма: {value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    'Вместимость тайника: {value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility':
    'Видны экономические события в связанных системах',
  'game.ship.effect.evasiveChance':
    'Шанс уйти от пиратов или таможни: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.distressChance':
    'Вероятность сигнала бедствия: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.combatHullDamage':
    'Повреждения корпуса в бою: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.luckyNegate':
    'Шанс отменить неудачный бросок в бою или поломку: {value, number, ::sign-except-zero}\u00a0%, с поправкой на карму',
  'game.ship.effect.pirateEncounterChance':
    'Вероятность встречи с пиратами: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.salvageChance':
    'Вероятность находки: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.hiddenCargoDiscovery':
    'Вероятность обнаружения тайника: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.dumpCargoFuel':
    'Расход топлива при сбросе груза: {value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title} ({costs})',
  'game.ship.failedJob.factionRep':
    '{change, number, ::sign-except-zero} к репутации {faction, select, authorities {у властей} traders {у торговцев} outlaws {у преступников} civilians {у гражданских} other {({faction})}}',
  'game.ship.failedJob.coleRep':
    '{change, number, ::sign-except-zero} к репутации у Коула',
  'game.ship.failedJob.heat':
    '{change, number, ::sign-except-zero} к вниманию Коула',
  'game.ship.eventTimeLeft':
    '{days, plural, =0 {Последний день} one {Остался # день} few {Осталось # дня} many {Осталось # дней} other {Осталось # дня}}',
  'game.ship.date': '{day}.{month}.{year}',
};
export default RU;
