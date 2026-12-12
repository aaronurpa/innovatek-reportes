'use strict';
(function () {
  if (window.top !== window.self) { document.documentElement.style.display = 'none'; return; }
  const $ = (s) => document.querySelector(s);
  const el = (t, a, ...k) => { const n = document.createElement(t); for (const [x, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (x === 'class') n.className = v; else if (x === 'style') n.style.cssText = v; else if (x.startsWith('on')) n.addEventListener(x.slice(2), v); else n.setAttribute(x, v === true ? '' : v); } for (const c of k.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c))); return n; };
  const NS = 'http://www.w3.org/2000/svg', sv = (t, a) => { const n = document.createElementNS(NS, t); for (const [x, v] of Object.entries(a || {})) n.setAttribute(x, v); return n; };
  const nf = (v, d = 0) => v == null ? '—' : Number(v).toLocaleString('es-PA', { maximumFractionDigits: d });
  const pc = (v, d = 1) => v == null ? '—' : nf(v, d) + '%';
  const ratio = (a, b, d = 1) => b ? Math.round(10 ** (d + 2) * a / b) / 10 ** d : null;
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fd = (s) => { if (!s) return '—'; const [y, m, d] = s.slice(0, 10).split('-').map(Number); return `${d} ${MES[m - 1]} ${y}`; };
  const fds = (s) => { const [, m, d] = s.split('-').map(Number); return d ? `${d} ${MES[m - 1]}` : MES[m - 1]; };
  const tz = (iso) => { if (!iso) return '—'; const d = new Date(iso.replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? '' : 'Z')); return isNaN(d) ? '—' : d.toLocaleString('es-PA', { timeZone: 'America/Panama', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
  const API = (() => { const m = document.querySelector('meta[name="b2-api"]'); const v = m ? m.getAttribute('content') : ''; return v ? v.replace(/\/?$/, '/') : ''; })();
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { /* */ } } };
  let TOK = API ? ss.get('b2t') : null;
  const hdrs = () => Object.assign({ 'X-Requested-With': 'b2', 'Content-Type': 'application/json' }, TOK ? { Authorization: 'Bearer ' + TOK } : {});
  const api = async (p, o = {}) => { let r; try { r = await fetch(API + p, Object.assign({ credentials: API ? 'omit' : 'same-origin', headers: hdrs() }, o)); } catch (e) { return { status: 0, body: null }; } if (r.status === 401 && TOK) { TOK = null; ss.set('b2t', null); } let b = null; try { b = await r.json(); } catch (e) { /* */ } return { status: r.status, body: b }; };

  const QUICK = [['hoy', 'Hoy'], ['ayer', 'Ayer'], ['7d', 'Últimos 7 días'], ['mes', 'Este mes']];
  const MORE = [['semana', 'Esta semana'], ['semana_pasada', 'Semana pasada'], ['mes_anterior', 'Mes anterior'], ['3m', 'Últimos 3 meses'], ['6m', 'Últimos 6 meses'], ['anio', 'Este año'], ['anio_anterior', 'Año anterior'], ['dia', 'Fecha específica…'], ['custom', 'Personalizado…']];
  const LBL = Object.fromEntries([...QUICK, ...MORE]);
  const DEF = { preset: 'mes', from: '', to: '', adv: '', cat: '', ch: '', store: '', tipo: '', cmp: true };
  let S = Object.assign({}, DEF), TAB = 'resumen', LAST = 'resumen', ME = null, A = null, V3 = null, DATA = null, GRAN = null, SORT = ['leads', -1], AUDDIM = 'audit';
  const COL = { a: 'var(--acc)', b: 'var(--c2)', c: 'var(--c3)', ok: 'var(--ok)', bad: 'var(--bad)' };
  const CHN = { waba: 'WhatsApp', instagram_business: 'Instagram', facebook: 'Facebook', tiktok_kommo: 'TikTok', sin_canal: 'Sin mensaje entrante' };

  // ---------- sesión
  async function boot() {
    const r = await api('api/me');
    if (r.status !== 200) { $('#login').classList.remove('hidden'); $('#app').classList.add('hidden'); return; }
    ME = r.body; $('#login').classList.add('hidden'); $('#app').classList.remove('hidden'); $('#who').textContent = ME.user;
    $('#cfgMenu').classList.toggle('hidden', ME.role !== 'admin');
    try { const s = JSON.parse(ss.get('b4s') || 'null'); if (s) S = Object.assign(S, s); const t = ss.get('b4t'); if (t && t !== 'config') TAB = t; } catch (e) { /* */ }
    buildFilters(); show(TAB); await load();
  }
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await api('api/login', { method: 'POST', body: JSON.stringify({ user: $('#u').value, password: $('#p').value }) }); $('#p').value = '';
    if (r.status === 200) { if (API && r.body && r.body.token) { TOK = r.body.token; ss.set('b2t', TOK); } return boot(); }
    $('#loginMsg').textContent = r.status === 429 ? 'Demasiados intentos. Espera 15 minutos.' : r.status === 0 ? 'Sin conexión con el servidor.' : 'Usuario o contraseña incorrectos.';
  });
  $('#logout').addEventListener('click', async () => { await api('api/logout', { method: 'POST', body: '{}' }); TOK = null; ss.set('b2t', null); ss.set('b4s', null); location.replace(location.pathname); });

  // ---------- filtros globales
  const pop = (btn, p) => { const o = p.classList.contains('hidden'); document.querySelectorAll('.pop').forEach((x) => x.classList.add('hidden')); p.classList.toggle('hidden', !o); btn.setAttribute('aria-expanded', String(o)); };
  document.addEventListener('click', (e) => { if (!e.target.closest('.more,.menu,.perwrap')) document.querySelectorAll('.pop').forEach((x) => x.classList.add('hidden')); });
  function setPreset(k) {
    document.querySelectorAll('.pop').forEach((x) => x.classList.add('hidden'));
    if (k === 'custom' || k === 'dia') { $('#custom').classList.remove('hidden'); $('#to').closest('label').classList.toggle('hidden', k === 'dia'); $('#from').closest('label').firstChild.textContent = k === 'dia' ? 'Fecha' : 'Desde'; S._mode = k; $('#from').focus(); return; }
    S.preset = k; S.from = S.to = ''; $('#custom').classList.add('hidden'); save(); buildFilters(); load();
  }
  $('#apply').addEventListener('click', () => { const f = $('#from').value, t = S._mode === 'dia' ? f : $('#to').value; if (!f || !t || t < f) return; S.preset = 'custom'; S.from = f; S.to = t; $('#custom').classList.add('hidden'); save(); buildFilters(); load(); });
  $('#moreBtn').addEventListener('click', () => pop($('#moreBtn'), $('#morePop')));
  $('#perBtn').addEventListener('click', () => pop($('#perBtn'), $('#perPop')));
  $('#fltBtn').addEventListener('click', () => { const o = $('#secFilters').classList.toggle('open'); $('#fltBtn').setAttribute('aria-expanded', String(o)); });
  $('#cfgBtn').addEventListener('click', () => pop($('#cfgBtn'), $('#cfgPop')));
  $('#goGoals').addEventListener('click', () => { document.querySelectorAll('.pop').forEach((x) => x.classList.add('hidden')); show('config'); });
  $('#clear').addEventListener('click', () => { const p = [S.preset, S.from, S.to]; S = Object.assign({}, DEF, { preset: p[0], from: p[1], to: p[2] }); save(); buildFilters(); load(); });
  for (const [id, k] of [['#fAdv', 'adv'], ['#fCat', 'cat'], ['#fCh', 'ch'], ['#fStore', 'store'], ['#fTipo', 'tipo']]) $(id).addEventListener('change', () => { S[k] = $(id).value; save(); load(); });
  $('#fCmp').addEventListener('change', () => { S.cmp = $('#fCmp').checked; save(); render(); });
  function setF(k, v) { S[k] = v == null ? '' : String(v); save(); load(); }
  const put = (box, ...k) => box.replaceChildren(...k.flat().filter((x) => x != null && x !== false));
  const save = () => ss.set('b4s', JSON.stringify(S));
  function buildFilters() {
    $('#quick').replaceChildren(...QUICK.map(([k, n]) => el('button', { class: 'chip', 'aria-pressed': String(S.preset === k), onclick: () => setPreset(k) }, n)));
    $('#morePop').replaceChildren(...MORE.map(([k, n]) => el('button', { role: 'menuitem', 'aria-pressed': String(S.preset === k), onclick: () => setPreset(k) }, n)));
    $('#perPop').replaceChildren(...[...QUICK, ...MORE].map(([k, n]) => el('button', { role: 'menuitem', 'aria-pressed': String(S.preset === k), onclick: () => setPreset(k) }, n)));
    $('#moreBtn').setAttribute('aria-pressed', String(MORE.some(([k]) => k === S.preset)));
    $('#moreBtn').firstChild.textContent = MORE.some(([k]) => k === S.preset) && S.preset !== 'custom' ? LBL[S.preset] + ' ▾' : S.preset === 'custom' ? 'Personalizado ▾' : 'Más periodos ▾';
    $('#perLbl').textContent = S.preset === 'custom' ? (S.from === S.to ? fd(S.from) : 'Personalizado') : LBL[S.preset];
    $('#fCmp').checked = S.cmp;
    const n = ['adv', 'cat', 'ch', 'store', 'tipo'].filter((k) => S[k] !== '').length; $('#fltCount').textContent = n ? `(${n})` : '';
  }
  function fillSelects() {
    const dm = A && A.dims; if (!dm) return;
    const opt = (sel, list, cur, all) => { $(sel).replaceChildren(el('option', { value: '' }, all), ...list.map(([v, n]) => el('option', { value: String(v) }, n))); $(sel).value = cur; };
    const advs = (V3 && V3.roster ? V3.roster.map((r) => [r.advisor_id, r.advisor]) : (A.team || []).map((t) => [t.advisor_id, t.advisor]));
    opt('#fAdv', advs, S.adv, 'Todos los asesores');
    opt('#fCat', [...dm.cat.map((n, i) => [i + 1, n]), [0, 'Sin categoría registrada']], S.cat, 'Todas las categorías');
    opt('#fCh', dm.channels.map((n, i) => [i, CHN[n] || n]), S.ch, 'Todos los canales');
    opt('#fStore', [...dm.store.map((n, i) => [i + 1, n]), [0, 'Sin tienda registrada']], S.store, 'Todas las tiendas');
    opt('#fTipo', [...dm.tipo.map((n, i) => [i + 1, n]), [0, 'Sin tipo registrado']], S.tipo, 'Todos');
    const tags = [];
    const nm = { adv: () => (advs.find((a) => String(a[0]) === S.adv) || [0, 'Asesor'])[1], cat: () => S.cat === '0' ? 'Sin categoría' : dm.cat[S.cat - 1], ch: () => CHN[dm.channels[S.ch]] || dm.channels[S.ch], store: () => S.store === '0' ? 'Sin tienda' : dm.store[S.store - 1], tipo: () => S.tipo === '0' ? 'Sin tipo' : dm.tipo[S.tipo - 1] };
    for (const k of ['adv', 'cat', 'ch', 'store', 'tipo']) if (S[k] !== '') tags.push(el('span', { class: 'tag' }, nm[k](), el('button', { 'aria-label': 'Quitar filtro', onclick: () => setF(k, '') }, '×')));
    $('#active').replaceChildren(...tags);
  }
  function qs(extra) {
    const q = new URLSearchParams();
    if (S.preset === 'custom') { q.set('from', S.from); q.set('to', S.to); } else q.set('preset', S.preset);
    if (S.adv) q.set('advisor', S.adv);
    for (const k of ['cat', 'ch', 'store', 'tipo']) if (S[k] !== '') q.set(k, S[k]);
    for (const [k, v] of Object.entries(extra || {})) if (v != null) q.set(k, v);
    return q.toString();
  }
  function qs3() { const q = new URLSearchParams(); if (S.preset === 'custom') { q.set('from', S.from); q.set('to', S.to); } else if (S.preset === '7d') { const t = new Date(); const f = new Date(t - 6 * 864e5); const iso = (d) => d.toLocaleDateString('en-CA', { timeZone: 'America/Panama' }); q.set('from', iso(f)); q.set('to', iso(t)); } else q.set('preset', S.preset); if (S.adv) q.set('advisor', S.adv); return q.toString(); }

  // ---------- navegación
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button[data-t]'); if (b) show(b.dataset.t); });
  function show(t) {
    if (t !== 'config') LAST = t;
    TAB = t; ss.set('b4t', t);
    document.querySelectorAll('.tab').forEach((s) => s.classList.toggle('hidden', s.id !== 't-' + t));
    document.querySelectorAll('#tabs button').forEach((b) => { if (b.dataset.t === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('#filters').classList.toggle('hidden', t === 'config'); $('#tabs').classList.toggle('hidden', t === 'config');
    if (A) render();
    window.scrollTo({ top: 0 });
  }

  async function load() {
    buildFilters();
    document.querySelectorAll('.tab:not(.hidden)').forEach((s) => { if (!s.firstChild) s.replaceChildren(el('div', { class: 'skel' })); });
    const [a, b, c] = await Promise.all([api('api/v4/analysis?' + qs()), api('api/v3/summary?' + qs3()), DATA ? Promise.resolve({ status: 200, body: DATA }) : api('api/data')]);
    if (a.status === 401 || b.status === 401) return boot();
    A = a.status === 200 ? a.body : null; V3 = b.status === 200 ? b.body : null; if (c.status === 200) DATA = c.body;
    if (!A) { $('#main').prepend(el('p', { class: 'note warn' }, 'No se pudo cargar el análisis. Intenta de nuevo en unos minutos.')); return; }
    fillSelects(); render();
  }

  // ---------- componentes
  function delta(cur, prev, isPct) {
    if (!S.cmp || prev == null || cur == null) return null;
    if (isPct) { const d = Math.round((cur - prev) * 10) / 10; return el('span', { class: 'd ' + (d > 0 ? 'up' : d < 0 ? 'down' : 'eq') }, `${d > 0 ? '▲' : d < 0 ? '▼' : '='} ${nf(Math.abs(d), 1)} pts vs. periodo anterior`); }
    if (!prev) return el('span', { class: 'd eq' }, 'sin base comparable');
    const d = Math.round(1000 * (cur - prev) / prev) / 10;
    return el('span', { class: 'd ' + (d > 0 ? 'up' : d < 0 ? 'down' : 'eq') }, `${d > 0 ? '▲' : d < 0 ? '▼' : '='} ${nf(Math.abs(d), 1)}% vs. periodo anterior (${nf(prev)})`);
  }
  const card = (q, v, sub, dl, def, now) => el('div', { class: 'card' + (now ? ' now' : '') }, el('div', { class: 'q' }, q, now ? [' ', el('span', { class: 'badge' }, 'Estado actual')] : null), el('div', { class: 'v' }, v), dl, sub ? el('div', { class: 's' }, sub) : null, def ? el('div', { class: 'def' }, def) : null);
  const panel = (title, right, ...body) => el('div', { class: 'panel' }, el('div', { class: 'ph' }, el('h3', null, title), right || null), ...body);
  const hb = (v, max, color, label) => el('div', { class: 'hb' }, el('div', { class: 't' }, el('i', { style: `width:${max ? Math.max(v ? 1.5 : 0, 100 * v / max) : 0}%;background:${color}` })), el('span', null, label != null ? label : nf(v)));
  const pill = (p) => { const [c, t] = p == null ? ['nd', 'sin meta'] : p >= 100 ? ['ok', 'Cumplido'] : p >= 70 ? ['mid', 'En avance'] : ['bad', 'Bajo meta']; return el('span', { class: 'pill ' + c }, t); };
  const linkK = (id, url) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', class: 'link' }, '#' + id + ' ↗');
  const verOp = (label, kind, key, extraQ) => el('button', { class: 'link act', onclick: () => openLeads(label, kind, key, extraQ) }, 'Ver oportunidades →');
  const periodTxt = () => A ? `${fd(A.period.from)} – ${fd(A.period.to)}` : '';

  function lineChart(rows, keys, colors, names) {
    const W = 760, H = 230, L = 40, R = 12, T = 12, B = 30, top = Math.max(1, ...rows.flatMap((r) => keys.map((k) => r[k] || 0)));
    const x = (i) => L + (rows.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (rows.length - 1)), y = (v) => T + (H - T - B) * (1 - v / top);
    const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Evolución del periodo' });
    for (let g = 0; g <= 4; g++) { const v = top * g / 4; s.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: 'currentColor', 'stroke-opacity': '.1' })); const t = sv('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': '10', fill: 'currentColor', 'fill-opacity': '.6' }); t.textContent = nf(v); s.append(t); }
    const step = Math.ceil(rows.length / 10);
    rows.forEach((r, i) => { if (i % step === 0 || i === rows.length - 1) { const t = sv('text', { x: x(i), y: H - 10, 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor', 'fill-opacity': '.6' }); t.textContent = r.label; s.append(t); } });
    keys.forEach((k, j) => {
      const p = sv('path', { d: rows.map((r, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r[k] || 0).toFixed(1)).join(''), fill: 'none', 'stroke-width': '2.2', 'stroke-linejoin': 'round' }); p.style.stroke = colors[j]; s.append(p);
      rows.forEach((r, i) => { const c = sv('circle', { cx: x(i), cy: y(r[k] || 0), r: rows.length > 40 ? 0 : 3 }); c.style.fill = colors[j]; const ti = sv('title'); ti.textContent = `${r.label} · ${names[j]}: ${nf(r[k])}`; c.append(ti); s.append(c); });
    });
    return el('div', { class: 'chart' }, s, el('div', { class: 'legend' }, ...names.map((n, j) => el('span', null, el('i', { style: 'background:' + colors[j] }), n))));
  }
  function regroup(rows, g) {
    if (!rows.length) return [];
    const src = A.series.granularity;
    const key = (d) => { if (g === src || g === 'day') return d; if (g === 'month') return d.slice(0, 7); const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toISOString().slice(0, 10); };
    const m = new Map();
    for (const r of rows) { const k = key(r[0]); const o = m.get(k) || [0, 0, 0]; o[0] += r[1]; o[1] += r[2]; o[2] += r[3]; m.set(k, o); }
    return [...m.entries()].sort().map(([k, v]) => ({ label: g === 'month' ? MES[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(2, 4) : fds(k), a: v[0], b: v[1], c: v[2] }));
  }

  // ---------- render
  function render() {
    if (!A) return;
    $('#period').replaceChildren(...[el('b', null, periodTxt()), ` · hora de Panamá · ${A.status ? 'datos B1 hasta ' + tz(A.status.data_until) : ''} · Kommo al ${tz(A.meta.kommo_extracted_at)} `,
      A.partial ? el('span', { class: 'badge' }, `Sin datos antes del ${fd(A.coverage_from)}: el periodo se muestra parcial`) : null].filter(Boolean));
    $('#foot').textContent = `Fuente: B1 (laura_ops, solo lectura) para KPI, gestión humana, etapas y ventas; Kommo API v4 (solo lectura) para categoría, tienda y tipo de compra. Corte B1: ${tz(V3 && V3.status && V3.status.last_ok)}.`;
    if (A.no_coverage) { document.querySelectorAll('.tab').forEach((s) => s.replaceChildren(el('div', { class: 'empty' }, `No existen datos suficientes para este periodo: la cobertura comienza el ${fd(A.coverage_from)}.`))); return; }
    ({ resumen, ventas, leads, equipo, gestion, config })[TAB]();
  }

  function resumen() {
    const T = A.totals, P = A.previous && A.previous.totals, X = V3 && V3.totals;
    const r1 = el('div', { class: 'grid g4' },
      card('Leads recibidos', nf(T.leads), `${nf(T.reassigned)} cambiaron de responsable`, delta(T.leads, P && P.leads), 'Leads únicos (ID de Kommo) creados en el periodo.'),
      card('Con gestión humana verificable', nf(T.managed), `${pc(T.coverage)} de los leads recibidos`, delta(T.coverage_in, P && P.coverage_in, true), 'Al menos un mensaje enviado por un asesor. No cuentan Laura, SalesBot ni tareas automáticas. La comparación mide ambos periodos a su fecha de cierre.'),
      card('Ventas confirmadas', X ? nf(X.sales_verified) : '—', X ? `${nf(X.sales_pending)} pendientes de conciliación · B1 cuenta ${nf(X.sales_b1)}` : 'Sin datos de ventas', null, 'Primera entrada a Venta ganada en el periodo, registrada por el responsable actual.'),
      card('Conversión de la cohorte', pc(T.conversion, 2), `${nf(T.won)} de ${nf(T.leads)} leads del periodo ya tienen venta`, delta(T.conversion_in, P && P.conversion_in, true), 'Ventas de los leads captados en el periodo ÷ leads captados. Los leads recientes aún pueden cerrar: no se mezclan ventas de leads antiguos. La comparación mide ambos periodos a su fecha de cierre.'));
    const goal = X && X.sales_goal, pg = goal ? ratio(X.sales_verified, goal) : null;
    const pend7 = V3 && V3.portfolio ? V3.portfolio.reduce((s, r) => s + (r.pending_7d || 0), 0) : null;
    const r2 = el('div', { class: 'grid g4 mt' },
      card('Avance frente a meta de ventas', pg == null ? '—' : pc(pg, 0), goal ? `${nf(X.sales_verified)} de ${nf(goal, 1)} ventas esperadas al corte (meta: 45 al mes por asesor)` : '', goal ? el('div', { class: 'bar2' }, el('i', { style: `width:${Math.min(100, pg || 0)}%` })) : null, 'Ritmo esperado = meta mensual prorrateada por días laborables transcurridos.'),
      card('Oportunidades que avanzaron', nf(T.advanced), `${pc(ratio(T.advanced, T.leads))} de los leads entró a Negociación, Visita o Compra en proceso`, delta(T.advanced, P && P.advanced), 'Etapas que B1 cuenta como KPI. Una visita programada no equivale a una visita realizada.'),
      card('Solicitudes que requieren atención', nf(pend7), 'El cliente escribió en los últimos 7 días y no hay respuesta humana posterior', null, 'Fotografía al último corte: no cambia con el filtro de fechas.', true),
      card('Tendencia de captación', P ? (T.leads >= P.leads ? '▲' : '▼') + ' ' + pc(Math.abs(ratio(T.leads - P.leads, P.leads)), 1) : '—', P ? `frente a ${fd(A.previous.from)} – ${fd(A.previous.to)}` : 'Sin periodo comparable con cobertura', null, 'Comparación con el periodo anterior de igual duración.'));
    const g = GRAN || A.series.granularity;
    const segs = el('div', { class: 'seg', role: 'group', 'aria-label': 'Granularidad' }, ...[['day', 'Día'], ['week', 'Semana'], ['month', 'Mes']].map(([k, n]) => el('button', { 'aria-pressed': String(g === k), onclick: () => { GRAN = k; render(); } }, n)));
    const rows = regroup(A.series.rows, g);
    const chart = panel('Evolución: leads recibidos → con primera gestión humana → ventas', segs, rows.length ? lineChart(rows, ['a', 'b', 'c'], [COL.a, COL.b, COL.ok], ['Leads recibidos', 'Primera gestión humana', 'Entradas a Venta ganada']) : el('div', { class: 'empty' }, 'Sin datos en el periodo'),
      el('p', { class: 'note' }, 'Cada serie se fecha en su propio evento (creación del lead, primer mensaje humano, entrada a Venta ganada). Las entradas a Venta ganada son el conteo técnico de B1, sin conciliar; las ventas confirmadas oficiales están en la tarjeta superior.'));
    put($('#t-resumen'), el('h2', null, 'Resumen ejecutivo'), el('p', { class: 'lead' }, '¿Qué está pasando con la captación, la atención y las ventas en el periodo seleccionado?'), r1, r2, el('div', { class: 'mt' }), chart, priorities());
  }

  function priorities() {
    const out = [], T = A.totals, team = (A.team || []).filter((t) => t.leads > 0 && t.advisor_id in nameMap());
    const covTeam = T.coverage;
    const low = team.filter((t) => t.leads >= Math.max(40, 0.1 * T.leads) && t.coverage != null && t.coverage <= covTeam - 15).sort((a, b) => a.coverage - b.coverage)[0];
    if (low) out.push([`${low.advisor}: alto volumen y baja cobertura humana`, `Recibió ${nf(low.leads)} leads en el periodo; ${nf(low.managed)} (${pc(low.coverage)}) tienen gestión humana, frente a ${pc(covTeam)} del equipo. Revisar carga asignada y seguimiento.`, ['Leads sin gestión humana · ' + low.advisor, 'open_no_human', low.advisor_id]]);
    const volNoSale = team.filter((t) => t.leads >= Math.max(100, 0.12 * T.leads) && t.won <= 1).sort((a, b) => b.leads - a.leads)[0];
    if (volNoSale && volNoSale !== low) out.push([`${volNoSale.advisor}: muchos leads, pocos cierres`, `${nf(volNoSale.leads)} leads recibidos, ${nf(volNoSale.managed)} gestionados, ${nf(volNoSale.advanced)} con avance y ${nf(volNoSale.won)} con venta. Categoría principal: ${(volNoSale.top_cats[0] || ['sin dato'])[0]}. No significa ${nf(volNoSale.leads)} ventas perdidas: revisar atención, avance y atribución.`, ['Oportunidades activas con avance · ' + volNoSale.advisor, 'open_advanced', volNoSale.advisor_id]]);
    const vis = (A.stage_reach.find((s) => s[0] === SC().visit) || [])[3];
    if (vis >= 5) out.push(['Visitas programadas sin resultado registrado', `${nf(vis)} leads del periodo entraron a Visita programada. Revisa cuáles siguen abiertos sin fecha de visita registrada: una visita programada no prueba que se realizó.`, ['Visitas programadas sin resultado', 'visit_no_result', null]]);
    const cats = A.demand.cat.filter((c) => c.name && c.leads >= 50), advRate = ratio(T.advanced, T.leads);
    const cl = cats.filter((c) => ratio(c.advanced, c.leads) < advRate / 2).sort((a, b) => b.leads - a.leads)[0];
    if (cl) out.push([`${cl.name}: demanda elevada y baja progresión`, `${nf(cl.leads)} solicitudes (${pc(ratio(cl.leads, T.leads))} del total); ${nf(cl.managed)} con gestión humana y ${nf(cl.advanced)} con avance comercial (${pc(ratio(cl.advanced, cl.leads))} frente a ${pc(advRate)} general).`, null, () => { setF('cat', cl.key); show('leads'); }]);
    const lq = A.typification.lost;
    if (lq.without_reason >= 3) { const w = lq.by_mover.filter((m) => m[3] > 0).map((m) => `${m[0]} (${m[3]})`).join(', '); out.push(['Ventas perdidas sin razón de pérdida', `${nf(lq.without_reason)} de ${nf(lq.total)} leads perdidos no tienen «Razón de pérdida». Movidos a Perdido por: ${w}.`, ['Perdidos sin razón de pérdida', 'lost_no_reason', null]]); }
    const box = panel('Prioridades comerciales', el('span', { class: 's', style: 'font-size:12px;color:var(--mut)' }, 'Solo se muestran hallazgos con datos suficientes'),
      out.length ? el('div', { class: 'prio' }, ...out.slice(0, 5).map(([t, p, lk, fn], i) => el('div', { class: 'pr' }, el('div', { class: 'n' }, i + 1), el('div', null, el('b', null, t), el('p', null, p)), lk ? verOp(lk[0], lk[1], lk[2]) : fn ? el('button', { class: 'link act', onclick: fn }, 'Analizar categoría →') : null)))
        : el('div', { class: 'empty' }, 'No hay hallazgos con datos suficientes para este periodo y filtros.'));
    box.classList.add('mt'); return box;
  }
  const SC = () => A.stage_codes;
  const nameMap = () => Object.fromEntries((V3 && V3.roster || []).map((r) => [r.advisor_id, r.advisor]));

  function ventas() {
    const X = V3 && V3.totals, T = A.totals;
    const fltNote = ['cat', 'ch', 'store', 'tipo'].some((k) => S[k] !== '') ? el('p', { class: 'note warn' }, 'Las ventas confirmadas, metas y KPI provienen de B1 y no se filtran por categoría, canal, tienda ni tipo; los bloques de cohorte sí aplican esos filtros.') : null;
    const cards = el('div', { class: 'grid g4' },
      card('Ventas confirmadas', X ? nf(X.sales_verified) : '—', X ? `Meta al corte: ${nf(X.sales_goal, 1)} · mensual del equipo: ${nf(X.sales_goal_monthly)}` : '', null, 'Actividad del periodo (fecha de la venta).'),
      card('Pendientes de conciliación', X ? nf(X.sales_pending) : '—', 'Re-entradas a Ganado o ventas registradas por otro usuario', null, 'No se suman a las confirmadas hasta conciliar. B1 no se modifica.'),
      card('Conteo técnico B1', X ? nf(X.sales_b1) : '—', (V3 && V3.notes || []).join(' ') || 'Confirmadas + pendientes = B1', null, 'Referencia técnica; puede contar dos veces un lead que re-entra a Ganado.'),
      card('Ventas de la cohorte', nf(T.won), `${pc(T.conversion, 2)} de ${nf(T.leads)} leads captados en el periodo`, delta(T.won, A.previous && A.previous.totals.won), 'Leads captados en el periodo que llegaron a Venta ganada, en cualquier fecha.'));
    const adv = (V3 && V3.advisors || []).slice().sort((a, b) => b.sales.verified - a.sales.verified);
    const mx = Math.max(1, ...adv.map((a) => Math.max(a.sales.verified, a.sales_goal || 0)));
    const byAdv = panel('Ventas confirmadas por asesor frente a ritmo esperado', null, adv.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Asesor'), el('th', { class: 'n' }, 'Confirmadas'), el('th', { class: 'n' }, 'Pendientes'), el('th', { class: 'n' }, 'Esperado al corte'), el('th', { class: 'hide-m' }, ''), el('th', null, 'Estado'))),
      el('tbody', null, ...adv.map((a) => el('tr', null, el('td', null, a.advisor), el('td', { class: 'n' }, nf(a.sales.verified)), el('td', { class: 'n' }, nf((a.sales.pending || []).length)), el('td', { class: 'n' }, nf(a.sales_goal, 1)), el('td', { class: 'hide-m', style: 'width:30%' }, hb(a.sales.verified, mx, COL.ok, pc(a.sales.pct_goal, 0))), el('td', null, pill(a.sales.pct_goal)))))))
      : el('div', { class: 'empty' }, 'Sin datos de ventas para el periodo.'), el('p', { class: 'note' }, 'La meta oficial es 45 ventas al mes por asesor; en periodos parciales se muestra el ritmo esperado al corte (meta prorrateada por días laborables).'));
    const ser = (V3 && V3.series) || [];
    const mon = new Map(); ser.forEach((s) => { const k = s.date.slice(0, 7); mon.set(k, (mon.get(k) || 0) + (s.sales_verified || 0)); });
    const groups = { credito: 'Crédito', contado: 'Contado', kpi: 'Avance comercial (KPI B1)', cpo: 'iPhone CPO', otro: 'Otras etapas', won: 'Resultado', lost: 'Resultado' };
    const sr = A.stage_reach, mxs = Math.max(1, ...sr.map((s) => s[3]));
    const reach = panel('Avances comerciales por tipo (cohorte del periodo)', null,
      el('p', { class: 'note', style: 'margin:0 0 10px' }, 'En Kommo estas etapas son caminos alternativos (crédito, contado, iPhone CPO, negociación), no pasos obligatorios de un embudo único. Por eso se muestran por tipo, sin tasas de paso entre etapas.'),
      ...Object.entries(sr.reduce((g, s) => { (g[groups[s[2]]] = g[groups[s[2]]] || []).push(s); return g; }, {})).map(([g, list]) => el('div', { style: 'margin-bottom:10px' }, el('div', { style: 'font-size:12px;font-weight:600;color:var(--mut);margin-bottom:4px' }, g),
        ...list.map((s) => el('div', { class: 'duo', style: 'grid-template-columns:190px 1fr' }, el('span', { class: 'nm' }, s[1]), hb(s[3], mxs, s[2] === 'won' ? COL.ok : s[2] === 'lost' ? COL.bad : s[2] === 'kpi' ? COL.c : COL.a, `${nf(s[3])} · ${pc(ratio(s[3], T.leads))}`))))),
      el('p', { class: 'note' }, `Base: ${nf(T.leads)} leads captados en el periodo. Un lead puede aparecer en varias etapas.`));
    const act = A.activity.stage_entries, snm = Object.fromEntries(A.dims.stages.map((s) => [String(s[0]), s[1]]));
    const actP = panel('Actividad del periodo (eventos con fecha dentro del periodo)', null, el('div', { class: 'kv' }, el('div', null, el('b', null, nf(A.activity.first_human)), el('span', null, 'Leads con primera gestión humana')),
      ...[SC().neg, SC().visit, SC().process, SC().won, SC().lost].map(String).map((k) => el('div', null, el('b', null, nf(act[k] || 0)), el('span', null, 'Entradas a ' + snm[k])))),
      el('p', { class: 'note' }, 'Incluye leads captados antes del periodo. Por eso no se divide entre los leads recibidos del periodo.'));
    const trend = panel('Tendencia mensual de ventas confirmadas', null, mon.size ? el('div', { class: 'kv' }, ...[...mon.entries()].map(([k, v]) => el('div', null, el('b', null, nf(v)), el('span', null, MES[Number(k.slice(5)) - 1] + ' ' + k.slice(0, 4))))) : el('div', { class: 'empty' }, 'Sin datos'));
    put($('#t-ventas'), el('h2', null, 'Ventas y conversión'), el('p', { class: 'lead' }, 'Resultados oficiales, metas y cómo avanzan comercialmente los leads captados.'), fltNote, cards, el('div', { class: 'mt' }), byAdv, el('div', { class: 'grid g2' }, reach, el('div', null, actP, trend)));
  }

  function leads() {
    const T = A.totals, Dm = A.demand, P = A.previous;
    const withCat = Dm.cat.filter((c) => c.name).reduce((s, c) => s + c.leads, 0), noCat = (Dm.cat.find((c) => !c.name) || { leads: 0 }).leads;
    const allCat = (Dm.cat_all || Dm.cat).filter((c) => c.name).reduce((s, c) => s + c.leads, 0);
    const X = V3 && V3.totals;
    const cap = el('div', { class: 'grid g4' },
      card('Leads únicos recibidos', nf(T.leads), null, delta(T.leads, P && P.totals.leads), 'Un lead = un ID de Kommo.'),
      card('Conversaciones generadas', X ? nf(X.conversations) : '—', X ? `${nf(X.client_messages)} mensajes de clientes` : '', null, 'Hilos de chat entrantes (no filtrados por categoría).'),
      card('Con categoría registrada', pc(ratio(withCat, withCat + noCat)), `${nf(noCat)} leads sin categoría`, null, 'Cobertura del dato «Categoría» en Kommo.'),
      card('Canal principal', (() => { const c = Dm.channel[0]; return c ? (CHN[c.name] || c.name) : '—'; })(), Dm.channel[0] ? pc(ratio(Dm.channel[0].leads, T.leads)) + ' de los leads' : '', null, 'Origen del primer mensaje entrante.'));
    const CAT = Dm.cat_all || Dm.cat, mxc = Math.max(1, ...CAT.map((c) => c.leads));
    const rank = panel('Demanda por categoría', el('span', { style: 'font-size:12px;color:var(--mut)' }, 'Selecciona una categoría para analizarla'),
      el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Categoría'), el('th', { class: 'n' }, 'Leads'), el('th', { class: 'n hide-m' }, 'Participación'), el('th', { class: 'n hide-m' }, 'Tendencia'), el('th', { class: 'n' }, 'Gestión humana'), el('th', { class: 'n' }, 'Avance'), el('th', { class: 'n' }, 'Ventas'), el('th', { class: 'n hide-m' }, 'Activos'))),
        el('tbody', null, ...CAT.map((c) => el('tr', { class: 'click' + (String(c.key) === S.cat ? ' sel' : ''), tabindex: '0', onclick: () => setF('cat', String(c.key) === S.cat ? '' : c.key), onkeydown: (e) => { if (e.key === 'Enter') setF('cat', c.key); } },
          el('td', null, c.name || el('i', null, 'Sin categoría registrada')), el('td', { class: 'n' }, hb(c.leads, mxc, c.name ? COL.a : 'var(--mut)')), el('td', { class: 'n hide-m' }, c.name ? pc(ratio(c.leads, allCat)) : '—'),
          el('td', { class: 'n hide-m' }, c.prev_leads == null || !S.cmp ? '—' : c.prev_leads ? ((c.leads >= c.prev_leads ? '▲ ' : '▼ ') + pc(Math.abs(ratio(c.leads - c.prev_leads, c.prev_leads)), 0)) : 'nuevo'),
          el('td', { class: 'n' }, pc(c.coverage, 0)), el('td', { class: 'n' }, nf(c.advanced)), el('td', { class: 'n' }, nf(c.won)), el('td', { class: 'n hide-m' }, nf(c.open))))))),
      el('p', { class: 'note' }, `Participación sobre ${nf(allCat)} leads con categoría. «Ventas» = leads de la categoría que llegaron a Venta ganada; la categoría es lo que el cliente solicitó, no necesariamente el producto vendido.`));
    let drill = null;
    if (S.cat !== '') {
      const c = Dm.cat.find((x) => String(x.key) === S.cat);
      if (c) {
        const mx = Math.max(1, ...c.by_advisor.map((x) => x[2]));
        drill = panel(`Análisis de ${c.name || 'leads sin categoría'}`, el('button', { class: 'link', onclick: () => setF('cat', '') }, 'Quitar filtro ×'),
          el('div', { class: 'kv' }, el('div', null, el('b', null, nf(c.leads)), el('span', null, 'Leads que solicitaron la categoría')), el('div', null, el('b', null, `${nf(c.managed)} · ${pc(c.coverage, 0)}`), el('span', null, 'Con gestión humana')),
            el('div', null, el('b', null, nf(c.advanced)), el('span', null, 'Avanzaron comercialmente')), el('div', null, el('b', null, nf(c.won)), el('span', null, 'Terminaron en venta')), el('div', null, el('b', null, nf(c.open)), el('span', null, 'Siguen activos'))),
          el('h3', { class: 'mt', style: 'margin-top:14px' }, 'Asesores que la atienden (responsable actual)'),
          ...c.by_advisor.map(([n, id, v]) => el('div', { class: 'duo', style: 'grid-template-columns:170px 1fr' }, el('button', { class: 'link nm', style: 'text-align:left', onclick: () => profile(id, n) }, n), hb(v, mx, COL.b, `${nf(v)} · ${pc(ratio(v, c.leads), 0)}`))),
          el('div', { style: 'display:flex;gap:16px;flex-wrap:wrap;margin-top:10px' }, verOp('Activos sin gestión humana · ' + (c.name || 'sin categoría'), 'open_no_human', null), el('button', { class: 'link', onclick: () => openLeads('Oportunidades con avance · ' + (c.name || ''), 'open_advanced', null) }, 'Ver oportunidades con avance →')));
      }
    }
    const dist = (title, list, nameF, k) => { const mx = Math.max(1, ...list.map((x) => x.leads)); return panel(title, null, ...list.map((x) => el('div', { class: 'duo', style: 'grid-template-columns:150px 1fr' }, x.name != null ? el('button', { class: 'link nm', style: 'text-align:left', onclick: () => setF(k, x.key) }, nameF(x.name)) : el('span', { class: 'nm' }, el('i', null, 'Sin dato')), hb(x.leads, mx, x.name != null ? COL.a : 'var(--mut)', `${nf(x.leads)} · ${pc(ratio(x.leads, T.leads), 0)}`)))); };
    const tq = A.typification, af = tq.automation_fields;
    const auto = (k) => af[k].with + af[k].without ? pc(ratio(af[k].with, af[k].with + af[k].without), 0) : '—';
    const typ = panel('Calidad de tipificación', null,
      el('div', { class: 'kv' }, el('div', null, el('b', null, auto('cat')), el('span', null, `Con categoría (${nf(af.cat.without)} sin dato)`)), el('div', null, el('b', null, auto('store')), el('span', null, `Con tienda (${nf(af.store.without)} sin dato)`)), el('div', null, el('b', null, auto('tipo')), el('span', null, `Con tipo de compra (${nf(af.tipo.without)} sin dato)`)),
        el('div', null, el('b', null, tq.lost.total ? pc(ratio(tq.lost.total - tq.lost.without_reason, tq.lost.total), 0) : '—'), el('span', null, `Perdidos con razón de pérdida (${nf(tq.lost.without_reason)} sin razón)`)), el('div', null, el('b', null, tq.won.total ? pc(ratio(tq.won.complete, tq.won.total), 0) : '—'), el('span', null, 'Ventas con datos de cierre completos'))),
      el('p', { class: 'note' }, 'Quién completa cada campo (verificado en el historial de eventos de Kommo, 14 días): categoría, tienda y tipo de compra los registra casi siempre la automatización (Laura/SalesBot, >97 % de las ediciones). Su ausencia indica que el dato no se capturó en la conversación, no una omisión del asesor. La razón de pérdida y los datos de cierre sí los completa la persona que mueve el lead.'),
      el('h3', { style: 'margin-top:14px' }, 'Perdidos sin razón de pérdida, por quién movió el lead a Perdido'),
      tq.lost.by_mover.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Movido a Perdido por'), el('th', { class: 'n' }, 'Perdidos'), el('th', { class: 'n' }, 'Sin razón'))), el('tbody', null, ...tq.lost.by_mover.map((m) => el('tr', null, el('td', null, m[0]), el('td', { class: 'n' }, nf(m[2])), el('td', { class: 'n' }, m[3] ? el('b', { style: 'color:var(--bad)' }, nf(m[3])) : '0')))))) : el('div', { class: 'empty' }, 'Sin leads perdidos en la cohorte.'),
      tq.lost.without_reason ? verOp('Perdidos sin razón de pérdida', 'lost_no_reason', null) : null,
      el('h3', { style: 'margin-top:14px' }, 'Datos no capturados por responsable actual'),
      el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Responsable actual'), el('th', { class: 'n' }, 'Leads'), el('th', { class: 'n' }, 'Sin categoría'), el('th', { class: 'n' }, 'Sin tienda'), el('th', { class: 'n' }, 'Sin tipo'))),
        el('tbody', null, ...tq.by_advisor.map((a) => el('tr', null, el('td', null, a.advisor), el('td', { class: 'n' }, nf(a.leads)), el('td', { class: 'n' }, `${nf(a.cat_missing)} · ${pc(ratio(a.cat_missing, a.leads), 0)}`), el('td', { class: 'n' }, nf(a.store_missing)), el('td', { class: 'n' }, nf(a.tipo_missing))))))),
      el('p', { class: 'note' }, 'Se muestra por responsable actual para ubicar las oportunidades a completar; no afirma que esa persona omitió el campo.'));
    put($('#t-leads'), el('h2', null, 'Leads y demanda'), el('p', { class: 'lead' }, 'Qué buscan los clientes, por dónde llegan y qué tan completa está la información comercial.'), cap, el('div', { class: 'mt' }), rank, drill,
      el('div', { class: 'grid g3' }, dist('Canal de entrada', Dm.channel, (n) => CHN[n] || n, 'ch'), dist('Tienda de preferencia', Dm.store, (n) => n, 'store'), dist('Tipo de compra', Dm.tipo, (n) => n, 'tipo')), typ);
  }

  function equipo() {
    const v3a = Object.fromEntries((V3 && V3.advisors || []).map((a) => [a.advisor_id, a])), nm = nameMap();
    const rows = (A.team || []).filter((t) => t.leads > 0 || (t.advisor_id in nm && v3a[t.advisor_id])).map((t) => { const x = v3a[t.advisor_id]; return Object.assign({}, t, { roster: t.advisor_id in nm, sales_ok: x ? x.sales.verified : null, sales_goal: x ? x.sales_goal : null, pct_goal: x ? x.sales.pct_goal : null, index: x ? x.index_avg : null, adv_rate: ratio(t.advanced, t.leads) }); });
    const [sk, sd] = SORT; rows.sort((a, b) => sd * (((a[sk] ?? -1) > (b[sk] ?? -1)) ? 1 : ((a[sk] ?? -1) < (b[sk] ?? -1)) ? -1 : 0));
    const mL = Math.max(1, ...rows.map((r) => r.leads)), mS = Math.max(1, ...rows.map((r) => Math.max(r.sales_ok || 0, r.won)));
    const duo = panel('Leads recibidos frente a ventas por asesor', el('span', { style: 'font-size:12px;color:var(--mut)' }, 'Cada gráfico usa su propia escala; mismo orden de asesores'),
      el('div', { class: 'duo' }, el('span', { class: 'h' }, 'Asesor'), el('span', { class: 'h' }, `Leads recibidos (escala 0–${nf(mL)})`), el('span', { class: 'h' }, `Ventas confirmadas del periodo (escala 0–${nf(mS)})`),
        ...rows.flatMap((r) => [el('button', { class: 'link nm', style: 'text-align:left', onclick: () => profile(r.advisor_id, r.advisor) }, r.advisor), hb(r.leads, mL, COL.a, `${nf(r.leads)} · ${pc(r.coverage, 0)} gest.`), hb(r.sales_ok || 0, mS, COL.ok, r.sales_ok == null ? '—' : `${nf(r.sales_ok)}`)])),
      el('p', { class: 'note' }, 'Los leads (flujo de captación) y las ventas (resultado) no son una tasa: 400 leads y 1 venta no significa 399 ventas perdidas. Para comparar efectividad usa la cobertura humana, el avance y la conversión de la cohorte.'));
    const th = (k, n, cls) => el('th', { class: 's ' + (cls || 'n'), 'aria-sort': SORT[0] === k ? (SORT[1] > 0 ? 'ascending' : 'descending') : null, onclick: () => { SORT = [k, SORT[0] === k ? -SORT[1] : -1]; equipo(); } }, n + (SORT[0] === k ? (SORT[1] > 0 ? ' ▲' : ' ▼') : ''));
    const tbl = panel('Comparación del equipo', el('span', { style: 'font-size:12px;color:var(--mut)' }, 'Ordena por cualquier columna · toca un asesor para ver su perfil'),
      el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, th('advisor', 'Asesor', 'l'), th('leads', 'Leads'), th('managed', 'Gestionados'), th('coverage', 'Cobertura'), th('advanced', 'Avances'), th('won', 'Ventas cohorte'), th('conversion', 'Conversión'), th('sales_ok', 'Ventas confirmadas'), th('pct_goal', 'Cumplimiento meta'), th('index', 'Índice /100'))),
        el('tbody', null, ...rows.map((r) => el('tr', { class: 'click', tabindex: '0', onclick: () => profile(r.advisor_id, r.advisor), onkeydown: (e) => { if (e.key === 'Enter') profile(r.advisor_id, r.advisor); } },
          el('td', null, r.advisor, r.roster ? null : el('span', { class: 'pill nd', style: 'margin-left:6px' }, 'fuera del roster')), el('td', { class: 'n' }, nf(r.leads)), el('td', { class: 'n' }, nf(r.managed)), el('td', { class: 'n' }, pc(r.coverage, 0)), el('td', { class: 'n' }, `${nf(r.advanced)}`),
          el('td', { class: 'n' }, nf(r.won)), el('td', { class: 'n' }, pc(r.conversion, 2)), el('td', { class: 'n' }, nf(r.sales_ok)), el('td', { class: 'n' }, r.pct_goal == null ? '—' : el('span', null, pc(r.pct_goal, 0), ' ', pill(r.pct_goal))), el('td', { class: 'n' }, nf(r.index, 1))))))),
      el('p', { class: 'note' }, 'Leads, gestión, avances, ventas de cohorte y conversión: leads captados en el periodo por responsable actual (filtros de categoría/canal aplican). Ventas confirmadas, cumplimiento e Índice de Ejecución Comercial: B1, periodo por fecha del evento. Conversión = ventas de la cohorte ÷ leads de la cohorte. Cada asesor se identifica por su ID de Kommo, incluidos los usuarios históricos.'));
    put($('#t-equipo'), el('h2', null, 'Equipo comercial'), el('p', { class: 'lead' }, 'Volumen, atención, avance y resultado de cada asesor con definiciones comparables.'), duo, tbl, kpiPanel());
  }
  function kpiPanel() {
    const G = V3 && V3.goals; if (!G) return null;
    return panel('Metas oficiales vigentes', ME && ME.role === 'admin' ? el('button', { class: 'link', onclick: () => show('config') }, 'Configuración → Metas comerciales') : null,
      el('div', { class: 'kv' }, ...G.kpis.map((k) => el('div', null, el('b', null, nf(k.daily)), el('span', null, k.name + ' por día'))), el('div', null, el('b', null, nf(G.monthly_sales)), el('span', null, 'Ventas al mes por asesor'))),
      el('p', { class: 'note' }, 'El Índice de Ejecución Comercial /100 lo calcula B1. Las metas de un periodo suman solo los días laborables (lunes a sábado, sin feriados) en que el asesor estuvo activo.'));
  }

  // ---------- perfil del asesor (sin perder filtros)
  async function profile(id, name) {
    openDrawer('Perfil comercial · ' + name, el('div', { class: 'skel' }));
    const r = await api('api/v4/analysis?' + qs({ advisor: id }));
    const x = (V3 && V3.advisors || []).find((a) => a.advisor_id === id);
    if (r.status !== 200) return openDrawer('Perfil comercial · ' + name, el('div', { class: 'empty' }, 'Sin datos para este asesor.'));
    const P = r.body, T = P.totals, pr = (P.previous || {}).totals;
    const kpis = x ? Object.entries(x.kpis).map(([k, v]) => el('div', { class: 'sentence' }, v.real == null ? `${v.name}: sin dato en B1.` : el('span', null, `${v.name}: ${name.split(' ')[0]} registró `, el('b', null, nf(v.real)), ' de ', el('b', null, nf(v.goal, 1)), ' previstos en el periodo ', el('span', { style: 'color:var(--mut)' }, `(faltan ${nf(v.gap, 1)}) `), pill(v.pct)))) : [el('div', { class: 'empty' }, 'Sin KPI de B1 para este asesor en el periodo.')];
    const cat = P.demand.cat.filter((c) => c.name).slice(0, 6), mx = Math.max(1, ...cat.map((c) => c.leads));
    const reach = (sid) => (P.stage_reach.find((s) => s[0] === sid) || [])[3] || 0;
    openDrawer('Perfil comercial · ' + name, el('div', null,
      el('p', { class: 'lead' }, `${periodTxt()} · filtros vigentes aplicados`),
      el('div', { class: 'kv' }, el('div', null, el('b', null, nf(T.leads)), el('span', null, 'Leads recibidos')), el('div', null, el('b', null, `${nf(T.managed)} · ${pc(T.coverage, 0)}`), el('span', null, 'Con gestión humana')),
        el('div', null, el('b', null, nf(reach(SC().neg))), el('span', null, 'En negociación')), el('div', null, el('b', null, nf(reach(SC().visit))), el('span', null, 'Visitas programadas')), el('div', null, el('b', null, nf(reach(SC().process))), el('span', null, 'Procesos de compra')),
        el('div', null, el('b', null, x ? nf(x.sales.verified) : '—'), el('span', null, 'Ventas confirmadas del periodo')), el('div', null, el('b', null, nf(T.won)), el('span', null, 'Ventas de su cohorte')), el('div', null, el('b', null, nf(T.reassigned)), el('span', null, 'Leads reasignados a su cartera'))),
      pr ? el('p', { class: 'note' }, `Periodo anterior: ${nf(pr.leads)} leads, ${pc(pr.coverage, 0)} con gestión humana, ${nf(pr.won)} ventas de cohorte.`) : null,
      panel('Los siete KPI oficiales', null, ...kpis, x ? el('p', { class: 'note' }, `Índice de Ejecución Comercial promedio: ${nf(x.index_avg, 1)}/100 · ${x.workdays} días laborables en el periodo.`) : null),
      panel('Categorías que atiende', null, cat.length ? cat.map((c) => el('div', { class: 'duo', style: 'grid-template-columns:150px 1fr' }, el('span', { class: 'nm' }, c.name), hb(c.leads, mx, COL.b, `${nf(c.leads)} · ${nf(c.won)} venta(s)`))) : el('div', { class: 'empty' }, 'Sin categorías registradas')),
      panel('Canal y tienda', null, el('div', { class: 'kv' }, ...P.demand.channel.slice(0, 3).map((c) => el('div', null, el('b', null, nf(c.leads)), el('span', null, CHN[c.name] || c.name))), ...P.demand.store.filter((s) => s.name).slice(0, 3).map((s) => el('div', null, el('b', null, nf(s.leads)), el('span', null, s.name))))),
      panel('Acciones pendientes verificables', null, el('div', { style: 'display:grid;gap:8px' },
        el('button', { class: 'link', style: 'text-align:left', onclick: () => openLeads('Activos sin gestión humana · ' + name, 'open_no_human', id) }, 'Leads activos sin ningún mensaje humano →'),
        el('button', { class: 'link', style: 'text-align:left', onclick: () => openLeads('Oportunidades con avance abiertas · ' + name, 'open_advanced', id) }, 'Oportunidades en negociación, visita o proceso abiertas →'),
        el('button', { class: 'link', style: 'text-align:left', onclick: () => openLeads('Ventas de la cohorte · ' + name, 'won', id) }, 'Ventas de su cohorte →')),
        el('p', { class: 'note' }, 'Tareas y visitas de Kommo aún no se integran: se validarán en la fase P2 antes de publicarse como métricas.')),
      el('button', { class: 'ghost', onclick: () => { setF('adv', id); closeDrawer(); } }, 'Filtrar todo el tablero por ' + name)));
  }
  async function openLeads(title, kind, key, extraQ) {
    openDrawer(title, el('div', { class: 'skel' }));
    const r = await api('api/v4/leads?' + qs(Object.assign({ kind, key, limit: 100 }, extraQ || {})));
    if (r.status !== 200) return openDrawer(title, el('div', { class: 'empty' }, 'No se pudo cargar la lista.'));
    const L = r.body;
    openDrawer(title, el('div', null, el('p', { class: 'lead' }, `${nf(L.total)} oportunidades en ${periodTxt()} (se muestran ${nf(L.shown)}, más recientes primero). Abren la ficha en Kommo con tu usuario.`),
      L.rows.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), el('th', null, 'Creado'), el('th', null, 'Responsable'), el('th', null, 'Etapa actual'), el('th', null, 'Categoría'), el('th', null, 'Gestión humana'))),
        el('tbody', null, ...L.rows.map((x) => el('tr', null, el('td', null, linkK(x.lead_id, x.kommo_url)), el('td', null, fd(x.created)), el('td', null, x.advisor), el('td', null, x.stage), el('td', null, x.category || '—'), el('td', null, x.human ? 'Sí' : el('span', { style: 'color:var(--bad)' }, 'No'))))))) : el('div', { class: 'empty' }, 'No hay oportunidades con ese criterio.')));
  }
  function openDrawer(t, body) { $('#dwT').textContent = t; $('#dwB').replaceChildren(body); $('#drawer').classList.remove('hidden'); $('#dwX').focus(); }
  function closeDrawer() { $('#drawer').classList.add('hidden'); }
  $('#dwX').addEventListener('click', closeDrawer); $('#drawer').addEventListener('click', (e) => { if (e.target.id === 'drawer') closeDrawer(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  // ---------- gestión y seguimiento
  function gestion() {
    const I = (DATA && DATA.incidents) || [], AU = (DATA && DATA.audit_cases) || [], a = A.period.from, b = A.period.to;
    const inP = I.filter((i) => i.first_pending && i.first_pending.slice(0, 10) >= a && i.first_pending.slice(0, 10) <= b && (!S.adv || String(i.advisor_id) === S.adv));
    const bySev = inP.reduce((m, i) => (m[i.severity] = (m[i.severity] || 0) + 1, m), {});
    const A1 = panel('A · Incidencias detectadas en el periodo', el('span', { style: 'font-size:12px;color:var(--mut)' }, 'Obedece al filtro de fechas · fecha = primera detección'),
      el('div', { class: 'kv' }, el('div', null, el('b', null, nf(inP.length)), el('span', null, 'Detectadas en el periodo')), ...['ALTA', 'MEDIA', 'PERDIDA', 'OTRA'].filter((k) => bySev[k]).map((k) => el('div', null, el('b', null, nf(bySev[k])), el('span', null, 'Prioridad ' + k.toLowerCase())))),
      el('p', { class: 'note' }, 'Son alertas de la detección automática en estado «En revisión». Laura no genera incumplimientos confirmados: la confirmación requiere evidencia verificada caso por caso. Detección disponible para los últimos 15 días de conversación.'),
      inP.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), el('th', null, 'Detectada'), el('th', null, 'Asesor'), el('th', null, 'Etapa'), el('th', null, 'Prioridad'), el('th', null, 'Estado'))),
        el('tbody', null, ...inP.slice(0, 40).map((i) => el('tr', null, el('td', null, linkK(i.lead_id, i.kommo_url)), el('td', null, tz(i.first_pending)), el('td', null, i.advisor || 'Sin asesor identificado'), el('td', null, i.stage || '—'), el('td', null, i.severity), el('td', null, i.review_status === 'CONFIRMADO' ? el('span', { class: 'pill bad' }, 'Confirmado') : el('span', { class: 'pill nd' }, 'En revisión'))))))) : el('div', { class: 'empty' }, 'Sin incidencias detectadas en el periodo (o fuera de la ventana de detección).'));
    const pf = (V3 && V3.portfolio) || [];
    const B1 = panel('B · Pendientes al último corte', el('span', { class: 'badge' }, `Estado actual · corte ${tz(V3 && V3.status && V3.status.last_ok)}`),
      el('p', { class: 'note warn', style: 'margin:0 0 10px' }, 'Fotografía del momento actual. No corresponde a las fechas filtradas: si eliges un periodo histórico, estos números siguen siendo los de hoy.'),
      pf.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Asesor'), el('th', { class: 'n' }, 'Escribió ≤7 días sin respuesta'), el('th', { class: 'n' }, '≤30 días sin respuesta'), el('th', { class: 'n' }, 'En negociación'), el('th', { class: 'n' }, 'En visita'), el('th', { class: 'n' }, 'En proceso'))),
        el('tbody', null, ...pf.map((r) => el('tr', null, el('td', null, r.advisor), el('td', { class: 'n' }, nf(r.pending_7d)), el('td', { class: 'n' }, nf(r.pending_30d)), el('td', { class: 'n' }, nf(r.in_negociacion)), el('td', { class: 'n' }, nf(r.in_visita)), el('td', { class: 'n' }, nf(r.in_proceso))))))) : el('div', { class: 'empty' }, 'Sin datos de cartera'),
      el('p', { class: 'note' }, 'Solicitudes activas = el cliente escribió y no hay mensaje humano posterior. No son oportunidades perdidas.'));
    const evDate = (c) => c.event_date ? [c.event_date, c.event_note || 'verificado en auditoría'] : c.first_pending ? [c.first_pending.slice(0, 10), 'primera detección automática'] : [null, 'pendiente de verificar'];
    const state = (c) => c.deleted ? ['nd', 'Lead eliminado en Kommo'] : c.human_reply_after_audit ? ['ok', 'Resuelto: respondido por asesor ' + tz(c.human_reply_after_audit)] : c.open_hours != null ? ['bad', `Abierto: sin respuesta humana (${nf(c.open_hours, 0)} h)`] : ['nd', 'Estado pendiente de verificar'];
    const dimOf = (c) => AUDDIM === 'audit' ? c.audit_date : evDate(c)[0];
    const inper = (c) => { const d = dimOf(c); return d ? (d >= a && d <= b) : null; };
    const seg = el('div', { class: 'seg' }, el('button', { 'aria-pressed': String(AUDDIM === 'audit'), onclick: () => { AUDDIM = 'audit'; gestion(); } }, 'Fecha de auditoría'), el('button', { 'aria-pressed': String(AUDDIM === 'event'), onclick: () => { AUDDIM = 'event'; gestion(); } }, 'Fecha del evento'));
    const nIn = AU.filter((c) => inper(c)).length;
    const C1 = panel('C · Registro histórico de casos confirmados por auditoría', seg,
      el('p', { class: 'note', style: 'margin:0 0 10px' }, `Siempre visibles, sin inflar los indicadores del periodo. Usando la ${AUDDIM === 'audit' ? 'fecha de auditoría' : 'fecha del evento'}: ${nf(nIn)} de ${nf(AU.length)} caen en el periodo seleccionado. La fecha de auditoría no es la fecha en que ocurrió la incidencia.`),
      AU.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), el('th', null, 'Clasificación'), el('th', null, 'Asesor al evento'), el('th', null, 'Responsable actual'), el('th', null, 'Fecha del evento'), el('th', null, 'Fecha de auditoría'), el('th', null, 'Estado verificado más reciente'), el('th', null, '¿En el periodo?'))),
        el('tbody', null, ...AU.map((c) => { const [ed, en] = evDate(c), [sc, st] = state(c), ip = inper(c); return el('tr', null, el('td', null, linkK(c.lead_id, c.kommo_url)), el('td', null, c.classification), el('td', null, c.advisor_at_event || el('span', { style: 'color:var(--mut)' }, 'pendiente de verificar')), el('td', null, c.advisor || '—', c.advisor_at_event && c.advisor && c.advisor !== c.advisor_at_event ? el('span', { class: 'pill mid', style: 'margin-left:6px' }, 'cambió') : null), el('td', null, ed ? fd(ed) : '—', el('div', { style: 'font-size:11.5px;color:var(--mut)' }, en)), el('td', null, fd(c.audit_date)), el('td', null, el('span', { class: 'pill ' + sc }, st)), el('td', null, ip == null ? '—' : ip ? 'Sí' : 'No')); })))) : el('div', { class: 'empty' }, 'Sin casos confirmados.'));
    const vis = (A.stage_reach.find((s) => s[0] === SC().visit) || [])[3] || 0;
    const D1 = panel('Tareas y visitas', null, el('div', { class: 'kv' }, el('div', null, el('b', null, nf(vis)), el('span', null, 'Leads del periodo que entraron a Visita programada'))),
      el('button', { class: 'link', onclick: () => openLeads('Visitas programadas sin resultado documentado', 'visit_no_result', null) }, 'Ver visitas abiertas sin fecha de visita registrada →'),
      el('p', { class: 'note' }, 'Una visita programada no equivale a una visita realizada. Las tareas de Kommo (abiertas, vencidas, completadas, creadas por automatización o por asesores) se integrarán en modo lectura en la fase P2, tras validar eventos, responsables y cobertura; hasta entonces no se publican como métricas oficiales.'));
    put($('#t-gestion'), el('h2', null, 'Gestión y seguimiento'), el('p', { class: 'lead' }, 'Qué se detectó en el periodo, qué está pendiente hoy y qué casos se confirmaron con evidencia.'), A1, B1, C1, D1);
  }

  // ---------- configuración → metas (solo administrador)
  async function config() {
    const box = $('#t-config');
    const back = el('button', { class: 'ghost', onclick: () => show(LAST) }, '← Volver al tablero');
    if (!ME || ME.role !== 'admin') { box.replaceChildren(back, el('div', { class: 'empty mt' }, 'Solo el administrador puede editar las metas.')); return; }
    box.replaceChildren(back, el('div', { class: 'skel mt' }));
    const r = await api('api/goals'); const g = r.body || {}; const vs = g.versions || [];
    const KP = (V3 && V3.goals && V3.goals.kpis) || [];
    const names = Object.fromEntries(KP.map((k) => [k.kpi, k.name])); names.monthly_sales = 'Ventas al mes';
    const roster = (V3 && V3.roster) || [];
    const f = { kpi: el('select', null, ...[...KP.map((k) => [k.kpi, k.name]), ['monthly_sales', 'Meta mensual de ventas']].map(([k, n]) => el('option', { value: k }, n))), val: el('input', { type: 'number', min: '0', step: '1', required: true }),
      scope: el('select', null, el('option', { value: 'global' }, 'Todo el equipo'), ...roster.map((a) => el('option', { value: 'advisor:' + a.advisor_id }, a.advisor))), from: el('input', { type: 'date', required: true }), reason: el('input', { placeholder: 'Motivo del cambio', required: true }) };
    const out = el('div');
    const body = () => { const k = f.kpi.value, o = { kpi: k, effective_from: f.from.value, reason: f.reason.value }; o[k === 'monthly_sales' ? 'monthly' : 'daily'] = Number(f.val.value); const s = f.scope.value; if (s === 'global') o.scope = 'global'; else { o.scope = 'advisor'; o.advisor_id = Number(s.split(':')[1]); } return o; };
    const prev = el('button', { class: 'ghost', onclick: async () => { const p = await api('api/goals/preview', { method: 'POST', body: JSON.stringify(body()) }); out.replaceChildren(p.status === 200 ? el('div', { class: 'note' }, el('b', null, 'Vista previa del impacto: '), JSON.stringify(p.body.impact || {}).replace(/[{}"]/g, ' ').slice(0, 600), el('div', { class: 'mt' }, el('button', { onclick: async () => { const s = await api('api/goals', { method: 'POST', body: JSON.stringify(Object.assign(body(), { confirm: true })) }); out.replaceChildren(el('p', { class: 'note' }, s.status === 201 ? 'Meta guardada como nueva versión. El historial no se borra.' : 'No se guardó: ' + ((s.body && s.body.error) || s.status))); if (s.status === 201) config(); } }, 'Confirmar y guardar'))) : el('p', { class: 'note warn' }, 'No válido: ' + ((p.body && p.body.error) || p.status))); } }, 'Ver impacto');
    box.replaceChildren(back, el('h2', { class: 'mt' }, 'Configuración → Metas comerciales'), el('p', { class: 'lead' }, 'Cada cambio crea una versión nueva con vigencia; los meses cerrados no se alteran. B1 sigue siendo la fuente oficial del Índice /100: si una meta difiere de la oficial se registra como propuesta para B1 y Telegram, sin crear metas paralelas silenciosas.'),
      panel('Metas vigentes', null, el('div', { class: 'kv' }, ...KP.map((k) => el('div', null, el('b', null, nf(k.daily)), el('span', null, k.name + ' / día'))), el('div', null, el('b', null, nf(V3 && V3.goals && V3.goals.monthly_sales)), el('span', null, 'Ventas al mes por asesor')))),
      panel('Nuevo cambio', null, el('div', { class: 'sec', style: 'display:flex' }, el('label', null, 'Indicador', f.kpi), el('label', null, 'Valor', f.val), el('label', null, 'Alcance', f.scope), el('label', null, 'Vigente desde', f.from), el('label', { style: 'flex:1;min-width:200px' }, 'Motivo', f.reason), prev), out),
      panel('Historial de cambios', null, el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Versión'), el('th', null, 'Indicador'), el('th', { class: 'n' }, 'Valor'), el('th', null, 'Alcance'), el('th', null, 'Vigente desde'), el('th', null, 'Creado por'), el('th', null, 'Motivo'))),
        el('tbody', null, ...vs.slice().reverse().map((v) => el('tr', null, el('td', null, v.id), el('td', null, names[v.kpi] || v.kpi), el('td', { class: 'n' }, nf(v.daily != null ? v.daily : v.monthly)), el('td', null, v.scope === 'global' ? 'Equipo' : (roster.find((a) => a.advisor_id === v.advisor_id) || {}).advisor || v.scope), el('td', null, fd(v.effective_from)), el('td', null, v.created_by), el('td', null, v.reason))))))),
      back.cloneNode(true));
    box.lastChild.addEventListener('click', () => show(LAST));
  }

  boot();
})();
