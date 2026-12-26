/** @fileoverview Brazilian Portuguese messages for trading, ship, repair, and navigation results. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'game.trade.invalidQuantity':
    'A quantidade precisa ser um número inteiro positivo',
  'game.trade.noMarketPrice': 'Esta mercadoria não tem preço de mercado',
  'game.trade.insufficientCredits': 'Créditos insuficientes',
  'game.trade.noCargoSpace': 'Espaço de carga insuficiente',
  'game.trade.invalidStack': 'Lote de carga inválido',
  'game.trade.jobCargo': 'A carga de trabalho não pode ser vendida',
  'game.trade.notEnoughInStack': 'Não há quantidade suficiente no lote',
  'game.trade.noFence': 'Nenhum receptador daqui compra isto',
  'game.ship.refuel.notPositive':
    'A quantidade a abastecer precisa ser positiva',
  'game.ship.refuel.beyondCapacity':
    'Não é possível passar da capacidade de {max} de combustível',
  'game.ship.refuel.insufficientCredits':
    'Créditos insuficientes para abastecer',
  'game.ship.repair.invalidSystem': 'Tipo de sistema inválido',
  'game.ship.repair.notPositive': 'A quantidade a reparar precisa ser positiva',
  'game.ship.repair.atMax': 'O sistema já está no estado máximo',
  'game.ship.repair.insufficientCredits':
    'Créditos insuficientes para o reparo',
  'game.ship.repair.exceedsMax': 'O reparo passaria do estado máximo',
  'game.ship.repair.allAtMax': 'Todos os sistemas já estão no estado máximo',
  'game.ship.repair.insufficientCreditsAll':
    'Créditos insuficientes para o reparo completo',
  'game.ship.repair.notCritical':
    'Sem danos críticos: {system, select, hull {Casco} engine {Motor} other {Suporte de vida}}',
  'game.ship.repair.canAffordStandard':
    'Você tem créditos para um reparo normal',
  'game.ship.repair.donateOnce': 'Cada sistema só pode ceder peças uma vez',
  'game.ship.repair.invalidDonor': 'Tipo de sistema doador inválido',
  'game.ship.repair.donateToItself':
    'Um sistema não pode ceder peças a si mesmo: {system, select, hull {Casco} engine {Motor} other {Suporte de vida}}',
  'game.ship.repair.donationNotPositive':
    'A quantidade cedida precisa ser positiva',
  'game.ship.repair.donorCritical':
    'Com danos críticos, não pode ceder peças: {system, select, hull {Casco} engine {Motor} other {Suporte de vida}}',
  'game.ship.repair.donorBelowMin':
    'Ficaria abaixo do estado mínimo seguro: {system, select, hull {Casco} engine {Motor} other {Suporte de vida}}',
  'game.ship.repair.donationShort':
    'O total cedido ({donated}) não basta — mínimo necessário: {required}',
  'game.ship.repair.requiresTrusted':
    'Exige uma relação de nível “De confiança” (atual: {tier})',
  'game.ship.repair.freeUsed': 'O reparo gratuito já foi usado nesta visita',
  'game.ship.repair.invalidHullPercent':
    'Porcentagem de danos no casco inválida',
  'game.ship.repair.noHullDamage': 'Não há danos no casco para reparar',
  'game.ship.repair.freeRepaired': '{percent}% de danos no casco reparados',
  'game.ship.quirk.unknown': 'Peculiaridade desconhecida',
  'game.ship.quirk.alreadyInstalled': 'A nave já tem essa peculiaridade',
  'game.ship.quirk.notInstalled': 'A nave não tem essa peculiaridade',
  'game.ship.upgrade.unknown': 'Melhoria desconhecida',
  'game.ship.upgrade.alreadyInstalled': 'A melhoria já está instalada',
  'game.ship.upgrade.notInstalled': 'A melhoria não está instalada',
  'game.ship.upgrade.installed': 'Já instalada',
  'game.ship.warning.hull': 'Risco de perder carga durante os saltos',
  'game.ship.warning.engine':
    'Risco de falha no salto - reparos imediatos recomendados',
  'game.ship.warning.lifeSupport':
    'Estado crítico - reparos urgentes necessários',
  'game.ship.cargo.notEnoughInCargo': 'Não há quantidade suficiente na carga',
  'game.ship.cargo.noHiddenSpace': 'Espaço de carga oculta insuficiente',
  'game.ship.cargo.notEnoughInHidden':
    'Não há quantidade suficiente na carga oculta',
  'game.ship.cargo.noRegularSpace': 'Espaço insuficiente no porão',
  'game.ship.cargo.abandonMission': 'Em vez disso, abandone o trabalho',
  'game.ship.cargo.notEnoughGood': 'Quantidade insuficiente de {good}.',
  'game.nav.alreadyJumping': 'O salto já está em andamento',
  'game.unexpectedError':
    'Algo deu errado. Se o jogo se comportar mal, recarregue a página.',
  'game.nav.encounterBeforeJump': 'Resolva o encontro antes de saltar',
  'game.nav.encounterBeforeDock': 'Resolva o encontro antes de atracar',
  'game.nav.notDocked': 'Primeiro, atraque em uma estação',
  'game.nav.noStation': 'Não há estação aqui',
  'game.nav.noConnection':
    'Não há buraco de minhoca até este sistema. Salte primeiro para um sistema conectado.',
  'game.nav.invalidSystem': 'ID de sistema inválido',
  'game.nav.insufficientFuel':
    'Combustível insuficiente para este salto. Abasteça em uma estação.',
  'game.nav.criticalSystem':
    '{system, select, hull {Casco} engine {Motor} other {Suporte de vida}} ({value}%)',
  'game.nav.criticalDamage':
    'Danos críticos: {systems}. É preciso fazer reparos antes de partir.',
  'game.nav.starKind':
    '{kind, select, mainSequence {estrela da sequência principal} redDwarf {anã vermelha} whiteDwarf {anã branca} brownDwarf {anã marrom} other {estrela}}',
  'game.ship.failure.notAChoice': '“{choice}” não é uma opção aqui',
  'game.ship.failure.luckDidNotUndo': 'A sorte não desfez esta falha',
  'game.ship.failure.callForHelpCredits':
    'Créditos insuficientes para pedir ajuda',
  'game.ship.failure.hullBreach':
    'Rombo no casco! As anteparas de emergência se fecharam, mas o conteúdo do porão foi para o espaço.',
  'game.ship.failure.restartSuccess':
    'Reinício de emergência bem-sucedido! O motor voltou a funcionar, mas o estado dele piorou.',
  'game.ship.failure.restartFailed':
    'O reinício de emergência falhou. O estado do motor piorou, e a nave continua à deriva.',
  'game.ship.failure.callForHelp':
    'Um rebocador de resgate chegou e consertou o motor. O serviço foi cobrado, e você perdeu tempo.',
  'game.ship.failure.juryRigSuccess':
    'A gambiarra deu certo! O conserto improvisado pôs o motor para funcionar de novo.',
  'game.ship.failure.juryRigFailed':
    'A gambiarra falhou. O estado do motor piorou, e a nave continua à deriva.',
  'game.ship.failure.lifeSupport':
    'Emergência no suporte de vida! Os sistemas reserva entraram em ação, mas o estado geral piorou.',
  'game.ship.effect.fuelConsumption':
    'Consumo de combustível: {value, number, ::sign-except-zero}%',
  'game.ship.effect.hullDegradation':
    'Desgaste do casco: {value, number, ::sign-except-zero}%',
  'game.ship.effect.lifeSupportDrain':
    'Desgaste do suporte de vida: {value, number, ::sign-except-zero}%',
  'game.ship.effect.npcRepGain':
    'Ganhos de reputação: {value, number, ::sign-except-zero}%',
  'game.ship.effect.fuelCapacity':
    'Capacidade de combustível: {value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    'Capacidade de carga: {value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    'Capacidade de carga oculta: {value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility':
    'Mostra eventos econômicos nos sistemas conectados',
  'game.ship.effect.evasiveChance':
    'Chance de escapar de piratas ou da alfândega: {value, number, ::sign-except-zero}%',
  'game.ship.effect.distressChance':
    'Chance de pedido de socorro: {value, number, ::sign-except-zero}%',
  'game.ship.effect.combatHullDamage':
    'Danos ao casco em combate: {value, number, ::sign-except-zero}%',
  'game.ship.effect.luckyNegate':
    'Chance de desfazer um fracasso em combate ou uma falha mecânica: {value, number, ::sign-except-zero}%, ajustada pelo carma',
  'game.ship.effect.pirateEncounterChance':
    'Chance de encontrar piratas: {value, number, ::sign-except-zero}%',
  'game.ship.effect.salvageChance':
    'Chance de encontrar destroços: {value, number, ::sign-except-zero}%',
  'game.ship.effect.hiddenCargoDiscovery':
    'Chance de descobrirem a carga oculta: {value, number, ::sign-except-zero}%',
  'game.ship.effect.dumpCargoFuel':
    'Custo de combustível ao descartar carga: {value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title} ({costs})',
  'game.ship.failedJob.factionRep':
    '{change, number, ::sign-except-zero} de reputação com {faction, select, authorities {as autoridades} traders {os comerciantes} outlaws {os foras da lei} civilians {os civis} other {{faction}}}',
  'game.ship.failedJob.coleRep':
    '{change, number, ::sign-except-zero} de reputação com Cole',
  'game.ship.failedJob.heat':
    '{change, number, ::sign-except-zero} de atenção de Cole',
  'game.ship.eventTimeLeft':
    '{days, plural, =0 {Último dia} one {Falta # dia} other {Faltam # dias}}',
  'game.ship.date': '{day}/{month}/{year}',
};
export default PT_BR;
