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

  // ---------- API (misma sesión que V4: cookie en el propio origen, token firmado si el sitio es externo)
  const API = (() => { const m = document.querySelector('meta[name="b2-api"]'); const v = m ? m.getAttribute('content') : ''; return v ? v.replace(/\/?$/, '/') : ''; })();
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { /* */ } } };
  let TOK = API ? ss.get('b2t') : null;
  const FIX = window.B5_FIX || null;   // demostración sin conexión: respuestas grabadas del corte (solo para el propietario)
  const hdrs = () => Object.assign({ 'X-Requested-With': 'b2', 'Content-Type': 'application/json' }, TOK ? { Authorization: 'Bearer ' + TOK } : {});
  const CACHE = new Map();
  async function api(p, o = {}) {
    if (FIX) { const b = FIX[p]; await new Promise((r) => setTimeout(r, 60)); return b === undefined ? { status: 404, body: null } : { status: 200, body: JSON.parse(JSON.stringify(b)) }; }
    const get = !o.method;
    if (get && CACHE.has(p)) return CACHE.get(p);
    let r; try { r = await fetch(API + p, Object.assign({ credentials: API ? 'omit' : 'same-origin', headers: hdrs() }, o)); } catch (e) { return { status: 0, body: null }; }
    if (r.status === 401 && TOK) { TOK = null; ss.set('b2t', null); }
    let b = null; try { b = await r.json(); } catch (e) { /* */ }
    const res = { status: r.status, body: b };
    if (get && r.status === 200) CACHE.set(p, res);
    return res;
  }

  // ---------- estado (se conserva al cambiar de sección y al recargar)
  const PRESETS = [['hoy', 'Hoy'], ['7d', '7 días'], ['mes', 'Este mes'], ['mes_anterior', 'Mes anterior'], ['anio', 'Este año']];
  const PLBL = Object.fromEntries(PRESETS);
  const SHORT = { hoy: 'Hoy', '7d': '7 días', mes: 'Mes', mes_anterior: 'Mes ant.', anio: 'Año' };
  const SECT = [
    ['inicio', 'Inicio', 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],
    ['ventas', 'Ventas', 'M4 19V9m6 10V5m6 14v-7m4 7H2'],
    ['equipo', 'Equipo', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 10a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3'],
    ['demanda', 'Clientes y demanda', 'M3 5h18l-7 8v6l-4 2v-8z'],
    ['seguimiento', 'Seguimiento', 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2'],
    ['config', 'Configuración', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z']];
  let S = { preset: 'mes', adv: '', sect: 'inicio' };
  let ME = null, D = null, PREV = {}, LOADSEQ = 0, SHOW_ALL_PRIOS = false;
  const save = () => { ss.set('b5s', JSON.stringify(S)); const h = `#${S.sect}?p=${S.preset}${S.adv ? '&a=' + S.adv : ''}`; if (location.hash !== h) history.replaceState(null, '', h); };
  const readHash = () => { const m = /^#(\w+)\?p=(\w+)(?:&a=(\d+))?/.exec(location.hash || ''); if (m) { S.sect = m[1]; S.preset = m[2]; S.adv = m[3] || ''; return true; } return false; };
  const TODAY = (FIX && FIX._today) || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' });
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const per = () => S.preset === '7d' ? `from=${addDays(TODAY, -6)}&to=${TODAY}` : 'preset=' + S.preset;   // la API de metas no tiene «7 días»: se envía el rango exacto
  const advq = (on = true) => (on && S.adv ? '&advisor=' + S.adv : '');

  // ---------- iconos
  const icon = (d) => sv('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, sv('path', { d }));

  // ---------- animación de números y barras
  function countTo(node, to, fmt = (v) => nf(v)) {
    const key = node.dataset.k; const from = key && PREV[key] != null ? PREV[key] : 0;
    if (key) { if (PREV[key] != null && PREV[key] !== to) node.closest('.card,.hstat,.hero,.kpi')?.classList.add('changed-v'); PREV[key] = to; }
    if (to == null || isNaN(to)) { node.textContent = '—'; return; }
    if (RM.matches || from === to) { node.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 650;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); node.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else node.textContent = fmt(to); };
    requestAnimationFrame(step);
  }
  const later = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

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
    if (!readHash()) { try { Object.assign(S, JSON.parse(ss.get('b5s') || '{}')); } catch (e) { /* */ } }
    if (!PLBL[S.preset]) S.preset = 'mes';
    S.sect = 'inicio';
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
    b.append(el('div', { class: 'list' }, ...SECT.filter(([k]) => k === 'config' && ME.role === 'admin').map(([k, n]) => el('button', { class: 'btn-ghost', onclick: () => { closeDrawer(); go(k); } }, n)),
      el('button', { class: 'btn-ghost', onclick: logout }, 'Salir')));
  }));

  // ---------- navegación
  function buildNav() {
    const items = SECT.filter(([k]) => k !== 'config' || ME.role === 'admin');
    $('#nav').replaceChildren(...items.map(([k, n, d]) => el('button', { 'data-s': k, onclick: () => go(k) }, icon(d), n)));
    $('#tabbar').replaceChildren(...items.filter(([k]) => k !== 'config').map(([k, n, d]) => el('button', { 'data-s': k, onclick: () => go(k) }, icon(d), k === 'demanda' ? 'Demanda' : n)));
    markNav();
  }
  const markNav = () => document.querySelectorAll('[data-s]').forEach((b) => { if (b.dataset.s === S.sect) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  // Mientras se rediseñan, las demás secciones son las de V4 (funcionales), en su propia página y con los mismos filtros.
  const V4TAB = { ventas: 'ventas', equipo: 'equipo', demanda: 'leads', seguimiento: 'gestion', config: 'config' };
  function go(k) {
    if (k !== 'inicio' && V4TAB[k]) {
      let b4 = {}; try { b4 = JSON.parse(ss.get('b4s') || '{}') || {}; } catch (e) { /* */ }
      ss.set('b4s', JSON.stringify(Object.assign(b4, { preset: S.preset, from: '', to: '', adv: S.adv || '' })));
      location.href = 'v4.html#' + V4TAB[k]; return;
    }
    S.sect = 'inicio'; save(); markNav(); render(); window.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' });
  }

  function buildSeg() {
    const seg = $('#seg'); const pill = el('span', { class: 'pill', 'aria-hidden': 'true' });
    seg.replaceChildren(pill, ...PRESETS.map(([k, n]) => el('button', { role: 'radio', 'aria-checked': String(k === S.preset), 'data-p': k, 'aria-label': n, onclick: () => setPreset(k) }, el('span', { class: 'l' }, n), el('span', { class: 's', 'aria-hidden': 'true' }, SHORT[k]))));
    later(movePill);
  }
  function movePill() { const b = $(`#seg [data-p="${S.preset}"]`), p = $('#seg .pill'); if (!b || !p) return; p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px'; b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  window.addEventListener('resize', movePill);
  function setPreset(k) { if (k === S.preset) return; S.preset = k; document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.p === k))); movePill(); save(); load(true); }
  $('#fAdv').addEventListener('change', () => { S.adv = $('#fAdv').value; save(); load(true); });

  // ---------- carga
  async function load(changed) {
    const seq = ++LOADSEQ;
    if (!D) $('#view').replaceChildren(skeleton());
    $('#view').setAttribute('aria-busy', 'true');
    const [v3, an, sl, v3T, anT, slT, pr] = await Promise.all([
      api(`api/v3/summary?${per()}${advq()}`), api(`api/v4/analysis?${per()}${advq()}`), api(`api/v4/sales?${per()}${advq()}&size=1`),
      api(`api/v3/summary?${per()}`), api(`api/v4/analysis?${per()}`), api(`api/v4/sales?${per()}&size=1`), api('api/v4/priorities')]);
    if (seq !== LOADSEQ) return;
    if ([v3, an, sl].some((r) => r.status === 401)) return boot();
    if ([v3, an, sl, v3T, anT, slT].some((r) => r.status !== 200)) { $('#view').replaceChildren(el('div', { class: 'soon' }, el('h2', {}, 'No pudimos cargar los datos'), el('p', {}, 'El servidor no respondió. Vuelve a intentarlo en unos minutos.'), el('button', { class: 'btn-primary', onclick: () => load() }, 'Reintentar'))); return; }
    const pp = v3.body.previous && v3.body.previous.period;
    const slP = pp ? await api(`api/v4/sales?from=${pp.from}&to=${pp.to}${advq()}&size=1`) : { body: null };
    if (seq !== LOADSEQ) return;
    const old = D;
    D = { v3: v3.body, an: an.body, sl: sl.body, v3T: v3T.body, anT: anT.body, slT: slT.body, pr: pr.status === 200 ? pr.body : null, slP: slP.body };
    $('#view').removeAttribute('aria-busy');
    fillAdv(); header(); render();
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
    $('#upd').replaceChildren(el('span', { class: 'dot' + (stale ? ' old' : '') }), `${range} · actualizado ${tz(f.cut_at || D.v3.status.last_ok)}`,
      (stale || (f.kommo && f.kommo.automatic === false)) ? el('span', { class: 'stale' }, ` · Productos, tiendas y razones de pérdida de Kommo al ${tz(kx)}${stale ? ' (desactualizado: sin actualización automática)' : ' (sin actualización automática)'}`) : '');
  }
  function announce(old) {
    const a = salesNow(old), b = salesNow(D);
    const who = S.adv ? (D.v3.advisors[0] || {}).advisor : 'el equipo';
    $('#changed').replaceChildren(el('span', {}, `${PLBL[S.preset]} · ${who}: ventas ${nf(a)} → ${nf(b)}, prospectos ${nf(old.an.totals.leads)} → ${nf(D.an.totals.leads)}`));
  }
  const salesNow = (d) => (d.sl.consolidated != null ? d.sl.consolidated : d.sl.total);

  // ---------- render por sección
  function render() {
    const v = $('#view');
    $('#pageTitle').textContent = S.sect === 'inicio' ? 'Rendimiento Comercial' : SECT.find((s) => s[0] === S.sect)[1];
    if (!D) return;
    v.replaceChildren(home());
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
      el('div', {}, el('h2', {}, 'Prioridades comerciales'), el('p', {}, P ? `Detectadas automáticamente en el corte del ${tz(P.evaluated_at)} · este mes` : 'Sin evaluación disponible')),
      act.length > 3 ? el('button', { class: 'btn-ghost', 'aria-expanded': String(SHOW_ALL_PRIOS), onclick: () => { SHOW_ALL_PRIOS = !SHOW_ALL_PRIOS; render(); } }, SHOW_ALL_PRIOS ? 'Ver menos' : `Ver todas (${act.length})`) : null));
    if (!act.length) { wrap.append(el('div', { class: 'card' }, el('p', { class: 'empty' }, 'No hay prioridades activas en este corte.'))); return wrap; }
    const g = el('div', { class: 'prios' });
    act.slice(0, SHOW_ALL_PRIOS ? act.length : 3).forEach((r) => {
      const x = prioText(r); const ev = ((P.evolution || {})[r.rule_id] || []).filter((e) => e[1] != null);
      const d = ev.length >= 2 ? ev[ev.length - 1][1] - ev[ev.length - 2][1] : null;
      g.append(el('article', { class: `card prio ${r.severity}` },
        el('span', { class: 'tag' }, r.severity === 'alta' ? 'Prioridad alta' : 'Oportunidad de mejora'),
        el('h3', {}, x.t), el('p', {}, x.i), el('div', { class: 'act' }, x.a),
        el('div', { class: 'foot' }, el('span', { class: 'trend' }, d == null ? '' : d === 0 ? 'Sin cambio desde el corte anterior' : `${d > 0 ? '+' : '−'}${nf(Math.abs(d))} desde el corte anterior`),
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

  async function drawerSales() {
    const n = salesNow(D);
    openDrawer(PLBL[S.preset] + (S.adv ? ' · ' + (D.v3.advisors[0] || {}).advisor : ''), `${nf(n)} ventas realizadas`, async (b) => {
      b.append(kv(['Ventas Tiendas', nf(D.sl.ventas_tiendas)], ['iPhone CPO', nf(D.sl.iphone_cpo)], ['Ciclo de cierre', D.sl.median_cycle_days != null ? nf(D.sl.median_cycle_days, 1) + ' días' : '—']));
      if (!S.adv && D.sl.by_advisor && D.sl.by_advisor.length) b.append(el('h3', {}, 'Por asesor'), hbars(D.sl.by_advisor));
      if (D.sl.by_product && D.sl.by_product.length) b.append(el('h3', {}, 'Productos más vendidos'), hbars(D.sl.by_product.slice(0, 6), undefined, 'var(--cyan)'));
      const h = el('h3', {}, 'Cada venta'); const list = el('div', { class: 'list' }, loadingP()); b.append(h, list);
      let recs = [], page = 1, pages = 1;
      do { const r = await api(`api/v4/sales?${per()}${advq()}&size=100&page=${page}`); if (r.status !== 200) break; recs = recs.concat(r.body.records); pages = r.body.pages; page++; } while (page <= pages && page < 20);
      list.replaceChildren(...(recs.length ? recs.map((s) => el('div', { class: 'li' }, el('span', {}, el('b', {}, [s.product, s.brand].filter(Boolean).join(' · ') || 'Producto sin registrar'),
        el('small', {}, [s.advisor, fds(s.date), s.tipo, s.cycle_days != null ? `ciclo ${nf(s.cycle_days, 0)} ${Math.round(s.cycle_days) === 1 ? 'día' : 'días'}` : null, s.store, s.pipe_name === 'IPHONE CPO' || /cpo/i.test(s.pipe_name || '') ? 'iPhone CPO' : null].filter(Boolean).join(' · '))), kommoA(s.kommo_url))) : [el('p', { class: 'empty' }, 'No hay ventas en este periodo.')]));
      h.textContent = `Cada venta (${nf(recs.length)})`;
      if (ME.role === 'admin' && D.sl.review_count) b.append(el('div', { class: 'def' }, el('b', {}, `${nf(D.sl.review_count)} registros por revisar. `), 'Reaperturas, reasignaciones o datos incompletos. Su detalle está en la vista de administración.'));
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
      if (st.length) b.append(el('h3', {}, 'Sucursal preferida'), hbars(st, undefined, 'var(--lav)'));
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


  window.addEventListener('hashchange', () => { if (!ME) return; const o = JSON.stringify(S); readHash(); if (JSON.stringify(S) !== o) { buildSeg(); markNav(); load(true); } });
  boot();
})();
