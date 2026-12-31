/** @fileoverview Russian messages for the danger panels. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'danger.label': '{label}:',
  'danger.signedPercent': '{value, number, ::+?}\u00a0%',
  'danger.threatLevel':
    '{level, select, weak {Слабая} moderate {Средняя} strong {Сильная} dangerous {Опасная} other {{level}}}',
  'danger.combat.title': 'Ход боя',
  'danger.combat.fleeFailedTitle':
    'МАНЁВР НЕ УДАЛСЯ\u00a0— ВЫ НЕ СМОГЛИ СКРЫТЬСЯ',
  'danger.combat.fleeFailedDamage':
    'Урон корпусу при попытке скрыться: {damage}. Бой продолжается\u00a0— решайте, как отбиваться.',
  'danger.combat.statusHeading': 'Обстановка',
  'danger.combat.threatLabel': 'Команда пиратов:',
  'danger.combat.statusDescription': 'Вы ведёте бой. Выбирайте тактику с умом.',
  'danger.combat.conditionHeading': 'Состояние корабля',
  'danger.combat.hullLabel': 'Целостность корпуса:',
  'danger.combat.hullReduced': 'Манёвренность снижена',
  'danger.combat.hullNormal': 'Всё в норме',
  'danger.combat.engineLabel': 'Состояние двигателя:',
  'danger.combat.engineReduced': 'Уклоняться труднее',
  'danger.combat.engineNormal': 'Доступна полная мощность',
  'danger.combat.fuelLabel': 'Запас топлива:',
  'danger.combat.fuelLow': 'Манёвры ограничены',
  'danger.combat.fuelNormal': 'Для боя хватит',
  'danger.combat.lifeSupportLabel': 'Жизнеобеспечение:',
  'danger.combat.lifeSupportLow': 'Действует аварийный режим',
  'danger.combat.lifeSupportNormal': 'Среда стабильна',
  'danger.combat.modifiersHeading': 'Что влияет на бой',
  'danger.combat.optionsHeading': 'Варианты действий в бою',
  'danger.combat.evasiveName': 'Манёвр уклонения',
  'danger.combat.evasiveType': 'Оборона',
  'danger.combat.evasiveDescription':
    'Положиться на манёвренность корабля и мощь двигателя, чтобы уйти из-под огня и скрыться.',
  'danger.combat.successLabel': 'Успех:',
  'danger.combat.failureLabel': 'Неудача:',
  'danger.combat.evasiveSuccess':
    'Вы выходите из боя, -{fuel} топлива, -{engine}\u00a0% к состоянию двигателя',
  'danger.combat.hullDamageOutcome': 'Корпус получает урон (-{damage}\u00a0%)',
  'danger.combat.returnFireName': 'Ответный огонь',
  'danger.combat.returnFireType': 'Нападение',
  'danger.combat.returnFireDescription':
    'Вступить с врагом в открытый бой, пустив в ход бортовое оружие.',
  'danger.combat.returnFireSuccess':
    'Враг отброшен, -{hull}\u00a0% к целостности корпуса, {rep} к репутации у преступников',
  'danger.combat.returnFireFailure':
    'Тяжёлый урон (-{hull}\u00a0% к целостности корпуса), вы теряете груз из трюма и {credits}',
  'danger.combat.returnFireFailureJobs':
    'Тяжёлый урон (-{hull}\u00a0% к целостности корпуса), вы теряете груз из трюма и {credits}; провалены заказы\u00a0— {jobs}',
  'danger.combat.dumpCargoName': 'Сбросить груз',
  'danger.combat.dumpCargoType': 'Жертва',
  'danger.combat.dumpCargoDescription':
    'Сбросить груз, чтобы отвлечь врага и уйти, пока он занят.',
  'danger.combat.successRateLabel': 'Вероятность успеха:',
  'danger.combat.cargoLostLabel': 'Потери:',
  'danger.combat.cargoLostValue': '{percent}\u00a0% груза, {fuel} топлива',
  'danger.combat.guaranteedLabel': 'Наверняка:',
  'danger.combat.dumpCargoOutcome':
    'Вы выходите из боя, теряете {percent}\u00a0% груза, корпус цел',
  'danger.combat.jobsFailedLabel': 'Провалены заказы:',
  'danger.combat.distressName': 'Сигнал бедствия',
  'danger.combat.distressType': 'Крайняя мера',
  'danger.combat.distressDescription':
    'Передать аварийный сигнал в надежде, что кто-нибудь придёт на выручку.',
  'danger.combat.distressSuccess':
    'Приходит подмога, вы выходите из боя, {rep} к репутации у властей',
  'danger.combat.distressFailure':
    'Никто не отвечает, корпус получает урон (-{damage}\u00a0%)',
  'danger.combat.baseRateLabel': 'Базовая вероятность успеха:',
  'danger.combat.finalRateLabel': 'Итоговая вероятность успеха:',
  'danger.warning.closeLabel': 'Закрыть предупреждение о прыжке',
  'danger.warning.title': 'Опасный прыжок',
  'danger.warning.shipHeading': 'Ваш корабль',
  'danger.warning.shipCritical':
    'Если по прибытии хоть одна из систем окажется на 0\u00a0%, корабль будет потерян.',
  'danger.warning.shipFatal': 'Ваш корабль не переживёт этот прыжок.',
  'danger.warning.destinationHeading': 'Место назначения',
  'danger.warning.securityLabel': 'Уровень безопасности:',
  'danger.warning.zoneName':
    '{zone, select, safe {Безопасная зона} contested {Спорная зона} dangerous {Опасная зона} other {Неизвестно}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {Центральные системы: сильные органы правопорядка, пиратов почти нет.} contested {Системы, где власть поделена: пираты встречаются, но патрули ходят регулярно.} dangerous {Пограничные системы: пиратов много, закон почти не действует.} other {Класс системы неизвестен.}}',
  'danger.warning.riskHeading': 'Оценка риска',
  'danger.warning.pirateLabel': 'Встреча с пиратами',
  'danger.warning.pirateDescription':
    'Вероятность нападения пиратов во время прыжка',
  'danger.warning.inspectionLabel': 'Таможенный досмотр',
  'danger.warning.inspectionDescription':
    'Вероятность таможенного досмотра по прибытии',
  'danger.warning.modifiersHeading': 'Что влияет на риск',
  'danger.warning.cargoFactor':
    'От стоимости груза зависит вероятность встречи с пиратами',
  'danger.warning.illegalCargoFactor':
    'Незаконный груз в заказах привлекает больше пиратов',
  'danger.warning.engineFactor':
    'Плохое состояние двигателя повышает риск встречи с пиратами',
  'danger.warning.shipFactor':
    'Ваш корабль снижает вероятность встречи с пиратами',
  'danger.warning.authorityGoodFactor':
    'Хорошая репутация у властей снижает риск встречи с пиратами и досмотра',
  'danger.warning.authorityPoorFactor':
    'Плохая репутация у властей повышает риск встречи с пиратами и досмотра',
  'danger.warning.outlawGoodFactor':
    'Репутация у преступников может отпугнуть часть пиратов',
  'danger.warning.outlawPoorFactor':
    'Плохая репутация у преступников делает пиратов агрессивнее',
  'danger.warning.restrictedHeading':
    'Подконтрольные товары в месте назначения',
  'danger.warning.restrictedGood':
    '{good}: при досмотре таможня может конфисковать этот товар',
  'danger.warning.recommendationsHeading': 'Советы по безопасности',
  'danger.warning.dangerousRec':
    'Опасная зона\u00a0— ожидается высокая активность пиратов',
  'danger.warning.conditionRec':
    'Убедитесь, что системы корабля в хорошем состоянии',
  'danger.warning.contestedRec':
    'Спорная зона\u00a0— умеренный риск нежелательных встреч',
  'danger.warning.cargoRec': 'Взвесьте, стоит ли груз такого риска',
  'danger.warning.routeRec':
    'Чтобы найти путь безопаснее, откройте «{routes}» и сравните доступные червоточины',
  'danger.warning.acceptRisk': 'Рискнуть и лететь',
  'danger.warning.proceed': 'Лететь',
  'danger.warning.cancel': 'Отменить прыжок',
  'danger.risk.destroys': 'Может погубить ваш корабль',
  'danger.risk.leadsToLoss': 'В случае неудачи вы можете не пережить этот бой',
  'danger.distress.passengersLabel': 'Пассажиры:',
  'danger.distress.lowerFare': 'Заплатят меньше',
  'danger.distress.ignoreLabel': 'Не отвечать на сигнал бедствия',
  'danger.distress.title': 'Сигнал бедствия',
  'danger.distress.signalHeading': 'Аварийный сигнал',
  'danger.distress.signalStrengthLabel': 'Уровень сигнала:',
  'danger.distress.severity':
    '{severity, select, routine {Обычный} moderate {Умеренный} urgent {Срочный} critical {Критический} other {Неизвестный}}',
  'danger.distress.typeLabel': 'Что случилось:',
  'danger.distress.callType':
    '{type, select, civilian_distress {Судно терпит бедствие} other {Неизвестно}}',
  'danger.distress.transmissionLabel': 'Сообщение:',
  'danger.distress.vesselTypeLabel': 'Тип судна:',
  'danger.distress.vesselType': 'Гражданский транспорт',
  'danger.distress.crewLabel': 'Предполагаемый экипаж:',
  'danger.distress.crew': '3–5 человек',
  'danger.distress.signalAgeLabel': 'С момента подачи сигнала:',
  'danger.distress.signalAge': '2,3 часа',
  'danger.distress.resourcesHeading': 'Ваши ресурсы',
  'danger.distress.fuelEnough': 'Для спасения хватит',
  'danger.distress.fuelShort': 'Топлива недостаточно',
  'danger.distress.lifeSupportEnough': 'Хватит и на чужой экипаж',
  'danger.distress.lifeSupportShort': 'Ресурс жизнеобеспечения ограничен',
  'danger.distress.creditsLabel': 'Кредиты:',
  'danger.distress.potentialReward': 'Возможная награда: {credits}',
  'danger.distress.karmaLabel': 'Текущая карма:',
  'danger.distress.karmaDescription':
    '{tier, select, saint {Вы славитесь героическими поступками} good {Вы известны тем, что помогаете другим} neutral {Ни доброй, ни дурной славы} selfish {О вас говорят, что вы думаете только о себе} other {Вас боятся за безжалостность и жестокость}}',
  'danger.distress.reputationHeading': 'Репутация',
  'danger.distress.civiliansLabel': 'Гражданские:',
  'danger.distress.outlawsLabel': 'Преступники:',
  'danger.distress.responseHeading': 'Ваш ответ',
  'danger.distress.respondName': 'Ответить на сигнал бедствия',
  'danger.distress.respondType': 'Героизм',
  'danger.distress.respondQuote':
    '«Слышим ваш сигнал бедствия, идём к вам. Держитесь, помощь уже в пути».',
  'danger.distress.resourceCostsHeading': 'Затраты:',
  'danger.distress.timeDelayLabel': 'Задержка:',
  'danger.distress.daysDelay':
    '+{days, plural, one {# день} few {# дня} many {# дней} other {# дня}}',
  'danger.distress.fuelCostLabel': 'Расход топлива:',
  'danger.distress.fuelCost': '-{fuel} топлива',
  'danger.distress.lifeSupportCostLabel': 'Нагрузка на жизнеобеспечение:',
  'danger.distress.percentCost': '-{value}\u00a0%',
  'danger.distress.rewardsHeading': 'Награда:',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'Карма:',
  'danger.distress.civilianRepLabel': 'Репутация у гражданских:',
  'danger.distress.outlawRepLabel': 'Репутация у преступников:',
  'danger.distress.ignoreName': 'Не отвечать',
  'danger.distress.ignoreType': 'Прагматизм',
  'danger.distress.ignoreQuote':
    '«Нам нельзя в это ввязываться. Идём прежним курсом».',
  'danger.distress.consequencesHeading': 'Последствия:',
  'danger.distress.benefitsHeading': 'Преимущества:',
  'danger.distress.resourcesLabel': 'Ресурсы:',
  'danger.distress.noCost': 'Без затрат',
  'danger.distress.timeLabel': 'Время:',
  'danger.distress.noDelay': 'Без задержки',
  'danger.distress.lootName': 'Обобрать судно',
  'danger.distress.lootType': 'Мародёрство',
  'danger.distress.lootQuote':
    '«Похоже, груз им больше не понадобится. Пусть хоть рейс окупится».',
  'danger.distress.moralCostsHeading': 'Цена для совести:',
  'danger.distress.materialGainsHeading': 'Добыча:',
  'danger.distress.salvageLabel': 'Подобранный груз:',
  'danger.distress.salvageParts':
    '{qty, plural, one {# запчасть} few {# запчасти} many {# запчастей} other {# запчасти}}',
  'danger.distress.salvageOnePart': '1 запчасть',
  'danger.distress.salvageNone': 'Ничего\u00a0— трюм полон',
  'danger.distress.lootWarning': '⚠ В секторе этого не забудут',
  'danger.inspection.title': 'Таможенный досмотр',
  'danger.inspection.statusHeading': 'Ход досмотра',
  'danger.inspection.typeLabel': 'Вид досмотра:',
  'danger.inspection.severity':
    '{severity, select, routine {Обычный} thorough {Тщательный} intensive {Усиленный} other {Неизвестный}}',
  'danger.inspection.description':
    'Таможенники проводят стандартный досмотр груза. От вас ждут содействия.',
  'danger.inspection.dialogue':
    '«Подготовьте грузовой манифест к досмотру. Обо всех подконтрольных товарах необходимо заявить».',
  'danger.inspection.manifestHeading': 'Грузовой манифест',
  'danger.inspection.declaredHeading': 'Заявленный груз',
  'danger.inspection.restricted': 'ПОДКОНТРОЛЬНО',
  'danger.inspection.legal': 'Разрешено',
  'danger.inspection.noCargo': 'Заявленного груза нет',
  'danger.inspection.hiddenLabel': 'Тайники:',
  'danger.inspection.concealedItems':
    '{count, plural, one {# спрятанный предмет} few {# спрятанных предмета} many {# спрятанных предметов} other {# спрятанного предмета}}',
  'danger.inspection.discoveryRiskLabel': 'Риск обнаружения:',
  'danger.inspection.restrictedItemsLabel': 'Подконтрольные товары:',
  'danger.inspection.securityLevel':
    '{level, select, maximum {Максимальный} high {Высокий} standard {Стандартный} minimal {Минимальный} other {Низкий}}',
  'danger.inspection.authorityStandingLabel': 'Репутация у властей:',
  'danger.inspection.optionsHeading': 'Варианты действий',
  'danger.inspection.cooperateName': 'Сотрудничать',
  'danger.inspection.cooperateType': 'Законопослушность',
  'danger.inspection.cooperateDescription':
    'Не препятствовать досмотру и честно заявить обо всём грузе.',
  'danger.inspection.outcomeLabel': 'Исход:',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {Всё по закону\u00a0— за подконтрольные товары грозит штраф} hidden {Всё по закону\u00a0— но спрятанный груз могут найти} other {Гарантированный успех}}',
  'danger.inspection.detectedLabel': 'Обнаружены подконтрольные товары:',
  'danger.inspection.hiddenDiscoveryLabel': 'Обнаружение спрятанного груза:',
  'danger.inspection.chance': 'вероятность {value}\u00a0%',
  'danger.inspection.baseResultLabel': 'В любом случае:',
  'danger.inspection.cooperateRep':
    '{rep} к репутации у властей за сотрудничество',
  'danger.inspection.restrictedGoodsLabel': 'Подконтрольные товары:',
  'danger.inspection.restrictedPenalty':
    'штраф {fine}{hasDebt, select, yes { ({debt} прибавится к долгу)} other {}}, {rep} к репутации у властей, товары конфискуют',
  'danger.inspection.hiddenFoundLabel': 'Если найдут спрятанный груз:',
  'danger.inspection.hiddenPenalty':
    'штраф {fine}{hasDebt, select, yes { ({debt} прибавится к долгу)} other {}}, {authorityRep} к репутации у властей, {outlawRep} к репутации у преступников, спрятанный груз конфискуют{hasJobs, select, yes {; провалены заказы\u00a0— {jobs}} other {}}',
  'danger.inspection.bribeName': 'Предложить взятку',
  'danger.inspection.bribeType': 'Подкуп',
  'danger.inspection.bribeDescription':
    'Предложить инспектору кредиты, чтобы избежать тщательного досмотра.',
  'danger.inspection.successChanceLabel': 'Вероятность успеха:',
  'danger.inspection.attemptCostLabel': 'Цена попытки:',
  'danger.inspection.bribeSuccess':
    'Досмотра не будет, вы платите {cost}, {rep} к репутации у властей',
  'danger.inspection.bribeFailure':
    'Вы платите {cost}, затем\u00a0— полный досмотр с теми же штрафами, конфискацией и потерей репутации, что и в варианте «Сотрудничать», {rep} к репутации у властей{hasDebt, select, yes { ({debt} прибавится к долгу)} other {}}',
  'danger.inspection.fleeName': 'Скрыться',
  'danger.inspection.fleeType': 'Бегство',
  'danger.inspection.fleeDescription':
    'Попытаться уйти от досмотра, покинув этот район.',
  'danger.inspection.immediateLabel': 'Сразу же:',
  'danger.inspection.fleeRep':
    '{rep} к репутации у властей за сопротивление досмотру',
  'danger.inspection.burnLabel': 'Экстренное ускорение:',
  'danger.inspection.fleeCost':
    '-{fuel} топлива, -{hull}\u00a0% к целостности корпуса',
  'danger.inspection.fleeSuccess': 'Досмотра не будет',
  'danger.inspection.fleeFailure':
    'Вы платите {fine}, затем\u00a0— полный досмотр с теми же штрафами, конфискацией и потерей репутации, что и в варианте «Сотрудничать»{hasDebt, select, yes { ({debt} прибавится к долгу)} other {}}',
  'danger.failure.title': 'Поломка',
  'danger.failure.systemHeading': 'Отказ системы',
  'danger.failure.typeLabel': 'Вид поломки:',
  'danger.failure.type':
    '{type, select, hull_breach {Пробоина в корпусе} engine_failure {Отказ двигателя} life_support {Авария жизнеобеспечения} other {Сбой системы}}',
  'danger.failure.severityLabel': 'Степень тяжести:',
  'danger.failure.severity':
    '{severity, select, minor {Незначительная} moderate {Средняя} serious {Серьёзная} critical {Критическая} emergency {Чрезвычайная} other {Неизвестная}}',
  'danger.failure.luckyDescription':
    'Везучий корабль. Неисправность проходит сама, не успев ничего повредить.',
  'danger.failure.description':
    '{type, select, hull_breach {В корпусе обнаружена пробоина. Прочность конструкции нарушена, трюм открыт в космос.} engine_failure {Критический отказ: главный двигатель вышел из строя. Пока его не починят, корабль не сдвинется с места.} life_support {Критический сбой жизнеобеспечения. Отказывают очистка воздуха и контроль среды.} other {Произошёл сбой неустановленной системы.}}',
  'danger.failure.alert':
    '{type, select, hull_breach {ТРЕВОГА: пробоина в корпусе. Аварийные переборки закрыты.} engine_failure {ТРЕВОГА: главный двигатель отключился. Корабль лишён хода.} life_support {ТРЕВОГА: жизнеобеспечение в критическом состоянии. Задействован аварийный запас кислорода.} other {ТРЕВОГА: обнаружен сбой системы.}}',
  'danger.failure.shipStatusHeading': 'Состояние корабля',
  'danger.failure.hullWeak': 'Конструкция ослаблена',
  'danger.failure.hullStable': 'Корпус в норме',
  'danger.failure.engineCritical': 'Двигатель в критическом состоянии',
  'danger.failure.engineOperational': 'Двигатель исправен',
  'danger.failure.lifeSupportFailing': 'Жизнеобеспечение отказывает',
  'danger.failure.lifeSupportStable': 'Среда стабильна',
  'danger.failure.creditsLabel': 'Доступно кредитов:',
  'danger.failure.optionsHeading': 'Варианты ремонта',
  'danger.failure.restartName': 'Аварийный перезапуск',
  'danger.failure.restartType': 'Быстрое решение',
  'danger.failure.restartDescription':
    'Попытаться перезапустить двигатель в аварийном режиме. Рискованно, зато быстро.',
  'danger.failure.engineWearLabel': 'Износ двигателя:',
  'danger.failure.restartSuccess':
    'Двигатель запущен, -{engine}\u00a0% к его состоянию',
  'danger.failure.repairFailed':
    'Корабль дрейфует, пока двигатель не заработает, задержка +{days, plural, one {# день} few {# дня} many {# дней} other {# дня}}{passengers, select, yes {, пассажиры заплатят меньше} other {}}, -{engine}\u00a0% к состоянию двигателя',
  'danger.failure.helpName': 'Вызвать помощь',
  'danger.failure.helpType': 'Ремонт у специалистов',
  'danger.failure.helpDescription':
    'Связаться с аварийной службой и вызвать ремонтную бригаду.',
  'danger.failure.serviceCostLabel': 'Стоимость услуг:',
  'danger.failure.helpOutcome':
    'Двигатель полностью отремонтирован, задержка +{days, plural, one {# день} few {# дня} many {# дней} other {# дня}}, -{credits}',
  'danger.failure.juryRigName': 'Ремонт подручными средствами',
  'danger.failure.juryRigType': 'Ремонт на месте',
  'danger.failure.juryRigDescription':
    'Попробовать залатать двигатель на живую нитку тем, что есть на борту.',
  'danger.failure.juryRigSuccess':
    'Двигатель работает, задержка +{days, plural, one {# день} few {# дня} many {# дней} other {# дня}}{passengers, select, yes {, пассажиры заплатят меньше} other {}}, -{engine}\u00a0% к состоянию двигателя',
  'danger.failure.breachName': 'Урон от пробоины',
  'danger.failure.breachType': 'Неизбежно',
  'danger.failure.breachDescription':
    'Пробоина сразу же повредила корпус, а содержимое трюма вынесло в космос.',
  'danger.failure.immediateEffectsLabel': 'Немедленные последствия:',
  'danger.failure.breachEffects':
    '-{hull}\u00a0% к целостности корпуса, груз из трюма унесло в космос',
  'danger.failure.recommendationLabel': 'Рекомендация:',
  'danger.failure.breachRecommendation':
    'Отремонтируйте корабль на ближайшей станции, пока не стало хуже',
  'danger.failure.lifeSupportName': 'Авария жизнеобеспечения',
  'danger.failure.lifeSupportType': 'Критическая угроза',
  'danger.failure.lifeSupportDescription':
    'Жизнеобеспечение отказывает. Включён аварийный режим.',
  'danger.failure.lifeSupportEffects': '-{lifeSupport}\u00a0% жизнеобеспечения',
  'danger.failure.actionRequiredLabel': 'Действуйте немедленно:',
  'danger.failure.lifeSupportAction':
    'Срочно летите на ближайшую станцию чинить жизнеобеспечение',
  'danger.failure.riskLabel': 'Риск:',
  'danger.failure.lifeSupportRisk':
    'Если продолжать полёт без ремонта, экипаж может погибнуть',
  'danger.failure.continue': 'Продолжить',
  'danger.failure.acknowledge': 'Принять к сведению',
  'danger.negotiation.cargoDemand': '{percent}\u00a0% груза',
  'danger.negotiation.cargoDescription':
    'Пираты требуют в качестве дани {percent}\u00a0% вашего груза.',
  'danger.negotiation.creditsDescription':
    'Товаров на продажу у вас слишком мало, поэтому пираты требуют кредиты.',
  'danger.negotiation.counterCargo':
    'Вы отдаёте только {percent}\u00a0% груза вместо {demand}\u00a0%',
  'danger.negotiation.counterCredits': 'Пираты требуют меньше ({credits})',
  'danger.negotiation.title': 'Переговоры',
  'danger.negotiation.situationHeading': 'Ситуация',
  'danger.negotiation.demandLabel': 'Требование пиратов:',
  'danger.negotiation.prompt':
    '«Может, договоримся на более… разумных условиях?»',
  'danger.negotiation.positionHeading': 'Ваше положение',
  'danger.negotiation.cargoValueLabel': 'Стоимость груза:',
  'danger.negotiation.outlawStandingLabel': 'Репутация у преступников:',
  'danger.negotiation.optionsHeading': 'Варианты ответа',
  'danger.negotiation.counterName': 'Встречное предложение',
  'danger.negotiation.counterType': 'Торг',
  'danger.negotiation.counterQuote':
    '«Слушайте, я понимаю, вам тоже надо на что-то жить, но цену вы заломили. Может, сойдёмся на чём-нибудь поскромнее?»',
  'danger.negotiation.sympathyChanceLabel': 'Вероятность сочувствия:',
  'danger.negotiation.requiresLabel': 'Нужно:',
  'danger.negotiation.medicineName': 'Сказать о лекарствах',
  'danger.negotiation.medicineType': 'Человечность',
  'danger.negotiation.medicineQuote':
    '«Стойте! Я везу лекарства гражданским в дальние системы. Если груз не дойдёт, погибнут люди».',
  'danger.negotiation.medicineRequirement': 'Лекарства в трюме',
  'danger.negotiation.medicineSuccess':
    'Пираты проникаются сочувствием и пропускают вас даром',
  'danger.negotiation.medicineFailure':
    'Пираты остаются непреклонны и требуют прежнюю дань',
  'danger.negotiation.acceptName': 'Принять требование',
  'danger.negotiation.acceptCargoQuote':
    '«Ладно, ваша взяла. Будет вам дань. Только дайте мне спокойно лететь по своим делам».',
  'danger.negotiation.acceptCreditsQuote':
    '«На борту нет ничего стоящего, но я могу заплатить кредитами…»',
  'danger.negotiation.varies': 'По-разному',
  'danger.negotiation.acceptOutcome':
    'Вы отдаёте {percent}\u00a0% груза, вас пропускают',
  'danger.negotiation.creditDemandLabel': 'Требуют кредитов:',
  'danger.negotiation.cantPayLabel': 'Если нечем платить:',
  'danger.negotiation.cantPayOutcome':
    'Пираты могут похитить пассажира или повредить корабль',
  'danger.outcome.closeLabel': 'Закрыть итоги встречи',
  'danger.outcome.title': 'Итоги встречи',
  'danger.outcome.resultHeading': 'Результат',
  'danger.outcome.encounterType':
    '{type, select, pirate {Встреча с пиратами} inspection {Таможенный досмотр} mechanical_failure {Поломка} distress_call {Сигнал бедствия} other {Встреча}}',
  'danger.outcome.success': 'Успех',
  'danger.outcome.failure': 'Неудача',
  'danger.outcome.choiceLabel': 'Ваш выбор:',
  'danger.outcome.choice':
    '{choice, select, accept_demand {Принять требование} acknowledge {Принять к сведению} bribe {Предложить взятку} call_for_help {Вызвать помощь} cooperate {Сотрудничать} counter_proposal {Встречное предложение} distress_call {Сигнал бедствия} dump_cargo {Сбросить груз} emergency_restart {Аварийный перезапуск} evasive {Манёвр уклонения} fight {Вступить в бой} flee {Скрыться} ignore {Не отвечать} jury_rig {Ремонт подручными средствами} loot {Обобрать судно} medicine_claim {Сказать о лекарствах} negotiate {Вступить в переговоры} respond {Ответить на сигнал} return_fire {Ответный огонь} surrender {Сдаться} other {Неизвестно}}',
  'danger.outcome.resolved': 'Всё закончилось.',
  'danger.outcome.consequencesHeading': 'Последствия',
  'danger.outcome.resourcesHeading': 'Корабль и ресурсы',
  'danger.outcome.resource':
    '{resource, select, hull {Целостность корпуса} engine {Состояние двигателя} fuel {Топливо} lifeSupport {Жизнеобеспечение} credits {Кредиты} debt {Прибавилось к долгу} cargo {Груз} days {Задержка} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, plural, one {# день} few {# дня} many {# дней} other {# дня}}',
  'danger.outcome.holdEmptied': 'Трюм опустошён',
  'danger.outcome.cargoChange': '-{percent}\u00a0% груза',
  'danger.outcome.fuelChange': '{change, number, ::+!} топлива',
  'danger.outcome.percentChange': '{change, number, ::+!}\u00a0%',
  'danger.outcome.moralHeading': 'Моральный облик',
  'danger.outcome.factionHeading': 'Отношения с фракциями',
  'danger.outcome.faction':
    '{faction, select, authorities {Власти} traders {Торговцы} outlaws {Преступники} civilians {Гражданские} other {{faction}}}',
  'danger.outcome.currentStandingLabel': 'Текущая репутация:',
  'danger.outcome.effectsHeading': 'Прочие последствия',
  'danger.outcome.close': 'Закрыть',
  'danger.pirate.title': 'Встреча с пиратами',
  'danger.pirate.threatHeading': 'Оценка угрозы',
  'danger.pirate.hullCause': 'Они заметили, что ваш корпус повреждён.',
  'danger.pirate.cargoDescription':
    'Пираты требуют в качестве дани {percent}\u00a0% вашего груза.',
  'danger.pirate.hullLabel': 'Корпус:',
  'danger.pirate.engineLabel': 'Двигатель:',
  'danger.pirate.fuelLabel': 'Топливо:',
  'danger.pirate.modifiersHeading': 'Что сейчас влияет на исход',
  'danger.pirate.optionsHeading': 'Варианты действий',
  'danger.pirate.fightName': 'Вступить в бой',
  'danger.pirate.fightType': 'Бой',
  'danger.pirate.fightDescription':
    'Дать пиратам открытый бой, пустив в ход бортовое оружие.',
  'danger.pirate.returnFireChanceLabel': 'Успех ответного огня:',
  'danger.pirate.fightSuccess':
    'Успех: лёгкий урон корпусу (-{hull}\u00a0%), пираты отброшены, {rep} к репутации у преступников',
  'danger.pirate.fightFailure':
    'Неудача: тяжёлый урон корпусу (-{hull}\u00a0%), вы теряете груз из трюма и {credits}',
  'danger.pirate.fleeDescription':
    'Попытаться уйти за счёт манёвров уклонения и мощи двигателя.',
  'danger.pirate.evasiveChanceLabel': 'Успех манёвра уклонения:',
  'danger.pirate.fleeSuccess':
    'Успех: вы благополучно уходите, -{fuel} топлива, -{engine}\u00a0% к состоянию двигателя',
  'danger.pirate.fleeFailure':
    'Неудача: урон корпусу (-{hull}\u00a0%), и бой продолжается',
  'danger.pirate.negotiateName': 'Вступить в переговоры',
  'danger.pirate.negotiateType': 'Диалог',
  'danger.pirate.negotiateDescription':
    'Попытаться уладить дело разговором и торгом.',
  'danger.pirate.counterChanceLabel': 'Встречное предложение:',
  'danger.pirate.medicineChanceLabel': 'Сочувствие из-за лекарств:',
  'danger.pirate.counterCargo':
    'Успех: дань меньше ({percent}\u00a0% груза вместо {demand}\u00a0%)',
  'danger.pirate.counterCredits': 'Успех: пираты требуют меньше ({credits})',
  'danger.pirate.failureLine': 'Неудача: {text}',
  'danger.pirate.doneTalking': 'Разговоры окончены.',
  'danger.pirate.surrenderName': 'Сдаться',
  'danger.pirate.surrenderCargoDescription':
    'Согласиться на требования пиратов и заплатить дань, чтобы вас пропустили.',
  'danger.pirate.surrenderCreditsDescription':
    'Товаров на продажу у вас слишком мало. Вместо них пираты потребуют кредиты.',
  'danger.pirate.surrenderOutcome':
    'Наверняка: вы отдаёте {percent}\u00a0% груза, вас пропускают',
  'danger.pirate.creditDemand': 'Требуют кредитов: {range}',
  'danger.pirate.cantPay':
    'Если нечем платить, пираты могут похитить пассажира или повредить корабль',
};
export default RU;
