/* Výpočetní jádro kalkulačky kabelů NN. Bez závislostí, běží v prohlížeči i v Node.
   Zdroje: [N] ČSN 33 2000-5-52 ed. 2 / 4-43 ed. 2 (výpis KEE ZČU), [E] EUPEN 05/2022 (tabulky IEC 60364-5-52),
   [P] PRAKAB katalog 2023, [K] NKT Kladno katalogové listy, 2XY 1,8/3 kV list NKT CTL00291, H1Z2Z2-K listy Eland a Prysmian (EN 50618). */
(function (root) {
'use strict';
const S_AC = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
const row = (from, a) => { const o = {}; const i = S_AC.indexOf(from); a.forEach((v, j) => { if (v != null) o[S_AC[i + j]] = v; }); return o; };

/* Základní zatížitelnost [A]; klíč: počet zatížených žil 3 / 2 */
const IZ = {
  Cu: { PVC: {
    3: { // [N] tab. 12 pro A2, jinak [E] 4.2.3–4.2.4
      A2: row(1.5, [13, 17.5, 23, 29, 39, 52, 68]),
      B2: row(1.5, [15, 20, 27, 34, 46, 62, 80, 99, 118, 149, 179, 206, 225, 255, 297]),
      C: row(1.5, [17.5, 24, 32, 41, 57, 76, 96, 119, 144, 184, 223, 259, 299, 341, 403]),
      D1: row(1.5, [18, 24, 30, 38, 50, 64, 82, 98, 116, 143, 169, 192, 217, 243, 280]),
      D2: row(1.5, [19, 24, 33, 41, 54, 70, 92, 110, 130, 162, 193, 220, 246, 278, 320]),
      E: row(1.5, [18.5, 25, 34, 43, 60, 80, 101, 126, 153, 196, 238, 276, 319, 364, 430]),
      F: row(25, [110, 137, 167, 216, 264, 308, 356, 409, 485]) },
    2: {
      A2: row(1.5, [13.5, 18, 24, 31, 42, 56, 73]),
      B2: row(1.5, [16.5, 23, 30, 38, 52, 69, 90, 111, 133, 168, 201, 232, 258, 294, 344]),
      C: row(1.5, [19.5, 27, 36, 46, 63, 85, 112, 138, 168, 213, 258, 299, 344, 392, 461]),
      D1: row(1.5, [22, 29, 37, 46, 60, 78, 99, 119, 140, 173, 204, 231, 261, 292, 336]),
      D2: row(1.5, [22, 28, 38, 48, 64, 83, 110, 132, 156, 192, 230, 261, 293, 331, 382]),
      E: row(1.5, [22, 30, 40, 51, 70, 94, 119, 148, 180, 232, 282, 328, 379, 434, 514]),
      F: row(25, [127, 158, 192, 246, 298, 346, 395, 450, 538]) } },
  XLPE: {
    3: {
      A2: row(1.5, [15.5, 21, 28, 36, 50, 68, 89]),
      B2: row(1.5, [19.5, 26, 35, 44, 60, 80, 105, 128, 154, 194, 233, 268, 300, 340, 398]),
      C: row(1.5, [22, 30, 40, 52, 71, 96, 119, 147, 179, 229, 278, 322, 371, 424, 500]),
      D1: row(1.5, [21, 28, 36, 44, 58, 75, 96, 115, 135, 167, 197, 223, 251, 281, 324]),
      D2: row(1.5, [23, 30, 39, 49, 65, 84, 107, 129, 153, 188, 226, 257, 287, 324, 375]),
      E: row(1.5, [23, 32, 42, 54, 75, 100, 127, 158, 192, 246, 298, 346, 399, 456, 538]),
      F: row(25, [135, 169, 207, 268, 328, 383, 444, 510, 607]) },
    2: {
      A2: row(1.5, [17, 23, 31, 40, 54, 73, 95]),
      B2: row(1.5, [22, 30, 40, 51, 69, 91, 119, 146, 175, 221, 265, 305, 334, 384, 459]),
      C: row(1.5, [24, 33, 45, 58, 80, 107, 138, 171, 209, 269, 328, 382, 441, 506, 599]),
      D1: row(1.5, [25, 33, 43, 53, 71, 91, 116, 139, 164, 203, 239, 271, 306, 343, 395]),
      D2: row(1.5, [27, 35, 46, 58, 77, 100, 129, 155, 183, 225, 270, 306, 343, 387, 448]),
      E: row(1.5, [26, 36, 49, 63, 86, 115, 149, 185, 225, 289, 352, 410, 473, 542, 641]),
      F: row(25, [161, 200, 242, 310, 377, 437, 504, 575, 679]) } } },
  Al: { PVC: {
    3: { // 10 mm² z [N] tab. 11 a 12
      A2: row(10, [31, 41, 53]),
      B2: row(10, [36, 48, 62, 77, 92, 116, 139, 160, 176, 199, 232]),
      C: row(10, [44, 59, 73, 90, 110, 140, 170, 197, 227, 259, 305]),
      D1: row(16, [50, 64, 77, 91, 112, 132, 150, 169, 190, 218]),
      D2: row(10, [40, 53, 69, 83, 99, 122, 148, 169, 189, 214, 250]),
      E: row(10, [46, 61, 78, 96, 117, 150, 183, 212, 245, 280, 330]),
      F: row(25, [84, 105, 128, 166, 203, 237, 274, 315, 375]) },
    2: {
      A2: row(10, [32, 43, 57]),
      B2: row(10, [39, 54, 71, 86, 104, 131, 157, 181, 201, 230, 269]),
      C: row(10, [49, 66, 83, 103, 125, 160, 195, 226, 261, 298, 352]),
      D1: row(16, [61, 77, 93, 109, 135, 159, 180, 204, 228, 262]),
      D2: row(10, [48, 63, 82, 98, 117, 145, 173, 200, 224, 255, 298]),
      E: row(10, [54, 73, 89, 111, 135, 173, 210, 244, 282, 322, 380]),
      F: row(25, [97, 120, 146, 187, 227, 263, 304, 347, 409]) } },
  XLPE: {
    3: {
      A2: row(16, [53, 70]),
      B2: row(16, [64, 84, 103, 124, 156, 188, 216, 240, 272, 318]),
      C: row(16, [76, 90, 112, 136, 174, 211, 245, 283, 323, 382]),
      D1: row(16, [59, 75, 90, 106, 130, 154, 174, 197, 220, 253]),
      D2: row(16, [64, 82, 98, 117, 144, 172, 197, 220, 250, 290]),
      E: row(16, [77, 97, 120, 146, 187, 227, 263, 304, 347, 409]),
      F: row(25, [103, 129, 159, 206, 253, 296, 343, 395, 471]) },
    2: {
      A2: row(16, [58, 73]),
      B2: row(16, [72, 94, 115, 138, 175, 210, 242, 261, 300, 358]),
      C: row(16, [84, 101, 126, 154, 198, 241, 280, 324, 371, 439]),
      D1: row(16, [71, 90, 108, 128, 158, 186, 211, 238, 267, 307]),
      D2: row(16, [76, 98, 117, 139, 170, 204, 233, 261, 296, 343]),
      E: row(16, [91, 108, 135, 164, 211, 257, 300, 346, 397, 470]),
      F: row(25, [121, 150, 184, 237, 289, 337, 389, 447, 530]) } } }
};

/* DC: dvě zatížené žíly nad 240 mm², [E] 4.2.2 a 4.2.5. D2 pro 400 a 500 mm² tabulka nemá: odvozeno z listu NKT 2XY
   (720 a 813 A v trojúhelníku při 1 K·m/W, ÷ 1,5 na 2,5 K·m/W, × 448/375 na dva zatížené vodiče; pro 300 mm² dá stejný postup 505 A proti tabulkovým 502 A) */
const S_DC = [4, 6, 10, 16, ...S_AC.slice(6), 300, 400, 500];
for (const [m, c, v] of [['Cu', 'C', [693]], ['Cu', 'D1', [446]], ['Cu', 'D2', [502, 573, 648]], ['Cu', 'E', [741]], ['Cu', 'F', [783, 940, 1083]], ['Al', 'C', [508]], ['Al', 'D1', [346]], ['Al', 'D2', [386]], ['Al', 'E', [543]], ['Al', 'F', [613]]])
  v.forEach((x, i) => { IZ[m].XLPE[2][c][[300, 400, 500][i]] = x; });

/* Teplota [N] tab. 3 a 4, od 10 °C po 5 K */
const KT = {
  air: { PVC: [1.22, 1.17, 1.12, 1.06, 1, .94, .87, .79, .71, .61, .50], XLPE: [1.15, 1.12, 1.08, 1.04, 1, .96, .91, .87, .82, .76, .71, .65, .58, .50, .41] },
  soil: { PVC: [1.10, 1.05, 1, .95, .89, .84, .77, .71, .63, .55, .45], XLPE: [1.07, 1.04, 1, .96, .93, .89, .85, .80, .76, .71, .65, .60, .53, .46, .38] }
};
/* Půda [N] tab. 5 */
const KS = { D1: { .5: 1.28, .7: 1.20, 1: 1.18, 1.5: 1.10, 2: 1.05, 2.5: 1, 3: .96 }, D2: { .5: 1.88, .7: 1.62, 1: 1.5, 1.5: 1.28, 2: 1.12, 2.5: 1, 3: .90 } };
/* Seskupení [N] tab. 7–10; nad rozsah výpisu [E] (B.52.17–19) */
const step = (n, t) => { for (const [k, v] of t) if (n <= k) return v; return null; };
const T7 = {
  svazek: [[1, 1], [2, .8], [3, .7], [4, .65], [5, .6], [6, .57], [7, .54], [8, .52], [9, .5], [12, .45], [16, .41], [20, .38]],
  C: [[1, 1], [2, .85], [3, .79], [4, .75], [5, .73], [7, .72], [8, .71], [20, .7]]
};
const N8 = [1, 2, 3, 4, 6, 9];
const T8 = { // [počet lávek] -> hodnoty pro 1,2,3,4,6,9 kabelů
  U: { t: { 1: [.97, .84, .78, .75, .71, .68], 2: [.97, .83, .76, .72, .68, .63], 3: [.97, .82, .75, .71, .66, .61], 6: [.97, .81, .73, .69, .63, .58] } },
  E: { t: { 1: [1, .88, .82, .79, .76, .73], 2: [1, .87, .80, .77, .73, .68], 3: [1, .86, .79, .76, .71, .66], 6: [1, .84, .77, .73, .68, .64] },
       v: { 1: [1, 1, .98, .95, .91], 2: [1, .99, .96, .92, .87], 3: [1, .98, .95, .92, .87] } },
  L: { t: { 1: [1, .87, .82, .80, .79, .78], 2: [1, .86, .80, .78, .76, .73], 3: [1, .85, .79, .76, .73, .70], 6: [1, .84, .77, .73, .68, .64] },
       v: { 1: [1, 1, 1, 1, 1], 2: [1, .99, .98, .97, .96], 3: [1, .98, .97, .96, .93] } }
};
const ND2 = [2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20];
const T9 = { 0: [.75, .65, .60, .55, .50, .45, .43, .41, .36, .32, .29], d: [.80, .70, .60, .55, .55, .51, .48, .46, .42, .38, .35], 125: [.85, .75, .70, .65, .60, .59, .57, .55, .51, .47, .44], 250: [.90, .80, .75, .70, .70, .67, .65, .63, .59, .56, .53], 500: [.90, .85, .80, .80, .80, .76, .75, .74, .71, .68, .66] };
const T10A = { 0: [.85, .75, .70, .65, .60, .57, .54, .52, .49, .47, .45, .44, .42, .41, .39, .38, .37, .35, .34], 250: [.90, .85, .80, .80, .80, .76, .74, .73, .72, .70, .69, .68, .68, .67, .66, .65, .65, .64, .63], 500: [.95, .90, .85, .85, .80, .80, .78, .77, .76, .75, .74, .73, .72, .72, .71, .70, .70, .69, .68], 1000: [.95, .95, .90, .90, .90, .88, .88, .87, .86, .86, .85, .85, .84, .84, .83, .83, .83, .82, .82] };
const T10B = { 0: [.80, .70, .65, .60, .60, .53, .50, .47, .45, .43, .41, .39, .37, .35, .34, .33, .31, .30, .29], 250: [.90, .80, .75, .70, .70, .66, .63, .61, .59, .57, .56, .54, .53, .52, .51, .50, .49, .48, .47], 500: [.90, .85, .80, .80, .80, .76, .74, .73, .72, .70, .69, .68, .68, .67, .66, .65, .65, .64, .63], 1000: [.95, .90, .90, .90, .90, .87, .87, .86, .85, .85, .84, .84, .83, .83, .83, .82, .82, .82, .81] };

/* Způsoby uložení */
const METHODS = {
  D2: { name: 'Přímo v zemi', col: 'D2', env: 'soil', sp: { 0: 'kabely se dotýkají', d: 'mezera 1 × D', 125: 'mezera 12,5 cm', 250: 'mezera 25 cm', 500: 'mezera 50 cm' } },
  D1: { name: 'V chráničce v zemi', col: 'D1', env: 'soil', sp: { 0: 'chráničky se dotýkají', 250: 'mezera 25 cm', 500: 'mezera 50 cm', 1000: 'mezera 1 m' } },
  E: { name: 'Děrovaný žlab', col: 'E', env: 'air', tray: 1, sp: { t: 'kabely se dotýkají', v: 'mezera 1 × D' } },
  L: { name: 'Kabelový žebřík', col: 'E', env: 'air', tray: 1, sp: { t: 'kabely se dotýkají', v: 'mezera 1 × D' } },
  U: { name: 'Neděrovaný žlab', col: 'C', env: 'air', tray: 1, sp: { t: 'kabely se dotýkají' } },
  C: { name: 'Na stěně', col: 'C', env: 'air', sp: { t: 'kabely se dotýkají' } },
  B2: { name: 'V trubce nebo kanálu na stěně', col: 'B2', env: 'air', sp: { s: 've společné trubce' } },
  A2: { name: 'V izolační stěně', col: 'A2', env: 'air', sp: { s: 've společné trubce' } }
};

/* Kabely z katalogů. Řádek: provedení, průřez, [průřez PEN], průměr mm, hmotnost kg/km, [L mH/km] */
const R_STD = { Cu: { 1.5: 12.1, 2.5: 7.41, 4: 4.61, 6: 3.08, 10: 1.83, 16: 1.15, 25: .727, 35: .524, 50: .387, 70: .268, 95: .193, 120: .153, 150: .124, 185: .0991, 240: .0754 },
  Al: { 10: 3.08, 16: 1.91, 25: 1.2, 35: .868, 50: .641, 70: .443, 95: .32, 120: .253, 150: .206, 185: .164, 240: .125, 300: .1 } };
R_STD.Cu[300] = .0601; R_STD.Cu[400] = .047; R_STD.Cu[500] = .0366;
const R_CL5 = { 4: 5.09, 6: 3.39, 10: 1.95, 16: 1.24, 25: .795, 35: .565, 50: .393, 70: .277, 95: .21, 120: .164, 150: .132, 185: .108, 240: .0817 };   // jemné pocínované jádro, třída 5
const R_PCU = { 1.5: 12.531, 2.5: 7.52, 4: 4.7, 6: 3.133, 10: 1.88, 16: 1.175, 25: .752, 35: .537, 50: .387, 70: .268, 95: .198, 120: .157, 150: .124, 185: .102, 240: .0783 };
const p = s => s.trim().split(/\s+/).map(x => { const [f, q, d, m, l] = x.split(':'); const [a, b] = q.split('+'); return { form: f, S: +a, Spe: b ? +b : +a, D: +d, m: +m, L: l ? +l : null }; });
const FAMILIES = {
  'cu-pvc': { mat: 'Cu', iso: 'PVC', label: 'CYKY / 1-CYKY', desc: 'měď, PVC', maker: {
    PRAKAB: { R: R_PCU, type: s => s <= 16 ? 'CYKY' : '1-CYKY', u750: () => 16, rows: p(`3:1.5:8.6:120 3:2.5:9.5:170 3:4:11.2:255 3:6:12.3:325 3:10:14.7:495 3:16:16.7:720
      4:1.5:9.3:150 4:2.5:10.3:210 4:4:12.2:315 4:6:13.8:405 4:10:16.1:645 4:16:18.6:925 4:25:23.8:1360 4:35:26.2:1810 4:50:30.4:2360 4:70:34.9:3140 4:95:41.3:4730 4:120:43:5250 4:150:46.8:6620 4:185:49.8:8030 4:240:56.4:9690
      5:1.5:10.1:175 5:2.5:11.2:260 5:4:13.8:380 5:6:15.1:500 5:10:18:770 5:16:20.4:1140 5:25:26.1:1740 5:35:28.8:2240 5:70:39.9:4160
      3+:35+25:26.2:1780 3+:50+35:30.4:2060 3+:70+50:34.9:2800 3+:95+50:39.3:3600 3+:120+70:43:4430 3+:150+70:46.8:5350 3+:185+95:49.8:6780 3+:240+120:56.4:8570`) },
    NKT: { R: { ...R_STD.Cu, 1.5: 12.531, 2.5: 7.519, 4: 4.699, 6: 3.133 }, type: s => s <= 6 ? 'CYKY' : '1-CYKY', u750: () => 6, rows: p(`3:1.5:7.8:107 3:2.5:9.1:154 3:4:10.2:212 3:6:12.5:319 3:10:16:515:.280 3:16:17:717:.264 3:25:22:1151:.258 3:35:25:1520:.248 3:50:25:1796:.219 3:70:28:2419:.209 3:95:31:3063:.207 3:120:34:3769:.201 3:150:38:4667:.201 3:185:42:5780:.200 3:240:48:7581:.196
      4:1.5:8.5:131 4:2.5:9.9:191 4:4:11.6:275 4:6:13.8:402 4:10:17:629:.302 4:16:19:888:.286 4:25:25:1467:.279 4:35:27:1909:.269 4:50:27:2327:.245 4:70:31:3159:.235 4:95:35:4062:.231 4:120:38:4998:.224 4:150:42:6149:.221 4:185:48:7719:.218 4:240:54:10001:.210
      5:1.5:9.3:160 5:2.5:11.3:246 5:4:12.6:339 5:6:15.1:498 5:10:19:777:.311 5:16:21:1102:.295 5:25:27:1827:.288 5:35:30:2393:.278 5:50:32:2946:.252 5:70:36:4039:.237 5:95:41:5422:.234 5:120:46:6795:.223
      3+:25+16:23:1317:.279 3+:35+25:26:1784:.269 3+:50+35:27:2235:.245 3+:70+50:31:2958:.236 3+:95+50:35:3609:.232 3+:120+70:37:4509:.225 3+:150+70:42:5384:.222 3+:185+95:47:6845:.219 3+:240+120:53:8803:.211`) } } },
  'al-pvc': { mat: 'Al', iso: 'PVC', label: 'AYKY / 1-AYKY', desc: 'hliník, PVC', maker: {
    PRAKAB: { R: { ...R_STD.Al, 10: 3.096, 16: 1.935 }, type: (s, f) => s <= 16 && f !== '4' ? 'AYKY' : '1-AYKY', u750: f => f === '4' ? 0 : 16, rows: p(`3:10:15.9:320 3:16:17.8:420
      4:10:17.4:375 4:16:19.7:580 4:25:22.4:750 4:35:24.7:940 4:50:30.4:1090 4:70:33.6:1350 4:95:39.3:1840 4:120:43:2230 4:150:46.8:2740 4:185:49.8:3370 4:240:56.4:4220
      5:10:18.8:435 5:16:21.3:600 5:25:24.4:880 5:35:27.1:1110 5:95:40.8:2090 5:120:44.1:2590 5:150:49.9:3250 5:185:54.4:3950 5:240:61.3:5160
      3+:35+25:24.7:910 3+:50+35:28.9:1220 3+:70+50:33.6:1320 3+:95+70:39.3:1750 3+:120+70:43:2060 3+:150+70:46.8:2460 3+:185+95:49.8:3010 3+:240+120:56.4:3810`) },
    NKT: { R: R_STD.Al, type: () => '1-AYKY', u750: () => 0, rows: p(`3:10:16:338:.280 3:16:17:437:.263 3:25:21:659:.261 3:35:23:816:.251 3:50:27:1126:.251 3:70:30:1437:.243 3:95:31:1342:.207 3:120:34:1601:.202 3:150:38:1986:.201 3:185:42:2432:.201 3:240:48:3178:.199
      4:10:17:394:.302 4:16:19:514:.285 4:25:23:783:.282 4:35:26:1000:.273 4:50:26:1008:.248 4:70:31:1508:.236 4:95:35:1768:.233 4:120:38:2108:.227 4:150:42:2574:.226 4:185:48:3254:.224 4:240:54:4129:.219
      5:10:19:482:.311 5:16:21:635:.294 5:25:26:982:.292 5:35:29:1219:.282 5:50:32:1515:.253 5:70:36:1976:.239 5:95:41:2554:.239 5:120:46:3181:.230
      3+:25+16:22:733:.282 3+:35+16:25:912:.273 3+:50+25:27:1130:.245 3+:70+35:31:1426:.236 3+:95+70:35:1658:.233 3+:120+70:37:1918:.228 3+:150+70:42:2277:.227 3+:185+95:47:2923:.226 3+:240+120:53:3677:.220`) } } },
  'cu-xlpe': { mat: 'Cu', iso: 'XLPE', label: '1-CXKH-R', desc: 'měď, bezhalogenový XLPE', maker: {
    PRAKAB: { R: R_PCU, type: () => '1-CXKH-R', u750: () => 0, rows: p(`3:1.5:10.2:165 3:2.5:11.1:205 3:4:13.2:300 3:6:14.2:370 3:10:15.8:505 3:16:18:700 3:25:23.8:1180 3:35:25.4:1470 3:50:29.8:2030 3:70:32.3:2720 3:95:30.8:3790 3:120:33.9:4650 3:150:37.8:5460 3:185:41.9:6840 3:240:46.5:8660
      4:1.5:11:190 4:2.5:12:240 4:4:14.3:350 4:6:15.4:445 4:10:17.3:610 4:16:20.3:905 4:25:25.9:1440 4:35:25.1:1820 4:50:28.1:2490 4:70:32.7:3530 4:95:36.6:4660 4:120:40.3:5690 4:150:44.6:7130 4:185:49.6:8830 4:240:55.6:11260
      5:1.5:11.9:215 5:2.5:13.1:280 5:6:16.7:530 5:10:19:740 5:16:22.2:1090 5:25:28.4:1730 5:35:30.7:2200 5:50:30.3:3020 5:70:34.9:4060 5:95:39:5480 5:120:42.6:6740 5:150:47.2:8400 5:185:52.6:10470 5:240:58.4:13460
      3+:25+16:24:1250 3+:35+16:27.8:1650 3+:50+25:28.1:2230 3+:70+35:32.3:3080 3+:95+50:36.6:4180 3+:120+70:40.3:5170 3+:150+70:44.6:6280 3+:185+95:49.6:7880 3+:240+120:55.6:9990`) },
    NKT: { R: R_STD.Cu, type: () => 'NOPOVIC 1-CXKH-R', u750: () => 0, rows: p(`3:1.5:9.9:137:.332 3:2.5:10.7:175:.308 3:4:11.7:230:.289 3:6:13:307:.274 3:10:14.5:435:.257 3:16:16:658:.245 3:25:21:1052:.243 3:35:23:1395:.235 3:50:24:1646:.202 3:70:28:2279:.198 3:95:31:3046:.191 3:120:35:3825:.190 3:150:38:4680:.190 3:185:43:5839:.191 3:240:48:7528:.186
      4:1.5:10.8:172:.354 4:2.5:11.5:209:.330 4:4:12.6:281:.310 4:6:13.8:371:.295 4:10:16:558:.279 4:16:18:832:.266 4:25:23:1342:.264 4:35:23:1620:.231 4:50:26:2152:.227 4:70:31:2997:.223 4:95:35:4028:.215 4:120:38:5027:.213 4:150:43:6181:.211 4:185:48:7712:.209 4:240:54:9956:.200
      5:1.5:11.4:193:.363 5:2.5:12.4:253:.339 5:4:13.6:346:.320 5:6:15:457:.305 5:10:17:696:.288 5:16:20:1045:.275 5:25:25:1676:.273 5:35:29:2237:.265 5:50:30:2732:.233 5:70:35:3790:.225 5:95:39:5047:.217 5:120:44:6336:.211
      3+:25+16:22:1229:.264 3+:35+16:23:1462:.231 3+:50+25:26:1985:.227 3+:70+35:30:2669:.224 3+:95+50:34:3579:.216 3+:120+70:38:4555:.214 3+:150+70:42:5448:.212 3+:185+95:47:6858:.210 3+:240+120:53:8806:.201`) } } },
  'al-xlpe': { mat: 'Al', iso: 'XLPE', label: '1-AXKH-R', desc: 'hliník, bezhalogenový XLPE', maker: {
    PRAKAB: { R: R_STD.Al, type: () => '1-AXKH-R', u750: () => 0, rows: p(`3:25:20.9:650 3:35:23.6:810 3:50:27.2:1080 3:70:31.1:1420 3:95:29.6:1280 3:120:32.5:1540 3:150:36.3:1850
      4:25:22.8:785 4:35:23.8:710 4:50:27.2:970 4:70:31.3:1310 4:95:35.2:1650 4:120:39.1:2020 4:150:43:2430 4:185:48.3:3050 4:240:54.5:3890
      5:25:25.7:985 5:35:31.6:1180 5:50:31.8:1200 5:70:35.7:1590 5:95:40.1:2030 5:120:43.9:2520 5:150:49.4:3110 5:185:53.9:3780 5:240:60.1:4820
      3+:25+16:22.8:725 3+:35+25:23.8:700 3+:50+25:27.2:870 3+:70+35:31.3:1170 3+:95+50:35.2:1500 3+:120+50:39.1:1790 3+:150+70:43:2170 3+:185+95:48.3:2730 3+:240+120:54.5:3470`) } } },
  'cu-pvc-1': { mat: 'Cu', iso: 'PVC', single: 1, label: '1-YY', desc: 'jednožilový, měď, PVC', maker: { PRAKAB: { R: R_STD.Cu, type: () => '1-YY', u750: () => 0, rows: p('1:25:11.9:340 1:35:13.1:440 1:50:14.7:585 1:70:16.3:825 1:95:18.5:1090 1:120:19.8:1300 1:150:21.5:1590 1:185:24.3:1990 1:240:27.1:2560') } } },
  'al-pvc-1': { mat: 'Al', iso: 'PVC', single: 1, label: '1-AYY', desc: 'jednožilový, hliník, PVC', maker: { PRAKAB: { R: R_STD.Al, type: () => '1-AYY', u750: () => 0, rows: p('1:25:12:150 1:35:13:195 1:50:14.6:250 1:70:16.2:300 1:95:18.3:520 1:120:19.8:595 1:150:21.5:715 1:185:24.2:900 1:240:26.8:1090') } } },
  'cu-xlpe-1': { mat: 'Cu', iso: 'XLPE', single: 1, label: '1-CXKH-R 1×', desc: 'jednožilový, měď, XLPE', maker: {
    PRAKAB: { R: R_PCU, type: () => '1-CXKH-R', u750: () => 0, rows: p('1:25:12.5:345 1:35:13.5:435 1:50:15.2:585 1:70:16.8:765 1:95:19.1:1010 1:120:21.3:1290 1:150:22.9:1480 1:185:25:1800 1:240:27.5:2900') },
    NKT: { R: R_STD.Cu, type: () => 'NOPOVIC 1-CXKH-R', u750: () => 0, rows: p('1:25:10.5:309:.297 1:35:11.6:406:.283 1:50:13:532:.276 1:70:15:741:.265 1:95:17:999:.259 1:120:19:1241:.255 1:150:21:1506:.253 1:185:23:1879:.251 1:240:25:2419:.246') } } },
  'al-xlpe-1': { mat: 'Al', iso: 'XLPE', single: 1, label: '1-AXKH-R 1×', desc: 'jednožilový, hliník, XLPE', maker: { PRAKAB: { R: R_STD.Al, type: () => '1-AXKH-R', u750: () => 0, rows: p('1:25:11.4:160 1:35:12.4:195 1:50:14.1:280 1:70:15.8:365 1:95:17.6:450 1:120:19.5:555 1:150:21.2:665 1:185:23.6:810 1:240:26.5:1050') } } }
};
/* DC kabely, jednožilové. umax = nejvyšší dovolené stejnosměrné napětí [V]: 0,6/1 kV podle HD 603, H1Z2Z2-K podle EN 50618, 2XY podle listu */
Object.assign(FAMILIES, {
  'dc-2xy': { dc: 1, mat: 'Cu', iso: 'XLPE', single: 1, label: '2XY', umax: 5400, maker: { NKT: { R: R_STD.Cu, type: () => '2XY', u750: () => 0, rows: p('1:35:14:434 1:50:15:555 1:70:17:767 1:95:19:1018 1:120:21:1299 1:150:23:1545 1:185:24:1888 1:240:27:2428 1:300:29:2994 1:400:33:3782 1:500:36:4796') } } },
  'dc-h1z': { dc: 1, mat: 'Cu', iso: 'XLPE', single: 1, label: 'H1Z2Z2-K', umax: 1800, maker: { EN: { R: R_CL5, type: () => 'H1Z2Z2-K', u750: () => 0, rows: p('1:4:5.6:62 1:6:6.1:82 1:10:7.1:125 1:16:8.5:190 1:25:10.4:285 1:35:11.5:385 1:50:13.7:540 1:70:15.8:740 1:95:18.7:970 1:120:20.4:1220 1:150:22.6:1510 1:185:25.1:1885 1:240:28.5:2400') } } },
  'dc-cu': { ...FAMILIES['cu-xlpe-1'], dc: 1, umax: 1800 },
  'dc-al': { ...FAMILIES['al-xlpe-1'], dc: 1, umax: 1800, maker: { PRAKAB: { ...FAMILIES['al-xlpe-1'].maker.PRAKAB, rows: [...FAMILIES['al-xlpe-1'].maker.PRAKAB.rows, ...p('1:300:29.4:1270')] } } }
});
/* Výrobce se nevybírá: průřez se nabízí, když ho vyrábí aspoň jeden; platí větší průměr, hmotnost, odpor a reaktance a menší PEN, aby návrh seděl na kterýkoli z nich */
for (const f of Object.values(FAMILIES)) {
  const mk = Object.values(f.maker), all = {}; f.R = {};
  for (const m of mk) {
    for (const c of m.rows) { const k = c.form + ':' + c.S, o = all[k]; all[k] = o ? { ...o, Spe: Math.min(o.Spe, c.Spe), D: Math.max(o.D, c.D), m: Math.max(o.m, c.m), L: Math.max(o.L || 0, c.L || 0) || null } : { ...c }; }
    for (const q in m.R) f.R[q] = Math.max(f.R[q] || 0, m.R[q]);
  }
  f.rows = Object.values(all).sort((a, b) => a.form < b.form ? -1 : a.form > b.form ? 1 : a.S - b.S);
  f.type = f === FAMILIES['cu-pvc'] ? (s, U) => s <= 6 || (s <= 16 && U <= 750) ? 'CYKY' : '1-CYKY' : f === FAMILIES['al-pvc'] ? () => '1-AYKY' : () => mk[0].type(0);
  f.u750 = f === FAMILIES['cu-pvc'] ? 6 : 0;   // do tohoto průřezu jen 450/750 V
}
/* Reaktance [Ω/km], horní mez „bez kov. pláště“, Parametry vedení a traf; do 4 mm² odhad 0,1 */
const X_TAB = { 1.5: .1, 2.5: .1, 4: .1, 6: .094, 10: .089, 16: .085, 25: .081, 35: .079, 50: .077, 70: .075, 95: .074, 120: .072, 150: .075, 185: .071, 240: .071 };
const ALFA = { Cu: 1 / 254.5, Al: 1 / 248 };   // z fiktivních teplot 234,5 a 228 °C, [N] tab. 15
const TMAX = { PVC: 70, XLPE: 90 };
const KSC = { Cu: { PVC: 115, XLPE: 143 }, Al: { PVC: 76, XLPE: 94 } };  // [N] tab. 13
const TRAFO = { 160: [4, 2350], 250: [4, 3250], 400: [4, 4600], 630: [4, 6500], 800: [6, 8500], 1000: [6, 10500], 1250: [6, 13500], 1600: [6, 17000] }; // DOTEL
const SER = { mcb: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125], mccb: [160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500], gG: [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 225, 250, 300, 315, 350, 400, 500, 630, 800, 1000] };

const num = v => { if (typeof v === 'number') return v; const m = /^([-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+))(?:kW|kA|kVA|kV|mm2|mm²|mm|cm|m|VDC|V|A|%|°C|s|h)?$/i.exec(String(v ?? '').replace(/\s/g, '')); return m && !/^[1-9]\d{0,2}\.\d{3}$/.test(m[1]) ? parseFloat(m[1].replace(',', '.')) : NaN; };   // 1.250 = nejasné, tisíce nebo desetiny
const BADNUM = 'Neplatné číslo. Tisíce neoddělujte tečkou, desetiny pište s čárkou.';
const filled = v => String(v ?? '').trim() !== '';

function kTemp(env, iso, t) {
  const a = KT[env][iso], x = (t - 10) / 5;
  if (!(x >= 0) || x > a.length - 1) return null;
  const i = Math.min(Math.floor(x), a.length - 2);
  return a[i] + (a[i + 1] - a[i]) * (x - i);   // lineárně; skutečná křivka leží výš, takže bezpečně
}
/* Šířky žlabů [mm] podle řady KOPOS KZI 60. */
const TRAYW = [50, 75, 100, 150, 200, 300, 400, 500, 600];
/* DC, mezera mezi všemi kabely (i mezi plus a minus) */
const SP1 = { D2: { d: 'mezera 1 × D', 125: 'mezera 12,5 cm', 250: 'mezera 25 cm', 500: 'mezera 50 cm' }, D1: METHODS.D1.sp, E: { v: 'mezera 1 × D' }, L: { v: 'mezera 1 × D' }, U: { 2: 'mezera větší než 2 × D' }, C: { 2: 'mezera větší než 2 × D' } };
/* od nejmenší mezery po největší; Object.keys řadí číselné klíče dopředu */
const spKeys = l => ['t', 's', '0', 'd', 'v', '2', '125', '250', '500', '1000', 'x'].filter(k => l[k]);
const gap2 = D => Math.floor(2 * D / 5) * 5 + 5;   // o něco víc než 2 × D, na 5 mm
const spList = (met, each, dc) => { const l = each ? SP1[met] : METHODS[met].sp; return dc && METHODS[met].env === 'soil' ? { ...l, x: 'vlastní mezera' } : l; };
/* způsob G: jednožilové kabely na vzduchu s mezerou aspoň 1 × D vodorovně vedle sebe, [E] 4.2.5 (tři zatížené, pro dva na bezpečné straně); 2XY nejvýš podle listu NKT „v rovině“ */
const IG = { Cu: { 25: 182, 35: 226, 50: 275, 70: 353, 95: 430, 120: 500, 150: 577, 185: 661, 240: 781, 300: 902, 400: 1085, 500: 1253 }, Al: { 25: 138, 35: 172, 50: 210, 70: 271, 95: 332, 120: 387, 150: 448, 185: 515, 240: 611, 300: 708 } };
const NKT_FLAT = { 35: 225, 50: 273, 70: 344, 95: 423, 120: 488, 150: 502, 185: 641, 240: 756, 300: 883, 400: 1026, 500: 1210 };
/* kolikrát víc unese kabel v zemi, když je mezera i mezi plus a minus: poměr oteplení nejteplejšího kabelu podle ČSN IEC 60287-2-1, hloubka 0,7 m.
   Ověřeno na listu NKT 2XY (jednotlivě / trojúhelník / rovina 70 mm). U chrániček navíc odpor vzduchu uvnitř; dvojice má jednu chráničku 2,8 × D, samostatný kabel 1,6 × D */
const GAIN = new Map();
function soilGain(D, n, g, rho, duct) { const k = [D, n, g, rho, duct].join(); let v = GAIN.get(k); if (v === undefined) { if (GAIN.size > 20000) GAIN.clear(); GAIN.set(k, v = soilGain1(D, n, g, rho, duct)); } return v; }
function soilGain1(D, n, g, rho, duct) {
  const L = 700, d1 = duct ? 1.6 * D : D, d2 = duct ? 2.8 * D : D, air = d => 1.87 / (1 + .0534 * d);
  const rise = (xs, w, d) => { let b = 0; const h = xs.length >> 1; for (const x of [xs[Math.max(0, h - 1)], xs[h]]) { const u = 2 * L / d; let s = Math.log(u + Math.sqrt(u * u - 1)); for (const y of xs) if (y !== x) s += .5 * Math.log(1 + (2 * L / (x - y)) ** 2); b = Math.max(b, w * s * rho / 2 / Math.PI); } return b; };
  const one = k => {
    const pair = duct ? .5 + 2 * air(1.65 * D) + rise(Array.from({ length: k }, (_, i) => i * (d2 + g)), 2, d2) : .5 + rise(Array.from({ length: 2 * k }, (_, i) => (i >> 1) * (2 * D + g) + (i & 1) * D), 1, D);
    const each = .5 + (duct ? air(D) : 0) + rise(Array.from({ length: 2 * k }, (_, i) => i * (d1 + g)), 1, d1);
    return Math.sqrt(pair / each);
  };
  return Math.max(1, Math.min(one(1), one(n)));
}
/* ---- DC v zemi výpočtem podle ČSN IEC 60287 (vlastní mezera nebo doložený zásyp), cyklicky podle IEC 60853 ----
   Hloubka 0,7 m, rovnoměrně zatížené kabely, rozhoduje prostřední. Tepelný odpor pláště a izolace: 2XY z listu NKT (XLPE 3,5, PVC 5 K·m/W), ostatní celou tloušťkou 5 K·m/W. */
const DEPTH = 700, CORE = { 4: 2.6, 6: 3.2, 10: 4.2, 16: 5.3, 25: 6.5, 35: 7.7, 50: 9.2, 70: 10.9, 95: 12.6, 120: 14.2, 150: 15.8, 185: 17.4, 240: 20.4 }, CORE2 = { 25: 5.9, 35: 7, 50: 8.2, 70: 10, 95: 11.7, 120: 13.2, 150: 14.6, 185: 16.4, 240: 18.6, 300: 21.1, 400: 24.2, 500: 27.3 };
const NKT_T = { 35: [2, 1.4, 14], 50: [2, 1.4, 15], 70: [2, 1.5, 17], 95: [2, 1.5, 19], 120: [2, 2, 21], 150: [2, 2, 23], 185: [2, 2, 24], 240: [2, 2.1, 27], 300: [2, 2.1, 29], 400: [2, 2.2, 33], 500: [2.2, 2.3, 36] };
/* přirážka, když zásyp vyplňuje jen výkop a okolní půda má 2,5 K·m/W: vlastní 2D výpočet vedení tepla, [šířka řady kabelů][výška zásypu nad kabely][poměr odporů 1,5 / 2,5 / 4] */
const FILL_B = [.1, .2, .4, .8, 1.2, 1.8, 2.6, 3.6, 5], FILL_C = [.1, .2, .3, .45, .6, .7], FILL_R = [1.5, 2.5, 4], SOIL_N = 2.5;
const FILL = [[[.3757,.3732,.3713],[.3378,.3336,.3302],[.3176,.3086,.301],[.2969,.2795,.2637],[.2829,.2574,.2323],[.2727,.238,.2002]],[[.3491,.3448,.3413],[.308,.3037,.3004],[.284,.276,.2698],[.258,.2419,.2284],[.2396,.2146,.1917],[.226,.1904,.1545]],[[.3181,.3113,.3058],[.2759,.2702,.2659],[.2484,.2405,.2347],[.2165,.2017,.1903],[.1928,.1691,.1493],[.1751,.1407,.109]],[[.2715,.2639,.257],[.2336,.2266,.221],[.2047,.1967,.1907],[.1675,.1549,.1458],[.1384,.1184,.1034],[.1167,.0878,.0643]],[[.2363,.2297,.2232],[.2034,.1967,.191],[.1757,.1683,.1626],[.1378,.127,.1194],[.1069,.0905,.0788],[.0841,.0605,.0428]],[[.1972,.1923,.1871],[.1699,.1645,.1595],[.1452,.1391,.1341],[.109,.1007,.0948],[.0786,.0662,.0578],[.0562,.0387,.0264]],[[.1605,.1574,.1539],[.1383,.1346,.1309],[.1172,.1129,.1091],[.0848,.0789,.0746],[.0568,.0481,.0423],[.0362,.024,.016]],[[.1295,.1277,.1256],[.1113,.1091,.1067],[.0936,.0909,.0884],[.0657,.0617,.0589],[.0411,.0352,.0314],[.023,.0148,.0096]],[[.1011,.1003,.0992],[.0866,.0855,.0842],[.0722,.0707,.0693],[.0491,.0467,.0451],[.0286,.025,.0227],[.0137,.0086,.0055]]];
const spot = (a, v) => { const x = Math.max(a[0], Math.min(a[a.length - 1], v)); let i = 0; while (i < a.length - 2 && x > a[i + 1]) i++; return [i, (x - a[i]) / (a[i + 1] - a[i])]; };
function fillAdd(B, c, q) { const [i, a] = spot(FILL_B, B), [j, b] = spot(FILL_C, c), [k, d] = spot(FILL_R, q), at = (x, y) => FILL[x][y][k] * (1 - d) + FILL[x][y][k + 1] * d; return (at(i, j) * (1 - b) + at(i, j + 1) * b) * (1 - a) + (at(i + 1, j) * (1 - b) + at(i + 1, j + 1) * b) * a; }
/* zdroje tepla: poloha [mm], w kabelů v jednom místě, d = průměr povrchu (kabel nebo chránička) */
function heat(D, n, g, each, duct) {
  const d = duct ? (each ? 1.6 : 2.8) * D : D, single = each || duct, m = each ? 2 * n : duct ? n : 2 * n, w = duct && !each ? 2 : 1;
  const xs = Array.from({ length: m }, (_, i) => single ? i * (d + g) : (i >> 1) * (2 * D + g) + (i & 1) * D), h = xs.length >> 1;
  const sum = i => { const u = 2 * DEPTH / d; let q = Math.log(u + Math.sqrt(u * u - 1)); xs.forEach((x, j) => { if (j !== i) q += .5 * Math.log(1 + (2 * DEPTH / (x - xs[i])) ** 2); }); return q; };
  const hot = [h - 1, h].filter(i => i >= 0).reduce((a, i) => sum(i) > sum(a) ? i : a, h);
  return { xs, w, d, hot, s: w * sum(hot), N: 2 * n, B: (xs[m - 1] + d) / 1000 };
}
function iecSoil(F, S, c, n, g, each, duct, rho, cover, T0, wt) {
  const D = c.D, q = NKT_T[S], dc = (F.R === FAMILIES['dc-h1z'].R ? CORE : CORE2)[S] || D / 2;
  const Tc = F === FAMILIES['dc-2xy'] && q ? (3.5 * Math.log(1 + 2 * q[0] / dc) + 5 * Math.log(D / (D - 2 * q[1]))) / 2 / Math.PI : 5 * Math.log(D / dc) / 2 / Math.PI;
  const Td = !duct ? 0 : each ? 1.87 / (1 + .0534 * D) + .078 : 2 * (1.87 / (1 + .0534 * 1.65 * D) + .078);   // vzduch v chráničce a její stěna
  const H = heat(D, n, g, each, duct), k = SOIL_N / rho, T4 = rho * (H.s / 2 / Math.PI + (cover && k > 1 ? (k - 1) * H.N * fillAdd(wt > 0 ? Math.min(H.B, wt / 100 - .2) : H.B, cover, k) : 0)), Ti = Tc + Td;
  const R = F.R[S] * (1 + ALFA[F.mat] * (TMAX[F.iso] - 20)) / 1000;
  return { I: Math.sqrt((TMAX[F.iso] - T0) / (R * (Ti + T4))), Ti, T4, H, rho, R };
}
const E1 = x => { if (x > 40) return 0; if (x < 1) { let s = -.5772156649 - Math.log(x), t = 1; for (let k = 1; k < 30; k++) { t *= -x / k; s -= t / k; } return s; } let b = x + 1, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 200; i++) { const a = -i * i; b += 2; d = 1 / (a * d + b); c = b + a / c; const e = c * d; h *= e; if (Math.abs(e - 1) < 1e-10) break; } return h * Math.exp(-x); };
/* činitel cyklického zatížení M: denně h hodin plného proudu v jednom bloku, jinak bez proudu; tepelná kapacita kabelu se zanedbává (IEC 60853-1). Platí menší hodnota z postupu normy (posledních 6 h a průměr) a z celé historie zatížení */
function cyclic(t, h) {
  const { xs, w, d, hot, s } = t.H, L = DEPTH / 1000, dif = 4.68e-7 / t.rho ** .8, mu = h / 24;
  const al = hrs => { const f = 4 * dif * hrs * 3600; let q = 0; xs.forEach((x, j) => { const r = j === hot ? d / 2000 : Math.abs(x - xs[hot]) / 1000; q += E1(r * r / f) - E1((j === hot ? 4 * L * L : r * r + 4 * L * L) / f); }); return w * q / 2 / s; };
  let f = mu, f6 = 0, prev = 0; for (let i = 0; i < 24 * 40; i++) { const a = al(i + 1), y = Math.max(0, Math.min(1, h - i % 24)); f += (y - mu) * (a - prev); prev = a; if (i === 5) f6 = f; }
  return Math.sqrt((t.Ti + t.T4) / (t.Ti + t.T4 * Math.max(f, f6)));
}
/* šířka řady kabelů [mm] a největší mezera, která se vejde do výkopu */
function rowFit(D, n, g, each, duct, W) { const d = duct ? (each ? 1.6 : 2.8) * D : D, solid = duct && !each ? n * d : 2 * n * d, m = each ? 2 * n - 1 : n - 1; return { need: solid + m * g, max: m ? (W - solid) / m : W >= solid ? Infinity : -1 }; }
/* seskupení pro kabely s mezerou: E a L podle tab. B.52.20 (mezera 1 × D) do 6 kabelů, 7 až 9 podle tab. B.52.21; U a C s mezerou 2 × D bez snížení (tab. B.52.17, pozn. 2) */
const B21 = { E: [.87, .81, .78], L: [.96, .89, .86] };
function kEach(method, sp, n, T) {
  if (method === 'D2') return { k: T9[sp][ND2.findIndex(x => Math.max(2, n) <= x)] / (n === 1 ? T9[sp][0] : 1), src: 'tab. B.52.18' };
  if (method === 'D1') return { k: n === 1 ? 1 : T10B[sp][n - 2], src: 'tab. B.52.19' };
  if (method === 'C') return { k: 1, src: 'tab. B.52.17, mezera nad 2 × D' };
  if (method === 'U') return { k: T8.U.t[[1, 2, 3, 6].find(x => T <= x)][0], src: 'tab. B.52.20, jednotlivé kabely' };
  if (T > 3) return { err: 'Tabulka pro kabely s mezerou končí u 3 žlabů nad sebou.' };
  const m = 2 * n; return m <= 6 ? { k: T8[method].v[T][[1, 2, 3, 4, 6].findIndex(x => m <= x)], src: 'tab. B.52.20, mezera 1 × D' } : { k: B21[method][T - 1], src: 'tab. B.52.21' };
}
function trayEach(D, total, met, tw) {
  const g = met === 'U' ? gap2(D) : D, max = tw || 600, per = Math.min(met === 'U' ? 99 : 4, Math.floor((max + g + 1e-9) / (D + g) / 2)); if (per < 1) return null;
  const T = Math.ceil(total / per), m = Math.ceil(total / T), need = 2 * m * D + (2 * m - 1) * g;
  return { T, m, need, width: tw || TRAYW.find(w => w >= need * 1.2) || TRAYW.find(w => w >= need) };
}
/* rozložení na žlaby: jedna vrstva; co se nevejde na šířku, jde na další žlab */
function trayPlan(D, total, sp, single, one, tw) {
  const cw = D * (single ? (one ? 2 : 3) : 1), gap = sp === 'v' ? D : 0, max = tw || 600;
  const per = Math.floor((max + gap + 1e-9) / (cw + gap)); if (per < 1) return null;
  const T = Math.ceil(total / per), m = Math.ceil(total / T), need = m * cw + (m - 1) * gap;
  return { T, m, need, width: tw || TRAYW.find(w => w >= need * 1.2) || TRAYW.find(w => w >= need) };   // rezerva 20 %, dokud to šířka dovolí
}
/* n = kabelů (obvodů) vedle sebe, layers = počet lávek nad sebou */
function kGroup(method, sp, n, layers, single) {
  const M = METHODS[method];
  if (n > 20 && (!M.tray || sp === 's')) return { err: 'Tabulky seskupení končí u 20 obvodů.' };
  if (sp === 's') return { k: step(n, T7.svazek), src: 'tab. B.52.17, svazek' };
  if (method === 'C') return { k: step(n, T7.C), src: 'tab. B.52.17, vrstva na stěně' };
  if (M.tray) {
    let spc = sp === 'v' && !single, L = [1, 2, 3, 6].find(x => layers <= x), warn;
    if (!L) return { err: 'Tabulka B.52.20 končí u 6 lávek nad sebou.' };
    if (sp === 'v' && single && n > 1) warn = 'U jednožilových kabelů se uvažuje uspořádání bez mezer.';
    let i = N8.findIndex(x => n <= x);
    if (spc && (L === 6 || i > 4 || i < 0)) { spc = false; if (n > 1) warn = 'Pro tento počet tabulka mezeru neuvádí, uvažuje se uspořádání bez mezer.'; }
    const arr = T8[method][spc ? 'v' : 't'][L];
    if (i < 0) return { k: Math.min(arr[5], { E: .72, L: .78, U: .7 }[method]), src: 'tab. B.52.17 a B.52.20, jedna vrstva nad 9 kabelů', warn };
    return { k: arr[i], src: 'tab. B.52.20', warn };
  }
  if (n === 1) return { k: 1, src: 'jediný obvod' };
  if (method === 'D2') return { k: T9[sp][ND2.findIndex(x => n <= x)], src: 'tab. B.52.18' };
  return { k: (single ? T10B : T10A)[sp][n - 2], src: 'tab. B.52.19' };
}

