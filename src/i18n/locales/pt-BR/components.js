/** @fileoverview Brazilian Portuguese messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'components.customSelect.placeholder': '-- Selecione --',
  'components.customSelect.filter': 'Filtrar',
  'components.customSelect.noMatches': 'Nenhum resultado',
  'components.languageSelect.label': 'Idioma',
  'components.languageSelect.failed':
    'Não foi possível carregar o idioma {language}. Verifique sua conexão e tente de novo. Se continuar falhando, recarregue a página.',
  'components.captainName.label': 'Nome de comandante',
  'components.captainName.hint':
    'Opcional, até {max, plural, one {# caractere} other {# caracteres}}. Deixe em branco para que chamem você de “Comandante”.',
  'components.captainName.tooLong':
    'Esse nome tem {count, plural, one {# caractere} other {# caracteres}}. Use no máximo {max, number}.',
  'components.captainName.invalid':
    'Esse nome contém caracteres ocultos ou de controle. Digite-o de novo ou escolha outro.',
  'components.captainName.save': 'Salvar nome',
  'components.captainName.saved': 'Nome salvo.',
  'components.captainForm.label': 'Que forma de tratamento você prefere?',
  'components.captainForm.neutral': 'Neutro',
  'components.captainForm.masculine': 'No masculino (obrigado)',
  'components.captainForm.feminine': 'No feminino (obrigada)',
  'components.captainForm.hint':
    'Isto afeta apenas a forma como o jogo se refere a você. Você pode mudar quando quiser.',
  'components.errorBoundary.heading': 'Algo deu errado',
  'components.errorBoundary.message':
    'Ocorreu um erro no aplicativo. Tente recarregar a página para recuperá-lo.',
  'components.errorBoundary.errorLabel': 'Erro: ',
  'components.errorBoundary.componentStack': 'Pilha de componentes',
  'components.errorBoundary.close': 'Fechar',
  'components.errorBoundary.closeMessage':
    'Não foi possível exibir esta janela. Feche-a para continuar jogando.',
  'components.errorBoundary.mapMessage':
    'Não foi possível exibir o mapa estelar. Ele precisa do WebGL 2. Recarregue o jogo para tentar de novo. Se não resolver, atualize o navegador ou ative a aceleração de hardware nas configurações dele. Você também pode fechar esta mensagem e jogar sem o mapa.',
  'components.errorBoundary.reload': 'Recarregar o aplicativo',
  'components.modal.close': 'Fechar a janela',
  'components.confirmModal.title': 'Confirmar',
  'components.notification.dismiss': 'Dispensar a notificação',
};
export default PT_BR;
