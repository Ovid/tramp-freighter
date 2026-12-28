/** @fileoverview Brazilian Portuguese messages for the app shell, hooks, narrative, and dialogue chrome. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} - Tramp Freighter Blues',
  'app.loading': 'Carregando o jogo…',
  'app.skipToMain': 'Pular para o conteúdo principal',
  'app.hudLabel': 'Painel do jogo',
  'app.devAdminLabel': 'Painel de administração para desenvolvimento',
  'app.otherTab.title': 'Jogo aberto em outra aba',
  'app.otherTab.reload': 'Recarregar',
  'app.boot.title': 'Falha ao carregar o jogo',
  'app.boot.message':
    'O jogo encontrou um erro ao iniciar. Tentar de novo pode ajudar; se continuar acontecendo, informe o erro abaixo.',
  'app.boot.errorLabel': 'Erro: ',
  'app.boot.retry': 'Tentar de novo',
  'app.scanner.collected':
    'Sensores: matéria exótica detectada. Amostra coletada. [{count}/{total}]',
  'app.scanner.alreadyScanned': 'Sensores: esta estação já foi examinada.',
  'app.scanner.notFound': 'Sensores: nenhuma matéria exótica aqui.',
  'app.passengerMood.delay': 'Seus passageiros não gostaram do atraso.',
  'app.passengerMood.combat': 'O combate assustou seus passageiros.',
  'app.passengerMood.lowLifeSupport':
    'Seus passageiros estão desconfortáveis. O suporte de vida está baixo.',
  'app.passengerMood.happier': 'Seus passageiros estão mais contentes.',
  'app.passengerMood.lessHappy': 'Seus passageiros estão menos contentes.',
  'app.narrative.label': 'Evento narrativo',
  'app.narrative.fuelCost': '{fuel} de combustível',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed': 'Algo deu errado nesta conversa, e ela foi encerrada.',
  'app.dialogue.pickerFailed': 'Algo deu errado. Tente de novo.',
  'app.dialogue.close': 'Fechar o diálogo',
  'app.dialogue.trust': 'Confiança: {rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready { (pronto!)} tier { ({tier})} other { (próximo: {stage} com {threshold})}}',
  'app.dialogue.questProgress': 'Progresso da missão',
  'app.dialogue.yourResponse': 'Sua resposta:',
  'app.dialogue.storeCargo': 'Guardar carga ({npc})',
  'app.dialogue.retrieveCargo': 'Retirar carga ({npc})',
  'app.encounterOrchestration.failed':
    'Algo deu errado neste encontro, e ele foi encerrado.',
  'app.encounterOutcome.noChangeInOdds': 'combate, mesmas chances',
  'app.encounterOutcome.crewEscalates':
    'a tripulação sobe para o nível {tier, select, weak {fraco} moderate {moderado} strong {forte} other {perigoso}} (−{percent}% de chance no combate)',
  'app.encounterOutcome.restrictedConfiscated':
    'Mercadorias restritas confiscadas pela alfândega',
  'app.encounterOutcome.hiddenConfiscated':
    'Carga oculta descoberta e confiscada',
  'app.encounterOutcome.jobFailed':
    'Trabalho fracassado, carga perdida — {job}',
  'app.encounterOutcome.jobKidnapped':
    'Trabalho fracassado, piratas levaram quem viajava com você — {job}',
};
export default PT_BR;
