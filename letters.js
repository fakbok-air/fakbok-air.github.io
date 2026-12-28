// วางโดรนตามเส้นตัวอักษร: หาเส้นขนานขอบ (จากระยะห่างถึงขอบ) แล้ววางจุดห่างเท่ากัน ปักมุมให้ตรงมุมเสมอ
window.Letters = (() => {
  const INF = 1e20;
  function edt(D, w, h) { // ระยะถึงขอบแบบแม่นยำ: กวาดแนวตั้ง แล้วค้นแนวนอนเฉพาะจุดที่มีหมึก
    const n = w * h, row = new Float64Array(w); for (let i = w; i < n; i++) if (D[i]) D[i] = D[i - w] + 1; for (let i = n - w - 1; i >= 0; i--) if (D[i] > D[i + w] + 1) D[i] = D[i + w] + 1;
    for (let o = 0; o < n; o += w) { for (let x = 0; x < w; x++) row[x] = D[o + x]; for (let x = 0; x < w; x++) { let b = row[x]; if (!b) continue; b *= b; for (let e = 1; e * e < b && e < w; e++) { const l = x >= e ? row[x - e] : INF, r = x + e < w ? row[x + e] : INF, m = l < r ? l : r, d = m * m + e * e; if (d < b) b = d; } D[o + x] = b; } } return D;
  }
  function trace(D, w, h, lv) { // เส้นชั้นความสูง -> วงปิด
    const next = new Map(), link = (a, b) => { const p = next.get(a); p ? p.push(b) : next.set(a, [b]); const q = next.get(b); q ? q.push(a) : next.set(b, [a]); };
    for (let y = 0; y < h - 1; y++) for (let x = 0, i = y * w; x < w - 1; x++, i++) { const a = D[i] > lv, b = D[i + 1] > lv, c = D[i + w + 1] > lv, d = D[i + w] > lv, k = a + 2 * b + 4 * c + 8 * d; if (!k || k === 15) continue;
      const T = i * 2, L = i * 2 + 1, B = (i + w) * 2, Q = (i + 1) * 2 + 1; if (k === 5) { link(T, Q); link(L, B); } else if (k === 10) { link(T, L); link(Q, B); } else { const e = []; if (a !== b) e.push(T); if (b !== c) e.push(Q); if (c !== d) e.push(B); if (d !== a) e.push(L); link(e[0], e[1]); } }
    const at = e => { const i = e >> 1, x = i % w, y = i / w | 0, j = e & 1 ? i + w : i + 1, t = (lv - D[i]) / (D[j] - D[i]); return e & 1 ? [x, y + t] : [x + t, y]; }, seen = new Set(), loops = [];
    for (const s of next.keys()) { if (seen.has(s)) continue; const p = []; let c = s; while (c !== undefined && !seen.has(c)) { seen.add(c); p.push(at(c)); c = next.get(c).find(n => !seen.has(n)); } if (p.length > 3) loops.push(p); } return loops;
  }
  function beads(p, gap) { // แบ่งวงเป็นช่วงระหว่างมุม แล้ววางจุดห่างเท่ากันในแต่ละช่วง
    const n = p.length, S = [0]; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; S.push(S[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const L = S[n];
    let hint = 0; const pos = s => { s = (s % L + L) % L; if (s < S[hint]) hint = 0; while (S[hint + 1] < s) hint++; const a = p[hint], b = p[(hint + 1) % n], t = (s - S[hint]) / (S[hint + 1] - S[hint] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    if (L < gap * 2.2) { let x = 0, y = 0; for (const a of p) { x += a[0]; y += a[1]; } return [[x / n, y / n]]; }
    const m = Math.max(12, Math.round(L / gap * 6)), st = L / m, k = 4, P = Array.from({ length: m }, (_, i) => pos(i * st)), turn = P.map((c, i) => { const a = P[(i - k + m) % m], b = P[(i + k) % m], u = Math.atan2(c[1] - a[1], c[0] - a[0]), v = Math.atan2(b[1] - c[1], b[0] - c[0]); let d = Math.abs(v - u); if (d > Math.PI) d = 2 * Math.PI - d; return d; });
    const an = []; turn.forEach((d, i) => { if (d < .85) return; for (let j = -k; j <= k; j++) { const e = turn[(i + j + m) % m]; if (e > d || e === d && j < 0) return; } an.push(i * st); });
    if (!an.length) { let top = 0; P.forEach((c, i) => { if (c[1] < P[top][1]) top = i; }); an.push(top * st); }
    const out = []; an.forEach((s, i) => { const e = i + 1 < an.length ? an[i + 1] : an[0] + L, c = Math.max(1, Math.round((e - s) / gap)); for (let j = 0; j < c; j++) out.push(pos(s + (e - s) * j / c)); }); return out;
  }
  // lines = ข้อความแต่ละบรรทัด, size = ขนาดตัวอักษรบนจอ, คืนจุดเทียบกับกึ่งกลางภาพ
  function layout(lines, size, max, font, lead = 1.45, want = 6) {
    const E = Math.min(150, 2100 / Math.max(...lines.map(s => s.length)) / .62), c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); q.font = font(E);
    const w = c.width = Math.ceil(Math.max(...lines.map(s => q.measureText(s).width)) + E * .6), h = c.height = Math.ceil(E * lead * (lines.length - 1) + E * 2.3); q.font = font(E); q.textAlign = 'center'; q.textBaseline = 'middle'; lines.forEach((s, i) => q.fillText(s, w / 2, h / 2 + (i - (lines.length - 1) / 2) * E * lead));
    const px = q.getImageData(0, 0, w, h).data, D = new Float64Array(w * h); let area = 0, edge = 0; const ink = i => px[i * 4 + 3] > 127; for (let i = 0; i < w * h; i++) if (ink(i)) { area++; D[i] = INF; if (!ink(i + 1) || !ink(i - 1) || !ink(i + w) || !ink(i - w)) edge++; }
    if (!area) { const r = []; r.gap = size * .05; r.half = size / 2; r.wide = 0; return r; } // ข้อความที่มองไม่เห็น
    edt(D, w, h); for (let i = 0; i < w * h; i++) D[i] = D[i] ? Math.sqrt(D[i]) - .5 : -.5;
    let half = area / edge; const k = size / E;
    if (Math.round(half * k / want) > 1) { const m = []; for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { const d = D[i]; if (d > half * .5 && (d >= D[i - 1] && d > D[i + 1] || d >= D[i - w] && d > D[i + w])) m.push(d); } m.sort((a, b) => a - b); half = m[m.length * .8 | 0] || half; } // ตัวใหญ่: วัดความหนาจากแกนกลางเส้น จะได้จำนวนแถวพอดี
    let out, gap, grid, rows = Math.max(1, Math.round(half * k / want)); // rows = จำนวนแถวต่อครึ่งความหนาเส้น
    const key = (x, y) => (y / gap | 0) * 4096 + (x / gap | 0), near = (x, y, r) => { const i = key(x, y); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) for (const p of grid.get(i + v * 4096 + u) || []) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < r * r) return true; return false; }, add = p => { const i = key(...p), g = grid.get(i); g ? g.push(p) : grid.set(i, [p]); out.push(p); };
    const fill = step => { out = []; grid = new Map(); for (let r = 0; r < rows; r++) for (const l of trace(D, w, h, gap * (r + .5) * (rows === 1 ? .92 : 1))) for (const p of beads(l, step)) if (!near(p[0], p[1], gap * .75)) add(p); // ไม่วางซ้อนกัน แสงจึงไม่เป็นก้อน
      const rest = [], far = gap * 1.1; for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (D[i] > gap * .3 && !near(x, y, far)) rest.push([D[i], x, y]); rest.sort((a, b) => b[0] - a[0]); for (const [, x, y] of rest) if (!near(x, y, far)) add([x, y]); }; // เติมส่วนที่เส้นขนานเข้าไม่ถึง
    for (; ; rows--) { gap = half / rows; let step = gap; fill(step); if (rows === 1) for (let n = 0; n < 8 && out.length > max; n++) { step *= 1.08; fill(step); } if (out.length <= max || rows === 1) break; }
    let a = INF, b = -INF, e = INF, f = -INF; for (const [x, y] of out) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); f = Math.max(f, y); }
    const res = out.map(([x, y]) => [(x - (a + b) / 2) * k, (y - (e + f) / 2) * k]); res.gap = gap * k; res.half = (f - e) / 2 * k; res.wide = (b - a) * k; return res;
  }
  return { layout };
})();
