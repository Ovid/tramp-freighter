/** @fileoverview Brazilian Portuguese messages for the danger panels. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'danger.label': '{label}:',
  'danger.signedPercent': '{value, number, ::+?}%',
  'danger.threatLevel':
    '{level, select, weak {Fraca} moderate {Moderada} strong {Forte} dangerous {Perigosa} other {{level}}}',
  'danger.combat.title': 'Resolução do combate',
  'danger.combat.fleeFailedTitle': 'EVASÃO FRACASSADA — NÃO DEU PARA FUGIR',
  'danger.combat.fleeFailedDamage':
    'O casco sofreu {damage} de dano na tentativa de fuga. O combate continua — escolha como reagir.',
  'danger.combat.statusHeading': 'Situação do combate',
  'danger.combat.threatLabel': 'Ameaça:',
  'danger.combat.statusDescription':
    'Sua nave está em combate. Escolha com cuidado sua resposta tática.',
  'danger.combat.conditionHeading': 'Estado da nave',
  'danger.combat.hullLabel': 'Integridade do casco:',
  'danger.combat.hullReduced': 'Capacidade de manobra reduzida',
  'danger.combat.hullNormal': 'Operação normal',
  'danger.combat.engineLabel': 'Estado do motor:',
  'danger.combat.engineReduced': 'Capacidade de evasão reduzida',
  'danger.combat.engineNormal': 'Potência total disponível',
  'danger.combat.fuelLabel': 'Reservas de combustível:',
  'danger.combat.fuelLow': 'Manobras limitadas',
  'danger.combat.fuelNormal': 'Suficiente para o combate',
  'danger.combat.lifeSupportLabel': 'Suporte de vida:',
  'danger.combat.lifeSupportLow': 'Protocolos de emergência ativos',
  'danger.combat.lifeSupportNormal': 'Ambiente estável',
  'danger.combat.modifiersHeading': 'Modificadores de combate',
  'danger.combat.optionsHeading': 'Opções de combate',
  'danger.combat.evasiveName': 'Manobras evasivas',
  'danger.combat.evasiveType': 'Defensiva',
  'danger.combat.evasiveDescription':
    'Use a agilidade da nave e a potência do motor para evitar o fogo inimigo e escapar.',
  'danger.combat.successLabel': 'Sucesso:',
  'danger.combat.failureLabel': 'Fracasso:',
  'danger.combat.evasiveSuccess':
    'Você escapa do combate, -{fuel} de combustível, -{engine}% no estado do motor',
  'danger.combat.hullDamageOutcome': 'O casco sofre danos (-{damage}%)',
  'danger.combat.returnFireName': 'Revidar',
  'danger.combat.returnFireType': 'Ofensiva',
  'danger.combat.returnFireDescription':
    'Enfrente o inimigo diretamente com os sistemas de armas da nave.',
  'danger.combat.returnFireSuccess':
    'Você afugenta o inimigo, -{hull}% de casco, {rep} de reputação com os foras da lei',
  'danger.combat.returnFireFailure':
    'Danos pesados (-{hull}% de casco), você perde a carga do porão e {credits}',
  'danger.combat.returnFireFailureJobs':
    'Danos pesados (-{hull}% de casco), você perde a carga do porão e {credits}; trabalhos fracassados — {jobs}',
  'danger.combat.dumpCargoName': 'Descartar carga',
  'danger.combat.dumpCargoType': 'Sacrifício',
  'danger.combat.dumpCargoDescription':
    'Lance carga ao espaço para distrair o inimigo e facilitar a fuga.',
  'danger.combat.successRateLabel': 'Taxa de sucesso:',
  'danger.combat.cargoLostLabel': 'Carga perdida:',
  'danger.combat.cargoLostValue': '{percent}% da carga, {fuel} de combustível',
  'danger.combat.guaranteedLabel': 'Garantido:',
  'danger.combat.dumpCargoOutcome':
    'Você escapa do combate, perde {percent}% da carga, sem danos ao casco',
  'danger.combat.jobsFailedLabel': 'Trabalhos fracassados:',
  'danger.combat.distressName': 'Pedido de socorro',
  'danger.combat.distressType': 'Emergência',
  'danger.combat.distressDescription':
    'Transmita um sinal de emergência na esperança de resgate ou intervenção.',
  'danger.combat.distressSuccess':
    'O resgate chega, você escapa do combate, {rep} de reputação com as autoridades',
  'danger.combat.distressFailure':
    'Ninguém responde, o casco sofre danos (-{damage}%)',
  'danger.combat.baseRateLabel': 'Taxa de sucesso básica:',
  'danger.combat.finalRateLabel': 'Taxa de sucesso final:',
  'danger.warning.closeLabel': 'Fechar o aviso de salto',
  'danger.warning.title': 'Aviso de salto',
  'danger.warning.shipHeading': 'Sua nave',
  'danger.warning.shipCritical':
    'Se um sistema estiver em 0% na chegada, você perde a nave.',
  'danger.warning.shipFatal': 'Sua nave não vai resistir a este salto.',
  'danger.warning.destinationHeading': 'Destino',
  'danger.warning.securityLabel': 'Nível de segurança:',
  'danger.warning.zoneName':
    '{zone, select, safe {Seguro} contested {Disputado} dangerous {Perigoso} other {Desconhecido}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {Sistemas centrais, com forte policiamento e mínima atividade pirata.} contested {Sistemas de controle dividido, com atividade pirata moderada e patrulhas regulares.} dangerous {Sistemas da fronteira, com muita atividade pirata e pouco policiamento.} other {Classificação do sistema desconhecida.}}',
  'danger.warning.riskHeading': 'Avaliação de risco',
  'danger.warning.pirateLabel': 'Encontros com piratas',
  'danger.warning.pirateDescription':
    'Probabilidade de encontrar piratas hostis durante o salto',
  'danger.warning.inspectionLabel': 'Inspeções da alfândega',
  'danger.warning.inspectionDescription':
    'Probabilidade de inspeção da alfândega na chegada',
  'danger.warning.modifiersHeading': 'Modificadores de risco',
  'danger.warning.cargoFactor':
    'O valor da carga afeta a chance de encontrar piratas',
  'danger.warning.illegalCargoFactor':
    'A carga de trabalhos ilegais atrai mais piratas',
  'danger.warning.engineFactor':
    'O mau estado do motor aumenta o risco de piratas',
  'danger.warning.shipFactor': 'Sua nave reduz a chance de encontrar piratas',
  'danger.warning.authorityGoodFactor':
    'A boa reputação com as autoridades reduz o risco de piratas e de inspeções',
  'danger.warning.authorityPoorFactor':
    'A má reputação com as autoridades aumenta o risco de piratas e de inspeções',
  'danger.warning.outlawGoodFactor':
    'A reputação com os foras da lei pode afastar alguns piratas',
  'danger.warning.outlawPoorFactor':
    'A má reputação com os foras da lei aumenta a agressividade dos piratas',
  'danger.warning.restrictedHeading': 'Restrições no destino',
  'danger.warning.restrictedGood':
    '{good}: a alfândega pode apreender em caso de inspeção',
  'danger.warning.recommendationsHeading': 'Recomendações de segurança',
  'danger.warning.dangerousRec':
    'Zona perigosa — espere muita atividade pirata',
  'danger.warning.conditionRec':
    'Confira se os sistemas da nave estão em bom estado',
  'danger.warning.contestedRec': 'Zona disputada — risco moderado de encontros',
  'danger.warning.cargoRec':
    'Pese o valor da carga e o risco que você aceita correr',
  'danger.warning.routeRec':
    'Para uma viagem mais segura, abra {routes} e compare suas conexões por buraco de minhoca',
  'danger.warning.acceptRisk': 'Aceitar o risco e prosseguir',
  'danger.warning.proceed': 'Prosseguir',
  'danger.warning.cancel': 'Cancelar o salto',
  'danger.risk.destroys': 'Pode destruir sua nave',
  'danger.risk.leadsToLoss':
    'Se isso falhar, você pode não sobreviver ao combate',
  'danger.distress.passengersLabel': 'Passageiros:',
  'danger.distress.lowerFare': 'Tarifa menor',
  'danger.distress.ignoreLabel': 'Ignorar o pedido de socorro',
  'danger.distress.title': 'Pedido de socorro',
  'danger.distress.signalHeading': 'Sinal de emergência',
  'danger.distress.signalStrengthLabel': 'Intensidade do sinal:',
  'danger.distress.severity':
    '{severity, select, routine {De rotina} moderate {Moderada} urgent {Urgente} critical {Crítica} other {Desconhecida}}',
  'danger.distress.typeLabel': 'Tipo de emergência:',
  'danger.distress.callType':
    '{type, select, civilian_distress {Socorro geral} other {Emergência desconhecida}}',
  'danger.distress.transmissionLabel': 'Transmissão:',
  'danger.distress.vesselTypeLabel': 'Tipo de nave:',
  'danger.distress.vesselType': 'Transporte civil',
  'danger.distress.crewLabel': 'Tripulação estimada:',
  'danger.distress.crew': '3 a 5 pessoas',
  'danger.distress.signalAgeLabel': 'Tempo desde o sinal:',
  'danger.distress.signalAge': '2,3 horas',
  'danger.distress.resourcesHeading': 'Seus recursos',
  'danger.distress.fuelEnough': 'Suficiente para o resgate',
  'danger.distress.fuelShort': 'Reservas de combustível insuficientes',
  'danger.distress.lifeSupportEnough': 'Comporta mais tripulantes',
  'danger.distress.lifeSupportShort': 'Capacidade limitada do suporte de vida',
  'danger.distress.creditsLabel': 'Créditos:',
  'danger.distress.potentialReward': 'Recompensa possível: {credits}',
  'danger.distress.karmaLabel': 'Carma atual:',
  'danger.distress.karmaDescription':
    '{tier, select, saint {Fama de atos heroicos} good {Fama de ajudar os outros} neutral {Reputação moral neutra} selfish {Fama de egoísmo} other {Fama temível de crueldade implacável}}',
  'danger.distress.reputationHeading': 'Reputação',
  'danger.distress.civiliansLabel': 'Civis:',
  'danger.distress.outlawsLabel': 'Foras da lei:',
  'danger.distress.responseHeading': 'Sua resposta',
  'danger.distress.respondName': 'Atender ao pedido de socorro',
  'danger.distress.respondType': 'Heroica',
  'danger.distress.respondQuote':
    '“Recebemos seu pedido de socorro e vamos ajudar. Aguentem firme, o resgate está a caminho.”',
  'danger.distress.resourceCostsHeading': 'Custo em recursos:',
  'danger.distress.timeDelayLabel': 'Atraso:',
  'danger.distress.daysDelay': '+{days, plural, one {# dia} other {# dias}}',
  'danger.distress.fuelCostLabel': 'Consumo de combustível:',
  'danger.distress.fuelCost': '-{fuel} de combustível',
  'danger.distress.lifeSupportCostLabel': 'Sobrecarga do suporte de vida:',
  'danger.distress.percentCost': '-{value}%',
  'danger.distress.rewardsHeading': 'Recompensas:',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'Carma:',
  'danger.distress.civilianRepLabel': 'Reputação com os civis:',
  'danger.distress.outlawRepLabel': 'Reputação com os foras da lei:',
  'danger.distress.ignoreName': 'Ignorar o pedido',
  'danger.distress.ignoreType': 'Pragmática',
  'danger.distress.ignoreQuote':
    '“Não podemos nos envolver. Vamos manter o curso planejado.”',
  'danger.distress.consequencesHeading': 'Consequências:',
  'danger.distress.benefitsHeading': 'Benefícios:',
  'danger.distress.resourcesLabel': 'Recursos:',
  'danger.distress.noCost': 'Sem custo',
  'danger.distress.timeLabel': 'Tempo:',
  'danger.distress.noDelay': 'Sem atraso',
  'danger.distress.lootName': 'Saquear os destroços',
  'danger.distress.lootType': 'Predatória',
  'danger.distress.lootQuote':
    '“Pelo jeito, eles não vão mais precisar da carga. Já que viemos até aqui, que a viagem dê lucro.”',
  'danger.distress.moralCostsHeading': 'Custo moral:',
  'danger.distress.materialGainsHeading': 'Ganhos materiais:',
  'danger.distress.salvageLabel': 'Carga recuperada:',
  'danger.distress.salvageParts': '{qty} peças',
  'danger.distress.salvageOnePart': '1 peça',
  'danger.distress.salvageNone': 'Nenhuma: o porão está cheio',
  'danger.distress.lootWarning': '⚠ O setor não vai esquecer esta ação',
  'danger.inspection.title': 'Inspeção da alfândega',
  'danger.inspection.statusHeading': 'Situação da inspeção',
  'danger.inspection.typeLabel': 'Tipo de inspeção:',
  'danger.inspection.severity':
    '{severity, select, routine {De rotina} thorough {Minuciosa} intensive {Intensiva} other {Desconhecida}}',
  'danger.inspection.description':
    'Agentes da alfândega estão fazendo uma inspeção de carga padrão. Espera-se cooperação.',
  'danger.inspection.dialogue':
    '“Prepare o manifesto de carga para inspeção, por favor. Todo item restrito deve ser declarado.”',
  'danger.inspection.manifestHeading': 'Manifesto de carga',
  'danger.inspection.declaredHeading': 'Carga declarada',
  'danger.inspection.restricted': 'RESTRIÇÃO',
  'danger.inspection.legal': 'Legal',
  'danger.inspection.noCargo': 'Nenhuma carga declarada',
  'danger.inspection.hiddenLabel': 'Compartimentos ocultos:',
  'danger.inspection.concealedItems':
    '{count, plural, one {# item escondido} other {# itens escondidos}}',
  'danger.inspection.discoveryRiskLabel': 'Risco de descoberta:',
  'danger.inspection.restrictedItemsLabel': 'Itens restritos:',
  'danger.inspection.securityLevel':
    '{level, select, maximum {Máximo} high {Alto} standard {Padrão} minimal {Mínimo} other {Baixo}}',
  'danger.inspection.authorityStandingLabel': 'Reputação com as autoridades:',
  'danger.inspection.optionsHeading': 'Opções de resposta',
  'danger.inspection.cooperateName': 'Cooperar',
  'danger.inspection.cooperateType': 'Conformidade',
  'danger.inspection.cooperateDescription':
    'Colabore plenamente com a inspeção e declare toda a carga com honestidade.',
  'danger.inspection.outcomeLabel': 'Resultado:',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {Conformidade — há multa por mercadorias restritas} hidden {Conformidade — a carga oculta pode ser encontrada} other {Sucesso garantido}}',
  'danger.inspection.detectedLabel': 'Mercadorias restritas detectadas:',
  'danger.inspection.hiddenDiscoveryLabel': 'Descoberta da carga oculta:',
  'danger.inspection.chance': '{value}% de chance',
  'danger.inspection.baseResultLabel': 'Resultado básico:',
  'danger.inspection.cooperateRep':
    '{rep} de reputação com as autoridades por cooperar',
  'danger.inspection.restrictedGoodsLabel': 'Mercadorias restritas:',
  'danger.inspection.restrictedPenalty':
    'Multa de {fine}{hasDebt, select, yes { ({debt} a mais na dívida)} other {}}, {rep} de reputação com as autoridades, mercadorias confiscadas',
  'danger.inspection.hiddenFoundLabel': 'Se a carga oculta for encontrada:',
  'danger.inspection.hiddenPenalty':
    'Multa de {fine}{hasDebt, select, yes { ({debt} a mais na dívida)} other {}}, {authorityRep} de reputação com as autoridades, {outlawRep} de reputação com os foras da lei, carga oculta confiscada{hasJobs, select, yes {; trabalhos fracassados — {jobs}} other {}}',
  'danger.inspection.bribeName': 'Tentar suborno',
  'danger.inspection.bribeType': 'Corrupção',
  'danger.inspection.bribeDescription':
    'Ofereça créditos à inspetora para evitar uma inspeção minuciosa.',
  'danger.inspection.successChanceLabel': 'Chance de sucesso:',
  'danger.inspection.attemptCostLabel': 'Custo da tentativa:',
  'danger.inspection.bribeSuccess':
    'Você evita a inspeção, paga {cost}, {rep} de reputação com as autoridades',
  'danger.inspection.bribeFailure':
    'Você paga {cost} e passa por uma inspeção completa, com as multas, o confisco e as perdas de reputação de Cooperar, {rep} de reputação com as autoridades{hasDebt, select, yes { ({debt} a mais na dívida)} other {}}',
  'danger.inspection.fleeName': 'Fugir',
  'danger.inspection.fleeType': 'Evasão',
  'danger.inspection.fleeDescription':
    'Tente escapar da inspeção fugindo da área.',
  'danger.inspection.immediateLabel': 'Resultado imediato:',
  'danger.inspection.fleeRep':
    '{rep} de reputação com as autoridades por resistir à inspeção',
  'danger.inspection.burnLabel': 'Queima de emergência:',
  'danger.inspection.fleeCost': '-{fuel} de combustível, -{hull}% de casco',
  'danger.inspection.fleeSuccess': 'Você evita a inspeção',
  'danger.inspection.fleeFailure':
    'Você paga {fine} e passa por uma inspeção completa, com as multas, o confisco e as perdas de reputação de Cooperar{hasDebt, select, yes { ({debt} a mais na dívida)} other {}}',
  'danger.failure.title': 'Falha mecânica',
  'danger.failure.systemHeading': 'Falha do sistema',
  'danger.failure.typeLabel': 'Tipo de falha:',
  'danger.failure.type':
    '{type, select, hull_breach {Rombo no casco} engine_failure {Falha do motor} life_support {Emergência no suporte de vida} other {Pane do sistema}}',
  'danger.failure.severityLabel': 'Gravidade:',
  'danger.failure.severity':
    '{severity, select, minor {Leve} moderate {Moderada} serious {Grave} critical {Crítica} emergency {Emergência} other {Desconhecida}}',
  'danger.failure.luckyDescription':
    'Nave de sorte. A falha some sozinha antes de causar qualquer dano.',
  'danger.failure.description':
    '{type, select, hull_breach {Um rombo no casco foi detectado. A integridade estrutural está comprometida, e o porão está aberto para o espaço.} engine_failure {O motor principal sofreu uma falha crítica e parou de funcionar. A nave ficará à deriva até que os reparos sejam concluídos.} life_support {Os sistemas de suporte de vida estão sofrendo falhas críticas. O processamento da atmosfera e os controles ambientais estão falhando.} other {Ocorreu uma pane não especificada do sistema.}}',
  'danger.failure.alert':
    '{type, select, hull_breach {ALERTA: rombo no casco detectado. Anteparas de emergência ativadas.} engine_failure {ALERTA: motor principal parado. Sistemas de propulsão da nave inoperantes.} life_support {ALERTA: suporte de vida em estado crítico. Reservas de oxigênio de emergência ativadas.} other {ALERTA: pane do sistema detectada.}}',
  'danger.failure.shipStatusHeading': 'Estado da nave',
  'danger.failure.hullWeak': 'Fragilidade estrutural detectada',
  'danger.failure.hullStable': 'Casco estável',
  'danger.failure.engineCritical': 'Motor em estado crítico',
  'danger.failure.engineOperational': 'Motor operante',
  'danger.failure.lifeSupportFailing': 'Suporte de vida falhando',
  'danger.failure.lifeSupportStable': 'Ambiente estável',
  'danger.failure.creditsLabel': 'Créditos disponíveis:',
  'danger.failure.optionsHeading': 'Opções de reparo',
  'danger.failure.restartName': 'Reinício de emergência',
  'danger.failure.restartType': 'Solução rápida',
  'danger.failure.restartDescription':
    'Tente religar o motor com os protocolos de emergência. Arriscado, mas rápido.',
  'danger.failure.engineWearLabel': 'Desgaste do motor:',
  'danger.failure.restartSuccess':
    'O motor volta a funcionar, -{engine}% no estado do motor',
  'danger.failure.repairFailed':
    'À deriva até o motor funcionar, +{days, plural, one {# dia} other {# dias}} de atraso{passengers, select, yes {, tarifa menor} other {}}, -{engine}% no estado do motor',
  'danger.failure.helpName': 'Pedir ajuda',
  'danger.failure.helpType': 'Reparo profissional',
  'danger.failure.helpDescription':
    'Chame os serviços de emergência para um reparo profissional.',
  'danger.failure.serviceCostLabel': 'Custo do serviço:',
  'danger.failure.helpOutcome':
    'Motor totalmente reparado, +{days, plural, one {# dia} other {# dias}} de atraso, -{credits}',
  'danger.failure.juryRigName': 'Fazer uma gambiarra',
  'danger.failure.juryRigType': 'Reparo improvisado',
  'danger.failure.juryRigDescription':
    'Tente um reparo improvisado com as peças e as ferramentas à mão.',
  'danger.failure.juryRigSuccess':
    'Motor operante, +{days, plural, one {# dia} other {# dias}} de atraso{passengers, select, yes {, tarifa menor} other {}}, -{engine}% no estado do motor',
  'danger.failure.breachName': 'Danos do rombo no casco',
  'danger.failure.breachType': 'Automático',
  'danger.failure.breachDescription':
    'O rombo no casco causou danos imediatos e despejou no espaço o que havia no porão.',
  'danger.failure.immediateEffectsLabel': 'Efeitos imediatos:',
  'danger.failure.breachEffects':
    '-{hull}% de integridade do casco, a carga do porão perdida no espaço',
  'danger.failure.recommendationLabel': 'Recomendação:',
  'danger.failure.breachRecommendation':
    'Procure reparos na estação mais próxima para evitar que a situação piore',
  'danger.failure.lifeSupportName': 'Emergência no suporte de vida',
  'danger.failure.lifeSupportType': 'Crítico',
  'danger.failure.lifeSupportDescription':
    'Os sistemas de suporte de vida estão falhando. Protocolos de emergência ativados.',
  'danger.failure.lifeSupportEffects': '-{lifeSupport}% de suporte de vida',
  'danger.failure.actionRequiredLabel': 'Ação imediata necessária:',
  'danger.failure.lifeSupportAction':
    'Siga imediatamente para a estação mais próxima e repare o suporte de vida',
  'danger.failure.riskLabel': 'Risco:',
  'danger.failure.lifeSupportRisk':
    'Continuar operando sem reparos pode causar baixas na tripulação',
  'danger.failure.continue': 'Continuar',
  'danger.failure.acknowledge': 'Entendido',
  'danger.negotiation.cargoDemand': '{percent}% da carga',
  'danger.negotiation.cargoDescription':
    'Os piratas exigem {percent}% da sua carga como tributo.',
  'danger.negotiation.creditsDescription':
    'Você tem pouca carga comercial, então os piratas exigem créditos.',
  'danger.negotiation.counterCargo':
    'Você paga só {percent}% da carga em vez de {demand}%',
  'danger.negotiation.counterCredits':
    'Exigência de créditos reduzida ({credits})',
  'danger.negotiation.title': 'Negociação',
  'danger.negotiation.situationHeading': 'Situação',
  'danger.negotiation.demandLabel': 'Exigência dos piratas:',
  'danger.negotiation.prompt':
    '“Quem sabe chegamos a um acordo mais… razoável?”',
  'danger.negotiation.positionHeading': 'Sua posição',
  'danger.negotiation.cargoValueLabel': 'Valor da carga:',
  'danger.negotiation.outlawStandingLabel': 'Reputação com os foras da lei:',
  'danger.negotiation.optionsHeading': 'Opções de diálogo',
  'danger.negotiation.counterName': 'Contraproposta',
  'danger.negotiation.counterType': 'Barganha',
  'danger.negotiation.counterQuote':
    '“Olhem, eu entendo que vocês precisam ganhar a vida, mas esse preço está salgado. Que tal fecharmos em algo mais razoável?”',
  'danger.negotiation.sympathyChanceLabel': 'Chance de compaixão:',
  'danger.negotiation.requiresLabel': 'Requer:',
  'danger.negotiation.medicineName': 'Alegar medicamentos',
  'danger.negotiation.medicineType': 'Humanitária',
  'danger.negotiation.medicineQuote':
    '“Esperem! Estou levando suprimentos médicos para os civis dos sistemas exteriores. Se isto não chegar lá, vai morrer gente.”',
  'danger.negotiation.medicineRequirement': 'Medicamentos na carga',
  'danger.negotiation.medicineSuccess':
    'Os piratas se compadecem e liberam a passagem',
  'danger.negotiation.medicineFailure':
    'Os piratas não acreditam em você e exigem o tributo original',
  'danger.negotiation.acceptName': 'Aceitar a exigência',
  'danger.negotiation.acceptCargoQuote':
    '“Está bem, vocês venceram. Eu pago o tributo. Só me deixem seguir com o meu trabalho.”',
  'danger.negotiation.acceptCreditsQuote':
    '“Não há nada a bordo que valha o esforço de vocês, mas posso pagar em créditos…”',
  'danger.negotiation.varies': 'Variável',
  'danger.negotiation.acceptOutcome':
    'Você paga {percent}% da carga, passagem segura',
  'danger.negotiation.creditDemandLabel': 'Exigência de créditos:',
  'danger.negotiation.cantPayLabel': 'Se não puder pagar:',
  'danger.negotiation.cantPayOutcome':
    'Os piratas podem sequestrar um passageiro ou danificar a nave',
  'danger.outcome.closeLabel': 'Fechar o resultado do encontro',
  'danger.outcome.title': 'Resultado do encontro',
  'danger.outcome.resultHeading': 'Resultado',
  'danger.outcome.encounterType':
    '{type, select, pirate {Encontro com piratas} inspection {Inspeção da alfândega} mechanical_failure {Falha mecânica} distress_call {Pedido de socorro} other {Encontro}}',
  'danger.outcome.success': 'Sucesso',
  'danger.outcome.failure': 'Fracasso',
  'danger.outcome.choiceLabel': 'Sua escolha:',
  'danger.outcome.choice':
    '{choice, select, accept_demand {Aceitar a exigência} acknowledge {Entendido} bribe {Subornar} call_for_help {Pedir ajuda} cooperate {Cooperar} counter_proposal {Contraproposta} distress_call {Pedido de socorro} dump_cargo {Descartar carga} emergency_restart {Reinício de emergência} evasive {Manobras evasivas} fight {Lutar} flee {Fugir} ignore {Ignorar} jury_rig {Fazer uma gambiarra} loot {Saquear} medicine_claim {Alegar medicamentos} negotiate {Negociar} respond {Atender} return_fire {Revidar} surrender {Render-se} other {Desconhecida}}',
  'danger.outcome.resolved': 'Encontro resolvido.',
  'danger.outcome.consequencesHeading': 'Consequências',
  'danger.outcome.resourcesHeading': 'Nave e recursos',
  'danger.outcome.resource':
    '{resource, select, hull {Integridade do casco} engine {Estado do motor} fuel {Combustível} lifeSupport {Suporte de vida} credits {Créditos} debt {A mais na dívida} cargo {Carga} days {Atraso} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, plural, one {# dia} other {# dias}}',
  'danger.outcome.holdEmptied': 'Porão esvaziado',
  'danger.outcome.cargoChange': '-{percent}% da carga',
  'danger.outcome.fuelChange': '{change, number, ::+!} de combustível',
  'danger.outcome.percentChange': '{change, number, ::+!}%',
  'danger.outcome.moralHeading': 'Reputação moral',
  'danger.outcome.factionHeading': 'Reputação com as facções',
  'danger.outcome.faction':
    '{faction, select, authorities {Autoridades} traders {Comerciantes} outlaws {Foras da lei} civilians {Civis} other {{faction}}}',
  'danger.outcome.currentStandingLabel': 'Reputação atual:',
  'danger.outcome.effectsHeading': 'Outros efeitos',
  'danger.outcome.close': 'Fechar',
  'danger.pirate.title': 'Encontro com piratas',
  'danger.pirate.threatHeading': 'Avaliação da ameaça',
  'danger.pirate.hullCause': 'Eles viram o estado do seu casco danificado.',
  'danger.pirate.cargoDescription':
    'Piratas exigem {percent}% da sua carga como tributo.',
  'danger.pirate.hullLabel': 'Casco:',
  'danger.pirate.engineLabel': 'Motor:',
  'danger.pirate.fuelLabel': 'Combustível:',
  'danger.pirate.modifiersHeading': 'Modificadores ativos',
  'danger.pirate.optionsHeading': 'Opções táticas',
  'danger.pirate.fightName': 'Lutar',
  'danger.pirate.fightType': 'Combate',
  'danger.pirate.fightDescription':
    'Enfrente os piratas em combate direto com as armas da nave.',
  'danger.pirate.returnFireChanceLabel': 'Sucesso ao revidar:',
  'danger.pirate.fightSuccess':
    'Sucesso: danos leves ao casco (-{hull}%), você afugenta os piratas, {rep} de reputação com os foras da lei',
  'danger.pirate.fightFailure':
    'Fracasso: danos pesados ao casco (-{hull}%), você perde a carga do porão e {credits}',
  'danger.pirate.fleeDescription':
    'Tente escapar com manobras evasivas e a potência do motor.',
  'danger.pirate.evasiveChanceLabel': 'Sucesso na evasão:',
  'danger.pirate.fleeSuccess':
    'Sucesso: você escapa em segurança, -{fuel} de combustível, -{engine}% no estado do motor',
  'danger.pirate.fleeFailure':
    'Fracasso: danos ao casco (-{hull}%), e o combate continua',
  'danger.pirate.negotiateName': 'Negociar',
  'danger.pirate.negotiateType': 'Diálogo',
  'danger.pirate.negotiateDescription':
    'Tente resolver a situação com conversa e barganha.',
  'danger.pirate.counterChanceLabel': 'Contraproposta:',
  'danger.pirate.medicineChanceLabel': 'Compaixão (medicamentos):',
  'danger.pirate.counterCargo':
    'Sucesso: pagamento reduzido ({percent}% da carga em vez de {demand}%)',
  'danger.pirate.counterCredits':
    'Sucesso: exigência de créditos reduzida ({credits})',
  'danger.pirate.failureLine': 'Fracasso: {text}',
  'danger.pirate.doneTalking': 'Para eles, a conversa acabou.',
  'danger.pirate.surrenderName': 'Render-se',
  'danger.pirate.surrenderCargoDescription':
    'Aceite as exigências dos piratas e pague o tributo em troca de passagem segura.',
  'danger.pirate.surrenderCreditsDescription':
    'Você tem pouca carga comercial. Os piratas vão exigir créditos no lugar dela.',
  'danger.pirate.surrenderOutcome':
    'Garantido: você paga {percent}% da carga, passagem segura',
  'danger.pirate.creditDemand': 'Exigência de créditos: {range}',
  'danger.pirate.cantPay':
    'Se não puder pagar: os piratas podem sequestrar um passageiro ou danificar a nave',
};
export default PT_BR;
