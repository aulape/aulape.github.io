# Lote B (conteúdo/quiz) — o que foi preparado, números exatos e o que falta

Preparado em 21/12/2026 para o coordenador publicar. **Nada foi publicado** e o
bundle não foi alterado. Todo o texto novo é original, em português simples;
nenhum banco de questões protegido foi copiado e nenhum vídeo foi embutido
(só o `linkExterno` oficial gratuito de cada curso).

## Arquivos entregues nesta pasta

| Arquivo | Conteúdo |
|---|---|
| `cursos-ampliados.json` | 10 cursos mais procurados, ampliados (6 aulas, 12 perguntas cada) |
| `cursos-antigos-ampliados.json` | 37 cursos antigos restantes ampliados (3 aulas, 8 perguntas cada) |
| `cursos-sensiveis-revisados.json` | 11 cursos sensíveis (saúde/direito/finanças) com aviso de material de estudo |
| `cursos-extra.js` | Os 58 cursos acima no formato `c(...)` do `_fonte/build.js` (mesmo `id` substitui) — é o caminho de publicação |
| `links-corrigidos.json` | 26 correções de `linkExterno` (2 quebrados + 24 canônicos) |
| `LINKS.md` | Conferência dos links dos 100 cursos, com status e substitutos |
| `QUIZ-SORTEIO.md` | Como o quiz funciona hoje e o patch para sortear 5 por tentativa |
| `_gerador/` | Fontes do conteúdo novo e o script que gera os JSONs (reprodutível) |

## Números exatos

### Cursos mais procurados (item 1) — 10 cursos, todos com ids reais do catálogo

excel-basico, excel-intermediario, word-basico, word-intermediario, mat-enem,
redacao-enem, port-concursos, rlm-concursos, informatica-concursos e
matematica-concursos (este último já era dos novos: tinha 3 aulas/5 perguntas;
os outros 9 tinham 2/3). Cada um foi para **6 aulas e 12 perguntas**:
aulas 21 → 60 (+39), perguntas 32 → 120 (+88). Cada aula tem explicação,
"Exemplo:" prático e "Exercício:" curto, separados por `\n` no resumo
(ver patch de `whitespace-pre-line` em QUIZ-SORTEIO.md, item 3).

### Cursos antigos restantes (item 2) — 37 de 37, nenhum ficou de fora

Dos 46 cursos com 2 aulas/3 perguntas, 9 estão no item 1. Os outros **37**
receberam +1 aula real (com exemplo e exercício) e +5 perguntas novas,
mantendo as 3 perguntas originais: **3 aulas e 8 perguntas** cada.
Aulas 74 → 111 (+37), perguntas 111 → 296 (+185). Como coube qualidade em
todos, **não sobrou lista de restantes** — Office, Tecnologia, Gestão, Línguas,
Base Escolar/ENEM e Concursos foram todos ampliados.

### Sensíveis (item 5) — 14 cursos revisados

Saúde (4): primeiros-socorros, nutricao-basica, saude-mental-bem-estar,
atividade-fisica-saude. Direito (6): direito-constitucional,
direito-administrativo, direito-penal, direito-trabalho, lgpd-protecao-dados,
afo-administracao-publica. Finanças (4): financas, investimentos-iniciantes,
contabilidade-basica, mei-negocio. Todos ganharam na 1ª aula o aviso
"Material de estudo: não substitui orientação de profissional de
saúde/direito/finanças." (conforme o caso). Três deles (financas,
direito-constitucional, direito-administrativo) já estavam no item 2; os
outros 11 estão em `cursos-sensiveis-revisados.json` sem mudança de
aulas/perguntas. A linguagem existente já era de material de estudo (sem
prescrição, sem recomendação de investimento, sem promessa jurídica), então
não foi preciso reescrever conteúdo. **Revisão por profissional humano
(médico/enfermeiro, advogado, contador/planejador financeiro) segue pendente**
antes de divulgar esses cursos como referência — o aviso não substitui essa
revisão.

### Totais

| | Antes | Depois | Diferença |
|---|---|---|---|
| Cursos tocados | 58 | 58 | — |
| Aulas nos 58 tocados | 128 | 204 | +76 |
| Perguntas nos 58 tocados | 198 | 471 | +273 |
| Aulas no catálogo (100) | 254 | 330 | +76 |
| Perguntas no catálogo (100) | 408 | 681 | +273 |

