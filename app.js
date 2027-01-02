{
const K = window.Kabely, $ = i => document.getElementById(i), F = K.fmt, num = K.num, draw3 = window.kresba;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const VER = '0.3.0';
const FS = ['16', '25', '35', '50', '70', '95', '120', '150', '185', '240'], FN = ['1', '2', '3', '4', '5', '6', '7', '8'];
const base = s => s?.sys === 'dc' ? K.DEFAULT_DC : K.DEFAULT;
const clean = s => { const D = base(s), dc = D.sys === 'dc', o = { ...D }; if (s && typeof s === 'object') for (const k in o) if (typeof s[k] === 'string') o[k] = s[k]; if (!K.FAMILIES[o.fam] || !!K.FAMILIES[o.fam].dc !== dc) o.fam = D.fam; if (!K.METHODS[o.met] || (dc && (o.met === 'A2' || o.met === 'B2'))) o.met = D.met; o.oth = '0'; o.lay = '1'; if (dc && s.fam && typeof s.gap !== 'string') o.gap = 'pair'; if (s?.fam && typeof s.char !== 'string') o.char = 'C';   // kabely uložené před verzí 8.1 zůstávají, jak byly
  const list = { ...(dc ? {} : { U: ['230', '400', '690', '800'] }), sys: ['ac', 'dc'], gap: dc ? ['each', 'pair'] : [''], by: ['P', 'I'], view: ['', 'P', 'I'], form: ['3', '3+', '4', '5', '1'], rho: ['0.7', '1', '1.5', '2', '2.5', '3', ...(dc ? ['z'] : [])], tw: ['auto', ...K.TRAYW.map(String)], n: ['auto', ...Array.from({ length: 20 }, (_, i) => String(i + 1))], prot: dc ? ['auto', 'gBat', 'dcb'] : ['auto', 'mcb', 'mccb', 'gG'], char: ['B', 'C', 'D'], src: dc ? ['none', 'ik'] : ['none', 'ik', 'vl', ...Object.keys(K.TRAFO)], fm: ['al', 'cu'], fs: FS, fn: FN };
  for (const k in list) if (!list[k].includes(o[k])) o[k] = D[k];
  return o; };
const many = (n, a, b, c) => n + ' ' + (n === 1 ? a : n > 1 && n < 5 ? b : c);
const ICO = { ok: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="m5.6 10.3 3 3 5.8-6.2" fill="none" stroke="var(--bg)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', bad: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="m6.8 6.8 6.4 6.4m0-6.4-6.4 6.4" stroke="var(--bg)" stroke-width="2.4" stroke-linecap="round"/></svg>', opt: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6.2 10h7.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', inf: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="M10 5.2v6M10 14.4v.2" stroke="var(--bg)" stroke-width="2.6" stroke-linecap="round"/></svg>' };
/* ruční volby, které má jinak vybrat výpočet; po změně zadání se vracejí na automatiku */
const AUTO = { prot: 'auto', In: '', char: 'B', ii: '', td: '' }, PICK = { n: 'auto', pin: '' };
let editing = mem.get('kabely.edit') || null;   // rozpracovaná úprava přežije obnovení stránky i s ručními volbami
const spDef0 = met => ({ D2: '125', D1: '250', U: '2', C: '2' })[met] || 'v';
let other = mem.get('kabely.druhe'); if (other?.s && !other.e) other.s = { ...clean(other.s), ...AUTO, ...PICK, src: 'none', ik: '' };
for (const d of [mem.get('kabely.draft'), other?.s]) if (d?.sys === 'dc' && typeof d.gap !== 'string' && !editing && !other?.e) { d.gap = 'each'; d.sp = spDef0(d.met); if (d === other?.s) other.s = d; else mem.set('kabely.draft', d); }
let st = { ...clean(mem.get('kabely.draft')), ...(editing ? {} : { ...AUTO, ...PICK, src: 'none', ik: '' }) }, hold = false, last = null, rows = [], pins = new Map();
if (st.met === 'A2' && !editing) { st.met = 'B2'; st.sp = 's'; }
const isDC = () => st.sys === 'dc';
const by = () => st.view || st.by, keep = {};

const grp = (n, s = parts().s) => isDC() ? many(n, 'kabel na pól', 'kabely na pól', 'kabelů na pól') : s ? many(n, 'svazek', 'svazky', 'svazků') : many(n, 'kabel', 'kabely', 'kabelů');
const PROT = { mcb: 'modulový jistič', mccb: 'výkonový jistič', gG: 'pojistka gG', gBat: 'pojistka gBat', dcb: 'jistič DC' };
const DCF = { 'dc-2xy': ['2XY', 'měď, 1,8/3 kV'], 'dc-h1z': ['H1Z2Z2-K', 'měď, ohebný'], 'dc-cu': ['1-CXKH-R', 'měď, bezhalogenový'], 'dc-al': ['1-AXKH-R', 'hliník, bezhalogenový'] };
/* ---------- formulář ---------- */
const seg = (id, key, list, val = st[key]) => {
  const sig = list.map(l => l.join('|')).join() + val; if ($(id).dataset.sig === sig) return; const had = $(id).contains(document.activeElement);
  $(id).dataset.sig = sig; $(id).innerHTML = list.map(([v, t, s]) => `<label><input type="radio" id="${id}-${esc(v)}" name="${id}" data-k="${key}" value="${esc(v)}" ${val === v ? 'checked' : ''}><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></label>`).join('');
  if (had) $(id).querySelector(':checked')?.focus();
};
const opts = (el, list, v) => { el.innerHTML = list.map(([a, b]) => `<option value="${esc(a)}">${esc(b)}</option>`).join(''); el.value = v; };
const TILE = { D2: 'Přímo v zemi', D1: 'V chráničce v zemi', E: 'Děrovaný žlab', L: 'Kabelový žebřík', U: 'Neděrovaný žlab', C: 'Na stěně', B2: 'V trubce nebo kanálu' };
const place = m => TILE[m] || K.METHODS[m].name;   // způsob A2 se už nenabízí, dříve uložené kabely se ale spočítají
const tile = (k, dc) => draw3({ W: 120, H: 80, met: k, sp: Object.keys(K.METHODS[k].sp)[0], n: 1, oth: 0, D: 40, form: dc ? '1' : '4', single: dc, dc, each: dc && isEach(), mat: 'Cu', S: 50, Spe: 50, mini: 1 });
$('tiles').innerHTML = Object.entries(TILE).map(([k, t]) => `<label title="${t}" class="${K.METHODS[k].env === 'soil' ? 'out' : ''}"><input type="radio" id="met-${k}" name="met" data-k="met" value="${k}"><span><svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${tile(k, false)}</svg><em>${t}</em></span></label>`).join('');
let tiled = 'false';
opts($('fs'), FS.map(x => [x, x + ' mm²']), st.fs); opts($('fn'), FN.map(x => [x, x + ' ×']), st.fn);
const isTr = v => !!K.TRAFO[v] || v === 'vl';
let trv = isTr(st.src) ? st.src : '630';
const famKey = (m, i, s) => `${m}-${i}${s ? '-1' : ''}`;
const parts = () => { if (isDC()) { const f = K.FAMILIES[st.fam]; return { m: f.mat.toLowerCase(), i: f.iso.toLowerCase(), s: true, dc: true }; } const [m, i, s] = st.fam.split('-'); return { m, i, s: !!s }; };

opts($('tw'), [['auto', 'Automaticky'], ...K.TRAYW.slice().reverse().map(w => [String(w), w + ' mm'])], st.tw);
/* DC: mezera mezi všemi kabely, nebo dvojice plus a minus u sebe */
const isEach = () => isDC() && st.gap !== 'pair', sps = () => K.spList(st.met, isEach(), isDC());
const spDef = (met, e = isEach()) => met === 'D2' ? '125' : met === 'D1' && isDC() ? '250' : K.spKeys(K.spList(met, e))[0];
const way = r => r.single && r.M.col === 'E' ? (r.each ? 'G' : 'F') : r.M.col, gapMm = r => Math.ceil(r.pick.gap), spFull = (t, n) => /^mezera/i.test(t) ? `${t} ${n > 1 ? 'mezi všemi kabely' : 'mezi plus a minus'}` : t;
const among = r => r.n > 1 ? 'mezi všemi kabely' : 'mezi plus a minus';
const soilTx = () => st.rho === 'z' ? st.rz ? `zásyp ${st.rz} K·m/W${st.hz ? `, ${st.hz} cm nad kabely` : ''}` : 'zásyp, chybí odpor' : `${F(num(st.rho), 1)} K·m/W`;
function normal() { if (!sps()[st.sp]) st.sp = K.spKeys(sps())[0]; }
function syncForm() {
  const f = K.FAMILIES[st.fam], m = K.METHODS[st.met], dc = isDC(), one = !dc && st.U === '230', p = parts(), r = last;
  seg('segSys', 'sys', [['ac', 'AC'], ['dc', 'DC']]);
  for (const i of ['fU', 'fCos', 'fMat', 'fForm', 'fIso']) $(i).hidden = dc; $('met-B2').parentNode.hidden = dc; if (tiled !== dc + st.gap) { tiled = dc + st.gap; for (const k in TILE) $('met-' + k).parentNode.querySelector('svg').innerHTML = tile(k, dc); } $('fUdc').hidden = $('segDc').hidden = !dc;
  if (dc) seg('segDc', 'fam', Object.entries(DCF).map(([k, v]) => [k, ...v]));
  $('lP').textContent = dc ? 'Výkon DC' : 'Činný výkon P'; $('lIk').textContent = dc ? 'Ik baterie' : 'Ik″ v rozvaděči'; $('hIk').dataset.q = dc ? 'Zkratový proud na svorkách kontejneru. Uvádí ho datový list kontejneru. Jinak sečtěte zkratové proudy všech paralelních racků.' : 'Zkratový proud v rozvaděči, ze kterého kabel vede. Bývá v projektu rozvaděče. Když ho neznáte, zvolte Transformátor a kalkulačka ho spočítá.';
  $('hDu').dataset.q = dc ? 'Mezi baterií a střídačem se běžně volí 1 až 2 %. Počítá se tam i zpět.' : 'Není-li stanoveno jinak, u spotřebičů nejvýše 5 %, v budovách 4 %.';
  const pl = dc ? [['auto', 'Navrhnout'], ['gBat', 'Pojistka gBat'], ['dcb', 'Jistič DC']] : [['auto', 'Navrhnout'], ['mcb', 'Modulový jistič'], ['mccb', 'Výkonový jistič'], ['gG', 'Pojistka gG']]; if ($('prot').options.length !== pl.length) opts($('prot'), pl, st.prot);
  seg('segBy', 'view', [['P', 'kW'], ['I', 'A']], by());
  seg('segMat', 'mat', [['al', 'Hliník'], ['cu', 'Měď']], p.m);
  seg('segIso', 'iso', [['pvc', 'PVC'], ['xlpe', 'XLPE']], p.i);
  seg('segForm', 'form', one ? [['3', '3'], ['1', 'Jednožilové']] : [['4', '4'], ['5', '5'], ['1', 'Jednožilové']], p.s ? '1' : one ? '3' : st.form === '3+' ? '4' : st.form);
  $('fPen').hidden = p.s || one || st.form === '5'; seg('segPen', 'pen', [['4', 'Plný'], ['3+', 'Redukovaný']], st.form);
  const hint = dc ? (st.met === 'D2' && st.fam === 'dc-h1z' ? 'Přímo do země použijte jen H1Z2Z2-K určený výrobcem k uložení v zemi. Jinak zvolte chráničku nebo 2XY.' : '') : p.s ? (one ? 'Tři jednožilové kabely: L, N, PE.' : 'Čtyři jednožilové kabely: L1, L2, L3, PEN.') : !one && st.form !== '5' && r && !r.err && r.pick.c.Spe < (p.m === 'al' ? 16 : 10) ? `Čtvrtá žíla je pouze PE, vodič PEN je přípustný od ${p.m === 'al' ? '16 mm² Al' : '10 mm² Cu'}. Pro síť TN-S s vodičem N zvolte 5 žil.` : '';
  $('famHint').hidden = !hint; $('famHint').textContent = hint;
  $('fP').hidden = by() !== 'P'; $('fI').hidden = by() !== 'I';
  document.querySelectorAll('#tiles input').forEach(e => { e.checked = e.value === st.met; }); $('metName').textContent = place(st.met);
  const sl = sps(), ea = isEach(); $('fGap').hidden = !dc; if (dc) seg('segGap', 'gap', [['each', 'Mezera mezi všemi', 'lepší chlazení'], ['pair', 'Dvojice + a −', 'užší trasa']]); $('spLab').textContent = ea || ['soil'].includes(m.env) ? 'Mezi kabely' : 'Uspořádání';
  opts($('sp'), K.spKeys(sl).map(k => [k, sl[k]]).map(([k, v]) => [k, v[0].toUpperCase() + v.slice(1)]), st.sp);
  $('fSp').hidden = Object.keys(sl).length < 2 || (!ea && !!r && !r.err && r.n < 2); $('fTw').hidden = !m.tray;
  const gnd = dc && m.env === 'soil', own = gnd && st.sp === 'x', bed = gnd && st.rho === 'z';
  $('fGx').hidden = !own; $('fWt').hidden = $('fCy').hidden = $('gndNote').hidden = !gnd; $('fBed').hidden = !bed;
  const zo = $('rho').querySelector('[value=z]'); if (gnd && !zo) $('rho').insertAdjacentHTML('beforeend', '<option value="z">Zásyp s doloženým odporem</option>'); else if (!gnd && zo) zo.remove();
  $('twLab').textContent = st.met === 'L' ? 'Šířka žebříku' : 'Šířka žlabu'; $('hRho').dataset.q = bed ? 'Zásyp vyplňuje jen výkop. Půda okolo něj se počítá 2,5 K·m/W, základ normy.' : 'Bez průzkumu nechte 2,5 K·m/W, základ normy. V trvale vlhké půdě vyjde menší průřez.';
  $('fSoil').hidden = $('fRho').hidden = m.env !== 'soil'; $('fAir').hidden = m.env !== 'air';
  const lv = !dc && (st.U === '230' || st.U === '400'), sm = isTr(st.src) ? 'tr' : st.src; if (sm === 'tr') trv = st.src;
  opts($('src'), [...(lv ? Object.keys(K.TRAFO).map(k => [k, `${k} kVA, 22/0,4 kV`]) : []), ['vl', lv ? 'Jiný transformátor' : `Výstup ${st.U} V`]], lv || trv === 'vl' ? trv : 'vl');
  $('zkOff').hidden = sm !== 'none'; $('zkOn').hidden = sm === 'none'; $('fSm').hidden = dc; if (sm !== 'none') seg('segSrc', 'srcm', [['tr', 'Trafo'], ['ik', 'Ik″']], sm);
  $('fIk').hidden = sm !== 'ik'; $('fSrc').hidden = $('fFl').hidden = sm !== 'tr'; $('fOwn').hidden = st.src !== 'vl'; $('fFd').hidden = sm !== 'tr' || !(num(st.fl) > 0);
  $('ikOut').hidden = sm !== 'tr' || !r?.src; if (r?.src) $('ikOut').textContent = nb(`Zkratový proud v rozvaděči Ik″ = ${F(r.src.Ik / 1000, 1)} kA.`);
  if (r && !r.err) { const P = r.prot, m = !!P.ii; $('inLab').textContent = m ? 'Nastavený Ir' : 'Jmenovitý In'; $('In').placeholder = `návrh ${F(P.In)}`; $('fChar').hidden = P.type !== 'mcb'; $('fIi').hidden = $('fTd').hidden = !m || !r.src; if (m) $('ii').placeholder = `návrh ${F(r.pick.ii || 10, 1)}`; }
  document.querySelectorAll('#form input[data-k]:not([type=radio]),#form select').forEach(e => { if (e.id === 'src' && !isTr(st.src)) return; if (e !== document.activeElement || e.tagName === 'SELECT') e.value = st[e.dataset.k]; });
  const free = { ...st, pin: '' }, nat = K.solve(free), core = x => x.name.replace(/^.* /, '');
  pins = new Map(nat.err ? [] : nat.sizes.filter(x => !x.na).map(x => [x.S, K.solve({ ...st, pin: String(x.S) })]));
  opts($('pin'), [['', nat.err || !nat.best ? 'Návrh' : `Návrh: ${core(nat.best)}`], ...(nat.err ? (st.pin ? [[st.pin, F(num(st.pin), 1) + ' mm²']] : []) : nat.sizes.filter(x => !x.na).map(x => { const q = pins.get(x.S), y = q.pick; return [String(x.S), core(x) + (y.ok ? (st.n === 'auto' && q.n > 1 ? `, ${grp(q.n, p.s)}` : '') : ', nevyhovuje')]; }))], st.pin);
  $('pin').value = st.pin;
  opts($('n'), [['auto', r && !r.err ? `Návrh: ${st.n === 'auto' ? r.n : nat.err ? 1 : K.solve({ ...st, n: 'auto' }).n || 1}` : 'Návrh'], ...Array.from({ length: dc && m.env === 'soil' ? 20 : Math.max(12, +st.n || 0) }, (_, i) => [String(i + 1), String(i + 1)])], st.n);
  $('nLab').textContent = dc ? 'Kabelů na pól' : p.s ? 'Počet svazků' : 'Počet kabelů';
  document.querySelectorAll('.in.err').forEach(e => e.classList.remove('err')); document.querySelectorAll('.emsg').forEach(e => e.remove());
  if (r?.err && (r.at === 'td' || r.at === 'ii')) $('fIi').hidden = $('fTd').hidden = false;
  if (r?.err && r.at && $(r.at)) { const w = $(r.at).closest('.in') || $(r.at); w.classList.add('err'); w.insertAdjacentHTML('afterend', `<span class="emsg">${esc(r.err)}</span>`); }
  $('demo').hidden = !!editing || JSON.stringify(st) !== JSON.stringify({ ...base(st), I: st.I });
  $('edit').hidden = !editing; if (editing) { const x = rows.find(q => q.id === editing); $('edit').innerHTML = `Upravujete kabel <b>${esc(x?.name || '…')}</b>. <button class="link" type="button" id="stopE">Ukončit úpravy</button>`; $('stopE').onclick = () => { editing = null; update(); focusR(); }; }
}
/* co závisí na zátěži, trase a kabelu: změna zadání = znovu vybrat; opravy délky, úbytku a teplot nic neruší, charakteristika jističe zůstává vždy */
function relax(k) {
  const o = hold ? {} : ['U', 'P', 'I'].includes(k) ? { ...AUTO, char: st.char, ...PICK } : ['met', 'mat', 'iso', 'form', 'pen', 'fam', 'gap'].includes(k) ? PICK : {};
  const old = {}; for (const i in o) if (st[i] !== o[i]) { old[i] = st[i]; st[i] = o[i]; }
  if (!Object.keys(old).length) return;
  const a = Object.keys(old).some(i => i in AUTO), b = Object.keys(old).some(i => i in PICK);
  toast(`${a && b ? 'Jištění i kabel se' : a ? 'Jištění se' : 'Kabel se'} znovu ${a && b ? 'navrhují' : 'navrhuje'} automaticky.`, 'Vrátit', () => { Object.assign(st, old); hold = true; update(); focusR(); });
  return true;
}
const focusR = () => $('name').focus({ preventScroll: true });
function onForm(e) {
  const k = e.target.dataset?.k; if (!k) return; const v = e.target.value, p = parts();
  /* AC a DC mají každé své zadání; přepnutí nic nepřepíše */
  if (k === 'sys') { const o = other?.s?.sys === v ? other : { s: { sys: v } }, was = editing; other = { s: st, e: editing }; mem.set('kabely.druhe', other); st = clean(o.s); editing = o.e && rows.some(q => q.id === o.e) ? o.e : null; hold = false; toast(was && !editing ? `Úprava kabelu bude pokračovat po přepnutí zpět na ${v === 'dc' ? 'AC' : 'DC'}.` : ''); for (const i in keep) delete keep[i]; opts($('prot'), [], ''); return update(); }
  relax(k);
  if (k === 'mat') { st.fam = famKey(v, p.i, p.s); }
  else if (k === 'iso') { st.fam = famKey(p.m, v, p.s); }
  else if (k === 'view') { st.view = v; if (last?.err && last.at === st.by) st.by = v; }
  else if (k === 'srcm') st.src = v === 'tr' ? $('src').value || 'vl' : v;
  else if (k === 'pen') { st.form = v; }
  else if (k === 'gap') { keep[st.met + st.gap] = st.sp; st.gap = v; const l = sps(), q = keep[st.met + v]; st.sp = q && l[q] ? q : l[st.sp] && !K.METHODS[st.met].tray ? st.sp : spDef(st.met); }
  else if (k === 'form') { st.fam = famKey(p.m, p.i, v === '1'); if (v !== '1' && v !== '3') st.form = v; }
  else { if (k === 'met') { const a = K.METHODS[st.met], b = K.METHODS[v], e = isEach(), bs = K.spList(v, e, isDC()); keep[st.met + st.gap] = st.sp; if (a.tray) keep.tw = st.tw; const s = a.tray && b.tray && bs[st.sp] && !(st.met === 'U') ? st.sp : keep[v + st.gap]; st.sp = s && bs[s] ? s : spDef(v); st.tw = b.tray ? keep.tw || st.tw : 'auto'; }
    if (k === 'sp' && v === 'x' && !st.gx) { const g = st.sp === 'd' ? last?.pick?.c.D / 10 : num(st.sp) / 10; st.gx = Number.isFinite(g) ? F(g, 1) : ''; }
    st[k] = v; if (k === 'P' || k === 'I') st.by = st.view = k; if (k === 'U') { if (v !== '230' && v !== '400' && K.TRAFO[st.src]) { st.ts = st.src; st.src = 'vl'; } } }
  update();
}
$('form').addEventListener('input', onForm); $('form').addEventListener('submit', e => e.preventDefault());
$('reset').onclick = () => { const old = { ...st }, oe = editing; st = { ...base(st) }; editing = null; hold = false; for (const i in keep) delete keep[i]; update(); go('vypocet'); toast('Zadání bylo vráceno na výchozí hodnoty.', 'Vrátit', () => { st = old; editing = oe; update(); }); };

/* ---------- výsledek ---------- */
/* značky jednopólového schématu; x, y je střed čáry */
const SYM = {
  brk: (x, y) => `<path d="M${x - 5} ${y - 5}l10 10m0-10l-10 10M${x + 42} ${y}L${x + 5} ${y - 17}" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="${x + 42}" cy="${y}" r="3.2" fill="var(--ink)"/>`,
  fuse: (x, y) => `<rect x="${x}" y="${y - 8}" width="42" height="16" fill="var(--cv)" stroke="var(--ink)" stroke-width="2"/><path d="M${x} ${y}h42" stroke="var(--ink)" stroke-width="2"/>`,
  load: (x, y) => `<rect x="${x}" y="${y - 16}" width="32" height="32" rx="2" fill="var(--cv)" stroke="var(--ink)" stroke-width="2"/><path d="M${x} ${y + 16}l32-32v32z" fill="var(--ink)"/>`,
  inv: (x, y) => `<rect x="${x}" y="${y - 16}" width="32" height="32" rx="2" fill="var(--cv)" stroke="var(--ink)" stroke-width="2"/><path d="M${x} ${y + 16}l32-32M${x + 5} ${y - 9}h10m-10 4h10M${x + 16} ${y + 9}q3-6 6 0t6 0" fill="none" stroke="var(--ink)" stroke-width="1.7"/>`,
  bat: (x, y) => `<path d="M${x} ${y - 16}v32M${x + 8} ${y - 8}v16M${x + 16} ${y - 16}v32M${x + 24} ${y - 8}v16" stroke="var(--ink)" stroke-width="2.4"/><path d="M${x + 24} ${y}h6" stroke="var(--ink)" stroke-width="2"/>`,
  tr: (x, y) => `<g fill="none" stroke="var(--ink)" stroke-width="2"><circle cx="${x}" cy="${y}" r="12"/><circle cx="${x + 15}" cy="${y}" r="12"/></g>` };
const isFuse = P => P?.type === 'gG' || P?.type === 'gBat';
function picture() {
  const r = last, W = Math.round($('sld').clientWidth); if (!W) return;
  const p = parts(), dc = isDC(), one = !dc && st.U === '230', ok = r && !r.err, c = ok ? r.pick.c : { D: 40, S: 50, Spe: 50 }, big = W >= 720, bad = ok && !r.pick.ok;
  /* jednopólové schéma: kabely se sem nekreslí po jednom, jejich počet je u čáry */
  const y = 38, tr = ok && !!r.src?.Sn, x0 = big ? 26 : 14, bus = tr ? x0 + 62 : dc ? x0 : x0 + 6, xb = Math.round(big ? W * .23 : Math.max(bus + 34, W * .24)), xc = xb + 42 + (big ? Math.round(W * .05) : 16), xl = Math.round(big ? W * .83 : W - 50), xm = (xc + xl) / 2;
  let g = `<path d="M${dc ? x0 + 30 : bus} ${y}H${xb}M${xb + 42} ${y}H${xc}M${xl - (big ? 24 : 12)} ${y}H${xl}" stroke="var(--ink)" stroke-width="2"/>` + (tr ? `<path d="M${x0 + 27} ${y}H${bus}" stroke="var(--ink)" stroke-width="2"/>` + SYM.tr(x0 + 12, y) : '') + (dc ? SYM.bat(x0, y) : `<path d="M${bus} ${y - 24}v48" stroke="var(--ink)" stroke-width="6"/>`);
  g += (ok && isFuse(r.prot) || !ok && /^g/.test(st.prot) ? SYM.fuse : SYM.brk)(xb, y) + `<path d="M${xc} ${y}H${xl - (big ? 24 : 12)}" stroke="var(--${bad ? 'badbar' : 'blue'})" stroke-width="5"/>` + (dc ? SYM.inv : SYM.load)(xl, y);
  if (ok && r.pick.pieces > 1) g += `<path d="M${xm - 7} ${y + 12}l14-24" stroke="var(--ink)" stroke-width="2"/><text x="${xm + 11}" y="${y - 10}" class="dt">${r.pick.pieces}×</text>`;
  $('sld').classList.toggle('sm', !big); $('slS').setAttribute('viewBox', `0 0 ${W} 84`); $('slS').innerHTML = g;
  const L = [[x0, xb - x0 - 14, 'qLoad', dc ? 'Baterie' : 'Rozvaděč', dc ? `od ${st.U} V DC` : `${st.U} V, ${one ? '1 fáze' : '3 fáze'}`]];
  if (ok && r.src) L[0] = [x0, xb - x0 - 14, 'qSc', dc ? 'Baterie' : tr ? `Trafo ${F(r.src.Sn)} kVA` : 'Rozvaděč', `${dc ? 'Ik' : 'Ik″'} = ${F(r.src.Ik / 1000, 1)} kA`];
  L.push([xb, xc - xb - 8 + (big ? Math.round(W * .03) : 0), 'qProt', ...(ok ? [protName(r.prot).split(', ')[0], r.prot.label.split(', ')[1] || ''] : ['Jištění', ''])], [xc + (big ? Math.round(W * .03) : 0), xl - xc - Math.round(W * .05), 'qCab', ok ? show(r.n, r.pick) : 'Kabel', `${ok ? F(r.len, 1) : st.len || '–'} m, ${place(st.met).replace(/^./, q => q.toLowerCase())}`], [xl, W - xl - 8, 'qLoad', dc ? 'Střídač' : 'Zátěž', ok ? `${F(r.PkW, 1)} kW, ${F(r.IB, 1)} A` : '–']);
  $('slL').innerHTML = L.map(([x, w, q, a, b]) => `<button type="button" data-q2="${q}" title="Upravit" style="--x:${x}px;--w:${w}px"><b>${esc(nb(a))}</b>${b ? `<small>${esc(nb(b))}</small>` : ''}</button>`).join('');
  $('sld').style.paddingBottom = big ? Math.max(...[...$('slL').children].map(e => e.offsetHeight)) + 8 + 'px' : '';
  /* řez uložením */
  const M = K.METHODS[st.met], t = ok && st.met === 'B2' || st.met === 'A2' ? tube(c.D, ok ? r.n : 1) : null, svg = $('svg');
  const z = window.rez({ W, met: st.met, sp: ok ? r.sp : st.sp, gap: ok ? r.pick.gap : 0, trench: ok && r.fit ? `${F(r.fit.W / 10)} cm${r.fit.ok ? '' : `, potřeba ${F(Math.ceil(r.fit.need / 10))} cm`}` : '', slim: ok && !!r.fit && !r.fit.ok, n: ok ? r.n : 1, T: ok && r.plan ? r.plan.T : 1, m: ok && r.plan ? r.plan.m : 1, width: ok && r.plan ? r.plan.width : 0, tube: t?.d, box: t?.box, D: c.D, form: ok ? c.form : p.s ? '1' : one ? '3' : st.form, single: p.s, one, dc, each: ok ? r.each : isEach(), mat: p.m === 'cu' ? 'Cu' : 'Al' });
  svg.setAttribute('viewBox', `0 0 ${W} ${z.H}`); svg.style.height = z.H + 'px'; svg.innerHTML = z.svg; svg.style.marginTop = M.env === 'soil' && W > 700 ? '-30px' : '';
  $('secN').textContent = nb(place(st.met) + (ok && r.plan ? `, ${r.plan.T > 1 ? r.plan.T + ' × ' : ''}${r.plan.width} mm` : ''));
  svg.setAttribute('aria-label', `Řez uložením: ${place(st.met)}${ok ? `, počet kabelů ${r.pick.pieces}` : ''}`);
}
let seenW = 0; const ro = new ResizeObserver(() => { const w = Math.round($('sld').clientWidth); if (w && w !== seenW) { seenW = w; picture(); } }); ro.observe($('sld'));
$('slL').onclick = e => { const q = e.target.closest('button')?.dataset.q2; if (!q) return; const b = $(q), f = [...b.querySelectorAll('input:not([type=radio]),select')].find(i => i.offsetParent); reveal(b); f?.focus({ preventScroll: true }); };
/* na širší obrazovce se posouvá jen panel zadání, výsledek zůstává na místě */
function reveal(e) { const f = $('form'); if (getComputedStyle(f).position !== 'sticky') return e.scrollIntoView({ block: 'center' }); const a = e.getBoundingClientRect(), b = f.getBoundingClientRect(); f.scrollTop += a.top - b.top - Math.max(8, (b.height - a.height) / 2); }
const show = (n, x) => cut(n, x).replace(/-/g, '\u2011').replace(/(\d) × /g, '$1\u00a0× ').replace(/ (\S+)$/, '\u00a0$1');
function describe(r) {
  const x = r.pick, p = parts(), s = F(x.S, 1), k = r.one ? 3 : 4, jadra = p.m === 'al' ? 'hliníková jádra' : 'měděná jádra', izo = p.i === 'pvc' ? 'izolace PVC' : 'izolace XLPE, bezhalogenové provedení';
  if (r.dc) { const v = { 'dc-2xy': 'izolace XLPE, plášť PVC, 1,8/3 kV', 'dc-h1z': 'jemné pocínované jádro, 1,5 kV DC' }[st.fam] || izo; return `${r.n > 1 ? `${r.n} × plus a ${r.n} × minus` : 'Jeden kabel plus a jeden minus'}, ${jadra} ${s} mm², ${v}, průměr ${F(x.c.D, 1)} mm.`; }
  const head = r.single ? (r.n > 1 ? `${many(r.n, '', 'paralelní svazky', 'paralelních svazků')} po ${k === 3 ? 'třech' : 'čtyřech'} jednožilových kabelech, ` : `${k === 3 ? 'Tři' : 'Čtyři'} jednožilové kabely, `) : r.n > 1 ? `${many(r.n, '', 'paralelní kabely', 'paralelních kabelů')}, ` : '';
  const t = `${head}${jadra} ${r.single ? s : x.c.form === '3+' ? `3×${s}+${x.c.Spe}` : `${r.form === '3+' ? 4 : r.form}×${s}`} mm², ${izo}, ${x.pieces > 1 ? 'průměr kabelu' : 'průměr'} ${F(x.c.D, 1)} mm.`; return t[0].toUpperCase() + t.slice(1);
}
const tube = (D, n) => { const d = Math.ceil(1.4 * D * ([0, 1, 2, 2.15, 2.41, 2.7, 3, 3][n] || 1.15 * Math.sqrt(n))), up = v => Math.ceil(v / 10) * 10; return { d, box: d > 57 && st.met === 'B2' ? [up(1.15 * n * D), up(1.2 * D)] : null }; };
/* jak kabely položit: [věta do přehledu, podrobnosti, varování]; stejné rozložení, se kterým se počítá */
function howTo(r) {
  const D = r.pick.c.D, n = r.n, tri2 = r.dc && n > 1 ? 'Všechny kabely téhož pólu stejně dlouhé.' : '', tri = r.each ? (n > 1 ? 'Kabely plus a minus střídat.' : '') : r.dc ? `Kabely plus a minus vést těsně vedle sebe${n > 1 ? ' a střídat póly' : ''}.` : r.single ? (r.one ? 'Kabely L, N a PE vést společně.' : 'Fázové kabely uložit do trojúhelníku, PEN těsně vedle.') : '';
  if (r.plan) {
    const { T, m, need, width } = r.plan, L = st.met === 'L';
    return [T > 1 ? `${many(T, '', L ? 'žebříky' : 'žlaby', L ? 'žebříků' : 'žlabů')} ${width} mm, max. ${many(m, ...(r.dc ? ['dvojice', 'dvojice', 'dvojic'] : r.single ? ['svazek', 'svazky', 'svazků'] : ['kabel', 'kabely', 'kabelů']))} na ${L ? 'žebřík' : 'žlab'}` : `${L ? 'Žebřík' : 'Žlab'} ${width} mm`,
      [`Jedna vrstva${r.each ? `, mezera ${gapMm(r)} mm ${among(r)}` : r.sp === 'v' && m > 1 ? `, mezera ${F(Math.ceil(D))} mm` : ''}, potřebná šířka ${F(Math.ceil(need))} mm.`, r.lays > 1 ? `Svislá rozteč ${L ? 'žebříků' : 'žlabů'} min. 300 mm.` : '', tri, tri2]];
  }
  if (st.met === 'D2') { const cw = D * (r.single ? (r.one || r.dc ? 2 : 3) : 1), g = r.pick.gap || 0; if (r.each) return [g ? `Ve výkopu, mezera ${F(g / 10, 1)} cm ${among(r)}` : 'Ve výkopu, kabely se dotýkají', ['Hloubka uložení 0,7 m.', `Potřebná šířka pro kabely ${F(Math.ceil((2 * n * D + (2 * n - 1) * g) / 10))} cm.`, tri, tri2]]; return [n > 1 ? `Ve výkopu, ${g ? `mezera ${F(g / 10, 1)} cm` : 'kabely se dotýkají'}` : 'Ve výkopu', ['Hloubka uložení 0,7 m.', n > 1 ? `Potřebná šířka pro kabely ${F(Math.ceil((n * cw + (n - 1) * g) / 10))} cm.` : '', tri, tri2]]; }
  if (st.met === 'D1' && r.each) return [`Každý kabel v samostatné chráničce, ${r.spText}`, ['Hloubka uložení 0,7 m.', tri, tri2]];
  if (st.met === 'D1') return [n > 1 ? `${r.dc ? 'Každá dvojice + a −' : r.single ? 'Každý svazek' : 'Každý kabel'} v samostatné chráničce, ${r.spText}` : 'V chráničce v zemi', ['Hloubka uložení 0,7 m.', tri, tri2]];
  if (st.met === 'C') return [r.each ? `Na stěně, mezera ${gapMm(r)} mm ${among(r)}` : n > 1 ? 'Na stěně, kabely se dotýkají' : 'Na stěně', [tri, tri2]];
  /* trubka: vnitřní průměr aspoň 1,4 × svazek kabelů; nad trubku 63 mm (uvnitř 57 mm) se navrhne kanál */
  const t = tube(D, n);
  return t.box ? [`V kanálu na stěně, uvnitř aspoň ${t.box[0]} × ${t.box[1]} mm`, []] : [`${n > 1 ? 'Ve společné trubce' : 'V trubce'}${st.met === 'A2' ? ' v izolační stěně' : ' na stěně'}, uvnitř aspoň ${t.d} mm`, []];
}
const protName = P => P.label[0].toUpperCase() + P.label.slice(1);
const Fd = v => F(Math.floor(v * 10 + 1e-6) / 10, 1);   // dolů, aby zaokrouhlení nezakrylo nevyhovění
/* nejbližší vyšší běžná vypínací schopnost [kA] */
const icu = r => { const k = r.pick.Ik0 / 1000 - .001; return (r.prot.type === 'mcb' ? [6, 10] : r.dc ? [25, 36, 50, 70, 100, 150, 250] : [16, 25, 36, 50, 65, 80, 100]).find(v => v >= k) || Math.ceil(k); };
const ecoS = r => { if (!r.eco) return 0; const a = r.sizes.filter(s => !s.na); return a.reduce((b, s) => Math.abs(s.S - r.eco) < Math.abs(b.S - r.eco) ? s : b).S; };
const ecoLine = r => { const S = ecoS(r); if (!S) return ''; return `<small>${S > r.pick.S ? `Hospodárný průřez podle ČSN 34 1610 je ${F(S, 1)} mm². <button class="link" type="button" id="useEco">Použít</button>` : 'Průřez vyhovuje i z hlediska hospodárnosti.'}</small>`; };
function check(c, r) {
  const x = r.pick, P = r.prot, fuse = P.type === 'gG' || P.type === 'gBat', dev = fuse ? 'pojistky' : 'jističe', I = P.ii ? 'Ir' : 'In', st2 = ok => ok ? 'vyhovuje' : 'nevyhovuje';
  if (c.id === 'iz') { if (P.In < r.IB - 1e-9) return [`Jmenovitý proud ${dev} nevyhovuje`, `${I} = ${F(P.In)} A < IB = ${F(r.IB, 1)} A.`]; return [`Proudová zatížitelnost ${st2(c.ok)}`, c.ok ? `IB = ${F(r.IB, 1)} A ≤ ${I} = ${F(P.In)} A ≤ Iz = ${Fd(x.Iz)} A. Provozní teplota jádra při IB přibližně ${F(x.temp)} °C, dovoleno ${r.tmax} °C.` : `Iz = ${Fd(x.Iz)} A, pro ${I} = ${F(P.In)} A je nutné Iz ≥ ${F(P.need, 1)} A.`]; }
  if (c.id === 'du') return [`Úbytek napětí ${st2(c.ok)}`, `ΔU = ${F(c.ok ? x.dUp : Math.ceil(x.dUp * 100) / 100, 2)} % (${F(x.dU, 1)} V), dovoleno ${F(r.du, 2)} %.`];
  if (c.id === 'icn') return [`Modulový jistič nestačí na zkrat ${F(x.Ik0 / 1000, 1)} kA`, 'Běžné modulové jističe vypnou nejvýše 10 kA. Zvolte pojistku nebo výkonový jistič.'];
  if (c.id === 'th') { const A = Math.min(x.S, x.c.Spe); return [`Zkratová odolnost ${st2(c.ok)}`, `Zkrat ${F(x.Ik0 / 1000, 1)} kA ${fuse ? 'pojistka omezí tak' : P.type === 'mcb' ? 'jistič omezí tak' : `jistič vypne do ${F(P.tk, 2)} s`}, že stačí průřez ${F(Math.ceil(x.Smin * 10) / 10, x.Smin < 10 ? 1 : 0)} mm². Kabel má ${F(A, 1)} mm².`.replace(' s, že stačí', ' s, stačí')]; }
  if (r.dc) return [`Vypnutí zkratu mezi póly ${st2(c.ok)}`, `Při zkratu na konci vedení teče i z vybité baterie nejméně ${F(x.Ik1)} A. ${fuse ? 'Pojistka' : 'Jistič'} včas vypne od ${F(Math.ceil(x.Ia))} A.`];
  return [`Automatické odpojení od zdroje ${st2(c.ok)}`, `Při poruše na konci vedení${r.U > 400 ? ' (dvojí porucha v síti IT)' : ''} teče nejméně ${F(x.Ik1)} A. ${fuse ? 'Pojistka' : 'Jistič'} včas vypne od ${F(Math.ceil(x.Ia))} A.`];
}
const nb = t => t.replace(/(\d) (?=(mm²|mm|cm|m|kg|kW|W|kVA|kV|°C|kA|A|V|%|s|× Ir|kabely|kabelů|svazky|svazků)(?![\p{L}²]))/gu, '$1\u00a0').replace(/ ([akvszou]) /g, ' $1\u00a0');
/* u jednožilových je vždy vidět počet kabelů ve svazku: 3 × (4 × 1-AYY 1×120) */
const cut = (n, x, name = x.name) => { const k = x.pieces / n, t = x.c.form === '1' ? `${k} × ${name}` : name; return n > 1 ? `${n} × ${k > 1 ? `(${t})` : t}` : t; };
/* pevný seznam pro oba materiály, nezávislý na tom, co je právě vybrané:
   nejmenší vyhovující kabel, o průřez silnější, a víc kabelů jen když je každý aspoň 70 mm² */
function variants() {
  const p = parts(), out = [], auto = { ...st, n: 'auto', pin: '' };
  if (p.dc) {   // tentýž kabel s různým počtem na pól, pak návrh s ostatními typy
    const now = K.solve(auto), cap = !now.err && now.best ? now.n + 2 : 12;
    for (const fam of Object.keys(DCF)) {
      const a = K.solve({ ...auto, fam }); if (a.err || !a.best || a.n > cap) continue; const add = (n, x, pin) => out.push({ id: `v-${fam}-${n}-${x.S}`, m: K.FAMILIES[fam].mat.toLowerCase(), n, x, fam, pin });
      if (fam === st.fam) { let m = a.n; const up = []; for (const y of a.sizes) if (!y.na && y.S > a.best.S) { const q = K.solve({ ...auto, fam, pin: String(y.S) }); if (!q.err && q.pick.ok && q.pick.S === y.S && q.n < m) { up.unshift([q.n, q.pick, String(y.S)]); m = q.n; } } up.slice(-2).forEach(u => add(...u)); }
      add(a.n, a.best, '');
      if (fam === st.fam) { let S = a.best.S, k = 0; for (let n = a.n + 1; n <= 12 && k < 2 && n <= a.n + 2; n++) { const q = K.solve({ ...auto, fam, n: String(n) }); if (q.err) break; if (q.best && q.best.S < S && q.best.S >= 70) { S = q.best.S; add(n, q.best, String(S)); k++; } } }
    }
    return out;
  }
  for (const m of ['al', 'cu']) {
    const fams = [famKey(m, p.i, false), famKey(m, p.i, true)], add = (fam, n, x, pin) => out.push({ id: `v-${m}-${fam === fams[1] ? '1-' : ''}${n}-${String(x.S).replace('.', '_')}`, m, n, x, fam, pin });
    const next = a => a.sizes.find(x => x.ok && x.S > a.best.S);
    /* od tří vícežilových kabelů výš se vyplatí jednožilové; seznam je stejný, ať je vybrané cokoli */
    if (st.U !== '230' && st.form !== '5') {
      const v = K.solve({ ...auto, fam: fams[0] }), j = K.solve({ ...auto, fam: fams[1] });
      if (!j.err && j.best && (v.err || !v.best || (v.n >= 3 && j.n < v.n))) { if (!v.err && v.best) add(fams[0], v.n, v.best, ''); add(fams[1], j.n, j.best, ''); const u = next(j); if (u) add(fams[1], j.n, u, String(u.S)); continue; }
    }
    const fam = fams[p.s ? 1 : 0], a = K.solve({ ...auto, fam }); if (a.err || !a.best) continue;
    add(fam, a.n, a.best, ''); const up = next(a); if (up) add(fam, a.n, up, String(up.S));
    for (let n = a.n + 1; n <= 8; n++) { const q = K.solve({ ...auto, fam, n: String(n) }); if (q.err) break; if (q.best && q.best.S < a.best.S && q.best.S >= 70) { add(fam, n, q.best, String(q.best.S)); break; } }
  }
  return out;
}
let vs = [];
function render() {
  const r = last, bad = !!r.err; $('alt').hidden = true; for (const i of ['kpi', 'bt', 'd1']) $(i).hidden = bad; $('fix').hidden = true; buttons();
  const hand = [st.prot !== 'auto' ? PROT[st.prot] : '', num(st.In) > 0 ? `jištění ${st.In} A` : '', !isDC() && st.char !== 'B' && (bad || r.prot.type === 'mcb') ? `charakteristika ${st.char}` : '', !bad && r.src && r.prot.ii && num(st.ii) > 0 ? `Ii ${st.ii} × Ir` : '', !bad && r.src && r.prot.ii && num(st.td) > 0 ? `zpoždění ${st.td} s` : '', st.n !== 'auto' ? grp(num(st.n)) : '', !bad && r.pinned ? `průřez ${F(num(st.pin), 1)} mm²` : ''].filter(Boolean);
  $('man').hidden = !hand.length; $('manT').textContent = `Ručně zvoleno: ${hand.join(', ')}.`;
  if (bad) { $('pill').className = 'pill wait'; const no = r.at === 'met' ? 'Nepodporovaná kombinace' : r.at && String(st[r.at === 'Udc' ? 'U' : r.at] ?? '').trim() !== '' ? 'Neplatné zadání' : 'Neúplné zadání'; $('pill').innerHTML = ICO.inf + no; $('name').textContent = r.err; $('name').className = 'msg'; $('desc').hidden = false; $('desc').textContent = 'Výsledek se zobrazí po úpravě zadání.'; $('dSt').textContent = no; $('dSt').style.color = 'var(--wait)'; $('dNm').textContent = r.err; if (r.at) { $('fix').hidden = false; const multi = r.at === 'met' && parts().s; $('fix').textContent = multi ? 'Použít vícežilový kabel' : 'Upravit zadání'; $('fix').onclick = () => { if (multi) { const q = parts(); st.fam = famKey(q.m, q.i, false); update(); return focusR(); } const e = $(r.at === 'met' ? 'met-' + st.met : r.at); reveal(e); e.focus({ preventScroll: true }); }; } return; }
  const x = r.pick, skip = !r.src, tr = r.src?.Sn ? r.src.Sn * 1000 / (Math.sqrt(3) * (r.one ? 400 : r.U)) : 0, slim = !!r.fit && !r.fit.ok, low = tr > 0 && r.IB > tr, part = x.ok && r.src && x.checks.some(c => c.info);
  $('pill').className = 'pill' + (!x.ok ? ' bad' : low || part || slim ? ' wait' : ''); $('pill').innerHTML = x.ok ? (slim ? ICO.inf + 'Kabel vyhovuje, výkop je úzký' : low ? ICO.inf + 'Kabel vyhovuje, transformátor přetížen' : part ? ICO.inf + 'Kabel vyhovuje, jistič nestačí na zkrat' : '') || ICO.ok + 'Vyhovuje' : ICO.bad + 'Nevyhovuje';
  $('name').textContent = show(r.n, x); $('name').className = '';
  { const f = x.checks.find(c => !c.info && !c.ok); $('desc').textContent = f ? nb(check(f, r).join(': ') ) : ''; }
  $('dSt').textContent = !x.ok ? 'Nevyhovuje' : slim ? 'Vyhovuje, výkop je úzký' : 'Vyhovuje'; $('dSt').style.color = !x.ok ? 'var(--bad)' : slim ? 'var(--wait)' : 'var(--ok)'; $('dNm').textContent = show(r.n, x);
  $('save').textContent = editing ? 'Uložit změny' : 'Uložit do seznamu';
  if (!x.ok) { const a = r.best ? r : K.solve({ ...st, n: 'auto', pin: '' }); if (!a.err && a.best) { $('fix').hidden = false; $('fix').textContent = `Použít ${cut(a.n, a.best)}`; $('fix').onclick = () => { if (!r.best) st.n = 'auto'; st.pin = ''; update(); focusR(); }; } else $('desc').textContent += ' ' + (a.adv || r.adv || ''); }
  $('desc').hidden = !$('desc').textContent.trim();
  const plan = r.fit && !r.fit.ok && x.ok ? K.fitPlan(st, r) : null, calcTx = r.calc ? `Výpočet podle ČSN IEC 60287, ne tabulka${!r.bed && r.rhoC < 2.5 ? '. Platí, jen když půda nevyschne' : ''}` : '', fitTx = r.fit ? (r.fit.ok ? `Potřebná šířka ${F(Math.ceil(r.fit.need / 10))} cm, výkop ${F(r.fit.W / 10)} cm.` : `Do výkopu ${F(r.fit.W / 10)} cm se nevejde, je třeba ${F(Math.ceil(r.fit.need / 10))} cm. ${r.fit.max >= 0 ? `Největší možná mezera je ${F(Math.floor(r.fit.max) / 10, 1)} cm${plan && !plan.same ? ', s ní kabel nevyhoví' : ''}.` : 'Nevejde se ani bez mezer.'}${plan ? '' : ' V této šířce nevyhoví žádné uspořádání.'}`) : '';
  const h = howTo(r), P = protName(r.prot), sub = (a, c = '') => { const t = a.filter(Boolean).join(' '); return t ? `<small class="${c}">${esc(nb(t))}</small>` : ''; };
  /* vysvětlivky k řádkům přehledu, pod otazníkem */
  const WHY = a => ({ 'Uložení': r.calc ? `Pro ${r.bed ? 'doložený zásyp' : 'vlastní mezeru'} norma tabulku nemá, zatížitelnost se proto počítá podle ČSN IEC 60287. ${r.bed ? 'Půda okolo výkopu má 2,5 K·m/W.' : `Vychází obvykle o něco výš než tabulky, srovnání je v Postupu výpočtu.${r.rhoC < 2.5 ? ' Trvale zatížené kabely půdu vysušují. Není-li trvale vlhká, počítejte s 2,5 K·m/W.' : ''}`}` : '', 'Cyklický provoz': r.cyc ? `Kolik kabely unesou, když plný proud teče jen ${F(r.cyc.h, 1)} h denně, podle IEC 60853. Půda se mezitím ochladí.${r.cyc.air ? ' Hodnotu omezuje krátký úsek na vzduchu u kontejneru a střídače.' : ''} Posouzení platí pro trvalé zatížení, Iz = ${Fd(x.Iz)} A.` : '' })[a] || '';
  const W = v => v < 1000 ? F(v, v < 10 ? 1 : 0) + ' W' : F(v / 1000, 2) + ' kW';
  $('kpi').innerHTML = [['Proud IB z Iz', `${F(r.IB, 1)} z ${Fd(x.Iz)} A`, x.checks.some(c => c.id === 'iz' && !c.ok)], ['Úbytek napětí', `${F(x.dUp, 2)} z ${F(r.du, 2)} %`, x.checks.some(c => c.id === 'du' && !c.ok)], ['Kabelu celkem', `${F(r.len * x.pieces, 1)} m`], ['Hmotnost', `${F(x.mass, x.mass < 10 ? 1 : 0)} kg`], ['Ztráty', W(x.loss)]].map(([a, b, c]) => `<div${c ? ' class="no"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('facts').innerHTML = [['Kabel', show(r.n, x), sub([describe(r)])], ['Uložení', h[0], h[2] ? sub([h[2]], 'warn') : sub([`Způsob uložení ${way(r)}${r.each && r.plan ? `, mezera ${gapMm(r)} mm ${among(r)}` : ''}${calcTx ? `. ${calcTx}.` : ''}`]) + (fitTx ? sub([fitTx], r.fit.ok ? '' : 'warn') : '') + (plan ? `<button class="link" type="button" id="useGap">Použít ${plan.same ? '' : esc(cut(plan.n, plan.r.pick)) + ', '}mezeru ${F(plan.gx, 1)} cm</button>` : '')], ['Jištění', P, (r.prot.type === 'mccb' && r.prot.In <= 63 && r.U <= 400 && !(r.src?.Ik > 10001) ? sub(['Postačí modulový jistič.']) : r.src && r.prot.type === 'gG' ? sub([r.prot.swap ? `Modulový jistič na zkrat ${F(x.Ik0 / 1000, 1)} kA nestačí.` : '', `Vypínací schopnost aspoň ${icu(r)} kA.`]) : r.src && r.prot.type === 'mcb' && icu(r) <= 10 ? sub([`Vypínací schopnost aspoň ${icu(r)} kA.`]) : r.dc && !(r.src && r.prot.ii) ? sub([r.src ? `Vypínací schopnost aspoň ${icu(r)} kA DC.` : '']) : r.src && r.prot.ii ? sub([`Vypínací schopnost aspoň ${icu(r)} kA${r.dc ? ' DC' : ''}. Zkratovou spoušť Ii nastavte ${x.ii < 10 && !(num(st.ii) > 0) ? 'nejvýše ' : ''}na ${F(x.ii, 1)} × Ir.`]) : '') + (r.dc ? sub(['Jmenovité napětí podle nejvyššího napětí baterie.']) : '')], ...(r.src ? [['Zkrat', r.dc ? `${F(x.Ik0 / 1000, 1)} kA na baterii` : `${F(x.Ik0 / 1000, 1)} kA v rozvaděči`, sub([r.dc ? `Na konci kabelu ${F(x.Ik3e / 1000, 1)} kA, z vybité baterie ${F(x.Ik1 / 1000, 1)} kA.` : `Na konci kabelu ${F(x.Ik3e / 1000, 1)} kA, nejméně ${F(x.Ik1)} A při poruše.`])]] : []), ...(r.cyc ? [['Cyklický provoz', `Iz = ${F(Math.floor(r.cyc.Iz))} A`, sub([`${F(r.cyc.h, 1)} h denně, informativně. Pro zadaný proud ${r.cyc.ok ? 'postačuje' : 'nepostačuje'}.`])]] : []), ['Délka kabelu', `${F(r.len * x.pieces, 1)} m${x.pieces > 1 ? ` (${x.pieces} × ${F(r.len, 1)} m)` : ''}`, sub([`Hmotnost ${F(x.mass, x.mass < 10 ? 1 : 0)} kg`])], ['Ztráty', `${W(x.loss)} celkem`, sub([`${F(x.loss / r.PkW / 10, 1)} % přenášeného výkonu.${r.hours > 0 ? ` Za rok ${F(x.loss * r.hours / 1e6, x.loss * r.hours < 1e7 ? 2 : 1)} MWh.` : ''}`]) + ecoLine(r)]].map(([a, b, c]) => `<div><dt>${a}${WHY(a) ? ` <button type="button" class="qm" aria-label="Vysvětlivka" data-q="${esc(WHY(a))}">?</button>` : ''}</dt><dd>${esc(nb(b))}${c}</dd></div>`).join('');
  if ($('useGap')) $('useGap').onclick = () => { st.gx = F(plan.gx, 1); st.sp = 'x'; st.n = String(plan.n); st.pin = String(plan.S); update(); focusR(); };
  if ($('useEco')) $('useEco').onclick = () => { if (st.n === 'auto' && r.n > 1) st.n = String(r.n); st.pin = String(ecoS(r)); update(); focusR(); };
  const row = (id, k, t, use, d) => `<div class="ck ${k}"><b>${esc(k ? t : t.replace(/ vyhovuje$/, ''))}</b>${use == null ? '' : `<span class="bar"><i style="width:${Math.min(100, use * 100)}%"></i></span><em>${use > 9.99 ? '>999' : F(use * 100)} %</em>`}<p>${d}</p></div>`;
  const av = r.sizes.filter(s => !s.na), least = av[0] === x && x.S > 1.5 && Math.max(...x.checks.filter(c => !c.info).map(c => c.use)) < .5;
  /* o průřezu rozhodlo odpojení při poruše: citlivější jistič je levnější než silnější kabel */
  const chB = !r.pinned && r.why === 'zs' && r.prot.type === 'mcb' && st.char !== 'B' ? K.solve({ ...st, char: st.char === 'D' ? 'C' : 'B' }) : null, gapA = r.dc && !r.each && !r.pinned && st.n === 'auto' ? K.solve({ ...st, gap: 'each', sp: K.spList(st.met, true)[st.sp] ? st.sp : spDef(st.met, true) }) : null, useG = gapA && !gapA.err && gapA.best && (!r.best || gapA.n < r.n) ? gapA : null, useB = chB && !chB.err && chB.best && (chB.n < r.n || chB.best.S < x.S) ? chB : null;
  $('alt').hidden = !(least || useB || useG); $('alt').innerHTML = useG ? `S mezerami mezi všemi kabely stačí ${esc(cut(useG.n, useG.best))}. <button class="link" type="button" id="useG">Použít</button>` : useB ? `O průřezu rozhodlo odpojení při poruše. S charakteristikou ${st.char === 'D' ? 'C' : 'B'} stačí ${esc(cut(useB.n, useB.best))}. <button class="link" type="button" id="useB">Použít</button>` : least ? isDC() && st.fam === 'dc-2xy' ? 'Nejmenší vyráběný průřez 2XY. Tenčí nabízí H1Z2Z2-K.' : 'Nejmenší vyráběný průřez v tomto provedení.' : '';
  if (useG) $('useG').onclick = () => { st.gap = 'each'; if (!sps()[st.sp]) st.sp = spDef(st.met); update(); focusR(); };
  if (useB) $('useB').onclick = () => { st.char = st.char === 'D' ? 'C' : 'B'; update(); focusR(); };
  $('checks').innerHTML = (low ? row('tr', 'inf', `Transformátor ${F(r.src.Sn)} kVA je přetížen`, null, esc(nb(`Jmenovitý proud ${F(tr)} A < IB = ${F(r.IB)} A. Zvolte větší transformátor nebo snižte zátěž.`))) : '')
    + x.checks.map(c => { const [t, d] = check(c, r), k = c.info ? 'inf' : c.ok ? '' : 'bad'; return [k === 'bad' ? 0 : 1, row(c.id, k, t, c.info || !Number.isFinite(c.use) ? null : c.use, esc(nb(d)) + (c.id === 'icn' ? ' <button class="link" type="button" id="goFuse">Použít pojistku</button>' : ''))]; }).sort((a, b) => a[0] - b[0]).map(a => a[1]).join('')
    + (skip ? row('src', 'opt', st.src === 'ik' ? 'Zkrat neposouzen, chybí zkratový proud' : 'Zkrat neposouzen', null, (r.dc ? 'Zadejte zkratový proud baterie.' : 'Zadejte transformátor nebo zkratový proud v rozvaděči.') + ' <button class="link" type="button" id="goSrc">Zadat</button>') : '');
  if ($('goFuse')) $('goFuse').onclick = () => { st.prot = 'gG'; st.In = ''; update(); focusR(); };
  if (skip) $('goSrc').onclick = askSrc;
  vs = variants(); const sel = v => v.fam === st.fam && v.n === r.n && v.x.S === x.S; $('varBox').hidden = !vs.some(v => !sel(v));
  $('vars').innerHTML = vs.map(v => `<button type="button" id="${v.id}" aria-pressed="${sel(v)}"><b>${esc(cut(v.n, v.x, v.x.name.replace(/^.* /, '')))}</b><span>${isDC() ? DCF[v.fam][0] : v.m === 'al' ? 'hliník' : 'měď'}, ${W(v.x.loss)}</span></button>`).join('');
  $('lay').textContent = nb([`Vnější průměr kabelu D = ${F(x.c.D, 1)} mm.`, r.dc ? `Nejvyšší dovolené napětí kabelu ${F(r.F.umax)} V DC.` : '', ...h[1], r.each || r.lays > 1 || r.n > 1 ? `Seskupení: ${r.g.src}.` : '', r.g.warn || '', 'Platí pro samostatnou trasu bez souběhu s jinými zatíženými kabely. Délka je bez montážní rezervy.'].filter(Boolean).join(' '));
  const tq = r.ref, near = r.calc && !r.bed ? ['125', '250', '500'].find(g => +g >= x.gap) : '', tab = near ? K.solve({ ...st, sp: near, n: String(r.n), pin: String(x.S), wt: '', cy: '' }) : null, tabI = tab && !tab.err && tab.n <= 20 && tab.pick.S === x.S ? tab.pick.Iz1 : 0;
  const iecTx = tq ? `Oteplení ${F(r.tmax - r.T0)} K, odpor jádra ${F(tq.R * 1000, 4)} Ω/km, tepelný odpor kabelu${st.met === 'D1' ? ' a chráničky' : ''} ${F(tq.Ti, 2)} a půdy ${F(tq.T4, 2)} K·m/W.` : '';
  if (r.calc) $('chain').innerHTML = `<b>${Fd(x.Iz1)} A</b> na kabel výpočtem podle ČSN IEC 60287${r.n > 1 ? ` <b>× ${r.n}</b> paralelně <b>= ${Fd(x.Iz)} A</b>` : ''}<br><span class="mut">${iecTx}${tabI ? ` Tabulky ČSN 33 2000-5-52 dávají pro nejbližší vyšší mezeru ${F(near / 10, 1)} cm ${Fd(tabI)} A na kabel.` : ''}</span>`;
  else $('chain').innerHTML = `<b>${Fd(x.base)} A × ${F(r.kt, 3)}</b> teplota${r.M.env === 'soil' ? ` <b>× ${F(r.ks, 2)}</b> půda` : ''} <b>× ${F(r.g.k, 2)}</b> seskupení${x.q > 1.0001 ? ` <b>× ${F(x.q, 3)}</b> mezera mezi plus a minus` : ''}${r.n > 1 ? ` <b>× ${r.n}</b> paralelně` : ''} <b>= ${Fd(x.Iz)} A</b>${tq ? `<br><span class="mut">Pro srovnání výpočet podle ČSN IEC 60287: ${Fd(tq.I)} A na kabel, tabulky ${Fd(x.Iz1)} A.</span>` : ''}${x.Ik0 ? `<br><span class="mut">${r.dc ? 'Ik' : 'Ik″'} na začátku vedení ${F(x.Ik0 / 1000, 1)} kA, na konci ${F(x.Ik3e / 1000, 1)} kA.</span>` : ''}`;
  $('sizeHint').textContent = r.pinned ? 'Průřez je zvolen ručně. Opětovným klepnutím se obnoví automatický návrh.' : 'Klepnutím na řádek zvolíte jiný průřez.';
  const Ix = r.prot.ii ? 'Ir' : 'In', SH = { iz: s => r.prot.In < r.IB - 1e-9 ? `${Ix} < IB` : s.Iz < r.prot.In ? `Iz < ${Ix}` : 'I2 > 1,45 Iz', du: () => `ΔU > ${F(r.du, 2)} %`, th: () => 'S < Smin', zs: () => r.dc ? 'Ikmin < Ia' : 'Ik1 < Ia' };
  const more = s => { const q = pins.get(s.S); return st.n === 'auto' && q && !q.err && q.pick.ok && q.n > r.n ? grp(q.n, r.single) : ''; };
  document.querySelector('#sizes tbody').innerHTML = r.sizes.filter(s => !s.na).map(s => `<tr data-s="${s.S}" class="${s.ok ? 'good' : more(s) ? '' : 'nok'} ${s.S === x.S ? 'sel' : ''}"><td><button type="button" id="sz${s.S}" aria-pressed="${s.S === x.S}">${F(s.S, 1)}${s.c.Spe !== s.S ? '+' + s.c.Spe : ''}</button></td><td>${F(Math.floor(s.Iz + 1e-9))}</td><td>${F(s.dUp, 2)}</td><td>${F(s.loss)}</td><td class="s">${s.ok ? 'vyhovuje' : more(s) || s.checks.filter(c => !c.info && !c.ok).map(c => SH[c.id](s))[0]}</td></tr>`).join('');
}
$('vars').onclick = e => { const id = e.target.closest('button')?.id, v = vs.find(q => q.id === id); if (!v) return; st.fam = v.fam; st.n = 'auto'; st.pin = v.pin; update(); $(id)?.focus({ preventScroll: true }); };
document.querySelector('#sizes tbody').onclick = e => { const t = e.target.closest('tr[data-s]'); if (!t) return; const s = t.dataset.s; st.pin = st.pin === s ? '' : s; update(); $('sz' + s)?.focus({ preventScroll: true }); };
/* zkrat je nepovinný: posoudí se, až když si o to člověk řekne */
const askSrc = () => { if (isDC()) st.src = 'ik'; else if (st.src !== 'ik') st.src = K.TRAFO[trv] && +st.U <= 400 ? trv : 'vl'; update(); const e = $(st.src === 'ik' ? 'ik' : 'src'); reveal(e); e.focus({ preventScroll: true }); };
$('zkGo').onclick = askSrc; $('zkNo').onclick = () => { st.src = 'none'; update(); $('zkGo').focus({ preventScroll: true }); };
$('toHow').onclick = () => { $('d1').open = true; $('d1').scrollIntoView({ block: 'start' }); $('d1').querySelector('summary').focus({ preventScroll: true }); };
$('toAuto').onclick = () => { Object.assign(st, AUTO, PICK); hold = false; update(); focusR(); };
/* protokol do dokumentace: zadání, návrh a všechna posouzení s hodnotami */
const fitLine = r => `Výkop: šířka ${F(r.fit.W / 10)} cm, potřebná ${F(Math.ceil(r.fit.need / 10))} cm${r.fit.ok ? '' : ', nevejde se'}`;
function protocol() {
  const r = last, x = r.pick, m = r.M, h = howTo(r), e = editing && rows.find(q => q.id === editing), L = [];
  if (e) L.push(`Označení: ${e.name}${e.from || e.to ? ` (${[e.from, e.to].filter(Boolean).join(' – ')})` : ''}`);
  L.push(`Kabel: ${cut(r.n, x)}`, `Délka trasy: ${F(r.len, 1)} m, kabelu celkem ${F(r.len * x.pieces, 1)} m`,
    `Uložení: ${[h[0], ...h[1]].filter(q => q && !(r.fit && /^Potřebná šířka pro/.test(q))).map((q, i) => i ? q[0].toLowerCase() + q.slice(1) : q).join(', ').replace(/\.(?=,|$)/g, '')}`, `Způsob uložení: ${way(r)}, ${m.env === 'soil' ? `půda ${st.tSoil} °C, ${soilTx()}` : `vzduch ${st.tAir} °C`}${r.calc ? ', zatížitelnost výpočtem podle ČSN IEC 60287' : ''}`,
    `Zátěž: ${F(r.PkW, 1)} kW, ${r.dc ? '' : `cos φ ${st.cos}, `}${F(r.U)} V${r.dc ? ' DC (nejnižší provozní napětí)' : ''}, IB = ${F(r.IB, 1)} A`, `Jištění: ${r.prot.label}${r.prot.ii && r.src ? `, Ii = ${F(x.ii, 1)} × Ir` : ''}${r.src && !(r.prot.type === 'mcb' && icu(r) > 10) ? `, vypínací schopnost aspoň ${icu(r)} kA${r.dc ? ' DC' : ''}` : ''}${r.dc ? ', jmenovité napětí podle nejvyššího napětí baterie' : ''}`);
  if (r.fit) L.push(fitLine(r)); if (r.cyc) L.push(`Cyklický provoz: plný proud ${F(r.cyc.h, 1)} h denně, Iz = ${F(Math.floor(r.cyc.Iz))} A podle IEC 60853 (informativně)`);
  if (r.src) L.push(`${r.dc ? 'Zkrat na svorkách baterie: Ik' : 'Zkrat v rozvaděči: Ik″'} = ${F(x.Ik0 / 1000, 1)} kA${r.src.Sn ? ` (transformátor ${F(r.src.Sn)} kVA${num(st.fl) > 0 ? `, přívod ${st.fl} m, ${st.fn} × ${st.fs} mm² ${st.fm === 'cu' ? 'Cu' : 'Al'}` : ''})` : ''}, na konci kabelu ${F(x.Ik3e / 1000, 1)} kA`);
  L.push('', 'Posouzení:'); x.checks.forEach(c => L.push('- ' + check(c, r).join(': ').replace(/: (?=[A-ZIÚ])/, ': '))); if (!r.src) L.push('- Zkrat neposouzen');
  L.push(`Výsledek: ${x.ok ? r.fit && !r.fit.ok ? 'kabel vyhovuje, do výkopu se nevejde' : 'vyhovuje' : 'nevyhovuje'}`, r.dc ? `Podle ČSN 33 2000-4-43 a 5-52, dvě zatížené žíly${r.calc ? ', zatížitelnost v zemi podle ČSN IEC 60287' : ''}.` : 'Podle ČSN 33 2000-4-41, 4-43, 5-52 a ČSN EN 60909-0.', `Kalkulačka kabelů NN, verze ${VER}, ${new Date().toLocaleDateString('cs-CZ')}`); return L.join('\n');
}
$('copy').onclick = async () => {
  const t = protocol();
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch {}
  if (!ok) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch {} a.remove(); $('copy').focus({ preventScroll: true }); }
  if (ok) return toast('Výsledek byl zkopírován.');
  $('cpT').value = t; $('cpD').showModal(); $('cpT').select();
};
function update() {
  normal(); last = K.solve(st);
  /* počítá se vždy z hodnoty, kterou člověk zadal; druhá veličina je jen zobrazený přepočet */
  const d = v => F(v, v < 1 ? 3 : v < 10 ? 2 : 1).replace(/\s/g, '');
  if (!last.err) { if (st.by === 'P') st.I = d(last.IB); else st.P = d(last.PkW); } else if (last.at === st.by) st.view = st.by;
  if (st.pin && !last.err && !last.pinned) { toast(`Průřez ${F(num(st.pin), 1)} mm² v tomto provedení a uložení není k dispozici.`); st.pin = ''; last = K.solve(st); }
  if (hold && st.prot === 'auto' && !st.In && !st.ii && !st.td && st.n === 'auto' && !st.pin) hold = false;
  syncForm(); render(); picture(); mem.set('kabely.draft', st); mem.set('kabely.edit', editing);
}
let tt; function toast(t, b, fn) { clearTimeout(tt); if (!t) { $('toast').innerHTML = ''; return; } $('toast').innerHTML = `<span>${esc(t)}</span>${b ? `<button type="button">${esc(b)}</button>` : ''}`; if (b) $('toast').querySelector('button').onclick = () => { $('toast').innerHTML = ''; fn(); }; tt = setTimeout(() => { $('toast').innerHTML = ''; }, b ? 8000 : 3500); }

/* ---------- vysvětlivky: myš najetím, dotyk a klávesnice klepnutím ---------- */
let tipB = null, tipPin = false;
const tipOff = () => { if (tipB) tipB.setAttribute('aria-expanded', 'false'); tipB = null; tipPin = false; $('tip').hidden = true; };
const tipOn = (b, pin) => {
  if (tipB && tipB !== b) tipOff(); tipB = b; tipPin = pin; b.setAttribute('aria-expanded', 'true'); const t = $('tip'); t.textContent = nb(b.dataset.q); t.hidden = false;
  const a = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.max(12, Math.min(innerWidth - w - 12, a.left + a.width / 2 - w / 2)) + 'px'; t.style.top = (a.top - h - 9 > 64 ? a.top - h - 9 : a.bottom + 9) + 'px';
};
const qOf = e => e.target.closest?.('.qm');
document.addEventListener('pointerover', e => { const b = qOf(e); if (e.pointerType === 'mouse') { if (b) { if (!tipPin || b !== tipB) tipOn(b, false); } else if (tipB && !tipPin) tipOff(); } });
document.addEventListener('click', e => { const b = qOf(e); if (b) { e.preventDefault(); if (tipB === b && tipPin) tipOff(); else tipOn(b, true); } else tipOff(); });
document.addEventListener('focusout', e => { if (qOf(e)) tipOff(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && tipB) { e.stopPropagation(); tipOff(); } });
addEventListener('scroll', tipOff, true); addEventListener('input', tipOff);
document.querySelectorAll('.qm').forEach(b => b.setAttribute('aria-label', 'Vysvětlivka'));

/* ---------- přepínání ---------- */
function buttons() { const l = location.hash === '#listina'; $('reset').hidden = l; $('save').hidden = l || !!last?.err; $('newC').hidden = !l; $('xls').hidden = !l || !canSave || !mine().length; }
function view() { const l = location.hash === '#listina'; $('list').hidden = !l; $('calc').hidden = l; $('calc').style.display = l ? 'none' : ''; buttons(); for (const [i, on] of [['tList', l], ['tCalc', !l]]) on ? $(i).setAttribute('aria-current', 'page') : $(i).removeAttribute('aria-current'); $('dock').classList.toggle('off', l); if (!l) picture(); scrollTo(0, 0); }
const go = h => { if (location.hash === '#' + h || (!location.hash && h === 'vypocet')) view(); else location.hash = h; };
addEventListener('hashchange', view);
$('dock').onclick = () => $('res').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
const io = new IntersectionObserver(e => $('dock').classList.toggle('off', e[0].isIntersecting || location.hash === '#listina'), { rootMargin: '0px 0px -30% 0px' }); io.observe($('res'));

/* ---------- listina ---------- */
let ls = mem.get('kabely.zobrazeni') || (innerWidth < 900 ? 'tab' : 'sch');
let col = null, mode = 'wait', dl = null, canSave = !window.claude, cur = mem.get('kabely.projekt') || 'Můj projekt';
const mine = () => rows.filter(r => r.project === cur).sort((a, b) => (a.at || 0) - (b.at || 0));
const calc = r => K.solve(clean(r.state));
function list() {
  const names = [...new Set([...rows.map(r => r.project), cur])].sort((a, b) => a.localeCompare(b, 'cs')); opts($('proj'), names.map(n => [n, n]), cur); $('projs').innerHTML = names.map(n => `<option value="${esc(n)}">`).join('');
  const a = mine(); $('cnt').textContent = a.length; buttons(); $('sum').hidden = $('segLs').hidden = mode === 'wait' || !a.length; $('lsBad').textContent = '';
  $('where').textContent = mode === 'db' ? 'Kabely se ukládají k účtu a jsou dostupné i na jiném zařízení.' : mode === 'local' ? 'Kabely se ukládají pouze v tomto prohlížeči.' : '';
  if (mode === 'wait') { $('listBox').innerHTML = '<p class="empty">Načítám uložené kabely…</p>'; return; }
  if (!a.length) { $('listBox').innerHTML = `<div class="empty"><svg viewBox="0 0 240 150" aria-hidden="true">${draw3({ W: 240, H: 150, met: 'D2', sp: '0', n: 3, oth: 0, D: 40, form: '4', mat: 'Cu', S: 50, Spe: 50, mini: 1 })}</svg><h3>V projektu zatím není žádný kabel</h3><p class="mut">Navrhněte kabel a zvolte Uložit do seznamu. Seznam lze stáhnout do Excelu.</p><button class="b go" type="button" data-new="1">Navrhnout první kabel</button></div>`; return; }
  const all = a.map(r => [r, calc(r)]), no = all.filter(([, s]) => !s.err && !s.pick.ok).length; $('lsBad').textContent = no ? `${many(no, 'kabel nevyhovuje', 'kabely nevyhovují', 'kabelů nevyhovuje')}` : ''; totals(all);
  seg('segLs', 'ls', [['sch', 'Schéma'], ['tab', 'Tabulka']], ls); if (ls === 'sch') { $('listBox').innerHTML = scheme(all); return; }
  $('listBox').innerHTML = `<table id="rows" class="num"><thead><tr><th>Označení</th><th>Trasa</th><th>Kabel</th><th class="r">Délka trasy</th><th>Jištění</th><th class="r">Úbytek napětí</th><th>Posouzení</th><th></th></tr></thead><tbody>${all.map(([r, s]) => { const x = s.pick, e = esc(r.id), tr = [r.from, r.to].filter(Boolean).join(' – '); return `<tr><td data-l="Označení"><b>${esc(r.name)}</b></td><td data-l="Trasa">${esc(tr) || '–'}</td>${s.err ? `<td class="wide" colspan="5" data-l="Neúplné zadání">${esc(s.err)}</td>` : `<td class="wide" data-l="Kabel"><b>${esc(show(s.n, x))}</b><small>${place(clean(r.state).met)}${s.dc ? (s.each ? ', s mezerami' : ', dvojice') : ''}${s.plan ? ` ${s.plan.T > 1 ? s.plan.T + '\u00a0×\u00a0' : ''}${s.plan.width}\u00a0mm` : ''}</small></td><td class="r" data-l="Délka trasy">${F(s.len, 1)} m</td><td data-l="Jištění">${esc(s.prot.label)}</td><td class="r" data-l="Úbytek napětí">${F(x.dUp, 2)} %</td><td data-l="Posouzení"><span class="tag ${x.ok ? '' : 'bad'}">${x.ok ? 'vyhovuje' : 'nevyhovuje'}</span>${x.ok && (!s.src || x.checks.some(c => c.info)) ? `<small>${s.src ? 'jistič nestačí na zkrat' : 'zkrat neposouzen'}</small>` : ''}${s.fit && !s.fit.ok ? '<small>výkop je úzký</small>' : ''}</td>`}<td class="wide"><div class="act"><button class="b sm" data-o="${e}">Upravit</button><button class="b sm" data-c="${e}">Duplikovat</button><button class="b sm" data-x="${e}">Smazat</button></div></td></tr>`; }).join('')}</tbody></table>`;
}
/* součty pro objednávku */
function totals(all) {
  const m = new Map(), ok = all.filter(([, s]) => !s.err); for (const [, s] of ok) m.set(s.pick.name, (m.get(s.pick.name) || 0) + s.len * s.pick.pieces);
  const no = ok.filter(([, s]) => !s.pick.ok).length, miss = all.length - ok.length, note = (no ? ` Započteno i s ${no === 1 ? 'kabelem, který nevyhovuje' : `${no} kabely, které nevyhovují`}.` : '') + (miss ? ` Chybí ${many(miss, 'kabel s neúplným', 'kabely s neúplným', 'kabelů s neúplným')} zadáním.` : '');
  $('sum').innerHTML = ok.length ? `<h3>Kabely celkem</h3>${[...m].sort((a, b) => a[0].localeCompare(b[0], 'cs', { numeric: true })).map(([a, b]) => `<p class="num"><span>${esc(a)}</span><b>${F(b, 1)} m</b></p>`).join('')}<p class="hint">Délky jsou bez rezervy.${note}</p><h3>Jištění</h3>${ok.map(([r, s]) => `<p class="num"><span>${esc(r.name)}</span><b>${esc(s.prot.label.replace(/^(výkonový |modulový )?jistič /, ''))}</b></p>`).join('')}` : '';
}
/* kabely zavěšené na rozvaděčích, ze kterých vedou; napájecí rozvaděče jsou nahoře */
function scheme(all) {
  const key = v => (v || '').trim(), G = new Map(); for (const q of all) { const k = key(q[0].from); G.has(k) ? G.get(k).push(q) : G.set(k, [q]); }
  const feeds = k => k ? all.filter(([r]) => key(r.to) === k && key(r.from) !== k).map(([r]) => r) : [], depth = (k, seen = []) => seen.includes(k) ? 0 : Math.max(0, ...feeds(k).map(r => 1 + depth(key(r.from), [...seen, k])));
  const order = [...G.keys()].map(k => [k, k ? depth(k) : 1e6]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  const line = ([r, s]) => {
    const t = clean(r.state), e = esc(r.id); if (s.err) return `<button type="button" class="sr sc no" data-o="${e}"><span class="pr"></span><span class="ca"><b>${esc(r.name)}</b><small>${esc(s.err)}</small></span><span></span><span></span><span></span><span class="tag bad">Neúplné</span></button>`;
    const x = s.pick, u = Math.max(...x.checks.filter(c => !c.info && Number.isFinite(c.use)).map(c => c.use));
    return `<button type="button" class="sr sc${x.ok ? '' : ' no'}" data-o="${e}"><span class="pr"><svg viewBox="0 0 238 56" aria-hidden="true"><path d="M36 28H92M134 28H238" stroke="var(--ink)" stroke-width="2"/>${(isFuse(s.prot) ? SYM.fuse : SYM.brk)(92, 28)}</svg><b>${esc(nb(s.prot.label.match(/\d[\d\s]*(?:[,.]\d+)? A/)?.[0] || s.prot.label.replace(/^.*jistič /, '')))}</b></span><span class="ca" title="${esc(r.name)}"><b class="nt"><span>${esc(r.name)}</span> ${esc(cut(s.n, x))}</b><small>${F(s.len, 1)} m, ${place(t.met).replace(/^./, q => q.toLowerCase())}</small></span><span class="lo"><svg viewBox="0 0 42 56" aria-hidden="true"><path d="M0 28h6" stroke="var(--ink)" stroke-width="2"/>${(s.dc ? SYM.inv : SYM.load)(6, 28).replace(/var\(--cv\)/, 'none')}</svg><span><b>${esc(r.to || (s.dc ? 'Střídač' : 'Zátěž'))}</b><small>${F(s.PkW, 1)} kW${s.dc ? ' DC' : s.U === 400 ? '' : `, ${s.U} V`}</small></span></span><span class="us">${u > 9.99 ? '>999' : F(u * 100)} %<span class="bar"><i style="width:${Math.min(100, u * 100)}%"></i></span></span><span>${F(x.dUp, 2)} %</span><span class="tag ${x.ok ? '' : 'bad'}">${x.ok ? 'Vyhovuje' : 'Nevyhovuje'}${s.fit && !s.fit.ok ? '<small>výkop je úzký</small>' : ''}${x.ok && x.checks.some(c => c.info) ? '<small>jistič nestačí</small>' : ''}${x.ok && !s.src ? '<small>bez zkratu</small>' : ''}</span></button>`; };
  return `<div class="sch num"><div class="sc cap"><span></span><span>Kabel</span><span>Kam</span><span>Využití</span><span>Úbytek</span><span>Posouzení</span></div>${order.map(k => { const f = feeds(k); return `<h3>${esc(k || 'Bez uvedeného rozvaděče')}${f.length ? `<span>napájí ho ${esc(f.map(r => r.name).join(', '))}</span>` : ''}</h3><div class="sg">${G.get(k).map(line).join('')}</div>`; }).join('')}<p class="hint">Kliknutím na kabel ho otevřete k úpravě. Duplikovat a smazat ho můžete v Tabulce.</p></div>`;
}
const strip = r => ({ name: r.name, from: r.from, to: r.to, project: r.project, at: r.at, state: r.state });
async function put(r) {
  const i = rows.findIndex(x => x.id === r.id), old = rows[i]; if (i < 0) rows.push(r); else rows[i] = r; list();
  if (!col) { mem.set('kabely.listina', rows); return true; }
  try { await col.doc(r.id).set(strip(r)); return true; } catch { if (old) rows[rows.findIndex(x => x.id === r.id)] = old; else rows = rows.filter(x => x.id !== r.id); list(); toast('Uložení se nezdařilo. Zkuste to znovu.'); return false; }
}
async function del(id) {
  const r = rows.find(x => x.id === id); if (!r) return; rows = rows.filter(x => x.id !== id); if (editing === id) { editing = null; update(); } if (other?.e === id) { other = { s: { ...other.s, ...AUTO, ...PICK }, e: null }; mem.set('kabely.druhe', other); } list();
  if (!col) mem.set('kabely.listina', rows); else try { await col.doc(id).delete(); } catch { rows.push(r); list(); return toast('Odstranění se nezdařilo. Zkuste to znovu.'); }
  toast(`Kabel ${r.name} byl odstraněn.`, 'Vrátit', () => put(r)); $('newC').focus({ preventScroll: true });
}
const free = () => { let m = 0; for (const r of mine()) { const q = /^W(\d+)$/.exec(r.name); if (q) m = Math.max(m, +q[1]); } return 'W' + (m + 1); };
const nid = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
$('save').onclick = () => {
  if (mode === 'wait') return toast('Seznam se ještě načítá, zkuste to za chvíli.');
  const r = editing && rows.find(x => x.id === editing); $('dlgT').textContent = r ? 'Uložit změny' : 'Uložit do seznamu'; $('dOk').textContent = r ? 'Uložit změny' : 'Uložit kabel';
  $('dSum').textContent = `${cut(last.n, last.pick)}, ${F(last.len, 1)} m`; $('cName').value = r ? r.name : free(); $('cFrom').value = r?.from || ''; $('cTo').value = r?.to || ''; $('cProj').value = r ? r.project : cur; $('dlg').showModal(); $('cName').select();
};
$('dNo').onclick = () => $('dlg').close();
$('dForm').onsubmit = async e => {
  e.preventDefault(); const r = editing && rows.find(x => x.id === editing), p = $('cProj').value.trim() || 'Můj projekt';
  const o = { id: r ? r.id : nid(), name: $('cName').value.trim() || free(), from: $('cFrom').value.trim(), to: $('cTo').value.trim(), project: p, at: r ? r.at : Date.now(), state: { ...st } };
  $('dOk').disabled = true; cur = p; mem.set('kabely.projekt', cur); const ok = await put(o); $('dOk').disabled = false;
  if (ok) { $('dlg').close(); editing = null; update(); toast(`Kabel ${o.name} byl uložen do seznamu.`, 'Zobrazit', () => go('listina')); }
};
$('ver').textContent = `Verze ${VER}.`; $('cpX').onclick = () => $('cpD').close();
const fresh = () => { const was = rows.length > 0; editing = null; update(); go('vypocet'); focusR(); if (was) toast('Zadání je převzaté z posledního výpočtu.', 'Začít znovu', () => $('reset').click()); };
$('newC').onclick = fresh;
$('listBox').onclick = async e => {
  const d = e.target.closest('[data-o],[data-c],[data-x],[data-new]')?.dataset; if (!d) return; if (d.new) return fresh(); if (d.x) return del(d.x); const r = rows.find(x => x.id === (d.o || d.c)); if (!r) return;
  if (d.c) { if (await put({ ...r, id: nid(), name: r.name + ' kopie', at: Date.now(), state: { ...r.state } })) { toast('Kopie byla uložena do seznamu.'); $('newC').focus({ preventScroll: true }); } return; }
  const old = { ...st }, oe = editing, oh = hold, oo = other; st = clean(r.state); if (st.sys !== old.sys) { other = { s: old, e: oe }; mem.set('kabely.druhe', other); } hold = false; editing = r.id; update(); go('vypocet'); focusR(); toast(`Otevřen kabel ${r.name}.`, 'Zpět k předchozímu', () => { st = old; editing = oe; hold = oh; other = oo; mem.set('kabely.druhe', other); update(); focusR(); });
};
$('segLs').addEventListener('change', e => { ls = e.target.value; mem.set('kabely.zobrazeni', ls); list(); });
$('proj').onchange = () => { cur = $('proj').value; mem.set('kabely.projekt', cur); list(); };
const lib = () => window.XLSX ? Promise.resolve() : new Promise((a, b) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = a; s.onerror = b; document.head.append(s); });
$('xls').onclick = async () => {
  toast('Připravuji Excel…');
  try {
    await lib(); const q = (v, d) => Number.isFinite(v) ? +v.toFixed(d) : '';
    const head = ['Označení', 'Odkud', 'Kam', 'Kabel', 'Paralelně', 'Kabelů celkem', 'Soustava', 'Délka trasy (m)', 'Délka kabelu celkem (m)', 'Napětí (V)', 'Výkon (kW)', 'cos φ', 'IB (A)', 'Jištění', 'Ii (× Ir)', 'Vypínací schopnost min. (kA)', 'Uložení', 'Uspořádání', 'Šířka žlabu (mm)', 'Počet žlabů', 'Obvodů ve vrstvě', 'Odpor půdy nebo zásypu (K·m/W)', 'Šířka výkopu (cm)', 'Potřebná šířka (cm)', 'k teploty', 'k půdy', 'k seskupení', 'Iz (A)', 'Zdroj Iz', 'Iz cyklicky (A)', 'ΔU (%)', 'Ztráty (W)', 'Ik začátek (kA)', 'Ik min. konec (A)', 'Průměr (mm)', 'Hmotnost (kg)', 'Posouzení', 'Zkrat'];
    const body = mine().map(r => { const s = calc(r), x = s.pick, t = clean(r.state); return s.err ? [r.name, r.from, r.to, s.err] : [r.name, r.from, r.to, x.name, s.n, x.pieces, s.dc ? 'DC' : 'AC', s.len, s.len * x.pieces, s.U, q(s.PkW, 2), s.dc ? '' : num(t.cos), q(s.IB, 1), s.prot.label, s.src && s.prot.ii ? x.ii : '', s.src ? icu(s) : '', s.M.name, s.each ? spFull(s.spText, s.n) : s.spText, s.plan ? s.plan.width : '', s.plan ? s.plan.T : '', s.plan ? s.plan.m : s.n + s.others, s.M.env === 'soil' ? s.rhoC ?? num(t.rho) : '', s.fit ? s.fit.W / 10 : '', s.fit ? Math.ceil(s.fit.need / 10) : '', ...(s.calc ? ['', '', ''] : [q(s.kt, 3), s.ks, s.g.k]), Math.floor(x.Iz * 10 + 1e-6) / 10, s.calc ? 'výpočet ČSN IEC 60287' : 'tabulky ČSN 33 2000-5-52', s.cyc ? Math.floor(s.cyc.Iz) : '', q(x.dUp, 2), q(x.loss, 0), q(x.Ik0 / 1000, 1), q(x.Ik1, 0), x.c.D, q(x.mass, 0), x.ok ? s.fit && !s.fit.ok ? 'vyhovuje, výkop je úzký' : 'vyhovuje' : 'nevyhovuje', s.src ? (x.checks.some(c => c.info) ? 'jistič nestačí na zkrat' : 'posouzen') : 'neposouzen']; });
    const ws = XLSX.utils.aoa_to_sheet([head, ...body]); ws['!cols'] = head.map((h, i) => ({ wch: Math.max(h.length, ...body.map(b => String(b[i] ?? '').length)) + 2 })); ws['!autofilter'] = { ref: ws['!ref'] };
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Kabelová listina');
    const data = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }), filename = 'Kabelova listina ' + cur.replace(/[^\p{L}\d _.-]/gu, '') + '.xlsx';
    if (dl) await dl.save({ filename, data }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; a.click(); }
    toast('Soubor Excel byl stažen.');
  } catch (e) { toast(e?.code === 'declined' ? 'Stažení jste zrušili.' : 'Soubor Excel se nepodařilo stáhnout.'); }
};

/* ---------- start ---------- */
const boot = d => { if (d?.st) { st = clean(d.st); editing = d.editing || null; } update(); };
addEventListener('storage', e => { if (mode === 'local' && e.key === 'kabely.listina') { const a = mem.get('kabely.listina'); rows = Array.isArray(a) ? a : []; lost(); list(); } });
const lost = () => { if (editing && !rows.some(r => r.id === editing)) { editing = null; update(); } };
list(); update(); view();
window.claude?.hot?.snapshot?.(() => ({ st, editing })); if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else if (window.claude?.hot?.data) boot(window.claude.hot.data);
const local = () => { if (mode !== 'wait') return; mode = 'local'; const a = mem.get('kabely.listina'); rows = Array.isArray(a) ? a : []; lost(); list(); if (editing) syncForm(); };
/* kabely uložené v době, kdy úložiště účtu neodpovídalo, se po připojení přesunou k účtu; z prohlížeče zmizí až po potvrzení */
const move = async c => {
  const a = mem.get('kabely.listina'); if (!Array.isArray(a) || !a.length) return; const left = []; let n = 0;
  for (const r of a) try { if (r?.id && r.state) { await c.doc(r.id).set(strip(r)); n++; } } catch { left.push(r); }
  mem.set('kabely.listina', left); if (n) toast(`${many(n, 'Kabel byl přesunut', 'kabely byly přesunuty', 'kabelů bylo přesunuto')} k účtu.`.replace(/^1 /, ''));
};
if (!window.claude?.use) local();
else {
  window.claude.use('downloads').then(d => { dl = d; canSave = !!d; list(); }, () => {});
  const to = setTimeout(local, 12000);
  window.claude.use('db').then(db => {
    if (!db) { clearTimeout(to); return local(); }
    const c = db.collection('kabely');
    c.onSnapshot(s => {
      const old = !!s.metadata?.fromCache, first = mode !== 'db';
      if (first) { if (old && !s.docs.length) return; clearTimeout(to); mode = 'db'; col = c; }
      rows = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => r.state);
      if (first) { const a = mem.get('kabely.listina'); if (Array.isArray(a)) for (const r of a) if (r?.id && r.state && !rows.some(q => q.id === r.id)) rows.push(r); move(c); }
      if (!old) lost(); list(); if (editing) syncForm();
    }, () => { clearTimeout(to); if (mode === 'db') toast('Spojení se seznamem se přerušilo. Obnovte stránku.'); else local(); });
  }, () => { clearTimeout(to); local(); });
}
}
