/* ============================================================================
   AulaPE Extras v7.3 (25/12/2026) — camada cliente sobre o app + aulape-plus.js.
   Vanilla JS, sem dependências e sem serviço externo. Carregar DEPOIS do
   bundle e do aulape-plus.js, com defer. Compatível com a CSP atual
   (script-src 'self'; style-src 'unsafe-inline'). Injeção DOM defensiva:
   se uma âncora não existir, o recurso não aparece e nada quebra.
   Recursos: rodapé institucional · ofensiva/meta/progresso geral ·
   backup do progresso (exportar/importar JSON) · compartilhar no WhatsApp
   ao concluir · certificado frente+verso com QR Code de verificação
   (QR gerado aqui no aparelho, sem API externa).
   ============================================================================ */
(function () {
  'use strict';
  if (window.__aulapeExtras) return;
  window.__aulapeExtras = true;
  var SITE = 'https://aulape.github.io/';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function lsGet(k, padrao) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#apx-toast');
    if (!t) { t = el('div', 'ap-toast'); t.id = 'apx-toast'; t.setAttribute('data-aulape-plus', '1'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('ap-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('ap-show'); }, 3800);
  }

  /* ---------------- catálogo e progresso (mesmas chaves do app/plus) ---------------- */
  function catalogo() {
    try { if (window.AulaPEPlus && AulaPEPlus.cursos) return AulaPEPlus.cursos(); } catch (e) {}
    return [];
  }
  function porId() {
    var m = {}; catalogo().forEach(function (c) { m[c.id] = c; }); return m;
  }
  function chavesProg() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('aulape_v6_prog_') === 0) out.push(k);
      }
    } catch (e) {}
    return out;
  }
  function progresso() {
    var contas = chavesProg().filter(function (k) { return k !== 'aulape_v6_prog_guest'; });
    if (contas.length === 1) return lsGet(contas[0], {}) || {};
    if (contas.length > 1) {
      /* Várias contas neste aparelho: usa a de maior avanço (só leitura). */
      var melhor = {}, maior = -1;
      contas.forEach(function (k) {
        var p = lsGet(k, {}) || {}, n = totalFeitos(p);
        if (n > maior) { maior = n; melhor = p; }
      });
      return melhor;
    }
    return lsGet('aulape_v6_prog_guest', {}) || {};
  }
  function totalFeitos(prog) {
    var n = 0;
    Object.keys(prog || {}).forEach(function (id) {
      var p = prog[id] || {};
      n += (p.aulas || []).length + (p.quizOk ? 1 : 0);
    });
    return n;
  }
  function concluido(c, prog) {
    var p = (prog || {})[c.id];
    return !!(p && p.quizOk && (p.aulas || []).length >= c.totalAulas);
  }
  function nomeAluno() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('aulape_v6_curriculo_') === 0) {
          var cv = lsGet(k, {}) || {};
          if ((cv.nome || '').trim()) return cv.nome.trim();
        }
      }
    } catch (e) {}
    return '';
  }
  function certs() {
    try { if (window.AulaPEPlus && AulaPEPlus.certificados) return AulaPEPlus.certificados() || {}; } catch (e) {}
    return {};
  }

  /* ---------------- QR Code (byte, correção M, versões 1-6, máscara 0) ----------------
     Implementação própria compacta, testada contra gerador de referência.
     Capacidade: até 106 bytes — o link de verificação tem ~54. */
  var QR_TABELA = { /* versao: [codewords totais, ec por bloco, nº de blocos] */
    1: [26, 10, 1], 2: [44, 16, 1], 3: [70, 26, 1],
    4: [100, 18, 2], 5: [134, 24, 2], 6: [172, 16, 4]
  };
  var QR_ALINHA = { 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };
  var gfExp = [], gfLog = [];
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { gfExp[i] = x; gfLog[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) gfExp[j] = gfExp[j - 255];
  })();
  function gfMul(a, b) { return (a && b) ? gfExp[gfLog[a] + gfLog[b]] : 0; }
  function rsGerador(n) {
    var p = [1];
    for (var i = 0; i < n; i++) {
      var q = [1, gfExp[i]], r = new Array(p.length + 1).fill(0);
      for (var a = 0; a < p.length; a++) for (var b = 0; b < 2; b++) r[a + b] ^= gfMul(p[a], q[b]);
      p = r;
    }
    return p;
  }
  function rsEc(dados, n) {
    var gen = rsGerador(n), resto = new Array(n).fill(0);
    dados.forEach(function (byte) {
      var fator = byte ^ resto.shift(); resto.push(0);
      if (fator) for (var i = 0; i < n; i++) resto[i] ^= gfMul(gen[i + 1], fator);
    });
    return resto;
  }
  function qrMatriz(texto) {
    var bytes = Array.prototype.slice.call(new TextEncoder().encode(texto));
    var versao = 0, dadosCap = 0;
    for (var v = 1; v <= 6; v++) {
      var t = QR_TABELA[v], cap = t[0] - t[1] * t[2];
      if (bytes.length + 2 <= cap) { versao = v; dadosCap = cap; break; }
    }
    if (!versao) return null;
    var bits = [];
    function empurra(valor, n) { for (var i = n - 1; i >= 0; i--) bits.push((valor >> i) & 1); }
    empurra(0x4, 4); empurra(bytes.length, 8);
    bytes.forEach(function (b) { empurra(b, 8); });
    var maxBits = dadosCap * 8;
    empurra(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8) bits.push(0);
    var dados = [];
    for (var i = 0; i < bits.length; i += 8) {
      var byte = 0; for (var j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dados.push(byte);
    }
    for (var pad = 0xec; dados.length < dadosCap; pad ^= 0xec ^ 0x11) dados.push(pad);
    var tab = QR_TABELA[versao], ecPorBloco = tab[1], nBlocos = tab[2];
    var curto = Math.floor(dadosCap / nBlocos), longos = dadosCap % nBlocos;
    var blocos = [], ecs = [], pos = 0;
    for (var b = 0; b < nBlocos; b++) {
      var tam = curto + (b >= nBlocos - longos ? 1 : 0);
      var bloco = dados.slice(pos, pos + tam); pos += tam;
      blocos.push(bloco); ecs.push(rsEc(bloco, ecPorBloco));
    }
    var final = [];
    var maiorBloco = Math.max.apply(null, blocos.map(function (x) { return x.length; }));
    for (i = 0; i < maiorBloco; i++) blocos.forEach(function (bl) { if (i < bl.length) final.push(bl[i]); });
    for (i = 0; i < ecPorBloco; i++) ecs.forEach(function (ec) { final.push(ec[i]); });
    var fluxo = [];
    final.forEach(function (byte) { empurraFluxo(byte); });
    function empurraFluxo(byte) { for (var k = 7; k >= 0; k--) fluxo.push((byte >> k) & 1); }
    var restoBits = versao === 1 ? 0 : 7;
    for (i = 0; i < restoBits; i++) fluxo.push(0);

    var size = 17 + 4 * versao;
    var m = [], func = [];
    for (i = 0; i < size; i++) { m.push(new Array(size).fill(0)); func.push(new Array(size).fill(false)); }
    function set(x, y, val) { if (x >= 0 && x < size && y >= 0 && y < size) { m[y][x] = val; func[y][x] = true; } }
    function buscador(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, (d !== 2 && d !== 4) ? 1 : 0);
      }
    }
    buscador(3, 3); buscador(size - 4, 3); buscador(3, size - 4);
    for (i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0 ? 1 : 0); set(6, i, i % 2 === 0 ? 1 : 0); }
    var centros = QR_ALINHA[versao] || [];
    centros.forEach(function (cy) {
      centros.forEach(function (cx) {
        if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) return;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1 ? 1 : 0);
        }
      });
    });
    /* reserva formato */
    for (i = 0; i < 9; i++) { if (!func[8][i]) set(i, 8, 0); if (!func[i][8]) set(8, i, 0); }
    for (i = 0; i < 8; i++) { set(size - 1 - i, 8, 0); set(8, size - 1 - i, 0); }
    set(8, size - 8, 1); /* módulo escuro */
    /* dados em zigue-zague, máscara 0: (linha+coluna) par inverte */
    var idx = 0;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var k2 = 0; k2 < 2; k2++) {
          var x = col - k2;
          var y = ((col + 1) & 2) === 0 ? size - 1 - vert : vert;
          if (!func[y][x]) {
            var bit = idx < fluxo.length ? fluxo[idx++] : 0;
            if ((x + y) % 2 === 0) bit ^= 1;
            m[y][x] = bit;
          }
        }
      }
    }
    /* formato: EC M (00) + máscara 0 (000), BCH(15,5), máscara 0x5412 */
    var fmtDados = 0, resto = fmtDados;
    for (i = 0; i < 10; i++) resto = (resto << 1) ^ (((resto >> 9) & 1) * 0x537);
    var fmt = ((fmtDados << 10) | (resto & 0x3ff)) ^ 0x5412;
    function fmtBit(n) { return (fmt >> n) & 1; }
    for (i = 0; i <= 5; i++) set(8, i, fmtBit(i));
    set(8, 7, fmtBit(6)); set(8, 8, fmtBit(7)); set(7, 8, fmtBit(8));
    for (i = 9; i < 15; i++) set(14 - i, 8, fmtBit(i));
    for (i = 0; i < 8; i++) set(size - 1 - i, 8, fmtBit(i));
    for (i = 8; i < 15; i++) set(8, size - 15 + i, fmtBit(i));
    set(8, size - 8, 1);
    return m;
  }
  function qrSvg(texto, px) {
    var m = qrMatriz(texto);
    if (!m) return '';
    var size = m.length, margem = 4, total = size + margem * 2, d = '';
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      if (m[y][x]) d += 'M' + (x + margem) + ' ' + (y + margem) + 'h1v1h-1z';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px +
      '" viewBox="0 0 ' + total + ' ' + total + '" role="img" aria-label="QR Code de verificação">' +
      '<rect width="' + total + '" height="' + total + '" fill="#fff"/><path d="' + d + '" fill="#0f172a"/></svg>';
  }

  /* ---------------- certificado frente + verso ---------------- */
  function certificadoHtml(curso, nome, codigo) {
    var aulas = (window.AULAPE_AULAS && AULAPE_AULAS[curso.id]) || [];
    var linkVerif = codigo ? SITE + '#/verificar/' + codigo : SITE + 'cursos/' + curso.id + '/';
    var data = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    var listaAulas = aulas.length
      ? '<ol>' + aulas.map(function (t) { return '<li>' + escHtml(t) + '</li>'; }).join('') + '</ol>'
      : '<p>Conteúdo programático conforme a página do curso em aulape.github.io/cursos/' + escHtml(curso.id) + '/</p>';
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' +
      '<title>Certificado — ' + escHtml(curso.titulo) + ' — AulaPE</title><style>' +
      '@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Georgia,"Times New Roman",serif;color:#0f172a}' +
      '.pagina{width:297mm;height:210mm;padding:16mm 18mm;page-break-after:always;position:relative;background:#fff}' +
      '.moldura{border:3px solid #0B4F4A;outline:1px solid #E9B44C;outline-offset:5px;height:100%;padding:10mm 14mm;text-align:center}' +
      'h1{font-size:30pt;margin:4mm 0 2mm;color:#083F3A}h2{font-size:17pt;margin:0 0 5mm;color:#083F3A;text-align:left}' +
      '.nome{font-size:24pt;font-weight:bold;margin:6mm 0;border-bottom:1px solid #cbd5e1;padding-bottom:3mm}' +
      '.curso{font-size:19pt;font-weight:bold;color:#0B4F4A}.txt{font-size:12.5pt;line-height:1.55}' +
      '.rodape{display:flex;justify-content:space-between;align-items:flex-end;margin-top:8mm;font-size:10.5pt;text-align:left}' +
      '.verso{text-align:left;font-family:system-ui,sans-serif}.verso ol{font-size:12pt;line-height:1.7;margin:3mm 0 5mm}' +
      '.grade{display:flex;gap:10mm}.grade>div:first-child{flex:1}.qr{text-align:center;font-size:9.5pt;word-break:break-all;max-width:52mm}' +
      '.selo{font-size:10pt;letter-spacing:2px;text-transform:uppercase;color:#64748b}' +
      '@media print{.noprint{display:none}}' +
      '.noprint{position:fixed;top:10px;right:10px;z-index:9}.noprint button{background:#0B4F4A;color:#fff;border:0;border-radius:10px;padding:12px 18px;font-size:15px;font-weight:700;cursor:pointer}' +
      '</style></head><body>' +
      '<div class="noprint"><button onclick="window.print()">Imprimir / salvar em PDF</button></div>' +
      /* FRENTE */
      '<section class="pagina"><div class="moldura">' +
      '<div class="selo">AulaPE · cursos gratuitos</div><h1>Certificado de Conclusão</h1>' +
      '<p class="txt">Certificamos que</p><div class="nome">' + escHtml(nome) + '</div>' +
      '<p class="txt">concluiu o curso livre <span class="curso">' + escHtml(curso.titulo) + '</span><br>' +
      'com carga horária de <strong>' + escHtml(curso.horas) + '</strong>, concluindo todas as aulas e sendo aprovado(a) ' +
      'na avaliação final (mínimo de 60% de acertos).</p>' +
      '<div class="rodape"><div>Recife/PE, ' + data + '<br>AulaPE — aulape.github.io · @aulapeoficial</div>' +
      '<div>' + (codigo ? 'Código de verificação<br><strong>' + escHtml(codigo) + '</strong>' : 'Código de verificação emitido na conta do aluno') + '</div></div>' +
      '</div></section>' +
      /* VERSO */
      '<section class="pagina"><div class="moldura verso">' +
      '<h2>Conteúdo programático — ' + escHtml(curso.titulo) + '</h2><div class="grade"><div>' +
      listaAulas +
      '<p class="txt"><strong>Carga horária:</strong> ' + escHtml(curso.horas) + ' · <strong>Nível:</strong> ' + escHtml(curso.nivel || '') +
      ' · <strong>Categoria:</strong> ' + escHtml(curso.categoria || '') + '</p>' +
      '<p class="txt"><strong>Critério de aprovação:</strong> conclusão de todas as aulas e acerto mínimo de 60% na avaliação final ' +
      '(5 perguntas sorteadas do banco do curso).</p>' +
      '<p class="txt" style="font-size:10pt;color:#475569">Curso livre de atualização e aperfeiçoamento, nos termos da Lei nº 9.394/96 (LDB). ' +
      'Este certificado comprova a conclusão do curso na plataforma AulaPE; não é diploma de ensino fundamental, médio, técnico ou superior ' +
      'e não possui reconhecimento do MEC. A aceitação para horas complementares ou fins profissionais depende das regras da instituição que o recebe.</p>' +
      '</div><div class="qr">' + qrSvg(linkVerif, 170) +
      '<p>Confira a autenticidade<br><strong>' + escHtml(linkVerif) + '</strong>' +
      (codigo ? '<br>Código: <strong>' + escHtml(codigo) + '</strong>' : '') + '</p></div></div>' +
      '</div></section></body></html>';
  }
  function abrirCertificado(cursoId) {
    var curso = porId()[cursoId];
    if (!curso) { toast('Curso não encontrado neste aparelho.'); return; }
    var nome = nomeAluno();
    if (!nome) {
      nome = (window.prompt('Nome completo para o certificado:', '') || '').trim();
      if (!nome) return;
    }
    var codigo = certs()[cursoId] || '';
    var htmlDoc = certificadoHtml(curso, nome, codigo);
    var w = window.open('', '_blank');
    if (w && w.document) { w.document.open(); w.document.write(htmlDoc); w.document.close(); }
    else {
      var blob = new Blob([htmlDoc], { type: 'text/html' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'certificado-aulape-' + cursoId + '.html';
      document.body.appendChild(a); a.click(); a.remove();
      toast('Certificado baixado em HTML: abra e use Imprimir / salvar em PDF.');
    }
  }

  /* ---------------- ofensiva, meta e progresso geral ---------------- */
  function hoje() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function registrarEstudo(prog) {
    var reg = lsGet('aulape_v8_estudo', null) || { dias: [], ultimoTotal: null, inicioDia: null, diaAtual: null };
    var total = totalFeitos(prog), dia = hoje();
    if (reg.ultimoTotal === null) { /* primeira vez: não inventa passado */
      reg.ultimoTotal = total; reg.inicioDia = total; reg.diaAtual = dia;
      if (total > 0 && reg.dias.indexOf(dia) < 0) reg.dias.push(dia);
    } else {
      if (reg.diaAtual !== dia) { reg.diaAtual = dia; reg.inicioDia = reg.ultimoTotal; }
      if (total > reg.ultimoTotal && reg.dias.indexOf(dia) < 0) reg.dias.push(dia);
      reg.ultimoTotal = Math.max(reg.ultimoTotal, total);
    }
    reg.dias = reg.dias.slice(-370);
    lsSet('aulape_v8_estudo', reg);
    return reg;
  }
  function ofensiva(reg) {
    var dias = {};
    (reg.dias || []).forEach(function (d) { dias[d] = true; });
    var n = 0, d = new Date();
    if (!dias[hoje()]) d.setDate(d.getDate() - 1); /* hoje ainda pode estudar */
    for (;;) {
      var chave = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (!dias[chave]) break;
      n++; d.setDate(d.getDate() - 1);
    }
    return n;
  }

  /* ---------------- backup do progresso ---------------- */
  function exportarBackup() {
    var dados = { app: 'AulaPE', tipo: 'backup-progresso', versao: 1, exportadoEm: new Date().toISOString(), chaves: {} };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (/^aulape_v6_(prog|curriculo)_/.test(k) || /^aulape_v7_certs_/.test(k) || k === 'aulape_v8_estudo') {
          dados.chaves[k] = lsGet(k, null);
        }
      }
    } catch (e) {}
    var blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'aulape-backup-progresso-' + hoje() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast('Backup baixado. Guarde o arquivo: ele restaura progresso, certificados e currículo neste aparelho.');
  }
  function mesclarProg(a, b) {
    var out = {};
    [a || {}, b || {}].forEach(function (fonte) {
      Object.keys(fonte).forEach(function (id) {
        var atual = out[id] || { aulas: [], quizOk: false, quizScore: 0 };
        var novo = fonte[id] || {};
        var aulas = {};
        (atual.aulas || []).concat(novo.aulas || []).forEach(function (x) { aulas[x] = true; });
        out[id] = {
          aulas: Object.keys(aulas).map(function (x) { return isNaN(+x) ? x : +x; }),
          quizOk: !!(atual.quizOk || novo.quizOk),
          quizScore: Math.max(atual.quizScore || 0, novo.quizScore || 0)
        };
      });
    });
    return out;
  }
  function validarBackup(obj) {
    if (!obj || typeof obj !== 'object' || obj.app !== 'AulaPE' || obj.tipo !== 'backup-progresso') return 'Arquivo não é um backup da AulaPE.';
    if (!obj.chaves || typeof obj.chaves !== 'object' || Array.isArray(obj.chaves)) return 'Backup sem dados de progresso.';
    var chaves = Object.keys(obj.chaves);
    if (!chaves.length) return 'Backup vazio.';
    for (var i = 0; i < chaves.length; i++) {
      var k = chaves[i];
      if (!(/^aulape_v6_(prog|curriculo)_/.test(k) || /^aulape_v7_certs_/.test(k) || k === 'aulape_v8_estudo')) {
        return 'Backup contém chave inesperada (' + k + '). Nada foi alterado.';
      }
      var v = obj.chaves[k];
      if (!v || typeof v !== 'object' || Array.isArray(v)) return 'Backup com dados inválidos em ' + k + '. Nada foi alterado.';
      if (k.indexOf('aulape_v6_prog_') === 0) {
        var ids = Object.keys(v);
        for (var j = 0; j < ids.length; j++) {
          var p = v[ids[j]];
          if (!p || typeof p !== 'object' || !Array.isArray(p.aulas)) return 'Progresso inválido no curso ' + ids[j] + '. Nada foi alterado.';
        }
      }
    }
    return null;
  }
  function importarBackup(arquivo) {
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onload = function () {
      var obj;
      try { obj = JSON.parse(String(leitor.result || '')); }
      catch (e) { toast('❌ Arquivo inválido: não é um backup legível. Seu progresso atual não foi alterado.'); return; }
      var erro = validarBackup(obj);
      if (erro) { toast('❌ ' + erro + ' Seu progresso atual não foi alterado.'); return; }
      Object.keys(obj.chaves).forEach(function (k) {
        if (k.indexOf('aulape_v6_prog_') === 0) lsSet(k, mesclarProg(lsGet(k, {}) || {}, obj.chaves[k]));
        else if (k.indexOf('aulape_v7_certs_') === 0) {
          var atual = lsGet(k, {}) || {}, novo = obj.chaves[k];
          Object.keys(novo).forEach(function (id) { if (!atual[id]) atual[id] = novo[id]; });
          lsSet(k, atual);
        } else if (k === 'aulape_v8_estudo') {
          var regA = lsGet(k, { dias: [] }) || { dias: [] }, regN = obj.chaves[k];
          var dias = {};
          (regA.dias || []).concat(regN.dias || []).forEach(function (d) { dias[d] = true; });
          regA.dias = Object.keys(dias).sort().slice(-370);
          lsSet(k, regA);
        } else if (!lsGet(k, null)) lsSet(k, obj.chaves[k]); /* currículo: só se ainda não houver */
      });
      toast('✅ Backup importado e mesclado com o progresso atual. Recarregando…');
      setTimeout(function () { location.reload(); }, 1200);
    };
    leitor.onerror = function () { toast('❌ Não consegui ler o arquivo. Seu progresso atual não foi alterado.'); };
    leitor.readAsText(arquivo);
  }

  /* ---------------- WhatsApp ---------------- */
  function linkWhats(texto) { return 'https://wa.me/?text=' + encodeURIComponent(texto); }
  function textoConclusao(curso) {
    return '🎓 Concluí o curso "' + curso.titulo + '" (' + curso.horas + ') na AulaPE, plataforma de cursos gratuitos com quiz e certificado. ' +
      'Comece grátis, sem cadastro na primeira aula: ' + SITE + 'cursos/' + curso.id + '/';
  }
  function botaoWhats(curso, rotulo) {
    var a = el('a', 'ap-btn2', rotulo || 'Compartilhar no WhatsApp');
    a.href = linkWhats(textoConclusao(curso));
    a.target = '_blank'; a.rel = 'noopener';
    return a;
  }

  /* Vídeo próprio/CC: no APK baixa para offline (ponte AulaPEApp, que só
     aceita MP4 de aulape.github.io/videos/); no navegador, download comum
     do arquivo próprio. Vídeo de terceiro nunca passa por aqui. */
  function baixarProprio(url, titulo) {
    if (window.AulaPEApp && AulaPEApp.baixarVideo) {
      AulaPEApp.baixarVideo(url, titulo || 'Vídeo AulaPE');
    } else {
      var a = document.createElement('a');
      a.href = url; a.download = '';
      document.body.appendChild(a); a.click(); a.remove();
      toast('Baixando o vídeo próprio da AulaPE. No app Android ele fica em ⬇ Offline.');
    }
  }

  /* ---------------- painel no catálogo ---------------- */
  var painelSig = '';
  function painel() {
    var busca = $('#course-search');
    var existente = $('#ap-extras');
    if (!busca) { if (existente) existente.remove(); painelSig = ''; return; }
    var cursos = catalogo();
    if (!cursos.length) return;
    var prog = progresso();
    var reg = registrarEstudo(prog);
    var feitos = cursos.filter(function (c) { return concluido(c, prog); });
    var totalItens = cursos.reduce(function (s, c) { return s + c.totalAulas + 1; }, 0);
    var itensFeitos = Math.min(totalFeitos(prog), totalItens);
    var pctGeral = totalItens ? Math.round(itensFeitos / totalItens * 100) : 0;
    var hojeFeitos = Math.max(0, totalFeitos(prog) - (reg.inicioDia != null ? reg.inicioDia : totalFeitos(prog)));
    var sig = [totalFeitos(prog), ofensiva(reg), hojeFeitos, feitos.map(function (c) { return c.id; }).join(','),
               Object.keys(certs()).length].join('|');
    if (existente && sig === painelSig) return;
    painelSig = sig;
    var painelEl = existente;
    if (!painelEl) {
      painelEl = el('section', 'ap-panel'); painelEl.id = 'ap-extras';
      painelEl.setAttribute('data-aulape-plus', '1');
      painelEl.setAttribute('aria-label', 'Seu ritmo de estudo e backup do progresso');
      var trilhas = $('#ap-trilhas');
      if (trilhas && trilhas.parentNode) trilhas.parentNode.insertBefore(painelEl, trilhas);
      else {
        var ancora = busca;
        for (var i = 0; i < 6 && ancora.parentNode; i++) {
          ancora = ancora.parentNode;
          if (ancora.className && /rounded-3xl/.test(ancora.className)) break;
        }
        if (!ancora.parentNode) return;
        ancora.parentNode.insertBefore(painelEl, ancora);
      }
    }
    painelEl.textContent = '';
    var streak = ofensiva(reg);
    painelEl.appendChild(el('h2', null, '🔥 Seu ritmo de estudo'));
    painelEl.appendChild(el('p', 'ap-sub',
      (streak > 0 ? 'Ofensiva: ' + streak + (streak === 1 ? ' dia' : ' dias') + ' de estudo seguidos. ' : 'Comece hoje sua ofensiva: conclua 1 aula ou quiz. ') +
      'Meta de hoje: ' + (hojeFeitos > 0 ? 'cumprida ✅ (' + hojeFeitos + (hojeFeitos === 1 ? ' item concluído' : ' itens concluídos') + ')' : 'concluir 1 aula ou quiz') +
      '. Progresso geral: ' + feitos.length + ' de ' + cursos.length + ' cursos concluídos (' + pctGeral + '% de aulas+quizzes).'));
    var bar = el('div', 'ap-bar' + (pctGeral >= 100 ? ' ap-done' : ''));
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuenow', String(pctGeral));
    bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-label', 'Progresso geral: ' + pctGeral + '%');
    var fill = el('i'); fill.style.width = pctGeral + '%'; bar.appendChild(fill);
    painelEl.appendChild(bar);

    var row = el('div', 'ap-row');
    var bExp = el('button', 'ap-btn2', '⬇ Backup do progresso'); bExp.type = 'button';
    bExp.addEventListener('click', exportarBackup);
    row.appendChild(bExp);
    var rotuloImp = el('label', 'ap-btn2', '⬆ Importar backup');
    rotuloImp.style.cursor = 'pointer';
    var input = document.createElement('input');
    input.type = 'file'; input.accept = 'application/json,.json'; input.style.display = 'none';
    input.setAttribute('aria-label', 'Importar arquivo de backup do progresso');
    input.addEventListener('change', function () { importarBackup(input.files && input.files[0]); input.value = ''; });
    rotuloImp.appendChild(input);
    row.appendChild(rotuloImp);
    var aSim = el('a', 'ap-btn2', '⚡ Simulados gratuitos'); aSim.href = './simulados/';
    row.appendChild(aSim);
    var bBoas = el('button', 'ap-btn2', '⬇ Vídeo de boas-vindas offline'); bBoas.type = 'button';
    bBoas.title = 'Vídeo próprio da AulaPE (96 KB): no app, fica salvo para assistir sem internet';
    bBoas.addEventListener('click', function () {
      baixarProprio(SITE + 'videos/aulape-boas-vindas.mp4', 'AulaPE — boas-vindas');
    });
    row.appendChild(bBoas);
    painelEl.appendChild(row);
    painelEl.appendChild(el('p', 'ap-sub',
      'O backup guarda progresso, códigos de certificado e currículo num arquivo seu (sem senha). ' +
      'Importar mescla com o avanço atual e nunca apaga o que você já fez; arquivo inválido é recusado.'));

    if (feitos.length) {
      painelEl.appendChild(el('p', 'ap-sub', '🎓 Cursos concluídos — certificado completo (frente + verso com QR) e compartilhamento:'));
      var codigos = certs();
      feitos.forEach(function (c) {
        var linha = el('div', 'ap-row');
        linha.appendChild(el('span', null, '• ' + c.titulo + (codigos[c.id] ? ' — ' + codigos[c.id] : ' — código emitido ao entrar na conta')));
        var bCert = el('button', 'ap-btn2', 'Certificado frente+verso'); bCert.type = 'button';
        bCert.addEventListener('click', function () { abrirCertificado(c.id); });
        linha.appendChild(bCert);
        linha.appendChild(botaoWhats(c));
        painelEl.appendChild(linha);
      });
    }
  }

  /* ---------------- compartilhar ao aprovar no quiz / concluir ---------------- */
  function cursoDaTela() {
    var m = /#\/curso\/([a-z0-9-]+)/.exec(location.hash || '');
    var mapa = porId();
    if (m && mapa[m[1]]) return mapa[m[1]];
    var titulos = {};
    catalogo().forEach(function (c) { titulos[c.titulo] = c; });
    var heads = $$('h1,h2');
    for (var i = 0; i < heads.length; i++) {
      var t = (heads[i].textContent || '').trim();
      if (titulos[t]) return titulos[t];
    }
    return null;
  }
  function compartilharNaConclusao() {
    if ($('#apx-share')) return;
    var alvo = null;
    var nos = $$('p,div,span,h2,h3');
    for (var i = 0; i < nos.length; i++) {
      var t = nos[i].children.length ? '' : (nos[i].textContent || '');
      if (/Aprovado \(\d+\/\d+\)|Curso concluído|Você já pode imprimir/.test(t)) { alvo = nos[i]; break; }
    }
    if (!alvo) return;
    var curso = cursoDaTela();
    if (!curso) return;
    var row = el('div', 'ap-row'); row.id = 'apx-share'; row.setAttribute('data-aulape-plus', '1');
    row.appendChild(botaoWhats(curso, '📲 Desafiar um amigo no WhatsApp'));
    var urlCurso = SITE + 'cursos/' + curso.id + '/';
    var texto = textoConclusao(curso);
    [['Telegram', 'https://t.me/share/url?url=' + encodeURIComponent(urlCurso) + '&text=' + encodeURIComponent(texto)],
     ['X', 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(texto)],
     ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(urlCurso)],
     ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(urlCurso)]
    ].forEach(function (r) {
      var a = el('a', 'ap-btn2', r[0]); a.href = r[1]; a.target = '_blank'; a.rel = 'noopener';
      row.appendChild(a);
    });
    if (concluido(curso, progresso())) {
      var bCert = el('button', 'ap-btn2', '🎓 Certificado frente+verso com QR'); bCert.type = 'button';
      bCert.addEventListener('click', function () { abrirCertificado(curso.id); });
      row.appendChild(bCert);
    }
    if (alvo.parentNode) alvo.parentNode.insertBefore(row, alvo.nextSibling);
  }


  /* ---------------- videoaulas integradas (fachada leve) ----------------
     Dados verificados em aulape-videos.js (titulo/canal conferidos via
     oEmbed; registro em _fonte/VIDEOAULAS.md). O player do YouTube
     (youtube-nocookie) so carrega ao clicar: nada pesa no celular antes. */
  function secaoVideo() {
    var curso = cursoDaTela();
    var existente = $('#apx-video');
    if (!curso) { if (existente) existente.remove(); return; }
    if (existente && existente.getAttribute('data-curso') === curso.id) return;
    if (existente) existente.remove();
    var ancora = $('#aula-bloco-0');
    if (!ancora) return; /* so na tela do curso, junto das aulas */
    var v = (window.AULAPE_VIDEOS || {})[curso.id];
    var sec = el('section', 'ap-panel'); sec.id = 'apx-video';
    sec.setAttribute('data-aulape-plus', '1'); sec.setAttribute('data-curso', curso.id);
    sec.setAttribute('aria-label', 'Videoaula do curso ' + curso.titulo);
    sec.appendChild(el('h2', null, '🎬 Videoaula'));
    if (v && v.videoId) {
      sec.appendChild(el('p', 'ap-sub', v.titulo + ' — canal ' + v.canal + ' (YouTube). Videoaula gratuita de apoio; o player só carrega quando você tocar em assistir.'));
      var btn = el('button', 'ap-btn', '▶ Assistir à videoaula'); btn.type = 'button';
      btn.addEventListener('click', function () {
        var wrap = el('div');
        wrap.style.cssText = 'position:relative;padding-top:56.25%;border-radius:.85rem;overflow:hidden;background:#000';
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.videoId) + '?autoplay=1&rel=0';
        iframe.title = v.titulo + ' — ' + v.canal;
        iframe.loading = 'lazy';
        iframe.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
        wrap.appendChild(iframe);
        btn.replaceWith(wrap);
      });
      sec.appendChild(btn);
      var p = el('p', 'ap-sub');
      var a = el('a', null, 'Assistir no YouTube (app oficial)'); a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.videoId);
      a.target = '_blank'; a.rel = 'noopener'; a.style.color = 'inherit';
      p.appendChild(a);
      p.appendChild(document.createTextNode(' · Para baixar e assistir offline, use o app oficial do YouTube (recurso do YouTube Premium). Vídeos próprios da AulaPE têm botão de download no app.'));
      sec.appendChild(p);
      if (v.baixavel && v.mp4) {
        var bBaixar = el('button', 'ap-btn2', '⬇ Baixar para assistir offline (vídeo próprio/CC)'); bBaixar.type = 'button';
        bBaixar.addEventListener('click', function () { baixarProprio(v.mp4, v.titulo); });
        sec.appendChild(bBaixar);
      }
    } else {
      sec.appendChild(el('p', 'ap-sub', 'Ainda estamos curando uma videoaula verificada para este curso. Enquanto isso, busque o tema no YouTube:'));
      var busca = el('a', 'ap-btn2', 'Buscar videoaulas de ' + curso.titulo);
      busca.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent('aula ' + curso.titulo);
      busca.target = '_blank'; busca.rel = 'noopener';
      sec.appendChild(busca);
    }
    ancora.parentNode.insertBefore(sec, ancora);
  }

  /* ---------------- banner de instalar app ----------------
     O banner do bundle fica no fluxo (não cobre nada); aqui só lembramos
     o fechamento para ele não voltar a cada visita. */
  function bannerInstalar() {
    var fechado = false;
    try { fechado = localStorage.getItem('aulape_install_banner_fechado') === '1'; } catch (e) {}
    $$('div').forEach(function (d) {
      if (d.children.length > 3) return;
      var t = d.textContent || '';
      if (t.indexOf('Instale o aplicativo') < 0 || t.indexOf('Instalar App') < 0) return;
      /* sobe até o bloco azul inteiro (o que tem o gradiente) */
      var bloco = d;
      for (var i = 0; i < 4 && bloco.parentNode; i++) {
        if (/bg-gradient/.test(bloco.className || '')) break;
        bloco = bloco.parentNode;
      }
      if (fechado) { bloco.style.display = 'none'; return; }
      if (bloco.getAttribute('data-apx-banner')) return;
      bloco.setAttribute('data-apx-banner', '1');
      $$('button', bloco).forEach(function (b) {
        if ((b.textContent || '').trim() !== 'Fechar') return;
        b.addEventListener('click', function () {
          try { localStorage.setItem('aulape_install_banner_fechado', '1'); } catch (e) {}
        });
      });
    });
  }

  /* ---------------- rodapé institucional ----------------
     ATENÇÃO: o app rola dentro de [data-generated-space-root]
     (position:fixed; inset:0; overflow:auto). Rodapé colado no <body>
     cai no TOPO da tela, por cima do banner. Por isso ele entra como
     último filho da raiz que rola: fluxo normal, fim do conteúdo.
     O scan periódico recoloca se o React remover ao trocar de tela. */
  function rodape() {
    var raiz = $('[data-generated-space-root]') || document.body;
    var foot = $('#apx-rodape');
    if (foot) {
      if (foot.parentNode !== raiz || raiz.lastElementChild !== foot) raiz.appendChild(foot);
      return;
    }
    foot = el('footer'); foot.id = 'apx-rodape'; foot.setAttribute('data-aulape-plus', '1');
    var grid = el('div', 'rb-foot-grid');
    var colMarca = el('div');
    var marca = el('div', 'rb-foot-marca');
    marca.appendChild(document.createTextNode('aula'));
    var pe = el('span', 'rb-pe', 'pe'); marca.appendChild(pe);
    colMarca.appendChild(marca);
    colMarca.appendChild(el('p', 'rb-foot-desc',
      'Mais de 100 cursos gratuitos com certificado, feitos em Pernambuco para todo o Brasil. @aulapeoficial'));
    grid.appendChild(colMarca);
    [['Aprenda', [['./cursos/', 'Cursos'], ['./simulados/', 'Simulados gratuitos'],
                  ['./cursos/', 'Trilhas de carreira'], ['./sobre/', 'Certificado']]],
     ['Institucional', [['./sobre/', 'Sobre'], ['./privacidade/', 'Privacidade'],
                        ['./termos/', 'Termos de Uso'], ['./contato/', 'Contato']]]
    ].forEach(function (col) {
      var d = el('div');
      d.appendChild(el('h3', null, col[0]));
      var ul = el('ul');
      col[1].forEach(function (l) {
        var li = el('li'); var a = el('a', null, l[1]); a.href = l[0];
        li.appendChild(a); ul.appendChild(li);
      });
      d.appendChild(ul); grid.appendChild(d);
    });
    foot.appendChild(grid);
    foot.appendChild(el('div', 'rb-foot-base',
      '© 2026 aulape · Feito com orgulho em Pernambuco'));
    raiz.appendChild(foot);
  }
  /* ---------------- boot ---------------- */
  var scanTimer = null;
  function scan() {
    try { painel(); compartilharNaConclusao(); secaoVideo(); bannerInstalar(); rodape(); }
    catch (e) { /* nunca quebrar o app por causa da camada Extras */ }
  }
  function agendarScan() { clearTimeout(scanTimer); scanTimer = setTimeout(scan, 200); }
  function boot() {
    new MutationObserver(function (muts) {
      var relevante = muts.some(function (mu) {
        return !(mu.target && mu.target.closest && mu.target.closest('[data-aulape-plus]'));
      });
      if (relevante) agendarScan();
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', agendarScan);
    scan();
    setInterval(scan, 3000); /* progresso muda sem mutação no DOM */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.AulaPEExtras = {
    versao: '7.3',
    qrSvg: qrSvg,
    certificadoHtml: function (cursoId, nome, codigo) {
      var c = porId()[cursoId]; return c ? certificadoHtml(c, nome || nomeAluno(), codigo || certs()[cursoId] || '') : null;
    },
    abrirCertificado: abrirCertificado,
    exportarBackup: exportarBackup,
    validarBackup: validarBackup
  };
})();
