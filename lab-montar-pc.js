/* aulape v7.5 — laboratorio montar e desmontar PC (desenho proprio em SVG).
   Tocar na peca e no lugar certo; funciona no celular.
   Progresso fica so no aparelho. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }

  var PECAS = [
    { id: 'placa-mae', nome: 'Placa-mãe', icone: '▦',
      funcao: 'A base que liga tudo: processador, memória, SSD e placa de vídeo encaixam nela.',
      passo: 'Primeiro a placa-mãe, parafusada no fundo do gabinete (sobre os espaçadores).',
      erro: 'A placa-mãe vai no fundo do gabinete, ocupando a maior área. Sem ela, nada encaixa.',
      x: 40, y: 40, w: 400, h: 330, cor: '#0B4F4A', texto: '#FFF8EC' },
    { id: 'processador', nome: 'Processador (CPU)', icone: '⬛',
      funcao: 'O cérebro do PC: executa as instruções dos programas.',
      passo: 'O processador encaixa no soquete quadrado da placa-mãe, sem forçar — ele só entra de um jeito.',
      erro: 'O processador vai no soquete quadrado da placa-mãe. Confira o soquete: processador e placa-mãe precisam ser compatíveis.',
      x: 110, y: 90, w: 90, h: 90, cor: '#E9B44C', texto: '#173A36' },
    { id: 'cooler', nome: 'Cooler', icone: '✳',
      funcao: 'Esfria o processador com dissipador e ventoinha; sem ele, o PC desliga por calor.',
      passo: 'O cooler vai por cima do processador, com pasta térmica entre os dois.',
      erro: 'O cooler fica exatamente sobre o processador, para tirar o calor dele.',
      x: 100, y: 80, w: 110, h: 110, cor: '#7FB3AC', texto: '#05201C' },
    { id: 'ram', nome: 'Memória RAM', icone: '▭',
      funcao: 'Memória rápida e temporária: guarda o que está em uso e apaga ao desligar.',
      passo: 'A RAM encaixa no slot comprido ao lado do processador, até as travinhas clicarem.',
      erro: 'RAM vai no slot comprido ao lado do processador. Atenção: DDR4 e DDR5 não encaixam um no lugar do outro.',
      x: 250, y: 80, w: 26, h: 150, cor: '#E4572E', texto: '#FFF8EC' },
    { id: 'ssd', nome: 'SSD', icone: '▬',
      funcao: 'Guarda arquivos e o sistema mesmo desligado; é bem mais rápido que HD antigo.',
      passo: 'O SSD (formato M.2, fininho) parafusa no slot próprio da placa-mãe.',
      erro: 'O SSD M.2 vai no slot fininho da placa-mãe, perto do processador, com um parafusinho na ponta.',
      x: 120, y: 250, w: 150, h: 30, cor: '#4C625E', texto: '#FFF8EC' },
    { id: 'gpu', nome: 'Placa de vídeo (GPU)', icone: '▤',
      funcao: 'Cuida da imagem e dos gráficos; importante para jogos e edição.',
      passo: 'A placa de vídeo encaixa no slot comprido PCIe da placa-mãe e parafusa no fundo do gabinete.',
      erro: 'A placa de vídeo vai no slot PCIe comprido, na parte de baixo da placa-mãe.',
      x: 70, y: 310, w: 300, h: 44, cor: '#B93A17', texto: '#FFF8EC' },
    { id: 'fonte', nome: 'Fonte', icone: '⚡',
      funcao: 'Transforma a energia da tomada e alimenta todas as peças.',
      passo: 'A fonte parafusa no compartimento próprio, geralmente embaixo (ou em cima, em gabinetes antigos).',
      erro: 'A fonte vai no compartimento dela no gabinete. Escolha potência suficiente para o conjunto, com folga.',
      x: 470, y: 280, w: 140, h: 90, cor: '#173A36', texto: '#FFF8EC' },
    { id: 'cabos', nome: 'Cabos de energia e dados', icone: '〰',
      funcao: 'Levam energia da fonte para placa-mãe, processador e placa de vídeo, e ligam botões e USB do gabinete.',
      passo: 'Por último, os cabos: 24 pinos na placa-mãe, cabo do processador, da placa de vídeo e os fiozinhos do painel frontal.',
      erro: 'Cabos ligam a fonte às peças. Conector tem formato próprio: se não entra suave, está no lugar errado — nunca force.',
      x: 450, y: 90, w: 160, h: 60, cor: '#8a6d1f', texto: '#FFF8EC' }
  ];
  var porId = {};
  PECAS.forEach(function (p) { porId[p.id] = p; });

  var modo = 'montar'; /* montar | desmontar | desafio | diagnostico */
  var defeito = null, defeitoResolvido = false;
  var DEFEITOS = [
    { peca: 'ram', sintoma: 'o PC liga, as ventoinhas giram, mas não dá vídeo e apita.',
      explicacao: 'Era a memória RAM mal encaixada: um clipe não tinha travado. Reencaixou até clicar dos dois lados e o vídeo voltou.' },
    { peca: 'cabos', sintoma: 'apertou o botão de ligar e nada acontece, nem ventoinha.',
      explicacao: 'Era o cabo de 24 pinos solto na placa-mãe (e confira também o de 8 pinos da CPU). Sem energia na placa, nada liga.' },
    { peca: 'ssd', sintoma: 'o PC liga e entra na BIOS, mas diz que não encontrou sistema para iniciar.',
      explicacao: 'Era o SSD sem reconhecer: estava mal parafusado no slot M.2. Reencaixou e o boot encontrou o sistema.' },
    { peca: 'gpu', sintoma: 'o PC liga, mas o monitor fica sem sinal; o cabo do monitor está na placa de vídeo.',
      explicacao: 'Era a placa de vídeo mal encaixada no slot PCIe e sem o cabo de energia firme. Reencaixou, parafusou e o vídeo voltou.' },
    { peca: 'cooler', sintoma: 'o PC liga, funciona por um minuto e desliga sozinho.',
      explicacao: 'Era o cooler solto sobre o processador: sem contato, a CPU esquenta e desliga para se proteger. Refixou com pasta térmica nova.' }
  ];
  var instaladas = {}; /* id -> true */
  var selecionada = null;
  var erros = 0, acertosDesafio = 0;
  var palco = $('pc-palco'), listaPecas = $('pc-pecas'),
      feedback = $('pc-feedback'), instrucao = $('pc-instrucao'),
      progresso = $('pc-progresso');

  function ordem() {
    var ids = PECAS.map(function (p) { return p.id; });
    return modo === 'desmontar' ? ids.reverse() : ids;
  }
  function proximaEsperada() {
    var o = ordem();
    for (var i = 0; i < o.length; i++) {
      var feita = modo === 'desmontar' ? !instaladas[o[i]] : !!instaladas[o[i]];
      if (!feita) return o[i];
    }
    return null;
  }
  function dizer(texto, tipo) {
    feedback.className = 'pc-feedback' + (tipo ? ' ' + tipo : '');
    feedback.innerHTML = texto;
  }
  function salvar() {
    try {
      localStorage.setItem('aulape-lab-pc', JSON.stringify({ modo: modo, instaladas: instaladas }));
    } catch (e) {}
  }

  function desenhar() {
    var tem = function (id) { return !!instaladas[id]; };
    var svg = '<svg viewBox="0 0 640 420" role="img" aria-label="Gabinete de computador aberto, com placa-mãe, slots, portas e os lugares das peças">' +
      '<rect x="15" y="15" width="610" height="390" rx="18" fill="none" stroke="currentColor" stroke-width="3" opacity="0.5"/>' +
      '<text x="30" y="405" font-size="15" fill="currentColor" opacity="0.7">Gabinete aberto (vista lateral) — desenho de estudo da aulape</text>';
    /* placa-mae instalada: fundo + trilhas + portas */
    if (tem('placa-mae')) {
      svg += '<rect x="40" y="40" width="400" height="330" rx="10" fill="#0B4F4A"/>' +
        '<g stroke="#8FE3C8" stroke-width="1.4" opacity="0.45">' +
        '<path d="M60 220 H420 M60 260 H300 M300 60 V360 M360 60 V300" fill="none"/></g>' +
        /* parafusos */
        [[55,55],[425,55],[55,355],[425,355],[240,55],[240,355]].map(function (c) {
          return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="6" fill="#C9CDD2" stroke="#5b636b"/>' +
            '<path d="M' + (c[0]-4) + ' ' + c[1] + ' H' + (c[0]+4) + '" stroke="#5b636b" stroke-width="2"/>';
        }).join('') +
        /* painel traseiro: USB/rede/audio */
        '<g font-size="10" fill="#FFF8EC"><rect x="44" y="120" width="34" height="16" fill="#173A36"/><text x="48" y="132">USB</text>' +
        '<rect x="44" y="142" width="34" height="16" fill="#173A36"/><text x="46" y="154">REDE</text>' +
        '<circle cx="56" cy="172" r="6" fill="#E4572E"/><circle cx="72" cy="172" r="6" fill="#E9B44C"/></g>' +
        /* slots RAM (2) com clipes */
        '<g><rect x="244" y="74" width="12" height="162" fill="#083F3A"/><rect x="284" y="74" width="12" height="162" fill="#083F3A"/>' +
        '<rect x="240" y="66" width="20" height="10" fill="#E9B44C"/><rect x="240" y="234" width="20" height="10" fill="#E9B44C"/>' +
        '<text x="306" y="160" font-size="11" fill="#FFF8EC">slots DDR4</text></g>' +
        /* slot PCIe + M.2 + SATA */
        '<rect x="70" y="300" width="300" height="10" fill="#083F3A"/>' +
        '<text x="376" y="309" font-size="11" fill="#FFF8EC">PCIe x16</text>' +
        '<rect x="118" y="244" width="154" height="8" fill="#083F3A"/>' +
        '<text x="118" y="240" font-size="11" fill="#FFF8EC">slot M.2 NVMe</text>' +
        '<g font-size="10" fill="#FFF8EC"><rect x="392" y="240" width="26" height="12" fill="#173A36"/><text x="394" y="250">SATA</text>' +
        '<rect x="392" y="258" width="26" height="12" fill="#173A36"/><text x="394" y="268">SATA</text></g>' +
        /* soquete + trava */
        '<rect x="104" y="84" width="102" height="102" fill="none" stroke="#E9B44C" stroke-width="2"/>' +
        '<path d="M206 96 L228 74" stroke="#C9CDD2" stroke-width="4" stroke-linecap="round"/>' +
        '<text x="104" y="76" font-size="11" fill="#FFF8EC">soquete + trava</text>' +
        /* conector 24 pinos + 8 pinos CPU */
        '<rect x="404" y="110" width="30" height="86" fill="#173A36"/>' +
        '<text x="398" y="104" font-size="10" fill="#FFF8EC">24 pinos</text>' +
        '<rect x="60" y="44" width="44" height="18" fill="#173A36"/>' +
        '<text x="56" y="40" font-size="10" fill="#FFF8EC">8 pinos CPU</text>' +
        '<text x="330" y="352" font-size="11" fill="#FFF8EC">painel frontal →</text>';
    }
    /* fonte instalada: grade da ventoinha */
    if (tem('fonte')) {
      svg += '<circle cx="540" cy="325" r="30" fill="none" stroke="#8FE3C8" stroke-width="2"/>' +
        '<circle cx="540" cy="325" r="7" fill="#8FE3C8"/>' +
        '<g stroke="#8FE3C8" stroke-width="2"><path d="M540 295 V355 M510 325 H570 M519 304 L561 346 M561 304 L519 346"/></g>';
    }
    /* cabos instalados: 24 pinos, 8 pinos CPU, GPU, painel frontal */
    if (tem('cabos')) {
      svg += '<g fill="none" stroke-width="6" stroke-linecap="round">' +
        '<path d="M500 300 C 470 240, 450 200, 436 156" stroke="#E4572E"/>' +
        '<path d="M520 290 C 420 120, 220 40, 104 52" stroke="#E9B44C"/>' +
        '<path d="M490 310 C 430 330, 390 332, 372 332" stroke="#7FB3AC"/>' +
        '<path d="M500 350 C 470 362, 450 360, 428 352" stroke="#FFB59A" stroke-width="3"/></g>' +
        '<g font-size="10" fill="currentColor"><text x="446" y="210">cabo 24 pinos</text>' +
        '<text x="300" y="34">cabo 8 pinos da CPU</text>' +
        '<text x="392" y="346">energia GPU</text></g>';
    }
    PECAS.forEach(function (p) {
      var dentro = !!instaladas[p.id];
      if (p.id === 'placa-mae' && dentro) {
        svg += '<g class="pc-slot" data-slot="placa-mae" tabindex="0" role="button" aria-label="Placa-mãe instalada">' +
          '<text x="240" y="205" text-anchor="middle" font-size="15" font-weight="700" fill="#FFF8EC">▦ Placa-mãe</text></g>';
        return;
      }
      svg += '<g class="pc-slot" data-slot="' + p.id + '" tabindex="0" role="button" ' +
        'aria-label="Lugar de ' + p.nome + (dentro ? ' (instalada)' : ' (vazio)') + '">' +
        '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="10" ' +
        (dentro
          ? 'fill="' + p.cor + '" stroke="' + p.cor + '" fill-opacity="0.92"'
          : 'fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="7 6" opacity="0.75"') +
        '/>' +
        (p.id === 'cooler' && dentro
          ? '<circle cx="155" cy="135" r="34" fill="none" stroke="#05201C" stroke-width="3"/>' +
            '<g stroke="#05201C" stroke-width="3"><path d="M155 101 V169 M121 135 H189 M131 111 L179 159 M179 111 L131 159"/></g>'
          : '') +
        '<text x="' + (p.x + p.w / 2) + '" y="' + (p.y + p.h / 2 + 5) + '" text-anchor="middle" ' +
        'font-size="' + (p.w < 60 ? 11 : 15) + '" font-weight="700" fill="' +
        (dentro ? p.texto : 'currentColor') + '">' +
        (dentro ? p.icone + ' ' + p.nome.split(' (')[0] : '?') + '</text></g>';
    });
    svg += '</svg>';
    palco.innerHTML = svg;
    palco.querySelectorAll('[data-slot]').forEach(function (g) {
      g.addEventListener('click', function () { tocarSlot(g.getAttribute('data-slot')); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tocarSlot(g.getAttribute('data-slot')); }
      });
    });

    listaPecas.innerHTML = '';
    PECAS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pc-peca';
      var dentro = !!instaladas[p.id];
      var concluida = modo === 'desmontar' ? !dentro : dentro;
      if (concluida && modo !== 'desafio' && modo !== 'diagnostico') b.className += ' feita';
      b.setAttribute('aria-pressed', selecionada === p.id ? 'true' : 'false');
      b.textContent = p.icone + ' ' + p.nome + (dentro ? ' ✓' : '');
      b.addEventListener('click', function () {
        selecionada = selecionada === p.id ? null : p.id;
        dizer('<strong>' + p.nome + '.</strong> ' + p.funcao +
          (modo === 'desmontar'
            ? ' Para retirar, toque nela no desenho (na ordem segura).'
            : modo === 'diagnostico'
              ? ' Toque nela no desenho para inspecionar.'
              : ' Agora toque no lugar dela no desenho.'));
        desenhar();
      });
      listaPecas.appendChild(b);
    });

    var total = PECAS.length;
    var feitas = PECAS.filter(function (p) {
      return modo === 'desmontar' ? !instaladas[p.id] : !!instaladas[p.id];
    }).length;
    progresso.textContent = modo === 'diagnostico'
      ? 'Diagnóstico: ache a peça com defeito inspecionando o PC. Tentativas erradas: ' + erros
      : 'Progresso: ' + feitas + ' de ' + total + ' peças' +
        (modo === 'desafio' ? ' · erros: ' + erros : '');
    var prox = proximaEsperada();
    if (modo === 'montar') {
      instrucao.textContent = prox
        ? 'Passo guiado: ' + porId[prox].passo
        : 'PC montado! 🎉 Aperte "Ligar o PC" para o teste de boot.';
    } else if (modo === 'desmontar') {
      instrucao.textContent = prox
        ? 'Retire nesta ordem segura. Próxima: ' + porId[prox].nome + '. Antes de tudo: PC desligado e fora da tomada.'
        : 'PC desmontado com segurança! 🎉 Peças guardadas sem forçar conector nenhum.';
    } else if (modo === 'diagnostico') {
      instrucao.textContent = defeitoResolvido
        ? 'Defeito encontrado e corrigido! Aperte "Ligar o PC" para confirmar o boot, ou reinicie para outro defeito.'
        : 'Sintoma: ' + (defeito ? defeito.sintoma : '') + ' Inspecione as peças tocando nelas no desenho.';
    } else {
      instrucao.textContent = prox
        ? 'Desafio: monte sem ajuda, na ordem que achar certa. Erros contam na pontuação.'
        : 'Desafio concluído! 🎉 Erros: ' + erros + '. Aperte "Ligar o PC" para o boot. ' +
          (erros === 0 ? 'Montagem perfeita!' : 'Tente de novo para zerar os erros.');
    }
    salvar();
  }

  function tocarSlot(id) {
    var peca = porId[id];
    if (!selecionada) {
      dizer('<strong>' + peca.nome + '.</strong> ' + peca.funcao +
        ' Toque primeiro na peça, depois aqui.');
      return;
    }
    var escolhida = porId[selecionada];
    if (selecionada !== id) {
      erros++;
      dizer('Quase! ' + escolhida.erro, 'err');
      desenhar();
      return;
    }
    if (modo === 'diagnostico') {
      if (defeitoResolvido) { dizer('Defeito já corrigido. Aperte "Ligar o PC" para confirmar.', 'ok'); return; }
      if (defeito && id === defeito.peca) {
        defeitoResolvido = true;
        selecionada = null;
        dizer('🎯 Achou! ' + defeito.explicacao, 'ok');
      } else {
        erros++;
        dizer('Inspecionou ' + peca.nome + ': parece normal. Pense no sintoma: ' +
          (defeito ? defeito.sintoma : ''), 'err');
      }
      desenhar();
      return;
    }
    if (modo === 'desmontar') {
      if (!instaladas[id]) { dizer(peca.nome + ' já foi retirada.', 'ok'); return; }
      var esperada = proximaEsperada();
      if (esperada !== id) {
        erros++;
        dizer('Ordem segura primeiro: retire <strong>' + porId[esperada].nome +
          '</strong> antes de ' + peca.nome + '. ' + porId[esperada].passo, 'err');
        desenhar();
        return;
      }
      instaladas[id] = false;
      selecionada = null;
      dizer('✅ ' + peca.nome + ' retirada. ' + peca.funcao, 'ok');
    } else {
      if (instaladas[id]) { dizer(peca.nome + ' já está instalada. ✓', 'ok'); return; }
      if (modo === 'montar') {
        var esp = proximaEsperada();
        if (esp !== id) {
          erros++;
          dizer('Calma, na ordem guiada vem <strong>' + porId[esp].nome + '</strong> antes. ' +
            porId[esp].passo, 'err');
          desenhar();
          return;
        }
      }
      instaladas[id] = true;
      selecionada = null;
      dizer('✅ ' + peca.nome + ' no lugar! ' + peca.funcao, 'ok');
    }
    desenhar();
  }

  function definirModo(novo) {
    modo = novo; selecionada = null; erros = 0;
    instaladas = {};
    defeito = null; defeitoResolvido = false;
    if (modo === 'desmontar' || modo === 'diagnostico') {
      PECAS.forEach(function (p) { instaladas[p.id] = true; });
    }
    if (modo === 'diagnostico') {
      defeito = DEFEITOS[Math.floor(Math.random() * DEFEITOS.length)];
    }
    var boot = $('pc-boot'); if (boot) boot.textContent = '';
    document.querySelectorAll('[data-modo]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-modo') === modo ? 'true' : 'false');
    });
    dizer(modo === 'montar'
      ? 'Modo Montar: siga os passos. Segurança num PC real: desligado da tomada, pulseira antiestática ou tocar numa parte metálica antes, e nunca forçar conector.'
      : modo === 'desmontar'
        ? 'Modo Desmontar: retire na ordem segura inversa. Num PC real: desligue, tire da tomada e espere alguns minutos.'
        : modo === 'diagnostico'
          ? 'Modo diagnóstico: um defeito foi sorteado. Leia o sintoma e inspecione as peças. Num PC real: desligado da tomada antes de mexer.'
          : 'Desafio: monte sem ajuda. Toque na peça e no lugar certo; cada erro conta.');
    desenhar();
  }
  document.querySelectorAll('[data-modo]').forEach(function (b) {
    b.addEventListener('click', function () { definirModo(b.getAttribute('data-modo')); });
  });
  var btnReiniciar = $('pc-reiniciar');
  if (btnReiniciar) btnReiniciar.addEventListener('click', function () { definirModo(modo); });

  /* Quiz: identificar a peca pela funcao */
  var QUIZ = [
    { pergunta: 'Qual peça guarda arquivos e o sistema mesmo com o PC desligado?',
      opcoes: ['Memória RAM', 'SSD', 'Cooler'], correta: 1 },
    { pergunta: 'Qual peça apaga o conteúdo ao desligar, mas é rapidíssima em uso?',
      opcoes: ['Memória RAM', 'Fonte', 'Placa de vídeo'], correta: 0 },
    { pergunta: 'Antes de abrir um PC real para mexer nas peças, o primeiro passo é...',
      opcoes: ['Ligar para testar', 'Desligar e tirar da tomada', 'Tirar a RAM com o PC ligado'], correta: 1 }
  ];
  var quizBox = $('pc-quiz');
  if (quizBox) {
    QUIZ.forEach(function (q, i) {
      var div = document.createElement('div');
      div.className = 'pr-cenario';
      div.setAttribute('data-cenario', '');
      div.setAttribute('data-correta', String(q.correta));
      div.setAttribute('data-feedback-ok', 'Isso! ' + q.opcoes[q.correta] + '.');
      div.setAttribute('data-feedback-err', 'Não. A resposta certa é: ' + q.opcoes[q.correta] + '.');
      var html = '<p><strong>' + (i + 1) + '. ' + q.pergunta + '</strong></p>';
      q.opcoes.forEach(function (op, j) {
        html += '<label><input type="radio" name="quiz-pc-' + i + '" value="' + j + '">' + op + '</label>';
      });
      html += '<p><button type="button" class="btn2" data-corrigir>Corrigir</button></p>' +
        '<div class="pr-feedback" hidden aria-live="polite"></div>';
      div.innerHTML = html;
      quizBox.appendChild(div);
    });
    /* reaproveita o corretor de cenarios do pratica.js se presente;
       senao, liga aqui mesmo */
    if (!document.querySelector('script[src*="pratica.js"]')) {
      quizBox.querySelectorAll('[data-cenario]').forEach(function (bloco) {
        var btn = bloco.querySelector('[data-corrigir]');
        var fb = bloco.querySelector('.pr-feedback');
        btn.addEventListener('click', function () {
          var sel = bloco.querySelector('input[type="radio"]:checked');
          fb.hidden = false;
          if (!sel) { fb.className = 'pr-feedback err'; fb.textContent = 'Escolha uma alternativa.'; return; }
          var certo = sel.value === bloco.getAttribute('data-correta');
          fb.className = 'pr-feedback ' + (certo ? 'ok' : 'err');
          fb.textContent = (certo ? '✅ ' : '❌ ') +
            bloco.getAttribute(certo ? 'data-feedback-ok' : 'data-feedback-err');
        });
      });
    }
  }

  var btnLigar = $('pc-ligar');
  if (btnLigar) btnLigar.addEventListener('click', function () {
    var boot = $('pc-boot');
    if (!boot) return;
    boot.textContent = '';
    function linha(t) { boot.textContent += t + '\n'; }
    if (modo === 'diagnostico' && !defeitoResolvido) {
      linha('⏻ Apertou ligar…');
      linha('Sintoma continua: ' + (defeito ? defeito.sintoma : ''));
      linha('Ache e corrija o defeito antes de ligar de novo.');
      return;
    }
    var faltando = PECAS.filter(function (p) { return !instaladas[p.id]; });
    linha('⏻ Apertou ligar…');
    if (faltando.length) {
      var ids = faltando.map(function (p) { return p.id; });
      if (ids.indexOf('fonte') >= 0 || ids.indexOf('cabos') >= 0 || ids.indexOf('placa-mae') >= 0) {
        linha('…nada acontece. Sem vídeo, sem ventoinha, sem luz.');
        linha('Confira: fonte instalada, cabo de 24 pinos e cabo de 8 pinos da CPU firmes, botão da fonte ligado e tomada.');
      } else if (ids.indexOf('ram') >= 0 || ids.indexOf('processador') >= 0) {
        linha('Ventoinhas giram, mas não dá vídeo (tela preta, talvez apitos).');
        linha('Confira: memória RAM travada nos clipes e processador bem encaixado no soquete.');
      } else if (ids.indexOf('gpu') >= 0) {
        linha('O PC liga, mas o monitor fica sem sinal neste PC simulado (sem vídeo integrado).');
        linha('Confira: placa de vídeo no slot PCIe, parafusada e com cabo de energia.');
      } else if (ids.indexOf('cooler') >= 0) {
        linha('Liga por alguns segundos e desliga sozinho.');
        linha('Confira: cooler firme sobre o processador, com pasta térmica. Sem isso, a CPU superaquece e desliga para se proteger.');
      } else if (ids.indexOf('ssd') >= 0) {
        linha('POST ok, entrou na BIOS/UEFI, mas: "nenhum dispositivo de boot encontrado".');
        linha('Confira: SSD M.2 parafusado e reconhecido na BIOS; sem ele, não há sistema para iniciar.');
      }
      linha('Peças faltando: ' + faltando.map(function (p) { return p.nome; }).join(', ') + '.');
      return;
    }
    var post = [
      'Ventoinhas girando…',
      'POST: processador detectado ✓',
      'POST: memória RAM detectada ✓',
      'POST: SSD NVMe detectado ✓',
      'POST: placa de vídeo detectada ✓',
      'BIOS/UEFI: boot pelo SSD…',
      '🎉 Ligou! Sistema iniciando. Montagem aprovada no teste de boot.'
    ];
    post.forEach(function (t, i) {
      setTimeout(function () { linha(t); }, 350 * (i + 1));
    });
  });

  definirModo('montar');
})();
