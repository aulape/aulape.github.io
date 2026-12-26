/* ============================================================================
   AulaPE v7.3 — camada de rebrand (identidade do Marcelo) sobre o app atual.
   Marca "aulape" minúscula com "pe" coral + seções da home com textos
   verdadeiros (sem depoimento inventado, sem "certificado garantido",
   sem ranking/90 questões, quantidade como "100+ cursos").
   Injeção DOM defensiva: se a âncora não existir, nada aparece e o app
   continua funcionando (login, catálogo, quiz, certificado, currículo).
   ============================================================================ */
(function () {
  'use strict';
  if (window.__aulapeRebrand) return;
  window.__aulapeRebrand = true;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function catalogo() {
    try { if (window.AulaPEPlus && AulaPEPlus.cursos) return AulaPEPlus.cursos(); } catch (e) {}
    return [];
  }
  function porId() {
    var m = {}; catalogo().forEach(function (c) { m[c.id] = c; }); return m;
  }

  /* ---------------- marca em texto: aula + pe ---------------- */
  function marcaHtml() {
    var frag = document.createDocumentFragment();
    frag.appendChild(document.createTextNode('aula'));
    var pe = el('span', 'rb-pe', 'pe');
    frag.appendChild(pe);
    return frag;
  }
  function marca() {
    /* cabeçalho logado + carregando + rodapé da landing: texto exato "AulaPE" */
    $$('header span, header a, p, footer span').forEach(function (n) {
      if (n.getAttribute('data-rb-marca')) return;
      if (n.children.length) return;
      if ((n.textContent || '').trim() === 'AulaPE') {
        n.setAttribute('data-rb-marca', '1');
        n.classList.add('rb-marca');
        n.textContent = '';
        n.appendChild(marcaHtml());
      }
    });
    /* h1 da landing/login: "Aula" + <span>PE</span> */
    $$('h1').forEach(function (h) {
      if (h.getAttribute('data-rb-marca')) return;
      var t = (h.textContent || '').trim();
      if (t !== 'AulaPE' && t !== 'aulape') return;
      h.setAttribute('data-rb-marca', '1');
      h.classList.add('rb-marca');
      var span = h.querySelector('span');
      if (span && h.firstChild && h.firstChild.nodeType === 3) {
        h.firstChild.nodeValue = 'aula';
        span.textContent = 'pe';
        span.classList.add('rb-pe');
      } else {
        h.textContent = '';
        h.appendChild(marcaHtml());
      }
    });
    if (/100 cursos/.test(document.title) && !/de 100 cursos/.test(document.title)) {
      document.title = document.title.replace(/100 cursos/g, '100+ cursos');
    }
  }

  /* ---------------- textos de quantidade (100 -> 100+) ---------------- */
  function heroLanding() {
    $$('h2').forEach(function (h) {
      if (h.getAttribute('data-rb-hero')) return;
      if ((h.textContent || '').trim() !== 'Aprenda de graça. Cresça de verdade.') return;
      h.setAttribute('data-rb-hero', '1');
      h.textContent = '';
      h.appendChild(document.createTextNode('Aprenda de graça. '));
      h.appendChild(el('span', 'rb-pe', 'Cresça de verdade.'));
    });
  }
  function textos() {
    $$('span, p, strong, h2, h3, a, button').forEach(function (n) {
      if (n.children.length || n.closest('[data-rb]')) return;
      var t = n.textContent || '';
      var novo = t.replace(/100 Cursos Estruturados/g, '100+ cursos gratuitos');
      if (!/de 100 cursos/.test(novo)) {
        novo = novo.replace(/100 cursos gratuitos/g, '100+ cursos gratuitos');
      }
      novo = novo
        .replace(/Ver os 100 cursos/g, 'Ver os cursos')
        .replace(/dos 100 cursos/g, 'dos mais de 100 cursos');
      if (novo !== t) n.textContent = novo;
    });
  }

  /* ---------------- dados das seções (reais) ---------------- */
  var TRILHAS_HOME = [
    { nome: 'Emprego CLT — Logística e Operações', icone: '📦', selo: 'Nova trilha',
      desc: 'Do estoque à expedição: logística, conferência, inventário, qualidade e segurança para vagas de operação.',
      cursos: ['auxiliar-logistica', 'estoquista-controle-estoque', 'conferente-expedicao',
               'inventario-contagem-estoque', 'controle-qualidade', 'seguranca-trabalho-nrs'] },
    { nome: 'Emprego CLT — Administrativo e Atendimento', icone: '🗂️', selo: 'Nova trilha',
      desc: 'Informática, financeiro, compras, recepção e caixa — e o preparo para currículo, entrevista e seus direitos.',
      cursos: ['informatica-para-trabalho', 'contas-pagar-receber', 'compras-suprimentos',
               'recepcionista', 'operador-caixa', 'curriculo-entrevista-emprego', 'direitos-trabalhador-clt'] },
    { nome: 'ENEM', icone: '🎓', selo: '',
      desc: 'Matemática, redação, interpretação, humanas e natureza para entrar na universidade.',
      cursos: ['interpretacao-texto', 'mat-enem', 'redacao-enem', 'humanas-enem', 'natureza-enem'] },
    { nome: 'Concursos Base', icone: '🏛️', selo: '',
      desc: 'Português, raciocínio lógico, informática e direito: as matérias que caem em quase todo edital.',
      cursos: ['port-concursos', 'rlm-concursos', 'informatica-concursos', 'matematica-concursos', 'direito-constitucional'] }
  ];
  var DESTAQUES = ['mat-enem', 'port-concursos', 'python-iniciantes', 'auxiliar-logistica'];

  function horasDe(ids, mapa) {
    return ids.reduce(function (s, id) {
      return s + (mapa[id] ? (parseInt(mapa[id].horas, 10) || 0) : 0);
    }, 0);
  }

  function secaoTrilhas(logado) {
    var mapa = porId();
    var sec = el('section', 'rb-sec');
    sec.appendChild(el('p', 'rb-rotulo', 'Trilhas de carreira'));
    sec.appendChild(el('h2', null, 'Por onde você quer começar?'));
    sec.appendChild(el('p', 'rb-sub',
      'Escolha uma trilha e comece hoje mesmo: sequências prontas de cursos gratuitos, ' +
      'na ordem para cada objetivo, com certificado em cada curso concluído.'));
    var grid = el('div', 'rb-grid rb-grid-4');
    TRILHAS_HOME.forEach(function (tr) {
      var existentes = tr.cursos.filter(function (id) { return mapa[id]; });
      if (!existentes.length) return;
      var card = el('article', 'rb-card');
      if (tr.selo) card.appendChild(el('span', 'rb-selo', tr.selo));
      card.appendChild(el('div', 'rb-icone', tr.icone));
      card.appendChild(el('h3', null, tr.nome));
      card.appendChild(el('p', null, tr.desc));
      card.appendChild(el('div', 'rb-meta',
        existentes.length + ' cursos · ' + horasDe(existentes, mapa) + 'h no total'));
      var a = el('a', 'rb-link', 'Ver a trilha →');
      a.href = logado ? '#ap-trilhas' : './cursos/';
      if (logado) a.addEventListener('click', function (ev) {
        var alvo = $('#ap-trilhas');
        if (alvo) { ev.preventDefault(); alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      card.appendChild(a);
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    return sec;
  }

  function secaoDestaques(logado) {
    var mapa = porId();
    var sec = el('section', 'rb-sec');
    sec.appendChild(el('p', 'rb-rotulo', 'Cursos em destaque'));
    sec.appendChild(el('h2', null, 'Comece pelos mais procurados'));
    sec.appendChild(el('p', 'rb-sub',
      'Cursos gratuitos com aulas, videoaula, quiz e certificado de conclusão verificável. ' +
      'A primeira aula de cada curso é liberada sem cadastro.'));
    var grid = el('div', 'rb-grid rb-grid-4');
    DESTAQUES.forEach(function (id) {
      var c = mapa[id];
      if (!c) return;
      var card = el('article', 'rb-card');
      card.appendChild(el('span', 'rb-selo', c.categoria));
      card.appendChild(el('div', 'rb-icone', c.icone || '📚'));
      card.appendChild(el('h3', null, c.titulo));
      card.appendChild(el('p', null, c.descricao));
      card.appendChild(el('div', 'rb-meta',
        (c.totalAulas ? c.totalAulas + ' aulas · ' : '') + c.horas + ' · Grátis'));
      var a = el('a', 'rb-link', 'Ver o curso →');
      a.href = logado ? '#/curso/' + c.id : './cursos/' + c.id + '/';
      card.appendChild(a);
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    return sec;
  }

  function secaoSimulado() {
    var sec = el('section', 'rb-sec');
    var caixa = el('div', 'rb-simulado');
    caixa.appendChild(el('p', 'rb-rotulo', 'Simulado'));
    caixa.appendChild(el('h2', null, 'Treine com simulados gratuitos'));
    caixa.appendChild(el('p', 'rb-sub',
      'São 14 simulados gratuitos — concursos e PMPE, ENEM, emprego CLT e tecnologia — ' +
      'com gabarito comentado, cronômetro opcional e sem precisar de cadastro. ' +
      'E para aprender fazendo: 9 aulas práticas e 3 laboratórios interativos, ' +
      'para programar no navegador, montar um computador e simular formatação Windows e Linux.'));
    var botoes = el('div', 'rb-botoes');
    [['Fazer simulado grátis', './simulados/'],
     ['Aulas práticas', './pratica/'],
     ['Laboratórios: programar, montar e formatar PC', './laboratorios/'],
     ['🗺️ Jornada aulape: jogo com os 127 cursos', './jogo/']].forEach(function (b, i) {
      var a = el('a', i === 0 ? 'rb-btn' : 'rb-btn2', b[0]);
      a.href = b[1];
      botoes.appendChild(a);
    });
    caixa.appendChild(botoes);
    sec.appendChild(caixa);
    return sec;
  }

  function secaoBeneficios() {
    var sec = el('section', 'rb-sec');
    sec.appendChild(el('p', 'rb-rotulo', 'Por que estudar aqui'));
    sec.appendChild(el('h2', null, 'Grátis de verdade, sem pegadinha'));
    var grid = el('div', 'rb-grid rb-grid-4');
    [['🎓', '100+ cursos gratuitos',
      'ENEM, concursos, tecnologia, Office, línguas e preparo para o emprego CLT — sem pagar nada.'],
     ['📜', 'Certificado verificável',
      'Ao concluir as aulas e passar no quiz com 60%, você emite o certificado de curso livre com código e QR para comprovar a conclusão.'],
     ['▶️', 'Primeira aula sem cadastro',
      'Veja a primeira aula de qualquer curso antes de criar conta. Cadastro só para salvar progresso, quiz e certificado.'],
     ['📱', 'Do celular, no seu ritmo',
      'Estude pelo navegador ou pelo app Android, com videoaulas, ofensiva de estudo e backup do seu progresso.']
    ].forEach(function (b) {
      var card = el('article', 'rb-card');
      card.appendChild(el('div', 'rb-icone', b[0]));
      card.appendChild(el('h3', null, b[1]));
      card.appendChild(el('p', null, b[2]));
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    return sec;
  }

  function secaoFaq() {
    var sec = el('section', 'rb-sec rb-faq');
    sec.appendChild(el('p', 'rb-rotulo', 'Perguntas frequentes'));
    sec.appendChild(el('h2', null, 'Dúvidas? A gente responde'));
    [['Os cursos são realmente gratuitos?',
      'Sim. Aulas, videoaulas, quiz, simulados e certificado de conclusão são gratuitos. ' +
      'Você só cria uma conta gratuita para salvar seu progresso e emitir o certificado.'],
     ['O certificado é válido?',
      'É certificado de curso livre (Lei nº 9.394/96), registrado no servidor, com frente, verso com o conteúdo ' +
      'programático e código verificável com QR. Ele comprova a conclusão do curso e ' +
      'enriquece o currículo, mas não é diploma nem tem reconhecimento do MEC; a aceitação ' +
      'para horas complementares depende das regras de cada instituição.'],
     ['Como recebo o certificado?',
      'Conclua todas as aulas do curso e acerte pelo menos 60% do quiz final ' +
      '(5 perguntas sorteadas do banco do curso). Aí o certificado é emitido com o seu nome, ' +
      'a carga horária e um código que qualquer pessoa pode verificar.'],
     ['Preciso de computador para estudar?',
      'Não. O site funciona no celular e há app Android gratuito. Alguns cursos de ' +
      'informática ficam mais confortáveis num computador, mas dá para começar pelo celular.'],
     ['Como funcionam os simulados?',
      'São 14 simulados gratuitos com gabarito comentado e sem cadastro: concursos e PMPE, ' +
      'ENEM, emprego CLT (logística, caixa, departamento pessoal) e tecnologia. ' +
      'Também há 9 aulas práticas e laboratórios para programar e montar PC.']
    ].forEach(function (f) {
      var d = el('details');
      d.appendChild(el('summary', null, f[0]));
      d.appendChild(el('p', null, f[1]));
      sec.appendChild(d);
    });
    return sec;
  }

  function secaoCta(logado) {
    var sec = el('section', 'rb-sec');
    var caixa = el('div', 'rb-cta');
    caixa.appendChild(el('h2', null, 'Sua vaga começa com um clique.'));
    caixa.appendChild(el('p', null,
      'Cursos gratuitos com certificado, feitos em Pernambuco para todo o Brasil. ' +
      'É grátis, é seu — comece pela primeira aula, sem cadastro.'));
    var botoes = el('div', 'rb-botoes');
    botoes.style.justifyContent = 'center';
    var a = el('a', 'rb-btn', logado ? 'Ver os cursos' : 'Criar conta grátis');
    a.href = logado ? '#course-search' : '#';
    if (!logado) a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var alvo = $$('button').filter(function (b) {
        return /Começar agora|Criar conta/.test((b.textContent || '').trim());
      })[0];
      if (alvo) { alvo.scrollIntoView({ behavior: 'smooth', block: 'center' }); alvo.click(); }
    });
    botoes.appendChild(a);
    var b = el('a', 'rb-btn2', 'Ver os cursos');
    b.href = './cursos/';
    botoes.appendChild(b);
    caixa.appendChild(botoes);
    sec.appendChild(caixa);
    return sec;
  }

  function heroLogado() {
    var sec = el('section', 'rb-hero');
    sec.setAttribute('data-rb', 'hero');
    sec.appendChild(el('p', 'rb-rotulo', '100% gratuito · com certificado'));
    var h = el('h2');
    h.appendChild(document.createTextNode('Aprenda de graça. '));
    h.appendChild(el('span', 'rb-pe', 'Cresça de verdade.'));
    sec.appendChild(h);
    sec.appendChild(el('p', null,
      'Mais de 100 cursos gratuitos com certificado em ENEM, Concursos, Tecnologia ' +
      'e preparo para o emprego CLT — do seu celular, no seu ritmo, sem pagar nada.'));
    var stats = el('div', 'rb-stats');
    [['100+', 'cursos gratuitos'], ['Grátis', 'para sempre'],
     ['Certificado', 'verificável com QR'], ['14', 'simulados gratuitos']].forEach(function (s) {
      var d = el('div');
      d.appendChild(el('b', null, s[0]));
      d.appendChild(el('span', null, s[1]));
      stats.appendChild(d);
    });
    sec.appendChild(stats);
    var botoes = el('div', 'rb-botoes');
    var a = el('a', 'rb-btn', 'Ver a trilha Emprego CLT');
    a.href = '#ap-trilhas';
    a.addEventListener('click', function (ev) {
      var alvo = $('#ap-trilhas');
      if (alvo) { ev.preventDefault(); alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    botoes.appendChild(a);
    var b = el('a', 'rb-btn2', 'Fazer simulado grátis');
    b.href = './simulados/';
    botoes.appendChild(b);
    sec.appendChild(botoes);
    return sec;
  }

  /* ---------------- montagem na home ---------------- */
  function montarHome() {
    var busca = $('#course-search');
    var main = $('main');
    var existente = $('#rb-home');
    var hero = $('#rb-hero-wrap');
    var emCurso = /#\/curso\//.test(location.hash || '');
    if (!main || emCurso) {
      if (existente) existente.remove();
      if (hero) hero.remove();
      return;
    }
    var logado = !!busca;
    if (!logado) {
      /* landing deslogada: só injeta abaixo do hero se for a tela inicial
         (h1 da marca + botão Entrar), nunca na tela de login/cadastro */
      var h1 = $('main h1');
      var temEntrar = $$('button').some(function (b) {
        return (b.textContent || '').trim() === 'Entrar';
      });
      if (!h1 || !temEntrar) {
        if (existente) existente.remove();
        return;
      }
    }
    if (!existente) {
      existente = el('div', 'rb-home');
      existente.id = 'rb-home';
      existente.setAttribute('data-rb', 'home');
      existente.appendChild(secaoTrilhas(logado));
      existente.appendChild(secaoDestaques(logado));
      existente.appendChild(secaoSimulado());
      existente.appendChild(secaoBeneficios());
      existente.appendChild(secaoFaq());
      existente.appendChild(secaoCta(logado));
    }
    if (existente.parentNode !== main) main.appendChild(existente);
    else if (main.lastElementChild !== existente) main.appendChild(existente);

    if (logado && !hero) {
      hero = el('div');
      hero.id = 'rb-hero-wrap';
      hero.setAttribute('data-rb', 'hero-wrap');
      hero.style.marginBottom = '1.5rem';
      hero.appendChild(heroLogado());
      var ancora = $('#ap-extras') || $('#ap-trilhas');
      if (ancora && ancora.parentNode) ancora.parentNode.insertBefore(hero, ancora);
      else main.insertBefore(hero, main.firstChild);
    }
    if (!logado && hero) hero.remove();
  }

  function scan() {
    try { marca(); heroLanding(); textos(); montarHome(); }
    catch (e) { /* nunca quebrar o app por causa do rebrand */ }
  }
  var timer = null;
  function agendar() { clearTimeout(timer); timer = setTimeout(scan, 200); }
  function boot() {
    new MutationObserver(function (muts) {
      var relevante = muts.some(function (mu) {
        return !(mu.target && mu.target.closest && mu.target.closest('[data-rb]'));
      });
      if (relevante) agendar();
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', agendar);
    scan();
    setInterval(scan, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.AulaPERebrand = { versao: '7.3' };
})();
