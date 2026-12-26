/* aulape v7.7 — montar e desmontar PC, redesenhado apos teste real no celular.
   Um passo por vez, alvos de toque grandes, slot certo pulsando,
   botoes "Me mostra onde" e "Colocar para mim", desfazer e checklist.
   Desenho proprio e simples: clareza vence detalhe. Progresso so no aparelho. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }

  var PECAS = [
    { id:'placa-mae', nome:'Placa-mãe', icone:'▦', x:20,y:60,w:360,h:300,
      funcao:'A placa grande que liga tudo. Processador, memória, SSD e placa de vídeo encaixam nela.',
      passo:'Coloque a placa-mãe no fundo do gabinete.', precisa:[], porque:'' },
    { id:'processador', nome:'Processador', icone:'⬛', x:45,y:95,w:120,h:105,
      funcao:'O cérebro do PC: é ele que faz as contas e roda os programas.',
      passo:'Encaixe o processador no quadrado da placa-mãe, sem forçar.', precisa:['placa-mae'],
      porque:'Ele encaixa direto na placa-mãe.' },
    { id:'ram', nome:'Memória RAM', icone:'▭', x:190,y:95,w:165,h:70,
      funcao:'A memória rápida do momento: guarda o que está aberto e apaga ao desligar.',
      passo:'Encaixe a memória RAM no slot comprido, até clicar.', precisa:['placa-mae'],
      porque:'Ela encaixa nos slots da placa-mãe.' },
    { id:'cooler', nome:'Cooler', icone:'✳', x:45,y:215,w:120,h:105,
      funcao:'O ventilador que esfria o processador. Sem ele, o PC desliga de calor.',
      passo:'Coloque o cooler por cima do processador.', precisa:['processador'],
      porque:'O cooler vai por cima do processador, então o processador entra antes.' },
    { id:'ssd', nome:'SSD', icone:'▬', x:190,y:180,w:165,h:70,
      funcao:'Onde ficam guardados o sistema, os programas e seus arquivos.',
      passo:'Encaixe o SSD no slot fininho da placa-mãe.', precisa:['placa-mae'],
      porque:'O SSD M.2 encaixa direto na placa-mãe.' },
    { id:'gpu', nome:'Placa de vídeo', icone:'▤', x:45,y:335,w:310,h:0, /* desenhada na faixa inferior da placa */
      funcao:'Cuida da imagem da tela, dos vídeos e dos jogos.',
      passo:'Encaixe a placa de vídeo no slot comprido de baixo.', precisa:['placa-mae'],
      porque:'Ela encaixa no slot PCIe da placa-mãe.' },
    { id:'fonte', nome:'Fonte', icone:'⚡', x:20,y:385,w:170,h:95,
      funcao:'Transforma a energia da tomada para alimentar todas as peças.',
      passo:'Coloque a fonte no canto de baixo do gabinete.', precisa:[], porque:'' },
    { id:'cabos', nome:'Cabos', icone:'〰', x:210,y:385,w:170,h:95,
      funcao:'Levam energia da fonte para a placa-mãe e para as peças.',
      passo:'Por último, ligue os cabos da fonte nas peças.', precisa:['fonte','placa-mae'],
      porque:'Cabo só liga depois que a fonte e a placa-mãe estão no lugar.' }
  ];
  /* posicoes reais de desenho (gpu dentro da placa) */
  var POS = {
    'placa-mae':[20,60,360,300],'processador':[45,95,120,105],'ram':[190,95,165,70],
    'cooler':[45,215,120,105],'ssd':[190,180,165,70],'gpu':[45,270,310,65],
    'fonte':[20,385,170,95],'cabos':[210,385,170,95]
  };
  var ORDEM = PECAS.map(function(p){return p.id;});
  var porId={}; PECAS.forEach(function(p){porId[p.id]=p;});

  var DEFEITOS=[
    {peca:'ram',sintoma:'o PC liga, as ventoinhas giram, mas não dá vídeo e apita.',
     explicacao:'Era a memória RAM mal encaixada: um lado não tinha clicado. Reencaixou até clicar dos dois lados e o vídeo voltou.'},
    {peca:'cabos',sintoma:'apertou o botão de ligar e nada acontece, nem ventoinha.',
     explicacao:'Era o cabo principal da fonte solto na placa-mãe. Sem energia na placa, nada liga.'},
    {peca:'ssd',sintoma:'o PC liga e entra na tela de configuração, mas diz que não encontrou sistema.',
     explicacao:'Era o SSD mal encaixado no slot. Reencaixou e o PC achou o sistema.'},
    {peca:'gpu',sintoma:'o PC liga, mas o monitor fica sem sinal.',
     explicacao:'Era a placa de vídeo mal encaixada no slot. Reencaixou firme e o vídeo voltou.'},
    {peca:'cooler',sintoma:'o PC liga, funciona por um minuto e desliga sozinho.',
     explicacao:'Era o cooler solto: sem encostar no processador, ele esquenta e desliga para se proteger.'},
    {peca:'fonte',sintoma:'o PC nem acende luz nenhuma, mesmo com cabo na tomada.',
     explicacao:'Era a fonte: o botãozinho atrás dela estava desligado. Ligou o botão e o PC voltou.'},
    {peca:'processador',sintoma:'o PC liga e desliga em seguida, repetindo sem parar.',
     explicacao:'O processador estava mal encaixado no soquete. Reencaixou sem forçar, travou a alavanca e parou o liga-desliga.'}
  ];

  var modo='montar', instaladas={}, selecionada=null, erros=0;
  var historico=[], defeito=null, defeitoResolvido=false, somLigado=false, mostrarAjuda=false;
  var palco=$('pc-palco'), lista=$('pc-pecas'), feedback=$('pc-feedback'),
      instrucao=$('pc-instrucao'), progresso=$('pc-progresso');
  if(!palco) return;

  /* elementos novos de usabilidade, criados aqui para nao depender do HTML */
  var passoBox=document.createElement('div');
  passoBox.className='pc-passo'; passoBox.id='pc-passo'; passoBox.setAttribute('aria-live','polite');
  instrucao.parentNode.insertBefore(passoBox, instrucao);
  var barra=document.createElement('div');
  barra.className='pc-barra'; barra.innerHTML='<div class="pc-barra-fill" id="pc-barra-fill"></div>';
  passoBox.parentNode.insertBefore(barra, passoBox.nextSibling);
  var ajuda=document.createElement('div');
  ajuda.className='lab-botoes pc-ajuda';
  ajuda.innerHTML=
    '<button type="button" class="btn2" id="pc-onde">👀 Me mostra onde</button>'+
    '<button type="button" class="btn2" id="pc-colocar">🖐️ Colocar para mim</button>'+
    '<button type="button" class="btn2" id="pc-desfazer">↩️ Desfazer</button>'+
    '<button type="button" class="btn2" id="pc-som" aria-pressed="false">🔇 Som desligado</button>';
  palco.parentNode.insertBefore(ajuda, palco.nextSibling);
  var checklist=document.createElement('div');
  checklist.className='pc-checklist'; checklist.id='pc-checklist';
  lista.parentNode.insertBefore(checklist, lista.nextSibling);

  function faltam(){ return ORDEM.filter(function(id){return !instaladas[id];}); }
  function liberada(id){
    return porId[id].precisa.every(function(p){return instaladas[p];});
  }
  function proxima(){
    if(modo==='desmontar'){
      var inv=ORDEM.slice().reverse();
      for(var i=0;i<inv.length;i++) if(instaladas[inv[i]]) return inv[i];
      return null;
    }
    var f=faltam();
    for(var j=0;j<f.length;j++) if(liberada(f[j])) return f[j];
    return f[0]||null;
  }
  function dizer(html,tipo){
    feedback.className='pc-feedback'+(tipo?' '+tipo:'');
    feedback.innerHTML=html;
  }
  function beep(){
    if(!somLigado) return;
    try{
      var ctx=new (window.AudioContext||window.webkitAudioContext)();
      var o=ctx.createOscillator(), g=ctx.createGain();
      o.frequency.value=880; g.gain.value=0.08;
      o.connect(g); g.connect(ctx.destination); o.start();
      setTimeout(function(){o.stop(); ctx.close();},140);
    }catch(e){}
  }
  function salvar(){
    try{localStorage.setItem('aulape-lab-pc',JSON.stringify({modo:modo,instaladas:instaladas}));}catch(e){}
    try{
      var feitos=JSON.parse(localStorage.getItem('aulape-labs-progresso')||'{}');
      if(modo==='montar'&&faltam().length===0) feitos.montar=true;
      if(modo==='desmontar'&&ORDEM.every(function(id){return !instaladas[id];})) feitos.desmontar=true;
      if(modo==='diagnostico'&&defeitoResolvido) feitos.diagnostico=true;
      localStorage.setItem('aulape-labs-progresso',JSON.stringify(feitos));
    }catch(e){}
  }

  function detalhePeca(p,pos,dentro,ligado){
    var x=pos[0],y=pos[1],w=pos[2],h=pos[3],s='';
    if(!dentro) return '';
    if(p.id==='processador'){
      s='<rect x="'+(x+18)+'" y="'+(y+14)+'" width="'+(w-36)+'" height="'+(h-42)+'" rx="6" fill="url(#metal)"/>'+
        '<rect x="'+(x+34)+'" y="'+(y+28)+'" width="'+(w-68)+'" height="'+(h-70)+'" rx="4" fill="#9fb3ad"/>'+
        '<g fill="#E9B44C">'+[0,1,2,3,4,5].map(function(i){
          return '<circle cx="'+(x+24+i*15)+'" cy="'+(y+h-18)+'" r="3"/>';}).join('')+'</g>'+
        '<text x="'+(x+w/2)+'" y="'+(y+h/2+2)+'" text-anchor="middle" font-size="11" font-weight="800" fill="#173A36">CPU</text>';
    }else if(p.id==='cooler'){
      var cx=x+w/2,cy=y+h/2-8;
      s='<g fill="#5b7a74">'+[0,1,2,3,4,5,6,7].map(function(i){
          return '<rect x="'+(x+8+i*13)+'" y="'+(y+8)+'" width="6" height="'+(h-34)+'" rx="3"/>';}).join('')+'</g>'+
        '<g class="pc-ventoinha'+(ligado?' girando':'')+'" style="transform-origin:'+cx+'px '+cy+'px">'+
        [0,60,120,180,240,300].map(function(a){
          return '<path d="M'+cx+' '+cy+' q 16 -26 34 -20 q -8 22 -34 20" fill="#d7e6e1" transform="rotate('+a+' '+cx+' '+cy+')"/>';
        }).join('')+'</g>'+
        '<circle cx="'+cx+'" cy="'+cy+'" r="13" fill="#173A36"/><circle cx="'+cx+'" cy="'+cy+'" r="6" fill="#E4572E"/>';
    }else if(p.id==='ram'){
      s='<g>'+[0,1].map(function(i){
          var ry=y+10+i*28;
          return '<rect x="'+(x+8)+'" y="'+ry+'" width="'+(w-16)+'" height="22" rx="4" fill="url(#dissipador)"/>'+
            '<g stroke="#05201C" stroke-width="2">'+[0,1,2,3,4,5,6,7,8].map(function(j){
              return '<path d="M'+(x+20+j*16)+' '+ry+' v22"/>';}).join('')+'</g>'+
            '<rect x="'+(x+8)+'" y="'+(ry+22)+'" width="'+(w-16)+'" height="4" fill="#E9B44C"/>';
        }).join('')+'</g>';
    }else if(p.id==='ssd'){
      s='<rect x="'+(x+10)+'" y="'+(y+12)+'" width="'+(w-20)+'" height="'+(h-34)+'" rx="5" fill="#173A36"/>'+
        '<rect x="'+(x+18)+'" y="'+(y+18)+'" width="58" height="'+(h-46)+'" rx="3" fill="#FFF8EC"/>'+
        '<text x="'+(x+47)+'" y="'+(y+h/2-2)+'" text-anchor="middle" font-size="11" font-weight="800" fill="#B93A17">NVMe</text>'+
        '<g fill="#334155">'+[0,1,2].map(function(i){
          return '<rect x="'+(x+88+i*24)+'" y="'+(y+18)+'" width="18" height="'+(h-46)+'" rx="2"/>';}).join('')+'</g>'+
        '<circle cx="'+(x+w-14)+'" cy="'+(y+h/2-4)+'" r="5" fill="#C9CDD2"/>';
    }else if(p.id==='gpu'){
      s='<rect x="'+(x+8)+'" y="'+(y+8)+'" width="'+(w-16)+'" height="'+(h-16)+'" rx="10" fill="url(#gpu)"/>'+
        [0,1].map(function(i){
          var cx=x+62+i*120,cy=y+h/2;
          return '<g class="pc-ventoinha'+(ligado?' girando':'')+'" style="transform-origin:'+cx+'px '+cy+'px">'+
            [0,72,144,216,288].map(function(a){
              return '<path d="M'+cx+' '+cy+' q 12 -18 26 -14 q -6 16 -26 14" fill="#d7e6e1" transform="rotate('+a+' '+cx+' '+cy+')"/>';
            }).join('')+'</g><circle cx="'+cx+'" cy="'+cy+'" r="9" fill="#173A36"/>';
        }).join('')+
        '<rect x="'+(x+w-52)+'" y="'+(y+14)+'" width="38" height="16" rx="3" fill="#E9B44C"/>'+
        (ligado?'<rect x="'+(x+10)+'" y="'+(y+h-12)+'" width="'+(w-20)+'" height="5" rx="2" fill="#8FE3C8" class="pc-led"/>':'');
    }else if(p.id==='fonte'){
      var cx2=x+w/2,cy2=y+h/2-10;
      s='<circle cx="'+cx2+'" cy="'+cy2+'" r="30" fill="#05201C"/>'+
        '<g class="pc-ventoinha'+(ligado?' girando':'')+'" style="transform-origin:'+cx2+'px '+cy2+'px">'+
        [0,60,120,180,240,300].map(function(a){
          return '<path d="M'+cx2+' '+cy2+' q 13 -20 28 -16 q -7 18 -28 16" fill="#7FB3AC" transform="rotate('+a+' '+cx2+' '+cy2+')"/>';
        }).join('')+'</g>'+
        '<g stroke="#8FE3C8" fill="none" opacity="0.8"><circle cx="'+cx2+'" cy="'+cy2+'" r="34"/>'+
        '<circle cx="'+cx2+'" cy="'+cy2+'" r="24"/></g>'+
        (ligado?'<circle cx="'+(x+w-18)+'" cy="'+(y+16)+'" r="5" fill="#6ee7b7" class="pc-led"/>':'');
    }else if(p.id==='cabos'){
      s='<g fill="none" stroke-linecap="round">'+
        '<path d="M'+(x+16)+' '+(y+22)+' C '+(x+60)+' '+(y+4)+', '+(x+110)+' '+(y+34)+', '+(x+w-16)+' '+(y+18)+'" stroke="#E4572E" stroke-width="8"/>'+
        '<path d="M'+(x+14)+' '+(y+46)+' C '+(x+70)+' '+(y+66)+', '+(x+112)+' '+(y+30)+', '+(x+w-14)+' '+(y+50)+'" stroke="#E9B44C" stroke-width="7"/>'+
        '<path d="M'+(x+20)+' '+(y+70)+' C '+(x+80)+' '+(y+52)+', '+(x+110)+' '+(y+76)+', '+(x+w-20)+' '+(y+68)+'" stroke="#7FB3AC" stroke-width="6"/></g>'+
        '<rect x="'+(x+w-34)+'" y="'+(y+10)+'" width="24" height="16" rx="3" fill="#173A36"/>'+
        '<rect x="'+(x+6)+'" y="'+(y+38)+'" width="24" height="16" rx="3" fill="#173A36"/>';
    }
    return s;
  }

  function desenhar(){
    var prox=(modo==='montar'||modo==='desafio'||modo==='desmontar')?proxima():null;
    var alvo=selecionada||prox;
    var completo=ORDEM.every(function(id){return instaladas[id];});
    var ligado=completo&&modo!=='desmontar';
    var svg='<svg viewBox="0 0 400 510" role="img" aria-label="Gabinete de computador em perspectiva sobre bancada de oficina, com os lugares grandes das peças">';
    svg+='<defs>'+
      '<linearGradient id="parede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcebe6"/><stop offset="1" stop-color="#b9d2ca"/></linearGradient>'+
      '<linearGradient id="bancada" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a4a"/><stop offset="1" stop-color="#5f4630"/></linearGradient>'+
      '<linearGradient id="vidro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.34"/><stop offset="0.45" stop-color="#ffffff" stop-opacity="0.05"/><stop offset="1" stop-color="#8FE3C8" stop-opacity="0.16"/></linearGradient>'+
      '<linearGradient id="placa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0e6b62"/><stop offset="1" stop-color="#06332f"/></linearGradient>'+
      '<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5ebe8"/><stop offset="0.5" stop-color="#aebbb6"/><stop offset="1" stop-color="#d7dfdb"/></linearGradient>'+
      '<linearGradient id="dissipador" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0784a"/><stop offset="1" stop-color="#b93a17"/></linearGradient>'+
      '<linearGradient id="gpu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#233b38"/><stop offset="0.55" stop-color="#3d5a55"/><stop offset="1" stop-color="#162622"/></linearGradient>'+
      '<filter id="sombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-opacity="0.35"/></filter>'+
      '</defs>';
    /* oficina: parede, prateleira, bancada */
    svg+='<rect x="0" y="0" width="400" height="510" fill="url(#parede)"/>';
    svg+='<g opacity="0.55"><rect x="18" y="18" width="150" height="8" rx="3" fill="#7a5c3e"/>'+
      '<rect x="30" y="-2" width="26" height="22" rx="3" fill="#0B4F4A"/>'+
      '<rect x="64" y="2" width="34" height="18" rx="3" fill="#E4572E"/>'+
      '<rect x="106" y="-4" width="22" height="24" rx="3" fill="#E9B44C"/></g>';
    svg+='<polygon points="0,486 400,486 400,510 0,510" fill="url(#bancada)"/>';
    svg+='<ellipse cx="205" cy="492" rx="175" ry="12" fill="#000" opacity="0.28"/>';
    /* gabinete em perspectiva: lateral deslocada + frente */
    svg+='<polygon points="392,44 368,66 368,478 392,492" fill="#10201d"/>';
    svg+='<polygon points="20,44 44,22 392,22 368,44" fill="#243b37"/>';
    svg+='<rect x="14" y="40" width="362" height="452" rx="16" fill="#162622" filter="url(#sombra)"/>';
    svg+='<rect x="14" y="40" width="362" height="452" rx="16" fill="none" stroke="#3d5a55" stroke-width="3"/>';
    svg+='<text x="195" y="34" text-anchor="middle" font-size="15" font-weight="800" fill="#173A36">Oficina aulape · gabinete aberto</text>';
    if(instaladas['placa-mae']){
      svg+='<rect x="20" y="60" width="360" height="300" rx="12" fill="url(#placa)"/>';
      svg+='<g stroke="#8FE3C8" stroke-width="1.3" opacity="0.4" fill="none">'+
        '<path d="M34 130 H180 M34 250 H170 M180 74 V346 M330 74 V250 M250 346 H366 M120 346 V300"/></g>';
      svg+='<g fill="#0a3f3a"><rect x="318" y="250" width="48" height="34" rx="5"/>'+
        '<rect x="28" y="150" width="12" height="70" rx="3"/><rect x="28" y="228" width="12" height="46" rx="3"/></g>';
      svg+='<g fill="#C9CDD2" stroke="#5b636b">'+
        [[34,74],[366,74],[34,346],[366,346],[200,74],[200,346]].map(function(c){
          return '<circle cx="'+c[0]+'" cy="'+c[1]+'" r="6"/><path d="M'+(c[0]-4)+' '+c[1]+' H'+(c[0]+4)+'" stroke-width="2"/>';
        }).join('')+'</g>';
      svg+='<text x="200" y="84" text-anchor="middle" font-size="13" fill="#FFF8EC" opacity="0.9">placa-mãe instalada ✓</text>';
      if(ligado) svg+='<rect x="24" y="64" width="352" height="292" rx="10" fill="none" stroke="#8FE3C8" stroke-width="3" opacity="0.65" class="pc-led"/>';
    }
    PECAS.forEach(function(p){
      if(p.id==='placa-mae'&&instaladas[p.id]) return;
      var pos=POS[p.id], dentro=!!instaladas[p.id];
      var ehAlvo=(alvo===p.id)&&!dentro&&modo!=='desmontar';
      var ehRetirar=(modo==='desmontar'&&prox===p.id&&dentro);
      svg+='<g class="pc-slot'+(ehAlvo||ehRetirar?' pc-alvo':'')+(mostrarAjuda&&ehAlvo?' pc-alvo-forte':'')+
        (dentro?' pc-encaixada':'')+
        '" data-slot="'+p.id+'" tabindex="0" role="button" aria-label="'+
        (dentro?p.nome+' instalada':'Lugar vazio de '+p.nome)+'. Toque aqui.">';
      svg+='<rect x="'+pos[0]+'" y="'+pos[1]+'" width="'+pos[2]+'" height="'+pos[3]+'" rx="14" '+
        (dentro?'fill="rgba(11,79,74,0.88)" stroke="#8FE3C8" stroke-width="3" filter="url(#sombra)"'
               :'fill="rgba(233,180,76,0.20)" stroke="'+(ehAlvo?'#E4572E':'#FFF8EC')+
                 '" stroke-width="'+(ehAlvo?'5':'2.5')+'" stroke-dasharray="'+(ehAlvo?'0':'8 6')+'"')+'/>';
      svg+=detalhePeca(p,pos,dentro,ligado);
      var cx=pos[0]+pos[2]/2, cy=pos[1]+pos[3]/2;
      if(!dentro) svg+='<text x="'+cx+'" y="'+(cy-2)+'" text-anchor="middle" font-size="26">'+p.icone+'</text>';
      svg+='<text x="'+cx+'" y="'+(pos[1]+pos[3]-10)+'" text-anchor="middle" font-size="16" font-weight="800" '+
        'fill="#FFF8EC" stroke="#05201C" stroke-width="3" paint-order="stroke">'+
        (dentro?'✅ ':'')+p.nome+'</text>';
      if(ehAlvo) svg+='<text x="'+cx+'" y="'+(pos[1]+20)+'" text-anchor="middle" font-size="14" font-weight="800" fill="#E4572E" stroke="#FFF8EC" stroke-width="3" paint-order="stroke">▼ toque aqui</text>';
      svg+='</g>';
    });
    /* vidro lateral por cima, sem bloquear toque */
    svg+='<polygon points="14,40 150,40 60,492 14,492" fill="url(#vidro)" pointer-events="none"/>';
    svg+='<rect x="14" y="40" width="362" height="452" rx="16" fill="none" stroke="#9fd8cb" stroke-width="2" opacity="0.5" pointer-events="none"/>';
    if(ligado){
      svg+='<g pointer-events="none"><rect x="286" y="448" width="82" height="34" rx="6" fill="#05201C" stroke="#8FE3C8"/>'+
        '<text x="327" y="470" text-anchor="middle" font-size="13" font-weight="800" fill="#8FE3C8">LIGADO ✓</text></g>';
    }
    svg+='</svg>';
    palco.innerHTML=svg;
    palco.querySelectorAll('[data-slot]').forEach(function(g){
      g.addEventListener('click',function(){tocarSlot(g.getAttribute('data-slot'));});
      g.addEventListener('keydown',function(ev){
        if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();tocarSlot(g.getAttribute('data-slot'));}
      });
    });

    lista.innerHTML='';
    PECAS.forEach(function(p){
      var b=document.createElement('button');
      b.type='button';
      var dentro=!!instaladas[p.id];
      var feita=modo==='desmontar'?!dentro:dentro;
      b.className='pc-peca'+(feita&&modo!=='diagnostico'?' feita':'')+(prox===p.id?' pc-da-vez':'');
      b.setAttribute('aria-pressed',selecionada===p.id?'true':'false');
      b.innerHTML=p.icone+' '+p.nome+(dentro?' ✓':'')+(prox===p.id?' <span class="pc-badge">agora</span>':'');
      b.addEventListener('click',function(){tocarPeca(p.id);});
      lista.appendChild(b);
    });

    var total=PECAS.length;
    var feitas=modo==='desmontar'
      ? ORDEM.filter(function(id){return !instaladas[id];}).length
      : ORDEM.filter(function(id){return instaladas[id];}).length;
    var fill=$('pc-barra-fill');
    if(fill) fill.style.width=Math.round(feitas/total*100)+'%';
    progresso.textContent=modo==='diagnostico'
      ? 'Diagnóstico: ache a peça com defeito. Tentativas erradas: '+erros
      : feitas+' de '+total+' peças '+(modo==='desmontar'?'retiradas':'colocadas')+
        (modo==='desafio'?' · erros: '+erros:'');
    if(modo==='diagnostico'){
      passoBox.innerHTML=defeitoResolvido
        ? '🎉 <strong>Defeito corrigido!</strong> Aperte <strong>Ligar o PC</strong> para confirmar.'
        : '🩺 <strong>Sintoma:</strong> '+(defeito?defeito.sintoma:'')+' Toque nas peças para inspecionar.';
      instrucao.textContent='';
    }else if(!prox){
      passoBox.innerHTML=modo==='desmontar'
        ? '🎉 <strong>PC desmontado com segurança!</strong> Nenhum conector foi forçado.'
        : '🎉 <strong>PC montado!</strong> Você colocou: '+PECAS.map(function(p){return p.nome;}).join(', ')+
          '. Agora aperte o botão <strong>Ligar o PC</strong> aqui embaixo.';
      instrucao.textContent='';
    }else{
      var p=porId[prox];
      passoBox.innerHTML=(modo==='desmontar'
        ? '🧰 <strong>Passo '+(feitas+1)+' de '+total+':</strong> retire a peça <strong>'+p.nome+'</strong>. Toque nela no desenho.'
        : '👉 <strong>Passo '+(feitas+1)+' de '+total+':</strong> '+p.passo+
          ' Toque na peça <strong>'+p.nome+'</strong> e depois no lugar que está piscando — ou direto no lugar piscando.');
      instrucao.textContent=modo==='desafio'
        ? 'Desafio sem ajuda: a ordem sugerida continua valendo, erros contam na pontuação.'
        : 'Pode trocar a ordem de algumas peças; se algo precisar vir antes, eu explico o porquê.';
    }
    checklist.innerHTML='<strong>Checklist:</strong> '+PECAS.map(function(p){
      var ok=modo==='desmontar'?!instaladas[p.id]:!!instaladas[p.id];
      return '<span class="pc-check'+(ok?' ok':'')+'">'+(ok?'✅':'⬜')+' '+p.nome+'</span>';
    }).join(' ');
    var btnColocar=$('pc-colocar'), btnOnde=$('pc-onde');
    if(btnColocar) btnColocar.textContent=modo==='desmontar'?'🖐️ Retirar para mim':'🖐️ Colocar para mim';
    if(btnOnde) btnOnde.style.display=modo==='diagnostico'?'none':'';
    if(btnColocar) btnColocar.style.display=modo==='diagnostico'?'none':'';
    salvar();
  }

  function tocarPeca(id){
    var p=porId[id];
    if(modo==='diagnostico'){ inspecionar(id); return; }
    if(modo==='desmontar'){
      if(!instaladas[id]){ dizer(p.nome+' já foi retirada. ✅','ok'); return; }
      tocarSlot(id); return;
    }
    if(instaladas[id]){ dizer('<strong>'+p.nome+'</strong> já está no lugar. ✅ '+p.funcao,'ok'); return; }
    selecionada=id; mostrarAjuda=false;
    dizer('<strong>'+p.nome+' selecionada.</strong> '+p.funcao+
      ' Agora toque no lugar dela, que está piscando no desenho.','ok');
    desenhar();
    palco.scrollIntoView({behavior:'smooth',block:'center'});
  }

  function encaixar(id,porAjuda){
    historico.push({id:id,antes:!!instaladas[id]});
    instaladas[id]=modo!=='desmontar';
    selecionada=null; mostrarAjuda=false;
    beep();
    var p=porId[id];
    dizer((modo==='desmontar'?'✅ <strong>'+p.nome+' retirada.</strong> ':'✅ <strong>'+p.nome+' no lugar!</strong> ')+
      p.funcao+(porAjuda?' (Coloquei para você — continue daqui, sem perder a prática.)':''),'ok');
    desenhar();
  }

  function tocarSlot(id){
    var p=porId[id];
    if(modo==='diagnostico'){ inspecionar(id); return; }
    if(modo==='desmontar'){
      if(!instaladas[id]){ dizer(p.nome+' já foi retirada. ✅','ok'); return; }
      var esp=proxima();
      if(esp!==id){
        erros++;
        dizer('Sem travar: na ordem segura, retire <strong>'+porId[esp].nome+'</strong> antes. '+
          'Ela está por cima ou ligada a esta peça. Toque em '+porId[esp].nome+'.','err');
        desenhar(); return;
      }
      encaixar(id,false); return;
    }
    /* montar / desafio */
    if(instaladas[id]){ dizer('<strong>'+p.nome+'</strong> já está instalada. ✅ '+p.funcao,'ok'); return; }
    if(selecionada&&selecionada!==id){
      erros++;
      dizer('Esse lugar é da <strong>'+p.nome+'</strong>, e você selecionou <strong>'+porId[selecionada].nome+
        '</strong>. Sem problema: toque no lugar piscando da '+porId[selecionada].nome+
        ', ou toque na '+p.nome+' na bandeja para trocar.','err');
      desenhar(); return;
    }
    if(!liberada(id)){
      erros++;
      var falta=p.precisa.filter(function(x){return !instaladas[x];})
        .map(function(x){return porId[x].nome;}).join(' e ');
      dizer('Quase! Antes da <strong>'+p.nome+'</strong> vem: <strong>'+falta+'</strong>. '+p.porque+
        ' Toque em '+falta+' para continuar.','err');
      selecionada=null; desenhar(); return;
    }
    encaixar(id,false);
  }

  function inspecionar(id){
    var p=porId[id];
    if(defeitoResolvido){ dizer('Defeito já corrigido. Aperte Ligar o PC.','ok'); return; }
    if(defeito&&id===defeito.peca){
      defeitoResolvido=true; beep();
      dizer('🎯 <strong>Achou o defeito!</strong> '+defeito.explicacao,'ok');
    }else{
      erros++;
      dizer('Inspecionou <strong>'+p.nome+'</strong>: parece normal. '+p.funcao+
        ' Pense no sintoma: '+(defeito?defeito.sintoma:''),'err');
    }
    desenhar();
  }

  $('pc-onde').addEventListener('click',function(){
    var prox=proxima(); if(!prox) return;
    selecionada=prox; mostrarAjuda=true;
    dizer('👀 Olhe o desenho: o lugar da <strong>'+porId[prox].nome+
      '</strong> está piscando forte com "toque aqui". É só tocar lá.','ok');
    desenhar();
    palco.scrollIntoView({behavior:'smooth',block:'center'});
  });
  $('pc-colocar').addEventListener('click',function(){
    var prox=proxima(); if(!prox){ dizer('Já está tudo feito! 🎉','ok'); return; }
    encaixar(prox,true);
  });
  $('pc-desfazer').addEventListener('click',function(){
    var ultimo=historico.pop();
    if(!ultimo){ dizer('Nada para desfazer ainda.','err'); return; }
    instaladas[ultimo.id]=ultimo.antes;
    dizer('↩️ Desfeito: '+porId[ultimo.id].nome+' voltou ao estado anterior.','ok');
    desenhar();
  });
  $('pc-som').addEventListener('click',function(){
    somLigado=!somLigado;
    this.textContent=somLigado?'🔊 Som ligado':'🔇 Som desligado';
    this.setAttribute('aria-pressed',somLigado?'true':'false');
    if(somLigado) beep();
  });

  function definirModo(novo){
    modo=novo; selecionada=null; erros=0; historico=[]; mostrarAjuda=false;
    instaladas={}; defeito=null; defeitoResolvido=false;
    if(modo==='desmontar'||modo==='diagnostico')
      PECAS.forEach(function(p){instaladas[p.id]=true;});
    if(modo==='diagnostico')
      defeito=DEFEITOS[Math.floor(Math.random()*DEFEITOS.length)];
    var boot=$('pc-boot'); if(boot) boot.textContent='';
    document.querySelectorAll('[data-modo]').forEach(function(b){
      b.setAttribute('aria-selected',b.getAttribute('data-modo')===modo?'true':'false');
    });
    dizer(modo==='montar'
      ? 'Vamos montar juntos, um passo por vez. Num PC de verdade: desligado da tomada e sem forçar conector.'
      : modo==='desmontar'
        ? 'Vamos desmontar na ordem segura, uma peça por vez. Num PC de verdade: desligue e tire da tomada antes.'
        : modo==='diagnostico'
          ? 'Um defeito foi sorteado. Leia o sintoma no topo e toque nas peças para inspecionar.'
          : 'Desafio: monte seguindo os passos, tentando não errar. A ajuda continua disponível.');
    desenhar();
  }
  document.querySelectorAll('[data-modo]').forEach(function(b){
    b.addEventListener('click',function(){definirModo(b.getAttribute('data-modo'));});
  });
  var btnReiniciar=$('pc-reiniciar');
  if(btnReiniciar) btnReiniciar.addEventListener('click',function(){definirModo(modo);});

  /* quiz identificar peca */
  var QUIZ=[
    {pergunta:'Qual peça guarda arquivos e o sistema mesmo com o PC desligado?',
     opcoes:['Memória RAM','SSD','Cooler'],correta:1},
    {pergunta:'Qual peça apaga o conteúdo ao desligar, mas é rapidíssima em uso?',
     opcoes:['Memória RAM','Fonte','Placa de vídeo'],correta:0},
    {pergunta:'Antes de abrir um PC real para mexer nas peças, o primeiro passo é...',
     opcoes:['Ligar para testar','Desligar e tirar da tomada','Tirar a RAM com o PC ligado'],correta:1},
    {pergunta:'O cooler vai por cima de qual peça?',
     opcoes:['SSD','Fonte','Processador'],correta:2}
  ];
  var quizBox=$('pc-quiz');
  if(quizBox){
    QUIZ.forEach(function(q,i){
      var div=document.createElement('div');
      div.className='pr-cenario'; div.setAttribute('data-cenario','');
      div.setAttribute('data-correta',String(q.correta));
      div.setAttribute('data-feedback-ok','Isso! '+q.opcoes[q.correta]+'.');
      div.setAttribute('data-feedback-err','Não. A resposta certa é: '+q.opcoes[q.correta]+'.');
      var html='<p><strong>'+(i+1)+'. '+q.pergunta+'</strong></p>';
      q.opcoes.forEach(function(op,j){
        html+='<label><input type="radio" name="quiz-pc-'+i+'" value="'+j+'">'+op+'</label>';
      });
      html+='<p><button type="button" class="btn2" data-corrigir>Corrigir</button></p>'+
        '<div class="pr-feedback" hidden aria-live="polite"></div>';
      div.innerHTML=html; quizBox.appendChild(div);
    });
    if(!document.querySelector('script[src*="pratica.js"]')){
      quizBox.querySelectorAll('[data-cenario]').forEach(function(bloco){
        var btn=bloco.querySelector('[data-corrigir]'), fb=bloco.querySelector('.pr-feedback');
        btn.addEventListener('click',function(){
          var sel=bloco.querySelector('input[type="radio"]:checked');
          fb.hidden=false;
          if(!sel){fb.className='pr-feedback err';fb.textContent='Escolha uma alternativa.';return;}
          var certo=sel.value===bloco.getAttribute('data-correta');
          fb.className='pr-feedback '+(certo?'ok':'err');
          fb.textContent=(certo?'✅ ':'❌ ')+bloco.getAttribute(certo?'data-feedback-ok':'data-feedback-err');
        });
      });
    }
  }

  var btnLigar=$('pc-ligar');
  if(btnLigar) btnLigar.addEventListener('click',function(){
    var boot=$('pc-boot'); if(!boot) return;
    boot.textContent='';
    function linha(t){boot.textContent+=t+'\n';}
    if(modo==='diagnostico'&&!defeitoResolvido){
      linha('⏻ Apertou ligar…');
      linha('Sintoma continua: '+(defeito?defeito.sintoma:''));
      linha('Ache e corrija o defeito antes de ligar de novo.');
      return;
    }
    var faltando=PECAS.filter(function(p){return !instaladas[p.id];});
    linha('⏻ Apertou ligar…');
    if(faltando.length){
      var ids=faltando.map(function(p){return p.id;});
      if(ids.indexOf('fonte')>=0||ids.indexOf('cabos')>=0||ids.indexOf('placa-mae')>=0){
        linha('…nada acontece. Sem vídeo, sem ventoinha, sem luz.');
        linha('Confira: fonte no lugar, cabos firmes e botão da fonte ligado.');
      }else if(ids.indexOf('ram')>=0||ids.indexOf('processador')>=0){
        linha('Ventoinhas giram, mas não dá vídeo.');
        linha('Confira: memória RAM clicada dos dois lados e processador bem encaixado.');
      }else if(ids.indexOf('gpu')>=0){
        linha('O PC liga, mas o monitor fica sem sinal neste PC simulado.');
        linha('Confira: placa de vídeo encaixada no slot comprido.');
      }else if(ids.indexOf('cooler')>=0){
        linha('Liga por alguns segundos e desliga sozinho.');
        linha('Confira: cooler firme sobre o processador.');
      }else if(ids.indexOf('ssd')>=0){
        linha('Ligou, mas não encontrou sistema para iniciar.');
        linha('Confira: SSD encaixado no slot fininho.');
      }
      linha('Ainda faltam: '+faltando.map(function(p){return p.nome;}).join(', ')+'.');
      linha('Use o passo no topo da página — ou o botão "Colocar para mim".');
      return;
    }
    ['Ventoinhas girando…','Processador detectado ✓','Memória RAM detectada ✓',
     'SSD detectado ✓','Placa de vídeo detectada ✓','Iniciando o sistema pelo SSD…',
     '🎉 Ligou! Você montou o PC e ele passou no teste. Parabéns!']
    .forEach(function(t,i){ setTimeout(function(){linha(t);},320*(i+1)); });
    beep();
  });

  definirModo('montar');
})();
