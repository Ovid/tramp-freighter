/** @fileoverview Russian messages for the dialogue of the station NPCs Kim, Osman, Kowalski, and Liu. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    '{captainRegister, select, tu {Расскажи о работе станции.} other {Расскажите о работе станции.}}',
  'dialogue.kim_tau_ceti.greeting.askTip':
    '{captainRegister, select, tu {Посоветуешь что-нибудь по работе?} other {Посоветуете что-нибудь по работе?}}',
  'dialogue.kim_tau_ceti.greeting.requestLoan': 'Мне нужен срочный заём.',
  'dialogue.kim_tau_ceti.greeting.repayLoan': 'Хочу вернуть заём.',
  'dialogue.kim_tau_ceti.greeting.leave': 'Пока ничего. Спасибо.',
  'dialogue.kim_tau_ceti.station_operations':
    'Станция Тау Кита работает строго по протоколам эффективности, согласно Регламенту 47-Б. Мы придерживаемся высочайших стандартов в обработке грузов, таможенном оформлении и обслуживании кораблей. Правильные документы и соблюдение процедур\u00a0— залог бесперебойной работы для всех.',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    'Процедуры важны для безопасности.',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    'В торговле эффективность важна.',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    'Иногда регламенты тормозят дело.',
  'dialogue.kim_tau_ceti.station_operations.understand': 'Понятно. Спасибо.',
  'dialogue.kim_tau_ceti.procedures_important':
    'Именно! {register, select, tu {Ты понимаешь} other {Вы понимаете}}, как важна системность в работе. В Регламенте 23-В ясно сказано: соблюдение процедур предотвращает 94\u00a0% происшествий. С такими профессиональными торговцами, как {register, select, tu {ты} other {вы}}, мне работать гораздо легче.',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    'Ценю, когда на станции порядок.',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    'От хорошей системы выигрывают все.',
  'dialogue.kim_tau_ceti.efficiency_matters':
    'Совершенно верно. Эффективная работа выгодна всем сторонам: меньше время обработки, ниже эксплуатационные расходы, выше запас безопасности. Когда торговцы соблюдают установленные протоколы, мы, по последним показателям, обрабатываем запросы на 40\u00a0% быстрее.',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive': 'Впечатляющие цифры.',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind': 'Буду иметь в виду.',
  'dialogue.kim_tau_ceti.regulation_defense':
    'Я понимаю эту точку зрения, но {register, select, tu {учти} other {учтите}}: Регламент 15-Г появился потому, что бесконтрольная перегрузка привела к трём серьёзным происшествиям в 2387 году. Эти процедуры защищают всех и всё: торговцев, персонал станции и сохранность груза.',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    'Мысль о безопасности мне в голову не приходила.',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    'Насчёт происшествий\u00a0— справедливо.',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    'И всё же, по-моему, это перебор.',
  'dialogue.kim_tau_ceti.ask_tip':
    'Разумеется. Эффективность работы повышают грамотное планирование и соблюдение установленных протоколов. Вот что должно помочь {register, select, tu {тебе} other {вам}} оптимизировать торговые операции…',
  'dialogue.kim_tau_ceti.ask_tip.useful': 'Очень полезные сведения.',
  'dialogue.kim_tau_ceti.ask_tip.thanks': 'Спасибо за рекомендации по работе.',
  'dialogue.kim_tau_ceti.request_loan.accept': 'Принимаю эти условия.',
  'dialogue.kim_tau_ceti.request_loan.review': 'Сперва изучу условия.',
  'dialogue.kim_tau_ceti.repay_loan.pay': 'Вот кредиты.',
  'dialogue.kim_tau_ceti.repay_loan.later':
    'Мне нужно ещё время, чтобы собрать кредиты.',
  'dialogue.kim_tau_ceti.greeting.family':
    '{captainNamed, select, yes {С возвращением, {captainName}} other {{captainForm, select, masculine {Рада, что ты вернулся} feminine {Рада, что ты вернулась} other {Рада твоему возвращению}}}}! С таким профессиональным торговцем всегда приятно работать. Порядок в делах у тебя образцовый. Чем могу помочь сегодня?',
  'dialogue.kim_tau_ceti.greeting.trusted':
    'Рада снова вас видеть{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}. Вы неизменно соблюдаете протоколы станции, это отмечено и ценится. Чем могу помочь?',
  'dialogue.kim_tau_ceti.greeting.friendly':
    'Здравствуйте! Ваш профессиональный подход к работе станции\u00a0— приятная редкость. Как у вас дела?',
  'dialogue.kim_tau_ceti.greeting.warm':
    'С возвращением на станцию Тау Кита. Я заметила, что вы внимательны к процедурам. Что вас привело сегодня?',
  'dialogue.kim_tau_ceti.greeting.neutral':
    'Добро пожаловать на станцию Тау Кита{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}. Убедитесь, что вся документация в порядке. Куда вас направить?',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '*Согласно Финансовому регламенту 12-А, сегодня истекает срок {register, select, tu {твоего} other {вашего}} займа. Сумма: {amount}. Погасить его необходимо до конца дня.*',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '*Финансовое напоминание. {register, select, tu {Твой} other {Ваш}} заём: {amount}. До срока погашения по стандартным условиям: {days}.*',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*Непогашенное финансовое обязательство: {amount}. Остаётся по договору: {days}.*',
  'dialogue.kim_tau_ceti.request_loan':
    'Запрос на срочный заём… Согласно Финансовому регламенту 12-А, проверенным торговцам с хорошим послужным списком я могу выдать срочный аванс: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. Стандартный срок возврата: {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.',
  'dialogue.kim_tau_ceti.repay_loan':
    'Оформляю погашение займа… Согласно Финансовому регламенту 12-А, подтверждаю получение: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. Операция записана, {register, select, tu {твой} other {ваш}} счёт в порядке. Благодарю за своевременное исполнение финансовых обязательств.',
  'dialogue.kim_tau_ceti.request_storage':
    'Согласно Протоколу станции 8-В, торговцам с хорошей репутацией доступно хранение груза. В охраняемое хранилище мы можем принять до {limit, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}}. Всё учитывается и отслеживается по стандартной складской процедуре.',
  'dialogue.kim_tau_ceti.request_storage.confirm': 'Это было бы очень кстати.',
  'dialogue.kim_tau_ceti.request_storage.decline':
    'Полезно знать, что такая услуга есть.',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    'Запрос на выдачу груза принят. Согласно Протоколу станции 8-В, я могу вернуть {register, select, tu {твой груз на корабль. Учти: объём передачи ограничен свободным местом в твоём трюме.} other {ваш груз на корабль. Учтите: объём передачи ограничен свободным местом в вашем трюме.}}',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline': 'Сперва освобожу место.',
  'dialogue.kim_tau_ceti.region_talk':
    'Здесь Федерация Эридана. Станция Тау Кита подчиняется её соглашениям с профсоюзом верфей. Промышленность Федерации потребляет очень много топлива, и цена на тритий соответствующая: высокая. Руда, напротив, в избытке и стоит ниже средней цены по сектору. И то и другое следует учитывать в любом грузовом манифесте.',
  'dialogue.osman_luyten.greeting.tradingBusiness': 'Расскажи о торговле.',
  'dialogue.osman_luyten.greeting.askTip': 'Есть для меня советы по рынку?',
  'dialogue.osman_luyten.greeting.requestLoan': 'Мне нужен срочный заём.',
  'dialogue.osman_luyten.greeting.repayLoan': 'Хочу вернуть заём.',
  'dialogue.osman_luyten.greeting.leave': 'Пока ничего. Ещё увидимся.',
  'dialogue.osman_luyten.trading_business':
    'Торговля\u00a0— это чутьё на поток, понимаешь? Рынок дышит: расширяется, сжимается, идёт за течением. Умные деньги ходят за трендом, а самые умные его обгоняют. Тут мало купить подешевле и слить подороже\u00a0— надо чуять, когда вот-вот сменится прилив.',
  'dialogue.osman_luyten.trading_business.readPatterns':
    'Как ты читаешь рынок?',
  'dialogue.osman_luyten.trading_business.competition':
    'Похоже, конкуренция там жёсткая.',
  'dialogue.osman_luyten.trading_business.unpredictable':
    'Рынок бывает непредсказуем.',
  'dialogue.osman_luyten.trading_business.interesting': 'Интересный взгляд.',
  'dialogue.osman_luyten.market_knowledge':
    'Вот это правильный вопрос! Всё решают связи, сведения и момент. Следи за шахтёрскими станциями: когда они завалены рудой, золотое дно\u00a0— это системы, где любят роскошь. Экономические события расходятся по сектору волнами. Поймай волну как надо\u00a0— и она вынесет тебя прямо к навару.',
  'dialogue.osman_luyten.market_knowledge.askIntel':
    'Откуда у тебя сведения о рынке?',
  'dialogue.osman_luyten.market_knowledge.makesSense': 'Очень даже разумно.',
  'dialogue.osman_luyten.competition_talk':
    'Конкуренция держит нас в тонусе, а рынок\u00a0— в честности. Я не против, когда зарабатывают другие: сектор большой, места хватит всем, кто умеет. А вот любители, которые с перепугу сливают груз и рушат цены, меня бесят. От этого маржа страдает у всех.',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    'А что ты делаешь, когда цены рушатся?',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    'Честная конкуренция на пользу всем.',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    'По мне, каждый торговец сам за себя.',
  'dialogue.osman_luyten.market_intel.keepFresh':
    'Буду следить, чтобы данные были свежими.',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    'Переждать или продать в другом месте. Умно.',
  'dialogue.osman_luyten.market_unpredictable':
    'Ещё как! Рынок переворачивается быстрее корабля в гравитационном колодце. Потому и надо играть с разных сторон: разный груз, гибкие маршруты, надёжные контакты. Никогда не вкладывай все кредиты в одну сделку, какой бы сладкой она ни казалась. В пустоте полно торговцев, которые усвоили это на своей шкуре.',
  'dialogue.osman_luyten.market_unpredictable.diversify':
    'Диверсификация\u00a0— умная стратегия.',
  'dialogue.osman_luyten.market_unpredictable.thanks':
    'Хороший совет. Спасибо.',
  'dialogue.osman_luyten.ask_tip':
    'Не вопрос! Всегда рада поделиться рыночной мудростью с коллегой по ремеслу. В нашем деле сведения ходят в обе стороны: сегодня я тебе, завтра ты мне. Вот кое-что горяченькое из торговых сетей…',
  'dialogue.osman_luyten.ask_tip.worthCredits':
    'На этом можно сделать серьёзные кредиты.',
  'dialogue.osman_luyten.ask_tip.thanks': 'Спасибо за наводку, Зара.',
  'dialogue.osman_luyten.request_loan.accept': 'По рукам. Спасибо тебе, Зара.',
  'dialogue.osman_luyten.request_loan.decline': 'Дай подумать над условиями.',
  'dialogue.osman_luyten.repay_loan.pay': 'Вот кредиты. Спасибо, что выручила.',
  'dialogue.osman_luyten.repay_loan.later':
    'Мне нужно ещё время, чтобы собрать кредиты.',
  'dialogue.osman_luyten.greeting.family':
    'Привет, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {приятель} feminine {подруга} other {партнёр}}}}! Всегда рада видеть в деле родную душу. Торговля идёт хорошо\u00a0— а у тебя как? Ну что, срубим вместе серьёзных кредитов?',
  'dialogue.osman_luyten.greeting.trusted':
    'Так-так! Смотри-ка, кто вернулся. Эта игра тебе уже вполне по зубам, да? Какой сегодня план, {captainForm, select, masculine {приятель} feminine {подруга} other {ас}}?',
  'dialogue.osman_luyten.greeting.friendly':
    'О, рада снова тебя видеть! Ты начинаешь по-настоящему чувствовать рынок. Мне такое в торговцах нравится. Каким ветром к нам?',
  'dialogue.osman_luyten.greeting.warm':
    'Что, тянет ещё поторговать? Уважаю. На рынке сейчас интересно. Что у тебя на уме?',
  'dialogue.osman_luyten.greeting.neutral':
    'Очередной торговец мечтает сколотить состояние, а{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}? Места в секторе хватит всем… если знаешь, что делаешь. Что нужно?',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*Слушай, насчёт займа: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, и срок сегодня. Пора рассчитаться, партнёр.*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*Напоминаю по-быстрому: за тобой {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, до срока осталось: {days}. Не проворонь, ага?*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*Да, и за тобой ещё {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. Времени в запасе: {days}.*',
  'dialogue.osman_luyten.market_intel':
    'Два пути{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}. Слетай туда и глянь на табло цен\u00a0— надёжнее своих глаз ничего нет. Или купи сведения у инфоброкера, раз нельзя быть везде сразу. Но в любом случае смотри на дату. Цены старше {days, plural, one {# дня} few {# дней} many {# дней} other {# дня}}\u00a0— это уже не сведения, а история.',
  'dialogue.osman_luyten.price_crashes':
    'Легко: я в обвал не продаю! Вывалишь на один рынок слишком много груза\u00a0— цена рухнет. Но рынки приходят в себя: каждый день уходит примерно {percent, number}\u00a0% избытка. Правда, если завалить рынок всерьёз, цена сперва полежит на дне и только потом поползёт вверх. Так что придержи груз, пока рынок не отойдёт, или вези туда, где ещё голодно. Сливать в панике\u00a0— это для любителей.',
  'dialogue.osman_luyten.request_loan':
    'Срочный заём? {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}… *откидывается в кресле* Слушай, я через это проходила: иногда рынок выкидывает фокус, и деньги нужны быстро. Кредиты дам, но условия обычные: {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}, без отсрочек. По рукам?',
  'dialogue.osman_luyten.repay_loan':
    'Возвращаешь заём? *сверяется со своим гроссбухом* Так, {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. Приятно видеть, что ты держишь слово: этим в нашем деле профи и отличаются от любителей. Репутация в торговле\u00a0— это всё.',
  'dialogue.osman_luyten.request_storage':
    'Подержать груз? Да, это я устрою. Здесь, на аванпосте, есть надёжное место: до {limit, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}}, климат-контроль, всё как положено. Считай это любезностью между торговцами. В нашем деле надо друг за другом присматривать.',
  'dialogue.osman_luyten.request_storage.confirm':
    'Это бы меня здорово выручило.',
  'dialogue.osman_luyten.request_storage.decline': 'Ценю такую любезность.',
  'dialogue.osman_luyten.retrieve_cargo':
    'Забрать груз? Без проблем. *идёт к хранилищу* Твоё добро под надёжным замком: климат-контроль, наблюдение, полный набор. Сейчас перекину всё на твой корабль. Если в трюме уже тесно, что-нибудь придумаем.',
  'dialogue.osman_luyten.retrieve_cargo.decline': 'Сперва освобожу место.',
  'dialogue.osman_luyten.region_talk':
    'Пакт Сириуса. Деньги тут повсюду, понимаешь? Местные покупают не вещи, а годы, так что лекарства идут с наценкой. Электроника течёт в другую сторону, дешёвая, прямо с конвейера. Читай течение: электронику отсюда, лекарства сюда.',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    '{captainRegister, select, tu {Расскажи, каково управлять этой станцией.} other {Расскажите, каково управлять этой станцией.}}',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    '{captainRegister, select, tu {Подскажешь что-нибудь насчёт работы станции?} other {Подскажете что-нибудь насчёт работы станции?}}',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan':
    'Мне нужен срочный заём.',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan': 'Хочу вернуть заём.',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    '{captainRegister, select, tu {Пока ничего. Спасибо, начальник.} other {Пока ничего. Спасибо, господин начальник станции.}}',
  'dialogue.kowalski_alpha_centauri.station_business':
    'Управлять станцией\u00a0— работа не парадная, но важная. Мы следим, чтобы горел свет, шёл воздух и причалы были свободны. Торговцы прилетают и улетают, а станция стоит. Тут нужны умение, дисциплина и уважение к процедурам. Ковбоям и лихачам здесь не место.',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    'Главное\u00a0— знать своё дело.',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    'Стандарты важны для безопасности.',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    'Бюрократии, похоже, хватает.',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    'Понятно. Спасибо.',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    'Именно. Мне всё равно, сколько кому лет и человек ли он вообще. {register, select, tu {Стыкуешься, не царапая корпус? Соблюдаешь правила безопасности? Платишь сборы вовремя?} other {Стыкуетесь, не царапая корпус? Соблюдаете правила безопасности? Платите сборы вовремя?}} Вот что важно. Здесь уважают тех, кто знает своё дело.',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    'Стараюсь во всех делах быть профессионалом.',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    'Хорошие стандарты на пользу всем.',
  'dialogue.kowalski_alpha_centauri.standards_important':
    'Верно. Стандарты нужны не для того, чтобы усложнять жизнь, а чтобы люди оставались живы. Насмотрелся я на аварии: небрежность, стыковка в спешке, пропущенные проверки. Каждое правило здесь написано чьей-то кровью. {register, select, tu {Запомни} other {Запомните}} это.',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    'Мне это никогда не приходило в голову.',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    'Безопасность всегда должна быть на первом месте.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    'Бюрократия? *щурится* Так любители называют нормальные процедуры. Когда на {register, select, tu {твоём} other {вашем}} корабле откажет жизнеобеспечение и понадобится аварийная стыковка, {register, select, tu {ты ещё скажешь} other {вы ещё скажете}} спасибо нашей «бюрократии». На ней станция и держится, когда всё остальное летит к чертям.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    '{captainRegister, select, tu {Твоя} other {Ваша}} правда. Прошу прощения за эти слова.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    'Пренебрежения в моих словах не было.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    'И всё-таки волокиты многовато.',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    'Совет по работе станции? Можно. Я двадцать лет управляю станциями и кое-что понял о том, как наладить дело. Вот что поможет {register, select, tu {тебе} other {вам}} лучше ладить с персоналом…',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful': 'Очень полезные сведения.',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks':
    'Спасибо за совет по работе.',
  'dialogue.kowalski_alpha_centauri.request_loan.accept':
    'Принимаю эти условия.',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    'Сперва обдумаю условия.',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    'Вот кредиты. Спасибо за заём.',
  'dialogue.kowalski_alpha_centauri.repay_loan.later':
    'Мне нужно ещё время, чтобы собрать всю сумму.',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    'Так-так, кто вернулся! {captainForm, select, masculine {Ты доказал делом} feminine {Ты доказала делом} other {Доказано делом}}: ты\u00a0— настоящий профессионал, {captainNamed, select, yes {{captainName}} other {капитан}}. С такими торговцами станция работает лучше. Что нужно?',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    'Рад снова вас видеть, капитан. Ваш профессиональный подход к работе станции отмечен. Чем могу помочь сегодня?',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    'Вы у нас уже завсегдатай. Ценю торговцев, которые соблюдают процедуры и уважают станцию. С чем пожаловали?',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    'Снова вы. Осваиваетесь, вижу, понимаете, как тут всё устроено. Это хорошо. Что нужно?',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    'Ещё один торговец. Сбор за стыковку оплачен{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}? Хорошо. Ведите дела профессионально, и проблем у нас не будет. По какому делу?',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '*{register, select, tu {Твой} other {Ваш}} заём надо вернуть сегодня, капитан: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. По правилам станции\u00a0— до конца дня.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '*Напоминание. {register, select, tu {Твой} other {Ваш}} заём: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. До срока: {days}. Правила станции: никаких отсрочек.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*Непогашенный заём: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. Осталось по правилам станции: {days}.*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    'Срочный заём? {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}… *проверяет записи* Судя по записям, дело {register, select, tu {ты знаешь, и положиться на тебя} other {вы знаете, и положиться на вас}} можно. Аванс одобрю, но вернуть его надо в течение {days, plural, one {# дня} few {# дней} many {# дней} other {# дня}}. Правила станции. Без исключений.',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    'Возврат займа принят. *сверяется с записями станции* {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, как договаривались. {register, select, tu {Обязательства ты выполняешь} other {Обязательства вы выполняете}} вовремя, это отмечено. На таком профессиональном отношении станция и держится.',
  'dialogue.kowalski_alpha_centauri.request_storage':
    'Хранение груза? Для проверенных торговцев у нас есть охраняемый склад. До {limit, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}} под таможенным замком. Профессионалам\u00a0— профессиональное обслуживание. Охрана по стандартному протоколу.',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm':
    'Это было бы очень кстати.',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    'Ценю профессиональное обслуживание.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    'Запрос на выдачу груза обработан. *открывает складскую опись станции* {register, select, tu {Твой} other {Ваш}} груз лежит под таможенным замком, по стандартному протоколу. Начинаю передачу на корабль. {register, select, tu {Учти} other {Учтите}}: больше, чем сейчас влезет в трюм, не передать.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    'Сперва освобожу место в трюме.',
  'dialogue.kowalski_alpha_centauri.region_talk':
    'Скопление Центавра. В основном фермы на фронтире. Зерна мы растим больше, чем съедаем, потому и цена пониже. С электроникой наоборот. Всё, где есть хоть одна микросхема, у нас привозное, и за дорогу берут с нас.',
  'dialogue.liu_wolf359.greeting.gamblingTalk': 'Расскажи про игорное дело.',
  'dialogue.liu_wolf359.greeting.askTip': 'Посоветуешь, как рисковать с умом?',
  'dialogue.liu_wolf359.greeting.requestLoan': 'Мне нужен срочный заём.',
  'dialogue.liu_wolf359.greeting.repayLoan': 'Хочу вернуть заём.',
  'dialogue.liu_wolf359.greeting.leave': 'Пока ничего. Ещё увидимся, Лаки.',
  'dialogue.liu_wolf359.gambling_talk':
    'Азартные игры? Не, так это любители зовут. Мне больше нравится «просчитанный риск с видами на прибыль». Понимаешь, народ играет осторожно: мелкие ставки, верные дела, ровный доход. А настоящие деньги? Они там, где расклад пугает всех остальных. Большой риск\u00a0— большой куш, вот так-то!',
  'dialogue.liu_wolf359.gambling_talk.philosophy':
    'Какая у тебя философия риска?',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds':
    'Как ты просчитываешь шансы?',
  'dialogue.liu_wolf359.gambling_talk.preferSafe':
    'Мне больше по душе вложения понадёжнее.',
  'dialogue.liu_wolf359.gambling_talk.interesting': 'Интересный взгляд.',
  'dialogue.liu_wolf359.risk_philosophy':
    'Философия? Простая: кто трясётся над деньгами, тот их не сделает. Хочешь сорвать банк\u00a0— умей и проиграть всё. Но вот в чём фокус: лихачить тут ни к чему. Надо понять, когда колода легла в твою пользу, и не струсить, а пойти ва-банк, как только настанет момент.',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment':
    'Как понять, что момент настал?',
  'dialogue.liu_wolf359.risk_philosophy.courage':
    'Тут нужна настоящая смелость.',
  'dialogue.liu_wolf359.risk_philosophy.goBroke':
    'По-моему, это верный способ разориться.',
  'dialogue.liu_wolf359.right_moment':
    'Ха! В колокольчик никто не позвонит. Тут надо читать стол. Посчитай, что знаешь, прикинь, что знают они, и смотри, кто потеет. Шансы хорошие, а никто ещё не заметил\u00a0— вот он, твой момент. А если об этом уже все болтают, садиться за стол поздно.',
  'dialogue.liu_wolf359.right_moment.earlyOrOut':
    'Либо раньше других, либо мимо.',
  'dialogue.liu_wolf359.odds_discussion':
    'Просчитать шансы? Вот тут большинство и ошибается: смотрят только на цифры. А в настоящем раскладе есть и то, чего не измеришь: отчаяние, жадность, страх, удачный момент. Рейс, который на бумаге сулит одни убытки, может оказаться чистым золотом, если знаешь, что нужных людей уже припекает.',
  'dialogue.liu_wolf359.odds_discussion.information':
    'Сведения\u00a0— тоже часть уравнения.',
  'dialogue.liu_wolf359.odds_discussion.psychology':
    'Психология важна не меньше математики.',
  'dialogue.liu_wolf359.odds_discussion.numbers': 'Но цифры не врут.',
  'dialogue.liu_wolf359.safe_investments':
    'Надёжные вложения? *посмеивается* Конечно, получишь свои 3\u00a0%, будешь крепко спать, в 70 лет спокойно уйдёшь на покой. Только пока ты осторожничаешь, большой куш срывает кто-то другой. Жизнь всё равно игра\u00a0— так пусть хоть будет интересной.',
  'dialogue.liu_wolf359.safe_investments.moreChances':
    'Может, мне стоит рисковать почаще.',
  'dialogue.liu_wolf359.safe_investments.bothApproaches':
    'В обоих подходах есть своя мудрость.',
  'dialogue.liu_wolf359.safe_investments.steadyReturns':
    'Останусь при ровном доходе.',
  'dialogue.liu_wolf359.ask_tip':
    'Совет, как рисковать? О, этого добра у меня навалом! Понимаешь, торговцы в основном мыслят мелко: боятся ставить по-крупному, когда карта прёт. Но вот кое-что, после чего ты, может, иначе взглянешь на свои шансы…',
  'dialogue.liu_wolf359.ask_tip.worthCredits':
    'На этом можно сделать серьёзные кредиты.',
  'dialogue.liu_wolf359.ask_tip.thanks': 'Спасибо за мудрость игрока, Лаки.',
  'dialogue.liu_wolf359.request_loan.accept':
    'По рукам. Спасибо, что ставишь на меня, Лаки.',
  'dialogue.liu_wolf359.request_loan.thinkOdds': 'Дай сначала прикинуть шансы.',
  'dialogue.liu_wolf359.repay_loan.pay': 'Вот кредиты. Спасибо, что выручил.',
  'dialogue.liu_wolf359.repay_loan.later':
    'Мне нужно ещё время, чтобы собрать всю сумму.',
  'dialogue.liu_wolf359.greeting.family':
    'О, {captainForm, select, masculine {сам король пожаловал} feminine {сама королева пожаловала} other {к нам крупный игрок}}! С возвращением за мой стол. Духу тебе теперь хватает и на высшую лигу. Что сегодня разыгрываем, {captainNamed, select, yes {{captainName}} other {партнёр}}?',
  'dialogue.liu_wolf359.greeting.trusted':
    'Так-так! Смотри-ка, кто освоил расклады. Входишь во вкус игры, а? Что привело тебя в уголок Лаки?',
  'dialogue.liu_wolf359.greeting.friendly':
    'Привет{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}! Приятно видеть того, кто не боится рискнуть. Казино всегда в выигрыше, но умный игрок знает, когда ставить по-крупному. Каков твой ход?',
  'dialogue.liu_wolf359.greeting.warm':
    'Что, тянет ещё сыграть? Люблю таких торговцев. Удача, говорят, любит смелых. Чем Лаки может помочь?',
  'dialogue.liu_wolf359.greeting.neutral':
    'Новый игрок за столом. Вопрос в том, {captainForm, select, masculine {ты играть пришёл} feminine {ты играть пришла} other {ты за игрой}} или просто посмотреть со стороны. Во что играем, капитан?',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*Насчёт той ставки, что я за тебя внёс: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, срок сегодня, а казино своё всегда забирает. Пора рассчитаться.*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*Напомню про твою ставку: {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, до срока осталось: {days}. Не затягивай с ней, ага?*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*Да, и с той ставки за тобой ещё {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. Осталось на часах: {days}.*',
  'dialogue.liu_wolf359.request_loan':
    'Срочный заём? *откидывается в кресле* {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}… А вот это интересно. Ко мне обычно ходят за ставкой, а не за займом. Но стиль у тебя что надо: иногда, когда фишек мало, надо удваивать. На возврат\u00a0— {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}, условия обычные. Играешь?',
  'dialogue.liu_wolf359.repay_loan':
    'Возвращаешь заём? *ухмыляется и смотрит в свой гроссбух* {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, точно в срок. Люблю игроков, которые знают, когда обналичить фишки и закрыть долги{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}. Видно, что ты понимаешь игру: дело не только в крупных выигрышах, а в том, чтобы оставаться за столом.',
  'dialogue.liu_wolf359.request_storage':
    'Подержать груз? Запросто. Есть у меня надёжное местечко в задней комнате: до {limit, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}}, подальше от липких рук и любопытных глаз. Считай это услугой между игроками. Иногда выигрыш надо припрятать до следующей большой игры, верно?',
  'dialogue.liu_wolf359.request_storage.confirm':
    'Это бы здорово помогло моей игре.',
  'dialogue.liu_wolf359.request_storage.decline':
    'Приятно, когда игроки друг за другом присматривают. Спасибо.',
  'dialogue.liu_wolf359.retrieve_cargo':
    'Забрать заначку? *идёт в заднюю комнату* Без проблем. Твоё добро заперто намертво: охрана лучше, чем в большинстве банков, а болтовни вдвое меньше. Сейчас перекину груз на твой корабль. Если в трюме тесновато, договоримся.',
  'dialogue.liu_wolf359.retrieve_cargo.decline':
    'Сперва освобожу немного места.',
  'dialogue.liu_wolf359.region_talk':
    'Пакт Сириуса, вот это стол! Богачи хотят жить вечно и за новое лекарство ещё и доплатят. Электроника? Со скидкой, её тут штампуют пачками. На микросхемы скидка, за исцеление чаевые. Правила заведения.',
};
export default RU;
