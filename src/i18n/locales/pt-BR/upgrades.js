/** @fileoverview Brazilian Portuguese quirks and upgrades, and the upgrades panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'quirk.sticky_seal.name': 'Trava de carga emperrada',
  'quirk.sticky_seal.description':
    'A escotilha principal de carga emperra. Toda. Santa. Vez.',
  'quirk.sticky_seal.flavor': 'Você já sabe chutar no lugar certo.',
  'quirk.hot_thruster.name': 'Propulsor quente',
  'quirk.hot_thruster.description':
    'O propulsor de bombordo esquenta. Queima mais combustível, mas responde bem.',
  'quirk.hot_thruster.flavor':
    'Os engenheiros dizem que está “dentro da tolerância”. Por pouco.',
  'quirk.sensitive_sensors.name': 'Sensores sensíveis',
  'quirk.sensitive_sensors.description':
    'Os sensores captam tudo. Destroços, balizas de socorro, o que for.',
  'quirk.sensitive_sensors.flavor':
    'Você já sabe distinguir uma coisa da outra. Quase sempre.',
  'quirk.cramped_quarters.name': 'Cabine apertada',
  'quirk.cramped_quarters.description':
    'O espaço de convivência é… aconchegante. Muito aconchegante.',
  'quirk.cramped_quarters.flavor': 'Pelo menos você não precisa dividir.',
  'quirk.lucky_ship.name': 'Nave de sorte',
  'quirk.lucky_ship.description':
    'Esta nave tem um histórico de contrariar as probabilidades.',
  'quirk.lucky_ship.flavor': 'Bata três vezes no casco.',
  'quirk.fuel_sipper.name': 'Consumo econômico',
  'quirk.fuel_sipper.description':
    'Núcleo do propulsor eficiente. A nave já pertenceu a alguém meticuloso.',
  'quirk.fuel_sipper.flavor':
    'Uma das poucas coisas que funcionam melhor do que o previsto.',
  'quirk.leaky_seals.name': 'Vedações com vazamento',
  'quirk.leaky_seals.description':
    'As vedações do casco não estão muito boas. Desgaste lento.',
  'quirk.leaky_seals.flavor': 'Dá para ouvir o assobio lá do porão.',
  'quirk.smooth_talker.name': 'Nave de boa lábia',
  'quirk.smooth_talker.description':
    'A nave já pertenceu a alguém com certa fama. E fama pega.',
  'quirk.smooth_talker.flavor':
    'As pessoas se lembram desta nave. Em geral, com carinho.',
  'upgrade.extended_tank.name': 'Tanque de combustível ampliado',
  'upgrade.extended_tank.description':
    'Tanque auxiliar para trajetos mais longos sem abastecer.',
  'upgrade.extended_tank.tradeoff':
    'Um tanque maior é mais vulnerável a disparos.',
  'upgrade.reinforced_hull.name': 'Blindagem de casco reforçada',
  'upgrade.reinforced_hull.description':
    'Placas extras contra desgaste e disparos.',
  'upgrade.reinforced_hull.tradeoff':
    'As placas extras ocupam espaço de carga.',
  'upgrade.efficient_drive.name': 'Propulsor eficiente',
  'upgrade.efficient_drive.description':
    'Núcleo do propulsor ajustado para queimar menos combustível por salto.',
  'upgrade.efficient_drive.tradeoff':
    'Otimizado para eficiência, não para velocidade.',
  'upgrade.expanded_hold.name': 'Porão ampliado',
  'upgrade.expanded_hold.description': 'Mais espaço para carga no porão.',
  'upgrade.expanded_hold.tradeoff': 'Uma nave mais pesada é menos manobrável.',
  'upgrade.smuggler_panels.name': 'Painéis de contrabando',
  'upgrade.smuggler_panels.description':
    'Compartimento oculto que as inspeções podem deixar passar.',
  'upgrade.smuggler_panels.tradeoff':
    'Se for descoberto, você perde reputação com as autoridades.',
  'upgrade.advanced_sensors.name': 'Sensores avançados',
  'upgrade.advanced_sensors.description':
    'Sensores de longo alcance. Você vê os problemas chegando e os mercados vizinhos se mexendo.',
  'upgrade.medical_bay.name': 'Enfermaria',
  'upgrade.medical_bay.description':
    'O suporte de vida se desgasta mais devagar.',
  'upgrade.medical_bay.tradeoff': 'Ocupa espaço de carga.',
  'upgrade.range_extender.name': 'Extensor de alcance',
  'upgrade.range_extender.description':
    'Salto só de ida para Delta Pavonis, além da rede de buracos de minhoca.',
  'upgrade.range_extender.tradeoff': 'Uso único. Não há volta.',
  'upgrades.panel.close': 'Fechar o painel de melhorias',
  'upgrades.panel.title': 'Melhorias da nave - {system}',
  'upgrades.panel.credits': 'Créditos: ',
  'upgrades.panel.available': 'Melhorias disponíveis',
  'upgrades.panel.allInstalled': 'Todas as melhorias estão instaladas',
  'upgrades.panel.installed': 'Melhorias instaladas',
  'upgrades.panel.noneInstalled': 'Nenhuma melhoria instalada',
  'upgrades.panel.back': 'Voltar à estação',
  'upgrades.panel.effects': 'Efeitos:',
  'upgrades.panel.tradeoff': 'Contrapartida:',
  'upgrades.panel.purchase': 'Comprar',
  'upgrades.panel.currentCredits': 'Créditos atuais:',
  'upgrades.panel.cost': 'Custo:',
  'upgrades.panel.afterPurchase': 'Após a compra:',
  'upgrades.panel.permanent':
    '⚠ As melhorias são permanentes e não podem ser removidas',
  'upgrades.panel.confirm': 'Confirmar compra',
};
export default PT_BR;
