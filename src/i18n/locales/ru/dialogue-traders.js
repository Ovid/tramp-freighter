/**
 * @fileoverview Russian dialogue for Rusty, Wei Chen, and Whisper, and the
 * storage lines every storage NPC shares.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'dialogue.storage.storeAsk': 'Можно оставить здесь на хранение часть груза?',
  'dialogue.storage.retrieveAsk': 'Хочу забрать свой груз с хранения.',
  'dialogue.storage.retrieveConfirm': 'Сейчас выберу, что забрать.',

  'dialogue.rodriguez_procyon.request_storage':
    'Груз пристроить? Не вопрос, у меня за мастерской есть надёжное местечко. До {limit, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}}, ни непогоды, ни любопытных глаз. Считай, услуга между профи: нам, механикам, надо друг за дружку держаться, даже если ты по другую сторону гаечного ключа.',
  'dialogue.rodriguez_procyon.request_storage.confirm':
    'Это бы очень меня выручило.',
  'dialogue.rodriguez_procyon.request_storage.decline':
    'Спасибо за предложение, Расти.',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    'Груз забрать? Запросто, {captainNamed, select, yes {{captainName}} other {капитан}}. *уходит в заднюю комнату* Всё твоё добро цело и невредимо. Сейчас загрузим обратно на корабль. А если станет в трюме тесно\u00a0— только скажи, что-нибудь придумаем.',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline':
    'Надо сперва освободить место.',
  'dialogue.rodriguez_procyon.greeting.family':
    'Ну надо же{captainNamed, select, yes {, {captainName}} other {}}! Какие люди\u00a0— и снова у меня! Как твоя ласточка, не обижает? Хорошая она у тебя: сразу видно, как ты о ней заботишься. Чем старый Расти может сегодня помочь?',
  'dialogue.rodriguez_procyon.greeting.trusted':
    'Рад снова тебя видеть, {captainNamed, select, yes {{captainName}} other {капитан}}. Твоя ласточка раз от разу всё краше. Учишься ты с ней обращаться как надо. Что привело в мою мастерскую?',
  'dialogue.rodriguez_procyon.greeting.friendly':
    'Здорово{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}! Ну как твоя ласточка, хорошо себя ведёт? Я всегда вижу, когда капитан своё дело знает. Чем помочь?',
  'dialogue.rodriguez_procyon.greeting.warm':
    'Что, опять ко мне? Корабль у тебя смотрится прилично. Не то что ржавые вёдра, которые сюда еле доползают. Чего надо?',
  'dialogue.rodriguez_procyon.greeting.neutral':
    'Ещё один корабль, ещё один капитан. Дай угадаю{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}: что-то сломалось, и починить надо было ещё вчера. Ну, что за беда?',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*Насчёт займа, капитан… {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, и срок сегодня. Твоей ласточке нужен надёжный капитан.*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*Не забудь: за тобой {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, срок\u00a0— через {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}. Ласточка на тебя рассчитывает.*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*Кстати, за тобой ещё {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}. Времени на расплату\u00a0— {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.*',
  'dialogue.rodriguez_procyon.greeting.shipTalk':
    'Расскажи, как ухаживать за кораблём.',
  'dialogue.rodriguez_procyon.greeting.askTip':
    'Посоветуешь что-нибудь по уходу за кораблём?',
  'dialogue.rodriguez_procyon.greeting.requestLoan': 'Мне срочно нужен заём.',
  'dialogue.rodriguez_procyon.greeting.repayLoan': 'Хочу вернуть заём.',
  'dialogue.rodriguez_procyon.greeting.leave':
    'Пока ничего не нужно. Спасибо, Расти.',
  'dialogue.rodriguez_procyon.ship_talk':
    'Корабли\u00a0— они ведь живые. Не взаправду, но… характер у каждого свой. Причуды. Настроение. Ты к ним по-людски\u00a0— и они тебя домой довезут. Запустишь\u00a0— бросят посреди пустоты, когда меньше всего ждёшь. Твой корабль с тобой разговаривает, надо только научиться слушать.',
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    'Стараюсь хорошо заботиться о своём корабле.',
  'dialogue.rodriguez_procyon.ship_talk.maintenance':
    'Регулярное обслуживание\u00a0— важное дело.',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    'Для меня это просто машина.',
  'dialogue.rodriguez_procyon.ship_talk.interesting': 'Интересный взгляд.',
  'dialogue.rodriguez_procyon.ship_care':
    'Вот это по-нашему{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}! Капитан, который уважает свой корабль. Ласточка твою доброту припомнит, когда там станет туго. Видал я, как корабли прыгали выше головы ради капитанов, которые с ними по-хорошему. Это не просто обслуживание, это напарничество.',
  'dialogue.rodriguez_procyon.ship_care.team':
    'Мы с моим кораблём\u00a0— команда.',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'Она заслуживает самого лучшего ухода.',
  'dialogue.rodriguez_procyon.maintenance_matters':
    'Во-во! Обслуживание\u00a0— это не только чтоб ничего не ломалось, хотя и это важно. Это чтоб понимать, чем корабль дышит. Когда двигатель звучит иначе, когда корпус под нагрузкой играет, когда жизнеобеспечение с ритма сбивается. Кто понимает, тот там и выживает.',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    'А за чем именно следить?',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks':
    'Хороший совет. Спасибо.',
  'dialogue.rodriguez_procyon.what_to_watch':
    'Три числа. Выучи наизусть. Корпус ниже {hull, number}\u00a0%\u00a0— жди пробоины прямо в прыжке, и груз уйдёт в вакуум. Двигатель ниже {engine, number}\u00a0%\u00a0— может заглохнуть между системами. Жизнеобеспечение ниже {lifeSupport, number}\u00a0%\u00a0— старушка начнёт задыхаться, и ты вместе с ней. Держи все три выше\u00a0— и она никогда не подведёт.',
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    'Буду следить за её приборами.',
  'dialogue.rodriguez_procyon.just_machine':
    'Просто машина? *качает головой* Вот тут ты ошибаешься, {captainNamed, select, yes {{captainName}} other {капитан}}. У машин не бывает причуд, которые спасают тебе жизнь. Машины не лезут из кожи вон, когда тебе позарез надо. Твоя ласточка\u00a0— не просто железо да схемы, на ней твоя жизнь держится. Вот и обращайся с ней соответственно.',
  'dialogue.rodriguez_procyon.just_machine.maybeRight': 'Может, и твоя правда.',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    'Подумаю над твоими словами.',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'Для меня это всё равно просто машина.',
  'dialogue.rodriguez_procyon.ask_tip':
    'Запросто, {captainNamed, select, yes {{captainName}} other {капитан}}. {captainForm, select, masculine {Ты попал по адресу} feminine {Ты попала по адресу} other {Это ты по адресу}}. Двадцать лет с кораблями вожусь\u00a0— кой-чего понял, как их в добром здравии держать. Вот тебе одна штука, глядишь, и убережёт от лишних хлопот…',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'Это избавит меня от кучи проблем.',
  'dialogue.rodriguez_procyon.ask_tip.thanks': 'Спасибо за совет по уходу.',
  'dialogue.rodriguez_procyon.request_loan':
    'Срочный заём, значит? {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}… *вытирает руки о комбинезон* Слушай, я-то знаю, каково это: кораблю нужен ремонт, а в кошельке пусто. Кредитов я тебе подкину, но вернуть надо за {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}. По-честному?',
  'dialogue.rodriguez_procyon.request_loan.accept':
    'Условия принимаю. Спасибо.',
  'dialogue.rodriguez_procyon.request_loan.think': 'Надо сперва подумать.',
  'dialogue.rodriguez_procyon.repay_loan':
    'Заём вернуть? *вытирает руки о комбинезон* Приятно видеть, что ты держишь слово, {captainNamed, select, yes {{captainName}} other {капитан}}. {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, верно? Ласточка твоя будет гордиться: она любит, когда на капитана можно положиться.',
  'dialogue.rodriguez_procyon.repay_loan.pay':
    'Вот кредиты. Спасибо, что помогаешь.',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    'Мне нужно ещё немного времени, чтобы собрать кредиты.',
  'dialogue.rodriguez_procyon.region_talk':
    'Сфера Солнца, слушай сюда. Самый центр, народу битком, а правила толще, чем корпус. Что хорошо\u00a0— большие лаборатории: лекарства дешёвые, так что набивай аптечку. Что плохо\u00a0— зерно кусается. Людей тьма, а ферм ни одной. Кто привозит сюда зерно, улетает куда легче и куда богаче.',

  'dialogue.chen_barnards.greeting.friendly':
    'О, привет{captainNamed, select, yes {, {captainName}} other {{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}}}! Рада снова видеть. Корабль не подводит?',
  'dialogue.chen_barnards.greeting.warm':
    'А, это ты. Как дела идут? Корабль ещё не развалился?',
  'dialogue.chen_barnards.greeting.neutral':
    'Опять торговцы. Сбор за стыковку уплачен? Хорошо. Что нужно{captainForm, select, masculine {, приятель} feminine {, подруга} other {}}?',
  'dialogue.chen_barnards.greeting.cold':
    'Опять ты. Давай быстро. Работа ждёт.',
  'dialogue.chen_barnards.greeting.hostile':
    'Проблем не хочу. Говори, что надо, и проходи.',
  'dialogue.chen_barnards.greeting.smallTalk': 'Да так, поболтать. Как работа?',
  'dialogue.chen_barnards.greeting.askTip':
    'Дашь какой-нибудь совет от докера?',
  'dialogue.chen_barnards.greeting.aboutYou': 'Расскажи о себе.',
  'dialogue.chen_barnards.greeting.badDeals':
    'Я знаю, чем рискуешь в плохой сделке.',
  'dialogue.chen_barnards.greeting.authorities':
    'Посоветуешь, как не нажить проблем с властями?',
  'dialogue.chen_barnards.greeting.helpPeople':
    'Стараюсь помогать людям, когда могу.',
  'dialogue.chen_barnards.greeting.boreStation':
    '«Что там за дела на „Буровой-7“?»',
  'dialogue.chen_barnards.greeting.tanakaGossip':
    '«Знаешь что-нибудь про Танаку?»',
  'dialogue.chen_barnards.greeting.tanakaProgress': '«Как там сейчас Танака?»',
  'dialogue.chen_barnards.greeting.leave': 'Пока ничего. Береги себя.',
  'dialogue.chen_barnards.afterStory.advice': 'А мне что посоветуешь?',
  'dialogue.chen_barnards.afterStory.thanks':
    'Спасибо, что делишься этим со мной.',
  'dialogue.chen_barnards.small_talk':
    'Работа есть работа. Доки сами собой не управятся. Корабли приходят, корабли уходят. Одни капитаны дело знают, другие… ну, со временем учишься различать.',
  'dialogue.chen_barnards.small_talk.boring': 'Звучит скучно.',
  'dialogue.chen_barnards.small_talk.honest':
    'Честная работа\u00a0— хорошая работа.',
  'dialogue.chen_barnards.small_talk.getBack': 'Не буду отвлекать от работы.',
  'dialogue.chen_barnards.boring_response':
    'Скучно? Тебе, может, и да. Но каждый корабль, что пристыковался без беды, каждый груз, что дошёл куда надо… это важно. Не всё важное обязано быть захватывающим.',
  'dialogue.chen_barnards.boring_response.sorry':
    'Твоя правда. Прости, прозвучало пренебрежительно.',
  'dialogue.chen_barnards.boring_response.ifYouSay': 'Ну, тебе виднее.',
  'dialogue.chen_barnards.honest_work':
    'Точно. Раньше думала, азарт\u00a0— это всё. Приключения, риск, большой куш… потом поумнела. Работа постоянная, деньги постоянные, под ногами твёрдо. Это чего-то да стоит.',
  'dialogue.chen_barnards.honest_work.story': 'Похоже, за этим целая история.',
  'dialogue.chen_barnards.honest_work.wise':
    'Мудрые слова. Спасибо за разговор.',
  'dialogue.chen_barnards.honest_work_story':
    'Вэй Чэнь долго смотрит на вас. «Может, и так. Спроси ещё раз, когда узнаю тебя получше».',
  'dialogue.chen_barnards.honest_work_story.holdYou':
    'Справедливо. Ловлю на слове.',
  'dialogue.chen_barnards.backstory.trusted':
    'Раз уж спрашиваешь… сама была капитаном. На своём корабле. «Счастливая жила». Думала, умная: рисковала там, где другие не станут. Одна плохая сделка не с теми людьми, и… в общем, теперь работаю в доках. Корабля нет, команду разбросало. Но я ещё здесь.',
  'dialogue.chen_barnards.backstory.other':
    'Был когда-то свой корабль. Пошла на плохую сделку, поверила не тем людям. Потеряла всё. Но это дела давние. В доках мне неплохо.',
  'dialogue.chen_barnards.backstory.sorry': 'Сочувствую. Жаль, что так вышло.',
  'dialogue.chen_barnards.backstory.whatDeal': 'А что за сделка?',
  'dialogue.chen_barnards.backstory.mistakes': 'Все мы ошибаемся.',
  'dialogue.chen_barnards.backstory_2':
    'Спасибо. Главное\u00a0— урок усвоила. Теперь помогаю другим капитанам на те же грабли не наступать. Много тут проходит молодых да горячих, думают, всё знают. Стараюсь дать дельный совет, когда слушают.',
  'dialogue.chen_barnards.bad_deal':
    'Та сделка? Рейс с грузом для одного посредника. Клялся, что бумаги чистые. Не были они чистые. Таможня корабль арестовала, а посредник исчез со всем, что я вложила. Главное\u00a0— урок усвоила. Теперь помогаю другим капитанам на те же грабли не наступать.',
  'dialogue.chen_barnards.wei_advice':
    'Две вещи. Прежде чем бить по рукам, узнай, с кем имеешь дело: поспрашивай, проверь, что за ним числится. И никогда не ставь всё на один рейс. Держи запас, чтобы плохая сделка ударила, а не потопила. Жаль, мне этого никто не сказал.',
  'dialogue.chen_barnards.wei_advice.remember': 'Запомню.',
  'dialogue.chen_barnards.ask_tip':
    'Совет от докера? Можно. Не первый год в этих доках, кое-что усвоила\u00a0— как груз и корабли сберечь. Вот, может, пригодится тебе там…',
  'dialogue.chen_barnards.ask_tip.helpful': 'Очень полезно. Спасибо!',
  'dialogue.chen_barnards.ask_tip.appreciate': 'Буду знать. Спасибо.',
  'dialogue.chen_barnards.bad_deal_sympathy':
    'Да… По глазам вижу. Тяжёлый выбор за плечами, верно? В секторе не всегда есть чистые варианты. Иногда делаешь то, что надо, лишь бы выжить. Понимаю.',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'Именно. Иногда хорошего выбора просто нет.',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'Стараюсь поступать лучше, когда могу.',
  'dialogue.chen_barnards.bad_deal_sympathy.survival': 'Главное\u00a0— выжить.',
  'dialogue.chen_barnards.authority_advice':
    'Власти покоя не дают? Слушай, немало видела капитанов, что с законом не поладили. Лучший совет? Не высовывайся, плати штрафы и не давай им новых поводов тебя замечать. Время лечит почти любые обиды, если ему не мешать.',
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'Хороший совет. Спасибо за предупреждение.',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'Иногда они сами не дают жить по закону.',
  'dialogue.chen_barnards.good_karma_response':
    'Приятно слышать. Сектору такие люди нужны. Слишком многие капитаны думают только о себе. Когда помогаешь другим, слух расходится. И смотрят на тебя уже по-другому.',
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'Всем нам надо приглядывать друг за другом.',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'Мне кажется, так правильно.',
  'dialogue.chen_barnards.station_gossip.ready':
    '«Инженер работает в дальнем ангаре. Танака. Всё больше сама по себе. С приводами что-то делает\u00a0— мне такого не понять». Она бросает взгляд в сторону инженерного сектора. «У тебя за плечами уже немало систем, может, с тобой и поговорит. Загляни к ней, как снова пристыкуешься».',
  'dialogue.chen_barnards.station_gossip.notYet':
    '«Инженер работает в дальнем ангаре. Танака. Всё больше сама по себе. С приводами что-то делает\u00a0— мне такого не понять». Она пожимает плечами. «Только говорит не с каждым. Сперва хочет видеть, что человек и правда много где побывал, а до тех пор и не взглянет. Понять её можно».',
  'dialogue.chen_barnards.station_gossip.keepInMind': '«Буду иметь в виду».',
  'dialogue.chen_barnards.station_gossip.driveSystems': '«А что за приводы?»',
  'dialogue.chen_barnards.drive_systems':
    '«Не скажу». Вэй Чэнь пожимает плечами. «Слышала раз, как она что-то бормотала про дальность. Чтобы корабль ушёл дальше, чем ему положено. Спроси у неё, если станет с тобой говорить».',
  'dialogue.chen_barnards.drive_systems.maybe': '«Может, и спрошу».',
  'dialogue.chen_barnards.tanaka_gossip':
    '«Ей для исследований вечно чего-то не хватает. Электроника, лекарства\u00a0— такое вот. Привези {quantity, plural, one {# единицу} few {# единицы} many {# единиц} other {# единицы}} того или другого\u00a0— она заметит». Вэй Чэнь понижает голос. «Просить о помощи не станет, но и не откажется».',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '«Буду знать. Спасибо».',
  // Choice text takes no parameters: the number is TANAKA_SUPPLY_CONFIG.QUANTITY
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '«5 единиц? Это мне по силам».',
  'dialogue.chen_barnards.tanaka_progress':
    '«Танака про тебя вспоминает. Оттаивает, но осторожничает. Вози ей и дальше всё для исследований\u00a0— электронику или лекарства. Она замечает, хоть и не говорит».',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '«Буду возить дальше».',
  'dialogue.chen_barnards.tanaka_progress.headsUp': '«Спасибо, что говоришь».',
  'dialogue.chen_barnards.region_talk':
    'Сфера Солнца. Тесно, везде правила, везде инспекторы. Зато лаборатории большие, так что лекарства тут дешёвые. Зерно? Зерно дорогое. Ртов слишком много, земли слишком мало.',

  'dialogue.whisper_sirius.request_storage':
    '{register, select, tu {Хранение груза… Для ценных клиентов я держу надёжные помещения. До {limit, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}}, в полной сохранности до твоего возвращения. Считай это услугой между партнёрами.} other {Хранение груза… Для ценных клиентов я держу надёжные помещения. До {limit, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}}, в полной сохранности до вашего возвращения. Считайте это услугой между партнёрами.}}',
  'dialogue.whisper_sirius.request_storage.confirm':
    'Это было бы очень кстати.',
  'dialogue.whisper_sirius.request_storage.decline':
    'Хорошо знать, что есть такая возможность.',
  'dialogue.whisper_sirius.retrieve_cargo':
    '{register, select, tu {Возврат груза… Да, твои вещи в сохранности. Я распоряжусь перенести их на твой корабль. Учти: если трюм полон, кое-что, возможно, придётся оставить на хранении.} other {Возврат груза… Да, ваши вещи в сохранности. Я распоряжусь перенести их на ваш корабль. Учтите: если трюм полон, кое-что, возможно, придётся оставить на хранении.}}',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    'Нужно сперва освободить место.',
  'dialogue.whisper_sirius.greeting.trusted':
    '{register, select, tu {Я ждала тебя{captainNamed, select, yes {, {captainName}} other {}}. Нам нужно поговорить.} other {Я ждала вас{captainNamed, select, yes {, {captainName}} other {{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}}}. Нам нужно поговорить.}}',
  'dialogue.whisper_sirius.greeting.friendly':
    '{register, select, tu {Рада тебя видеть. У меня есть кое-что интересное.} other {Рада вас видеть. У меня есть кое-что интересное.}}',
  'dialogue.whisper_sirius.greeting.warm':
    '{register, select, tu {А, знакомое лицо. Ищешь сведения?} other {А, знакомое лицо. Ищете сведения?}}',
  'dialogue.whisper_sirius.greeting.neutral':
    '{register, select, tu {Добро пожаловать. Мой товар\u00a0— сведения. Что тебе нужно?} other {Добро пожаловать{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}. Мой товар\u00a0— сведения. Что вам нужно?}}',
  'dialogue.whisper_sirius.greeting.cold': 'Сведения стоят кредитов.',
  'dialogue.whisper_sirius.greeting.wanted':
    '{register, select, tu {Я слышала, тобой заинтересовались власти.} other {Я слышала, вами заинтересовались власти.}}',
  'dialogue.whisper_sirius.greeting.outlaws':
    '{register, select, tu {Говорят, у тебя появились любопытные связи в преступном мире.} other {Говорят, у вас появились любопытные связи в преступном мире.}}',
  'dialogue.whisper_sirius.greeting.clean':
    '{register, select, tu {Твоя чистая репутация, знаешь ли, открывает некоторые двери.} other {Ваша чистая репутация, знаете ли, открывает некоторые двери.}}',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '{register, select, tu {\n\n*Срок твоего займа истекает сегодня. Сумма: {credits}. Возврат ожидается.*} other {\n\n*Срок вашего займа истекает сегодня. Сумма: {credits}. Возврат ожидается.*}}',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '{register, select, tu {\n\n*Напоминание: срок твоего займа истекает через {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}. Сумма: {credits}.*} other {\n\n*Напоминание: срок вашего займа истекает через {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}. Сумма: {credits}.*}}',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*Непогашенный заём: {credits}. До срока: {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.*',
  'dialogue.whisper_sirius.greeting.intel':
    '{captainRegister, select, tu {Расскажи, какие сведения ты продаёшь.} other {Расскажите, какие сведения вы продаёте.}}',
  'dialogue.whisper_sirius.greeting.askTip':
    '{captainRegister, select, tu {Дашь мне совет по торговле?} other {Дадите мне совет по торговле?}}',
  'dialogue.whisper_sirius.greeting.requestLoan': 'Мне срочно нужен заём.',
  'dialogue.whisper_sirius.greeting.repayLoan': 'Хочу вернуть заём.',
  'dialogue.whisper_sirius.greeting.patrols':
    'Мне нужны сведения о маршрутах патрулей.',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    'Есть сведения о делах преступников?',
  'dialogue.whisper_sirius.greeting.allKinds':
    '{captainRegister, select, tu {Говорят, ты ведёшь дела с самыми разными людьми.} other {Говорят, вы ведёте дела с самыми разными людьми.}}',
  'dialogue.whisper_sirius.greeting.leave': 'Пока ничего. До следующего раза.',
  'dialogue.whisper_sirius.intel_business':
    'Сведения\u00a0— самый ценный товар в секторе. Состояние рынков, расписания рейсов, привычки таможни… Я знаю, что, куда и когда движется. Знание, верно применённое, становится прибылью.',
  'dialogue.whisper_sirius.intel_business.whatKind':
    '{captainRegister, select, tu {Какие у тебя есть сведения?} other {Какие у вас есть сведения?}}',
  'dialogue.whisper_sirius.intel_business.cost':
    '{captainRegister, select, tu {Сколько стоят твои услуги?} other {Сколько стоят ваши услуги?}}',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    'Интересно. Возможно, я ещё вернусь.',
  'dialogue.whisper_sirius.intel_details.trusted':
    'Клиентов, которым доверяю, я предупреждаю заранее. Таможенные рейды, графики досмотров, повадки патрулей. Сведения, благодаря которым грузовой манифест остаётся… гибким.',
  'dialogue.whisper_sirius.intel_details.friendly':
    'Анализ рынка, грузовые манифесты, движение цен. До меня доходят и слухи, одни надёжнее других. С постоянными клиентами я делюсь лучшими источниками.',
  'dialogue.whisper_sirius.intel_details.basic':
    '{register, select, tu {Основные данные о рынке, расписания рейсов, общие новости сектора. Обычный набор. Заслужи моё расположение\u00a0— и откроется доступ к… более глубоким сведениям.} other {Основные данные о рынке, расписания рейсов, общие новости сектора. Обычный набор. Заслужите моё расположение\u00a0— и откроется доступ к… более глубоким сведениям.}}',
  'dialogue.whisper_sirius.intel_details.useful':
    'Это может очень пригодиться.',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    'Предпочитаю добывать сведения самостоятельно.',
  'dialogue.whisper_sirius.intel_prices.family':
    'Для семьи… сведения текут свободно. Считай это вложением в наш общий успех.',
  'dialogue.whisper_sirius.intel_prices.trusted':
    'Для тех, кому я доверяю, цены особые. На пятнадцать процентов ниже обычных. Доверие\u00a0— редкий товар, и я вознаграждаю его по достоинству.',
  'dialogue.whisper_sirius.intel_prices.warm':
    'Постоянным клиентам\u00a0— скромная скидка. На десять процентов ниже объявленных цен. У верности есть свои преимущества, даже в торговле сведениями.',
  'dialogue.whisper_sirius.intel_prices.standard':
    'Цены обычные. Кредиты за сведения, сведения за кредиты. Простая сделка.',
  'dialogue.whisper_sirius.intel_prices.fair':
    '{captainRegister, select, tu {Справедливо. Твои услуги могут мне понадобиться.} other {Справедливо. Ваши услуги могут мне понадобиться.}}',
  'dialogue.whisper_sirius.intel_prices.keepInMind': 'Буду иметь в виду.',
  'dialogue.whisper_sirius.ask_tip':
    '{register, select, tu {Знание, которым делятся, умножается. У меня есть кое-что, что может тебя заинтересовать…} other {Знание, которым делятся, умножается. У меня есть кое-что, что может вас заинтересовать…}}',
  'dialogue.whisper_sirius.ask_tip.appreciate': 'Спасибо за сведения.',
  'dialogue.whisper_sirius.ask_tip.useful': 'Полезно. Спасибо.',
  'dialogue.whisper_sirius.request_loan':
    'Срочный заём… {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}\u00a0— сумма немалая. Но доверие, раз возникнув, требует уважения. Я могу это устроить, при условии что возврат последует в течение {days, plural, one {# дня} few {# дней} many {# дней} other {# дня}}.',
  'dialogue.whisper_sirius.request_loan.accept': 'Условия принимаю.',
  'dialogue.whisper_sirius.request_loan.think': 'Мне нужно подумать.',
  'dialogue.whisper_sirius.repay_loan':
    '{register, select, tu {Возврат займа… Да, вижу запись. {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, как условлено. Твоя обязательность замечена и оценена.} other {Возврат займа… Да, вижу запись. {amount, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}, как условлено. Ваша обязательность замечена и оценена.}}',
  'dialogue.whisper_sirius.repay_loan.pay': 'Вот кредиты.',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    'Мне нужно больше времени, чтобы собрать кредиты.',
  'dialogue.whisper_sirius.authority_intel':
    '{register, select, tu {Маршруты патрулей… Щекотливые сведения. Но в твоём положении они могут оказаться жизненно важными. Власти держатся предсказуемых маршрутов: этого требует эффективность. Я могу поделиться тем, что знаю, но такие сведения стоят дороже.} other {Маршруты патрулей… Щекотливые сведения. Но в вашем положении они могут оказаться жизненно важными. Власти держатся предсказуемых маршрутов: этого требует эффективность. Я могу поделиться тем, что знаю, но такие сведения стоят дороже.}}',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    'Мне пригодится любая помощь.',
  'dialogue.whisper_sirius.authority_intel.layLow':
    'Может, лучше залечь на дно.',
  'dialogue.whisper_sirius.outlaw_intel':
    '{register, select, tu {Дела преступников… При твоей чистой репутации это любопытная просьба. Власти хорошо заплатили бы за такие сведения. Я могу рассказать об известных тропах контрабандистов и пиратских убежищах, но подумай как следует: подобное знание меняет то, как на тебя смотрят другие.} other {Дела преступников… При вашей чистой репутации это любопытная просьба. Власти хорошо заплатили бы за такие сведения. Я могу рассказать об известных тропах контрабандистов и пиратских убежищах, но подумайте как следует: подобное знание меняет то, как на вас смотрят другие.}}',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    'Мне надо знать, какие угрозы там ждут.',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    'Пожалуй, в неведении безопаснее.',
  'dialogue.whisper_sirius.threats_out_there':
    '{register, select, tu {Тогда слушай внимательно. Пираты выбирают добычу, а не натыкаются на неё. Самые безопасные трассы: {systems}. Но и там ничто не гарантировано. В пределах {distance, plural, one {# светового года} few {# световых лет} many {# световых лет} other {# светового года}} от Солнца трассы спорные, и пираты часто выходят там на охоту. Дальше трассы принадлежат им.} other {Тогда слушайте внимательно. Пираты выбирают добычу, а не натыкаются на неё. Самые безопасные трассы: {systems}. Но и там ничто не гарантировано. В пределах {distance, plural, one {# светового года} few {# световых лет} many {# световых лет} other {# светового года}} от Солнца трассы спорные, и пираты часто выходят там на охоту. Дальше трассы принадлежат им.}}',
  'dialogue.whisper_sirius.threats_out_there.whatElse':
    'Что ещё их привлекает?',
  'dialogue.whisper_sirius.what_draws_them':
    '{register, select, tu {Они читают манифесты: трюм ценой в {low} привлекает их взгляд, ценой в {high}\u00a0— удерживает. Двигатель ниже {engine, number}\u00a0% говорит, что тебе не уйти. А деликатная доставка в трюме… о ней они, похоже, знают всегда. Помогут хорошие датчики: заметишь их раньше, чем они тебя. Водись с преступниками\u00a0— и трассы станут дружелюбнее; заслужи доверие властей\u00a0— и патрули будут рядом.} other {Они читают манифесты: трюм ценой в {low} привлекает их взгляд, ценой в {high}\u00a0— удерживает. Двигатель ниже {engine, number}\u00a0% говорит, что вам не уйти. А деликатная доставка в трюме… о ней они, похоже, знают всегда. Помогут хорошие датчики: заметите их раньше, чем они вас. Водитесь с преступниками\u00a0— и трассы станут дружелюбнее; заслужите доверие властей\u00a0— и патрули будут рядом.}}',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    'Теперь ясно, чего остерегаться.',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    '{register, select, tu {Верно. Сведения стекаются со всех концов сектора. Твоя… сложная репутация открывает двери, закрытые для других. {captainForm, select, masculine {«Он друг»,\u00a0— говорят одни. «Он враг»,\u00a0— говорят другие.} feminine {«Она друг»,\u00a0— говорят одни. «Она враг»,\u00a0— говорят другие.} other {Одни видят в тебе друга, другие\u00a0— врага.}} В моём деле это делает тебя очень интересной фигурой.} other {Верно. Сведения стекаются со всех концов сектора. Ваша… сложная репутация открывает двери, закрытые для других. {captainForm, select, masculine {«Он друг»,\u00a0— говорят одни. «Он враг»,\u00a0— говорят другие.} feminine {«Она друг»,\u00a0— говорят одни. «Она враг»,\u00a0— говорят другие.} other {Одни видят в вас друга, другие\u00a0— врага.}} В моём деле это делает вас очень интересной фигурой.}}',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    'Стараюсь не закрывать ни одну дверь.',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    'Иногда приходится выбирать сторону.',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    'Репутация\u00a0— всего лишь ещё один инструмент.',
  'dialogue.whisper_sirius.region_talk':
    '{register, select, tu {Пакт Сириуса. Богат и стареет в комфорте. Каждый здесь хочет ещё десять лет жизни, и это прибавляет наценку к лекарствам. Электронику же здесь производят в изобилии, и это сбивает цену. Выводы за тобой.} other {Пакт Сириуса. Богат и стареет в комфорте. Каждый здесь хочет ещё десять лет жизни, и это прибавляет наценку к лекарствам. Электронику же здесь производят в изобилии, и это сбивает цену. Выводы за вами.}}',
};
export default RU;