/* zkratové poměry v rozvaděči, ze kterého kabel vede. R, X = na fázi pro největší zkrat (vedení 20 °C),
   Rl, Xl = smyčka fáze a PEN přívodu pro nejmenší zkrat (vedení 80 °C) */
function source(st, Ul) {
  if (st.src === 'none' || !st.src) return null;
  if (st.src === 'ik') {
    const Ik = num(st.ik) * 1000; if (!filled(st.ik)) return null; if (!(Ik > 0)) return { err: 'Ik″ musí být kladné číslo.', at: 'ik' };
    const Z = 1.1 * Ul / (Math.sqrt(3) * Ik), X = Z / Math.hypot(1, .3); return { Ik, R: .3 * X, X, Rl: .3 * X, Xl: X, Sn: 0 };
  }
  const own = st.src === 'vl'; if (!own && !TRAFO[st.src]) return null;
  if (!own && Ul !== 400) return { err: 'Transformátory v seznamu jsou 22/0,4 kV. Zvolte jiný transformátor.', at: 'src' };
  const kVA = own ? num(st.ts) : +st.src, uk = own ? num(st.uk) : TRAFO[st.src][0];
  if (!(kVA >= 10 && kVA <= 10000)) return { err: 'Zadejte výkon transformátoru 10 až 10 000 kVA.', at: 'ts' };
  if (!(uk >= 2 && uk <= 15)) return { err: 'Zadejte napětí nakrátko 2 až 15 %.', at: 'uk' };
  const Sn = kVA * 1000, Z = uk / 100 * Ul * Ul / Sn, Rt = (own ? .01 * Sn : TRAFO[st.src][1]) * Ul * Ul / (Sn * Sn), Xt = Math.sqrt(Z * Z - Rt * Rt);
  let R = Rt, X = Xt, Rl = Rt, Xl = Xt; const l = num(st.fl);
  if (filled(st.fl)) {
    if (!(l >= 0 && l <= 5000)) return { err: 'Délka přívodu musí být 0 až 5 000 m.', at: 'fl' };
    const Sf = num(st.fs), m = st.fm === 'cu' ? 'Cu' : 'Al', k = l / 1000 / num(st.fn), r = R_STD[m][Sf], x = X_TAB[Sf];
    R += r * k; X += x * k; Rl += 2 * r * (1 + ALFA[m] * 60) * k; Xl += 2 * x * k;
  }
  return { Ik: 1.1 * Ul / (Math.sqrt(3) * Math.hypot(R, X)), R, X, Rl, Xl, Sn: kVA };
}
/* baterie: zkratový proud na svorkách kontejneru z datového listu */
function sourceDC(st, U) {
  if (st.src !== 'ik' || !filled(st.ik)) return null; const Ik = num(st.ik) * 1000;
  return Ik > 0 ? { Ik, Sn: 0 } : { err: 'Zkratový proud musí být kladné číslo.', at: 'ik' };
}
/* ekvivalentní oteplovací proud, ČSN EN 60909-0, n = 1 */
function ithFactor(rx, t) {
  const kap = 1.02 + .98 * Math.exp(-3 * rx); if (t >= .5) return 1;
  const l = Math.log(kap - 1), m = (Math.exp(4 * 50 * t * l) - 1) / (2 * 50 * t * l);
  return Math.sqrt(1 + m);
}

