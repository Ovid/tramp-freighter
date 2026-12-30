/** @fileoverview Russian messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'components.customSelect.placeholder': '—\u00a0Выберите\u00a0—',
  'components.customSelect.filter': 'Фильтр',
  'components.customSelect.noMatches': 'Ничего не найдено',
  'components.languageSelect.label': 'Язык',
  'components.languageSelect.failed':
    'Не удалось загрузить язык «{language}». Проверьте соединение и попробуйте ещё раз. Если и это не поможет, перезагрузите страницу.',
  'components.captainName.label': 'Имя капитана',
  'components.captainName.hint':
    'Необязательно, до {max, plural, one {# символа} few {# символов} many {# символов} other {# символа}}. Если оставить пустым, к вам будут обращаться «капитан».',
  'components.captainName.tooLong':
    'Длина этого имени\u00a0— {count, plural, one {# символ} few {# символа} many {# символов} other {# символа}}. Максимум\u00a0— {max, number}.',
  'components.captainName.invalid':
    'В этом имени есть скрытые или управляющие символы. Введите его заново или выберите другое.',
  'components.captainName.save': 'Сохранить имя',
  'components.captainName.saved': 'Имя сохранено.',
  'components.captainForm.label': 'Как к вам обращаться?',
  'components.captainForm.neutral': 'Нейтрально',
  'components.captainForm.masculine': 'В мужском роде (сэр, он)',
  'components.captainForm.feminine': 'В женском роде (мэм, она)',
  'components.captainForm.hint':
    'Это влияет только на то, как игра говорит о вас. Изменить выбор можно в любой момент.',
  'components.errorBoundary.heading': 'Что-то пошло не так',
  'components.errorBoundary.message':
    'В приложении произошла ошибка. Попробуйте перезагрузить страницу.',
  'components.errorBoundary.errorLabel': 'Ошибка: ',
  'components.errorBoundary.componentStack': 'Стек компонентов',
  'components.errorBoundary.close': 'Закрыть',
  'components.errorBoundary.closeMessage':
    'Это окно не удалось показать. Закройте его, чтобы играть дальше.',
  'components.errorBoundary.mapMessage':
    'Не удаётся нарисовать звёздную карту. Для неё нужен WebGL\u00a02. Перезагрузите игру и попробуйте ещё раз. Если не поможет, обновите браузер или включите в его настройках аппаратное ускорение. Можно и закрыть это сообщение и играть без карты.',
  'components.errorBoundary.reload': 'Перезагрузить приложение',
  'components.modal.close': 'Закрыть окно',
  'components.confirmModal.title': 'Подтверждение',
  'components.notification.dismiss': 'Скрыть уведомление',
};
export default RU;
