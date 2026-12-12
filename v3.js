'use strict';
(function () {
  if (window.top !== window.self) { document.documentElement.style.display = 'none'; return; }   // anti-clickjacking (Pages no envía cabeceras)
  const $ = (s) => document.querySelector(s);
  const el = (t, a, ...k) => { const n = document.createElement(t); for (const [x, v] of Object.entries(a || {})) { if (v == null) continue; if (x === 'class') n.className = v; else if (x.startsWith('on')) n.addEventListener(x.slice(2), v); else n.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c))); return n; };
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (t, a) => { const n = document.createElementNS(NS, t); for (const [x, v] of Object.entries(a || {})) n.setAttribute(x, v); return n; };
  const nf = (v, d = 0) => v == null ? '—' : Number(v).toLocaleString('es-PA', { maximumFractionDigits: d });
  const pct = (v, d = 1) => v == null ? '—' : nf(v, d) + '%';
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fd = (s) => { if (!s) return '—'; const [y, m, d] = s.split('-').map(Number); return `${d} ${MES[m - 1]} ${y}`; };
  const fdShort = (s) => { const [, m, d] = s.split('-').map(Number); return `${d} ${MES[m - 1]}`; };
  const tz = (iso) => { if (!iso) return '—'; const d = new Date(iso.replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? '' : 'Z')); return isNaN(d) ? '—' : d.toLocaleString('es-PA', { timeZone: 'America/Panama', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  // Modo API externa: la página puede servirse desde otro origen (p. ej. GitHub Pages). La sesión viaja como token
  // firmado en Authorization; no se usan cookies de terceros. Sin meta b2-api: mismo origen con cookie HttpOnly.
  const API = (() => { const m = document.querySelector('meta[name="b2-api"]'); const v = m ? m.getAttribute('content') : ''; return v ? v.replace(/\/?$/, '/') : ''; })();
  const store = { get: () => { try { return sessionStorage.getItem('b2t'); } catch (e) { return null; } }, set: (v) => { try { v ? sessionStorage.setItem('b2t', v) : sessionStorage.removeItem('b2t'); } catch (e) { /* sin almacenamiento */ } } };
  let TOK = API ? store.get() : null;
  const hdrs = () => Object.assign({ 'X-Requested-With': 'b2', 'Content-Type': 'application/json' }, TOK ? { Authorization: 'Bearer ' + TOK } : {});
  const api = async (p, o = {}) => { let r; try { r = await fetch(API + p, Object.assign({ credentials: API ? 'omit' : 'same-origin', headers: hdrs() }, o)); } catch (e) { return { status: 0, body: null }; } if (r.status === 401 && TOK) { TOK = null; store.set(null); } let b = null; try { b = await r.json(); } catch (e) { /* vacío */ } return { status: r.status, body: b }; };
  const PRESETS = [['hoy', 'Hoy'], ['ayer', 'Ayer'], ['semana', 'Esta semana'], ['semana_pasada', 'Semana pasada'], ['mes', 'Este mes'], ['mes_anterior', 'Mes anterior'], ['3m', 'Últimos 3 meses'], ['6m', 'Últimos 6 meses'], ['anio', 'Este año'], ['anio_anterior', 'Año anterior'], ['custom', 'Personalizado']];
  let S = { preset: 'mes', from: null, to: null, adv: '' }, D = null;

  async function boot() {
    const r = await api('api/me');
    if (r.status !== 200) { $('#login').classList.remove('hidden'); $('#app').classList.add('hidden'); return; }
    $('#login').classList.add('hidden'); $('#app').classList.remove('hidden');
    $('#who').textContent = r.body.user;
    $('#adminLink').classList.toggle('hidden', r.body.role !== 'admin'); $('#adminLink').setAttribute('href', API + 'admin');
    try { const s = JSON.parse(sessionStorage.getItem('b2p') || 'null'); if (s) S = Object.assign(S, s); } catch (e) { /* sin almacenamiento */ }
    chips(); await load();
  }
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await api('api/login', { method: 'POST', body: JSON.stringify({ user: $('#u').value, password: $('#p').value }) });
    $('#p').value = '';
    if (r.status === 200) { if (API && r.body && r.body.token) { TOK = r.body.token; store.set(TOK); } return boot(); }
    $('#loginMsg').textContent = r.status === 429 ? 'Demasiados intentos. Espera 15 minutos.' : r.status === 0 ? 'Sin conexión con el servidor. Intenta de nuevo.' : 'Usuario o contraseña incorrectos.';
  });
  // Cierre de sesión: el servidor revoca el token (o la cookie) y el navegador lo borra; recargar no recupera la sesión.
  $('#logout').addEventListener('click', async () => { await api('api/logout', { method: 'POST', body: '{}' }); TOK = null; store.set(null); location.replace(location.pathname); });
  $('#csv').addEventListener('click', async (e) => {   // exportación privada: siempre con sesión
    if (!API) return; e.preventDefault();
    const r = await fetch(API + 'api/v3/export.csv?' + qs(), { credentials: 'omit', headers: hdrs() }); if (!r.ok) return;
    const cd = r.headers.get('Content-Disposition') || '', name = (cd.match(/filename="([^"]+)"/) || [])[1] || 'innovatek.csv';
    const u = URL.createObjectURL(await r.blob()); const a = el('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  });

  function pick(k) { S.preset = k; $('#custom').classList.toggle('hidden', k !== 'custom'); chips(); if (k !== 'custom') load(); }
  $('#presetSel').addEventListener('change', () => pick($('#presetSel').value));
  function chips() {
    $('#presetSel').replaceChildren(...PRESETS.map(([k, n]) => el('option', { value: k }, n))); $('#presetSel').value = S.preset;
    $('#chips').replaceChildren(...PRESETS.map(([k, n]) => el('button', { class: 'chip', role: 'tab', 'aria-selected': String(S.preset === k), onclick: () => pick(k) }, n)));
    $('#custom').classList.toggle('hidden', S.preset !== 'custom');
  }
  $('#apply').addEventListener('click', () => { if ($('#from').value && $('#to').value) { S.from = $('#from').value; S.to = $('#to').value; load(); } });
  $('#adv').addEventListener('change', () => { S.adv = $('#adv').value; load(); });

  function qs() {
    const q = new URLSearchParams();
    if (S.preset === 'custom' && S.from && S.to) { q.set('from', S.from); q.set('to', S.to); } else q.set('preset', S.preset === 'custom' ? 'mes' : S.preset);
    if (S.adv) q.set('advisor', S.adv);
    return q.toString();
  }
  async function load() {
    try { sessionStorage.setItem('b2p', JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ }
    $('#period').textContent = 'Cargando…';
    const r = await api('api/v3/summary?' + qs());
    if (r.status === 401) return boot();
    if (r.status !== 200) { $('#period').textContent = 'No se pudo cargar el periodo (' + ((r.body && r.body.error) || r.status) + ').'; return; }
    D = r.body; render();
  }

  function render() {
    const p = D.period, c = D.coverage;
    $('#csv').setAttribute('href', 'api/v3/export.csv?' + qs());
    if (!$('#adv').options.length || $('#adv').dataset.n !== String(D.roster.length)) {
      const o = D.roster.map((r) => el('option', { value: r.advisor_id }, r.advisor));
      if (D.roster.length > 1) o.unshift(el('option', { value: '' }, 'Todos'));
      $('#adv').replaceChildren(...o); $('#adv').dataset.n = String(D.roster.length);
    }
    $('#adv').value = S.adv;
    if (S.preset === 'custom') { $('#from').value = p.from; $('#to').value = p.to; }
    const pd = el('span', null, 'Periodo: ', el('b', null, p.from === p.to ? fd(p.from) : `${fd(p.from)} – ${fd(p.to)}`));
    $('#period').replaceChildren(pd, ` · actualizado ${tz(D.status.last_ok)}`, D.status.stale ? el('span', { class: 'lab bad' }, ' Último corte falló: datos del corte anterior') : '');
    const cn = $('#covNote');
    if (c.none) { cn.textContent = `No hay datos para este periodo. El histórico disponible empieza el ${fd(c.from)}.`; cn.classList.remove('hidden'); }
    else if (c.partial) { cn.textContent = `Cobertura parcial: se muestran datos del ${fd(c.effective_from)} al ${fd(c.effective_to)} (el histórico empieza el ${fd(c.from)}). Los días anteriores no se cuentan como cero.`; cn.classList.remove('hidden'); }
    else cn.classList.add('hidden');
    $('#foot').textContent = `Fuentes: indicadores oficiales de Innovatek y Kommo. Actualizado: ${tz(D.status.last_ok)} (hora de Panamá).`;
    const empty = c.none;
    ['#resumen', '#ventas', '#leads', '#asesores'].forEach((s) => $(s).classList.toggle('hidden', empty));
    if (!empty) { summary(); sales(); leads(); advisors(); }
    attention();
  }

  // ---------- helpers de visualización
  function delta(cur, prev, invert) {
    if (!D.previous.complete || prev == null || cur == null) return null;
    if (prev === 0) return cur === 0 ? el('span', { class: 'delta flat' }, 'sin cambio') : null;
    const v = 100 * (cur - prev) / prev, up = v > 0.5, dn = v < -0.5;
    return el('span', { class: 'delta ' + (up ? (invert ? 'down' : 'up') : dn ? (invert ? 'up' : 'down') : 'flat'), title: `Periodo anterior comparable: ${nf(prev)}` }, (v > 0 ? '▲ ' : v < 0 ? '▼ ' : '') + nf(Math.abs(v), 0) + '% vs. anterior');
  }
  function card(q, v, sub, extra) { return el('div', { class: 'card' }, el('div', { class: 'q' }, q), el('div', { class: 'v' }, v), extra || null, sub ? el('div', { class: 's' }, sub) : null); }
  function prog(p) { const b = el('div', { class: 'prog ' + (p == null ? '' : p >= 100 ? 'ok' : p >= 50 ? 'mid' : 'bad') }, el('i')); requestAnimationFrame(() => { b.firstChild.style.width = Math.min(100, p || 0) + '%'; }); return b; }
  function hbars(box, rows, total, color) {
    const max = Math.max(1, ...rows.map((r) => r[1]));
    box.replaceChildren(...(rows.length ? rows.map(([n, v, extra]) => { const b = el('div', { class: 'prog' }, el('i')); requestAnimationFrame(() => { b.firstChild.style.width = (100 * v / max) + '%'; if (color) b.firstChild.style.background = color; }); return el('div', { class: 'hbar' }, el('span', { class: 't', title: n }, n), b, el('span', { class: 'n' }, nf(v) + (total ? ` · ${nf(100 * v / total, 0)}%` : '') + (extra || ''))); }) : [el('p', { class: 'mini' }, 'Sin datos en este periodo.')]));
  }
  function bucket(series) {
    const n = series.length, unit = n <= 35 ? 'día' : n <= 140 ? 'semana' : 'mes';
    const key = (s) => { if (unit === 'día') return s; const d = new Date(s + 'T12:00:00'); if (unit === 'mes') return s.slice(0, 7); const w = new Date(d); w.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return w.toISOString().slice(0, 10); };
    const m = new Map();
    for (const r of series) { const k = key(r.date); const a = m.get(k) || { k, leads: 0, attended: 0, sales: 0, neg: 0 }; a.leads += r.leads; a.attended += r.attended; a.sales += r.sales_verified || 0; a.neg += r.neg; m.set(k, a); }
    const lab = (k) => unit === 'mes' ? MES[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(2, 4) : fdShort(k);
    return { unit, rows: [...m.values()].map((r) => Object.assign(r, { label: lab(r.k) })) };
  }
  function lineChart(box, rows, keys, colors) {
    const W = 640, H = 220, L = 36, B = 26, T = 10, R = 8;
    const max = Math.max(1, ...rows.flatMap((r) => keys.map((k) => r[k])));
    const nice = Math.pow(10, Math.floor(Math.log10(max))); const top = Math.ceil(max / nice) * nice;
    const x = (i) => L + (rows.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (rows.length - 1)), y = (v) => T + (H - T - B) * (1 - v / top);
    const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Tendencia' });
    for (let g = 0; g <= 4; g++) { const v = top * g / 4; s.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: 'currentColor', 'stroke-opacity': '.1' })); const t = sv('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': '10', fill: 'currentColor', 'fill-opacity': '.55' }); t.textContent = nf(v); s.append(t); }
    const step = Math.ceil(rows.length / 8);
    rows.forEach((r, i) => { if (i % step === 0 || i === rows.length - 1) { const t = sv('text', { x: x(i), y: H - 8, 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor', 'fill-opacity': '.55' }); t.textContent = r.label; s.append(t); } });
    keys.forEach((k, j) => {
      const d = rows.map((r, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r[k]).toFixed(1)).join(' ');
      const p = sv('path', { d, fill: 'none', 'stroke-width': '2.2', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      p.style.stroke = colors[j]; s.append(p);
      rows.forEach((r, i) => { const c = sv('circle', { cx: x(i), cy: y(r[k]), r: rows.length > 40 ? 0 : 2.6 }); c.style.fill = colors[j]; const ti = sv('title'); ti.textContent = `${r.label}: ${nf(r[k])}`; c.append(ti); s.append(c); });
    });
    box.replaceChildren(s); box.style.color = 'var(--ink)';
  }
  function barChart(box, rows, key, color) {
    const W = 640, H = 200, L = 30, B = 26, T = 10, R = 6, max = Math.max(1, ...rows.map((r) => r[key]));
    const bw = (W - L - R) / rows.length, s = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Ventas verificadas' });
    rows.forEach((r, i) => { const h = (H - T - B) * r[key] / max; const b = sv('rect', { x: L + i * bw + bw * .15, y: H - B - h, width: Math.max(1, bw * .7), height: h, rx: 3 }); b.style.fill = color; const ti = sv('title'); ti.textContent = `${r.label}: ${nf(r[key])}`; b.append(ti); s.append(b); if (r[key] && bw > 18) { const t = sv('text', { x: L + i * bw + bw / 2, y: H - B - h - 4, 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor' }); t.textContent = r[key]; s.append(t); } });
    const step = Math.ceil(rows.length / 8);
    rows.forEach((r, i) => { if (i % step === 0) { const t = sv('text', { x: L + i * bw + bw / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor', 'fill-opacity': '.55' }); t.textContent = r.label; s.append(t); } });
    box.replaceChildren(s); box.style.color = 'var(--ink)';
  }
  const light = (p) => p == null ? ['nd', 'sin meta'] : p >= 100 ? ['ok', 'Cumplido'] : p >= 50 ? ['mid', 'En avance'] : ['bad', 'Bajo meta'];

  // ---------- A. Resumen
  function summary() {
    const T = D.totals, P = (D.previous.totals || {}), adv = T.advanced;
    const adv3 = adv.neg + adv.visits + adv.process, padv = P.advanced ? P.advanced.neg + P.advanced.visits + P.advanced.process : null;
    const goalPct = T.sales_verified != null && T.sales_goal ? 100 * T.sales_verified / T.sales_goal : null;
    const pend7 = D.portfolio.reduce((a, r) => a + (r.pending_7d || 0), 0), pend30 = D.portfolio.reduce((a, r) => a + (r.pending_30d || 0), 0);
    const top = D.demand && D.demand.categories[0];
    $('#cards').replaceChildren(
      card('Leads recibidos', nf(T.leads_received), `${nf(T.conversations)} conversaciones de clientes`, delta(T.leads_received, P.leads_received)),
      card('Leads atendidos por asesores', nf(T.leads_attended_b1), T.leads_received ? `${pct(100 * T.leads_attended_b1 / T.leads_received, 0)} de los recibidos (primera gestión humana)` : null, delta(T.leads_attended_b1, P.leads_attended_b1)),
      card('Avanzaron comercialmente', nf(adv3), `Negociación ${nf(adv.neg)} · Visitas ${nf(adv.visits)} · Compra ${nf(adv.process)}`, delta(adv3, padv)),
      card('Ventas confirmadas', nf(T.sales_verified), T.sales_verified == null ? 'Verificación no disponible para este periodo' : `${nf(T.sales_pending)} más pendientes de conciliación (no incluidas)`, delta(T.sales_verified, P.sales_verified)),
      card('Avance vs. meta de ventas', pct(goalPct, 0), `${nf(T.sales_verified)} de ${nf(T.sales_goal, 1)} esperadas al corte · meta: ${nf(D.goals.monthly_sales)} al mes por asesor`, prog(goalPct)),
      card('Conversión', pct(T.conversion_pct, 2), 'ventas verificadas / leads recibidos', delta(T.conversion_pct, P.conversion_pct)),
      card('Solicitudes activas sin respuesta', nf(pend7), `el cliente escribió en los últimos 7 días · ${nf(pend30 - pend7)} más en revisión (8–30 días) · no son oportunidades perdidas`),
      card('Producto más buscado', top ? top[0] : '—', top ? `${nf(top[1])} leads · ${pct(100 * top[1] / D.demand.leads, 0)} de los leads del periodo` : 'Sin categoría registrada en el periodo'));
    const b = bucket(D.series);
    $('#trendUnit').textContent = `(por ${b.unit})`;
    lineChart($('#trend'), b.rows, ['leads', 'attended', 'sales'], ['var(--acc)', 'var(--acc2)', 'var(--acc3)']);
    $('#trendLegend').replaceChildren(...[['Leads recibidos', 'var(--acc)'], ['Atendidos', 'var(--acc2)'], ['Ventas verificadas', 'var(--acc3)']].map(([n, c]) => { const i = el('i'); i.style.background = c; return el('span', null, i, n); }));
    const A = D.advisors.filter((a) => a.workdays > 0).sort((x, y) => (x.index_avg ?? 999) - (y.index_avg ?? 999));
    $('#support').replaceChildren(...A.slice(0, 4).map((a) => {
      const worst = Object.values(a.kpis).filter((k) => k.goal).sort((x, y) => (x.pct ?? 0) - (y.pct ?? 0))[0];
      return el('li', null, el('span', { class: 'nm' }, a.advisor), el('span', null, el('b', null, nf(a.index_avg, 1)), el('span', { class: 'mini' }, ' /100')),
        el('span', { class: 'gap' }, `${a.x_of_7} de 7 metas · mayor brecha: ${worst ? `${worst.name} (${pct(worst.pct, 0)})` : '—'} · ventas ${nf(a.sales.verified)} de ${nf(a.sales_goal, 1)} esperadas al corte`));
    }));
  }

  // ---------- B. Ventas
  function sales() {
    const T = D.totals;
    $('#salesCards').replaceChildren(
      card('Ventas confirmadas', nf(T.sales_verified), 'lead único registrado como Ganado por su asesor'),
      card('Pendientes de conciliación', nf(T.sales_pending), 'en revisión: no se suman a las confirmadas'),
      card('Conteo técnico B1', nf(T.sales_b1), 'referencia de sistema (entradas a Ganado por día), no es una cifra comercial'));
    $('#salesNotes').replaceChildren(...(D.notes || []).map((n) => el('p', { class: 'note' }, n)));
    $('#salesGoalHint').textContent = `Barra = ventas confirmadas frente al ritmo esperado al corte. Meta mensual: ${nf(D.goals.monthly_sales)} ventas por asesor; los decimales (p. ej. ${nf(T.sales_goal, 1)}) son el ritmo esperado a la fecha según días laborables, no una meta distinta.`;
    const b = bucket(D.series); $('#salesUnit').textContent = b.unit;
    barChart($('#salesChart'), b.rows, 'sales', 'var(--acc3)');
    $('#salesAdv').replaceChildren(...D.advisors.filter((a) => a.workdays > 0 || a.sales.b1_count).map((a) => {
      const p = a.sales.pct_goal;
      return el('div', { class: 'hbar' }, el('span', { class: 't' }, a.advisor), prog(p), el('span', { class: 'n' }, `${nf(a.sales.verified)} de ${nf(a.sales_goal, 1)}`));
    }));
    const pend = D.advisors.flatMap((a) => (a.sales.pending || []).map((x) => Object.assign({ advisor: a.advisor }, x)));
    $('#pendCount').textContent = String(pend.length);
    $('#pend').replaceChildren(pend.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Asesor'), el('th', null, 'Lead'), el('th', null, 'Fecha'), el('th', null, 'Motivo'))),
      el('tbody', null, pend.map((x) => el('tr', null, el('td', null, x.advisor), el('td', null, el('a', { href: x.kommo_url, target: '_blank', rel: 'noopener noreferrer' }, x.lead_id)), el('td', null, fd(x.date)), el('td', null, x.reason))))))
      : el('p', { class: 'mini' }, 'No hay ventas pendientes de conciliación en este periodo.'));
  }

  // ---------- C. Leads y demanda
  function leads() {
    const T = D.totals, dm = D.demand;
    $('#leadCards').replaceChildren(
      card('Leads únicos recibidos', nf(T.leads_received), `Ventas ${nf(D.pipelines.Ventas || 0)} · iPhone CPO ${nf(D.pipelines.CPO || 0)}`),
      card('Conversaciones', nf(T.conversations), `${nf(T.client_messages)} mensajes de clientes`),
      card('Leads reabiertos', nf(T.reopened_leads), 'volvieron de Ganado/Perdido a una etapa abierta'));
    if (dm) {
      hbars($('#cats'), dm.categories.map((r) => [r[0], r[1]]), dm.leads);
      const cov = dm.leads ? 100 * (dm.leads - dm.no_category) / dm.leads : 0;
      $('#catNote').textContent = `Categoría registrada en Kommo en ${pct(cov, 0)} de los leads del periodo; ${nf(dm.no_category)} leads sin categoría se informan aparte. Actualizado: ${tz(dm.extracted_at)}.`;
      hbars($('#stores'), dm.stores, dm.leads, 'var(--acc2)');
      hbars($('#tipo'), dm.purchase_type, dm.leads, 'var(--acc3)');
    } else { $('#cats').replaceChildren(el('p', { class: 'mini' }, 'Categorías de Kommo no disponibles todavía.')); }
    hbars($('#channels'), D.channels, T.leads_received, 'var(--acc)');
    hbars($('#leadsAdv'), D.leads_by_advisor.map((r) => [r[0], r[2]]), T.leads_received, 'var(--acc2)');
  }

  // ---------- D. Asesores
  function advisors() {
    const G = D.goals;
    $('#goalsBox').replaceChildren(el('div', { class: 'goals' }, ...G.kpis.map((g) => el('div', { class: 'g' }, el('b', null, nf(g.daily)), el('span', null, g.name))),
      el('div', { class: 'g main' }, el('b', null, nf(G.monthly_sales)), el('span', null, 'Ventas al mes por asesor'))));
    const rows = [];
    for (const a of D.advisors) {
      if (!a.workdays && !a.kpis.unique_managed.real) continue;
      const det = el('tr', { class: 'det hidden' }, el('td', { colspan: '6' }, el('div', { class: 'kgrid' }, Object.values(a.kpis).map((k) => { const [c, l] = light(k.pct); return el('div', { class: 'k' }, el('span', { class: 'mini' }, k.name), el('b', null, nf(k.real), el('span', { class: 'mini' }, ` / ${nf(k.goal)}`)), prog(k.pct), el('span', { class: 'lab ' + c }, `${pct(k.pct, 0)} · ${l}`)); })),
        el('p', { class: 'hint' }, `Índice /100 promedio (B1): Velocidad ${nf(a.index_parts.velocity, 1)} /10 · Productividad ${nf(a.index_parts.productivity, 1)} /20 · Consideración ${nf(a.index_parts.consideration, 1)} /30 · Conversión ${nf(a.index_parts.conversion, 1)} /40. Días laborables en el periodo: ${a.workdays}; días con actividad: ${a.active_days}.${a.valid_from ? ' Vigente desde ' + fd(a.valid_from) + '.' : ''}${a.valid_to ? ' Vigente hasta ' + fd(a.valid_to) + '.' : ''}`)));
      const tr = el('tr', { class: 'row', tabindex: '0', onclick: () => det.classList.toggle('hidden'), onkeydown: (e) => { if (e.key === 'Enter') det.classList.toggle('hidden'); } },
        el('td', null, el('b', null, a.advisor)), el('td', { class: 'n' }, `${a.x_of_7} de 7`), el('td', { class: 'n' }, nf(a.index_avg, 1)),
        el('td', { class: 'n' }, `${nf(a.sales.verified)} de ${nf(a.sales_goal, 1)}`), el('td', { class: 'n hm' }, nf(a.kpis.leads_new.real)), el('td', { class: 'n hm' }, nf(a.kpis.unique_managed.real)));
      rows.push(tr, det);
    }
    $('#advTable').replaceChildren(el('div', { class: 'panel tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Asesor'), el('th', { class: 'n' }, 'Metas'), el('th', { class: 'n' }, 'Índice /100'), el('th', { class: 'n' }, 'Ventas / esperado al corte'), el('th', { class: 'n hm' }, 'Leads atendidos'), el('th', { class: 'n hm' }, 'Gestiones únicas'))), el('tbody', null, rows))));
  }

  // ---------- E. Atención
  function attention() {
    const P = D.portfolio || [];
    const p7 = P.reduce((a, r) => a + (r.pending_7d || 0), 0), p30 = P.reduce((a, r) => a + (r.pending_30d || 0), 0);
    $('#attCards').replaceChildren(
      card('Solicitudes activas', nf(p7), 'el cliente escribió en los últimos 7 días y espera respuesta del asesor'),
      card('En revisión', nf(p30 - p7), 'escribió hace 8–30 días sin respuesta: confirmar en Kommo si sigue interesado'),
      card('Situaciones confirmadas', el('span', { id: 'attConf' }, '…'), 'verificadas caso por caso en Kommo; nunca se confirman solo por falta de mensajes'));
    $('#portfolio').replaceChildren(el('div', { class: 'panel tw' }, el('table', { class: 'tbl' },
      el('thead', null, el('tr', null, el('th', null, 'Asesor'), el('th', { class: 'n' }, 'Activas (7 días)'), el('th', { class: 'n' }, 'En revisión (8–30 días)'), el('th', { class: 'n hm' }, 'Oportunidades activas'), el('th', { class: 'n hm' }, 'Cartera abierta'), el('th', { class: 'n hm' }, 'De la cual histórica'))),
      el('tbody', null, P.map((r) => el('tr', null, el('td', null, r.advisor), el('td', { class: 'n' }, el('b', null, nf(r.pending_7d))), el('td', { class: 'n' }, nf((r.pending_30d || 0) - (r.pending_7d || 0))), el('td', { class: 'n hm' }, nf(r.in_negociacion + r.in_visita + r.in_proceso)), el('td', { class: 'n hm' }, nf(r.open)), el('td', { class: 'n hm' }, `${nf(r.historical_before_coverage)} (${pct(r.open ? 100 * r.historical_before_coverage / r.open : null, 0)})`)))))),
    el('p', { class: 'hint' }, 'Cartera abierta = leads del pipeline Ventas no ganados ni perdidos, de todas las fechas. «Histórica» = creados antes del 1 oct 2026; la mayoría no tiene conversación reciente y no representa trabajo pendiente de hoy.'));
    loadIncidents();
  }
  let incN = 10;
  async function loadIncidents() {
    const r = await api('api/data' + (S.adv ? '?advisor=' + S.adv : ''));
    const I = (r.body && r.body.incidents) || [], A = (r.body && r.body.audit_cases) || [];
    const audIds = new Set(A.map((c) => c.lead_id));
    const conf = A.filter((c) => /^CONFIRMAD/.test(c.status)).length + I.filter((i) => /^CONFIRMAD/.test(i.review_status || '') && !audIds.has(i.lead_id)).length;
    if ($('#attConf')) $('#attConf').textContent = nf(conf);
    const sit = (c) => c.deleted ? 'Lead eliminado en Kommo' : c.human_reply_after_audit ? `Respondido por un asesor el ${tz(c.human_reply_after_audit)}` : c.open_hours != null ? `Sigue sin respuesta humana · ${nf(c.open_hours, 0)} h` : 'Sin mensajes nuevos del cliente desde la auditoría';
    $('#audCount').textContent = String(A.length);
    $('#audit').replaceChildren(A.length ? el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Lead'), el('th', null, 'Clasificación'), el('th', null, 'Auditoría'), el('th', null, 'Responsable actual'), el('th', null, 'Etapa actual'), el('th', null, 'Situación hoy'))),
      el('tbody', null, A.map((c) => el('tr', null, el('td', null, el('a', { href: c.kommo_url, target: '_blank', rel: 'noopener noreferrer' }, c.lead_id)), el('td', null, el('span', { class: 'lab bad' }, c.classification)), el('td', null, fd(c.audit_date)), el('td', null, c.advisor || 'Sin asesor del roster'), el('td', null, c.stage || '—'), el('td', null, sit(c)))))))
      : el('p', { class: 'mini' }, 'No hay casos confirmados por auditoría.'));
    $('#incCount').textContent = String(I.length);
    const ST = { EN_REVISION: ['mid', 'En revisión'], CONFIRMADO: ['bad', 'Confirmada'], CONFIRMADA: ['bad', 'Confirmada'], DESCARTADO: ['ok', 'Descartada'], DESCARTADA: ['ok', 'Descartada'] };
    const box = $('#incidents');
    const draw = () => box.replaceChildren(el('div', { class: 'tw' }, el('table', { class: 'tbl' }, el('thead', null, el('tr', null, el('th', null, 'Asesor'), el('th', null, 'Etapa'), el('th', { class: 'n' }, 'Horas'), el('th', null, 'Prioridad'), el('th', null, 'Estado'), el('th', null, 'Kommo'))),
      el('tbody', null, I.slice(0, incN).map((i) => el('tr', null, el('td', null, i.advisor || 'Sin asesor identificado'), el('td', null, i.stage || '—'), el('td', { class: 'n' }, nf(i.hours_open, 0)), el('td', null, el('span', { class: 'lab ' + (i.severity === 'ALTA' ? 'bad' : 'mid') }, i.severity === 'ALTA' ? 'Alta' : 'Media')), el('td', null, el('span', { class: 'lab ' + (ST[i.review_status] || ['mid'])[0] }, (ST[i.review_status] || [0, 'En revisión'])[1])), el('td', null, el('a', { href: i.kommo_url, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir caso'))))))),
      I.length > incN ? el('button', { class: 'btn ghost', onclick: () => { incN += 25; draw(); } }, `Ver más (${I.length - incN})`) : null);
    draw();
  }

  // ---------- metodología y navegación
  $('#methodBtn').addEventListener('click', () => {
    $('#methodBody').replaceChildren(el('ul', null,
      el('li', null, 'KPI oficiales: B1 (kpi.v_score_v2_3), sumados por periodo. Las fórmulas no se recalculan en el portal.'),
      el('li', null, 'Metas: diaria vigente × días laborables del asesor (lunes a sábado, sin feriados nacionales). Ventas: meta mensual prorrateada por días laborables del mes. Las metas editadas tienen fecha efectiva y no alteran meses cerrados.'),
      el('li', null, 'Metas: siete KPI con meta diaria por asesor y 45 ventas al mes por asesor. Cuando un valor tiene decimales es el ritmo esperado al corte (meta mensual × días laborables transcurridos ÷ días laborables del mes), no una meta diferente.'),
      el('li', null, 'Atención: «Solicitud activa» = el cliente escribió en los últimos 7 días sin respuesta posterior del asesor. «En revisión» = 8 a 30 días. «Confirmada» = verificada caso por caso en Kommo. La falta de mensajes visibles nunca se declara como abandono o pérdida.'),
      el('li', null, 'Ventas verificadas: primera entrada del lead a Ganado en el periodo, registrada por el asesor que hoy es responsable. Pendientes: re-entradas y ventas de otro usuario reasignadas. B1 cuenta por día al responsable actual.'),
      el('li', null, 'Leads: ID único de Kommo creado en el periodo (B1 ev.leads). Canal: origen del primer mensaje del cliente. Categoría, tienda y tipo de compra: campos de Kommo (lectura); los leads sin dato se informan aparte.'),
      el('li', null, 'Cobertura: datos desde el 1 oct 2026. Periodos anteriores se muestran como «sin cobertura», nunca como cero. Zona horaria: América/Panamá.'),
      el('li', null, 'Identidades: cada asesor se identifica por su ID de Kommo y sus fechas de alta/baja en el roster oficial. Las ventas registradas por usuarios fuera del roster se marcan para conciliación.')));
    $('#method').showModal();
  });
  $('#methodClose').addEventListener('click', () => $('#method').close());
  const tabs = [...document.querySelectorAll('.tabs a')];
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) tabs.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.sec').forEach((s) => io.observe(s));
  boot();
})();