/* pojistky gG, ČSN EN 60269-1, meze ampérsekundové charakteristiky [A]: Imax(5 s), do 63 A Imax(0,1 s) kvůli koncovým obvodům s 0,4 s.
   Mezilehlé jmenovité proudy berou nejbližší vyšší řádek (bezpečnější). */
const GG = [[16, 150], [20, 200], [25, 260], [32, 350], [40, 450], [50, 610], [63, 820], [80, 425], [100, 580], [125, 715], [160, 950], [200, 1250], [250, 1650], [315, 2200], [400, 2840], [500, 3800], [630, 5100], [800, 7000], [1000, 9500]];
/* propuštěná energie při plném zkratu [A²s], horní odhad:
   gG: největší tavná I²t podle ČSN EN 60269-1, × 2 (nad 400 V × 3) na dobu hoření oblouku;
   modulový jistič: ČSN EN 60898-1, třída omezení energie 3, typ B; C × 1,25, D × 1,5; nad 63 A norma mez nedává, bere se čtyřnásobek řádku 63 A */
const GI = [[16, 1e3], [20, 1.8e3], [25, 3e3], [32, 5e3], [40, 9e3], [50, 16e3], [63, 27e3], [80, 46e3], [100, 86e3], [125, 14e4], [160, 25e4], [200, 4e5], [250, 76e4], [315, 13e5], [400, 225e4], [500, 38e5], [630, 75e5], [800, 136e5], [1000, 25e6]];
const MI = [[3000, [15e3, 18e3, 21600, 28e3]], [4500, [25e3, 32e3, 38400, 48e3]], [6000, [35e3, 45e3, 54e3, 65e3]], [10000, [7e4, 9e4, 108e3, 135e3]]], ICN = 10000;
function letThrough(prot, st, Ik, U) {
  if (prot.type === 'gG') return GI.find(g => g[0] >= prot.In)[1] * (U > 400 ? 3 : 2);
  const row = (MI.find(m => m[0] >= Ik - 1) || MI[3])[1], c = prot.In <= 16 ? 0 : prot.In <= 32 ? 1 : prot.In <= 40 ? 2 : 3;
  return row[c] * { B: 1, C: 1.25, D: 1.5 }[st.char || 'C'] * (prot.In > 63 ? 4 : 1);
}
/* DC pojistky gBat (ČSN EN IEC 60269-7): celková I²t při 1 500 V DC podle řady Mersen NH gBat, nad 500 A odhad 15 × In²;
   smluvní tavný proud si podle normy volí výrobce v mezích 1,13 až 1,6 In, bere se nejhorší 1,6 */
