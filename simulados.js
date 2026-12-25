/* AulaPE - motor dos simulados gratuitos (sem cadastro).
   Perguntas vem de window.AULAPE_SIMULADO (arquivo de dados da pagina).
   Nada e enviado para servidor: correcao 100% no aparelho. */
(function () {
  'use strict';
  var dados = window.AULAPE_SIMULADO;
  var form = document.getElementById('sim-form');
  if (!dados || !form) return;
  var letras = ['A', 'B', 'C', 'D', 'E'];
  dados.questoes.forEach(function (q, i) {
    var fs = document.createElement('fieldset');
    fs.className = 'q';
    var lg = document.createElement('legend');
    lg.textContent = (i + 1) + '. ' + q.pergunta;
    fs.appendChild(lg);
    q.opcoes.forEach(function (op, j) {
      var label = document.createElement('label');
      var input = document.createElement('input');
      input.type = 'radio'; input.name = 'q' + i; input.value = String(j);
      label.appendChild(input);
      label.appendChild(document.createTextNode(letras[j] + ') ' + op));
      fs.appendChild(label);
    });
    var gab = document.createElement('div');
    gab.id = 'gab-' + i; gab.hidden = true;
    fs.appendChild(gab);
    form.appendChild(fs);
  });
  var btn = document.createElement('button');
  btn.type = 'submit'; btn.className = 'btn'; btn.textContent = 'Corrigir e ver o gabarito';
  form.appendChild(btn);
  var res = document.getElementById('sim-resultado');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var acertos = 0, respondidas = 0;
    dados.questoes.forEach(function (q, i) {
      var sel = form.querySelector('input[name="q' + i + '"]:checked');
      var gab = document.getElementById('gab-' + i);
      var certo = sel && Number(sel.value) === q.correta;
      if (sel) respondidas++;
      if (certo) acertos++;
      gab.hidden = false;
      gab.className = 'gab ' + (certo ? 'ok' : 'err');
      gab.textContent = (certo ? '✅ Você acertou. ' : (sel ? '❌ Não foi dessa vez. ' : '⚠️ Sem resposta. ') +
        'Resposta certa: ' + letras[q.correta] + ') ' + q.opcoes[q.correta] + '. ') +
        q.explicacao + ' (Tema do curso ' + q.curso + '.)';
    });
    var total = dados.questoes.length;
    var pct = Math.round(acertos / total * 100);
    res.hidden = false;
    res.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'resultado';
    p.textContent = 'Você acertou ' + acertos + ' de ' + total + ' (' + pct + '%)' +
      (respondidas < total ? ' — respondeu ' + respondidas + ' de ' + total + '.' : '.') +
      (pct >= 60 ? ' Ritmo de aprovação! Continue no curso completo abaixo.' : ' Bom treino: revise os temas no curso completo abaixo e tente de novo.');
    res.appendChild(p);
    var texto = 'Fiz o ' + dados.tituloCurto + ' na AulaPE e acertei ' + acertos + '/' + total +
      '! Treine grátis, sem cadastro: ' + dados.url;
    var redes = [
      ['Desafiar no WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(texto)],
      ['Telegram', 'https://t.me/share/url?url=' + encodeURIComponent(dados.url) + '&text=' + encodeURIComponent(texto)],
      ['X', 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(texto)],
      ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(dados.url)],
      ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(dados.url)]
    ];
    var linha = document.createElement('p');
    redes.forEach(function (r) {
      var a = document.createElement('a');
      a.className = 'btn2'; a.href = r[1]; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = r[0]; a.style.margin = '0 6px 6px 0'; a.style.display = 'inline-block';
      linha.appendChild(a);
    });
    res.appendChild(linha);
    if (res.scrollIntoView) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
