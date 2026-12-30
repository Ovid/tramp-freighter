/** @fileoverview Russian NPC names, roles, stations, and tips. A saved game picks a tip by its number. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'npc.nameWithRole': '{name} ({role})',
  'npc.chen_barnards.name': 'Вэй Чэнь',
  'npc.chen_barnards.role': 'Докер',
  'npc.chen_barnards.station': 'Буровая-7',
  'npc.chen_barnards.tip.0': 'Тяжёлый груз в пути гуляет. Крепи как следует.',
  'npc.chen_barnards.tip.1':
    'Сбор за стыковку везде разный. У Солнца и Альфы Центавра дерут втридорога.',
  'npc.chen_barnards.tip.2':
    'Бывает, капитаны трюм перегружают. В неспокойном космосе\u00a0— плохая затея.',
  'npc.cole_sol.name': 'Маркус Коул',
  'npc.cole_sol.role': 'Ростовщик',
  'npc.cole_sol.station': 'Солнце-Центральная',
  'npc.cole_sol.tip.0':
    'Долг растёт сам. {register, select, tu {Плати} other {Платите}} раньше, если есть чем.',
  'npc.cole_sol.tip.1':
    'Кредит\u00a0— инструмент. {register, select, tu {Пользуйся} other {Пользуйтесь}} им с умом, а не с отчаяния.',
  'npc.cole_sol.tip.2':
    'Некоторые торговцы берут в долг ради крупной партии. Рискованно. Но действенно.',
  'npc.okonkwo_ross154.name': 'Отец Оконкво',
  'npc.okonkwo_ross154.role': 'Капеллан',
  'npc.okonkwo_ross154.station': 'Медстанция Росс 154',
  'npc.okonkwo_ross154.tip.0':
    'На дальних станциях за лекарства платят больше, чем {register, select, tu {ты думаешь} other {вы думаете}}. Милосердие и торговля не всегда враждуют.',
  'npc.okonkwo_ross154.tip.1':
    'Многие торговцы пренебрегают зерном: мол, невыгодно. Но голодные шахтёры на окраинах заплатят, сколько придётся.',
  'npc.okonkwo_ross154.tip.2':
    'Если уж приходится везти подконтрольный товар, {register, select, tu {знай} other {знайте}}: вдали от центральных систем власти не столь бдительны.',
  'npc.whisper_sirius.name': 'Уиспер',
  'npc.whisper_sirius.role': 'Инфоброкер',
  'npc.whisper_sirius.station': 'Биржа Сириуса',
  'npc.whisper_sirius.tip.0':
    'На этой неделе Процион скупает руду по высокой цене.',
  'npc.whisper_sirius.tip.1':
    '{register, select, tu {Держись} other {Держитесь}} подальше от Тау Кита. Досмотров там стало больше на 300\u00a0%.',
  'npc.whisper_sirius.tip.2':
    'Кто-то у звезды Росс 154 ищет электронику. Крупный покупатель.',
  'npc.vasquez_epsilon.name': 'Капитан Васкес',
  'npc.vasquez_epsilon.role': 'Ветеран торговли',
  'npc.vasquez_epsilon.station': 'Узел Эридана',
  'npc.vasquez_epsilon.tip.0':
    'У звезды Барнарда руда нужна всегда. Добывающая станция, дело известное.',
  'npc.vasquez_epsilon.tip.1':
    'Бери лекарства у Солнца, продавай в системе Сириуса. Там народ богатый. Только про таможню помни: у них это товар подконтрольный.',
  'npc.vasquez_epsilon.tip.2':
    'Рейс к Проциону выгодный, если хватает на топливо.',
  'npc.kim_tau_ceti.name': 'Доктор Сара Ким',
  'npc.kim_tau_ceti.role': 'Администратор станции',
  'npc.kim_tau_ceti.station': 'Станция Тау Кита',
  'npc.kim_tau_ceti.tip.0':
    'Таможня у нас строгая. {register, select, tu {Следи} other {Следите}} за точностью грузового манифеста.',
  'npc.kim_tau_ceti.tip.1':
    'Цены на лекарства в системе Росс 154 стабильны. Удобно для планирования.',
  'npc.kim_tau_ceti.tip.2':
    'На длинных маршрутах важен расход топлива. {register, select, tu {Улучши} other {Улучшите}} двигатель.',
  'npc.rodriguez_procyon.name': '«Расти» Родригес',
  'npc.rodriguez_procyon.role': 'Механик',
  'npc.rodriguez_procyon.station': 'Депо Проциона',
  'npc.rodriguez_procyon.tip.0':
    'Не давай корпусу просесть ниже 50\u00a0%. Потом чинить\u00a0— разоришься.',
  'npc.rodriguez_procyon.tip.1':
    'Двигатель изнашивается, это не байки. Откладывай на уход за ним.',
  'npc.rodriguez_procyon.tip.2':
    'Жизнеобеспечение\u00a0— дело святое. На его ремонте не экономь никогда.',
  'npc.osman_luyten.name': 'Зара Осман',
  'npc.osman_luyten.role': 'Торговец',
  'npc.osman_luyten.station': 'Аванпост Лейтена',
  'npc.osman_luyten.tip.0':
    'Бери дёшево на добывающих станциях, сливай дорого в богатых системах.',
  'npc.osman_luyten.tip.1':
    'Электроника даёт лучшую маржу, если хватит оборотных. Правда, законна она не везде.',
  'npc.osman_luyten.tip.2':
    'Следи за событиями на рынках. Цены от них скачут будь здоров.',
  'npc.kowalski_alpha_centauri.name': 'Начальник станции Ковальски',
  'npc.kowalski_alpha_centauri.role': 'Начальник станции',
  'npc.kowalski_alpha_centauri.station': 'Станция Центавра',
  'npc.kowalski_alpha_centauri.tip.0':
    'Альфа Центавра\u00a0— узловая система. Почти любой товар тут и купят, и продадут.',
  'npc.kowalski_alpha_centauri.tip.1':
    'Кораблей у нас много. Цены конкурентные.',
  'npc.kowalski_alpha_centauri.tip.2':
    '{register, select, tu {Держи} other {Держите}} корабль в порядке. У нас тут свои требования.',
  'npc.liu_wolf359.name': '«Лаки» Лю',
  'npc.liu_wolf359.role': 'Игрок',
  'npc.liu_wolf359.station': 'Станция Вольф 359',
  'npc.liu_wolf359.tip.0':
    'Иногда надо рискнуть. Крупная ставка\u00a0— крупный выигрыш.',
  'npc.liu_wolf359.tip.1':
    'Слышал про один рейс с высокими ставками. Интересует?',
  'npc.liu_wolf359.tip.2': 'Не играй вечно по маленькой. Удача любит смелых.',
  'npc.tanaka_barnards.name': 'Юки Танака',
  'npc.tanaka_barnards.role': 'Инженер',
  'npc.tanaka_barnards.station': 'Буровая-7',
  'npc.tanaka_barnards.tip.0':
    '{register, select, tu {Твой} other {Ваш}} привод работает экономичнее, когда корпус цел. Повреждённый корабль тратит топливо на борьбу с собственными перекосами.',
  'npc.tanaka_barnards.tip.1':
    'В сети червоточин есть закономерности. На одних трассах движение реже: меньше пиратов, но и на помощь прийти некому.',
  'npc.tanaka_barnards.tip.2':
    'Запчасти дёшевы в центральных системах, где их производят. Чем дальше оттуда, тем они дороже.',
  'npc.yumi_delta_pavonis.name': 'Юми Танака',
  'npc.yumi_delta_pavonis.role': 'Глава колонии',
  'npc.yumi_delta_pavonis.station': 'Колония Дельты Павлина',
  'npc.yumi_delta_pavonis.tip.0':
    'Титры уже прошли. Здесь буквально больше нечего делать.',
};
export default RU;
