{
  const ROOT = document.body.dataset.root || '/';
  const PREVIEW = !!document.body.dataset.root;
  const href = (p) => ROOT + p.replace(/^\//, '') + (PREVIEW && p.endsWith('/') ? 'index.html' : '');
  const L = window.L || {}; const CATS = L.cats || {}; const LOC = L.intl || 'es-ES';
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const ICONS = __ICONS__, HEART = __HEART__, EXT = __EXT__, EYE = __EYE__;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const fmtN = (n) => (n >= 1e4 ? Math.round(n / 1e3) + ' K' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.', ',') + ' K' : String(n));

  // fechas relativas
  const rel = (iso) => {
    const s = (Date.now() - new Date(iso)) / 1000;
    const r = L.rel;
    if (s < 60) return r.now;
    if (s < 3600) return fill(r.min, { n: Math.floor(s / 60) });
    if (s < 86400) return fill(r.h, { n: Math.floor(s / 3600) });
    if (s < 172800) return r.yday;
    if (s < 604800) return fill(r.days, { n: Math.floor(s / 86400) });
    return new Date(iso).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  };
  const paintTimes = (root = document) => {
    root.querySelectorAll('time[data-rel]').forEach((t) => (t.textContent = rel(t.dateTime)));
    root.querySelectorAll('time[data-hm]').forEach((t) => (t.textContent = new Date(t.dateTime).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' })));
  };
  paintTimes();

  // favoritos (solo en este navegador)
  const KEY = 'hle-favs';
  const getFavs = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
  const setFavs = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch {} };
  const paintFavs = () => {
    const f = new Set(getFavs());
    document.querySelectorAll('[data-id].fav, [data-id].fav-l').forEach((b) => {
      const on = f.has(+b.dataset.id);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
      const sp = b.querySelector('span'); if (sp) sp.textContent = on ? L.saved : L.save;
    });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.fav, .fav-l');
    if (b) {
      const id = +b.dataset.id; const f = getFavs();
      setFavs(f.includes(id) ? f.filter((x) => x !== id) : [id, ...f]);
      paintFavs();
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      return;
    }
    const c = e.target.closest('[data-copy]');
    if (c) {
      const done = () => { const s = c.querySelector('span'); if (s) { const o = s.textContent; s.textContent = L.copied; setTimeout(() => (s.textContent = o), 1800); } };
      try { navigator.clipboard.writeText(c.dataset.copy).then(done, () => fallback(c.dataset.copy, done)); } catch { fallback(c.dataset.copy, done); }
    }
  });
  const fallback = (txt, done) => { const t = document.createElement('textarea'); t.value = txt; document.body.append(t); t.select(); try { document.execCommand('copy'); done(); } catch {} t.remove(); };
  paintFavs();


  // ---------- movimiento ----------
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // cabecera y barra de progreso
  const top = document.querySelector('.top'); const prog = document.querySelector('.prog');
  const onScroll = () => {
    const y = scrollY; top && top.classList.toggle('s', y > 12);
    const h = document.documentElement.scrollHeight - innerHeight;
    prog && prog.style.setProperty('--p', h > 0 ? Math.min(1, y / h) : 0);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // aparición al hacer scroll (con escalonado)
  const revealIO = new IntersectionObserver((ents) => {
    let i = 0;
    ents.filter((e) => e.isIntersecting).forEach((e) => { e.target.style.setProperty('--d', i++ % 8); e.target.classList.add('in'); revealIO.unobserve(e.target); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const watchReveal = (root = document) => root.querySelectorAll('.rv:not(.in)').forEach((el) => revealIO.observe(el));
  watchReveal();

  // palabras que rotan en el titular
  const rot = document.querySelector('.rot');
  if (rot && !RM) {
    try { JSON.parse(rot.dataset.w || '[]').forEach((w) => { const sp = document.createElement('span'); sp.textContent = w; sp.setAttribute('aria-hidden', 'true'); rot.append(sp); }); } catch {}
    const ws = [...rot.children]; let k = 0; ws[0].classList.add('on'); rot.classList.add('ready');
    setInterval(() => { const a = ws[k]; k = (k + 1) % ws.length; const b = ws[k]; a.classList.remove('on'); a.classList.add('out'); b.classList.remove('out'); b.classList.add('on'); setTimeout(() => a.classList.remove('out'), 700); }, 2200);
  }

  // contadores
  const countIO = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return; countIO.unobserve(e.target);
    const el = e.target; const end = +el.dataset.count; const suf = el.dataset.suffix || ''; const t0 = performance.now(); const dur = RM ? 0 : 1600;
    const step = (t) => { const p = dur ? Math.min(1, (t - t0) / dur) : 1; const v = Math.round(end * (1 - Math.pow(1 - p, 4))); el.textContent = v.toLocaleString(LOC, { useGrouping: 'always' }) + (p === 1 ? suf : ''); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.4 });
  document.querySelectorAll('.stats [data-count]').forEach((el) => { if (!RM) el.textContent = '0'; countIO.observe(el); });

  // escenario 3D del hero sigue al ratón
  const hero = document.querySelector('.hero'); const stg = document.querySelector('.stg');
  if (hero && stg && FINE && !RM) {
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); stg.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); stg.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); });
    hero.addEventListener('pointerleave', () => { stg.style.setProperty('--mx', 0); stg.style.setProperty('--my', 0); });
  }

  // fichas con inclinación y brillo
  const tilt = (root = document) => {
    if (!FINE || RM) return;
    root.querySelectorAll('.card:not([data-t])').forEach((c) => {
      c.dataset.t = 1; const g = document.createElement('span'); g.className = 'glare'; c.append(g);
      c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height; c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-4px)`; c.style.setProperty('--gx', x * 100 + '%'); c.style.setProperty('--gy', y * 100 + '%'); });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  };
  tilt();

  // botones magnéticos
  if (FINE && !RM) document.querySelectorAll('.mag, .tg').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  // carril horizontal: flechas y arrastrar
  document.querySelectorAll('.rail').forEach((rail) => {
    const sec = rail.closest('section');
    sec && sec.querySelectorAll('.arr').forEach((a) => a.addEventListener('click', () => { const c = rail.querySelector('.card'); rail.scrollBy({ left: (+a.dataset.dir) * ((c ? c.offsetWidth : 260) + 18) * 2, behavior: RM ? 'auto' : 'smooth' }); }));
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; rail.classList.add('drag'); } rail.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove('drag'), 0); });
    rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
  });

  // chat del bot que se escribe solo
  const phone = document.querySelector('.phone');
  if (phone) {
    const ms = [...phone.querySelectorAll('.m')]; const typing = phone.querySelector('.typing');
    const play = () => {
      ms.forEach((m) => m.classList.remove('show')); typing.classList.remove('gone');
      const seq = [[ms[0], 300], [typing, 900], [null, 2100], [ms[2], 2200], [ms[3], 2800], [ms[4], 3300]];
      seq.forEach(([m, t]) => setTimeout(() => { if (m) m.classList.add('show'); else typing.classList.add('gone'); }, RM ? 0 : t));
    };
    const pIO = new IntersectionObserver((e) => { if (e[0].isIntersecting) { play(); pIO.disconnect(); if (!RM) setInterval(play, 9000); } }, { threshold: 0.5 });
    pIO.observe(phone);
  }

  // avisos "nuevo en el canal"
  const toast = document.getElementById('toast'); const td = document.getElementById('toastdata');
  if (toast && td && !RM) {
    let items = []; try { items = JSON.parse(td.textContent); } catch {}
    let k = 0;
    const show = () => {
      if (!items.length || document.hidden) return;
      const it = items[k++ % items.length];
      toast.innerHTML = `<a href="${href(it.u)}" style="display:flex;gap:12px;align-items:center;text-decoration:none"><span class="ti">${EYE}</span><span><small>${esc(L.toast)} · ${esc(rel(it.d))}</small><b>${esc(it.t)}</b></span></a>`;
      toast.hidden = false; requestAnimationFrame(() => toast.classList.add('show'));
      setTimeout(() => toast.classList.remove('show'), 4800);
    };
    setTimeout(() => { show(); setInterval(show, 11000); }, 5000);
  }

  // barra móvil: marcar sección actual
  document.querySelectorAll('.bar a').forEach((a) => { const p = new URL(a.href, location.href).pathname; if (p === location.pathname || (p !== '/' && location.pathname.startsWith(p) && p.length > 1)) a.classList.add('on'); });

  window.__afterRender = (root) => { watchReveal(root); tilt(root); };

  // índice para buscador y guardados
  let IDX = null;
  // el índice viene comprimido: se reconstruyen url, foto, fecha, enlace y palabras clave
  const loadIdx = async () => IDX || (IDX = (await fetch(ROOT + (L.lp || '') + 'search.json').then((r) => r.json())).map((p) => ({
    ...p, u: '/' + (L.lp || '') + 'p/' + p.i + '-' + p.s + '/', m: p.m === 1 ? '/img/' + p.i + '.webp' : (p.m || ''), b: p.b || '',
    d: new Date(p.d * 1000).toISOString(), l: p.l[0] === '~' ? 'https://c.onlyaff.app/' + p.l.slice(1) : p.l, k: norm(p.t) + ' ' + (p.k || ''),
  })));
  const ph = (p) => `<span class="ph" data-c="${esc(p.c)}">${ICONS[p.c] || ICONS.otros}<b>${esc(p.b || CATS[p.c] || '')}</b></span>`;
  const card = (p) => `<article class="card rv">
<a class="cm" href="${href(p.u)}">${p.m ? `<img src="${esc(p.m.startsWith('/') ? ROOT + p.m.slice(1) : p.m)}" alt="${esc(p.t)}" loading="lazy" onerror="this.replaceWith(this.nextElementSibling.content.cloneNode(true))"><template>${ph(p)}</template>` : ph(p)}</a>
<button class="fav" data-id="${p.i}" aria-label="Guardar ${esc(p.t)}">${HEART}</button>
<div class="cb"><p class="ck">${esc(p.b || CATS[p.c] || '')}</p><h3><a href="${href(p.u)}">${esc(p.t)}</a></h3>
<p class="cs"><time datetime="${esc(p.d)}">${esc(rel(p.d))}</time>${p.v ? `<span>${EYE}${fmtN(p.v)}</span>` : ''}</p>
<a class="go" href="${esc(p.l)}" target="_blank" rel="sponsored nofollow noopener">${esc(L.seeOn)} ${EXT}</a></div></article>`;

  // sinónimos y errores típicos
  const SYN = { tenis: 'zapatillas', sneakers: 'zapatillas', zapas: 'zapatillas', bambas: 'zapatillas', hoodie: 'sudadera', sudaderas: 'sudadera', abrigo: 'chaqueton', plumas: 'chaqueton', anorak: 'chaqueta', jersei: 'jersey', jerseis: 'jersey', chandal: 'chandal', tnf: 'north', rl: 'ralph', polo: 'polo', vaqueros: 'vaquero', jeans: 'vaquero', gorra: 'gorra', stussy: 'stussy', nortface: 'north', northface: 'north', sanba: 'samba', addidas: 'adidas', adiddas: 'adidas', naik: 'nike', ralf: 'ralph', moncle: 'moncler', mochilas: 'mochila', bolsos: 'bolso' };
  const tok = (q) => norm(q).split(' ').filter(Boolean).map((w) => SYN[w] || w.replace(/(.)\1+/g, '$1$1'));
  const search = (q, cat) => {
    const ts = tok(q);
    return IDX.filter((p) => (!cat || p.c === cat) && ts.every((t) => {
      const k = ' ' + p.k;
      return k.includes(' ' + t) || (t.length > 4 && k.includes(t.slice(0, -1))) || (t.endsWith('s') && k.includes(' ' + t.slice(0, -1)));
    }));
  };

  const sres = document.getElementById('sres');
  if (sres) {
    const input = document.getElementById('q'); const info = document.getElementById('sinfo'); const empty = document.getElementById('sempty');
    let cat = ''; let n = 48;
    const params = new URLSearchParams(location.search);
    input.value = params.get('q') || '';
    const run = async () => {
      const q = input.value.trim();
      if (!q && !cat) { sres.innerHTML = ''; info.textContent = L.typeIt; empty.hidden = true; return; }
      info.textContent = L.searching;
      await loadIdx();
      const r = q ? search(q, cat) : IDX.filter((p) => p.c === cat);
      info.textContent = r.length ? fill(q ? L.resQ : L.res, { n: r.length.toLocaleString(LOC), q }) : '';
      empty.hidden = r.length > 0;
      sres.innerHTML = r.slice(0, n).map(card).join('') + (r.length > n ? '<p class="more"><button class="btn o" id="smore">' + esc(L.more) + '</button></p>' : '');
      paintFavs(); window.__afterRender(sres);
    };
    let tm;
    input.addEventListener('input', () => { clearTimeout(tm); n = 48; tm = setTimeout(run, 160); });
    document.getElementById('sform').addEventListener('submit', (e) => { e.preventDefault(); run(); try { history.replaceState(null, '', '?q=' + encodeURIComponent(input.value.trim())); } catch {} });
    document.getElementById('sfilt').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.cat; document.querySelectorAll('#sfilt button').forEach((x) => x.classList.toggle('on', x === b)); run(); });
    sres.addEventListener('click', (e) => { if (e.target.id === 'smore') { n += 48; run(); } });
    run();
  }

  const favs = document.getElementById('favs');
  if (favs) {
    const ids = getFavs();
    if (!ids.length) document.getElementById('favempty').hidden = false;
    else loadIdx().then(() => { const m = new Map(IDX.map((p) => [p.i, p])); favs.innerHTML = ids.map((i) => m.get(i)).filter(Boolean).map(card).join(''); paintFavs(); window.__afterRender(favs); });
  }
}
