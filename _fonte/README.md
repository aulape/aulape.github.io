# AulaPE — código-fonte

Este repositório guarda o site publicado em https://aulape.github.io/ **e** o
código-fonte legível dele, nesta pasta `_fonte/`. A ideia é simples: qualquer
pessoa (ou o Marcelo daqui a um ano) consegue entender, corrigir e republicar
o site sem precisar mexer no arquivo minificado.

## O que é cada coisa no repositório

| Arquivo/pasta | O que é |
|---|---|
| `index.html` | Página inicial publicada (gerada pelo build). |
| `assets/index-*.js` | O app compilado/minificado que o navegador baixa. |
| `assets/index-*.css` | Os estilos compilados/minificados. |
| `assets/*.webp` | Logo/marca em imagem leve. |
| `cursos/<id>/index.html` | Página de prévia de cada curso (para o Google e para compartilhar). Gerada pelo build — não edite na mão. |
| `cursos/index.html` | Catálogo público com os 100 cursos. Gerado pelo build. |
| `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `sw.js` | SEO, instalação como app e cache offline. Gerados/atualizados pelo build. |
| `404.html` | Página de "não encontrado". |
| `google03871f7a16b224f8.html` | Verificação do Google Search Console. **Não apagar.** |
| `_fonte/` | **O código-fonte legível** (esta pasta). Não é usado pelo navegador; é para manutenção. |

## O que tem dentro de `_fonte/`

| Arquivo | O que é |
|---|---|
| `build.js` | O gerador do site. Lê os cursos, regrava o bundle com nome novo, gera as páginas `/cursos/<id>/`, o sitemap, o manifest e o service worker. |
| `cursos-todos.json` | **Todos os 100 cursos** em formato legível: id, título, categoria, nível, horas, descrição, aulas e quiz de cada um. É a fotografia fiel do catálogo publicado. |
| `cursos-novos/*.js` | Cursos definidos em código (formato `c(...)`, abaixo). No build, somam/atualizam a lista do bundle: mesmo `id` substitui, `id` novo entra no final. |
| `cursos-extra.js` | (Opcional, ainda não existe.) Crie para adicionar cursos novos sem mexer nos arquivos antigos. |
| `curriculo.js` | A aba **Currículo** inteira (currículo pronto, cursos complementares, PDF/Word, LinkedIn). O build insere este arquivo no bundle a cada geração. |
| `app-legivel.js` | O app publicado (`assets/index-*.js`) desminificado/formatado, para ler e entender o comportamento. **Editar aqui não muda o site** — serve como referência; a mudança entra pelo build ou por nova compilação, e este arquivo é regenerado do bundle novo. |
| `estilos-legivel.css` | Idem para os estilos (`assets/index-*.css`) formatados. |
| `README.md` | Este arquivo. |

## Como o site é gerado

Na raiz do repositório, com Node instalado:

```
node _fonte/build.js
```

O build valida os cursos (id único, nível válido, horas no formato `8h`,
link externo `https://`, aulas completas, quiz com pelo menos 3 perguntas de
3 opções diferentes) e para com erro se algo estiver errado. Depois ele:

1. regrava o bundle em `assets/` com um nome novo (evita cache antigo) e
   atualiza o `index.html`;
2. insere a aba Currículo a partir de `_fonte/curriculo.js`;
3. gera `cursos/<id>/index.html`, `cursos/index.html`, `sitemap.xml`,
   `manifest.webmanifest` e atualiza o cache do `sw.js`;
4. apaga os `assets/index-*.js|css` antigos que ninguém mais usa.

## Como adicionar ou editar um curso

Copie um bloco de `_fonte/cursos-novos/` para `_fonte/cursos-extra.js`
(ou edite o bloco existente) e rode o build. O formato é:

```js
module.exports = (c) => [
  c(
    "id-do-curso",            // só letras minúsculas, números e hífen
    "Título do Curso",
    "Categoria",              // ex.: Pacote Office, Concursos, Tecnologia & Dados
    "Básico",                 // Básico | Intermediário | Avançado
    "8h",                     // carga horária
    "📄",                     // ícone (emoji)
    "Descrição curta do curso.",
    "Erro comum de quem começa.",
    "Jeito certo de fazer.",
    "Dica prática.",
    "https://link-oficial-gratuito.example/",  // material externo oficial
    [                         // aulas: [título, resumo]
      ["Aula 1", "Resumo do que a aula ensina."],
      ["Aula 2", "Resumo do que a aula ensina."],
    ],
    [                         // quiz: [pergunta, certa, errada1, errada2, explicação]
      ["Pergunta?", "Resposta certa", "Errada", "Errada", "Por que a certa é certa."],
    ]
  ),
];
```

A resposta certa é **sempre a primeira** da lista — o site embaralha as
alternativas na tela. Para conferir o resultado antes de publicar, compare com
`cursos-todos.json` (que mostra o formato final de cada curso) e rode o build:
se a validação passar, o curso entra no catálogo e ganha página própria em
`/cursos/id-do-curso/`.

## Onde fica a aba Currículo

Em `_fonte/curriculo.js`. É código legível, comentado no topo com os helpers
que ele usa do bundle. Edite esse arquivo e rode `node _fonte/build.js` — o
build troca a função da aba no bundle pelo conteúdo dele.

## Como publicar

O site é hospedado no GitHub Pages a partir deste repositório
(`aulape/aulape.github.io`), então publicar = atualizar os arquivos aqui.
Dois caminhos usados até agora:

1. **Upload pelo GitHub**: no repositório, *Add file → Upload files*,
   arrastar o conteúdo (não a pasta) e *Commit changes*. Em 1–2 minutos o
   site atualiza; confira com Ctrl+F5 para limpar o cache.
2. **Zip + automação temporária**: subir um `.zip` com os arquivos novos e
   rodar um workflow temporário do GitHub Actions que descompacta por cima,
   apaga o zip e ele mesmo, e commita. Útil quando são muitos arquivos ou
   pastas (o seletor de upload não aceita pastas).

Depois de publicar, confira: página inicial (catálogo com 100 cursos),
`/cursos/`, a aba Currículo logado e o arquivo de verificação do Google.

## Segurança — leia antes de commitar

- A chave **anon** do Supabase que aparece no bundle é **pública por
  desenho**: ela só permite o que as regras de acesso (RLS) do banco
  deixam, e pode ficar no repositório.
- **NUNCA** coloque no repositório: chave `service_role` do Supabase,
  senhas, tokens de acesso, chaves de API privadas ou códigos de
  verificação. Quem tiver a `service_role` manda no banco inteiro.
- Segredo que vazar para o GitHub deve ser considerado comprometido:
  troque/revogue na hora, não basta apagar o arquivo depois.
- Contas pessoais não entram aqui: este repositório é só do projeto AulaPE.

## Atualização 25/12/2026 (v7.1 — melhorias gratuitas)

- Páginas institucionais: `/sobre/`, `/privacidade/`, `/termos/`, `/contato/`
  (geradas por `gerar-paginas.py`, fora do site; textos honestos, sem e-mail
  pessoal, contato só pelas redes @aulapeoficial).
- Simulados gratuitos sem cadastro: `/simulados/` (PMPE/Pernambuco, Português
  para concursos, ENEM redação+matemática), 10 questões do banco real com
  gabarito comentado (`simulados.js` + `dados.js` de cada simulado).
- `aulape-extras.js`: ofensiva/meta/progresso geral, backup do progresso
  (exportar/importar JSON com validação e mescla), compartilhar no WhatsApp
  ao concluir, certificado frente+verso com QR de verificação (QR gerado no
  aparelho, sem serviço externo), rodapé institucional e seção de videoaula.
- `aulape-aulas.js`: títulos das 330 aulas (verso do certificado).
- Trilhas de carreira: 11 trilhas com objetivo, ordem, carga horária total,
  progresso, próximo passo e selo (em `aulape-plus.js`).
- Videoaulas: ver `VIDEOAULAS.md` (verificadas via oEmbed; embed oficial com
  fachada leve; download offline só de vídeo próprio/CC em `/videos/`).
- AdSense: **adiado por decisão do Marcelo (25/12/2026)**; nenhum espaço de
  anúncio no layout/código. Só o checklist futuro em `ADSENSE.md`.
- SEO/divulgação: ver `SEO.md` (FAQ/JSON-LD/compartilhar nas 100 páginas,
  IndexNow preparado, kit de divulgação).
- APK Android v1.1: vídeos próprios offline (baixar/listar/apagar/assistir),
  ponte `AulaPEApp` que só aceita MP4 de `aulape.github.io/videos/`.

- `IDENTIDADE.md` — identidade visual do rebrand v7.3 (paleta, logo, regras de texto).
- `cursos-novos/cursos-clt.js` — fonte legível dos cursos Emprego CLT (v7.3).
