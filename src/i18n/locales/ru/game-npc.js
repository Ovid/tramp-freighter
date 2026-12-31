/**
 * @fileoverview Russian messages for jobs, quests, NPCs, debt, and negotiation.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'game.mission.maxActiveWithTanaka':
    'У вас уже максимум активных заказов (исследования Юки Танаки считаются за один).',
  'game.mission.maxActive': 'У вас уже максимум активных заказов.',
  'game.mission.alreadyActive': 'Этот заказ у вас уже активен.',
  'game.mission.notOnBoard': 'Этого заказа на доске больше нет.',
  'game.mission.noRoomForPassenger':
    'В трюме не хватает места для этого пассажира: нужно {need}, свободно {available}.',
  'game.mission.noRoomForCargo':
    'В трюме не хватает места для груза по заказу: нужно {need}, свободно {available}.',
  'game.mission.notAtPassengerDestination':
    'Вы не в пункте назначения пассажира.',
  'game.mission.unknownType': 'Неизвестный тип заказа.',
  'game.mission.notAtDestination': 'Вы не в пункте назначения заказа.',
  'game.mission.cargoMissing': 'Груза по заказу больше нет в трюме.',
  'game.mission.notEnoughCargo':
    'В трюме не хватает {good, select, grain {зерна} ore {руды} tritium {трития} parts {запчастей} medicine {лекарств} electronics {электроники} other {товара «{good}»}}.',
  'game.mission.notFound': 'Среди активных заказов такого нет.',
  'game.mission.notAbandonable': 'От этого заказа нельзя отказаться.',
  'game.mission.cole.cole_courier.offer':
    '{register, select, tu {«Небольшая посылка. Она отправится, куда я скажу, прибудет запечатанной, а ты никогда не задумаешься, что внутри».} other {«Небольшая посылка{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}. Она отправится, куда я скажу, прибудет запечатанной, а вы никогда не задумаетесь, что внутри».}}',
  'game.mission.cole.cole_passenger.offer':
    '«Моего друга нужно подвезти{register, select, tu {} other {{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}}}. Он любит тишину. Я тоже».',
  'game.mission.cole.cole_intimidation.offer':
    '{register, select, tu {«Везти ничего не нужно. Просто пристыкуйся там, где я скажу. Они поймут, кто тебя прислал».} other {«Везти ничего не нужно{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}. Просто пристыкуйтесь там, где я скажу. Они поймут, кто вас прислал».}}',
  'game.mission.cole.accept': 'Взять заказ.',
  'game.mission.cole.decline': 'Не в этот раз.',
  'game.mission.cole.declineCost':
    '+{heat} к вниманию Коула · −{rep} к репутации у Коула',
  'game.mission.cole.destination':
    'Пункт назначения: {system}. Срок: {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.',
  'game.mission.cole.mandatory': '«Это не просьба».',
  'game.quest.notFound': 'Квест не найден',
  'game.quest.alreadyComplete': 'Квест уже завершён',
  'game.quest.cannotAdvance': '{quest}: этап {stage} пока нельзя завершить',
  'game.quest.invalidStage': 'Недопустимый этап',
  'game.quest.rewardsClaimed': 'Награда уже получена',
  'game.quest.objectivesIncomplete': 'Цели не выполнены',
  'game.quest.notEligible': 'Условия не выполнены',
  'game.quest.tanaka.title': 'Танака: {stage}',
  'game.quest.tanaka.pavonisRun': 'Рейс к Павлину',
  'game.quest.tanaka.stageUnknown': 'Неизвестно',
  'game.quest.tanaka.talkTo': 'Поговорить с Танакой в системе {system}',
  'game.quest.tanaka.returnTo': 'Вернуться к Танаке в систему {system}',
  'game.quest.tanaka.jumps': 'Прыжки: {done}/{needed}',
  'game.quest.tanaka.samples': 'Образцы: {done}/{needed}',
  'game.quest.tanaka.deliverTo': 'Доставить в систему {system}',
  'game.quest.tanaka.repairEngine':
    'Отремонтировать двигатель до {value, number}\u00a0%',
  'game.quest.tanaka.repairHull':
    'Отремонтировать корпус до {value, number}\u00a0%',
  'game.quest.tanaka.payDebt': 'Погасить долг Коулу',
  'game.quest.tanaka.earn': 'Заработать {amount}',
  'game.quest.tanaka.raiseTrust': 'Поднять доверие Танаки до {value}',
  'game.debt.aboveMaxDraw': 'Сумма больше максимального займа',
  'game.debt.belowMinDraw': 'Сумма меньше минимального займа',
  'game.debt.invalidDraw': 'Недопустимая сумма займа',
  'game.debt.noDebt': 'Непогашенного долга нет',
  'game.debt.invalidPayment': 'Недопустимая сумма платежа',
  'game.debt.insufficientCredits': 'Недостаточно кредитов',
  'game.debt.cannotAffordFee': 'Не хватает кредитов на этот платёж и комиссию',
  'game.debt.noFavorPending': 'Сейчас никакой услуги от вас не ждут.',
  'game.debt.favorAtDestination':
    'Заказ Коула не может начинаться в собственном пункте назначения.',
  'game.broker.systemNotFound': 'Система не найдена',
  'game.broker.pricesCurrent': 'Цены по этой системе уже актуальны',
  'game.broker.cannotAffordRumor': 'Не хватает кредитов, чтобы купить слух',
  'game.broker.cannotAffordIntelligence':
    'Не хватает кредитов, чтобы купить сведения',
  'game.broker.rumor.tanaka':
    'В системе {system} есть инженер\u00a0— Танака. Работает над приводами, которые могли бы вывести корабли за пределы известных трасс. Правда, говорит не с каждым.',
  'game.broker.rumor.event':
    'Говорят, в системе {system} сейчас {event, select, mining_strike {волнения среди рабочих} medical_emergency {вспышка болезни} festival {празднества} other {необычная обстановка на рынке}}. Возможно, стоит заглянуть.',
  'game.broker.rumor.price':
    'Ходят слухи, что в системе {system} сейчас можно дёшево купить {good, select, grain {зерно} ore {руду} tritium {тритий} parts {запчасти} medicine {лекарства} electronics {электронику} other {товар «{good}»}}.',
  'game.broker.rumor.generic':
    'Рынки всё время меняются. Следите, не подвернётся ли что-нибудь выгодное.',
  'game.npc.tier.hostile': 'Враждебность',
  'game.npc.tier.cold': 'Холодность',
  'game.npc.tier.neutral': 'Нейтралитет',
  'game.npc.tier.warm': 'Симпатия',
  'game.npc.tier.friendly': 'Дружба',
  'game.npc.tier.trusted': 'Доверие',
  'game.npc.tier.family': 'Семья',
  'game.npc.requiresWarm':
    'Нужен уровень отношений «Симпатия» (сейчас: {tier})',
  'game.npc.requiresFriendly':
    'Нужен уровень отношений «Дружба» (сейчас: {tier})',
  'game.npc.requiresTrusted':
    'Нужен уровень отношений «Доверие» (сейчас: {tier})',
  'game.npc.noTips': 'У этого NPC нет советов',
  'game.npc.tipCooldown':
    'Следующий совет через {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}',
  'game.npc.notHere': '{name} сейчас не здесь',
  'game.npc.notMet': 'Вы ещё не встречались с этим NPC',
  'game.npc.storageFull': 'Хранилище заполнено',
  'game.npc.unknownFavor': 'Неизвестный тип услуги: {favor}',
  'game.npc.favorCooldown':
    'Вы недавно уже просили об услуге (подождите {days, plural, one {# день} few {# дня} many {# дней} other {# дня}})',
  'game.npc.loanOutstanding': 'Сначала нужно вернуть непогашенный заём',
  'game.npc.loanReceived': 'Получен срочный заём: {amount}',
  'game.npc.noLoan': 'Непогашенного займа нет',
  'game.npc.insufficientCredits': 'Недостаточно кредитов',
  'game.npc.loanRepaid': 'Заём погашен: {amount}',
  'game.npc.nothingSelected': 'Ничего не выбрано',
  'game.npc.invalidStack': 'Недопустимая партия груза',
  'game.npc.stackTwice': 'Партия груза выбрана дважды',
  'game.npc.badQuantity': 'Количество должно быть целым положительным числом',
  'game.npc.jobCargo': 'Груз по заказу нельзя сдать на хранение',
  'game.npc.notEnoughInStack': 'В партии нет такого количества',
  'game.npc.storageLeft':
    'В хранилище осталось места всего на {count, plural, one {# единицу} few {# единицы} many {# единиц} other {# единицы}}',
  'game.npc.stored':
    'Сдано на хранение: {count, plural, one {# единица} few {# единицы} many {# единиц} other {# единицы}}. Хранитель: {name}',
  'game.npc.noCargoSpace': 'Не хватает места в трюме',
  'game.npc.retrieved':
    'Забрано с хранения: {count, plural, one {# единица} few {# единицы} many {# единиц} other {# единицы}}. Хранитель: {name}',
  'game.negotiation.counterCargo':
    'Вам удалось сторговаться с пиратами на меньшую плату.',
  'game.negotiation.counterCredits': 'Вы сбили цену пиратов до {amount}.',
  'game.negotiation.counterFailed': 'Пиратам ваше предложение не по душе.',
  'game.negotiation.medicineLie':
    'Пираты обнаружили, что лекарств у вас нет. Обман раскрыт.',
  'game.negotiation.medicineSympathy':
    'Пираты прониклись тем, что вы везёте лекарства, и пропустили вас.',
  'game.negotiation.medicineThenDemand':
    'Пираты поверили, что вы везёте лекарства, но всё равно потребовали плату. {demand}',
  'game.negotiation.medicineDemand':
    'Пираты поверили, что вы везёте лекарства, но всё равно потребовали плату.',
  'game.negotiation.tributePaid':
    'Вы заплатили пиратам дань, которую они требовали, и благополучно продолжили путь.',
  'game.negotiation.creditDemand':
    'Ваш груз пиратам ни к чему. Вместо него они потребовали кредиты: {amount}.',
  'game.negotiation.passengerSeized':
    'Вам нечем было заплатить. Пираты забрали вашего пассажира: {name}.',
  'game.negotiation.shipDamaged':
    'Вам нечем было заплатить. Перед уходом пираты повредили {system, select, hull {корпус} engine {двигатель} lifeSupport {жизнеобеспечение} other {систему «{system}»}}.',
};
export default RU;
