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
  let SL = null, PR = null, GX = {}, SSORT = ['date', 'desc'], S = Object.assign({}, DEF), TAB = 'resumen', LAST = 'resumen', ME = null, A = null, V3 = null, DATA = null, GRAN = null, SORT = ['leads', -1], AUDDIM = 'audit';
  const COL = { a: 'var(--acc)', b: 'var(--c2)', c: 'var(--c3)', ok: 'var(--ok)', bad: 'var(--bad)' };
  const CHN = { waba: 'WhatsApp', instagram_business: 'Instagram', facebook: 'Facebook', tiktok_kommo: 'TikTok', sin_canal: 'Sin mensaje entrante' };

  // ---------- sesión
  async function boot() {
    const r = await api('api/me');
    if (r.status !== 200) { $('#login').classList.remove('hidden'); $('#app').classList.add('hidden'); return; }
    ME = r.body; $('#login').classList.add('hidden'); $('#app').classList.remove('hidden'); $('#who').textContent = ME.user;
    $('#cfgMenu').classList.toggle('hidden', ME.role !== 'admin');
    try { const s = JSON.parse(ss.get('b4s') || 'null'); if (s) S = Object.assign(S, s); const t = ss.get('b4t'); if (t && t !== 'config') TAB = t; } catch (e) { /* */ }
    const h = (location.hash || '').slice(1);   // acceso desde el Inicio V5: v4.html#ventas|leads|equipo|gestion|config
    if (['ventas', 'leads', 'equipo', 'gestion'].includes(h)) TAB = h; else if (h === 'config' && ME.role === 'admin') TAB = 'config';
    if (TAB === 'resumen' && !document.querySelector('#tabs [data-t="resumen"]')) TAB = 'ventas';
    if (!document.querySelector('#tabs [data-t="resumen"]')) LAST = TAB === 'config' ? 'ventas' : TAB;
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
  $('#tabs').addEventListener('click', (e) => {
    if (e.target.closest('button[data-home]')) { const ok = ['hoy', '7d', 'mes', 'mes_anterior', 'anio']; location.href = './#inicio?p=' + (ok.includes(S.preset) ? S.preset : 'mes') + (S.adv ? '&a=' + S.adv : ''); return; }
    const b = e.target.closest('button[data-t]'); if (b) show(b.dataset.t);
  });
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
    const [a, b, c, d, e] = await Promise.all([api('api/v4/analysis?' + qs()), api('api/v3/summary?' + qs3()), DATA ? Promise.resolve({ status: 200, body: DATA }) : api('api/data'),
      api('api/v4/sales?' + qs({ size: 1 })), PR ? Promise.resolve({ status: 200, body: PR }) : api('api/v4/priorities')]);
    if (a.status === 401 || b.status === 401) return boot();
    A = a.status === 200 ? a.body : null; V3 = b.status === 200 ? b.body : null; if (c.status === 200) DATA = c.body;
    SL = d.status === 200 ? d.body : null; PR = e.status === 200 ? e.body : null; GX = {};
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

  // ---------- frescura por fuente
  function fresh() {
    const F = A.freshness; if (!F) return el('span', null, `Datos actualizados hasta ${tz(A.status && A.status.data_until)}`);
    const k = F.kommo || {};
    const kt = k.last_ok ? `Kommo ${tz(k.last_ok)} (${k.automatic ? 'automático' : 'carga manual'})` : 'Kommo sin sincronizar';
    return el('span', null, `Datos actualizados hasta: corte ${tz(F.cut_at)} · actividad ${tz(F.b1_events_until)} · `, k.stale ? el('span', { class: 'badge', title: 'Categoría, tienda, tipo de compra, razones de pérdida y fechas de visita no están al día' }, kt + ' · vencido') : kt);
  }
  const kStale = () => !!(A && A.freshness && A.freshness.kommo && A.freshness.kommo.stale);

  // ---------- render
  function render() {
    if (!A) return;
    $('#period').replaceChildren(...[el('b', null, periodTxt()), ' · hora de Panamá · ', fresh(),
      A.partial ? el('span', { class: 'badge' }, `Sin datos antes del ${fd(A.coverage_from)}: el periodo se muestra parcial`) : null].filter(Boolean));
    $('#foot').textContent = `Fuentes (solo lectura): sistema oficial de indicadores comerciales para KPI, gestión humana, etapas y ventas; Kommo para categoría, tienda, tipo de compra, producto vendido, razones de pérdida y fechas de visita. Último corte: ${tz(V3 && V3.status && V3.status.last_ok)}.`;
    if (A.no_coverage) { document.querySelectorAll('.tab').forEach((s) => s.replaceChildren(el('div', { class: 'empty' }, `No existen datos suficientes para este periodo: la cobertura comienza el ${fd(A.coverage_from)}.`))); return; }
    ({ resumen, ventas, leads, equipo, gestion, config })[TAB]();
  }

  function resumen() {
    const T = A.totals, P = A.previous && A.previous.totals, X = V3 && V3.totals;
    const r1 = el('div', { class: 'grid g4' },
      card('Leads recibidos', nf(T.leads), `${nf(T.reassigned)} cambiaron de responsable`, delta(T.leads, P && P.leads), 'Leads únicos (ID de Kommo) creados en el periodo.'),
      card('Con gestión humana verificable', nf(T.managed), `${pc(T.coverage)} de los leads recibidos`, delta(T.coverage_in, P && P.coverage_in, true), 'Al menos un mensaje enviado por un asesor. No cuentan Laura, SalesBot ni tareas automáticas. La comparación mide ambos periodos a su fecha de cierre.'),
      salesCard(),
      card('Conversión de la cohorte', pc(T.conversion, 2), `${nf(T.won)} de ${nf(T.leads)} leads del periodo ya tienen venta`, delta(T.conversion_in, P && P.conversion_in, true), 'Ventas de los leads captados en el periodo ÷ leads captados. Los leads recientes aún pueden cerrar: no se mezclan ventas de leads antiguos. La comparación mide ambos periodos a su fecha de cierre.'));
    const goal = X && X.sales_goal, sv = SL ? SL.consolidated : null, pg = goal && sv != null ? ratio(sv, goal) : null;
    const pend7 = V3 && V3.portfolio ? V3.portfolio.reduce((s, r) => s + (r.pending_7d || 0), 0) : null;
    const r2 = el('div', { class: 'grid g4 mt' },
      card('Avance frente al ritmo esperado', pg == null ? '—' : pc(pg, 0), goal ? `${nf(sv)} ventas confirmadas de ${nf(goal, 1)} esperadas al corte (objetivo mensual: 45 por asesor)` : '', goal ? el('div', { class: 'bar2' }, el('i', { style: `width:${Math.min(100, pg || 0)}%` })) : null, 'Ritmo esperado = meta mensual prorrateada por días laborables transcurridos.'),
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
    const P = PR, mes = S.preset === 'mes';
    if (!P) return el('div', { class: 'mt' }, panel('Prioridades comerciales', null, el('div', { class: 'empty' }, 'Las prioridades se calculan en cada corte; aún no hay una evaluación disponible.')));
    const row = (x, i) => el('div', { class: 'pr' }, el('div', { class: 'n' }, i + 1),
      el('div', null, el('b', null, x.name + (x.entity ? ' · ' + x.entity : '')), el('p', null, prText(x)),
        el('p', { style: 'font-size:11.5px;margin-top:4px' }, `Regla ${x.rule_id} v${x.version} · evaluada ${tz(x.evaluated_at)} · fuente: ${x.source} · se resuelve cuando: ${x.resolution.toLowerCase()}`)),
      el('button', { class: 'link act', onclick: () => openIds(`${x.name}${x.entity ? ' · ' + x.entity : ''}`, x.lead_ids, x) }, `Ver ${nf(x.count)} oportunidades →`));
    const box = panel('Prioridades comerciales del mes', el('span', { class: 's', style: 'font-size:12px;color:var(--mut)' }, `Evaluadas en el corte ${tz(P.evaluated_at)} · umbrales propuestos, por validar`),
      !mes ? el('p', { class: 'note' }, 'Las prioridades se evalúan sobre el mes en curso hasta el último corte; no cambian con el periodo seleccionado.') : null,
      P.active.length ? el('div', { class: 'prio' }, ...P.active.map(row)) : el('div', { class: 'empty' }, 'Ninguna regla se activa con los datos vigentes.'),
      P.stale.length ? el('p', { class: 'note warn' }, 'No se muestran como vigentes por falta de datos actualizados de Kommo: ' + P.stale.map((x) => `${x.name}${x.entity ? ' (' + x.entity + ')' : ''}`).join(' · ') + '.') : null,
      P.resolved_since_previous.length ? el('p', { class: 'note' }, 'Resueltas desde el corte anterior: ' + P.resolved_since_previous.map((x) => x.name + (x.entity ? ' · ' + x.entity : '')).join(' · ')) : null);
    box.classList.add('mt'); return box;
  }
  function prText(x) {
    const m = x.metric || {};
    return { P01: () => `${nf(m.leads)} leads en el mes; cobertura humana ${pc(m.coverage)} frente a ${pc(m.team_coverage)} del equipo. ${nf(x.count)} siguen sin gestión humana.`,
      P02: () => `${nf(m.leads)} leads en el mes y ${nf(m.sales_month)} venta(s) confirmada(s). ${nf(x.count)} oportunidades activas con avance comercial.`,
      P03: () => `${nf(m.overdue_visits)} visitas siguen programadas con la fecha vencida y sin resultado documentado.`,
      P04: () => `${nf(m.leads)} solicitudes y ${nf(m.advanced)} con avance comercial; la tasa general es ${pc(m.overall_rate)}.`,
      P05: () => `${nf(m.lost_without_reason)} leads perdidos no tienen «Razón de pérdida».` }[x.rule_id]();
  }
  function openIds(title, ids, x) {
    const per = 50; let pg = 1;
    const draw = () => openDrawer(title, el('div', null, el('p', { class: 'lead' }, `${nf(ids.length)} oportunidades exactas de la regla ${x.rule_id} (v${x.version}), evaluada en el corte ${tz(x.evaluated_at)}. Condición: ${x.condition}.`),
      el('p', { class: 'note' }, 'Acción sugerida: ' + x.action),
      el('div', { class: 'ids' }, ...ids.slice((pg - 1) * per, pg * per).map((id) => linkK(id, KURL(id)))), pager(pg, Math.max(1, Math.ceil(ids.length / per)), (n) => { pg = n; draw(); })));
    draw();
  }
  const KURL = (id) => (SL && SL.records && SL.records[0] ? SL.records[0].kommo_url.replace(/\d+$/, '') : (ME && ME.kommo_base) || '') + id;
  const pager = (pg, pages, go) => pages <= 1 ? null : el('div', { class: 'pager' }, el('button', { class: 'ghost', disabled: pg <= 1, onclick: () => go(pg - 1) }, '← Anterior'), el('span', null, `Página ${pg} de ${pages}`), el('button', { class: 'ghost', disabled: pg >= pages, onclick: () => go(pg + 1) }, 'Siguiente →'));

  // ---------- ventas confirmadas: tarjeta = detalle
  function salesCard() {
    if (!SL) return card('Ventas confirmadas', '—', 'Sin datos de ventas conciliadas', null, '');
    return card('Ventas confirmadas', nf(SL.consolidated), `${nf(SL.ventas_tiendas)} Ventas Tiendas · ${nf(SL.iphone_cpo)} iPhone CPO · conteo oficial vigente: ${nf(SL.official_b1)}`,
      el('button', { class: 'link act', onclick: () => openSales() }, `Ver las ${nf(SL.consolidated)} ventas →`),
      'Una venta por lead, atribuida al responsable actual. Las re-entradas y las ventas reabiertas no suman. El conteo oficial vigente se conserva sin cambios.');
  }
  async function openSales(pipe, page) {
    const label = pipe === 'vt' ? 'Ventas Tiendas' : pipe === 'cpo' ? 'iPhone CPO' : 'Ventas confirmadas';
    openDrawer(label, el('div', { class: 'skel' }));
    const r = await api('api/v4/sales?' + qs({ pipe: pipe || 'all', page: page || 1, size: 25, sort: SSORT[0], dir: SSORT[1] }));
    if (r.status !== 200) return openDrawer(label, el('div', { class: 'empty' }, 'No se pudo cargar el detalle.'));
    const X = r.body;
    const th = (k, n, cls) => el('th', { class: 's ' + (cls || ''), 'aria-sort': SSORT[0] === k ? (SSORT[1] === 'asc' ? 'ascending' : 'descending') : null, onclick: () => { SSORT = [k, SSORT[0] === k && SSORT[1] === 'desc' ? 'asc' : 'desc']; openSales(pipe, 1); } }, n + (SSORT[0] === k ? (SSORT[1] === 'asc' ? ' ▲' : ' ▼') : ''));
    const top = (list, n) => list.slice(0, n).map(([k, v]) => `${k} (${v})`).join(' · ') || '—';
    const credit = (X.by_tipo.find((t) => /cr[eé]dito/i.test(t[0])) || [0, 0])[1], cash = (X.by_tipo.find((t) => /contado/i.test(t[0])) || [0, 0])[1];
    openDrawer(label, el('div', null,
      el('p', { class: 'lead' }, `${nf(X.total)} ventas en ${periodTxt()} con los filtros activos (corte ${tz(X.as_of)}). Lista completa, ${nf(X.pages)} página(s).`),
      el('div', { class: 'kv' }, el('div', null, el('b', null, nf(X.ventas_tiendas)), el('span', null, 'Ventas Tiendas')), el('div', null, el('b', null, nf(X.iphone_cpo)), el('span', null, 'iPhone CPO')),
        el('div', null, el('b', null, X.median_cycle_days == null ? '—' : nf(X.median_cycle_days, 1) + ' d'), el('span', null, 'Mediana de creación a cierre')),
        el('div', null, el('b', null, `${nf(credit)} / ${nf(cash)}`), el('span', null, 'Crédito / contado'))),
      el('p', { class: 'note' }, `Por asesor: ${top(X.by_advisor, 8)}. Producto vendido: ${top(X.by_product, 6)}. Tienda: ${top(X.by_store, 5)}.`),
      kStale() ? el('p', { class: 'note warn' }, 'Producto, categoría, tienda y tipo de compra provienen de Kommo y no están al día: ' + (A.freshness.kommo.last_ok ? 'actualizados hasta ' + tz(A.freshness.kommo.last_ok) : 'sin sincronizar') + '.') : null,
      X.records.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), th('date', 'Cierre'), th('advisor', 'Asesor'), th('product', 'Producto vendido'), th('category', 'Categoría solicitada', 'hide-m'), th('store', 'Tienda', 'hide-m'), el('th', { class: 'hide-m' }, 'Tipo'), th('cycle', 'Ciclo', 'n'))),
        el('tbody', null, ...X.records.map((x) => el('tr', null, el('td', null, linkK(x.lead_id, x.kommo_url), x.pipe_name === 'iPhone CPO' ? el('div', { class: 'sub' }, 'iPhone CPO') : null),
          el('td', null, fd(x.date)), el('td', null, x.advisor, x.closer_id && x.closer !== x.advisor ? el('div', { class: 'sub' }, 'registrada por ' + x.closer) : null),
          el('td', null, x.product || el('i', { class: 'sub' }, 'Producto no registrado'), x.brand ? el('div', { class: 'sub' }, x.brand) : null),
          el('td', { class: 'hide-m' }, x.category || '—'), el('td', { class: 'hide-m' }, x.store || '—'), el('td', { class: 'hide-m' }, x.tipo || '—'), el('td', { class: 'n' }, x.cycle_days == null ? '—' : nf(x.cycle_days, 0) + ' d')))))) : el('div', { class: 'empty' }, 'No hay ventas confirmadas con esos filtros.'),
      pager(X.page, X.pages, (n) => openSales(pipe, n)),
      ME && ME.role === 'admin' && X.review_count ? el('button', { class: 'ghost mt', onclick: () => openReview() }, `Registros de venta por revisar (${nf(X.review_count)}) →`) : null));
  }
  async function openReview() {
    openDrawer('Registros de venta por revisar', el('div', { class: 'skel' }));
    const r = await api('api/v4/sales/review?' + qs());
    if (r.status !== 200) return openDrawer('Registros de venta por revisar', el('div', { class: 'empty' }, r.status === 403 ? 'Disponible solo para administración.' : 'No se pudo cargar.'));
    const X = r.body;
    openDrawer('Registros de venta por revisar', el('div', null,
      el('p', { class: 'lead' }, `${nf(X.total)} registros en ${periodTxt()}: ${nf(X.excluded)} no se cuentan (re-entradas, reabiertas, eliminadas) y ${nf(X.counted_with_notes)} sí se cuentan con una observación. La lista se genera en cada corte.`),
      X.items.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), el('th', null, 'Fecha'), el('th', null, 'Asesor actual'), el('th', null, '¿Cuenta?'), el('th', null, 'Motivo'))),
        el('tbody', null, ...X.items.map((x) => el('tr', null, el('td', null, linkK(x.lead_id, x.kommo_url)), el('td', null, fd(x.date)), el('td', null, x.advisor, el('div', { class: 'sub' }, x.pipe_name)),
          el('td', null, x.counted ? el('span', { class: 'pill ok' }, 'Sí') : el('span', { class: 'pill nd' }, 'No')), el('td', null, ...x.reasons.map((m) => el('div', { style: 'font-size:12.5px' }, m)))))))) : el('div', { class: 'empty' }, 'Sin registros por revisar en el periodo.')));
  }

  // ---------- visitas e incidencias (bajo demanda)
  async function gx(key, path) { if (!GX[key]) { const r = await api(path); GX[key] = r.status === 200 ? r.body : { error: r.status }; } return GX[key]; }
  async function openVisits(state, label, page) {
    openDrawer(label, el('div', { class: 'skel' }));
    const r = await api('api/v4/visits?' + qs({ state, page: page || 1, size: 25 }));
    if (r.status !== 200) return openDrawer(label, el('div', { class: 'empty' }, 'No se pudo cargar.'));
    const X = r.body;
    openDrawer(label, el('div', null, el('p', { class: 'lead' }, `${nf(X.total)} visitas · ${X.definitions[state] || ''}`),
      el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), el('th', null, 'Programada'), el('th', null, 'Asesor'), el('th', null, 'Fecha de visita'), el('th', null, 'Evidencia / etapa actual'))),
        el('tbody', null, ...X.records.map((v) => el('tr', null, el('td', null, linkK(v.lead_id, v.kommo_url)), el('td', null, fd(v.entered)), el('td', null, v.advisor),
          el('td', null, v.visit_date ? fd(v.visit_date) : '—', v.days_overdue ? el('div', { class: 'sub', style: 'color:var(--bad)' }, `vencida hace ${nf(v.days_overdue)} días`) : null), el('td', null, v.evidence || v.stage_now)))))),
      pager(X.page, X.pages, (n) => openVisits(state, label, n))));
  }
  async function openIncidents(state, label, page) {
    openDrawer(label, el('div', { class: 'skel' }));
    const r = await api('api/v4/incidents?' + qs({ state, page: page || 1, size: 25 }));
    if (r.status !== 200) return openDrawer(label, el('div', { class: 'empty' }, 'No se pudo cargar.'));
    const X = r.body;
    openDrawer(label, el('div', null, el('p', { class: 'lead' }, `${nf(X.total)} solicitudes. Una solicitud sigue abierta hasta que un asesor responde (o el lead se elimina), aunque ya no aparezca en la detección de los últimos 7 días.`),
      el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), el('th', null, 'Pendiente desde'), el('th', null, 'Asesor'), el('th', { class: 'n' }, 'Horas'), el('th', null, 'Estado e historial'))),
        el('tbody', null, ...X.records.map((i) => el('tr', null, el('td', null, linkK(i.lead_id, i.kommo_url)), el('td', null, tz(i.first_pending)), el('td', null, i.advisor || 'Sin asesor identificado'), el('td', { class: 'n' }, nf(i.hours_open, 0)),
          el('td', null, i.state === 'abierta' ? el('span', { class: 'pill bad' }, i.in_window ? 'Abierta' : 'Abierta · fuera de la ventana de detección') : el('span', { class: 'pill ok' }, 'Resuelta ' + tz(i.resolved_at)),
            el('div', { class: 'sub' }, i.resolution || i.history.map((h) => `${tz(h[0])}: ${h[1]}`).join(' → ')))))))),
      pager(X.page, X.pages, (n) => openIncidents(state, label, n))));
  }

  const SC = () => A.stage_codes;
  const nameMap = () => Object.fromEntries((V3 && V3.roster || []).map((r) => [r.advisor_id, r.advisor]));

  function ventas() {
    const X = V3 && V3.totals, T = A.totals;
    const fltNote = S.ch !== '' ? el('p', { class: 'note warn' }, 'Las ventas confirmadas no se filtran por canal; sí por asesor, categoría, tienda y tipo de compra. El conteo oficial vigente y las metas no admiten filtros de Kommo.') : null;
    const sales = SL || {}, vt = sales.ventas_tiendas, cp = sales.iphone_cpo;
    const cards = el('div', { class: 'grid g4' },
      salesCard(),
      card('Ventas Tiendas', nf(vt), 'Leads únicos que entraron a Venta ganada en el periodo', SL ? el('button', { class: 'link act', onclick: () => openSales('vt') }, `Ver las ${nf(vt)} →`) : null, 'Responsable actual del lead; quien registró la venta queda como trazabilidad.'),
      card('iPhone CPO', nf(cp), 'Ventas del embudo iPhone CPO', SL ? el('button', { class: 'link act', onclick: () => openSales('cpo') }, `Ver ${cp === 1 ? 'la venta' : 'las ' + nf(cp)} →`) : null, 'Se suman a las ventas comerciales consolidadas; el conteo oficial vigente solo incluye Ventas Tiendas.'),
      card('Conteo oficial vigente', nf(sales.official_b1), 'Cada entrada a Venta ganada de Ventas Tiendas, por día', null, 'Fórmula oficial actual del sistema de indicadores, sin cambios. Puede contar dos veces un lead que vuelve a Ganado y no incluye iPhone CPO.'));
    const goals = Object.fromEntries((V3 && V3.advisors || []).map((a) => [a.advisor, a]));
    const byA = (sales.by_advisor || []).map(([n, v]) => ({ n, v, g: goals[n] ? goals[n].sales_goal : null }));
    Object.keys(goals).forEach((n) => { if (!byA.find((x) => x.n === n)) byA.push({ n, v: 0, g: goals[n].sales_goal }); });
    const mx = Math.max(1, ...byA.map((x) => Math.max(x.v, x.g || 0)));
    const byAdv = panel('Ventas confirmadas por asesor frente a ritmo esperado', ME && ME.role === 'admin' && sales.review_count ? el('button', { class: 'link', onclick: () => openReview() }, `Registros de venta por revisar (${nf(sales.review_count)}) →`) : null,
      byA.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Asesor'), el('th', { class: 'n' }, 'Confirmadas'), el('th', { class: 'n' }, 'Esperado al corte'), el('th', { class: 'hide-m' }, ''), el('th', null, 'Estado'))),
        el('tbody', null, ...byA.sort((a, b) => b.v - a.v).map((x) => { const pg = x.g ? ratio(x.v, x.g) : null; return el('tr', null, el('td', null, x.n), el('td', { class: 'n' }, nf(x.v)), el('td', { class: 'n' }, x.g == null ? '—' : nf(x.g, 1)), el('td', { class: 'hide-m', style: 'width:30%' }, hb(x.v, mx, COL.ok, pc(pg, 0))), el('td', null, pill(pg))); }))))
      : el('div', { class: 'empty' }, 'Sin ventas en el periodo.'), el('p', { class: 'note' }, 'Objetivo mensual: 45 ventas por asesor; en periodos parciales se compara con el ritmo esperado al corte (objetivo prorrateado por días laborables).'));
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
    const trend = panel('Tendencia mensual (registro anterior: primera entrada registrada por el responsable)', null, mon.size ? el('div', { class: 'kv' }, ...[...mon.entries()].map(([k, v]) => el('div', null, el('b', null, nf(v)), el('span', null, MES[Number(k.slice(5)) - 1] + ' ' + k.slice(0, 4))))) : el('div', { class: 'empty' }, 'Sin datos'));
    put($('#t-ventas'), el('h2', null, 'Ventas y conversión'), el('p', { class: 'lead' }, 'Ventas confirmadas verificables una a una, ritmo frente al objetivo y avance comercial de los leads captados.'), fltNote, cards, el('div', { class: 'mt' }), byAdv, el('div', { class: 'grid g2' }, reach, el('div', null, actP, trend)));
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
  async function gestion() {
    const a = A.period.from, b = A.period.to, AU = (DATA && DATA.audit_cases) || [];
    put($('#t-gestion'), el('h2', null, 'Gestión y seguimiento'), el('div', { class: 'skel' }));
    const [IN, VI] = await Promise.all([gx('in', 'api/v4/incidents?' + qs({ size: 1 })), gx('vi:' + qs(), 'api/v4/visits?' + qs({ size: 1 }))]);
    if (TAB !== 'gestion') return;
    const A1 = IN.error ? panel('A · Solicitudes sin respuesta', null, el('div', { class: 'empty' }, 'Historial no disponible.')) :
      panel('A · Solicitudes sin respuesta (con historial)', el('span', { class: 'badge' }, `Estado al corte ${tz(IN.updated_at)}`),
        el('div', { class: 'kv' },
          el('div', null, el('b', null, nf(IN.open)), el('span', null, 'Abiertas'), el('button', { class: 'link', onclick: () => openIncidents('abierta', 'Solicitudes abiertas') }, 'Ver →')),
          el('div', null, el('b', null, nf(IN.open_outside_window)), el('span', null, 'Abiertas con más de 7 días (siguen abiertas)')),
          el('div', null, el('b', null, nf(IN.resolved)), el('span', null, 'Resueltas con evidencia'), el('button', { class: 'link', onclick: () => openIncidents('resuelta', 'Solicitudes resueltas') }, 'Ver →'))),
        el('p', { class: 'note' }, 'Se abre cuando el cliente escribe y pasan 24 h sin mensaje de un asesor (en etapas atendidas por asesores). Se resuelve solo con un mensaje de un asesor posterior, o si el lead se elimina. Las respuestas de Laura o de automatizaciones no la resuelven. Ya no desaparece al salir de la ventana de 7 días.'));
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
    const order = ['pendiente', 'vencida', 'sin_fecha', 'con_venta', 'movida', 'perdida', 'sin_dato'];
    const D1 = VI.error ? panel('Visitas', null, el('div', { class: 'empty' }, 'Sin datos de visitas.')) :
      panel('Visitas programadas en el periodo', el('span', { class: 's', style: 'font-size:12px;color:var(--mut)' }, `${nf(VI.programmed)} programadas`),
        VI.kommo_stale ? el('p', { class: 'note warn', style: 'margin:0 0 10px' }, 'Las fechas de visita vienen de Kommo y no están al día: pendientes y vencidas pueden cambiar con la próxima sincronización.') : null,
        el('div', { class: 'kv' }, ...order.filter((k) => VI.states[k] && (VI.states[k].count || ['pendiente', 'vencida', 'con_venta'].includes(k))).map((k) => el('div', null, el('b', null, nf(VI.states[k].count)), el('span', null, VI.states[k].label),
          VI.states[k].count ? el('button', { class: 'link', onclick: () => openVisits(k, VI.states[k].label) }, 'Ver →') : null))),
        el('p', { class: 'note' }, 'Kommo no registra la asistencia a la tienda: una venta posterior es evidencia de venta, no de visita. Pasar a otra etapa no prueba que la visita ocurrió.'));
    put($('#t-gestion'), el('h2', null, 'Gestión y seguimiento'), el('p', { class: 'lead' }, 'Solicitudes sin respuesta con su historial, pendientes de hoy, visitas y casos confirmados con evidencia.'), A1, D1, B1, C1);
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