const GB = [[50, 3050], [63, 6750], [80, 15e3], [100, 32350], [125, 61150], [160, 84600], [200, 141100], [250, 253100], [315, 512e3], [350, 648e3], [400, 903100], [450, 1904e3], [500, 2433e3]];
const DCS = { gBat: [10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 350, 400, 450, 500, 630, 800, 1000, 1250, 1600, 2000], dcb: [160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000] };
function protectionDC(st, IB) {
  const manual = num(st.In), ref = manual > 0 ? manual : IB; let type = ['gBat', 'dcb'].includes(st.prot) ? st.prot : ref <= 500 ? 'gBat' : 'dcb';
  if (filled(st.In) && !(manual > 0)) return { err: Number.isNaN(manual) ? BADNUM : 'Jmenovitý proud musí být kladné číslo.' };
  if (type === 'dcb') {
    if (filled(st.ii) && !(num(st.ii) >= 1.5 && num(st.ii) <= 15)) return { err: 'Zkratovou spoušť zadejte 1,5 až 15 × Ir.', at: 'ii' };
    if (filled(st.td) && !(num(st.td) >= 0 && num(st.td) <= 3)) return { err: 'Zpoždění zadejte 0 až 3 s.', at: 'td' };
  }
  const row = DCS[type], top = row[row.length - 1], nm = type === 'gBat' ? 'Pojistky gBat jsou' : 'Jističe DC jsou';
  if (ref > top) return manual > 0 ? { err: `${nm} do ${fmt(top)} A.` } : { err: type === 'gBat' ? `Výpočtový proud je ${fmt(IB)} A, pojistky gBat jsou do ${fmt(top)} A. Zvolte jistič DC.` : `Výpočtový proud je ${fmt(IB)} A, jističe DC jsou do ${fmt(top)} A. Rozdělte výkon na víc vývodů.`, ...(type === 'gBat' ? { at: 'prot' } : {}) };
  if (type === 'gBat' && manual > 0 && !row.includes(manual)) return { err: `${fmt(manual, 1)} A není v řadě jmenovitých proudů. Nejbližší vyšší je ${row.find(x => x > manual)} A.` };
  const In = manual > 0 ? manual : type === 'gBat' ? row.find(x => x >= IB - 1e-9) : Math.max(65, Math.ceil(IB / 5 - 1e-9) * 5), frame = type === 'dcb' ? row.find(x => x >= In) : undefined;
  if (type === 'dcb' && !frame) return { err: `Jističe DC jsou do ${fmt(top)} A.` };
  const f2 = type === 'gBat' ? 1.6 : 1.3, ii = type === 'dcb' ? num(st.ii) || 10 : 0;
  return { type, In, frame, I2: f2 * In, need: Math.max(In, f2 * In / 1.45), Ia: ii ? 1.2 * ii * In : 10 * In, ii, iiMin: num(st.ii) || 2, tk: ii ? (frame <= 1600 ? .05 : .1) + (num(st.td) || 0) : 0, label: ii ? `jistič DC ${fmt(frame)} A, Ir = ${fmt(In)} A` : `pojistka gBat ${fmt(In)} A` };
}
function protection(st, IB, Ik) {
  let type = st.prot || 'auto'; const manual = num(st.In);
  const ref = manual > 0 ? manual : IB;
  const hv = num(st.U) > 400;   // modulové jističe (ČSN EN 60898-1) jsou jen do 440 V
  if (hv && type === 'mcb') return { err: 'Modulové jističe jsou jen do 440 V. Zvolte výkonový jistič nebo pojistku.', at: 'prot' };
  if (hv && type === 'auto') type = 'mccb';
  const big = type === 'auto' && ref <= 125 && Ik > ICN + 1;   // modulový jistič na takový zkrat nestačí
  if (type === 'auto') type = ref > 125 ? 'mccb' : big && (!(manual > 0) || SER.gG.includes(manual)) ? 'gG' : 'mcb';
  if (filled(st.In) && !(manual > 0)) return { err: Number.isNaN(manual) ? BADNUM : 'Jmenovitý proud musí být kladné číslo.' };
  if (type === 'mccb' || type === 'auto') {
    if (filled(st.ii) && !(num(st.ii) >= 1.5 && num(st.ii) <= 15)) return { err: 'Zkratovou spoušť zadejte 1,5 až 15 × Ir.', at: 'ii' };
    if (filled(st.td) && !(num(st.td) >= 0 && num(st.td) <= 3)) return { err: 'Zpoždění zadejte 0 až 3 s.', at: 'td' };
  }
  if (manual > 0) {
    const top = SER[type][SER[type].length - 1]; if (manual > top) return { err: `${{ mcb: 'Modulové jističe', mccb: 'Výkonové jističe', gG: 'Pojistky gG' }[type]} se vyrábějí do ${fmt(top)} A.` };
    if (type !== 'mccb' && !SER[type].includes(manual)) { const up = SER[type].find(x => x > manual); return { err: `${fmt(manual, 1)} A není v řadě jmenovitých proudů. Nejbližší vyšší je ${up} A.` }; }
  }
  let In, frame;
  if (manual > 0) In = manual;
  else if (type === 'mccb') { frame = SER.mccb.find(x => x >= IB); In = Math.ceil(IB / 5 - 1e-9) * 5; if (!frame) return { err: `Výpočtový proud je ${fmt(IB)} A, výkonové jističe jsou do 2 500 A. Rozdělte výkon na víc vývodů.` }; }
  else In = SER[type].find(x => x >= IB - 1e-9);
  if (!In) return { err: type === 'mcb' ? 'Modulové jističe se vyrábějí do 125 A. Zvolte výkonový jistič.' : 'Pojistky gG jsou do 1 000 A. Zvolte výkonový jistič.' };
  if (type === 'mccb' && !frame) frame = SER.mccb.find(x => x >= In) || In;
  const f2 = type === 'mcb' ? 1.45 : type === 'mccb' ? 1.3 : In <= 4 ? 2.1 : In < 16 ? 1.9 : 1.6;
  const ch = st.char || 'C';
  /* výkonový jistič: Ii 10 × Ir s tolerancí 20 %; když na konci vedení nestačí zkratový proud, návrh spoušť sníží až na 5 × Ir */
  const ii = type === 'mccb' ? num(st.ii) || 10 : 0, iiMin = num(st.ii) || 5;
  const Ia = type === 'mcb' ? { B: 5, C: 10, D: 20 }[ch] * In : type === 'mccb' ? 1.2 * ii * In : GG.find(g => g[0] >= In)[1];
  const label = type === 'mcb' ? `jistič ${ch}${fmt(In)}` : type === 'mccb' ? `výkonový jistič ${fmt(frame)} A, Ir = ${fmt(In)} A` : `pojistka gG ${fmt(In)} A`;
  return { type, In, frame, I2: f2 * In, need: Math.max(In, f2 * In / 1.45), Ia, ii, iiMin, tk: type === 'mccb' ? (frame <= 1600 ? .02 : .1) + (num(st.td) || 0) : 0, label, swap: big && type === 'gG' };
}
const fmt = (v, d = 0) => Number.isFinite(v) ? v.toLocaleString('cs-CZ', { minimumFractionDigits: 0, maximumFractionDigits: d }) : '–';

