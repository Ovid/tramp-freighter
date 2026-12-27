/**
 * @fileoverview Brazilian Portuguese dialogue for Rusty, Wei Chen, and Whisper,
 * and the storage lines every storage NPC shares.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'dialogue.storage.storeAsk': 'Você pode guardar uma carga para mim?',
  'dialogue.storage.retrieveAsk': 'Quero retirar a carga que deixei guardada.',
  'dialogue.storage.retrieveConfirm': 'Vou escolher o que levar.',

  'dialogue.rodriguez_procyon.request_storage':
    'Guardar carga? Claro, tenho um espaço seguro nos fundos da oficina. Até {limit, plural, one {# unidade} other {# unidades}}, longe das intempéries e dos olhares curiosos. Considera um favor entre profissionais — nós, mecânicos, temos que nos ajudar, mesmo que você fique do outro lado da chave inglesa.',
  'dialogue.rodriguez_procyon.request_storage.confirm':
    'Seria uma ajuda enorme.',
  'dialogue.rodriguez_procyon.request_storage.decline':
    'Agradeço a oferta, Rusty.',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    'Veio buscar a carga? É pra já, {captainNamed, select, yes {{captainName}} other {comandante}}. *vai até os fundos* Suas coisas tão aqui, sãs e salvas. Deixa eu botar tudo de volta na sua nave. Se o porão estiver ficando apertado, é só falar — a gente dá um jeito.',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline':
    'Vou abrir um espaço primeiro.',
  'dialogue.rodriguez_procyon.greeting.family':
    'Ora, ora{captainNamed, select, yes {, {captainName}} other {}}! Olha só quem voltou. Sua nave tem tratado você bem, espero? Ela é das boas — dá pra ver pelo jeito como você cuida dela. O que o velho Rusty pode fazer por você hoje?',
  'dialogue.rodriguez_procyon.greeting.trusted':
    'Que bom ver você de novo, {captainNamed, select, yes {{captainName}} other {comandante}}. Sua nave tá mais bonita cada vez que eu vejo. Você tá aprendendo a tratar ela direito. O que te traz à minha oficina?',
  'dialogue.rodriguez_procyon.greeting.friendly':
    'Opa! Sua nave tem se comportado, espero? Eu sempre percebo quando alguém entende do que faz. Como posso ajudar?',
  'dialogue.rodriguez_procyon.greeting.warm':
    'De volta, é? Sua nave tá decente. Melhor que umas latas-velhas que chegam aqui se arrastando. Do que você precisa?',
  'dialogue.rodriguez_procyon.greeting.neutral':
    'Mais uma nave, {captainForm, select, masculine {mais um comandante} feminine {mais uma comandante} other {mais alguém no comando}}. Deixa eu adivinhar: quebrou alguma coisa, e o conserto é pra ontem. Qual é o problema?',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*Sobre aquele empréstimo, comandante… {amount, plural, one {# crédito} other {# créditos}}, e o prazo acaba hoje. Sua nave precisa que você cumpra a palavra.*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*Não esquece: você me deve {amount, plural, one {# crédito} other {# créditos}}, e o prazo acaba em {days, plural, one {# dia} other {# dias}}. Sua nave conta com você.*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*Aliás, você ainda me deve {amount, plural, one {# crédito} other {# créditos}} — {days, plural, one {falta # dia} other {faltam # dias}} pra acertar a conta.*',
  'dialogue.rodriguez_procyon.greeting.shipTalk':
    'Me fale sobre a manutenção de naves.',
  'dialogue.rodriguez_procyon.greeting.askTip':
    'Alguma dica de manutenção para mim?',
  'dialogue.rodriguez_procyon.greeting.requestLoan':
    'Preciso de um empréstimo de emergência.',
  'dialogue.rodriguez_procyon.greeting.repayLoan':
    'Quero pagar meu empréstimo.',
  'dialogue.rodriguez_procyon.greeting.leave':
    'Nada por enquanto. Valeu, Rusty.',
  'dialogue.rodriguez_procyon.ship_talk':
    'Nave é um ser vivo, sabia? Não ao pé da letra, mas… elas têm personalidade. Peculiaridades. Humores. Trata bem, e ela te leva pra casa em segurança. Trata mal, e ela te larga no meio do vazio quando você menos espera. Sua nave fala com você — é só aprender a escutar.',
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    'Eu tento cuidar bem da minha nave.',
  'dialogue.rodriguez_procyon.ship_talk.maintenance':
    'Manutenção regular é importante.',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    'Para mim, é só uma máquina.',
  'dialogue.rodriguez_procyon.ship_talk.interesting':
    'Um ponto de vista interessante.',
  'dialogue.rodriguez_procyon.ship_care':
    'É isso que eu gosto de ouvir! {captainForm, select, masculine {Um comandante que respeita} feminine {Uma comandante que respeita} other {Alguém que respeita}} a própria nave. Ela vai se lembrar desse carinho quando a coisa ficar feia lá fora. Já vi nave ir além do limite por quem tratava ela bem. Não é só manutenção — é parceria.',
  'dialogue.rodriguez_procyon.ship_care.team':
    'Minha nave e eu somos uma equipe.',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'Ela merece o melhor cuidado que eu puder dar.',
  'dialogue.rodriguez_procyon.maintenance_matters':
    'Exato! Manutenção regular não é só pra evitar pane — se bem que isso também conta. É pra entender o ritmo da sua nave. Quando o motor faz um som diferente, quando o casco flexiona sob pressão, quando os ciclos do suporte de vida mudam. É esse conhecimento que mantém a gente vivo lá fora.',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    'No que devo ficar de olho, exatamente?',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks':
    'Bom conselho. Valeu.',
  'dialogue.rodriguez_procyon.what_to_watch':
    'Três números. Decora. Casco abaixo de {hull, number}%, e ela pode abrir um rombo no meio do salto — você perde carga pro vácuo. Motor abaixo de {engine, number}%, e ela pode te deixar na mão entre um sistema e outro. Suporte de vida abaixo de {lifeSupport, number}%, e ela começa a perder o fôlego. Mantém os três acima disso, e ela nunca vai te decepcionar.',
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    'Vou ficar de olho nos medidores dela.',
  'dialogue.rodriguez_procyon.just_machine':
    'Só uma máquina? *balança a cabeça* É aí que você se engana, {captainNamed, select, yes {{captainName}} other {comandante}}. Máquina não cria peculiaridade que salva a sua vida. Máquina não vai além das especificações na hora em que você mais precisa. Sua nave é mais do que metal e circuito — é ela que te mantém respirando. Melhor começar a tratar ela como merece.',
  'dialogue.rodriguez_procyon.just_machine.maybeRight':
    'Talvez você tenha razão nisso.',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    'Vou pensar no que você disse.',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'Para mim, continua sendo só uma máquina.',
  'dialogue.rodriguez_procyon.ask_tip':
    'Claro, {captainNamed, select, yes {{captainName}} other {comandante}}. Trabalho com naves há vinte anos — aprendi uma coisinha ou outra sobre como manter elas saudáveis. Esta aqui pode te poupar uma dor de cabeça mais pra frente…',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'Isso pode me poupar muita dor de cabeça.',
  'dialogue.rodriguez_procyon.ask_tip.thanks': 'Valeu pela dica de manutenção.',
  'dialogue.rodriguez_procyon.request_loan':
    'Empréstimo de emergência, é? {amount, plural, one {# crédito} other {# créditos}}… *limpa as mãos no macacão* Olha, eu sei como é quando a nave precisa de conserto e o bolso tá vazio. Posso te adiantar os créditos, mas quero tudo de volta em {days, plural, one {# dia} other {# dias}}. Combinado?',
  'dialogue.rodriguez_procyon.request_loan.accept':
    'Aceito as condições. Valeu.',
  'dialogue.rodriguez_procyon.request_loan.think': 'Vou pensar um pouco antes.',
  'dialogue.rodriguez_procyon.repay_loan':
    'Veio pagar o empréstimo? *limpa as mãos no macacão* Bom ver que você cumpre a palavra, {captainNamed, select, yes {{captainName}} other {comandante}}. {amount, plural, one {# crédito} other {# créditos}}, certo? Sua nave vai ficar orgulhosa — ela gosta de poder confiar em quem comanda.',
  'dialogue.rodriguez_procyon.repay_loan.pay':
    'Aqui estão os créditos. Valeu pela ajuda.',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    'Preciso de um pouco mais de tempo para juntar os créditos.',
  'dialogue.rodriguez_procyon.region_talk':
    'Esfera do Sol, {captainForm, select, masculine {garoto} feminine {garota} other {jovem}}. Núcleo lotado, regulamento mais grosso que chapa de casco. O lado bom são os grandes laboratórios: medicamento sai barato, então enche o seu kit médico. O lado ruim é que grão custa os olhos da cara. Gente demais, e nenhuma fazenda à vista. Nave que traz grãos pra cá vai embora bem mais leve e bem mais rica.',

  'dialogue.chen_barnards.greeting.friendly':
    'Opa, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {amigo} feminine {amiga} other {gente boa}}}}! Bom te ver de novo. Nave tá se comportando?',
  'dialogue.chen_barnards.greeting.warm':
    'Ah, é você. Como vão os negócios? Nave tá aguentando?',
  'dialogue.chen_barnards.greeting.neutral':
    '{captainForm, select, masculine {Mais um comerciante} feminine {Mais uma comerciante} other {Mais um cargueiro}}. Taxa de atracação paga? Ótimo. Precisa de quê?',
  'dialogue.chen_barnards.greeting.cold':
    'Você de novo. Seja breve. Tenho trabalho.',
  'dialogue.chen_barnards.greeting.hostile':
    'Não quero confusão. Diz o que quer e vai andando.',
  'dialogue.chen_barnards.greeting.smallTalk':
    'Só puxando conversa. Como vai o trabalho?',
  'dialogue.chen_barnards.greeting.askTip':
    'Alguma dica de quem trabalha nas docas?',
  'dialogue.chen_barnards.greeting.aboutYou': 'Me fale de você.',
  'dialogue.chen_barnards.greeting.badDeals':
    'Eu conheço os riscos de um mau negócio.',
  'dialogue.chen_barnards.greeting.authorities':
    'Algum conselho para evitar problemas com as autoridades?',
  'dialogue.chen_barnards.greeting.helpPeople':
    'Eu tento ajudar as pessoas quando posso.',
  'dialogue.chen_barnards.greeting.boreStation':
    '“Qual é a da Estação Bore 7?”',
  'dialogue.chen_barnards.greeting.tanakaGossip':
    '“Sabe alguma coisa sobre Tanaka?”',
  'dialogue.chen_barnards.greeting.tanakaProgress':
    '“Como anda Tanaka ultimamente?”',
  'dialogue.chen_barnards.greeting.leave': 'Nada por enquanto. Se cuide.',
  'dialogue.chen_barnards.afterStory.advice': 'Algum conselho para mim?',
  'dialogue.chen_barnards.afterStory.thanks': 'Valeu por me contar isso.',
  'dialogue.chen_barnards.small_talk':
    'Trabalho é trabalho. Doca não funciona sozinha. Nave chega, nave vai. Tem comandante que sabe o que faz, tem outros que… bom, com o tempo você aprende a notar a diferença.',
  'dialogue.chen_barnards.small_talk.boring': 'Parece chato.',
  'dialogue.chen_barnards.small_talk.honest':
    'Trabalho honesto é trabalho bom.',
  'dialogue.chen_barnards.small_talk.getBack':
    'Vou deixar você voltar ao trabalho.',
  'dialogue.chen_barnards.boring_response':
    'Chato? Pra você, pode ser. Mas cada nave que atraca em segurança, cada carga que chega aonde tem que chegar… isso importa. Nem tudo precisa ser emocionante pra ser importante.',
  'dialogue.chen_barnards.boring_response.sorry':
    'Tem razão. Eu não quis fazer pouco caso.',
  'dialogue.chen_barnards.boring_response.ifYouSay': 'Se você diz…',
  'dialogue.chen_barnards.honest_work':
    'Isso mesmo. Antes eu achava que emoção era tudo. Aventura, risco, bolada… aprendi. Trabalho certo, pagamento certo, chão firme debaixo do pé. Isso tem valor.',
  'dialogue.chen_barnards.honest_work.story': 'Acho que aí tem história.',
  'dialogue.chen_barnards.honest_work.wise':
    'Sábias palavras. Valeu pela conversa.',
  'dialogue.chen_barnards.honest_work_story':
    'Wei Chen encara você por um bom tempo. “Pode ser que tenha. Me pergunta de novo quando eu te conhecer melhor.”',
  'dialogue.chen_barnards.honest_work_story.holdYou': 'Justo. Vou cobrar.',
  'dialogue.chen_barnards.backstory.trusted':
    'Já que você perguntou… eu comandava minha própria nave. A “Lucky Strike”. Me achava esperta, corria risco que ninguém mais corria. Um mau negócio com gente errada, e… bom, agora trabalho nas docas. Nave se foi, tripulação se espalhou. Mas continuo aqui.',
  'dialogue.chen_barnards.backstory.other':
    'Já tive nave própria. Fiz um mau negócio, confiei em gente errada. Perdi tudo. Mas isso é história antiga. Docas me tratam bem.',
  'dialogue.chen_barnards.backstory.sorry':
    'Sinto muito que isso tenha acontecido com você.',
  'dialogue.chen_barnards.backstory.whatDeal': 'Que tipo de mau negócio?',
  'dialogue.chen_barnards.backstory.mistakes': 'Todo mundo erra.',
  'dialogue.chen_barnards.backstory_2':
    'Obrigada. O que importa é que aprendi a lição. Hoje ajudo outros comandantes a não cair no mesmo erro. Vejo muito jovem metido a esperto passar por aqui achando que sabe tudo. Tento dar bom conselho, quando escutam.',
  'dialogue.chen_barnards.bad_deal':
    'Aquele negócio? Frete pra um corretor que jurava que papelada tava limpa. Não tava. Alfândega apreendeu nave, e corretor sumiu com tudo que eu tinha investido. O que importa é que aprendi a lição. Hoje ajudo outros comandantes a não cair no mesmo erro.',
  'dialogue.chen_barnards.wei_advice':
    'Duas coisas. Descobre com quem tá lidando antes de apertar a mão — pergunta por aí, confere o histórico. E nunca aposta tudo numa viagem só. Guarda o bastante pra que um mau negócio doa, mas não te afunde. Queria que alguém tivesse me dito isso.',
  'dialogue.chen_barnards.wei_advice.remember': 'Vou me lembrar disso.',
  'dialogue.chen_barnards.ask_tip':
    'Dica de estivadora? Claro. Trabalho nestas docas há anos — aprendi umas coisas sobre manter carga e nave em segurança. Esta aqui pode te ajudar lá fora…',
  'dialogue.chen_barnards.ask_tip.helpful': 'Isso ajuda muito. Valeu!',
  'dialogue.chen_barnards.ask_tip.appreciate': 'Bom saber. Agradeço.',
  'dialogue.chen_barnards.bad_deal_sympathy':
    'É… dá pra ver nos seus olhos. Você já fez umas escolhas difíceis, né? Setor nem sempre oferece saída limpa. Às vezes a gente faz o que precisa pra sobreviver. Eu entendo.',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'Isso mesmo. Às vezes não existe escolha boa.',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'Tento agir melhor quando posso.',
  'dialogue.chen_barnards.bad_deal_sympathy.survival':
    'Sobreviver vem em primeiro lugar.',
  'dialogue.chen_barnards.authority_advice':
    'Autoridades no seu pé? Olha, já vi muito comandante se enrolar com a lei. Melhor conselho? Não chama atenção, paga suas multas e não dá mais motivo pra repararem em você. Tempo cura quase todo rancor, se você deixar.',
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'Bom conselho. Agradeço o aviso.',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'Às vezes elas dificultam a vida de quem quer andar na linha.',
  'dialogue.chen_barnards.good_karma_response':
    'Bom ouvir isso. Setor precisa de mais gente assim. Tem comandante demais que só pensa em si. Quando você ajuda os outros, notícia corre. Muda o jeito como as pessoas te veem.',
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'Precisamos cuidar uns dos outros.',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'Sinto que é a coisa certa a fazer.',
  'dialogue.chen_barnards.station_gossip.ready':
    '“Tem uma engenheira que trabalha no hangar dos fundos. Tanaka. Quase sempre fica na dela. Mexe com propulsores — não entendo nada daquilo.” Ela olha de relance para a seção de engenharia. “Você já rodou bastante, pode ser que ela fale com você. Vale dar uma passada lá na próxima vez que atracar.”',
  'dialogue.chen_barnards.station_gossip.notYet':
    '“Tem uma engenheira que trabalha no hangar dos fundos. Tanaka. Quase sempre fica na dela. Mexe com propulsores — não entendo nada daquilo.” Ela dá de ombros. “Só que não fala com qualquer um. Quer ver se você já rodou mesmo pela rede antes de te dar atenção. Não dá pra culpar.”',
  'dialogue.chen_barnards.station_gossip.keepInMind': '“Vou me lembrar disso.”',
  'dialogue.chen_barnards.station_gossip.driveSystems':
    '“Que tipo de propulsores?”',
  'dialogue.chen_barnards.drive_systems':
    '“Não sei dizer.” Wei Chen dá de ombros. “Uma vez ouvi ela resmungando sobre alcance. Fazer nave ir mais longe do que deveria. Pergunta pra ela, se ela quiser falar com você.”',
  'dialogue.chen_barnards.drive_systems.maybe': '“Talvez eu pergunte.”',
  'dialogue.chen_barnards.tanaka_gossip':
    '“Vive faltando material pra pesquisa dela. Eletrônicos, medicamentos — esse tipo de coisa. Leva {quantity, plural, one {# unidade} other {# unidades}} de um ou de outro, e ela vai notar.” Wei Chen baixa a voz. “Não é de pedir ajuda, mas não vai recusar.”',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '“Bom saber. Valeu.”',
  // Choice text takes no parameters: the number is TANAKA_SUPPLY_CONFIG.QUANTITY
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '“5 unidades? Isso eu consigo.”',
  'dialogue.chen_barnards.tanaka_progress':
    '“Tanaka anda falando no seu nome. Tá se abrindo, mas é cautelosa. Continua levando material pra pesquisa dela — eletrônicos ou medicamentos. Ela repara, mesmo que não diga.”',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '“Vou continuar.”',
  'dialogue.chen_barnards.tanaka_progress.headsUp': '“Valeu pelo toque.”',
  'dialogue.chen_barnards.region_talk':
    'Esfera do Sol. Lotada, regra pra todo lado, inspeção pra todo lado. Mas tem grandes laboratórios, então medicamento é barato aqui. Grãos? Grãos custam caro. Boca demais, terra de menos.',

  'dialogue.whisper_sirius.request_storage':
    'Guardar carga… Mantenho instalações seguras para clientes de valor. Até {limit, plural, one {# unidade} other {# unidades}}, em segurança até o seu retorno. Considere um serviço entre associados.',
  'dialogue.whisper_sirius.request_storage.confirm': 'Isso ajudaria muito.',
  'dialogue.whisper_sirius.request_storage.decline':
    'Bom saber que essa opção existe.',
  'dialogue.whisper_sirius.retrieve_cargo':
    'Retirar a carga… Sim, seus itens estão em segurança. Vou transferi-los de volta para a sua nave. Observe que, se o porão estiver cheio, alguns itens talvez precisem permanecer no depósito.',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    'Vou abrir um espaço primeiro.',
  'dialogue.whisper_sirius.greeting.trusted':
    'Eu esperava por você{captainNamed, select, yes {, {captainName}} other {}}. Precisamos conversar.',
  'dialogue.whisper_sirius.greeting.friendly':
    'É bom ver você. Tenho algo interessante.',
  'dialogue.whisper_sirius.greeting.warm':
    'Ah, um rosto conhecido. Procura informações?',
  'dialogue.whisper_sirius.greeting.neutral':
    '{captainForm, select, masculine {Bem-vindo} feminine {Bem-vinda} other {Boas-vindas}}. Eu negocio informações. Do que precisa?',
  'dialogue.whisper_sirius.greeting.cold': 'Informação custa créditos.',
  'dialogue.whisper_sirius.greeting.wanted':
    'Soube que as autoridades passaram a se interessar por você.',
  'dialogue.whisper_sirius.greeting.outlaws':
    'Dizem que você fez contatos interessantes no submundo.',
  'dialogue.whisper_sirius.greeting.clean':
    'Sua ficha limpa abre certas portas, sabia?',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '\n\n*Seu empréstimo de {credits} vence hoje. Aguardo o pagamento.*',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '\n\n*Lembrete: seu empréstimo de {credits} vence em {days, plural, one {# dia} other {# dias}}.*',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*Empréstimo pendente: {credits}. {days, plural, one {Resta # dia} other {Restam # dias}}.*',
  'dialogue.whisper_sirius.greeting.intel':
    'Me fale dos seus serviços de informação.',
  'dialogue.whisper_sirius.greeting.askTip':
    'Alguma dica de comércio para mim?',
  'dialogue.whisper_sirius.greeting.requestLoan':
    'Preciso de um empréstimo de emergência.',
  'dialogue.whisper_sirius.greeting.repayLoan': 'Quero pagar meu empréstimo.',
  'dialogue.whisper_sirius.greeting.patrols':
    'Preciso de informações sobre os padrões de patrulha das autoridades.',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    'Alguma informação sobre a atividade dos foras da lei?',
  'dialogue.whisper_sirius.greeting.allKinds':
    'Dizem que você negocia com todo tipo de gente.',
  'dialogue.whisper_sirius.greeting.leave': 'Nada por enquanto. Até a próxima.',
  'dialogue.whisper_sirius.intel_business':
    'Informação é a mercadoria mais valiosa do setor. Condições de mercado, horários de transporte, padrões da alfândega… Eu sei o que se move, para onde e quando. Conhecimento bem aplicado se transforma em lucro.',
  'dialogue.whisper_sirius.intel_business.whatKind':
    'Que tipo de informação você tem?',
  'dialogue.whisper_sirius.intel_business.cost':
    'Quanto custam os seus serviços?',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    'Interessante. Talvez eu volte.',
  'dialogue.whisper_sirius.intel_details.trusted':
    'Para clientes de confiança, ofereço avisos antecipados. Operações da alfândega, calendários de inspeção, padrões de fiscalização. Informações que mantêm os manifestos de carga… flexíveis.',
  'dialogue.whisper_sirius.intel_details.friendly':
    'Informações de mercado, manifestos de carga, tendências de preços. Também ouço boatos, alguns mais confiáveis que outros. Com clientes de longa data, compartilho as melhores fontes.',
  'dialogue.whisper_sirius.intel_details.basic':
    'Dados básicos de mercado, horários de transporte, notícias gerais do setor. O pacote padrão de informações. Construa uma relação comigo, e o acesso a… informações mais profundas se abrirá.',
  'dialogue.whisper_sirius.intel_details.useful': 'Isso pode ser muito útil.',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    'Prefiro buscar minhas próprias informações.',
  'dialogue.whisper_sirius.intel_prices.family':
    'Para a família… a informação corre livre. Considere um investimento no nosso sucesso mútuo.',
  'dialogue.whisper_sirius.intel_prices.trusted':
    'Clientes de confiança têm tarifas preferenciais. Quinze por cento abaixo do preço padrão. Confiança é uma mercadoria rara; eu a recompenso à altura.',
  'dialogue.whisper_sirius.intel_prices.warm':
    'Clientes regulares têm um desconto modesto. Dez por cento abaixo da tabela. A lealdade tem seus privilégios, mesmo no comércio de informações.',
  'dialogue.whisper_sirius.intel_prices.standard':
    'Valem as tarifas padrão. Créditos por informação, informação por créditos. Uma transação simples.',
  'dialogue.whisper_sirius.intel_prices.fair':
    'É justo. Talvez eu precise dos seus serviços.',
  'dialogue.whisper_sirius.intel_prices.keepInMind': 'Vou me lembrar disso.',
  'dialogue.whisper_sirius.ask_tip':
    'Conhecimento compartilhado é conhecimento multiplicado. Tenho algo que pode interessar a você…',
  'dialogue.whisper_sirius.ask_tip.appreciate': 'Agradeço a informação.',
  'dialogue.whisper_sirius.ask_tip.useful':
    'Útil. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}.',
  'dialogue.whisper_sirius.request_loan':
    'Um empréstimo de emergência… {amount, plural, one {# crédito é uma quantia considerável} other {# créditos são uma quantia considerável}}. Mas a confiança, uma vez estabelecida, deve ser honrada. Posso providenciar, desde que fique entendido que espero o pagamento em até {days, plural, one {# dia} other {# dias}}.',
  'dialogue.whisper_sirius.request_loan.accept': 'Aceito as condições.',
  'dialogue.whisper_sirius.request_loan.think': 'Vou pensar no assunto.',
  'dialogue.whisper_sirius.repay_loan':
    'O pagamento do empréstimo… Sim, aqui está o registro. {amount, plural, one {# crédito} other {# créditos}}, conforme combinado. Sua pontualidade com os compromissos não passa despercebida, e eu a aprecio.',
  'dialogue.whisper_sirius.repay_loan.pay': 'Aqui estão os créditos.',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    'Preciso de mais tempo para juntar os créditos.',
  'dialogue.whisper_sirius.authority_intel':
    'Padrões de patrulha… Informação delicada. Mas, para alguém na sua posição, pode ser vital. As autoridades seguem rotas previsíveis; precisam, por eficiência. Posso compartilhar o que sei, mas essa informação tem um preço à parte.',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    'Preciso de toda a ajuda possível.',
  'dialogue.whisper_sirius.authority_intel.layLow':
    'Talvez seja melhor eu sumir de vista por um tempo.',
  'dialogue.whisper_sirius.outlaw_intel':
    'A atividade dos foras da lei… Sua ficha limpa torna esse pedido interessante. As autoridades pagariam bem por essas informações. Posso dar detalhes sobre rotas de contrabando e refúgios de piratas conhecidos, mas pense com cuidado: um conhecimento assim muda a forma como os outros veem você.',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    'Preciso saber que ameaças existem lá fora.',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    'Talvez seja mais seguro não saber.',
  'dialogue.whisper_sirius.threats_out_there':
    'Então ouça com atenção. Os piratas escolhem a presa; não a encontram por acaso. As rotas mais seguras são estas: {systems}, embora nem nelas haja garantias. A menos de {distance, number} anos-luz do Sol, as rotas são disputadas, e os piratas caçam nelas com frequência. Mais longe do que isso, as rotas pertencem a eles.',
  'dialogue.whisper_sirius.threats_out_there.whatElse':
    'O que mais atrai os piratas?',
  'dialogue.whisper_sirius.what_draws_them':
    'Eles leem manifestos: um porão que vale {low} atrai o olhar deles, e um que vale {high} o prende. Um motor abaixo de {engine, number}% diz a eles que você não consegue fugir. E uma entrega discreta no seu porão… eles sempre parecem saber. Bons sensores ajudam: você os vê antes que eles vejam você. Ande com foras da lei, e as rotas ficam mais amistosas; conquiste a confiança das autoridades, e as patrulhas delas permanecem por perto.',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    'Então já sei com o que tomar cuidado.',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    'De fato. A informação chega de todos os cantos do setor. Sua… complexa reputação abre portas que permanecem fechadas para outros. {captainForm, select, masculine {Alguns veem você como amigo; outros, como inimigo.} feminine {Alguns veem você como amiga; outros, como inimiga.} other {Alguns veem em você um rosto amigo; outros, uma ameaça.}} No meu ramo, isso torna você muito interessante.',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    'Tento manter todas as opções em aberto.',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    'Às vezes é preciso escolher um lado.',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    'Reputação é só mais uma ferramenta.',
  'dialogue.whisper_sirius.region_talk':
    'O Pacto de Sirius. Rico, e envelhecendo com conforto. Todos aqui querem mais uma década, e isso acrescenta uma margem ao preço dos medicamentos. Já os eletrônicos eles fabricam em abundância, e isso reduz o preço. Tire suas próprias conclusões.',
};
export default PT_BR;
