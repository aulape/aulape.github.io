# AulaPE — Domínio próprio (pesquisa, nada comprado)

> Pesquisa em 21/12/2026. **Nada foi comprado, reservado ou criado.** Decisão e pagamento são só do Marcelo.
> Endereço atual que continua funcionando: https://aulape.github.io/

## Resumo para decidir

- **Recomendado, se estiver livre: `aulape.com.br` direto no Registro.br — R$ 40/ano** (1 ano; renovação também R$ 40/ano na tabela atual). É o mais barato, em português, pago em Pix/cartão/boleto, sem promoção-armadilha.
- Alternativas `.com.br` custam o mesmo R$ 40/ano: `useaulape.com.br`, `aulapeoficial.com.br` (combina com @aulapeoficial).
- `aulape.com` **não** é vendido pelo Registro.br; em revendedores brasileiros a renovação fica ~R$ 94,99–113,90/ano (1º ano promocional exige pacote de 2–3 anos). Não vale como primeiro domínio.
- `aulape.edu.br`: **não aplicável**. `.edu.br` é exclusivo para instituição de ensino superior credenciada no MEC, com documento do MEC e nome não genérico ligado à razão social. AulaPE hoje não se enquadra.
- Não registrar os 3 de uma vez sem necessidade: cada um é R$ 40/ano para sempre. Um só basta; os outros só se houver medo real de outra pessoa pegar o nome.

## Disponibilidade — o que foi e o que não foi confirmado

Consulta feita em 21/12/2026 por busca web: **nenhum site ativo foi encontrado** em `aulape.com.br` nem `aulape.com` (busca retornou nomes parecidos, ex. aulapp.com.br, não esses). Isso **não prova** que estão livres: domínio pode estar registrado e sem site, estacionado ou reservado.

A confirmação oficial e definitiva só aparece na busca do próprio Registro.br (para `.br`) no momento do registro — é lá que Marcelo deve conferir antes de pagar, digitando o nome exato. Para `.com`, a confirmação é na busca do revendedor escolhido. Se aparecer "indisponível/já registrado", não pagar nada e voltar para a alternativa seguinte da lista.

| Domínio | Onde | Preço registro | Renovação | Observação |
|---|---|---|---|---|
| aulape.com.br | Registro.br (oficial .br) | R$ 40 / 1 ano | R$ 40/ano | Preferido. 2 anos R$ 76, 3 anos R$ 112, 5 anos R$ 184, 10 anos R$ 364 |
| useaulape.com.br | Registro.br | R$ 40 / 1 ano | R$ 40/ano | Alternativa se o principal estiver ocupado |
| aulapeoficial.com.br | Registro.br | R$ 40 / 1 ano | R$ 40/ano | Alternativa; casa com as redes @aulapeoficial, mas é mais longo |
| aulape.com | Revendedor (Hostinger etc.) | Promo ~R$ 0,01 só em pacote 3 anos | ~R$ 94,99/ano (Hostinger); faixa R$ 94,99–113,90 nos grandes | Não recomendado agora; custo >2× o .com.br |
| aulape.edu.br | Registro.br | — | — | **Não aplicável** sem credenciamento MEC de ensino superior |

Preços .br: tabela do Registro.br vigente desde 2017, conferida em fontes de dez/2026 (ver Fontes). Revendedor de .com.br (Hostinger/HostGator) cobra R$ 64,99–70,99 na renovação — por isso comprar **direto** no Registro.br.

Custo total da decisão recomendada: **R$ 40 no primeiro ano e R$ 40 a cada renovação anual** (ou R$ 76 por 2 anos de uma vez, se quiser esquecer por mais tempo). Sem hospedagem nova: o site continua grátis no GitHub Pages. Sem e-mail pago, sem "proteção" extra, sem destaque — recusar adicionais no carrinho.

## Passo exato para Marcelo aprovar e executar depois

1. Marcelo confirma: "pode registrar aulape.com.br por R$ 40/ano" (ou escolhe alternativa/período).
2. No PC dele, abrir registro.br, buscar `aulape.com.br` e confirmar "disponível" na tela oficial. Se não estiver, parar e usar a alternativa aprovada.
3. Criar/entrar na conta do Registro.br **com o CPF dele** (titular pessoa física maior de idade pode registrar .com.br) e e-mail dele. Senha só ele digita; nunca no chat.
4. Escolher período (sugestão: 1 ano para testar, ou 2 anos/R$ 76), recusar serviços extras, pagar R$ 40 (Pix/cartão/boleto).
5. Guardar comprovante e data de vencimento; criar lembrete de renovação 30 dias antes (domínio vencido = site fora do ar e risco de outra pessoa pegar).
6. Só então apontar DNS (abaixo) e trocar links/bios com calma, testando login Google/Supabase no celular dele antes de anunciar.

## Como apontaria para o GitHub Pages sem quebrar o atual

Ordem segura (GitHub recomenda cadastrar o domínio no GitHub **antes** de mexer no DNS):

1. No repositório aulape/aulape.github.io: Settings → Pages → Custom domain = `aulape.com.br` (ou `www.aulape.com.br`) → Save. Isso cria o arquivo `CNAME` na raiz. **Não apagar esse arquivo em publicações futuras** — pacote novo sem CNAME derruba o domínio próprio.
2. No painel DNS do Registro.br, criar:
   - Apex `@` (aulape.com.br): 4 registros A → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (+ AAAA opcionais `2606:50c0:8000::153` … `8003::153`).
   - `www`: 1 CNAME → `aulape.github.io` (sem o nome do repositório).
   - Remover registro padrão/conflitante que o painel criar; nada de wildcard `*.aulape.com.br`.
3. Esperar propagação (GitHub diz até 24h). Conferir em Settings → Pages até o check ficar verde.
4. Marcar **Enforce HTTPS** só depois do certificado sair.
5. Atualizar, na mesma passada: canonical/OG/sitemap/robots, Supabase Site URL + Redirect URLs (adicionar o domínio novo **mantendo** o github.io até testar), Google Search Console (nova propriedade), bios das redes e apps. Testar login Google no celular do Marcelo.
6. O `aulape.github.io` continua existindo e passa a redirecionar para o domínio próprio quando ele estiver configurado — links antigos não quebram de uma vez, mas o endereço oficial passa a ser o novo. Por isso não anunciar antes de testar.

Riscos/atenção: trocar domínio sem atualizar Supabase repete o erro 404 de login já ocorrido na renomeação anterior; publicar pacote sem arquivo CNAME desfaz a configuração; deixar vencer perde o nome.

## Fontes (consultadas em 21/12/2026)
- Registro.br, ajuda de registro (quem pode, .edu.br/MEC): https://registro.br/ajuda/registro-de-novos-dominios/ (página lida em 21/12/2026)
- Tabela .com.br R$ 40/ano desde 2017, prazos e renovações: https://liberados.com.br/en/where-to-register-a-com-br-domain/ (atualizado 02/12/2026) e https://luzcano.com/pt/preco-de-dominio/ (preços lidos 19/11/2026)
- .com renovação Hostinger R$ 94,99 e promo 3 anos: https://www.hostinger.com/br/registro-de-dominio (lido via busca 21/12/2026)
- GitHub Pages domínio próprio (A/AAAA, CNAME www, CNAME file, HTTPS, até 24h): https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
