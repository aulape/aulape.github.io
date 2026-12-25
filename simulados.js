/* aulape - motor dos simulados gratuitos (sem cadastro).
   Perguntas vem de window.AULAPE_SIMULADO (arquivo de dados da pagina).
   Nada e enviado para servidor: correcao e cronometro 100% no aparelho. */
(function () {
  'use strict';
  var dados = window.AULAPE_SIMULADO;
  var form = document.getElementById('sim-form');
  if (!dados || !form) return;
  var letras = ['A', 'B', 'C', 'D', 'E'];

  /* Cronometro opcional: comeca no primeiro toque numa alternativa
     ou no botao; nao trava nada, so mostra o tempo gasto. */
  var inicio = null, timer = null, tempoFinal = null;
  var caixa = document.createElement('div');
  caixa.className = 'sim-crono';
  var rotulo = document.createElement('span');
  rotulo.textContent = '⏱️ Cronômetro (opcional):';
  var tempo = document.createElement('span');
  tempo.className = 'tempo'; tempo.textContent = '00:00';
  var btnCrono = document.createElement('button');
  btnCrono.type = 'button'; btnCrono.className = 'btn2';
  btnCrono.textContent = 'Começar a contar';
  caixa.appendChild(rotulo); caixa.appendChild(tempo); caixa.appendChild(btnCrono);
  form.parentNode.insertBefore(caixa, form);
  function fmt(ms) {
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60); s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function comecar() {
    if (inicio) return;
    inicio = Date.now();
    btnCrono.textContent = 'Contando… (não trava nada)';
    btnCrono.disabled = true;
    timer = setInterval(function () { tempo.textContent = fmt(Date.now() - inicio); }, 500);
  }
  btnCrono.addEventListener('click', comecar);
  form.addEventListener('change', comecar);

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
    if (inicio && !tempoFinal) {
      tempoFinal = Date.now() - inicio;
      clearInterval(timer);
      tempo.textContent = fmt(tempoFinal);
      btnCrono.textContent = 'Tempo final: ' + fmt(tempoFinal);
    }
    var acertos = 0, respondidas = 0, erradas = [], errosPorCurso = {};
    dados.questoes.forEach(function (q, i) {
      var sel = form.querySelector('input[name="q' + i + '"]:checked');
      var gab = document.getElementById('gab-' + i);
      var certo = sel && Number(sel.value) === q.correta;
      if (sel) respondidas++;
      if (certo) acertos++;
      else {
        erradas.push(i + 1);
        if (q.cursoId) errosPorCurso[q.cursoId] = (errosPorCurso[q.cursoId] || 0) + 1;
      }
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
      (tempoFinal ? ' Tempo gasto: ' + fmt(tempoFinal) + '.' : '') +
      (pct >= 60 ? ' Ritmo de aprovação! Continue no curso completo abaixo.'
                 : ' Bom treino: revise as erradas no gabarito comentado e tente de novo.');
    res.appendChild(p);

    if (erradas.length) {
      var rev = document.createElement('p');
      rev.textContent = 'Revisão das erradas: questões ' + erradas.join(', ') +
        ' — role até cada uma para ver o gabarito comentado.';
      res.appendChild(rev);
      var pior = null, piorN = 0, piorTitulo = '';
      dados.questoes.forEach(function (q) {
        if (q.cursoId && errosPorCurso[q.cursoId] > piorN) {
          pior = q.cursoId; piorN = errosPorCurso[q.cursoId]; piorTitulo = q.curso;
        }
      });
      var rec = document.createElement('p');
      var aRec = document.createElement('a');
      aRec.className = 'btn'; aRec.style.marginRight = '8px';
      if (pior) {
        aRec.href = '../../cursos/' + pior + '/';
        aRec.textContent = 'Reforçar de graça: ' + piorTitulo;
        rec.appendChild(document.createTextNode('Você errou mais nos temas de ' + piorTitulo + '. '));
      } else if (dados.recomendado) {
        aRec.href = '../../cursos/' + dados.recomendado.id + '/';
        aRec.textContent = 'Curso recomendado: ' + dados.recomendado.titulo;
      }
      if (aRec.textContent) { rec.appendChild(aRec); res.appendChild(rec); }
      if (dados.pratica) {
        var pPr = document.createElement('p');
        var aPr = document.createElement('a');
        aPr.className = 'btn2'; aPr.href = '../../pratica/' + dados.pratica + '/';
        aPr.textContent = 'Treinar na aula prática relacionada';
        pPr.appendChild(aPr); res.appendChild(pPr);
      }
    }

    var refazer = document.createElement('button');
    refazer.type = 'button'; refazer.className = 'btn2';
    refazer.textContent = 'Refazer o simulado';
    refazer.addEventListener('click', function () { window.location.reload(); });
    var pRef = document.createElement('p');
    pRef.appendChild(refazer); res.appendChild(pRef);

    var texto = 'Fiz o ' + dados.tituloCurto + ' na aulape e acertei ' + acertos + '/' + total +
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
