/** @fileoverview Brazilian Portuguese messages for encounter results, failed saves, and Father Okonkwo’s gifts. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'game.combat.nothingToJettison': 'Não há nada no porão para descartar',
  'game.combat.modifier.poorEngine': 'Motor em mau estado',
  'game.combat.modifier.goodKarma': 'Carma bom',
  'game.combat.modifier.badKarma': 'Carma ruim',
  'game.combat.modifier.crew':
    '{tier, select, weak {Tripulação fraca} moderate {Tripulação moderada} strong {Tripulação forte} other {Tripulação perigosa}}',
  'game.combat.modifier.source':
    '{name} ({kind, select, quirk {peculiaridade} other {melhoria}})',
  'game.combat.evasive.success':
    'Você escapou dos piratas com manobras evasivas.',
  'game.combat.evasive.lucky':
    'Os sistemas desta nave de sorte ajudaram a escapar dos piratas no último instante.',
  'game.combat.evasive.failure':
    'As manobras evasivas falharam. Os piratas acertaram o seu casco.',
  'game.combat.returnFire.success':
    'Você pôs os piratas para correr, mas não sem levar alguns tiros. O casco exibe marcas novas.',
  'game.combat.returnFire.lucky':
    'Os sistemas desta nave de sorte viraram a batalha a seu favor.',
  'game.combat.returnFire.failure':
    'Revidar não deu certo. Os piratas abordaram a nave e limparam o porão.',
  'game.combat.dumpCargo':
    'Você descartou carga para distrair os piratas e escapou em segurança.',
  'game.combat.distressCall.success':
    'Uma patrulha atendeu ao pedido de socorro e pôs os piratas para correr.',
  'game.combat.distressCall.lucky':
    'Os sistemas desta nave de sorte amplificaram o pedido de socorro no último instante.',
  'game.combat.distressCall.failure':
    'Nenhuma patrulha respondeu. Os piratas atacaram enquanto você esperava.',
  'game.danger.noEncounter': 'Nenhum encontro em andamento',
  'game.danger.notAChoice': '“{choice}” não é uma opção aqui',
  'game.danger.doneTalking': 'Para eles, a conversa acabou.',
  'game.inspection.bribeUnaffordable': 'Créditos insuficientes para o suborno',
  'game.inspection.cooperate':
    '{finding, select, hidden {Encontraram o compartimento oculto. Isso vai sair caro.} restricted {A expressão da inspetora endurece. Mercadorias restritas. Vai haver multa.} other {Inspeção concluída. Tudo em ordem. A inspetora acena com aprovação.}}',
  'game.inspection.bribeAccepted':
    'A inspetora embolsa seus créditos e faz sinal para você seguir. Você duvida que isso fique entre vocês.',
  'game.inspection.bribeRefused':
    'A inspetora recusa seus créditos, multa você pela tentativa e ordena uma inspeção completa. {finding, select, hidden {Encontraram o compartimento oculto. Isso vai sair caro.} restricted {A expressão da inspetora endurece. Mercadorias restritas. Vai haver multa.} other {Não encontram mais nada.}}',
  'game.inspection.flee':
    'Você acelera tudo e se solta. A queima de emergência custa combustível e sacode o casco.',
  'game.inspection.fleeCaught':
    'Você acelera tudo, mas a nave de patrulha acompanha a sua queima. Você leva uma multa por resistência, e a inspetora ordena uma inspeção completa. {finding, select, hidden {Encontraram o compartimento oculto. Isso vai sair caro.} restricted {A expressão da inspetora endurece. Mercadorias restritas. Vai haver multa.} other {Não encontram mais nada.}}',
  'game.distress.noFuel': 'Combustível insuficiente para prestar socorro',
  'game.distress.noLifeSupport':
    'Suporte de vida insuficiente para prestar socorro',
  'game.distress.respond':
    'Você ajudou a nave em apuros a consertar os motores. A tripulação ficou grata e ofereceu um pagamento pela ajuda.',
  'game.distress.ignore':
    'Você ignorou o pedido de socorro e seguiu viagem. A decisão pesa na sua consciência.',
  'game.distress.loot':
    'Você depenou a nave em apuros e levou as peças. A tripulação não vai esquecer a sua traição.',
  'game.outcome.holdFull': 'Seu porão está cheio — nada foi recuperado.',
  'game.outcome.partialFit':
    '{fitted, plural, one {Só coube} other {Só couberam}} {fitted, number} de {total, number} {total, plural, one {unidade} other {unidades}}.',
  'game.save.suspended':
    'O jogo salvo foi alterado em outra aba, e esta parou de salvar. Recarregue para continuar aqui.',
  'game.save.failed': 'Falha ao salvar — o progresso do jogo pode se perder',
  'game.config.okonkwo.gave.0':
    'Chamam isto de açambarcar. Eu chamo de misericórdia. Leve a quem precisa, e longe dos olhos dos inspetores.',
  'game.config.okonkwo.gave.1':
    'Leve isto. Os doentes não perguntam em que zona nasceram.',
  'game.config.okonkwo.gave.2':
    'Alguns medicamentos para a viagem. Vá com Deus, e vá com cuidado.',
  'game.config.okonkwo.gaveExtra.0':
    'Hoje há mais que de costume. O Senhor provê e, ao que parece, os doadores também.',
  'game.config.okonkwo.gaveExtra.1':
    'Leve o que podemos dar. Alguém lá fora precisa disto mais que as nossas prateleiras.',
  'game.config.okonkwo.noRoom.0':
    'Eu tinha medicamentos para você, mas seu porão está cheio. Da próxima vez, abra um pouco de espaço para a misericórdia.',
  'game.config.okonkwo.noRoom.1':
    'Não há espaço? Então os medicamentos ficam aqui, onde farão o bem do mesmo jeito.',
};
export default PT_BR;
