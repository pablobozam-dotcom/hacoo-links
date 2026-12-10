# Hacoo Links España (hacoolinksesp.com)

Web estática que se rellena sola con lo que se publica en el canal de Telegram @hacoolinkssesp.

## Cómo funciona
1. **Cada 2 horas** GitHub Actions lee la página pública `t.me/s/hacoolinkssesp` (sin token ni cuenta de Telegram). Si no consigue leer nada, la ejecución falla y GitHub te avisa por email.
2. Clasifica cada post (prenda, marca; las marcas de lujo y la electrónica de marca se quitan del título público) y quita duplicados.
3. Descarga las fotos (WebP) y las guarda en el repo (`data/img`), para que no se pierdan.
4. Revisa hasta 400 enlaces de Hacoo por ejecución (cada enlace cada 3 días). Los caducados se ocultan de la web.
5. Si hay posts nuevos, genera la web y la publica en Cloudflare Pages. Los cambios de código (`scripts/`, `assets/`, `config.mjs`) se publican solos al subirlos.

## Límites de Cloudflare Pages (plan gratis)
- **20.000 archivos por web**: cada producto ocupa 1 página por idioma + 1 foto, así que solo se publican los `maxProducts` más recientes (`config.mjs`).
- Las fichas que salen (antiguas, caducadas o duplicadas) no dan error: las más recientes tienen una redirección 301 a su marca o prenda (`_redirects`) y el resto se redirige desde la página 404.
- **500 publicaciones al mes**: por eso solo se publica cuando hay posts nuevos.

## Publicar a mano
GitHub → Actions → «Actualizar web» → Run workflow:
- «Publicar aunque no haya posts nuevos»: vuelve a generar y publicar la web (~2 min).
- «Leer todo el historial»: vuelve a leer el canal entero (~15 min). Solo si se han perdido datos.

## Puesta en marcha (ya hecha)
- Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Opcional: `DEEPL_API_KEY` (traduce los títulos que el diccionario no cubre).
- Variables: `SITE_URL` (`https://hacoolinksesp.com`) y opcional `CF_BEACON` (Cloudflare Web Analytics).

## Idiomas
Español en `/`, francés `/fr/`, inglés `/en/`, alemán `/de/` e italiano `/it/` (los no españoles enlazan al canal europeo). Se activan en `langs` (`config.mjs`). Textos: `scripts/i18n.mjs`, `scripts/locale-*.mjs`; guías extra: `scripts/guides-extra.mjs`.

## Comandos locales
- `npm run demo` → web de prueba con posts de ejemplo (⚠️ sobrescribe `data/posts.json`: no subas ese cambio)
- `npm run scrape` / `npm run full` → leer el canal
- `node scripts/check-links.mjs --max 50 --dry` → probar la revisión de enlaces sin guardar nada
- `npm run build` → generar la web en `dist/`

## Ajustes
Todo en `config.mjs`: dominio, código, enlaces, marcas visibles (`BRANDS`), ocultas (`HIDDEN`), categorías (`CATS`), `maxProducts` y `comboMin`.
