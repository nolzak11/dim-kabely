/* Řez uložením. Vrací { svg, H }; rozměry v pixelech plátna, kóty ve skutečných hodnotách. */
(function (root) {
'use strict';
const f = v => (+v).toFixed(1), cz = v => (Math.round(v * 10) / 10).toLocaleString('cs-CZ');
const CORE = { L1: '#7b4526', L2: '#22252a', L3: '#8d9297', N: '#3f8fe0', PE: '#f2cb1d' };
const el = (x, y, r, c, a = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${a}/>`;
const box = (x, y, w, h, c, a = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" fill="${c}" ${a}/>`;
const line = (d, c = 'dm') => `<path d="${d}" class="${c}"/>`;
const text = (x, y, t, a = 'middle', c = '') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" class="dt ${c}">${t}</text>`;
const dimX = (a, b, y, t, up, c = '') => line(`M${f(a)} ${f(y)}H${f(b)}M${f(a)} ${f(y - 5)}v10M${f(b)} ${f(y - 5)}v10`, 'dm ' + c) + text(Math.max(30, (a + b) / 2), up ? y - 8 : y + 17, t, 'middle', c);

function section(o) {
  const { W, met, D, form, single, one, dc, each, mat, sp } = o, wide = W > 700, N = o.n * (each ? 2 : 1);
  const uw = single && !each ? (one || dc ? 2 : 3) : 1, uh = single && !each && !dc ? 1.87 : 1;   // šířka a výška jednoho obvodu v průměrech kabelu
  const gap = sp === 's' || sp === 't' || sp === '0' ? 0 : sp === 'd' || sp === 'v' && !each ? D : +o.gap || 0;
  const metal = mat === 'Cu' ? '#d98348' : '#dfe3e7', edge = mat === 'Cu' ? '#b8632c' : '#b2b9c1';
  const core = (x, y, r, m) => el(x, y, r, CORE[m]) + (m === 'PE' ? `<path d="M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 0 1 ${f(2 * r)} 0z" fill="#1f9a4d" transform="rotate(-35 ${f(x)} ${f(y)})"/>` : '') + el(x, y, r * .66, metal, `stroke="${edge}" stroke-width="${f(Math.max(.5, r * .07))}"`);
  /* jeden kabel: k = barva žíly jednožilového kabelu, + nebo −, jinak vícežilový */
  const cable = (x, y, r, k) => {
    let s = el(x, y, r, '#2b3038', 'class="sheath"');
    if (k === '+' || k === '-') { const w = r * .24; s += el(x, y, r * .78, k === '+' ? '#d8392f' : '#f1f2f4') + el(x, y, r * .55, metal) + (r > 4 ? `<path d="M${f(x - w)} ${f(y)}h${f(2 * w)}${k === '+' ? `M${f(x)} ${f(y - w)}v${f(2 * w)}` : ''}" stroke="#1c1d20" stroke-width="${f(Math.max(1, r * .13))}"/>` : ''); }
    else if (k) s += core(x, y, r * .8, k);
    else {
      s += el(x, y, r * .86, '#565d67'); const c = form === '3' ? ['L1', 'N', 'PE'] : form === '5' ? ['L1', 'L2', 'L3', 'N', 'PE'] : ['L1', 'L2', 'L3', 'PE'], sn = Math.sin(Math.PI / c.length), ri = r * .84, rr = ri * sn / (1 + sn), d = ri - rr;
      c.forEach((m, i) => { const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / c.length; s += core(x + d * Math.cos(a), y + d * Math.sin(a), rr * .95 * (form === '3+' && m === 'PE' ? .76 : 1), m); });
    }
    return r < 7 ? s : s + `<path d="M${f(x - r * .72)} ${f(y - r * .55)}A${f(r * .91)} ${f(r * .91)} 0 0 1 ${f(x + r * .1)} ${f(y - r * .9)}" stroke="#fff" stroke-opacity=".35" stroke-width="${f(Math.max(1, r * .06))}" fill="none" stroke-linecap="round"/>`;
  };
  /* středy kabelů jednoho obvodu v průměrech, počítáno od středu základny nahoru */
  const unit = i => {
    if (!single) return [[0, .5, '']];
    if (each) return [[0, .5, i % 2 ? '-' : '+']];
    if (dc) return [[-.5, .5, i % 2 ? '-' : '+'], [.5, .5, i % 2 ? '+' : '-']];
    const a = one ? 0 : -.5; return [[a - .5, .5, one ? 'N' : 'L1'], [a + .5, .5, one ? 'PE' : 'L2'], ...(one ? [] : [[a + 1.5, .5, 'PE']]), [a, 1.366, one ? 'L1' : 'L3']];
  };
  const put = (x, y, d, i, dir = -1) => unit(i).map(([a, b, k]) => cable(x + a * d, y + dir * b * d, d / 2, k)).join('');
  const ratio = gap ? Math.max(.35, Math.min(gap / D, N > 6 ? 1 : N > 3 ? 1.5 : 2.2)) : 0;
  let s = '';

  if (met === 'D2' || met === 'D1') {
    const H = wide ? 300 : 270, duct = met === 'D1', k = duct ? (each ? 1.6 : single ? 1.35 : 1.7) : 1, gy = 46, by = H - (gap && N > 1 ? 40 : 24), span = N * uw * k + (N - 1) * ratio;
    const side = wide ? 190 : 72, d = Math.min((by - gy) * (duct ? .27 / Math.max(1, uw * .62) : .34 / Math.max(1, uh * .78)), (W - side - 50) / span, wide ? 90 : 70), w = d * span, tall = duct ? d * uw * k : d * uh;
    const cw = Math.min(W - (wide ? 150 : 80), w + Math.max(wide ? 56 : 24, Math.min(d * 1.4, W - side - w))), cx = Math.max(W / 2, 68 + cw / 2), x0 = cx - cw / 2, x1 = cx + cw / 2, bed = tall + 24, my = gy + Math.max(18, (by - bed - gy) * .42), X = i => cx - w / 2 + d * uw * k / 2 + i * d * (uw * k + ratio);
    s += box(0, gy, W, H - gy, 'var(--so)') + box(0, gy + 9, W, 15, 'var(--so3)');
    for (let i = 0; i < W / 40; i++) { const a = (i * 137) % W, b = gy + 42 + (i * 71) % (H - gy - 54); if (a < x0 - 62 || a > x1 + 14) s += `<ellipse cx="${a}" cy="${b}" rx="${4 + i % 3 * 2}" ry="${3 + i % 2 * 1.5}" fill="var(--so2)"/>`; }
    s += box(x0, gy, cw, by - gy, 'var(--bf)'); for (let i = 0; i < cw / 24; i++) s += el(x0 + 8 + (i * 61) % (cw - 16), gy + 32 + (i * 37) % Math.max(8, by - bed - gy - 40), 1.4 + i % 2 * .8, 'var(--so2)');
    s += box(x0, by - bed, cw, bed, 'var(--sa)') + `<path d="M${f(x0)} ${gy}V${by}H${f(x1)}V${gy}" fill="none" stroke="var(--ed)" stroke-width="1.6"/>` + box(0, gy, W, 9, 'var(--gr)');
    let wv = `M0 ${f(my)}`; for (let x = 0; x < W; x += 40) wv += 'q10 -5 20 0t20 0'; s += `<path d="${wv}" fill="none" stroke="var(--cv)" stroke-width="6"/>`;   // zkrácená hloubka
    for (let i = 0; i < N; i++) {
      if (!duct) { s += put(X(i), by - 12, d, i); continue; }
      const R = d * uw * k / 2, y = by - 11 - R, low = each || !single ? R * .87 : dc ? d * .5 : one ? d * .79 : d * .93;
      s += el(X(i), y, R, '#c4492f') + el(X(i), y, R * .87, 'var(--du)') + put(X(i), y + low, d, i);
    }
    s += line(`M${f(x0 - 16)} ${gy}V${f(my - 8)}M${f(x0 - 16)} ${f(my + 8)}V${by}M${f(x0 - 21)} ${gy}h10M${f(x0 - 21)} ${by}h10`) + text(x0 - 25, (my + by) / 2 + 5, '0,7 m', 'end');
    if (N > 1 && gap) s += dimX(X(0) + d * uw * k / 2, X(1) - d * uw * k / 2, by + 11, cz(gap / 10) + ' cm');
    if (o.trench) s += dimX(x0 + 5, x1 - 5, 32, (cw > 190 ? 'výkop ' : '') + o.trench, 1, o.slim ? 'warn' : '');
    else if (!duct && N > 1 && w > 120 && by - bed - my > 34) s += dimX(X(0) - d * uw / 2, X(N - 1) + d * uw / 2, by - bed - 9, `celkem ${cz(Math.ceil((N * uw * D + (N - 1) * gap) / 10))} cm`, 1);
    return { svg: s, H };
  }

  if (met === 'E' || met === 'L' || met === 'U') {
    const T = o.T || 1, show = Math.min(T, 6), M = (o.m || o.n) * (each ? 2 : 1), width = o.width || 200, H = show < 3 ? 300 : 90 + show * 84, top = 12, base = H - 50, step = show > 1 ? Math.min(150, (base - top - 24) / show) : 0;
    const room = W - (show > 1 ? wide ? 440 : 150 : wide ? 400 : 84), sc = Math.min(room / width, (show > 1 ? step * .5 : 92) / (D * uh), wide ? 3.2 : 2.4), d = D * sc, w = width * sc + 6, cx = W / 2 - (show > 1 && !wide ? 34 : 0), x0 = cx - w / 2, x1 = cx + w / 2;
    const wall = Math.max(16, Math.min(60 * sc, show > 1 ? step * .5 : 110)), rx = [x0 - 18, x1 + 18];
    s += box(0, 0, W, top, 'var(--wl)') + `<path d="M0 ${top}H${W}" stroke="var(--ed)" stroke-width="1.4"/>`;
    for (const x of rx) s += `<path d="M${f(x)} ${top}V${base + 20}" stroke="var(--st2)" stroke-width="5"/><path d="M${f(x)} ${top}V${base + 20}" stroke="var(--cv)" stroke-width="1.2" stroke-dasharray="2 3"/>` + box(x - 9, top, 18, 5, 'var(--st2)');
    for (let j = 0; j < show; j++) {
      const y = base - j * step, c = Math.max(0, Math.min(M, N - j * M)), hole = Math.max(9, Math.min(16, 14 * sc));
      s += box(rx[0] - 13, y + 3, rx[1] - rx[0] + 26, 10, 'var(--st3)', 'rx="1.5"') + rx.map(x => box(x - 7, y + 13, 14, 5, 'var(--st2)')).join('');
      s += met === 'L' ? `<path d="M${f(x0 + 7)} ${f(y - wall)}H${f(x0)}V${f(y)}h9M${f(x1 - 7)} ${f(y - wall)}H${f(x1)}V${f(y)}h-9" fill="none" stroke="var(--st)" stroke-width="5"/>` + box(x0 + 3, y - 8, w - 6, 8, 'var(--st)') : `<path d="M${f(x0 + 6)} ${f(y - wall)}H${f(x0)}V${f(y)}H${f(x1)}V${f(y - wall)}h-6" fill="none" stroke="var(--st)" stroke-width="5"/>`;
      if (met === 'E') for (let x = x0 + hole; x < x1 - hole; x += hole * 1.7) s += box(x, y - 3.5, hole * .8, 6.5, 'var(--cv)');
      const pitch = (D * uw + gap) * sc, X = i => cx + (i - (c - 1) / 2) * pitch, fl = y - (met === 'L' ? 8 : 2.5); for (let i = 0; i < c; i++) s += put(X(i), fl, d, j * M + i);
      if (c > 1 && gap && (j === show - 1 || N - (j + 1) * M < 2)) s += dimX(X(0) + d * uw / 2, X(1) - d * uw / 2, fl - d * uh - 9, Math.ceil(gap) + ' mm', 1);
    }
    if (show > 1) s += line(`M${f(rx[1] + 24)} ${f(base - step)}V${f(base)}m-5 0h10M${f(rx[1] + 19)} ${f(base - step)}h10`) + text(rx[1] + 33, base - step / 2 + 5, wide ? 'nejméně 300 mm' : '300 mm', 'start');
    if (T > show) s += text(16, H - 12, `nakresleno ${show} z ${T} pater`, 'start');
    return { svg: s + (o.width ? dimX(x0, x1, base + 24, width + ' mm') : ''), H };
  }

  /* stěna, trubka a kanál; víc kabelů vedle sebe se kreslí při pohledu podél stěny, aby se vešly na šířku */
  const H = 260, brick = (x, y, w, h) => { let q = box(x, y, w, h, 'var(--wl)') + '<g stroke="var(--ed)" stroke-opacity=".3" stroke-width="1.2">'; if (h > w) for (let a = y + 30, i = 0; a < y + h; a += 30, i++) q += `<path d="M${f(x)} ${f(a)}h${f(w)}M${f(x + (i % 2 ? w * .33 : w * .66))} ${f(a)}v-30"/>`; else for (let a = x + 60, i = 0; a < x + w; a += 60, i++) q += `<path d="M${f(a)} ${f(y)}v${f(h)}"/>`; return q + '</g>'; };
  if (met === 'C' || (met === 'B2' && o.box)) {
    const chan = met === 'B2', flat = N * uw > 3;
    if (flat) {
      const wy = 46, span = N * uw + (N - 1) * ratio, pad = chan ? 16 : 0, d = Math.min(80, (H - wy - 70) / uh, (W - (wide ? 160 : 40) - 2 * pad) / span), w = d * span, x0 = W / 2 - w / 2, X = i => x0 + d * uw / 2 + i * d * (uw + ratio);
      s += brick(0, 0, W, wy) + `<path d="M0 ${wy}H${W}" stroke="var(--ed)" stroke-width="1.6"/>`;
      if (chan) s += `<rect x="${f(x0 - pad)}" y="${wy}" width="${f(w + 2 * pad)}" height="${f(d * uh * 1.18 + 6)}" fill="var(--bg)" stroke="var(--st)" stroke-width="5"/>`;
      for (let i = 0; i < N; i++) s += put(X(i), wy + (chan ? 3 : 1), d, i, 1);
      const y = wy + d * uh * (chan ? 1.18 : 1) + 26;
      if (gap && N > 1) s += dimX(X(0) + d * uw / 2, X(1) - d * uw / 2, y - 10, Math.ceil(gap) + ' mm'); else s += text(W / 2, y + 4, chan ? `kanál uvnitř aspoň ${o.box[0]} × ${o.box[1]} mm` : 'kabely se dotýkají');
      const h = Math.min(H, Math.ceil(y + 48)); return { svg: s + text(16, h - 12, 'pohled podél stěny', 'start', 'soft'), H: h };
    }
    const xw = (wide ? W * .42 : 54), span = (N * uw + (N - 1) * ratio), d = Math.min(H * .32, (H - 50) / Math.max(span, 1)), h = d * span, yy = i => H / 2 - h / 2 + d * uw / 2 + i * d * (uw + ratio), put90 = (i, x, y) => unit(i).map(([a, b, k]) => cable(x + b * d, y + a * d, d / 2, k)).join(''), out = d * uh;
    s += brick(xw - 54, 0, 54, H) + `<path d="M${f(xw)} 0V${H}M${f(xw - 54)} 0V${H}" stroke="var(--ed)" stroke-width="1.6"/>`;
    if (chan) s += `<rect x="${f(xw)}" y="${f(H / 2 - h / 2 - 9)}" width="${f(out * 1.18 + 6)}" height="${f(h + 18)}" fill="var(--bg)" stroke="var(--st)" stroke-width="5"/>`;
    for (let i = 0; i < N; i++) { if (!chan && uh === 1 && uw === 1) s += `<path d="M${f(xw)} ${f(yy(i) - d / 2 + 2)}h${f(d / 2)}a${f(d / 2)} ${f(d / 2 - 2)} 0 0 1 0 ${f(d - 4)}H${f(xw)}" fill="none" stroke="var(--st2)" stroke-width="7"/>`; s += put90(i, xw + (chan ? 3 : 0), yy(i)); }
    const tx = xw + out * (chan ? 1.18 : 1) + 24;
    if (gap && N > 1) { const a = yy(0) + d * uw / 2, b = yy(1) - d * uw / 2; s += line(`M${f(tx)} ${f(a)}V${f(b)}M${f(tx - 5)} ${f(a)}h10M${f(tx - 5)} ${f(b)}h10`) + text(tx + 10, (a + b) / 2 + 5, Math.ceil(gap) + ' mm', 'start'); }
    else s += chan ? text(tx, H / 2 - 4, 'kanál uvnitř aspoň', 'start') + text(tx, H / 2 + 14, `${o.box[0]} × ${o.box[1]} mm`, 'start') : text(tx, H / 2 + 5, N * uw > 1 ? 'kabely se dotýkají' : 'na příchytkách', 'start');
    return { svg: s, H };
  }
  /* společná trubka: svazek v řadách, nejmenší kružnice okolo něj */
  const pos = []; { let m = N, row = Math.ceil((Math.sqrt(8 * m + 1) - 1) / 2), y = 0; while (m > 0) { const c = Math.min(row, m); for (let i = 0; i < c; i++) pos.push([(i - (c - 1) / 2 + (row - c) % 2 / 2) * uw, y * .87 * uh]); m -= c; row = Math.max(1, row - 1); y++; } }
  const all = pos.flatMap(([a, b], i) => unit(i).map(([x, y, k]) => [a + x, b + y, k])), mx = (Math.min(...all.map(q => q[0])) + Math.max(...all.map(q => q[0]))) / 2, my = (Math.min(...all.map(q => q[1])) + Math.max(...all.map(q => q[1]))) / 2;
  const reach = Math.max(...all.map(q => Math.hypot(q[0] - mx, q[1] - my))) + .5, inner = reach * (all.length === 1 ? 1.4 : 1.2), R = H * (wide ? .34 : .28), d = R / inner, cy = H / 2, a2 = met === 'A2', xw = (wide ? W * .42 : 54), cx = a2 ? xw + (wide ? 0 : R) : xw + R + 9, drop = (inner - reach) * d;
  if (a2) s += box(cx - R - 34, 0, 2 * R + 68, H, 'var(--sa)') + box(cx - R - 48, 0, 14, H, 'var(--wl)') + box(cx + R + 34, 0, 14, H, 'var(--wl)');
  else s += brick(xw - 54, 0, 54, H) + `<path d="M${f(xw)} 0V${H}M${f(xw - 54)} 0V${H}" stroke="var(--ed)" stroke-width="1.6"/><path d="M${f(xw)} ${f(cy - R - 12)}H${f(cx)}a${f(R + 12)} ${f(R + 12)} 0 0 1 0 ${f(2 * R + 24)}H${f(xw)}" fill="none" stroke="var(--st2)" stroke-width="6"/>`;
  s += el(cx, cy, R + 8, 'var(--st)') + el(cx, cy, R, 'var(--bg)') + all.map(([a, b, k]) => cable(cx + (a - mx) * d, cy + drop - (b - my) * d, d / 2, k)).join('');
  const tx = (a2 ? cx + R + 48 : cx + R) + 26; if (o.tube) s += text(tx, cy - 4, 'trubka uvnitř', 'start') + text(tx, cy + 14, `aspoň ${o.tube} mm`, 'start');
  return { svg: s, H };
}
root.rez = section;
})(window);
