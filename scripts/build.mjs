// Genera la web estática (todos los idiomas) en dist/ a partir de data/posts.json
// PREVIEW=1 → enlaces relativos con index.html (para verla sin servidor)
// LANGS=es,fr,de,pt → fuerza los idiomas (si no, los "enabled" de config.mjs)
import fs from 'node:fs/promises';
import path from 'node:path';
import { SITE, CATS } from '../config.mjs';
import { slugify, norm, classify } from './classify.mjs';
import { LOCALES } from './i18n.mjs';
import { translateAll, saveCache, untranslated } from './translate.mjs';
import { dedupe } from './dedupe.mjs';
import { CAT_ICON, I } from './icons.mjs';
import { EXTRA } from './guides-extra.mjs';

// guías extra (SEO) por idioma
for (const l of Object.keys(LOCALES)) if (EXTRA[l]) LOCALES[l].guides.push(...EXTRA[l]);

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const PREVIEW = process.env.PREVIEW === '1';
const NOW = new Date();
const DEF = 'es';
const LANGS = (process.env.LANGS ? process.env.LANGS.split(',') : Object.entries(SITE.langs).filter(([, v]) => v.enabled).map(([k]) => k)).filter((l) => LOCALES[l]);
if (!LANGS.includes(DEF)) LANGS.unshift(DEF);

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtN = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace('.', ',') + ' K' : String(n));
const CAT_KEYS = [...CATS.map((c) => c.slug), 'otros'];
const pre = (l) => (l === DEF ? '' : '/' + l);

// ---------- rutas ----------
const routes = (l) => {
  const L = LOCALES[l]; const p = pre(l); const r = L.r;
  return {
    home: `${p}/`, new: `${p}/${r.new}/`, hot: `${p}/${r.hot}/`, cats: `${p}/${r.cats}/`, cat: (k) => `${p}/${r.cat}/${L.cats[k][0]}/`,
    brands: `${p}/${r.brands}/`, brand: (b) => `${p}/${r.brand}/${slugify(b)}/`, combo: (b, k) => `${p}/${r.brand}/${slugify(b)}/${L.cats[k][0]}/`, p: (x) => `${p}/p/${x.id}-${x.slug[l]}/`,
    search: `${p}/${r.search}/`, favs: `${p}/${r.favs}/`, bot: `${p}/${r.bot}/`, code: `${p}/${r.code}/`, guides: `${p}/${r.guides}/`,
    about: `${p}/${r.about}/`, contact: `${p}/${r.contact}/`,
    guide: (key) => { const g = L.guides.find((x) => x.key === key); return g ? `${p}/${r.guides}/${g.slug}/` : null; }, legal: (k) => `${p}/${r[k]}/`,
  };
};
const RT = Object.fromEntries(LANGS.map((l) => [l, routes(l)]));
// misma página en los otros idiomas (hreflang + selector)
const alts = (fn) => Object.fromEntries(LANGS.map((l) => [l, fn(RT[l], l)]).filter(([, u]) => u));

// ---------- datos ----------
const raw = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'posts.json'), 'utf8'));
const imgDir = path.join(ROOT, 'data', 'img');
let localImgs = new Set();
try { localImgs = new Set((await fs.readdir(imgDir)).map((f) => f.replace('.webp', ''))); } catch {}

const fresh = Object.values(raw).filter((p) => p.link && (!SITE.since || (p.date || '').slice(0, 10) >= SITE.since));
const dd = SITE.dedupe ? dedupe(fresh, SITE.dedupeMaxDiff) : { kept: fresh, dropped: [] };
if (dd.dropped.length) console.log(`Duplicados quitados: ${dd.dropped.length} (de ${fresh.length} posts)`);
const deadN = dd.kept.filter((p) => p.dead).length;
if (deadN) console.log(`Enlaces caducados ocultos: ${deadN}`);
const sorted = dd.kept
  .filter((p) => !p.dead)
  .map((p) => ({ ...p, ...classify(p.text), img: localImgs.has(String(p.id)) ? `/img/${p.id}.webp` : (p.imgs?.[0] || null) }))
  .sort((a, b) => b.id - a.id);
const CAP = Number(process.env.LIMIT) || SITE.maxProducts || Infinity;
const posts = sorted.slice(0, CAP);
// productos que ya no tienen página (fuera del límite, caducados o duplicados): se redirigen a su marca o prenda
const retired = [...sorted.slice(CAP), ...dd.kept.filter((p) => p.dead), ...dd.dropped.map((d) => ({ ...raw[d.id], dupOf: d.dupOf }))]
  .map((p) => ({ id: p.id, dupOf: p.dupOf, ...classify(p.text) }))
  .sort((a, b) => b.id - a.id);

// títulos y slugs por idioma
for (const p of posts) { p.t = {}; p.slug = {}; }
for (const l of LANGS) {
  const tr = await translateAll(posts.map((p) => ({ key: p.id, title: p.title, brand: p.brand })), l);
  for (const p of posts) { p.t[l] = tr.get(p.id) || p.title; p.slug[l] = slugify(p.t[l]) || 'producto'; }
  if (l !== DEF) { const u = untranslated(posts.map((p) => ({ title: p.title, brand: p.brand })), l); if (u.length) console.log(`[${l}] ${u.length} títulos con palabras sin diccionario (DeepL las cubre si hay clave):`, [...new Set(u)].slice(0, 8).join(' · ')); }
}
await saveCache();

