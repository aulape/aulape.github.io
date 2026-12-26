/* aulape v7.5 — laboratorio de programacao.
   HTML/CSS/JS rodam em iframe isolado (sandbox) na propria pagina.
   Python roda no navegador com Pyodide, carregado so ao abrir a aba.
   Nada e enviado para servidor; rascunho fica so no aparelho. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var abas = document.querySelectorAll('[data-aba]');
  var paineis = document.querySelectorAll('[data-painel]');
  var pythonIniciado = false, pyodide = null, pyodideErro = null;

  function mostrarAba(nome) {
    abas.forEach(function (a) { a.setAttribute('aria-selected', a.getAttribute('data-aba') === nome ? 'true' : 'false'); });
    paineis.forEach(function (p) { p.hidden = p.getAttribute('data-painel') !== nome; });
    if (nome === 'python' && !pythonIniciado) { pythonIniciado = true; carregarPython(); }
  }
  abas.forEach(function (a) {
    a.addEventListener('click', function () { mostrarAba(a.getAttribute('data-aba')); });
  });

  /* ---------- HTML/CSS/JS ---------- */
  var edHtml = $('ed-html'), edCss = $('ed-css'), edJs = $('ed-js'), previa = $('previa');
  var consoleWeb = $('console-web');
  function logWeb(texto) { if (consoleWeb) consoleWeb.textContent += texto + '\n'; }
  function traduzirErro(msg) {
    var m = String(msg || '');
    if (/is not defined/i.test(m)) return 'Você usou um nome que ainda não foi criado. Confira se escreveu igualzinho ao declarar (maiúsculas contam).';
    if (/unexpected token|unexpected end/i.test(m)) return 'Provavelmente faltou fechar parêntese, chave ou aspas. Confira a linha indicada.';
    if (/cannot read propert/i.test(m)) return 'Tentou usar algo que não existe na página. Confira o id do elemento no HTML e no JavaScript.';
    if (/not a function/i.test(m)) return 'Tentou chamar como função algo que não é função. Confira o nome.';
    return 'Confira a linha indicada e compare com os exemplos prontos.';
  }
  window.addEventListener('message', function (ev) {
    if (!ev.data || ev.data.aulapeLab !== true || ev.source !== previa.contentWindow) return;
    if (ev.data.tipo === 'pronta') previa.contentWindow.postMessage({ previa: docPendente }, location.origin);
    if (ev.data.tipo === 'log') logWeb(ev.data.texto);
    if (ev.data.tipo === 'erro') {
      logWeb('❌ Erro no seu JavaScript: ' + ev.data.texto);
      logWeb('💡 ' + traduzirErro(ev.data.texto));
    }
  });
  var docPendente = '', execucoes = 0;
  function executarWeb() {
    if (consoleWeb) consoleWeb.textContent = '';
    var captura = '<scr' + 'ipt>window.onerror=function(m){parent.postMessage({aulapeLab:true,tipo:"erro",texto:String(m)},"*");};' +
      'var _log=console.log;console.log=function(){var t=[].map.call(arguments,String).join(" ");' +
      'parent.postMessage({aulapeLab:true,tipo:"log",texto:t},"*");_log.apply(console,arguments);};</scr' + 'ipt>';
    var doc = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>' + edCss.value + '</style></head><body>' + edHtml.value + captura +
      '<scr' + 'ipt>try{' + edJs.value + '}catch(e){parent.postMessage({aulapeLab:true,tipo:"erro",texto:String(e&&e.message?e.message:e)},"*");}</scr' + 'ipt></body></html>';
    /* a prévia é uma página separada e isolada: o srcdoc herdava a política
       de segurança desta página, que bloqueava o JavaScript do aluno */
    docPendente = doc;
    previa.src = 'previa.html?n=' + (++execucoes);
    salvarRascunho();
  }
  document.querySelectorAll('[data-previa-tamanho]').forEach(function (b) {
    b.addEventListener('click', function () {
      previa.classList.toggle('celular', b.getAttribute('data-previa-tamanho') === 'celular');
    });
  });
  var btnLimparWeb = $('limpar-web');
  if (btnLimparWeb) btnLimparWeb.addEventListener('click', function () {
    edHtml.value = ''; edCss.value = ''; edJs.value = '';
    atualizarEditores(); executarWeb();
  });
  var btnLimparConsole = $('limpar-console-web');
  if (btnLimparConsole) btnLimparConsole.addEventListener('click', function () {
    if (consoleWeb) consoleWeb.textContent = '';
  });
  var btnExec = $('executar-web');
  if (btnExec) btnExec.addEventListener('click', executarWeb);

  var EXEMPLOS = {
    'primeira-pagina': {
      html: '<h1>Olá, mundo!</h1>\n<p>Esta é a minha primeira página na aulape.</p>\n<p>Troque este texto e aperte Executar.</p>',
      css: 'body { font-family: sans-serif; background: #FFF8EC; color: #173A36; padding: 20px; }\nh1 { color: #0B4F4A; }',
      js: '// JavaScript: mostra uma mensagem no console da prévia\nconsole.log("Página carregada!");'
    },
    'botao': {
      html: '<h1 id="titulo">Aperte o botão</h1>\n<button id="botao">Clique aqui</button>',
      css: 'body { font-family: sans-serif; text-align: center; padding: 30px; }\nbutton { background: #E4572E; color: white; border: 0; padding: 14px 24px; border-radius: 12px; font-size: 18px; }',
      js: 'var cliques = 0;\ndocument.getElementById("botao").addEventListener("click", function () {\n  cliques = cliques + 1;\n  document.getElementById("titulo").textContent = "Você clicou " + cliques + " vez(es)!";\n});'
    },
    'calculadora': {
      html: '<h1>Calculadora simples</h1>\n<input id="a" type="number" value="10"> +\n<input id="b" type="number" value="5">\n<button id="somar">Somar</button>\n<p id="resultado"></p>',
      css: 'body { font-family: sans-serif; padding: 20px; }\ninput { width: 70px; padding: 10px; font-size: 16px; }\nbutton { padding: 10px 18px; font-size: 16px; }',
      js: 'document.getElementById("somar").addEventListener("click", function () {\n  var a = Number(document.getElementById("a").value);\n  var b = Number(document.getElementById("b").value);\n  document.getElementById("resultado").textContent = "Resultado: " + (a + b);\n});'
    },
    'pagina-pessoal': {
      html: '<header><h1>Marcelo</h1><p>Estudante de programação em Pernambuco</p></header>\n<section><h2>Sobre mim</h2><p>Estou aprendendo HTML, CSS, JavaScript e Python na aulape.</p></section>\n<section><h2>Meus cursos</h2><ul><li>Python para Iniciantes</li><li>Excel Básico</li><li>Inglês Básico</li></ul></section>',
      css: 'body { font-family: sans-serif; background: #FFF8EC; color: #173A36; margin: 0; }\nheader { background: #0B4F4A; color: #FFF8EC; padding: 28px 20px; }\nsection { padding: 8px 20px; }\nh2 { color: #B93A17; }',
      js: 'console.log("Página pessoal carregada!");'
    },
    'tarefas': {
      html: '<h1>Minha lista de tarefas</h1>\n<input id="nova" placeholder="Nova tarefa">\n<button id="adicionar">Adicionar</button>\n<ul id="lista"><li>Estudar Python</li></ul>',
      css: 'body { font-family: sans-serif; padding: 20px; }\ninput { padding: 10px; font-size: 16px; }\nli { margin: 6px 0; }',
      js: 'document.getElementById("adicionar").addEventListener("click", function () {\n  var texto = document.getElementById("nova").value.trim();\n  if (!texto) return;\n  var li = document.createElement("li");\n  li.textContent = texto;\n  document.getElementById("lista").appendChild(li);\n  document.getElementById("nova").value = "";\n});'
    }
  };
  document.querySelectorAll('[data-exemplo]').forEach(function (b) {
    b.addEventListener('click', function () {
      var ex = EXEMPLOS[b.getAttribute('data-exemplo')];
      if (!ex) return;
      edHtml.value = ex.html; edCss.value = ex.css; edJs.value = ex.js;
      atualizarEditores(); executarWeb();
    });
  });


  /* ---------- Editor: numeros de linha + destaque de sintaxe leve ---------- */
  function escapar(t) {
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function realcar(codigo) {
    var partes = [];
    var re = /(\/\/[^\n]*|#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b(?:function|return|var|let|const|if|else|for|while|def|print|import|True|False|None|new|document)\b)|(\b\d+(?:\.\d+)?\b)|(<\/?[a-zA-Z][^>\s]*)/g;
    var ultimo = 0, m;
    while ((m = re.exec(codigo)) !== null) {
      partes.push(escapar(codigo.slice(ultimo, m.index)));
      var classe = m[1] ? 'tok-com' : m[2] ? 'tok-str' : m[3] ? 'tok-kw' : m[4] ? 'tok-num' : 'tok-tag';
      partes.push('<span class="' + classe + '">' + escapar(m[0]) + '</span>');
      ultimo = m.index + m[0].length;
    }
    partes.push(escapar(codigo.slice(ultimo)));
    return partes.join('') + '\n';
  }
  var editoresRealce = [];
  function melhorarEditor(ed) {
    if (!ed || ed.dataset.melhorado) return;
    ed.dataset.melhorado = '1';
    var wrap = document.createElement('div');
    wrap.className = 'lab-editor-wrap';
    ed.parentNode.insertBefore(wrap, ed);
    var linhas = document.createElement('div');
    linhas.className = 'lab-linhas'; linhas.setAttribute('aria-hidden', 'true');
    var pre = document.createElement('pre');
    pre.className = 'lab-realce'; pre.setAttribute('aria-hidden', 'true');
    wrap.appendChild(linhas); wrap.appendChild(pre); wrap.appendChild(ed);
    function atualizar() {
      var n = ed.value.split('\n').length;
      var nums = [];
      for (var i = 1; i <= n; i++) nums.push(i);
      linhas.textContent = nums.join('\n');
      pre.innerHTML = realcar(ed.value);
      pre.scrollTop = ed.scrollTop; linhas.scrollTop = ed.scrollTop;
      pre.scrollLeft = ed.scrollLeft;
    }
    ed.addEventListener('input', atualizar);
    ed.addEventListener('scroll', atualizar);
    ed.addEventListener('keydown', function (ev) {
      if (ev.key === 'Tab') {
        ev.preventDefault();
        var ini = ed.selectionStart;
        ed.setRangeText('  ', ini, ed.selectionEnd, 'end');
        atualizar();
      }
    });
    editoresRealce.push(atualizar);
    atualizar();
  }
  function atualizarEditores() { editoresRealce.forEach(function (f) { f(); }); }
  [edHtml, edCss, edJs, $('ed-python')].forEach(melhorarEditor);

  /* ---------- Rascunho so no aparelho ---------- */
  var CHAVE = 'aulape-lab-rascunho';
  function salvarRascunho() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({
        html: edHtml.value, css: edCss.value, js: edJs.value,
        python: $('ed-python') ? $('ed-python').value : ''
      }));
    } catch (e) { /* sem espaco/permissao: segue sem salvar */ }
  }
  function restaurarRascunho() {
    try {
      var d = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (!d) return false;
      if (d.html) edHtml.value = d.html;
      if (d.css) edCss.value = d.css;
      if (d.js) edJs.value = d.js;
      if (d.python && $('ed-python')) $('ed-python').value = d.python;
      return true;
    } catch (e) { return false; }
  }
  var btnApagar = $('apagar-rascunho');
  if (btnApagar) btnApagar.addEventListener('click', function () {
    try { localStorage.removeItem(CHAVE); } catch (e) {}
    btnApagar.textContent = 'Rascunho apagado deste aparelho';
  });
  [edHtml, edCss, edJs].forEach(function (ed) {
    if (ed) ed.addEventListener('input', salvarRascunho);
  });
  if (!restaurarRascunho()) {
    var ex = EXEMPLOS['primeira-pagina'];
    edHtml.value = ex.html; edCss.value = ex.css; edJs.value = ex.js;
  }
  atualizarEditores();
  executarWeb();

  /* ---------- Python (Pyodide, so ao abrir a aba) ---------- */
  var saida = $('saida-python'), statusPy = $('status-python'), edPy = $('ed-python');
  function escrever(texto) { if (saida) saida.textContent += texto; }
  function carregarPython() {
    if (statusPy) statusPy.textContent =
      'Carregando o Python no seu navegador… na primeira vez demora um pouco (baixa o interpretador). Depois fica rápido.';
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    script.onload = function () {
      window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' })
        .then(function (py) {
          pyodide = py;
          if (statusPy) statusPy.textContent = 'Python pronto! Escreva o código e aperte Executar Python.';
          var btn = $('executar-python');
          if (btn) btn.disabled = false;
        })
        .catch(function (erro) { falhouPython(erro); });
    };
    script.onerror = function () { falhouPython(new Error('rede')); };
    document.head.appendChild(script);
  }
  function falhouPython(erro) {
    pyodideErro = erro;
    if (statusPy) statusPy.innerHTML =
      'Não consegui carregar o Python agora (pode ser internet lenta ou bloqueada). ' +
      'Seu código continua aqui para estudar; tente de novo com internet, ou siga os ' +
      '<a href="../../pratica/python-exercicios/">exercícios guiados de Python</a> ' +
      'e o <a href="../../cursos/python-iniciantes/">curso de Python para Iniciantes</a>. ' +
      'Nada foi executado sem você ver.';
  }
  function traduzirErroPython(msg) {
    var linha = (msg.match(/line (\d+)/) || [])[1];
    var onde = linha ? ' na linha ' + linha : '';
    if (/SyntaxError/.test(msg) && /never closed|unexpected EOF|was never closed/i.test(msg))
      return 'Faltou fechar parêntese ou aspas' + onde + '. Conte os pares: cada ( precisa de um ).';
    if (/SyntaxError/.test(msg))
      return 'Erro de escrita do código' + onde + ': confira dois pontos (:) depois de if/for/def e as aspas.';
    if (/IndentationError/.test(msg))
      return 'O recuo (espaços no começo da linha) está errado' + onde + '. Use 4 espaços dentro de if/for/def.';
    if (/NameError/.test(msg))
      return 'Você usou um nome que ainda não foi criado' + onde + '. Confira a grafia e se a variável foi criada antes.';
    if (/ZeroDivisionError/.test(msg))
      return 'Divisão por zero' + onde + ': confira o valor do divisor.';
    if (/TypeError/.test(msg))
      return 'Mistura de tipos' + onde + ': por exemplo, somar texto com número. Converta com int() ou str().';
    return 'Leia a última linha do erro: ela diz o tipo do problema' + onde + '.';
  }
  var btnLimparPy = $('limpar-saida-python');
  if (btnLimparPy) btnLimparPy.addEventListener('click', function () { saida.textContent = ''; });
  var btnDesafio = $('conferir-desafio-python');
  if (btnDesafio) btnDesafio.addEventListener('click', function () {
    if (!pyodide) {
      saida.textContent = 'O Python ainda está carregando. Espere ficar pronto e confira de novo.\n';
      return;
    }
    saida.textContent = 'Conferindo o desafio da média…\n';
    pyodide.setStdout({ batched: function (t) { escrever(t + '\n'); } });
    pyodide.setStderr({ batched: function (t) { escrever(t + '\n'); } });
    var teste = edPy.value + '\n\n' +
      'try:\n' +
      '    _r1 = media(8, 6)\n' +
      '    _r2 = media(5, 5)\n' +
      '    print("media(8, 6) =", _r1)\n' +
      '    print("media(5, 5) =", _r2)\n' +
      '    if _r1 == 7 and _r2 == 5:\n' +
      '        print("✅ PASSOU no desafio! Sua função media está certa.")\n' +
      '    else:\n' +
      '        print("❌ Ainda não: o esperado é media(8, 6) = 7 e media(5, 5) = 5.")\n' +
      'except NameError:\n' +
      '    print("❌ Faltou criar a função media(a, b). Veja a dica do desafio.")\n';
    pyodide.runPythonAsync(teste).catch(function (erro) {
      var msg = String(erro && erro.message ? erro.message : erro);
      escrever('❌ Erro no código:\n' + msg + '\n💡 ' + traduzirErroPython(msg) + '\n');
    });
  });
  var btnPy = $('executar-python');
  if (btnPy) {
    btnPy.disabled = true;
    btnPy.addEventListener('click', function () {
      if (!pyodide) return;
      saida.textContent = '';
      salvarRascunho();
      pyodide.setStdout({ batched: function (t) { escrever(t + '\n'); } });
      pyodide.setStderr({ batched: function (t) { escrever(t + '\n'); } });
      btnPy.disabled = true;
      pyodide.runPythonAsync(edPy.value)
        .then(function () {
          if (!saida.textContent) escrever('(rodou sem imprimir nada — use print(...) para ver saída)');
        })
        .catch(function (erro) {
          var msg = String(erro && erro.message ? erro.message : erro);
          escrever('❌ Erro no código:\n' + msg + '\n💡 ' + traduzirErroPython(msg) + '\n');
        })
        .finally(function () { btnPy.disabled = false; });
    });
  }
  if (edPy) edPy.addEventListener('input', salvarRascunho);

  var EX_PY = {
    'ola': '# Primeiro programa\nprint("Olá, mundo!")\nprint("Estou aprendendo Python na aulape.")',
    'variaveis': 'nome = "Marcelo"\nidade = 30\nprint(f"Meu nome é {nome} e tenho {idade} anos.")\nprint(f"Daqui a 10 anos terei {idade + 10}.")',
    'decisao': 'nota = 7.5\nif nota >= 6:\n    print("Aprovado!")\nelse:\n    print("Continue estudando.")',
    'repeticao': 'cursos = ["Python", "Excel", "Inglês"]\nfor i, curso in enumerate(cursos, start=1):\n    print(i, "-", curso)',
    'funcao': 'def media(a, b):\n    return (a + b) / 2\n\nprint("Média de 8 e 6:", media(8, 6))',
    'gastos': 'gastos = [800, 50, 350, 120]\ntotal = sum(gastos)\nprint("Total de gastos: R$", total)\nprint("Maior gasto: R$", max(gastos))\nprint("Média por gasto: R$", total / len(gastos))'
  };
  document.querySelectorAll('[data-exemplo-python]').forEach(function (b) {
    b.addEventListener('click', function () {
      var codigo = EX_PY[b.getAttribute('data-exemplo-python')];
      if (codigo && edPy) { edPy.value = codigo; atualizarEditores(); salvarRascunho(); }
    });
  });
  if (edPy && !edPy.value) { edPy.value = EX_PY.ola; atualizarEditores(); }
})();