Distribuição final do catálogo: 10 cursos com 6 aulas/12 perguntas, 37 com
3/8 e 53 com 3/5 (os novos não tocados neste lote). Validação replicando as
regras do `build.js` (id, nível, link https, quiz ≥3 com exatamente 3 opções
diferentes, sem pergunta repetida): **passou nos 100 cursos**.

## Decisões e limites importantes

1. **3 opções por pergunta, não 4.** O enunciado permitia 3–4, mas a validação
   do `build.js` exige exatamente 3 opções e o formato `c(...)` só aceita
   certa + 2 erradas. Com 4 opções o build para com erro. Todas as perguntas
   novas têm 3 opções, `correta: 0` (o site embaralha as alternativas).
2. **Quiz mostra o banco inteiro hoje** (12 perguntas de uma vez nos cursos
   principais, aprovação com 8 acertos). Publicar sem o patch de sorteio de
   `QUIZ-SORTEIO.md` deixa a avaliação longa; o patch é pré-requisito
   recomendado da publicação deste lote. O cabeçalho "(3 Perguntas) / acerte 2
   ou mais" também está desatualizado no bundle.
3. **Links:** 2 quebrados (404) substituídos por fontes oficiais e 24
   redirecionamentos canonizados — detalhes e a tabela dos 100 em `LINKS.md`.
   Sites com 403/timeout para robô **não** foram trocados: reconferir no
   navegador do PC (lista em LINKS.md), em especial o Manual de Redação da
   Presidência (redacao) e linuxjourney.com (linux-basico).

## Campo de revisão (item 6)

Os 58 cursos tocados ganharam `"revisadoEm": "2026-12-21"` nos JSONs e como
14º argumento do `c(...)` em `cursos-extra.js`. Para o campo sobreviver ao
build e aparecer na tela, o coordenador precisa de dois patches pequenos:

1. **No `build.js`, função `c`:** aceitar o 14º parâmetro e incluí-lo no objeto
   (sem isso, o argumento extra é ignorado e o curso entra sem a data — nada
   quebra, só perde a informação):
   ```js
   const c = (id, titulo, categoria, nivel, horas, icone, descricao, errado, certo, dica, linkExterno, aulas, quiz, revisadoEm) => ({
     id, titulo, categoria, nivel, horas, icone, descricao, errado, certo, dica, linkExterno,
     ...(revisadoEm ? { revisadoEm } : {}),
     aulas: aulas.map(([t, r]) => ({ titulo: t, resumo: r })),
     quiz: quiz.map(([pergunta, certa, e1, e2, explicacao]) => ({ pergunta, opcoes: [certa, e1, e2], correta: 0, explicacao })),
   });
   ```
   Os cursos de `_fonte/cursos-novos/*.js` chamam `c` com 13 argumentos e
   continuam funcionando (revisadoEm fica ausente).
2. **Exibir "Última revisão em 21/12/2026":** na tela do curso (componente
   `mE`), junto aos chips de categoria/nível/horas, mostrar quando existir:
   `e.revisadoEm && "Última revisão em " + e.revisadoEm.split("-").reverse().join("/")`.
   Nas páginas estáticas `/cursos/<id>/`, o build pode acrescentar o mesmo
   texto aos chips e um `dateModified` no JSON-LD do curso.

## O que ficou para depois

- **Patch do sorteio do quiz (5 por tentativa)** + textos do cabeçalho +
  `whitespace-pre-line` nos resumos: especificado em `QUIZ-SORTEIO.md`,
  aplicação é do coordenador no build/bundle.
- **Patch do `revisadoEm`** no build e na tela (acima).
- **53 cursos novos (3 aulas/5 perguntas)** não foram ampliados neste lote;
  são o próximo passo natural (mesmo padrão: +1–3 aulas e banco de 8–12).
- **Revisão humana profissional** dos 14 cursos sensíveis (saúde/direito/
  finanças) segue pendente.
- **Reconferência no navegador** dos links com 403/timeout e dos dois
  redirecionamentos sinalizados em `LINKS.md` (manual de redação e
  linuxjourney).
- Carga horária (`horas`) dos cursos ampliados foi mantida como estava; se o
  coordenador quiser refletir o conteúdo maior no certificado, ajustar os 10
  principais (ex.: +2h) é decisão dele/Marcelo, não foi alterado aqui.
