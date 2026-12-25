# AulaPE — SEO e divulgação gratuita (25/12/2026)

Objetivo do Marcelo: aparecer quando alguém pesquisar no Google e divulgar
sem gastar. Sem promessa de posição: SEO é acúmulo de páginas úteis,
indexáveis e compartilhadas. Nada de black hat (sem compra de backlink,
texto escondido, spam ou avaliação falsa).

## O que já está feito no pacote (pronto para publicar)

- **110 URLs no sitemap.xml** (inicial, /cursos/, 100 cursos, 4 institucionais,
  4 de simulados) com lastmod; robots.txt liberando tudo e apontando o sitemap.
- **100 páginas de curso** com title único ("<Curso>: curso gratuito com
  certificado | AulaPE"), meta description única, canonical próprio,
  Open Graph/Twitter com imagem leve (og-image.webp), JSON-LD válido
  (Course + BreadcrumbList + FAQPage), headings em ordem, alt no logo,
  conteúdo real (prévia das aulas, o que vai aprender, para quem é, FAQ,
  videoaula verificada, cursos relacionados e botões de compartilhar).
- **Simulados e institucionais** com title/description próprios, canonical,
  OG e links internos para cursos; resultado do simulado com compartilhar
  (WhatsApp/Telegram/X/Facebook/LinkedIn) e "desafie um amigo".
- Velocidade mobile: imagens WebP, player de vídeo só ao clicar (fachada),
  scripts com defer, sem biblioteca pesada nova.

## IndexNow (Bing/Yandex e parceiros) — preparado, ping só após publicar

- Chave gerada e arquivo publicado na raiz do pacote:
  `12e529554d30839267f1b1e468af6eb0.txt` (conteúdo = a própria chave).
- **Não pingar antes de o arquivo estar no ar** em
  https://aulape.github.io/12e529554d30839267f1b1e468af6eb0.txt
- Depois de publicar, enviar as URLs principais (POST JSON para
  https://api.indexnow.org/indexnow com host, key, keyLocation e urlList:
  inicial, /cursos/, /simulados/ e os 3 simulados; depois os 100 cursos em
  lotes). Google não usa IndexNow; para o Google vale sitemap + Search Console.

## Google Search Console — checklist (depende do PC do Marcelo)

Site já verificado e sitemap enviado em 21/12/2026; status de indexação
ainda não lido (PC offline desde 22/12). Com o PC ligado e aprovação dele:

1. Abrir o Search Console da propriedade aulape.github.io.
2. Sitemaps: conferir se https://aulape.github.io/sitemap.xml está
   "Processado" e com ~110 URLs descobertas após esta publicação.
3. Inspeção de URL → "Solicitar indexação" nas prioritárias, nesta ordem:
   `/`, `/cursos/`, `/simulados/`, `/simulados/pmpe-pernambuco/`,
   `/simulados/portugues-concursos/`, `/simulados/enem-redacao-matematica/`,
   `/cursos/excel-basico/`, `/cursos/port-concursos/`, `/cursos/redacao-enem/`,
   `/sobre/`. (Há cota diária de solicitações; o resto entra pelo sitemap.)
4. Páginas → ver "Indexadas" x "Não indexadas" e o motivo (descoberta/
   rastreada e não indexada é normal no começo para site novo).
5. Desempenho: acompanhar impressões/cliques por consulta ("curso gratuito
   de excel", "simulado pmpe" etc.) e reforçar os temas que aparecerem.
6. Não declarar "indexado" sem ler esse status na tela.

## Divulgação gratuita (kit pronto, nada postado sem aprovação)

- Kit em `your_files/aulape/kit-divulgacao-aulape.md`: textos por rede,
  calendário de 14 dias e lugares legítimos com regras.
- QR Code do site para imprimir: `your_files/aulape/aulape-qr-cartaz.png`.
- Compartilhar em curso/simulado/certificado com link direto da página.
- Repositório GitHub como vitrine: `README.md` na raiz apresentando a AulaPE
  (tópicos do repo só pela rota de publicação com o PC dele).
- Fila de vídeos das redes segue segurada até o Marcelo aprovar o padrão;
  nada postar nas contas @aulapeoficial sem aprovação dele.

## Atualização 25/12/2026 (noite) — aparecer em "cursos gratuitos" (v7.4)

Pedido do Marcelo: "ser indicado quando uma pessoa for procurar por cursos
gratuitos". Sem promessa de posição — busca genérica é dominada por MEC e
plataformas grandes; a aulape vence nas buscas específicas e locais.

### Páginas de entrada publicadas na v7.4

- `/cursos-gratuitos/` — mira "cursos gratuitos com certificado": categorias
  reais com contagem, cursos mais procurados, como funciona, FAQ,
  CollectionPage + FAQPage + Breadcrumb.
- `/cursos-gratuitos/emprego-clt/` — "cursos gratuitos para emprego CLT":
  os 27 cursos agrupados, trilhas 64h/76h, sem prometer vaga.
- `/cursos-gratuitos/pernambuco/` — recorte local verdadeiro (feito em PE,
  simulado PMPE de treino, ENEM/concursos/emprego), sem endereço ou parceria
  inventados.
- Linkadas da home (seção + rodapé), do catálogo e do Sobre.
- Sitemap: 137 → 140 URLs. IndexNow ping das 3 novas + home após publicar.
- Titles dos 127 cursos conferidos: todos "<Curso>: curso gratuito com
  certificado | aulape", nenhum duplicado — nada a corrigir.

### Palavras-chave realistas (ordem de prioridade)

1. Específicas de função: "curso gratuito de auxiliar de logística com
   certificado", "curso gratuito operador de caixa", "curso gratuito
   estoquista", "curso gratuito recepcionista", "curso gratuito atendente
   de farmácia".
2. Locais/prova: "simulado PMPE grátis", "cursos gratuitos em Pernambuco",
   "curso gratuito português para concursos", "simulado ENEM grátis".
3. Ferramenta: "curso gratuito de Excel com certificado", "curso gratuito
   de Word", "curso gratuito de inglês básico".
4. Genérica (longo prazo, não prometer): "cursos gratuitos com certificado".

### Bing Webmaster Tools

- Cadastrar https://aulape.github.io/ importando do Google Search Console
  já verificado (ou verificação sem senha nova) e enviar
  https://aulape.github.io/sitemap.xml. Cobre Bing e ajuda DuckDuckGo/Yahoo.
- Se pedir senha/2FA/conta nova com dados pessoais: parar e passar o passo
  exato para o Marcelo. Nada pago.

### Rotina gratuita

- Semanal: 1 conteúdo/vídeo nas redes próprias apontando para UMA página
  (curso, simulado ou página de entrada), no padrão aprovado; nada postado
  sem aprovação dele enquanto a fila de vídeos estiver segurada.
- Quinzenal: Search Console + Bing — impressões/cliques por consulta,
  páginas indexadas, sitemap processado; reforçar temas que aparecerem.
- Divulgação legítima sem spam: redes próprias (@aulapeoficial), grupos só
  com permissão do administrador, escolas/bibliotecas/igrejas com o QR
  cartaz já pronto, assinatura de e-mail e perfil do GitHub.
- Nunca: comprar backlink, spam em comentários/grupos, clique falso,
  avaliação falsa, texto escondido, promessa de vaga/diploma/MEC.
