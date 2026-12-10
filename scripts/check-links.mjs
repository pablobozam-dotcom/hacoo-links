// Comprueba si los enlaces de Hacoo siguen vivos y marca los caducados (dead: true) en data/posts.json.
// Un enlace c.onlyaff.app vivo redirige a la ficha del producto; uno caducado manda a la portada de Hacoo
// (o devuelve 404/410). Cada ejecución revisa como mucho MAX enlaces, empezando por los que llevan más
// tiempo sin revisar, y vuelve a revisar cada uno cada RECHECK_DAYS días.
// Uso: node scripts/check-links.mjs [--max 500] [--dry]
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = path.join(ROOT, 'data', 'posts.json');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const MAX = Number(arg('--max', 500));
const DRY = process.argv.includes('--dry');
const RECHECK_DAYS = 3;
const CONC = 6;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

// 'dead' | 'alive' | null (no se sabe: no se toca)
async function check(url) {
  try {
    const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
    if (r.status === 404 || r.status === 410) return { s: 'dead', why: `HTTP ${r.status}` };
    const loc = r.headers.get('location');
    if (r.status >= 300 && r.status < 400 && loc) {
      const u = new URL(loc, url);
      const home = /(^|\.)hacoo\.(app|com)$/i.test(u.hostname) && (u.pathname === '/' || u.pathname === '') && !u.search;
      return { s: home ? 'dead' : 'alive', why: `${u.hostname}${u.pathname.slice(0, 30)}` };
    }
    if (r.ok) return { s: 'alive', why: `HTTP ${r.status}` };
    return { s: null, why: `HTTP ${r.status}` };
  } catch (e) { return { s: null, why: e.name }; }
}

const db = JSON.parse(await fs.readFile(DATA, 'utf8'));
const now = Date.now();
const due = Object.values(db)
  .filter((p) => p.link && (!p.chk || now - Date.parse(p.chk) > RECHECK_DAYS * 864e5))
  .sort((a, b) => (Date.parse(a.chk || 0) - Date.parse(b.chk || 0)) || b.id - a.id)
  .slice(0, MAX);

const res = [];
let i = 0;
await Promise.all(Array.from({ length: CONC }, async () => {
  while (i < due.length) { const p = due[i++]; res.push([p, await check(p.link)]); }
}));

const tally = { alive: 0, dead: 0, unknown: 0 };
const why = {};
for (const [, r] of res) { tally[r.s || 'unknown']++; why[r.why] = (why[r.why] || 0) + 1; }
console.log(`Revisados ${res.length}: ${tally.alive} vivos · ${tally.dead} caducados · ${tally.unknown} sin respuesta`);
console.log('Destinos más comunes:', Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} (${n})`).join(' · '));

// seguridad: si casi todo sale caducado, lo más probable es que Hacoo haya cambiado algo → no tocar nada
const checked = tally.alive + tally.dead;
if (checked >= 20 && tally.dead / checked > 0.6) {
  console.log('⚠️ Más del 60% sale caducado: no se marca nada (revisa la detección en scripts/check-links.mjs)');
  process.exit(0);
}
if (DRY) process.exit(0);
const stamp = new Date().toISOString();
for (const [p, r] of res) {
  if (!r.s) continue;
  db[p.id].chk = stamp;
  if (r.s === 'dead') db[p.id].dead = true; else delete db[p.id].dead;
}
await fs.writeFile(DATA, JSON.stringify(db));
const totalDead = Object.values(db).filter((p) => p.dead).length;
console.log(`Total marcados como caducados: ${totalDead}`);
