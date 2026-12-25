/* aulape v7.5 — simulador de formatacao Windows e Linux.
   Desenho proprio, sem copiar tela/logo de Microsoft ou distribuicoes.
   Nada aqui mexe no aparelho do aluno: e treino. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var tela = $('fmt-tela'), opcoes = $('fmt-opcoes'), progresso = $('fmt-progresso');
  if (!tela || !opcoes) return;

  var estado = {
    sistema: null,      /* windows | linux */
    tipo: null,         /* limpa | manter */
    backup: false,
    particaoApagada: false,
    desafio: false,
    cenario: null,
    pontos: 0, erros: 0
  };

  function mostrar(html) { tela.innerHTML = html; }
  function botoes(lista) {
    opcoes.innerHTML = '';
    lista.forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = b.classe || 'btn2';
      btn.textContent = b.texto;
      btn.addEventListener('click', b.acao);
      opcoes.appendChild(btn);
    });
  }
  function passo(n, total) {
    if (progresso) progresso.textContent = 'Etapa ' + n + ' de ' + total +
      (estado.desafio ? ' · desafio: ' + estado.pontos + ' acerto(s), ' + estado.erros + ' erro(s)' : '');
  }
  function pontuar(certo, feedbackOk, feedbackErr, proximo) {
    if (estado.desafio) { if (certo) estado.pontos++; else estado.erros++; }
    mostrar('<div class="pc-feedback ' + (certo ? 'ok' : 'err') + '">' +
      (certo ? '✅ ' + feedbackOk : '⚠️ ' + feedbackErr) + '</div>');
    botoes([{ texto: 'Continuar →', classe: 'btn', acao: proximo }]);
  }

  /* ---------- fluxo ---------- */
  function inicio(desafio) {
    estado = { sistema: null, tipo: null, backup: false, particaoApagada: false,
               desafio: !!desafio, cenario: null, pontos: 0, erros: 0 };
    if (desafio) {
      var cenarios = [
        { texto: 'O PC vai ser VENDIDO para um desconhecido. Formate do jeito certo.',
          tipoCerto: 'limpa',
          porque: 'Para vender, instalação limpa apagando tudo: seus arquivos e contas não podem ir junto.' },
        { texto: 'O sistema está com problema, mas você quer MANTER seus arquivos pessoais.',
          tipoCerto: 'manter',
          porque: 'Manter arquivos preserva documentos e fotos (ainda assim, backup antes, sempre).' }
      ];
      estado.cenario = cenarios[Math.floor(Math.random() * cenarios.length)];
    }
    passo(1, 9);
    mostrar(
      '<div class="fmt-monitor"><div class="fmt-tela-pc">' +
      '<p><strong>💻 PC ligando…</strong></p>' +
      '<p>O computador está lento, travando e com programas estranhos abrindo sozinhos. ' +
      'Você decidiu formatar e instalar o sistema do zero, do jeito certo.</p>' +
      (estado.cenario ? '<p><strong>🏆 Cenário do desafio:</strong> ' + estado.cenario.texto + '</p>' : '') +
      '<p><strong>⚠️ Antes de tudo:</strong> formatar de verdade apaga dados. ' +
      'Este simulador não mexe no seu aparelho — é só treino.</p></div></div>');
    botoes([
      { texto: '1) Fazer backup primeiro', classe: 'btn', acao: telaBackup },
      { texto: 'Pular o backup e formatar direto', acao: function () {
          pontuar(false, '', 'Sem backup, foto, documento e trabalho podem sumir para sempre. ' +
            'O passo certo é copiar tudo para pendrive, HD externo ou nuvem antes.',
            telaBackup);
        } }
    ]);
  }

  function telaBackup() {
    passo(2, 9);
    mostrar('<h3>Checklist de backup</h3>' +
      '<div class="pr-check">' +
      '<label><input type="checkbox" class="fmt-check"> Documentos, fotos e vídeos copiados</label>' +
      '<label><input type="checkbox" class="fmt-check"> Senhas e contas anotadas (navegador, e-mail, banco)</label>' +
      '<label><input type="checkbox" class="fmt-check"> Chave/licença do Windows anotada, se houver</label>' +
      '<label><input type="checkbox" class="fmt-check"> Pendrive bootável criado com ISO oficial</label>' +
      '</div>' +
      '<p>ISO só do site oficial: Microsoft para Windows, Ubuntu ou Linux Mint para Linux. ' +
      'Nunca use ISO de site pirata ou "modificada" — é assim que vírus entra antes mesmo de ligar.</p>');
    botoes([{ texto: 'Backup feito, ligar o PC →', classe: 'btn', acao: function () {
      var marcados = document.querySelectorAll('.fmt-check:checked').length;
      estado.backup = marcados === 4;
      if (!estado.backup) {
        pontuar(false, '', 'Você marcou ' + marcados + ' de 4 itens. No PC real, confira todos antes de seguir.',
          telaBios);
      } else {
        if (estado.desafio) estado.pontos++;
        telaBios();
      }
    } }]);
  }

  function telaBios() {
    passo(3, 9);
    mostrar('<div class="fmt-monitor"><div class="fmt-bios">' +
      '<p><strong>BIOS / UEFI — tela de configuração (simulada)</strong></p>' +
      '<p>Você apertou a tecla de boot (geralmente F12, F8, Esc ou Del, depende da placa-mãe) ' +
      'logo ao ligar. BIOS é o sistema antigo; UEFI é o moderno, com mouse e boot seguro. ' +
      'Disco em <strong>GPT</strong> combina com UEFI; <strong>MBR</strong> é o formato antigo, do tempo da BIOS.</p>' +
      '<p>Ordem de boot — escolha de onde o PC deve iniciar:</p>' +
      '<ul class="lista"><li>1. SSD interno (sistema atual com problema)</li>' +
      '<li>2. Pendrive USB (instalador)</li><li>3. Rede</li></ul></div></div>');
    botoes([
      { texto: 'Iniciar pelo SSD interno', acao: function () {
          pontuar(false, '', 'Assim ele entra no sistema velho de novo. Para formatar, o boot precisa ser pelo pendrive do instalador.',
            telaBios);
        } },
      { texto: 'Iniciar pelo pendrive USB', classe: 'btn', acao: function () {
          if (estado.desafio) estado.pontos++;
          telaSistema();
        } }
    ]);
  }

  function telaSistema() {
    passo(4, 9);
    mostrar('<h3>Qual sistema instalar?</h3>' +
      '<p>Os dois são legítimos; a escolha depende do uso e da licença:</p>' +
      '<ul class="lista">' +
      '<li><strong>Windows (10/11):</strong> mais compatível com programas e jogos; precisa de licença válida.</li>' +
      '<li><strong>Linux (Ubuntu/Mint):</strong> gratuito, leve e ótimo para PC mais fraco, estudos e internet.</li></ul>' +
      '<p><strong>Dual boot</strong> (os dois no mesmo PC) é opção avançada: instale o Windows primeiro e o Linux depois, ' +
      'com partição separada para cada um. Erro aqui pode impedir os dois de ligar — treine bem antes.</p>');
    botoes([
      { texto: '🪟 Instalar Windows', classe: 'btn', acao: function () { estado.sistema = 'windows'; telaIdioma(); } },
      { texto: '🐧 Instalar Linux', classe: 'btn', acao: function () { estado.sistema = 'linux'; telaIdioma(); } }
    ]);
  }

  function telaIdioma() {
    passo(5, 9);
    var nome = estado.sistema === 'windows' ? 'Instalador do Windows (simulado)' : 'Instalador do Linux (simulado)';
    mostrar('<div class="fmt-monitor"><div class="fmt-instalador">' +
      '<p><strong>' + nome + '</strong></p>' +
      '<p>Idioma: <strong>Português (Brasil)</strong><br>' +
      'Teclado: <strong>Português ABNT2</strong> (o que tem Ç)</p>' +
      '<p>Teclado errado faz acento e Ç saírem trocados — confira antes de avançar.</p></div></div>');
    botoes([
      { texto: 'Avançar →', classe: 'btn', acao: telaTipo },
      { texto: 'Usar teclado Inglês (US)', acao: function () {
          pontuar(false, '', 'Com teclado US, o Ç e os acentos ficam trocados. No Brasil, o certo costuma ser ABNT2.',
            telaTipo);
        } }
    ]);
  }

  function telaTipo() {
    passo(6, 9);
    mostrar('<h3>Tipo de instalação</h3>' +
      '<ul class="lista">' +
      '<li><strong>Instalação limpa:</strong> apaga o disco do sistema e instala do zero. ' +
      'Resolve problema de verdade e é o certo para vender o PC. Perde programas e arquivos daquela partição.</li>' +
      '<li><strong>Manter arquivos:</strong> reinstala o sistema preservando documentos e fotos. ' +
      'Programas geralmente precisam ser reinstalados, e problema grave pode continuar.</li></ul>' +
      '<p>⚠️ Nos dois casos: backup antes. "Manter" não é garantia.</p>');
    function escolher(tipo) {
      estado.tipo = tipo;
      if (estado.cenario) {
        var certo = tipo === estado.cenario.tipoCerto;
        pontuar(certo, estado.cenario.porque,
          'Para este cenário, o certo era "' + (estado.cenario.tipoCerto === 'limpa' ? 'instalação limpa' : 'manter arquivos') +
          '". ' + estado.cenario.porque, telaParticoes);
      } else {
        telaParticoes();
      }
    }
    botoes([
      { texto: 'Instalação limpa (apaga tudo)', classe: 'btn', acao: function () { escolher('limpa'); } },
      { texto: 'Manter meus arquivos', acao: function () { escolher('manter'); } }
    ]);
  }

  function telaParticoes() {
    passo(7, 9);
    var limpa = estado.tipo === 'limpa';
    mostrar('<h3>Onde instalar? (tela de partições simulada)</h3>' +
      '<div class="pr-rolagem"><table class="pr-tab"><thead><tr><th>Disco / partição</th><th>Tamanho</th><th>Uso</th></tr></thead><tbody>' +
      '<tr id="fmt-linha-sistema"><td>Disco 0 · Partição 1 (Sistema ' + (estado.sistema === 'windows' ? 'C:' : '/') + ')</td><td>200 GB</td><td>' +
        (estado.particaoApagada ? '<strong>Espaço não alocado</strong>' : 'Sistema atual') + '</td></tr>' +
      '<tr><td>Disco 0 · Partição 2 (Dados D:)</td><td>276 GB</td><td>Arquivos pessoais</td></tr>' +
      '<tr><td>Disco 1 · Pendrive USB</td><td>16 GB</td><td>Instalador — não mexa</td></tr>' +
      '</tbody></table></div>' +
      '<p>' + (limpa
        ? 'Na instalação limpa, o caminho comum é excluir a partição do sistema e instalar no espaço não alocado — o instalador cria as partições certas (EFI, sistema e recuperação).'
        : 'Mantendo arquivos, selecione a partição do sistema atual sem excluir nada.') + '</p>' +
      '<p>⚠️ Excluir a partição errada apaga os dados dela. Confira tamanho e nome duas vezes.</p>');
    var lista = [];
    if (limpa && !estado.particaoApagada) {
      lista.push({ texto: 'Excluir partição do sistema (200 GB)', acao: function () {
        estado.particaoApagada = true; telaParticoes();
      } });
      lista.push({ texto: 'Excluir partição de Dados (276 GB)', acao: function () {
        pontuar(false, '', 'Essa é a partição dos arquivos pessoais! Excluir aqui apaga fotos e documentos. ' +
          'A partição do sistema é a de 200 GB.', telaParticoes);
      } });
      lista.push({ texto: 'Excluir o pendrive USB', acao: function () {
        pontuar(false, '', 'O pendrive é o instalador. Se apagar ele, a instalação para no meio.', telaParticoes);
      } });
    }
    lista.push({ texto: estado.particaoApagada ? 'Instalar no espaço não alocado →' : 'Instalar na partição do sistema →',
      classe: 'btn', acao: function () {
        if (limpa && !estado.particaoApagada) {
          pontuar(false, '', 'Na instalação limpa, exclua antes a partição do sistema para instalar do zero no espaço não alocado.',
            telaParticoes);
          return;
        }
        if (estado.desafio) estado.pontos++;
        telaProgresso();
      } });
    botoes(lista);
  }

  function telaProgresso() {
    passo(8, 9);
    var etapas = estado.sistema === 'windows'
      ? ['Copiando arquivos do Windows', 'Preparando arquivos para instalação',
         'Instalando recursos', 'Instalando atualizações', 'Reiniciando o PC']
      : ['Copiando arquivos do sistema', 'Instalando o sistema',
         'Configurando hardware', 'Instalando atualizações', 'Reiniciando o PC'];
    mostrar('<div class="fmt-monitor"><div class="fmt-instalador">' +
      '<p><strong>Instalando… não desligue o PC</strong></p>' +
      '<div class="fmt-barra"><div class="fmt-barra-fill" id="fmt-fill" style="width:0%"></div></div>' +
      '<p id="fmt-etapa">Começando…</p></div></div>');
    botoes([]);
    etapas.forEach(function (etapa, i) {
      setTimeout(function () {
        var fill = $('fmt-fill'), rot = $('fmt-etapa');
        if (fill) fill.style.width = Math.round((i + 1) / etapas.length * 100) + '%';
        if (rot) rot.textContent = etapa + '… ' + Math.round((i + 1) / etapas.length * 100) + '%';
        if (i === etapas.length - 1) setTimeout(telaPrimeiraConfig, 700);
      }, 650 * (i + 1));
    });
  }

  function telaPrimeiraConfig() {
    passo(9, 9);
    var win = estado.sistema === 'windows';
    mostrar('<h3>Primeira configuração</h3>' +
      '<ul class="lista">' +
      '<li>Região e idioma: Brasil / Português</li>' +
      '<li>Rede: conectar no Wi-Fi para baixar atualizações e drivers</li>' +
      '<li>' + (win
        ? 'Conta: pode usar conta Microsoft ou conta local. Neste simulador, nenhum dado real é pedido.'
        : 'Usuário local: nome e senha só seus, guardados no PC. Neste simulador, nenhum dado real é pedido.') + '</li>' +
      '<li>Privacidade: revise as opções e desligue o que não quiser compartilhar</li></ul>' +
      '<p>Erro comum aqui: <strong>sem rede</strong> costuma ser driver de rede faltando — baixe do site oficial ' +
      'do fabricante da placa-mãe/notebook em outro aparelho e instale por pendrive.</p>');
    botoes([{ texto: 'Concluir e abrir a área de trabalho →', classe: 'btn', acao: telaFinal }]);
  }

  function telaFinal() {
    var win = estado.sistema === 'windows';
    var nome = win ? 'Windows' : 'Linux';
    mostrar('<div class="fmt-monitor"><div class="fmt-desktop">' +
      '<p><strong>🖥️ Área de trabalho do ' + nome + ' (simulada)</strong></p>' +
      '<p>Instalação concluída! ' + (estado.tipo === 'manter'
        ? 'Seus arquivos foram mantidos; programas precisam ser reinstalados.'
        : 'Sistema limpo, do zero.') + '</p></div></div>' +
      '<h3>Próximos passos de verdade</h3><ul class="lista">' +
      (win
        ? '<li>Windows Update até não sobrar atualização</li>' +
          '<li>Drivers do site oficial do fabricante (placa-mãe, vídeo, rede)</li>' +
          '<li>Antivírus ativo (o do próprio Windows já protege) e navegador atualizado</li>' +
          '<li>Restaurar o backup e reinstalar só os programas que usa</li>'
        : '<li>Atualizar o sistema pelo gerenciador de atualizações</li>' +
          '<li>Instalar programas pela loja de aplicativos oficial da distribuição</li>' +
          '<li>Restaurar o backup dos arquivos</li>' +
          '<li>Ativar o firewall e manter o sistema atualizado</li>') +
      '</ul>' +
      '<h3>Erros comuns e o que conferir</h3><ul class="lista">' +
      '<li><strong>Disco não aparece no instalador:</strong> pode faltar driver da controladora (comum em notebook novo) — baixe do fabricante e carregue na tela de partições; confira também UEFI/GPT.</li>' +
      '<li><strong>Tela azul depois de instalar:</strong> geralmente driver errado ou memória com defeito — atualize drivers oficiais e teste a RAM.</li>' +
      '<li><strong>Sem rede:</strong> driver de rede — instale o oficial do fabricante.</li></ul>' +
      (estado.desafio
        ? '<p class="pc-progresso">🏆 Desafio: ' + estado.pontos + ' acerto(s) e ' + estado.erros + ' erro(s). ' +
          (estado.erros === 0 ? 'Formatação perfeita!' : 'Refaça para zerar os erros.') + '</p>'
        : ''));
    botoes([
      { texto: '↺ Formatar de novo (treino livre)', classe: 'btn', acao: function () { inicio(false); } },
      { texto: '🏆 Desafio: cenário sorteado', acao: function () { inicio(true); } }
    ]);
  }

  var btnLivre = $('fmt-iniciar'), btnDesafio = $('fmt-desafio');
  if (btnLivre) btnLivre.addEventListener('click', function () { inicio(false); });
  if (btnDesafio) btnDesafio.addEventListener('click', function () { inicio(true); });
  inicio(false);
})();
