/* ============================================================================
   AulaPE Plus v7.1 — camada cliente (Lote A+D) sobre o bundle React atual.
   Vanilla JS, sem dependências. Carregar DEPOIS do bundle, com defer:
     <script defer src="./aulape-plus.js"></script>
   Compatível com a CSP atual (script-src 'self'; style-src 'unsafe-inline';
   connect-src 'self' https://*.supabase.co). NÃO usa eval nem scripts inline.
   Tudo é injeção DOM defensiva (MutationObserver): se um âncora não existir,
   o recurso simplesmente não aparece — login/catálogo/Currículo não quebram.
   Recursos: selo v7.1 · links #/curso/<id> · trilhas · carta de apresentação
   + modelo Primeiro emprego · 1ª aula sem cadastro · #/verificar/<codigo> ·
   progresso sincronizado + emissão de certificado verificável (Supabase REST,
   ver SQL-SUPABASE.md) · GoatCounter desativado (placeholder no fim).
   ============================================================================ */
(function () {
  'use strict';
  if (window.__aulapePlus) return;
  window.__aulapePlus = true;

  /* URL + anon key PÚBLICAS do Supabase (extraídas do bundle; a anon key é
     feita para ir no cliente — quem protege os dados é o RLS, ver SQL). */
  var SUPABASE_URL = 'https://bkfkslglxuzuwdboyjfc.supabase.co';
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZmtzbGdseHV6dXdkYm95amZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MTgxODUsImV4cCI6MjExMzA5NDE4NX0.D6yYwTw0R9FrRcp4BZV_fPynt1EVHTK1XcMI0CvjgE4';
  var SITE = 'https://aulape.github.io/';

  /* Catálogo embutido (id, titulo, categoria, nivel, horas, icone, descricao,
     aula1.titulo, aula1.resumo, dica, totalAulas) — gerado de cursos-todos.json.
     Embutido porque _fonte/cursos-todos.json NÃO está no pacote publicado;
     se um dia for publicado, o fetch abaixo atualiza estes dados. */
  var RAW = [["word-basico","Word Básico","Pacote Office","Básico","8h","📄","Primeiros passos no Microsoft Word: digitação, fontes, parágrafos, margens e impressão.","Interface, Fontes e Alinhamento","Entenda a Faixa de Opções, seleção de texto, negrito (Ctrl+N) e espaçamento entre linhas.","Pressione Ctrl + Enter para iniciar uma nova página de forma limpa.",2],["word-intermediario","Word Intermediário","Pacote Office","Intermediário","10h","📘","Estilos de título, sumário automático, cabeçalhos, rodapés, tabelas e normas ABNT.","Estilos e Sumário Automático","Estruture documentos longos e atualize o sumário em 1 clique.","Use Quebra de Seção (Próxima Página) para numerar páginas apenas a partir da Introdução.",2],["word-avancado","Word Avançado","Pacote Office","Avançado","12h","📕","Mala direta em lote, formulários protegidos, controle de alterações e macros básicas.","Mala Direta com Excel","Gere contratos, cartas e certificados personalizados em segundos.","Ative o \"Controlar Alterações\" na guia Revisão quando trabalhar em contratos com outra pessoa.",2],["excel-basico","Excel Básico","Pacote Office","Básico","10h","📊","Células, formatação de moeda/data, SOMA, MÉDIA, MÁXIMO, MÍNIMO e gráficos simples.","Planilhas e Formatação","Ajuste largura de colunas, bordas, moeda (R$) e porcentagem.","Toda fórmula no Excel começa obrigatoriamente com o sinal de igual (=).",2],["excel-intermediario","Excel Intermediário","Pacote Office","Intermediário","14h","📗","Função SE, SOMASE, CONT.SE, Formatação Condicional, Filtros e Tabela Oficial (Ctrl+T).","Lógica com SE, SOMASE e CONT.SE","Crie regras automáticas e resumos por categoria.","Use F4 para travar células com $ (ex: $B$1) antes de arrastar uma fórmula.",2],["excel-avancado","Excel Avançado","Pacote Office","Avançado","18h","📈","PROCX, PROCV, Tabela Dinâmica, Segmentação de Dados, Dashboards e Power Query.","PROCX e Tratamento de Erros","Cruze bases grandes com busca à esquerda e à direita.","Conecte uma Segmentação de Dados a várias Tabelas Dinâmicas para criar dashboards interativos.",2],["ppt-basico","PowerPoint Básico","Pacote Office","Básico","6h","📽️","Criação de slides, escolha de temas, imagens, ícones e apresentação em tela cheia.","Estrutura de Slides Limpos","Use títulos curtos, bom contraste e alinhamento visual.","Pressione F5 para iniciar a apresentação desde o primeiro slide.",2],["ppt-avancado","PowerPoint Intermediário e Avançado","Pacote Office","Avançado","10h","🎨","Slide Mestre, transição Transformar (Morph), storytelling executivo e exportação em vídeo.","Slide Mestre e Identidade","Padronize fontes, cores e rodapé em toda a apresentação.","A transição \"Transformar\" anima objetos automaticamente entre dois slides duplicados.",2],["ingles-basico","Inglês Básico","Línguas","Básico","20h","🇺🇸","Saudações, verbo to be, números, rotina diária e vocabulário essencial.","Verbo To Be e Apresentação","Aprenda a se apresentar com segurança em qualquer situação.","Em inglês, usamos \"to be\" (am/is/are) para idade, profissão e sentimentos.",2],["ingles-intermediario","Inglês Intermediário","Línguas","Intermediário","24h","🗣️","Past Simple, Present Perfect, phrasal verbs do trabalho e compreensão auditiva.","Passado e Present Perfect","Entenda quando usar did vs. have/has + particípio.","Use \"since\" para um ponto no tempo (2020) e \"for\" para duração (3 years).",2],["ingles-avancado","Inglês Avançado","Línguas","Avançado","28h","🌍","Reuniões executivas, entrevistas internacionais, negociação e fluência técnica.","Reuniões e Negociação","Expressões diplomáticas para concordar, discordar e apresentar ideias.","Em entrevistas internacionais, use o método STAR (Situation, Task, Action, Result).",2],["espanhol","Espanhol Básico ao Intermediário","Línguas","Intermediário","24h","🇪🇸","Conversação prática, falsos cognatos (heterosemánticos) e atendimento.","Saudações e Verbos Úteis","Comunicação fluida para viagens e trabalho.","Propina = gorjeta; Exquisita = deliciosa; Embarazada = grávida.",2],["libras","Libras Básico e Prático","Línguas","Básico","16h","🤟","Alfabeto manual, cumprimentos, cultura surda e atendimento inclusivo.","Alfabeto Manual e Cultura Surda","Base de inclusão e prática da datilologia.","A Libras é uma língua oficial do Brasil com gramática própria.",2],["mysql-basico","MySQL Básico (Banco de Dados)","Tecnologia & Dados","Básico","14h","🗄️","Modelagem relacional, criação de tabelas, tipos de dados e CRUD completo.","Bancos, Tabelas e Tipos","Use INT, VARCHAR, DECIMAL, DATE e PRIMARY KEY.","Sempre faça um SELECT com o mesmo WHERE antes de rodar UPDATE ou DELETE.",2],["mysql-avancado","MySQL Intermediário e Avançado","Tecnologia & Dados","Avançado","20h","🧩","Chaves estrangeiras, JOINs, GROUP BY, índices, EXPLAIN, views e transações.","JOINs e Agrupamentos","INNER JOIN, LEFT JOIN, GROUP BY e HAVING.","Use BEGIN / COMMIT / ROLLBACK em operações críticas como transferências.",2],["logica","Lógica de Programação","Tecnologia & Dados","Básico","16h","🧠","Algoritmos, variáveis, operadores, condicionais (if/else), loops e funções.","Variáveis e Decisões","Guarde informações na memória e use if/else.","Todo programa grande é feito de pequenas funções que resolvem um problema cada.",2],["html-css","HTML & CSS na Prática","Tecnologia & Dados","Básico","18h","🌐","HTML5 semântico, Flexbox, Grid, responsividade mobile-first e boas práticas.","HTML5 Semântico e Formulários","Estrutura acessível e otimizada para SEO.","Sempre inclua a meta tag viewport no <head> para adaptar ao celular.",2],["javascript","JavaScript Essencial","Tecnologia & Dados","Intermediário","22h","⚡","DOM, eventos, arrays (map/filter), objetos, fetch API e localStorage.","DOM, Eventos e Arrays","Manipule elementos da tela e transforme listas com map/filter.","Use JSON.stringify() e JSON.parse() ao salvar objetos no localStorage.",2],["git-github","Git & GitHub na Prática","Tecnologia & Dados","Intermediário","12h","🌿","Versionamento, commits semânticos, branches, merge e pull requests.","Fluxo Básico Git","add, commit, push, pull e clone no dia a dia.","Rode git status sempre que ficar em dúvida sobre o estado dos seus arquivos.",2],["powerbi","Power BI Básico ao Avançado","Tecnologia & Dados","Avançado","22h","📊","Power Query (ETL), modelagem estrela, fórmulas DAX e dashboards executivos.","ETL com Power Query","Limpe nulos, separe colunas e automatize importações.","Organize suas medidas DAX em uma tabela dedicada para manter o modelo limpo.",2],["seguranca-info","Segurança da Informação","Tecnologia & Dados","Intermediário","14h","🔒","Prevenção contra phishing, MFA, backup 3-2-1, senhas fortes e LGPD.","Ameaças Comuns e Defesa","Reconheça phishing, engenharia social e ransomware.","Desconfie de mensagens com senso extremo de urgência pedindo login em link externo.",2],["redes-ti","Redes de Computadores & Suporte de TI","Tecnologia & Dados","Intermediário","20h","🖥️","TCP/IP, DNS, DHCP, diagnóstico de falhas e atendimento técnico eficiente.","TCP/IP, DNS e DHCP","Entenda como os computadores se comunicam na rede.","Use ipconfig, ping e tracert para isolar falhas de rede em segundos.",2],["python-iniciantes","Python para Iniciantes","Tecnologia & Dados","Básico","18h","🐍","Primeiros passos em Python: variáveis, condições, repetições, listas e funções, com exemplos do dia a dia.","Variáveis, print e input","Guarde informações, mostre resultados na tela e receba dados do usuário.","Use print() para enxergar o que o programa está fazendo enquanto aprende.",2],["informatica-basica","Informática Básica e Digitação","Tecnologia & Dados","Básico","10h","⌨️","Uso do computador sem medo: arquivos e pastas, navegador, e-mail, atalhos essenciais e digitação com os dez dedos.","Arquivos, Pastas e Atalhos","Crie, renomeie, mova e encontre arquivos; domine copiar, colar e desfazer.","Ctrl + C copia, Ctrl + V cola e Ctrl + Z desfaz: três atalhos que salvam o dia.",2],["gramatica","Gramática e Pontuação Essencial","Comunicação & Gestão","Básico","12h","✍️","Vírgula sem erro, crase, concordância verbal e ortografia prática.","Vírgula no Trabalho","Nunca separe sujeito do verbo com vírgula.","Na dúvida sobre crase, substitua por uma palavra masculina: se virar \"ao\", tem crase.",2],["redacao","Redação Profissional e E-mails","Comunicação & Gestão","Intermediário","10h","📧","Objetividade, assunto claro, atas, ofícios e comunicação formal moderna.","E-mails que são Lidos","Estrutura em 3 blocos: contexto, ação e prazo.","Sempre revise destinatários e anexos antes de clicar em Enviar.",2],["oratoria","Oratória e Apresentações","Comunicação & Gestão","Intermediário","12h","🎤","Controle do nervosismo, dicção, postura, ritmo de fala e persuasão.","Postura, Voz e Pausas","Respire fundo e articule bem cada frase.","O silêncio de 2 segundos antes de um ponto importante prende toda a atenção.",2],["rh-gestao","RH e Gestão de Pessoas","Comunicação & Gestão","Intermediário","16h","👥","Recrutamento, entrevistas por competências, feedback SCI e liderança.","Recrutamento e Seleção","Defina critérios objetivos e avalie competências.","Use o método SCI: Situação, Comportamento e Impacto.",2],["atendimento","Atendimento ao Cliente","Comunicação & Gestão","Básico","10h","🤝","Escuta ativa, empatia, contorno de objeções e fidelização no pós-venda.","Escuta Ativa e Empatia","Entenda a dor real antes de responder.","Um cliente com problema bem resolvido costuma indicar sua empresa.",2],["produtividade","Produtividade e Organização (Notion/Trello)","Comunicação & Gestão","Básico","10h","✅","Método Kanban (A fazer, Fazendo, Feito), Pomodoro e centralização de tarefas.","Kanban no Trello e Notion","Organize projetos com prazos, etiquetas e checklists.","Defina as 3 tarefas mais importantes logo no início do dia.",2],["financas","Finanças Pessoais e Profissionais","Comunicação & Gestão","Básico","14h","💰","Orçamento, reserva de emergência, juros compostos e separação PF/PJ.","Orçamento e Reserva","Controle gastos fixos, variáveis e saia das dívidas.","Anote todas as entradas e saídas por 30 dias para enxergar para onde o dinheiro vai.",2],["empreendedorismo","Empreendedorismo e Marketing Digital","Comunicação & Gestão","Intermediário","16h","📣","Proposta de valor, conteúdo nas redes, funil de vendas e métricas básicas.","Proposta de Valor e Público","Entenda quem compra de você e qual problema você resolve.","Conheça bem a dor do seu público antes de criar qualquer produto ou anúncio.",2],["mat-fundamental","Matemática do Ensino Fundamental","Base Escolar & ENEM","Básico","20h","➗","Explicação didática de frações, regra de três, porcentagem, equações de 1º grau, potências, raízes e geometria básica.","Frações, Razão, Regra de Três e Porcentagem","Entenda como resolver problemas do dia a dia e descontos/aumentos com facilidade.","Para calcular 10% de qualquer número, basta andar com a vírgula uma casa para a esquerda.",2],["mat-medio","Matemática do Ensino Médio","Base Escolar & ENEM","Intermediário","28h","📐","Funções afim e quadrática, logaritmos, trigonometria, PA e PG, análise combinatória, probabilidade e geometria espacial.","Funções, Logaritmos, PA e PG","Gráficos de reta e parábola, fórmula de Bhaskara e progressões.","No triângulo retângulo, lembre do macete SOH-CAH-TOA para Seno, Cosseno e Tangente.",2],["mat-enem","Matemática para o ENEM","Base Escolar & ENEM","Avançado","22h","📊","Interpretação de gráficos e tabelas, estatística básica (média, moda, mediana), razão e proporção aplicadas a questões do ENEM.","Gráficos, Escalas e Proporção","Converta unidades rapidamente e interprete eixos sem cair em pegadinhas.","Cerca de 40% das questões de Matemática do ENEM envolvem apenas razão, proporção, porcentagem e leitura de gráficos.",2],["port-fundamental","Português do Ensino Fundamental","Base Escolar & ENEM","Básico","18h","📖","Classes gramaticais (substantivo, verbo, adjetivo), ortografia, acentuação, pontuação e interpretação de texto básica.","Classes Gramaticais e Ortografia","Diferencie substantivo, adjetivo, advérbio, verbo e uso dos porquês.","A palavra \"porque\" junta e sem acento é usada em respostas e explicações.",2],["port-medio","Português do Ensino Médio","Base Escolar & ENEM","Intermediário","22h","📚","Sintaxe (sujeito, predicado, objetos), concordância verbal/nominal, regência, crase, figuras de linguagem e literatura brasileira.","Sintaxe, Concordância e Crase","Análise sintática prática e casos obrigatórios/proibidos de crase.","Troque a palavra feminina por uma masculina para testar a crase: se virar \"ao\", vai crase (\"à\").",2],["redacao-enem","Redação Dissertativo-Argumentativa ENEM","Base Escolar & ENEM","Avançado","20h","✍️","Estrutura da introdução, desenvolvimento e conclusão com proposta de intervenção e domínio das 5 competências do ENEM.","Introdução e Desenvolvimento (Tese + Repertório)","Contextualize o tema, apresente tese e 2 argumentos bem fundamentados.","Reserve os últimos 15 minutos da prova para revisar ortografia, crase e conectivos.",2],["interpretacao-texto","Interpretação de Texto (ENEM & Concursos)","Base Escolar & ENEM","Intermediário","16h","🔍","Coesão, coerência, inferência, tipologia (narrar, dissertar, descrever) e gêneros textuais cobrados em provas.","Coesão, Coerência e Conectivos","Como pronomes e conjunções constroem o sentido do texto.","Leia primeiro o enunciado da questão antes de ler textos longos para ganhar foco e tempo.",2],["humanas-enem","Atualidades & Ciências Humanas ENEM","Base Escolar & ENEM","Intermediário","18h","🌎","Repertório sociocultural, História do Brasil, Geopolítica, Filosofia e Sociologia cobradas no ENEM.","História do Brasil e Geopolítica","Períodos políticos, urbanização, globalização e meio ambiente.","Conceitos de Zygmunt Bauman, Paulo Freire e Hannah Arendt são ótimos repertórios para a redação.",2],["natureza-enem","Ciências da Natureza ENEM","Base Escolar & ENEM","Intermediário","20h","🧪","Resumo guiado de Física (cinemática e eletricidade), Química (funções e pH) e Biologia (ecologia e genética) aplicadas ao dia a dia.","Física e Química do Cotidiano","Potência elétrica, consumo em kWh, ondas, ligações químicas e pH.","Ecologia, circuitos elétricos (V=R·i) e impactos ambientais aparecem todos os anos no ENEM.",2],["port-concursos","Português para Concursos","Concursos","Avançado","24h","🎯","Pegadinhas de bancas como Cebraspe, FGV e FCC, reescrita de frases, colocação pronominal e crase.","Reescrita de Frases e Perfil das Bancas","Como Cebraspe, FGV, FCC e Vunesp cobram semântica e sintaxe.","Em questões do Cebraspe, desconfie de palavras absolutas como \"sempre\", \"nunca\" e \"apenas\".",2],["rlm-concursos","Raciocínio Lógico para Concursos","Concursos","Intermediário","18h","♟️","Proposições lógicas, conectivos (E, OU, SE...ENTÃO), tabela-verdade, equivalências, negações e diagramas.","Proposições e Tabela-Verdade","Conectivos E (^), OU (v), condicional (→) e bicondicional (↔).","Na equivalência da condicional (P → Q), lembre da contrapositiva (~Q → ~P) e do Neymar (~P ou Q).",2],["direito-constitucional","Noções de Direito Constitucional","Concursos","Intermediário","20h","⚖️","Art. 5º da Constituição Federal, direitos e garantias fundamentais, organização do Estado e Administração Pública (Art. 37).","Art. 5º: Direitos e Garantias Fundamentais","Igualdade, inviolabilidade de domicílio, remédios constitucionais.","Prisão em flagrante, desastre ou prestar socorro permitem entrar a qualquer hora (dia ou noite).",2],["direito-administrativo","Noções de Direito Administrativo","Concursos","Intermediário","20h","🏛️","Princípios LIMPE, atos administrativos, poderes da Administração, licitações (Lei 14.133/21) e improbidade.","Princípios (LIMPE) e Poderes","Poder vinculado, discricionário, hierárquico, disciplinar e de polícia.","Os 5 requisitos do ato administrativo formam o macete CO-FI-FO-M-OB (Competência, Finalidade, Forma, Motivo e Objeto).",2],["informatica-concursos","Informática para Concursos","Concursos","Intermediário","16h","💻","Hardware, redes, segurança da informação (vírus, worm, phishing), Windows/Linux e atalhos de Word/Excel cobrados em prova.","Hardware, Windows/Linux e Atalhos","Memória RAM vs. ROM, pastas, permissões e teclas de atalho.","No Windows, Win + L bloqueia a tela; no navegador, Ctrl + Shift + T reabre a última aba fechada.",2],["outlook-email","Outlook e E-mail Profissional","Pacote Office","Básico","6h","📧","Organize a caixa de entrada, escreva e-mails profissionais e use regras, categorias, calendário e reuniões no Outlook.","Caixa de Entrada, Pastas e Regras","Crie pastas, categorias e regras para mover e marcar mensagens automaticamente.","Use Cco (cópia oculta) para escrever a muitos contatos sem expor o e-mail de cada um; Ctrl + Enter envia a mensagem.",3],["google-workspace","Google Workspace: Docs, Planilhas e Drive","Pacote Office","Básico","8h","☁️","Crie e edite documentos, planilhas e formulários online, compartilhe com segurança e colabore em tempo real.","Drive, Pastas e Compartilhamento","Organize arquivos, defina permissões e compartilhe por link ou por e-mail.","Use Arquivo > Histórico de versões para recuperar uma versão anterior de um documento.",3],["excel-vba","Excel: Macros e VBA","Pacote Office","Avançado","16h","🧩","Grave macros, abra o Editor VBA, use variáveis, condições e laços e automatize relatórios repetitivos.","Gravador de Macros e Editor VBA","Grave ações, abra o Editor com Alt + F11 e entenda módulos e procedimentos (Sub).","Salve como Pasta de Trabalho Habilitada para Macro (.xlsm) e habilite macros apenas de fontes confiáveis.",3],["excel-power-query","Excel: Power Query e Tratamento de Dados","Pacote Office","Avançado","12h","🔄","Importe, limpe e combine dados de várias fontes com Power Query e atualize tudo com um clique.","Importando Dados de Arquivos e Pastas","Conecte-se a CSV, Excel e pastas inteiras e carregue as tabelas na planilha.","Em Dados > Obter Dados você acessa o Power Query; cada passo aplicado fica registrado e pode ser editado depois.",3],["frances-basico","Francês Básico","Línguas","Básico","10h","🇫🇷","Cumprimentos, apresentação, artigos, verbos être e avoir, números e frases do dia a dia em francês.","Cumprimentos e Apresentação","Bonjour, salut, merci, au revoir e como dizer seu nome e de onde você é.","Aprenda cada substantivo junto com o artigo (le/la): la maison, le livre.",3],["italiano-basico","Italiano Básico","Línguas","Básico","10h","🇮🇹","Saudações, apresentação, pronúncia, verbos essere e avere, números e vocabulário essencial para viagem e conversação.","Saudações e Apresentação","Buongiorno, buonasera, ciao, grazie, prego e mi chiamo.","Consoantes dobradas (pizza, nonno) são pronunciadas com mais duração: treine a diferença.",3],["alemao-basico","Alemão Básico","Línguas","Básico","12h","🇩🇪","Saudações, apresentação, artigos der/die/das, ordem das frases e vocabulário para o dia a dia.","Saudações e Apresentação","Guten Tag, Hallo, Danke, Bitte e como dizer seu nome e origem.","Na frase afirmativa, o verbo conjugado fica sempre na segunda posição.",3],["japones-basico","Japonês Básico","Línguas","Básico","14h","🇯🇵","Hiragana, noções de katakana e kanji, saudações, partículas e frases simples para começar no idioma.","Hiragana e Pronúncia","Aprenda os sons básicos, a escrita dos silabários e a leitura de palavras simples.","A partícula は (escrita 'ha') é lida 'wa' quando marca o tema da frase.",3],["espanhol-basico","Espanhol Básico","Línguas","Básico","12h","🇪🇸","Saudações, apresentação, ser e estar, números e falsos amigos entre português e espanhol.","Saudações e Apresentação","Hola, buenos días, gracias, por favor e como dizer seu nome e profissão.","Em espanhol as perguntas e exclamações abrem com ¿ e ¡ e fecham com ? e !.",3],["ingles-negocios","Inglês para Negócios","Línguas","Intermediário","14h","💼","E-mails formais, reuniões, apresentações, telefonemas e vocabulário corporativo em inglês.","E-mails Profissionais","Estrutura, tom formal, saudações, pedidos educados e fechamentos.","Use 'Could you please...?' para pedidos educados e 'I look forward to hearing from you' para encerrar.",3],["python-intermediario","Python Intermediário","Tecnologia & Dados","Intermediário","14h","🐍","Funções, listas e dicionários, arquivos, tratamento de erros, módulos e introdução à orientação a objetos.","Funções, Parâmetros e Escopo","Defina funções com def, retorne valores e entenda variáveis locais e globais.","List comprehension transforma listas de forma legível: [x * 2 for x in numeros].",3],["python-dados","Python para Análise de Dados","Tecnologia & Dados","Avançado","16h","📈","Use pandas, NumPy e Matplotlib para importar, limpar, agrupar e visualizar dados.","DataFrames e Importação de Dados","Leia CSV e Excel, selecione colunas, filtre linhas e entenda os tipos de dados.","Ao abrir qualquer base, comece por df.info() e df.describe() para entender tipos e estatísticas.",3],["estatistica-dados","Estatística para Análise de Dados","Tecnologia & Dados","Intermediário","12h","📊","Média, mediana, moda, desvio padrão, correlação, amostragem e como ler gráficos sem se enganar.","Medidas de Tendência Central","Média, mediana e moda: quando usar cada uma e o efeito dos outliers.","Correlação não implica causalidade: duas variáveis podem variar juntas sem que uma cause a outra.",3],["ia-generativa","IA Generativa: Fundamentos e Uso Responsável","Tecnologia & Dados","Básico","6h","🤖","Entenda o que são modelos de linguagem, como usá-los no estudo e no trabalho e quais cuidados tomar.","O que é IA Generativa","Como modelos de linguagem funcionam em linhas gerais e o que eles sabem fazer.","Dê contexto, objetivo e formato desejado: respostas melhores começam com pedidos mais claros.",3],["prompts-avancado","Engenharia de Prompts Avançada","Tecnologia & Dados","Avançado","10h","🧠","Técnicas para obter respostas melhores: papéis, exemplos, etapas, formatos estruturados, iteração e avaliação.","Estrutura de um Bom Prompt","Papel, contexto, tarefa, restrições e formato de saída.","Use delimitadores (aspas triplas ou tags) para separar as instruções do texto a ser processado.",3],["linux-basico","Linux e Terminal para Iniciantes","Tecnologia & Dados","Básico","10h","🐧","Navegue pelo terminal, gerencie arquivos e pastas, entenda permissões e use comandos essenciais.","Primeiros Passos no Terminal","pwd, ls, cd e a estrutura de diretórios do Linux.","Use Tab para autocompletar nomes e a seta para cima para repetir comandos anteriores.",3],["docker-devops","Docker e Contêineres","Tecnologia & Dados","Avançado","14h","🐳","Imagens, contêineres, Dockerfile, volumes, redes e Docker Compose para empacotar e executar aplicações.","Imagens e Contêineres","Diferença entre imagem e contêiner, docker run, docker ps e docker stop.","Use um arquivo .dockerignore para não enviar arquivos desnecessários ao build.",3],["react-basico","React: Fundamentos","Tecnologia & Dados","Intermediário","14h","⚛️","Componentes, JSX, props, estado com useState, eventos, listas e efeitos com useEffect.","Componentes, JSX e Props","Crie componentes de função e passe dados com props.","Dê uma key única e estável (como o id) aos itens de uma lista renderizada.",3],["nodejs-api","Node.js e APIs REST","Tecnologia & Dados","Avançado","16h","🟢","Crie APIs com Node.js e Express: rotas, middlewares, códigos HTTP, variáveis de ambiente e autenticação básica.","Node.js, npm e Express","Instale pacotes, crie um servidor e defina rotas GET e POST.","Retorne códigos HTTP corretos: 200 OK, 201 Criado, 400 erro do cliente, 404 não encontrado, 500 erro do servidor.",3],["cloud-computing","Computação em Nuvem","Tecnologia & Dados","Intermediário","10h","🌐","Modelos IaaS, PaaS e SaaS, regiões, escalabilidade, armazenamento, custos e segurança na nuvem.","Conceitos e Modelos de Serviço","IaaS, PaaS e SaaS, regiões, zonas de disponibilidade e benefícios da nuvem.","Na responsabilidade compartilhada, o provedor protege a infraestrutura e você protege seus dados e acessos.",3],["lgpd-protecao-dados","LGPD e Proteção de Dados","Tecnologia & Dados","Básico","6h","🔐","Entenda a Lei Geral de Proteção de Dados: dados pessoais, bases legais, direitos do titular e boas práticas.","Conceitos e Princípios","Dado pessoal, dado sensível, titular, controlador, operador, finalidade e necessidade.","Dados sensíveis (saúde, religião, biometria, entre outros) exigem cuidados adicionais.",3],["algoritmos-estruturas","Algoritmos e Estruturas de Dados","Tecnologia & Dados","Avançado","18h","🧮","Complexidade Big-O, pilhas, filas, listas, árvores, tabelas hash, ordenação e busca.","Complexidade e Notação Big-O","Como medir o crescimento do tempo e da memória de um algoritmo.","Pilha é LIFO (último a entrar, primeiro a sair); fila é FIFO (primeiro a entrar, primeiro a sair).",3],["qa-testes","Testes de Software e Qualidade (QA)","Tecnologia & Dados","Intermediário","10h","🧪","Tipos de teste, casos de teste, relatórios de bug, automação, pirâmide de testes e noções de TDD.","Fundamentos de Qualidade e Tipos de Teste","Testes manuais e automatizados, unitários, integração e ponta a ponta.","Na análise de valor limite, teste o menor valor, o maior e os valores logo fora do intervalo.",3],["java-basico","Java Básico","Tecnologia & Dados","Básico","14h","☕","Sintaxe, tipos, variáveis, condições, laços, métodos, classes e objetos com Java.","Instalação, JVM e Primeiro Programa","JDK, JVM, compilação e o método main.","Todo programa Java começa pelo método public static void main.",3],["gestao-projetos","Gestão de Projetos","Comunicação & Gestão","Intermediário","12h","📋","Ciclo de vida do projeto, escopo, cronograma, EAP, riscos, comunicação e partes interessadas.","Iniciação e Escopo","Objetivos, justificativa, partes interessadas e definição do que entra e do que não entra.","Use a EAP (Estrutura Analítica do Projeto) para quebrar o trabalho em partes menores e estimáveis.",3],["scrum-agil","Scrum e Métodos Ágeis","Comunicação & Gestão","Básico","8h","🏃","Manifesto Ágil, papéis, eventos e artefatos do Scrum para trabalhar em ciclos curtos e entregar valor.","Valores e Princípios Ágeis","Manifesto Ágil, entregas incrementais e adaptação a mudanças.","A Sprint tem duração fixa de, no máximo, um mês.",3],["lideranca-equipes","Liderança e Gestão de Equipes","Comunicação & Gestão","Avançado","12h","🧭","Estilos de liderança, feedback, delegação, motivação, gestão de conflitos e reuniões 1:1.","Estilos de Liderança","Autocrático, democrático, liberal e situacional: quando usar cada um.","Use o modelo SBI: Situação, Comportamento e Impacto, para dar feedbacks claros.",3],["vendas-negociacao","Vendas e Negociação","Comunicação & Gestão","Intermediário","10h","🤝","Funil de vendas, descoberta de necessidades, objeções, proposta de valor, fechamento e pós-venda.","Funil de Vendas e Prospecção","Etapas do contato ao fechamento e como qualificar oportunidades.","Diante de uma objeção, ouça, confirme o motivo real e só depois responda.",3],["contabilidade-basica","Contabilidade Básica","Comunicação & Gestão","Básico","12h","🧾","Patrimônio, ativo, passivo, patrimônio líquido, receitas, despesas, DRE e balanço patrimonial.","Patrimônio e Equação Patrimonial","Bens, direitos, obrigações e patrimônio líquido.","Equação patrimonial: Ativo = Passivo + Patrimônio Líquido.",3],["investimentos-iniciantes","Investimentos para Iniciantes","Comunicação & Gestão","Intermediário","12h","💰","Reserva de emergência, renda fixa, Tesouro Direto, CDB, FGC, inflação, risco, retorno e diversificação. Conteúdo educativo, sem recomendação de investimento.","Planejamento e Reserva de Emergência","Orçamento, objetivos financeiros e onde manter a reserva.","Conteúdo educativo: não é recomendação. Pesquise e consulte profissionais certificados e o portal da CVM (investidor.gov.br).",3],["mei-negocio","MEI: Abrir e Gerir seu Negócio","Comunicação & Gestão","Básico","8h","🏪","Formalização como Microempreendedor Individual, DAS, declaração anual, notas fiscais e controle financeiro.","Quem pode ser MEI e como se formalizar","Requisitos, atividades permitidas, CNPJ e documentos.","Confira sempre o limite de faturamento e as atividades permitidas no Portal do Empreendedor, pois os valores podem mudar.",3],["marketing-digital","Marketing Digital Básico","Design & Marketing","Básico","8h","📣","Persona, funil de marketing, canais digitais, conteúdo, e-mail marketing e métricas essenciais.","Público-alvo, Persona e Proposta de Valor","Como descrever seu cliente ideal e o que torna a oferta atraente.","Defina uma meta mensurável (como 100 contatos por mês) antes de investir em anúncios.",3],["redes-sociais-conteudo","Redes Sociais e Criação de Conteúdo","Design & Marketing","Básico","8h","📱","Planejamento editorial, formatos, identidade visual, roteiros, engajamento e direitos autorais.","Objetivos, Público e Linha Editorial","Defina temas, tom de voz e frequência de postagens.","Os primeiros segundos do vídeo decidem se a pessoa continua assistindo: comece com um gancho.",3],["seo-trafego","SEO e Tráfego Pago","Design & Marketing","Intermediário","12h","🔎","Pesquisa de palavras-chave, SEO on-page e técnico, Search Console, anúncios pagos e rastreamento com UTM.","Palavras-chave e Intenção de Busca","Como descobrir o que as pessoas procuram e criar conteúdo útil.","Use parâmetros UTM nos links para saber de qual campanha veio cada visita.",3],["canva-design","Design Gráfico com Canva","Design & Marketing","Básico","6h","🎨","Princípios de design, tipografia, cores, templates, kit de marca e exportação de peças para redes e impressão.","Princípios Visuais","Hierarquia, contraste, alinhamento, proximidade e espaço em branco.","Alinhe os elementos e use espaço em branco para dar respiro ao layout.",3],["ux-ui-design","UX e UI Design","Design & Marketing","Intermediário","12h","🧩","Pesquisa com usuários, jornadas, wireframes, protótipos, heurísticas de usabilidade e acessibilidade.","Pesquisa e Jornada do Usuário","Entrevistas, personas e mapeamento de dores e oportunidades.","O contraste mínimo WCAG AA para texto normal é de 4,5:1.",3],["edicao-video","Edição de Vídeo para Iniciantes","Design & Marketing","Básico","8h","🎬","Enquadramento, cortes, trilha, legendas, formato vertical e exportação para redes sociais.","Planejamento e Gravação","Roteiro, enquadramento, iluminação e captação de áudio.","Áudio ruim afasta mais do que uma imagem simples: priorize som limpo.",3],["fisica-medio","Física: Ensino Médio e ENEM","Base Escolar & ENEM","Intermediário","16h","🧲","Cinemática, leis de Newton, energia, ondas, termologia e eletricidade com foco em questões do ENEM.","Cinemática e Leis de Newton","Movimento uniforme e variado, força, massa e aceleração.","Converta as unidades antes de calcular: para passar km/h para m/s, divida por 3,6.",3],["quimica-medio","Química: Ensino Médio e ENEM","Base Escolar & ENEM","Intermediário","16h","⚗️","Átomo, tabela periódica, ligações, funções inorgânicas, estequiometria, soluções, pH e química orgânica básica.","Átomo, Tabela Periódica e Ligações","Modelos atômicos, propriedades periódicas e ligações iônica, covalente e metálica.","Um mol corresponde a 6,02 × 10²³ entidades (número de Avogadro).",3],["biologia-medio","Biologia: Ensino Médio e ENEM","Base Escolar & ENEM","Intermediário","16h","🧬","Citologia, genética, evolução, ecologia, fisiologia humana e microbiologia com foco no ENEM.","Citologia e Metabolismo","Células, organelas, fotossíntese, respiração e divisão celular.","Cruzamento Aa × Aa: proporção genotípica 1 : 2 : 1 e fenotípica 3 : 1, com dominância completa.",3],["historia-brasil","História do Brasil para o ENEM","Base Escolar & ENEM","Intermediário","16h","🏛️","Colônia, Império, República, Era Vargas, ditadura militar, redemocratização e Constituição de 1988.","Brasil Colônia e Império","Economia colonial, escravidão, independência e organização do Império.","No ENEM, leia o texto-base e identifique o contexto histórico antes de ver as alternativas.",3],["geografia-medio","Geografia: Ensino Médio e ENEM","Base Escolar & ENEM","Intermediário","14h","🗺️","Cartografia, clima, relevo, biomas, urbanização, globalização, geopolítica e questões ambientais.","Cartografia e Orientação","Escala, coordenadas geográficas, projeções e leitura de mapas.","Escala grande (1:1.000) mostra áreas pequenas com muitos detalhes; escala pequena mostra áreas grandes com menos detalhes.",3],["filosofia-sociologia","Filosofia e Sociologia para o ENEM","Base Escolar & ENEM","Intermediário","12h","💭","Filósofos antigos e modernos, filosofia política, clássicos da sociologia, cultura, desigualdade e cidadania.","Filosofia Antiga e Moderna","Sócrates, Platão, Aristóteles, Descartes e Kant: conhecimento, ética e política.","Associe: Durkheim (fato social), Weber (ação social) e Marx (luta de classes).",3],["matematica-dia-a-dia","Matemática do Dia a Dia","Base Escolar & ENEM","Básico","10h","🧮","Quatro operações, frações, números decimais, porcentagem, regra de três, medidas e descontos.","Operações, Frações e Decimais","Tabuada, divisão, frações equivalentes e números decimais.","Para calcular 10% de um valor, basta dividi-lo por 10.",3],["literatura-brasileira","Literatura Brasileira para o ENEM","Base Escolar & ENEM","Intermediário","12h","📚","Escolas literárias do Barroco ao Modernismo, autores e obras mais cobrados e leitura de textos literários.","Barroco, Arcadismo e Romantismo","Contexto, características e autores principais de cada movimento.","A Semana de Arte Moderna aconteceu em 1922, em São Paulo.",3],["direito-penal","Direito Penal e Processual Penal para Concursos","Concursos","Intermediário","14h","⚖️","Princípios, teoria do crime, excludentes, tentativa, concurso de pessoas, inquérito policial e ação penal.","Princípios e Teoria do Crime","Legalidade, anterioridade, fato típico, ilicitude e culpabilidade.","Art. 1º do Código Penal: não há crime sem lei anterior que o defina.",3],["direito-trabalho","Direito do Trabalho (CLT) para Concursos","Concursos","Intermediário","14h","👷","Relação de emprego, jornada, férias, 13º, FGTS, aviso prévio, rescisão e principais pontos da reforma trabalhista.","Relação de Emprego e Contrato","Empregado e empregador, requisitos do vínculo e tipos de contrato.","Aviso prévio proporcional: 30 dias, mais 3 dias por ano completo de serviço, até o máximo de 90 dias (Lei 12.506/2011).",3],["afo-administracao-publica","Administração Pública e Orçamento (AFO)","Concursos","Avançado","14h","🏦","Princípios, organização administrativa, poderes e atos administrativos, orçamento público (PPA, LDO, LOA) e LRF.","Princípios e Organização Administrativa","Administração direta e indireta, autarquias, fundações e empresas estatais.","Memorize LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade e Eficiência.",3],["matematica-concursos","Matemática para Concursos","Concursos","Intermediário","16h","➗","Porcentagem, razão e proporção, regra de três, juros, MMC e MDC, probabilidade e análise combinatória.","Porcentagem, Razão e Proporção","Aumentos, descontos, razões e proporções.","O MMC resolve problemas de eventos que se repetem juntos; o MDC, de divisão em grupos iguais.",3],["atualidades-concursos","Atualidades para Concursos","Concursos","Básico","8h","📰","Como estudar atualidades com método: fontes confiáveis, economia, política, meio ambiente, tecnologia e ODS.","Como Estudar Atualidades","Escolha de fontes, rotina de leitura e fichamento por assunto.","Monte um caderno de atualidades por tema e confirme datas e números em fontes oficiais.",3],["primeiros-socorros","Primeiros Socorros","Saúde & Bem-estar","Básico","8h","🚑","Como avaliar a cena, pedir ajuda e agir em engasgos, queimaduras, hemorragias, desmaios e parada cardiorrespiratória. Conteúdo educativo, não substitui treinamento presencial.","Avaliação da Cena e Pedido de Ajuda","Segurança, números de emergência e informações a passar na ligação.","Antes de ajudar, garanta que a cena é segura para você e ligue para o SAMU (192) ou os Bombeiros (193).",3],["nutricao-basica","Alimentação Saudável e Nutrição Básica","Saúde & Bem-estar","Básico","8h","🥗","Macronutrientes, vitaminas e minerais, Guia Alimentar para a População Brasileira, leitura de rótulos e hidratação. Conteúdo educativo, sem dietas individuais.","Nutrientes e Grupos de Alimentos","Carboidratos, proteínas, gorduras, vitaminas, minerais e fibras.","Leia a lista de ingredientes dos rótulos: ela vem em ordem decrescente de quantidade.",3],["saude-mental-bem-estar","Saúde Mental e Gestão do Estresse","Saúde & Bem-estar","Básico","8h","🧘","Estresse, ansiedade, sono, respiração, rotina, apoio social e quando procurar ajuda profissional. Conteúdo educativo, não substitui atendimento de saúde.","Estresse e Ansiedade no Dia a Dia","Como o corpo reage, sinais de alerta e diferença entre estresse e transtornos.","O CVV oferece apoio emocional gratuito pelo 188, 24 horas. Em situação de risco imediato, ligue para o SAMU (192).",3],["atividade-fisica-saude","Atividade Física e Saúde","Saúde & Bem-estar","Básico","8h","🏃","Benefícios do exercício, tipos de atividade, recomendações da OMS, aquecimento, progressão e segurança. Conteúdo educativo, sem prescrição individual.","Benefícios e Tipos de Atividade","Aeróbico, força, flexibilidade e equilíbrio.","Teste da fala: se você consegue conversar, mas não cantar, a intensidade é moderada.",3]];
  var CURSOS = RAW.map(function (r) {
    return { id: r[0], titulo: r[1], categoria: r[2], nivel: r[3], horas: r[4], icone: r[5],
             descricao: r[6], aula1: { titulo: r[7], resumo: r[8] }, dica: r[9], totalAulas: r[10] };
  });
  var POR_ID = {}, POR_TITULO = {};
  function indexar() {
    POR_ID = {}; POR_TITULO = {};
    CURSOS.forEach(function (c) { POR_ID[c.id] = c; POR_TITULO[c.titulo] = c; });
  }
  indexar();

  /* Trilhas de carreira: ordem pensada para vaga/objetivo, reaproveitando os
     100 cursos existentes. objetivo = onde a trilha quer levar o aluno. */
  var TRILHAS = [
    { nome: 'Auxiliar Administrativo', objetivo: 'Vagas administrativas e de escritório',
      desc: 'Office + atendimento para vagas administrativas.',
      cursos: ['informatica-basica', 'word-basico', 'excel-basico', 'outlook-email', 'atendimento', 'excel-intermediario'] },
    { nome: 'Primeiro Emprego', objetivo: 'Primeira vaga, jovem aprendiz e estágio',
      desc: 'Base de informática e comunicação para começar.',
      cursos: ['informatica-basica', 'word-basico', 'gramatica', 'oratoria', 'atendimento'] },
    { nome: 'Pacote Office Completo', objetivo: 'Dominar Word, Excel e PowerPoint para o trabalho',
      desc: 'Do básico ao intermediário nas ferramentas mais pedidas nas vagas.',
      cursos: ['word-basico', 'excel-basico', 'ppt-basico', 'outlook-email', 'word-intermediario', 'excel-intermediario'] },
    { nome: 'Programação e Tecnologia', objetivo: 'Primeiros passos para programar e publicar código',
      desc: 'Lógica, web, Python e banco de dados na ordem certa.',
      cursos: ['logica', 'html-css', 'javascript', 'git-github', 'python-iniciantes', 'mysql-basico'] },
    { nome: 'Dados e BI', objetivo: 'Analisar dados e montar relatórios/dashboards',
      desc: 'Excel forte, Power BI, SQL e Python para dados.',
      cursos: ['excel-intermediario', 'powerbi', 'mysql-basico', 'estatistica-dados', 'python-dados'] },
    { nome: 'ENEM', objetivo: 'Aprovação no ENEM e entrada na faculdade',
      desc: 'Matemática, redação, humanas, natureza e interpretação.',
      cursos: ['interpretacao-texto', 'mat-enem', 'redacao-enem', 'humanas-enem', 'natureza-enem'] },
    { nome: 'Concursos Base', objetivo: 'Concursos municipais, estaduais e federais (incl. PMPE)',
      desc: 'Matérias que caem em quase todo edital.',
      cursos: ['port-concursos', 'rlm-concursos', 'informatica-concursos', 'matematica-concursos', 'direito-constitucional'] },
    { nome: 'Vendas e Atendimento', objetivo: 'Vagas de vendas, loja e atendimento ao cliente',
      desc: 'Atender bem, vender e divulgar nas redes sociais.',
      cursos: ['atendimento', 'oratoria', 'vendas-negociacao', 'marketing-digital', 'redes-sociais-conteudo'] },
    { nome: 'Gestão e Negócios', objetivo: 'Abrir o próprio negócio ou liderar equipe',
      desc: 'Empreendedorismo, MEI, finanças e gestão de projetos.',
      cursos: ['empreendedorismo', 'mei-negocio', 'financas', 'gestao-projetos', 'lideranca-equipes'] },
    { nome: 'Inglês para o Trabalho', objetivo: 'Usar inglês em vagas e atendimento',
      desc: 'Do básico ao inglês de reuniões e entrevistas.',
      cursos: ['ingles-basico', 'ingles-intermediario', 'ingles-negocios', 'redacao'] },
    { nome: 'Saúde e Bem-estar', objetivo: 'Cuidar da saúde e apoiar quem está perto',
      desc: 'Primeiros socorros, alimentação, mente e movimento.',
      cursos: ['primeiros-socorros', 'nutricao-basica', 'saude-mental-bem-estar', 'atividade-fisica-saude'] }
  ];

  /* ---------------- utilidades ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    n.setAttribute('data-aulape-plus', '1');
    return n;
  }
  function lsGet(k, padrao) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s); }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#ap-toast');
    if (!t) { t = el('div', 'ap-toast'); t.id = 'ap-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('ap-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('ap-show'); }, 3400);
  }
  function copiar(texto, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = texto; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove(); toast(ok ? okMsg : 'Não deu para copiar — copie manualmente: ' + texto);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(function () { toast(okMsg); }, fallback);
    } else fallback();
  }
  function baixarTxt(nome, texto) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'text/plain;charset=utf-8' }));
    a.download = nome; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  /* Define valor em input/textarea controlado pelo React e dispara o evento
     que o React escuta (sem isso o estado dele ignora a mudança). */
  function setReactValue(node, valor) {
    var proto = node.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    var desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(node, valor); else node.value = valor;
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------------- sessão Supabase + progresso local ---------------- */
  function sessao() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!/^sb-.+-auth-token$/.test(k || '')) continue;
        var v = lsGet(k, null); if (!v) continue;
        var s = v.access_token ? v : (v.currentSession || (v.session && v.session.access_token ? v.session : null));
        if (s && s.access_token && s.user && s.user.id) {
          if (s.expires_at && s.expires_at * 1000 < Date.now()) return null; /* expirada: app renova */
          return { token: s.access_token, userId: s.user.id,
                   email: (s.user.email || '').toLowerCase(),
                   nome: (s.user.user_metadata && (s.user.user_metadata.full_name || s.user.user_metadata.name)) || '' };
        }
      }
    } catch (e) {}
    return null;
  }
  function chaveProg(email) { return email ? 'aulape_v6_prog_' + email : 'aulape_v6_prog_guest'; }
  /* Mesma lógica nE do bundle: união de aulas, quizOk OR, score máximo. */
  function mesclar(a, b) {
    var out = {}, k, n, i;
    a = a || {}; b = b || {};
    Object.keys(a).forEach(function (key) { out[key] = a[key]; });
    Object.keys(b).forEach(function (key) {
      n = out[key] || { aulas: [], quizOk: false, quizScore: 0 }; i = b[key] || {};
      out[key] = {
        aulas: Array.from(new Set([].concat(n.aulas || [], i.aulas || []))),
        quizOk: !!(n.quizOk || i.quizOk),
        quizScore: Math.max(n.quizScore || 0, i.quizScore || 0)
      };
    });
    return out;
  }
  function progressoLocal() {
    var s = sessao();
    if (s && s.email) return lsGet(chaveProg(s.email), {}) || {};
    /* Sem sessão: usa a chave de conta se houver só uma; senão, guest. */
    var contas = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('aulape_v6_prog_') === 0 && k !== 'aulape_v6_prog_guest') contas.push(k);
      }
    } catch (e) {}
    if (contas.length === 1) return lsGet(contas[0], {}) || {};
    return lsGet('aulape_v6_prog_guest', {}) || {};
  }
  function cursoConcluido(c, prog) {
    var p = (prog || {})[c.id];
    return !!(p && p.quizOk && (p.aulas || []).length >= c.totalAulas);
  }
  function cursoPct(c, prog) {
    var p = (prog || {})[c.id] || { aulas: [], quizOk: false };
    return Math.min(100, Math.round(((p.aulas || []).length + (p.quizOk ? 1 : 0)) / (c.totalAulas + 1) * 100));
  }

  /* ---------------- estilos (style-src 'unsafe-inline' já permite) ---------------- */
  var css = [
    '.ap-panel{background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:1rem;padding:1rem 1.25rem;margin:0 0 1.5rem;box-shadow:0 1px 3px rgba(15,23,42,.06)}',
    '.dark .ap-panel{background:#11182c;color:#e2e8f0;border-color:#1e293b}',
    '.ap-panel h2{font-size:1rem;font-weight:800;margin:0 0 .25rem}',
    '.ap-panel .ap-sub{font-size:.8rem;opacity:.75;margin:0 0 .75rem}',
    '.ap-trilhas{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:.75rem}',
    '.ap-trilha{border:1px solid #e2e8f0;border-radius:.85rem;padding:.8rem}',
    '.dark .ap-trilha{border-color:#1e293b}',
    '.ap-trilha h3{font-size:.9rem;font-weight:800;margin:0}',
    '.ap-trilha p{font-size:.75rem;opacity:.75;margin:.2rem 0 .5rem}',
    '.ap-bar{height:.5rem;border-radius:99px;background:#e2e8f0;overflow:hidden;margin:.4rem 0}',
    '.dark .ap-bar{background:#0b1020}',
    '.ap-bar>i{display:block;height:100%;background:#4338ca;border-radius:99px;transition:width .3s}',
    '.ap-bar.ap-done>i{background:#059669}',
    '.ap-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin:.45rem 0}',
    '.ap-chip{font-size:.7rem;font-weight:700;padding:.2rem .55rem;border-radius:99px;border:1px solid #cbd5e1;color:inherit;text-decoration:none}',
    '.dark .ap-chip{border-color:#334155}',
    '.ap-chip.ap-ok{background:#ecfdf5;border-color:#6ee7b7;color:#065f46}',
    '.dark .ap-chip.ap-ok{background:#022c22;color:#6ee7b7}',
    '.ap-next{font-size:.78rem;font-weight:800;color:#4338ca;text-decoration:none}',
    '.dark .ap-next{color:#a5b4fc}',
    '.ap-selo{display:inline-block;font-size:.7rem;font-weight:800;background:#059669;color:#fff;border-radius:99px;padding:.15rem .6rem;margin-left:.4rem;vertical-align:middle}',
    '.ap-btn{display:inline-block;background:#4338ca;color:#fff;border:0;border-radius:.75rem;padding:.55rem 1rem;font-size:.8rem;font-weight:800;cursor:pointer;text-decoration:none}',
    '.ap-btn:hover{background:#3730a3}',
    '.ap-btn2{display:inline-block;background:transparent;color:inherit;border:1px solid #cbd5e1;border-radius:.75rem;padding:.5rem .9rem;font-size:.8rem;font-weight:700;cursor:pointer;text-decoration:none}',
    '.dark .ap-btn2{border-color:#334155}',
    '.ap-row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin-top:.6rem}',
    '.ap-ta{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:.75rem;padding:.6rem;font:inherit;font-size:.85rem;background:transparent;color:inherit}',
    '.dark .ap-ta{border-color:#334155}',
    '.ap-toast{position:fixed;left:50%;bottom:1.2rem;transform:translate(-50%,1rem);background:#0f172a;color:#fff;padding:.65rem 1.1rem;border-radius:.8rem;font-size:.85rem;font-weight:700;opacity:0;pointer-events:none;transition:.25s;z-index:9999;max-width:92vw;text-align:center}',
    '.ap-toast.ap-show{opacity:1;transform:translate(-50%,0)}',
    '.ap-overlay{position:fixed;inset:0;background:rgba(2,6,23,.72);z-index:9998;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:1rem}',
    '.ap-modal{background:#fff;color:#0f172a;border-radius:1.1rem;max-width:640px;width:100%;padding:1.25rem;margin:auto;box-shadow:0 24px 60px rgba(0,0,0,.4)}',
    '.dark .ap-modal{background:#11182c;color:#e2e8f0}',
    '.ap-modal h2{margin:0 0 .3rem;font-size:1.15rem;font-weight:900}',
    '.ap-lista{max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:.35rem;margin-top:.7rem}',
    '.ap-item{text-align:left;border:1px solid #e2e8f0;background:transparent;color:inherit;border-radius:.75rem;padding:.55rem .8rem;cursor:pointer;font:inherit;font-size:.85rem}',
    '.dark .ap-item{border-color:#1e293b}',
    '.ap-item:hover{border-color:#818cf8}',
    '.ap-item small{display:block;opacity:.7;font-size:.72rem}',
    '.ap-busca{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:.75rem;padding:.6rem .8rem;font:inherit;font-size:.9rem;background:transparent;color:inherit}',
    '.dark .ap-busca{border-color:#334155}',
    '.ap-dica{background:#fffbeb;border:1px solid #fcd34d;color:#92400e;border-radius:.8rem;padding:.7rem .9rem;font-size:.85rem;margin:.7rem 0}',
    '.dark .ap-dica{background:#2a1e05;color:#fcd34d;border-color:#92400e}',
    '.ap-free-wrap{max-width:72rem;margin:0 auto;padding:0 1rem 1.5rem;text-align:center}',
    '.ap-verify-ok{color:#059669;font-weight:900}.ap-verify-bad{color:#e11d48;font-weight:900}'
  ].join('\n');
  var style = document.createElement('style');
  style.setAttribute('data-aulape-plus', '1');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  /* ---------------- 1. selo de versão -> v7.1 ---------------- */
  function seloVersao() {
    $$('header span, header div, header p, header strong').forEach(function (n) {
      if (n.children.length) return;
      if (n.textContent && /v[67]\.0/.test(n.textContent)) {
        n.textContent = n.textContent.replace(/v[67]\.0/g, 'v7.1');
      }
    });
  }

  /* ---------------- 2. links diretos #/curso/<id> ---------------- */
  var pendente = null;      /* id aguardando catálogo/login */
  var pendenteDesde = 0;
  var abertoPara = null;    /* id já aberto por este hash (não reabrir ao voltar) */
  var avisouLogin = null;

  function botaoDoCurso(c) {
    return $('button[aria-label="Abrir curso ' + c.titulo + '"]') ||
           $('button[aria-label="Estudar curso ' + c.titulo + '"]');
  }
  function catalogoVisivel() { return !!$('#course-search'); }
  function limparFiltros() {
    var busca = $('#course-search');
    if (busca && busca.value) setReactValue(busca, '');
    $$('button').forEach(function (b) {
      var t = (b.textContent || '').trim();
      if (t === 'Limpar filtros' || t === 'Todos') b.click();
    });
  }
  function tentarAbrirPendente() {
    if (!pendente || abertoPara === pendente) return;
    var c = POR_ID[pendente];
    if (!c) { pendente = null; return; }
    if (cursoAbertoId() === c.id) { abertoPara = c.id; return; }
    var btn = botaoDoCurso(c);
    if (btn) { abertoPara = c.id; btn.click(); return; }
    if (catalogoVisivel()) { limparFiltros(); return; } /* próximo scan clica */
    /* Fora do catálogo: se há abas (logado), vai para o Catálogo. */
    var aba = $$('nav button, header button').filter(function (b) {
      return /Catálogo/.test(b.textContent || '');
    })[0];
    if (aba) { aba.click(); return; }
    /* Tela inicial/login: avisa uma vez e mantém pendente p/ depois do login. */
    if (avisouLogin !== c.id && /Criar conta|Entrar/.test(document.body.textContent || '')) {
      avisouLogin = c.id;
      toast('Entre ou crie sua conta gratuita para abrir o curso "' + c.titulo + '".');
    }
    if (Date.now() - pendenteDesde > 10 * 60 * 1000) pendente = null; /* desiste após 10 min */
  }
  function cursoAbertoId() {
    if (!$('#aula-bloco-0')) return null;
    var h2s = $$('h2');
    for (var i = 0; i < h2s.length; i++) {
      var c = POR_TITULO[(h2s[i].textContent || '').trim()];
      if (c) return c.id;
    }
    return null;
  }
  function aoMudarHash() {
    var m = location.hash.match(/^#\/curso\/([\w-]+)/);
    if (m && POR_ID[m[1]]) {
      if (abertoPara !== m[1]) { pendente = m[1]; pendenteDesde = Date.now(); avisouLogin = null; }
    }
    var v = location.hash.match(/^#\/verificar\/([\w-]+)/);
    if (v) mostrarVerificacao(decodeURIComponent(v[1]));
    agendarScan();
  }
  /* Botão "Copiar link do curso" na tela do curso aberto + hash na URL. */
  function botaoCopiarLink() {
    var id = cursoAbertoId();
    var existente = $('#ap-copiar-link');
    if (!id) { if (existente) existente.remove(); return; }
    if (!/^#\/(curso|verificar)\//.test(location.hash)) {
      try { history.replaceState(null, '', '#/curso/' + id); } catch (e) {}
      abertoPara = id;
    }
    if (existente && existente.getAttribute('data-curso') === id) return;
    if (existente) existente.remove();
    var voltar = $$('button').filter(function (b) {
      return (b.textContent || '').indexOf('Voltar ao Catálogo') >= 0;
    })[0];
    if (!voltar || !voltar.parentNode) return;
    var btn = el('button', 'ap-btn2', '🔗 Copiar link do curso');
    btn.type = 'button'; btn.id = 'ap-copiar-link'; btn.setAttribute('data-curso', id);
    btn.addEventListener('click', function () {
      copiar(location.origin + location.pathname + '#/curso/' + id, 'Link do curso copiado!');
    });
    voltar.parentNode.insertBefore(btn, voltar.nextSibling);
  }

  /* ---------------- 3. trilhas de estudo no catálogo ---------------- */
  var trilhasSig = '';
  function painelTrilhas() {
    var busca = $('#course-search');
    var painel = $('#ap-trilhas');
    if (!busca) { if (painel) painel.remove(); trilhasSig = ''; return; }
    var prog = progressoLocal();
    var sig = JSON.stringify(prog);
    if (painel && sig === trilhasSig) return;
    trilhasSig = sig;
    if (!painel) {
      painel = el('section', 'ap-panel'); painel.id = 'ap-trilhas';
      painel.setAttribute('aria-label', 'Trilhas de estudo');
      /* Âncora: card de filtros que contém a busca; painel entra antes dele. */
      var ancora = busca;
      for (var i = 0; i < 6 && ancora.parentNode; i++) {
        ancora = ancora.parentNode;
        if (ancora.className && /rounded-3xl/.test(ancora.className)) break;
      }
      if (ancora.parentNode) ancora.parentNode.insertBefore(painel, ancora);
      else return;
    }
    painel.textContent = '';
    painel.appendChild(el('h2', null, '🧭 Trilhas de carreira'));
    painel.appendChild(el('p', 'ap-sub', 'Sequências prontas de cursos gratuitos, na ordem para cada objetivo. Conclua as aulas e o quiz de cada curso para avançar; ao fechar a trilha, você ganha o selo e os certificados de cada curso.'));
    var grade = el('div', 'ap-trilhas');
    TRILHAS.forEach(function (tr) {
      var cursos = tr.cursos.map(function (id) { return POR_ID[id]; }).filter(Boolean);
      var feitos = cursos.filter(function (c) { return cursoConcluido(c, prog); });
      var pct = cursos.length ? Math.round(cursos.reduce(function (a, c) { return a + cursoPct(c, prog); }, 0) / cursos.length) : 0;
      var completa = cursos.length > 0 && feitos.length === cursos.length;
      var card = el('div', 'ap-trilha');
      var h3 = el('h3', null, tr.nome);
      if (completa) h3.appendChild(el('span', 'ap-selo', '🏆 Trilha de carreira concluída'));
      card.appendChild(h3);
      card.appendChild(el('p', null, '🎯 ' + (tr.objetivo || tr.desc)));
      var horasTot = cursos.reduce(function (a, c) { return a + (parseInt(c.horas, 10) || 0); }, 0);
      card.appendChild(el('p', null, tr.desc + ' · ' + cursos.length + ' cursos · ' + horasTot + 'h no total'));
      var bar = el('div', 'ap-bar' + (completa ? ' ap-done' : ''));
      bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuenow', String(pct));
      bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-label', 'Progresso da trilha ' + tr.nome + ': ' + pct + '%');
      var fill = el('i'); fill.style.width = pct + '%'; bar.appendChild(fill);
      card.appendChild(bar);
      card.appendChild(el('p', null, feitos.length + ' de ' + cursos.length + ' cursos concluídos · ' + pct + '%'));
      var chips = el('div', 'ap-chips');
      cursos.forEach(function (c) {
        var ok = cursoConcluido(c, prog);
        var a = el('a', 'ap-chip' + (ok ? ' ap-ok' : ''), (ok ? '✓ ' : '○ ') + c.titulo);
        a.href = '#/curso/' + c.id;
        chips.appendChild(a);
      });
      card.appendChild(chips);
      var proximo = cursos.filter(function (c) { return !cursoConcluido(c, prog); })[0];
      if (proximo) {
        var link = el('a', 'ap-next', '▶ Próximo curso: ' + proximo.titulo);
        link.href = '#/curso/' + proximo.id;
        card.appendChild(link);
      } else if (completa) {
        card.appendChild(el('p', null, 'Parabéns! Você concluiu todos os cursos desta trilha. 🎓'));
      }
      grade.appendChild(card);
    });
    painel.appendChild(grade);
  }

  /* ---------------- 4. Currículo: carta + modelo Primeiro emprego ----------------
     O resumo automático já existe no curriculo.js (cvResumo) — aqui só a carta
     de apresentação e o modelo aplicável, sem duplicar o resumo. */
  function campoCv(id) { var n = $('#cv-' + id); return n ? (n.value || '').trim() : ''; }
  function cursosConcluidosTitulos() {
    var prog = progressoLocal();
    return CURSOS.filter(function (c) { return cursoConcluido(c, prog); })
                 .map(function (c) { return c.titulo; });
  }
  function gerarCarta(curta) {
    var nome = campoCv('nome') || (sessao() && sessao().nome) || 'Seu nome';
    var cargo = campoCv('cargo');
    var cidade = campoCv('cidade');
    var resumo = campoCv('resumo');
    var habs = campoCv('habilidades');
    var formacao = campoCv('formacao').split('\n').map(function (s) { return s.trim(); }).filter(Boolean)[0] || '';
    var concluidos = cursosConcluidosTitulos();
    var hoje = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    var linhas = [];
    linhas.push((cidade ? cidade + ', ' : '') + hoje + '.');
    linhas.push('');
    linhas.push('Prezado(a) recrutador(a),');
    linhas.push('');
    if (curta) {
      linhas.push('Meu nome é ' + nome + ' e busco minha primeira oportunidade' +
        (cargo ? ' como ' + cargo : ' profissional') + '. ' +
        (formacao ? 'Tenho ' + formacao.charAt(0).toLowerCase() + formacao.slice(1) + ' e venho me preparando com cursos gratuitos. ' : 'Venho me preparando com cursos gratuitos. ') +
        (concluidos.length ? 'Já concluí ' + concluidos.length + ' curso(s) na AulaPE, entre eles ' + concluidos.slice(0, 3).join(', ') + '. ' : '') +
        'Sou dedicado(a), aprendo rápido e tenho muita vontade de crescer junto com a empresa.');
    } else {
      linhas.push('Meu nome é ' + nome + (cargo ? ' e escrevo para me candidatar à vaga de ' + cargo : ' e escrevo para apresentar meu currículo') + '.');
      if (resumo) linhas.push(resumo);
      else if (formacao) linhas.push('Minha formação é: ' + formacao + '. Busco aplicar na prática o que venho estudando, com responsabilidade, organização e facilidade para aprender novas tarefas.');
      if (concluidos.length) {
        linhas.push('Para me preparar, concluí cursos complementares gratuitos na AulaPE: ' +
          concluidos.slice(0, 6).join(', ') + (concluidos.length > 6 ? ' e outros' : '') +
          ', todos com quiz e certificado de conclusão.');
      }
      if (habs) linhas.push('Entre minhas habilidades estão: ' + habs.replace(/\n/g, ', ') + '.');
      linhas.push('Fico à disposição para uma entrevista e agradeço desde já a atenção e a oportunidade de apresentar meu trabalho.');
    }
    linhas.push('');
    linhas.push('Atenciosamente,');
    linhas.push(nome);
    var contato = [campoCv('telefone'), campoCv('email')].filter(Boolean).join(' · ');
    if (contato) linhas.push(contato);
    return linhas.join('\n');
  }
  var RESUMO_PRIMEIRO_EMPREGO = 'Estudante em busca da primeira oportunidade profissional. Dedicado(a), pontual e com facilidade para aprender, venho me preparando com cursos gratuitos de informática e comunicação. Busco uma vaga para aplicar o que aprendi, ajudar a equipe e crescer na empresa.';
  function painelCurriculo() {
    var nomeInput = $('#cv-nome');
    var painel = $('#ap-carta');
    if (!nomeInput) { if (painel) painel.remove(); return; }
    if (painel) { atualizarCertsNoPainel(); return; }
    painel = el('section', 'ap-panel'); painel.id = 'ap-carta';
    painel.setAttribute('aria-label', 'Carta de apresentação');
    painel.appendChild(el('h2', null, '✉️ Carta de apresentação'));
    painel.appendChild(el('p', 'ap-sub', 'Gerada dos dados que você preencheu acima (nome, cargo, resumo e cursos concluídos). Revise, copie e cole no e-mail ou na candidatura.'));
    var ta = el('textarea', 'ap-ta');
    ta.id = 'ap-carta-texto'; ta.rows = 12;
    ta.setAttribute('aria-label', 'Texto da carta de apresentação');
    ta.placeholder = 'Toque em "Gerar carta" para montar o texto com seus dados.';
    painel.appendChild(ta);
    var row = el('div', 'ap-row');
    var bGerar = el('button', 'ap-btn', 'Gerar carta'); bGerar.type = 'button';
    bGerar.addEventListener('click', function () {
      if (ta.value.trim() && !window.confirm('Substituir o texto atual da carta?')) return;
      ta.value = gerarCarta(false); toast('Carta gerada! Revise antes de enviar.');
    });
    var bCopiar = el('button', 'ap-btn2', 'Copiar carta'); bCopiar.type = 'button';
    bCopiar.addEventListener('click', function () {
      if (!ta.value.trim()) ta.value = gerarCarta(false);
      copiar(ta.value, 'Carta copiada!');
    });
    var bBaixar = el('button', 'ap-btn2', 'Baixar .txt'); bBaixar.type = 'button';
    bBaixar.addEventListener('click', function () {
      if (!ta.value.trim()) ta.value = gerarCarta(false);
      baixarTxt('carta-de-apresentacao.txt', ta.value); toast('Arquivo da carta baixado.');
    });
    var bModelo = el('button', 'ap-btn2', '⭐ Modelo: Primeiro emprego'); bModelo.type = 'button';
    bModelo.title = 'Preenche um resumo sugerido e uma carta curta (pede confirmação antes de trocar textos existentes)';
    bModelo.addEventListener('click', function () {
      var resumoEl = $('#cv-resumo');
      if (resumoEl && resumoEl.value.trim() && resumoEl.value.trim() !== RESUMO_PRIMEIRO_EMPREGO &&
          !window.confirm('Você já tem um resumo preenchido. Substituir pelo modelo "Primeiro emprego"?')) return;
      if (ta.value.trim() && !window.confirm('Substituir o texto atual da carta pela carta curta do modelo?')) return;
      if (resumoEl) setReactValue(resumoEl, RESUMO_PRIMEIRO_EMPREGO);
      ta.value = gerarCarta(true);
      toast('Modelo aplicado: resumo preenchido e carta curta gerada. Ajuste com suas palavras.');
    });
    row.appendChild(bGerar); row.appendChild(bCopiar); row.appendChild(bBaixar); row.appendChild(bModelo);
    painel.appendChild(row);
    var certs = el('div'); certs.id = 'ap-certs'; painel.appendChild(certs);
    /* Âncora: logo depois da seção "1. Seus dados" (que contém #cv-nome). */
    var sec = nomeInput.closest ? nomeInput.closest('section') : null;
    if (sec && sec.parentNode) sec.parentNode.insertBefore(painel, sec.nextSibling);
    else if (nomeInput.parentNode) nomeInput.parentNode.appendChild(painel);
    atualizarCertsNoPainel();
  }
  function certsLocais() {
    var s = sessao();
    return lsGet('aulape_v7_certs_' + (s && s.email ? s.email : 'guest'), {}) || {};
  }
  function atualizarCertsNoPainel() {
    var box = $('#ap-certs');
    if (!box) return;
    var certs = certsLocais();
    var ids = Object.keys(certs);
    var sig = ids.map(function (id) { return id + ':' + certs[id]; }).join('|');
    if (box.getAttribute('data-sig') === sig) return;
    box.setAttribute('data-sig', sig);
    box.textContent = '';
    if (!ids.length) return;
    box.appendChild(el('p', 'ap-sub', '🎓 Certificados verificáveis emitidos (código para o LinkedIn e para comprovação):'));
    ids.forEach(function (id) {
      var c = POR_ID[id]; if (!c) return;
      var link = SITE + '#/verificar/' + certs[id];
      var p = el('p', null, '• ' + c.titulo + ' — código ' + certs[id] + ' ');
      p.style.fontSize = '.8rem'; p.style.margin = '.2rem 0';
      var b = el('button', 'ap-btn2', 'Copiar link de verificação'); b.type = 'button';
      b.addEventListener('click', function () { copiar(link, 'Link de verificação copiado!'); });
      p.appendChild(b); box.appendChild(p);
    });
  }

  /* ---------------- 5. primeira aula sem cadastro ---------------- */
  function fecharModal() { var o = $('#ap-overlay'); if (o) o.remove(); }
  function abrirOverlay(conteudo) {
    fecharModal();
    var o = el('div', 'ap-overlay'); o.id = 'ap-overlay';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.addEventListener('click', function (ev) { if (ev.target === o) fecharModal(); });
    o.appendChild(conteudo);
    document.body.appendChild(o);
    var foco = $('input, button', conteudo);
    if (foco) foco.focus();
    return o;
  }
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fecharModal(); });
  function irParaCadastro() {
    fecharModal();
    var alvo = $$('button').filter(function (b) { return (b.textContent || '').trim() === 'Criar conta'; })[0];
    if (alvo) { alvo.scrollIntoView({ behavior: 'smooth', block: 'center' }); alvo.click(); }
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function modalAulaGratis(curso) {
    var m = el('div', 'ap-modal');
    if (!curso) {
      m.appendChild(el('h2', null, '🎁 Experimente a 1ª aula grátis'));
      m.appendChild(el('p', 'ap-sub', 'Sem cadastro: escolha um curso e veja a primeira aula. As demais aulas, o quiz e o certificado são gratuitos com conta.'));
      var busca = el('input', 'ap-busca');
      busca.type = 'search'; busca.placeholder = 'Buscar curso (ex.: Excel, Inglês, ENEM…)';
      busca.setAttribute('aria-label', 'Buscar curso para a aula gratuita');
      m.appendChild(busca);
      var lista = el('div', 'ap-lista'); m.appendChild(lista);
      function render(filtro) {
        lista.textContent = '';
        var f = (filtro || '').toLowerCase();
        CURSOS.filter(function (c) {
          return !f || (c.titulo + ' ' + c.categoria).toLowerCase().indexOf(f) >= 0;
        }).slice(0, 100).forEach(function (c) {
          var b = el('button', 'ap-item');
          b.type = 'button';
          b.appendChild(document.createTextNode(c.icone + ' ' + c.titulo));
          b.appendChild(el('small', null, c.categoria + ' · ' + c.nivel + ' · ' + c.horas + ' · 1ª aula: ' + c.aula1.titulo));
          b.addEventListener('click', function () { modalAulaGratis(c); });
          lista.appendChild(b);
        });
        if (!lista.children.length) lista.appendChild(el('p', 'ap-sub', 'Nenhum curso encontrado com esse termo.'));
      }
      busca.addEventListener('input', function () { render(busca.value); });
      render('');
    } else {
      m.appendChild(el('h2', null, curso.icone + ' ' + curso.titulo));
      m.appendChild(el('p', 'ap-sub', curso.categoria + ' · ' + curso.nivel + ' · ' + curso.horas + ' · curso gratuito com certificado'));
      m.appendChild(el('p', null, curso.descricao));
      var h = el('h3', null, 'Aula 1: ' + curso.aula1.titulo);
      h.style.margin = '.8rem 0 .3rem';
      m.appendChild(h);
      m.appendChild(el('p', null, curso.aula1.resumo));
      m.appendChild(el('p', null, 'Nesta primeira aula você dá o passo inicial do curso: entende o objetivo do tema, vê como ele aparece na prática e sai sabendo o que praticar primeiro. As aulas seguintes aprofundam o conteúdo passo a passo, com exemplos e o quiz de fixação.'));
      var dica = el('div', 'ap-dica', '💡 Dica: ' + curso.dica);
      m.appendChild(dica);
      m.appendChild(el('p', 'ap-sub', 'Quiz e certificado ficam liberados depois do cadastro gratuito — leva menos de 1 minuto.'));
      var row = el('div', 'ap-row');
      var cta = el('button', 'ap-btn', 'Criar conta gratuita e continuar'); cta.type = 'button';
      cta.addEventListener('click', irParaCadastro);
      var voltar = el('button', 'ap-btn2', '← Ver outros cursos'); voltar.type = 'button';
      voltar.addEventListener('click', function () { modalAulaGratis(null); });
      row.appendChild(cta); row.appendChild(voltar);
      m.appendChild(row);
    }
    var rowF = el('div', 'ap-row');
    var fechar = el('button', 'ap-btn2', 'Fechar'); fechar.type = 'button';
    fechar.addEventListener('click', fecharModal);
    rowF.appendChild(fechar); m.appendChild(rowF);
    abrirOverlay(m);
  }
  function botaoAulaGratis() {
    var existente = $('#ap-aula-gratis');
    var logado = !!sessao();
    var naLanding = !catalogoVisivel() && /Criar conta/.test(document.body.textContent || '');
    if (logado || !naLanding) { if (existente) existente.remove(); return; }
    if (existente) return;
    var wrap = el('div', 'ap-free-wrap'); wrap.id = 'ap-aula-gratis';
    var btn = el('button', 'ap-btn', '🎁 Experimente a 1ª aula grátis — sem cadastro');
    btn.type = 'button';
    btn.addEventListener('click', function () { modalAulaGratis(null); });
    wrap.appendChild(btn);
    var auth = $('section[aria-label="Entrar ou criar conta"]');
    if (auth && auth.parentNode) auth.parentNode.insertBefore(wrap, auth.nextSibling);
    else {
      var main = $('main') || document.body;
      main.appendChild(wrap);
    }
  }

  /* ---------------- Supabase REST (silencioso em erro) ---------------- */
  var tabelasOk = true; /* vira false se a tabela/RPC ainda não existir */
  function rest(path, opts) {
    opts = opts || {};
    var headers = { 'apikey': SUPABASE_ANON, 'Content-Type': 'application/json' };
    headers['Authorization'] = 'Bearer ' + (opts.token || SUPABASE_ANON);
    if (opts.prefer) headers['Prefer'] = opts.prefer;
    return fetch(SUPABASE_URL + '/rest/v1/' + path, {
      method: opts.method || 'GET', headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.text().then(function (txt) {
        var dados = null;
        try { dados = txt ? JSON.parse(txt) : null; } catch (e) {}
        return { status: r.status, ok: r.ok, dados: dados };
      });
    });
  }
  function tabelaAusente(res) {
    return res.status === 404 || (res.dados && /PGRST(205|202)|does not exist|Could not find/.test(JSON.stringify(res.dados)));
  }

  /* ---------------- 6. verificação de certificado #/verificar/<codigo> ---------------- */
  function mostrarVerificacao(codigo) {
    var m = el('div', 'ap-modal');
    m.appendChild(el('h2', null, '🎓 Verificação de certificado — AulaPE'));
    var status = el('p', null, 'Consultando o código ' + codigo + '…');
    m.appendChild(status);
    var detalhe = el('div'); m.appendChild(detalhe);
    var row = el('div', 'ap-row');
    var inp = el('input', 'ap-busca');
    inp.placeholder = 'Digite outro código (ex.: AP-XXXX-XXXX-XXXX)';
    inp.setAttribute('aria-label', 'Código do certificado');
    inp.style.flex = '1'; inp.style.minWidth = '200px';
    var bVer = el('button', 'ap-btn', 'Verificar'); bVer.type = 'button';
    bVer.addEventListener('click', function () {
      var cod = inp.value.trim().toUpperCase();
      if (cod) location.hash = '#/verificar/' + encodeURIComponent(cod);
    });
    var bFechar = el('button', 'ap-btn2', 'Fechar'); bFechar.type = 'button';
    bFechar.addEventListener('click', function () {
      fecharModal();
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    });
    row.appendChild(inp); row.appendChild(bVer); row.appendChild(bFechar);
    m.appendChild(row);
    abrirOverlay(m);

    function exibir(rowCert) {
      detalhe.textContent = '';
      if (rowCert) {
        status.className = 'ap-verify-ok';
        status.textContent = '✅ Certificado válido';
        var data = rowCert.data_emissao ? new Date(rowCert.data_emissao).toLocaleDateString('pt-BR') : '';
        detalhe.appendChild(el('p', null, 'Aluno(a): ' + esc(rowCert.nome)));
        detalhe.appendChild(el('p', null, 'Curso: ' + esc(rowCert.curso)));
        if (data) detalhe.appendChild(el('p', null, 'Emitido em: ' + data));
        detalhe.appendChild(el('p', 'ap-sub', 'Código ' + codigo + ' · AulaPE — cursos gratuitos com certificado · aulape.github.io'));
      } else {
        status.className = 'ap-verify-bad';
        status.textContent = '❌ Certificado não encontrado';
        detalhe.appendChild(el('p', null, 'Nenhum certificado com o código "' + codigo + '" foi encontrado. Confira se o código foi digitado corretamente (sem espaços).'));
      }
    }
    function indisponivel() {
      status.className = '';
      status.textContent = 'A verificação online de certificados ainda não foi ativada.';
      detalhe.textContent = '';
      detalhe.appendChild(el('p', 'ap-sub', 'Tente novamente mais tarde. Se você recebeu este link de um aluno, peça o certificado em PDF/PNG enquanto isso.'));
    }
    /* Caminho preferido: RPC verificar_certificado (só devolve a linha do
       código exato; a tabela não é listável pelo público). Fallback: GET
       direto na tabela, caso o coordenador opte pela policy pública. */
    rest('rpc/verificar_certificado', { method: 'POST', body: { p_codigo: codigo } })
      .then(function (res) {
        if (res.ok) { exibir(Array.isArray(res.dados) ? res.dados[0] : res.dados); return null; }
        if (!tabelaAusente(res)) { indisponivel(); return null; }
        return rest('certificados_aulape?codigo=eq.' + encodeURIComponent(codigo) +
                    '&select=codigo,nome,curso,data_emissao');
      })
      .then(function (res) {
        if (!res) return;
        if (res.ok) exibir(Array.isArray(res.dados) ? res.dados[0] : null);
        else indisponivel();
      })
      .catch(indisponivel);
  }

  /* ---------------- 7. progresso sincronizado + emissão de certificado ---------------- */
  var syncTimer = null, ultimaSyncSig = '', syncRodando = false;
  function agendarSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(sincronizar, 2000);
  }
  function sincronizar() {
    var s = sessao();
    if (!s || !tabelasOk || syncRodando) return;
    syncRodando = true;
    var chave = chaveProg(s.email);
    var local = lsGet(chave, {}) || {};
    rest('progresso_aulape?user_id=eq.' + encodeURIComponent(s.userId) + '&select=dados', { token: s.token })
      .then(function (res) {
        if (tabelaAusente(res)) { tabelasOk = false; return null; }
        if (!res.ok) return null;
        var remoto = (Array.isArray(res.dados) && res.dados[0] && res.dados[0].dados) || {};
        var mesclado = mesclar(local, remoto);
        var sigLocal = JSON.stringify(local), sigMesclado = JSON.stringify(mesclado);
        var veioDoServidor = sigMesclado !== sigLocal;
        if (veioDoServidor) lsSet(chave, mesclado);
        ultimaSyncSig = sigMesclado;
        return rest('progresso_aulape?on_conflict=user_id', {
          method: 'POST', token: s.token,
          prefer: 'resolution=merge-duplicates,return=minimal',
          body: { user_id: s.userId, dados: mesclado, atualizado_em: new Date().toISOString() }
        }).then(function (up) {
          /* O React só lê o progresso ao carregar: recarrega 1x (com trava)
             se o servidor trouxe avanço novo logo após abrir a página. */
          if (veioDoServidor && performance.now() < 20000) {
            var trava = 'aulape_v7_sync_reload_' + s.userId, jaRecarregou = false;
            try { jaRecarregou = !!sessionStorage.getItem(trava); } catch (e) {}
            if (!jaRecarregou) {
              try { sessionStorage.setItem(trava, '1'); } catch (e) {}
              location.reload();
            }
          }
          return up;
        });
      })
      .then(function (res) { if (res && tabelaAusente(res)) tabelasOk = false; })
      .catch(function () { /* silencioso: tenta de novo na próxima mudança */ })
      .then(function () { syncRodando = false; emitirCertificados(); });
  }
  function nomeDoAluno(s) {
    var cv = lsGet('aulape_v6_curriculo_' + (s.email || 'guest'), {}) || {};
    return (cv.nome || '').trim() || s.nome || '';
  }
  function gerarCodigo() {
    var alfabeto = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; /* sem 0/O/1/I/L */
    var bytes = new Uint8Array(12);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(bytes)
      : bytes.forEach(function (_, i) { bytes[i] = Math.floor(Math.random() * 256); });
    var cod = '';
    bytes.forEach(function (b, i) {
      if (i && i % 4 === 0) cod += '-';
      cod += alfabeto[b % alfabeto.length];
    });
    return 'AP-' + cod;
  }
  var certTentados = {};
  function emitirCertificados() {
    var s = sessao();
    if (!s || !tabelasOk) return;
    var nome = nomeDoAluno(s);
    if (!nome) return; /* sem nome não emite; tenta de novo quando preencher */
    var prog = lsGet(chaveProg(s.email), {}) || {};
    var certs = certsLocais();
    CURSOS.filter(function (c) { return cursoConcluido(c, prog) && !certs[c.id] && !certTentados[c.id]; })
      .forEach(function (c) {
        certTentados[c.id] = true;
        rest('certificados_aulape?user_id=eq.' + encodeURIComponent(s.userId) +
             '&curso_id=eq.' + encodeURIComponent(c.id) + '&select=codigo', { token: s.token })
          .then(function (res) {
            if (tabelaAusente(res)) { tabelasOk = false; return null; }
            if (res.ok && Array.isArray(res.dados) && res.dados[0]) {
              certs[c.id] = res.dados[0].codigo;
              lsSet('aulape_v7_certs_' + s.email, certs);
              atualizarCertsNoPainel();
              return null;
            }
            if (!res.ok) return null;
            var codigo = gerarCodigo();
            return rest('certificados_aulape', {
              method: 'POST', token: s.token, prefer: 'return=minimal',
              body: { codigo: codigo, user_id: s.userId, nome: nome, curso: c.titulo,
                      curso_id: c.id, data_emissao: new Date().toISOString() }
            }).then(function (ins) {
              if (ins.ok) {
                certs[c.id] = codigo;
                lsSet('aulape_v7_certs_' + s.email, certs);
                atualizarCertsNoPainel();
              } else if (ins.status === 409) {
                delete certTentados[c.id]; /* já existia: próximo ciclo lê o código */
              }
            });
          })
          .catch(function () { delete certTentados[c.id]; });
      });
  }

  /* ---------------- 8. GoatCounter (DESATIVADO) ----------------
     Para ativar depois que Marcelo criar a conta gratuita em goatcounter.com:
       1. troque null pelo código do site (ex.: 'aulape');
       2. libere na CSP (index.html + _headers):
          script-src 'self' https://gc.zgo.at; connect-src ... https://*.goatcounter.com;
          img-src ... https://*.goatcounter.com
     Equivalente ao snippet oficial:
       <script data-goatcounter="https://CODIGO.goatcounter.com/count"
               async src="//gc.zgo.at/count.js"></script>                  */
  var GOATCOUNTER_CODE = null; /* placeholder — não ativar conta de ninguém */
  if (GOATCOUNTER_CODE) {
    var gc = document.createElement('script');
    gc.async = true;
    gc.src = 'https://gc.zgo.at/count.js';
    gc.setAttribute('data-goatcounter', 'https://' + GOATCOUNTER_CODE + '.goatcounter.com/count');
    document.head.appendChild(gc);
  }

  /* ---------------- dados atualizados (se o JSON for publicado) ---------------- */
  (function buscarJson() {
    try {
      var base = location.pathname.replace(/[^/]*$/, '');
      fetch(base + '_fonte/cursos-todos.json').then(function (r) {
        if (!r.ok) return null;
        return r.json();
      }).then(function (dados) {
        if (!Array.isArray(dados) || !dados.length || !dados[0].id) return;
        CURSOS = dados.map(function (c) {
          return { id: c.id, titulo: c.titulo, categoria: c.categoria, nivel: c.nivel,
                   horas: c.horas, icone: c.icone, descricao: c.descricao,
                   aula1: (c.aulas && c.aulas[0]) || { titulo: '', resumo: '' },
                   dica: c.dica, totalAulas: (c.aulas || []).length || 1 };
        });
        indexar(); trilhasSig = ''; agendarScan();
      }).catch(function () { /* usa o catálogo embutido */ });
    } catch (e) {}
  })();

  /* ---------------- observador + boot ---------------- */
  var scanTimer = null;
  function scan() {
    try {
      seloVersao();
      tentarAbrirPendente();
      botaoCopiarLink();
      painelTrilhas();
      painelCurriculo();
      botaoAulaGratis();
    } catch (e) { /* nunca quebrar o app por causa da camada Plus */ }
  }
  function agendarScan() {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(scan, 150);
  }
  var observer = new MutationObserver(function (muts) {
    var relevante = muts.some(function (m) {
      return !(m.target && m.target.closest && m.target.closest('[data-aulape-plus]'));
    });
    if (relevante) agendarScan();
  });
  function boot() {
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', aoMudarHash);
    aoMudarHash();
    scan();
    agendarSync();
    /* Progresso muda sem mutação no DOM (localStorage): vigia por intervalo. */
    setInterval(function () {
      var s = sessao();
      if (s) {
        var sig = JSON.stringify(lsGet(chaveProg(s.email), {}) || {});
        if (sig !== ultimaSyncSig) { ultimaSyncSig = sig; agendarSync(); }
      }
      painelTrilhas();
      atualizarCertsNoPainel();
      if (pendente) tentarAbrirPendente();
    }, 2000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') sincronizar();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* API mínima p/ depuração/coordenador (sem dados sensíveis). */
  window.AulaPEPlus = {
    versao: '7.1',
    cursos: function () { return CURSOS.slice(); },
    certificados: certsLocais,
    sincronizar: sincronizar
  };
})();