// recuentos sobre todos los posts; PAGE_LIMIT solo limita las páginas que se generan (vista previa)
const allPosts = posts.slice();
const catCount = {}; const brandCount = {};
for (const p of allPosts) { catCount[p.cat] = (catCount[p.cat] || 0) + 1; if (p.brand) brandCount[p.brand] = (brandCount[p.brand] || 0) + 1; }
const TOTAL = allPosts.length;
if (process.env.PAGE_LIMIT) posts.splice(Number(process.env.PAGE_LIMIT));
const byCat = {}; const byBrand = {};
for (const p of posts) { (byCat[p.cat] ||= []).push(p); if (p.brand) (byBrand[p.brand] ||= []).push(p); }
const brandsShown = Object.entries(byBrand).filter(([b]) => brandCount[b] >= 2).sort((a, b) => brandCount[b[0]] - brandCount[a[0]]);
const brandOk = new Set(brandsShown.map(([b]) => b));
const catsShown = CAT_KEYS.filter((k) => catCount[k] && k !== 'otros');
// páginas marca + prenda (p. ej. "Zapatillas Nike") cuando hay suficientes productos
const COMBO_MIN = SITE.comboMin || 8;
const COMBOS = new Set();
for (const [b, list] of brandsShown) {
  const n = list.reduce((a, p) => ((a[p.cat] = (a[p.cat] || 0) + 1), a), {});
  for (const [c, k] of Object.entries(n)) if (k >= COMBO_MIN && catsShown.includes(c) && n[c] < list.length) COMBOS.add(`${b}|${c}`);
}
const COMBO_T = {
  es: { t: (c, b, n) => `${c} ${b} en Hacoo: ${n} links con foto`, d: (c, b, n) => `${n} links de ${c.toLowerCase()} ${b} en Hacoo, con foto y enlace directo. Código ${SITE.code}: ${SITE.codePct}% en tu primer pedido.`, h: (c, b) => `${c} ${b} en Hacoo`, i: (c, b, n) => `${n} links de ${c.toLowerCase()} ${b} publicados en el canal, del más nuevo al más antiguo.` },
  fr: { t: (c, b, n) => `${c} ${b} sur Hacoo : ${n} liens avec photo`, d: (c, b, n) => `${n} liens ${c.toLowerCase()} ${b} sur Hacoo, avec photo et lien direct. Code ${SITE.code} : -${SITE.codePct} % sur ta première commande.`, h: (c, b) => `${c} ${b} sur Hacoo`, i: (c, b, n) => `${n} liens ${c.toLowerCase()} ${b}, du plus récent au plus ancien.` },
  en: { t: (c, b, n) => `${b} ${c} on Hacoo: ${n} links with photos`, d: (c, b, n) => `${n} ${b} ${c.toLowerCase()} links on Hacoo, with photos and direct links. Code ${SITE.code}: ${SITE.codePct}% off your first order.`, h: (c, b) => `${b} ${c} on Hacoo`, i: (c, b, n) => `${n} ${b} ${c.toLowerCase()} links, newest first.` },
  de: { t: (c, b, n) => `${b} ${c} auf Hacoo: ${n} Links mit Foto`, d: (c, b, n) => `${n} Links zu ${b} ${c} auf Hacoo, mit Foto und Direktlink. Code ${SITE.code}: ${SITE.codePct} % auf deine erste Bestellung.`, h: (c, b) => `${b} ${c} auf Hacoo`, i: (c, b, n) => `${n} Links zu ${b} ${c}, die neuesten zuerst.` },
  it: { t: (c, b, n) => `${c} ${b} su Hacoo: ${n} link con foto`, d: (c, b, n) => `${n} link ${c.toLowerCase()} ${b} su Hacoo, con foto e link diretto. Codice ${SITE.code}: ${SITE.codePct}% sul primo ordine.`, h: (c, b) => `${c} ${b} su Hacoo`, i: (c, b, n) => `${n} link ${c.toLowerCase()} ${b}, dal più recente.` },
};
const weekAgo = NOW - 7 * 864e5;
const hotW = posts.filter((p) => new Date(p.date) > weekAgo).sort((a, b) => b.views - a.views).slice(0, 48);
const hot = hotW.length >= 8 ? hotW : [...posts].sort((a, b) => b.views - a.views).slice(0, 48);
const lastDate = posts[0]?.date || NOW.toISOString();

// ---------- escritura ----------
let fileCount = 0;
async function out(pathname, html) {
  const file = path.join(DIST, pathname.endsWith('/') ? pathname + 'index.html' : pathname);
  await fs.mkdir(path.dirname(file), { recursive: true });
  if (PREVIEW && file.endsWith('.html')) {
    const depth = pathname.split('/').filter(Boolean).length - (pathname.endsWith('/') ? 0 : 1);
    const up = '../'.repeat(depth) || './';
    html = html.replace(/(href|src|action)="\/(?!\/)([^"]*)"/g, (m, a, p) => {
      if (a === 'action') return `${a}="${up}${p}index.html"`;
      const [u, h = ''] = p.split('#');
      const [u2, q = ''] = u.split('?');
      const tgt = u2 === '' || u2.endsWith('/') ? u2 + 'index.html' : u2;
      return `${a}="${up}${tgt}${q ? '?' + q : ''}${h ? '#' + h : ''}"`;
    }).replace(/<body class="([^"]*)"/, `<body class="$1" data-root="${up}"`);
  }
  await fs.writeFile(file, html);
  fileCount++;
}

await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(DIST, { recursive: true });

