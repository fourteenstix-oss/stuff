{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pad = n => String(n).padStart(2, '0');
const iso = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const asDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysTo = s => Math.round((asDate(s) - asDate(iso())) / 864e5);
const dayName = s => { const n = daysTo(s); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : asDate(s).toLocaleDateString(undefined, { weekday: 'long' }); };
const shortDate = s => asDate(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const mins = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' hr' + (m % 60 ? ' ' + m % 60 + ' min' : '');

/* ---------- Ingredients, units and meals ---------- */
const WT = { lb: 453.6, oz: 28.35, g: 1, kg: 1000 }, VOL = { cup: 236.6, tbsp: 14.79, tsp: 4.93, 'fl oz': 29.57, qt: 946.4, ml: 1, l: 1000 };
const CATS = ['Produce', 'Meat and fish', 'Fridge', 'Grains and bread', 'Cans and jars', 'Freezer', 'Baking', 'Other', 'Staples'];
const ING = {};
for (const l of CATALOG.trim().split('\n')) {
  const [id, n, cat, base, u, typ, ex] = l.split('|'), units = {};
  for (const e of (ex || '').split(',').filter(Boolean)) { const [k, v] = e.split(':'); units[k] = +v; }
  ING[id] = { id, n, cat, base, u, typ: +typ, units, st: cat === 'Staples' };
}
const ing = id => {
  if (ING[id]) return ING[id];
  const c = S['c-' + id];
  return { id, n: c ? c.n : 'unknown item', cat: 'Other', base: c ? c.base : 'ct', u: c ? c.u : 'each', typ: 1, units: {} };
};
const unitsOf = i => {
  const o = {};
  if (i.base === 'ct') o[i.u] = 1;
  if (i.base === 'g') { Object.assign(o, WT); const c = i.units.cup; if (c) { o.cup = c; o.tbsp = c / 16; o.tsp = c / 48; } }
  if (i.base === 'ml') Object.assign(o, VOL);
  return Object.assign(o, i.units);
};
const fac = (i, u) => unitsOf(i)[u] || unitsOf(i)[i.u];
const single = n => n.replace(/\(e?s\)/g, ''), plural = n => n.replace(/\((e?s)\)/g, '$1');
const PL = { cup: 'cups', can: 'cans', clove: 'cloves', slice: 'slices', head: 'heads', bunch: 'bunches', stalk: 'stalks', loaf: 'loaves', box: 'boxes', jar: 'jars', carton: 'cartons', stick: 'sticks', block: 'blocks', link: 'links', leaf: 'leaves' };
const FR = [[0, ''], [1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾'], [1, '']];
const WHOLE = new Set(['each', 'can', 'slice', 'head', 'bunch', 'clove', 'stalk', 'leaf', 'loaf', 'box', 'jar', 'carton', 'stick', 'block', 'link', 'dozen', 'g', 'ml']);
/* up = round up, for amounts to buy */
function num(q, u, up) {
  if (up && WHOLE.has(u)) return String(Math.ceil(q - .02));
  const w = Math.floor(q + 1e-6), f = Math.max(0, q - w);
  const p = up ? FR.find(x => x[0] >= f - .02) : FR.reduce((a, b) => Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a);
  const W = p[0] === 1 ? w + 1 : w;
  if (!W && !p[1]) return q > 0 ? (up ? '¼' : 'under ¼') : '0';
  return (W || '') + p[1];
}
const amt = (i, base, u, up) => { u = unitsOf(i)[u] ? u : i.u; const q = base / fac(i, u); return num(q, u, up) + (u === 'each' ? '' : ' ' + (q > 1.01 && PL[u] || u)); };
const amtName = (i, base, u, up) => amt(i, base, u, up) + ' ' + (u === 'each' && Math.ceil(base - .02) <= 1 ? single(i.n) : plural(i.n));
/* what you'd actually pick up in the store, as a base amount */
const buyBase = (i, base, u) => { const f = fac(i, u), q = base / f; return (WHOLE.has(u) ? Math.ceil(q - .02) : Math.ceil(q * 4 - .08) / 4) * f; };

const BUILT = [];
{ const L = RECIPES.trim().split('\n');
  for (let k = 0; k < L.length; k += 3) {
    const [id, n, type, a, t, c] = L[k].split('|');
    BUILT.push({ id, n, type, a: +a, t: +t, c, steps: L[k + 2].split(' / '), ing: L[k + 1].split(';').map(x => {
      x = x.trim(); const opt = x[0] === '?'; const [ids, q, ...u] = x.replace('?', '').split(' ');
      const alt = ids.split('/'); return { ids: alt, q: +q, u: u.join(' ') || ING[alt[0]].u, opt };
    }) });
  } }

/* ---------- Saved data: one small record per item ----------
   i-<ing> pantry {q,u,exp,smp} | s-<ing> staple {on} | c-<id> custom ingredient | m-<id> own meal
   p-<id> planned {d,r} | x-<src>_<ing> extra to buy {src,ing,q,u} | t-<ing> ticked in store {q}
   f-<meal> favorite | h-<meal> cooked {n,last} | avoid {ids} */
let S = {}, dirty = {}, uid = '', db = null, ready = false, undo = null, tx = null;
const KEY = 'what-can-we-cook-v1', UIKEY = KEY + '-ui';
const keys = p => Object.keys(S).filter(k => k.startsWith(p) && !S[k].gone);
try { const c = JSON.parse(localStorage.getItem(KEY)); if (c) { S = c.S || {}; dirty = c.dirty || {}; uid = c.uid || ''; } } catch (e) {}
const cache = () => { try { localStorage.setItem(KEY, JSON.stringify({ S, dirty, uid })); } catch (e) {} };
function write(k, v) {
  if (tx && !(k in tx)) tx[k] = S[k] || null;
  if (v) S[k] = { ...v, at: Date.now() }; else delete S[k];
  dirty[k] = Date.now(); if (db) push(k);
}
function act(label, fn) {
  if (!ready) return;
  tx = {}; fn(); undo = tx; tx = null; cache(); render(); if (label) toast(label);
}
const busy = {}; let failed = false;
async function push(k) {
  if (busy[k]) return; busy[k] = true;
  while (dirty[k]) {
    const stamp = dirty[k], v = S[k];
    try { const d = db.doc(`data/users/${uid}/${k}`); await (v ? d.set(v) : d.delete()); if (dirty[k] === stamp) delete dirty[k]; if (failed) { failed = false; msg(''); } }
    catch (e) { failed = true; msg('Not saved to your account yet. Trying again shortly; keep this page open.'); await new Promise(r => setTimeout(r, 6000)); }
  }
  busy[k] = false; cache();
}
const msg = t => { $('msg').innerHTML = t ? `<div class="w">${esc(t)}</div>` : ''; };
function toast(t) { const b = $('toast'); b.firstElementChild.textContent = t; b.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => b.hidden = true, 9000); }

/* ---------- Matching meals to the pantry ---------- */
const meals = () => [...BUILT, ...keys('m-').map(k => ({ ...S[k], id: k.slice(2), own: true }))];
const mealBy = id => meals().find(r => r.id === id);
const avoidIds = () => S.avoid ? S.avoid.ids : [];
const stapleOn = id => S['s-' + id] ? S['s-' + id].on : ['salt', 'pepper', 'oil'].includes(id);
const stockNow = () => { const o = {}; for (const k of keys('i-')) o[k.slice(2)] = S[k].q; return o; };
/* Checks a meal against stock and takes what it uses out of that stock.
   Required ingredients go first; optional ones only get what nothing else needs.
   pick = choices already shopped for, so a planned meal doesn't switch to food bought for another. */
function check(r, stock) { const e = allot(r, stock); return e && addOptional(r, stock, e); }
const addOptional = (r, stock, e) => ({ items: [...e.items, ...allot(r, stock, [], true).items], miss: e.miss });
function allot(r, stock, pick = [], optional = false) {
  const av = avoidIds(), out = [];
  for (const x of r.ing) {
    if (!!x.opt !== optional) continue;
    const ok = x.ids.filter(i => !av.includes(i)); if (!ok.length) { if (x.opt) continue; return null; }
    const tries = ok.map(id => {
      const i = ing(id), need = x.q * fac(i, x.u);
      if (i.st) return { id, need, have: stapleOn(id) ? need : 0, st: true };
      return { id, need, have: Math.min(stock[id] || 0, need) };
    }).map(t => ({ ...t, short: t.need - t.have > t.need * .02 ? t.need - t.have : 0 }));
    const b = tries.find(t => !t.short && pick.includes(t.id)) || tries.find(t => !t.short) || tries.reduce((a, t) => t.have / t.need > a.have / a.need + .001 ? t : a);
    if (!b.st && (!x.opt || !b.short)) stock[b.id] = Math.max(0, (stock[b.id] || 0) - b.have);
    out.push({ ...b, u: x.u, opt: x.opt, alts: ok.filter(i => i !== b.id) });
  }
  return { items: out, miss: out.filter(i => i.short && !i.opt) };
}
const planned = () => keys('p-').map(k => ({ k, ...S[k] })).filter(p => mealBy(p.r)).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.at0 || a.at) - (b.at0 || b.at));
function model() {
  const stock = stockNow(), plan = planned().map(p => { const r = mealBy(p.r); return { ...p, r, ev: allot(r, stock, p.pick) }; });
  for (const p of plan) p.ev = p.ev ? addOptional(p.r, stock, p.ev) : { items: [], miss: [], avoided: true };
  return { plan, stock };
}
const soon = id => { const i = S['i-' + id]; return i && i.q > 0 && i.exp && daysTo(i.exp) >= 0 && daysTo(i.exp) <= 4 ? i.exp : ''; };
const past = id => { const i = S['i-' + id]; return i && i.q > 0 && i.exp && daysTo(i.exp) < 0; };
const usesSoon = ev => ev.items.filter(i => i.have > 0 && soon(i.id));
const MEAT = id => ing(id).cat === 'Meat and fish' || id === 'tuna' || id === 'worc';
const meatless = r => r.ing.every(x => x.opt || !x.ids.some(MEAT));
/* lower is better */
const score = ev => ev.miss.reduce((s, m) => s + (ing(m.id).st ? .6 : .5 + .5 * m.short / m.need), 0) - .45 * Math.min(3, usesSoon(ev).length);
const rate = M => meals().map(r => { const p = M.plan.find(p => p.r.id === r.id); return { r, p, ev: p ? p.ev : check(r, { ...M.stock }) }; }).filter(x => x.ev && !x.ev.avoided);

function shopping(M) {
  const L = {}, add = (id, q, u, why) => { const e = L[id] ||= { id, q: 0, u, why: new Set() }; e.q += q; e.why.add(why); };
  for (const p of M.plan) for (const m of p.ev.miss) add(m.id, m.short, ing(m.id).st ? m.u : (S['i-' + m.id]?.u || m.u), p.r.n);
  for (const k of keys('x-')) { const x = S[k]; add(x.ing, x.q, x.u, x.src === 'me' ? 'added by you' : mealBy(x.src)?.n || 'added by you'); }
  return Object.values(L).map(e => ({ ...e, i: ing(e.id), buy: S['t-' + e.id]?.q ?? buyBase(ing(e.id), e.q, e.u), tick: !!S['t-' + e.id] }));
}

/* ---------- Drawing ---------- */
function plate(r) {
  let s = [...r.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const [b, ...t] = (r.c || 'e9a72c 4f8a35 d8401f fff0d0').split(' '); let o = '';
  for (let k = 0; k < 17; k++) {
    const a = k * 2.4 + rnd(), d = Math.sqrt((k + .4) / 17) * 23, x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d, z = 3.6 + rnd() * 3, f = '#' + t[k % 3], T = `transform="rotate(${rnd() * 180 | 0} ${x.toFixed(1)} ${y.toFixed(1)})"`;
    o += k % 3 === 0 ? `<rect x="${(x - z).toFixed(1)}" y="${(y - z * .6).toFixed(1)}" width="${(z * 2).toFixed(1)}" height="${(z * 1.2).toFixed(1)}" rx="2.4" fill="${f}" ${T}/>` : k % 3 === 1 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(z * .85).toFixed(1)}" fill="${f}"/>` : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${z.toFixed(1)}" ry="${(z * .45).toFixed(1)}" fill="${f}" ${T}/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="52" cy="54" r="45" fill="#2a1210" opacity=".16"/><circle cx="50" cy="50" r="46" fill="#fffaf7" stroke="#dccbc6"/><circle cx="50" cy="50" r="35" fill="#f0e2dd"/><circle cx="50" cy="49" r="31" fill="#${b}"/>${o}<path d="M23 38a30 30 0 0 1 20-17" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/></svg>`;
}
const missText = m => esc(amtName(ing(m.id), m.short, m.u, true));
const times = r => `<b>${mins(r.a)}</b> active, <b>${mins(r.t)}</b> total`;
const heart = r => `<button class="fav" data-a="fav" data-k="${esc(r.id)}" aria-pressed="${!!S['f-' + r.id]}" aria-label="Favorite: ${esc(r.n)}"><svg viewBox="0 0 24 24"><path d="M12 20S3.5 15 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/></svg></button>`;
function card({ r, p, ev }) {
  const n = ev.miss.length, u = usesSoon(ev), sw = ev.items.filter(i => !i.short && i.id !== r.ing.find(x => x.ids.includes(i.id)).ids[0] && !i.opt);
  return `<article class="meal">${plate(r)}<div><button class="name" data-a="open" data-k="${esc(r.id)}">${esc(r.n)}</button><p class="time">${times(r)}</p>
  ${n ? `<ul class="miss" aria-label="Missing">${ev.miss.map(m => `<li>${missText(m)}</li>`).join('')}</ul>` : '<p class="ok">You have everything</p>'}
  ${sw.length ? `<p class="soft">Using your ${esc(sw.map(i => plural(ing(i.id).n)).join(', '))}</p>` : ''}
  ${u.length ? `<span class="tag">Uses up ${esc(plural(ing(u[0].id).n))}${u.length > 1 ? ` and ${u.length - 1} more` : ''}</span>` : ''}${p ? `<p class="soft">Planned for ${esc(dayName(p.d))}</p>` : ''}</div>${heart(r)}</article>`;
}
let ui = { q: '', ft: '', fa: '', so: '', fb: false, fl: false, fd: false, fm: false, ff: false };
try { Object.assign(ui, JSON.parse(localStorage.getItem(UIKEY)) || {}); } catch (e) {}
const VIEWS = ['meals', 'pantry', 'plan', 'shopping'];
const view = () => VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'meals';

function render() {
  const foc = document.activeElement?.dataset, sel = foc?.a && $('main').contains(document.activeElement) && `[data-a="${foc.a}"][data-k="${CSS.escape(foc.k || '')}"]`;
  const v = view(), M = model(), shop = shopping(M), all = rate(M);
  for (const x of VIEWS) $('v-' + x).hidden = x !== v;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('np').textContent = M.plan.length || ''; $('ns').textContent = shop.length || ''; $('nav').textContent = avoidIds().length ? ` (${avoidIds().length})` : '';
  ({ meals: drawMeals, pantry: drawPantry, plan: drawPlan, shopping: drawShop })[v](M, shop, all);
  if (sel) $('main').querySelector(sel)?.focus({ preventScroll: true });
}
const head = (t, s) => { $('title').textContent = t; $('sub').textContent = s; };
const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

function drawMeals(M, shop, all) {
  const q = ui.q.trim().toLowerCase(), types = [ui.fb && 'Breakfast', ui.fl && 'Lunch', ui.fd && 'Dinner'].filter(Boolean);
  let L = all.filter(({ r }) => (!q || q.split(/\s+/).every(w => (r.n + ' ' + r.ing.flatMap(x => x.ids).map(i => plural(ing(i).n)).join(' ')).toLowerCase().includes(w)))
    && (!ui.ft || r.t <= +ui.ft) && (!ui.fa || r.a <= +ui.fa) && (!types.length || types.includes(r.type)) && (!ui.fm || meatless(r)) && (!ui.ff || S['f-' + r.id]));
  const by = { t: (a, b) => a.r.t - b.r.t, a: (a, b) => a.r.a - b.r.a, n: (a, b) => a.r.n.localeCompare(b.r.n) }[ui.so] || ((a, b) => score(a.ev) - score(b.ev) || a.r.t - b.r.t);
  L.sort(by);
  const now = L.filter(x => !x.ev.miss.length), near = L.filter(x => x.ev.miss.length && x.ev.miss.length <= 3), far = L.filter(x => x.ev.miss.length > 3);
  const has = keys('i-').some(k => S[k].q > 0);
  const nAll = all.filter(x => !x.ev.miss.length).length;
  head(has ? `You can make ${pl(nAll, 'meal')} now` : 'What can we cook', has ? `Every meal is sized for 6 servings.${M.plan.length ? ' Ingredients for planned meals are already set aside.' : ''}` : 'Add what you have, and see which meals for 6 you can make and what the others still need.');
  let h = has ? '' : `<section class="empty">${plate({ id: 'start' })}<h2>Start with your kitchen</h2><p>Tell the app what's on hand and how much. It keeps the count as you shop and cook.</p><div class="row"><button class="go" data-a="go" data-k="pantry">Add ingredients</button><button data-a="sample">Try a sample kitchen</button></div></section>`;
  if (now.length) h += `<section><h2>Ready to cook</h2><div class="meals">${now.map(card).join('')}</div></section>`;
  const one = {};
  for (const x of L) if (x.ev.miss.length === 1) { const m = x.ev.miss[0], e = one[m.id] ||= { ...m, r: [] }; e.r.push(x.r.n); if (m.short > e.short) { e.short = m.short; e.u = m.u; } }
  const top = Object.values(one).sort((a, b) => b.r.length - a.r.length).slice(0, 4);
  if (has && top.length) h += `<section class="unlock"><h2>One ingredient away</h2><ul>${top.map(e => `<li><span><b>${cap(missText(e))}</b><br>${esc(e.r.length > 2 ? `gets you ${e.r.length} meals, such as ${e.r[0].toLowerCase()}` : 'gets you ' + e.r.join(' and ').toLowerCase())}</span><button data-a="buy1" data-k="${esc(e.id)}" data-q="${e.short}" data-u="${esc(e.u)}">Add to list</button></li>`).join('')}</ul></section>`;
  if (near.length) h += `<section><h2>Missing 1 to 3 things</h2><p class="soft">The amounts shown are what you still need.</p><div class="meals">${near.map(card).join('')}</div></section>`;
  if (far.length) h += `<section><h2>Needs a bigger shop</h2><div class="meals">${far.map(card).join('')}</div></section>`;
  if (!L.length) h += `<section class="empty"><h2>No meals match</h2><p>Loosen a filter or clear the search.</p><div class="row"><button data-a="clearf">Clear filters</button></div></section>`;
  $('meals').innerHTML = h;
}

function drawPantry() {
  const it = keys('i-').map(k => ({ ...S[k], i: ing(k.slice(2)) })), live = it.filter(x => x.q > 0), smp = it.some(x => x.smp);
  head('Your pantry', live.length ? `${pl(live.length, 'ingredient')} on hand. Tap an amount to change it, its unit or its use-by date.` : 'Nothing here yet. Add your first ingredient, or tap a common one below it.');
  const row = x => { const id = esc(x.i.id), d = x.exp && x.q > 0 ? daysTo(x.exp) : null;
    return `<li><span class="grow">${esc(cap(plural(x.i.n)))}${d == null ? '' : d < 0 ? '<br><span class="no">Past its use-by date</span>' : d <= 4 ? `<br><span class="tag" style="margin:0">Use by ${esc(dayName(x.exp).replace(/^T(oday|omorrow)/, 't$1'))}</span>` : `<br><span class="soft">Use by ${esc(shortDate(x.exp))}</span>`}</span>
    <span class="step"><button data-a="dec" data-k="${id}" aria-label="Less ${esc(plural(x.i.n))}">−</button><button class="amt" data-a="amt" data-k="${id}">${x.q > 0 ? esc(amt(x.i, x.q, x.u)) : 'out'}</button><button data-a="inc" data-k="${id}" aria-label="More ${esc(plural(x.i.n))}">+</button></span></li>`; };
  let h = smp ? `<div class="row sp" style="margin-bottom:18px"><span class="soft">This kitchen includes made-up sample items.</span><button data-a="unsample">Clear sample items</button></div>` : '';
  const srt = a => a.sort((x, y) => x.i.n.localeCompare(y.i.n));
  h += '<div class="cols">' + CATS.slice(0, -1).map(c => { const l = srt(live.filter(x => x.i.cat === c)); return l.length ? `<section><h3>${c}</h3><ul class="list">${l.map(row).join('')}</ul></section>` : ''; }).join('');
  const out = srt(it.filter(x => !(x.q > 0))); if (out.length) h += `<section><h3>Used up</h3><ul class="list">${out.map(row).join('')}</ul></section>`;
  h += '</div>';
  h += `<section><h2>Staples</h2><p class="soft">Turn on what you keep stocked. These aren't measured, so check the jar before you cook. Salt, pepper and oil start on.</p><div class="chips">${Object.values(ING).filter(i => i.st).map(i => `<button data-a="staple" data-k="${i.id}" aria-pressed="${stapleOn(i.id)}">${esc(cap(i.n))}</button>`).join('')}</div></section>`;
  if (!live.length) h += `<div class="row" style="margin-top:24px"><button data-a="sample">Try a sample kitchen</button></div>`;
  $('pantry').innerHTML = h; suggest();
}

function drawPlan(M, shop, all) {
  head('Plan the week', 'Each planned meal sets its ingredients aside, so nothing gets counted twice. What you are short on goes to the shopping list.');
  const opts = all.filter(x => !x.p).sort((a, b) => score(a.ev) - score(b.ev)), grp = (t, l) => l.length ? `<optgroup label="${t}">${l.map(x => `<option value="${esc(x.r.id)}">${esc(x.r.n)} (${mins(x.r.t)})</option>`).join('')}</optgroup>` : '';
  const og = grp('Ready to cook', opts.filter(x => !x.ev.miss.length)) + grp('Missing 1 to 3 things', opts.filter(x => x.ev.miss.length && x.ev.miss.length < 4)) + grp('Needs a bigger shop', opts.filter(x => x.ev.miss.length > 3));
  const item = p => `<div class="pm">${plate(p.r)}<div><button class="txt" style="color:inherit;padding:0;text-align:left;min-height:0" data-a="open" data-k="${esc(p.r.id)}"><h3>${esc(p.r.n)}</h3></button><p class="time">${times(p.r)}</p>${p.ev.avoided ? '<p class="no">Contains a food you avoid</p>' : p.ev.miss.length ? `<p class="no">Still need ${pl(p.ev.miss.length, 'item')}</p><p class="soft">${p.ev.miss.map(missText).join(', ')}</p>` : '<p class="ok">You have everything</p>'}</div><div class="row"><button data-a="cook" data-k="${esc(p.k)}">Cooked it</button><button class="txt" data-a="unplan" data-k="${esc(p.k)}">Remove</button></div></div>`;
  const old = M.plan.filter(p => daysTo(p.d) < 0); let h = `<div class="row"><button class="go" data-a="auto">Fill empty days for me</button>${M.plan.length ? '<button data-a="clearplan">Clear plan</button>' : ''}</div><p class="soft" style="margin-top:8px">Picks dinners that use what you have, soonest use-by dates first.</p>`;
  if (old.length) h += `<div class="day"><div><h3>Earlier</h3><p class="soft">Cooked or skipped?</p></div><div>${old.map(item).join('')}</div></div>`;
  for (let n = 0; n < 7; n++) { const d = iso(n); h += `<div class="day"><div><h3>${esc(dayName(d))}</h3><p class="soft">${esc(shortDate(d))}</p></div><div>${M.plan.filter(p => p.d === d).map(item).join('')}<select data-plan="${d}" aria-label="Add a meal for ${esc(dayName(d))}"><option value="">Add a meal</option>${og}</select></div></div>`; }
  $('v-plan').innerHTML = h;
}

function drawShop(M, shop) {
  head('Shopping list', shop.length ? 'Tick things off in the store, then put them away and your pantry updates.' : 'Nothing to buy. Plan a meal or add a meal\'s missing ingredients to fill this list.');
  const n = shop.filter(x => x.tick).length;
  let h = `<form class="row" id="shopf" style="align-items:end;margin-bottom:22px"><label class="grow">Add something else<input id="sn" list="dl" autocomplete="off" required placeholder="e.g. bananas"></label><button>Add</button></form>`;
  if (shop.length) h += `<div class="row"><button class="go" data-a="putaway" ${n ? '' : 'disabled'}>Put ${n || ''} ticked in pantry</button><button data-a="copy">Copy list</button></div><div class="cols" style="margin-top:22px">` + CATS.map(c => { const l = shop.filter(x => x.i.cat === c); return l.length ? `<section><h3>${c}</h3><ul class="list">${l.map(x => `<li><input type="checkbox" class="tick" id="tk-${esc(x.id)}" data-a="tick" data-k="${esc(x.id)}" data-q="${x.buy}" ${x.tick ? 'checked' : ''}><label class="grow" for="tk-${esc(x.id)}" style="font-size:16px;padding:6px 0;${x.tick ? 'opacity:.6;text-decoration:line-through' : ''}">${esc(cap(plural(x.i.n)))}<br><span class="soft" style="font-weight:400">for ${esc([...x.why].join(', '))}</span></label>${x.i.st ? `<span class="soft">need ${esc(amt(x.i, x.q, x.u, true))}</span>` : `<button class="txt" data-a="buyamt" data-k="${esc(x.id)}" data-q="${x.buy}" data-u="${esc(x.u)}" aria-label="Change amount of ${esc(plural(x.i.n))}">${esc(amt(x.i, x.buy, x.u, true))}</button>`}${keys('x-').some(k => S[k].ing === x.id) ? `<button class="txt" data-a="unlist" data-k="${esc(x.id)}">Remove</button>` : ''}</li>`).join('')}</ul></section>` : ''; }).join('') + '</div><p class="soft">Bought a bigger pack? Tap the amount and enter what you got.</p>';
  $('v-shopping').innerHTML = h;
}

/* ---------- Dialogs ---------- */
const X = '<button data-a="close" aria-label="Close">Close</button>';
function show(h) { $('dlgb').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; }
function openMeal(id) {
  const x = rate(model()).find(x => x.r.id === id) || (mealBy(id) && { r: mealBy(id), ev: { items: [], miss: [] } }); if (!x) return;
  const { r, p, ev } = x, H = S['h-' + id];
  show(`<div class="hd">${plate(r)}<div><h2>${esc(r.n)}</h2><div class="big"><span><b>${mins(r.a)}</b>active</span><span><b>${mins(r.t)}</b>total</span><span><b>6</b>servings</span></div></div>${X}</div>
  ${H ? `<p class="soft" style="margin-top:10px">Made ${pl(H.n, 'time')}, last on ${esc(shortDate(H.last))}.</p>` : ''}
  <div class="row" style="margin-top:16px"><button class="go" data-a="cook" data-k="${esc(p ? p.k : 'r:' + id)}">Cooked it</button>${p ? `<button data-a="unplan" data-k="${esc(p.k)}">Take off plan</button>` : ''}${ev.miss.length && !p ? `<button class="yel" data-a="buyall" data-k="${esc(id)}">Add ${ev.miss.length} missing to list</button>` : ''}
  <label class="sr" for="dday">Day</label><select id="dday" data-r="${esc(id)}" data-p="${p ? esc(p.k) : ''}" style="width:auto"><option value="">${p ? `Planned ${esc(dayName(p.d))}: move` : 'Plan for a day'}</option>${[0, 1, 2, 3, 4, 5, 6].map(n => `<option value="${iso(n)}">${esc(dayName(iso(n)))}</option>`).join('')}</select>${r.own ? `<button data-a="edit" data-k="${esc(id)}">Edit</button><button class="txt" data-a="delmeal" data-k="${esc(id)}">Delete</button>` : ''}</div>
  <section><h3>Ingredients</h3><ul class="ing">${ev.items.map(i => { const g = ing(i.id); return `<li><span>${esc(amtName(g, i.need, i.u))}${i.opt ? ' <span class="soft">optional</span>' : ''}${i.alts.length ? `<br><span class="soft">or ${esc(i.alts.map(a => plural(ing(a).n)).join(' or '))}</span>` : ''}</span><span class="${i.short ? 'no' : 'ok'}">${i.short ? `need ${i.have > 0 ? esc(amt(g, i.short, i.u, true)) + ' more' : esc(amt(g, i.short, i.u, true))}` : i.st ? 'stocked' : 'have it'}</span></li>`; }).join('')}</ul></section>
  <section><h3>Method</h3><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join('') || '<li>No steps written yet.</li>'}</ol></section>`);
}
const unitOpts = (i, sel) => Object.keys(unitsOf(i)).map(u => `<option ${u === sel ? 'selected' : ''}>${esc(u)}</option>`).join('');
const dec = n => String(Math.round(n * 100) / 100);
function amtDialog(id, q, u, exp, mode) {
  const i = ing(id);
  show(`<form id="amtf" data-k="${esc(id)}" data-m="${mode}"><div class="row sp"><h2>${esc(cap(plural(i.n)))}</h2>${X}</div><div class="row" style="margin-top:16px;align-items:end"><label style="width:110px">Amount<input id="mq" type="number" inputmode="decimal" min="0" step="any" required value="${dec(q / fac(i, u))}"></label><label style="width:120px">Unit<select id="mu">${unitOpts(i, unitsOf(i)[u] ? u : i.u)}</select></label>${mode === 'i' ? `<label style="width:170px">Use by<input id="mx" type="date" value="${esc(exp || '')}"></label>` : ''}</div><div class="row" style="margin-top:18px"><button class="go">Save</button>${mode === 'i' ? `<button type="button" class="txt" data-a="delitem" data-k="${esc(id)}">Remove from pantry</button>` : ''}</div></form>`);
  $('mq').select();
}
function avoidDialog() {
  const a = avoidIds();
  show(`<div class="row sp"><h2>Foods to avoid</h2>${X}</div><p style="margin-top:8px">Meals that need these are hidden, and swaps are used where there is one. This goes by ingredient name only. For allergies, always check package labels.</p>${[...CATS].map(c => { const l = [...Object.values(ING), ...keys('c-').map(k => ing(k.slice(2)))].filter(i => i.cat === c); return l.length ? `<section><h3>${c}</h3><div class="chips">${l.map(i => `<button data-a="av" data-k="${esc(i.id)}" aria-pressed="${a.includes(i.id)}">${esc(cap(plural(i.n)))}</button>`).join('')}</div></section>` : ''; }).join('')}`);
}
let ed = null;
const blank = () => ({ n: '', q: '', u: '' });
function editMeal(id) {
  const r = id && mealBy(id);
  ed = r ? { id, n: r.n, type: r.type, a: r.a, t: r.t, steps: r.steps.join('\n'), rows: r.ing.map(x => ({ n: plural(ing(x.ids[0]).n), q: x.q, u: x.u, opt: x.opt })) } : { n: '', type: 'Dinner', a: '', t: '', steps: '', rows: [blank(), blank(), blank()] };
  drawEdit();
}
const ALLU = ['each', 'lb', 'oz', 'cup', 'tbsp', 'tsp', 'g', 'ml'];
const rowUnits = r => { const i = findIng(r.n); const l = i ? Object.keys(unitsOf(i)) : ALLU; if (!l.includes(r.u)) r.u = i ? i.u : 'each'; return l.map(u => `<option ${u === r.u ? 'selected' : ''}>${esc(u)}</option>`).join(''); };
function drawEdit() {
  show(`<form id="edf"><div class="row sp"><h2>${ed.id ? 'Edit meal' : 'Add your own meal'}</h2>${X}</div><p style="margin-top:6px">Enter amounts for 6 servings.</p>
  <label style="margin-top:14px">Name<input id="e-n" required maxlength="80" value="${esc(ed.n)}"></label>
  <div class="row" style="margin-top:10px"><label class="grow">Type<select id="e-type">${['Breakfast', 'Lunch', 'Dinner'].map(t => `<option ${t === ed.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="grow">Active minutes<input id="e-a" type="number" min="1" required value="${esc(ed.a)}"></label><label class="grow">Total minutes<input id="e-t" type="number" min="1" required value="${esc(ed.t)}"></label></div>
  <h3 style="margin-top:18px">Ingredients</h3>${ed.rows.map((r, k) => `<div class="ir"><input id="r-n-${k}" list="dl" aria-label="Ingredient ${k + 1}" placeholder="Ingredient" value="${esc(r.n)}"><input id="r-q-${k}" type="number" min="0.01" step="any" aria-label="Amount ${k + 1}" placeholder="Amt" value="${esc(r.q)}"><select id="r-u-${k}" aria-label="Unit ${k + 1}">${rowUnits(r)}</select><button type="button" data-a="delrow" data-k="${k}" aria-label="Remove ingredient ${k + 1}">×</button></div>`).join('')}
  <button type="button" class="txt" data-a="addrow">Add ingredient</button>
  <label style="margin-top:12px">Steps, one per line<textarea id="e-steps" rows="6">${esc(ed.steps)}</textarea></label><p class="no" id="e-err" role="alert"></p><button class="go" style="margin-top:14px">Save meal</button></form>`);
}

/* ---------- Actions ---------- */
const norm = s => s.toLowerCase().replace(/\(e?s\)/g, '').replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/).map(w => w.replace(/(?<=o)es$|(?<!s)s$/, '')).join(' ');
const everyIng = () => [...Object.values(ING), ...keys('c-').map(k => ing(k.slice(2)))];
const findIng = n => { const q = norm(n || ''); return q ? everyIng().find(i => norm(i.n) === q || norm(i.n.replace(/ \([^)]*(oz|cod)[^)]*\)|, .*$/g, '')) === q) : null; };
const matches = n => { const q = norm(n).split(' '); return everyIng().filter(i => q.every(w => norm(i.n).includes(w))); };
function newIng(n, u) { const id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), base = WT[u] ? 'g' : VOL[u] ? 'ml' : 'ct'; write('c-' + id, { n: n.trim().slice(0, 60), base, u: base === 'ct' ? 'each' : u }); return ing(id); }
function stockUp(id, base, u, exp, extra) {
  const i = ing(id); if (i.st) return write('s-' + id, { on: true });
  const o = S['i-' + id] || {}, left = o.q > 0 ? o.q : 0, e = [left && o.exp, exp].filter(Boolean).sort()[0];
  const v = { q: left + base, u }; if (e) v.exp = e; if (extra) v.smp = true; write('i-' + id, v);
}
function suggest() {
  const n = $('an').value, i = findIng(n), keep = $('au').value, have = new Set(keys('i-').map(k => k.slice(2)));
  $('au').innerHTML = i ? unitOpts(i, unitsOf(i)[keep] && suggest.id === i.id ? keep : i.u) : ALLU.map(u => `<option ${u === keep ? 'selected' : ''}>${u}</option>`).join('');
  suggest.id = i?.id; $('aq').disabled = $('ax').disabled = !!i?.st;
  const m = n.trim() ? matches(n).filter(x => x !== i).slice(0, 8) : ['gbeef', 'chbreast', 'egg', 'milk', 'cheddar', 'butter', 'rice', 'spag', 'potato', 'onion', 'garlic', 'carrot', 'blackb', 'crushed'].filter(x => !have.has(x)).slice(0, 9).map(ing);
  $('sug').innerHTML = m.map(x => `<button type="button" data-a="pick" data-k="${esc(x.id)}">${esc(cap(plural(x.n)))}</button>`).join('');
  $('ahint').textContent = i?.st ? 'A staple: adding it just marks it as stocked.' : n.trim() && !i ? (m.length ? 'Pick a match so the built-in meals can use it, or add it under your own name.' : 'New ingredient. Only meals you write yourself will use it.') : '';
}
const markBought = ids => { for (const k of keys('x-')) if (ids.includes(S[k].ing)) write(k); for (const i of ids) if (S['t-' + i]) write('t-' + i); };
const plan = (r, d, k) => { write('p-' + (k || Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), { r, d }); for (const x of keys('x-')) if (S[x].src === r) write(x); };
const list = (src, id, q, u) => { const k = `x-${src}_${id}`; write(k, { src, ing: id, q, u }); };
function cook(k) {
  const p = k.startsWith('p-') ? S[k] : null, id = p ? p.r : k.slice(2), r = mealBy(id), M = model(), ev = p ? M.plan.find(x => x.k === k).ev : check(r, stockNow());
  act(`${r.n} cooked. Pantry updated.`, () => {
    if (ev) for (const i of ev.items) if (!i.st && i.have > 0 && !(i.opt && i.short)) { const o = S['i-' + i.id], q = o.q - i.have, v = { ...o, q: q < i.need * .02 ? 0 : q }; if (!v.q) delete v.exp; write('i-' + i.id, v); }
    if (p) write(k); const h = S['h-' + id]; write('h-' + id, { n: (h?.n || 0) + 1, last: iso() });
  });
  $('dlg').close();
}
function autoPlan() {
  const have = new Set(model().plan.map(p => p.d)); let n = 0;
  act('', () => { for (let k = 0; k < 7; k++) { if (have.has(iso(k))) continue;
    const M = model(), c = rate(M).filter(x => !x.p && x.r.type === 'Dinner' && (!ui.fm || meatless(x.r))).sort((a, b) => score(a.ev) - score(b.ev) || a.r.a - b.r.a)[0];
    if (!c) break; plan(c.r.id, iso(k)); n++; } });
  toast(n ? `Planned ${pl(n, 'dinner')}.` : 'Every day already has a meal.');
}
const A = {
  close: () => $('dlg').close(), open: openMeal, go: k => { location.hash = k; }, avoid: avoidDialog, edit: k => { if (ready) editMeal(k); },
  undo() { const t = undo; undo = null; $('toast').hidden = true; if (t) act('', () => { for (const k in t) write(k, t[k]); }); undo = null; },
  fav: k => act('', () => write('f-' + k, S['f-' + k] ? null : { on: true })),
  sample: () => act('Sample kitchen loaded.', () => { for (const l of SAMPLE.split(';')) { const [id, q, u, d] = l.split(' '), i = ing(id), un = u || i.u; if (!(S['i-' + id]?.q > 0)) stockUp(id, q * fac(i, un), un, d && iso(+d), true); } for (const s of ['cumin', 'chilip', 'ital', 'garlicp', 'paprika', 'thyme', 'soy', 'vinegar', 'ketchup', 'mustard', 'bakingp', 'cinn']) if (!S['s-' + s]) write('s-' + s, { on: true, smp: true }); }),
  unsample: () => act('Sample items cleared.', () => { for (const k of [...keys('i-'), ...keys('s-')]) if (S[k].smp) write(k); }),
  inc: k => bump(k, 1), dec: k => bump(k, -1),
  amt: k => { const o = S['i-' + k]; amtDialog(k, o.q, o.u, o.exp, 'i'); },
  delitem: k => { act(`${cap(plural(ing(k).n))} removed.`, () => write('i-' + k)); $('dlg').close(); },
  staple: k => act('', () => write('s-' + k, { on: !stapleOn(k) })),
  pick: k => { const i = ing(k); $('an').value = plural(i.n); suggest(); $('aq').value = i.typ; if (!i.st) $('aq').select(); },
  av: (k, b) => { act('', () => write('avoid', { ids: avoidIds().includes(k) ? avoidIds().filter(x => x !== k) : [...avoidIds(), k] })); b.setAttribute('aria-pressed', avoidIds().includes(k)); },
  clearf: () => { for (const k in ui) ui[k] = typeof ui[k] === 'boolean' ? false : ''; putUI(); render(); },
  buy1: (k, b) => act('Added to your shopping list.', () => list('me', k, +b.dataset.q, b.dataset.u)),
  buyall: k => { const x = rate(model()).find(x => x.r.id === k); act('Missing ingredients added to your shopping list.', () => { for (const m of x.ev.miss) list(k, m.id, m.short, m.u); }); $('dlg').close(); },
  cook: k => { if (ready) cook(k); }, auto: () => { if (ready) autoPlan(); },
  unplan: k => { act('Taken off the plan.', () => write(k)); $('dlg').close(); },
  clearplan: () => act('Plan cleared.', () => keys('p-').forEach(k => write(k))),
  tick: (k, b) => act('', () => write('t-' + k, S['t-' + k] ? null : { q: +b.dataset.q })),
  buyamt: (k, b) => amtDialog(k, +b.dataset.q, b.dataset.u, '', 't'),
  unlist: k => act('Removed from the list.', () => markBought([k])),
  putaway: () => { const M = model(), l = shopping(M).filter(x => x.tick); act(`${pl(l.length, 'item')} put in your pantry.`, () => {
    for (const p of M.plan) if (p.ev.items.length) write(p.k, { r: p.r.id, d: p.d, at0: p.at0 || p.at, pick: p.ev.items.map(i => i.id) }); for (const x of l) stockUp(x.id, x.buy, S['i-' + x.id]?.u || x.u); markBought(l.map(x => x.id)); }); },
  copy: () => { const l = shopping(model()).filter(x => !x.tick), t = l.map(x => '- ' + (x.i.st ? plural(x.i.n) : amtName(x.i, x.buy, x.u, true))).join('\n'); undo = null; navigator.clipboard.writeText(t).then(() => toast('List copied.'), () => show(`<div class="row sp"><h2>Copy this list</h2>${X}</div><textarea rows="12" style="margin-top:12px">${esc(t)}</textarea>`)); },
  addrow: () => { ed.rows.push(blank()); drawEdit(); $('r-n-' + (ed.rows.length - 1)).focus(); }, delrow: k => { ed.rows.splice(+k, 1); if (!ed.rows.length) ed.rows.push(blank()); drawEdit(); },
  delmeal: k => { act('Meal deleted.', () => { write('m-' + k); for (const x of keys('p-')) if (S[x].r === k) write(x); if (S['f-' + k]) write('f-' + k); }); $('dlg').close(); }
};
function bump(k, d) { const o = S['i-' + k], i = ing(k), f = fac(i, o.u), st = ({ lb: .5, kg: .25, g: 50, ml: 100 })[o.u] || 1, q = Math.max(0, o.q / f + d * st); act('', () => { const v = { ...o, q: q < .02 ? 0 : q * f }; if (!v.q) delete v.exp; write('i-' + k, v); }); }

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (e.target === $('dlg')) return $('dlg').close(); if (b) { A[b.dataset.a](b.dataset.k, b); if (b.dataset.a !== 'undo' && undo === null) $('toast').lastElementChild.hidden = true; else $('toast').lastElementChild.hidden = !undo || !Object.keys(undo).length; } });
document.addEventListener('submit', e => {
  e.preventDefault(); if (!ready) return; const f = e.target.id;
  if (f === 'addf') { const n = $('an').value, q = +$('aq').value; if (!n.trim()) return; const u = $('au').value, x = $('ax').value;
    act(`${cap(n.trim())} added.`, () => { const i = findIng(n) || newIng(n, u); stockUp(i.id, q * fac(i, u), unitsOf(i)[u] ? u : i.u, x); });
    $('an').value = ''; $('aq').value = 1; $('ax').value = ''; suggest(); $('an').focus(); }
  if (f === 'shopf') { const n = $('sn').value; if (!n.trim()) return; act('Added to your shopping list.', () => { const i = findIng(n) || (matches(n).length === 1 ? matches(n)[0] : newIng(n, 'each')); list('me', i.id, (i.typ || 1) * fac(i, i.u), i.u); }); $('sn').focus(); }
  if (f === 'amtf') { const d = e.target.dataset, i = ing(d.k), u = $('mu').value, q = $('mq').value * fac(i, u);
    act(d.m === 'i' ? 'Pantry updated.' : 'Amount saved and ticked off.', () => { if (d.m === 'i') { const v = { q, u }; if ($('mx').value && q) v.exp = $('mx').value; if (S['i-' + d.k]?.smp) v.smp = true; write('i-' + d.k, v); } else write('t-' + d.k, q ? { q } : null); }); $('dlg').close(); }
  if (f === 'edf') { const rows = ed.rows.filter(r => r.n.trim()), err = +ed.t < +ed.a ? 'Total time can\'t be shorter than active time.' : !rows.length ? 'Add at least one ingredient.' : rows.some(r => !(+r.q > 0)) ? 'Give every ingredient an amount.' : ''; if (err) { $('e-err').textContent = err; return; }
    const id = ed.id || 'own' + Date.now().toString(36);
    act('Meal saved.', () => write('m-' + id, { n: ed.n.trim(), type: ed.type, a: +ed.a, t: +ed.t, steps: ed.steps.split('\n').map(s => s.trim()).filter(Boolean), ing: rows.map(r => { const i = findIng(r.n) || newIng(r.n, r.u); return { ids: [i.id], q: +r.q, u: unitsOf(i)[r.u] ? r.u : i.u, opt: !!r.opt }; }) }));
    ed = null; $('dlg').close(); }
  if (f && $('toast').lastElementChild) $('toast').lastElementChild.hidden = !undo;
});
const UIIDS = Object.keys(ui);
const putUI = () => { for (const k of UIIDS) typeof ui[k] === 'boolean' ? $(k).checked = ui[k] : $(k).value = ui[k]; };
document.addEventListener('input', e => {
  const t = e.target, id = t.id;
  if (UIIDS.includes(id)) { ui[id] = t.type === 'checkbox' ? t.checked : t.value; try { localStorage.setItem(UIKEY, JSON.stringify(ui)); } catch (x) {} render(); }
  else if (id === 'an') suggest();
  else if (ed && id.startsWith('e-')) ed[id.slice(2)] = t.value;
  else if (ed && id.startsWith('r-')) { const [, f, k] = id.split('-'); ed.rows[k][f] = t.value; if (f === 'n') $('r-u-' + k).innerHTML = rowUnits(ed.rows[k]); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.plan && t.value) { const v = t.value; act('Meal planned.', () => plan(v, t.dataset.plan)); }
  if (t.id === 'dday' && t.value) { const { r, p } = t.dataset; act(`Planned for ${dayName(t.value)}.`, () => plan(r, t.value, p.slice(2))); $('dlg').close(); }
});
$('dlg').addEventListener('close', () => { ed = null; });
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('main').contains(document.activeElement)) render(); });

/* ---------- Start and sync ---------- */
function begin(d) {
  if (d.ui) Object.assign(ui, d.ui);
  putUI(); $('dl').innerHTML = everyIng().map(i => `<option value="${esc(plural(i.n))}">`).join(''); suggest();
  if (d.add) { [$('an').value, $('aq').value, , $('ax').value] = d.add; suggest(); $('au').value = d.add[2]; }
  render(); if (d.ed) { ed = d.ed; drawEdit(); }
  connect();
}
const lock = on => { ready = !on; $('main').inert = on; $('main').style.opacity = on ? .55 : 1; };
async function connect() {
  if (!window.claude || typeof window.claude.use !== 'function') { ready = true; return; }
  lock(true); msg('Opening your kitchen…');
  const slow = setTimeout(() => msg('Still connecting to your saved kitchen. You can edit once it opens.'), 10000);
  let D = null, id = null;
  try { const [a, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); D = a; id = u && await u.id(); } catch (e) {}
  if (!D || !id) { clearTimeout(slow); lock(false); msg('Saving in this browser only. Sign in to Claude to keep your kitchen on every device.'); render(); return; }
  if (uid && uid !== id) { S = {}; dirty = {}; } uid = id;
  D.collection(`data/users/${id}`).onSnapshot(snap => {
    if (snap.metadata?.fromCache) return;
    const R = {}; snap.docs.forEach(x => { R[x.id] = { ...x.data() }; });
    for (const k in dirty) { if (R[k] && R[k].at > dirty[k]) { delete dirty[k]; continue; } if (S[k]) R[k] = S[k]; else delete R[k]; }
    S = R; const first = !db; db = D; cache();
    if (first) { clearTimeout(slow); msg(''); lock(false); Object.keys(dirty).forEach(push); }
    if (first || !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement.dataset.a) render();
  }, () => { clearTimeout(slow); lock(true); msg('Your saved kitchen could not be opened. Nothing is lost; reload the page to try again.'); });
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ui, ed, add: [$('an').value, $('aq').value, $('au').value, $('ax').value] }));
if (hot?.ready) hot.ready(d => begin(d || {})); else begin(hot?.data || {});
}
