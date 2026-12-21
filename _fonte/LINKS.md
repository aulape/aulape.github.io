# Lote B — Conferência dos links externos (100 cursos)

Método: `curl` (GET, seguindo até 5 redirecionamentos, só status — nenhum
conteúdo baixado) em 21/12/2026, sobre as **81 URLs únicas** dos 100 cursos.
Resultado por URL única: **65 com 200**, 2 com **404 (quebrados)**, 7 com 403,
1 com 429 e 6 sem resposta para robô (timeout/bloqueio de rede do ambiente).
403/429/timeout em sites oficiais grandes (Microsoft, Google, gov.br, BBC,
British Council etc.) é comportamento típico de anti-robô, **não** prova de
link quebrado — esses devem ser reconferidos no navegador do PC antes de
trocar qualquer coisa. Só os dois 404 foram tratados como quebrados.

## Quebrados e substitutos (já aplicados nos JSONs entregues)

| Curso | Link quebrado | Substituto oficial gratuito (verificado 200) |
|---|---|---|
| port-concursos | https://www.gov.br/concursos (404) | https://www.gov.br/servidor/pt-br (Portal do Servidor/concursos do governo federal). Alternativa de língua: https://www.academia.org.br/nossa-lingua/busca-no-vocabulario (200) |
| redacao-enem | https://www.gov.br/inep/pt-br/centrais-de-conteudo/acervo-linha-editorial/publicacoes-institucionais/avaliacoes-e-exames-da-educacao-basica/a-redacao-no-enem-2023-cartilha-do-participante (404; a versão 2024 no mesmo padrão também deu 404) | https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem (página oficial do ENEM no INEP, onde a cartilha atual é publicada) |

## Redirecionamentos com destino equivalente (canônico aplicado)

Aplicados em `links-corrigidos.json` (26 cursos) e nos JSONs deste lote quando
o curso faz parte deles: Microsoft Support sem barra final → com barra
(Word/Excel/PowerPoint/Windows/Outlook); notion.so/help → notion.com/help;
docs.claude.com → platform.claude.com (mesma página de prompt engineering);
docs.docker.com/get-started → docs.docker.com/learn/;
cambridgeenglish.org/learning-english → /learners/;
sebrae.com.br/sites/PortalSebrae → sebrae.com.br/empreendedores;
www.cervantes.es → cervantes.org/es; www.cvv.org.br → cvv.org.br;
www.fiocruz.br → fiocruz.br; learngerman.dw.com → página de cursos da DW;
www.sebrae.com.br → sebrae.com.br.

## Redirecionamentos para conferir no navegador (NÃO alterados)

- **redacao** (Redação Profissional): o Manual de Redação da Presidência
  (www4.planalto.gov.br/...) redireciona 3x para a página genérica
  https://www.gov.br/planalto/pt-br — o conteúdo específico do manual não
  está mais naquele endereço. Sugestão: localizar a página atual do manual no
  gov.br pelo navegador do PC e trocar; não foi trocado aqui para não apontar
  para página genérica.
- **linux-basico**: linuxjourney.com redireciona para labex.io/linuxjourney
  (403 para robô). O domínio mudou de dono/uso; conferir no navegador se o
  conteúdo continua gratuito e adequado, ou substituir por fonte oficial
  (ex.: documentação da distribuição ou curso gratuito da Fundação Bradesco).
- **algoritmos-estruturas**: visualgo.net/pt redireciona para /en (perde o
  português). Mantido como está; o aluno cai na versão em inglês.
- **google-workspace**: support.google.com/docs devolveu 429 (página de
  "tráfego incomum" do Google para robô). Link é oficial e válido.

## Sem resposta / 403 para robô (reconferir no navegador, não trocar ainda)

agenciabrasil.ebc.com.br (atualidades-concursos), apprendre.tv5monde.com
(frances-basico), learnenglish.britishcouncil.org e /business-english
(ingles-intermediario/avancado), investidor.gov.br
(investimentos-iniciantes), ibge.gov.br/geociencias (403),
bndigital.bn.gov.br (403, historia-brasil), bvsms.saude.gov.br PDF do Guia
Alimentar (403, nutricao-basica), dev.mysql.com/doc (403, mysql-basico/
avancado), canva.com/learn (403, marketing/redes-sociais/canva-design),
nhk.or.jp/lesson/pt (403, japones-basico), pmi.org (403, gestao-projetos).

## Tabela completa (100 cursos)

