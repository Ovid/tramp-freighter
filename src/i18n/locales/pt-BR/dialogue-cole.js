/**
 * @fileoverview Brazilian Portuguese dialogue of Marcus Cole, Father Okonkwo,
 * and Captain Vasquez.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'dialogue.cole_sol.greeting.debtCleared':
    'Você me surpreendeu{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. A maioria não chega até aqui. Sua conta está zerada. Eu não sabia se você seria capaz.',
  'dialogue.cole_sol.greeting.heatCritical':
    'Você sabe por que estou aqui{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Chega de joguinhos. Chega de desculpas. Você vai fazer exatamente o que eu disser, ou recupero meu investimento por outros meios. Sente-se.',
  'dialogue.cole_sol.greeting.heatHighNeutral':
    'Seu tempo está acabando{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Tenho sido paciente. Mais que paciente. Mas a paciência tem um preço, e o seu está para vencer. Tenho um trabalho para você.',
  'dialogue.cole_sol.greeting.heatHigh':
    'Eu avisei. Avisei, e você não me deu ouvidos{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Agora as coisas serão do meu jeito. Tenho um trabalho para você, e você vai aceitar.',
  'dialogue.cole_sol.greeting.heatMediumWarm':
    'Tenho acompanhado seus números{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Você tem potencial, mas o rumo da sua dívida me preocupa. Não me obrigue a rever as condições.',
  'dialogue.cole_sol.greeting.heatMediumNeutral':
    'Vejo um padrão se formando na sua conta. Não é um padrão que me agrade{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Precisamos discutir seu cronograma de pagamentos.',
  'dialogue.cole_sol.greeting.heatMedium':
    'Sua conta está indo na direção errada. Eu percebo essas coisas. Eu percebo tudo{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Precisamos conversar sobre as suas obrigações.',
  'dialogue.cole_sol.greeting.heatLowWarm':
    'Ah, {captainForm, select, masculine {meu cliente mais confiável. Sua conta está em ordem.} feminine {minha cliente mais confiável. Sua conta está em ordem.} other {a conta mais confiável da minha carteira. Tudo em ordem.}} Em que posso ajudar hoje?',
  'dialogue.cole_sol.greeting.heatLowNeutral':
    'Pontualidade. Aprecio isso {captainForm, select, masculine {em um devedor} feminine {em uma devedora} other {em quem me deve}}. O que traz você ao meu escritório?',
  'dialogue.cole_sol.greeting.heatLowCold':
    'Sua dívida continua em aberto{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Espero que você me traga boas notícias.',
  'dialogue.cole_sol.greeting.heatLow':
    'É preciso muita audácia para aparecer aqui{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. É melhor que seja para pagar.',
  'dialogue.cole_sol.greeting.askOpportunity':
    'Você falou de algo que poderia me interessar?',
  'dialogue.cole_sol.greeting.aboutDebt': 'Sobre a minha dívida…',
  'dialogue.cole_sol.greeting.askTip': 'Alguma dica financeira para mim?',
  'dialogue.cole_sol.greeting.discussBusiness':
    'Eu queria conversar sobre oportunidades de negócio.',
  'dialogue.cole_sol.greeting.whatJob': 'Que tipo de trabalho?',
  'dialogue.cole_sol.greeting.listening': 'Pode falar.',
  'dialogue.cole_sol.greeting.leave':
    'Só passei para dar notícias. Já vou indo.',
  'dialogue.cole_sol.debt_talk.critical':
    'Sua dívida deixou de ser assunto de negociação. É um fato. E fatos têm consequências. A única questão é se essas consequências vão trabalhar a seu favor ou contra você.',
  'dialogue.cole_sol.debt_talk.highNeutral':
    'Seu saldo devedor cresce enquanto seus pagamentos estagnam. Tenho sido mais que justo. Não confunda minha compostura com fraqueza.',
  'dialogue.cole_sol.debt_talk.high':
    'Seu saldo devedor cresce. Seus pagamentos, não. Tenho sido mais que justo. Não confunda minha compostura com fraqueza.',
  'dialogue.cole_sol.debt_talk.medium':
    'As condições estavam claras quando você assinou. Os juros correm. Os pagamentos são esperados. Sugiro que defina suas prioridades de acordo.',
  'dialogue.cole_sol.debt_talk.lowWarm':
    'Sua conta está em dia. As condições continuam as combinadas. Mantenha os pagamentos regulares e não teremos dificuldades.',
  'dialogue.cole_sol.debt_talk.lowNeutral':
    'Cem mil créditos. Mais juros. As condições estavam claras quando você assinou. Espero pagamentos regulares. A inadimplência seria… desaconselhável.',
  'dialogue.cole_sol.debt_talk.low':
    'Sua dívida é considerável, e seu histórico de pagamentos deixa a desejar. Aconselho que faça disso uma prioridade. Não sou um homem paciente.',
  'dialogue.cole_sol.debt_talk.moreTime': 'Preciso de mais tempo para pagar.',
  'dialogue.cole_sol.debt_talk.defiant':
    'Vou pagar quando puder. Não me ameace.',
  'dialogue.cole_sol.debt_talk.working': 'Entendo. Já estou cuidando disso.',
  'dialogue.cole_sol.payment_plan':
    'Tempo é dinheiro. Meu dinheiro. No entanto, sou um homem razoável. Continue comerciando. Pague com regularidade. Mostre progresso. Sei ser paciente com quem demonstra boa-fé.',
  'dialogue.cole_sol.payment_plan.thanks': 'Agradeço a compreensão.',
  'dialogue.cole_sol.payment_plan.doBest': 'Vou fazer o possível.',
  'dialogue.cole_sol.defiant_response.heated':
    'Rebeldia. Que revigorante. E que tolice. Você parece esquecer quem controla os livros. Com uma única ligação, todas as estações do setor congelariam suas contas. Escolha as próximas palavras com muito cuidado.',
  'dialogue.cole_sol.defiant_response.neutral':
    'Ameaças? Eu trabalho com fatos. Fato: você me deve dinheiro. Fato: tenho recursos que você não tem. Fato: a cooperação serve melhor a nós dois do que o confronto. Pense bem na sua posição.',
  'dialogue.cole_sol.defiant_response.cold':
    'Ameaças? Vindas de você? Já arruinei homens com mais créditos e mais contatos do que você jamais terá. Cooperar é a sua única opção viável. Pense bem nisso.',
  'dialogue.cole_sol.defiant_response.apologize':
    'Você tem razão. Peço desculpas.',
  'dialogue.cole_sol.defiant_response.remember': 'Não vou me esquecer disso.',
  'dialogue.cole_sol.business':
    'Negócios. Sim. Gosto de quem vai direto ao ponto. Tenho contatos em todo o setor. Informações. Oportunidades. {captainForm, select, masculine {Ao cliente certo} feminine {À cliente certa} other {À clientela certa}}, posso oferecer… orientação.',
  'dialogue.cole_sol.business.whatOpportunities': 'Que tipo de oportunidades?',
  'dialogue.cole_sol.business.anotherTime': 'Quem sabe outra hora.',
  'dialogue.cole_sol.business_details':
    'Informações de mercado. Manifestos de carga. Horários de transporte. Conhecimento bem aplicado é lucro. É claro que esses serviços exigem confiança. E confiança se conquista.',
  'dialogue.cole_sol.business_details.earnTrust':
    'Como conquisto essa confiança?',
  'dialogue.cole_sol.business_details.keepInMind': 'Vou me lembrar disso.',
  'dialogue.cole_sol.earning_trust':
    'É simples. Pague a cada cobrança. Abata o que deve — eu percebo cada crédito, e percebo ainda mais quando o saldo chega a zero. Deixe uma cobrança passar, ou recuse um favor quando eu pedir, e também vou perceber. A confiança é um livro-caixa, comandante. Mantenha o seu no azul.',
  'dialogue.cole_sol.earning_trust.understood':
    'Entendido. Pagar em dia e cumprir a palavra.',
  'dialogue.cole_sol.ask_tip':
    'Conselho financeiro? Pois bem. Administrar crédito é uma habilidade que poucos comerciantes dominam. A dívida é uma ferramenta — perigosa nas mãos erradas, poderosa quando bem aplicada. Eis algo que pode melhorar sua situação financeira…',
  'dialogue.cole_sol.ask_tip.valuable':
    'É um conselho valioso. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}.',
  'dialogue.cole_sol.ask_tip.consider':
    'Vou pensar nisso. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Valeu}}.',
  'dialogue.cole_sol.cole_threat':
    'Uma entrega. Bastante simples para alguém com as suas… capacidades. Um pacote precisa chegar a um destino específico em um prazo específico. Conclua a entrega, e reduzo sua dívida. Recuse, e sua situação ficará consideravelmente menos confortável.',
  'dialogue.cole_sol.cole_threat.take': 'Aceito o trabalho.',
  'dialogue.cole_sol.cole_threat.refuse':
    'Não faço serviço de recados para ninguém.',
  'dialogue.cole_sol.cole_threat.details': 'Quais são os detalhes?',
  'dialogue.cole_sol.comply':
    'Ótimo. O pragmatismo lhe cai bem. Consulte seus trabalhos ativos para ver os detalhes. Entregue tudo, e no prazo. Nenhuma pergunta sobre o conteúdo. Nenhum desvio. Estamos entendidos.',
  'dialogue.cole_sol.comply.understood': 'Entendido.',
  'dialogue.cole_sol.comply.willDeliver': 'Você vai receber a sua entrega.',
  'dialogue.cole_sol.refuse_job':
    'Recusar trabalho do próprio credor. Ousado. Estúpido, mas ousado. A oferta está de pé. Não vai melhorar com o tempo. O saldo da sua conta também não. Pense bem, antes que eu perca o pouco de paciência que me resta.',
  'dialogue.cole_sol.refuse_job.willDo': 'Está bem. Eu faço.',
  'dialogue.cole_sol.refuse_job.saidNo': 'Eu disse que não.',
  'dialogue.cole_sol.cole_demand':
    'Isto não é um pedido. Isto não é uma negociação. Você tem um pacote para entregar. Você vai entregá-lo. O destino e o prazo são inegociáveis. Falhe, e começo a liquidar seus bens. A começar pela sua nave.',
  'dialogue.cole_sol.cole_demand.willHandle': 'Entendo. Vou cuidar disso.',
  'dialogue.cole_sol.cole_demand.cannotTakeShip':
    'Você não pode tomar a minha nave.',
  'dialogue.cole_sol.comply_demand.neutral':
    'Temos uma história, você e eu. Essa história é a única razão de você ainda ter opções. Não desperdice esta chance. Consulte seus trabalhos ativos. Vá.',
  'dialogue.cole_sol.comply_demand.cold':
    'Sua dívida é minha. Sua agenda é minha. Até esse saldo chegar a zero, suas prioridades são minhas. Consulte seus trabalhos ativos. Agora saia do meu escritório e resolva isso.',
  'dialogue.cole_sol.comply_demand.done': 'Considere feito.',
  'dialogue.cole_sol.debt_cleared':
    'Agora que suas contas estão quitadas, vou lhe contar uma coisa. Há uma engenheira que trabalha na Estrela de Barnard. Tecnologia experimental de salto. Pode valer o seu tempo, agora que você está livre.',
  'dialogue.cole_sol.debt_cleared.aboutEngineer':
    'Fale mais sobre essa engenheira.',
  'dialogue.cole_sol.debt_cleared.futureBusiness':
    'Algum negócio futuro entre nós?',
  'dialogue.cole_sol.debt_cleared.done': 'Ótimo. Não temos mais nada a tratar.',
  'dialogue.cole_sol.tanaka_detail':
    'O nome é Tanaka. Trabalha na Estrela de Barnard. Obcecada por um projeto experimental de propulsor de salto. Está sempre atrás de pilotos que ajudem nos testes de campo. Talvez valha a pena se apresentar.',
  'dialogue.cole_sol.tanaka_detail.lookInto': 'Vou dar uma olhada nisso.',
  'dialogue.cole_sol.tanaka_detail.why': 'Por que está me contando isso?',
  'dialogue.cole_sol.tanaka_motive':
    'Chame de cortesia profissional. Você pagou sua dívida. Isso merece certa… consideração. Além do mais, se o projeto dela der certo, haverá dinheiro a ganhar. Eu sempre tenho um interesse.',
  'dialogue.cole_sol.tanaka_motive.ofCourse': 'Claro que tem. Valeu pela dica.',
  'dialogue.cole_sol.future_business':
    'Talvez. Você demonstrou que cumpre o que promete. Isso tem valor no meu ramo. Quando surgirem oportunidades, saberei onde encontrar você.',
  'dialogue.cole_sol.future_business.keepInMind': 'Vou me lembrar disso.',
  'dialogue.cole_sol.future_business.ratherNot': 'Prefiro que não.',
  'dialogue.cole_sol.region_talk':
    'A Esfera do Sol. Lotada, regulamentada, e com dinheiro de sobra. Os grandes laboratórios daqui produzem medicamentos aos caixotes, por isso eles saem barato. Os grãos são outra história: cada boca dos sistemas centrais precisa ser alimentada por outra pessoa, e mercados famintos pagam. Vale a pena anotar. Eu anotei.',

  'dialogue.okonkwo_ross154.greeting.friendly':
    '{captainNamed, select, yes {{captainName}, {captainForm, select, masculine {meu querido amigo} feminine {minha querida amiga} other {alma querida}}} other {{captainForm, select, masculine {Meu querido amigo} feminine {Minha querida amiga} other {Alma querida}}}}! Sua presença traz luz a esta estação. Em que posso servir hoje? O corpo e o espírito vão bem?',
  'dialogue.okonkwo_ross154.greeting.warm':
    'Que bom ter você de volta, {captainForm, select, masculine {meu filho. Alegra meu coração ver você são e salvo.} feminine {minha filha. Alegra meu coração ver você sã e salva.} other {alma querida. Alegra meu coração ver que nada de mau lhe aconteceu.}} O vazio entre as estrelas pode ser solitário — {captainForm, select, masculine {aqui você é sempre bem-vindo} feminine {aqui você é sempre bem-vinda} other {aqui as portas estão sempre abertas para você}}.',
  'dialogue.okonkwo_ross154.greeting.neutral':
    'A paz esteja com você, {captainForm, select, masculine {meu filho} feminine {minha filha} other {viajante}}. Vejo no seu rosto o cansaço da viagem. Por favor, descanse um momento. Como posso ajudar?',
  'dialogue.okonkwo_ross154.greeting.cold':
    'Até quem se perdeu encontra acolhida neste lugar. Qualquer que seja o fardo que você carrega, sempre há esperança de redenção.',
  'dialogue.okonkwo_ross154.greeting.hostile':
    'Vejo dor nos seus olhos, {captainForm, select, masculine {meu filho} feminine {minha filha} other {alma querida}}. Este é um lugar de cura. Qualquer que seja a escuridão que segue você, aqui ela não entra.',
  'dialogue.okonkwo_ross154.greeting.askFaith': 'Fale-me da sua fé, Padre.',
  'dialogue.okonkwo_ross154.greeting.askHelp': 'Uma ajuda me faria bem.',
  'dialogue.okonkwo_ross154.greeting.leave':
    'Só estou de passagem. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}.',
  'dialogue.okonkwo_ross154.faith_talk':
    'A fé é como a navegação, {captainForm, select, masculine {meu filho} feminine {minha filha} other {viajante}}. Quando nos perdemos no escuro entre as estrelas, precisamos de algo que nos guie para casa. Para uns, são os instrumentos e os mapas. Para outros, é a luz interior. Ambos podem nos levar em segurança ao porto.',
  'dialogue.okonkwo_ross154.faith_talk.beautiful':
    'É uma bela maneira de dizer.',
  'dialogue.okonkwo_ross154.faith_talk.instruments':
    'Prefiro confiar nos instrumentos.',
  'dialogue.okonkwo_ross154.faith_talk.think': 'Vou pensar nisso.',
  'dialogue.okonkwo_ross154.agree':
    'Há sabedoria em você, {captainForm, select, masculine {meu amigo} feminine {minha amiga} other {alma amiga}}. O universo é vasto e cheio de maravilhas. Quer encontremos sentido na dança dos planetas, quer na bondade de estranhos, o que importa é encontrá-lo. Conexão. Propósito. Amor.',
  'dialogue.okonkwo_ross154.agree.thanks':
    '{captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}} por essa maneira de ver as coisas.',
  'dialogue.okonkwo_ross154.agree.gift':
    'O senhor tem o dom da palavra, Padre.',
  'dialogue.okonkwo_ross154.skeptical':
    'E nisso também há sabedoria, {captainForm, select, masculine {meu filho} feminine {minha filha} other {viajante}}. Bons instrumentos salvam vidas. Mas nem o melhor computador de navegação sabe dizer por que a viagem importa. Isso cada alma precisa descobrir por si mesma.',
  'dialogue.okonkwo_ross154.skeptical.maybeRight':
    'Talvez o senhor tenha razão nisso.',
  'dialogue.okonkwo_ross154.skeptical.ownWay':
    'Acho que cada um encontra o próprio caminho.',
  'dialogue.okonkwo_ross154.help':
    'É claro, {captainForm, select, masculine {meu filho} feminine {minha filha} other {alma querida}}. Esta estação serve a todos os que viajam pelo vazio. Suprimentos médicos, conselho espiritual, um porto seguro na tempestade. O que pesa no seu coração?',
  'dialogue.okonkwo_ross154.help.whatHelp':
    'Que tipo de ajuda o senhor oferece?',
  'dialogue.okonkwo_ross154.help.knowing':
    'Só de saber que o senhor está aqui, já ajuda.',
  'dialogue.okonkwo_ross154.help_details':
    'Cuidados médicos para o corpo, orientação para o espírito e, às vezes, apenas um ouvido atento. O vazio entre as estrelas é frio, mas a bondade humana pode aquecer até a mais escura das viagens. Você nunca precisa enfrentar suas aflições {captainForm, select, masculine {sozinho} feminine {sozinha} other {sem companhia}}.',
  'dialogue.okonkwo_ross154.help_details.meansMore':
    'Isso significa mais do que o senhor imagina.',
  'dialogue.okonkwo_ross154.help_details.remember':
    '{captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}, Padre. Vou me lembrar disso.',
  'dialogue.okonkwo_ross154.region_talk':
    'O Aglomerado de Centauri é terra de fazendas, {captainForm, select, masculine {meu filho} feminine {minha filha} other {viajante}}. Seu povo semeia e colhe sob luz emprestada, e a colheita é generosa; por isso, do preço dos grãos se tira um pouco. Mas os campos não dão circuitos; por isso, ao dos eletrônicos se acrescenta um pouco. Cada lugar recebe uma bênção, e a cada um se pede que viva sem outra.',

  'dialogue.vasquez_epsilon.greeting.family':
    'Ora, olha só, gente da família! Venha, sente aqui comigo{captainNamed, select, yes {, {captainName}} other {}}. Eu estava justamente pensando nos velhos tempos, quando os comerciantes cuidavam uns dos outros. E a nave, está tratando você bem?',
  'dialogue.vasquez_epsilon.greeting.trusted':
    '{captainNamed, select, yes {{captainName}, {captainForm, select, masculine {meu amigo de confiança} feminine {minha amiga de confiança} other {gente da minha confiança}}} other {Olha quem chegou, {captainForm, select, masculine {meu amigo de confiança} feminine {minha amiga de confiança} other {e é gente em quem eu confio}}}}! Que bom ver você de novo. Sabe, eu ando por estas rotas há décadas, e dá pra ver que você é gente boa. O que traz você aqui?',
  'dialogue.vasquez_epsilon.greeting.friendly':
    'Oi, {captainNamed, select, yes {{captainName}, } other {{captainForm, select, masculine {meu amigo, } feminine {minha amiga, } other {}}}}que bom ver você! É sempre um prazer receber gente do comércio. Cada vez que você aparece, vejo mais confiança no seu jeito. A nave está rodando bem?',
  'dialogue.vasquez_epsilon.greeting.warm':
    'Ah, é você de novo! Que bom ver você ainda por aí, fazendo suas viagens. Como vai a vida no comércio?',
  'dialogue.vasquez_epsilon.greeting.letterDelivered':
    'Que bom ter você de volta, {captainNamed, select, yes {{captainName}} other {comandante}}. A carta de Yuki está bem guardada comigo. O que posso fazer por você?',
  'dialogue.vasquez_epsilon.greeting.metBefore':
    'Que bom ter você de volta, {captainNamed, select, yes {{captainName}} other {comandante}}. O que posso fazer por você?',
  'dialogue.vasquez_epsilon.greeting.firstMeeting':
    '{captainForm, select, masculine {Bem-vindo} feminine {Bem-vinda} other {Boas-vindas}}, comandante. Meu nome é Vasquez — eu também já transportei carga por estes sistemas. O que posso fazer por você?',
  'dialogue.vasquez_epsilon.greeting.goodKarma':
    'Dá pra ver que você é gente boa — o setor precisa de mais comerciantes assim.',
  'dialogue.vasquez_epsilon.greeting.badKarma':
    'Você anda com um olhar mais duro. O setor faz isso com as pessoas.',
  'dialogue.vasquez_epsilon.greeting.civilianFriend':
    'Dizem que você tem ajudado as pessoas por aí. É esse o espírito do comércio que eu lembro.',
  'dialogue.vasquez_epsilon.greeting.loanDueToday':
    '*Comandante, seu empréstimo de {amount} vence hoje. Você não esqueceu, né?*',
  'dialogue.vasquez_epsilon.greeting.loanDueSoon':
    '*Só um lembrete, na amizade: seu empréstimo de {amount} vence em {days}.*',
  'dialogue.vasquez_epsilon.greeting.loanOwed':
    '*Aliás, você ainda me deve {amount}. Prazo pra pagar: {days}.*',
  'dialogue.vasquez_epsilon.greeting.tradingTalk':
    'Fale sobre o comércio neste setor.',
  'dialogue.vasquez_epsilon.greeting.askTip':
    'Alguma dica de comércio para mim?',
  'dialogue.vasquez_epsilon.greeting.backstory':
    'Conte sobre o seu tempo no comércio.',
  'dialogue.vasquez_epsilon.greeting.askLoan':
    'Preciso de um empréstimo de emergência.',
  'dialogue.vasquez_epsilon.greeting.repayLoan':
    'Quero pagar o meu empréstimo.',
  'dialogue.vasquez_epsilon.greeting.yukiMessage':
    '“Trago uma mensagem de Yuki Tanaka.”',
  'dialogue.vasquez_epsilon.greeting.debtCleared':
    '“Quitei minha dívida. E agora?”',
  'dialogue.vasquez_epsilon.greeting.stillGreen':
    '“Ainda estou bem verde por aqui.”',
  'dialogue.vasquez_epsilon.greeting.askBarnards':
    '“Conhece alguém interessante na Estrela de Barnard?”',
  'dialogue.vasquez_epsilon.greeting.metEngineer':
    '“Conheci aquela engenheira na Estrela de Barnard. Ela mal falou comigo.”',
  'dialogue.vasquez_epsilon.greeting.tanakaTrust':
    '“Algum conselho para ganhar a confiança de Tanaka?”',
  'dialogue.vasquez_epsilon.greeting.tanakaReady':
    '“Tanaka diz que está pronta. Só falta eu dar o sinal.”',
  'dialogue.vasquez_epsilon.greeting.leave':
    'Só passei para dar um oi. Até a próxima, comandante.',
  'dialogue.vasquez_epsilon.greeting.goodKarmaTalk':
    'Tento ajudar as pessoas quando posso.',
  'dialogue.vasquez_epsilon.greeting.badKarmaTalk':
    'Às vezes é preciso fazer escolhas difíceis lá fora.',
  'dialogue.vasquez_epsilon.request_storage':
    'Guardar carga? Claro! Tenho um espaço seguro aqui no Polo. Até {limit, plural, one {# unidade} other {# unidades}}, tudo muito bem guardado até você voltar. Considere um favor entre comerciantes — neste ramo, a gente cuida uns dos outros.',
  'dialogue.vasquez_epsilon.request_storage.confirm': 'Seria uma ajuda enorme.',
  'dialogue.vasquez_epsilon.request_storage.decline': 'Agradeço a oferta.',
  'dialogue.vasquez_epsilon.retrieve_cargo':
    'Retirar sua carga? Claro! *consulta os registros do depósito* Suas coisas estão aqui, sãs e salvas. Vou mandar tudo de volta pra sua nave. Se o porão estiver ficando cheio, é só me avisar — a gente dá um jeito.',
  'dialogue.vasquez_epsilon.retrieve_cargo.decline':
    'Preciso liberar espaço primeiro.',
  'dialogue.vasquez_epsilon.trading_talk':
    'Ah, o comércio! Foram trinta anos nisso até eu parar. Este setor tem boa base — rotas confiáveis, demanda constante. O segredo é entender do que cada sistema precisa. Estação mineradora sempre quer produto manufaturado, e os sistemas centrais, lotados de gente, pagam caro por grãos.',
  'dialogue.vasquez_epsilon.trading_talk.routes': 'Que rotas você recomenda?',
  'dialogue.vasquez_epsilon.trading_talk.fuel':
    'O combustível parece pesar nas rotas longas.',
  'dialogue.vasquez_epsilon.trading_talk.thanks': 'Valeu pela explicação.',
  'dialogue.vasquez_epsilon.route_advice':
    'Boa pergunta! O triângulo Sol–Alfa Centauri–Ross 154 é uma aposta segura pra quem está começando. Saltos curtos, boas margens. Quando você tiver capital, a rota de medicamentos da Estação Sol pra Alfa Centauri paga bem. Mas olho no combustível — não há nada pior do que ficar à deriva entre dois sistemas.',
  'dialogue.vasquez_epsilon.route_advice.avoid': 'Alguma rota a evitar?',
  'dialogue.vasquez_epsilon.route_advice.thanks': 'Agradeço o conselho.',
  'dialogue.vasquez_epsilon.fuel_costs':
    'Nem me fale! O combustível é o eterno inimigo de quem vive do comércio. No meu tempo, a gente planejava rota como quem planeja campanha militar — cada salto calculado, cada tonelada de carga justificada. Melhore seu motor quando puder. A eficiência se paga sozinha.',
  'dialogue.vasquez_epsilon.fuel_costs.profitable':
    'Como você calcula se uma rota dá lucro?',
  'dialogue.vasquez_epsilon.fuel_costs.thanks': 'Bom conselho. Valeu.',
  'dialogue.vasquez_epsilon.ask_tip':
    'Claro! É sempre um prazer dividir o que sei com quem também vive do comércio. Olha só uma coisa que pode ajudar você por aí…',
  'dialogue.vasquez_epsilon.ask_tip.helpful': 'Essa informação ajuda muito.',
  'dialogue.vasquez_epsilon.ask_tip.thanks': 'Valeu pela dica, comandante.',
  'dialogue.vasquez_epsilon.backstory.trusted':
    'Trinta anos levando carga pelo espaço conhecido. Comecei com um transporte caindo aos pedaços e fui subindo até ter um cargueiro de verdade. Vi sistemas florescerem e murcharem, vi as rotas de comércio mudarem. Mas ainda tem espaço inexplorado lá fora… lugares como Pavonis, que chamam quem tem alma de aventura.',
  'dialogue.vasquez_epsilon.backstory.other':
    'Faço comércio nestas rotas desde antes de algumas destas estações existirem. Comecei por baixo, trabalhei duro, guardei cada crédito. Parei com uma vida confortável, mas às vezes sinto falta da liberdade do vazio. Da emoção de uma boa viagem, sabe?',
  'dialogue.vasquez_epsilon.backstory.pavonis': 'Fale sobre Pavonis.',
  'dialogue.vasquez_epsilon.backstory.retire': 'O que fez você parar?',
  'dialogue.vasquez_epsilon.backstory.career': 'Que bela carreira.',
  'dialogue.vasquez_epsilon.pavonis_hints':
    'Pavonis… olha, faz anos que não digo esse nome. Fica lá fora, além das rotas conhecidas. Dizem que é rica em minerais raros, mas a viagem… só pra tentar, você precisaria de um extensor de alcance. A maioria dos comerciantes acha que é lenda, mas eu vi os mapas antigos. Um dia, alguém com o equipamento certo e coragem suficiente vai fazer esse salto.',
  'dialogue.vasquez_epsilon.pavonis_hints.whereExtender':
    'Onde eu encontraria um extensor de alcance?',
  'dialogue.vasquez_epsilon.pavonis_hints.dangerous':
    'Parece uma viagem perigosa.',
  'dialogue.vasquez_epsilon.range_extender_hint':
    'Essa é a pergunta de um milhão de créditos, não é? Extensor de alcance é tecnologia militar, altamente restrita. Mas ouvi boatos… certos contatos nos sistemas exteriores talvez conheçam alguém que conhece alguém. Construa sua reputação, faça as amizades certas, e quem sabe um dia você encontra o que procura.',
  'dialogue.vasquez_epsilon.range_extender_hint.appreciate':
    'Agradeço por me contar isso.',
  'dialogue.vasquez_epsilon.range_extender_hint.keepInMind':
    'Vou me lembrar disso.',
  'dialogue.vasquez_epsilon.retirement_story':
    'A idade, principalmente. Os reflexos ficam lentos, e o espaço não perdoa erro. Além disso, eu já tinha guardado o bastante pra viver com conforto. Mas o motivo de verdade? Eu queria ajudar a próxima geração de comerciantes. Passar adiante o que aprendi, talvez poupar alguém dos erros que cometi.',
  'dialogue.vasquez_epsilon.retirement_story.mistakes':
    'Que erros eu devo evitar?',
  'dialogue.vasquez_epsilon.retirement_story.generous':
    'É muita generosidade sua.',
  'dialogue.vasquez_epsilon.routes_to_avoid':
    'Evitar? Depende de quanta coragem você tem hoje! O que há de mais seguro é isto: {safeSystems}. Os piratas raramente incomodam por lá. Todo o resto a até {distance, plural, one {# ano-luz} other {# anos-luz}} do Sol é zona disputada, e ali tem pirata suficiente pra você já contar com eles no plano. Passou de {distance, plural, one {# ano-luz} other {# anos-luz}}, é terra de pirata. Lá se ganha um bom dinheiro, mas vá com o tanque cheio e com um porão que você possa se dar ao luxo de perder.',
  'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome':
    'Por enquanto, vou ficar perto de casa.',
  'dialogue.vasquez_epsilon.profitable_routes':
    'É conta simples, na verdade. Pegue o que vai ganhar com a carga e subtraia o que os saltos custam em combustível. Viagem longa parece um filé, até você pôr o combustível na conta. E não fique levando a mesma carga pro mesmo mercado sem parar — cada vez que você vende lá, o preço cai, e demora um pouco pra se recuperar. Varie os mercados.',
  'dialogue.vasquez_epsilon.profitable_routes.runNumbers':
    'Vou fazer as contas antes de saltar.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid':
    'Três, principalmente. Deixar o tanque baixar demais — já vi bons comandantes à deriva, com o porão cheio e sem ter como voltar pra casa. Adiar reparo pra economizar uns créditos — nave cansada quebra na pior hora. E carregar uma fortuna a mais de {distance, plural, one {# ano-luz} other {# anos-luz}} do Sol. Pirata sente de longe o cheiro de porão recheado. Aprenda com as minhas cicatrizes, não com as suas.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt':
    'Combustível, reparos, e nada de ostentar. Entendi.',
  'dialogue.vasquez_epsilon.request_loan':
    'Um empréstimo de emergência? Bom, eu já passei por isso — às vezes o vazio dá uma rasteira na gente, e aí é preciso ajuda. {amount, plural, one {# crédito} other {# créditos}}, a devolver em até {days, plural, one {# dia} other {# dias}}. Confio que você vai pagar, senão a gente nem estaria tendo esta conversa.',
  'dialogue.vasquez_epsilon.request_loan.accept':
    'Aceito essas condições. {captainForm, select, masculine {Obrigado} feminine {Obrigada} other {Agradeço}}.',
  'dialogue.vasquez_epsilon.request_loan.think':
    'Preciso pensar um pouco antes.',
  'dialogue.vasquez_epsilon.repay_loan':
    'Pagar o empréstimo? Claro! *consulta os registros* {amount, plural, one {# crédito} other {# créditos}}, bem no prazo. Dou valor a comerciante que honra seus compromissos — é o que mantém este ramo funcionando na base da confiança.',
  'dialogue.vasquez_epsilon.repay_loan.pay':
    'Aqui estão os créditos. Valeu pela ajuda.',
  'dialogue.vasquez_epsilon.repay_loan.moreTime':
    'Preciso de mais um tempo para juntar os créditos.',
  'dialogue.vasquez_epsilon.good_karma_discussion':
    'É assim que se fala! Sabe, no meu tempo, os comerciantes cuidavam uns dos outros. A gente entendia que ajudar não era só bom pros negócios — era a coisa certa a fazer. O setor é um lugar melhor com gente como você por aí.',
  'dialogue.vasquez_epsilon.good_karma_discussion.together':
    'Precisamos nos unir.',
  'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight':
    'Ajudar quando posso simplesmente me parece o certo.',
  'dialogue.vasquez_epsilon.bad_karma_discussion':
    'Vejo o peso nos seus olhos, {captainNamed, select, yes {{captainName}} other {comandante}}. O setor sabe ser cruel, e às vezes empurra a gente pra becos onde nunca quisemos estar. Já vi bons comerciantes fazerem más escolhas só pra sobreviver. O importante é não esquecer quem você quer ser.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.survive':
    'Faço o que é preciso para sobreviver.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter':
    'Quero fazer melhor, mas nem sempre é fácil.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices':
    'Às vezes não existe escolha boa.',
  'dialogue.vasquez_epsilon.tanaka_message':
    'Vasquez lê a mensagem devagar. A expressão em seu rosto muda — algo entre a tristeza e a compreensão. “Conheci Tanaka naquela época. Antes da irmã dela partir. Diga a ela… diga que fico feliz por ela nunca ter desistido.”',
  'dialogue.vasquez_epsilon.tanaka_message.nod':
    'Acenar com a cabeça e se despedir.',
  'dialogue.vasquez_epsilon.tanaka_message.delivered': 'Mensagem entregue.',
  'dialogue.vasquez_epsilon.explore_more':
    '“Você ainda está verde. Conheça mais alguns sistemas — veja como a rede funciona. Tem gente interessante por aí, mas esse pessoal quer ver primeiro se você já mostrou a que veio.”',
  'dialogue.vasquez_epsilon.explore_more.recommend':
    '“Algum sistema que você recomende?”',
  'dialogue.vasquez_epsilon.explore_more.getOut':
    '“Então vou cair na estrada.”',
  'dialogue.vasquez_epsilon.barnards_engineer':
    '“Sua nave tem um propulsor Tanaka Mark III, não tem? Ouvi dizer que a filha de quem projetou esse propulsor trabalha na Estrela de Barnard. Uma engenheira chamada Tanaka — mexe com modificação de propulsores.” Vasquez se inclina para a frente. “Engenheira assim não se acha em qualquer esquina. Vale a pena você se apresentar.”',
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp':
    '“Vou procurá-la da próxima vez que passar pela Estrela de Barnard.”',
  'dialogue.vasquez_epsilon.barnards_engineer.thanks':
    '“Valeu pela dica, comandante.”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint':
    'Você quitou sua dívida? Por aqui, isso não é pouca coisa. Escute, tem alguém que você precisa conhecer. Uma engenheira chamada Tanaka, na Estrela de Barnard. Ela está trabalhando num propulsor de salto experimental — e precisa de alguém de confiança pra pilotar. Com as contas quitadas, você é exatamente o tipo de pessoa que ela procura.',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut':
    '“Parece interessante. Vou lá ver.”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why':
    '“Por que você acha que ela ia querer a minha ajuda?”',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think':
    '“Valeu, comandante. Vou pensar nisso.”',
  'dialogue.vasquez_epsilon.tanaka_recommendation':
    'Porque tenho visto você voar. Você aparece, entrega, trata bem as pessoas. Por aqui, isso vale mais que diploma. Tanaka não confia fácil, mas, se você levar o que ela precisa — eletrônicos, medicamentos —, ela vai se abrindo. É só ter paciência.',
  'dialogue.vasquez_epsilon.tanaka_recommendation.confidence':
    '“Agradeço o voto de confiança.”',
  'dialogue.vasquez_epsilon.tanaka_recommendation.headThere':
    '“Vou até a Estrela de Barnard quando puder.”',
  'dialogue.vasquez_epsilon.tanaka_advice':
    '“Tanaka? É, ela não dá confiança de graça. Leve material de pesquisa pra ela — eletrônicos ou medicamentos. {quantity, plural, one {# unidade} other {# unidades}} por vez.” Vasquez batuca no balcão. “Apareça sempre. Ela vai ceder quando perceber que você leva isso a sério.”',
  'dialogue.vasquez_epsilon.tanaka_advice.helpful':
    '“Isso ajuda. Valeu, comandante.”',
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing':
    '“Vou continuar levando material para ela.”',
  'dialogue.vasquez_epsilon.tanaka_patience':
    '“Ganhar a confiança de alguém como Tanaka leva tempo. Continue aparecendo, continue ajudando na pesquisa dela. Leve material quando puder — eletrônicos, medicamentos. Com gente teimosa é assim que funciona.”',
  'dialogue.vasquez_epsilon.tanaka_patience.hearYou':
    '“Paciência não é o meu forte, mas entendi o recado.”',
  'dialogue.vasquez_epsilon.tanaka_patience.keepAt': '“Vou insistir.”',
  'dialogue.vasquez_epsilon.pavonis_prep':
    '“Da parte dela, é só você dizer quando. Mas um salto desses — sua nave vai precisar estar em ótimo estado. Casco firme, motor quase perfeito, créditos suficientes pra combustível e suprimentos, e nenhuma dívida nas costas. Ponha a casa em ordem primeiro.”',
  'dialogue.vasquez_epsilon.pavonis_prep.squaredAway':
    '“Vou deixar tudo em ordem.”',
  'dialogue.vasquez_epsilon.pavonis_prep.howMany':
    '“De quantos créditos estamos falando?”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits':
    '“{credits, plural, one {# crédito} other {# créditos}}, no mínimo. Isso cobre combustível, suprimentos, e uma folga pros imprevistos. E a nave tem que estar quitada. Nenhum credor vai deixar você sumir no vazio devendo dinheiro.”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading':
    '“É muita coisa. Melhor eu começar a vender.”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt':
    '“Entendi. Valeu, comandante.”',
  'dialogue.vasquez_epsilon.region_talk':
    'Aqui é a Federação Eridani. Estaleiros sindicalizados, trabalho honesto, e uma indústria que queima combustível como se não houvesse amanhã. Minério é barato por aqui — a gente escava mais do que consegue fundir. O que eles pagam bem é trítio. Traga um pouco e você vai se dar bem.',
};
export default PT_BR;