/* DC: když zkratový proud baterie na včasné přetavení pojistky nestačí, navrhne se jistič DC s nižší spouští */
function solve(st) {
  const r = solve1(st); if (st.sys !== 'dc' || (st.prot || 'auto') !== 'auto' || r.err || !r.src || r.best || r.prot.type !== 'gBat') return r;
  const q = solve1({ ...st, prot: 'dcb' }); return !q.err && q.best ? q : r;
}
function solve1(st) {
  const U = num(st.U), dc = st.sys === 'dc', one = !dc && U === 230, two = one || dc, S = dc ? S_DC : S_AC, Ul = one ? 400 : U, cos = dc ? 1 : num(st.cos), sin = Math.sqrt(Math.max(0, 1 - cos * cos));
  const kph = two ? 1 : Math.sqrt(3), err = (m, at) => ({ err: m, at });
  for (const k of [st.by === 'I' ? 'I' : 'P', 'len', 'du', ...(dc ? [] : ['cos']), 'hrs', METHODS[st.met].env === 'soil' ? 'tSoil' : 'tAir', ...(st.src === 'ik' ? ['ik'] : st.src === 'vl' ? ['ts', 'uk', 'fl'] : st.src !== 'none' ? ['fl'] : []), ...(dc && METHODS[st.met].env === 'soil' ? ['wt', 'cy', ...(st.sp === 'x' ? ['gx'] : []), ...(st.rho === 'z' ? ['rz', 'hz'] : [])] : [])]) if (filled(st[k]) && Number.isNaN(num(st[k]))) return err(BADNUM, k);
  if (dc && filled(st.U) && Number.isNaN(U)) return err(BADNUM, 'Udc');
  if (dc && !(U >= 12 && U <= 1500)) return err(filled(st.U) ? 'Napětí musí být 12 až 1 500 V DC.' : 'Zadejte napětí.', 'Udc');
  if (!(cos > 0 && cos <= 1)) return err('Účiník musí být větší než 0 a nejvýše 1.', 'cos');
  let IB = st.by === 'I' ? num(st.I) : num(st.P) * 1000 / (kph * U * cos);
  if (!(IB > 0)) return err(filled(st[st.by === 'I' ? 'I' : 'P']) ? 'Hodnota musí být větší než 0.' : st.by === 'I' ? 'Zadejte výpočtový proud.' : dc ? 'Zadejte výkon.' : 'Zadejte činný výkon.', st.by);
  const PkW = kph * U * IB * cos / 1000;
  const len = num(st.len); if (!(len > 0)) return err(filled(st.len) ? 'Délka trasy musí být větší než 0.' : 'Zadejte délku trasy.', 'len');
  const du = num(st.du); if (!(du > 0)) return err(filled(st.du) ? 'Dovolený úbytek napětí musí být větší než 0.' : 'Zadejte dovolený úbytek napětí.', 'du');
  const F = FAMILIES[st.fam], single = !!F.single;
  const M = METHODS[st.met]; if (single && (st.met === 'A2' || st.met === 'B2')) return err('Uložení jednožilových kabelů v trubce se neposuzuje. Zvolte jiný způsob uložení.', 'met');
  const form = single ? '1' : one ? '3' : (st.form || '4');
  const T0 = num(st[M.env === 'soil' ? 'tSoil' : 'tAir']), kt = kTemp(M.env, F.iso, T0);
  if (kt == null) return err(`Teplota ${M.env === 'soil' ? 'půdy' : 'vzduchu'} musí být 10 až ${F.iso === 'PVC' ? 60 : 80} °C.`, M.env === 'soil' ? 'tSoil' : 'tAir');
  const ks = M.env === 'soil' ? KS[M.col][num(st.rho)] || 1 : 1;
  const each = dc && st.gap !== 'pair', sps = spList(st.met, each, dc), sp = sps[st.sp] ? st.sp : spKeys(sps)[0];
  const soil = dc && M.env === 'soil', own = soil && sp === 'x', spN = own ? { 12.5: '125', 25: '250', 50: '500', ...(st.met === 'D1' ? { 0: '0', 100: '1000' } : each ? {} : { 0: '0' }) }[num(st.gx)] : '', spT = spN && sps[spN] ? spN : sp, bed = soil && st.rho === 'z', calc = (own && spT === 'x') || bed, duct = st.met === 'D1';
  const gx = num(st.gx), rz = num(st.rz), hz = num(st.hz), wt = num(st.wt), cy = num(st.cy);
  if (own && !(gx >= 0 && gx <= 200)) return err(filled(st.gx) ? 'Mezera musí být 0 až 200 cm.' : 'Zadejte mezeru.', 'gx');
  if (bed && !(rz >= .3 && rz <= 3)) return err(filled(st.rz) ? 'Odpor zásypu musí být 0,3 až 3 K·m/W.' : 'Zadejte doložený odpor zásypu.', 'rz');
  if (bed && filled(st.hz) && !(hz >= 10 && hz <= 70)) return err('Výška zásypu nad kabely musí být 10 až 70 cm.', 'hz');
  if (soil && filled(st.wt) && !(wt >= 10 && wt <= 2000)) return err('Šířka výkopu musí být 10 až 2 000 cm.', 'wt');
  if (bed && filled(st.wt) && wt < 30) return err('Se zásypem musí být výkop široký aspoň 30 cm.', 'wt');
  if (soil && filled(st.cy) && !(cy > 0 && cy <= 24)) return err('Zadejte víc než 0 a nejvýše 24 hodin denně.', 'cy');
  const cover = bed ? (filled(st.hz) ? hz : 70) / 100 : 0, rhoC = bed ? rz : num(st.rho), iec = (s, c, n, g) => iecSoil(F, s, c, n, g, each, duct, rhoC, cover, T0, wt);
  const srcZ = dc ? sourceDC(st, U) : source(st, Ul), prot = dc ? protectionDC(st, IB) : protection(st, IB, srcZ && srcZ.Ik); if (prot.err) return err(prot.err, prot.at || (filled(st.In) ? 'In' : st.prot && st.prot !== 'auto' ? 'prot' : st.by));
  if (prot.In < IB - 1e-9) return err(`${prot.ii ? 'Ir' : 'In'} musí být aspoň ${fmt(Math.ceil(IB * 10) / 10, 1)} A, tedy výpočtový proud IB.`, 'In');
  if (srcZ && srcZ.err) return err(srcZ.err, srcZ.at);
  const others = Math.max(0, Math.round(num(st.oth) || 0)), layers = M.tray ? Math.max(1, Math.round(num(st.lay) || 1)) : 1;
  const tk = prot.tk, col = single && M.col === 'E' ? 'F' : M.col;
  const kk = KSC[F.mat][F.iso], tmax = TMAX[F.iso], Lkm = len / 1000, a = ALFA[F.mat];
  const hours = num(st.hrs); if (filled(st.hrs) && !(hours >= 0 && hours <= 8760)) return err('Zadejte 0 až 8 760 h/rok.', 'hrs');

  const tw = M.tray && st.tw !== 'auto' ? num(st.tw) : 0;
  const calcN = n => {
    if (!M.tray && !calc && n + others > 20) return { err: 'Tabulky seskupení končí u 20 obvodů.' };
    if (!M.tray && !each && !calc) { const e = kGroup(st.met, spT, n + others, 1, single); if (e.err) return e; }
    const sizes = S.map(s => {
      const tab = IZ[F.mat][F.iso][two ? 2 : 3], base0 = (each && col === 'F' && IG[F.mat][s]) || (tab[col][s] ?? (dc && col === 'F' ? tab.E[s] : undefined));
      /* H1Z2Z2-K: vyšší odpor jemného jádra; 2XY 1×150: list NKT má proti řadě o 10 % nižší proud (403 a 386 A), bere se opatrnější hodnota */
      const base = !base0 ? base0 : F === FAMILIES['dc-h1z'] ? base0 * Math.sqrt(R_STD.Cu[s] / F.R[s]) : F !== FAMILIES['dc-2xy'] ? base0 : each && col === 'F' ? Math.min(base0, NKT_FLAT[s]) : s === 150 ? base0 * .9 : base0;
      /* menší PEN se vyrábí až od větších průřezů, pod nimi platí čtyři stejné žíly */
      const c = F.rows.find(r => r.form === form && r.S === s) || (form === '3+' && F.rows.find(r => r.form === '4' && r.S === s)), form1 = c && c.form;
      if (!c) return { S: s, na: 'nevyrábí se' };
      if (base == null && !calc) return { S: s, na: 'chybí v tabulce' };
      if (U > 750 && s <= F.u750) return { S: s, na: 'jen do 750 V' };
      let plan = null, lays = 1;
      if (M.tray) {
        plan = each ? trayEach(c.D, n, st.met, tw) : trayPlan(c.D, n + others, sp, single, two, tw); if (!plan) return { S: s, na: 'nevejde se' };
        lays = plan.T + layers - 1; if (lays > 6) return { S: s, na: 'moc lávek' };
      }
      const g = calc ? { k: 1, src: 'výpočet podle ČSN IEC 60287' } : each ? kEach(st.met, spT, plan ? plan.m : n, lays) : kGroup(st.met, spT, plan ? plan.m : n + others, lays, single); if (g.err) return { S: s, na: 'mimo tabulky' };
      const gap = sp === 'x' ? gx * 10 : sp === 'd' || sp === 'v' ? c.D : sp === '2' ? gap2(c.D) : +sp || 0, th = calc ? iec(s, c, n, gap) : null, q = each && !calc && M.env === 'soil' ? soilGain(c.D, n, gap, num(st.rho), st.met === 'D1') : 1;
      const Iz1 = th ? th.I : base * kt * ks * g.k * q, Iz = Iz1 * n;
      const R20 = F.R[s], Rh = R20 * (1 + a * (tmax - 20)), X = dc ? 0 : Math.max(X_TAB[s], (c.L || 0) * .1 * Math.PI);
      const dU = (two ? 2 : Math.sqrt(3)) * IB / n * Lkm * (Rh * cos + X * sin), dUp = dU / U * 100;
      const loss = (two ? 2 : 3) * IB * IB / n * Rh * Lkm;
      const temp = T0 + (tmax - T0) * (IB / Iz) ** 2;
      const far = dUp * n / du > 4 * IB / (each && col === 'F' ? (tab.F[s] ?? tab.E[s]) * base / base0 : th ? iecSoil(F, s, c, 1, c.D, false, duct, 2.5, 0, 20).I : base);   // u mezer podle dvojic, lepší chlazení nesmí mez zpřísnit
      const slim = soil && wt > 0 && rowFit(c.D, n, gap, each, duct, wt * 10).need > wt * 10 + 1e-6;
      const r = { S: s, c, n, slim, g, q, gap, far, th, plan, lays, base, Iz1, Iz, dU, dUp, loss, temp, R20, Rh, X };
      r.name = single ? `${F.type(s, U)} 1×${fmt(s, 1)}` : `${F.type(s, U)}-J ${form1 === '3+' ? `3×${s}+${c.Spe}` : `${form1}×${fmt(s, 1)}`}`;
      r.pieces = single ? (dc ? 2 : one ? 3 : 4) * n : n;
      r.mass = c.m * len / 1000 * r.pieces;
      r.checks = [
        { id: 'iz', name: 'Zatížitelnost a přetížení', ok: Iz >= prot.need - 1e-9 && prot.In >= IB - 1e-9, use: prot.In < IB - 1e-9 ? Infinity : prot.need / Iz },
        { id: 'du', name: 'Úbytek napětí', ok: dUp <= du + 1e-9, use: dUp / du }];
      if (srcZ && dc) {
        r.Ik0 = srcZ.Ik; r.i2t = (kk * s) ** 2; const l2 = 2 * Lkm / n;
        if (prot.ii) r.Smin = srcZ.Ik * Math.sqrt(tk) / kk;
        else { r.let = (GB.find(g => g[0] >= prot.In) || [0, 15 * prot.In ** 2])[1]; r.Smin = Math.sqrt(r.let) / kk; }
        r.checks.push({ id: 'th', name: 'Zkrat, oteplení', ok: r.Smin <= s + 1e-9, use: r.Smin / s });
        r.Ik3e = 1.3 * U / (1.3 * U / srcZ.Ik + R20 * l2);   // nabitá baterie, studený kabel
        r.Ik10 = .7 * srcZ.Ik; r.Ik1 = U / (U / r.Ik10 + Rh * l2);          // vybitá baterie, teplý kabel
        if (prot.ii) { r.ii = Math.max(prot.iiMin, Math.min(prot.ii, Math.floor(r.Ik1 / (1.2 * prot.In) * 2) / 2)); r.Ia = 1.2 * r.ii * prot.In; } else r.Ia = prot.Ia;
        r.checks.push({ id: 'zs', name: 'Vypnutí zkratu', ok: r.Ik1 >= r.Ia, use: r.Ia / r.Ik1 });
      } else if (srcZ) {
        const fth = ithFactor(srcZ.R / srcZ.X, tk > 0 ? tk : .1), Sk = Math.min(s, c.Spe);
        r.Ik0 = srcZ.Ik; r.i2t = (kk * Sk) ** 2;
        if (prot.type === 'mccb') {
          { r.Ith = srcZ.Ik * fth; r.Smin = r.Ith * Math.sqrt(tk) / kk; r.checks.push({ id: 'th', name: 'Zkrat, oteplení', ok: r.Smin <= Sk + 1e-9, use: r.Smin / Sk }); }
        } else {
          r.let = letThrough(prot, st, srcZ.Ik, U); r.Smin = Math.sqrt(r.let) / kk;
          r.checks.push({ id: 'th', name: 'Zkrat, oteplení', ok: r.Smin <= Sk + 1e-9, use: r.Smin / Sk });
          if (prot.type === 'mcb' && srcZ.Ik > ICN + 1) r.checks.push({ id: 'icn', name: 'Vypínací schopnost', info: 1 });
        }
        const Rpe = F.R[c.Spe] * (1 + a * (tmax - 20)), Xpe = c.L ? X : X_TAB[c.Spe];
        const zR = srcZ.Rl + (Rh + Rpe) * Lkm / n, zX = srcZ.Xl + (X + Xpe) * Lkm / n, U0 = Ul / Math.sqrt(3);
        r.Ik3e = 1.1 * U0 / Math.hypot(srcZ.R + R20 * Lkm / n, srcZ.X + X * Lkm / n);
        r.Ik1 = .9 * U0 / Math.hypot(zR, zX); r.Ik10 = .9 * U0 / Math.hypot(srcZ.Rl, srcZ.Xl) * (U > 400 ? Math.sqrt(3) / 2 : 1);
        if (U > 400) r.Ik1 *= Math.sqrt(3) / 2;   // síť IT, druhá porucha: Zs ≤ U / (2 Ia); přísnější než TN
        if (prot.ii) { r.ii = Math.max(prot.iiMin, Math.min(prot.ii, Math.floor(r.Ik1 / (1.2 * prot.In) * 2) / 2)); r.Ia = 1.2 * r.ii * prot.In; } else r.Ia = prot.Ia;
        r.checks.push({ id: 'zs', name: 'Vypnutí poruchy', ok: r.Ik1 >= (prot.ii ? r.Ia : prot.Ia), use: (prot.ii ? r.Ia : prot.Ia) / r.Ik1 });
      }
      r.ok = r.checks.every(c => c.info || c.ok);
      return r;
    });
    return { n, sizes };
  };
  let nSel = st.n === 'auto' ? null : num(st.n), res = null, tight = 0, big = dc ? 300 : 1e9;   // DC se navrhuje do 300 mm², silnější jen když to jinak nejde
  if (nSel) { res = calcN(nSel); if (res.err) return err(res.err); }
  else {
    /* nejméně kabelů, se kterými vyhoví aspoň jeden průřez */
    /* paralelně se navrhují až kabely od 50 mm² */
    const tries = [], top = soil ? 20 : dc ? 12 : 8, fits = (r, f) => r.sizes.some(x => !x.na && (r.n === 1 || x.S >= 50) && x.S <= big && f(x));   // DC se navrhuje do 300 mm², silnější jen ručně
    /* 1. průchod: nejvýš jeden kabel nad počet potřebný na proud (v DC do 300 mm²).
       2. průchod: všechny průřezy; tři a víc kabelů kvůli úbytku jen do čtyřnásobku průřezu potřebného na proud (x.far), dál pomůže jen kratší trasa nebo vyšší napětí.
       Poměr nezávisí na výkonu, takže větší výkon nikdy neprojde tam, kde menší ne. */
    /* do zadané šířky výkopu; když se nevejde nic, navrhne se bez ohledu na ni a výsledek to oznámí */
    for (const [pass, w] of soil && wt > 0 ? [[1, 1], [2, 1], [1, 0], [2, 0]] : [[1, 0], [2, 0]]) {
      if (res) break; big = pass === 2 || !dc ? 1e9 : 300; tight = w; tries.length = 0; let nIz = 0;
      for (let n = 1; n <= top && !res && !(pass === 1 && nIz && n > nIz + 1); n++) { const r = calcN(n); if (r.err) break; tries.push(r); if (fits(r, x => x.ok && (n < 3 || !x.far) && !(tight && x.slim))) res = r; if (!nIz && fits(r, x => x.Iz >= prot.need - 1e-9)) nIz = n; }
    }
    /* nic nevyhoví: počet, za kterým už další kabely nepomohou (příčina je jinde) */
    const izOk = x => x.Iz >= prot.need - 1e-9, pass = (x, ids) => izOk(x) && x.checks.every(c => c.info || c.ok || c.id === 'iz' || !ids.includes(c.id) );
    if (!res) res = tries.find(r => fits(r, x => (r.n < 3 || !x.far) && pass(x, ['du', 'zs']))) || tries.find(r => fits(r, x => izOk(x))) || (dc ? tries[tries.length - 1] : tries[0]) || null;
    /* ručně zvolený průřez od 50 mm²: kolik jich je potřeba; tenčí se paralelně nekladou */
    const want = num(st.pin);
    if (want >= 50) for (let n = 1; n <= top; n++) { const r = calcN(n); if (r.err) break; const x = r.sizes.find(q => q.S === want && !q.na); if (x && x.ok && (n < 3 || !x.far)) { res = r; break; } }
  }
  if (!res) return err(kGroup(st.met, sp, 1 + others, layers, single).err);
  const av = res.sizes.filter(x => !x.na); if (!av.length && M.tray && res.sizes.some(x => /vejde|lávek/.test(x.na))) return err(tw ? 'Kabely se do žlabu zvolené šířky nevejdou.' : 'Kabely se nevejdou ani do šesti žlabů nad sebou.', tw ? 'tw' : 'oth');
  if (!av.length) return nSel > 12 ? err('Tolik kabelů se takto uložit nedá. Zvolte nižší počet.', 'n') : err('Pro zvolený kabel a způsob uložení není v katalogu žádný průřez.');
  const best = av.find(x => x.ok && (nSel || ((res.n === 1 || x.S >= 50) && x.S <= big && (res.n < 3 || !x.far) && !(tight && x.slim)))) || null;
  const pin = num(st.pin), pick = (pin && av.find(x => x.S === pin)) || best || av[av.length - 1];
  /* co rozhodlo: podmínka, která sama vyžaduje největší průřez */
  let why = null, wS = -1;
  if (best) for (const id of best.checks.filter(c => !c.info).map(c => c.id)) { const f = av.find(x => x.checks.find(c => c.id === id).ok); if (f && (f.S > wS || (f.S === wS && best.checks.find(c => c.id === id).use > best.checks.find(c => c.id === why).use))) { wS = f.S; why = id; } }
  let adv = '';
  if (!best) {
    const wide = tw && tw < 600 && res.sizes.some(x => /vejde|lávek/.test(x.na)), top = av[av.length - 1], S9 = dc ? 300 : 240, bad = top.checks.filter(c => !c.info && !c.ok).map(c => c.id), Ix = prot.ii ? 'Ir' : 'In', small = top.S < S9 && (top.Iz < prot.need || bad.includes('du'));
    adv = [prot.In < IB - 1e-9 ? `Zvyšte ${Ix} alespoň na hodnotu IB.` : '',
      small ? `Největší dostupný průřez v tomto provedení${top.Iz < prot.need - 1e-9 || wide ? ' a uložení' : ''} je ${fmt(top.S, 1)} mm². Zvolte ${[wide ? 'širší žlab' : '', F.mat === 'Al' ? 'měď' : dc && top.S < 300 && F !== FAMILIES['dc-2xy'] ? 'kabel 2XY' : '', single || st.met === 'A2' || st.met === 'B2' ? '' : 'jednožilové kabely', top.Iz < prot.need - 1e-9 ? 'jiný způsob uložení' : '', top.dUp > du ? 'vyšší dovolený úbytek' : ''].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' nebo $1')}.`
        : top.Iz < prot.need - 1e-9 ? `Zvolte ${['příznivější způsob uložení', spKeys(sps).length > 1 && sp !== spKeys(sps).filter(k => k !== 'x').pop() && !(own && gx >= 50) && !(single && M.tray) ? 'větší mezery' : dc && !each ? 'mezery mezi všemi kabely' : '', dc ? 'víc samostatných tras' : '', F.mat === 'Al' ? 'měděný kabel' : F.iso === 'PVC' ? 'kabel XLPE' : ''].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' nebo $1')}.${bad.includes('du') ? ' Zkraťte trasu nebo zvyšte dovolený úbytek napětí.' : ''}` : bad.includes('du') ? `Úbytek je i s průřezem ${fmt(top.S)} mm² ${fmt(Math.ceil(top.dUp * 10) / 10, 1)} %, dovoleno ${fmt(du, 1)} %. Zkraťte trasu, zvyšte dovolený úbytek nebo použijte vyšší napětí.` : '',
      bad.includes('th') && prot.ii ? num(st.td) > 0 && (!dc || srcZ.Ik * Math.sqrt(tk - num(st.td)) / kk <= top.S) ? 'Zkraťte zpoždění zkratové spouště.' : dc ? `Jistič DC nevypne zkrat dost rychle. Zvolte ${[F !== FAMILIES['dc-2xy'] ? 'kabel 2XY silnějšího průřezu' : '', IB <= 2000 ? 'pojistku gBat' : 'víc vývodů s pojistkami gBat'].filter(Boolean).join(' nebo ')}.` : '' : '', bad.includes('zs') ? dc && prot.type === 'gBat' && top.Ik1 >= 2.4 * prot.In ? 'Zkratový proud baterie je pro pojistku nízký. Zvolte jistič DC.' : top.Ik10 < top.Ia && (dc || prot.type === 'mccb') ? `Zkratový proud ${dc ? 'baterie' : 'v rozvaděči'} je pro toto jištění nízký. Rozdělte výkon na víc vývodů.` : prot.type === 'mcb' && (st.char || 'C') !== 'B' && top.Ik1 >= (st.char === 'D' ? 10 : 5) * prot.In ? `Zvolte charakteristiku ${st.char === 'D' ? 'C' : 'B'}.` : prot.type === 'gG' && prot.In <= 125 && U <= 400 && top.Ik1 >= 10 * prot.In && srcZ.Ik <= ICN ? 'Zvolte jistič, vypíná při nižším proudu.' : `Zkratový proud na konci je i s průřezem ${fmt(top.S)} mm² jen ${fmt(top.Ik1)} A, jištění včas nevypne. ${bad.includes('du') ? 'Rozvaděč s jištěním umístěte blíž.' : 'Zkraťte trasu nebo umístěte rozvaděč s jištěním blíž.'}` : ''].filter(Boolean).join(' ');
  }
  /* výkop a cyklický provoz výsledek neovlivňují, ukazují se vedle něj */
  let fit = null; if (soil && wt > 0) { const f = rowFit(pick.c.D, res.n, pick.gap, each, duct, wt * 10); fit = { ...f, W: wt * 10, ok: f.need <= wt * 10 + 1e-6 }; }
  const ref = soil ? pick.th || iec(pick.S, pick.c, res.n, pick.gap) : null, airI = ref ? (IZ[F.mat][F.iso][2].F[pick.S] || IZ[F.mat][F.iso][2].E[pick.S]) * (F.R === FAMILIES['dc-h1z'].R ? Math.sqrt(R_STD.Cu[pick.S] / F.R[pick.S]) : F === FAMILIES['dc-2xy'] && pick.S === 150 ? .9 : 1) * kGroup('E', 't', res.n, 1, false).k : 0;
  /* krátké špičky omezuje úsek na vzduchu u kontejneru a střídače: nejvýš způsob F při 30 °C se seskupením na jednom žlabu */
  const cyc = ref && cy > 0 ? (m => { const I = Math.max(pick.Iz1, Math.min(pick.Iz1 * m, airI)); return { h: cy, M: m, air: pick.Iz1 * m > I + 1e-9, Iz: I * res.n, ok: I * res.n >= prot.need - 1e-9 }; })(cy >= 24 ? 1 : cyclic(ref, cy)) : null;
  let eco = null;
  if (hours > 1000) { const i = IB / res.n, kb = F.mat === 'Cu' ? .006 : .0129, ks2 = F.mat === 'Cu' ? .0053 : .009; let s = kb * i * Math.sqrt(hours); if (s < 16) s = ks2 * i * Math.sqrt(hours); eco = s; }
  return { IB, PkW, U, one, dc, prot, src: srcZ, F, single, form, M, sp, each, soil, calc, bed, cover, rhoC, fit, ref, cyc, spText: own ? gx > 0 ? `mezera ${fmt(gx, 1)} cm` : st.met === 'D1' ? 'chráničky se dotýkají' : 'kabely se dotýkají' : sps[sp], kt, ks, g: pick.g, plan: pick.plan, n: res.n, others, layers, lays: pick.lays, T0, tmax, du, len, sizes: res.sizes, best, pick, pinned: !!pin && pick.S === pin, why: best && av[0] === best && av.length > 1 && wS === av[0].S ? 'min' : why, eco, adv, kk, tk, hours };
}
/* co se do výkopu vejde a vyhoví: pro každý počet a průřez největší možná mezera, vyhrává stejný kabel, pak nejméně mědi */
function fitPlan(st, r) {
  const W = num(st.wt) * 10, F = FAMILIES[st.fam], duct = st.met === 'D1', list = [];
  for (let n = 1; n <= 20; n++) for (const c of F.rows) {
    const g = Math.floor(Math.min(2000, rowFit(c.D, n, 0, r.each, duct, W).max)) / 10; if (!(g >= 0) || (n > 1 && c.S < 50)) continue;
    const I = iecSoil(F, c.S, c, n, g * 10, r.each, duct, r.rhoC, r.cover, r.T0, W / 10).I * n; if (I >= r.prot.need) list.push({ n, S: c.S, gx: g, same: n === r.n && c.S === r.pick.S });
  }
  /* nejméně kabelů, pokud je mědi nejvýš o 15 % víc než v nejúspornější variantě */
  const lo = Math.min(...list.map(o => o.n * o.S)), few = o => o.same ? 0 : o.S <= 300 && o.n * o.S <= lo * 1.15 ? 1 : 2;
  list.sort((a, b) => few(a) - few(b) || (few(a) === 1 ? a.n - b.n : 0) || a.n * a.S - b.n * b.S || a.n - b.n);
  for (const o of list) { const q = solve({ ...st, sp: 'x', gx: fmt(o.gx, 1), n: String(o.n), pin: String(o.S) }); if (!q.err && q.pick.ok && q.fit && q.fit.ok) return { ...o, r: q }; }
  return null;
}
const DEFAULT = { sys: 'ac', gap: '', U: '400', by: 'P', view: '', P: '250', I: '', cos: '0,95', len: '80', du: '2', fam: 'al-pvc', form: '4', n: 'auto', pin: '', met: 'D2', sp: '125', oth: '0', lay: '1', tw: 'auto', tSoil: '20', tAir: '30', rho: '2.5', prot: 'auto', In: '', char: 'C', ii: '', td: '', src: 'none', ik: '', ts: '1600', uk: '6', fl: '', fs: '240', fm: 'al', fn: '1', hrs: '', gx: '', wt: '', rz: '', hz: '', cy: '' };
/* baterie a střídač: 2,5 MW při nejnižším provozním napětí 1 100 V */
const DEFAULT_DC = { ...DEFAULT, sys: 'dc', U: '1100', P: '2500', cos: '1', len: '25', du: '1', fam: 'dc-2xy', form: '1', met: 'E', sp: 'v', gap: 'each' };
const api = { fitPlan, iecSoil, cyclic, heat, fillAdd, rowFit, E1, spKeys, spList, soilGain, S: S_AC, S_DC, DCS, DEFAULT_DC, IZ, METHODS, FAMILIES, TRAFO, SER, DEFAULT, solve, num, fmt, kTemp, kGroup, TRAYW };
if (typeof module !== 'undefined') module.exports = api; else root.Kabely = api;
})(typeof window !== 'undefined' ? window : globalThis);
