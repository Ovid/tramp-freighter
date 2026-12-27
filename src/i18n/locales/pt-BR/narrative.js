/** @fileoverview Brazilian Portuguese narrative events, newsfeed, and economic events. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'narrative.dockworker.approach':
    'Alguém que trabalha nas docas chega de mansinho enquanto você espera a liberação.',
  'narrative.choice.mindOwnBusiness': '“Cuide da sua vida.”',
  'narrative.cole.message': 'Uma mensagem de Marcus Cole.',
  'narrative.dock_sol_first.0': 'Estação Sol. O coração da civilização humana.',
  'narrative.dock_sol_first.1': 'Imensa. Reluzente. Cara.',
  'narrative.dock_sol_first.2':
    'Você se sente {captainForm, select, masculine {muito pequeno, e muito pobre} feminine {muito pequena, e muito pobre} other {insignificante, e sem um tostão no bolso}}.',
  'narrative.dock_sol_first.choice.work': 'Hora de trabalhar.',
  'narrative.dock_barnards_first.0':
    'As garras de atracação se fecham com um tranco.',
  'narrative.dock_barnards_first.1':
    'A estação de Barnard é menor do que você esperava — uma plataforma de mineração adaptada.',
  'narrative.dock_barnards_first.2':
    'Uma estivadora acena, indicando a baia 3. No macacão dela, lê-se “CHEN” em letras desbotadas.',
  'narrative.dock_barnards_first.choice.wave':
    'Acenar de volta e ir para o entreposto comercial.',
  'narrative.dock_barnards_first.choice.introduce': 'Parar e se apresentar.',
  'narrative.dock_barnards_first.choice.ignore':
    'Ignorar a estivadora e conferir o manifesto de carga.',
  // good is the commodity id, so each one brings its own article
  'narrative.dock_generic_rumor.tip':
    '“Ouvi dizer que o preço {good, select, grain {dos grãos} ore {do minério} tritium {do trítio} parts {das peças} medicine {dos medicamentos} electronics {dos eletrônicos} other {de {good}}} está nas alturas no sistema {system}. Só comentando.”',
  'narrative.dock_generic_rumor.vague':
    '“Os mercados estão mudando por aí. Fica de olho aberto.”',
  'narrative.dock_generic_rumor.choice.thanks': '“Valeu pela dica.”',
  'narrative.dock_beyond_the_lanes_rumor.0':
    'Uma estivadora chega de mansinho enquanto você espera a liberação.',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '“Você já conversou com o pessoal das antigas? Tem gente ali que jura que existem rotas que não aparecem em nenhum mapa estelar. Lugares além da rede de buracos de minhoca.”',
  'narrative.dock_beyond_the_lanes_rumor.2':
    'Ela dá de ombros. “Deve ser só conversa de navegante. Mas vai saber, né?”',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '“Interessante. Onde posso descobrir mais?”',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '“As rotas conhecidas já me dão preocupação de sobra.”',
  'narrative.dock_barnards_engineer_rumor.1':
    '“Ei, sua nave usa um propulsor Tanaka, né? Ouvi dizer que a filha do projetista trabalha lá na Estrela de Barnard. Mexe com tecnologia experimental de propulsores — pra levar as naves mais longe do que a rede de buracos de minhoca foi feita pra ir.”',
  'narrative.dock_barnards_engineer_rumor.2':
    'Ele baixa a voz. “Mas ela escolhe a dedo com quem trabalha.”',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '“Valeu. Talvez renda uma visita.”',
  'narrative.dock_cheap_fuel.0':
    'Um mecânico repara no seu medidor de combustível enquanto você atraca.',
  'narrative.dock_cheap_fuel.1':
    '“Chegou só no cheiro do combustível, hein? Posso quebrar esse galho por fora. Metade do preço, sem perguntas.”',
  'narrative.dock_cheap_fuel.choice.deal':
    '“Fechado. Encha o tanque até {fuel} de combustível.”',
  'narrative.dock_cheap_fuel.choice.no': '“Não, valeu. Eu gosto do perigo.”',
  'narrative.dock_region_sol_sphere.0':
    'Alfândega da Esfera do Sol. Cada baia tem uma fila, e cada fila tem uma prancheta.',
  'narrative.dock_region_sol_sphere.1':
    'Uma agente bate com o dedo no formulário. “Autorização de atracação, declaração de carga, atestado do casco. A não ser que seja uma emergência?”',
  'narrative.dock_region_sol_sphere.choice.forms':
    'Preencher os formulários e esperar a vez.',
  'narrative.dock_region_sol_sphere.choice.jump':
    'Inventar uma emergência e furar a fila.',
  'narrative.dock_region_centauri_cluster.0':
    'O Aglomerado de Centauri vive da colheita. No pátio das docas há uma mesa comprida, farta de pão fresco e tubérculos.',
  'narrative.dock_region_centauri_cluster.1':
    'Uma agricultora chama você com um aceno. “Senta. Come. Por aqui ninguém negocia de barriga vazia.”',
  'narrative.dock_region_centauri_cluster.choice.share':
    'Sentar-se e dividir a refeição.',
  'narrative.dock_region_centauri_cluster.choice.decline':
    'Agradecer e ir cuidar dos negócios.',
  'narrative.dock_region_sirius_compact.0':
    'O dinheiro do Pacto de Sirius dá um jeito de transformar qualquer doca em festa. Hoje a noite é de gala, com taças em todas as mãos.',
  'narrative.dock_region_sirius_compact.1':
    'Um garçom oferece uma taça a você. “O Pacto brinda a todos os visitantes. Junte-se a nós, por favor.”',
  'narrative.dock_region_sirius_compact.choice.toast':
    'Erguer a taça, e de coração.',
  'narrative.dock_region_sirius_compact.choice.slip':
    'Embolsar os talheres de prata na saída.',
  'narrative.dock_region_eridani_federation.0':
    'Piquetes do sindicato cercam o portão do estaleiro. Bloquear, não bloqueiam; só estão parados muito perto.',
  'narrative.dock_region_eridani_federation.1':
    'Uma mulher de capacete de obra aponta para o seu casco. “Os estaleiros da Federação estão em greve. Respeite o piquete, navegante.”',
  'narrative.dock_region_eridani_federation.choice.respect':
    'Respeitar o piquete e esperar.',
  'narrative.dock_region_eridani_federation.choice.cross':
    'Furar o piquete e cuidar da carga.',
  'narrative.dock_region_outer_reach.0':
    'Nos Confins Exteriores, ninguém pergunta o que você leva. Um homem se apoia em uma caixa ao lado da sua eclusa de ar, com as mãos à vista. Pela inscrição, a caixa pertence à clínica da estação.',
  'narrative.dock_region_outer_reach.1':
    '“Você nunca viu esta caixa”, diz ele, e espera você seguir em frente.',
  'narrative.dock_region_outer_reach.choice.lookAway':
    'Seguir em frente sem dizer nada.',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'Contar à clínica onde está a caixa dela.',
  'narrative.jump_salvage.0':
    'Um bipe dos sensores. Campo de destroços à frente.',
  'narrative.jump_salvage.1': 'Parece um contêiner de carga. Intacto, talvez.',
  'narrative.jump_salvage.choice.investigate': 'Investigar os destroços.',
  'narrative.jump_salvage.choice.keepMoving': 'Seguir viagem.',
  'narrative.jump_salvage_result.0':
    'Você rompe o lacre. Dentro: uma caixa de peças de reposição.',
  'narrative.jump_salvage_result.1':
    'Direito de resgate. Achado não é roubado.',
  'narrative.jump_salvage_result.choice.load': 'Levar para bordo.',
  'narrative.jump_quiet_moment.0':
    'A travessia do buraco de minhoca é tranquila. Tranquila até demais.',
  'narrative.jump_quiet_moment.1':
    'Por um instante, as estrelas lá fora parecem quase em paz.',
  'narrative.jump_quiet_moment.2':
    'Você se pergunta quantos outros comandantes de cargueiro estão por aí neste momento, a sós com os próprios pensamentos.',
  'narrative.jump_quiet_moment.choice.enjoy': 'Aproveitar o silêncio.',
  'narrative.jump_quiet_moment.choice.work': 'De volta ao trabalho.',
  'narrative.jump_strange_signal.0':
    'O comunicador capta um sinal. Antigo. Repetindo sem parar.',
  'narrative.jump_strange_signal.1':
    'Lembra uma baliza de socorro, mas a criptografia está ultrapassada há séculos.',
  'narrative.jump_strange_signal.2':
    'O que quer que o tenha enviado já não existe há muito tempo.',
  'narrative.jump_strange_signal.choice.log':
    'Registrar as coordenadas e seguir viagem.',
  'narrative.jump_strange_signal.choice.ignore': 'Ignorar. Não é problema seu.',
  'narrative.time_debt_warning.1':
    '“Você ainda me deve{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Os juros se acumulam todo mês, e eu fico com a minha parte do que você ganha até a dívida acabar.”',
  'narrative.time_debt_warning.choice.delete': 'Apagar a mensagem.',
  'narrative.cole_first_payment_hint.1':
    '“Ótimo. Você está aprendendo{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}.” Uma pausa. “Mas me pagar é só o primeiro passo — os comandantes que saem mesmo desta vida? Fizeram as amizades certas pelo caminho.”',
  'narrative.cole_first_payment_hint.choice.keepInMind':
    '“Vou me lembrar disso.”',
  'narrative.cole_favor_offer.0':
    'Uma mensagem de Marcus Cole espera por você.',
  'narrative.cole_favor_offer.choice.take': 'Aceitar o trabalho.',
  'narrative.time_news_broadcast.0':
    'O noticiário ganha vida entre chiados e depois some na estática.',
  'narrative.cond_low_fuel.0':
    'A luz de alerta do combustível pisca com insistência.',
  'narrative.cond_low_fuel.1':
    'Você dá um peteleco nela. Ela continua piscando.',
  'narrative.cond_low_fuel.2':
    'A nave está voando só no cheiro do combustível.',
  'narrative.cond_low_fuel.choice.topOff': 'Hora de encher os tanques.',
  'narrative.cond_hull_damage.0': 'Um gemido grave ecoa pelo casco.',
  'narrative.cond_hull_damage.1':
    'O remendo da última vez está aguentando, mas por pouco.',
  'narrative.cond_hull_damage.2':
    'Mais uma pancada forte e você vai respirar vácuo.',
  'narrative.cond_hull_damage.choice.repair':
    'Nota mental: achar uma doca de reparos.',
  'narrative.cond_debt_free.0': 'Você encara o extrato. Lê de novo.',
  'narrative.cond_debt_free.1': 'Zero. Você não deve nada.',
  'narrative.cond_debt_free.2':
    'O peso some. Pela primeira vez desde que comprou esta nave, você consegue respirar.',
  'narrative.cond_debt_free.3':
    'Talvez seja hora de ver que oportunidades as próximas estações têm a oferecer.',
  'narrative.cond_debt_free.choice.free': 'Estou livre.',
  'narrative.passenger_complaint_comfort.0':
    'Quem viaja com você reclama do aperto na cabine.',
  'narrative.passenger_complaint_comfort.1': 'O desconforto é evidente.',
  'narrative.passenger_complaint_comfort.choice.apologize':
    'Pedir desculpas e oferecer um lanche.',
  'narrative.passenger_complaint_comfort.choice.freighter':
    'Isto é um cargueiro, não um cruzeiro.',
  'narrative.passenger_complaint_comfort.choice.ignore':
    'Ignorar a reclamação.',
  'narrative.passenger_wealthy_tip.0':
    'Sua passageira rica ficou impressionada com o serviço.',
  'narrative.passenger_wealthy_tip.1': 'Ela oferece uma gorjeta generosa.',
  'narrative.passenger_wealthy_tip.choice.accept': 'Aceitar com elegância.',
  'narrative.passenger_wealthy_tip.choice.decline': 'Recusar com educação.',
  'narrative.passenger_family_children.0':
    'As crianças estão ficando inquietas.',
  'narrative.passenger_family_children.1':
    'Os pais olham para você como quem pede desculpas.',
  'narrative.passenger_family_children.choice.cockpit':
    'Mostrar a cabine de comando a elas.',
  'narrative.passenger_family_children.choice.snacks':
    'Dar uns petiscos a elas.',
  'narrative.passenger_family_children.choice.ignore': 'Fazer que não viu.',
  'narrative.dock_barnards_pre_tanaka.0':
    'Você pergunta por aí sobre alguém da engenharia que trabalha com modificações de propulsores.',
  'narrative.dock_barnards_pre_tanaka.1':
    'Uma técnica das docas mede você de cima a baixo. “A Tanaka? Tá aqui, sim. Mas ela não fala com piloto de primeira viagem.”',
  'narrative.dock_barnards_pre_tanaka.2':
    '“Ela quer pilotos que conheçam o setor — que tenham passado por portos suficientes pra provar que não vivem num vaivém pela mesma rota.”',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '“Estamos falando de quantos portos?”',
  'narrative.dock_barnards_pre_tanaka.choice.back': '“Eu volto.”',
  'narrative.dock_barnards_pre_tanaka_followup.0':
    '“Mais do que você tem.” A técnica conta nos dedos.',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '“Visita mais sistemas. Conhece a rede. Quando você tiver feito por merecer, ela vai notar.”',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '“Entendi. Primeiro vou explorar mais.”',
  'narrative.tanaka_intro.0':
    'Uma mulher de macacão de engenheira observa sua nave atracar. Ela se aproxima quando você sai da eclusa de ar.',
  'narrative.tanaka_intro.1':
    '“Propulsor Tanaka. Mark III, se não me engano{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}.”',
  'narrative.tanaka_intro.2':
    'Ela dá a volta na nave, passando a mão pelo casco.',
  'narrative.tanaka_intro.3':
    '“Sou Yuki Tanaka. Eu projetei esse propulsor. Bem, meu pai projetou. Eu o aperfeiçoei.”',
  'narrative.tanaka_intro.choice.goodDrive': '“É um bom propulsor. Confiável.”',
  'narrative.tanaka_intro.choice.theTanaka':
    '“Você é A Tanaka? Já ouvi falar de você.”',
  'narrative.tanaka_intro.choice.whatWant': '“O que você quer?”',
  'news.open': 'O noticiário ganha vida entre chiados.',
  'news.close': 'O sinal se dissolve em estática.',
  'news.listen': 'Continuar ouvindo.',
  'news.off': 'Desligar.',
  'news.snippet.tradeDisputes':
    '“…continuam as disputas comerciais entre as colônias interiores e exteriores. Os preços das mercadorias seguem voláteis…”',
  'news.snippet.solAssembly':
    '“…a Assembleia do Sistema Sol votou, pela quarta vez este ano, por adiar a votação que decidirá se haverá uma votação…”',
  'news.snippet.altairChoir':
    '“…o coral do habitat de Altair levou o primeiro prêmio no Festival Interestelar de Artes, embora os jurados admitam que o atraso na transmissão deixou a etapa ao vivo ‘interessante’…”',
  'news.snippet.rossPark':
    '“…o primeiro parque público de Ross 154 foi inaugurado com grande pompa. Ele tem uma árvore. A árvore já tem fã-clube…”',
  'news.snippet.calendars':
    '“…lembramos que o calendário padrão das colônias exteriores e o calendário padrão do sistema Sol continuam com três dias de diferença, e os dois comitês insistem que o errado é o outro…”',
  'news.snippet.handball':
    '“…no esporte, os Cometas de Tau Ceti perderam mais uma no handebol em gravidade zero e chegaram a quarenta e uma derrotas seguidas. A torcida descreve o time como ‘consistente’…”',
  'news.snippet.lowGravity':
    '“…as crianças criadas em habitats de baixa gravidade agora são oficialmente mais altas do que os avós. Consta que os alfaiates das colônias exteriores estão encantados…”',
  'news.snippet.lalandeFounding':
    '“…o assentamento de Lalande 21185 comemora o quinquagésimo aniversário de sua fundação. Os moradores celebram a data do jeito tradicional: reclamando dos recicladores de ar…”',
  'news.snippet.keychain':
    '“…arqueólogos na Terra encontraram o que pode ser o mais antigo suvenir de viagens espaciais ainda existente: um chaveiro de plástico em forma de foguete…”',
  'news.snippet.cat':
    '“…um gato de um habitat em Wolf 359 foi eleito vice-prefeito honorário. Seu primeiro ato no cargo foi derrubar da mesa o martelo cerimonial…”',
  'news.snippet.weather':
    '“…o tempo no anel habitacional de Ross 128 será quente e levemente úmido, como todos os dias, porque quem decide o tempo é um comitê…”',
  'news.snippet.dialect':
    '“…linguistas relatam o surgimento de um novo dialeto entre as tripulações de longo curso. Ele consiste basicamente em siglas e suspiros…”',
  'news.snippet.philharmonic':
    '“…a Filarmônica de Procyon retoma a temporada, agora que as vedações de pressão da sala de concertos foram trocadas. Pede-se ao público que pare de trazer o próprio capacete…”',
  'news.snippet.safetyManual':
    '“…uma pesquisa revela que nove em cada dez navegantes nunca leram um manual de segurança de ponta a ponta. O décimo escreveu o manual…”',
  'news.snippet.nearby':
    '“…o Departamento de Normas do Sistema Sol publicou um documento de quatrocentas páginas que define a palavra ‘perto’…”',
  'news.snippet.oldestResident':
    '“…a moradora mais idosa da Estrela de Kapteyn completou hoje cento e doze anos. Ela atribui a vida longa a nunca ter confiado em uma eclusa de ar…”',
  'news.snippet.firstChild':
    '“…historiadores celebram o aniversário da primeira criança nascida fora do sistema Sol. Hoje ela é avó e gostaria que todos parassem de perguntar sobre isso…”',
  'news.snippet.hullBreach':
    '“…a longeva série dramática ‘Rombo no Casco’ estreia sua nonagésima temporada. A crítica observa que a nave da ficção já foi reconstruída mais vezes do que qualquer nave real da história…”',
  'news.snippet.comet':
    '“…o clube de astronomia amadora de 70 Ophiuchi anunciou um novo cometa. Visto com mais atenção, era uma mancha no telescópio. O clube mantém o anúncio…”',
  'news.snippet.postal':
    '“…um lembrete do Serviço Postal dos Sistemas Interiores: encomendas endereçadas apenas a ‘as colônias’ serão devolvidas ao remetente…”',
  'news.snippet.danceFestival':
    '“…Groombridge 1618 registra público recorde em seu festival de dança em gravidade zero, e um número recorde de tornozelos torcidos na volta para casa…”',
  'news.snippet.coffee':
    '“…pesquisadores da área médica afirmam que navegantes que bebem café reciclado vivem tanto quanto os que não bebem. Só parece que demora mais…”',
  'news.snippet.oldestFreighter':
    '“…o cargueiro mais antigo em atividade no espaço humano completa cento e vinte anos de serviço. O dono diz que o segredo é ‘paciência, remendos e negação’…”',
  'news.snippet.robot':
    '“…alunos da escola de uma estação construíram, com sucata da sala de aula, um robô que funciona. Ele já registrou uma reclamação sobre a sucata…”',
  'news.snippet.plugs':
    '“…após anos de negociações, as colônias interiores e exteriores chegaram a um acordo sobre um padrão único para o formato das tomadas. Os dois lados falam em vitória…”',
  'news.snippet.longestShift':
    '“…um engenheiro de habitat em Sirius bateu o recorde de turno contínuo mais longo: setenta e duas horas. A chefia investiga como, e também por quê…”',
  'news.snippet.vacuumOde':
    '“…poetas de todas as colônias exteriores competem para escrever a ode definitiva ao vácuo. As primeiras inscritas foram descritas como ‘vazias’…”',
  'news.snippet.spaceSmell':
    '“…um novo estudo confirma que o espaço tem um leve cheiro de bife queimado e metal quente. Várias lanchonetes de estação já o anunciam como sabor…”',
  'news.snippet.chess':
    '“…a final de xadrez de Épsilon Eridani terminou empatada depois que os dois finalistas dormiram sobre o tabuleiro. A organização declarou ambos campeões e os mandou para casa…”',
  'news.snippet.signOff':
    '“…e, para encerrar: seja qual for o seu sistema esta noite, alguém lá fora está olhando para a sua estrela e imaginando como é a vida aí…”',
  'event.mining_strike.name': 'Greve dos mineiros',
  'event.mining_strike.description':
    'Trabalhadores em greve — minério e trítio em falta',
  'event.medical_emergency.name': 'Emergência médica',
  'event.medical_emergency.description':
    'Surto exige medicamentos com urgência',
  'event.festival.name': 'Festival cultural',
  'event.festival.description':
    'A festa aumenta a procura por eletrônicos e grãos',
};
export default PT_BR;
