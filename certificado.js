/* aulape v7.6 — verificação pública e certificado imprimível.
   Consulta só pelo código exato via RPC verificar_certificado (sem listar
   alunos, sem e-mail/CPF). QR gerado no aparelho com biblioteca pública
   (qrcode-generator); se ela não carregar, o link/código continuam válidos. */
(function () {
  'use strict';
  var URL_SB = 'https://bkfkslglxuzuwdboyjfc.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZmtzbGdseHV6dXdkYm95amZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MTgxODUsImV4cCI6MjExMzA5NDE4NX0.D6yYwTw0R9FrRcp4BZV_fPynt1EVHTK1XcMI0CvjgE4';
  var AVISO = 'Certificado de curso livre de qualificação (Lei 9.394/96); não equivale a diploma técnico, de graduação ou pós-graduação. Aceitação para horas complementares, títulos ou progressão depende das regras da instituição/edital.';
  function $(s) { return document.querySelector(s); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function codigoDaUrl() {
    var q = new URLSearchParams(location.search).get('codigo') || '';
    if (!q && location.hash.indexOf('verificar/') >= 0) q = decodeURIComponent(location.hash.split('verificar/')[1] || '');
    return q.trim().toUpperCase();
  }
  function consultar(codigo) {
    return fetch(URL_SB + '/rest/v1/rpc/verificar_certificado', {
      method: 'POST',
      headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_codigo: codigo })
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(new Error(r.status)); })
      .then(function (d) { return Array.isArray(d) ? d[0] : d; });
  }
  function dataBR(v) { return v ? new Date(v).toLocaleDateString('pt-BR') : ''; }
  function desenharQR(el, texto) {
    try {
      if (typeof qrcode !== 'function') throw new Error('sem lib');
      var qr = qrcode(0, 'M'); qr.addData(texto); qr.make();
      el.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
    } catch (e) {
      el.innerHTML = '<p style="font-size:.75rem">Confira em:<br><strong>' + esc(texto) + '</strong></p>';
    }
  }
  function naoEncontrado(box, codigo) {
    box.innerHTML = '<h2>❌ Certificado não encontrado</h2>' +
      '<p>Nenhum certificado registrado com o código <strong>' + esc(codigo) + '</strong>. Confira a digitação (sem espaços).</p>' +
      '<p>Certificados antigos no formato <strong>AULAPE-XXXXXX-####</strong> foram emitidos só no aparelho do aluno, antes do registro no servidor, e não aparecem aqui. O aluno pode entrar na conta gratuita e emitir o certificado novo com código AP-XXXX-XXXX-XXXX, sem custo — o antigo não foi invalidado, só não é conferível online.</p>';
  }
  /* Página de verificação */
  var form = $('#ver-form');
  if (form) {
    var inp = $('#ver-codigo'), box = $('#ver-resultado');
    function verificar(codigo) {
      if (!codigo) return;
      box.innerHTML = '<p>Consultando o código ' + esc(codigo) + '…</p>';
      consultar(codigo).then(function (c) {
        if (!c) { naoEncontrado(box, codigo); return; }
        box.innerHTML = '<h2>✅ Certificado válido</h2><ul>' +
          '<li><strong>Aluno(a):</strong> ' + esc(c.nome) + '</li>' +
          '<li><strong>Curso:</strong> ' + esc(c.curso) + '</li>' +
          (c.carga_horaria ? '<li><strong>Carga horária:</strong> ' + esc(c.carga_horaria) + '</li>' : '') +
          (c.nota != null ? '<li><strong>Nota do quiz:</strong> ' + c.nota + '/5 (aprovação com 60%)</li>' : '') +
          '<li><strong>Conclusão/emissão:</strong> ' + dataBR(c.data_emissao) + '</li>' +
          '<li><strong>Emissor:</strong> aulape — cursos livres gratuitos</li>' +
          '<li><strong>Responsável:</strong> Edvaldo Marcelo de Araujo Silva, responsável pela aulape</li>' +
          '<li><strong>Código:</strong> ' + esc(c.codigo || codigo) + '</li></ul>' +
          '<p>' + AVISO + '</p>' +
          '<p><a href="../certificado/?codigo=' + encodeURIComponent(c.codigo || codigo) + '">Ver certificado frente e verso para imprimir</a></p>';
      }).catch(function () {
        box.innerHTML = '<p>Não foi possível consultar agora. Tente de novo em instantes.</p>';
      });
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); verificar(inp.value.trim().toUpperCase()); });
    var inicial = codigoDaUrl();
    if (inicial) { inp.value = inicial; verificar(inicial); }
  }
  /* Página do certificado imprimível (frente e verso) */
  var cert = $('#certificado');
  if (cert) {
    var codigo = codigoDaUrl();
    if (!codigo) {
      cert.innerHTML = '<p>Informe o código do certificado: <a href="../verificar-certificado/">verificar certificado</a>.</p>';
    } else {
      cert.innerHTML = '<p>Buscando o certificado ' + esc(codigo) + ' no servidor…</p>';
      consultar(codigo).then(function (c) {
        if (!c) { naoEncontrado(cert, codigo); return; }
        var link = 'https://aulape.github.io/verificar-certificado/?codigo=' + encodeURIComponent(c.codigo || codigo);
        cert.innerHTML =
          '<section class="cert-frente">' +
          '<p class="cert-marca">aulape — cursos livres gratuitos</p>' +
          '<h1>Certificado de Conclusão</h1>' +
          '<p>Certificamos que</p><p class="cert-nome">' + esc(c.nome) + '</p>' +
          '<p>concluiu o curso livre <strong>' + esc(c.curso) + '</strong>' +
          (c.carga_horaria ? ', com carga horária de <strong>' + esc(c.carga_horaria) + '</strong>' : '') +
          ', em ' + dataBR(c.data_emissao) +
          (c.nota != null ? ', com nota <strong>' + c.nota + '/5</strong> no quiz de avaliação (critério de aprovação: 60%)' : ', aprovado(a) no quiz de avaliação (critério: 60%)') + '.</p>' +
          '<div class="cert-assinatura"><span></span><p>Edvaldo Marcelo de Araujo Silva<br>responsável pela aulape</p></div>' +
          '<p class="cert-codigo">Código de verificação: <strong>' + esc(c.codigo || codigo) + '</strong><br>' + esc(link) + '</p>' +
          '<div class="cert-qr" id="cert-qr" aria-label="QR Code de verificação"></div>' +
          '<p class="cert-aviso">' + AVISO + ' A autenticidade se confere pelo código/QR acima.</p></section>' +
          '<section class="cert-verso"><h2>Verso — conteúdo e critérios</h2>' +
          '<p><strong>Curso:</strong> ' + esc(c.curso) + (c.carga_horaria ? ' · <strong>Carga horária:</strong> ' + esc(c.carga_horaria) : '') + '</p>' +
          (c.conteudo ? '<p><strong>Conteúdo programático:</strong> ' + esc(c.conteudo) + '</p>' : '') +
          '<p><strong>Critérios de conclusão:</strong> assistir a todas as aulas do curso e ser aprovado(a) no quiz de 5 perguntas sorteadas do banco do curso, com pelo menos 60% de acertos. A emissão é registrada no servidor após a conferência do progresso.</p>' +
          '<p><strong>Aluno(a):</strong> ' + esc(c.nome) + ' · <strong>Conclusão:</strong> ' + dataBR(c.data_emissao) + ' · <strong>Código:</strong> ' + esc(c.codigo || codigo) + '</p>' +
          '<p><strong>Emissor:</strong> aulape — cursos livres gratuitos (aulape.github.io) · <strong>Responsável:</strong> Edvaldo Marcelo de Araujo Silva.</p>' +
          '<p class="cert-aviso">' + AVISO + '</p></section>' +
          '<p class="cert-acoes"><button type="button" id="cert-imprimir">Imprimir / salvar em PDF (frente e verso)</button></p>';
        desenharQR($('#cert-qr'), link);
        var bi=$('#cert-imprimir'); if(bi) bi.addEventListener('click',function(){window.print();});
      }).catch(function () {
        cert.innerHTML = '<p>Não foi possível buscar o certificado agora. Tente de novo em instantes.</p>';
      });
    }
  }
})();
