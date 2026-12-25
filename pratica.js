/* aulape v7.5 — motor das aulas praticas. Tudo no aparelho do aluno:
   nenhuma entrada e enviada para servidor. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function num(id) {
    var el = $(id); if (!el) return NaN;
    var v = String(el.value).trim().replace(/\./g, '').replace(',', '.');
    if (v === '') return NaN;
    return Number(v);
  }
  function brl(v) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function mostrar(id, html, erro) {
    var el = $(id); if (!el) return;
    el.className = 'pr-resultado' + (erro ? ' pr-erro' : '');
    el.innerHTML = html;
  }
  function ligar(btnId, fn) {
    var b = $(btnId); if (b) b.addEventListener('click', fn);
  }
  function baixar(nome, conteudo, tipo) {
    var blob = new Blob([conteudo], { type: tipo || 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  /* ---------- Matematica comercial ---------- */
  ligar('calc-desconto', function () {
    var preco = num('d-preco'), pct = num('d-pct');
    if (!(preco > 0) || !(pct >= 0 && pct <= 100)) {
      return mostrar('res-desconto', 'Confira os valores: preço maior que zero e desconto entre 0% e 100%.', true);
    }
    var desc = preco * pct / 100, final = preco - desc;
    mostrar('res-desconto',
      '<span class="grande">Preço final: ' + brl(final) + '</span><br>' +
      'Desconto: ' + brl(preco) + ' × ' + pct + '% = ' + brl(desc) + '<br>' +
      'Fórmula: preço final = preço − (preço × desconto ÷ 100).');
  });
  ligar('calc-juros', function () {
    var cap = num('j-capital'), taxa = num('j-taxa'), meses = num('j-meses');
    if (!(cap > 0) || !(taxa >= 0) || !(meses > 0)) {
      return mostrar('res-juros', 'Confira os valores: capital e meses maiores que zero e taxa de 0% para cima.', true);
    }
    var juros = cap * (taxa / 100) * meses;
    mostrar('res-juros',
      '<span class="grande">Total: ' + brl(cap + juros) + '</span><br>' +
      'Juros simples: ' + brl(cap) + ' × ' + taxa + '% × ' + meses + ' meses = ' + brl(juros) + '<br>' +
      'Fórmula: juros = capital × taxa × tempo. É exercício de estudo; condições reais de crédito variam e devem ser conferidas no contrato.');
  });
  ligar('calc-troco', function () {
    var compra = num('t-compra'), pago = num('t-pago');
    if (!(compra >= 0) || !(pago >= 0)) {
      return mostrar('res-troco', 'Digite valores válidos para a compra e para o valor recebido.', true);
    }
    if (pago < compra) {
      return mostrar('res-troco', 'Faltam ' + brl(compra - pago) + ': o valor recebido é menor que o total da compra.', true);
    }
    var troco = Math.round((pago - compra) * 100);
    var notas = [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 25, 10, 5, 1];
    var nomes = ['R$ 200', 'R$ 100', 'R$ 50', 'R$ 20', 'R$ 10', 'R$ 5', 'R$ 2', 'R$ 1', 'R$ 0,50', 'R$ 0,25', 'R$ 0,10', 'R$ 0,05', 'R$ 0,01'];
    var partes = [];
    notas.forEach(function (n, i) {
      var q = Math.floor(troco / n);
      if (q > 0) { partes.push(q + ' × ' + nomes[i]); troco -= q * n; }
    });
    mostrar('res-troco',
      '<span class="grande">Troco: ' + brl(pago - compra) + '</span><br>' +
      (partes.length ? 'Sugestão de notas/moedas: ' + partes.join(' + ') + '.' : 'Sem troco: valor exato.'));
  });
  ligar('calc-margem', function () {
    var custo = num('m-custo'), margem = num('m-margem');
    if (!(custo > 0) || !(margem >= 0 && margem < 100)) {
      return mostrar('res-margem', 'Confira: custo maior que zero e margem entre 0% e menos de 100%.', true);
    }
    var preco = custo / (1 - margem / 100);
    mostrar('res-margem',
      '<span class="grande">Preço de venda: ' + brl(preco) + '</span><br>' +
      'Lucro bruto por unidade: ' + brl(preco - custo) + ' (' + margem + '% do preço).<br>' +
      'Fórmula: preço = custo ÷ (1 − margem ÷ 100). Impostos e taxas não entram neste exercício.');
  });

  /* ---------- Folha de pagamento (holerite de estudo) ---------- */
  ligar('calc-holerite', function () {
    var salario = num('h-salario'), extras = num('h-extras'), faltas = num('h-faltas');
    var inssPct = num('h-inss'), outros = num('h-outros');
    if (!(salario > 0) || !(extras >= 0) || !(faltas >= 0) || !(inssPct >= 0 && inssPct <= 100) || !(outros >= 0)) {
      return mostrar('res-holerite', 'Confira os campos: salário maior que zero e os demais valores de 0 para cima (INSS em %).', true);
    }
    var bruto = salario + extras - faltas;
    if (bruto < 0) return mostrar('res-holerite', 'As faltas superam salário + extras neste exemplo. Ajuste os valores.', true);
    var inss = bruto * inssPct / 100;
    var fgts = bruto * 0.08;
    var liquido = bruto - inss - outros;
    function linha(desc, ref, prov, desc2) {
      return '<tr><td>' + desc + '</td><td>' + ref + '</td><td>' +
        (prov ? brl(prov) : '—') + '</td><td>' + (desc2 ? brl(desc2) : '—') + '</td></tr>';
    }
    mostrar('res-holerite',
      '<strong>Recibo de pagamento de salário (exemplo de estudo)</strong>' +
      '<div class="pr-rolagem"><table class="pr-tab"><thead><tr><th>Descrição</th><th>Referência</th>' +
      '<th>Proventos</th><th>Descontos</th></tr></thead><tbody>' +
      linha('Salário base', '30 dias', salario, 0) +
      (extras ? linha('Horas extras / adicionais', '', extras, 0) : '') +
      (faltas ? linha('Faltas', '', 0, faltas) : '') +
      linha('INSS (alíquota do exercício)', inssPct + '%', 0, inss) +
      (outros ? linha('Outros descontos', '', 0, outros) : '') +
      '<tr><th>Totais</th><th></th><th>' + brl(salario + extras) + '</th><th>' +
      brl(faltas + inss + outros) + '</th></tr>' +
      '<tr><th colspan="3">Salário líquido</th><th>' + brl(liquido) + '</th></tr>' +
      '</tbody></table></div>' +
      'Base FGTS: ' + brl(bruto) + ' · FGTS do mês (depósito do empregador, não desconta): ' + brl(fgts) + '<br>' +
      '<strong>Aviso:</strong> alíquotas e faixas mudam; confira a tabela oficial vigente. É exercício de estudo, não cálculo oficial de folha.');
  });

  /* ---------- Logistica: conferencia e curva ABC ---------- */
  ligar('calc-conferencia', function () {
    var linhas = document.querySelectorAll('[data-conf]');
    var html = '', divergencias = 0, totalFalta = 0, totalSobra = 0;
    for (var i = 0; i < linhas.length; i++) {
      var nome = linhas[i].getAttribute('data-conf');
      var esperado = num('conf-esp-' + i), contado = num('conf-con-' + i);
      if (!(esperado >= 0) || !(contado >= 0)) {
        return mostrar('res-conferencia', 'Preencha quantidades válidas (0 ou mais) em todos os itens de "' + nome + '".', true);
      }
      var dif = contado - esperado;
      if (dif !== 0) divergencias++;
      if (dif < 0) totalFalta += -dif; else totalSobra += dif;
      html += nome + ': esperado ' + esperado + ', contado ' + contado + ' → ' +
        (dif === 0 ? 'confere ✅' : (dif < 0 ? 'faltam ' + (-dif) + ' ⚠️' : 'sobram ' + dif + ' ⚠️')) + '<br>';
    }
    mostrar('res-conferencia',
      '<span class="grande">' + (divergencias === 0 ? 'Tudo confere!' :
        divergencias + ' item(ns) com divergência') + '</span><br>' + html +
      (divergencias ? 'Total: faltam ' + totalFalta + ' e sobram ' + totalSobra +
        ' unidade(s). Registre a divergência, reconta com outra pessoa e avise o responsável antes de dar entrada.' : ''));
  });
  ligar('calc-abc', function () {
    var itens = [];
    for (var i = 0; i < 5; i++) {
      var nomeEl = $('abc-nome-' + i);
      var nome = nomeEl && nomeEl.value.trim() ? nomeEl.value.trim() : 'Item ' + (i + 1);
      var qtd = num('abc-qtd-' + i), preco = num('abc-preco-' + i);
      if (!(qtd >= 0) || !(preco >= 0)) {
        return mostrar('res-abc', 'Preencha quantidade e preço válidos (0 ou mais) em todos os itens.', true);
      }
      itens.push({ nome: nome, valor: qtd * preco });
    }
    var total = itens.reduce(function (s, x) { return s + x.valor; }, 0);
    if (!(total > 0)) return mostrar('res-abc', 'O valor total ficou zero. Confira quantidades e preços.', true);
    itens.sort(function (a, b) { return b.valor - a.valor; });
    var acumulado = 0, html = '';
    itens.forEach(function (x) {
      var pct = x.valor / total * 100;
      acumulado += pct;
      var classe = acumulado <= 80 ? 'A' : (acumulado <= 95 ? 'B' : 'C');
      html += x.nome + ': ' + brl(x.valor) + ' (' + pct.toFixed(1).replace('.', ',') +
        '% do valor, acumulado ' + acumulado.toFixed(1).replace('.', ',') + '%) → classe <strong>' + classe + '</strong><br>';
    });
    mostrar('res-abc',
      '<span class="grande">Curva ABC (valor total ' + brl(total) + ')</span><br>' + html +
      'Regra prática deste exercício: A = itens que somam até ~80% do valor (controle rígido), B = até ~95%, C = restante.');
  });

  /* ---------- Caixa: fechamento ---------- */
  ligar('calc-fechamento', function () {
    var abertura = num('f-abertura'), vendas = num('f-vendas'),
        sangria = num('f-sangria'), contado = num('f-contado');
    if (!(abertura >= 0) || !(vendas >= 0) || !(sangria >= 0) || !(contado >= 0)) {
      return mostrar('res-fechamento', 'Preencha todos os valores do fechamento (0 ou mais).', true);
    }
    var esperado = abertura + vendas - sangria;
    var dif = contado - esperado;
    mostrar('res-fechamento',
      '<strong>Relatório de fechamento de caixa (exemplo)</strong>' +
      '<div class="pr-rolagem"><table class="pr-tab"><tbody>' +
      '<tr><td>Fundo de abertura</td><td>' + brl(abertura) + '</td></tr>' +
      '<tr><td>Vendas em dinheiro</td><td>+ ' + brl(vendas) + '</td></tr>' +
      '<tr><td>Sangrias</td><td>− ' + brl(sangria) + '</td></tr>' +
      '<tr><th>Esperado em caixa</th><th>' + brl(esperado) + '</th></tr>' +
      '<tr><td>Contado</td><td>' + brl(contado) + '</td></tr>' +
      '<tr><th>Diferença</th><th>' + (Math.abs(dif) < 0.005 ? 'R$ 0,00 — fechou certo ✅' :
        (dif < 0 ? '− ' + brl(-dif) + ' (falta) ⚠️' : '+ ' + brl(dif) + ' (sobra) ⚠️')) + '</th></tr>' +
      '</tbody></table></div>' +
      (Math.abs(dif) < 0.005 ? '' : 'Reconte nota por nota, confira trocos e sangrias registradas e comunique a diferença ao responsável — nunca cubra do bolso sem registro.'));
  });

  /* ---------- Producao: capacidade ---------- */
  ligar('calc-capacidade', function () {
    var meta = num('p-meta'), horas = num('p-horas'), porHora = num('p-porhora'), pessoas = num('p-pessoas');
    if (!(meta > 0) || !(horas > 0) || !(porHora > 0) || !(pessoas > 0)) {
      return mostrar('res-capacidade', 'Confira: meta, horas, produção por hora e pessoas maiores que zero.', true);
    }
    var capacidade = horas * porHora * pessoas;
    var falta = meta - capacidade;
    mostrar('res-capacidade',
      '<span class="grande">Capacidade do turno: ' + capacidade.toLocaleString('pt-BR') + ' unidades</span><br>' +
      'Conta: ' + horas + 'h × ' + porHora + '/h × ' + pessoas + ' pessoa(s) = ' + capacidade.toLocaleString('pt-BR') + '.<br>' +
      (falta <= 0 ? 'A meta de ' + meta.toLocaleString('pt-BR') + ' cabe no turno, com folga de ' + (-falta).toLocaleString('pt-BR') + ' unidades.'
                  : 'Faltam ' + falta.toLocaleString('pt-BR') + ' unidades para a meta: seria preciso mais tempo, mais gente ou ritmo maior — avise o líder antes do fim do turno.'));
  });

  /* ---------- Cenarios de escolha (atendimento, inspecao, ingles, portugues) ---------- */
  document.querySelectorAll('[data-cenario]').forEach(function (bloco) {
    var btn = bloco.querySelector('[data-corrigir]');
    var fb = bloco.querySelector('.pr-feedback');
    if (!btn || !fb) return;
    btn.addEventListener('click', function () {
      var sel = bloco.querySelector('input[type="radio"]:checked');
      fb.hidden = false;
      if (!sel) {
        fb.className = 'pr-feedback err';
        fb.textContent = 'Escolha uma alternativa antes de corrigir.';
        return;
      }
      var certo = sel.value === bloco.getAttribute('data-correta');
      fb.className = 'pr-feedback ' + (certo ? 'ok' : 'err');
      fb.textContent = (certo ? '✅ ' : '❌ ') + bloco.getAttribute(certo ? 'data-feedback-ok' : 'data-feedback-err');
    });
  });

  /* ---------- Lacunas (ingles) ---------- */
  ligar('corrigir-lacunas', function () {
    var campos = document.querySelectorAll('[data-resposta]');
    var acertos = 0, detalhe = '';
    campos.forEach(function (campo, i) {
      var esperado = campo.getAttribute('data-resposta').toLowerCase();
      var dado = campo.value.trim().toLowerCase();
      var certo = dado === esperado;
      if (certo) acertos++;
      detalhe += (i + 1) + '. ' + (certo ? '✅ ' + campo.value.trim() :
        '❌ você escreveu "' + (campo.value.trim() || '(vazio)') + '"; o esperado é "' +
        campo.getAttribute('data-resposta') + '"') + '<br>';
    });
    mostrar('res-lacunas',
      '<span class="grande">Você acertou ' + acertos + ' de ' + campos.length + '</span><br>' + detalhe);
  });

  /* ---------- CSVs baixaveis (Excel) ---------- */
  ligar('baixar-gastos', function () {
    baixar('controle-de-gastos-aulape.csv',
      'Data;Categoria;Descricao;Valor (R$)\n' +
      '01/01/2027;Moradia;Aluguel;800,00\n' +
      '02/01/2027;Transporte;Onibus;50,00\n' +
      '03/01/2027;Mercado;Compras do mes;350,00\n' +
      ';;TOTAL;=SOMA(D2:D4)\n' +
      ';;MEDIA;=MEDIA(D2:D4)\n' +
      ';;MAIOR GASTO;=MAXIMO(D2:D4)\n');
  });
  ligar('baixar-estoque', function () {
    baixar('controle-de-estoque-aulape.csv',
      'Codigo;Produto;Estoque atual;Estoque minimo;Situacao\n' +
      '001;Arroz 5kg;40;20;=SE(C2>=D2;"OK";"REPOR")\n' +
      '002;Feijao 1kg;12;20;=SE(C3>=D3;"OK";"REPOR")\n' +
      '003;Oleo de soja;60;24;=SE(C4>=D4;"OK";"REPOR")\n' +
      ';;TOTAL DE ITENS;=SOMA(C2:C4);\n');
  });
  ligar('imprimir-checklist', function () { window.print(); });
})();
