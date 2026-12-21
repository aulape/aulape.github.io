# AulaPE — Estatísticas com GoatCounter (pesquisa, conta não criada)

> Pesquisa em 21/12/2026. **Nenhuma conta foi criada e nenhum script foi inserido.** Criar a conta é 1 passo do Marcelo com o e-mail dele.

## O que é e quanto custa

GoatCounter é contador de visitas leve (~3,5 KB), código aberto, feito para privacidade. O serviço hospedado em goatcounter.com é **gratuito para uso pessoal/projeto sem fins lucrativos e tráfego razoável** (mantido por doações; uso comercial pesado pede plano pago a partir de ~US$ 5/mês ou auto-hospedar grátis). Para a AulaPE hoje: **R$ 0**.

## O que coleta / o que NÃO coleta

Coleta (agregado, por página): visualizações e visitas, página acessada, de onde veio (referrer), navegador/sistema, tamanho de tela, país. Dá para desligar itens um a um nas configurações (referrer, navegador, tela, país etc.).

NÃO coleta: sem cookies, sem localStorage, sem identificador persistente, sem seguir a pessoa entre dias/sites, sem nome/e-mail do aluno, sem gravação de tela/heatmap. O IP é usado só no momento (hash com sal rotativo para contar visita do dia e país) e descartado — não fica IP guardado. Por isso, em regra, **não precisa de banner de cookies** só por ele (confirmar na política de privacidade do site quando entrar). Limitação honesta: bloqueadores de anúncio bloqueiam parte das visitas (autor estima ~1/3), então número é piso, não censo; e não há funil/tempo na página/bounce como no Google Analytics — é de propósito.

## Passo de 1 clique para o Marcelo (quando ele aprovar)

1. Abrir goatcounter.com → Sign up / criar conta com **o e-mail dele** e escolher o código do site (vira o subdomínio, ex. `aulape.goatcounter.com` se estiver livre — ele escolhe na tela; não prometer disponibilidade).
2. Confirmar o e-mail, entrar no painel e copiar o "Site code" (snippet) que o painel mostra.
3. Passar só o **código** (ex. `aulape`) para inserir no site. Senha nunca no chat.
4. Manter painel privado (padrão); não tornar público sem ele pedir.

## Snippet exato para inserir depois (placeholder)

Inserir antes de `</body>` no `index.html` (e nas páginas `/cursos/<id>/` se forem HTML separados), trocando `SEUCODIGO` pelo código real da conta dele:

```html
<script data-goatcounter="https://SEUCODIGO.goatcounter.com/count"
        async src="//gc.zgo.at/count.js"></script>
```

⚠️ **CSP:** a CSP atual (`script-src 'self'; connect-src 'self' https://*.supabase.co...`) bloqueia esse script. Ao inserir, liberar junto: `script-src 'self' https://gc.zgo.at; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://SEUCODIGO.goatcounter.com` — na meta do index.html **e** no `_headers`. Testar no console do navegador: sem erro de CSP e visita aparecendo no painel.

## Como ver cursos mais usados e desistência

O GoatCounter conta por **caminho da página**, então o desenho da URL decide a qualidade do dado:

- Páginas reais `/cursos/<id>/` (já existem no pacote): cada curso aparece separado no painel em "Pages", ordenado por visualizações. É o jeito certo: abrir o painel → ver top cursos da semana/mês, referrers (Instagram/TikTok/Google) e países.
- Rotas internas `#/curso/<id>` (hash): por padrão o contador registra o caminho sem o hash, então tudo cairia em `/` e não daria para separar curso. Se a navegação interna usar hash, é preciso disparar pageview manual a cada troca de rota com o caminho virtual, ex.:
  ```js
  if (window.goatcounter) goatcounter.count({ path: '/curso/' + id });
  ```
  (chamar ao abrir curso, ao iniciar quiz e ao concluir — com caminhos distintos tipo `/curso/<id>`, `/curso/<id>/quiz`, `/curso/<id>/concluido`).
- "Desistência" aqui é aproximação, não funil de verdade: comparar visualizações de `/curso/<id>` vs. `/curso/<id>/concluido` (ou certificado gerado) no mesmo período dá a taxa bruta de quem chegou ao fim. Quem só abriu e saiu não é identificado (privacidade) — número agregado, suficiente para decidir onde melhorar.
- Um snippet por domínio: se um dia houver domínio próprio + github.io ao mesmo tempo, usar sites separados na mesma conta, senão mistura tudo sem separar.

## Alternativa paga (só citar)

Plausible Analytics: também sem cookies e simples, mas **pago** — a partir de US$ 9/mês (10 mil pageviews, 1 site; US$ 90/ano no anual), sem plano grátis (teste 30 dias). Não faz sentido pagar agora tendo GoatCounter grátis; reavaliar só se precisar de funis/relatórios que o GoatCounter não tem.

## Fontes (consultadas em 21/12/2026)
- GoatCounter grátis/privacidade/sem cookies/hash de IP: https://www.elsop.com/analytics-tools/goatcounter/ (preço checado 17/09/2026, script medido 17/12/2026) e https://justinlyons.dev/blog/why-i-picked-goatcounter/ (preços nov/2026)
- Snippet e 1 site por domínio: idem acima (formato `data-goatcounter="https://CODIGO.goatcounter.com/count"`)
- Plausible US$ 9/mês 10k: https://marktis.com/blog/plausible-pricing-explained/ (checado 02/11/2026) e https://socketjournal.com/plausible-vs-fathom/ (checado 19/12/2026)
