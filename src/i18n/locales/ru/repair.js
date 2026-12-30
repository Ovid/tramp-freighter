/** @fileoverview Russian messages for the repair panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'repair.system.hull': 'Корпус',
  'repair.system.engine': 'Двигатель',
  'repair.system.lifeSupport': 'Жизнеобеспечение',
  'repair.panel.close': 'Закрыть панель ремонта',
  'repair.panel.title': 'Ремонт\u00a0— {system}',
  'repair.panel.errorTitle': 'Ремонт\u00a0— ошибка',
  'repair.panel.loadError':
    'Ошибка данных системы: не удалось открыть панель ремонта. Перезапустите игру.',
  'repair.panel.back': 'Назад на станцию',
  'repair.panel.repairFailed': 'Ремонт не удался: {reason}',
  'repair.panel.freeRepairCompleted': 'Бесплатный ремонт выполнен: {message}',
  'repair.panel.freeRepairFailed': 'Бесплатный ремонт не удался: {reason}',
  'repair.panel.patchApplied':
    'Экстренная починка сделана: {system}. +{days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.',
  'repair.panel.patchFailed': 'Экстренная починка не удалась: {reason}',
  'repair.panel.cannibalized': 'Починено деталями других систем: {system}.',
  'repair.panel.cannibalizeFailed': 'Разобрать на детали не удалось: {reason}',
  'repair.panel.shipCondition': 'Состояние корабля',
  'repair.panel.hullIntegrity': 'Целостность корпуса',
  'repair.panel.conditionLabel': '{label}:',
  'repair.panel.fullyRepaired': 'Ремонт не нужен',
  'repair.panel.repairFull': 'Полностью ({cost})',
  'repair.panel.repairAmount': '+{amount}\u00a0% ({cost})',
  'repair.panel.repairOptions': 'Варианты ремонта',
  'repair.panel.repairAll': 'Починить всё полностью ({cost})',
  'repair.panel.emergencyPatch': 'Экстренная починка',
  'repair.panel.emergencyWarning':
    'Ремонт подручными средствами до минимума, с которым можно лететь. Занимает {days, plural, one {# день} few {# дня} many {# дней} other {# дня}} на каждую систему.{passengers, select, yes { Задержка расстроит ваших пассажиров (плата будет ниже).} other {}}',
  'repair.panel.patchButton':
    'Экстренная починка: {system} (+{days, plural, one {# день} few {# дня} many {# дней} other {# дня}})',
  'repair.panel.cannibalizeHeading': 'Разобрать на детали',
  'repair.panel.cannibalizeWarning':
    'Пожертвуйте деталями других систем. Потери\u00a0— 50\u00a0% (расход в 1,5 раза больше).',
  'repair.panel.cannibalizeTarget':
    'Починить: {system} ({current}\u00a0% → {target}\u00a0%)',
  'repair.panel.cannibalizeNeed':
    'Нужно взять у других систем: {required}\u00a0%',
  'repair.panel.donor': '{system} ({condition}\u00a0%, макс. {max}\u00a0%)',
  'repair.panel.donorLabel': 'Взять детали: {system}',
  'repair.panel.cannibalizeButton': 'Разобрать ({allocated}/{required}\u00a0%)',
  'repair.panel.npcDiscountHeading': 'Скидка от NPC',
  'repair.panel.npcDiscount': 'Скидка на ремонт: {percent}. Её даёт {npc}.',
  'repair.panel.discountIncluded':
    'Скидка уже учтена во всех ценах на ремонт выше.',
  'repair.panel.freeRepair': 'Бесплатный ремонт',
  'repair.panel.tier.family': 'Уровень «Семья»: ',
  'repair.panel.tier.trusted': 'Уровень «Доверие»: ',
  'repair.panel.tierLimit': 'Ремонт до {percent}\u00a0% повреждений корпуса',
  'repair.panel.tierLimitPerVisit':
    'Ремонт до {percent}\u00a0% повреждений корпуса (один раз за визит)',
  'repair.panel.oncePerVisit': 'Только один раз за визит',
  'repair.panel.willRepair': 'Будет исправлено повреждений корпуса: {percent}',
  'repair.panel.noDamage': 'Корпус не повреждён',
  'repair.panel.getFreeRepair': 'Починить бесплатно',
  'repair.panel.requirementsHeading': 'Условия бесплатного ремонта',
  'repair.panel.requirementsNotMet': 'Условия не выполнены',
  'repair.panel.tierRequirements': 'Нужный уровень отношений:',
  'repair.panel.noNpcs': 'На этой станции никто не чинит бесплатно.',
};
export default RU;
