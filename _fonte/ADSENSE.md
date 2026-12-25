# AulaPE — preparação para AdSense (SEM ativar)

Estado em 25/12/2026: Marcelo decidiu **deixar AdSense para depois** e focar
em divulgação gratuita e SEO. **Nenhum anúncio, conta, script, publisher ID
nem espaço de anúncio no layout/código das páginas.** Este arquivo é só o
checklist futuro, para quando ele decidir retomar.

## O que já está pronto no site (grátis)

- Páginas institucionais exigidas na revisão: `/sobre/`, `/privacidade/`,
  `/termos/`, `/contato/` (ligadas no rodapé e no sitemap).
- Conteúdo original indexável: 100 páginas de curso, 3 simulados + índice,
  sitemap com 110 URLs, robots liberando.
- Espaços de anúncio: **removidos a pedido do Marcelo (25/12/2026)**.
  Se um dia ativar, posições discretas pensadas: fim da página do curso,
  fim do resultado do simulado e rodapé de conteúdo. Nunca em login,
  quiz, certificado, currículo ou página inicial clean.
- Privacidade reflete só o que o site usa hoje (sem publicidade). Na
  ativação futura, incluir seção de cookies de publicidade do Google e
  atualizar a data antes do primeiro anúncio.

## Checklist de ativação (só com aprovação explícita do Marcelo)

1. **Domínio próprio (recomendado, decisão dele):** AdSense em subdomínio
   `github.io` costuma ser rejeitado ou inconsistente, porque o domínio não
   é do dono do site. O caminho normal é domínio próprio apontado para o
   GitHub Pages. Referência: `aulape.com.br` ≈ R$ 40/ano no Registro.br —
   **conflita com a regra atual do Marcelo (só grátis ou até R$ 10)**.
   Nada comprar sem ele aprovar o valor; monitoramento de promoção segue
   à parte. Sem domínio, tentar AdSense é provável reprovação — não prometer
   aprovação.
2. **Conta AdSense:** criada pelo próprio Marcelo (maior de idade), com
   dados pessoais/fiscais e de pagamento preenchidos só por ele, direto no
   site oficial do Google. Nunca pedir senha, CPF ou dados bancários no chat.
3. **ads.txt:** publicar na raiz do domínio com a linha do publisher ID
   dele: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
   (trocar pelo ID real que o AdSense mostrar; nunca inventar).
4. **Script e blocos:** só depois da conta, inserir o script oficial do
   AdSense e trocar os espaços ocultos por blocos reais, mantendo as
   posições discretas acima. Liberar na CSP: `script-src`/`frame-src`/
   `img-src`/`connect-src` para os domínios do Google AdSense conforme a
   documentação oficial na época.
5. **Privacidade:** atualizar a data e transformar a seção condicional em
   texto vigente (cookies de publicidade, personalização, como desativar
   em adssettings.google.com), antes de o primeiro anúncio aparecer.
6. **Revisão:** o Google revisa o site (dias a semanas). Conteúdo original,
   navegação clara e páginas institucionais ajudam; tráfego baixo não
   reprova sozinho, mas domínio de terceiros pode.
7. **Pagamento:** só a partir de US$ 100 acumulados, com verificação de
   identidade/endereço e dados fiscais no AdSense. No começo, com pouco
   tráfego, a receita tende a ser centavos — expectativa honesta.
8. **Regras que protegem a conta:** nunca clicar nos próprios anúncios,
   nunca pedir clique a aluno/seguidor, nunca colocar anúncio disfarçado
   de botão ou perto de botão de quiz/download, nunca incentivar visita
   só para gerar clique. Violação = conta banida e saldo perdido.
9. **Foco gratuito mantido:** anúncio é rodapé/fim de página, discreto;
   curso, quiz, certificado e currículo continuam 100% grátis, sem paywall
   e sem anúncio no meio da aula.

## Alternativas sem custo enquanto não há domínio/tráfego

- Divulgação nas redes @aulapeoficial levando para curso/simulado específico.
- Afiliados/doações/certificado premium: **fora do escopo atual**, só com
  aprovação item a item do Marcelo (nada inventar chave Pix ou link).
