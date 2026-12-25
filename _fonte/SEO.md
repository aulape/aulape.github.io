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
