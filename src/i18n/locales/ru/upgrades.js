/** @fileoverview Russian quirks and upgrades, and messages for the upgrades panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'quirk.sticky_seal.name': 'Залипающий люк',
  'quirk.sticky_seal.description':
    'Главный грузовой люк заедает. Каждый. Чёртов. Раз.',
  'quirk.sticky_seal.flavor': 'Вы уже знаете, куда именно надо пнуть.',
  'quirk.hot_thruster.name': 'Горячий ускоритель',
  'quirk.hot_thruster.description':
    'Левый ускоритель греется. Жжёт лишнее топливо, зато отзывчив.',
  'quirk.hot_thruster.flavor':
    'Инженеры говорят: «в пределах допуска». Едва-едва.',
  'quirk.sensitive_sensors.name': 'Чуткие датчики',
  'quirk.sensitive_sensors.description':
    'Датчики ловят всё подряд: обломки, аварийные маяки, что угодно.',
  'quirk.sensitive_sensors.flavor':
    'Вы научились отличать одно от другого. В основном.',
  'quirk.cramped_quarters.name': 'Тесная каюта',
  'quirk.cramped_quarters.description': 'Жилой отсек… уютный. Очень уютный.',
  'quirk.cramped_quarters.flavor': 'Хорошо хоть, делить его ни с кем не надо.',
  'quirk.lucky_ship.name': 'Везучий корабль',
  'quirk.lucky_ship.description':
    'Этот корабль не раз выкручивался вопреки всему.',
  'quirk.lucky_ship.flavor': 'Постучите по корпусу.',
  'quirk.fuel_sipper.name': 'Малый расход',
  'quirk.fuel_sipper.description':
    'Экономичный привод. Прежний хозяин был педантом.',
  'quirk.fuel_sipper.flavor':
    'Одна из немногих вещей, что работают лучше, чем по паспорту.',
  'quirk.leaky_seals.name': 'Негерметичные швы',
  'quirk.leaky_seals.description':
    'Швы корпуса не в порядке. Он понемногу изнашивается.',
  'quirk.leaky_seals.flavor': 'В трюме слышно, как свистит.',
  'quirk.smooth_talker.name': 'Корабль краснобая',
  'quirk.smooth_talker.description':
    'О прежнем хозяине ходила слава. Она пристаёт.',
  'quirk.smooth_talker.flavor': 'Этот корабль помнят. Обычно по-доброму.',
  'upgrade.extended_tank.name': 'Увеличенный бак',
  'upgrade.extended_tank.description':
    'Дополнительный бак для долгих рейсов без заправки.',
  'upgrade.extended_tank.tradeoff': 'Большой бак уязвимее для обстрела.',
  'upgrade.reinforced_hull.name': 'Усиленный корпус',
  'upgrade.reinforced_hull.description':
    'Дополнительная броня от износа и обстрела.',
  'upgrade.reinforced_hull.tradeoff': 'Броня занимает место в трюме.',
  'upgrade.efficient_drive.name': 'Экономичный привод',
  'upgrade.efficient_drive.description':
    'Настроенный привод, который тратит меньше топлива на прыжок.',
  'upgrade.efficient_drive.tradeoff':
    'Рассчитан на экономию, а не на скорость.',
  'upgrade.expanded_hold.name': 'Расширенный трюм',
  'upgrade.expanded_hold.description': 'Больше места для груза.',
  'upgrade.expanded_hold.tradeoff': 'Тяжёлый корабль хуже маневрирует.',
  'upgrade.smuggler_panels.name': 'Тайник контрабандиста',
  'upgrade.smuggler_panels.description':
    'Скрытое место, которое инспекторы могут и не заметить.',
  'upgrade.smuggler_panels.tradeoff':
    'Если найдут, репутация у властей упадёт.',
  'upgrade.advanced_sensors.name': 'Улучшенные датчики',
  'upgrade.advanced_sensors.description':
    'Датчики дальнего действия. Видно и надвигающиеся неприятности, и перемены на соседних рынках.',
  'upgrade.medical_bay.name': 'Медотсек',
  'upgrade.medical_bay.description': 'Жизнеобеспечение изнашивается медленнее.',
  'upgrade.medical_bay.tradeoff': 'Занимает место в трюме.',
  'upgrade.range_extender.name': 'Усилитель дальности',
  'upgrade.range_extender.description':
    'Прыжок в один конец к Дельте Павлина, за пределы сети червоточин.',
  'upgrade.range_extender.tradeoff': 'На один раз. Пути назад не будет.',
  'upgrades.panel.close': 'Закрыть панель улучшений',
  'upgrades.panel.title': 'Улучшения корабля\u00a0— {system}',
  'upgrades.panel.credits': 'Кредиты: ',
  'upgrades.panel.available': 'Доступные улучшения',
  'upgrades.panel.allInstalled': 'Все улучшения установлены',
  'upgrades.panel.installed': 'Установленные улучшения',
  'upgrades.panel.noneInstalled': 'Улучшений пока нет',
  'upgrades.panel.back': 'Назад на станцию',
  'upgrades.panel.effects': 'Эффект:',
  'upgrades.panel.tradeoff': 'Недостаток:',
  'upgrades.panel.purchase': 'Купить',
  'upgrades.panel.currentCredits': 'Сейчас кредитов:',
  'upgrades.panel.cost': 'Цена:',
  'upgrades.panel.afterPurchase': 'После покупки:',
  'upgrades.panel.permanent': '⚠ Улучшения ставятся навсегда, снять их нельзя',
  'upgrades.panel.confirm': 'Подтвердить покупку',
};
export default RU;