/* Sorteio do quiz: 5 perguntas por tentativa (banco completo fica nos dados).
   O bundle chama window.__apSel(curso) no cálculo e na renderização. */
(function () {
  var cache = {};
  window.__apSel = function (curso) {
    if (!curso || !curso.quiz) return [];
    if (cache[curso.id]) return cache[curso.id];
    var idx = curso.quiz.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    cache[curso.id] = idx.slice(0, Math.min(5, idx.length)).sort(function (a, b) { return a - b; });
    return cache[curso.id];
  };
  /* "Última revisão" na tela do curso */
  function revisao() {
    var bloco = document.getElementById('aula-bloco-0');
    if (!bloco || document.getElementById('ap-revisao')) return;
    var p = document.createElement('p');
    p.id = 'ap-revisao';
    p.style.cssText = 'font-size:11px;opacity:.65;margin:4px 0 0';
    p.textContent = 'Última revisão em 21/12/2026 • Material de estudo gratuito da AulaPE';
    bloco.parentNode.insertBefore(p, bloco);
  }
  new MutationObserver(revisao).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Acertos de texto: selo/banner v7 e denominadores do quiz sorteado */
(function () {
  function fix() {
    document.querySelectorAll('span,p,h3,div,strong').forEach(function (el) {
      if (el.children.length) return;
      var t = el.textContent;
      var n = t.replace(/AulaPE v6(\.0)?/g, 'AulaPE v7.1')
               .replace(/AulaPE v7(?!\.1)/g, 'AulaPE v7.1')
               .replace(/v[67]\.0 • 100 Cursos/g, 'v7.1 • 100 Cursos')
               .replace('Avaliação (3 Perguntas)', 'Avaliação (5 Perguntas sorteadas)')
               .replace(/(Melhor pontuação: \d+)\/\d+/, '$1/5')
               .replace(/(Aprovado \(\d+)\/\d+(\))/, '$1/5$2');
      if (n !== t) el.textContent = n;
    });
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
