# AulaPE — Cabeçalhos de segurança (pesquisa, nada alterado)

> Pesquisa em 21/12/2026 sobre o pacote em `aulape-lotes/base/` e o site https://aulape.github.io/. Nenhuma configuração foi mudada.

## A verdade curta

- O arquivo `_headers` que já existe no pacote **não funciona no GitHub Pages**. `_headers` é convenção do Netlify/Cloudflare Pages; o GitHub Pages ignora o arquivo silenciosamente (ele vira só um arquivo público). Ou seja: HSTS, X-Frame-Options, nosniff, Permissions-Policy etc. escritos ali **não estão sendo enviados** hoje.
- Isso **não é emergência**: o risco real é baixo para um site estático de cursos, sem pagamento, sem dados sensíveis no próprio site; login é Supabase/Google (senha não fica no site). O que falta é defesa em profundidade, não uma porta aberta.
- A proteção que **já funciona** é a CSP em `<meta>` no `index.html` (+ meta referrer). Ela cobre a parte mais importante (limitar de onde script/estilo/imagem/conexão podem vir).

## O que a CSP atual já cobre (verificado no base/index.html em 21/12/2026)

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https://*.googleusercontent.com;
font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co;
worker-src 'self' blob:; media-src 'self' blob:; manifest-src 'self';
object-src 'none'; base-uri 'self'; form-action 'self'
+ <meta name="referrer" content="strict-origin-when-cross-origin">
```

Em português: script só do próprio site (sem script externo/inline injetado), conexão só com o próprio site e Supabase, imagem externa só foto de perfil do Google, sem plugin/objeto, formulário só para o próprio site. Isso já barra a maior parte de XSS/injeção e vazamento de referrer.

Limites da CSP via `<meta>` (por especificação, não por erro nosso): `frame-ancestors` é ignorado em meta (então **outro site ainda pode embutir a AulaPE num iframe** — clickjacking teórico), e não há report-uri/report-only. X-Content-Type-Options, X-Frame-Options, Permissions-Policy, COOP/CORP e HSTS customizado **só existem como cabeçalho HTTP de verdade**, não têm equivalente em meta. HTTPS em si já é forçado pelo GitHub Pages em `*.github.io`.

Se um dia entrar GoatCounter (ver ESTATISTICAS.md), a CSP precisa liberar `script-src https://gc.zgo.at` e `connect-src https://*.goatcounter.com` — senão o contador é bloqueado em silêncio. Qualquer vídeo/embed externo futuro idem: liberar na CSP antes de publicar.

## Checklist — o que já está ativo vs. o que não está

- [x] HTTPS forçado pelo GitHub Pages (github.io)
- [x] CSP restritiva via `<meta>` no index.html (script/conexão só próprios + Supabase)
- [x] Referrer-Policy via `<meta name="referrer">`
- [x] Login Supabase/Google; senha não trafega nem fica no site estático
- [x] `_headers` presente no pacote (útil se um dia migrar para Cloudflare/Netlify Pages)
- [ ] `_headers` **efetivo** — NÃO no GitHub Pages (ignorado)
- [ ] X-Frame-Options / frame-ancestors (anti-iframe) — sem efeito hoje
- [ ] X-Content-Type-Options: nosniff — não enviado hoje
- [ ] Permissions-Policy (câmera/mic/localização) — não enviado hoje
- [ ] HSTS customizado / COOP / CORP — não configuráveis no Pages
- [ ] Cache-Control do `_headers` (no-cache / immutable em /assets) — também ignorado no Pages

Recomendação de honestidade no código: manter o `_headers`, mas com comentário no topo dizendo "inerte no GitHub Pages; vale se migrar" para ninguém achar que está protegido pelo arquivo. (Não foi alterado nesta frente.)

## Opção Cloudflare gratuita na frente — só com domínio próprio e decisão dele

Sem domínio próprio, não há o que colocar na frente: `aulape.github.io` é do GitHub, não dá para proxiar. Com `aulape.com.br` (ver DOMINIO.md), há dois caminhos:

**A) Cloudflare como proxy (laranja) na frente do GitHub Pages — funciona, com pegadinhas**
Passos: criar conta Cloudflare com e-mail do Marcelo → adicionar o domínio → conferir registros importados (4 A do Pages + CNAME www, proxied) → trocar os nameservers no Registro.br para os da Cloudflare → SSL/TLS em **Full (strict)** (Flexible gera loop infinito com Pages) → Rules → Transform Rules (plano free inclui ~10) adicionando os cabeçalhos do `_headers` → testar com curl/securityheaders e testar login no celular.
Prós: cabeçalhos reais (incl. frame-ancestors), CDN/cache, mitigação DDoS, grátis. Contras: mais uma conta/peça para quebrar; certificado do GitHub precisa já estar válido antes do proxy (senão Full strict falha); cache pode servir versão velha após publicar; CSP duplicada (meta + header) precisa andar junta.

**B) Migrar a hospedagem para Cloudflare Pages — o caminho "suportado"**
Mesmos arquivos estáticos, `_headers` passa a valer nativamente, sem proxy sobre o GitHub. Contras: muda o fluxo de publicação que hoje funciona, exige reconfigurar domínio/HTTPS/Supabase redirects e testar tudo de novo. Não fazer por impulso só por cabeçalho.

**O que NÃO fazer sem o Marcelo decidir explicitamente:** migrar DNS/nameservers, ligar proxy laranja, mudar SSL para Flexible, migrar de hospedagem, ou anunciar domínio novo antes de testar login. DNS errado derruba site e login juntos.

Veredito: ficar como está por ora (risco baixo, CSP meta ativa). Reavaliar Cloudflare **depois** que houver domínio próprio e o site estiver estável nele — aí é melhoria, não urgência.

## Fontes (consultadas em 21/12/2026)
- GitHub Pages sem cabeçalhos customizados / _headers ignorado / limites da CSP meta: https://dropto.run/blog/headers-static-site ; https://github.com/MaimoryLab/BootAgent-site/issues/5
- Cloudflare free + Transform Rules na frente do Pages, Full (strict), pegadinhas: https://zolenikokolo.com/blog/github-pages-security-headers/ ; https://buildtestrun.com/cloudflare-security-headers-static-site/
- Contraponto (proxy não suportado; preferir Cloudflare Pages): https://github.com/FreeForCharity/FFC-IN-FFC_Single_Page_Template/blob/HEAD/CLOUDFLARE_SETUP.md
- CSP/_headers atuais: leitura direta de `aulape-lotes/base/index.html` e `base/_headers` em 21/12/2026
