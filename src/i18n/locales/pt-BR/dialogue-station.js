/** @fileoverview Brazilian Portuguese dialogue of the station NPCs Kim, Osman, Kowalski, and Liu. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    'Como funciona a operação da estação?',
  'dialogue.kim_tau_ceti.greeting.askTip': 'Alguma dica operacional para mim?',
  'dialogue.kim_tau_ceti.greeting.requestLoan':
    'Preciso de um empréstimo de emergência.',
  'dialogue.kim_tau_ceti.greeting.repayLoan': 'Quero pagar meu empréstimo.',
  'dialogue.kim_tau_ceti.greeting.leave':
    'Nada por enquanto. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}.',
  'dialogue.kim_tau_ceti.station_operations':
    'A Estação Tau Ceti opera sob protocolos rigorosos de eficiência, conforme o Regulamento 47-B. Mantemos os mais altos padrões em movimentação de carga, trâmites de alfândega e manutenção de naves. Documentação correta e respeito aos procedimentos garantem uma operação tranquila para todos.',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    'Procedimentos são importantes para a segurança.',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    'No comércio, eficiência conta.',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    'Às vezes os regulamentos atrasam as coisas.',
  'dialogue.kim_tau_ceti.station_operations.understand':
    'Entendo. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}.',
  'dialogue.kim_tau_ceti.procedures_important':
    'Exatamente! Você compreende a importância de uma operação sistemática. O Regulamento 23-C é claro: procedimentos adequados evitam 94% dos incidentes operacionais. Profissionais do comércio como você facilitam muito o meu trabalho.',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    'Gosto de estações bem administradas.',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    'Bons sistemas beneficiam todo mundo.',
  'dialogue.kim_tau_ceti.efficiency_matters':
    'Precisamente. Uma operação eficiente beneficia todas as partes: menor tempo de processamento, custos operacionais mais baixos, margens de segurança maiores. Quando os comerciantes seguem os protocolos estabelecidos, processamos as solicitações 40% mais rápido, segundo nossos indicadores de eficiência mais recentes.',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive':
    'São números impressionantes.',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind':
    'Vou me lembrar disso.',
  'dialogue.kim_tau_ceti.regulation_defense':
    'Compreendo esse ponto de vista, mas considere o seguinte: o Regulamento 15-D existe porque transferências de carga sem controle resultaram em três incidentes graves em 2387. Esses procedimentos existem para proteger a todos: os comerciantes, o pessoal da estação e a integridade da carga.',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    'Eu não tinha pensado na questão da segurança.',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    'Quanto aos incidentes, faz sentido.',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    'Ainda me parece exagero.',
  'dialogue.kim_tau_ceti.ask_tip':
    'Certamente. A eficiência operacional melhora com planejamento adequado e respeito aos protocolos estabelecidos. Eis algo que deve ajudar a otimizar suas operações comerciais…',
  'dialogue.kim_tau_ceti.ask_tip.useful': 'Essa informação é muito útil.',
  'dialogue.kim_tau_ceti.ask_tip.thanks': 'Agradeço a orientação operacional.',
  'dialogue.kim_tau_ceti.request_loan.accept': 'Aceito essas condições.',
  'dialogue.kim_tau_ceti.request_loan.review':
    'Quero examinar as condições primeiro.',
  'dialogue.kim_tau_ceti.repay_loan.pay': 'Aqui estão os créditos.',
  'dialogue.kim_tau_ceti.repay_loan.later':
    'Preciso de mais tempo para juntar os créditos.',
  'dialogue.kim_tau_ceti.greeting.family':
    'Que bom ter você de volta{captainNamed, select, yes {, {captainName}} other {}}! É sempre um prazer trabalhar com alguém tão profissional. Seus padrões operacionais são exemplares. Em que posso ajudar hoje?',
  'dialogue.kim_tau_ceti.greeting.trusted':
    'É bom ver você de novo. Seu respeito constante aos protocolos da estação foi notado, e eu agradeço. Em que posso ajudar?',
  'dialogue.kim_tau_ceti.greeting.friendly':
    'Olá! Sua postura profissional nas operações da estação tem sido um alívio. Como vão as coisas?',
  'dialogue.kim_tau_ceti.greeting.warm':
    '{captainForm, select, masculine {Bem-vindo de volta} feminine {Bem-vinda de volta} other {É bom ter você de volta}} à Estação Tau Ceti. Notei a sua atenção aos procedimentos. O que traz você aqui hoje?',
  'dialogue.kim_tau_ceti.greeting.neutral':
    '{captainForm, select, masculine {Bem-vindo} feminine {Bem-vinda} other {Boas-vindas}} à Estação Tau Ceti. Certifique-se de que toda a documentação esteja em ordem. A que setor devo encaminhar você?',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '*Conforme o Regulamento Financeiro 12-A, seu empréstimo de {amount} vence hoje. O pagamento deve ser feito até o fim do dia.*',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '*Lembrete financeiro: seu empréstimo de {amount} vence em {days}, conforme as condições padrão.*',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*Obrigação financeira pendente: {amount}. Prazo restante, conforme o acordo: {days}.*',
  'dialogue.kim_tau_ceti.request_loan':
    'Uma solicitação de empréstimo de emergência… Conforme o Regulamento Financeiro 12-A, posso autorizar um adiantamento emergencial de {amount, number} créditos a comerciantes de confiança com histórico operacional comprovado. Aplica-se o prazo padrão de pagamento: {days, number} dias.',
  'dialogue.kim_tau_ceti.repay_loan':
    'Processando o pagamento do empréstimo… Conforme o Regulamento Financeiro 12-A, confirmo o recebimento de {amount, number} créditos. A transação foi registrada e sua conta está em dia. Agradeço a pontualidade com suas obrigações financeiras.',
  'dialogue.kim_tau_ceti.request_storage':
    'O serviço de depósito de carga está disponível a comerciantes com histórico na estação, conforme o Protocolo de Estação 8-C. Podemos acomodar até {limit, number} unidades em nossas instalações seguras. Todos os itens são registrados e rastreados segundo os procedimentos padrão de inventário.',
  'dialogue.kim_tau_ceti.request_storage.confirm': 'Isso ajudaria muito.',
  'dialogue.kim_tau_ceti.request_storage.decline':
    'Bom saber que esse serviço existe.',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    'Solicitação de retirada de carga recebida. Conforme o Protocolo de Estação 8-C, posso transferir os itens guardados de volta para a sua nave. Observe que a transferência está limitada ao espaço livre no seu porão.',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline': 'Vou abrir espaço primeiro.',
  'dialogue.kim_tau_ceti.region_talk':
    'A Estação Tau Ceti pertence à Federação Eridani e segue os acordos sindicais dos estaleiros. A indústria da Federação consome combustível em ritmo considerável, e o preço do trítio reflete isso: é alto. Já o minério está em excedente e é vendido abaixo da média do setor. Convém considerar ambos em qualquer manifesto de carga.',
  'dialogue.osman_luyten.greeting.tradingBusiness':
    'Como anda o ramo do comércio?',
  'dialogue.osman_luyten.greeting.askTip':
    'Tem alguma dica de mercado para mim?',
  'dialogue.osman_luyten.greeting.requestLoan':
    'Preciso de um empréstimo de emergência.',
  'dialogue.osman_luyten.greeting.repayLoan': 'Quero pagar meu empréstimo.',
  'dialogue.osman_luyten.greeting.leave': 'Nada por enquanto. Até mais.',
  'dialogue.osman_luyten.trading_business':
    'Comércio é saber ler o fluxo, sacou? O mercado respira: expande, contrai, muda com a corrente. Quem é esperto segue os padrões, mas quem é mais esperto ainda chega antes deles. Não é só comprar na baixa e vender na alta, é saber quando a maré vai virar.',
  'dialogue.osman_luyten.trading_business.readPatterns':
    'Como você lê os padrões do mercado?',
  'dialogue.osman_luyten.trading_business.competition':
    'Pelo jeito, a concorrência é dura.',
  'dialogue.osman_luyten.trading_business.unpredictable':
    'O mercado pode ser imprevisível.',
  'dialogue.osman_luyten.trading_business.interesting':
    'Ponto de vista interessante.',
  'dialogue.osman_luyten.market_knowledge':
    'Agora sim, essa é a pergunta certa! É tudo questão de contato, informação e timing. Fica de olho nas estações mineradoras: quando elas estão abarrotadas de minério, os sistemas de luxo são a sua mina de ouro. Evento econômico se espalha pelo setor feito onda. Pega a onda na hora certa e você surfa até o lucro.',
  'dialogue.osman_luyten.market_knowledge.askIntel':
    'De onde você tira suas informações de mercado?',
  'dialogue.osman_luyten.market_knowledge.makesSense': 'Faz muito sentido.',
  'dialogue.osman_luyten.competition_talk':
    'Concorrência mantém a gente em forma e o mercado honesto. Não ligo que outros comerciantes ganhem seus créditos: o setor é grande e tem lugar pra todo mundo que leva jeito. Mas ligo, sim, pra amador que derruba o preço vendendo no pânico. Aí dói no bolso de todo mundo.',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    'O que você faz quando os preços despencam?',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    'Concorrência leal é boa para todo mundo.',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    'Para mim, é cada um por si.',
  'dialogue.osman_luyten.market_intel.keepFresh':
    'Vou manter meus dados em dia.',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    'Esperar passar ou vender em outro lugar. Boa.',
  'dialogue.osman_luyten.market_unpredictable':
    'Nem me fala! O mercado vira mais rápido que nave em poço gravitacional. Por isso você precisa de várias frentes: carga diversificada, rota flexível, contato de confiança. Nunca bota todos os seus créditos num negócio só, por melhor que pareça. O vazio tá cheio de comerciante que aprendeu isso na marra.',
  'dialogue.osman_luyten.market_unpredictable.diversify':
    'Diversificar é uma estratégia inteligente.',
  'dialogue.osman_luyten.market_unpredictable.thanks': 'Bom conselho. Valeu.',
  'dialogue.osman_luyten.ask_tip':
    'Claro! É sempre um prazer dividir a sabedoria do mercado com colegas de comércio. Nesse ramo a informação corre nos dois sentidos: o que vai, volta. Essa aqui acabou de sair do forno das redes de comércio…',
  'dialogue.osman_luyten.ask_tip.worthCredits':
    'Essa informação pode valer muitos créditos.',
  'dialogue.osman_luyten.ask_tip.thanks': 'Valeu pela dica de mercado, Zara.',
  'dialogue.osman_luyten.request_loan.accept':
    'Fechado. Fico em dívida com você, Zara.',
  'dialogue.osman_luyten.request_loan.decline': 'Vou pensar nessas condições.',
  'dialogue.osman_luyten.repay_loan.pay':
    'Aqui estão os créditos. Valeu pela força.',
  'dialogue.osman_luyten.repay_loan.later':
    'Preciso de mais tempo para juntar os créditos.',
  'dialogue.osman_luyten.greeting.family':
    '{captainNamed, select, yes {E aí, {captainName}!} other {{captainForm, select, masculine {E aí, parceiro!} feminine {E aí, parceira!} other {Olha quem apareceu!}}}} É sempre bom ver gente da família no ramo. Os negócios vão bem, e os seus? Bora fazer uma bela grana, você e eu?',
  'dialogue.osman_luyten.greeting.trusted':
    'Ora, ora! Olha quem voltou. Você pegou mesmo o jeito desse jogo, hein? Qual é a jogada de hoje, craque?',
  'dialogue.osman_luyten.greeting.friendly':
    'Oi, que bom te ver de novo! Você tá começando a sentir o mercado de verdade. Gosto disso em quem negocia. O que te traz aqui?',
  'dialogue.osman_luyten.greeting.warm':
    'Voltou querendo mais, é? Respeito isso. O mercado anda interessante. Qual é o seu plano?',
  'dialogue.osman_luyten.greeting.neutral':
    '{captainForm, select, masculine {Mais um comerciante} feminine {Mais uma comerciante} other {Mais alguém}} atrás de fortuna. No setor tem lugar pra todo mundo… que sabe o que faz. Do que você precisa?',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*Ei, sobre aquele empréstimo: são {amount, number} créditos, e vence hoje. Hora de acertar as contas, {captainForm, select, masculine {parceiro} feminine {parceira} other {craque}}.*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*Só lembrando: você me deve {amount, number} créditos, e o prazo vence em {days}. Não vai esquecer, hein?*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*Ah, e você ainda me deve {amount, number} créditos. O relógio tá correndo: {days}.*',
  'dialogue.osman_luyten.market_intel':
    '{captainForm, select, masculine {Tem dois jeitos, amigo.} feminine {Tem dois jeitos, amiga.} other {Tem dois jeitos.}} Voa até lá e lê a tabela de preços por conta própria: nada supera os seus olhos. Ou compra de um negociante de informações, quando não dá pra estar em todo lugar ao mesmo tempo. Seja como for, confere a data. Preço com mais de {days, number} dias não é informação, é história.',
  'dialogue.osman_luyten.price_crashes':
    'Fácil: não vendo na queda! Despeja carga demais num mercado só e o preço desaba. Mas o mercado se cura: uns {percent, number}% do excesso somem por dia. Só que, se você inundar pra valer, o preço fica no fundo do poço um bom tempo antes de começar a subir. Então segura a carga e deixa o mercado se recuperar, ou leva pra algum lugar que ainda tenha fome. Vender no pânico é coisa de amador.',
  'dialogue.osman_luyten.request_loan':
    'Empréstimo de emergência? {amount, number} créditos… *se recosta na cadeira* Olha, já passei por isso: às vezes o mercado te dá uma rasteira e você precisa de capital rápido. Posso te adiantar os créditos, mas nas condições de sempre: {days, number} dias, sem prorrogação. Fechado?',
  'dialogue.osman_luyten.repay_loan':
    'Veio pagar o empréstimo? *confere o livro-caixa* Certo, {amount, number} créditos. Bom ver que você cumpre a palavra: é isso que separa os profissionais dos amadores nesse ramo. No comércio, reputação é tudo.',
  'dialogue.osman_luyten.request_storage':
    'Guardar carga? Dá pra arranjar, sim. Tenho espaço seguro aqui no posto avançado: até {limit, number} unidades, climatizado, serviço completo. Considera uma cortesia profissional entre comerciantes. Nesse ramo, a gente tem que se cuidar.',
  'dialogue.osman_luyten.request_storage.confirm': 'Isso me ajudaria muito.',
  'dialogue.osman_luyten.request_storage.decline':
    'Agradeço a cortesia profissional.',
  'dialogue.osman_luyten.retrieve_cargo':
    'Quer retirar sua carga? Sem problema, craque. *vai até o depósito* Suas coisas estão muito bem trancadas: climatização, vigilância, pacote completo. Vou mandar transferir tudo de volta pra sua nave. Se o porão estiver ficando apertado, a gente dá um jeito.',
  'dialogue.osman_luyten.retrieve_cargo.decline': 'Vou abrir espaço primeiro.',
  'dialogue.osman_luyten.region_talk':
    'Pacto de Sirius. Dinheiro por todo lado, sabe? Aqui o pessoal compra anos, não coisas, então medicamento sai com ágio. Eletrônico corre no sentido contrário, barato, direto da fábrica. Lê a corrente: sai chip, entra medicamento.',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    'Como é comandar esta estação?',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    'Alguma dica sobre a operação da estação?',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan':
    'Preciso de um empréstimo de emergência.',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan':
    'Quero pagar meu empréstimo.',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    'Nada por enquanto. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}, chefe.',
  'dialogue.kowalski_alpha_centauri.station_business':
    'Comandar uma estação não tem glamour, mas é trabalho importante. Mantemos as luzes acesas, o ar circulando e as docas livres. Comerciantes vêm e vão, a estação fica. Exige competência, disciplina e respeito aos procedimentos. Aqui não há lugar para caubóis nem para exibidos.',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    'Competência é o que mais importa.',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    'Padrões são importantes para a segurança.',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    'Parece burocracia demais.',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    'Entendo. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}.',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    'Exato. Não me importa se a pessoa é jovem ou velha, humana ou não. Sabe atracar sem raspar o casco? Segue os protocolos de segurança? Paga as taxas em dia? É isso que importa. Por aqui, competência conquista respeito.',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    'Procuro agir com profissionalismo em todos os negócios.',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    'Bons padrões beneficiam todo mundo.',
  'dialogue.kowalski_alpha_centauri.standards_important':
    'Certo. Padrões não servem para dificultar a vida, servem para manter as pessoas vivas. Já vi acidentes demais por procedimento malfeito, atracação apressada, inspeção de segurança ignorada. Cada norma daqui foi escrita com o sangue de alguém. Lembre-se disso.',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    'Nunca tinha pensado por esse lado.',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    'A segurança deve vir sempre em primeiro lugar.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    'Burocracia? *estreita os olhos* É assim que amadores chamam os procedimentos corretos. Quando o suporte de vida da sua nave falhar e você precisar atracar de emergência, vai agradecer pela nossa “burocracia”. É ela que mantém esta estação funcionando quando todo o resto vai para o inferno.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    'Você tem razão. Peço desculpas pelo comentário.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    'Não foi minha intenção fazer pouco caso.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    'Ainda me parece papelada demais.',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    'Dica sobre a operação da estação? Claro. Comando estações há vinte anos e aprendi umas coisas sobre eficiência. Isto pode ajudar você a trabalhar melhor com o pessoal da estação…',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful':
    'Essa informação é muito útil.',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks':
    'Agradeço o conselho operacional.',
  'dialogue.kowalski_alpha_centauri.request_loan.accept':
    'Aceito essas condições.',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    'Quero avaliar as condições primeiro.',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    'Aqui estão os créditos. {captainForm, select, masculine {Obrigado pelo empréstimo} feminine {Obrigada pelo empréstimo} other {Agradeço o empréstimo}}.',
  'dialogue.kowalski_alpha_centauri.repay_loan.later':
    'Preciso de mais tempo para juntar o valor total.',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    'Ora, vejam quem voltou! {captainForm, select, masculine {Você provou que é um verdadeiro profissional} feminine {Você provou que é uma verdadeira profissional} other {Você provou que é profissional de verdade}}, {captainNamed, select, yes {{captainName}} other {comandante}}. Esta estação funciona melhor com gente como você. Do que precisa?',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    'É bom ver você de novo, comandante. Seu profissionalismo com as operações da estação não passou despercebido. Como posso ajudar hoje?',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    'Você já está virando presença constante por aqui. Valorizo comerciantes que seguem os procedimentos e respeitam a estação. O que traz você aqui?',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    'De volta, pelo que vejo. Você está aprendendo como as coisas funcionam por aqui. Isso é bom. Do que precisa?',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    '{captainForm, select, masculine {Mais um comerciante} feminine {Mais uma comerciante} other {Mais um cargueiro}}. Taxa de atracação paga? Ótimo. Mantenha o profissionalismo e não teremos problemas. O que veio fazer aqui?',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '*Seu empréstimo de {amount, number} créditos vence hoje, comandante. As normas da estação exigem o pagamento antes do fim do dia.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '*Lembrete: seu empréstimo de {amount, number} créditos vence em {days}. Normas da estação: sem prorrogação.*',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*Empréstimo pendente: {amount, number} créditos. Prazo restante, segundo as normas da estação: {days}.*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    'Empréstimo de emergência? {amount, number} créditos… *consulta os registros* Seu histórico mostra competência e confiabilidade. Posso autorizar o adiantamento, mas espero o pagamento em até {days, number} dias. Normas da estação: sem exceções.',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    'Pagamento do empréstimo recebido. *consulta os registros da estação* {amount, number} créditos, conforme combinado. Sua pontualidade com as obrigações financeiras fica registrada. É esse tipo de conduta profissional que mantém a estação nos eixos.',
  'dialogue.kowalski_alpha_centauri.request_storage':
    'Guardar carga? Temos um depósito seguro para comerciantes de confiança. Até {limit, number} unidades no nosso armazém alfandegado. Serviço profissional para gente profissional. Valem os protocolos de segurança de sempre.',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm':
    'Isso ajudaria muito.',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    'Agradeço o serviço profissional.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    'Solicitação de retirada de carga processada. *acessa o inventário da estação* Seus itens estão seguros no armazém alfandegado, conforme os protocolos. Iniciando a transferência para a sua nave. Atenção: a transferência está limitada ao espaço livre no seu porão.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    'Vou abrir espaço no porão primeiro.',
  'dialogue.kowalski_alpha_centauri.region_talk':
    'Aglomerado de Centauri. Fazendas da fronteira, na maior parte. Produzimos mais grãos do que comemos, e isso derruba um pouco o preço. Com eletrônicos é o contrário. Tudo o que tem circuito vem de outro lugar, e nos cobram a viagem.',
  'dialogue.liu_wolf359.greeting.gamblingTalk': 'Como é viver de apostas?',
  'dialogue.liu_wolf359.greeting.askTip':
    'Tem alguma dica para quem quer arriscar?',
  'dialogue.liu_wolf359.greeting.requestLoan':
    'Preciso de um empréstimo de emergência.',
  'dialogue.liu_wolf359.greeting.repayLoan': 'Quero pagar meu empréstimo.',
  'dialogue.liu_wolf359.greeting.leave':
    'Nada por enquanto. A gente se vê, Lucky.',
  'dialogue.liu_wolf359.gambling_talk':
    'Aposta? Que nada, isso é jeito de amador falar. Eu prefiro “avaliação calculada de risco com potencial de lucro”. Olha, a maioria joga na retranca: aposta pequena, coisa certa, retorno garantido. Mas e o dinheiro de verdade? Tá em ler as chances que ninguém mais tem coragem de encarar. Aposta alta, prêmio alto, fera!',
  'dialogue.liu_wolf359.gambling_talk.philosophy':
    'Qual é a sua filosofia sobre correr riscos?',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds':
    'Como você calcula as chances?',
  'dialogue.liu_wolf359.gambling_talk.preferSafe':
    'Eu prefiro investimentos mais seguros.',
  'dialogue.liu_wolf359.gambling_talk.interesting':
    'Ponto de vista interessante.',
  'dialogue.liu_wolf359.risk_philosophy':
    'Minha filosofia? Simples: quem joga com medo não ganha dinheiro. Tem que topar perder tudo pra ganhar bonito. Mas aí é que tá o pulo do gato: não é sair apostando feito doido. É saber quando o baralho tá do seu lado e ter peito de apostar tudo na hora certa.',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment':
    'E como você sabe que chegou a hora certa?',
  'dialogue.liu_wolf359.risk_philosophy.courage':
    'Isso exige coragem de verdade.',
  'dialogue.liu_wolf359.risk_philosophy.goBroke':
    'Parece um ótimo jeito de ir à falência.',
  'dialogue.liu_wolf359.right_moment':
    'Rá! Ninguém toca o sino pra avisar, fera. Você tem que ler a mesa. Conta o que você sabe, chuta o que os outros sabem e repara em quem tá suando. Quando as chances são boas e ninguém mais percebeu, essa é a sua hora. Se já tá todo mundo falando nisso, você chegou tarde na mesa.',
  'dialogue.liu_wolf359.right_moment.earlyOrOut':
    'Ou chega cedo, ou fica de fora.',
  'dialogue.liu_wolf359.odds_discussion':
    'Calcular as chances? É aí que quase todo mundo erra: só olha os números. Mas a conta de verdade inclui o que não dá pra medir: desespero, ganância, medo, a hora certa. Uma viagem de carga que no papel é prejuízo certo pode ser ouro puro, se você souber que as pessoas certas estão ficando desesperadas.',
  'dialogue.liu_wolf359.odds_discussion.information':
    'A informação faz parte da conta.',
  'dialogue.liu_wolf359.odds_discussion.psychology':
    'Psicologia conta tanto quanto matemática.',
  'dialogue.liu_wolf359.odds_discussion.numbers': 'Mas os números não mentem.',
  'dialogue.liu_wolf359.safe_investments':
    'Investimento seguro? *dá uma risadinha* Claro, você tira seus 3%, dorme bem de noite e se aposenta com conforto aos 70. Mas, enquanto você joga na retranca, outra pessoa tá levando a bolada. A vida já é uma aposta, então que seja uma das boas.',
  'dialogue.liu_wolf359.safe_investments.moreChances':
    'Talvez eu devesse arriscar mais.',
  'dialogue.liu_wolf359.safe_investments.bothApproaches':
    'Há sabedoria nos dois caminhos.',
  'dialogue.liu_wolf359.safe_investments.steadyReturns':
    'Fico com o retorno garantido.',
  'dialogue.liu_wolf359.ask_tip':
    'Dica pra arriscar? Ah, disso eu tenho de sobra! Olha, a maioria dos comerciantes pensa pequeno: tem medo de apostar alto quando as cartas estão quentes. Mas essa aqui pode mudar o seu jeito de ver uma oportunidade…',
  'dialogue.liu_wolf359.ask_tip.worthCredits':
    'Isso pode valer muitos créditos.',
  'dialogue.liu_wolf359.ask_tip.thanks':
    'Valeu pela sabedoria de apostador, Lucky.',
  'dialogue.liu_wolf359.request_loan.accept':
    'Fechado. Valeu pelo cacife, Lucky.',
  'dialogue.liu_wolf359.request_loan.thinkOdds':
    'Vou pensar nas chances primeiro.',
  'dialogue.liu_wolf359.repay_loan.pay':
    'Aqui estão os créditos. Valeu pelo cacife.',
  'dialogue.liu_wolf359.repay_loan.later':
    'Preciso de mais tempo para juntar o valor total.',
  'dialogue.liu_wolf359.greeting.family':
    'Olha aí {captainForm, select, masculine {o rei das apostas} feminine {a rainha das apostas} other {quem aposta alto}}! Que bom te ver de volta na minha mesa. Agora você tem peito pra jogar com os grandes. Qual vai ser a aposta de hoje, {captainNamed, select, yes {{captainName}} other {fera}}?',
  'dialogue.liu_wolf359.greeting.trusted':
    'Ora, ora! Olha quem aprendeu a jogar com as chances. Você tá tomando gosto pelo jogo, hein? O que te traz ao cantinho do Lucky?',
  'dialogue.liu_wolf359.greeting.friendly':
    'E aí, {captainForm, select, masculine {parceiro} feminine {parceira} other {fera}}! Bom ver gente que não tem medo de arriscar. A banca sempre ganha, mas quem joga bem sabe a hora de apostar alto. Qual é a sua jogada?',
  'dialogue.liu_wolf359.greeting.warm':
    'Voltou querendo mais, é? Gosto disso em quem negocia. A sorte favorece a ousadia, como dizem. O que o Lucky pode fazer por você?',
  'dialogue.liu_wolf359.greeting.neutral':
    '{captainForm, select, masculine {Mais um jogador} feminine {Mais uma jogadora} other {Mais gente}} na mesa. A questão é: você veio jogar ou só ficar olhando? Qual é o seu jogo, comandante?',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*Sobre aquele cacife que eu te adiantei: são {amount, number} créditos, vence hoje, e a banca sempre cobra. Hora de acertar as contas, fera.*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*Só lembrando do seu cacife: {amount, number} créditos, e o prazo vence em {days}. Não deixa rolar demais, hein?*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*Ah, e você ainda me deve {amount, number} créditos daquele cacife. O relógio tá correndo: {days}.*',
  'dialogue.liu_wolf359.request_loan':
    'Empréstimo de emergência? *se recosta na cadeira* {amount, number} créditos… Olha, isso é interessante. Quase todo mundo me procura atrás de cacife, não de empréstimo. Mas gosto do seu estilo: às vezes tem que dobrar a aposta quando as fichas estão acabando. {days, number} dias pra pagar, condições de sempre. Topa?',
  'dialogue.liu_wolf359.repay_loan':
    'Veio pagar o empréstimo? *abre um sorriso e confere o livro-caixa* {amount, number} créditos, bem na hora. Gosto de quem sabe quando trocar as fichas e acertar as dívidas. Mostra que você entende o jogo: não é só ganhar bonito, é continuar na mesa.',
  'dialogue.liu_wolf359.request_storage':
    'Guardar carga? Claro, fera. Tenho um espaço seguro nos fundos: até {limit, number} unidades, longe de mão leve e de olho curioso. Considera um favor entre quem joga. Às vezes tem que esconder o que ganhou antes da próxima grande partida, né?',
  'dialogue.liu_wolf359.request_storage.confirm':
    'Isso ajudaria muito o meu jogo.',
  'dialogue.liu_wolf359.request_storage.decline':
    'Valeu por cuidar de quem também joga.',
  'dialogue.liu_wolf359.retrieve_cargo':
    'Quer pegar o que guardou? *vai até a sala dos fundos* Sem problema, fera. Sua mercadoria tá muito bem trancada: mais segura que na maioria dos bancos, e com o dobro da discrição. Vou mandar transferir a carga de volta pra sua nave. Se o porão estiver ficando cheio, a gente acerta os detalhes.',
  'dialogue.liu_wolf359.retrieve_cargo.decline': 'Vou abrir espaço primeiro.',
  'dialogue.liu_wolf359.region_talk':
    'Pacto de Sirius, fera! Gente rica que quer viver pra sempre e paga a mais pelos medicamentos pra tentar. Eletrônicos? Em promoção, aqui eles fabricam aos montes. Desconto nos chips, gorjeta na cura. Regras da casa.',
};
export default PT_BR;
