// Carga posts de ejemplo (fixtures/sample.json) en data/posts.json para probar sin conexión
import fs from 'node:fs/promises';
import { classify, parseViews } from './classify.mjs';
const rows = JSON.parse(await fs.readFile(new URL('../fixtures/sample.json', import.meta.url)));
const db = {};
for (const [id, date, v, text, code] of rows) {
  if (!code) continue;
  db[id] = { id, date, views: parseViews(v), text, link: `https://c.onlyaff.app/${code}`, imgs: [], ...classify(text) };
}
await fs.mkdir(new URL('../data/', import.meta.url), { recursive: true });
await fs.writeFile(new URL('../data/posts.json', import.meta.url), JSON.stringify(db));
console.log(Object.keys(db).length, 'posts de ejemplo');
