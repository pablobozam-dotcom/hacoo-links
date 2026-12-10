// Lee el canal público t.me/s/<canal> y guarda los posts en data/posts.json
// Uso: node scripts/scrape.mjs            → solo lo nuevo (y refresca vistas de lo reciente)
//      node scripts/scrape.mjs --full     → recorre todo el historial (la primera vez)
import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { SITE } from '../config.mjs';
import { classify, parseViews } from './classify.mjs';
import { fingerprint } from './dedupe.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = path.join(ROOT, 'data', 'posts.json');
const IMG_DIR = path.join(ROOT, 'data', 'img');
const FULL = process.argv.includes('--full');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = 'Mozilla/5.0 (compatible; HacooLinksEspanaBot/1.0; +' + SITE.url + ')';

async function getPage(before) {
  const url = `https://t.me/s/${SITE.channel}${before ? `?before=${before}` : ''}`;
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'es' } });
    if (r.ok) return r.text();
    await sleep(2000 * (i + 1));
  }
  throw new Error('No se pudo leer ' + url);
}

function parse(html) {
  const $ = cheerio.load(html);
  const out = [];
  $('.tgme_widget_message[data-post]').each((_, el) => {
    const m = $(el);
    const id = Number(String(m.attr('data-post')).split('/')[1]);
    const textEl = m.find('.tgme_widget_message_text').first();
    textEl.find('br').replaceWith('\n');
    const links = textEl.find('a').map((_, a) => $(a).attr('href')).get();
    const aff = links.find((l) => /c\.onlyaff\.app|hacoo/i.test(l || '') && !/t\.me/.test(l));
    const imgs = m.find('.tgme_widget_message_photo_wrap').map((_, p) => {
      const st = $(p).attr('style') || '';
      const u = st.match(/url\(['"]?(.*?)['"]?\)/);
      return u ? u[1] : null;
    }).get().filter(Boolean);
    const text = textEl.text().replace(/https?:\/\/\S+/g, '').trim();
    out.push({
      id,
      date: m.find('time[datetime]').attr('datetime'),
      views: parseViews(m.find('.tgme_widget_message_views').first().text()),
      text,
      link: aff || null,
      imgs,
    });
  });
  return out;
}

async function saveImage(p) {
  if (!p.imgs?.length) return;
  const file = path.join(IMG_DIR, `${p.id}.webp`);
  let have = false;
  try { await fs.access(file); have = true; } catch {}
  if (have && p.h && p.c) return;
  try {
    const sharp = (await import('sharp')).default;
    let buf;
    if (have) buf = await fs.readFile(file);
    else {
      const r = await fetch(p.imgs[0], { headers: { 'User-Agent': UA } });
      if (!r.ok) return;
      buf = Buffer.from(await r.arrayBuffer());
      await sharp(buf).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 74 }).toFile(file);
    }
    Object.assign(p, await fingerprint(buf)); // huella de la foto para detectar duplicados
  } catch (e) { console.warn('img', p.id, e.message); }
}

async function main() {
  await fs.mkdir(IMG_DIR, { recursive: true });
  let db = {};
  try { db = JSON.parse(await fs.readFile(DATA, 'utf8')); } catch {}
  const known = new Set(Object.keys(db).map(Number));
  const maxKnown = known.size ? Math.max(...known) : 0;

  let before = null;
  let pages = 0;
  let added = 0;
  while (true) {
    const posts = parse(await getPage(before));
    if (!posts.length) {
      // Si la primera página no trae nada, Telegram ha cambiado algo: fallar para que GitHub avise por email
      if (pages === 0) throw new Error('No se ha podido leer ningún post del canal (¿ha cambiado t.me/s?). Revisa scripts/scrape.mjs');
      break;
    }
    for (const p of posts) {
      if (!p.link) continue; // avisos, promos del bot…
      if (SITE.since && p.date && p.date.slice(0, 10) < SITE.since) continue;
      const c = classify(p.text);
      const prev = db[p.id];
      db[p.id] = { ...prev, ...p, ...c, firstSeen: prev?.firstSeen || new Date().toISOString() };
      if (!prev) added++;
      await saveImage(db[p.id]);
    }
    pages++;
    const minId = Math.min(...posts.map((p) => p.id));
    const oldest = posts.reduce((a, p) => (p.date && p.date < a ? p.date : a), '9999');
    if (SITE.since && oldest.slice(0, 10) < SITE.since) break; // ya hemos llegado a la fecha de inicio
    // incremental: 3 páginas para refrescar vistas y luego para si ya lo teníamos
    if (!FULL && minId <= maxKnown && pages >= 3) break;
    if (minId <= 1) break;
    before = minId;
    await sleep(FULL ? 900 : 400);
  }
  await fs.mkdir(path.dirname(DATA), { recursive: true });
  await fs.writeFile(DATA, JSON.stringify(db));
  if (process.env.GITHUB_OUTPUT) await fs.appendFile(process.env.GITHUB_OUTPUT, `added=${added}\n`);
  console.log(`OK: ${added} nuevos, ${Object.keys(db).length} en total, ${pages} páginas leídas`);
}

main().catch((e) => { console.error(e); process.exit(1); });
