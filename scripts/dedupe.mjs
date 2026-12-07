// Detección de duplicados: mismo título + (mismo enlace o misma foto). Gana el post más reciente.
// "Misma foto" = huella de forma parecida (dHash 256 bits, ≤ maxDiff bits distintos)
//                Y colores casi iguales (≤ 4,5 % de la miniatura 16×16 con color distinto).
// Calibrado con las fotos reales del canal: separa la misma foto resubida de otro color del mismo modelo.
import { norm, cleanTitle } from './classify.mjs';

export async function fingerprint(buf) {
  const sharp = (await import('sharp')).default;
  // primero 64×64 (suaviza el ruido de compresión de cada subida) y luego 17×16
  const g64 = await sharp(buf).removeAlpha().resize(64, 64, { fit: 'fill' }).greyscale().raw().toBuffer();
  const g = await sharp(g64, { raw: { width: 64, height: 64, channels: 1 } }).resize(17, 16, { fit: 'fill' }).raw().toBuffer();
  let bits = '';
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) bits += g[y * 17 + x] > g[y * 17 + x + 1] ? '1' : '0';
  const h = BigInt('0b' + bits).toString(16).padStart(64, '0');
  const rgb = await sharp(buf).removeAlpha().resize(16, 16, { fit: 'fill' }).raw().toBuffer();
  return { h, c: Buffer.from(rgb).toString('base64') };
}

export const hamming = (a, b) => {
  let x = BigInt('0x' + a) ^ BigInt('0x' + b); let n = 0;
  while (x) { n += Number(x & 1n); x >>= 1n; }
  return n;
};
const colorDiff = (a, b) => {
  const x = Buffer.from(a, 'base64'); const y = Buffer.from(b, 'base64'); let n = 0;
  for (let i = 0; i < 256; i++) if (Math.abs(x[i * 3] - y[i * 3]) + Math.abs(x[i * 3 + 1] - y[i * 3 + 1]) + Math.abs(x[i * 3 + 2] - y[i * 3 + 2]) > 90) n++;
  return n / 256;
};
export const samePhoto = (p, q, maxDiff = 14) => !!(p.h && q.h && p.c && q.c && p.h.length === 64 && q.h.length === 64 && hamming(p.h, q.h) <= maxDiff && colorDiff(p.c, q.c) <= 0.045);

// clave de título: sin tildes, emojis, "(varios colores)", "en hacoo", signos
export const titleKey = (text) => norm(cleanTitle(text))
  .replace(/\((varios|[0-9]+|\+[0-9]+) (colores|tipos)\)|varios colores|nuevos colores|en hacoo/g, ' ')
  .replace(/[^a-z0-9]+/g, ' ').trim();

export function dedupe(posts, maxDiff = 14) {
  const byKey = new Map(); const kept = []; const dropped = [];
  for (const p of [...posts].sort((a, b) => b.id - a.id)) {
    const k = titleKey(p.text);
    const group = byKey.get(k) || [];
    const dup = group.find((q) => q.link === p.link || samePhoto(p, q, maxDiff));
    if (dup) { dropped.push({ id: p.id, dupOf: dup.id }); continue; }
    group.push(p); byKey.set(k, group); kept.push(p);
  }
  return { kept, dropped };
}
