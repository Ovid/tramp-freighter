/**
 * @fileoverview Russian narrative events, newsfeed, and economic events.
 * Numbered keys are an event's lines, in order.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'narrative.dockworker.approach':
    'Пока вы ждёте разрешения, к вам бочком подходит докер.',
  'narrative.choice.mindOwnBusiness': '«Не лезь не в своё дело».',
  'narrative.cole.message': 'Сообщение от Маркуса Коула.',

  'narrative.dock_sol_first.0':
    'Станция «Солнце-Центральная». Сердце человеческой цивилизации.',
  'narrative.dock_sol_first.1': 'Громадная. Сверкающая. Дорогая.',
  'narrative.dock_sol_first.2':
    'Рядом с ней особенно ясно, как мало вы значите\u00a0— и как мало у вас денег.',
  'narrative.dock_sol_first.choice.work': 'Пора браться за работу.',

  'narrative.dock_barnards_first.0':
    'Стыковочные захваты смыкаются, и корабль вздрагивает.',
  'narrative.dock_barnards_first.1':
    'Станция у звезды Барнарда меньше, чем вы ожидали: это переоборудованная шахтёрская платформа.',
  'narrative.dock_barnards_first.2':
    'Работница дока машет вам: ваш причал\u00a0— третий. На её комбинезоне выцветшая надпись по трафарету: «ЧЭНЬ».',
  'narrative.dock_barnards_first.choice.wave':
    'Помахать в ответ и пойти на торговый пост.',
  'narrative.dock_barnards_first.choice.introduce':
    'Остановиться и представиться.',
  'narrative.dock_barnards_first.choice.ignore':
    'Не обратить на неё внимания и проверить грузовой манифест.',

  'narrative.dock_generic_rumor.tip':
    '«Говорят, в системе {system} цены {good, select, grain {на зерно} ore {на руду} tritium {на тритий} parts {на запчасти} medicine {на лекарства} electronics {на электронику} other {на товар}} взлетели до небес. Это я так, к слову».',
  'narrative.dock_generic_rumor.vague':
    '«На рынках что-то назревает. Держи ухо востро».',
  'narrative.dock_generic_rumor.choice.thanks': '«Спасибо за совет».',

  // The words of narrative.dockworker.approach, but this dockworker is a woman
  'narrative.dock_beyond_the_lanes_rumor.0':
    'Пока вы ждёте разрешения, к вам бочком подходит работница дока.',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '«Случалось болтать со старожилами? Кое-кто из них клянётся, что есть маршруты, которых нет ни на одной звёздной карте. Места за пределами сети червоточин».',
  'narrative.dock_beyond_the_lanes_rumor.2':
    'Она пожимает плечами. «Может, просто космические байки. Но кто знает?»',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '«Интересно. А где об этом можно узнать побольше?»',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '«Мне и на известных маршрутах забот хватает».',

  'narrative.dock_barnards_engineer_rumor.1':
    '«Слушай, у тебя ведь привод Танаки, да? Говорят, дочь конструктора работает у звезды Барнарда. Возится с экспериментальными приводами: хочет, чтобы корабли летали дальше, чем рассчитана сеть червоточин».',
  'narrative.dock_barnards_engineer_rumor.2':
    'Он понижает голос. «Только с кем попало она не работает».',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '«Спасибо. Пожалуй, стоит заглянуть».',

  'narrative.dock_cheap_fuel.0':
    'Пока вы стыкуетесь, механик замечает, что показывает ваш датчик топлива.',
  'narrative.dock_cheap_fuel.1':
    '«На парах летишь, а? Могу заправить мимо кассы. Полцены, и никаких вопросов».',
  'narrative.dock_cheap_fuel.choice.deal':
    '«Идёт. Заливай топливо до отметки {fuel}».',
  'narrative.dock_cheap_fuel.choice.no': '«Нет, спасибо, люблю жить опасно».',

  'narrative.dock_region_sol_sphere.0':
    'Таможня Сферы Солнца. В каждом доке очередь, и на каждую очередь\u00a0— свой планшет с бланками.',
  'narrative.dock_region_sol_sphere.1':
    'Таможенник постукивает пальцем по бланку. «Разрешение на стоянку, грузовой манифест, акт о состоянии корпуса. Или у вас что-то экстренное?»',
  'narrative.dock_region_sol_sphere.choice.forms':
    'Заполнить бланки и дождаться своей очереди.',
  'narrative.dock_region_sol_sphere.choice.jump':
    'Выдумать экстренный случай и пройти без очереди.',
  'narrative.dock_region_centauri_cluster.0':
    'Скопление Центавра живёт урожаем. Прямо у причала накрыт длинный стол: свежий хлеб и клубни.',
  'narrative.dock_region_centauri_cluster.1':
    'Фермер машет вам рукой. «Садись. Ешь. У нас тут на голодный желудок не торгуют».',
  'narrative.dock_region_centauri_cluster.choice.share':
    'Сесть за стол и поесть вместе со всеми.',
  'narrative.dock_region_centauri_cluster.choice.decline':
    'Поблагодарить и заняться делами.',
  'narrative.dock_region_sirius_compact.0':
    'Деньги Пакта Сириуса любой док превратят в праздник. Сегодня это торжественный приём, и у каждого в руке бокал.',
  'narrative.dock_region_sirius_compact.1':
    'Стюард предлагает вам бокал. «Пакт пьёт за всех гостей. Прошу, присоединяйтесь».',
  'narrative.dock_region_sirius_compact.choice.toast':
    'Поднять бокал от чистого сердца.',
  'narrative.dock_region_sirius_compact.choice.slip':
    'Прикарманить на выходе столовое серебро.',
  'narrative.dock_region_eridani_federation.0':
    'Ворота верфи окружил профсоюзный пикет. Проход, строго говоря, не перекрыт, просто пикетчики стоят очень близко.',
  'narrative.dock_region_eridani_federation.1':
    'Женщина в каске указывает на ваш корпус. «Верфи Федерации бастуют. Уважайте пикет, капитан».',
  'narrative.dock_region_eridani_federation.choice.respect':
    'Уважить пикет и переждать.',
  'narrative.dock_region_eridani_federation.choice.cross':
    'Пройти через пикет и заняться грузом.',
  'narrative.dock_region_outer_reach.0':
    'На Внешних Рубежах никто не спрашивает, что вы везёте. У вашего шлюза, облокотившись на ящик, стоит человек; руки на виду. Судя по трафарету, ящик принадлежит клинике станции.',
  'narrative.dock_region_outer_reach.1':
    '«Вы этого ящика не видели»,\u00a0— говорит он и ждёт, когда вы пройдёте мимо.',
  'narrative.dock_region_outer_reach.choice.lookAway':
    'Пройти мимо и промолчать.',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'Сообщить клинике, где её ящик.',

  'narrative.jump_salvage.0': 'Датчики подают сигнал. Впереди поле обломков.',
  'narrative.jump_salvage.1':
    'Похоже на грузовой контейнер. Возможно, даже целый.',
  'narrative.jump_salvage.choice.investigate': 'Осмотреть обломки.',
  'narrative.jump_salvage.choice.keepMoving': 'Лететь дальше.',

  'narrative.jump_salvage_result.0':
    'Вы вскрываете пломбу. Внутри ящик запчастей.',
  'narrative.jump_salvage_result.1': 'Право находки. Что нашли, то ваше.',
  'narrative.jump_salvage_result.choice.load': 'Погрузить в трюм.',

  'narrative.jump_quiet_moment.0':
    'Переход через червоточину идёт гладко. Необычно гладко.',
  'narrative.jump_quiet_moment.1':
    'На мгновение звёзды за бортом кажутся почти безмятежными.',
  'narrative.jump_quiet_moment.2':
    'Вы думаете о том, сколько ещё капитанов грузовозов летит сейчас вот так же, наедине со своими мыслями.',
  'narrative.jump_quiet_moment.choice.enjoy': 'Насладиться тишиной.',
  'narrative.jump_quiet_moment.choice.work': 'Вернуться к работе.',

  'narrative.jump_strange_signal.0':
    'Антенны ловят сигнал. Старый. Повторяется по кругу.',
  'narrative.jump_strange_signal.1':
    'Похоже на сигнал бедствия, но шифрование устарело на несколько веков.',
  'narrative.jump_strange_signal.2': 'Того, что его послало, давным-давно нет.',
  'narrative.jump_strange_signal.choice.log':
    'Записать координаты и лететь дальше.',
  'narrative.jump_strange_signal.choice.ignore':
    'Не обращать внимания. Это не ваша забота.',

  'narrative.time_debt_warning.1':
    '«Вы всё ещё должны мне{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}. Проценты растут каждый месяц, и я удерживаю свою долю ваших заработков, пока долг не погашен».',
  'narrative.time_debt_warning.choice.delete': 'Удалить сообщение.',

  'narrative.cole_first_payment_hint.1':
    '«Хорошо. Вы учитесь{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}». Пауза. «Но вернуть мне деньги\u00a0— лишь первый шаг. Капитаны, которым действительно удаётся вырваться из этой жизни? Они по дороге обзавелись нужными друзьями».',
  'narrative.cole_first_payment_hint.choice.keepInMind': '«Буду иметь в виду».',

  'narrative.cole_favor_offer.0': 'Вас ждёт сообщение от Маркуса Коула.',
  'narrative.cole_favor_offer.choice.take': 'Взять заказ.',

  'narrative.time_news_broadcast.0':
    'Новостная лента с треском оживает, а потом тонет в помехах.',

  'narrative.cond_low_fuel.0': 'Настойчиво мигает индикатор топлива.',
  'narrative.cond_low_fuel.1':
    'Вы стучите по нему пальцем. Он продолжает мигать.',
  'narrative.cond_low_fuel.2': 'Вы летите на последних каплях.',
  'narrative.cond_low_fuel.choice.topOff': 'Пора заправить баки.',

  'narrative.cond_hull_damage.0': 'По корпусу прокатывается низкий стон.',
  'narrative.cond_hull_damage.1':
    'Заплата с прошлого раза держится, но еле-еле.',
  'narrative.cond_hull_damage.2':
    'Ещё один крепкий удар\u00a0— и дышать вам придётся вакуумом.',
  'narrative.cond_hull_damage.choice.repair':
    'Заметка на память: найти ремонтный док.',

  'narrative.cond_debt_free.0': 'Вы смотрите на баланс. Перечитываете ещё раз.',
  'narrative.cond_debt_free.1': 'Ноль. Вы никому ничего не должны.',
  'narrative.cond_debt_free.2':
    'Тяжесть уходит. Впервые с тех пор, как вы купили этот корабль, можно вздохнуть свободно.',
  'narrative.cond_debt_free.3':
    'Пожалуй, пора посмотреть, какие возможности ждут на станциях впереди.',
  'narrative.cond_debt_free.choice.free': 'Свобода.',

  'narrative.passenger_complaint_comfort.0': 'Пассажир жалуется на тесноту.',
  'narrative.passenger_complaint_comfort.1': 'Ему явно неуютно.',
  'narrative.passenger_complaint_comfort.choice.apologize':
    'Извиниться и предложить закуски и напитки.',
  'narrative.passenger_complaint_comfort.choice.freighter':
    'Это грузовоз, а не круизный лайнер.',
  'narrative.passenger_complaint_comfort.choice.ignore':
    'Не обращать внимания на жалобу.',

  'narrative.passenger_wealthy_tip.0':
    'Вашему состоятельному пассажиру очень нравится обслуживание.',
  'narrative.passenger_wealthy_tip.1': 'Он предлагает щедрые чаевые.',
  'narrative.passenger_wealthy_tip.choice.accept': 'Принять с благодарностью.',
  'narrative.passenger_wealthy_tip.choice.decline': 'Вежливо отказаться.',

  'narrative.passenger_family_children.0': 'Детям уже не сидится на месте.',
  'narrative.passenger_family_children.1': 'Родители смотрят виновато.',
  'narrative.passenger_family_children.choice.cockpit': 'Показать им кабину.',
  'narrative.passenger_family_children.choice.snacks':
    'Угостить их чем-нибудь вкусным.',
  'narrative.passenger_family_children.choice.ignore': 'Не обращать внимания.',

  'narrative.dock_barnards_pre_tanaka.0':
    'Вы расспрашиваете об инженере, который дорабатывает приводы.',
  'narrative.dock_barnards_pre_tanaka.1':
    'Девушка-техник окидывает вас взглядом. «Танака? Да, она здесь. Но с зелёными пилотами не разговаривает».',
  'narrative.dock_barnards_pre_tanaka.2':
    '«Ей нужны пилоты, которые повидали сектор: побывали во многих портах, а не мотаются туда-сюда по одной трассе».',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '«О скольких портах речь?»',
  'narrative.dock_barnards_pre_tanaka.choice.back': '«Я ещё вернусь».',

  'narrative.dock_barnards_pre_tanaka_followup.0':
    '«Больше, чем есть у тебя». Девушка-техник загибает пальцы.',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '«Побывай в других системах. Узнай сеть получше. Заслужишь\u00a0— она заметит».',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '«Ясно. Тогда сначала полетаю ещё».',

  'narrative.tanaka_intro.0':
    'Женщина в инженерном комбинезоне наблюдает, как стыкуется ваш корабль. Когда вы выходите из шлюза, она идёт вам навстречу.',
  'narrative.tanaka_intro.1':
    '«Привод Танаки. „Марк III“, если не ошибаюсь{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}».',
  'narrative.tanaka_intro.2':
    'Она обходит ваш корабль, ведя ладонью по корпусу.',
  'narrative.tanaka_intro.3':
    '«Я Юки Танака. Этот привод сконструировала я. Точнее, мой отец. Я его усовершенствовала».',
  'narrative.tanaka_intro.choice.goodDrive': '«Хороший привод. Надёжный».',
  'narrative.tanaka_intro.choice.theTanaka':
    '«Вы\u00a0— та самая Танака? Мне о вас рассказывали».',
  'narrative.tanaka_intro.choice.whatWant': '«Что вам нужно?»',

  'news.open': 'Новостная лента с треском оживает.',
  'news.close': 'Сигнал растворяется в помехах.',
  'news.listen': 'Слушать дальше.',
  'news.off': 'Выключить.',
  'news.snippet.tradeDisputes':
    '«…торговые споры между внутренними и внешними колониями продолжаются. Цены на сырьё остаются неустойчивыми…»',
  'news.snippet.solAssembly':
    '«…Ассамблея Солнца в четвёртый раз за год проголосовала за то, чтобы отложить голосование о том, проводить ли голосование…»',
  'news.snippet.altairChoir':
    '«…хор жилого комплекса Альтаира взял первый приз на Межзвёздном фестивале искусств, хотя судьи признают: из-за задержки сигнала живой тур вышел „интересным“…»',
  'news.snippet.rossPark':
    '«…в системе Росс 154 с большой помпой открылся первый общественный парк. В нём одно дерево. У дерева уже есть фан-клуб…»',
  'news.snippet.calendars':
    '«…напоминаем, что стандартный календарь внешних колоний и стандартный календарь Солнца по-прежнему расходятся на три дня и оба комитета настаивают, что ошибается другой…»',
  'news.snippet.handball':
    '«…к новостям спорта: „Кометы Тау Кита“ снова проиграли в гандбол в невесомости, и серия их поражений достигла сорока одного матча. Болельщики называют игру команды „стабильной“…»',
  'news.snippet.lowGravity':
    '«…дети, выросшие в жилых комплексах с низкой гравитацией, теперь официально выше своих бабушек и дедушек. Портные всех внешних колоний, говорят, в восторге…»',
  'news.snippet.lalandeFounding':
    '«…поселение Лаланд 21185 празднует пятидесятую годовщину основания. Жители отмечают её по традиции: жалуются на регенераторы воздуха…»',
  'news.snippet.keychain':
    '«…археологи на Земле откопали, возможно, древнейший из сохранившихся сувениров космической эры: пластмассовый брелок в форме ракеты…»',
  'news.snippet.cat':
    '«…кота из жилого комплекса в системе Вольф 359 избрали почётным заместителем мэра. Вступив в должность, он первым делом столкнул со стола церемониальный молоток…»',
  'news.snippet.weather':
    '«…в жилом кольце системы Росс 128 будет тепло и слегка влажно, как и каждый день, потому что погоду назначает комитет…»',
  'news.snippet.dialect':
    '«…лингвисты сообщают, что у экипажей дальних рейсов складывается новый диалект. Он состоит в основном из аббревиатур и вздохов…»',
  'news.snippet.philharmonic':
    '«…филармония Проциона возобновляет сезон: в концертном зале заменили гермоуплотнения. Зрителей просят больше не приносить собственные шлемы…»',
  'news.snippet.safetyManual':
    '«…согласно опросу, девять из десяти космолётчиков ни разу не прочли руководство по безопасности от корки до корки. Десятый его написал…»',
  'news.snippet.nearby':
    '«…Департамент стандартов Солнца опубликовал документ на четырёхстах страницах, в котором даётся определение слова „поблизости“…»',
  'news.snippet.oldestResident':
    '«…старейшей жительнице системы звезды Каптейна сегодня исполнилось сто двенадцать лет. Своё долголетие она объясняет тем, что ни разу в жизни не доверилась шлюзу…»',
  'news.snippet.firstChild':
    '«…историки отмечают годовщину рождения первого ребёнка за пределами системы Солнца. Теперь она уже бабушка и очень просит всех перестать об этом спрашивать…»',
  'news.snippet.hullBreach':
    '«…начинается девяностый сезон бессмертной драмы „Пробоина в корпусе“. Критики отмечают, что вымышленный корабль перестраивали уже чаще, чем любой настоящий за всю историю…»',
  'news.snippet.comet':
    '«…клуб астрономов-любителей системы 70 Змееносца объявил об открытии новой кометы. При ближайшем рассмотрении она оказалась пятном на телескопе. Клуб от своего заявления не отказывается…»',
  'news.snippet.postal':
    '«…напоминание от Почтовой службы внутренних систем: посылки, на которых в качестве адреса указано просто „колонии“, будут возвращены отправителю…»',
  'news.snippet.danceFestival':
    '«…Грумбридж 1618 сообщает о рекордной посещаемости фестиваля танцев в невесомости\u00a0— и о рекордном числе растянутых лодыжек по дороге домой…»',
  'news.snippet.coffee':
    '«…медики утверждают, что космолётчики, которые пьют регенерированный кофе, живут ровно столько же, сколько и те, кто его не пьёт. Просто жизнь кажется дольше…»',
  'news.snippet.oldestFreighter':
    '«…старейший действующий грузовоз в освоенном людьми космосе отмечает сто двадцать лет службы. Секрет, по словам владельца,\u00a0— „терпение, заплаты и самообман“…»',
  'news.snippet.robot':
    '«…ученики станционной школы собрали из классного хлама работающего робота. Он уже подал жалобу на качество хлама…»',
  'news.snippet.plugs':
    '«…после многолетних переговоров внутренние и внешние колонии согласовали единый стандарт формы электрических вилок. Обе стороны называют это своей победой…»',
  'news.snippet.longestShift':
    '«…инженер жилого комплекса в системе Сириуса поставил новый рекорд самой долгой непрерывной смены: семьдесят два часа. Начальство выясняет, как ему это удалось, а также зачем…»',
  'news.snippet.vacuumOde':
    '«…поэты внешних колоний соревнуются, кто напишет лучшую в истории оду вакууму. Первые работы жюри назвало „пустыми“…»',
  'news.snippet.spaceSmell':
    '«…новое исследование подтверждает: космос слегка пахнет подгоревшим стейком и раскалённым металлом. Несколько станционных закусочных уже рекламируют это как новый вкус…»',
  'news.snippet.chess':
    '«…шахматный финал в системе Эпсилон Эридана завершился вничью: оба финалиста уснули за доской. Судьи объявили чемпионами обоих и отправили их по домам…»',
  'news.snippet.signOff':
    '«…и напоследок: в какой бы системе вы ни были этим вечером, кто-то там, вдали, смотрит на вашу звезду и гадает, каково у вас…»',

  'event.mining_strike.name': 'Забастовка шахтёров',
  'event.mining_strike.description':
    'Рабочие бастуют\u00a0— руды и трития не хватает',
  'event.medical_emergency.name': 'Медицинская тревога',
  'event.medical_emergency.description':
    'Вспышка болезни, срочно нужны лекарства',
  'event.festival.name': 'Фестиваль культуры',
  'event.festival.description':
    'Праздник подогревает спрос на электронику и зерно',
};
export default RU;