| Curso | linkExterno atual | Status em 21/12/2026 | Novo link (se corrigido) |
|---|---|---|---|
| word-basico | https://support.microsoft.com/pt-br/word | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/word/ |
| word-intermediario | https://support.microsoft.com/pt-br/word | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/word/ |
| word-avancado | https://support.microsoft.com/pt-br/word | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/word/ |
| excel-basico | https://support.microsoft.com/pt-br/excel | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/excel/ |
| excel-intermediario | https://support.microsoft.com/pt-br/excel | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/excel/ |
| excel-avancado | https://support.microsoft.com/pt-br/excel | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/excel/ |
| ppt-basico | https://support.microsoft.com/pt-br/powerpoint | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/powerpoint/ |
| ppt-avancado | https://support.microsoft.com/pt-br/powerpoint | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/powerpoint/ |
| ingles-basico | https://www.cambridgeenglish.org/learning-english/ | redireciona (1x) → 200 | https://www.cambridgeenglish.org/learners/ |
| ingles-intermediario | https://learnenglish.britishcouncil.org/ | sem resposta p/ robô (timeout/bloqueio; reconferir no navegador) |  |
| ingles-avancado | https://learnenglish.britishcouncil.org/business-english | sem resposta p/ robô (timeout/bloqueio; reconferir no navegador) |  |
| espanhol | https://www.cervantes.es/ | redireciona (2x) → 200 | https://cervantes.org/es |
| libras | https://www.gov.br/ines/pt-br | ok (200) |  |
| mysql-basico | https://dev.mysql.com/doc/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| mysql-avancado | https://dev.mysql.com/doc/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| logica | https://developer.mozilla.org/pt-BR/ | ok (200) |  |
| html-css | https://developer.mozilla.org/pt-BR/docs/Web | ok (200) |  |
| javascript | https://developer.mozilla.org/pt-BR/docs/Web/JavaScript | ok (200) |  |
| git-github | https://git-scm.com/doc | ok (200) |  |
| powerbi | https://learn.microsoft.com/pt-br/power-bi/ | ok (200) |  |
| seguranca-info | https://www.gov.br/anpd/pt-br | ok (200) |  |
| redes-ti | https://www.nic.br/ | ok (200) |  |
| python-iniciantes | https://docs.python.org/pt-br/3/tutorial/ | ok (200) |  |
| informatica-basica | https://support.microsoft.com/pt-br/windows | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/windows/ |
| gramatica | https://www.academia.org.br/nossa-lingua/busca-no-vocabulario | ok (200) |  |
| redacao | https://www4.planalto.gov.br/centrodeestudos/assuntos/manual-de-redacao-da-presidencia-da-republica | redireciona (3x) → 200 |  |
| oratoria | https://www.ted.com/talks | ok (200) |  |
| rh-gestao | https://sebrae.com.br/sites/PortalSebrae | redireciona (2x) → 200 | https://sebrae.com.br/empreendedores |
| atendimento | https://sebrae.com.br/ | ok (200) | https://sebrae.com.br/ |
| produtividade | https://www.notion.so/help | redireciona (1x) → 200 | https://www.notion.com/help |
| financas | https://www.bcb.gov.br/cidadaniafinanceira | ok (200) |  |
| empreendedorismo | https://grow.google/ | ok (200) |  |
| mat-fundamental | https://pt.khanacademy.org/math | ok (200) |  |
| mat-medio | https://pt.khanacademy.org/math/high-school-math | ok (200) |  |
| mat-enem | https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos | ok (200) |  |
| port-fundamental | https://www.academia.org.br/nossa-lingua/busca-no-vocabulario | ok (200) |  |
| port-medio | https://www.academia.org.br/ | ok (200) |  |
| redacao-enem | https://www.gov.br/inep/pt-br/centrais-de-conteudo/acervo-linha-editorial/publicacoes-institucionais/avaliacoes-e-exames-da-educacao-basica/a-redacao-no-enem-2023-cartilha-do-participante | **QUEBRADO (404)** | https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem |
| interpretacao-texto | https://www.gov.br/inep/pt-br | ok (200) |  |
| humanas-enem | https://www.gov.br/inep/pt-br | ok (200) |  |
| natureza-enem | https://pt.khanacademy.org/science | ok (200) |  |
| port-concursos | https://www.gov.br/concursos | **QUEBRADO (404)** | https://www.gov.br/servidor/pt-br |
| rlm-concursos | https://pt.khanacademy.org/math | ok (200) |  |
| direito-constitucional | https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm | ok (200) |  |
| direito-administrativo | https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm | ok (200) |  |
| informatica-concursos | https://cartilha.cert.br/ | ok (200) |  |
| outlook-email | https://support.microsoft.com/pt-br/outlook | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/outlook/ |
| google-workspace | https://support.google.com/docs | 429 (limite do Google p/ robô; link válido) |  |
| excel-vba | https://learn.microsoft.com/pt-br/office/vba/api/overview/excel | ok (200) |  |
| excel-power-query | https://support.microsoft.com/pt-br/excel | redireciona (1x) → 200 | https://support.microsoft.com/pt-br/excel/ |
| frances-basico | https://apprendre.tv5monde.com/ | sem resposta p/ robô (timeout/bloqueio; reconferir no navegador) |  |
| italiano-basico | https://www.treccani.it/vocabolario/ | ok (200) |  |
| alemao-basico | https://learngerman.dw.com/ | redireciona (1x) → 200 | https://learngerman.dw.com/en/learn-german/s-9528 |
| japones-basico | https://www.nhk.or.jp/lesson/pt/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| espanhol-basico | https://cvc.cervantes.es/ | ok (200) |  |
| ingles-negocios | https://www.bbc.co.uk/learningenglish | ok (200) |  |
| python-intermediario | https://docs.python.org/pt-br/3/tutorial/ | ok (200) |  |
| python-dados | https://pandas.pydata.org/docs/getting_started/index.html | ok (200) |  |
| estatistica-dados | https://educa.ibge.gov.br/ | ok (200) |  |
| ia-generativa | https://www.elementsofai.com/ | ok (200) |  |
| prompts-avancado | https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview | redireciona (1x) → 200 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview |
| linux-basico | https://linuxjourney.com/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| docker-devops | https://docs.docker.com/get-started/ | redireciona (1x) → 200 | https://docs.docker.com/learn/ |
| react-basico | https://pt-br.react.dev/ | ok (200) |  |
| nodejs-api | https://nodejs.org/docs/latest/api/ | ok (200) |  |
| cloud-computing | https://aws.amazon.com/pt/getting-started/ | ok (200) |  |
| lgpd-protecao-dados | https://www.gov.br/anpd/pt-br | ok (200) |  |
| algoritmos-estruturas | https://visualgo.net/pt | redireciona (1x) → 200 |  |
| qa-testes | https://martinfowler.com/articles/practical-test-pyramid.html | ok (200) |  |
| java-basico | https://dev.java/learn/ | ok (200) |  |
| gestao-projetos | https://www.pmi.org/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| scrum-agil | https://scrumguides.org/ | ok (200) |  |
| lideranca-equipes | https://www.sebrae.com.br/ | redireciona (1x) → 200 | https://sebrae.com.br/ |
| vendas-negociacao | https://www.sebrae.com.br/ | redireciona (1x) → 200 | https://sebrae.com.br/ |
| contabilidade-basica | https://www.gov.br/receitafederal/pt-br | ok (200) |  |
| investimentos-iniciantes | https://www.investidor.gov.br/ | sem resposta p/ robô (timeout/bloqueio; reconferir no navegador) |  |
| mei-negocio | https://www.gov.br/empresas-e-negocios/pt-br/empreendedor | ok (200) |  |
| marketing-digital | https://skillshop.withgoogle.com/ | ok (200) |  |
| redes-sociais-conteudo | https://www.canva.com/learn/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| seo-trafego | https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=pt-br | ok (200) |  |
| canva-design | https://www.canva.com/learn/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| ux-ui-design | https://www.nngroup.com/articles/ten-usability-heuristics/ | ok (200) |  |
| edicao-video | https://www.blackmagicdesign.com/br/products/davinciresolve | ok (200) |  |
| fisica-medio | https://phet.colorado.edu/pt_BR/ | ok (200) |  |
| quimica-medio | https://pubchem.ncbi.nlm.nih.gov/ | ok (200) |  |
| biologia-medio | https://www.fiocruz.br/ | redireciona (1x) → 200 | https://fiocruz.br/ |
| historia-brasil | https://bndigital.bn.gov.br/ | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| geografia-medio | https://www.ibge.gov.br/geociencias/ | sem resposta p/ robô (timeout/bloqueio; reconferir no navegador) |  |
| filosofia-sociologia | https://www.gov.br/inep/pt-br | ok (200) |  |
| matematica-dia-a-dia | https://pt.khanacademy.org/math | ok (200) |  |
| literatura-brasileira | https://www.academia.org.br/ | ok (200) |  |
| direito-penal | https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm | ok (200) |  |
| direito-trabalho | https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm | ok (200) |  |
| afo-administracao-publica | https://www.tesourotransparente.gov.br/ | ok (200) |  |
| matematica-concursos | https://pt.khanacademy.org/math | ok (200) |  |
| atualidades-concursos | https://agenciabrasil.ebc.com.br/ | sem resposta p/ robô (timeout/bloqueio; reconferir no navegador) |  |
| primeiros-socorros | https://www.gov.br/saude/pt-br | ok (200) |  |
| nutricao-basica | https://bvsms.saude.gov.br/bvs/publicacoes/guia_alimentar_populacao_brasileira_2ed.pdf | 403 p/ robô (provável anti-bot; abrir no navegador) |  |
| saude-mental-bem-estar | https://www.cvv.org.br/ | redireciona (1x) → 200 | https://cvv.org.br/ |
| atividade-fisica-saude | https://www.gov.br/saude/pt-br | ok (200) |  |