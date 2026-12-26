/* Jornada aulape — jogo com os 127 cursos.
   Arquivos separados em /jogo/ com links relativos: quando houver domínio
   próprio, esta pasta vira jogo.<domínio> sem reescrever endereços.
   Progresso no aparelho (localStorage). Logado, tenta sincronizar na tabela
   jogo_aulape (RLS do dono; ver _fonte/SQL-JOGO.md) e fica silencioso se a
   tabela ainda não existir. Curso concluído no progresso normal da aulape
   entra como fase completa, sem apagar nada. */
(function () {
  'use strict';
  var MUNDOS = window.JOGO_MUNDOS || [];
  var TOTAL = MUNDOS.reduce(function (s, m) { return s + m.fases.length; }, 0);
  var SUPABASE_URL = 'https://bkfkslglxuzuwdboyjfc.supabase.co';
  /* chave anon pública (a mesma do site); o acesso é limitado pelo RLS */
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZmtzbGdseHV6dXdkYm95amZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MTgxODUsImV4cCI6MjExMzA5NDE4NX0.D6yYwTw0R9FrRcp4BZV_fPynt1EVHTK1XcMI0CvjgE4';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lsGet(k, p) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : p; } catch (e) { return p; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function diaLocal(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function hoje() { return diaLocal(new Date()); }

  function novoEstado() {
    return { xp: 0, moedas: 0, fases: {}, chefes: {}, dias: [], chapeus: [], erros: [],
      avatar: { cor: '#0B4F4A', chapeu: '🎓' }, diaria: { data: '', feita: false } };
  }
  var estado = lsGet('aulape-jogo-v1', null) || novoEstado();
  if (!estado.erros) estado.erros = [];
  /* quem já usava um chapéu pago continua dono dele */
  if (!estado.chapeus) estado.chapeus = [estado.avatar.chapeu];
  function salvar() { lsSet('aulape-jogo-v1', estado); sincronizar(); }

  /* cursos já concluídos no progresso normal (logado ou guest) */
  function cursosConcluidos() {
    var feitos = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('aulape_v6_prog_') !== 0) continue;
        var prog = lsGet(k, {}) || {};
        MUNDOS.forEach(function (m) { m.fases.forEach(function (f) {
          var p = prog[f.id];
          if (p && p.quizOk && (p.aulas || []).length >= f.totalAulas) feitos[f.id] = true;
        }); });
      }
    } catch (e) {}
    return feitos;
  }
  var concluidosCurso = cursosConcluidos();
  function estrelasFase(f) {
    if (concluidosCurso[f.id]) return 3;
    var r = estado.fases[f.id];
    return r ? r.estrelas : 0;
  }
  function nivel() { return Math.floor(Math.sqrt(estado.xp / 100)) + 1; }
  function xpProximoNivel() { var n = nivel(); return n * n * 100; }
  function ofensiva() {
    var dias = {};
    estado.dias.forEach(function (d) { dias[d] = true; });
    var seq = 0, d = new Date();
    if (!dias[hoje()]) d.setDate(d.getDate() - 1);
    for (;;) {
      var s = diaLocal(d);
      if (!dias[s]) break;
      seq++; d.setDate(d.getDate() - 1);
    }
    return seq;
  }
  function marcarDia() {
    if (estado.dias.indexOf(hoje()) < 0) estado.dias.push(hoje());
    if (estado.diaria.data !== hoje()) estado.diaria = { data: hoje(), feita: true };
    else estado.diaria.feita = true;
  }
  function fasesFeitas() {
    var n = 0;
    MUNDOS.forEach(function (m) { m.fases.forEach(function (f) { if (estrelasFase(f) > 0) n++; }); });
    return n;
  }
  function conquistas() {
    var feitas = fasesFeitas();
    var chefes = Object.keys(estado.chefes).length;
    var estrelas = 0;
    MUNDOS.forEach(function (m) { m.fases.forEach(function (f) { estrelas += estrelasFase(f); }); });
    return [
      ['🌱 Primeira fase', feitas >= 1], ['🔟 10 fases', feitas >= 10],
      ['🏃 50 fases', feitas >= 50], ['🗺️ Todas as 127 fases', feitas >= TOTAL],
      ['⭐ 100 estrelas', estrelas >= 100], ['👑 Primeiro chefão', chefes >= 1],
      ['🏆 Todos os 9 chefões', chefes >= MUNDOS.length],
      ['🔥 Ofensiva de 3 dias', ofensiva() >= 3], ['💎 Nível 5', nivel() >= 5]
    ];
  }

  /* ---------- sincronização com a conta (silenciosa) ---------- */
  function sessao() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (!/^sb-.+-auth-token$/.test(k)) continue;
        var v = lsGet(k, null); if (!v) continue;
        var s = v.access_token ? v : (v.currentSession || null);
        if (s && s.access_token && s.user && s.user.id &&
            !(s.expires_at && s.expires_at * 1000 < Date.now())) {
          return { token: s.access_token, userId: s.user.id };
        }
      }
    } catch (e) {}
    return null;
  }
  var syncTimer = null, baixou = false;
  function cabecalhos(s, extra) {
    var h = { 'apikey': SUPABASE_ANON, 'Authorization': 'Bearer ' + s.token, 'Content-Type': 'application/json' };
    if (extra) h.Prefer = extra;
    return h;
  }
  function mesclar(a, b) {
    var r = { xp: Math.max(a.xp || 0, b.xp || 0), moedas: Math.max(a.moedas || 0, b.moedas || 0),
      fases: {}, chefes: {}, dias: [], avatar: a.avatar || b.avatar, diaria: a.diaria || b.diaria,
      chapeus: [], erros: a.erros || b.erros || [], ultimo: a.ultimo || b.ultimo, dono: a.dono };
    [b, a].forEach(function (e) {
      Object.keys(e.fases || {}).forEach(function (k) {
        if (!r.fases[k] || e.fases[k].estrelas >= r.fases[k].estrelas) r.fases[k] = e.fases[k];
      });
      Object.keys(e.chefes || {}).forEach(function (k) { r.chefes[k] = e.chefes[k]; });
      (e.dias || []).forEach(function (d) { if (r.dias.indexOf(d) < 0) r.dias.push(d); });
      (e.chapeus || []).forEach(function (c) { if (r.chapeus.indexOf(c) < 0) r.chapeus.push(c); });
    });
    return r;
  }
  function baixar() {
    var s = sessao();
    if (!s || !window.fetch) return;
    fetch(SUPABASE_URL + '/rest/v1/jogo_aulape?select=dados&user_id=eq.' + encodeURIComponent(s.userId),
      { headers: cabecalhos(s) })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (l) {
        var remoto = l && l[0] && l[0].dados;
        /* outra conta usou este aparelho: não mistura o progresso */
        var outro = estado.dono && estado.dono !== s.userId;
        if (outro) estado = novoEstado();
        if (remoto && remoto.fases) estado = outro ? mesclar(remoto, estado) : mesclar(estado, remoto);
        estado.dono = s.userId; baixou = true;
        salvar(); desenharHud(); desenharMundos();
      })
      .catch(function () { /* sem tabela ou sem rede: fica local */ });
  }
  function sincronizar() {
    var s = sessao();
    if (!s || !window.fetch || !baixou) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      fetch(SUPABASE_URL + '/rest/v1/jogo_aulape?on_conflict=user_id', {
        method: 'POST', headers: cabecalhos(s, 'resolution=merge-duplicates,return=minimal'),
        body: JSON.stringify({ user_id: s.userId, dados: estado, atualizado_em: new Date().toISOString() })
      }).catch(function () {});
    }, 1500);
  }

  /* ---------- tema ---------- */
  if (lsGet('aulape-jogo-tema', '') === 'escuro') document.body.classList.add('escuro');
  $('jg-tema').addEventListener('click', function () {
    var escuro = document.body.classList.toggle('escuro');
    lsSet('aulape-jogo-tema', escuro ? 'escuro' : 'claro');
  });

  /* ---------- HUD ---------- */
  function desenharHud() {
    var feitas = fasesFeitas();
    var base = (nivel() - 1) * (nivel() - 1) * 100;
    var pct = Math.round((estado.xp - base) / (xpProximoNivel() - base) * 100);
    var p = proximaFase();
    $('jg-continuar').textContent = p ? '▶ Jogar: ' + p.f.titulo : '🏆 Todas as fases concluídas';
    $('jg-continuar').disabled = !p;
    $('jg-revisar').textContent = '🔁 Revisar erros (' + estado.erros.length + ')';
    $('jg-revisar').hidden = !estado.erros.length;
    $('jg-hud').innerHTML =
      '<span class="jg-chip"><span class="jg-avatar" style="color:' + esc(estado.avatar.cor) + '">' +
        esc(estado.avatar.chapeu) + '🧑</span> Nível ' + nivel() + '</span>' +
      '<span class="jg-chip">⭐ ' + estado.xp + ' XP</span>' +
      '<span class="jg-barra" role="progressbar" aria-valuenow="' + pct + '" aria-label="Progresso para o próximo nível"><i style="width:' + pct + '%"></i></span>' +
      '<span class="jg-chip">🪙 ' + estado.moedas + ' moedas do jogo</span>' +
      '<span class="jg-chip">🗺️ ' + feitas + ' de ' + TOTAL + ' fases</span>' +
      '<span class="jg-chip">🔥 Ofensiva: ' + ofensiva() + ' dia(s)</span>' +
      '<span class="jg-chip">🎯 Missão de hoje: ' +
        (estado.diaria.data === hoje() && estado.diaria.feita
          ? 'cumprida ✅' : 'complete 1 fase ou 1 chefão') + '</span>';
  }

  /* ---------- mundos ---------- */
  var mundoAtual = null;
  function desenharMundos() {
    var box = $('jg-mundos');
    box.innerHTML = '';
    MUNDOS.forEach(function (m) {
      var feitas = m.fases.filter(function (f) { return estrelasFase(f) > 0; }).length;
      var pct = Math.round(feitas / m.fases.length * 100);
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'jg-mundo';
      b.style.background = 'linear-gradient(150deg,' + m.cor + ',#05201C)';
      b.innerHTML = '<span class="jg-mundo-icone">' + m.icone + '</span><strong>' + esc(m.nome) + '</strong>' +
        '<small>' + m.fases.length + ' fases · ' + feitas + ' concluída(s)' +
        (estado.chefes[m.slug] ? ' · 👑 chefão vencido' : '') + '</small>' +
        '<span class="jg-mundo-barra"><i style="width:' + pct + '%"></i></span>';
      b.addEventListener('click', function () { abrirMundo(m); });
      box.appendChild(b);
    });
  }
  function abrirMundo(m) {
    mundoAtual = m;
    $('jg-mapa-secao').hidden = false;
    $('jg-mapa-titulo').textContent = m.icone + ' ' + m.nome;
    $('jg-mapa-sub').textContent = m.fases.length + ' fases (uma por curso de ' + m.categoria +
      '). Toque numa fase para jogar a missão: 3 perguntas reais do curso, sem tempo obrigatório.';
    var caminho = $('jg-caminho');
    caminho.innerHTML = '';
    m.fases.forEach(function (f, idx) {
      var est = estrelasFase(f);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jg-fase' + (est > 0 ? ' feita' : '');
      b.innerHTML = '<span class="jg-no">' + f.icone + '</span><span><strong>Fase ' + (idx + 1) +
        ': ' + esc(f.titulo) + '</strong><small>' + esc(f.nivel) + ' · ' + esc(f.horas) +
        (concluidosCurso[f.id] ? ' · curso já concluído ✅' : '') + '</small>' +
        '<span class="jg-estrelas" aria-label="' + est + ' de 3 estrelas">' +
        '★★★'.slice(0, est) + '☆☆☆'.slice(0, 3 - est) + '</span></span>';
      b.addEventListener('click', function () { abrirMissao(m, f); });
      caminho.appendChild(b);
    });
    var chefe = document.createElement('button');
    chefe.type = 'button';
    chefe.className = 'jg-fase jg-chefe' + (estado.chefes[m.slug] ? ' feita' : '');
    chefe.innerHTML = '<span class="jg-no">👑</span><span><strong>Chefão do mundo</strong>' +
      '<small>8 perguntas sorteadas dos cursos deste mundo · acerte 5 ou mais para ganhar a medalha' +
      (estado.chefes[m.slug] ? ' · medalha conquistada 🏅' : '') + '</small></span>';
    chefe.addEventListener('click', function () { abrirChefao(m); });
    caminho.appendChild(chefe);
    $('jg-mapa-secao').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- missões ---------- */
  function carregarQuiz(m, cb) {
    if (window.JOGO_QUIZ && window.JOGO_QUIZ[m.slug]) return cb(window.JOGO_QUIZ[m.slug]);
    var s = document.createElement('script');
    s.src = './dados/' + m.slug + '.js?v=7.9';
    s.onload = function () { cb((window.JOGO_QUIZ || {})[m.slug] || {}); };
    s.onerror = function () { cb({}); };
    document.head.appendChild(s);
  }
  function sortear(lista, n) {
    var copia = lista.slice();
    for (var i = copia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = copia[i]; copia[i] = copia[j]; copia[j] = t;
    }
    return copia.slice(0, n);
  }
  function jogarPerguntas(titulo, objetivo, perguntas, aoTerminar, extrasHtml) {
    var box = $('jg-missao');
    box.hidden = false;
    var idx = 0, acertos = 0;
    function mostrar() {
      if (idx >= perguntas.length) return aoTerminar(acertos, box);
      var q = perguntas[idx];
      box.innerHTML = '<h2>' + esc(titulo) + '</h2><p>' + objetivo + '</p>' +
        '<p><strong>Pergunta ' + (idx + 1) + ' de ' + perguntas.length + '</strong> · acertos: ' + acertos + '</p>' +
        '<p style="font-size:1.15rem">' + esc(q.pergunta) + '</p><div class="jg-opcoes"></div>' +
        '<div class="jg-feedback" hidden></div>' + (extrasHtml || '');
      var opcoes = box.querySelector('.jg-opcoes');
      var fb = box.querySelector('.jg-feedback');
      sortear(q.opcoes.map(function (_, i) { return i; }), q.opcoes.length).forEach(function (oi, pos) {
        var op = q.opcoes[oi];
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'jg-opcao'; b.textContent = (pos + 1) + ') ' + op;
        b.setAttribute('data-i', oi);
        b.addEventListener('click', function () {
          var certa = oi === q.correta;
          if (certa) acertos++;
          anotarErro(q, certa);
          Array.prototype.forEach.call(opcoes.children, function (x) {
            var xi = Number(x.getAttribute('data-i'));
            x.disabled = true;
            if (xi === q.correta) x.classList.add('certa');
            else if (xi === oi) x.classList.add('errada');
          });
          fb.hidden = false;
          fb.innerHTML = (certa ? '✅ <strong>Acertou!</strong> ' : '💡 <strong>Quase!</strong> ') +
            esc(q.explicacao || '') +
            '<p><button type="button" id="jg-proxima">' +
            (idx + 1 >= perguntas.length ? 'Ver resultado' : 'Próxima pergunta') + '</button></p>';
          $('jg-proxima').addEventListener('click', function () { idx++; mostrar(); });
          $('jg-proxima').focus();
        });
        opcoes.appendChild(b);
      });
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    mostrar();
  }
  function anotarErro(q, certa) {
    if (!q.origem) return;
    estado.erros = estado.erros.filter(function (e) { return e.p !== q.pergunta; });
    if (!certa) estado.erros.unshift({ m: q.origem.m, f: q.origem.f, p: q.pergunta });
    estado.erros = estado.erros.slice(0, 40);
    salvar();
  }
  function marcar(m, id, lista) {
    return lista.map(function (q) { q.origem = { m: m.slug, f: id }; return q; });
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
    var b = $('jg-missao').hidden ? null : $('jg-missao').querySelectorAll('.jg-opcao')[Number(ev.key) - 1];
    if (b && !b.disabled) b.click();
  });
  function revisarErros() {
    var itens = estado.erros.slice(0, 5), perguntas = [], faltam = itens.length;
    if (!faltam) return;
    itens.forEach(function (e) {
      var m = MUNDOS.filter(function (x) { return x.slug === e.m; })[0];
      if (!m) { if (!--faltam) iniciar(); return; }
      carregarQuiz(m, function (quiz) {
        (quiz[e.f] || []).forEach(function (q) { if (q.pergunta === e.p) perguntas.push(marcar(m, e.f, [q])[0]); });
        if (!--faltam) iniciar();
      });
    });
    function iniciar() {
      if (!perguntas.length) return;
      jogarPerguntas('🔁 Revisão dos erros', 'Perguntas que você errou. Acertou, ela sai da lista.',
        perguntas, function (acertos, box) {
          estado.xp += acertos * 5;
          if (acertos) marcarDia();
          salvar(); desenharHud();
          box.innerHTML = '<h2>🔁 Revisão feita</h2><p>Você acertou ' + acertos + ' de ' + perguntas.length +
            ' e ganhou <strong>+' + (acertos * 5) + ' XP</strong>.</p><p><button type="button" id="jg-voltar">Fechar</button></p>';
          $('jg-voltar').addEventListener('click', function () { box.hidden = true; });
        });
    }
  }
  function proximaFase() {
    var lista = MUNDOS.slice().sort(function (a, b) { return (b.slug === estado.ultimo) - (a.slug === estado.ultimo); });
    for (var i = 0; i < lista.length; i++) {
      for (var k = 0; k < lista[i].fases.length; k++) {
        if (!estrelasFase(lista[i].fases[k])) return { m: lista[i], f: lista[i].fases[k] };
      }
    }
    return null;
  }
  function jogarFase(m, f) { abrirMundo(m); abrirMissao(m, f); }
  function semAcento(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  $('jg-continuar').addEventListener('click', function () {
    var p = proximaFase();
    if (p) jogarFase(p.m, p.f);
  });
  $('jg-revisar').addEventListener('click', revisarErros);
  $('jg-busca').addEventListener('input', function () {
    var termo = semAcento(this.value.trim()), box = $('jg-resultados');
    box.innerHTML = '';
    if (termo.length < 2) return;
    var achados = [];
    MUNDOS.forEach(function (m) { m.fases.forEach(function (f) {
      if (semAcento(f.titulo).indexOf(termo) >= 0) achados.push({ m: m, f: f });
    }); });
    if (!achados.length) box.textContent = 'Nenhum curso com esse nome.';
    achados.slice(0, 8).forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = a.f.icone + ' ' + a.f.titulo;
      b.addEventListener('click', function () { jogarFase(a.m, a.f); });
      box.appendChild(b);
    });
  });
  function abrirMissao(m, f) {
    estado.ultimo = m.slug;
    carregarQuiz(m, function (quiz) {
      var perguntas = marcar(m, f.id, sortear(quiz[f.id] || [], 3));
      if (!perguntas.length) return;
      var extras = '<p>📚 <a href="../#/curso/' + encodeURIComponent(f.id) + '">Abrir o curso ' +
        esc(f.titulo) + '</a> · 🛠️ <a href="' + esc(f.rel) + '">' + esc(f.relNome) + '</a></p>';
      jogarPerguntas('🎯 Missão: ' + f.titulo,
        esc(f.descricao) + ' Acerte pelo menos 2 de 3 para concluir a fase e ganhar estrelas.',
        perguntas, function (acertos, box) {
          var estrelas = acertos; /* 3 acertos = 3 estrelas */
          if (acertos >= 2) {
            var antes = estado.fases[f.id] ? estado.fases[f.id].estrelas : 0;
            var ganhoXp = antes >= estrelas ? 5 : 30 + acertos * 10;
            estado.fases[f.id] = { estrelas: Math.max(antes, estrelas), acertos: acertos };
            estado.xp += ganhoXp;
            if (antes === 0) estado.moedas += 10;
            marcarDia(); salvar();
            box.innerHTML = '<h2>🎉 Fase concluída!</h2><p class="jg-estrelas" style="font-size:1.8rem">' +
              '★★★'.slice(0, estrelas) + '☆☆☆'.slice(0, 3 - estrelas) + '</p>' +
              '<p>Você acertou ' + acertos + ' de 3 e ganhou <strong>+' + ganhoXp + ' XP</strong>' +
              (antes === 0 ? ' e <strong>+10 moedas</strong> do jogo' : '') +
              '. Nível atual: ' + nivel() + '.</p>' + extras +
              '<p><button type="button" id="jg-voltar">Voltar ao mapa</button></p>';
          } else {
            box.innerHTML = '<h2>💪 Quase lá!</h2><p>Você acertou ' + acertos +
              ' de 3. Sem punição: leia as explicações, abra a aula e tente de novo com outras perguntas.</p>' +
              extras + '<p><button type="button" id="jg-tentar">Tentar de novo</button> ' +
              '<button type="button" id="jg-voltar">Voltar ao mapa</button></p>';
            $('jg-tentar').addEventListener('click', function () { abrirMissao(m, f); });
          }
          $('jg-voltar').addEventListener('click', function () {
            box.hidden = true; desenharHud(); desenharMundos(); abrirMundo(m);
          });
          desenharHud();
        }, extras);
    });
  }
  function abrirChefao(m) {
    carregarQuiz(m, function (quiz) {
      var todas = [];
      m.fases.forEach(function (f) {
        marcar(m, f.id, quiz[f.id] || []).forEach(function (q) { todas.push(q); });
      });
      var perguntas = sortear(todas, 8);
      var extras = '<p>📝 Treine também no <a href="' + esc(m.chefeLink) + '">' + esc(m.chefeNome) + '</a>.</p>';
      jogarPerguntas('👑 Chefão: ' + m.nome,
        '8 perguntas sorteadas dos ' + m.fases.length + ' cursos deste mundo. Acerte 5 ou mais para vencer e ganhar a medalha do mundo.',
        perguntas, function (acertos, box) {
          if (acertos >= 5) {
            var primeira = !estado.chefes[m.slug];
            estado.chefes[m.slug] = { acertos: acertos, data: hoje() };
            estado.xp += primeira ? 100 : 20;
            if (primeira) estado.moedas += 50;
            marcarDia(); salvar();
            box.innerHTML = '<h2>🏅 Chefão vencido!</h2><p>Você acertou ' + acertos +
              ' de 8 e conquistou a medalha de <strong>' + esc(m.nome) + '</strong>' +
              (primeira ? ' (+100 XP e +50 moedas)' : ' (+20 XP)') + '.</p>' + extras +
              '<p><button type="button" id="jg-voltar">Voltar ao mapa</button></p>';
          } else {
            box.innerHTML = '<h2>👑 O chefão venceu desta vez</h2><p>Você acertou ' + acertos +
              ' de 8 (precisa de 5). Estude as fases do mundo e tente de novo — sem punição.</p>' + extras +
              '<p><button type="button" id="jg-tentar">Tentar de novo</button> ' +
              '<button type="button" id="jg-voltar">Voltar ao mapa</button></p>';
            $('jg-tentar').addEventListener('click', function () { abrirChefao(m); });
          }
          $('jg-voltar').addEventListener('click', function () {
            box.hidden = true; desenharHud(); desenharMundos(); abrirMundo(m);
          });
          desenharHud();
        }, extras);
    });
  }

  /* ---------- avatar, conquistas, zerar ---------- */
  var CORES = ['#0B4F4A', '#E4572E', '#E9B44C', '#1D6FB8', '#7C4DBD', '#C2185B'];
  var CHAPEUS = [['🎓', 0], ['🧢', 20], ['👑', 100], ['🚀', 60], ['🎧', 40], ['⭐', 30]];
  $('jg-avatar-btn').addEventListener('click', function () {
    var p = $('jg-painel-extra');
    p.innerHTML = '<h3>Seu personagem</h3><p><span class="jg-avatar" style="color:' +
      esc(estado.avatar.cor) + '">' + esc(estado.avatar.chapeu) + '🧑</span></p>' +
      '<p><strong>Cor:</strong></p><div class="jg-cores">' + CORES.map(function (c) {
        return '<button type="button" class="jg-cor" data-cor="' + c + '" style="background:' + c +
          '" aria-pressed="' + (estado.avatar.cor === c) + '" aria-label="Cor ' + c + '"></button>';
      }).join('') + '</div><p><strong>Chapéu</strong> (moedas só do jogo, sem dinheiro real):</p>' +
      '<div class="jg-cores">' + CHAPEUS.map(function (ch) {
        return '<button type="button" data-chapeu="' + ch[0] + '" data-custo="' + ch[1] + '">' +
          ch[0] + (!ch[1] ? ' · grátis' : estado.chapeus.indexOf(ch[0]) >= 0 ? ' · seu ✅' : ' · ' + ch[1] + '🪙') + '</button>';
      }).join('') + '</div><p id="jg-avatar-msg"></p>';
    p.querySelectorAll('[data-cor]').forEach(function (b) {
      b.addEventListener('click', function () {
        estado.avatar.cor = b.getAttribute('data-cor'); salvar(); desenharHud();
        $('jg-avatar-btn').click();
      });
    });
    p.querySelectorAll('[data-chapeu]').forEach(function (b) {
      b.addEventListener('click', function () {
        var custo = Number(b.getAttribute('data-custo'));
        var chapeu = b.getAttribute('data-chapeu');
        if (custo > 0 && estado.chapeus.indexOf(chapeu) < 0) {
          if (estado.moedas < custo) {
            $('jg-avatar-msg').textContent = 'Faltam moedas do jogo: complete fases para ganhar mais.';
            return;
          }
          estado.moedas -= custo;
          estado.chapeus.push(chapeu);
        }
        estado.avatar.chapeu = chapeu; salvar(); desenharHud();
        $('jg-avatar-btn').click();
      });
    });
  });
  $('jg-conquistas-btn').addEventListener('click', function () {
    $('jg-painel-extra').innerHTML = '<h3>🏅 Conquistas</h3><ul>' +
      conquistas().map(function (c) {
        return '<li>' + (c[1] ? '✅' : '⬜') + ' ' + esc(c[0]) + '</li>';
      }).join('') + '</ul>';
  });
  $('jg-zerar').addEventListener('click', function () {
    if (!window.confirm('Zerar o progresso do jogo neste aparelho? O progresso dos cursos não é apagado.')) return;
    var dono = estado.dono;
    estado = novoEstado(); estado.dono = dono;
    salvar(); desenharHud(); desenharMundos();
    $('jg-mapa-secao').hidden = true; $('jg-missao').hidden = true;
  });

  /* ---------- entrada ---------- */
  desenharHud();
  desenharMundos();
  baixar();
  var hash = location.hash || '';
  var mf = hash.match(/fase=([a-z0-9-]+)/);
  var mm = hash.match(/mundo=([a-z0-9-]+)/);
  if (mf) {
    for (var i = 0; i < MUNDOS.length; i++) {
      var f = MUNDOS[i].fases.filter(function (x) { return x.id === mf[1]; })[0];
      if (f) { abrirMundo(MUNDOS[i]); abrirMissao(MUNDOS[i], f); break; }
    }
  } else if (mm) {
    var m2 = MUNDOS.filter(function (x) { return x.slug === mm[1]; })[0];
    if (m2) abrirMundo(m2);
  }
})();
