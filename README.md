# Hacoo Links España — web

Web estática que se rellena sola con lo que se publica en el canal de Telegram @hacoolinkssesp.

## Cómo funciona
1. Cada hora, GitHub Actions lee la página pública `t.me/s/hacoolinkssesp` (no hace falta token ni cuenta de Telegram).
2. Clasifica cada post (categoría, marca; las marcas de lujo y la electrónica de marca se quitan del título público).
3. Descarga y optimiza las fotos (WebP), genera todas las páginas con URLs reales, sitemap, RSS y buscador.
4. Si hay posts nuevos, publica en Cloudflare Pages.

## Puesta en marcha (una vez)
1. Sube esta carpeta a un repositorio de GitHub (público = minutos de Actions gratis e ilimitados).
2. En Cloudflare: crea un token de API con permiso «Cloudflare Pages: Edit» y copia tu Account ID.
3. En GitHub → Settings → Secrets and variables → Actions:
   - Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
   - Variables: `SITE_URL` (p. ej. `https://tudominio.com`) y opcional `CF_BEACON` (token de Cloudflare Web Analytics)
4. Actions → «Actualizar web» → Run workflow con «Leer todo el historial» marcado (tarda unos 10 min la primera vez).
5. En Cloudflare Pages → proyecto `hacoo-links` → Custom domains → añade tu dominio.
6. Rellena tus datos legales en `config.mjs` (`owner`).

## Comandos locales
- `npm run demo` → web de prueba con posts de ejemplo (en `dist/`)
- `npm run full` / `npm run scrape` → leer el canal
- `npm run build` → generar la web

## Idiomas
- Español en `/`, francés en `/fr/`, alemán en `/de/`, portugués en `/pt/`.
- Todos salen del canal español; los títulos se traducen solos con un diccionario de prendas incluido.
- Opcional: crea una clave gratis de DeepL API Free y guárdala como secreto `DEEPL_API_KEY`; se usará solo para los títulos que el diccionario no cubra (con caché, cada título se traduce una vez).
- Activar o desactivar idiomas, canal y suscriptores de cada uno: `langs` en `config.mjs`. Textos y guías: `scripts/i18n.mjs`.

## Ajustes
Todo en `config.mjs`: dominio, código, enlaces, marcas visibles (`BRANDS`), marcas ocultas (`HIDDEN`) y categorías (`CATS`).
Cloudflare Pages gratis permite 500 publicaciones al mes y 20.000 archivos por web: por eso solo se publica cuando hay posts nuevos.
