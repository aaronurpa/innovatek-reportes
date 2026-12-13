'use strict';
/* Innovatek · Rendimiento Comercial — V5 (Inicio). Sin dependencias. Datos solo vía API autenticada. */
(function () {
  if (window.top !== window.self) { document.documentElement.style.display = 'none'; return; }
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (t, a, ...k) => { const n = document.createElement(t); for (const [x, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (x === 'class') n.className = v; else if (x.startsWith('on')) n.addEventListener(x.slice(2), v); else n.setAttribute(x, v === true ? '' : v); } for (const c of k.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c))); return n; };
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (t, a, ...k) => { const n = document.createElementNS(NS, t); for (const [x, v] of Object.entries(a || {})) n.setAttribute(x, v); for (const c of k) n.append(c); return n; };
  const nf = (v, d = 0) => v == null || isNaN(v) ? '—' : Number(v).toLocaleString('es-PA', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const pc = (v, d = 0) => v == null || isNaN(v) ? '—' : nf(v, d) + '%';
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fds = (s) => { if (!s) return '—'; const [y, m, d] = s.slice(0, 10).split('-').map(Number); return `${d} ${MES[m - 1]}`; };
  const fdy = (s) => { if (!s) return '—'; const [y, m, d] = s.slice(0, 10).split('-').map(Number); return `${d} ${MES[m - 1]} ${y}`; };
  const tz = (iso) => { if (!iso) return '—'; const d = new Date(iso.replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? '' : 'Z')); return isNaN(d) ? '—' : d.toLocaleString('es-PA', { timeZone: 'America/Panama', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const initials = (n) => (n || '?').split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  const AVC = ['#5038E0', '#1238D8', '#2A044F', '#7A5AF0', '#0A8FB3', '#B0216A', '#3D2C8D'];

  // ---------- API (cookie en el propio origen; token firmado si el sitio es externo)
  const API = (() => { const m = document.querySelector('meta[name="b2-api"]'); const v = m ? m.getAttribute('content') : ''; return v ? v.replace(/\/?$/, '/') : ''; })();
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { /* */ } } };
  let TOK = API ? ss.get('b2t') : null;
  const hdrs = () => Object.assign({ 'X-Requested-With': 'b2', 'Content-Type': 'application/json' }, TOK ? { Authorization: 'Bearer ' + TOK } : {});
  const CACHE = new Map();
  async function api(p, o = {}) {
    const get = !o.method;
    if (get && CACHE.has(p)) return CACHE.get(p);
    let r; try { r = await fetch(API + p, Object.assign({ credentials: API ? 'omit' : 'same-origin', headers: hdrs() }, o)); } catch (e) { return { status: 0, body: null }; }
    if (r.status === 401 && TOK) { TOK = null; ss.set('b2t', null); }
    let b = null; try { b = await r.json(); } catch (e) { /* */ }
    const res = { status: r.status, body: b };
    if (get && r.status === 200) CACHE.set(p, res);
    return res;
  }
  async function download(p, name) {   // exportaciones privadas: se descargan con la sesión, nunca quedan en el sitio público
    let r; try { r = await fetch(API + p, { credentials: API ? 'omit' : 'same-origin', headers: hdrs() }); } catch (e) { return false; }
    if (r.status !== 200) return false;
    const blob = await r.blob(); const cd = r.headers.get('Content-Disposition') || ''; const m = /filename="([^"]+)"/.exec(cd);
    const a = el('a', { href: URL.createObjectURL(blob), download: (m && m[1]) || name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return true;
  }

  // ---------- estado (se conserva al cambiar de sección y al recargar)
  const PRESETS = [['hoy', 'Hoy'], ['7d', '7 días'], ['mes', 'Este mes'], ['mes_anterior', 'Mes anterior'], ['anio', 'Este año']];
  const PLBL = Object.assign(Object.fromEntries(PRESETS), { custom: 'Personalizado' });
  const SHORT = { hoy: 'Hoy', '7d': '7 días', mes: 'Mes', mes_anterior: 'Mes ant.', anio: 'Año' };
  const SECT = [
    ['inicio', 'Inicio', 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],
    ['ventas', 'Ventas', 'M4 19V9m6 10V5m6 14v-7m4 7H2'],
    ['equipo', 'Equipo', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 10a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3'],
    ['demanda', 'Clientes y demanda', 'M3 5h18l-7 8v6l-4 2v-8z'],
    ['seguimiento', 'Seguimiento', 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2'],
    ['config', 'Configuración', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z']];
  const SUB = { inicio: '', ventas: 'Resultados, cierres, proyección y razones de pérdida', equipo: 'Asesores, sus 7 KPI, rendimiento y comparación', demanda: 'Qué buscan los clientes, por dónde llegan y cómo se atienden', seguimiento: 'Solicitudes, visitas, pendientes y casos verificados', config: 'Metas comerciales, accesos y trazabilidad de los datos' };
  const FK = ['cat', 'ch', 'store', 'tipo'];
  const DEF = { preset: 'mes', adv: '', sect: 'inicio', from: '', to: '', cat: '', ch: '', store: '', tipo: '' };
  let S = Object.assign({}, DEF);
  let ME = null, D = null, PREV = {}, LOADSEQ = 0, SHOW_ALL_PRIOS = false;
  const HK = { p: 'preset', a: 'adv', f: 'from', u: 'to', c: 'cat', h: 'ch', s: 'store', t: 'tipo' };
  const save = () => {
    ss.set('b5s', JSON.stringify(S));
    const q = new URLSearchParams(); for (const [k, v] of Object.entries(HK)) if (S[v] !== '' && S[v] != null && !(k === 'p' && false)) q.set(k, S[v]);
    const h = `#${S.sect}?${q.toString()}`; if (location.hash !== h) history.replaceState(null, '', h);
  };
  const readHash = () => {
    const m = /^#(\w+)\?(.*)$/.exec(location.hash || ''); if (!m) return false;
    const q = new URLSearchParams(m[2]); const n = Object.assign({}, DEF, { sect: m[1] });
    for (const [k, v] of Object.entries(HK)) if (q.has(k)) n[v] = q.get(k);
    S = n; return true;
  };
  const TODAY = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' });
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  // Periodo: «7 días» y «personalizado» se envían como rango exacto (la API de metas no tiene esos atajos)
  const per = () => S.preset === 'custom' && S.from && S.to ? `from=${S.from}&to=${S.to}` : S.preset === '7d' ? `from=${addDays(TODAY, -6)}&to=${TODAY}` : 'preset=' + S.preset;
  const advq = () => (S.adv ? '&advisor=' + S.adv : '');
  const fq = () => FK.filter((k) => S[k] !== '' && S[k] != null).map((k) => `&${k}=${S[k]}`).join('');
  const kfilters = () => FK.filter((k) => S[k] !== '' && S[k] != null);
  const CHN = { waba: 'WhatsApp', instagram_business: 'Instagram', facebook: 'Facebook', tiktok_kommo: 'TikTok', sin_canal: 'Sin mensaje entrante' };

  // ---------- iconos
  const icon = (d) => sv('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, sv('path', { d }));

  // ---------- animación de números y barras
  function countTo(node, to, fmt = (v) => nf(v)) {
    const key = node.dataset.k; const from = key && PREV[key] != null ? PREV[key] : 0;
    if (key) PREV[key] = to;
    if (to == null || isNaN(to)) { node.textContent = '—'; return; }
    if (RM.matches || from === to) { node.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 650;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); node.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else node.textContent = fmt(to); };
    requestAnimationFrame(step);
  }
  const later = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ratio = (a, b) => b ? 100 * a / b : null;

  // ---------- información contextual
  const tip = $('#tip');
  function info(text) {
    const b = el('button', { class: 'info', type: 'button', 'aria-label': 'Qué significa' }, '?');
    const show = (e) => { e.stopPropagation(); if (!tip.classList.contains('hidden') && tip._o === b) return hideTip(); tip.textContent = text; tip.classList.remove('hidden'); tip._o = b; const r = b.getBoundingClientRect(); const w = Math.min(300, innerWidth - 24); tip.style.maxWidth = w + 'px'; const x = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12); tip.style.left = x + 'px'; const h = tip.offsetHeight; tip.style.top = (r.bottom + 8 + h > innerHeight ? r.top - h - 8 : r.bottom + 8) + 'px'; };
    b.addEventListener('click', show); return b;
  }
  const hideTip = () => { tip.classList.add('hidden'); tip._o = null; };
  document.addEventListener('click', hideTip); window.addEventListener('scroll', hideTip, { passive: true });

  // ---------- sesión
  async function boot() {
    const r = await api('api/me');
    if (r.status !== 200) { $('#login').classList.remove('hidden'); $('#app').classList.add('hidden'); return; }
    ME = r.body; $('#login').classList.add('hidden'); $('#app').classList.remove('hidden');
    $('#who').textContent = ME.user; $('#mUser').textContent = initials(ME.user);
    if (!readHash()) { try { S = Object.assign({}, DEF, JSON.parse(ss.get('b5s') || '{}')); } catch (e) { /* */ } }
    if (!PLBL[S.preset] || (S.preset === 'custom' && !(S.from && S.to))) S.preset = 'mes';
    if (!SECT.some((s) => s[0] === S.sect) || (S.sect === 'config' && ME.role !== 'admin')) S.sect = 'inicio';
    save(); buildNav(); buildSeg(); await load();
  }
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await api('api/login', { method: 'POST', body: JSON.stringify({ user: $('#u').value, password: $('#p').value }) }); $('#p').value = '';
    if (r.status === 200) { if (API && r.body && r.body.token) { TOK = r.body.token; ss.set('b2t', TOK); } return boot(); }
    $('#loginMsg').textContent = r.status === 429 ? 'Demasiados intentos. Espera 15 minutos.' : r.status === 0 ? 'Sin conexión con el servidor.' : 'Usuario o contraseña incorrectos.';
  });
  const logout = async () => { await api('api/logout', { method: 'POST', body: '{}' }); TOK = null; ss.set('b2t', null); ss.set('b5s', null); location.replace(location.pathname); };
  $('#logout').addEventListener('click', logout);
  $('#mUser').addEventListener('click', () => openDrawer('Cuenta', ME.user, (b) => {
    b.append(el('div', { class: 'list' }, ME.role === 'admin' ? el('button', { class: 'btn-ghost', onclick: () => { closeDrawer(); go('config'); } }, 'Configuración') : null,
      el('button', { class: 'btn-ghost', onclick: logout }, 'Salir')));
  }));

  // ---------- navegación (una sola aplicación: las secciones se cambian sin recargar y conservan periodo y filtros)
  function buildNav() {
    const items = SECT.filter(([k]) => k !== 'config' || ME.role === 'admin');
    $('#nav').replaceChildren(...items.map(([k, n, d]) => el('button', { 'data-s': k, onclick: () => go(k) }, icon(d), n)));
    $('#tabbar').replaceChildren(...items.filter(([k]) => k !== 'config').map(([k, n, d]) => el('button', { 'data-s': k, onclick: () => go(k) }, icon(d), k === 'demanda' ? 'Demanda' : n)));
    markNav();
  }
  const markNav = () => document.querySelectorAll('[data-s]').forEach((b) => { if (b.dataset.s === S.sect) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  function go(k) {
    if (k === 'config' && ME.role !== 'admin') return;
    S.sect = k; save(); markNav(); render(); window.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' });
  }

  function buildSeg() {
    const seg = $('#seg'); const pill = el('span', { class: 'pill', 'aria-hidden': 'true' });
    seg.replaceChildren(pill, ...PRESETS.map(([k, n]) => el('button', { role: 'radio', 'aria-checked': String(k === S.preset), 'data-p': k, 'aria-label': n, onclick: () => setPreset(k) }, el('span', { class: 'l' }, n), el('span', { class: 's', 'aria-hidden': 'true' }, SHORT[k]))));
    later(movePill);
  }
  function movePill() { const b = $(`#seg [data-p="${S.preset}"]`), p = $('#seg .pill'); if (!p) return; if (!b) { p.style.width = '0'; return; } p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px'; b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  window.addEventListener('resize', movePill);
  function setPreset(k) { if (k === S.preset) return; S.preset = k; S.from = S.to = ''; document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.p === k))); movePill(); save(); load(true); }
  $('#fAdv').addEventListener('change', () => { S.adv = $('#fAdv').value; save(); load(true); });
  $('#fBtn').addEventListener('click', () => filterDrawer());
  function setF(k, v) { S[k] = v == null ? '' : String(v); save(); load(true); }

  // ---------- filtros de producto, canal, tienda, tipo de compra y periodo personalizado
  const fname = (k, v) => { const dm = (D && D.an.dims) || {}; if (v === '' || v == null) return ''; if (k === 'ch') return CHN[dm.channels[v]] || dm.channels[v]; const list = dm[k] || []; return String(v) === '0' ? { cat: 'Sin categoría', store: 'Sin tienda cercana', tipo: 'Sin tipo de compra' }[k] : list[Number(v) - 1]; };
  const FLBL = { cat: 'Categoría', ch: 'Canal', store: 'Tienda cercana', tipo: 'Tipo de compra' };
  function filterDrawer() {
    if (!D) return;
    const dm = D.an.dims;
    const opts = { cat: [...dm.cat.map((n, i) => [i + 1, n]), [0, 'Sin categoría registrada']], ch: dm.channels.map((n, i) => [i, CHN[n] || n]), store: [...dm.store.map((n, i) => [i + 1, n]), [0, 'Sin tienda cercana registrada']], tipo: [...dm.tipo.map((n, i) => [i + 1, n]), [0, 'Sin tipo registrado']] };
    openDrawer('Filtros', 'Filtrar el portal', (b) => {
      const sel = {};
      const f = el('form', { class: 'fform', onsubmit: (e) => { e.preventDefault(); for (const k of FK) S[k] = sel[k].value; if (fromI.value && toI.value && toI.value >= fromI.value) { S.preset = 'custom'; S.from = fromI.value; S.to = toI.value; buildSeg(); } save(); closeDrawer(); load(true); } });
      for (const k of FK) { sel[k] = el('select', { name: k }, el('option', { value: '' }, 'Todas'), ...opts[k].map(([v, n]) => el('option', { value: String(v) }, n))); sel[k].value = S[k]; f.append(el('label', {}, FLBL[k], sel[k])); }
      const fromI = el('input', { type: 'date', value: S.preset === 'custom' ? S.from : '', max: TODAY }), toI = el('input', { type: 'date', value: S.preset === 'custom' ? S.to : '', max: TODAY });
      f.append(el('fieldset', {}, el('legend', {}, 'Periodo personalizado'), el('div', { class: 'two' }, el('label', {}, 'Desde', fromI), el('label', {}, 'Hasta', toI))));
      f.append(el('div', { class: 'fact' }, el('button', { type: 'submit', class: 'btn-primary' }, 'Aplicar filtros'), el('button', { type: 'button', class: 'btn-ghost', onclick: () => { for (const k of FK) S[k] = ''; if (S.preset === 'custom') { S.preset = 'mes'; S.from = S.to = ''; buildSeg(); } save(); closeDrawer(); load(true); } }, 'Quitar filtros')));
      b.append(el('p', { class: 'muted' }, 'Los filtros se aplican a leads, ventas, visitas y demanda. Las metas y los 7 KPI se calculan por asesor y periodo.'), f);
    });
  }
  function chips() {
    const box = $('#chips'); const list = [];
    if (S.preset === 'custom') list.push(el('span', { class: 'fchip' }, `${fds(S.from)} – ${fdy(S.to)}`, el('button', { 'aria-label': 'Quitar periodo personalizado', onclick: () => { S.preset = 'mes'; S.from = S.to = ''; buildSeg(); save(); load(true); } }, '×')));
    for (const k of kfilters()) list.push(el('span', { class: 'fchip' }, `${FLBL[k]}: ${fname(k, S[k])}`, el('button', { 'aria-label': 'Quitar filtro ' + FLBL[k], onclick: () => setF(k, '') }, '×')));
    box.replaceChildren(...list); const n = kfilters().length + (S.preset === 'custom' ? 1 : 0);
    $('#fCount').textContent = n ? ` · ${n}` : ''; $('#fBtn').classList.toggle('on', n > 0);
  }

  // ---------- carga
  async function load(changed) {
    const seq = ++LOADSEQ;
    if (!D) $('#view').replaceChildren(skeleton());
    $('#view').setAttribute('aria-busy', 'true'); document.body.classList.add('busy');
    const P = per(), A = advq(), F = fq();
    const [v3, an, sl, v3T, anT, slT, pr] = await Promise.all([
      api(`api/v3/summary?${P}${A}`), api(`api/v4/analysis?${P}${A}${F}`), api(`api/v4/sales?${P}${A}${F}&size=1`),
      api(`api/v3/summary?${P}`), api(`api/v4/analysis?${P}${F}`), api(`api/v4/sales?${P}${F}&size=1`), api('api/v4/priorities')]);
    if (seq !== LOADSEQ) return;
    document.body.classList.remove('busy');
    if ([v3, an, sl].some((r) => r.status === 401)) return boot();
    if ([v3, an, sl, v3T, anT, slT].some((r) => r.status !== 200)) { $('#view').replaceChildren(el('div', { class: 'card empty-state' }, el('h2', {}, 'No pudimos cargar los datos'), el('p', {}, 'El servidor no respondió. Vuelve a intentarlo en unos minutos.'), el('button', { class: 'btn-primary', onclick: () => load() }, 'Reintentar'))); return; }
    const pp = v3.body.previous && v3.body.previous.period;
    const slP = pp ? await api(`api/v4/sales?from=${pp.from}&to=${pp.to}${A}${F}&size=1`) : { body: null };
    if (seq !== LOADSEQ) return;
    const old = D;
    D = { v3: v3.body, an: an.body, sl: sl.body, v3T: v3T.body, anT: anT.body, slT: slT.body, pr: pr.status === 200 ? pr.body : null, slP: slP.body };
    $('#view').removeAttribute('aria-busy');
    fillAdv(); header(); chips(); render();
    if (changed && old) announce(old);
  }
  function skeleton() {
    const g = el('div', { class: 'grid loading', 'aria-label': 'Cargando' });
    [['hero', 360], ['stack', 360], ['team', 420], ['kpis', 420]].forEach(([c, h]) => { const d = el('div', { class: c + ' skel' }); d.style.minHeight = h + 'px'; g.append(d); });
    return g;
  }
  function fillAdv() {
    const s = $('#fAdv'); const advs = (D.v3T.advisors || []).slice().sort((a, b) => a.advisor.localeCompare(b.advisor));
    s.replaceChildren(el('option', { value: '' }, 'Todo el equipo'), ...advs.map((a) => el('option', { value: a.advisor_id }, a.advisor)));
    if (S.adv && !advs.some((a) => String(a.advisor_id) === String(S.adv))) S.adv = '';
    s.value = S.adv;
  }
  function header() {
    const f = D.an.freshness || {}; const p = D.v3.period;
    const stale = f.kommo && f.kommo.stale;
    const range = p.from === p.to ? fdy(p.from) : `${fds(p.from)} – ${fdy(p.to)}`;
    const kx = (D.an.meta || {}).kommo_extracted_at || (f.kommo || {}).last_ok;
    const adm = ME && ME.role === 'admin';
    // Gerencia: un aviso simple. El detalle de fuentes y cargas queda en Configuración (administración).
    $('#upd').replaceChildren(el('span', { class: 'dot' + (stale ? ' old' : '') }), `${range} · actualizado ${tz(f.cut_at || D.v3.status.last_ok)}`,
      adm && (stale || (f.kommo && f.kommo.automatic === false)) ? el('span', { class: 'stale' }, ` · Productos, tiendas y razones de pérdida de Kommo al ${tz(kx)}${stale ? ' (desactualizado: sin actualización automática)' : ' (sin actualización automática)'}`)
        : !adm && stale ? el('span', { class: 'stale' }, ' · algunos datos de productos y tiendas pueden no estar al día') : '');
  }
  function announce(old) {
    const a = salesNow(old), b = salesNow(D);
    const who = S.adv ? (D.v3.advisors[0] || {}).advisor : 'el equipo';
    $('#changed').replaceChildren(el('span', {}, `${PLBL[S.preset]} · ${who}: ventas ${nf(a)} → ${nf(b)}, leads ${nf(old.an.totals.leads)} → ${nf(D.an.totals.leads)}`));
  }
  const salesNow = (d) => (d.sl.consolidated != null ? d.sl.consolidated : d.sl.total);

  // ---------- render por sección
  const SECTIONS = {};
  function render() {
    const v = $('#view');
    $('#pageTitle').textContent = S.sect === 'inicio' ? 'Rendimiento Comercial' : SECT.find((s) => s[0] === S.sect)[1];
    document.title = 'Innovatek · ' + (S.sect === 'inicio' ? 'Rendimiento Comercial' : SECT.find((s) => s[0] === S.sect)[1]);
    if (!D) return;
    const fn = S.sect === 'inicio' ? home : SECTIONS[S.sect];
    const node = fn();
    v.replaceChildren(node); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter');
  }

  // ---------- metas del periodo (meta oficial vs ritmo esperado: nunca se confunden)
  function goalModel(v3, sales) {
    const t = v3.totals, monthly = t.sales_goal_monthly, prorated = t.sales_goal;
    const curMonth = S.preset === 'mes', prevMonth = S.preset === 'mes_anterior';
    const m = { sales, monthly, curMonth };
    if (curMonth || prevMonth) {
      m.goal = monthly; m.goalLabel = 'Meta mensual';
      m.expected = curMonth ? prorated : null;
      const frac = curMonth && monthly ? prorated / monthly : null;
      m.projection = frac && frac >= 0.15 ? Math.round(sales / frac) : null;   // solo con al menos 15 % del mes transcurrido
      m.frac = frac;
    } else { m.goal = prorated; m.goalLabel = 'Meta del periodo'; m.expected = null; m.projection = null; }
    m.pct = m.goal ? 100 * sales / m.goal : null;
    m.gap = m.goal ? Math.max(0, m.goal - sales) : null;
    m.pace = m.expected ? 100 * sales / m.expected : null;
    return m;
  }
  const light = (p) => p == null ? ['nd', 'Sin meta'] : p >= 100 ? ['ok', 'Cumplido'] : p >= 50 ? ['mid', 'En avance'] : ['bad', 'Bajo meta'];
  function deltaChip(now, prev, unit = '', pp = false) {
    if (prev == null || now == null) return null;
    const d = now - prev; if (!pp && prev === 0 && now === 0) return null;
    const txt = pp ? `${d >= 0 ? '+' : '−'}${nf(Math.abs(d), 1)} pp` : prev ? `${d >= 0 ? '+' : '−'}${nf(Math.abs(100 * d / prev), 0)}%` : `${d >= 0 ? '+' : '−'}${nf(Math.abs(d))}`;
    return el('span', { class: 'delta ' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') }, (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '') + txt + unit);
  }

  // ---------- INICIO
  function home() {
    const root = el('div', {});
    const sales = salesNow(D);
    const G = goalModel(D.v3, sales);
    const prevSales = D.slP ? salesNow({ sl: D.slP }) : null;
    const prevLbl = D.v3.previous ? `${fds(D.v3.previous.period.from)} – ${fds(D.v3.previous.period.to)}` : '';

    // --- héroe
    const big = el('span', { class: 'num', 'data-k': 'sales' });
    const ringNum = el('span', { class: 'num', 'data-k': 'pct' });
    const R = 54, C = 2 * Math.PI * R;
    const ringVal = sv('circle', { class: 'val', cx: 66, cy: 66, r: R, 'stroke-dasharray': C, 'stroke-dashoffset': C });
    const ring = el('button', { class: 'ring', type: 'button', 'aria-label': 'Cumplimiento comercial: ver por asesor', onclick: () => drawerCompliance(G) },
      sv('svg', { viewBox: '0 0 132 132', 'aria-hidden': 'true' }, sv('defs', {}, sv('linearGradient', { id: 'gComm', x1: '0', y1: '0', x2: '1', y2: '1' }, sv('stop', { offset: '0', 'stop-color': '#B8A8E8' }), sv('stop', { offset: '1', 'stop-color': '#FF2E6C' }))),
        sv('circle', { class: 'trk', cx: 66, cy: 66, r: R }), ringVal),
      el('span', { class: 'lbl' }, ringNum, el('small', {}, 'Cumplimiento')));
    const scale = Math.max(G.goal || 0, G.projection || 0, sales, 1) * 1.04;
    const fill = el('div', { class: 'fill' }), proj = el('div', { class: 'proj' });
    const mk = (cls, label) => el('div', { class: 'mk ' + cls }, el('i'), el('span', {}, label));
    const mGoal = G.goal ? mk('goal', `${G.goalLabel}: ${nf(G.goal)}`) : null;
    const mExp = G.expected ? mk('exp', `Ritmo esperado hoy: ${nf(G.expected)}`) : null;
    const track = el('div', { class: 'track', role: 'img', 'aria-label': `${nf(sales)} ventas de ${nf(G.goal)}${G.expected ? `, ritmo esperado ${nf(G.expected)}` : ''}${G.projection ? `, proyección ${nf(G.projection)}` : ''}` },
      el('div', { class: 'rail' }), proj, fill, mExp, mGoal);
    const stat = (k, label, val, sub, cls, onclick, fmt) => { const n = el('span', { class: 'num ' + (cls || ''), 'data-k': k }); const node = el(onclick ? 'button' : 'div', { class: 'hstat', type: onclick ? 'button' : null, onclick }, el('small', {}, label), n, sub ? el('em', {}, sub) : null); later(() => countTo(n, val, fmt)); return node; };
    const hs = [
      stat('goal', G.goalLabel, G.goal, G.curMonth || S.preset === 'mes_anterior' ? (S.adv ? 'Meta del asesor' : `${nf(D.v3.goals.monthly_sales)} por asesor`) : 'Proporcional a los días laborables', 'y', () => drawerGoal(G)),
      G.expected != null ? stat('exp', 'Ritmo esperado hoy', G.expected, 'Ventas que llevaría al ritmo de la meta', '', null, (v) => nf(v)) : stat('prev', 'Periodo anterior', prevSales, prevLbl),
      stat('gap', 'Brecha', G.gap, G.gap === 0 && G.goal ? 'Meta alcanzada' : 'Ventas que faltan para la meta'),
      G.projection != null ? stat('proj', 'Proyección al cierre', G.projection, 'Si se mantiene el ritmo actual') : stat('pct2', 'Ventas por día', D.v3.period.days ? sales / D.v3.period.days : null, `En ${nf(D.v3.period.days)} días`, '', null, (v) => nf(v, 1))];
    const hero = el('section', { class: 'hero', 'aria-labelledby': 'hT' },
      el('div', { class: 'hero-top' },
        el('div', {},
          el('h2', { id: 'hT' }, 'Ventas realizadas', ' ', info('Ventas únicas por lead en Ventas Tiendas e iPhone CPO, acreditadas al asesor responsable actual. Una venta que se reabre no se cuenta dos veces.')),
          el('button', { class: 'big', type: 'button', onclick: () => drawerSales(), 'aria-label': 'Ver las ventas del periodo' }, big, el('span', { class: 'of' }, 'de ', el('b', {}, nf(G.goal)), ' ', G.goalLabel.toLowerCase())),
          el('div', {}, deltaChip(sales, prevSales, prevLbl ? ` vs ${prevLbl}` : ''))),
        ring),
      track, el('div', { class: 'hero-stats' }, ...hs),
      G.projection != null ? el('p', { class: 'note' }, 'La línea punteada es una proyección, no ventas registradas.') : null);
    later(() => {
      countTo(big, sales); countTo(ringNum, G.pct, (v) => pc(v));
      ringVal.setAttribute('stroke-dashoffset', C * (1 - clamp(G.pct || 0) / 100));
      fill.style.width = clamp(100 * sales / scale) + '%';
      proj.style.width = G.projection ? clamp(100 * G.projection / scale) + '%' : '0';
      if (mGoal) mGoal.style.left = clamp(100 * G.goal / scale) + '%';
      if (mExp) mExp.style.left = clamp(100 * G.expected / scale) + '%';
    });

    // --- prospectos y atención
    const A = D.an.totals, AP = (D.an.previous || {}).totals || {};
    const leadsN = el('span', { class: 'num', 'data-k': 'leads' });
    const series = (D.an.series && D.an.series.rows) || [];
    const spark = sparkline(series.map((r) => r[1]));
    const leadsCard = el('button', { class: 'card kcard click', type: 'button', onclick: () => drawerLeads() },
      el('div', { class: 'top' }, el('span', { class: 'lab' }, 'Leads recibidos'), deltaChip(A.leads, AP.leads)), leadsN, spark);
    const covN = el('span', { class: 'num', 'data-k': 'cov' });
    const cf = el('div', { class: 'f' }), cp = el('div', { class: 'p', title: 'Periodo anterior' });
    const covCard = el('button', { class: 'card kcard click', type: 'button', onclick: () => drawerCoverage() },
      el('div', { class: 'top' }, el('span', { class: 'lab' }, 'Atendidos por el equipo'), deltaChip(A.coverage, AP.coverage, '', true)),
      covN, el('div', {}, el('div', { class: 'cov' }, cf, AP.coverage != null ? cp : null), el('div', { class: 'legend' }, el('span', {}, `${nf(A.managed)} de ${nf(A.leads)} con respuesta de un asesor`), AP.coverage != null ? el('span', {}, `Antes ${pc(AP.coverage)}`) : null)));
    later(() => { countTo(leadsN, A.leads); countTo(covN, A.coverage, (v) => pc(v)); cf.style.width = clamp(A.coverage || 0) + '%'; cp.style.left = clamp(AP.coverage || 0) + '%'; });

    const top = el('div', { class: 'grid' }, hero, el('div', { class: 'stack' }, leadsCard, covCard));
    root.append(top);

    // --- prioridades
    root.append(prioSection());

    // --- equipo + 7 KPI
    root.append(el('div', { class: 'sect-h' }, el('div', {}, el('h2', {}, 'Equipo comercial'), el('p', {}, 'Ventas frente a la meta, prospectos recibidos y atención de cada asesor'))));
    root.append(el('div', { class: 'grid' }, teamCard(), kpiCard()));
    return root;
  }

  function sparkline(vals) {
    const w = 300, h = 54, n = vals.length;
    const s = sv('svg', { class: 'spark', width: '100%', height: h, viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    s.append(sv('defs', {}, sv('linearGradient', { id: 'gCyan', x1: 0, y1: 0, x2: 0, y2: 1 }, sv('stop', { offset: 0, 'stop-color': '#00BFEA', 'stop-opacity': '.28' }), sv('stop', { offset: 1, 'stop-color': '#00BFEA', 'stop-opacity': '0' }))));
    if (n < 2) return s;
    const mx = Math.max(...vals, 1);
    const pts = vals.map((v, i) => [i * w / (n - 1), h - 4 - (h - 8) * v / mx]);
    const ln = 'M' + pts.map((p) => p.map((x) => x.toFixed(1)).join(' ')).join('L');
    const prev = PREV._spark && PREV._spark.n === n ? PREV._spark : null;
    const a = sv('path', { class: 'ar', d: (prev ? prev.ln : ln.replace(/ [\d.]+(?=L|$)/g, ' ' + h)) + `L${w} ${h}L0 ${h}Z` });
    const l = sv('path', { class: 'ln', d: prev ? prev.ln : ln.replace(/ [\d.]+(?=L|$)/g, ' ' + h) });
    s.append(a, l);
    later(() => { l.setAttribute('d', ln); a.setAttribute('d', ln + `L${w} ${h}L0 ${h}Z`); });
    PREV._spark = { n, ln };
    return s;
  }

  // ---------- prioridades automáticas (motor de reglas: cifras y casos vienen del corte)
  const SEVORD = { alta: 0, media: 1, baja: 2 };
  function prioText(r) {
    const m = r.metric || {};
    switch (r.rule_id) {
      case 'P01': return { t: `${m.advisor} necesita apoyo en atención`, i: `Atiende al ${pc(m.coverage)} de sus ${nf(m.leads)} prospectos; el equipo, al ${pc(m.team_coverage)}.`, a: 'Revisar las oportunidades pendientes y dar primera respuesta.', b: `Ver ${nf(r.count)} oportunidades` };
      case 'P02': return { t: `${m.advisor} recibe muchos prospectos y cierra poco`, i: `${nf(m.leads)} prospectos este mes y ${nf(m.sales_month)} ${m.sales_month === 1 ? 'venta' : 'ventas'}.`, a: 'Revisar el avance de sus oportunidades activas.', b: `Ver ${nf(r.count)} oportunidades` };
      case 'P03': return { t: 'Visitas vencidas sin resultado', i: `${nf(m.overdue_visits)} visitas pasaron su fecha sin registrar si el cliente compró.`, a: 'Registrar el resultado o reprogramar cada visita.', b: `Ver ${nf(r.count)} visitas` };
      case 'P04': return { t: `${m.category} avanza poco`, i: `${nf(m.leads)} prospectos este mes y solo ${nf(m.advanced)} avanzaron a negociación, visita o compra.`, a: 'Revisar la oferta y el seguimiento de la categoría.', b: `Ver ${nf(r.count)} prospectos` };
      case 'P05': return { t: 'Ventas perdidas sin razón', i: `${nf(m.lost_without_reason)} oportunidades se marcaron como perdidas sin indicar el motivo.`, a: 'Indicar la razón de pérdida en cada caso.', b: `Ver ${nf(r.count)} casos` };
      default: return { t: r.name, i: '', a: r.action, b: `Ver ${nf(r.count)} casos` };
    }
  }
  function prioSection() {
    const P = D.pr; const wrap = el('div', {});
    const act = ((P && P.active) || []).slice();
    const advName = S.adv ? (D.v3.advisors[0] || {}).advisor : null;
    act.sort((a, b) => ((advName && b.entity === advName) - (advName && a.entity === advName)) || (SEVORD[a.severity] - SEVORD[b.severity]) || (b.count - a.count));
    wrap.append(el('div', { class: 'sect-h' },
      el('div', {}, el('h2', {}, 'Prioridades comerciales'), el('p', {}, P ? `Revisadas el ${tz(P.evaluated_at)} · este mes` : 'Sin evaluación disponible')),
      act.length > 3 ? el('button', { class: 'btn-ghost', 'aria-expanded': String(SHOW_ALL_PRIOS), onclick: () => { SHOW_ALL_PRIOS = !SHOW_ALL_PRIOS; render(); } }, SHOW_ALL_PRIOS ? 'Ver menos' : `Ver todas (${act.length})`) : null));
    if (!act.length) { wrap.append(el('div', { class: 'card' }, el('p', { class: 'empty' }, 'No hay prioridades activas en este corte.'))); return wrap; }
    const g = el('div', { class: 'prios' });
    act.slice(0, SHOW_ALL_PRIOS ? act.length : 3).forEach((r) => {
      const x = prioText(r); const ev = ((P.evolution || {})[r.rule_id] || []).filter((e) => e[1] != null);
      const d = ev.length >= 2 ? ev[ev.length - 1][1] - ev[ev.length - 2][1] : null;
      g.append(el('article', { class: `card prio ${r.severity}` },
        el('span', { class: 'tag' }, r.severity === 'alta' ? 'Prioridad alta' : 'Oportunidad de mejora'),
        el('h3', {}, x.t), el('p', {}, x.i), el('div', { class: 'act' }, x.a),
        el('div', { class: 'foot' }, el('span', { class: 'trend' }, d == null ? '' : d === 0 ? 'Sin cambio desde la revisión anterior' : `${d > 0 ? '+' : '−'}${nf(Math.abs(d))} desde la revisión anterior`),
          el('button', { class: 'btn-case', onclick: () => drawerCases(r, x) }, x.b))));
    });
    wrap.append(g);
    if (P.stale && P.stale.length) wrap.append(el('p', { class: 'muted' }, `${P.stale.length} prioridad(es) en espera de datos actualizados de productos; no se muestran como vigentes.`));
    return wrap;
  }

  // Usuarios con leads que no están en el equipo de asesores (p. ej. la agencia que atiende redes sociales): se muestran aparte.
  const outside = (v) => { const ids = new Set((v.advisors || []).map((a) => a.advisor_id)); const x = (v.leads_by_advisor || []).filter((r) => !ids.has(r[1]) && r[2] > 0).sort((a, b) => b[2] - a[2])[0]; return x ? [String(x[0]).replace(/\s*\(.*\)\s*$/, ''), x[1], x[2]] : null; };
  // ---------- equipo comercial
  function teamRows() {
    const sb = Object.fromEntries((D.slT.by_advisor || []).map(([n, c]) => [n, c]));
    const tm = Object.fromEntries((D.anT.team || []).map((t) => [t.advisor_id, t]));
    const flagged = new Set(((D.pr && D.pr.active) || []).filter((r) => r.rule_id === 'P01' || r.rule_id === 'P02').map((r) => r.entity));
    const G = goalModel(D.v3T, 0);
    const rows = (D.v3T.advisors || []).map((a) => {
      const t = tm[a.advisor_id] || {}; const s = sb[a.advisor] || 0;
      const exp = a.sales_goal, mon = a.sales_goal_monthly;
      const goal = G.curMonth || S.preset === 'mes_anterior' ? mon : exp;
      const pace = S.preset === 'mes' ? (exp ? 100 * s / exp : null) : (goal ? 100 * s / goal : null);
      return { a, id: a.advisor_id, name: a.advisor, sales: s, goal, exp: S.preset === 'mes' ? exp : null, pace, leads: t.leads || 0, cov: t.coverage, flag: flagged.has(a.advisor), x7: a.x_of_7 };
    });
    rows.sort((x, y) => y.sales - x.sales || y.leads - x.leads);
    return rows;
  }
  function covState(c, team) { if (c == null) return ['nd', 'Sin datos']; if (c >= team) return ['ok', 'Buena']; if (c >= team - 15) return ['mid', 'Regular']; return ['bad', 'Baja']; }
  function teamCard() {
    const rows = teamRows(); const teamCov = D.anT.totals.coverage;
    const maxS = Math.max(...rows.map((r) => Math.max(r.goal || 0, r.sales)), 1), maxL = Math.max(...rows.map((r) => r.leads), 1);
    const card = el('section', { class: 'card team', 'aria-labelledby': 'tmT' },
      el('h2', { id: 'tmT' }, 'Rendimiento por asesor', info('Ventas: barra frente a la meta; la marca amarilla es el ritmo esperado a hoy. Estado de ventas: Cumplido ≥ 100 %, En avance ≥ 50 %, Bajo meta < 50 % del ritmo esperado. Atención: porcentaje de sus prospectos con respuesta de un asesor. Buena = igual o mejor que el equipo; Regular = hasta 15 puntos por debajo; Baja = más de 15 puntos por debajo. "Necesita apoyo" lo marca el motor de prioridades.')),
      el('p', { class: 'sub' }, `Toca un asesor para ver su perfil. Equipo: ${pc(teamCov)} de atención.`),
      el('div', { class: 'team-head', 'aria-hidden': 'true' }, el('span', {}, 'Asesor'), el('span', {}, 'Ventas y meta'), el('span', {}, 'Prospectos'), el('span', {}, 'Atención')));
    rows.forEach((r, i) => {
      const [sc, sl] = light(r.pace); const [cc, cl] = covState(r.cov, teamCov);
      const sf = el('div', { class: 'f' }), pace = r.exp ? el('div', { class: 'pace' }) : null;
      const lf = el('div', { class: 'f' }), vf = el('div', { class: 'f' });
      const av = el('span', { class: 'av' }, initials(r.name)); av.style.background = AVC[i % AVC.length];
      const row = el('button', { class: 'trow' + (String(r.id) === String(S.adv) ? ' sel' : ''), type: 'button', onclick: () => drawerAdvisor(r.id), 'aria-label': `${r.name}: ${r.sales} ventas, ${sl}; ${r.leads} prospectos; atención ${pc(r.cov)}, ${cl}${r.flag ? '; necesita apoyo' : ''}` },
        el('span', { class: 'who' }, av, el('span', {}, el('b', {}, r.name), r.flag ? el('span', { class: 'flag' }, 'Necesita apoyo') : null)),
        el('span', { class: 'c-sales' }, el('span', { class: 'cellv' }, el('span', {}, el('span', { class: 'num' }, nf(r.sales)), r.goal ? el('span', { class: 'muted' }, ` de ${nf(r.goal)}`) : null), el('span', { class: 'st ' + sc }, sl)), el('span', { class: 'bar2' }, sf, pace)),
        el('span', {}, el('span', { class: 'cellv' }, el('span', { class: 'num' }, nf(r.leads))), el('span', { class: 'bar2 mini' }, lf)),
        el('span', {}, el('span', { class: 'cellv' }, el('span', { class: 'num' }, pc(r.cov)), el('span', { class: 'st ' + cc }, cl)), el('span', { class: 'bar2 mini covv' }, vf)));
      card.append(row);
      later(() => { sf.style.width = clamp(100 * r.sales / maxS) + '%'; sf.style.background = sc === 'ok' ? 'var(--ok)' : sc === 'mid' ? 'var(--violet)' : 'var(--pink)'; if (pace) pace.style.left = clamp(100 * r.exp / maxS) + '%'; lf.style.width = clamp(100 * r.leads / maxL) + '%'; vf.style.width = clamp(r.cov || 0) + '%'; vf.style.background = cc === 'bad' ? 'var(--pink)' : cc === 'mid' ? 'var(--yellow)' : 'var(--violet)'; });
    });
    const estr = outside(D.v3T);
    card.append(el('div', { class: 'team-foot' }, el('span', {}, el('i', { class: 'lg1' }), 'Ventas'), el('span', {}, el('i', { class: 'lg2' }), 'Ritmo esperado'),
      estr ? el('span', {}, `${estr[0]} (${nf(estr[2])} prospectos, funciones como comentarios de redes sociales) no forma parte del equipo de asesores.`) : null));
    later(() => { const a = card.querySelector('.lg1'), b = card.querySelector('.lg2'); if (a) a.style.background = 'var(--violet)'; if (b) b.style.background = 'var(--yellow)'; });
    return card;
  }

  // ---------- 7 KPI (diarios; separados de la meta mensual de ventas)
  const KNAME = { leads_new: 'Leads nuevos atendidos', followups: 'Seguimientos efectivos', neg: 'Negociaciones', visits: 'Visitas programadas', process: 'Procesos de compra', won_today: 'Ventas registradas', unique_managed: 'Gestiones únicas' };
  const KDEF = { leads_new: 'Leads que recibieron la primera respuesta de un asesor.', followups: 'Gestiones de seguimiento del asesor sobre leads existentes.', neg: 'Leads únicos que entraron a Negociación.', visits: 'Leads únicos que entraron a Visita programada.', process: 'Leads únicos que entraron a Compra en proceso.', won_today: 'Ventas registradas por día, como se mide el KPI diario. Puede diferir de las ventas únicas del encabezado cuando una venta se reabre.', unique_managed: 'Leads distintos gestionados por el asesor.' };
  const KORD = ['leads_new', 'followups', 'neg', 'visits', 'process', 'won_today', 'unique_managed'];
  function kpiCard() {
    const t = D.v3.totals; const daily = Object.fromEntries((D.v3.goals.kpis || []).map((k) => [k.kpi, k.daily]));
    const items = KORD.map((k) => { const real = t.kpi_real[k], goal = t.kpi_goal[k]; const p = goal ? 100 * real / goal : null; return { k, real, goal, p, l: light(p) }; });
    const cnt = (c) => items.filter((x) => x.l[0] === c).length;
    const card = el('section', { class: 'card kpis', 'aria-labelledby': 'kT' },
      el('h2', { id: 'kT' }, 'Los 7 KPI diarios', info('Suma del periodo frente a la meta diaria de cada KPI por los días laborables de cada asesor. Son metas de actividad diaria, distintas de la meta mensual de ventas.')),
      el('p', { class: 'sub' }, S.adv ? `${(D.v3.advisors[0] || {}).advisor} · ${PLBL[S.preset].toLowerCase()}` : `Todo el equipo · ${PLBL[S.preset].toLowerCase()}`),
      el('div', { class: 'ksum' }, el('span', { class: 'chip ok' }, `${cnt('ok')} cumplidos`), el('span', { class: 'chip mid' }, `${cnt('mid')} en avance`), el('span', { class: 'chip bad' }, `${cnt('bad')} bajo meta`)));
    const grid = el('div', { class: 'kgrid' });
    items.forEach((x, i) => {
      const R = 21, C = 2 * Math.PI * R;
      const val = sv('circle', { class: 'val', cx: 26, cy: 26, r: R, 'stroke-dasharray': C, 'stroke-dashoffset': C });
      grid.append(el('button', { class: `kpi ${x.l[0]}${i === 6 ? ' wide' : ''}`, type: 'button', onclick: () => drawerKpi(x.k), 'aria-label': `${KNAME[x.k]}: ${nf(x.real)} de ${nf(x.goal)}, ${x.l[1]}` },
        el('span', { class: 'g' }, sv('svg', { viewBox: '0 0 52 52', 'aria-hidden': 'true' }, sv('circle', { class: 'trk', cx: 26, cy: 26, r: R }), val), el('span', {}, x.p == null ? '—' : nf(Math.min(x.p, 999)) + '%')),
        el('span', {}, el('b', {}, KNAME[x.k]), el('small', {}, `${nf(x.real)} de ${nf(x.goal)} · meta ${nf(daily[x.k])} al día`), el('span', { class: 'st ' + x.l[0] }, x.l[1]))));
      later(() => val.setAttribute('stroke-dashoffset', C * (1 - clamp(x.p || 0) / 100)));
    });
    card.append(grid);
    return card;
  }

  // ---------- panel lateral
  const dw = $('#drawer'), scrim = $('#scrim'); let lastFocus = null;
  function openDrawer(kicker, title, fill) {
    lastFocus = document.activeElement; hideTip();
    $('#dwK').textContent = kicker || ''; $('#dwT').textContent = title; const b = $('#dwB'); b.replaceChildren(); b.scrollTop = 0;
    scrim.classList.remove('hidden'); later(() => { scrim.classList.add('on'); dw.classList.add('on'); }); dw.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    setTimeout(() => $('#dwX').focus(), 60);
    fill(b);
  }
  function closeDrawer() { dw.classList.remove('on'); scrim.classList.remove('on'); dw.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; setTimeout(() => scrim.classList.add('hidden'), 300); if (lastFocus) lastFocus.focus(); }
  $('#dwX').addEventListener('click', closeDrawer); scrim.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dw.classList.contains('on')) closeDrawer(); if (e.key === 'Tab' && dw.classList.contains('on')) { const f = [...dw.querySelectorAll('button,a[href],select,input')].filter((x) => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  // deslizar hacia abajo para cerrar en el móvil
  (() => { let y0 = null; dw.addEventListener('touchstart', (e) => { if ($('#dwB').scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true }); dw.addEventListener('touchend', (e) => { if (y0 != null && e.changedTouches[0].clientY - y0 > 90) closeDrawer(); y0 = null; }, { passive: true }); })();

  const kv = (...pairs) => el('div', { class: 'kv' }, ...pairs.filter(Boolean).map(([l, v]) => el('div', {}, el('small', {}, l), el('span', { class: 'num' }, v))));
  const hbars = (rows, fmt = (v) => nf(v), color) => { const mx = Math.max(...rows.map((r) => r[1] || 0), 1); return el('div', {}, ...rows.map(([n, v, extra]) => { const f = el('div', { class: 'f' }); if (color) f.style.background = color; later(() => { f.style.width = clamp(100 * (v || 0) / mx) + '%'; }); return el('div', { class: 'hb' }, el('span', {}, n), el('span', { class: 'bar2' }, f), el('span', { class: 'num' }, fmt(v), extra ? el('span', { class: 'muted' }, extra) : null)); })); };
  const kommoA = (url) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir en Kommo ↗');
  const loadingP = () => el('p', { class: 'empty' }, 'Cargando…');

  async function drawerSales(pipe) {
    const n = pipe === 'vt' ? D.sl.ventas_tiendas : pipe === 'cpo' ? D.sl.iphone_cpo : salesNow(D);
    const what = pipe === 'vt' ? 'en Ventas Tiendas' : pipe === 'cpo' ? 'de iPhone CPO' : 'realizadas';
    openDrawer(PLBL[S.preset] + (S.adv ? ' · ' + (D.v3.advisors[0] || {}).advisor : ''), `${nf(n)} ventas ${what}`, async (b) => {
      b.append(kv(['Ventas Tiendas', nf(D.sl.ventas_tiendas)], ['iPhone CPO', nf(D.sl.iphone_cpo)], ['Tiempo de cierre', D.sl.median_cycle_days != null ? nf(D.sl.median_cycle_days, 1) + ' días' : '—']));
      if (!S.adv && D.sl.by_advisor && D.sl.by_advisor.length) b.append(el('h3', {}, 'Por asesor'), hbars(D.sl.by_advisor));
      if (D.sl.by_product && D.sl.by_product.length) b.append(el('h3', {}, 'Productos más vendidos'), hbars(D.sl.by_product.slice(0, 6), undefined, 'var(--cyan)'));
      const h = el('h3', {}, 'Cada venta'); const list = el('div', { class: 'list' }, loadingP()); b.append(h, list);
      let recs = [], page = 1, pages = 1;
      do { const r = await api(`api/v4/sales?${per()}${advq()}${fq()}${pipe ? '&pipe=' + pipe : ''}&size=100&page=${page}`); if (r.status !== 200) break; recs = recs.concat(r.body.records); pages = r.body.pages; page++; } while (page <= pages && page < 20);
      list.replaceChildren(...(recs.length ? recs.map((s) => el('div', { class: 'li' }, el('span', {}, el('b', {}, [s.product, s.brand].filter(Boolean).join(' · ') || 'Producto sin registrar'),
        el('small', {}, [s.advisor, fds(s.date), s.tipo, s.cycle_days != null ? `cierre en ${nf(s.cycle_days, 0)} ${Math.round(s.cycle_days) === 1 ? 'día' : 'días'}` : null, s.store ? 'tienda cercana: ' + s.store : null, s.pipe_name === 'IPHONE CPO' || /cpo/i.test(s.pipe_name || '') ? 'iPhone CPO' : null].filter(Boolean).join(' · '))), kommoA(s.kommo_url))) : [el('p', { class: 'empty' }, 'No hay ventas en este periodo.')]));
      h.textContent = `Cada venta (${nf(recs.length)})`;
      if (ME.role === 'admin' && D.sl.review_count) b.append(el('div', { class: 'def' }, el('b', {}, `${nf(D.sl.review_count)} registros por revisar. `), 'Reaperturas, reasignaciones o datos incompletos. Su detalle está en Configuración.'));
    });
  }
  function drawerGoal(G) {
    openDrawer('Meta', G.goalLabel, (b) => {
      b.append(kv([G.goalLabel, nf(G.goal)], ['Ventas', nf(G.sales)], ['Cumplimiento', pc(G.pct)]));
      if (G.expected != null) b.append(kv(['Ritmo esperado hoy', nf(G.expected)], ['Brecha', nf(G.gap)], ['Proyección al cierre', G.projection != null ? nf(G.projection) : '—']));
      const rows = teamRows().map((r) => [r.name, r.goal, null]);
      if (!S.adv) b.append(el('h3', {}, 'Meta por asesor'), hbars(rows, (v) => nf(v), 'var(--yellow)'));
      b.append(el('div', { class: 'def' }, el('b', {}, 'Cómo se lee. '), `La meta mensual es de ${nf(D.v3.goals.monthly_sales)} ventas por asesor. El ritmo esperado reparte esa meta entre los días laborables del mes: indica cuántas ventas se llevarían hoy si el mes avanzara al ritmo de la meta. No es la meta oficial. La proyección multiplica el ritmo real y es una estimación, no ventas registradas.`));
      if (ME.role === 'admin') b.append(el('p', {}, el('button', { class: 'btn-ghost', onclick: () => { closeDrawer(); go('config'); } }, 'Editar metas en Configuración')));
    });
  }
  function drawerCompliance(G) {
    openDrawer('Cumplimiento comercial', pc(G.pct) + ' de la meta', (b) => {
      b.append(kv(['Ventas', nf(G.sales)], [G.goalLabel, nf(G.goal)], ['Brecha', nf(G.gap)]));
      const rows = teamRows().map((r) => [r.name, r.goal ? 100 * r.sales / r.goal : null, ` · ${nf(r.sales)} de ${nf(r.goal)}`]);
      b.append(el('h3', {}, 'Por asesor'), hbars(rows, (v) => pc(v), 'var(--violet)'));
      b.append(el('div', { class: 'def' }, 'Cumplimiento = ventas realizadas ÷ meta. Las ventas se acreditan al asesor responsable actual del lead.'));
    });
  }
  function drawerLeads() {
    const A = D.an.totals;
    openDrawer(PLBL[S.preset], `${nf(A.leads)} leads recibidos`, (b) => {
      b.append(kv(['Con respuesta', nf(A.managed)], ['Avanzaron', nf(A.advanced)], ['Perdidos', nf(A.lost)]));
      const ch = (D.v3.channels || []).map(([n, v]) => [n, v]);
      if (ch.length) b.append(el('h3', {}, 'Por canal'), hbars(ch, undefined, 'var(--cyan)'));
      const cats = ((D.an.demand || {}).cat || []).filter((c) => c.name).sort((a, c) => c.leads - a.leads).slice(0, 8).map((c) => [c.name, c.leads]);
      if (cats.length) b.append(el('h3', {}, 'Productos que buscan'), hbars(cats, undefined, 'var(--violet)'));
      const st = ((D.an.demand || {}).store || []).filter((c) => c.name).sort((a, c) => c.leads - a.leads).map((c) => [c.name, c.leads]);
      if (st.length) b.append(el('h3', {}, 'Tienda cercana indicada por el cliente'), hbars(st, undefined, 'var(--lav)'));
      const estr = outside(D.v3);
      if (estr) b.append(el('div', { class: 'def' }, `Incluye ${nf(estr[2])} prospectos gestionados por ${estr[0]} (funciones como comentarios de redes sociales), que no forma parte del equipo de asesores.`));
    });
  }
  function drawerCoverage() {
    const A = D.an.totals;
    openDrawer('Atención', `${pc(A.coverage)} atendidos por el equipo`, (b) => {
      b.append(kv(['Con respuesta', nf(A.managed)], ['Recibidos', nf(A.leads)], ['Sin respuesta', nf(A.leads - A.managed)]));
      const rows = teamRows().map((r) => [r.name, r.cov, ` · ${nf(r.leads)}`]);
      b.append(el('h3', {}, 'Por asesor'), hbars(rows, (v) => pc(v), 'var(--violet)'));
      const p1 = ((D.pr && D.pr.active) || []).find((r) => r.rule_id === 'P01');
      if (p1) b.append(el('p', {}, el('button', { class: 'btn-case', onclick: () => drawerCases(p1, prioText(p1)) }, `Ver las ${nf(p1.count)} oportunidades sin respuesta de ${p1.entity}`)));
      b.append(el('div', { class: 'def' }, 'Porcentaje de los leads recibidos en el periodo que tuvieron al menos una respuesta de un asesor. No cuentan las respuestas automáticas de Laura ni las tareas.'));
    });
  }
  function drawerKpi(k) {
    openDrawer('KPI diario', KNAME[k], (b) => {
      const t = D.v3T.totals; const p = t.kpi_goal[k] ? 100 * t.kpi_real[k] / t.kpi_goal[k] : null;
      b.append(kv(['Equipo', nf(t.kpi_real[k])], ['Meta', nf(t.kpi_goal[k])], ['Avance', pc(p)]));
      const rows = (D.v3T.advisors || []).map((a) => [a.advisor, a.kpis[k].pct, ` · ${nf(a.kpis[k].real)} de ${nf(a.kpis[k].goal)}`]).sort((x, y) => (y[1] || 0) - (x[1] || 0));
      b.append(el('h3', {}, 'Por asesor'), hbars(rows, (v) => pc(v), 'var(--violet)'));
      b.append(el('div', { class: 'def' }, el('b', {}, 'Qué mide. '), KDEF[k], ' Cumplido ≥ 100 %, En avance ≥ 50 %, Bajo meta < 50 %.'));
    });
  }
  async function drawerAdvisor(id) {
    const r = teamRows().find((x) => String(x.id) === String(id)); if (!r) return;
    const a = r.a; const teamCov = D.anT.totals.coverage;
    openDrawer('Perfil del asesor', r.name, async (b) => {
      const [sc, sl] = light(r.pace);
      b.append(kv(['Ventas', `${nf(r.sales)}${r.goal ? ' / ' + nf(r.goal) : ''}`], ['Prospectos', nf(r.leads)], ['Atención', pc(r.cov)]));
      b.append(el('p', {}, el('span', { class: 'chip ' + sc }, 'Ventas: ' + sl), ' ', el('span', { class: 'chip ' + covState(r.cov, teamCov)[0] }, 'Atención ' + covState(r.cov, teamCov)[1].toLowerCase()), ' ', el('span', { class: 'chip mid' }, `${a.x_of_7} de 7 KPI cumplidos`)));
      const pr = ((D.pr && D.pr.active) || []).filter((x) => x.entity === r.name);
      pr.forEach((x) => { const t = prioText(x); b.append(el('div', { class: 'def' }, el('b', {}, t.t + '. '), t.i, ' ', el('button', { class: 'btn-case', onclick: () => drawerCases(x, t) }, t.b))); });
      b.append(el('h3', {}, 'Los 7 KPI'));
      b.append(el('div', {}, ...KORD.map((k) => { const x = a.kpis[k]; const [c, l] = light(x.pct); const f = el('div', { class: 'f' }); f.style.background = c === 'ok' ? 'var(--ok)' : c === 'mid' ? 'var(--yellow)' : 'var(--pink)'; later(() => { f.style.width = clamp(x.pct || 0) + '%'; }); return el('div', { class: 'hb' }, el('span', {}, KNAME[k]), el('span', { class: 'bar2' }, f), el('span', {}, el('span', { class: 'num' }, `${nf(x.real)}/${nf(x.goal)}`), ' ', el('span', { class: 'st ' + c }, l))); })));
      const h = el('h3', {}, 'Oportunidades activas'); const list = el('div', { class: 'list' }, loadingP()); b.append(h, list);
      const L = await api(`api/v4/leads?${per()}&advisor=${r.id}&kind=open_advanced&limit=25`);
      const rows = L.status === 200 ? L.body.rows : [];
      h.textContent = `Oportunidades activas (${nf(L.status === 200 ? L.body.total : 0)})`;
      list.replaceChildren(...(rows.length ? rows.map((x) => el('div', { class: 'li' }, el('span', {}, el('b', {}, x.category || 'Sin categoría'), el('small', {}, [x.stage, 'creado ' + fds(x.created)].join(' · '))), kommoA(x.kommo_url))) : [el('p', { class: 'empty' }, 'Sin oportunidades en negociación, visita o compra en este periodo.')]));
      if (L.status === 200 && L.body.total > rows.length) list.append(el('p', { class: 'muted' }, `Se muestran las ${rows.length} más recientes.`));
    });
  }
  function drawerCases(r, x) {
    let page = 1;
    openDrawer(r.severity === 'alta' ? 'Prioridad alta' : 'Oportunidad de mejora', x.t, (b) => {
      b.append(el('p', { class: 'muted' }, x.i), el('div', { class: 'def' }, el('b', {}, 'Acción: '), x.a));
      const h = el('h3', {}, `Casos (${nf(r.count)})`); const list = el('div', { class: 'list' }); const pg = el('div', { class: 'pager' }); b.append(h, list, pg);
      const show = async () => {
        list.replaceChildren(loadingP());
        const R = await api(`api/v4/priorities/cases?rule=${encodeURIComponent(r.rule_id)}&page=${page}&size=25`);
        if (R.status !== 200) { list.replaceChildren(el('p', { class: 'empty' }, 'No fue posible cargar los casos.')); return; }
        const B = R.body;
        list.replaceChildren(...B.rows.map((c) => el('div', { class: 'li' }, el('span', {}, el('b', {}, c.stage || 'Lead ' + c.lead_id), el('small', {}, [c.advisor, c.created ? 'creado ' + fds(c.created) : null, '#' + c.lead_id].filter(Boolean).join(' · '))), kommoA(c.kommo_url))));
        pg.replaceChildren(el('button', { class: 'btn-ghost', disabled: page <= 1 ? true : null, onclick: () => { page--; show(); } }, 'Anteriores'), el('span', {}, `Página ${B.page} de ${B.pages}`), el('button', { class: 'btn-ghost', disabled: page >= B.pages ? true : null, onclick: () => { page++; show(); } }, 'Siguientes'));
      };
      show();
    });
  }


  // =====================================================================
  //  Componentes de visualización compartidos (un solo sistema de diseño)
  // =====================================================================
  const sectHead = (title, sub, right) => el('div', { class: 'sect-h' }, el('div', {}, el('h2', { class: 'sr' }, title), sub ? el('p', { class: 'lede' }, sub) : null), right || null);
  const pane = (title, sub, right, ...body) => el('section', { class: 'card pane' }, el('div', { class: 'pane-h' }, el('div', {}, el('h3', {}, title), sub ? el('p', { class: 'sub' }, sub) : null), right || null), ...body);
  function tile(label, value, opt = {}) {
    const n = el('span', { class: 'num', 'data-k': opt.k || null });
    const t = el(opt.onclick ? 'button' : 'div', { class: 'tile ' + (opt.tone || ''), type: opt.onclick ? 'button' : null, onclick: opt.onclick || null },
      el('span', { class: 'lab' }, label, opt.info ? info(opt.info) : null), n, opt.sub ? el('span', { class: 'tsub' }, opt.sub) : null, opt.extra || null);
    later(() => countTo(n, value, opt.fmt || ((v) => nf(v))));
    return t;
  }
  // Lista de barras horizontales interactiva (sustituye a las tablas)
  function barList(items, o = {}) {
    const mx = Math.max(1, ...items.map((x) => x.max != null ? x.max : x.value || 0));
    return el('div', { class: 'blist' + (o.compact ? ' compact' : '') }, ...items.map((x, i) => {
      const f = el('i', { class: 'f' }); if (x.color || o.color) f.style.background = x.color || o.color;
      const mk = x.mark != null ? el('i', { class: 'mk' }) : null;
      const row = el(x.onclick ? 'button' : 'div', { class: 'brow' + (x.sel ? ' sel' : ''), type: x.onclick ? 'button' : null, onclick: x.onclick || null, 'aria-pressed': x.onclick && o.toggle ? String(!!x.sel) : null },
        el('span', { class: 'bl' }, x.avatar ? el('span', { class: 'av sm' }, initials(x.label)) : null, el('span', { class: 'bt' }, el('b', {}, x.label), x.sub ? el('small', {}, x.sub) : null)),
        el('span', { class: 'bb' }, f, mk), el('span', { class: 'bv' }, el('b', { class: 'num' }, x.fmt ? x.fmt(x.value) : nf(x.value)), x.tag ? el('span', { class: 'st ' + x.tag[0] }, x.tag[1]) : null));
      if (x.avatar) { const av = row.querySelector('.av'); av.style.background = AVC[i % AVC.length]; }
      later(() => { f.style.width = clamp(100 * (x.value || 0) / mx) + '%'; if (mk) mk.style.left = clamp(100 * x.mark / mx) + '%'; });
      return row;
    }));
  }
  // Columnas (con línea opcional) — p. ej. ventas por día y acumulado frente al ritmo de la meta
  function columns(rows, o = {}) {
    const W = innerWidth < 600 ? 400 : 720, H = o.h || (innerWidth < 600 ? 240 : 220), L = 34, R = 10, T = 14, B = 28;
    const top = Math.max(1, ...rows.map((r) => r.v || 0), ...(o.lines || []).flatMap((l) => l.values.map((v) => v || 0)));
    const n = rows.length, bw = Math.max(2, (W - L - R) / Math.max(n, 1) * 0.62), x = (i) => L + (i + 0.5) * (W - L - R) / Math.max(n, 1), y = (v) => T + (H - T - B) * (1 - v / top);
    const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': o.label || 'Gráfico' });
    for (let g = 0; g <= 3; g++) { const v = top * g / 3; s.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid-l' })); const t = sv('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'ax' }); t.textContent = nf(v); s.append(t); }
    const step = Math.ceil(n / (o.ticks || (innerWidth < 600 ? 5 : 10)));
    rows.forEach((r, i) => {
      const h = Math.max(0, (H - T - B) * (r.v || 0) / top);
      const b = sv('rect', { x: x(i) - bw / 2, y: H - B, width: bw, height: 0, rx: Math.min(4, bw / 3), class: 'col' + (r.tone ? ' ' + r.tone : '') });
      const ti = sv('title'); ti.textContent = `${r.label}: ${nf(r.v)}${r.tip ? ' · ' + r.tip : ''}`; b.append(ti); s.append(b);
      later(() => { b.setAttribute('y', H - B - h); b.setAttribute('height', h); });
      if (i % step === 0 || i === n - 1) { const t = sv('text', { x: x(i), y: H - 9, 'text-anchor': 'middle', class: 'ax' }); t.textContent = r.label; s.append(t); }
    });
    (o.lines || []).forEach((l) => {
      const d = l.values.map((v, i) => v == null ? '' : `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
      const p = sv('path', { d, class: 'ln ' + (l.cls || ''), fill: 'none' }); s.append(p);
      if (!RM.matches) { const len = 4000; p.style.strokeDasharray = l.dash ? '6 6' : `${len}`; if (!l.dash) { p.style.strokeDashoffset = len; later(() => { p.style.transition = 'stroke-dashoffset 1s ease'; p.style.strokeDashoffset = 0; }); } }
    });
    const lg = [o.barName ? [o.barName, 'col'] : null, ...(o.lines || []).map((l) => [l.name, 'ln ' + (l.cls || '')])].filter(Boolean);
    return el('div', { class: 'chartbox' }, s, lg.length ? el('div', { class: 'lgd' }, ...lg.map(([nm, c]) => el('span', {}, el('i', { class: 'sw ' + c }), nm))) : null);
  }
  // Líneas múltiples con área (series del periodo)
  function lines(labels, series, o = {}) {
    const W = innerWidth < 600 ? 400 : 720, H = o.h || (innerWidth < 600 ? 250 : 230), L = 38, R = 10, T = 14, B = 28, n = labels.length;
    const top = Math.max(1, ...series.flatMap((s) => s.values.map((v) => v || 0)));
    const x = (i) => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1)), y = (v) => T + (H - T - B) * (1 - v / top);
    const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': o.label || 'Evolución' });
    for (let g = 0; g <= 3; g++) { const v = top * g / 3; s.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid-l' })); const t = sv('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'ax' }); t.textContent = nf(v); s.append(t); }
    const step = Math.ceil(n / (innerWidth < 600 ? 5 : 9));
    labels.forEach((lb, i) => { if (i % step === 0 || i === n - 1) { const t = sv('text', { x: x(i), y: H - 9, 'text-anchor': 'middle', class: 'ax' }); t.textContent = lb; s.append(t); } });
    series.forEach((se, j) => {
      const d = se.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v || 0).toFixed(1)}`).join('');
      if (j === 0) s.append(sv('path', { d: d + `L${x(n - 1)} ${H - B}L${x(0)} ${H - B}Z`, class: 'area s' + j }));
      const p = sv('path', { d, class: 'ln s' + j, fill: 'none' }); s.append(p);
      if (!RM.matches) { p.style.strokeDasharray = 4000; p.style.strokeDashoffset = 4000; later(() => { p.style.transition = 'stroke-dashoffset 1.1s ease'; p.style.strokeDashoffset = 0; }); }
      se.values.forEach((v, i) => { if (n > 45) return; const c = sv('circle', { cx: x(i), cy: y(v || 0), r: 3.2, class: 'pt s' + j }); const ti = sv('title'); ti.textContent = `${labels[i]} · ${se.name}: ${nf(v)}`; c.append(ti); s.append(c); });
    });
    return el('div', { class: 'chartbox' }, s, el('div', { class: 'lgd' }, ...series.map((se, j) => el('span', {}, el('i', { class: 'sw s' + j }), se.name))));
  }
  // Dona interactiva (partes con nombre, valor y acción)
  function donut(parts, o = {}) {
    const tot = parts.reduce((a, p) => a + (p.value || 0), 0) || 1, R = 46, C = 2 * Math.PI * R;
    const s = sv('svg', { viewBox: '0 0 120 120', class: 'donut', role: 'img', 'aria-label': o.label || 'Distribución' });
    s.append(sv('circle', { cx: 60, cy: 60, r: R, class: 'dtrk' }));
    let acc = 0;
    parts.forEach((p, i) => {
      const len = C * (p.value || 0) / tot; const c = sv('circle', { cx: 60, cy: 60, r: R, class: 'dseg c' + (p.c != null ? p.c : i), 'stroke-dasharray': `0 ${C}`, 'stroke-dashoffset': -acc });
      const ti = sv('title'); ti.textContent = `${p.label}: ${nf(p.value)} (${pc(ratio(p.value, tot))})`; c.append(ti); s.append(c);
      const a0 = acc; later(() => c.setAttribute('stroke-dasharray', `${Math.max(0, len - 1.5)} ${C}`)); acc += len; void a0;
    });
    const t1 = sv('text', { x: 60, y: 58, 'text-anchor': 'middle', class: 'dnum' }); t1.textContent = o.center != null ? o.center : nf(tot); s.append(t1);
    const t2 = sv('text', { x: 60, y: 74, 'text-anchor': 'middle', class: 'dlab' }); t2.textContent = o.centerLabel || ''; s.append(t2);
    return el('div', { class: 'donutbox' }, s, el('div', { class: 'dleg' }, ...parts.map((p, i) => el(p.onclick ? 'button' : 'div', { class: 'dli' + (p.sel ? ' sel' : ''), type: p.onclick ? 'button' : null, onclick: p.onclick || null }, el('i', { class: 'sw c' + (p.c != null ? p.c : i) }), el('span', {}, p.label), el('b', { class: 'num' }, nf(p.value)), el('small', {}, pc(ratio(p.value, tot)))))));
  }
  // Anillo de porcentaje pequeño
  function ringPct(p, tone, size = 64) {
    const R = size / 2 - 6, C = 2 * Math.PI * R; const v = sv('circle', { cx: size / 2, cy: size / 2, r: R, class: 'rv ' + (tone || ''), 'stroke-dasharray': C, 'stroke-dashoffset': C });
    later(() => v.setAttribute('stroke-dashoffset', C * (1 - clamp(p || 0) / 100)));
    return el('span', { class: 'rpct' }, sv('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, 'aria-hidden': 'true' }, sv('circle', { cx: size / 2, cy: size / 2, r: R, class: 'rt' }), v), el('b', {}, p == null ? '—' : pc(Math.min(p, 999))));
  }
  const toneOf = (c) => c === 'ok' ? 'ok' : c === 'mid' ? 'mid' : c === 'bad' ? 'bad' : '';
  const seglite = (opts, cur, onpick) => el('div', { class: 'seglite', role: 'group' }, ...opts.map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(k === cur), onclick: () => onpick(k) }, n)));
  const filterNote = (txt) => kfilters().length ? el('p', { class: 'fnote' }, txt) : null;
  const rosterIds = () => new Set((D.v3T.advisors || []).map((a) => a.advisor_id));
  async function allSales(extra = '') {
    let recs = [], page = 1, pages = 1;
    do { const r = await api(`api/v4/sales?${per()}${advq()}${fq()}${extra}&size=100&page=${page}`); if (r.status !== 200) break; recs = recs.concat(r.body.records); pages = r.body.pages; page++; } while (page <= pages && page < 30);
    return recs;
  }
  function regroupDays(labelsIso, values, g) {   // día → semana/mes
    if (g === 'day') return { labels: labelsIso.map(fds), values };
    const m = new Map();
    labelsIso.forEach((d, i) => { let k = d.slice(0, 7); if (g === 'week') { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); k = x.toISOString().slice(0, 10); } m.set(k, values.map((v, j) => (m.get(k) || [])[j] || 0).map((a, j) => a + (values[j][i] || 0))); });
    const keys = [...m.keys()].sort();
    return { labels: keys.map((k) => g === 'month' ? MES[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(2, 4) : fds(k)), values: values.map((_, j) => keys.map((k) => m.get(k)[j])) };
  }
  const add = (r, ...k) => { r.append(...k.filter((x) => x != null && x !== false)); return r; };
  let GRAN = null, TEAMMET = 'sales', SALESORT = ['date', 'desc'], AUDDIM = 'audit';

  // =====================================================================
  //  VENTAS
  // =====================================================================
  SECTIONS.ventas = function () {
    const root = el('div', {}); const sl = D.sl, G = goalModel(D.v3, salesNow(D));
    const credit = (sl.by_tipo.find((t) => /cr[eé]dito/i.test(t[0])) || [0, 0])[1], cash = (sl.by_tipo.find((t) => /contado/i.test(t[0])) || [0, 0])[1];
    add(root, sectHead('Ventas', SUB.ventas), filterNote('El filtro de canal no aplica a las ventas y la meta no cambia con los filtros.'));
    add(root, el('div', { class: 'tiles t4' },
      tile('Ventas realizadas', salesNow(D), { k: 'v-sales', tone: 'lead', sub: G.goal ? `${pc(G.pct)} de la ${G.goalLabel.toLowerCase()} (${nf(G.goal)})` : null, onclick: () => drawerSales(), info: 'Una venta por lead en Ventas Tiendas e iPhone CPO, acreditada al asesor responsable actual. Las ventas reabiertas no se cuentan dos veces.' }),
      tile('Ventas Tiendas', sl.ventas_tiendas, { k: 'v-vt', onclick: () => drawerSales('vt') }),
      tile('iPhone CPO', sl.iphone_cpo, { k: 'v-cpo', onclick: () => drawerSales('cpo') }),
      tile('Tiempo de cierre', sl.median_cycle_days, { k: 'v-cyc', fmt: (v) => v == null ? '—' : nf(v, 1) + ' días', sub: 'Mediana desde que llega el lead hasta la venta' })));
    // Evolución: se construye con la lista exacta de ventas (las mismas que se abren en el detalle)
    const evo = el('div', { class: 'loadbox' }, el('div', { class: 'skel', style: null }));
    const projBox = el('div');
    add(root, el('div', { class: 'grid g-8-4' }, pane('Evolución de las ventas', S.preset === 'mes' ? 'Acumulado del mes frente al ritmo de la meta' : 'Ventas por día del periodo', null, evo), projBox));
    (async () => {
      const recs = await allSales();
      const series = (D.v3.series || []).map((s) => s.date); const byD = {}; recs.forEach((r) => { byD[r.date] = (byD[r.date] || 0) + 1; });
      const days = series.length ? series : [...new Set(recs.map((r) => r.date))].sort();
      if (!days.length) { evo.replaceChildren(el('p', { class: 'empty' }, 'Sin ventas en el periodo.')); return; }
      let node;
      if (S.preset === 'mes' && G.monthly) {
        const wd = (D.v3.series || []).map((s) => s.workday); const elapsed = wd.filter(Boolean).length || 1; const totalWd = G.expected ? Math.round(G.monthly * elapsed / G.expected) : null;
        let cum = 0, cw = 0; const actual = [], exp = [];
        days.forEach((d, i) => { cum += byD[d] || 0; if (wd[i]) cw++; actual.push(cum); exp.push(totalWd ? G.monthly * cw / totalWd : null); });
        node = columns(days.map((d) => ({ label: fds(d), v: byD[d] || 0 })), { barName: 'Ventas del día', lines: [{ name: 'Acumulado', values: actual, cls: 'acc' }, { name: 'Ritmo de la meta', values: exp, cls: 'goal', dash: true }], label: 'Ventas por día y acumulado frente al ritmo de la meta' });
        // escenarios con datos reales (no son ventas registradas)
        const last7 = days.slice(-7).reduce((a, d) => a + (byD[d] || 0), 0), wd7 = wd.slice(-7).filter(Boolean).length || 1, remain = totalWd ? Math.max(0, totalWd - elapsed) : 0;
        const sc = [['Ritmo del mes', G.projection], ['Ritmo de los últimos 7 días', totalWd ? Math.round(cum + last7 / wd7 * remain) : null]];
        projBox.replaceChildren(pane('Proyección al cierre', 'Escenarios calculados con el ritmo real; no son ventas registradas', null,
          el('div', { class: 'scen' }, el('div', { class: 'sc now' }, el('small', {}, 'Ventas realizadas'), el('b', { class: 'num' }, nf(cum))),
            ...sc.map(([n, v]) => el('div', { class: 'sc' }, el('small', {}, n), el('b', { class: 'num' }, v == null ? '—' : nf(v)), el('span', { class: 'muted' }, v != null && G.monthly ? `${pc(ratio(v, G.monthly))} de la meta (${nf(G.monthly)})` : ''))),
            el('div', { class: 'sc goal' }, el('small', {}, 'Meta mensual'), el('b', { class: 'num' }, nf(G.monthly)), el('span', { class: 'muted' }, `Faltan ${nf(G.gap)} · ${nf(remain)} días laborables restantes`))),
          el('p', { class: 'def' }, 'Ritmo del mes: ventas por día laborable transcurrido. Ritmo de los últimos 7 días: refleja la tendencia más reciente. Ambos suponen que el ritmo se mantiene.')));
      } else {
        const gr = days.length > 70 ? 'month' : days.length > 31 ? 'week' : 'day';
        const rg = regroupDays(days, [days.map((d) => byD[d] || 0)], gr);
        node = columns(rg.labels.map((l, i) => ({ label: l, v: rg.values[0][i] })), { barName: gr === 'day' ? 'Ventas por día' : gr === 'week' ? 'Ventas por semana' : 'Ventas por mes', label: 'Ventas del periodo' });
        projBox.replaceChildren(pane('Modalidad de compra', 'Crédito y contado', null, donut([{ label: 'Crédito', value: credit, c: 0 }, { label: 'Contado', value: cash, c: 3 }], { centerLabel: 'ventas' })));
      }
      evo.replaceChildren(node);
    })();
    // por asesor, productos, tiendas, modalidad
    const rows = teamRows();
    add(root, el('div', { class: 'grid g2' },
      pane('Ventas por asesor', S.preset === 'mes' ? 'Barra: ventas · marca amarilla: ritmo esperado a hoy' : 'Barra: ventas frente a la meta del periodo', null,
        barList(rows.map((r) => ({ label: r.name, value: r.sales, max: Math.max(r.goal || 0, r.sales), mark: r.exp, avatar: true, sub: r.goal ? `meta ${nf(r.goal)}` : null, tag: light(r.pace), onclick: () => drawerAdvisor(r.id) })), { color: 'var(--violet)' })),
      pane('Productos vendidos', 'Lo que se vendió (registrado en Kommo al cerrar)', null, sl.by_product.length ? barList(sl.by_product.slice(0, 9).map(([n, v]) => ({ label: n || 'Sin registrar', value: v })), { color: 'var(--cyan)' }) : el('p', { class: 'empty' }, 'Sin ventas en el periodo.'))));
    add(root, el('div', { class: 'grid g3' },
      pane('Tienda cercana del cliente', 'Dato «Tienda cercana» del lead; no es la sucursal donde se vendió', null, sl.by_store.length ? barList(sl.by_store.map(([n, v]) => ({ label: n === 'Sin dato' || !n ? 'Sin tienda cercana' : n, value: v })), { color: 'var(--lav)', compact: true }) : el('p', { class: 'empty' }, 'Sin datos.')),
      pane('Categoría solicitada', 'Lo que el cliente pidió al llegar', null, sl.by_category.length ? barList(sl.by_category.slice(0, 7).map(([n, v]) => ({ label: n || 'Sin categoría', value: v })), { color: 'var(--violet)', compact: true }) : el('p', { class: 'empty' }, 'Sin datos.')),
      S.preset === 'mes' ? pane('Modalidad de compra', 'Crédito y contado', null, donut([{ label: 'Crédito', value: credit, c: 0 }, { label: 'Contado', value: cash, c: 3 }], { centerLabel: 'ventas' })) : lossPane()));
    // caminos de compra y razones de pérdida
    const T = D.an.totals, sr = D.an.stage_reach || [];
    const GN = { credito: 'Camino a crédito', contado: 'Compra al contado', kpi: 'Avance comercial', cpo: 'iPhone CPO', otro: 'Otras etapas' };
    const grp = {}; sr.filter((s) => s[2] !== 'won' && s[2] !== 'lost').forEach((s) => { (grp[s[2]] = grp[s[2]] || []).push(s); });
    const paths = pane('Caminos de compra de los leads del periodo', `Base: ${nf(T.leads)} leads recibidos · un lead puede pasar por varias etapas`, null,
      el('div', { class: 'paths' }, ...Object.entries(grp).map(([g, list]) => el('div', { class: 'path' }, el('h4', {}, GN[g] || g), barList(list.map((s) => ({ label: s[1], value: s[3], fmt: (v) => `${nf(v)} · ${pc(ratio(v, T.leads))}` })), { compact: true, color: g === 'kpi' ? 'var(--violet)' : g === 'contado' ? 'var(--yellow)' : g === 'cpo' ? 'var(--pink)' : 'var(--cyan)' })))),
      el('p', { class: 'def' }, 'En Kommo son caminos alternativos (crédito, contado, iPhone CPO o negociación), no pasos de un único embudo.'));
    add(root, el('div', { class: 'grid g-8-4' }, paths, S.preset === 'mes' ? lossPane() : el('div')));
    // cada venta
    const listBox = el('div', { class: 'list' }, loadingP()); const pager = el('div', { class: 'pager' });
    const sortSel = seglite([['date', 'Fecha'], ['advisor', 'Asesor'], ['product', 'Producto'], ['cycle', 'Tiempo de cierre']], SALESORT[0], (k) => { SALESORT = [k, SALESORT[0] === k && SALESORT[1] === 'desc' ? 'asc' : 'desc']; render(); });
    add(root, pane(`Cada venta (${nf(salesNow(D))})`, 'Asesor, producto, fecha, modalidad, tiempo de cierre y enlace a Kommo', sortSel, listBox, pager));
    let page = 1;
    const showPage = async () => {
      listBox.replaceChildren(loadingP());
      const r = await api(`api/v4/sales?${per()}${advq()}${fq()}&size=20&page=${page}&sort=${SALESORT[0]}&dir=${SALESORT[1]}`);
      if (r.status !== 200) { listBox.replaceChildren(el('p', { class: 'empty' }, 'No se pudo cargar.')); return; }
      const X = r.body;
      listBox.replaceChildren(...(X.records.length ? X.records.map(saleItem) : [el('p', { class: 'empty' }, 'No hay ventas con estos filtros.')]));
      pager.replaceChildren(...(X.pages > 1 ? [el('button', { class: 'btn-ghost', disabled: page <= 1 ? true : null, onclick: () => { page--; showPage(); } }, 'Anteriores'), el('span', {}, `Página ${X.page} de ${X.pages}`), el('button', { class: 'btn-ghost', disabled: page >= X.pages ? true : null, onclick: () => { page++; showPage(); } }, 'Siguientes')] : []));
    };
    showPage();
    return root;
  };
  // Razones de pérdida: específicas (explican la pérdida), genéricas (no la explican) y vacías
  const GENERIC = /tipifica|sin especificar|^\s*otr[oa]s?\s*$|^\s*general\s*$/i;
  function lossSplit() {
    const L = (D.an.typification || {}).lost || {}; const br = L.by_reason || [];
    const named = br.filter((x) => x[1] > 0), spec = named.filter((x) => !GENERIC.test(x[0] || '')), gen = named.filter((x) => GENERIC.test(x[0] || ''));
    const sum = (a) => a.reduce((t, x) => t + x[2], 0);
    return { L, spec, gen, nS: sum(spec), nG: sum(gen), nE: sum(br.filter((x) => !(x[1] > 0))), total: L.total || 0, noField: L.without_reason || 0 };
  }
  function lossPane() {
    const X = lossSplit();
    return pane('Razones de pérdida', `${nf(X.total)} oportunidades perdidas de los leads del periodo`, null,
      el('div', { class: 'lsplit' },
        el('div', { class: 'ok' }, el('b', { class: 'num' }, nf(X.nS)), el('small', {}, 'motivo de cierre específico')),
        el('div', { class: 'mid' }, el('b', { class: 'num' }, nf(X.nG)), el('small', {}, 'motivo genérico')),
        el('div', { class: 'bad' }, el('b', { class: 'num' }, nf(X.nE)), el('small', {}, 'sin motivo de cierre'))),
      X.spec.length ? barList(X.spec.slice(0, 8).map(([n, , v]) => ({ label: n, value: v, fmt: (x) => `${nf(x)} · ${pc(ratio(x, X.nS))}` })), { compact: true, color: 'var(--pink)' })
        : el('p', { class: 'empty' }, 'Ninguna pérdida del periodo tiene un motivo de cierre específico.'),
      X.nG ? el('p', { class: 'def' }, `${nf(X.nG)} pérdidas (${pc(ratio(X.nG, X.total))}) usan un motivo genérico (${X.gen.map((g) => '«' + g[0].toLowerCase() + '»').join(', ')}), que no explica por qué se perdió la venta.`) : null,
      X.nE ? el('button', { class: 'btn-case', onclick: () => leadsDrawer('Perdidas sin motivo de cierre', 'lost_no_motive') }, `${nf(X.nE)} sin motivo de cierre · ver casos`) : null,
      ME.role === 'admin' && X.noField ? el('p', { class: 'def' }, `Administración: ${nf(X.noField)} perdidas tienen vacío el campo adicional «Razón de pérdida» (regla de prioridad P05, sin cambios). `, el('button', { class: 'btn-ghost', onclick: () => leadsDrawer('Campo «Razón de pérdida» vacío', 'lost_no_reason') }, 'Ver casos')) : null);
  }

  const saleItem = (s) => el('div', { class: 'li sale' },
    el('span', {}, el('b', {}, [s.product, s.brand].filter(Boolean).join(' · ') || 'Producto sin registrar'),
      el('small', {}, [s.advisor, fds(s.date), s.tipo, s.cycle_days != null ? `cierre en ${nf(s.cycle_days, 0)} ${Math.round(s.cycle_days) === 1 ? 'día' : 'días'}` : null, s.store ? 'tienda cercana: ' + s.store : null, /cpo/i.test(s.pipe_name || '') ? 'iPhone CPO' : null].filter(Boolean).join(' · '))),
    kommoA(s.kommo_url));
  async function leadsDrawer(title, kind, advisor, extra) {
    openDrawer('Oportunidades', title, async (b) => {
      const list = el('div', { class: 'list' }, loadingP()); const h = el('p', { class: 'muted' }); b.append(h, list);
      const r = await api(`api/v4/leads?${per()}${fq()}&kind=${kind}${advisor ? '&advisor=' + advisor : advq()}${extra || ''}&limit=50`);
      if (r.status !== 200) { list.replaceChildren(el('p', { class: 'empty' }, 'No se pudo cargar.')); return; }
      h.textContent = `${nf(r.body.total)} oportunidades · se muestran las ${nf(r.body.rows.length)} más recientes`;
      list.replaceChildren(...(r.body.rows.length ? r.body.rows.map((x) => el('div', { class: 'li' }, el('span', {}, el('b', {}, x.category || 'Sin categoría'), el('small', {}, [x.advisor, x.stage, 'llegó ' + fds(x.created), x.human ? 'con respuesta' : 'sin respuesta de un asesor'].join(' · '))), kommoA(x.kommo_url))) : [el('p', { class: 'empty' }, 'No hay oportunidades con este criterio.')]));
    });
  }

  // =====================================================================
  //  EQUIPO
  // =====================================================================
  SECTIONS.equipo = function () {
    const root = el('div', {}); const rows = teamRows(); const tm = Object.fromEntries((D.anT.team || []).map((t) => [t.advisor_id, t])); const teamCov = D.anT.totals.coverage;
    rows.forEach((r) => { const t = tm[r.id] || {}; r.adv = t.advanced || 0; r.conv = t.leads ? ratio(t.won, t.leads) : null; });
    const est = outside(D.v3T);
    add(root, sectHead('Equipo', SUB.equipo, est ? el('span', { class: 'muted small' }, `${est[0]} (${nf(est[2])} leads de redes sociales) no forma parte del equipo de asesores.`) : null));
    add(root, filterNote('Las ventas no se filtran por canal; las metas y los 7 KPI no cambian con los filtros.'));
    // tarjetas de asesor
    add(root, el('div', { class: 'acards' }, ...rows.map((r, i) => {
      const [sc, sl] = light(r.pace); const [cc, cl] = covState(r.cov, teamCov);
      const av = el('span', { class: 'av' }, initials(r.name)); av.style.background = AVC[i % AVC.length];
      return el('button', { class: 'card acard' + (r.flag ? ' flagged' : ''), type: 'button', onclick: () => drawerAdvisor(r.id), 'aria-label': `Perfil de ${r.name}` },
        el('div', { class: 'ah' }, av, el('span', {}, el('b', {}, r.name), r.flag ? el('span', { class: 'flag' }, 'Necesita apoyo') : el('small', { class: 'muted' }, `${r.x7} de 7 KPI cumplidos`))),
        el('div', { class: 'ab' }, ringPct(r.goal ? ratio(r.sales, r.goal) : null, toneOf(sc), 72),
          el('div', { class: 'am' }, el('div', {}, el('small', {}, 'Ventas'), el('b', { class: 'num' }, `${nf(r.sales)}`), el('span', { class: 'muted' }, r.goal ? ` de ${nf(r.goal)}` : '')),
            el('div', {}, el('small', {}, 'Leads'), el('b', { class: 'num' }, nf(r.leads))),
            el('div', {}, el('small', {}, 'Atención'), el('b', { class: 'num' }, pc(r.cov)), rows.length > 1 ? el('span', { class: 'st ' + cc }, ' ' + cl) : null))),
        el('div', { class: 'af' }, el('span', { class: 'chip ' + sc }, 'Ventas: ' + sl.toLowerCase()), el('span', { class: 'muted' }, `${nf(r.adv)} avances · efectividad ${pc(r.conv, 1)}`)));
    })));
    // ranking con selector de indicador
    const MET = [['sales', 'Ventas', (r) => r.sales, nf], ['pace', 'Cumplimiento', (r) => r.pace, (v) => pc(v)], ['leads', 'Leads', (r) => r.leads, nf], ['cov', 'Atención', (r) => r.cov, (v) => pc(v)], ['adv', 'Avances', (r) => r.adv, nf], ['conv', 'Efectividad', (r) => r.conv, (v) => pc(v, 1)], ['x7', 'KPI cumplidos', (r) => r.x7, (v) => `${nf(v)} de 7`]];
    const m = MET.find((x) => x[0] === TEAMMET) || MET[0];
    const ranked = rows.slice().sort((a, b) => (m[2](b) ?? -1) - (m[2](a) ?? -1));
    const MDEF = { sales: 'Ventas únicas acreditadas al responsable actual.', pace: 'Ventas frente a la meta (ritmo esperado a hoy en el mes en curso).', leads: 'Leads que recibió en el periodo.', cov: 'Porcentaje de sus leads con al menos una respuesta de un asesor.', adv: 'Leads que llegaron a negociación, visita programada o compra en proceso.', conv: 'Efectividad de los leads recibidos: leads del periodo que ya terminaron en venta ÷ leads recibidos.', x7: 'Cuántos de los 7 KPI diarios alcanzó en el periodo.' };
    add(root, el('div', { class: 'grid g-7-5' },
      pane('Comparación del equipo', MDEF[m[0]], seglite(MET.map((x) => [x[0], x[1]]), m[0], (k) => { TEAMMET = k; render(); }),
        barList(ranked.map((r) => ({ label: r.name, value: m[2](r), fmt: m[3], avatar: true, max: m[0] === 'pace' || m[0] === 'cov' || m[0] === 'conv' ? 100 : null, onclick: () => drawerAdvisor(r.id), tag: m[0] === 'pace' ? light(r.pace) : m[0] === 'cov' ? covState(r.cov, teamCov) : null })), { color: 'var(--violet)' })),
      pane('Metas vigentes', 'Actividad diaria por asesor y meta mensual de ventas', ME.role === 'admin' ? el('button', { class: 'btn-ghost', onclick: () => go('config') }, 'Editar metas') : null,
        el('div', { class: 'goals' }, ...(D.v3.goals.kpis || []).map((k) => el('div', {}, el('b', { class: 'num' }, nf(k.daily)), el('small', {}, (KNAME[k.kpi] || k.name) + ' al día'))), el('div', { class: 'gm' }, el('b', { class: 'num' }, nf(D.v3.goals.monthly_sales)), el('small', {}, 'ventas al mes por asesor'))))));
    // matriz de los 7 KPI
    const matrix = el('div', { class: 'heat', role: 'table', 'aria-label': 'Los 7 KPI por asesor' },
      el('div', { class: 'hr hh', role: 'row' }, el('span', { role: 'columnheader' }, 'Asesor'), ...KORD.map((k) => el('span', { role: 'columnheader', title: KDEF[k] }, KNAME[k]))),
      ...rows.map((r) => el('div', { class: 'hr', role: 'row' }, el('button', { class: 'hn', role: 'rowheader', onclick: () => drawerAdvisor(r.id) }, r.name),
        ...KORD.map((k) => { const x = r.a.kpis[k]; const [c, l] = light(x.pct); return el('button', { class: 'hc ' + c, role: 'cell', onclick: () => drawerKpi(k), title: `${r.name} · ${KNAME[k]}: ${nf(x.real)} de ${nf(x.goal)} (${l})` }, el('b', {}, x.pct == null ? '—' : pc(Math.min(x.pct, 999))), el('small', {}, `${nf(x.real)}/${nf(x.goal)}`)); }))));
    add(root, pane('Los 7 KPI por asesor', `${PLBL[S.preset]} · verde: cumplido (≥ 100 %) · amarillo: en avance (≥ 50 %) · rosa: bajo meta`, null, el('div', { class: 'heatwrap' }, matrix)));
    return root;
  };

  // =====================================================================
  //  CLIENTES Y DEMANDA
  // =====================================================================
  SECTIONS.demanda = function () {
    const root = el('div', {}); const A = D.an, T = A.totals, Dm = A.demand, P = A.previous && A.previous.totals, X = D.v3.totals;
    const CAT = Dm.cat_all || Dm.cat; const withCat = CAT.filter((c) => c.name).reduce((s, c) => s + c.leads, 0), noCat = (CAT.find((c) => !c.name) || { leads: 0 }).leads;
    const ch0 = Dm.channel[0];
    add(root, sectHead('Clientes y demanda', SUB.demanda));
    add(root, el('div', { class: 'tiles t4' },
      tile('Leads recibidos', T.leads, { k: 'd-leads', tone: 'lead', sub: P ? `${T.leads >= P.leads ? '▲' : '▼'} ${pc(Math.abs(ratio(T.leads - P.leads, P.leads)))} frente al periodo anterior` : null }),
      tile('Atendidos por el equipo', T.coverage, { k: 'd-cov', fmt: (v) => pc(v), sub: `${nf(T.managed)} con respuesta de un asesor` }),
      tile('Conversaciones', X.conversations, { k: 'd-conv', sub: `${nf(X.client_messages)} mensajes de clientes` }),
      tile('Canal principal', ch0 ? ratio(ch0.leads, T.leads) : null, { k: 'd-ch', fmt: (v) => pc(v), sub: ch0 ? `${CHN[ch0.name] || ch0.name} · ${nf(ch0.leads)} leads` : '' })));
    // evolución
    const g = GRAN || (A.series.rows.length > 70 ? 'month' : A.series.rows.length > 31 ? 'week' : 'day');
    const rows = A.series.rows; const rg = regroupDays(rows.map((r) => r[0]), [rows.map((r) => r[1]), rows.map((r) => r[2])], g);
    add(root, pane('Llegada y atención de leads', 'Leads recibidos y primera respuesta de un asesor', seglite([['day', 'Día'], ['week', 'Semana'], ['month', 'Mes']], g, (k) => { GRAN = k; render(); }),
      rows.length ? lines(rg.labels, [{ name: 'Leads recibidos', values: rg.values[0] }, { name: 'Primera respuesta de un asesor', values: rg.values[1] }]) : el('p', { class: 'empty' }, 'Sin datos en el periodo.')));
    // categorías
    const mxc = Math.max(1, ...CAT.map((c) => c.leads));
    const catList = barList(CAT.slice().sort((a, b) => b.leads - a.leads).map((c) => ({ label: c.name || 'Sin categoría registrada', value: c.leads, max: mxc, sub: `${pc(c.coverage, 0)} atendidos · ${nf(c.advanced)} avances · ${nf(c.won)} ventas`, sel: String(c.key) === String(S.cat), color: c.name ? 'var(--violet)' : 'var(--line)', onclick: () => setF('cat', String(c.key) === String(S.cat) ? '' : c.key) })), { toggle: true });
    let drill = null;
    if (S.cat !== '') {
      const c = Dm.cat.find((x) => String(x.key) === String(S.cat));
      if (c) drill = pane(`${c.name || 'Leads sin categoría'}`, 'Análisis de la categoría seleccionada', el('button', { class: 'btn-ghost', onclick: () => setF('cat', '') }, 'Quitar filtro'),
        el('div', { class: 'tiles t3 inner' }, tile('Leads', c.leads, { k: 'cat-l' }), tile('Atendidos', c.coverage, { k: 'cat-c', fmt: (v) => pc(v) }), tile('Ventas', c.won, { k: 'cat-w', sub: `${nf(c.advanced)} avanzaron · ${nf(c.open)} siguen activos` })),
        el('h4', {}, 'Asesores que la atienden'), barList(c.by_advisor.filter((x) => rosterIds().has(x[1])).map(([n, id, v]) => ({ label: n, value: v, fmt: (x) => `${nf(x)} · ${pc(ratio(x, c.leads), 0)}`, avatar: true, onclick: () => drawerAdvisor(id) })), { compact: true, color: 'var(--cyan)' }),
        el('div', { class: 'actions' }, el('button', { class: 'btn-case', onclick: () => leadsDrawer(`Sin respuesta · ${c.name || 'sin categoría'}`, 'open_no_human') }, 'Activos sin respuesta'), el('button', { class: 'btn-ghost', onclick: () => leadsDrawer(`Con avance · ${c.name || ''}`, 'open_advanced') }, 'Oportunidades con avance')));
    }
    add(root, el('div', { class: 'grid g-7-5' }, pane('Qué buscan los clientes', `Toca una categoría para filtrar todo el portal · ${pc(ratio(withCat, withCat + noCat))} de los leads tiene categoría`, null, catList), drill || pane('Tipo de compra', 'Cómo quieren pagar', null,
      donut(Dm.tipo.map((t, i) => ({ label: t.name || 'Sin dato', value: t.leads, c: t.name ? i : 9, sel: String(t.key) === String(S.tipo), onclick: t.name ? () => setF('tipo', String(t.key) === String(S.tipo) ? '' : t.key) : null })), { centerLabel: 'leads' }))));
    // canal y tienda
    add(root, el('div', { class: 'grid g2' },
      pane('Canal de entrada', 'Por dónde llega el primer mensaje · toca para filtrar', null, donut(Dm.channel.map((c, i) => ({ label: CHN[c.name] || c.name, value: c.leads, c: i, sel: String(c.key) === String(S.ch), onclick: () => setF('ch', String(c.key) === String(S.ch) ? '' : c.key) })), { centerLabel: 'leads' })),
      pane('Tienda cercana', 'Tienda que el cliente indica como cercana; no es la sucursal de venta · toca para filtrar', null, barList(Dm.store.slice().sort((a, b) => b.leads - a.leads).map((s) => ({ label: s.name || 'Sin tienda cercana', value: s.leads, sub: `${pc(s.coverage, 0)} atendidos · ${nf(s.won)} ventas`, sel: String(s.key) === String(S.store), color: s.name ? 'var(--lav)' : 'var(--line)', onclick: s.name ? () => setF('store', String(s.key) === String(S.store) ? '' : s.key) : null })), { toggle: true }))));
    // calidad de la información
    const tq = A.typification, af = tq.automation_fields; const q = (k) => af[k].with + af[k].without ? ratio(af[k].with, af[k].with + af[k].without) : null;
    const LX = lossSplit(), lostOk = LX.total ? ratio(LX.nS, LX.total) : null, wonOk = tq.won.total ? ratio(tq.won.complete, tq.won.total) : null;
    const qt = (p) => p == null ? '' : p >= 90 ? 'ok' : p >= 70 ? 'mid' : 'bad';
    add(root, pane('Calidad de la información comercial', 'Qué tan completos están los datos que permiten analizar la demanda', null,
      el('div', { class: 'quality' }, ...[['Con categoría', q('cat'), `${nf(af.cat.without)} sin dato`], ['Con tienda cercana', q('store'), `${nf(af.store.without)} sin dato`], ['Con tipo de compra', q('tipo'), `${nf(af.tipo.without)} sin dato`], ['Pérdidas con motivo específico', lostOk, `${nf(LX.nG)} genéricas · ${nf(LX.nE)} sin motivo`], ['Ventas con datos completos', wonOk, `${nf(tq.won.total - tq.won.complete)} incompletas`]].map(([n, p, s]) => el('div', { class: 'qi' }, ringPct(p, qt(p), 72), el('b', {}, n), el('small', {}, s)))),
      el('h4', {}, 'Datos que faltan por asesor responsable'),
      barList(tq.by_advisor.filter((a) => rosterIds().has(a.advisor_id)).sort((x, y) => y.cat_missing - x.cat_missing).map((a) => ({ label: a.advisor, value: a.cat_missing, fmt: (v) => `${nf(v)} sin categoría`, sub: `${nf(a.leads)} leads · ${nf(a.store_missing)} sin tienda cercana · ${nf(a.tipo_missing)} sin tipo`, avatar: true })), { compact: true, color: 'var(--yellow)' }),
      el('p', { class: 'def' }, 'La categoría, la tienda cercana y el tipo de compra suelen registrarse automáticamente durante la conversación; si faltan, el dato no se capturó. El motivo de pérdida lo elige quien marca la oportunidad como perdida.')));
    return root;
  };

  // =====================================================================
  //  SEGUIMIENTO
  // =====================================================================
  SECTIONS.seguimiento = function () {
    const root = el('div', {});
    const exp = el('div', { class: 'actions' },
      el('button', { class: 'btn-ghost', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; const ok = await download(`api/v3/export.csv?${per()}${advq()}`, 'innovatek_resumen.csv'); b.disabled = false; b.textContent = ok ? 'Resumen descargado' : 'No se pudo descargar'; } }, 'Exportar resumen (CSV)'),
      el('button', { class: 'btn-ghost', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; const ok = await download('api/export.csv', 'innovatek_seguimiento.csv'); b.disabled = false; b.textContent = ok ? 'Seguimiento descargado' : 'No se pudo descargar'; } }, 'Exportar solicitudes (CSV)'));
    add(root, sectHead('Seguimiento', SUB.seguimiento, exp));
    const inBox = el('div', { class: 'loadbox' }, el('div', { class: 'skel' })), viBox = el('div', { class: 'loadbox' }, el('div', { class: 'skel' })), auBox = el('div', { class: 'loadbox' }, el('div', { class: 'skel' }));
    add(root, el('div', { class: 'grid g2' }, inBox, viBox));
    // pendientes de hoy por asesor (fotografía del último corte)
    const pf = ((S.adv ? D.v3 : D.v3T).portfolio || []).filter((r) => rosterIds().has(r.advisor_id));
    add(root, pane('Pendientes de hoy por asesor', `Situación al ${tz(D.v3.status.last_ok)}; no cambia con el periodo`, null,
      pf.length ? el('div', { class: 'pend' }, ...pf.sort((a, b) => b.pending_7d - a.pending_7d).map((r, i) => {
        const tot = (r.in_negociacion || 0) + (r.in_visita || 0) + (r.in_proceso || 0);
        const seg = (v, c) => { const s = el('i', { class: c }); later(() => { s.style.width = clamp(ratio(v, Math.max(1, tot))) + '%'; }); return s; };
        const av = el('span', { class: 'av sm' }, initials(r.advisor)); av.style.background = AVC[i % AVC.length];
        return el('div', { class: 'pr' }, el('span', { class: 'bl' }, av, el('b', {}, r.advisor)),
          el('span', { class: 'pv' }, el('b', { class: 'num bad' }, nf(r.pending_7d)), el('small', {}, 'escribieron sin respuesta (7 días)')),
          el('span', { class: 'pv' }, el('b', { class: 'num' }, nf(r.pending_30d)), el('small', {}, 'en 30 días')),
          el('span', { class: 'pstack' }, el('span', { class: 'stk' }, seg(r.in_negociacion, 'neg'), seg(r.in_visita, 'vis'), seg(r.in_proceso, 'pro')), el('small', {}, `${nf(r.in_negociacion)} negociación · ${nf(r.in_visita)} visita · ${nf(r.in_proceso)} proceso`)));
      })) : el('p', { class: 'empty' }, 'Sin datos de cartera.'),
      el('p', { class: 'def' }, 'Una solicitud pendiente significa que el cliente escribió y aún no hay respuesta de un asesor. No es una oportunidad perdida.')));
    add(root, auBox);
    if (ME.role === 'admin') add(root, el('p', { class: 'muted small' }, 'Las tareas de Kommo se incorporarán cuando la sincronización automática con Kommo esté activa; hoy no se muestran para no presentar datos incompletos.'));
    (async () => {
      const [IN, VI, DT] = await Promise.all([api(`api/v4/incidents?size=1${advq()}`), api(`api/v4/visits?${per()}${advq()}${fq()}&size=1`), api('api/data')]);
      if (IN.status === 200) {
        const X = IN.body;
        inBox.replaceChildren(pane('Solicitudes sin respuesta', `Estado al ${tz(X.updated_at)} · una solicitud sigue abierta hasta que un asesor responde`, null,
          el('div', { class: 'tiles t3 inner' }, tile('Abiertas', X.open, { k: 's-open', tone: 'bad', onclick: () => incDrawer('abierta', 'Solicitudes abiertas') }), tile('Con más de 7 días', X.open_outside_window, { k: 's-old', sub: 'siguen abiertas' }), tile('Resueltas', X.resolved, { k: 's-res', tone: 'ok', onclick: () => incDrawer('resuelta', 'Solicitudes resueltas') })),
          el('p', { class: 'def' }, 'Se abre cuando el cliente escribe y pasan 24 horas sin respuesta de un asesor. Solo se resuelve con un mensaje de un asesor; las respuestas automáticas no cuentan.')));
      } else inBox.replaceChildren(pane('Solicitudes sin respuesta', null, null, el('p', { class: 'empty' }, 'No disponible.')));
      if (VI.status === 200) {
        const V = VI.body; const ord = [['con_venta', 'ok'], ['pendiente', 'mid'], ['vencida', 'bad'], ['sin_fecha', 'nd'], ['movida', 'nd2'], ['perdida', 'lost'], ['sin_dato', 'nd']];
        const VL = { con_venta: 'Con venta registrada después', pendiente: 'Fecha de visita por llegar', vencida: 'Fecha vencida sin resultado', sin_fecha: 'Sin fecha de visita', movida: 'En otra etapa, sin venta', perdida: 'Cerrada como perdida', sin_dato: 'Sin dato de Kommo' };
        const tot = Math.max(1, V.programmed), cv = (V.states.con_venta || {}).count || 0;
        const bar = el('div', { class: 'vbar' }, ...ord.filter(([k]) => V.states[k] && V.states[k].count).map(([k, c]) => { const s = el('button', { class: 'vs ' + c, title: `${VL[k]}: ${V.states[k].count}`, onclick: () => visDrawer(k, VL[k]) }); later(() => { s.style.width = ratio(V.states[k].count, tot) + '%'; }); return s; }));
        viBox.replaceChildren(pane('Visitas programadas', `${nf(V.programmed)} programadas en el periodo`, null,
          el('div', { class: 'evid' },
            el('div', {}, el('small', {}, 'Evidencia de venta'), el('b', { class: 'num' }, nf(cv)), el('span', {}, 'con venta registrada después de programar la visita')),
            el('div', { class: 'na' }, el('small', {}, 'Evidencia de asistencia'), el('b', {}, 'Sin registro'), el('span', {}, 'Kommo no registra si el cliente fue a la tienda'))),
          bar,
          el('div', { class: 'vleg' }, ...ord.filter(([k]) => V.states[k] && (V.states[k].count || ['pendiente', 'vencida', 'con_venta'].includes(k))).map(([k, c]) => el('button', { class: 'vli', 'data-state': k, onclick: V.states[k].count ? () => visDrawer(k, VL[k]) : null }, el('i', { class: 'sw ' + c }), el('span', {}, VL[k]), el('b', { class: 'num' }, nf(V.states[k].count))))),
          el('p', { class: 'def' }, 'Ninguna visita se marca como realizada: una venta posterior prueba la venta, no la asistencia.')));
      } else viBox.replaceChildren(pane('Visitas programadas', null, null, el('p', { class: 'empty' }, 'No disponible.')));
      const AU = DT.status === 200 ? (DT.body.audit_cases || []) : [];
      const a0 = D.an.period.from, b0 = D.an.period.to;
      const evDate = (c) => c.event_date || (c.first_pending ? c.first_pending.slice(0, 10) : null);
      const inPer = (c) => { const d = AUDDIM === 'audit' ? c.audit_date : evDate(c); return d ? d >= a0 && d <= b0 : null; };
      const st = (c) => c.deleted ? ['nd', 'Lead eliminado'] : c.human_reply_after_audit ? ['ok', 'Resuelto · respondió un asesor ' + tz(c.human_reply_after_audit)] : c.open_hours != null ? ['bad', `Abierto · ${nf(c.open_hours, 0)} h sin respuesta`] : ['nd', 'Pendiente de verificar'];
      auBox.replaceChildren(pane('Casos confirmados por auditoría', `${nf(AU.filter((c) => inPer(c)).length)} de ${nf(AU.length)} caen en el periodo según la ${AUDDIM === 'audit' ? 'fecha de auditoría' : 'fecha del evento'}`, seglite([['audit', 'Fecha de auditoría'], ['event', 'Fecha del evento']], AUDDIM, (k) => { AUDDIM = k; render(); }),
        AU.length ? el('div', { class: 'cases' }, ...AU.map((c) => { const [sc, sl] = st(c); return el('div', { class: 'case ' + sc }, el('div', {}, el('b', {}, c.classification), el('small', {}, [c.advisor_at_event ? 'Asesor en el evento: ' + c.advisor_at_event : null, c.advisor && c.advisor !== c.advisor_at_event ? 'Responsable actual: ' + c.advisor : null].filter(Boolean).join(' · '))),
          el('div', {}, el('small', {}, 'Evento ' + (evDate(c) ? fdy(evDate(c)) : '—') + ' · auditado ' + fdy(c.audit_date)), el('span', { class: 'chip ' + (sc === 'ok' ? 'ok' : sc === 'bad' ? 'bad' : 'mid') }, sl)), kommoA(c.kommo_url)); })) : el('p', { class: 'empty' }, 'Sin casos confirmados.')));
    })();
    return root;
  };
  function incDrawer(state, label) {
    let page = 1;
    openDrawer('Seguimiento', label, (b) => {
      const list = el('div', { class: 'list' }), pg = el('div', { class: 'pager' }), h = el('p', { class: 'muted' }); b.append(h, list, pg);
      const show = async () => {
        list.replaceChildren(loadingP());
        const r = await api(`api/v4/incidents?state=${state}&page=${page}&size=25${advq()}`); if (r.status !== 200) { list.replaceChildren(el('p', { class: 'empty' }, 'No se pudo cargar.')); return; }
        const X = r.body; h.textContent = `${nf(X.total)} solicitudes`;
        list.replaceChildren(...X.records.map((i) => el('div', { class: 'li' }, el('span', {}, el('b', {}, i.advisor || 'Sin asesor identificado'), el('small', {}, i.state === 'abierta' ? `Pendiente desde ${tz(i.first_pending)} · ${nf(i.hours_open, 0)} h` : `Resuelta ${tz(i.resolved_at)}`)), kommoA(i.kommo_url))));
        pg.replaceChildren(...(X.pages > 1 ? [el('button', { class: 'btn-ghost', disabled: page <= 1 ? true : null, onclick: () => { page--; show(); } }, 'Anteriores'), el('span', {}, `Página ${X.page} de ${X.pages}`), el('button', { class: 'btn-ghost', disabled: page >= X.pages ? true : null, onclick: () => { page++; show(); } }, 'Siguientes')] : []));
      };
      show();
    });
  }
  const VDEF = { pendiente: 'Siguen en Visita programada y la fecha de visita aún no llega.', vencida: 'Siguen en Visita programada y la fecha ya pasó sin resultado registrado.', con_venta: 'Tienen una venta registrada después de programar la visita (no confirma que asistieron).', movida: 'Pasaron a otra etapa abierta sin venta.', perdida: 'Se cerraron como venta perdida.', sin_fecha: 'Están en Visita programada sin fecha de visita registrada.', sin_dato: 'Sin dato vigente de Kommo.' };
  function visDrawer(state, label) {
    let page = 1;
    openDrawer('Visitas', label, (b) => {
      const list = el('div', { class: 'list' }), pg = el('div', { class: 'pager' }), h = el('p', { class: 'muted' }); b.append(h, list, pg);
      const show = async () => {
        list.replaceChildren(loadingP());
        const r = await api(`api/v4/visits?${per()}${advq()}${fq()}&state=${state}&page=${page}&size=25`); if (r.status !== 200) { list.replaceChildren(el('p', { class: 'empty' }, 'No se pudo cargar.')); return; }
        const X = r.body; h.textContent = `${nf(X.total)} visitas · ${VDEF[state] || ''}`;
        list.replaceChildren(...X.records.map((v) => el('div', { class: 'li' }, el('span', {}, el('b', {}, v.advisor), el('small', {}, [`programada ${fds(v.entered)}`, v.visit_date ? 'visita ' + fds(v.visit_date) : null, v.days_overdue ? `vencida hace ${nf(v.days_overdue)} días` : null, v.evidence || v.stage_now].filter(Boolean).join(' · '))), kommoA(v.kommo_url))));
        pg.replaceChildren(...(X.pages > 1 ? [el('button', { class: 'btn-ghost', disabled: page <= 1 ? true : null, onclick: () => { page--; show(); } }, 'Anteriores'), el('span', {}, `Página ${X.page} de ${X.pages}`), el('button', { class: 'btn-ghost', disabled: page >= X.pages ? true : null, onclick: () => { page++; show(); } }, 'Siguientes')] : []));
      };
      show();
    });
  }

  // =====================================================================
  //  CONFIGURACIÓN (solo administración)
  // =====================================================================
  SECTIONS.config = function () {
    const root = el('div', {});
    if (ME.role !== 'admin') { add(root, el('div', { class: 'card empty-state' }, el('h2', {}, 'Solo administración'), el('p', {}, 'Esta sección es exclusiva para administradores.'))); return root; }
    add(root, sectHead('Configuración', SUB.config));
    const goalsBox = el('div', { class: 'loadbox' }, el('div', { class: 'skel' })), traceBox = el('div', { class: 'loadbox' }, el('div', { class: 'skel' })), usersBox = el('div', { class: 'loadbox' }, el('div', { class: 'skel' }));
    add(root, goalsBox, el('div', { class: 'grid g-7-5' }, traceBox, usersBox));
    (async () => {
      const [g, rv, us] = await Promise.all([api('api/goals'), api(`api/v4/sales/review?${per()}`), api('api/users')]);
      const KP = D.v3.goals.kpis || []; const roster = D.v3T.roster || [];
      const names = Object.assign(Object.fromEntries(KP.map((k) => [k.kpi, KNAME[k.kpi] || k.name])), { monthly_sales: 'Meta mensual de ventas' });
      const f = { kpi: el('select', {}, ...[...KP.map((k) => [k.kpi, names[k.kpi]]), ['monthly_sales', 'Meta mensual de ventas']].map(([k, n]) => el('option', { value: k }, n))), val: el('input', { type: 'number', min: '0', step: '1', required: true }),
        scope: el('select', {}, el('option', { value: 'global' }, 'Todo el equipo'), ...roster.map((a) => el('option', { value: 'advisor:' + a.advisor_id }, a.advisor))), from: el('input', { type: 'date', required: true }), reason: el('input', { placeholder: 'Motivo del cambio', required: true }) };
      const out = el('div', { class: 'out' });
      const body = () => { const k = f.kpi.value, o = { kpi: k, effective_from: f.from.value, reason: f.reason.value }; o[k === 'monthly_sales' ? 'monthly' : 'daily'] = Number(f.val.value); const s = f.scope.value; if (s === 'global') o.scope = 'global'; else { o.scope = 'advisor'; o.advisor_id = Number(s.split(':')[1]); } return o; };
      const impactView = (im) => { if (!im || !im.afecta_mes_en_curso) return el('p', { class: 'muted' }, 'El cambio no afecta al mes en curso.'); const ch = im.cambios_x_de_7 || []; return el('div', {}, el('p', {}, `Afecta a ${nf((im.dias_afectados || []).length)} días del mes en curso. ${ch.length ? `${nf(ch.length)} resultados diarios cambiarían de estado:` : 'Ningún resultado diario cambia de estado.'}`), ch.length ? el('div', { class: 'list' }, ...ch.slice(0, 12).map((c) => el('div', { class: 'li' }, el('span', {}, el('b', {}, `${c.advisor} · ${fds(c.date)}`), el('small', {}, `real ${nf(c.real)} · meta ${nf(c.meta_anterior)} → ${nf(c.meta_nueva)}${c.cumplia_antes != null ? ` · ${c.cumplia_antes ? 'cumplía' : 'no cumplía'} → ${c.cumple_ahora ? 'cumple' : 'no cumple'}` : ''}`))))) : null); };
      const form = el('form', { class: 'gform', onsubmit: async (e) => { e.preventDefault(); out.replaceChildren(loadingP()); const p = await api('api/goals/preview', { method: 'POST', body: JSON.stringify(body()) });
        if (p.status !== 200) { out.replaceChildren(el('p', { class: 'fnote' }, 'No válido: ' + ((p.body && p.body.error) || p.status))); return; }
        out.replaceChildren(el('div', { class: 'def' }, el('b', {}, 'Impacto del cambio. '), impactView(p.body.impact)), el('button', { type: 'button', class: 'btn-primary', onclick: async () => { const s = await api('api/goals', { method: 'POST', body: JSON.stringify(Object.assign(body(), { confirm: true })) }); if (s.status === 201) { CACHE.clear(); out.replaceChildren(el('p', { class: 'okmsg' }, 'Meta guardada como nueva versión. El historial se conserva.')); await load(); } else out.replaceChildren(el('p', { class: 'fnote' }, 'No se guardó: ' + ((s.body && s.body.error) || s.status))); } }, 'Confirmar y guardar')); } },
        el('label', {}, 'Indicador', f.kpi), el('label', {}, 'Valor', f.val), el('label', {}, 'Alcance', f.scope), el('label', {}, 'Vigente desde', f.from), el('label', { class: 'wide' }, 'Motivo', f.reason), el('button', { type: 'submit', class: 'btn-ghost' }, 'Ver impacto'));
      const vs = (g.body && g.body.versions) || [];
      goalsBox.replaceChildren(pane('Metas comerciales', 'Cada cambio crea una versión con fecha de vigencia; los meses cerrados no se modifican', null,
        el('div', { class: 'goals' }, ...KP.map((k) => el('div', {}, el('b', { class: 'num' }, nf(k.daily)), el('small', {}, names[k.kpi] + ' al día'))), el('div', { class: 'gm' }, el('b', { class: 'num' }, nf(D.v3.goals.monthly_sales)), el('small', {}, 'ventas al mes por asesor'))),
        el('h4', {}, 'Nuevo cambio'), form, out,
        el('h4', {}, 'Historial de cambios'), vs.length ? el('div', { class: 'timeline' }, ...vs.slice().reverse().map((v) => el('div', { class: 'tl' }, el('i', {}), el('div', {}, el('b', {}, `${names[v.kpi] || v.kpi}: ${nf(v.daily != null ? v.daily : v.monthly)}`), el('small', {}, [v.scope === 'global' ? 'Todo el equipo' : (roster.find((a) => a.advisor_id === v.advisor_id) || {}).advisor || 'Asesor', 'desde ' + fdy(v.effective_from), /^sistema/i.test(v.created_by || '') ? 'Meta inicial' : v.created_by, v.reason].filter(Boolean).join(' · ')))))) : el('p', { class: 'empty' }, 'Sin cambios registrados.')));
      // trazabilidad (solo administración)
      const sl = D.sl, R = rv.status === 200 ? rv.body : null, fr = D.an.freshness || {}, k = fr.kommo || {};
      traceBox.replaceChildren(pane('Trazabilidad de los datos', 'Solo administración: cómo se concilian las cifras que ve el cliente', null,
        el('div', { class: 'tiles t2 inner' }, tile('Ventas que ve el cliente', salesNow(D), { k: 'c-v', sub: 'Una venta por lead, responsable actual' }), tile('Conteo diario del sistema de indicadores', sl.official_b1, { k: 'c-o', sub: 'Fórmula oficial sin cambios: cuenta cada entrada a venta ganada por día' })),
        el('p', { class: 'def' }, `Último corte ${tz(fr.cut_at)} · actividad hasta ${tz(fr.b1_events_until)} · Kommo: ${k.automatic ? 'automático' : 'carga manual'} ${tz(k.last_ok)}${k.stale ? ' (desactualizado)' : ''}.`),
        el('h4', {}, `Registros de venta por revisar (${nf(R ? R.total : 0)})`),
        R && R.items.length ? el('div', { class: 'list' }, ...R.items.map((x) => el('div', { class: 'li' }, el('span', {}, el('b', {}, `${x.advisor} · ${fds(x.date)} · ${x.counted ? 'cuenta' : 'no cuenta'}`), el('small', {}, x.reasons.join(' · ').replace(/ en B\d\b/g, ' en el sistema de indicadores'))), kommoA(x.kommo_url)))) : el('p', { class: 'empty' }, 'Sin registros por revisar en el periodo.')));
      const U = us.status === 200 ? us.body : {};
      const RL = { admin: 'Administración', cliente: 'Gerencia (lectura)', supervisor: 'Supervisión', asesor: 'Asesor' };
      usersBox.replaceChildren(pane('Accesos', 'Usuarios con acceso al portal. Las contraseñas se gestionan en el servidor.', null,
        el('div', { class: 'list' }, ...Object.entries(U).map(([n, x]) => el('div', { class: 'li' }, el('span', {}, el('b', {}, n), el('small', {}, (RL[x.role] || x.role) + (x.disabled ? ' · desactivado' : ''))), el('span', { class: 'chip ' + (x.role === 'admin' ? 'mid' : 'ok') }, RL[x.role] || x.role))))));
    })();
    return root;
  };

  window.addEventListener('hashchange', () => { if (!ME) return; const o = JSON.stringify(S); readHash(); if (S.sect === 'config' && ME.role !== 'admin') { S.sect = 'inicio'; save(); } if (JSON.stringify(S) !== o) { buildSeg(); markNav(); chips(); load(true); } });
  boot();
})();
