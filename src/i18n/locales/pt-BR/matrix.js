/** @fileoverview Brazilian Portuguese messages for the code viewer. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'matrix.open': 'Entrar na Matrix',
  'matrix.back': 'Voltar ao jogo',
  'matrix.up': 'Subir',
  'matrix.loading': 'Carregando o código…',
  'matrix.failed':
    'Não foi possível baixar o visualizador de código. Verifique sua conexão, volte ao jogo e abra-o de novo. Se isso também falhar, recarregue a página: seu jogo está salvo.',
  'matrix.trail.label': 'Onde você está',
  'matrix.trail.top': 'Código',
  'matrix.trail.source': 'Fonte',
  'matrix.region.encounters.name': 'Encontros',
  'matrix.region.people.name': 'Pessoas e histórias',
  'matrix.region.travel.name': 'Mapa estelar e viagens',
  'matrix.region.trade.name': 'Comércio e nave',
  'matrix.region.language.name': 'Idioma e som',
  'matrix.region.state.name': 'Estado do jogo e jogos salvos',
  'matrix.region.rules.name': 'Regras e ferramentas',
  'matrix.region.screens.name': 'Telas e controles',
  'matrix.top.heading': 'O código deste jogo',
  'matrix.top.intro':
    'Este é o código por trás do jogo que você está jogando. Cada estrela é um arquivo e, quanto mais longo o arquivo, maior a estrela. Escolha uma região para ver seus arquivos e depois um arquivo para ver o que ele faz, do que depende e como ele é testado. Bem ou mal.',
  'matrix.top.beams':
    'Os feixes não são buracos de minhoca. Eles mostram quais regiões dependem umas das outras e, quanto mais grosso o feixe, mais ligações há entre os arquivos delas.',
  'matrix.top.source':
    'Estes números são do próprio projeto, então você não precisa confiar neles às cegas. Foram medidos quando esta versão foi compilada. Execute “make cover” em uma cópia do código e confira por sua conta a cobertura e os resultados dos testes.',
  'matrix.figures': 'Números',
  'matrix.figure.files': 'Arquivos de código',
  'matrix.figure.testFiles': 'Arquivos de teste',
  'matrix.figure.coverage': 'Cobertura de instruções',
  'matrix.figure.decisions': 'Decisões de projeto registradas',
  'matrix.figure.untested': 'Arquivos que nenhum teste importa diretamente',
  'matrix.figure.untestedNote':
    'Isso não quer dizer que não sejam testados. Muitos são testados por meio dos arquivos que os usam.',
  'matrix.figure.lines': 'Linhas',
  'matrix.figure.notMeasured': 'Não medido',
  'matrix.figure.notMeasuredBuild': 'Não medido nesta compilação',
  'matrix.figure.unmeasured':
    '{count, plural, one {# arquivo não foi medido e não é contado.} other {# arquivos não foram medidos e não são contados.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# linha} other {# linhas}}',
  'matrix.fileCount': '{count, plural, one {# arquivo} other {# arquivos}}',
  'matrix.linkCount': '{count, plural, one {# ligação} other {# ligações}}',
  'matrix.weak.leastCovered': 'Arquivos com menos cobertura',
  'matrix.weak.notMeasured':
    'A cobertura não foi medida nesta compilação, então não há nada honesto para mostrar aqui.',
  'matrix.weak.largest': 'Maiores arquivos',
  'matrix.regions': 'Regiões',
  'matrix.decisions': 'Decisões de projeto',
  'matrix.issues': 'Problemas conhecidos',
  'matrix.issues.backlog': 'Lista principal de pendências',
  'matrix.issues.reviews': 'Achados deixados pelas revisões de código',
  'matrix.issues.reviewsNote':
    'Ninguém verificou estes itens. Alguns podem estar errados, e outros, desatualizados.',
  'matrix.region.files': 'Arquivos',
  'matrix.region.links': 'Regiões ligadas',
  'matrix.region.noLinks': 'Nenhuma outra região.',
  'matrix.file.uses': 'Usa',
  'matrix.file.usedBy': 'Usado por',
  'matrix.file.noLinks': 'Nenhum arquivo deste mapa.',
  'matrix.file.tests': 'Testes que o importam',
  'matrix.file.noTests':
    'Nenhum teste importa este arquivo diretamente. Isso não quer dizer que ele não seja testado, porque os testes ainda podem alcançá-lo por meio dos arquivos que o usam.',
  'matrix.region.encounters.about':
    'Piratas, inspeções da alfândega, panes e pedidos de socorro. Este código decide quando acontecem, o que você pode fazer e quanto isso custa.',
  'matrix.region.people.about':
    'As pessoas que você conhece, o que elas dizem e oferecem, e os trabalhos que você aceita. As histórias que atravessam o jogo também estão aqui.',
  'matrix.region.travel.about':
    'As estrelas, os buracos de minhoca entre elas, o mapa 3D e o que acontece quando você salta.',
  'matrix.region.trade.about':
    'Compra, venda, carga e aquela dívida que você está tentando quitar. Sua nave também está aqui: combustível, reparos e melhorias.',
  'matrix.region.language.about':
    'É assim que o jogo fala inglês, francês, alemão, espanhol, português, indonésio, chinês, japonês e russo. Daqui também saem todos os sons.',
  'matrix.region.state.about':
    'Tudo o que o jogo lembra sobre você, junto com o código que salva, carrega e repara esses dados quando algo dá errado.',
  'matrix.region.rules.about':
    'Pequenas ferramentas e regras em que o resto do jogo se apoia, como o calendário e a aleatoriedade que pode ser repetida com exatidão.',
  'matrix.region.screens.about':
    'A tela de título, os painéis e os botões, junto com o código que decide qual tela você deveria estar vendo.',
  'matrix.source.open': 'Ler o código-fonte',
  'matrix.source.loading': 'Carregando o arquivo…',
  'matrix.source.failed':
    'Não foi possível baixar este arquivo. Verifique sua conexão, suba um nível e abra-o de novo. Se isso também falhar, recarregue a página: seu jogo está salvo.',
  'matrix.source.width': 'Largura do código-fonte',
  'matrix.sphere.failed':
    'Não é possível desenhar a visão 3D neste navegador. Tudo o que há nela também está aqui em texto.',
};
export default PT_BR;
