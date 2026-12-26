# v7.9 — análise do zip enviado pelo Marcelo (25/12/2026)

Zip com 12 arquivos (jogo, laboratórios, lab-programar.js, lab-v77.js,
laboratorios.css, sw.js). Não era cópia da v7.8: já trazia melhorias
(v7.9 nos links) e foi incorporado após auditoria.

## Melhorias que vieram no zip e foram mantidas
- Jogo: botão Jogar/continuar na próxima fase, busca de curso sem acento,
  revisar erros (até 5 perguntas erradas, +5 XP por acerto), alternativas
  embaralhadas e numeradas, teclas 1–4 respondem, chapéu comprado não
  cobra de novo, ofensiva/missão diária no dia local (não UTC), barra de
  nível proporcional, sincronização que baixa e mescla o progresso da
  conta sem misturar contas no mesmo aparelho, chave anon pública correta.
- Programar: prévia em página separada isolada (previa.html) — o srcdoc
  herdava a CSP da página e bloqueava o JavaScript do aluno.
- Labs: ferramentas/histórico reposicionados perto do console; CSS para
  nada estourar a largura do celular.
- Service worker v7.9 com previa.html no cache.

## Correções feitas na auditoria
- previa.html só aceita código vindo da própria origem (site de terceiro
  embutindo a prévia não roda código no nosso domínio); postMessage com
  origem exata dos dois lados. Iframe segue sandbox="allow-scripts".
- lab-v77.js: guarda contra elemento ausente ao reposicionar ferramentas.
- jogo.js: dados do quiz com ?v=7.9 (cache novo).
- Selo de versão do site atualizado para v7.9.

## O que faltava no zip para funcionar sozinho
lab-montar-pc.js, lab-formatar.js, jogo/dados-mapa.js e jogo/dados/,
CSS base (cursos/paginas/pratica), logo e o restante do site. O zip é
um pacote de atualização, não o site completo.
