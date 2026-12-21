#!/usr/bin/env node
/*
  AulaPE - gerador do site
  ------------------------
  O repositório contém o site já compilado (assets/index-*.js). Este script:
   1. lê a lista de cursos que está dentro do bundle atual;
   2. soma/atualiza os cursos definidos em _fonte/cursos-novos/*.js e _fonte/cursos-extra.js
      (cursos com o mesmo "id" substituem o existente; os demais são adicionados ao final);
   3. regrava o bundle com um novo nome (evita cache antigo) e atualiza o index.html;
   4. gera as páginas estáticas /cursos/<id>/ (SEO), o sitemap, o manifest e o service worker.

  A aba Currículo fica em _fonte/curriculo.js (é inserida no bundle a cada build).

  Uso (na raiz do repositório):   node _fonte/build.js
  Para criar um curso novo: copie um bloco c(...) de _fonte/cursos-novos/ para
  _fonte/cursos-extra.js (formato abaixo) e rode o comando.

  Formato de c(): c(id, titulo, categoria, nivel, horas, icone, descricao, errado, certo, dica,
                    linkExterno, [[tituloAula, resumo], ...],
                    [[pergunta, respostaCerta, errada1, errada2, explicacao], ...])
  A resposta certa é sempre a PRIMEIRA: o site embaralha as alternativas na tela.
*/
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.resolve(__dirname, "..");
const SITE = "https://aulape.github.io";
const HOJE = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const NIVEIS = ["Básico", "Intermediário", "Avançado"];
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const wr = (p, s) => { const f = path.join(ROOT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ascii = (s) => s.replace(/[\u0080-\uffff]/g, (ch) => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));
const ldjson = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

// ---------- 1. localizar e ler o bundle atual ----------
const indexOld = rd("index.html");
const bundleName = (indexOld.match(/src="\.\/assets\/(index-[a-z0-9]+\.js)"/) || [])[1];
const cssName = (indexOld.match(/href="\.\/assets\/(index-[a-z0-9]+\.css)"/) || [])[1];
if (!bundleName || !cssName) throw new Error("Não achei o bundle/CSS referenciado no index.html");
let js = rd("assets/" + bundleName);

function arrayBounds(src, startMarker) {
  const i = src.indexOf(startMarker);
  if (i < 0) throw new Error("Marcador não encontrado: " + startMarker);
  let k = i + startMarker.length - 1, d = 0, q = null, esc2 = false;
  for (; k < src.length; k++) {
    const ch = src[k];
    if (q) { if (esc2) esc2 = false; else if (ch === "\\") esc2 = true; else if (ch === q) q = null; }
    else if (ch === '"' || ch === "'" || ch === "`") q = ch;
    else if (ch === "[") d++;
    else if (ch === "]") { d--; if (d === 0) break; }
  }
  return [i, k + 1];
}
const [hs, he] = arrayBounds(js, "var Hb=[");
const uStart = js.indexOf("function U(e,t,a,r,i,n,o,s,l,c,u,h)");
if (uStart < 0 || uStart > hs) throw new Error("Função U() não encontrada");
// eslint-disable-next-line no-eval
const existentes = eval(js.slice(uStart, hs) + "(" + js.slice(hs + 7, he) + ")");

// ---------- 2. cursos novos ----------
const c = (id, titulo, categoria, nivel, horas, icone, descricao, errado, certo, dica, linkExterno, aulas, quiz, revisadoEm) => ({
  id, titulo, categoria, nivel, horas, icone, descricao, errado, certo, dica, linkExterno, revisadoEm: revisadoEm || "2026-12-21",
  aulas: aulas.map(([t, r]) => ({ titulo: t, resumo: r })),
  quiz: quiz.map(([pergunta, certa, e1, e2, explicacao]) => ({ pergunta, opcoes: [certa, e1, e2], correta: 0, explicacao })),
});
const novos = [];
const dirNovos = path.join(__dirname, "cursos-novos");
if (fs.existsSync(dirNovos)) for (const f of fs.readdirSync(dirNovos).filter((x) => x.endsWith(".js")).sort()) novos.push(...require(path.join(dirNovos, f))(c));
const extra = path.join(__dirname, "cursos-extra.js");
if (fs.existsSync(extra)) novos.push(...require(extra)(c));

const cursos = existentes.map((x) => ({ ...x }));
let adicionados = 0, atualizados = 0;
for (const n of novos) {
  const i = cursos.findIndex((x) => x.id === n.id);
  if (i >= 0) { cursos[i] = n; atualizados++; } else { cursos.push(n); adicionados++; }
}

// ---------- 3. validação ----------
const erros = [], ids = new Set();
for (const k of cursos) {
  const w = (m) => erros.push(`${k.id}: ${m}`);
  if (!/^[a-z0-9-]+$/.test(k.id)) w("id inválido");
  if (ids.has(k.id)) w("id duplicado"); ids.add(k.id);
  for (const f of ["titulo", "categoria", "nivel", "horas", "icone", "descricao", "errado", "certo", "dica", "linkExterno"]) if (!k[f] || typeof k[f] !== "string") w("campo vazio: " + f);
  if (!NIVEIS.includes(k.nivel)) w("nível inválido");
  if (!/^\d+h$/.test(k.horas)) w("horas inválidas");
  if (!/^https:\/\//.test(k.linkExterno || "")) w("linkExterno deve começar com https://");
  if (!Array.isArray(k.aulas) || !k.aulas.length) w("sem aulas");
  (k.aulas || []).forEach((a, i) => { if (!a.titulo || !a.resumo) w("aula " + (i + 1) + " incompleta"); });
  const perg = new Set();
  if (!Array.isArray(k.quiz) || k.quiz.length < 3) w("quiz com menos de 3 perguntas");
  (k.quiz || []).forEach((q, i) => {
    if (!q.pergunta || !q.explicacao) w("pergunta " + (i + 1) + " incompleta");
    if (perg.has(q.pergunta)) w("pergunta repetida: " + q.pergunta); perg.add(q.pergunta);
    if (!Array.isArray(q.opcoes) || q.opcoes.length !== 3 || new Set(q.opcoes).size !== 3) w("pergunta " + (i + 1) + ": 3 opções diferentes");
    if (![0, 1, 2].includes(q.correta)) w("pergunta " + (i + 1) + ": 'correta' inválida");
  });
}
if (erros.length) { console.error("ERROS DE VALIDAÇÃO:\n" + erros.join("\n")); process.exit(1); }
const N = cursos.length;

// ---------- 3b. aba Currículo (código em _fonte/curriculo.js) ----------
function fimDaFuncao(src, ini) {
  let k = src.indexOf("}){", ini) + 2, d = 0, q = null, e2 = false;
  for (; k < src.length; k++) {
    const ch = src[k];
    if (q) { if (e2) e2 = false; else if (ch === "\\") e2 = true; else if (ch === q) q = null; }
    else if (ch === '"' || ch === "'" || ch === "`") q = ch;
    else if (ch === "{") d++;
    else if (ch === "}") { d--; if (d === 0) return k + 1; }
  }
  throw new Error("Fim da função vE não encontrado");
}
const CV_SRC = "/*CV-INICIO*/" + fs.readFileSync(path.join(__dirname, "curriculo.js"), "utf8").trim() + "/*CV-FIM*/";
// ---------- 4. reescrever o bundle ----------
js = js.slice(0, hs) + "var Hb=" + ascii(JSON.stringify(cursos)) + js.slice(he);
{
  const a1 = js.indexOf("/*CV-INICIO*/"), a2 = js.indexOf("/*CV-FIM*/");
  if (a1 >= 0 && a2 > a1) js = js.slice(0, a1) + CV_SRC + js.slice(a2 + "/*CV-FIM*/".length);
  else { const i0 = js.indexOf("function vE({"); if (i0 < 0) throw new Error("vE não encontrada"); js = js.slice(0, i0) + CV_SRC + js.slice(fimDaFuncao(js, i0)); }
  js = js.replace(/ownerKey:y\?\?"guest",(?:accountEmail:y,)?accountName:Ib\(e\),/, 'ownerKey:y??"guest",accountEmail:y,accountName:Ib(e),');
  if (!js.includes("accountEmail:y,accountName:Ib(e)")) throw new Error("Falha ao passar o e-mail para a aba Currículo");
}
js = js.replace(/"\d+ Cursos Estruturados"/g, `"${N} Cursos Estruturados"`).replace(/dos \d+ cursos/g, `dos ${N} cursos`);
js = js.replace(/quizOk:u\.quizOk\|\|y>=(?:2|Math\.ceil\(e\.quiz\.length\*\.6\))/, "quizOk:u.quizOk||y>=Math.ceil(e.quiz.length*.6)");
js = js.replace("ENEM, Concursos, Base Escolar, Office, Línguas, Tech & Gestão", "ENEM, Concursos, Office, Línguas, Tech, Gestão, Design & Saúde");
js = js.replace("Aulas + quiz aprovado (2/3)", "Aulas + quiz aprovado (60% de acertos)")
  .replace("acerte ao menos 2 de 3 questões no quiz", "acerte pelo menos 60% das questões do quiz")
  .replace("aprove no quiz (2 de 3)", "aprove no quiz (60% de acertos)");
if (!js.includes('"Design & Marketing"')) js = js.replace('"Concursos","Outra área"]', '"Concursos","Design & Marketing","Saúde & Bem-estar","Outra área"]');
if (!/y>=Math\.ceil\(e\.quiz\.length\*\.6\)/.test(js)) throw new Error("Falha ao ajustar o limiar de aprovação do quiz");
// Quiz: sortear 5 perguntas por tentativa (banco maior fica guardado nos dados).
// window.__apSel e definido pelo aulape-plus.js; sem ele, usa o banco inteiro.
{
  const sel = "(window.__apSel?window.__apSel(e):e.quiz.map((T,E)=>E))";
  const antes = js;
  js = js.replace("e.quiz.forEach((T,E)=>{if(g[E]===T.correta)y++})",
    sel + ".forEach((E)=>{if(g[E]===e.quiz[E].correta)y++})");
  js = js.replace("quizOk:u.quizOk||y>=Math.ceil(e.quiz.length*.6)",
    "quizOk:u.quizOk||y>=Math.ceil(" + sel + ".length*.6)");
  js = js.replace("children:e.quiz.map((f,m)=>{let g=l[m]",
    "children:e.quiz.map((f,m)=>{if(!" + sel + ".includes(m))return null;let g=l[m]");
  js = js.replace('"Avaliação do Curso (3 Perguntas)"', '"Avaliação do Curso (5 Perguntas sorteadas)"');
  js = js.replace('"Acerte 2 ou mais questões para liberar o certificado."',
    '"Acerte pelo menos 60% das questões sorteadas para liberar o certificado."');
  js = js.replace('className:`reading-prose ${p} text-slate-600 dark:text-slate-300 mt-1.5`',
    'className:`reading-prose ${p} whitespace-pre-wrap text-slate-600 dark:text-slate-300 mt-1.5`');
  if (js === antes || !js.includes("__apSel")) throw new Error("Falha no patch do sorteio do quiz");
}

const hash = parseInt(crypto.createHash("sha1").update(js).digest("hex").slice(0, 10), 16).toString(36).slice(0, 8).padEnd(8, "0");
const novoBundle = `index-${hash}.js`;
if (novoBundle !== bundleName) wr("assets/" + novoBundle, js);

// ---------- 5. dados auxiliares ----------
const porCategoria = {};
for (const k of cursos) (porCategoria[k.categoria] = porCategoria[k.categoria] || []).push(k);
const categorias = Object.keys(porCategoria);
const iso = (h) => "PT" + parseInt(h, 10) + "H";
const slugCat = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "e").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------- 6. index.html ----------
const TITULO = `AulaPE • ${N} cursos gratuitos com certificado (ENEM, Concursos e Tech)`;
const DESC = `${N} cursos gratuitos de ENEM, Concursos, Office, Línguas, Tecnologia, Gestão, Design e Saúde, com quiz, certificado e currículo montado do seu progresso.`;
const CSP = (indexOld.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1];
const fallback = `<main style="max-width:960px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;background:#050d1d;color:#e6edf7;min-height:100vh;line-height:1.5">
<h1 style="font-size:1.6rem;margin:0 0 8px">AulaPE: ${N} cursos gratuitos</h1>
<p style="margin:0 0 16px">ENEM, Concursos, Office, Línguas, Tecnologia, Gestão, Design e Saúde, com aulas, quiz, certificado de conclusão e currículo montado do seu progresso. Carregando…</p>
<p style="margin:0 0 16px"><a style="color:#7dd3fc" href="./cursos/">Ver o catálogo completo de cursos</a></p>
${categorias.map((cat) => `<h2 style="font-size:1.1rem;margin:16px 0 4px">${esc(cat)}</h2><ul style="margin:0;padding-left:20px">${porCategoria[cat].map((k) => `<li><a style="color:#7dd3fc" href="./cursos/${k.id}/">${esc(k.titulo)}</a> (${esc(k.nivel)}, ${esc(k.horas)})</li>`).join("")}</ul>`).join("\n")}
</main>`;
const home = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="#050d1d" />
    <!-- Segurança: mesma CSP do _headers (defesa em profundidade). frame-ancestors só vale no cabeçalho HTTP. -->
    <meta http-equiv="Content-Security-Policy" content="${CSP}" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png" />
    <link rel="icon" href="./favicon.ico" sizes="any" />
    <link rel="manifest" href="./manifest.webmanifest" />
    <meta name="mobile-web-app-capable" content="yes" />
    <link rel="apple-touch-icon" href="./icon-192.png" />
    <title>${esc(TITULO)}</title>
    <meta name="description" content="${esc(DESC)}" />
    <link rel="canonical" href="${SITE}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="AulaPE" />
    <meta property="og:title" content="${esc(TITULO)}" />
    <meta property="og:description" content="${esc(DESC)} @aulapeoficial" />
    <meta property="og:url" content="${SITE}/" />
    <meta property="og:image" content="${SITE}/og-image.webp" />
    <meta property="og:image:type" content="image/webp" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="AulaPE: ${N} cursos gratuitos com quiz e certificado" />
    <meta property="og:locale" content="pt_BR" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="AulaPE: ${N} cursos gratuitos" />
    <meta name="twitter:description" content="ENEM, Concursos, Office, Línguas, Tecnologia, Gestão, Design e Saúde. 100% gratuito, com quiz e certificado de conclusão." />
    <meta name="twitter:image" content="${SITE}/og-image.webp" />
    <meta name="twitter:image:alt" content="AulaPE: ${N} cursos gratuitos com quiz e certificado" />
    <script type="application/ld+json">${ldjson({ "@context": "https://schema.org", "@graph": [
      { "@type": "EducationalOrganization", "@id": SITE + "/#org", name: "AulaPE", url: SITE + "/", logo: SITE + "/aulape-logo.webp", sameAs: ["https://www.instagram.com/aulapeoficial"] },
      { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "AulaPE", inLanguage: "pt-BR", publisher: { "@id": SITE + "/#org" } },
      { "@type": "ItemList", name: "Cursos gratuitos da AulaPE", numberOfItems: N, itemListElement: cursos.map((k, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/cursos/${k.id}/`, name: k.titulo })) },
    ] })}</script>
    <style>@media (max-width:640px){input,select,textarea{font-size:16px!important}}</style>
    <link rel="stylesheet" crossorigin href="./assets/${cssName}">
    <script type="module" crossorigin src="./assets/${novoBundle}"></script>
    <script defer src="./aulape-plus.js"></script>
  </head>
  <body>
    <!-- Conteúdo estático para buscadores e para quem está sem JavaScript; o app substitui tudo ao carregar. -->
    <div data-generated-space-root="">
${fallback}
    </div>
  </body>
</html>
`;
wr("index.html", home);

// ---------- 7. páginas estáticas de cursos ----------
wr("cursos/cursos.css", `:root{--bg:#f7f9fc;--fg:#0f172a;--mut:#475569;--card:#fff;--bd:#dbe3ee;--ac:#1d4ed8;--ac2:#0e7490}
@media (prefers-color-scheme:dark){:root{--bg:#050d1d;--fg:#e6edf7;--mut:#a9b8cf;--card:#0d1830;--bd:#1f2f52;--ac:#7dd3fc;--ac2:#67e8f9}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
a{color:var(--ac)}a:focus-visible,.btn:focus-visible{outline:3px solid var(--ac2);outline-offset:2px}
.wrap{max-width:860px;margin:0 auto;padding:20px 16px 48px}
header.top{display:flex;align-items:center;gap:10px;font-weight:800;margin-bottom:12px}
header.top img{width:36px;height:36px;border-radius:8px}header.top a{text-decoration:none;color:var(--fg)}
nav.bc{font-size:.85rem;color:var(--mut);margin-bottom:12px}nav.bc a{color:var(--mut)}
h1{font-size:1.7rem;line-height:1.25;margin:.2em 0}h2{font-size:1.15rem;margin:1.6em 0 .5em}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 16px}
.chip{border:1px solid var(--bd);background:var(--card);border-radius:999px;padding:2px 12px;font-size:.8rem;font-weight:700}
.card{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:16px;margin:12px 0}
.card h3{margin:.1em 0 .3em;font-size:1rem}.card p{margin:.2em 0;color:var(--mut)}
.err{border-left:4px solid #dc2626}.ok{border-left:4px solid #16a34a}
.btn{display:inline-block;background:var(--ac);color:#fff;font-weight:800;padding:12px 20px;border-radius:14px;text-decoration:none;margin:12px 0}
@media (prefers-color-scheme:dark){.btn{color:#04111f}}
ul.lista{padding-left:20px}ul.lista li{margin:4px 0}
footer{margin-top:40px;font-size:.85rem;color:var(--mut)}
`);
const hdr = (base) => `<header class="top"><img src="${base}aulape-logo.png" alt="" width="36" height="36"><a href="${base}">AulaPE</a></header>`;
const headCommon = (base, title, desc, canon, extra) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark"><meta name="theme-color" content="#050d1d">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
<link rel="icon" href="${base}favicon.ico" sizes="any"><link rel="apple-touch-icon" href="${base}icon-192.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="AulaPE"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}">
<meta property="og:image" content="${SITE}/og-image.webp"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/og-image.webp">
${extra}<link rel="stylesheet" href="${base}cursos/cursos.css"></head>`;

for (const k of cursos) {
  const canon = `${SITE}/cursos/${k.id}/`;
  const desc = `${k.descricao} Curso gratuito ${k.nivel.toLowerCase()} de ${k.horas}, com quiz e certificado de conclusão na AulaPE.`;
  const ld = { "@context": "https://schema.org", "@type": "Course", name: k.titulo, description: k.descricao, url: canon, inLanguage: "pt-BR", educationalLevel: k.nivel, timeRequired: iso(k.horas), isAccessibleForFree: true,
    provider: { "@type": "EducationalOrganization", name: "AulaPE", url: SITE + "/" }, offers: { "@type": "Offer", category: "Free", price: "0", priceCurrency: "BRL" } };
  const bread = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "AulaPE", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: "Cursos", item: SITE + "/cursos/" }, { "@type": "ListItem", position: 3, name: k.titulo, item: canon }] };
  const rel = porCategoria[k.categoria].filter((x) => x.id !== k.id).slice(0, 4);
  const html = headCommon("../../", `${k.titulo}: curso gratuito com certificado | AulaPE`, desc, canon,
    `<script type="application/ld+json">${ldjson(ld)}</script><script type="application/ld+json">${ldjson(bread)}</script>`) + `
<body><div class="wrap">${hdr("../../")}
<nav class="bc" aria-label="Você está em"><a href="../../">Início</a> › <a href="../">Cursos</a> › ${esc(k.titulo)}</nav>
<main><h1>${k.icone} ${esc(k.titulo)}</h1>
<div class="chips"><span class="chip">${esc(k.categoria)}</span><span class="chip">${esc(k.nivel)}</span><span class="chip">⏱ ${esc(k.horas)}</span><span class="chip">Gratuito</span></div>
<p>${esc(k.descricao)}</p>
<h2>Prévia gratuita do curso</h2>
<ol class="lista">${k.aulas.map((a) => `<li><strong>${esc(a.titulo)}.</strong> ${esc(a.resumo)}</li>`).join("")}</ol>
<div class="card err"><h3>✗ Errado (evite na prática)</h3><p>${esc(k.errado)}</p></div>
<div class="card ok"><h3>✓ Certo</h3><p>${esc(k.certo)}</p></div>
<div class="card"><h3>💡 Dica</h3><p>${esc(k.dica)}</p></div>
<p>Cadastre-se gratuitamente para fazer as aulas completas, responder ao quiz de ${k.quiz.length} perguntas e emitir o certificado de conclusão.</p>
<a class="btn" href="../../#/curso/${k.id}">Fazer este curso grátis</a>
<p><a href="${esc(k.linkExterno)}" target="_blank" rel="noopener noreferrer">Saiba mais na fonte oficial</a></p>
${rel.length ? `<h2>Outros cursos de ${esc(k.categoria)}</h2><ul class="lista">${rel.map((x) => `<li><a href="../${x.id}/">${esc(x.titulo)}</a> (${esc(x.nivel)})</li>`).join("")}</ul>` : ""}
</main><footer><a href="../">Todos os ${N} cursos</a> · AulaPE @aulapeoficial</footer></div></body></html>
`;
  wr(`cursos/${k.id}/index.html`, html);
}
const cat = headCommon("../", `Catálogo: ${N} cursos gratuitos com certificado | AulaPE`, DESC, SITE + "/cursos/", "") + `
<body><div class="wrap">${hdr("../")}
<nav class="bc" aria-label="Você está em"><a href="../">Início</a> › Cursos</nav>
<main><h1>${N} cursos gratuitos da AulaPE</h1><p>Escolha uma área, veja a prévia de cada curso e cadastre-se de graça para fazer as aulas, o quiz e emitir o certificado.</p>
${categorias.map((ct) => `<h2 id="${slugCat(ct)}">${esc(ct)}</h2><ul class="lista">${porCategoria[ct].map((k) => `<li>${k.icone} <a href="${k.id}/">${esc(k.titulo)}</a> (${esc(k.nivel)}, ${esc(k.horas)})</li>`).join("")}</ul>`).join("\n")}
<a class="btn" href="../">Entrar ou criar conta gratuita</a></main>
<footer>AulaPE @aulapeoficial</footer></div></body></html>
`;
wr("cursos/index.html", cat);

// ---------- 8. sitemap, manifest, service worker ----------
const urls = [[SITE + "/", "1.0", "weekly"], [SITE + "/cursos/", "0.9", "weekly"], ...cursos.map((k) => [`${SITE}/cursos/${k.id}/`, "0.7", "monthly"])];
wr("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<!-- AulaPE: ${N} cursos gratuitos; gerado por _fonte/build.js -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, p, f]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${HOJE}</lastmod>\n    <changefreq>${f}</changefreq>\n    <priority>${p}</priority>\n  </url>`).join("\n")}\n</urlset>\n`);
const man = JSON.parse(rd("manifest.webmanifest"));
man.name = `AulaPE • ${N} Cursos Gratuitos`;
man.description = `AulaPE: ${N} cursos gratuitos de ENEM, Concursos, Office, Línguas, Tecnologia, Gestão, Design e Saúde, com quiz, certificado de conclusão e currículo. @aulapeoficial`;
man.categories = ["education"];
man.shortcuts = [{ name: "Catálogo de cursos", short_name: "Cursos", url: "./cursos/" }];
wr("manifest.webmanifest", JSON.stringify(man, null, 2) + "\n");
let sw = rd("sw.js");
sw = sw.replace(/const CACHE = "[^"]*";/, `const CACHE = "aulape-${HOJE}-${N}cursos-${hash}";`);
wr("sw.js", sw);

// ---------- 9. limpar assets antigos que ninguém usa ----------
const refs = new Set();
const coletar = (txt) => { for (const m of txt.matchAll(/assets\/([A-Za-z0-9._-]+)/g)) refs.add(m[1]); };
coletar(rd("index.html")); coletar(rd("404.html")); coletar(js);
const removidos = [];
for (const f of fs.readdirSync(path.join(ROOT, "assets"))) {
  if (/^index-[a-z0-9]+\.(js|css)$/.test(f) && !refs.has(f)) { fs.unlinkSync(path.join(ROOT, "assets", f)); removidos.push(f); }
}
console.log(`Cursos: ${N} (${adicionados} adicionados, ${atualizados} atualizados)`);
console.log(`Bundle: ${novoBundle}${novoBundle === bundleName ? " (sem mudanças)" : ""}`);
console.log(`Categorias: ${categorias.map((x) => `${x} ${porCategoria[x].length}`).join(" | ")}`);
console.log(`Assets antigos removidos: ${removidos.length}`);
