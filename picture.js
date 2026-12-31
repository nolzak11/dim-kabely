/* Prostorová kresba uložení. Vrací vnitřek SVG; všechny rozměry v pixelech plátna. */
(function (root) {
'use strict';
const f = v => (+v).toFixed(1);
const poly = (pts, fill, x = '') => `<path d="M${pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L')}Z" fill="${fill}" ${x}/>`;
const CORE = { L1: '#7b4526', L2: '#1c1d20', L3: '#8d9297', N: '#3f8fe0' };
let uid = 0;

function scene(o) {
  const { W, H, met, sp, oth, own: ownT = 1, extra = 0, trayW, box: chan, D: Dmm, form, single, one, dc, each, gap, trench, slim, mat, S, Spe, mini } = o;
  const n = o.n * (each ? 2 : 1), per = o.per * (each ? 2 : 1), pole = i => each ? (i % 2 ? '1-' : '1+') : '';   // each = mezera mezi všemi kabely, kreslí se jednotlivě
  const total = n + oth, soil = met === 'D1' || met === 'D2', bundle = sp === 's', id = 'p' + (++uid);
  const tray = met === 'E' || met === 'L' || met === 'U', T = mini || !tray ? 1 : Math.min(ownT + extra, 6);
  const k = mini ? 1 : Math.min(1, W / 520), kz = k * (T > 3 ? Math.min(1, (H * .7 - 50) / T / 60 / k) : 1), V = mini ? [W * .17, -H * .17] : [104 * kz, -58 * kz];
  const at = (x, y, t) => [x + V[0] * t, y + V[1] * t];
  const L = Math.hypot(...V), P = [-V[1] / L, V[0] / L];               // kolmice na hloubku (dolů doprava)
  const C = mini ? W : Math.min(W, 1150);   // šířka, do které se scéna skládá
  let g = '';

  /* trubka od hloubky a do hloubky b */
  const tube = (x, y, r, a, b, c) => {
    const A = at(x, y, a), B = at(x, y, b);
    const w = m => [[A[0] + P[0] * r * m, A[1] + P[1] * r * m], [B[0] + P[0] * r * m, B[1] + P[1] * r * m]];
    const u = w(1), d = w(-1), hi = w(-.45), sh = w(.62);
    return `<circle cx="${f(B[0])}" cy="${f(B[1])}" r="${f(r)}" fill="${c}"/>` + poly([u[0], u[1], d[1], d[0]], c)
      + `<path d="M${f(sh[0][0])} ${f(sh[0][1])}L${f(sh[1][0])} ${f(sh[1][1])}" stroke="#000" stroke-opacity=".22" stroke-width="${f(r * .75)}"/>`
      + `<path d="M${f(hi[0][0])} ${f(hi[0][1])}L${f(hi[1][0])} ${f(hi[1][1])}" stroke="#fff" stroke-opacity=".3" stroke-width="${f(r * .3)}"/>`
      + `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="${f(r)}" fill="${c}"/>`;
  };
  const metal = mat === 'Cu' ? '#dd8650' : '#dfe3e6';
  const face = (x, y, r, own, fm) => {
    if (!own) return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .84)}" fill="#d3d2ce"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .42)}" fill="#a3a29d"/>`;
    const ri = r * .86; let q = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(ri)}" fill="#3a3b40"/>`;
    if (fm[0] === '1' && dc) {
      const c = fm === '1+', w = r * .24;
      return q + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .76)}" fill="${c ? '#d8392f' : '#f1f2f4'}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .54)}" fill="${metal}"/><path d="M${f(x - w)} ${f(y)}H${f(x + w)}${c ? `M${f(x)} ${f(y - w)}V${f(y + w)}` : ''}" stroke="#1c1d20" stroke-width="${f(Math.max(1.2, r * .13))}"/>`;
    }
    if (fm[0] === '1') {   // barva izolace žíly jako u vícežilového kabelu
      const m = fm.slice(1), R = r * .74;
      return q + (m === 'PE' ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="#f4cf1c"/><path d="M${f(x - R)} ${f(y)}A${f(R)} ${f(R)} 0 0 1 ${f(x + R)} ${f(y)}Z" fill="#23a052" transform="rotate(-30 ${f(x)} ${f(y)})"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${CORE[m]}"/>`) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .52)}" fill="${metal}"/>`;
    }
    const nm = fm === '3' ? ['L1', 'N', 'PE'] : fm === '5' ? ['L1', 'L2', 'L3', 'N', 'PE'] : ['L1', 'L2', 'L3', 'PE'], c = nm.length, sn = Math.sin(Math.PI / c), rr = ri * sn / (1 + sn), d = ri - rr;
    nm.forEach((m, i) => {
      const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / c, cx = x + d * Math.cos(a), cy = y + d * Math.sin(a), R = rr * .97 * (fm === '3+' && m === 'PE' ? .76 : 1);
      q += m === 'PE' ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="#f4cf1c"/><path d="M${f(cx - R)} ${f(cy)}A${f(R)} ${f(R)} 0 0 1 ${f(cx + R)} ${f(cy)}Z" fill="#23a052" transform="rotate(-30 ${f(cx)} ${f(cy)})"/>` : `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${CORE[m]}"/>`;
      q += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * .64)}" fill="${metal}"/>`;
    });
    return q;
  };
  const OWN = '#2459d6', OTH = '#8b8a86';
  /* jeden obvod se spodkem v (x, y); vícežilový kabel, nebo trojúhelník a PEN */
  const circuit = (x, y, R, a, b, own, pole) => {
    const one1 = (cx, cy, r, fm) => tube(cx, cy, r, a, b, own ? OWN : OTH) + face(...at(cx, cy, a), r, own, fm);
    if (!single) return one1(x, y - R, R, form);
    if (pole) return one1(x, y - R, R, pole);
    if (dc) return one1(x - R, y - R, R, '1+') + one1(x + R, y - R, R, '1-');
    const h = R * 1.732, x0 = one ? x : x - R;
    return one1(x0 - R, y - R, R, '1' + (one ? 'N' : 'L1')) + one1(x0 + R, y - R, R, '1' + (one ? 'PE' : 'L2')) + (one ? '' : one1(x0 + 3 * R, y - R, R, '1PE')) + one1(x0, y - R - h, R, '1' + (one ? 'L1' : 'L3'));
  };
  const uw = single && !each ? (one || dc ? 2 : 3) : 1, uh = single && !dc ? 1.87 : 1;       // šířka a výška obvodu v průměrech
  const pack = m => { const a = []; let row = Math.ceil((Math.sqrt(8 * m + 1) - 1) / 2), y = 0; while (m > 0) { const c = Math.min(row, m); for (let i = 0; i < c; i++) a.push([i - (c - 1) / 2 + (row - c) % 2 / 2, y]); m -= c; row = Math.max(1, row - 1); y++; } return a; };
  const want = mini ? H * .3 : Math.max(46, Math.min(92, Dmm * 1.75)) * Math.max(k, .8);
  /* mezera v průměrech kabelu; nad 1 × D zkrácená (logaritmicky), ale vždy ve správném pořadí */
  const gapMm = mini ? (each ? Dmm : 0) : sp === 'd' || sp === 'v' ? Dmm : sp === 'x' ? gap : sp === '2' ? gap || 2 * Dmm : +sp || 0, gapR = gapMm / Dmm, gapF = mini && (sp === 'd' || sp === 'v') ? 1 : gapR <= 1 ? gapR : 1 + .9 * Math.log2(gapR);
  const own = i => i < n;

  /* vodorovné řazení na dně */
  const layout = (avail, maxH, dk = 1, total = n + oth) => {
    if (bundle) {
      const pk = pack(total), rows = pk[pk.length - 1][1] + 1, cols = Math.max(...pk.map(q => Math.abs(q[0]))) * 2 + 1;
      const D = Math.max(2, Math.min(want, avail / (cols * uw), maxH / ((1 + (rows - 1) * .87) * uh)));
      return { D, w: cols * D * uw, h: (1 + (rows - 1) * .87) * D * uh, pos: pk.map(q => [q[0] * D * uw, q[1] * D * .87 * uh]) };
    }
    const gF = total > 1 && gapF > 1 ? Math.max(gapMm > Dmm * uw * dk ? 1.2 * uw * dk : 1, Math.min(gapF, (avail / 14 - total * uw * dk) / (total - 1))) : gapF;
    const D = Math.max(2, Math.min(want, maxH / (dk > 1 ? uw * dk : uh), avail / (total * uw * dk + gF * (total - 1))));
    const pitch = D * uw * dk + gF * D, w = pitch * (total - 1) + D * uw * dk;
    return { D, w, h: D * uh * dk, pos: Array.from({ length: total }, (_, i) => [-pitch * (total - 1) / 2 + i * pitch, 0]) };
  };

  if (soil) {
    const top = mini ? H * .36 : H * .32, yF = H - (mini ? H * .1 : 30), m = mini ? W * .1 : W < 480 ? 14 : 26, duct = met === 'D1', dk = duct ? (each ? 1.6 : single ? 1.35 : 1.7) : 1;
    const l = layout(C - V[0] - 2 * m - (mini || W < 480 ? 0 : 60) - V[0] * .5, (yF - top) * .74, dk), ex = V[0] * .5, cw = Math.max(l.w + 2 * m, mini ? W * .34 : 150) + ex, mid = (C - V[0] * .6) / 2 + (mini || W < 480 ? 0 : 14), x0 = mid - cw / 2, x1 = mid + cw / 2, cx = mid - ex / 2;
    g += `<path d="M0 ${f(top + V[1])}H${W}V${f(top)}H0Z" fill="var(--grass)"/><rect y="${f(top)}" width="${W}" height="${f(H - top)}" fill="var(--soil)"/>`;
    if (!mini) {
      g += `<path d="M0 ${f(top)}H${W}v13H0Z" fill="var(--soil3)"/><path d="M0 ${f(top + (H - top) * .62)}q${W * .3} 14 ${W * .55} 3t${W * .45} 4V${H}H0Z" fill="var(--soil2)"/>`;
      const st = [[.05, .5], [.09, .8], [.93, .3], [.88, .72], [.97, .55], [.03, .24]]; g += st.map(([a, b], i) => `<ellipse cx="${f(W * a)}" cy="${f(top + (H - top) * b)}" rx="${7 + i % 3 * 3}" ry="${5 + i % 2 * 2}" fill="var(--soil3)"/>`).join('');
    }
    const b0 = [x0 + V[0], top + V[1]], b1 = [x1 + V[0], top + V[1]];
    g += `<clipPath id="${id}">${poly([[x0, top], b0, b1, [x1, top], [x1, yF], [x0, yF]], '#000')}</clipPath><g clip-path="url(#${id})">`;
    g += `<rect x="${f(x0)}" y="0" width="${f(cw + V[0])}" height="${H}" fill="var(--pit)"/>` + poly([[x0, top], b0, at(x0, yF, 1), [x0, yF]], 'var(--pit2)');
    g += poly([[x0, yF], [x1, yF], at(x1, yF, 1), at(x0, yF, 1)], 'var(--sand)');
    const y = yF - (mini ? 1 : 3);
    if (duct) { const dr = l.D * uw * dk / 2; l.pos.forEach(q => { const c = cx + q[0]; g += tube(c, y - dr, dr, 0, 1, '#c9472f') + `<circle cx="${f(c)}" cy="${f(y - dr)}" r="${f(dr * .86)}" fill="#3b1a13"/>`; }); }
    else l.pos.forEach((q, i) => { g += circuit(cx + q[0], y - q[1], l.D / 2, 0, 1, own(i), pole(i)); });
    g += '</g>';
    if (duct) { const dr = l.D * uw * dk / 2, R = l.D / 2; l.pos.forEach((q, i) => { g += circuit(cx + q[0], y - dr + R * uh * (single && !each ? .95 : 1), R * (single && !each ? .9 : 1), -Math.min(.2, .5 * R / L), 0, own(i), pole(i)); }); }
    g += `<path d="M${f(x0)} ${f(top)}V${f(yF)}H${f(x1)}V${f(top)}" fill="none" stroke="#0004" stroke-width="${mini ? 1 : 2}"/>`;
    if (!mini && gapMm && l.pos.length > 1) {   // kóta mezery mezi prvními dvěma
      const hw = l.D * uw * dk / 2, a = cx + l.pos[0][0] + hw, b = cx + l.pos[1][0] - hw;
      g += `<g fill="#fff" stroke="#fff"><path d="M${f(a)} ${f(yF + 8)}H${f(b)}M${f(a)} ${f(yF + 4)}v8M${f(b)} ${f(yF + 4)}v8" fill="none" stroke-width="1.5"/><text x="${f(Math.max(30, (a + b) / 2))}" y="${f(yF + 25)}" text-anchor="middle" font-size="13" stroke="none">${(Math.round(gapMm) / 10).toLocaleString('cs-CZ')} cm</text></g>`;
    }
    if (!mini && trench) g += `<g fill="${slim ? '#ffb74d' : '#fff'}" stroke="${slim ? '#ffb74d' : '#fff'}"><path d="M${f(x0 + 4)} ${f(top + 34)}H${f(x1 - 4)}m0 -5v10M${f(x0 + 4)} ${f(top + 29)}v10" fill="none" stroke-width="1.5"/><text x="${f((x0 + x1) / 2)}" y="${f(top + 26)}" text-anchor="middle" font-size="14" stroke="none">${trench}</text></g>`;
    if (!mini && x0 <= 72) g += `<g fill="#fff" stroke="#fff"><path d="M${f(x0 + 9)} ${f(top + 2)}V${f(yF)}m-5 0h10M${f(x0 + 4)} ${f(top + 2)}h10" fill="none" stroke-width="1.5"/><text x="${f(x0 + 17)}" y="${f(top + 19)}" font-size="14" stroke="none">0,7 m</text></g>`;
    if (!mini && x0 > 72) g += `<g fill="#fff" stroke="#fff"><path d="M${f(x0 - 16)} ${f(top + 2)}V${f(yF)}m-6 0h12M${f(x0 - 22)} ${f(top + 2)}h12" fill="none" stroke-width="1.5"/><text x="${f(x0 - 24)}" y="${f((top + yF) / 2 + 5)}" text-anchor="end" font-size="14" stroke="none">0,7 m</text></g>`;
    return g;
  }

  if (tray) {
    const cnt = mini ? total : per || total, m = mini ? 5 : 16, y0 = H - (mini ? H * .16 : 50), step = (y0 - (mini ? H * .3 : H * .3)) / T;
    const room = C - V[0] - 2 * m - (mini ? 10 : 60), maxH = T > 1 ? step * .62 : (y0 + V[1]) * (mini ? .5 : .52);
    let l = layout(room, maxH, 1, cnt), w = Math.max(l.w + 2 * m, mini ? W * .5 : 200);
    if (trayW && !mini) {   // měřítko nezávisí na kabelu (57 mm = nejsilnější kabel či svazek), stejný žlab je vždy stejně široký
      const s = Math.max(.05, Math.min(room * Math.sqrt(trayW / 600) / trayW, maxH / 57)), D = Dmm * s, pitch = D * uw + gapR * D;
      l = { D, pos: Array.from({ length: cnt }, (_, i) => [(i - (cnt - 1) / 2) * pitch, 0]) }; w = trayW * s + 6;
    }
    const cx = (C - V[0]) / 2, x0 = cx - w / 2, x1 = cx + w / 2, lip = mini ? H * .15 : Math.min(trayW ? 20 : 30, step * .3);
    /* závěs vzadu (aby tyč nekřížila kabel): závitové tyče vně žlabu a příčník pod ním; levá tyč je za žlabem, pravá před ním */
    const rx = [x0 - 9, x1 + 9].map(x => at(x, y0, .85)), bar = j => { const y = rx[0][1] - j * step; return `<path d="M${f(rx[0][0] - 7)} ${f(y + 5)}H${f(rx[1][0] + 7)}" stroke="var(--steel3)" stroke-width="7"/>`; };
    const nut = (x, j) => `<rect x="${f(x - 5)}" y="${f(rx[0][1] - j * step + 8)}" width="10" height="6" rx="1" fill="var(--steel2)"/>`;
    const rod = x => `<path d="M${f(x)} 6V${f(rx[0][1] + 18)}" stroke="var(--steel2)" stroke-width="4"/>` + Array.from({ length: T }, (_, j) => nut(x, j)).join('');
    if (!mini) g += rod(rx[0][0]);
    for (let j = 0; j < T; j++) {
      const yF = y0 - j * step, quad = (a, b, t0, t1, c) => poly([at(a, yF, t0), at(b, yF, t0), at(b, yF, t1), at(a, yF, t1)], c);
      if (!mini) g += bar(j);
      if (met === 'L') [0.06, .36, .66, .94].forEach(t => { g += quad(x0, x1, t - .05, t + .04, 'var(--steel)'); });
      else { g += quad(x0, x1, 0, 1, 'var(--steel)'); if (met === 'E') { const sw = mini ? 9 : 26, c = Math.max(1, Math.floor((w - 8) / sw)); for (const t of [.1, .34, .58, .82]) for (let i = 0; i < c; i++) { const a = x0 + (w - c * sw) / 2 + i * sw + sw * .2; g += quad(a, a + sw * .6, t, t + .09, 'var(--hole)'); } } }
      const side = (x, c, op = 1) => poly([[x, yF], at(x, yF, 1), [at(x, yF, 1)[0], at(x, yF, 1)[1] - lip], [x, yF - lip]], c, `opacity="${op}"`);
      g += side(x0, 'var(--steel2)');
      l.pos.forEach((q, i) => { const a = j * cnt + i, mine = j < ownT; if (!mine || a < total) g += circuit(cx + q[0], yF - q[1] - 1, l.D / 2, 0, 1, mine && own(a), pole(a)); });
      g += side(x1, 'var(--steel2)', .92) + `<path d="M${f(x0)} ${f(yF - lip)}V${f(yF)}${met === 'L' ? `M${f(x1)} ${f(yF)}` : `H${f(x1)}`}V${f(yF - lip)}" fill="none" stroke="var(--steel3)" stroke-width="${mini ? 2 : 4}" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    if (!mini) g += rod(rx[1][0]) + `<rect width="${W}" height="12" fill="var(--wall2)"/>`;
    if (trayW && !mini) g += `<g stroke="var(--mut)" fill="var(--mut)"><path d="M${f(x0)} ${f(y0 + 14)}H${f(x1)}M${f(x0)} ${f(y0 + 9)}v10M${f(x1)} ${f(y0 + 9)}v10" fill="none" stroke-width="1.5"/><text x="${f(cx)}" y="${f(y0 + 33)}" text-anchor="middle" font-size="14" font-weight="600" stroke="none">${trayW} mm</text></g>`;
    return g;
  }

  /* stěna: kabely nad sebou na pravé straně zdi */
  const ceil = mini ? '' : `<rect width="${W}" height="12" fill="var(--wall2)"/>`;
  const A2 = met === 'A2', cy = H * (mini ? .56 : .58), box = (a, b, c) => `<rect x="${f(a)}" y="-9" width="${f(b - a)}" height="${H + 18}" fill="${c}"/>`;
  if (met === 'C' && !bundle) {
    const cnt = dc && !each ? 2 * total : total, gR = each ? (mini ? .7 : gapR) : 0, D = Math.max(2, Math.min(want, (H - (mini ? 14 : each ? 90 : 130 * k)) / (cnt * uh + (cnt - 1) * gR))), gp = each ? gR * D : mini ? 0 : 1, xw = C * (mini ? .34 : .36), pitch = D * uh + gp;
    g += box(xw - (mini ? W * .2 : 64 * k), xw, 'var(--wall2)') + poly([[xw, -9], [xw + W, -9 + V[1] / V[0] * W], [xw + W, H + 200], [xw, H + 200]], 'var(--wall)');
    for (let i = 0; i < cnt; i++) g += circuit(xw + D * (dc ? 1 : uw) / 2, cy + D * uh / 2 + pitch * ((cnt - 1) / 2 - i), D / 2, 0, mini ? 2.2 : 9, true, dc ? (i % 2 ? '1+' : '1-') : '');
    return g + ceil;
  }
  if (met === 'B2' && chan) {   // kanál na stěně, kabely nad sebou
    const xw = C * .34, D = Math.max(2, Math.min(want, H * .62 / (total * 1.12))), w = D * 1.32, h = D * (total * 1.08 + .24), y0 = H * .58 - h / 2, e = 9;
    const go = (x, y) => [x + V[0] * e, y + V[1] * e];
    g += box(xw - 64 * k, xw, 'var(--wall2)') + poly([[xw, -9], [xw + W, -9 + V[1] / V[0] * W], [xw + W, H + 200], [xw, H + 200]], 'var(--wall)');
    g += poly([[xw, y0], [xw + w, y0], go(xw + w, y0), go(xw, y0)], '#c3c8cd') + poly([[xw + w, y0], [xw + w, y0 + h], go(xw + w, y0 + h), go(xw + w, y0)], '#8f969d');
    g += `<rect x="${f(xw)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" fill="#2f3136" stroke="#a9afb5" stroke-width="4"/>`;
    for (let i = 0; i < total; i++) g += circuit(xw + w / 2, y0 + h - D * .12 - i * D * 1.08, D / 2, -Math.min(.12, .2 * D / L), 0, true);
    return g + ceil;
  }
  const l = layout(mini ? W * .3 : Math.min(230, W * .4), mini ? H * .36 : Math.min(190, H * .5)), lim = mini ? 1e9 : H * .42 - 8;
  let D = mini && total === 1 ? l.D * .8 : l.D;
  const reach = () => Math.max(...l.pos.map(q => Math.hypot(q[0], q[1] + D * uh / 2 - l.h / 2) + D * Math.max(uw, uh) / 2));
  let rad = reach(), pr = rad * 1.18 + (mini ? 1 : 6);
  if (pr > lim) { const z = lim / pr; D *= z; l.h *= z; l.pos.forEach(q => { q[0] *= z; q[1] *= z; }); rad = reach(); pr = rad * 1.18 + 6; }
  const ov = -Math.min(.22, .2 * D / L);
  const inner = (x, a, b) => l.pos.map((q, i) => circuit(x + q[0], cy + l.h / 2 - q[1], D / 2, a, b, own(i))).join('');
  if (A2) {
    const b = mini ? W * .05 : 14, half = pr + (mini ? 5 : 26), xm = C * .45, y = -9;
    g += poly([[xm + half + b, y], [xm + half + b + W, y + V[1] / V[0] * W], [xm + half + b + W, H + 200], [xm + half + b, H + 200]], 'var(--wall)');
    g += box(xm - half - b, xm - half, 'var(--wall2)') + box(xm - half, xm + half, 'var(--wool)') + box(xm + half, xm + half + b, 'var(--wall2)');
    const s = mini ? 8 : 22; for (let q = -s; q < H + s; q += s) g += `<path d="M${f(xm - half)} ${q}q${f(half / 2)} ${s * .9} ${f(half)} 0t${f(half)} 0" fill="none" stroke="var(--wool2)" stroke-width="${mini ? 1.2 : 3}"/>`;
    return g + `<circle cx="${f(xm)}" cy="${f(cy)}" r="${f(pr)}" fill="#3a3b40" stroke="var(--steel3)" stroke-width="${mini ? 2.5 : 6}"/>` + inner(xm, ov, 0) + ceil;
  }
  const xw = C * (mini ? .3 : .34);
  g += box(xw - (mini ? W * .2 : 64 * k), xw, 'var(--wall2)') + poly([[xw, -9], [xw + W, -9 + V[1] / V[0] * W], [xw + W, H + 200], [xw, H + 200]], 'var(--wall)');
  if (met === 'C') return g + l.pos.map((q, i) => circuit(xw + D * uw / 2 + q[1], cy + D * uh / 2 - q[0] * uh / uw, D / 2, 0, mini ? 2.2 : 9, own(i))).reverse().join('') + ceil;
  return g + tube(xw + pr, cy, pr, 0, mini ? 2.2 : 9, '#a9afb5') + `<circle cx="${f(xw + pr)}" cy="${f(cy)}" r="${f(pr * .9)}" fill="#2f3136"/>` + inner(xw + pr, ov, 0) + ceil;
}
root.kresba = scene;
})(window);
