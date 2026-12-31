/** @fileoverview Russian messages for the app shell. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view}\u00a0— Tramp Freighter Blues',
  'app.loading': 'Загрузка игры…',
  'app.skipToMain': 'Перейти к основному содержанию',
  'app.hudLabel': 'Приборная панель',
  'app.devAdminLabel': 'Панель разработчика',
  'app.otherTab.title': 'Игра открыта в другой вкладке',
  'app.otherTab.reload': 'Перезагрузить',
  'app.boot.title': 'Не удалось загрузить игру',
  'app.boot.message':
    'При запуске игры произошла ошибка. Попробуйте ещё раз; если не поможет, сообщите об ошибке, указанной ниже.',
  'app.boot.errorLabel': 'Ошибка: ',
  'app.boot.retry': 'Попробовать ещё раз',
  'app.scanner.collected':
    'Сканер: обнаружена экзотическая материя. Образец взят. [{count}/{total}]',
  'app.scanner.alreadyScanned': 'Сканер: эта станция уже проверена.',
  'app.scanner.notFound': 'Сканер: экзотической материи здесь нет.',
  'app.passengerMood.delay': 'Ваши пассажиры недовольны задержкой.',
  'app.passengerMood.combat': 'Бой напугал ваших пассажиров.',
  'app.passengerMood.lowLifeSupport':
    'Вашим пассажирам не по себе: жизнеобеспечение на исходе.',
  'app.passengerMood.happier': 'Ваши пассажиры повеселели.',
  'app.passengerMood.lessHappy': 'Ваши пассажиры приуныли.',
  'app.narrative.label': 'Сюжетное событие',
  'app.narrative.fuelCost': 'топливо: {fuel}',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed': 'С этим разговором что-то пошло не так, и он закрыт.',
  'app.dialogue.pickerFailed': 'Что-то пошло не так. Попробуйте ещё раз.',
  'app.dialogue.close': 'Закрыть разговор',
  'app.dialogue.trust': 'Доверие: {rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready { (Готово!)} tier { ({tier})} other { (Далее: {stage}, нужно {threshold})}}',
  'app.dialogue.questProgress': 'Ход квеста',
  'app.dialogue.yourResponse': 'Ваш ответ:',
  'app.dialogue.storeCargo': 'Оставить груз на хранение ({npc})',
  'app.dialogue.retrieveCargo': 'Забрать груз с хранения ({npc})',
  'app.encounterOrchestration.failed':
    'С этой встречей что-то пошло не так, и она отменена.',
  'app.encounterOutcome.noChangeInOdds': 'бой, шансы прежние',
  'app.encounterOutcome.crewEscalates':
    'команда звереет, теперь она {tier, select, weak {слабая} moderate {средняя} strong {сильная} other {опасная}} (−{percent}\u00a0% к шансам в бою)',
  'app.encounterOutcome.restrictedConfiscated':
    'Таможня изъяла подконтрольный товар',
  'app.encounterOutcome.hiddenConfiscated': 'Груз в тайнике найден и изъят',
  'app.encounterOutcome.jobFailed': 'Заказ провален, груз потерян\u00a0— {job}',
  'app.encounterOutcome.jobKidnapped':
    'Заказ провален, пассажира забрали\u00a0— {job}',
};
export default RU;
