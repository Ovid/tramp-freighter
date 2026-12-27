/**
 * @fileoverview Brazilian Portuguese messages for missions, quests, NPCs, debt,
 * and negotiation.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'game.mission.maxActiveWithTanaka':
    'Você já tem o número máximo de trabalhos ativos (a pesquisa de Yuki Tanaka conta como um).',
  'game.mission.maxActive': 'Você já tem o número máximo de trabalhos ativos.',
  'game.mission.alreadyActive': 'Este trabalho já está ativo.',
  'game.mission.notOnBoard': 'Esse trabalho não está mais no mural.',
  'game.mission.noRoomForPassenger':
    'Não há espaço de carga para levar esta pessoa. Necessário: {need}. Disponível: {available}.',
  'game.mission.noRoomForCargo':
    'Não há espaço para a carga do trabalho. Necessário: {need}. Disponível: {available}.',
  'game.mission.notAtPassengerDestination':
    'Este não é o destino da pessoa que você transporta.',
  'game.mission.unknownType': 'Tipo de trabalho desconhecido.',
  'game.mission.notAtDestination': 'Este não é o destino do trabalho.',
  'game.mission.cargoMissing':
    'A carga do trabalho não está mais no seu porão.',
  'game.mission.notEnoughCargo':
    'Quantidade insuficiente a bordo: {good, select, grain {grãos} ore {minério} tritium {trítio} parts {peças} medicine {medicamentos} electronics {eletrônicos} other {{good}}}.',
  'game.mission.notFound': 'Esse trabalho não está entre os ativos.',
  'game.mission.notAbandonable': 'Este trabalho não pode ser abandonado.',
  'game.mission.cole.cole_courier.offer':
    '“Um pacote pequeno{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Vai para onde eu mandar, chega lacrado, e você nunca se pergunta o que há dentro.”',
  'game.mission.cole.cole_passenger.offer':
    '“Um amigo meu precisa de transporte{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Ele gosta de silêncio. Eu também.”',
  'game.mission.cole.cole_intimidation.offer':
    '“Nada para carregar{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Apenas atraque onde eu disser. Eles saberão quem mandou você.”',
  'game.mission.cole.accept': 'Aceitar o trabalho.',
  'game.mission.cole.decline': 'Desta vez, não.',
  'game.mission.cole.declineCost':
    '+{heat} de atenção de Cole · Reputação com Cole −{rep}',
  'game.mission.cole.destination':
    'Destino: {system}. {days, plural, one {# dia} other {# dias}}.',
  'game.mission.cole.mandatory': '“Isto não é um pedido.”',
  'game.quest.notFound': 'Missão não encontrada',
  'game.quest.alreadyComplete': 'A missão já foi concluída',
  'game.quest.cannotAdvance':
    '{quest}: ainda não é possível avançar da etapa {stage}',
  'game.quest.invalidStage': 'Etapa inválida',
  'game.quest.rewardsClaimed': 'As recompensas já foram recebidas',
  'game.quest.objectivesIncomplete': 'Ainda há objetivos por concluir',
  'game.quest.notEligible': 'Você não cumpre os requisitos',
  'game.quest.tanaka.title': 'Tanaka: {stage}',
  'game.quest.tanaka.pavonisRun': 'Salto para Pavonis',
  'game.quest.tanaka.stageUnknown': 'Etapa desconhecida',
  'game.quest.tanaka.talkTo': 'Fale com Tanaka no sistema {system}',
  'game.quest.tanaka.returnTo': 'Volte a falar com Tanaka no sistema {system}',
  'game.quest.tanaka.jumps': '{done}/{needed} saltos',
  'game.quest.tanaka.samples': '{done}/{needed} amostras',
  'game.quest.tanaka.deliverTo': 'Entregue no sistema {system}',
  'game.quest.tanaka.repairEngine': 'Repare o motor até {value, number}%',
  'game.quest.tanaka.repairHull': 'Repare o casco até {value, number}%',
  'game.quest.tanaka.payDebt': 'Quite a dívida com Cole',
  'game.quest.tanaka.earn': 'Ganhe {amount}',
  'game.quest.tanaka.raiseTrust': 'Aumente a confiança de Tanaka para {value}',
  'game.debt.aboveMaxDraw': 'O valor passa do empréstimo máximo',
  'game.debt.belowMinDraw': 'O valor não chega ao empréstimo mínimo',
  'game.debt.invalidDraw': 'Valor de empréstimo inválido',
  'game.debt.noDebt': 'Não há dívida pendente',
  'game.debt.invalidPayment': 'Valor de pagamento inválido',
  'game.debt.insufficientCredits': 'Créditos insuficientes',
  'game.debt.cannotAffordFee':
    'Créditos insuficientes para este pagamento e a taxa dele',
  'game.debt.noFavorPending': 'Nenhum favor pendente.',
  'game.debt.favorAtDestination':
    'O trabalho de Cole não pode começar no próprio destino.',
  'game.broker.systemNotFound': 'Sistema não encontrado',
  'game.broker.pricesCurrent': 'Os preços deste sistema já estão atualizados',
  'game.broker.cannotAffordRumor': 'Créditos insuficientes para o boato',
  'game.broker.cannotAffordIntelligence':
    'Créditos insuficientes para as informações',
  'game.broker.rumor.tanaka':
    'Há uma engenheira no sistema {system}: Tanaka. Trabalha em propulsores que poderiam levar as naves além das rotas conhecidas. Só que ela não fala com qualquer um.',
  'game.broker.rumor.event':
    'Ouvi dizer que o sistema {system} está passando por {event, select, mining_strike {conflitos trabalhistas} medical_emergency {uma crise de saúde} festival {dias de festa} other {um momento incomum no mercado}}. Talvez valha a pena conferir.',
  'game.broker.rumor.price':
    'Andam dizendo que os preços {good, select, grain {dos grãos} ore {do minério} tritium {do trítio} parts {das peças} medicine {dos medicamentos} electronics {dos eletrônicos} other {desta mercadoria ({good})}} estão muito bons no sistema {system}.',
  'game.broker.rumor.generic':
    'Os mercados mudam o tempo todo. Fique de olho nas oportunidades.',
  'game.npc.tier.hostile': 'Hostil',
  'game.npc.tier.cold': 'Fria',
  'game.npc.tier.neutral': 'Neutra',
  'game.npc.tier.warm': 'Cordial',
  'game.npc.tier.friendly': 'Amigável',
  'game.npc.tier.trusted': 'De confiança',
  'game.npc.tier.family': 'Família',
  'game.npc.requiresWarm':
    'Exige uma relação de nível “Cordial” (atual: {tier})',
  'game.npc.requiresFriendly':
    'Exige uma relação de nível “Amigável” (atual: {tier})',
  'game.npc.requiresTrusted':
    'Exige uma relação de nível “De confiança” (atual: {tier})',
  'game.npc.noTips': 'O NPC não tem dicas',
  'game.npc.tipCooldown':
    'Ainda não há outra dica ({days, plural, one {falta # dia} other {faltam # dias}})',
  'game.npc.notHere': 'Não está aqui: {name}',
  'game.npc.notMet': 'Você ainda não conhece este NPC',
  'game.npc.storageFull': 'Depósito cheio',
  'game.npc.unknownFavor': 'Tipo de favor desconhecido: {favor}',
  'game.npc.favorCooldown':
    'Favor usado há pouco tempo ({days, plural, one {espere # dia} other {espere # dias}})',
  'game.npc.loanOutstanding': 'Antes é preciso pagar o empréstimo pendente',
  'game.npc.loanReceived':
    'Você recebeu um empréstimo de emergência de {amount}',
  'game.npc.noLoan': 'Nenhum empréstimo pendente',
  'game.npc.insufficientCredits': 'Créditos insuficientes',
  'game.npc.loanRepaid': 'Você pagou o empréstimo de {amount}',
  'game.npc.nothingSelected': 'Nada selecionado',
  'game.npc.invalidStack': 'Lote de carga inválido',
  'game.npc.stackTwice': 'Lote de carga selecionado duas vezes',
  'game.npc.badQuantity': 'A quantidade deve ser um número inteiro positivo',
  'game.npc.jobCargo': 'Carga de trabalho não pode ser guardada',
  'game.npc.notEnoughInStack': 'Quantidade insuficiente no lote',
  'game.npc.storageLeft':
    'Só {count, plural, one {resta # unidade} other {restam # unidades}} de espaço no depósito',
  'game.npc.stored':
    '{count, plural, one {# unidade guardada} other {# unidades guardadas}} (contato: {name})',
  'game.npc.noCargoSpace': 'Espaço de carga insuficiente',
  'game.npc.retrieved':
    '{count, plural, one {# unidade retirada} other {# unidades retiradas}} (contato: {name})',
  'game.negotiation.counterCargo':
    'Você negociou com os piratas um pagamento menor.',
  'game.negotiation.counterCredits':
    'Você convenceu os piratas a baixar o preço para {amount} em créditos.',
  'game.negotiation.counterFailed':
    'Os piratas não gostaram nada da sua oferta.',
  'game.negotiation.medicineLie':
    'Os piratas descobriram que você não tem medicamentos. A mentira não colou.',
  'game.negotiation.medicineSympathy':
    'Os piratas se comoveram com a sua missão médica e deixaram você passar.',
  'game.negotiation.medicineThenDemand':
    'Os piratas viram que você leva medicamentos, mas exigiram pagamento mesmo assim. {demand}',
  'game.negotiation.medicineDemand':
    'Os piratas viram que você leva medicamentos, mas exigiram pagamento mesmo assim.',
  'game.negotiation.tributePaid':
    'Você pagou o tributo que os piratas exigiram e seguiu viagem em segurança.',
  'game.negotiation.creditDemand':
    'Sua carga não serve para os piratas. Em vez dela, eles exigiram {amount} em créditos.',
  'game.negotiation.passengerSeized':
    'Você não pôde pagar. Os piratas levaram a pessoa que você transportava: {name}.',
  'game.negotiation.shipDamaged':
    'Você não pôde pagar. Os piratas danificaram {system, select, hull {o casco} engine {o motor} lifeSupport {o suporte de vida} other {{system}}} da sua nave antes de ir embora.',
};
export default PT_BR;
