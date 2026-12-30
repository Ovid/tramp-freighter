/**
 * @fileoverview Russian messages for Yuki and Yumi Tanaka, and the karma and
 * faction asides other NPCs add.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'dialogue.tanaka_barnards.greeting.readyPavonis':
    '«Можно отправляться в рейс к Павлину».',
  'dialogue.tanaka_barnards.greeting.finalPreparations':
    '«{captainRegister, select, tu {Расскажи} other {Расскажите}} о последних приготовлениях».',
  'dialogue.tanaka_barnards.greeting.vasquezUnderstood':
    '«Васкес всё понимает и обо всём позаботится».',
  'dialogue.tanaka_barnards.greeting.personalRequest':
    '«Насчёт той личной просьбы…»',
  'dialogue.tanaka_barnards.greeting.impressiveWork':
    '«{captainRegister, select, tu {Твоя} other {Ваша}} работа впечатляет, Танака. Корабль словно другой».',
  'dialogue.tanaka_barnards.greeting.readyPrototype':
    '«Можно устанавливать прототип».',
  'dialogue.tanaka_barnards.greeting.worthTheTrip':
    '«Пришлось поискать, но дело того стоило».',
  'dialogue.tanaka_barnards.greeting.whatDoYouNeed':
    '«Что {captainRegister, select, tu {тебе} other {вам}} нужно?»',
  'dialogue.tanaka_barnards.greeting.dataWorkedOut':
    '«Хорошо, что данные пригодились. Корабль отлично слушался руля».',
  'dialogue.tanaka_barnards.greeting.fieldTest':
    '«Речь шла о полевых испытаниях?»',
  'dialogue.tanaka_barnards.greeting.bringSupplies':
    '«Вот материалы для {captainRegister, select, tu {твоих} other {ваших}} исследований».',
  'dialogue.tanaka_barnards.greeting.askWork':
    '{captainRegister, select, tu {Расскажи о своей работе.} other {Расскажите о своей работе.}}',
  'dialogue.tanaka_barnards.greeting.askYourself':
    '{captainRegister, select, tu {Расскажи о себе.} other {Расскажите о себе.}}',
  'dialogue.tanaka_barnards.greeting.goodbye':
    'Приятно было повидаться. {captainRegister, select, tu {Береги себя.} other {Берегите себя.}}',
  'dialogue.tanaka_barnards.about_work':
    '«Я проектирую приводы. Мой отец создал первый привод Танаки\u00a0— тот, что стоит на {register, select, tu {твоём} other {вашем}} корабле. Я работаю над улучшениями. А именно\u00a0— над усилителем дальности, который сможет вывести корабль за пределы сети червоточин». Она делает паузу. «Далеко за пределы».',
  'dialogue.tanaka_barnards.about_work.howFar': '«Насколько далеко?»',
  'dialogue.tanaka_barnards.about_work.ambitious': '«Смелый замысел».',
  'dialogue.tanaka_barnards.range_extender':
    '«Дельта Павлина. Девятнадцать и восемьдесят девять сотых светового года от Солнца. Червоточины туда нет. Корабли колонистов ползли годами. За один прыжок этот путь не проделал ещё никто». Её глаза загораются\u00a0— других проявлений чувств вы у неё не видели. «С усилителем дальности это возможно. Один прыжок. В один конец».',
  'dialogue.tanaka_barnards.range_extender.whyPavonis':
    '«Почему именно Дельта Павлина?»',
  'dialogue.tanaka_barnards.range_extender.oneWay':
    '«В один конец? На такое непросто решиться».',
  'dialogue.tanaka_barnards.range_extender.leave': '«Интересно. Мне пора».',
  'dialogue.tanaka_barnards.why_pavonis':
    '«Судя по данным, условия там пригодны для жизни. Но дело не только в этом. Туда улетела моя сестра. На корабле колонистов „Меридиан“, десять лет назад. В один конец». Она отводит взгляд. «Я хочу её найти».',
  'dialogue.tanaka_barnards.why_pavonis.hopeYouFind':
    '«Надеюсь, {captainRegister, select, tu {ты её найдёшь} other {вы её найдёте}}».',
  'dialogue.tanaka_barnards.why_pavonis.mightNot':
    '«Столько времени прошло. Возможно, её уже…»',
  'dialogue.tanaka_barnards.might_not':
    '«Вероятности мне известны». В её голосе лёд. «Я просчитала их во всех подробностях. {register, select, tu {Не читай} other {Не читайте}} мне лекций о том, что я и так знаю».',
  'dialogue.tanaka_barnards.might_not.apologise':
    '«{captainRegister, select, tu {Прости} other {Простите}}. У меня и в мыслях не было…»',
  'dialogue.tanaka_barnards.might_not.fairEnough': '«Справедливо».',
  'dialogue.tanaka_barnards.one_way':
    '«Да. Усилитель дальности одноразовый. Прыжок на двадцать световых лет требует… значительной энергии. Вернуться можно, только если у Дельты Павлина есть инфраструктура червоточин». Она пожимает плечами. «Вероятнее всего, её нет».',
  'dialogue.tanaka_barnards.one_way.wouldYouJump':
    '«И {captainRegister, select, tu {ты решишься} other {вы решитесь}} на такой прыжок?»',
  'dialogue.tanaka_barnards.one_way.goodLuck': '«Что ж, удачи».',
  'dialogue.tanaka_barnards.backstory':
    '«Моим отцом был Кэндзи Танака. Он изобрёл привод, который носит наше имя. Погиб в испытательном полёте, когда мне было двенадцать». Она говорит без тени сантиментов. «Я продолжила его работу. Подняла эффективность на тридцать два процента. Но усилитель дальности\u00a0— моя собственная разработка».',
  'dialogue.tanaka_barnards.backstory.proud':
    '«Он бы {captainRegister, select, tu {тобой} other {вами}} гордился».',
  'dialogue.tanaka_barnards.backstory.askSister':
    '«Что случилось с {captainRegister, select, tu {твоей} other {вашей}} сестрой?»',
  'dialogue.tanaka_barnards.backstory.thanks':
    '«Понимаю. Спасибо за откровенность».',
  'dialogue.tanaka_barnards.proud':
    'Она долго молчит. «Возможно. Результаты он ценил выше чувств. Я тоже». Но что-то в её лице говорит об обратном.',
  'dialogue.tanaka_barnards.proud.peopleMatter':
    '«Результаты важны. Но и люди тоже».',
  'dialogue.tanaka_barnards.proud.understand': '«Понимаю».',
  'dialogue.tanaka_barnards.sister':
    '«Юми. На три года старше меня. Блестящий биолог. Записалась в колонисты на „Меридиан“ и никому не сказала. Оставила записку». Танака стискивает зубы. «Я не говорила с ней десять лет. У „Меридиана“ нет связи с Солнцем».',
  'dialogue.tanaka_barnards.sister.reachPavonis':
    '«Вот почему {captainRegister, select, tu {ты стремишься} other {вы стремитесь}} к Дельте Павлина».',
  'dialogue.tanaka_barnards.sister.sympathy': '«Мне очень жаль».',
  'dialogue.tanaka_barnards.mission_1_offer':
    '«Мне нужны полевые испытания новой калибровки привода. Три прыжка с изменённой прошивкой. Корабль {register, select, tu {твой, маршрут твой} other {ваш, маршрут ваш}}. Мне нужна только телеметрия». Она показывает чип с данными. «Вознаграждение: десять тысяч кредитов и полное восстановление двигателя».',
  'dialogue.tanaka_barnards.mission_1_offer.accept':
    '«Берусь. Три прыжка, телеметрия».',
  'dialogue.tanaka_barnards.mission_1_offer.later':
    '«Не сейчас. Может быть, позже».',
  'dialogue.tanaka_barnards.mission_1_accepted':
    '«Хорошо. Прошивка уже загружается. {register, select, tu {Летай своими обычными маршрутами} other {Летайте своими обычными маршрутами}}\u00a0— чип всё запишет автоматически». Она снова поворачивается к рабочему месту. «Три прыжка. Потом {register, select, tu {возвращайся} other {возвращайтесь}}».',
  'dialogue.tanaka_barnards.mission_1_accepted.done':
    '«{captainRegister, select, tu {Считай} other {Считайте}}, что дело сделано».',
  'dialogue.tanaka_barnards.mission_1_complete':
    '«Превосходные данные. Гармонические колебания отклоняются от расчётных не более чем на два процента». Она скачивает телеметрию и переводит вам оплату. «{register, select, tu {Твой} other {Ваш}} двигатель полностью восстановлен, как и было обещано».',
  'dialogue.tanaka_barnards.mission_1_complete.whatsNext': '«Что дальше?»',
  'dialogue.tanaka_barnards.mission_1_complete.pleasure':
    '«Приятно иметь дело».',
  'dialogue.tanaka_barnards.mission_2_offer':
    '«Усилителю дальности нужна экзотическая материя\u00a0— особые изотопы. Их находят только на станциях дальше пятнадцати световых лет от Солнца. Мне нужно пять образцов». Она передаёт вам модуль сканера. «Они есть не на каждой дальней станции. Сканер подскажет при стыковке».',
  'dialogue.tanaka_barnards.mission_2_offer.keepEyesOpen':
    '«Буду в пути смотреть в оба».',
  'dialogue.tanaka_barnards.mission_2_offer.lotOfSearching':
    '«Похоже, искать придётся долго».',
  'dialogue.tanaka_barnards.mission_2_accepted':
    '«Сканер подключается к датчикам {register, select, tu {твоего} other {вашего}} корабля. При стыковке с дальними станциями он сообщит о пригодных образцах». Она делает паузу. «Оплата по завершении: тридцать тысяч кредитов и улучшение датчиков».',
  'dialogue.tanaka_barnards.mission_2_accepted.findThem': '«Я их найду».',
  'dialogue.tanaka_barnards.mission_2_complete':
    '«Все пять образцов. Изотопные сигнатуры…» Она тщательно проверяет каждый. «Идеальны. Они станут основой рабочего тела усилителя дальности». Она устанавливает на ваш корабль улучшение датчиков. «{register, select, tu {{captainForm, select, masculine {Ты это заслужил} feminine {Ты это заслужила} other {Награда заслуженная}}} other {Вы это заслужили{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}}}».',
  'dialogue.tanaka_barnards.mission_2_complete.whatComesNext': '«Что теперь?»',
  'dialogue.tanaka_barnards.mission_3_offer':
    '«Прототип усилителя дальности готов к установке. {register, select, tu {Твой} other {Ваш}} корабль должен быть в хорошем состоянии: корпус\u00a0— минимум семьдесят процентов, двигатель\u00a0— восемьдесят». Она оценивающе смотрит на ваш корабль. «Я установлю его сама, затем проведу диагностику».',
  'dialogue.tanaka_barnards.mission_3_offer.install':
    '«{captainRegister, select, tu {Устанавливай} other {Устанавливайте}}. Посмотрим, на что способен этот привод».',
  'dialogue.tanaka_barnards.mission_3_offer.repairFirst':
    '«Сперва мне надо привести корабль в порядок».',
  'dialogue.tanaka_barnards.mission_3_accepted':
    '«Установка завершена. До активации усилитель дальности бездействует и обычной работе не помешает». Она вытирает руки. «{register, select, tu {Дай} other {Дайте}} мне минуту на диагностику, потом поговорим».',
  'dialogue.tanaka_barnards.mission_3_accepted.thankYou': '«Спасибо, Танака».',
  'dialogue.tanaka_barnards.mission_3_complete':
    '«Все показатели в норме. Прототип стабилен». Она переводит вам оплату и смотрит на вас уже по-другому\u00a0— почти с доверием. «Мне нужно кое-что ещё. Кое-что личное».',
  'dialogue.tanaka_barnards.mission_3_complete.nameIt':
    '«{captainRegister, select, tu {Только скажи} other {Только скажите}}».',
  'dialogue.tanaka_barnards.mission_3_complete.hearYouOut':
    '«{captainRegister, select, tu {Я тебя выслушаю} other {Я вас выслушаю}}».',
  'dialogue.tanaka_barnards.mission_4_offer':
    '«Капитан Васкес из системы Эпсилон Эридана знает мою сестру. Много лет назад они служили вместе». Она медлит\u00a0— впервые на ваших глазах её покидает уверенность. «Я написала письмо. Для Юми. На случай… на случай, если она будет там, когда мы прилетим. {register, select, tu {Доставишь} other {Доставите}} его? Капитан Васкес знает, как с ним поступить».',
  'dialogue.tanaka_barnards.mission_4_offer.deliverPersonally':
    '«Конечно. Передам лично в руки».',
  'dialogue.tanaka_barnards.mission_4_offer.takeCare': '«Я этим займусь».',
  'dialogue.tanaka_barnards.mission_4_offer.moreYumi':
    '«Сперва {captainRegister, select, tu {расскажи} other {расскажите}} побольше о Юми».',
  'dialogue.tanaka_barnards.mission_4_offer.notHeadingThere':
    '«Мне пока не по пути».',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory':
    '«Юми\u00a0— биолог. Была биологом. Блестящим. Десять лет назад она улетела с колонистами на „Меридиане“. К Дельте Павлина, в один конец». Танака тщательно следит за голосом. «Не попрощалась. Только записка». Пауза. «В этом письме всё, чего я ей не сказала. Если Васкес сумеет переправить его в колонию…» Она умолкает. «Для меня это важно. Важнее привода. Важнее всего этого».',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.getItThere':
    '«Я его доставлю».',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.thinkAboutIt':
    '«Мне нужно время подумать».',
  'dialogue.tanaka_barnards.mission_4_accepted':
    'Она протягивает вам запечатанный чип с данными. Её рука слегка дрожит. «Это… просто письмо. Всё, что надо было сказать за десять лет». Она выпрямляется. «Капитан Васкес\u00a0— на станции Узел Эридана. Эпсилон Эридана».',
  'dialogue.tanaka_barnards.mission_4_accepted.makeSure':
    '«Письмо дойдёт, я прослежу».',
  'dialogue.tanaka_barnards.mission_4_complete':
    '«Письмо доставлено». Её голос тих. «Оно… для меня это всё». Она берёт себя в руки. «{register, select, tu {Когда решишь, что пора начинать последние приготовления, поговорим} other {Когда будете готовы к последним приготовлениям, поговорим}}».',
  'dialogue.tanaka_barnards.mission_4_complete.wantToHear':
    '«Она была бы счастлива получить от {captainRegister, select, tu {тебя} other {вас}} весточку».',
  'dialogue.tanaka_barnards.mission_4_complete.gladICouldHelp':
    '«Хорошо, что удалось помочь».',
  'dialogue.tanaka_barnards.mission_5_offer.ready':
    '«Готовность полная. Приступаем».',
  'dialogue.tanaka_barnards.mission_5_offer.moreTime':
    '«Мне нужно ещё время на подготовку».',
  'dialogue.tanaka_barnards.mission_5_accepted':
    '«Усилитель дальности полностью откалиброван. Последние компоненты установлены». Она отступает на шаг, любуясь своей работой. «Это наследие моего отца. И моё. А теперь и {register, select, tu {твоё} other {ваше}}». Она вручает вам ключ активации. «{register, select, tu {Скажешь, что пора,} other {Скажете, что пора,}}\u00a0— и летим к Дельте Павлина. Вместе».',
  'dialogue.tanaka_barnards.mission_5_accepted.together': '«Вместе».',
  'dialogue.tanaka_barnards.research_supply.gladToHelp': '«Всегда пожалуйста».',
  'dialogue.tanaka_barnards.pavonis_ready':
    '«Координаты заданы. Дельта Павлина. Девятнадцать и восемьдесят девять сотых светового года». Она стоит у шлюза. «Как только мы включим усилитель дальности, пути назад не будет. Этот прыжок\u00a0— в один конец». Её голос совершенно спокоен. «{register, select, tu {Ты точно не передумаешь} other {Вы уверены}}?»',
  'dialogue.tanaka_barnards.pavonis_ready.letsFly': '«Летим».',
  'dialogue.tanaka_barnards.pavonis_ready.notYet':
    '«Ещё нет. Мне нужно время».',
  'dialogue.tanaka_barnards.greeting.line.noContext':
    'Танака кивает в знак приветствия.',
  'dialogue.tanaka_barnards.greeting.line.ready':
    '«Всё на месте. Усилитель дальности откалиброван. Корабль готов». Она смотрит вам в глаза. «А {register, select, tu {ты} other {вы}}?»',
  'dialogue.tanaka_barnards.greeting.line.stage4Claimed':
    '«Моё письмо теперь хранит Васкес. Этого достаточно». Она поворачивается к схемам привода. «{register, select, tu {Когда решишь, что пора начинать последние приготовления, поговорим} other {Когда будете готовы к последним приготовлениям, поговорим}}».',
  'dialogue.tanaka_barnards.greeting.line.stage4Delivered':
    '«Письмо доставлено. Спасибо {register, select, tu {тебе} other {вам}}». Её голос ровен, но глаза говорят больше. «{register, select, tu {Когда решишь, что пора начинать последние приготовления, поговорим} other {Когда будете готовы к последним приготовлениям, поговорим}}».',
  'dialogue.tanaka_barnards.greeting.line.stage4Pending':
    '«Моё письмо уже доставлено?» Она на миг встречается с вами взглядом. «Его ждёт капитан Васкес. Узел Эридана. Эпсилон Эридана».',
  'dialogue.tanaka_barnards.greeting.line.stage3Claimed':
    '«Прототип работает стабильно». Она откладывает инструменты. «Насчёт той личной просьбы, {captainNamed, select, yes {{captainName}} other {капитан}}…»',
  'dialogue.tanaka_barnards.greeting.line.stage3Done':
    '«Прототип полностью интегрирован. Диагностика сбоев не выявила». Она делает паузу. «У меня есть ещё одна просьба. Личная».',
  'dialogue.tanaka_barnards.greeting.line.stage2Claimed':
    '«Образцы стабильны. Рабочее тело готово». Она бросает взгляд на ваш корабль. «На очереди прототип».',
  'dialogue.tanaka_barnards.greeting.line.stage2Done':
    '«У {register, select, tu {тебя} other {вас}} {needed, plural, one {# образец} few {# образца} many {# образцов} other {# образца}}\u00a0— полный набор. Отличная работа». Она внимательно их осматривает. «Соотношение изотопов идеальное. Можно продолжать».',
  'dialogue.tanaka_barnards.greeting.line.stage2Progress':
    '«Поиск экзотической материи продолжается. Пока у {register, select, tu {тебя} other {вас}} {found, number} из {needed, plural, one {# образца} few {# образцов} many {# образцов} other {# образца}}». Она сверяется с приборами. «{register, select, tu {Ищи} other {Ищите}} на станциях дальше {distance, plural, one {# светового года} few {# световых лет} many {# световых лет} other {# светового года}} от Солнца».',
  'dialogue.tanaka_barnards.greeting.line.stage1Claimed':
    '«Изменения в приводе держатся хорошо». Она постукивает по экрану с показаниями. «У меня есть для {register, select, tu {тебя} other {вас}} ещё одна задача».',
  'dialogue.tanaka_barnards.greeting.line.stage1Done':
    '«Данные полевых испытаний превосходны. Изменённый привод работает в пределах расчётных параметров». Она даже улыбается. «У меня есть для {register, select, tu {тебя} other {вас}} ещё одна задача».',
  'dialogue.tanaka_barnards.greeting.line.stage1Progress':
    '«Полевые испытания продолжаются. Для калибровки гармоник привода {remaining, plural, one {нужен ещё # прыжок} few {нужно ещё # прыжка} many {нужно ещё # прыжков} other {нужно ещё # прыжка}}». Она сосредоточенно изучает показания.',
  'dialogue.tanaka_barnards.greeting.line.friendly':
    '«Капитан». Короткий кивок. «Я ценю, что {register, select, tu {ты продолжаешь} other {вы продолжаете}} заходить. Работы ещё много».',
  'dialogue.tanaka_barnards.greeting.line.warm':
    '«{register, select, tu {Твой} other {Ваш}} корабль мне интересен. Привод Танаки „Марк III“\u00a0— одна из лучших моих разработок». Она изучающе смотрит на вас. «Возможно, мы сумеем помочь друг другу».',
  'dialogue.tanaka_barnards.greeting.line.neutralHigh':
    '«Капитан». Она поднимает взгляд от работы. «{register, select, tu {Ты всё привозишь и привозишь материалы. И ничего не просишь} other {Вы всё привозите и привозите материалы. И ничего не просите}} взамен». Пауза. «Возможно, такая надёжность мне пригодится».',
  'dialogue.tanaka_barnards.greeting.line.neutralMid':
    '«Опять {register, select, tu {ты} other {вы}}». Она не поднимает глаз, но и не отворачивается. «{register, select, tu {Твои} other {Ваши}} поставки… приемлемы».',
  'dialogue.tanaka_barnards.greeting.line.stranger':
    '«Танака. Инженер». Она протягивает руку, но тут же её убирает. «У меня работа. {register, select, tu {{captainForm, select, masculine {Или ты пришёл по делу} feminine {Или ты пришла по делу} other {Или ты по делу}}} other {Или вы по делу{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}}}?»',
  'dialogue.tanaka_barnards.hint.engine':
    '«{register, select, tu {Твой} other {Ваш}} привод барахлит. Двигателю в таком состоянии я бы свою прошивку не доверила». Она бросает взгляд на ваш корабль. «{register, select, tu {Отладь} other {Отладьте}} его, тогда и поговорим».',
  'dialogue.tanaka_barnards.hint.hull':
    '«Корпусу {register, select, tu {твоего} other {вашего}} корабля крепко досталось. {register, select, tu {Подлатай} other {Подлатайте}} его, потом обсудим следующие шаги». Она проводит рукой по вмятине на обшивке.',
  'dialogue.tanaka_barnards.hint.debt':
    '«{register, select, tu {Ты всё ещё на крючке у Коула. Сначала рассчитайся} other {Вы всё ещё на крючке у Коула. Сначала рассчитайтесь}} с ним». Она скрещивает руки на груди. «Я не работаю с теми, кого дёргают за ниточки».',
  'dialogue.tanaka_barnards.hint.credits':
    '«То, что я задумала, стоит недёшево. Чтобы продолжить, {register, select, tu {тебе} other {вам}} понадобится как минимум {credits, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}}». Она бросает взгляд на ваш корабль. «{register, select, tu {Торгуй} other {Торгуйте}} дальше».',
  'dialogue.tanaka_barnards.hint.rep':
    '«{register, select, tu {Ты мне нравишься, капитан. Но для следующего шага я пока знаю тебя} other {Вы мне нравитесь, капитан. Но для следующего шага я пока знаю вас}} недостаточно». Она возвращается к работе. «{register, select, tu {{captainForm, select, masculine {Заходи, как заходил} feminine {Заходи, как заходила} other {Заходи почаще}}} other {Заходите ещё{captainForm, select, masculine {, сэр} feminine {, мэм} other {}}}}. Дойдём и до этого». Она косится на пустеющую полку. «Электроника уходит быстрее, чем мне одобряют заявки. Лекарства тоже. {quantity, plural, one {# единицы} few {# единиц} many {# единиц} other {# единицы}} того или другого мне хватает на {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}».',
  'dialogue.tanaka_barnards.research_supply.line.high1':
    '«Каждая поставка приближает меня к цели. Я этого не забуду».',
  'dialogue.tanaka_barnards.research_supply.line.high2':
    '«Именно то качество, которое мне нужно. Пригодится для кожуха удерживающего контура. Спасибо».',
  'dialogue.tanaka_barnards.research_supply.line.mid1':
    '«{register, select, tu {Тебя} other {Вас}} никто не заставлял. Но не стану делать вид, что это не помогает».',
  'dialogue.tanaka_barnards.research_supply.line.mid2':
    '«Это избавит меня от нескольких недель возни с заявками. Ценю».',
  'dialogue.tanaka_barnards.research_supply.line.low1':
    '«Хорошее качество. Подойдёт для блока сопряжения».',
  'dialogue.tanaka_barnards.research_supply.line.low2':
    '«Мне это пригодится. Прототип привода расходует компоненты быстрее, чем я рассчитывала».',
  'dialogue.tanaka_barnards.mission_5_offer':
    '«Вот и он. Последний этап». Она стоит перед вашим кораблём с инструментами в руках. «Условия прыжка к Павлину: ни кредита долга, {credits, plural, one {# кредит} few {# кредита} many {# кредитов} other {# кредита}} на топливо и припасы, корпус\u00a0— восемьдесят процентов, двигатель\u00a0— девяносто». Она смотрит вам в глаза. «И моё доверие. Полное».',
  'dialogue.tanaka_barnards.region_talk':
    '«Это Сфера Солнца. Слишком много людей, слишком много правил и лучшие лаборатории в секторе\u00a0— поэтому я здесь. Лекарства дёшевы: лаборатории выпускают больше, чем нужно центральным системам. Зерно\u00a0— нет. Здесь, в центре, его негде выращивать».',
  'dialogue.yumi_delta_pavonis.greeting.findYou':
    '«Весь этот путь\u00a0— только чтобы найти {captainRegister, select, tu {тебя} other {вас}}».',
  'dialogue.yumi_delta_pavonis.greeting.secretEnding':
    '«А секретная концовка есть?»',
  'dialogue.yumi_delta_pavonis.greeting.colony':
    '«Каково здесь, у Дельты Павлина?»',
  'dialogue.yumi_delta_pavonis.greeting.sister':
    '«{captainRegister, select, tu {Твоя сестра много о тебе} other {Ваша сестра много о вас}} говорит».',
  'dialogue.yumi_delta_pavonis.greeting.job':
    '«И чем {captainRegister, select, tu {ты тут, собственно, занимаешься} other {вы тут, собственно, занимаетесь}}?»',
  'dialogue.yumi_delta_pavonis.greeting.advice':
    '«Есть совет для капитана грузовоза?»',
  'dialogue.yumi_delta_pavonis.greeting.like': '«Мне здесь нравится».',
  'dialogue.yumi_delta_pavonis.greeting.meridian':
    '«{captainRegister, select, tu {Расскажи} other {Расскажите}} о полёте „Меридиана“».',
  'dialogue.yumi_delta_pavonis.greeting.seeTanaka':
    '«Я ещё когда-нибудь увижу Танаку?»',
  'dialogue.yumi_delta_pavonis.goodbye': '«До свидания».',
  'dialogue.yumi_delta_pavonis.r1_find':
    '«Это мило. Правда. Но я здесь уже десять лет. Я не терялась. Просто Юки вечно волнуется».',
  'dialogue.yumi_delta_pavonis.r1_secret':
    '«Это не такая игра. Тайного босса нет. Намёка на продолжение после титров тоже. Только я и гора бумажной работы».',
  'dialogue.yumi_delta_pavonis.r1_colony':
    '«Пыльно. Денег не хватает. Еда ужасная. Но мы построили всё это сами, поэтому делаем вид, что нам нравится».',
  'dialogue.yumi_delta_pavonis.r2_sister':
    '«Дай угадаю: я у неё „целеустремлённая, но эмоционально недоступная“. В переводе с инженерного это „я скучаю“».',
  'dialogue.yumi_delta_pavonis.r2_job':
    '«Руковожу колонией в три тысячи человек на планете, которая каждый вторник всерьёз пытается нас убить. Почти как управление проектами, только радиации больше».',
  'dialogue.yumi_delta_pavonis.r2_advice':
    '«Ага. Пошли титры\u00a0— уходи. Вообще-то, это и для жизни совет неплохой».',
  'dialogue.yumi_delta_pavonis.r3_like':
    '«Здесь буквально ничего нет. Я NPC в сцене после титров. Всё моё существование\u00a0— этот разговор. Иди погуляй на улице».',
  'dialogue.yumi_delta_pavonis.r3_meridian':
    '«Десять лет на корабле колонистов. Знаешь, какие там были развлечения? База фильмов двадцатого века и некий Даг, который умел показывать карточные фокусы. Я видела все карточные фокусы на свете, капитан».',
  'dialogue.yumi_delta_pavonis.r3_tanaka':
    '«Она у тебя на корабле, гений. Стоп… она что, не летит с тобой после…? Уф, поговорю с разработчиками».',
  'dialogue.yumi_delta_pavonis.greeting.line.round0':
    '«Ты ещё здесь? {captainForm, select, masculine {Приятель, титры} feminine {Подруга, титры} other {Титры}} прошли. История окончена. Чего ты, собственно, ждёшь?»',
  'dialogue.yumi_delta_pavonis.greeting.line.round1':
    '«О, снова ты. Обычно люди понимают намёк, когда идут титры. Но ты, видимо, не как все».',
  'dialogue.yumi_delta_pavonis.greeting.line.round2':
    '«Серьёзно? Что ты тут до сих пор делаешь? Ты что… живёшь в меню? Это у тебя хобби такое?»',
  'dialogue.yumi_delta_pavonis.greeting.line.later':
    '«Опять ты. Я начинаю думать, что тебе больше некуда податься. То есть… тебе буквально некуда. Игра окончена».',
  'dialogue.yumi_delta_pavonis.region_talk':
    '«Внешние Рубежи. Тритий дешёвый, потому что мы на нём сидим. Запчасти стоят целое состояние, потому что здесь ломается всё. Водоочиститель. Шлюз. Четвёртая стена».',
  'dialogue.faction.karma.veryGood.lawful':
    ' {register, select, tu {У тебя честное лицо.} other {У вас честное лицо.}}',
  'dialogue.faction.karma.veryGood.chaotic':
    ' {register, select, tu {У тебя… слишком чистые руки для этих мест.} other {У вас… слишком чистые руки для этих мест.}}',
  'dialogue.faction.karma.veryGood.neutral':
    ' {register, select, tu {Ты внушаешь доверие.} other {Вы внушаете доверие.}}',
  'dialogue.faction.karma.good.lawful':
    ' {register, select, tu {Похоже, ты порядочный человек.} other {Похоже, вы порядочный человек.}}',
  'dialogue.faction.karma.good.chaotic':
    ' {register, select, tu {Похоже, ты играешь по правилам.} other {Похоже, вы играете по правилам.}}',
  'dialogue.faction.karma.good.neutral':
    ' {register, select, tu {Похоже, на тебя можно положиться.} other {Похоже, на вас можно положиться.}}',
  'dialogue.faction.karma.veryBad.lawful':
    ' {register, select, tu {По глазам вижу: от тебя жди беды.} other {По глазам вижу: от вас жди беды.}}',
  'dialogue.faction.karma.veryBad.chaotic':
    ' А вот {captainForm, select, masculine {и тот, кто} feminine {и та, кто} other {кто}} знает, как на самом деле всё устроено в секторе.',
  'dialogue.faction.karma.veryBad.neutral':
    ' {register, select, tu {Вид у тебя опасный.} other {Вид у вас опасный.}}',
  'dialogue.faction.karma.bad.lawful':
    ' {register, select, tu {Похоже, с тобой надо держать ухо востро.} other {Похоже, с вами надо держать ухо востро.}}',
  'dialogue.faction.karma.bad.chaotic':
    ' {register, select, tu {Похоже, правила для тебя\u00a0— не помеха.} other {Похоже, правила для вас\u00a0— не помеха.}}',
  'dialogue.faction.karma.bad.neutral':
    ' {register, select, tu {Похоже, жизнь тебя потрепала.} other {Похоже, жизнь вас потрепала.}}',
  'dialogue.faction.attitude.veryHigh':
    ' {register, select, tu {Ты для нашего дела} other {Вы для нашего дела}} {captainForm, select, masculine {как родной брат} feminine {как родная сестра} other {как родня}}.',
  'dialogue.faction.attitude.high':
    ' {register, select, tu {Мы ценим твою поддержку.} other {Мы ценим вашу поддержку.}}',
  'dialogue.faction.attitude.extremeLow':
    ' {register, select, tu {Слава бежит впереди тебя, и слава дурная.} other {Слава бежит впереди вас, и слава дурная.}}',
  'dialogue.faction.attitude.veryLow':
    ' {register, select, tu {У нас… есть вопросы к твоим занятиям.} other {У нас… есть вопросы к вашим занятиям.}}',
};
export default RU;
