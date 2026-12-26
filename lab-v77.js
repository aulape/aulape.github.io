/* aulape v7.7 — melhorias dos laboratorios inspiradas em simuladores praticos
   conhecidos (editor com exemplos/compartilhar, passo a passo de variaveis,
   compatibilidade de pecas, pendrive bootavel). Implementacao propria:
   nenhum codigo, arte, texto ou marca de terceiros foi copiado. */
(function () {
  'use strict';
  function $(id){return document.getElementById(id);}
  function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild;}
  function progressoLab(chave){
    try{
      var p=JSON.parse(localStorage.getItem('aulape-labs-progresso')||'{}');
      if(chave){p[chave]=true;localStorage.setItem('aulape-labs-progresso',JSON.stringify(p));}
      return p;
    }catch(e){return {};}
  }
  var caminho=location.pathname;

  /* ================= HUB ================= */
  if(/\/laboratorios\/?$/.test(caminho)){
    var p=progressoLab();
    var infos=[
      {sel:'a[href="programar/"]',nivel:'Iniciante',tempo:'10–20 min',feito:p.programar},
      {sel:'a[href="montar-pc/"]',nivel:'Iniciante',tempo:'5–10 min',feito:p.montar},
      {sel:'a[href="formatar-pc/"]',nivel:'Intermediário',tempo:'10–15 min',feito:p.formatar}
    ];
    infos.forEach(function(info){
      var a=document.querySelector(info.sel);
      if(!a) return;
      var card=a.closest('.card'); if(!card) return;
      card.appendChild(el('<p class="lab-meta"><span class="lab-tag">Nível: '+info.nivel+'</span> '+
        '<span class="lab-tag">⏱ '+info.tempo+'</span> '+
        '<span class="lab-tag">'+(info.feito?'✅ já concluído neste aparelho':'⬜ ainda não concluído')+'</span></p>'));
    });
    var feitos=infos.filter(function(i){return i.feito;}).length;
    var h1=document.querySelector('h1');
    if(h1) h1.insertAdjacentElement('afterend',
      el('<p class="pc-progresso">Suas conquistas neste aparelho: '+feitos+' de 3 laboratórios concluídos '+
        (feitos===3?'🏆':'')+'</p>'));
  }

  /* ================= PROGRAMAR ================= */
  if(caminho.indexOf('/laboratorios/programar')>=0){
    var edHtml=$('ed-html'),edCss=$('ed-css'),edJs=$('ed-js'),edPy=$('ed-python'),previa=$('previa');
    function abaAtual(){
      var a=document.querySelector('[data-aba][aria-selected="true"]');
      return a?a.getAttribute('data-aba'):'web';
    }
    function baixar(nome,conteudo,tipo){
      var blob=new Blob([conteudo],{type:tipo||'text/plain;charset=utf-8'});
      var a=document.createElement('a');
      a.href=URL.createObjectURL(blob); a.download=nome;
      document.body.appendChild(a); a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);
    }
    function codigoAtual(){
      if(abaAtual()==='python') return {nome:'meu-codigo.py',texto:edPy.value};
      return {nome:'minha-pagina.html',
        texto:'<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n'+
          '<meta name="viewport" content="width=device-width, initial-scale=1">\n'+
          '<title>Minha página — aulape</title>\n<style>\n'+edCss.value+'\n</style>\n</head>\n<body>\n'+
          edHtml.value+'\n<script>\n'+edJs.value+'\n</'+'script>\n</body>\n</html>\n'};
    }
    /* barra de ferramentas */
    var painelWeb=document.querySelector('[data-painel="web"]');
    var ferramentas=el('<div class="card lab-ferramentas"><h2>Ferramentas do seu código</h2>'+
      '<div class="lab-botoes">'+
      '<button type="button" class="btn2" id="v77-copiar">📋 Copiar código</button>'+
      '<button type="button" class="btn2" id="v77-baixar">⬇️ Baixar arquivo</button>'+
      '<button type="button" class="btn2" id="v77-compartilhar">🔗 Compartilhar por link</button>'+
      '<button type="button" class="btn2" id="v77-telacheia">⛶ Prévia em tela cheia</button></div>'+
      '<p id="v77-ferramenta-status" aria-live="polite">O link de compartilhar guarda o código no próprio endereço '+
      '(depois do #): nada vai para servidor. Quem abrir o link vê o código já carregado.</p>'+
      '<p>Atalhos: <strong>Ctrl+Enter</strong> executa · <strong>Ctrl+S</strong> baixa o arquivo · '+
      '<strong>Tab</strong> indenta · Enter mantém o recuo da linha.</p></div>');
    painelWeb.parentNode.insertBefore(ferramentas,painelWeb);
    function status(t){$('v77-ferramenta-status').textContent=t;}
    $('v77-copiar').addEventListener('click',function(){
      var c=codigoAtual();
      function ok(){status('✅ Código copiado ('+c.nome+'). Cole onde quiser.');}
      if(navigator.clipboard&&navigator.clipboard.writeText)
        navigator.clipboard.writeText(c.texto).then(ok,function(){status('Não consegui copiar automaticamente; selecione o código e copie manualmente.');});
      else status('Copiar automático não disponível neste navegador; selecione o código e copie manualmente.');
    });
    $('v77-baixar').addEventListener('click',function(){
      var c=codigoAtual(); baixar(c.nome,c.texto);
      status('⬇️ Baixando '+c.nome+' para o seu aparelho.');
    });
    function codificar(obj){
      var json=JSON.stringify(obj);
      return btoa(unescape(encodeURIComponent(json)))
        .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    }
    function decodificar(s){
      s=s.replace(/-/g,'+').replace(/_/g,'/');
      while(s.length%4) s+='=';
      return JSON.parse(decodeURIComponent(escape(atob(s))));
    }
    $('v77-compartilhar').addEventListener('click',function(){
      var dados={aba:abaAtual(),html:edHtml.value,css:edCss.value,js:edJs.value,python:edPy.value};
      var link=location.origin+location.pathname+'#codigo='+codificar(dados);
      history.replaceState(null,'','#codigo='+codificar(dados));
      function ok(){status('🔗 Link pronto e copiado! Quem abrir vê seu código carregado.');}
      if(navigator.clipboard&&navigator.clipboard.writeText)
        navigator.clipboard.writeText(link).then(ok,function(){status('Link gerado na barra de endereço: '+link);});
      else status('Link gerado na barra de endereço: '+link);
      progressoLab('programar');
    });
    $('v77-telacheia').addEventListener('click',function(){
      var aba=document.querySelector('[data-aba="web"]'); if(aba) aba.click();
      if(previa.requestFullscreen) previa.requestFullscreen();
      else status('Tela cheia não disponível neste navegador; use o tamanho desktop da prévia.');
    });
    /* abrir link compartilhado */
    if(location.hash.indexOf('#codigo=')===0){
      try{
        var d=decodificar(location.hash.slice(8));
        if(d.html!=null) edHtml.value=d.html;
        if(d.css!=null) edCss.value=d.css;
        if(d.js!=null) edJs.value=d.js;
        if(d.python!=null) edPy.value=d.python;
        [edHtml,edCss,edJs,edPy].forEach(function(ed){
          ed.dispatchEvent(new Event('input',{bubbles:true}));
        });
        var btnAba=document.querySelector('[data-aba="'+(d.aba==='python'?'python':'web')+'"]');
        if(btnAba) btnAba.click();
        var ex=$('executar-web'); if(ex&&d.aba!=='python') ex.click();
        status('🔗 Código do link compartilhado carregado. Pode executar e mudar à vontade.');
      }catch(e){ status('O link compartilhado estava incompleto ou cortado; carreguei o exemplo normal.'); }
    }
    /* galeria com busca e nivel */
    var niveis={'primeira-pagina':'iniciante','botao':'iniciante','calculadora':'iniciante',
      'tarefas':'intermediario','pagina-pessoal':'intermediario',
      'ola':'iniciante','variaveis':'iniciante','decisao':'iniciante',
      'repeticao':'intermediario','funcao':'intermediario','gastos':'intermediario'};
    document.querySelectorAll('[data-exemplo],[data-exemplo-python]').forEach(function(b){
      var id=b.getAttribute('data-exemplo')||b.getAttribute('data-exemplo-python');
      b.setAttribute('data-nivel',niveis[id]||'iniciante');
      b.textContent+=' · '+(niveis[id]==='intermediario'?'intermediário':'iniciante');
    });
    var busca=el('<div class="lab-botoes"><label>Buscar exemplo '+
      '<input type="search" id="v77-busca-exemplo" placeholder="ex.: calculadora, função…" '+
      'style="min-height:48px;font:inherit;padding:8px 12px;border-radius:10px"></label>'+
      '<label>Nível <select id="v77-nivel-exemplo" style="min-height:48px;font:inherit;padding:8px;border-radius:10px">'+
      '<option value="">Todos</option><option value="iniciante">Iniciante</option>'+
      '<option value="intermediario">Intermediário</option></select></label></div>');
    var primeiroEx=document.querySelector('.lab-exemplos');
    if(primeiroEx) primeiroEx.parentNode.insertBefore(busca,primeiroEx);
    function filtrar(){
      var termo=($('v77-busca-exemplo').value||'').toLowerCase();
      var nivel=$('v77-nivel-exemplo').value;
      document.querySelectorAll('[data-exemplo],[data-exemplo-python]').forEach(function(b){
        var ok=(!termo||b.textContent.toLowerCase().indexOf(termo)>=0)&&
               (!nivel||b.getAttribute('data-nivel')===nivel);
        b.style.display=ok?'':'none';
      });
    }
    $('v77-busca-exemplo').addEventListener('input',filtrar);
    $('v77-nivel-exemplo').addEventListener('change',filtrar);
    /* exemplos extras */
    var extrasWeb=[
      {nome:'Contador de cliques · iniciante',html:'<h1 id="n">0</h1>\n<button id="mais">+1</button>',
       css:'body{font-family:sans-serif;text-align:center;padding:30px}button{font-size:20px;padding:12px 26px}',
       js:'var n=0;\ndocument.getElementById("mais").addEventListener("click",function(){n=n+1;document.getElementById("n").textContent=n;});'},
      {nome:'Sorteador de número · intermediário',html:'<h1 id="n">?</h1>\n<button id="sortear">Sortear de 1 a 100</button>',
       css:'body{font-family:sans-serif;text-align:center;padding:30px}button{font-size:18px;padding:12px 22px}',
       js:'document.getElementById("sortear").addEventListener("click",function(){\n  var n=Math.floor(Math.random()*100)+1;\n  document.getElementById("n").textContent=n;\n});'}
    ];
    var caixaEx=document.querySelector('[data-painel="web"] .lab-exemplos');
    extrasWeb.forEach(function(ex){
      var b=document.createElement('button');
      b.type='button'; b.className='btn2'; b.textContent=ex.nome;
      b.setAttribute('data-nivel',ex.nome.indexOf('intermediário')>=0?'intermediario':'iniciante');
      b.addEventListener('click',function(){
        edHtml.value=ex.html; edCss.value=ex.css; edJs.value=ex.js;
        [edHtml,edCss,edJs].forEach(function(ed){ed.dispatchEvent(new Event('input',{bubbles:true}));});
        $('executar-web').click();
      });
      if(caixaEx) caixaEx.appendChild(b);
    });
    /* historico de execucoes */
    var histBox=el('<div class="card"><h2>Histórico de execuções (neste aparelho)</h2>'+
      '<ul class="lista" id="v77-historico"></ul>'+
      '<button type="button" class="btn2" id="v77-limpar-historico">Limpar histórico</button></div>');
    ferramentas.parentNode.insertBefore(histBox,ferramentas.nextSibling);
    function lerHist(){try{return JSON.parse(localStorage.getItem('aulape-lab-historico')||'[]');}catch(e){return[];}}
    function mostrarHist(){
      var h=lerHist(), ul=$('v77-historico');
      ul.innerHTML=h.length?h.map(function(i){
        return '<li>'+i.quando+' — '+i.oque+' — '+i.resultado+'</li>';
      }).join(''):'<li>Nenhuma execução ainda. Aperte Executar!</li>';
    }
    function registrar(oque,resultado){
      var h=lerHist();
      h.unshift({quando:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),
                 oque:oque,resultado:resultado});
      try{localStorage.setItem('aulape-lab-historico',JSON.stringify(h.slice(0,10)));}catch(e){}
      mostrarHist();
    }
    var consoleCaixa=$('limpar-console-web');
    if(consoleCaixa){
      var depois=consoleCaixa.parentNode.nextElementSibling;
      if(depois&&depois.parentNode) depois.parentNode.insertBefore(ferramentas,depois.nextSibling);
      ferramentas.parentNode.insertBefore(histBox,ferramentas.nextSibling);
    }
    mostrarHist();
    $('v77-limpar-historico').addEventListener('click',function(){
      try{localStorage.removeItem('aulape-lab-historico');}catch(e){} mostrarHist();
    });
    var exWeb=$('executar-web');
    if(exWeb) exWeb.addEventListener('click',function(){registrar('HTML/CSS/JavaScript','prévia executada');progressoLab('programar');});
    var exPy=$('executar-python');
    if(exPy) exPy.addEventListener('click',function(){registrar('Python','executado no navegador');progressoLab('programar');});
    window.addEventListener('message',function(ev){
      if(ev.data&&ev.data.aulapeLab&&ev.data.tipo==='erro')
        registrar('JavaScript','erro: '+String(ev.data.texto).slice(0,60));
    });
    /* atalhos e indentacao */
    [edHtml,edCss,edJs,edPy].forEach(function(ed){
      ed.addEventListener('keydown',function(ev){
        if((ev.ctrlKey||ev.metaKey)&&ev.key==='Enter'){
          ev.preventDefault();
          var btn=abaAtual()==='python'?$('executar-python'):$('executar-web');
          if(btn) btn.click();
        }
        if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='s'){
          ev.preventDefault(); $('v77-baixar').click();
        }
        if(ev.key==='Enter'){
          var ini=ed.selectionStart;
          var antes=ed.value.slice(0,ini);
          var linha=antes.slice(antes.lastIndexOf('\n')+1);
          var recuo=(linha.match(/^\s*/)||[''])[0];
          if(/[:{]\s*$/.test(linha)) recuo+='    ';
          if(recuo){
            ev.preventDefault();
            ed.setRangeText('\n'+recuo,ini,ed.selectionEnd,'end');
            ed.dispatchEvent(new Event('input',{bubbles:true}));
          }
        }
      });
    });
    /* passo a passo Python (exemplos guiados, sem fingir depurador) */
    var painelPy=document.querySelector('[data-painel="python"]');
    var PASSOS={
      'variáveis':{codigo:['preco = 100','quantidade = 3','total = preco * quantidade','print(total)'],
        passos:[
          {linha:0,vars:{preco:'100'},saida:'',explica:'preco guarda o número 100.'},
          {linha:1,vars:{preco:'100',quantidade:'3'},saida:'',explica:'quantidade guarda o número 3.'},
          {linha:2,vars:{preco:'100',quantidade:'3',total:'300'},saida:'',explica:'total recebe preco × quantidade = 300.'},
          {linha:3,vars:{preco:'100',quantidade:'3',total:'300'},saida:'300',explica:'print mostra o valor de total na tela.'}]},
      'repetição (for)':{codigo:['total = 0','for numero in [10, 20, 30]:','    total = total + numero','print(total)'],
        passos:[
          {linha:0,vars:{total:'0'},saida:'',explica:'total começa em zero.'},
          {linha:2,vars:{total:'10',numero:'10'},saida:'',explica:'1ª volta: numero é 10, total vira 0 + 10 = 10.'},
          {linha:2,vars:{total:'30',numero:'20'},saida:'',explica:'2ª volta: numero é 20, total vira 10 + 20 = 30.'},
          {linha:2,vars:{total:'60',numero:'30'},saida:'',explica:'3ª volta: numero é 30, total vira 30 + 30 = 60.'},
          {linha:3,vars:{total:'60'},saida:'60',explica:'O for acabou; print mostra 60.'}]},
      'decisão (if)':{codigo:['nota = 7.5','if nota >= 6:','    print("Aprovado")','else:','    print("Continue estudando")'],
        passos:[
          {linha:0,vars:{nota:'7.5'},saida:'',explica:'nota guarda 7.5.'},
          {linha:1,vars:{nota:'7.5'},saida:'',explica:'Pergunta: 7.5 é maior ou igual a 6? Sim! Entra no if.'},
          {linha:2,vars:{nota:'7.5'},saida:'Aprovado',explica:'Executa a linha do if e pula o else.'}]}
    };
    var passoBox=el('<div class="card"><h2>👣 Python passo a passo</h2>'+
      '<p>Veja o programa andando linha por linha e as variáveis mudando, como uma tabela de rascunho. '+
      'São exemplos guiados para entender o caminho — para o seu código livre, use Executar.</p>'+
      '<div class="lab-botoes" id="v77-passos-botoes"></div>'+
      '<div id="v77-passos-palco"></div></div>');
    painelPy.appendChild(passoBox);
    var botoesPassos=$('v77-passos-botoes'), palcoPassos=$('v77-passos-palco');
    Object.keys(PASSOS).forEach(function(nome){
      var b=document.createElement('button');
      b.type='button'; b.className='btn2'; b.textContent=nome;
      b.addEventListener('click',function(){mostrarPassos(nome);});
      botoesPassos.appendChild(b);
    });
    function mostrarPassos(nome){
      var ex=PASSOS[nome], i=0;
      function desenhar(){
        var passo=ex.passos[i];
        var codigo=ex.codigo.map(function(linha,j){
          return '<div class="v77-linha'+(j===passo.linha?' atual':'')+'">'+
            '<span>'+(j+1)+'</span> '+(linha.replace(/&/g,'&amp;').replace(/</g,'&lt;')||' ')+'</div>';
        }).join('');
        var vars=Object.keys(passo.vars).map(function(k){
          return '<tr><td><code>'+k+'</code></td><td>'+passo.vars[k]+'</td></tr>';
        }).join('');
        palcoPassos.innerHTML='<div class="v77-codigo">'+codigo+'</div>'+
          '<p><strong>Passo '+(i+1)+' de '+ex.passos.length+':</strong> '+passo.explica+'</p>'+
          '<div class="pr-rolagem"><table class="pr-tab"><thead><tr><th>Variável</th><th>Valor agora</th></tr></thead>'+
          '<tbody>'+vars+'</tbody></table></div>'+
          '<p>Saída na tela: <strong>'+(passo.saida||'(nada ainda)')+'</strong></p>'+
          '<div class="lab-botoes">'+
          '<button type="button" class="btn2" id="v77-passo-voltar" '+(i===0?'disabled':'')+'>← Voltar</button>'+
          '<button type="button" class="btn" id="v77-passo-avancar" '+(i===ex.passos.length-1?'disabled':'')+'>Próximo passo →</button></div>';
        var voltar=$('v77-passo-voltar'), avancar=$('v77-passo-avancar');
        if(voltar) voltar.addEventListener('click',function(){if(i>0){i--;desenhar();}});
        if(avancar) avancar.addEventListener('click',function(){
          if(i<ex.passos.length-1){i++;desenhar();
            if(i===ex.passos.length-1) progressoLab('programar');}
        });
      }
      desenhar();
    }
    /* desafios com niveis e progresso */
    var desafios=el('<div class="card"><h2>Desafios por nível</h2><div class="pr-check" id="v77-desafios"></div></div>');
    painelPy.appendChild(desafios);
    var listaDesafios=[
      ['d1','Iniciante: mudar o título e a cor da primeira página'],
      ['d2','Iniciante: Python mostrar seu nome e sua idade com print'],
      ['d3','Intermediário: calculadora somando, subtraindo e multiplicando'],
      ['d4','Intermediário: função media aprovada no conferir desafio'],
      ['d5','Avançado: lista de tarefas que também apaga item ao tocar']
    ];
    var caixa=$('v77-desafios');
    function lerDesafios(){try{return JSON.parse(localStorage.getItem('aulape-lab-desafios')||'{}');}catch(e){return{};}}
    listaDesafios.forEach(function(d){
      var label=document.createElement('label');
      var input=document.createElement('input');
      input.type='checkbox'; input.checked=!!lerDesafios()[d[0]];
      input.addEventListener('change',function(){
        var todos=lerDesafios(); todos[d[0]]=input.checked;
        try{localStorage.setItem('aulape-lab-desafios',JSON.stringify(todos));}catch(e){}
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(' '+d[1]));
      caixa.appendChild(label);
    });
  }

  /* ================= MONTAR PC: catalogo e compatibilidade ================= */
  if(caminho.indexOf('/laboratorios/montar-pc')>=0){
    var CATALOGO={
      cpu:{rotulo:'Processador',opcoes:[
        {nome:'CPU econômica 4 núcleos (soquete A)',soquete:'A',w:65,preco:650},
        {nome:'CPU intermediária 6 núcleos (soquete A)',soquete:'A',w:105,preco:1150},
        {nome:'CPU nova 6 núcleos (soquete B)',soquete:'B',w:95,preco:1350},
        {nome:'CPU forte 8 núcleos (soquete B)',soquete:'B',w:170,preco:2400}]},
      placa:{rotulo:'Placa-mãe',opcoes:[
        {nome:'Placa-mãe simples soquete A · DDR4 · mATX',soquete:'A',ddr:'DDR4',formato:'mATX',w:45,preco:620},
        {nome:'Placa-mãe soquete A · DDR4 · ATX',soquete:'A',ddr:'DDR4',formato:'ATX',w:55,preco:850},
        {nome:'Placa-mãe soquete B · DDR5 · mATX',soquete:'B',ddr:'DDR5',formato:'mATX',w:50,preco:980},
        {nome:'Placa-mãe soquete B · DDR5 · ATX',soquete:'B',ddr:'DDR5',formato:'ATX',w:65,preco:1400}]},
      ram:{rotulo:'Memória RAM',opcoes:[
        {nome:'8 GB DDR4 (1 pente)',ddr:'DDR4',w:4,preco:180},
        {nome:'16 GB DDR4 (2×8, dual channel)',ddr:'DDR4',w:8,preco:340},
        {nome:'16 GB DDR5 (2×8, dual channel)',ddr:'DDR5',w:8,preco:520},
        {nome:'32 GB DDR5 (2×16)',ddr:'DDR5',w:10,preco:980}]},
      ssd:{rotulo:'SSD',opcoes:[
        {nome:'SSD 480 GB SATA',w:3,preco:260},
        {nome:'SSD 512 GB M.2 NVMe',w:5,preco:330},
        {nome:'SSD 1 TB M.2 NVMe',w:7,preco:560}]},
      gpu:{rotulo:'Placa de vídeo',opcoes:[
        {nome:'Sem placa (vídeo do processador)',w:0,preco:0,conector:'nenhum',cm:0},
        {nome:'GPU de entrada 4 GB',w:75,preco:950,conector:'nenhum',cm:17},
        {nome:'GPU intermediária 8 GB',w:150,preco:1900,conector:'8 pinos',cm:24},
        {nome:'GPU forte 12 GB',w:285,preco:4200,conector:'16 pinos',cm:32}]},
      fonte:{rotulo:'Fonte',opcoes:[
        {nome:'Fonte 450 W (sem conector de GPU)',w:450,preco:280,conectores:['nenhum']},
        {nome:'Fonte 550 W (1× 8 pinos GPU)',w:550,preco:390,conectores:['nenhum','8 pinos']},
        {nome:'Fonte 750 W (8 e 16 pinos GPU)',w:750,preco:650,conectores:['nenhum','8 pinos','16 pinos']},
        {nome:'Fonte 850 W (8 e 16 pinos GPU)',w:850,preco:820,conectores:['nenhum','8 pinos','16 pinos']}]},
      gabinete:{rotulo:'Gabinete',opcoes:[
        {nome:'Gabinete compacto (só placa mATX, GPU até 24 cm)',formatos:['mATX'],gpuMax:24,preco:260},
        {nome:'Gabinete médio (mATX e ATX, GPU até 34 cm)',formatos:['mATX','ATX'],gpuMax:34,preco:380}]}
    };
    var secao=el('<section class="card" id="v77-catalogo"><h2>🛒 Monte a lista de peças e confira a compatibilidade</h2>'+
      '<p>Escolha peças genéricas de estudo e veja na hora se combinam, quanto consomem e quanto custaria. '+
      '<strong>Preços ilustrativos</strong> para treinar orçamento — preço real muda toda semana. '+
      'Num PC de verdade, compatibilidade se confirma no manual e na lista do fabricante, nunca só pelo nome parecido.</p>'+
      '<div id="v77-catalogo-campos"></div><div id="v77-compat" aria-live="polite"></div></section>');
    var quiz=document.getElementById('pc-quiz');
    if(quiz) quiz.parentNode.insertBefore(secao,quiz);
    else document.querySelector('.wrap').appendChild(secao);
    var campos=$('v77-catalogo-campos'), selects={};
    Object.keys(CATALOGO).forEach(function(chave){
      var cat=CATALOGO[chave];
      var label=document.createElement('label');
      label.className='v77-campo';
      label.innerHTML='<strong>'+cat.rotulo+'</strong>';
      var sel=document.createElement('select');
      sel.id='v77-cat-'+chave; sel.style.cssText='width:100%;min-height:52px;font:inherit;padding:10px;border-radius:10px;margin:4px 0 12px';
      cat.opcoes.forEach(function(op,i){
        var o=document.createElement('option');
        o.value=i; o.textContent=op.nome+' — R$ '+op.preco.toLocaleString('pt-BR');
        sel.appendChild(o);
      });
      label.appendChild(sel); campos.appendChild(label);
      selects[chave]=sel;
      sel.addEventListener('change',conferir);
    });
    /* padrao inicial compativel */
    selects.cpu.value='1'; selects.placa.value='1'; selects.ram.value='1';
    selects.ssd.value='1'; selects.gpu.value='2'; selects.fonte.value='1'; selects.gabinete.value='1';
    function escolha(chave){return CATALOGO[chave].opcoes[Number(selects[chave].value)];}
    function conferir(){
      var cpu=escolha('cpu'),placa=escolha('placa'),ram=escolha('ram'),ssd=escolha('ssd'),
          gpu=escolha('gpu'),fonte=escolha('fonte'),gab=escolha('gabinete');
      var itens=[];
      function item(ok,texto){itens.push({ok:ok,texto:texto});}
      item(cpu.soquete===placa.soquete,
        cpu.soquete===placa.soquete
          ? 'Soquete combina: processador e placa-mãe são do soquete '+cpu.soquete+'.'
          : 'Soquete NÃO combina: processador é soquete '+cpu.soquete+' e a placa-mãe é soquete '+placa.soquete+'. Não encaixa.');
      item(ram.ddr===placa.ddr,
        ram.ddr===placa.ddr
          ? 'Memória combina: '+ram.ddr+' na placa '+placa.ddr+'.'
          : 'Memória NÃO combina: pente '+ram.ddr+' não encaixa em placa '+placa.ddr+' (o corte do encaixe é diferente).');
      item(gab.formatos.indexOf(placa.formato)>=0,
        gab.formatos.indexOf(placa.formato)>=0
          ? 'Tamanho combina: placa '+placa.formato+' cabe no gabinete.'
          : 'Tamanho NÃO combina: placa '+placa.formato+' não cabe neste gabinete.');
      item(!gpu.cm||gpu.cm<=gab.gpuMax,
        !gpu.cm||gpu.cm<=gab.gpuMax
          ? 'Placa de vídeo cabe no gabinete'+(gpu.cm?' ('+gpu.cm+' cm).':'.')
          : 'Placa de vídeo de '+gpu.cm+' cm NÃO cabe: este gabinete aceita até '+gab.gpuMax+' cm.');
      var consumo=cpu.w+placa.w+ram.w+ssd.w+gpu.w+25; /* +25W ventoinhas/USB */
      var recomendada=Math.ceil(consumo*1.3/50)*50;
      item(fonte.w>=recomendada,
        'Consumo estimado: '+consumo+' W (peças + 25 W de ventoinhas e USB). '+
        'Com margem de 30%, fonte recomendada: '+recomendada+' W. Você escolheu '+fonte.w+' W — '+
        (fonte.w>=recomendada?'dá conta com folga.':'fica apertada; suba a fonte.'));
      item(fonte.conectores.indexOf(gpu.conector)>=0,
        fonte.conectores.indexOf(gpu.conector)>=0
          ? 'Conector da placa de vídeo: a fonte tem o que ela pede ('+gpu.conector+').'
          : 'Conector faltando: a placa de vídeo pede '+gpu.conector+' e esta fonte não tem. Não use adaptador improvisado.');
      var total=cpu.preco+placa.preco+ram.preco+ssd.preco+gpu.preco+fonte.preco+gab.preco;
      var erros=itens.filter(function(i){return !i.ok;}).length;
      var pontos=Math.max(0,100-erros*20);
      $('v77-compat').innerHTML=
        '<p class="pc-progresso">'+(erros===0
          ? '✅ Tudo compatível nesta lista de estudo! Pontuação: '+pontos+'/100'
          : '⚠️ '+erros+' problema(s) para corrigir. Pontuação: '+pontos+'/100')+'</p>'+
        '<ul class="lista">'+itens.map(function(i){
          return '<li>'+(i.ok?'✅':'❌')+' '+i.texto+'</li>';
        }).join('')+'</ul>'+
        '<p><strong>Orçamento ilustrativo total: R$ '+total.toLocaleString('pt-BR')+'</strong> '+
        '(sem monitor, teclado, mouse e Windows). Estimativa de consumo não é medição: '+
        'em PC real, siga a recomendação do fabricante da placa de vídeo.</p>';
      if(erros===0) progressoLab('montar');
    }
    conferir();
  }

  /* ================= FORMATAR: pendrive, dual boot, recuperacao ================= */
  if(caminho.indexOf('/laboratorios/formatar-pc')>=0){
    var telaFmt=$('fmt-tela');
    var extra=el('<section class="card" id="v77-formatar-extra"><h2>🧰 Antes de formatar: crie o pendrive bootável (simulado)</h2>'+
      '<p>Como nas ferramentas reais de criar pendrive: escolha a ISO oficial, o esquema conforme o PC '+
      'e confira a integridade antes de gravar. Aqui é treino — nada é gravado no seu aparelho.</p>'+
      '<label class="v77-campo"><strong>Sistema (ISO oficial)</strong>'+
      '<select id="v77-iso" style="width:100%;min-height:52px;font:inherit;padding:10px;border-radius:10px;margin:4px 0 12px">'+
      '<option value="windows">Windows 11 — ISO do site da Microsoft</option>'+
      '<option value="ubuntu">Ubuntu — ISO do ubuntu.com</option>'+
      '<option value="mint">Linux Mint — ISO do linuxmint.com</option>'+
      '<option value="multiboot">Multiboot: vários sistemas no mesmo pendrive</option></select></label>'+
      '<label class="v77-campo"><strong>Esquema de partição</strong>'+
      '<select id="v77-esquema" style="width:100%;min-height:52px;font:inherit;padding:10px;border-radius:10px;margin:4px 0 12px">'+
      '<option value="gpt">GPT — PC moderno com UEFI (recomendado)</option>'+
      '<option value="mbr">MBR — PC antigo só com BIOS</option></select></label>'+
      '<label class="v77-campo"><strong>Sistema de arquivos do pendrive</strong>'+
      '<select id="v77-fs" style="width:100%;min-height:52px;font:inherit;padding:10px;border-radius:10px;margin:4px 0 12px">'+
      '<option value="fat32">FAT32 — o que a UEFI lê direto</option>'+
      '<option value="ntfs">NTFS — arquivo grande, pode não bootar em UEFI</option>'+
      '<option value="exfat">exFAT — comum no multiboot, guarda ISO grande</option></select></label>'+
      '<div class="lab-botoes">'+
      '<button type="button" class="btn2" id="v77-checksum">🔎 Conferir integridade (checksum)</button>'+
      '<button type="button" class="btn" id="v77-gravar">▶ Gravar pendrive (simulado)</button></div>'+
      '<div id="v77-pendrive-status" aria-live="polite"></div>'+
      '<div class="fmt-barra" aria-hidden="true"><div class="fmt-barra-fill" id="v77-pendrive-fill" style="width:0%"></div></div>'+
      '<p><strong>Multiboot explicado:</strong> ferramentas desse tipo instalam um menu uma única vez no pendrive; '+
      'depois você só copia os arquivos ISO para dentro dele, como arquivos comuns, e escolhe o sistema no menu ao ligar. '+
      'Prático para quem formata vários PCs — Windows, Ubuntu e Mint no mesmo pendrive.</p></section>');
    telaFmt.parentNode.insertBefore(extra,telaFmt);
    var statusPen=$('v77-pendrive-status');
    $('v77-checksum').addEventListener('click',function(){
      statusPen.innerHTML='<div class="pc-feedback ok">🔎 <strong>Checksum conferido (simulado).</strong> '+
        'Na vida real: o site oficial publica um código SHA-256 da ISO; você calcula o código do arquivo baixado '+
        'e compara. Se for igual, o download veio inteiro e sem alteração. Se for diferente, baixe de novo do site oficial.</div>';
    });
    $('v77-gravar').addEventListener('click',function(){
      var iso=$('v77-iso').value, esquema=$('v77-esquema').value, fs=$('v77-fs').value;
      var avisos=[];
      if(esquema==='mbr') avisos.push('MBR é para PC antigo só com BIOS. PC moderno com UEFI pede GPT — senão o pendrive pode nem aparecer no menu de boot.');
      if(fs==='ntfs'&&esquema==='gpt') avisos.push('NTFS com UEFI pode não iniciar: a UEFI lê FAT32 direto. Ferramentas reais contornam isso, mas FAT32 é o caminho simples.');
      if(iso==='multiboot'&&fs!=='exfat') avisos.push('No multiboot, exFAT é o comum porque guarda ISO maior que 4 GB sem quebrar.');
      if(iso==='windows'&&esquema==='mbr') avisos.push('Windows 11 pede UEFI e GPT oficialmente.');
      var fill=$('v77-pendrive-fill'), pct=0;
      statusPen.innerHTML='<div class="pc-feedback">Gravando no pendrive simulado… '+
        '⚠️ Num pendrive de verdade, gravar <strong>apaga tudo</strong> que estiver nele. Confira o dispositivo e o tamanho antes.</div>';
      var timer=setInterval(function(){
        pct+=20; fill.style.width=pct+'%';
        if(pct>=100){
          clearInterval(timer);
          statusPen.innerHTML='<div class="pc-feedback '+(avisos.length?'err':'ok')+'">'+
            (avisos.length
              ? '⚠️ Gravou, mas confira: '+avisos.join(' ')
              : '✅ Pendrive bootável pronto (simulado): esquema '+esquema.toUpperCase()+
                ', '+fs.toUpperCase()+'. Agora é ligar o PC e escolher o pendrive no menu de boot (F12, F8, Esc ou Del).')+
            '</div>';
          progressoLab('formatar');
        }
      },350);
    });
    /* dual boot com slider */
    var dual=el('<section class="card"><h2>🌓 Dual boot: dividir o disco entre Windows e Linux</h2>'+
      '<p>Arraste para decidir o espaço de cada sistema num disco simulado de 512 GB. '+
      'Na vida real: backup antes, diminua a partição do Windows <strong>dentro do próprio Windows</strong>, '+
      'deixe o espaço livre sem formatar e instale o Linux "ao lado" do Windows. '+
      'Se a opção "ao lado" não aparecer no instalador, pare e investigue — não apague o disco no chute.</p>'+
      '<label><strong>Espaço para o Linux: <span id="v77-dual-linux">128</span> GB</strong><br>'+
      '<input type="range" id="v77-dual-slider" min="40" max="400" step="8" value="128" '+
      'style="width:100%;min-height:48px" aria-label="Espaço em gigabytes para o Linux"></label>'+
      '<div class="v77-dual-barra" role="img" aria-label="Divisão simulada do disco">'+
      '<div class="v77-dual-win" id="v77-dual-win"></div><div class="v77-dual-lin" id="v77-dual-lin"></div></div>'+
      '<p id="v77-dual-texto" aria-live="polite"></p></section>');
    extra.parentNode.insertBefore(dual,extra.nextSibling);
    function atualizarDual(){
      var linux=Number($('v77-dual-slider').value), windows=512-linux;
      $('v77-dual-linux').textContent=linux;
      $('v77-dual-win').style.width=(windows/512*100)+'%';
      $('v77-dual-lin').style.width=(linux/512*100)+'%';
      $('v77-dual-win').textContent='Windows '+windows+' GB';
      $('v77-dual-lin').textContent='Linux '+linux+' GB';
      $('v77-dual-texto').innerHTML=
        (linux<64?'⚠️ Linux com menos de 64 GB aperta rápido com atualizações e programas. '
          :linux>300?'⚠️ Windows com pouco espaço sofre com atualizações grandes. '
          :'✅ Divisão confortável para os dois sistemas. ')+
        'Ao ligar, um menu deixa escolher Windows ou Linux.';
    }
    $('v77-dual-slider').addEventListener('input',atualizarDual);
    atualizarDual();
    /* recuperacao e checklist final */
    var rec=el('<section class="card"><h2>🛟 Deu erro? Tela de recuperação e soluções</h2>'+
      '<ul class="lista">'+
      '<li><strong>Pendrive não aparece no boot:</strong> esquema trocado (GPT em PC só BIOS ou MBR em UEFI), '+
      'pendrive gravado errado ou porta USB com problema. Regrave em GPT/UEFI e tente outra porta.</li>'+
      '<li><strong>Disco não aparece no instalador:</strong> falta driver da controladora (notebook novo) — '+
      'baixe do site oficial do fabricante e carregue na tela de partições.</li>'+
      '<li><strong>Instalou e voltou para o instalador:</strong> tire o pendrive ao reiniciar, senão ele começa de novo.</li>'+
      '<li><strong>Sem rede depois de instalar:</strong> driver de rede do fabricante, levado por pendrive de outro aparelho.</li>'+
      '<li><strong>Dual boot some e entra direto no Windows:</strong> ordem de boot na UEFI — coloque o gerenciador do Linux primeiro.</li></ul>'+
      '<h3>Checklist final pós-formatação</h3><div class="pr-check" id="v77-checklist-final">'+
      ['Atualizações do sistema instaladas até o fim','Drivers oficiais (placa-mãe, vídeo, rede)',
       'Antivírus/firewall ativos','Navegador e programas essenciais instalados',
       'Backup restaurado e conferido','Ponto de restauração / cópia do sistema limpo guardada']
       .map(function(t){return '<label><input type="checkbox" class="v77-check-final"> '+t+'</label>';}).join('')+
      '</div><p id="v77-checklist-status" aria-live="polite"></p></section>');
    dual.parentNode.insertBefore(rec,dual.nextSibling);
    rec.addEventListener('change',function(){
      var marcados=rec.querySelectorAll('.v77-check-final:checked').length;
      $('v77-checklist-status').textContent=marcados+' de 6 itens prontos'+
        (marcados===6?' — PC entregue! 🎉':'');
      if(marcados===6) progressoLab('formatar');
    });
  }

  /* ================= MONTAR PC: JOGO (missoes, estrelas, medalhas) ================= */
  if(caminho.indexOf('/laboratorios/montar-pc')>=0){
    var CHAVE_JOGO='aulape-jogo-pc';
    function lerJogo(){
      try{return JSON.parse(localStorage.getItem(CHAVE_JOGO)||'null')||
        {pontos:0,estrelas:{},medalhas:{},dificuldade:'facil'};}
      catch(e){return {pontos:0,estrelas:{},medalhas:{},dificuldade:'facil'};}
    }
    function salvarJogo(j){try{localStorage.setItem(CHAVE_JOGO,JSON.stringify(j));}catch(e){}}
    var jogo=lerJogo();
    var FASES=[
      {id:'fase1',nome:'Fase 1 · Primeiro PC da Maria',modo:'montar',
       missao:'Maria quer um PC para estudar. Monte o computador dela seguindo os passos.'},
      {id:'fase2',nome:'Fase 2 · Sem ajuda',modo:'desafio',
       missao:'Agora monte sozinho, tentando não errar. A ajuda continua aí se travar.'},
      {id:'fase3',nome:'Fase 3 · PC do cliente com orçamento',modo:null,
       missao:'João tem R$ 3.500 para um PC de trabalho. Na lista de peças abaixo, monte uma lista compatível dentro do orçamento.'},
      {id:'fase4',nome:'Fase 4 · PC não liga!',modo:'diagnostico',
       missao:'O PC da Ana parou de ligar. Ache o defeito inspecionando as peças.'},
      {id:'fase5',nome:'Fase 5 · Upgrade no PC pronto',modo:null,
       missao:'O PC do Carlos está lento. Troque a memória RAM e o SSD por peças melhores, na ordem segura.'}
    ];
    var faseAtual=null, inicioFase=0, timerInt=null;
    var painel=el('<section class="card" id="v77-jogo"><h2>🎮 Jogo: oficina de computadores</h2>'+
      '<p id="v77-jogo-status" aria-live="polite"></p>'+
      '<label><strong>Dificuldade</strong> '+
      '<select id="v77-dificuldade" style="min-height:52px;font:inherit;padding:10px;border-radius:10px">'+
      '<option value="facil">Fácil — guiado, lugar piscando, ajuda ilimitada</option>'+
      '<option value="normal">Normal — dicas limitadas</option>'+
      '<option value="dificil">Difícil — sem destaque, com tempo</option></select></label>'+
      '<div id="v77-fases" class="lab-botoes"></div>'+
      '<p id="v77-missao" aria-live="polite"></p>'+
      '<div id="v77-upgrade"></div>'+
      '<div class="lab-botoes"><button type="button" class="btn" id="v77-concluir-fase">🏁 Concluir fase e ganhar estrelas</button>'+
      '<button type="button" class="btn2" id="v77-zerar-jogo">Zerar progresso do jogo</button></div>'+
      '<div id="v77-vitoria" aria-live="polite"></div>'+
      '<p>Preços e compatibilidade são ilustrativos, para treinar. Progresso fica só neste aparelho, sem cadastro e sem ranking online.</p></section>');
    var abas=document.querySelector('.lab-abas');
    if(abas) abas.parentNode.insertBefore(painel,abas);
    function nivelJogador(){
      var totalEstrelas=Object.keys(jogo.estrelas).reduce(function(s,k){return s+jogo.estrelas[k];},0);
      if(totalEstrelas>=10||jogo.pontos>=900) return 'Especialista 🏆';
      if(totalEstrelas>=4||jogo.pontos>=400) return 'Técnico 🔧';
      return 'Aprendiz 🌱';
    }
    function mostrarStatus(){
      var totalEstrelas=Object.keys(jogo.estrelas).reduce(function(s,k){return s+jogo.estrelas[k];},0);
      var nomes={'primeira':'🥇 Primeira montagem','sem-erros':'🎯 Sem erros',
        'rapido':'⚡ Técnico rápido','cacador':'🩺 Caçador de defeitos',
        'orcamento':'💰 Dentro do orçamento','upgrade':'🚀 Upgrade feito'};
      var medalhas=Object.keys(jogo.medalhas).filter(function(k){return jogo.medalhas[k];})
        .map(function(k){return nomes[k];});
      $('v77-jogo-status').innerHTML='<strong>Nível: '+nivelJogador()+'</strong> · ⭐ '+totalEstrelas+
        ' estrela(s) · '+jogo.pontos+' ponto(s)'+
        (medalhas.length?'<br>Medalhas: '+medalhas.join(' · '):'<br>Complete a Fase 1 para ganhar a primeira medalha!');
      var caixa=$('v77-fases'); caixa.innerHTML='';
      FASES.forEach(function(f,i){
        var desbloqueada=i===0||jogo.estrelas[FASES[i-1].id]>0;
        var b=document.createElement('button');
        b.type='button'; b.className='btn2';
        b.disabled=!desbloqueada;
        b.textContent=(desbloqueada?'':'🔒 ')+f.nome+
          (jogo.estrelas[f.id]?' '+'⭐'.repeat(jogo.estrelas[f.id]):'');
        b.addEventListener('click',function(){iniciarFase(f);});
        caixa.appendChild(b);
      });
    }
    function aplicarDificuldade(){
      document.body.classList.remove('jogo-normal','jogo-dificil');
      if(jogo.dificuldade==='normal') document.body.classList.add('jogo-normal');
      if(jogo.dificuldade==='dificil') document.body.classList.add('jogo-dificil');
      $('v77-dificuldade').value=jogo.dificuldade;
    }
    $('v77-dificuldade').addEventListener('change',function(){
      jogo.dificuldade=this.value; salvarJogo(jogo); aplicarDificuldade();
      $('v77-missao').textContent=this.value==='facil'
        ?'Fácil: passo a passo com o lugar piscando e ajuda ilimitada. É o padrão para conseguir terminar.'
        :this.value==='normal'
          ?'Normal: o lugar pisca menos e vale tentar antes de pedir ajuda.'
          :'Difícil: sem destaque piscando e com cronômetro na fase. Boa sorte!';
    });
    function iniciarFase(f){
      faseAtual=f; inicioFase=Date.now();
      $('v77-vitoria').innerHTML='';
      $('v77-missao').innerHTML='<strong>'+f.nome+'</strong><br>'+f.missao+
        (jogo.dificuldade==='dificil'?' <span id="v77-cronometro">⏱ 0s</span>':'');
      if(timerInt) clearInterval(timerInt);
      if(jogo.dificuldade==='dificil'){
        timerInt=setInterval(function(){
          var c=$('v77-cronometro');
          if(c) c.textContent='⏱ '+Math.floor((Date.now()-inicioFase)/1000)+'s';
        },1000);
      }
      $('v77-upgrade').innerHTML='';
      if(f.modo){
        var aba=document.querySelector('[data-modo="'+f.modo+'"]');
        if(aba) aba.click();
        var passo=$('pc-passo');
        if(passo) passo.scrollIntoView({behavior:'smooth',block:'center'});
      }else if(f.id==='fase3'){
        var cat=$('v77-catalogo');
        if(cat) cat.scrollIntoView({behavior:'smooth',block:'start'});
      }else if(f.id==='fase5'){
        montarUpgrade();
      }
    }
    /* fase 5: upgrade guiado em botoes grandes */
    var upgradePasso=0;
    var UPGRADE=[
      'Desligar o PC e tirar da tomada',
      'Abrir o gabinete e descarregar a estática',
      'Retirar a memória RAM antiga (abrir as travinhas)',
      'Encaixar a RAM nova até clicar dos dois lados',
      'Retirar o SSD antigo',
      'Encaixar o SSD novo e parafusar',
      'Fechar o gabinete e ligar para testar'
    ];
    function montarUpgrade(){
      upgradePasso=0;
      var caixa=$('v77-upgrade');
      function desenharUpgrade(){
        caixa.innerHTML='<p><strong>Upgrade do Carlos — passo '+
          Math.min(upgradePasso+1,UPGRADE.length)+' de '+UPGRADE.length+'</strong></p>'+
          '<div class="pc-checklist">'+UPGRADE.map(function(t,i){
            return '<span class="pc-check'+(i<upgradePasso?' ok':'')+'">'+
              (i<upgradePasso?'✅':'⬜')+' '+t+'</span>';
          }).join(' ')+'</div>'+
          (upgradePasso<UPGRADE.length
            ?'<button type="button" class="btn" id="v77-upgrade-btn" style="min-height:60px;font-size:1.05rem">'+
              'Fazer: '+UPGRADE[upgradePasso]+'</button>'
            :'<p>✅ Upgrade completo! Agora aperte <strong>Concluir fase</strong>.</p>');
        var b=$('v77-upgrade-btn');
        if(b) b.addEventListener('click',function(){upgradePasso++;desenharUpgrade();});
      }
      desenharUpgrade();
      caixa.scrollIntoView({behavior:'smooth',block:'center'});
    }
    function confete(){
      var caixa=el('<div class="v77-confete" aria-hidden="true"></div>');
      document.body.appendChild(caixa);
      var cores=['#E4572E','#E9B44C','#0B4F4A','#8FE3C8'];
      for(var i=0;i<40;i++){
        var p=document.createElement('span');
        p.style.left=(Math.random()*100)+'%';
        p.style.background=cores[i%cores.length];
        p.style.animationDelay=(Math.random()*0.6)+'s';
        caixa.appendChild(p);
      }
      setTimeout(function(){caixa.remove();},3200);
    }
    function errosAtuais(){
      var t=($('pc-progresso')||{}).textContent||'';
      var m=t.match(/erros: (\d+)|erradas: (\d+)/);
      return m?Number(m[1]||m[2]):0;
    }
    $('v77-concluir-fase').addEventListener('click',function(){
      if(!faseAtual){
        $('v77-missao').textContent='Escolha uma fase primeiro — a Fase 1 já está aberta e é guiada.';
        return;
      }
      var ok=false, detalhe='';
      if(faseAtual.id==='fase1'||faseAtual.id==='fase2'){
        var checklist=($('pc-checklist')||{}).textContent||'';
        var colocadas=(checklist.match(/✅/g)||[]).length;
        ok=colocadas>=8;
        detalhe=ok?'PC montado com as 8 peças.':'Ainda faltam peças: '+colocadas+' de 8 colocadas. Siga o passo no topo ou use "Colocar para mim".';
      }else if(faseAtual.id==='fase3'){
        var compat=($('v77-compat')||{}).textContent||'';
        var total=Number(((compat.match(/total: R\$ ([\d.]+)/)||[])[1]||'99999').replace(/\./g,''));
        ok=compat.indexOf('Tudo compatível')>=0&&total<=3500;
        detalhe=ok?'Lista compatível por R$ '+total.toLocaleString('pt-BR')+', dentro dos R$ 3.500 do João.'
          :'Confira a lista: precisa estar tudo compatível e até R$ 3.500. Agora está R$ '+total.toLocaleString('pt-BR')+'.';
      }else if(faseAtual.id==='fase4'){
        var fb=($('pc-feedback')||{}).textContent||'';
        var passo=($('pc-passo')||{}).textContent||'';
        ok=fb.indexOf('Achou o defeito')>=0||passo.indexOf('Defeito corrigido')>=0;
        detalhe=ok?'Defeito encontrado e corrigido.':'O defeito ainda não foi achado. Leia o sintoma e inspecione as peças.';
      }else if(faseAtual.id==='fase5'){
        ok=upgradePasso>=UPGRADE.length;
        detalhe=ok?'RAM e SSD trocados na ordem segura.':'Complete os passos do upgrade primeiro.';
      }
      if(!ok){
        $('v77-vitoria').innerHTML='<div class="pc-feedback err">Ainda não: '+detalhe+'</div>';
        return;
      }
      var erros=errosAtuais();
      var segundos=Math.floor((Date.now()-inicioFase)/1000);
      var estrelas=erros===0?3:erros<=2?2:1;
      if(jogo.dificuldade==='facil'&&estrelas<2) estrelas=2; /* nao punir iniciante */
      var pontosFase=100+estrelas*50-Math.min(erros*10,50);
      var jaTinha=jogo.estrelas[faseAtual.id]||0;
      if(estrelas>jaTinha) jogo.estrelas[faseAtual.id]=estrelas;
      jogo.pontos+=pontosFase;
      if(faseAtual.id==='fase1') jogo.medalhas['primeira']=true;
      if(erros===0) jogo.medalhas['sem-erros']=true;
      if(segundos>0&&segundos<180) jogo.medalhas['rapido']=true;
      if(faseAtual.id==='fase4') jogo.medalhas['cacador']=true;
      if(faseAtual.id==='fase3') jogo.medalhas['orcamento']=true;
      if(faseAtual.id==='fase5') jogo.medalhas['upgrade']=true;
      salvarJogo(jogo);
      if(timerInt) clearInterval(timerInt);
      confete();
      var proximaFase=FASES[FASES.indexOf(faseAtual)+1];
      $('v77-vitoria').innerHTML='<div class="pc-feedback ok"><strong>🎉 Fase completa!</strong> '+
        detalhe+'<br>'+'⭐'.repeat(estrelas)+' · +'+pontosFase+' pontos · tempo '+segundos+'s · erros '+erros+
        '<br>Nível atual: <strong>'+nivelJogador()+'</strong>'+
        (proximaFase?'<br><button type="button" class="btn" id="v77-proxima-fase">▶ Próxima fase: '+proximaFase.nome+'</button>'
                    :'<br>🏆 Você completou todas as fases da oficina!')+'</div>';
      var btnProx=$('v77-proxima-fase');
      if(btnProx) btnProx.addEventListener('click',function(){iniciarFase(proximaFase);});
      mostrarStatus();
      progressoLab('montar');
    });
    $('v77-zerar-jogo').addEventListener('click',function(){
      jogo={pontos:0,estrelas:{},medalhas:{},dificuldade:'facil'};
      salvarJogo(jogo); aplicarDificuldade(); mostrarStatus();
      $('v77-vitoria').innerHTML='<div class="pc-feedback">Progresso do jogo zerado neste aparelho. Fase 1 aberta de novo.</div>';
    });
    aplicarDificuldade();
    mostrarStatus();
  }

  /* pontos nos outros labs (hub mostra medalhas/fases) */
  if(caminho.indexOf('/laboratorios/programar')>=0||caminho.indexOf('/laboratorios/formatar-pc')>=0){
    var chave=caminho.indexOf('programar')>=0?'programar':'formatar';
    var caixaPontos=el('<p class="pc-progresso" id="v77-pontos-lab"></p>');
    var h1lab=document.querySelector('h1');
    if(h1lab) h1lab.insertAdjacentElement('afterend',caixaPontos);
    function mostrarPontosLab(){
      var p=progressoLab();
      caixaPontos.textContent=p[chave]
        ? '⭐ Desafio deste laboratório concluído neste aparelho. Continue para manter o ritmo!'
        : '⭐ Complete um desafio deste laboratório para ganhar a estrela dele no hub.';
    }
    mostrarPontosLab();
    document.addEventListener('click',function(){setTimeout(mostrarPontosLab,600);});
  }

})();