// =====================================================================
for (const l of LANGS) {
  const L = LOCALES[l]; const T = L.t; const R = RT[l]; const CFG = SITE.langs[l] || {};
  const members = CFG.members || null;
  const channelUrl = CFG.channelUrl || null;
  const botUrl = `${SITE.bot}?start=web_${l}`;
  const catName = (k) => (L.cats[k] || L.cats.otros)[1];
  const dShort = (iso) => new Intl.DateTimeFormat(L.intl, { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' }).format(new Date(iso)).replace('.', '');
  const dLong = (iso) => new Intl.DateTimeFormat(L.intl, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }).format(new Date(iso));
  const num = (n) => n.toLocaleString(L.intl, { useGrouping: 'always' });
  const title = (p) => p.t[l];

  const ext = (href, cls, inner, label = '') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="sponsored nofollow noopener"${label ? ` aria-label="${esc(label)}"` : ''}>${inner}</a>`;
  const media = (p, big = false) => {
    const ph = `<span class="ph" data-c="${p.cat}">${CAT_ICON[p.cat] || CAT_ICON.otros}<b>${esc(p.brand && brandOk.has(p.brand) ? p.brand : catName(p.cat))}</b></span>`;
    if (!p.img) return ph;
    return `<img src="${esc(p.img)}" alt="${esc(title(p))}" ${big ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.replaceWith(this.nextElementSibling.content.cloneNode(true))"><template>${ph}</template>`;
  };
  const card = (p) => `<article class="card rv">
<a class="cm" href="${R.p(p)}">${media(p)}</a>
<button class="fav" data-id="${p.id}" aria-label="${esc(T.save)}: ${esc(title(p))}">${I.heart}</button>
<div class="cb">
<p class="ck">${p.brand && brandOk.has(p.brand) ? `<a href="${R.brand(p.brand)}">${esc(p.brand)}</a>` : `<a href="${R.cat(p.cat)}">${esc(catName(p.cat))}</a>`}</p>
<h3><a href="${R.p(p)}">${esc(title(p))}</a></h3>
<p class="cs"><time datetime="${p.date}" data-rel>${dShort(p.date)}</time>${p.views ? `<span>${I.eye}${fmtN(p.views)}</span>` : ''}</p>
${ext(p.link, 'go', `${T.seeOn} ${I.ext}`, T.seeOnAria(title(p)))}
</div></article>`;
  const grid = (list) => `<div class="grid">${list.map(card).join('')}</div>`;
  const pager = (base, page, total) => {
    if (total <= 1) return '';
    const link = (n) => (n === 1 ? base : `${base}${n}/`);
    const nums = [];
    for (let n = 1; n <= total; n++) if (n === 1 || n === total || Math.abs(n - page) <= 2) nums.push(n); else if (nums.at(-1) !== '…') nums.push('…');
    return `<nav class="pager" aria-label="${T.pages}">${page > 1 ? `<a href="${link(page - 1)}" rel="prev">← ${T.prev}</a>` : ''}${nums.map((n) => (n === '…' ? '<span>…</span>' : n === page ? `<b aria-current="page">${n}</b>` : `<a href="${link(n)}">${n}</a>`)).join('')}${page < total ? `<a href="${link(page + 1)}" rel="next">${T.next} →</a>` : ''}</nav>`;
  };
  const codeTicket = (small = false) => `<div class="tk rv${small ? ' sm' : ''}"><span class="shine"></span><div><span class="tkl">${T.codeLabel}</span><strong class="tkc">${SITE.code}</strong></div><button class="cp" data-copy="${SITE.code}">${I.copy}<span>${T.copy}</span></button></div>`;
  const crumbs = (items) => `<nav class="bc" aria-label="${T.crumbs}"><a href="${R.home}">${T.home}</a>${items.map(([n, h]) => (h ? ` / <a href="${h}">${esc(n)}</a>` : ` / <span>${esc(n)}</span>`)).join('')}</nav>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[T.home, R.home], ...items].map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(h ? { item: SITE.url + h } : {}) })) }).replace(/</g, '\\u003c')}</script>`;
  const JSI = { save: T.save, saved: T.saved, copy: T.copy, copied: T.copied, toast: T.toast, searching: T.searching, typeIt: T.typeIt, more: T.moreBtn, seeOn: T.seeOn, rel: { now: T.rel.now, min: T.rel.min('{n}'), h: T.rel.h('{n}'), yday: T.rel.yday, days: T.rel.days('{n}') }, res: T.results('{n}', ''), resQ: T.results('{n}', '{q}'), intl: L.intl, cats: Object.fromEntries(CAT_KEYS.map((k) => [k, catName(k)])), lp: pre(l).slice(1) ? pre(l).slice(1) + '/' : '' };

  // ---------- layout ----------
  const layout = ({ title: ttl, desc, pathname, body, image, alt = null, noindex = false, home = false }) => {
    const canon = SITE.url + pathname;
    const og = image ? (image.startsWith('http') ? image : SITE.url + image) : SITE.url + '/og.png';
    const altLinks = alt ? Object.entries(alt).map(([al, u]) => `<link rel="alternate" hreflang="${LOCALES[al].htmlLang.slice(0, 2)}" href="${SITE.url}${u}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE.url}${alt[DEF]}">` : '';
    const sw = LANGS.length > 1 ? `<details class="lsw"><summary aria-label="${T.lang}">${L.short}</summary><div>${LANGS.map((al) => `<a href="${alt ? alt[al] : RT[al].home}" hreflang="${al}" lang="${LOCALES[al].htmlLang}"${al === l ? ' aria-current="true"' : ''}>${LOCALES[al].short}<span>${LOCALES[al].label}</span></a>`).join('')}</div></details>` : '';
    return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ttl)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
${altLinks}
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="${T.siteName}"><meta property="og:locale" content="${L.og}">
<meta property="og:title" content="${esc(ttl)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0a0a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-192.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${T.siteName}" href="${pre(l)}/rss.xml">
<link rel="preload" href="/assets/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<script>document.documentElement.classList.add('js')${/pages\.dev/.test(SITE.url) ? '' : `;if(/\\.pages\\.dev$/.test(location.hostname))location.replace(${JSON.stringify(SITE.url)}+location.pathname+location.search)`}</script>
</head>
<body class="${home ? 'home' : ''}">
<div class="prog" aria-hidden="true"></div>
<a class="skip" href="#main">${T.skip}</a>
<header class="top">
<div class="wrap tb">
<a class="logo" href="${R.home}" aria-label="${T.siteName}"><span class="lg">H</span><span>Hacoo Links <em>${T.logoB}</em></span></a>
<form class="hs" action="${R.search}" role="search"><label class="vh" for="q-top">${T.search}</label>${I.search}<input id="q-top" name="q" type="search" placeholder="${esc(T.searchPh)}" autocomplete="off"></form>
<nav class="nav" aria-label="Menu">
<a href="${R.new}">${T.nav[0]}</a><a href="${R.hot}">${T.nav[1]}</a><a href="${R.cats}">${T.nav[2]}</a><a href="${R.brands}">${T.nav[3]}</a><a href="${R.code}">${T.nav[4]}</a>
</nav>
${sw}
${channelUrl ? `<a class="tg" href="${channelUrl}" rel="noopener">${I.send}<span>${T.channel}</span></a>` : `<a class="tg" href="${botUrl}" rel="noopener">${I.camera}<span>${T.bot}</span></a>`}
</div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
<div class="wrap fg">
<div><a class="logo" href="${R.home}"><span class="lg">H</span><span>Hacoo Links <em>${T.logoB}</em></span></a>
<p>${T.footAbout} <time datetime="${lastDate}">${dShort(lastDate)}</time>.</p>
${LANGS.length > 1 ? `<p class="flangs">${LANGS.map((al) => `<a href="${alt ? alt[al] : RT[al].home}" hreflang="${al}">${LOCALES[al].label}</a>`).join('')}</p>` : ''}</div>
<div><h2>${T.explore}</h2><a href="${R.new}">${T.nav[0]}</a><a href="${R.hot}">${T.nav[1]}</a><a href="${R.cats}">${T.nav[2]}</a><a href="${R.brands}">${T.nav[3]}</a><a href="${R.favs}">${T.favs}</a></div>
<div><h2>${T.help}</h2><a href="${R.code}">${T.codeLink}</a>${L.guides.map((g) => `<a href="${R.guide(g.key)}">${esc(g.short)}</a>`).join('')}<a href="${R.bot}">${T.botSearch}</a><a href="${R.about}">${L.about.nav}</a><a href="${R.contact}">${L.contact.nav}</a></div>
<div><h2>${T.legalH}</h2>${['privacy', 'cookies'].map((k) => `<a href="${R.legal(k)}">${esc(L.legal[k].title)}</a>`).join('')}</div>
</div>
</footer>
<nav class="bar" aria-label="App">
<a href="${R.home}">${I.home}<span>${T.home}</span></a><a href="${R.search}">${I.search}<span>${T.search}</span></a><a href="${R.favs}">${I.heart}<span>${T.favs}</span></a><a href="${botUrl}" rel="noopener">${I.camera}<span>${T.bot}</span></a>
</nav>
<script>window.L=${JSON.stringify(JSI).replace(/</g, '\\u003c')}</script>
<script src="/assets/app.js" defer></script>
${process.env.CF_BEACON ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${process.env.CF_BEACON}"}'></script>` : ''}
</body>
</html>`;
  };

  const itemList = (list, from = 0) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: from + i + 1, url: SITE.url + R.p(p), name: title(p) })) }).replace(/</g, '\\u003c')}</script>`;
  const listPages = async (base, list, meta, altFn) => {
    const per = SITE.perPage;
    const total = Math.max(1, Math.ceil(list.length / per));
    for (let pg = 1; pg <= total; pg++) {
      const pathname = pg === 1 ? base : `${base}${pg}/`;
      await out(pathname, layout({
        title: pg === 1 ? `${meta.title} | ${T.siteName}` : `${meta.title} · ${T.page} ${pg}`, desc: meta.desc, pathname,
        alt: altFn ? alts((r, al) => (pg === 1 ? altFn(r, al) : `${altFn(r, al)}${pg}/`)) : null,
        body: `<section class="band"><div class="wrap">${crumbs(meta.crumbs)}<div class="lh"><h1>${esc(meta.h1)}</h1><p>${meta.intro}</p></div>${meta.extra || ''}${grid(list.slice((pg - 1) * per, pg * per))}${pager(base, pg, total)}${itemList(list.slice((pg - 1) * per, pg * per), (pg - 1) * per)}</div></section>`,
      }));
    }
  };

  // ---------- HOME ----------
  {
    const latest = posts.slice(0, 14);
    const stage = posts.slice(0, 5);
    const star = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor"/></svg>';
    const mq = (list, cls) => `<div class="mq ${cls}" aria-hidden="true"><div class="mqt">${[...list, ...list].map((t, i) => `<span class="${i % 2 ? 'o' : ''}">${esc(t)}</span>${star}`).join('')}</div></div>`;
    const toast = posts.slice(0, 10).map((p) => ({ t: title(p), d: p.date, u: R.p(p) }));
    const body = `
<section class="hero">
<div class="bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><span class="gridl"></span><span class="grain"></span></div>
<div class="wrap hg">
<div class="hx">
<p class="live rv"><i></i>${T.live(num(TOTAL))} <time datetime="${lastDate}" data-rel>${dShort(lastDate)}</time></p>
<h1 class="rv">${T.heroTitle} <span class="rot" data-w="${esc(JSON.stringify(T.rot.slice(1)))}"><span>${esc(T.rot[0])}</span></span></h1>
<p class="lead rv">${members ? T.lead(members) : T.leadNoCh}</p>
<form class="bigs rv" action="${R.search}" role="search"><label class="vh" for="q-hero">${T.search}</label>${I.search}<input id="q-hero" name="q" type="search" placeholder="${esc(T.heroPh)}" autocomplete="off"><button class="mag">${T.searchBtn}</button></form>
<p class="pop rv">${T.pop.map((t) => `<a href="${R.search}?q=${encodeURIComponent(t.toLowerCase())}">${t}</a>`).join('')}</p>
</div>
<div class="stage" aria-hidden="true">
<div class="stg">${stage.map((p, i) => `<a class="sc sc${i}" href="${R.p(p)}" tabindex="-1">${media(p)}<span class="scl"><b>${esc(title(p))}</b><time datetime="${p.date}" data-rel>${dShort(p.date)}</time></span></a>`).join('')}</div>
<div class="chip c1">${I.fire}<span><b>${fmtN(stage[0]?.views || 0)}</b> ${T.views}</span></div>
<div class="chip c2" role="button" tabindex="0" data-copy="${SITE.code}"><span class="tkc">${SITE.code}</span><span>−${SITE.codePct}% · <span>${T.copyShort}</span></span></div>
${members ? `<div class="chip c3">${I.send}<span><b>${members}</b> ${T.inChannel}</span></div>` : `<div class="chip c3">${I.camera}<span>${T.botKick}</span></div>`}
</div>
</div>
<a class="scrollhint" href="#nuevo" aria-label="${T.down}"><i></i></a>
</section>
${mq(brandsShown.slice(0, 14).map(([b]) => b), 'a')}
<section class="band" id="nuevo"><div class="wrap">
<div class="sh rv"><h2>${T.latestH}</h2><div class="ctl"><button class="arr" data-dir="-1" aria-label="${T.prev}">←</button><button class="arr" data-dir="1" aria-label="${T.next}">→</button><a href="${R.new}">${T.seeAll}</a></div></div>
<div class="rail" tabindex="0">${latest.map(card).join('')}</div>
</div></section>
<section class="stats"><div class="wrap sg">
<div class="rv"><b data-count="${TOTAL}">${num(TOTAL)}</b><span>${T.stLinks}</span></div>
<div class="rv"><b data-count="${Object.values(brandCount).filter((n) => n >= 2).length}">${Object.values(brandCount).filter((n) => n >= 2).length}</b><span>${T.stBrands}</span></div>
${members ? `<div class="rv"><b data-count="${Math.round(parseInt(members.replace(/\D/g, ''), 10) / 1000)}" data-suffix=" K">${Math.round(parseInt(members.replace(/\D/g, ''), 10) / 1000)} K</b><span>${T.stMembers}</span></div>` : `<div class="rv"><b data-count="${catsShown.length}">${catsShown.length}</b><span>${T.nav[2].toLowerCase()}</span></div>`}
<div class="rv"><b data-count="25" data-suffix="+">25+</b><span>${T.stDay}</span></div>
</div></section>
<section class="band"><div class="wrap">
<div class="sh rv"><h2>${I.fire}${T.hotH}</h2><a href="${R.hot}">${T.hotAll}</a></div>
<ol class="rank">${hot.slice(0, 8).map((p, i) => `<li class="rv"><span class="rn">${String(i + 1).padStart(2, '0')}</span>${card(p)}</li>`).join('')}</ol>
</div></section>
${mq(catsShown.map(catName), 'b')}
<section class="band"><div class="wrap">
<div class="sh rv"><h2>${T.catsH}</h2><a href="${R.cats}">${T.all}</a></div>
<div class="cats">${catsShown.map((k) => `<a href="${R.cat(k)}" class="cat rv" data-c="${k}"><span class="ci">${CAT_ICON[k]}</span><span class="cn">${catName(k)}</span><b>${T.linksN(catCount[k])}</b><span class="ca">→</span></a>`).join('')}</div>
</div></section>
<section class="band"><div class="wrap">
<div class="sh rv"><h2>${T.brandsH}</h2><a href="${R.brands}">${T.all}</a></div>
<div class="brands">${brandsShown.slice(0, 24).map(([b, li]) => `<a class="rv" href="${R.brand(b)}"><span>${esc(b)}</span><b>${brandCount[b]}</b></a>`).join('')}</div>
</div></section>
<section class="band botb"><div class="wrap botg">
<div class="rv"><p class="kick">${T.botKick}</p><h2>${T.botH}</h2><p>${T.botP}</p>
<div class="btns"><a class="btn y mag" href="${botUrl}" rel="noopener">${I.camera}${T.openBot}</a>${channelUrl ? `<a class="btn o" href="${channelUrl}" rel="noopener">${I.send}${T.channel}</a>` : ''}${CFG.whatsappUrl ? `<a class="btn o" href="${CFG.whatsappUrl}" rel="noopener">${I.wa}WhatsApp</a>` : ''}</div></div>
<div class="phone rv" aria-hidden="true"><div class="ph-top"><span class="av">H</span><span><b>Hacoo Links Bot</b><small>bot</small></span></div><div class="chat">
<p class="m me">${I.camera} ${T.chatFile}</p><p class="m typing"><i></i><i></i><i></i></p><p class="m it">${T.chat1}</p>
${hot.slice(0, 2).map((p) => `<p class="m it r"><span class="mini"></span>${esc(title(p))}<u>${T.seeOn}</u></p>`).join('')}
</div></div>
</div></section>
<section class="band"><div class="wrap two">
<div class="rv"><h2>${T.faqH}</h2>${L.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
<div class="rv"><h2>${T.guidesH}</h2>${codeTicket()}<ul class="gl">${L.guides.map((g) => `<li><a href="${R.guide(g.key)}"><strong>${esc(g.title)}</strong><span>${esc(g.desc)}</span></a></li>`).join('')}</ul></div>
</div></section>
<div class="toast" id="toast" aria-live="polite" hidden></div>
<script type="application/json" id="toastdata">${JSON.stringify(toast).replace(/</g, '\\u003c')}</script>
<script type="application/ld+json">${JSON.stringify([{ '@context': 'https://schema.org', '@type': 'WebSite', name: T.siteName, url: SITE.url + R.home, inLanguage: L.htmlLang, potentialAction: { '@type': 'SearchAction', target: SITE.url + R.search + '?q={q}', 'query-input': 'required name=q' } }, { '@context': 'https://schema.org', '@type': 'Organization', name: T.siteName, url: SITE.url + R.home, logo: SITE.url + '/icon-512.png', sameAs: [SITE.channelUrl, channelUrl, SITE.tiktokUrl, SITE.whatsappUrl].filter((u, i, a) => u && a.indexOf(u) === i) }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: L.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }]).replace(/</g, '\\u003c')}</script>`;
    await out(R.home, layout({ title: T.homeT(num(TOTAL)), desc: T.homeD(num(TOTAL)), pathname: R.home, body, home: true, alt: alts((r) => r.home) }));
  }

  // ---------- LISTADOS ----------
  await listPages(R.new, posts, { title: T.newT, desc: T.newD, h1: T.newH, intro: T.newI, crumbs: [[T.newH]] }, (r) => r.new);
  await out(R.hot, layout({ title: `${T.hotT} | ${T.siteName}`, desc: T.hotD, pathname: R.hot, alt: alts((r) => r.hot), body: `<section class="band"><div class="wrap">${crumbs([[T.hotH1]])}<div class="lh"><h1>${T.hotH1}</h1><p>${T.hotI}</p></div><ol class="rank">${hot.map((p, i) => `<li class="rv"><span class="rn">${String(i + 1).padStart(2, '0')}</span>${card(p)}</li>`).join('')}</ol></div></section>` }));
  await out(R.cats, layout({ title: `${T.catsT} | ${T.siteName}`, desc: T.catsD, pathname: R.cats, alt: alts((r) => r.cats), body: `<section class="band"><div class="wrap">${crumbs([[T.catsH1]])}<div class="lh"><h1>${T.catsH1}</h1><p>${T.catsI}</p></div><div class="cats">${catsShown.map((k) => `<a href="${R.cat(k)}" class="cat rv" data-c="${k}"><span class="ci">${CAT_ICON[k]}</span><span class="cn">${catName(k)}</span><b>${T.linksN(catCount[k])}</b><span class="ca">→</span></a>`).join('')}</div></div></section>` }));
  for (const k of catsShown) {
    const list = byCat[k] || []; const cn = catName(k);
    const top = Object.entries(list.reduce((a, p) => (p.brand && brandOk.has(p.brand) ? ((a[p.brand] = (a[p.brand] || 0) + 1), a) : a), {})).sort((a, b) => b[1] - a[1]).slice(0, 10);
    await listPages(R.cat(k), list, { title: T.catT(cn, catCount[k]), desc: T.catD(cn, catCount[k]), h1: T.catH1(cn), intro: T.catI(cn, catCount[k]), crumbs: [[T.catsH1, R.cats], [cn]], extra: top.length ? `<div class="chips">${top.map(([b, n]) => `<a href="${R.brand(b)}">${esc(b)} <b>${n}</b></a>`).join('')}</div>` : '' }, (r) => r.cat(k));
  }
  await out(R.brands, layout({ title: `${T.brandsT} | ${T.siteName}`, desc: T.brandsD, pathname: R.brands, alt: alts((r) => r.brands), body: `<section class="band"><div class="wrap">${crumbs([[T.brandsH1]])}<div class="lh"><h1>${T.brandsH1}</h1><p>${T.brandsI(brandsShown.length).replace('{search}', R.search)}</p></div><div class="brands">${[...brandsShown].sort((a, b) => a[0].localeCompare(b[0], L.intl)).map(([b]) => `<a class="rv" href="${R.brand(b)}"><span>${esc(b)}</span><b>${brandCount[b]}</b></a>`).join('')}</div></div></section>` }));
  const CX = COMBO_T[l] || COMBO_T.es;
  for (const [b, list] of brandsShown) {
    const cats = Object.entries(list.reduce((a, p) => ((a[p.cat] = (a[p.cat] || 0) + 1), a), {})).sort((x, y) => y[1] - x[1]);
    const has = (c) => COMBOS.has(`${b}|${c}`);
    await listPages(R.brand(b), list, { title: T.brandT(b, brandCount[b]), desc: T.brandD(b), h1: T.brandH1(b), intro: esc(T.brandI(b, brandCount[b])), crumbs: [[T.brandsH1, R.brands], [b]], extra: cats.length > 1 ? `<div class="chips">${cats.map(([c, n]) => (has(c) ? `<a href="${R.combo(b, c)}">${catName(c)} <b>${n}</b></a>` : `<span>${catName(c)} <b>${n}</b></span>`)).join('')}</div>` : '' }, (r) => r.brand(b));
    for (const [c, n] of cats) {
      if (!has(c)) continue;
      const cn = catName(c);
      await listPages(R.combo(b, c), list.filter((p) => p.cat === c), { title: CX.t(cn, b, n), desc: CX.d(cn, b, n), h1: CX.h(cn, b), intro: esc(CX.i(cn, b, n)), crumbs: [[T.brandsH1, R.brands], [b, R.brand(b)], [cn]], extra: `<div class="chips"><a href="${R.brand(b)}">${esc(b)}</a><a href="${R.cat(c)}">${cn}</a></div>` }, (r) => r.combo(b, c));
    }
  }

  // ---------- FICHAS ----------
  for (const p of posts) {
    const cn = catName(p.cat);
    const related = [...(p.brand ? byBrand[p.brand].filter((x) => x.cat === p.cat && x.id !== p.id) : []), ...byCat[p.cat].filter((x) => x.id !== p.id && x.brand !== p.brand)].slice(0, 8);
    const showBrand = p.brand && brandOk.has(p.brand);
    const body = `<section class="band"><div class="wrap">
${crumbs([[cn, R.cat(p.cat)], [title(p)]])}
<div class="pd">
<div class="pm">${media(p, true)}</div>
<div class="pi">
<p class="ck">${showBrand ? `<a href="${R.brand(p.brand)}">${esc(p.brand)}</a> · ` : ''}<a href="${R.cat(p.cat)}">${cn}</a></p>
<h1>${esc(title(p))}</h1>
<p class="cs big"><span>${T.published} <time datetime="${p.date}">${dLong(p.date)}</time></span>${p.views ? `<span>${I.eye}${fmtN(p.views)} ${T.viewsCh}</span>` : ''}</p>
${ext(p.link, 'cta', `${T.seeOn} ${I.ext}`)}
<p class="aff">${T.aff}</p>
${codeTicket(true)}
<div class="acts"><button class="btn o fav-l" data-id="${p.id}">${I.heart}<span>${T.save}</span></button><a class="btn o" href="${botUrl}" rel="noopener">${I.camera}${T.similar}</a>${l === DEF ? `<a class="btn o" href="${SITE.channelUrl}/${p.id}" rel="noopener">${I.send}${T.seePost}</a>` : ''}</div>
</div></div>
${related.length ? `<div class="sh"><h2>${T.related}</h2><a href="${R.cat(p.cat)}">${T.more(cn)}</a></div>${grid(related)}` : ''}
</div></section>`;
    await out(R.p(p), layout({ title: `${T.pT(title(p))} | ${T.siteName}`, desc: T.pD(title(p), dShort(p.date)), pathname: R.p(p), body, image: p.img, alt: alts((r) => r.p(p)) }));
  }

  // ---------- BUSCADOR, GUARDADOS, BOT, CÓDIGO, GUÍAS, LEGAL ----------
  await out(R.search, layout({ title: `${T.searchT} | ${T.siteName}`, desc: T.searchD, pathname: R.search, noindex: true, alt: alts((r) => r.search), body: `<section class="band"><div class="wrap">
<div class="lh"><h1>${T.search}</h1></div>
<form class="bigs" id="sform" role="search"><label class="vh" for="q">${T.search}</label>${I.search}<input id="q" name="q" type="search" placeholder="${esc(T.searchPh2)}" autocomplete="off" autofocus><button>${T.searchBtn}</button></form>
<div class="chips" id="sfilt"><button data-cat="" class="on">${T.everything}</button>${catsShown.map((k) => `<button data-cat="${k}">${catName(k)}</button>`).join('')}</div>
<p id="sinfo" class="note" aria-live="polite">${T.typeIt}</p>
<div class="grid" id="sres"></div>
<div id="sempty" hidden class="empty"><h2>${T.notFoundH}</h2><p>${T.notFoundP}</p><a class="btn y" href="${botUrl}" rel="noopener">${I.camera}${T.searchBot}</a></div>
</div></section>` }));
  await out(R.favs, layout({ title: `${T.favsT} | ${T.siteName}`, desc: T.favsP, pathname: R.favs, noindex: true, alt: alts((r) => r.favs), body: `<section class="band"><div class="wrap"><div class="lh"><h1>${T.favsT}</h1><p>${T.favsP}</p></div><div class="grid" id="favs"></div><div id="favempty" class="empty" hidden><h2>${T.favsEmpty}</h2><p><a href="${R.new}">${T.seeNew}</a></p></div></div></section>` }));
  await out(R.bot, layout({ title: `${T.botT} | ${T.siteName}`, desc: T.botD, pathname: R.bot, alt: alts((r) => r.bot), body: `<section class="band"><div class="wrap narrow">${crumbs([[T.botSearch]])}<div class="lh"><h1>${T.botH1}</h1></div><div class="prose">${T.botBody}</div><div class="btns"><a class="btn y" href="${botUrl}" rel="noopener">${I.camera}${T.openBot}</a></div></div></section>` }));
  await out(R.code, layout({ title: `${L.code.title} | ${T.siteName}`, desc: L.code.desc, pathname: R.code, alt: alts((r) => r.code), body: `<section class="band"><div class="wrap narrow">${crumbs([[T.codeLink]])}<div class="lh"><h1>${esc(L.code.title)}</h1></div>${codeTicket()}<div class="prose">${L.code.body}</div></div></section>` }));
  await out(R.guides, layout({ title: `${T.guidesT} | ${T.siteName}`, desc: T.guidesD, pathname: R.guides, alt: alts((r) => r.guides), body: `<section class="band"><div class="wrap narrow">${crumbs([[T.guidesH]])}<div class="lh"><h1>${T.guidesH}</h1></div><ul class="gl">${L.guides.map((g) => `<li><a href="${R.guide(g.key)}"><strong>${esc(g.title)}</strong><span>${esc(g.desc)}</span></a></li>`).join('')}</ul></div></section>` }));
  // SOBRE NOSOTROS y CONTACTO
  {
    const A = L.about; const K = L.contact;
    const icons = [I.search, I.menu, I.send, CAT_ICON.otros];
    const tgBtns = `<div class="btns">${channelUrl ? `<a class="btn y mag" href="${channelUrl}" rel="noopener">${I.send}${T.channel}</a>` : ''}<a class="btn ${channelUrl ? 'o' : 'y'}" href="${botUrl}" rel="noopener">${I.camera}${T.openBot}</a></div>`;
    await out(R.about, layout({ title: `${A.title} | ${T.siteName}`, desc: A.desc, pathname: R.about, alt: alts((r) => r.about), body: `
<section class="band pagehero"><div class="wrap narrow">${crumbs([[A.title]])}<p class="kick rv">${A.title}</p><h1 class="rv">${esc(A.h1)}</h1><p class="lead2 rv">${esc(A.lead)}</p></div></section>
<section class="stats"><div class="wrap sg">
<div class="rv"><b data-count="${TOTAL}">${num(TOTAL)}</b><span>${T.stLinks}</span></div>
<div class="rv"><b data-count="${Object.values(brandCount).filter((n) => n >= 2).length}">${Object.values(brandCount).filter((n) => n >= 2).length}</b><span>${T.stBrands}</span></div>
${members ? `<div class="rv"><b data-count="${Math.round(parseInt(members.replace(/\D/g, ''), 10) / 1000)}" data-suffix=" K">${Math.round(parseInt(members.replace(/\D/g, ''), 10) / 1000)} K</b><span>${T.stMembers}</span></div>` : `<div class="rv"><b data-count="${catsShown.length}">${catsShown.length}</b><span>${T.nav[2].toLowerCase()}</span></div>`}
<div class="rv"><b data-count="25" data-suffix="+">25+</b><span>${T.stDay}</span></div>
</div></section>
<section class="band"><div class="wrap">
<div class="sh rv"><h2>${esc(A.doH)}</h2></div>
<div class="feats">${A.do.map(([h, t], i) => `<div class="feat rv"><span class="fi">${icons[i]}</span><span class="fn">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div>
</div></section>
<section class="band"><div class="wrap two">
<div class="rv"><h2>${esc(A.notH)}</h2><ul class="nots">${A.not.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
<div class="ctaBox rv"><h2>${esc(A.ctaH)}</h2><p>${esc(A.ctaP)}</p>${tgBtns}<p class="small"><a href="${R.contact}">${K.nav} →</a></p></div>
</div></section>` }));
    const rIcons = [I.ext, I.camera, I.send];
    await out(R.contact, layout({ title: `${K.title} | ${T.siteName}`, desc: K.desc, pathname: R.contact, alt: alts((r) => r.contact), body: `
<section class="band pagehero"><div class="wrap narrow">${crumbs([[K.title]])}<p class="kick rv">${K.title}</p><h1 class="rv">${esc(K.h1)}</h1><p class="lead2 rv">${esc(K.lead)}</p>
<a class="tgbig rv mag" href="${SITE.contactUrl}" rel="noopener"><span class="tgi">${I.send}</span><span><b>${esc(K.btn)}</b><small>@${esc(SITE.contactUrl.split("/").pop())}</small></span><span class="ca2">→</span></a>
</div></section>
<section class="band"><div class="wrap">
<div class="feats f3">${K.reasons.map(([h, t], i) => `<div class="feat rv"><span class="fi">${rIcons[i]}</span><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div>
</div></section>
<section class="band"><div class="wrap narrow">
<h2 class="rv">${esc(K.beforeH)}</h2>
<ul class="gl">${K.before.map(([h, t], i) => `<li class="rv"><a href="${[SITE.contactUrl, R.code, botUrl][i]}"${i !== 1 ? ' rel="noopener"' : ''}><strong>${esc(h)}</strong><span>${esc(t)}</span></a></li>`).join('')}</ul>
</div></section>` }));
  }

  // guías: tokens [[...]] → rutas, listas automáticas, relacionadas y datos estructurados
  const relH = { es: 'Sigue leyendo', fr: 'Pour aller plus loin', en: 'Keep reading', it: 'Continua a leggere', de: 'Weiterlesen', pt: 'Continua a ler' }[l] || 'Guides';
  const resolve = (html) => html.replace(/\[\[(\w+)(?::([\w-]+))?\]\]/g, (m, k, a) => {
    if (k === 'g') return R.guide(a) || R.guides;
    if (k === 'cat') return catsShown.includes(a) ? R.cat(a) : R.cats;
    return { code: R.code, bot: R.bot, brands: R.brands, cats: R.cats, new: R.new, hot: R.hot, contact: R.contact, search: R.search, favs: R.favs }[k] || m;
  });
  const autoBlock = (g) => {
    if (g.auto === 'brands') return `<ul class="gl">${brandsShown.slice(0, 16).map(([b]) => `<li><a href="${R.brand(b)}"><strong>${esc(b)}</strong><span>${num(brandCount[b])}</span></a></li>`).join('')}</ul>`;
    if (g.auto === 'sneakers') { const top = posts.filter((p) => p.cat === 'zapatillas').sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 12); return top.length ? grid(top) : ''; }
    return '';
  };
  for (const g of L.guides) {
    const rel = L.guides.filter((x) => x.key !== g.key).slice(0, 3);
    const relBlock = `<h2>${relH}</h2><ul class="gl">${rel.map((x) => `<li><a href="${R.guide(x.key)}"><strong>${esc(x.title)}</strong><span>${esc(x.desc)}</span></a></li>`).join('')}</ul>`;
    const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, inLanguage: L.htmlLang, datePublished: g.date || '2026-06-01', dateModified: NOW.toISOString().slice(0, 10), mainEntityOfPage: SITE.url + R.guide(g.key), author: { '@type': 'Organization', name: T.siteName, url: SITE.url }, publisher: { '@type': 'Organization', name: T.siteName, url: SITE.url } })}</script>`;
    await out(R.guide(g.key), layout({ title: `${g.title} | ${T.siteName}`, desc: g.desc, pathname: R.guide(g.key), alt: alts((r) => r.guide(g.key)), body: `<section class="band"><div class="wrap narrow">${crumbs([[T.guidesH, R.guides], [g.short]])}<article class="prose"><h1>${esc(g.title)}</h1>${resolve(g.body)}${autoBlock(g)}${relBlock}</article>${codeTicket(true)}${ld}</div></section>` }));
  }
  for (const k of ['privacy', 'cookies']) {
    const lg = L.legal[k];
    await out(R.legal(k), layout({ title: `${lg.title} | ${T.siteName}`, desc: `${lg.title} · ${T.siteName}`, pathname: R.legal(k), noindex: true, alt: alts((r) => r.legal(k)), body: `<section class="band"><div class="wrap narrow"><article class="prose"><h1>${esc(lg.title)}</h1>${lg.body}</article></div></section>` }));
  }
  await out(`${pre(l)}/404.html`, layout({ title: `${T.e404T} | ${T.siteName}`, desc: T.e404T, pathname: `${pre(l)}/404`, noindex: true, body: `<section class="band"><div class="wrap narrow"><div class="lh"><h1>${T.e404H}</h1><p>${T.e404P}</p></div><form class="bigs" action="${R.search}" role="search"><input name="q" type="search" placeholder="${esc(T.what)}" aria-label="${T.search}"><button>${T.searchBtn}</button></form></div></section>` }));

  // índice del buscador y RSS de este idioma
  // índice compacto: app.js reconstruye url, foto, fecha y enlace completo
  const words = (str) => norm(str).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(Boolean);
  const idx = posts.map((p) => {
    const inT = new Set(words(title(p)));
    const extra = [...new Set(words(`${p.title} ${p.brand || ''} ${p.text.split('\n')[0]} ${catName(p.cat)} ${LOCALES.es.cats[p.cat]?.[1] || ''}`))].filter((w) => !inT.has(w));
    const o = { i: p.id, t: title(p), s: p.slug[l], c: p.cat, d: Math.round(Date.parse(p.date) / 1000), l: p.link.replace('https://c.onlyaff.app/', '~') };
    if (p.brand && brandOk.has(p.brand)) o.b = p.brand;
    if (p.views) o.v = p.views;
    if (p.img) o.m = p.img.startsWith('/img/') ? 1 : p.img;
    if (extra.length) o.k = extra.join(' ');
    return o;
  });
  await out(`${pre(l)}/search.json`, JSON.stringify(idx));
  {
    const dest = { c: Object.fromEntries(catsShown.map((k) => [k, R.cat(k)])), b: Object.fromEntries(brandsShown.map(([b]) => [b, R.brand(b)])), n: R.new };
    await out(`${pre(l)}/p/404.html`, layout({ title: `${T.e404T} | ${T.siteName}`, desc: T.e404T, pathname: `${pre(l)}/p/404`, noindex: true, body: `<section class="band"><div class="wrap narrow"><div class="lh"><h1>${T.e404H}</h1><p>${T.e404P}</p></div><p class="btns"><a class="btn y" href="${R.new}">${T.seeNew}</a></p></div></section>
<script>(function(){var D=${JSON.stringify(dest).replace(/</g, '\\u003c')};var m=[0,parseInt(location.pathname.split('/p/')[1]||'',10)];if(!m[1])return;fetch('/retired.json').then(function(r){return r.json()}).then(function(R){var x=R[m[1]];var u=(x&&((x[1]&&D.b[x[1]])||D.c[x[0]]))||D.n;location.replace(u)}).catch(function(){location.replace(D.n)})})()</script>` }));
  }
  await out(`${pre(l)}/rss.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${T.siteName}</title><link>${SITE.url}${R.home}</link><description>${esc(T.homeD(num(posts.length)))}</description><language>${L.htmlLang.toLowerCase()}</language>${posts.slice(0, 50).map((p) => `<item><title>${esc(title(p))}</title><link>${SITE.url}${R.p(p)}</link><guid>${SITE.url}${R.p(p)}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`);
}
// =====================================================================

// ---------- sitemap, robots y estáticos ----------
await out('/retired.json', JSON.stringify(Object.fromEntries(retired.slice(0, 30000).map((p) => [p.id, p.brand && brandOk.has(p.brand) ? [p.cat, p.brand] : [p.cat]]))));
// 301 de las fichas retiradas más recientes en español (Cloudflare admite 2.000 reglas fijas)
{
  const R = RT[DEF];
  const live = new Map(posts.map((p) => [p.id, p]));
  // un duplicado va a la ficha que se queda; el resto, a su marca o prenda
  const to = (p) => (p.dupOf && live.has(p.dupOf) ? R.p(live.get(p.dupOf)) : p.brand && brandOk.has(p.brand) ? R.brand(p.brand) : catsShown.includes(p.cat) ? R.cat(p.cat) : R.new);
  const rules = retired.filter((p) => !live.has(p.id)).slice(0, 1900).map((p) => `/p/${p.id}-${slugify(p.title) || 'producto'}/ ${to(p)} 301`);
  await out('/_redirects', rules.join('\n') + '\n');
  console.log(`Redirecciones 301: ${rules.length} · fichas retiradas en total: ${retired.length}`);
}
const sm = [];
for (const l of LANGS) {
  const R = RT[l]; const L = LOCALES[l];
  sm.push(R.home, R.new, R.hot, R.cats, R.brands, R.code, R.guides, R.bot, R.about, R.contact, ...L.guides.map((g) => R.guide(g.key)), ...catsShown.map((k) => R.cat(k)), ...brandsShown.map(([b]) => R.brand(b)), ...[...COMBOS].map((x) => { const [b, c] = x.split('|'); return R.combo(b, c); }));
}
const smPosts = LANGS.flatMap((l) => posts.map((p) => `<url><loc>${SITE.url}${RT[l].p(p)}</loc><lastmod>${p.date.slice(0, 10)}</lastmod>${p.img && p.img.startsWith('/') ? `<image:image><image:loc>${SITE.url}${p.img}</image:loc></image:image>` : ''}</url>`));
await out('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sm.map((u) => `<url><loc>${SITE.url}${u}</loc><lastmod>${lastDate.slice(0, 10)}</lastmod></url>`).join('\n')}\n${smPosts.join('\n')}\n</urlset>`);
await out('/robots.txt', `User-agent: *\nAllow: /\n${LANGS.map((l) => `Disallow: ${RT[l].search}\nDisallow: ${RT[l].favs}`).join('\n')}\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
await out('/manifest.webmanifest', JSON.stringify({ name: SITE.name, short_name: SITE.short, start_url: '/', display: 'standalone', background_color: '#0a0a0a', theme_color: '#0a0a0a', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
await out('/_headers', `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/img/*\n  Cache-Control: public, max-age=31536000, immutable\n/*search.json\n  Cache-Control: public, max-age=300\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex\nhttps://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);

await fs.mkdir(path.join(DIST, 'assets'), { recursive: true });
await fs.copyFile(path.join(ROOT, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'), path.join(DIST, 'assets/archivo.woff2'));
await fs.copyFile(path.join(ROOT, 'assets/style.css'), path.join(DIST, 'assets/style.css'));
let appJs = await fs.readFile(path.join(ROOT, 'assets/app.js'), 'utf8');
appJs = appJs.replace('__ICONS__', JSON.stringify(CAT_ICON)).replace('__HEART__', JSON.stringify(I.heart)).replace('__EXT__', JSON.stringify(I.ext)).replace('__EYE__', JSON.stringify(I.eye));
await fs.writeFile(path.join(DIST, 'assets/app.js'), appJs);
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#ff2a45"/><stop offset=".5" stop-color="#ff6a2a"/><stop offset="1" stop-color="#ffd000"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><text x="32" y="45" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="38" fill="#000">H</text></svg>`;
await fs.writeFile(path.join(DIST, 'favicon.svg'), favicon);
try {
  const sharp = (await import('sharp')).default;
  await sharp(Buffer.from(favicon)).resize(192).png().toFile(path.join(DIST, 'icon-192.png'));
  await sharp(Buffer.from(favicon)).resize(512).png().toFile(path.join(DIST, 'icon-512.png'));
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#ff2a45"/><stop offset=".5" stop-color="#ff6a2a"/><stop offset="1" stop-color="#ffd000"/></linearGradient></defs><rect width="1200" height="630" fill="#0a0a0a"/><circle cx="1050" cy="80" r="420" fill="#ff2a45" opacity=".55"/><circle cx="1150" cy="560" r="260" fill="#ffd000" opacity=".35"/><text x="80" y="250" font-family="Arial Black,Arial" font-weight="900" font-size="96" fill="#fff">Hacoo Links</text><text x="80" y="350" font-family="Arial Black,Arial" font-weight="900" font-size="64" fill="url(#g)">${LANGS.map((x) => x.toUpperCase()).join(' · ')}</text><rect x="80" y="430" width="560" height="96" rx="18" fill="#ffd000"/><text x="110" y="494" font-family="Arial Black,Arial" font-weight="900" font-size="44" fill="#000">${SITE.code} −${SITE.codePct}%</text></svg>`;
  await sharp(Buffer.from(og)).png().toFile(path.join(DIST, 'og.png'));
} catch (e) { console.warn('iconos:', e.message); }
// solo las fotos de los productos publicados (cuentan para el límite de 20.000 archivos)
await fs.mkdir(path.join(DIST, 'img'), { recursive: true });
for (const p of allPosts) if (p.img && p.img.startsWith('/img/')) await fs.copyFile(path.join(imgDir, `${p.id}.webp`), path.join(DIST, 'img', `${p.id}.webp`)).catch(() => {});

console.log(`Web generada: ${LANGS.join(', ')} · ${posts.length} productos · ${catsShown.length} categorías · ${brandsShown.length} marcas · ${fileCount} archivos${PREVIEW ? ' (vista previa)' : ''}`);
