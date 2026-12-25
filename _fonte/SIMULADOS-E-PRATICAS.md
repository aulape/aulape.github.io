# Simulados, aulas práticas e laboratórios (v7.5, 25/12/2026)

Tudo gratuito, sem cadastro, correção no aparelho do aluno. Simulados são
questões de estudo próprias da aulape, reaproveitadas do banco de 1.115
perguntas dos cursos — nunca prova oficial de banca/concurso/empresa.

## Simulados — 14 no total, 161 questões

Hub `/simulados/` por área (Concursos, ENEM, Emprego CLT, Tecnologia).
Motor: `simulados.js` (cronômetro opcional, tempo gasto, revisão das
erradas, recomendação do curso com mais erros, refazer, compartilhar).
Dados de cada um: `simulados/<slug>/dados.js`
(`window.AULAPE_SIMULADO = {tituloCurto, url, questoes[], recomendado, pratica}`).
Alternativas embaralhadas na geração (banco tem correta sempre na posição 0).

- Concursos: pmpe-pernambuco (10), portugues-concursos (10),
  matematica-raciocinio-logico (12), portugues-matematica-concursos (15),
  guarda-municipal-area-policial (12)
- ENEM: enem-redacao-matematica (10)
- Emprego CLT: auxiliar-administrativo (12), logistica-estoque (12),
  operador-caixa-atendimento (12), departamento-pessoal-folha (12),
  seguranca-trabalho (10), vendas-atendimento (12)
- Tecnologia: excel-informatica-trabalho (12), ingles-basico (10)

Para adicionar: gerar com `~/workspace/aulape-melhorias/gerar-v75.py`
(fontes = cursos do banco + quantidades), incluir no hub, sitemap e IndexNow.

## Aulas práticas — 9

Hub `/pratica/`. Motor: `pratica.js` + `pratica.css`. Calculadoras com
fórmula mostrada, cenários com feedback, lacunas, CSV gerado no cliente,
checklist imprimível. Holerite/fechamento em formato de documento.

excel-planilhas · matematica-comercial · folha-pagamento ·
logistica-estoque · caixa-atendimento · producao-qualidade ·
portugues-redacao · ingles-atendimento · python-exercicios

Gerador: `~/workspace/aulape-melhorias/gerar-v75-pratica.py`.
Folha de pagamento: alíquotas editáveis com aviso de conferir tabela
oficial vigente — exercício de estudo, não cálculo oficial.

## Laboratórios — 3

Hub `/laboratorios/`. Gerador: `gerar-v75-labs.py`. CSS: `laboratorios.css`.

- `/laboratorios/programar/` (`lab-programar.js`): editor HTML/CSS/JS com
  números de linha e destaque de sintaxe leve próprio, prévia em iframe
  sandbox (sem acesso à conta/dados), console com erro traduzido,
  prévia celular/desktop, exemplos-projeto e desafios. Python de verdade
  via Pyodide (CDN oficial jsDelivr), carregado só ao abrir a aba, com
  fallback honesto se falhar; conferir desafio testa a saída/função.
  Rascunho só no aparelho (localStorage), com botão apagar.
  Limite honesto: editor próprio leve, não é VS Code; Python baixa o
  interpretador na primeira vez e precisa de internet nessa primeira carga.
- `/laboratorios/montar-pc/` (`lab-montar-pc.js`): SVG próprio detalhado
  (slots DDR4, PCIe, M.2, SATA, portas USB/rede, parafusos, trava do
  soquete, clipes da RAM, cabos 24 pinos/8 pinos CPU/GPU/painel frontal).
  Modos Montar guiado, Desmontar (ordem segura inversa), Desafio sem ajuda
  e Diagnóstico (defeito sorteado pelo sintoma). Botão Ligar com boot
  simulado: erro realista por peça faltante ou POST/BIOS e "ligou".
  Especificações genéricas de estudo; compatibilidade real se confere no
  manual. Segurança sempre visível. Limite honesto: desenho esquemático
  fiel às posições, não é foto nem substitui manual/prática supervisionada.

## Integração

Home (seção simulados/práticas/laboratórios + FAQ), 36 páginas de curso
prioritárias com bloco "Treine na prática", sitemap 165 URLs, IndexNow
das páginas novas, service worker v7.5, selo v7.5.

- `/laboratorios/formatar-pc/` (`lab-formatar.js`): simulador de formatação
  Windows e Linux com desenho próprio — backup com checklist, BIOS/UEFI e
  boot pelo pendrive, idioma/teclado, instalação limpa x manter arquivos,
  tela de partições com consequência visual e aviso de partição errada,
  progresso das etapas reais, primeira configuração, área de trabalho e
  próximos passos, erros comuns (disco não aparece, tela azul, sem rede),
  dual boot como avançado, links oficiais Microsoft/Ubuntu/Mint e desafio
  de cenário (vender x manter arquivos) com pontuação.
