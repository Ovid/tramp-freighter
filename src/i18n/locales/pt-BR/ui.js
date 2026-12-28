/** @fileoverview Brazilian Portuguese messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': 'Uma nave velha, uma dívida enorme e um céu a atravessar',
  'view.orbit': 'Mapa estelar',
  'view.station': 'Estação',
  'view.encounter': 'Encontro',
  'view.shipLost': 'Nave perdida',
  'view.pavonisRun': 'Salto para Pavonis',
  'view.epilogue': 'Epílogo',
  'title.continueGame': 'Continuar jogo',
  'title.newGame': 'Novo jogo',
  'title.version': 'v{version}',
  'title.loadError':
    'Não foi possível carregar seu jogo salvo. Se você começar um novo jogo, ele será substituído.',
  'title.loadError.corrupted':
    'O arquivo do jogo salvo está danificado e não pode ser lido.',
  'title.loadError.incompatible':
    'Ele foi salvo por uma versão do jogo que esta não consegue ler.',
  'title.loadError.invalid':
    'Ele contém dados que esta versão do jogo não aceita.',
  'title.loadError.unreadable': 'Algo deu errado ao carregá-lo.',
  'title.loadError.copyKept':
    'Uma cópia do jogo salvo que não pôde ser carregado foi guardada. ',
  'title.loadError.download': 'Baixar o jogo salvo',
  'title.rejectedSave.discard': 'Descartar a cópia',
  'title.rejectedSave.confirmDiscard':
    'A cópia será apagada para sempre. Baixe-a antes se achar que pode precisar dela.',
  'title.rejectedSave.discardConfirm': 'Descartar',
  'title.loadRepair.heading':
    'Seu jogo salvo tinha dados danificados, que foram reparados ao carregar.',
  'title.loadRepair.credits':
    'Não foi possível ler seus créditos, e eles foram zerados.',
  'title.loadRepair.stats':
    'Não foi possível ler algumas estatísticas gerais, e elas foram zeradas.',
  'title.loadRepair.quirks':
    'Uma peculiaridade da nave que esta versão do jogo não conhece foi removida.',
  'title.loadRepair.upgrades':
    'Uma melhoria que esta versão do jogo não conhece foi removida.',
  'title.confirmNewGame.title': 'Começar novo jogo',
  'title.confirmNewGame.message':
    'Começar um novo jogo vai substituir o jogo salvo atual. Continuar?',
  'title.shipNaming.story':
    'Você transporta carga há anos{captainForm, select, masculine { e está cansado} feminine { e está cansada} other {, e o cansaço pesa}}. Tudo o que você quer é juntar créditos suficientes para se aposentar em algum lugar tranquilo. Mas sua nave é velha, e você deve {debt} a Marcus Cole, com os juros correndo.',
  'title.shipNaming.inputLabel': 'Nome da sua nave',
  'title.shipNaming.hint':
    'Opcional, até {max, plural, one {# caractere} other {# caracteres}}. Se deixar em branco, ela vai se chamar {name}.',
  'gameMode.label': 'Modo',
  'gameMode.normal': 'Normal',
  'gameMode.normal.hint':
    'Se você perder a nave, será feito um resgate, mas o preço é alto.',
  'gameMode.hard': 'Difícil',
  'gameMode.hard.hint':
    'Se você perder a nave, você morre. O jogo salvo é apagado.',
  'title.shipNaming.confirm': 'Confirmar',
  'common.ok': 'OK',
  'common.cancel': 'Cancelar',
  'common.captain': 'Comandante',
  'nav.distance': '{distance, number, ::.0}\u00a0{unit}',
  'nav.distanceLy': '{distance, number, ::.0}\u00a0AL',
  'nav.lightYears': 'anos-luz',
  'nav.lightYearsAbbr': 'AL',
  'nav.connection.summary':
    '{distance, number, ::.0}\u00a0AL • {fuel} de combustível • {days}',
  'nav.connection.details':
    '{distance, number, ::.0} anos-luz, {fuel} de combustível, {days}',
  'common.percent': '{value, number}%',
  'common.credits': '₡{amount, number}',
  'common.creditRange': 'de ₡{min, number} a ₡{max, number}',
  'common.days': '{count, plural, one {# dia} other {# dias}}',
  'cargo.salvaged': 'Carga recuperada',
  'cargo.unknownOrigin': 'Origem desconhecida',
  'danger.distress.description':
    'Uma nave civil está transmitindo um pedido de socorro. Os motores dela falharam e a tripulação precisa de ajuda.',
  'danger.combat.fleeFailed':
    'As manobras evasivas falharam. Os piratas acertaram o seu casco.',
};
export default PT_BR;
