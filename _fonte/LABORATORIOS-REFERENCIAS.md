# Laboratórios v7.7 — referências pesquisadas e o que foi adaptado

Pesquisa feita em 25/12/2026 nas páginas públicas (sem login, sem baixar
código de ninguém). **Nenhum código, arte, texto ou marca de terceiros foi
copiado** — só ideias de funcionamento, reimplementadas do zero na aulape.

## Programação
- **Programiz (editor online)** — https://www.programiz.com/python-programming/online-compiler/
  Observado: editor simples com Run/Output, visualizador linha a linha mostrando
  variáveis mudando, ações de compartilhar, baixar e restaurar código, tela cheia.
  Adaptado: galeria de exemplos com busca e nível, copiar/baixar (.py/.html),
  compartilhar por link com o código no próprio endereço (#, sem servidor),
  prévia em tela cheia, histórico de execuções no aparelho.
- **Python Tutor** — https://pythontutor.com/visualize.html
  Observado: avançar/voltar passo a passo, linha atual destacada, tabela de
  variáveis como "rascunho que se atualiza sozinho", saída até o passo.
  Adaptado: "Python passo a passo" com exemplos guiados (variáveis, for, if),
  linha destacada, tabela de variáveis e saída por passo — sem fingir que é
  depurador completo do código livre.
- **W3Schools Tryit / CodePen** — editores com prévia ao lado e exemplos
  editáveis de um clique. Adaptado: exemplos por nível, atalhos
  (Ctrl+Enter executa, Ctrl+S baixa), indentação automática básica.

## Montar PC
- **PCPartPicker (System Builder)** — https://pcpartpicker.com/list/
  Observado: lista de peças por categoria, avisos de compatibilidade ao vivo
  (soquete, geração de memória, tamanho), consumo estimado em watts e total
  do orçamento atualizando a cada troca.
  Adaptado: catálogo de peças genéricas de estudo com verificador ao vivo
  (soquete, DDR4/DDR5, formato, comprimento da GPU, conector), calculadora
  de consumo com margem de 30% e fonte recomendada, orçamento ilustrativo
  com aviso, pontuação da lista. Sem marca prometendo compatibilidade real.
- **Feedback real do Marcelo (25/12): não conseguiu montar no celular.**
  A prática básica foi redesenhada antes do catálogo: um passo por vez,
  lugar certo piscando, alvos de toque grandes, botões "Me mostra onde" e
  "Colocar para mim", desfazer, checklist, ordem flexível com explicação
  quando a ordem importa, som opcional desligado por padrão.

## Formatar PC
- **Rufus** — https://rufus.ie/ (ferramenta de pendrive bootável)
  Observado: escolher dispositivo e ISO, esquema de partição GPT/MBR casando
  com UEFI/BIOS, sistema de arquivos, checksum SHA-256 para conferir a ISO,
  aviso de que gravar apaga o pendrive.
  Adaptado: etapa simulada de criar pendrive com essas escolhas, conferência
  de integridade explicada, avisos de incompatibilidade (MBR em UEFI,
  NTFS em UEFI, Windows 11 pedindo GPT) e barra de gravação.
- **Ventoy** — https://www.ventoy.net/ (multiboot)
  Observado: instala o menu uma vez; depois as ISOs são copiadas como
  arquivos comuns e escolhidas no menu ao ligar.
  Adaptado: opção multiboot explicada no simulador, com exFAT para ISO grande.
- **Instalador Ubuntu / dual boot** — https://ubuntu.com/download/desktop
  Observado: instalar "ao lado" do Windows, diminuir a partição dentro do
  Windows e deixar espaço não alocado, parar se a opção não aparecer.
  Adaptado: controle deslizante dividindo disco simulado de 512 GB entre
  Windows e Linux, com avisos de espaço apertado; tela de recuperação com
  soluções; checklist final pós-formatação.
- **Tinkercad / Falstad** (simulação didática): referência geral de
  "aprender mexendo com feedback imediato" aplicada aos três labs.

## O que ficou de fora (e por quê)
- Depurador Python completo do código livre: pesado e frágil no celular;
  o passo a passo guiado ensina o conceito sem travar.
- Catálogo com peças reais e preços ao vivo: exigiria fonte de preços e
  prometeria compatibilidade que só o fabricante garante.
- Arrastar peças no montar PC: toque simples funciona melhor no celular
  e para iniciante; arrastar é bônus que não pode ser o único caminho.

## Visual de jogo (inspiração, arte 100% própria)
- **PC Building Simulator** (jogo de oficina): bancada, gabinete aberto visto de
  perto, peças destacadas ao interagir, HUD com objetivo do cliente, estrelas
  por serviço e clientes com pedidos/orçamento. Adaptado: gabinete em
  perspectiva com vidro lateral sobre bancada de oficina, HUD de missão,
  clientes fictícios (Maria, João, Ana, Carlos), estrelas e medalhas.
- **Car Mechanic Simulator** (jogo de oficina): diagnóstico, desmontar e
  remontar por etapas, peça com defeito destacada, ordem de serviço.
  Adaptado: fase de diagnóstico com sintoma, upgrade passo a passo.
- Toda a arte é desenho próprio em SVG (gradientes, sombras, ventoinhas
  girando ao ligar, LED discreto, vidro com reflexo): nenhum asset,
  screenshot, textura, logo ou marca de jogo/empresa foi usado.
