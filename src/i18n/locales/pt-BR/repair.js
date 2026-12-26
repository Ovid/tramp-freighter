/** @fileoverview Brazilian Portuguese messages for the repair panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'repair.system.hull': 'Casco',
  'repair.system.engine': 'Motor',
  'repair.system.lifeSupport': 'Suporte de vida',
  'repair.panel.close': 'Fechar o painel de reparos',
  'repair.panel.title': 'Reparos - {system}',
  'repair.panel.errorTitle': 'Reparos - Erro',
  'repair.panel.loadError':
    'Erro nos dados do sistema: não foi possível carregar o painel de reparos. Reinicie o jogo.',
  'repair.panel.back': 'Voltar à estação',
  'repair.panel.repairFailed': 'O reparo falhou: {reason}',
  'repair.panel.freeRepairCompleted': 'Reparo gratuito concluído: {message}',
  'repair.panel.freeRepairFailed': 'O reparo gratuito falhou: {reason}',
  'repair.panel.patchApplied':
    'Remendo de emergência aplicado: {system}. +{days, plural, one {# dia} other {# dias}}.',
  'repair.panel.patchFailed': 'O remendo de emergência falhou: {reason}',
  'repair.panel.cannibalized':
    'Peças de outros sistemas usadas no remendo: {system}.',
  'repair.panel.cannibalizeFailed':
    'O reaproveitamento de peças falhou: {reason}',
  'repair.panel.shipCondition': 'Estado da nave',
  'repair.panel.hullIntegrity': 'Integridade do casco',
  'repair.panel.conditionLabel': '{label}:',
  'repair.panel.fullyRepaired': 'Em perfeito estado',
  'repair.panel.repairFull': 'Completo ({cost})',
  'repair.panel.repairAmount': '+{amount}% ({cost})',
  'repair.panel.repairOptions': 'Opções de reparo',
  'repair.panel.repairAll': 'Reparar tudo por completo ({cost})',
  'repair.panel.emergencyPatch': 'Remendo de emergência',
  'repair.panel.emergencyWarning':
    'Consertos improvisados até o estado mínimo de voo. Leva {days, plural, one {# dia} other {# dias}} por sistema.{passengers, select, yes { Seus passageiros não vão gostar do atraso (tarifa menor).} other {}}',
  'repair.panel.patchButton':
    'Remendo de emergência: {system} (+{days, plural, one {# dia} other {# dias}})',
  'repair.panel.cannibalizeHeading': 'Reaproveitar peças',
  'repair.panel.cannibalizeWarning':
    'Sacrifique peças de outros sistemas. 50% de desperdício (custo de 1,5x).',
  'repair.panel.cannibalizeTarget':
    'Reparar: {system} ({current}% → {target}%)',
  'repair.panel.cannibalizeNeed':
    'Quantidade necessária dos doadores: {required}%',
  'repair.panel.donor': '{system} ({condition}%, máx. {max}%)',
  'repair.panel.donorLabel': 'Reaproveitar peças: {system}',
  'repair.panel.cannibalizeButton':
    'Reaproveitar peças ({allocated}/{required}%)',
  'repair.panel.npcDiscountHeading': 'Desconto de contato aplicado',
  'repair.panel.npcDiscount':
    'Desconto de {percent} nos reparos, cortesia de um contato: {npc}.',
  'repair.panel.discountIncluded':
    'Todos os preços de reparo acima já incluem este desconto.',
  'repair.panel.freeRepair': 'Reparo gratuito',
  'repair.panel.tier.family': 'Nível “Família”: ',
  'repair.panel.tier.trusted': 'Nível “De confiança”: ',
  'repair.panel.tierLimit': 'Repara até {percent}% de danos no casco',
  'repair.panel.tierLimitPerVisit':
    'Repara até {percent}% de danos no casco (uma vez por visita)',
  'repair.panel.oncePerVisit': 'Limite de uma vez por visita',
  'repair.panel.willRepair': 'Danos no casco que serão reparados: {percent}',
  'repair.panel.noDamage': 'Não há danos no casco para reparar',
  'repair.panel.getFreeRepair': 'Obter reparo gratuito',
  'repair.panel.requirementsHeading': 'Requisitos do reparo gratuito',
  'repair.panel.requirementsNotMet': 'Requisitos não cumpridos',
  'repair.panel.tierRequirements': 'Requisitos por nível:',
  'repair.panel.noNpcs': 'Ninguém nesta estação oferece reparos gratuitos.',
};
export default PT_BR;
