import { BRANDS, HIDDEN, CATS, SHOE_MODELS, BRAND_DEFAULT_CAT } from '../config.mjs';

export const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`´]/g, "'");
export const slugify = (s) => norm(s).replace(/&/g, ' y ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (w) => new RegExp(`(^|[^a-z0-9])${esc(w)}(?=$|[^a-z0-9])`, 'i');

const brandList = Object.entries(BRANDS).flatMap(([name, al]) => al.map((a) => ({ name, a: norm(a) })))
  .sort((x, y) => y.a.length - x.a.length);
const hiddenList = HIDDEN.map(norm).sort((x, y) => y.length - x.length);

// Limpia el texto del post y saca el título (primera línea útil)
export function cleanTitle(text) {
  let t = (text || '').split('\n').map((l) => l.trim()).filter(Boolean)[0] || '';
  t = t.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2B00}-\u{2BFF}❗️]/gu, '')
    .replace(/\ben hacoo\b/i, '')
    .replace(/\(varios colores\)\s*\(varios colores\)/i, '(varios colores)')
    .replace(/\ben varios colores\b(?=.*\(varios colores\))/i, '')
    .replace(/\s+/g, ' ').trim();
  // "varios colores" suelto → entre paréntesis
  t = t.replace(/\s+(varios colores)$/i, ' ($1)');
  // nunca todo en mayúsculas
  t = t.replace(/\b([A-ZÁÉÍÓÚÑ]{4,})\b/g, (m) => (/^(OG|LT|SL|EVO|XT|USA)$/.test(m) ? m : m[0] + m.slice(1).toLowerCase()));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// Extra que no es parte del nombre: "(varios colores)", "+15 colores", "Nuevos colores"
function extras(text) {
  const lines = (text || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(1).join(' ');
  const m = norm(lines).match(/(\+?\d+\s*colores|nuevos colores|varios colores)/);
  return m ? m[1] : '';
}

export function classify(text) {
  const raw = cleanTitle(text);
  const n = norm(raw);

  // marca visible
  let brand = null;
  let bpos = Infinity;
  for (const b of brandList) {
    const m = n.match(wordRe(b.a));
    if (m && m.index < bpos) { brand = b.name; bpos = m.index; }
  }
  // marca oculta (lujo / electrónica)
  let hidden = null;
  let hpos = Infinity;
  for (const h of hiddenList) {
    const m = n.match(wordRe(h));
    if (m && m.index < hpos) { hidden = h; hpos = m.index; }
  }
  if (hidden && hpos < bpos) brand = null; // "Nike" no sale si el producto es de lujo y va primero
  if (hidden && brand && hpos > bpos) hidden = hidden; // colaboración: se oculta solo el nombre de lujo

  // categoría
  let cat = null;
  let cpos = Infinity;
  for (const c of CATS) for (const k of c.kw) {
    const m = n.match(wordRe(k));
    if (m && m.index < cpos) { cat = c.slug; cpos = m.index; }
  }
  if (!cat && SHOE_MODELS.some((s) => ` ${n} `.includes(s))) cat = 'zapatillas';
  if (!cat) {
    const key = norm(brand || hidden || '');
    cat = BRAND_DEFAULT_CAT[key] || (hidden && BRAND_DEFAULT_CAT[hidden]) || null;
  }
  if (!cat) cat = 'otros';
  if (cat === 'zapatos-y-botas' && SHOE_MODELS.some((s) => ` ${n} `.includes(s))) cat = 'zapatillas';

  // título público: sin nombres de lujo
  let title = raw;
  if (hidden) {
    for (const h of hiddenList) title = title.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${esc(h)}(?=$|[^\\p{L}\\p{N}])`, 'giu'), '$1');
    title = title.replace(/\s+x\s+(?=$|\()/i, ' ').replace(/^\s*x\s+/i, '').replace(/\s{2,}/g, ' ').replace(/\s+\)/g, ')').trim();
    const c = CATS.find((c) => c.slug === cat);
    const startsWithNoun = c && c.kw.some((k) => norm(title).startsWith(k));
    const NOUN = { jbl: 'Altavoz', airpods: 'Auriculares', beats: 'Auriculares', apple: 'Auriculares' };
    const noun = NOUN[hidden] || (c && c.noun);
    if (noun && !startsWithNoun) title = `${noun} ${title}`.trim();
    title = title.replace(/\s+\(/, ' (');
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }
  const ex = extras(text);
  const variants = ex && !norm(title).includes('colores') ? ex.replace(/^\+?(\d+)/, '+$1').replace(/^./, (c) => c.toUpperCase()) : '';
  return { title, brand, hidden: !!hidden, cat, variants };
}

export const parseViews = (v) => {
  if (!v) return 0;
  const m = String(v).trim().match(/([\d.,]+)\s*([KM]?)/i);
  if (!m) return 0;
  const num = parseFloat(m[1].replace(',', '.'));
  return Math.round(num * (m[2].toUpperCase() === 'K' ? 1e3 : m[2].toUpperCase() === 'M' ? 1e6 : 1));
};
