// ท้องฟ้า: โดรนแปรอักษร พลุ โคมลอย
// แสงเหนือพลิ้ว ๆ คำนวณบนภาพเล็กแล้วขยาย จึงเบาเครื่อง (ใช้กับฉากต้นไม้)
window.Aurora = (() => { const w = 96, h = 44, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), B = [[60, 255, 170], [70, 190, 255], [190, 110, 255]];
  return (g, W, H, t, a) => { im.data.fill(255); for (let x = 0; x < w; x++) { const u = x / w; for (let y = 0; y < h; y++) { let r = 0, gg = 0, b = 0; for (let k = 0; k < 3; k++) { const base = h * (.8 - k * .15 + .13 * Math.sin(u * (5 + k * 2) + t * (.22 + k * .07) + k * 2) + .05 * Math.sin(u * 17 - t * .5 + k)), d = base - y; if (d < -2) continue; const s = (d < 0 ? 1 + d / 2 : Math.exp(-d / (9 + k * 3))) * (.55 + .45 * Math.sin(u * 38 + Math.sin(t * .6 + k) * 3 + k * 5)) * (.5 + .5 * Math.sin(u * 4 - t * .3 + k * 2.1)); r += B[k][0] * s; gg += B[k][1] * s; b += B[k][2] * s; } const o = (y * w + x) * 4, e = Math.min(1, y / 6); im.data[o] = r * e; im.data[o + 1] = gg * e; im.data[o + 2] = b * e; } }
    q.putImageData(im, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); g.restore(); }; })();
window.Sky = (() => {
  const cv = document.getElementById('sky'), g = cv.getContext('2d'), R = Math.random, TAU = Math.PI * 2, N = 2400;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, HUES = ['#fff3df', '#ff8d78', '#ffd16b', '#8fe0ee', '#ffa9c4'];
  let W, H, dpr, back, raf = 0, last = 0, t = 0, mode = 'after', frames = [], fi = -1, ft = 0, done = null, bursts = [], lamps = [], nextB = 0, msg = '', dot = 9;
  const drones = Array.from({ length: N }, () => ({ x: 0, y: 0, a: 0, b: 0, d: 0, p: R() * TAU, r: 255, g: 220, l: 170, r0: 255, g0: 220, l0: 170, px: 0, py: 0, o: {} }));
  // จุดแสง: บวกพิกเซลลงบัฟเฟอร์เองแล้ววาดครั้งเดียวต่อเฟรม เร็วกว่า drawImage หลายร้อยครั้ง
  const RGB = HUES.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), kern = new Map();
  let layer, lg, img, px, px32, LW, LH, ld, alpha = 1, white = 200, body = 0;
  function kernel(n, fx, fy) { const id = n * 64 + fy * 8 + fx; let k = kern.get(id); if (!k) { const w = n + 1; k = new Float32Array(w * w * 2); const r = n / 2, cx = r + fx / 8, cy = r + fy / 8; // fx, fy = เศษพิกเซล 0..7
    for (let i = 0; i < w * w; i++) { const d = Math.hypot(i % w + .5 - cx, (i / w | 0) + .5 - cy) / r; k[i * 2] = Math.min(1, Math.max(0, 1.25 - d / .36)); k[i * 2 + 1] = Math.max(0, 1 - d) ** 2 * .6; } kern.set(id, k); } return k; }
  function spot(c, x, y, s) {
    const n = Math.max(3, Math.round(s * ld)), X8 = Math.round((x * ld - n / 2) * 8), Y8 = Math.round((y * ld - n / 2) * 8), x0 = X8 >> 3, y0 = Y8 >> 3, k = kernel(n, X8 & 7, Y8 & 7), w1 = n + 1, [r, gg, b] = c.length ? c : RGB[c];
    if (x0 > LW || y0 > LH || x0 < -w1 || y0 < -w1) return; if (y0 < d0) d0 = y0; if (y0 + w1 > d1) d1 = y0 + w1;
    for (let v = 0; v < w1; v++) { const Y = y0 + v; if (Y < 0 || Y >= LH) continue;
      for (let u = 0; u < w1; u++) { const X = x0 + u, i = (v * w1 + u) * 2, q = k[i + 1] * alpha; if (X < 0 || X >= LW || !q) continue; const h = k[i] * alpha, w = h * white, z = q + h * body, o = (Y * LW + X) * 4; px[o] += r * z + w; px[o + 1] += gg * z + w; px[o + 2] += b * z + w; } }
  }
  // โคมกระดาษ: แสงไฟจากก้นโคม ขอบมืด รอยพับกระดาษ
  const makeLamp = w => { const h = w * 1.25, s = document.createElement('canvas'); s.width = w; s.height = h; const q = s.getContext('2d'), P = new Path2D(); P.moveTo(w * .2, h * .95); P.bezierCurveTo(w * .1, h * .72, 0, h * .52, w * .02, h * .32); P.bezierCurveTo(w * .05, h * .06, w * .3, 0, w * .5, 0); P.bezierCurveTo(w * .7, 0, w * .95, h * .06, w * .98, h * .32); P.bezierCurveTo(w, h * .52, w * .9, h * .72, w * .8, h * .95); P.closePath();
    let l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#b8321f'); l.addColorStop(.35, '#ee6a2c'); l.addColorStop(.75, '#ffa844'); l.addColorStop(1, '#ffd775'); q.fillStyle = l; q.fill(P); q.save(); q.clip(P);
    l = q.createRadialGradient(w / 2, h * .86, 0, w / 2, h * .8, w * .8); l.addColorStop(0, '#fffbd8'); l.addColorStop(.3, '#ffe58ecc'); l.addColorStop(1, '#ffb84a00'); q.fillStyle = l; q.fillRect(0, 0, w, h);
    l = q.createLinearGradient(0, 0, w, 0); l.addColorStop(0, '#7a160e99'); l.addColorStop(.28, '#7a160e00'); l.addColorStop(.72, '#7a160e00'); l.addColorStop(1, '#7a160ea6'); q.fillStyle = l; q.fillRect(0, 0, w, h);
    q.lineWidth = w * .006; for (const k of [-.36, -.13, .13, .36]) { q.strokeStyle = '#8c241655'; q.beginPath(); q.moveTo(w / 2, 0); q.bezierCurveTo(w * (.5 + k * 1.3), h * .1, w * (.5 + k * 1.35), h * .55, w * (.5 + k * .8), h * .95); q.stroke(); q.strokeStyle = '#fff2c033'; q.translate(w * .008, 0); q.stroke(); q.translate(-w * .008, 0); }
    let n = 5; const r = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { q.strokeStyle = i % 2 ? '#fff6d012' : '#7a160e14'; q.beginPath(); const x = r() * w, y = r() * h; q.moveTo(x, y); q.lineTo(x + (r() - .5) * w * .5, y + (r() - .5) * h * .25); q.stroke(); } q.restore();
    q.fillStyle = '#6d2413'; q.beginPath(); q.ellipse(w / 2, h * .95, w * .302, h * .034, 0, 0, TAU); q.fill(); q.fillStyle = '#ffe9a0'; q.beginPath(); q.ellipse(w / 2, h * .95, w * .27, h * .021, 0, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.ellipse(w / 2, h * .945, w * .08, h * .018, 0, 0, TAU); q.fill(); return s; };
  const lampImg = makeLamp(160), lampBig = makeLamp(760), halo = (() => { const s = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), l = q.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, '#ffb95088'); l.addColorStop(.35, '#ff8c3a3a'); l.addColorStop(1, '#ff7a3000'); q.fillStyle = l; q.fillRect(0, 0, 128, 128); return s; })();

  // ปรับความละเอียดเองเมื่อเครื่องวาดไม่ทัน: 0 = เต็ม, 1 = กลาง, 2 = เบา
  let qual = 0, slow = 16, seen = 0, d0 = 0, d1 = 0, p0 = 0, p1 = 0; const DPR = () => Math.min(devicePixelRatio || 1, [2, 1.5, 1][qual]);
  function pace(ms) { if (ms > 250 || mode === 'ascii') return; slow += (ms - slow) * .06; if (++seen > 40 && slow > 25 && qual < 2) { qual++; seen = 0; slow = 16; size(); } }
  function size() {
    dpr = DPR(); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ld = Math.min(dpr, Math.sqrt([2e6, 1.1e6, .7e6][qual] / (W * H))); LW = Math.round(W * ld); LH = Math.round(H * ld); layer = document.createElement('canvas'); layer.width = LW; layer.height = LH; lg = layer.getContext('2d'); img = lg.createImageData(LW, LH); px = img.data; px32 = new Uint32Array(px.buffer); px32.fill(0xff000000); d0 = d1 = p0 = p1 = 0; [b1, b2] = [4, 14].map(k => { const c = document.createElement('canvas'); c.width = Math.ceil(LW / k); c.height = Math.ceil(LH / k); c.q = c.getContext('2d'); c.q.imageSmoothingQuality = 'medium'; return c; });
    back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const b = back.getContext('2d'); b.scale(dpr, dpr); const hz = H * .8;
    let l = b.createLinearGradient(0, 0, 0, hz); for (const [k, c] of [[0, '#040817'], [.38, '#0d1d42'], [.66, '#2d2f63'], [.84, '#7c4a74'], [.95, '#db7b6c'], [1, '#ffb27a']]) l.addColorStop(k, c); b.fillStyle = l; b.fillRect(0, 0, W, hz);
    let n = 9; const r = () => (n = n * 16807 % 2147483647) / 2147483647, U = Math.min(H, W * 1.7) / 760, blob = (x, y, q, c) => { const m = b.createRadialGradient(x, y, 0, x, y, q); m.addColorStop(0, c); m.addColorStop(1, c.slice(0, 7) + '00'); b.fillStyle = m; b.fillRect(x - q, y - q, q * 2, q * 2); };
    // ทางช้างเผือก
    b.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const k = i / 15; blob(W * (k * 1.1 - .05) + (r() - .5) * 40, H * (.46 - k * .42) + (r() - .5) * 40, Math.max(W, H) * (.09 + r() * .08), ['#6f7fd01c', '#9a6fc41a', '#4fa3c418'][i % 3]); }
    for (let i = 0; i < 620; i++) { const band = i < 380, k = r(), x = W * (band ? k * 1.1 - .05 : r()), y = band ? H * (.46 - k * .42) + (r() + r() + r() - 1.5) * H * .13 : r() * H * .55, s = r() ** 5 * 1.7 + .5; b.globalAlpha = (.15 + r() * .6) * (1 - Math.max(0, y) / (H * .72)); b.fillStyle = ['#ffffff', '#cfe0ff', '#ffe9c9'][i % 3]; b.fillRect(x, y, s, s); } b.globalAlpha = 1;
    const mx = W * .13 + 12, my = H * .16, mr = 17 * U + 5; blob(mx, my, mr * 7, '#cfdcff30'); b.globalCompositeOperation = 'source-over'; l = b.createRadialGradient(mx - mr * .3, my - mr * .3, 0, mx, my, mr); l.addColorStop(0, '#fffdf2'); l.addColorStop(1, '#d6d8dc'); b.fillStyle = l; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill(); b.fillStyle = '#b9bcc455'; for (const [x, y, q] of [[-.3, -.1, .24], [.25, .3, .18], [.2, -.4, .13], [-.15, .5, .12]]) { b.beginPath(); b.arc(mx + x * mr, my + y * mr, q * mr, 0, TAU); b.fill(); }
    // ตึก 3 ชั้นความลึก
    for (const [top, foot, tall, w, lit] of [['#4b3f6b', '#a8657a', .21, 34, .12], ['#1d2347', '#5a3f62', .17, 38, .34], ['#0a1230', '#1b2146', .1, 34, .42]]) { for (let x = -8; x < W;) { const bw = w * U * (.65 + r() * .8), bh = H * tall * (.3 + r() ** 1.6 * .8), y = hz - bh, kind = r(); l = b.createLinearGradient(0, y, 0, hz); l.addColorStop(0, top); l.addColorStop(1, foot); b.fillStyle = l; b.beginPath(); b.moveTo(x, hz);
        if (kind < .2) { b.lineTo(x, y + bw * .4); b.lineTo(x + bw, y); } else if (kind < .4) { b.lineTo(x, y + bw * .5); b.lineTo(x + bw * .2, y + bw * .5); b.lineTo(x + bw * .2, y); b.lineTo(x + bw * .8, y); b.lineTo(x + bw * .8, y + bw * .5); b.lineTo(x + bw, y + bw * .5); } else if (kind < .52) { b.lineTo(x, y + bw * .5); b.quadraticCurveTo(x + bw / 2, y - bw * .3, x + bw, y + bw * .5); } else { b.lineTo(x, y); b.lineTo(x + bw, y); } b.lineTo(x + bw, hz); b.fill();
        if (kind > .75 && bh > H * tall * .6) { b.fillRect(x + bw / 2 - .7, y - 20 * U, 1.4, 21 * U); b.fillStyle = '#ff5a5a'; b.fillRect(x + bw / 2 - 1.2, y - 21 * U, 2.4, 2.4); }
        const gx = 5.2 * U + 1, gy = 6 * U + 1.5, ww = 2.1 * U + .6, wh = 2.6 * U + .8; for (let v = y + bw * .55 + 3; v < hz - 4; v += gy) { const row = r() < .13; for (let u = x + 3; u < x + bw - 3; u += gx) if (r() < (row ? .92 : lit)) { b.globalAlpha = .4 + r() * .6; b.fillStyle = r() < .72 ? '#ffd48a' : r() < .5 ? '#bfe3ff' : '#ffb0a0'; b.fillRect(u, v, ww, wh); } } b.globalAlpha = 1; x += bw + (r() < .2 ? 5 * U : .5); }
      l = b.createLinearGradient(0, hz - H * .09, 0, hz); l.addColorStop(0, '#ff9d7a00'); l.addColorStop(1, '#ff9d7a26'); b.fillStyle = l; b.fillRect(0, hz - H * .09, W, H * .09); }
    // สะพานแขวนสายสีทอง
    const bx = W * .8, bt = hz - 150 * U, dk = hz - 13 * U, x0 = W * .8 - 190 * U; b.globalCompositeOperation = 'lighter'; blob(bx, hz - 70 * U, 120 * U, '#ffb84a2e'); b.globalCompositeOperation = 'source-over'; b.lineWidth = .8; for (let i = 1; i < 19; i++) { b.strokeStyle = `rgba(255,205,110,${.75 - i * .018})`; b.beginPath(); b.moveTo(bx - i * 10 * U, dk); b.lineTo(bx, bt + 14 * U + i * 2.1 * U); b.lineTo(bx + i * 10 * U, dk); b.stroke(); }
    b.fillStyle = '#ffe2a0'; b.beginPath(); b.moveTo(bx - 1.6 * U, bt); b.lineTo(bx + 1.6 * U, bt); b.lineTo(bx + 3 * U, bt + 62 * U); b.lineTo(bx + 13 * U, hz); b.lineTo(bx + 8 * U, hz); b.lineTo(bx, bt + 74 * U); b.lineTo(bx - 8 * U, hz); b.lineTo(bx - 13 * U, hz); b.lineTo(bx - 3 * U, bt + 62 * U); b.fill(); b.fillStyle = '#1a1c3a'; b.fillRect(x0, dk, W - x0, 4 * U); b.fillStyle = '#ffe7b0'; for (let x = x0; x < W; x += 9 * U) b.fillRect(x, dk - 1.5, 2, 2);
    // พระปรางค์ริมน้ำ
    const prang = (x, h, w) => { const pf = [[.5, 0], [.5, .05], [.42, .055], [.42, .13], [.34, .14], [.34, .23], [.27, .24], [.26, .34], [.2, .35], [.17, .47], [.145, .48], [.15, .6], [.13, .74], [.075, .85], [.02, .9], [.012, 1]]; l = b.createLinearGradient(0, hz - h, 0, hz); l.addColorStop(0, '#d99a4a'); l.addColorStop(.5, '#ffd07a'); l.addColorStop(1, '#fff0c0'); b.fillStyle = l; b.beginPath(); pf.forEach(([a, k]) => b.lineTo(x - a * w, hz - k * h)); [...pf].reverse().forEach(([a, k]) => b.lineTo(x + a * w, hz - k * h)); b.fill();
      b.strokeStyle = '#8a4a2a88'; b.lineWidth = Math.max(.6, h * .006); for (let k = .03; k < .84; k += .035) { const i = pf.findIndex(p => p[1] >= k), a = pf[Math.max(1, i)][0]; b.beginPath(); b.moveTo(x - a * w, hz - k * h); b.lineTo(x + a * w, hz - k * h); b.stroke(); } l = b.createLinearGradient(x, 0, x + w * .4, 0); l.addColorStop(0, '#5a241800'); l.addColorStop(1, '#5a2418a0'); b.fillStyle = l; b.beginPath(); pf.forEach(([a, k]) => b.lineTo(x + a * w, hz - k * h)); b.lineTo(x, hz - h); b.lineTo(x, hz); b.fill(); };
    const px0 = W * .27; b.globalCompositeOperation = 'lighter'; blob(px0, hz - 45 * U, 130 * U, '#ffb04a48'); b.globalCompositeOperation = 'source-over'; for (const m of [-1, 1]) { prang(px0 + m * 48 * U, 62 * U, 26 * U); } prang(px0, 132 * U, 66 * U);
    b.fillStyle = '#0a1024'; b.fillRect(0, hz - 2.5, W, 4); b.fillStyle = '#ffdf9a'; for (let x = 4; x < W; x += 13 * U + 2) b.fillRect(x, hz - 4, 1.8, 1.8); // ริมเขื่อน
    l = b.createLinearGradient(0, hz, 0, H); l.addColorStop(0, '#5a3d5c'); l.addColorStop(.3, '#1a2347'); l.addColorStop(1, '#050a1c'); b.fillStyle = l; b.fillRect(0, hz + 1, W, H - hz);
    mir = document.createElement('canvas'); mir.width = Math.ceil(W * .6); mir.height = Math.ceil(hz * .6); mg = mir.getContext('2d');
    twk = Array.from({ length: 46 }, () => [r() * W, r() * H * .5, r() * TAU, .8 + r() * 1.3]); lines = Array.from({ length: 60 }, () => [r(), r() ** 1.5, r() * TAU, 8 + r() * 30]);
  }
  let b1, b2, mir, mg, twk = [], lines = [], shoot = null, nextS = 3, party = [];
  function skyLife() { // ดาวกะพริบ ดาวตก
    for (const [x, y, p, s] of twk) { const a = Math.max(0, Math.sin(t * 1.7 + p)); g.globalAlpha = a; g.fillStyle = '#fff'; g.fillRect(x - s / 2, y - s / 2, s, s); if (a > .8) { g.globalAlpha = (a - .8) * 3; g.fillRect(x - s * 2.4, y - .3, s * 4.8, .6); g.fillRect(x - .3, y - s * 2.4, .6, s * 4.8); } }
    if (t > nextS) { shoot = { x: W * (.2 + R() * .7), y: H * R() * .2, b: t, d: R() < .5 ? -1 : 1 }; nextS = t + 4 + R() * 6; }
    if (shoot) { const a = (t - shoot.b) / .9; if (a >= 1) shoot = null; else { const L = Math.max(W, H) * .4, x = shoot.x + shoot.d * L * a, y = shoot.y + L * .42 * a, l = g.createLinearGradient(x, y, x - shoot.d * 110, y - 46); l.addColorStop(0, '#fff'); l.addColorStop(1, '#fff0'); g.globalAlpha = Math.sin(a * Math.PI); g.strokeStyle = l; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - shoot.d * 110, y - 46); g.stroke(); } } g.globalAlpha = 1;
  }
  function mirror() { // เงาในน้ำจริง: สะท้อนทุกอย่างที่อยู่บนฟ้า ณ ตอนนั้น
    const hz = H * .8, D = H - hz, st = Math.max(4, D / 42), k = mir.height; mg.drawImage(cv, 0, 0, cv.width, Math.round(hz * dpr), 0, 0, mir.width, k);
    for (let y = 0; y < D; y += st) { const d = y / D, sh = st / D * k, off = Math.sin(y * .3 - t * 2.4) * (1 + d * 7) + Math.sin(y * .09 + t * .9) * 5 * d; g.globalAlpha = .72 - d * .4; g.drawImage(mir, 0, Math.max(0, k * (1 - d) - sh), mir.width, sh, off - 12, hz + 1 + y, W + 24, st + .6); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffd9a8'; for (const [x, y, p, w] of lines) { const a = Math.sin(t * 1.5 + p); if (a > 0) { g.globalAlpha = a * .32 * (1 - y * .5); g.fillRect(((x * W + t * 5) % (W + 40)) - 20, hz + 4 + y * D * .95, w * (.6 + y), 1 + y); } } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  function drawParty() { // กระดาษทองโปรยตอนการ์ดเปิด
    for (const c of party) { const a = t - c.b; if (a < 0) continue; const y = -20 + a * c.v * H, x = c.x * W + Math.sin(a * c.w + c.p) * 26; if (y > H + 20) { c.b = t; c.x = R(); continue; } g.save(); g.translate(x, y); g.rotate(a * c.w + c.p); g.scale(1, Math.cos(a * c.w * 2.3 + c.p)); g.fillStyle = c.c; g.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2); g.restore(); }
  }
  function drawLamps(a) {
    for (const l of lamps) { const y = l.y - a * l.v * H, s = l.s, x = l.x * W + Math.sin(t * .5 + l.p) * 14; if (y < -s * 2 || y > H + s) continue; g.globalAlpha = l.o * (.88 + .12 * Math.sin(t * 7 + l.p * 5)); g.globalCompositeOperation = 'lighter'; g.drawImage(halo, x - s * 1.5, y - s * .8, s * 3, s * 3); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(x, y + s / 2); g.rotate(Math.sin(t * .7 + l.p) * .07); g.drawImage(lampImg, -s * .4, -s / 2, s * .8, s); g.restore(); }
    g.globalAlpha = 1; const s = Math.min(W * .95, H * .56), e = Math.min(1, a / 4), k = 1 - (1 - e) ** 3, x = W / 2 + Math.sin(t * .7) * 8, y = H + s * .1 - k * (H * .56 + s * .6) - Math.max(0, a - 7.5) ** 2 * 60;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85 + .15 * Math.sin(t * 6); g.drawImage(halo, x - s * 1.25, y - s * .55, s * 2.5, s * 2.5); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(x, y + s / 2); g.rotate(Math.sin(t * .8) * .025); g.drawImage(lampBig, -s * .4, -s / 2, s * .8, s); g.fillStyle = '#5b1509'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#fff0b8'; g.shadowBlur = 14;
    const ls = split(msg).flat(); g.font = `600 ${Math.min(s * .1, s * .62 / ls.length / 1.4)}px Kanit,"Leelawadee UI",sans-serif`; const fs = parseFloat(g.font.match(/([\d.]+)px/)[1]); ls.forEach((x, i) => g.fillText(x, 0, (i - (ls.length - 1) / 2) * fs * 1.4, s * .6)); g.restore();
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const u = (t * .22 + i * .137) % 1; g.globalAlpha = (1 - u) * .9; g.fillStyle = '#ffc56a'; g.beginPath(); g.arc(x + Math.sin(i * 7.3 + t * 1.4) * s * (.1 + u * .5), y + s * .95 - u * s * .9 + 20, 1.5 + i % 3 * .6, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; // สะเก็ดไฟ
  }
  // ---------- สีของตัวอักษร ----------
  const WHEEL = Array.from({ length: 360 }, (_, h) => [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return 255 * (.6 - .4 * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }));
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], WHITE = [255, 250, 235];
  const DUO = { gold: [[255, 138, 18], [255, 205, 60]], pink: [[255, 45, 110], [255, 130, 175]], ice: [[30, 120, 255], [90, 225, 255]] };
  const FEST = [[[255, 25, 55], [255, 110, 35], [255, 214, 85]], [[255, 45, 130], [255, 120, 185], [175, 85, 255]], [[45, 130, 255], [70, 230, 255], [185, 255, 225]]], GOLD = [255, 190, 70]; // ปีใหม่: แดงทอง ชมพูม่วง ฟ้า สลับทีละฉาก
  let show = { colour: 'rainbow' };
  function tint(nx, ny) { // nx, ny = 0..1 ในกรอบข้อความ มีแสงวาบกวาดผ่านเป็นระยะ
    const d = DUO[show.colour], F = show.colour === 'newyear' && FEST[frames[fi]?.pal ?? 0], w = F && 1 + Math.sin(nx * 4.2 + ny * 1.6 - t * 1.1), c = F ? w < 1 ? mix(F[0], F[1], w) : mix(F[1], F[2], w - 1) : d ? mix(d[0], d[1], .5 + .5 * Math.sin(nx * 5 + ny * 2 - t * 1.6)) : WHEEL[((nx * 290 + ny * 40 - t * 45) % 360 + 360) % 360 | 0];
    const s = Math.abs(nx + ny * .25 - (t * .55 % 2.2 - .4)); return s < .09 ? mix(c, WHITE, 1 - s / .09) : c;
  }
  // ---------- รูปทรงสามมิติ (หน่วย -1..1, y ขึ้นบน, z เข้าหาคนดู) ----------
  const C = { br: [205, 98, 28], cr: [255, 214, 150], pk: [255, 80, 125], rd: [255, 25, 45], wh: [205, 222, 255], gd: [255, 170, 30], cy: [70, 235, 255] };
  const two = (f) => [f(-1), f(1)];
  const MODEL = {
    bear: [[0, -.42, 0, .42, .46, .36, C.br], [0, -.42, .14, .28, .34, .27, C.cr], [0, .3, 0, .42, .38, .36, C.br], ...two(m => [m * .33, .64, 0, .15, .15, .1, C.br]), ...two(m => [m * .33, .64, .06, .09, .09, .07, C.pk]), [0, .19, .3, .17, .13, .12, C.cr], [0, .25, .41, .075, .055, .05, C.rd], ...two(m => [m * .17, .4, .33, .055, .075, .06, C.cy]), [0, -.03, 0, .37, .09, .35, C.rd], [-.47, -.3, .08, .13, .25, .13, C.br], [.52, .02, .08, .12, .27, .12, C.br, 'wave'], ...two(m => [m * .26, -.86, .16, .17, .14, .22, C.br]), ...two(m => [m * .26, -.86, .32, .09, .08, .08, C.pk])],
    goat: [[-.1, 0, 0, .52, .32, .28, C.wh], [.36, .3, 0, .16, .26, .15, C.wh], [.55, .52, 0, .22, .16, .15, C.wh], [.74, .46, 0, .09, .08, .1, C.pk], ...two(m => [.38, .56, m * .17, .13, .05, .05, C.pk]), ...two(m => [.44, .78, m * .08, .045, .18, .045, C.gd]), [.66, .28, 0, .04, .11, .04, C.gd], ...two(m => [.6, .57, m * .13, .055, .06, .045, C.cy]), [.35, .2, 0, .2, .06, .19, C.rd], [-.65, .16, 0, .11, .07, .07, C.wh], ...[[-.44, 1], [.2, 0]].flatMap(([x, k]) => two(m => [x, -.5, m * .14, .075, .3, .075, C.wh, (m > 0) === !!k ? 'legA' : 'legB'])), ...[[-.44, 1], [.2, 0]].flatMap(([x, k]) => two(m => [x, -.8, m * .14, .085, .055, .085, C.gd, (m > 0) === !!k ? 'legA' : 'legB']))]
  };
  function solid(list, total) { // โรยจุดบนผิวทรงรีทุกชิ้น ตัดจุดที่จมอยู่ในชิ้นอื่น
    const area = list.map(e => (e[3] * e[4] + e[4] * e[5] + e[3] * e[5]) / 3), sum = area.reduce((a, b) => a + b), out = [];
    list.forEach((e, i) => { const n = Math.max(e[6] === C.cy || e[6] === C.rd ? 46 : 22, total * area[i] / sum | 0); for (let k = 0; k < n; k++) { const y = 1 - 2 * (k + .5) / n, r = Math.sqrt(1 - y * y), a = k * 2.39996, X = Math.cos(a) * r, Z = Math.sin(a) * r, x = e[0] + X * e[3], Y = e[1] + y * e[4], z = e[2] + Z * e[5];
      if (list.some((f, j) => j !== i && ((x - f[0]) / f[3]) ** 2 + ((Y - f[1]) / f[4]) ** 2 + ((z - f[2]) / f[5]) ** 2 < .96)) continue; out.push({ x, y: Y, z, nx: X, nz: Z, c: e[6], g: e[7] }); } }); return out;
  }
  const outline = (n, r, ri) => Array.from({ length: n }, (_, i) => { const u = i / n * 10, a = u | 0, f = u - a, P = k => { const q = k % 2 ? ri : r, w = k / 10 * TAU; return [Math.sin(w) * q, Math.cos(w) * q]; }, p = P(a), q = P(a + 1); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; });
  // รูปถ่ายเป็นโดรน: ย่อรูปเหลือ 48 x 48 จุด แล้วเร่งแสงให้เห็นหน้าชัดบนฟ้ามืด
  let portrait = null, pjob = 0;
  async function photo(src, face) { const id = ++pjob; if (!src) { portrait = fine = null; return; } const im = new Image(); im.src = src; try { await im.decode(); } catch { return; } if (id !== pjob) return;
    const [sx, sy, s] = crop(im, face), sq = v => Math.abs(v) ** 4, out = [];
    const read = n => { // สีของแต่ละช่อง เร่งแสงเงาเฉพาะจุดให้ตาจมูกปากชัด
      const px = m => { const c = document.createElement('canvas'); c.width = c.height = m; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; return [c, q]; }, [c, q] = px(n), [c2, q2] = px(10), [, q3] = px(n); q.drawImage(im, sx, sy, s, s, 0, 0, n, n); q2.drawImage(c, 0, 0, 10, 10); q3.drawImage(c2, 0, 0, n, n);
      const d = q.getImageData(0, 0, n, n).data, b = q3.getImageData(0, 0, n, n).data, lum = (d, i) => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, L = [], res = []; for (let i = 0; i < d.length; i += 4) { const l = lum(d, i); L.push(l + (l - lum(b, i)) * .55); } const o = [...L].sort((a, b) => a - b), lo = o[o.length * .02 | 0], hi = Math.max(lo + 40, o[o.length * .985 | 0]);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, v = (j + .5) / n * 2 - 1; if (sq(u) + sq(v) > 1) continue; const k = j * n + i, l = Math.min(1, Math.max(0, (L[k] - lo) / (hi - lo))) ** 1.1, l0 = lum(d, k * 4); res.push([u, v, i, j, [0, 1, 2].map(e => Math.min(255, Math.max(4, 245 * l * (1 + (d[k * 4 + e] - l0) / (l0 + 25) * 1.2))))]); } return res; };
    for (const [u, v, , , c] of read(48)) out.push({ x: u * .93, y: -v * .93, z: 0, g: 'photo', c });
    for (let i = 0; i < 230; i++) { const a = i / 230 * TAU, r = 1.03 / (sq(Math.cos(a)) + sq(Math.sin(a))) ** .25; out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0, c: C.gd }); }
    const big = 104, u = 6, h = document.createElement('canvas'); h.width = h.height = big * u; const q = h.getContext('2d'); for (const [, , i, j, c] of read(big)) { q.fillStyle = `rgb(${c.map(Math.round)})`; q.beginPath(); q.arc((i + .5) * u, (j + .5) * u, u * .46, 0, TAU); q.fill(); } fine = h; portrait = out; }
  let fine = null, pv = 0, pbox = null; // ภาพละเอียดที่ค่อย ๆ ขึ้นหลังโดรนเข้าที่
  function drawPortrait(front) {
    if (!front) { const f = mode === 'drone' ? frames[fi] : null, on = f?.shape === 'photo' && fine && t - ft > ARR + f.end + .15; if (on) pbox = [Math.min(W * .43, H * .29), f.cy, Math.cos(Math.sin((t - ft) * 1.1 - 2.4) * .12)]; pv += ((on ? 1 : 0) - pv) * Math.min(1, DT * (on ? 2.2 : 6)); if (mode !== 'drone') pv = 0; }
    if (pv < .01 || !pbox) return; const [k, cy, c] = pbox; g.save(); g.translate(W / 2, cy); g.scale(k * c, k); g.globalAlpha = pv;
    if (front) { g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high'; g.drawImage(fine, -.93, -.93, 1.86, 1.86); } else { g.globalAlpha = pv * .88; g.fillStyle = '#030814'; g.beginPath(); for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, r = 1 / (Math.cos(a) ** 4 + Math.sin(a) ** 4) ** .25; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); } g.restore();
  }
  function crop(im, f) { const s = Math.min(im.naturalWidth, im.naturalHeight) / (f?.z || 1), at = (v, m) => Math.min(m - s, Math.max(0, v * m - s / 2)); return [at(f?.x ?? .5, im.naturalWidth), at(f?.y ?? .42, im.naturalHeight), s]; }
  const SHAPES = {
    photo: () => portrait || SHAPES.heart(),
    bear: () => solid(MODEL.bear, 2500).filter(p => p.nz > -.62), goat: () => solid(MODEL.goat, 2500).filter(p => p.nz > -.62),
    gift: () => { // กล่องของขวัญหน้ายิ้ม ผูกโบทอง มีหัวใจลอย
      const out = [], A = [255, 60, 135], B = [255, 125, 180], L = [255, 40, 95], Q = .052, eye = [[-.2, -.24], [.2, -.24]], face = (x, y) => eye.some(e => Math.hypot(x - e[0], y - e[1]) < .15) || Math.hypot(x, (y + .4) * 1.3) < .15 || [-.37, .37].some(m => Math.hypot(x - m, (y + .4) * 1.3) < .12);
      const wall = (w, d, y0, y1, c, g, cut) => { const r = Math.round((y1 - y0) / Q); for (let j = 0; j <= r; j++) { const y = y0 + (y1 - y0) * j / r, n = Math.round(2 * w / Q), m = Math.round(2 * d / Q), e = c(y); for (let i = 0; i <= n; i++) { const x = -w + 2 * w * i / n; if (!cut?.(x, y)) out.push({ x, y, z: d, nx: 0, nz: 1, c: e, g }); } for (const s of [-1, 1]) for (let i = 1; i <= m; i++) out.push({ x: s * w, y, z: d - 2 * d * i / m, nx: s, nz: 0, c: e, g }); } };
      wall(.56, .42, -.84, .06, y => mix(A, B, (y + .84) / .9), undefined, face); wall(.64, .5, .13, .33, () => L, 'lid');
      const dab = (x, y, c, g) => out.push({ x, y, z: .43, nx: 0, nz: 1, c, g });
      for (const [x, y] of eye) for (const [r, n] of [[.085, 15], [.045, 8], [0, 1]]) for (let i = 0; i < n; i++) dab(x + Math.cos(i / n * TAU) * r * .85, y + Math.sin(i / n * TAU) * r * 1.15, [255, 255, 255], 'blink');
      for (let i = 0; i < 15; i++) { const a = Math.PI * (1.12 + .76 * i / 14); dab(Math.cos(a) * .11, -.36 + Math.sin(a) * .09, [255, 255, 255]); }
      for (const m of [-.37, .37]) for (const [r, n] of [[.06, 10], [.02, 4]]) for (let i = 0; i < n; i++) dab(m + Math.cos(i / n * TAU) * r * 1.2, -.4 + Math.sin(i / n * TAU) * r * .8, C.rd);
      for (const m of [-1, 1]) { for (const s of [1, .72, .42]) for (let i = 0, n = 62 * s | 0; i < n; i++) { const a = i / n * TAU, u = (1 - Math.cos(a)) / 2, v = Math.sin(a) * Math.sin(u * 2.6) * .2 * s; out.push({ x: m * (.05 + u * .42 * s), y: .47 + u * .13 * s + v, z: .06 * Math.sin(a), c: C.gd, g: 'lid' }); } }
      for (const [r, n] of [[.075, 14], [.035, 7]]) for (let i = 0; i < n; i++) out.push({ x: Math.cos(i / n * TAU) * r, y: .45 + Math.sin(i / n * TAU) * r, z: .09, c: [255, 235, 150], g: 'lid' });
      for (const [hx, hy, s] of [[-.8, .5, .13], [.8, .62, .16], [.02, .92, .12]]) for (const q of [1, .62, .25]) for (let i = 0, n = 40 * q | 0; i < n; i++) { const a = i / n * TAU; out.push({ x: hx + 16 * Math.sin(a) ** 3 / 16 * s * q, y: hy + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * s * q, z: .1, c: [255, 60, 120], g: 'float' }); }
      return out; },
    heart: () => { const out = []; for (let j = 0; j < 17; j++) { const f = (j - 8) / 8.7 * Math.PI / 2, z = Math.sin(f), s = Math.cos(f), n = 8 + 118 * s | 0; for (let i = 0; i < n; i++) { const a = (i + j % 2 / 2) / n * TAU, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); out.push({ x: x / 17 * s, y: (y + 2) / 17 * s, z: z * .42, nx: x / 16 * s, nz: z, c: mix([255, 20, 60], [255, 95, 150], .5 + y / 34), g: 'beat' }); } } return out; },
    cupid: () => { // หัวใจสองดวงคล้องกัน มีศรทองปักทะลุ (ท่าสองมือ)
      const out = [], dot = (x, y, z, c, g) => out.push({ x, y, z, c, g });
      for (const [m, A, B] of [[-1, [255, 25, 80], [255, 120, 165]], [1, [125, 70, 255], [90, 215, 255]]]) for (const [s, n] of [[1, 190], [.91, 174], [.82, 156], [.73, 140]]) for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.sin(a) ** 3 * .54 * s, y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2) / 16 * .54 * s, w = m * -.2; dot(m * .35 + x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w) + m * .08, m * x * .35, mix(A, B, .5 + y), m < 0 ? 'beatL' : 'beatR'); }
      const w = .36, on = (u, v, z = 0) => dot(u * Math.cos(w) - v * Math.sin(w), u * Math.sin(w) + v * Math.cos(w), z, C.gd, 'arrow');
      for (let i = 0; i < 90; i++) for (const v of [-.012, .012]) on(-.92 + i / 89 * 1.76, v, .12);
      for (let i = 0; i < 12; i++) for (let j = 0; j <= i; j++) on(1 - i * .02, (j - i / 2) * .024, .12);
      for (let k = 0; k < 5; k++) for (const m of [-1, 1]) for (let i = 1; i < 9; i++) on(-.7 - k * .05 - i * .012, m * i * .017, .12);
      return out; },
    butterfly: () => { const out = []; for (const k of [1, .84, .67, .5, .33]) { const n = 420 * k | 0; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = (Math.exp(Math.sin(a)) - 2 * Math.cos(4 * a) + Math.sin((2 * a - Math.PI) / 24) ** 5) / 4.1 * k, x = Math.cos(a) * r, y = Math.sin(a) * r; if (Math.hypot(x, y) < .17 + (1 - k) * .12) continue; out.push({ x, y, z: 0, c: k === 1 ? [120, 235, 255] : mix([255, 70, 190], [110, 90, 255], (k - .33) * 1.7), g: 'wing' }); } }
      for (let i = 0; i < 70; i++) out.push({ x: Math.sin(i * 2.4) * .025, y: .34 - i / 70 * .75, z: Math.cos(i * 2.4) * .025, c: C.gd }); for (const m of [-1, 1]) for (let i = 0; i < 26; i++) { const u = i / 25; out.push({ x: m * (.02 + u * u * .26), y: .34 + u * .36, z: 0, c: C.gd }); } return out; },
    star: () => { const out = []; for (const [k, z] of [[1, 0], [.86, .1], [.68, .17], [.48, .23], [.27, .27], [.1, .29]]) for (const m of z ? [-1, 1] : [0]) for (const [x, y] of outline(150 * k + 10 | 0, k, k * .46)) out.push({ x, y, z: z * m, c: mix(C.gd, WHITE, 1 - k), g: 'glint' }); return out; },
    tree: () => { const out = [], rad = h => (1 - h) * .5 + .17 * (1 - h * 4 % 1) * (1 - h * .7); for (let i = 0; i < 1000; i++) { const h = 1 - Math.sqrt((i + .5) / 1000), a = i * 2.39996, r = rad(h); out.push({ x: Math.cos(a) * r, y: -.72 + h * 1.5, z: Math.sin(a) * r, nx: Math.cos(a), nz: Math.sin(a), c: mix([20, 150, 70], [90, 235, 120], R()) }); }
      for (let i = 0; i < 210; i++) { const h = i / 210 * .93, a = h * TAU * 4.2, r = rad(h) + .03; out.push({ x: Math.cos(a) * r, y: -.72 + h * 1.5, z: Math.sin(a) * r, nx: Math.cos(a), nz: Math.sin(a), c: C.gd, g: 'glint' }); }
      for (let i = 0; i < 26; i++) { const h = (i + .5) / 30, a = i * 2.39996 + 1, r = rad(h) + .05; for (let k = 0; k < 7; k++) { const b = k / 6 * TAU, q = k ? .035 : 0; out.push({ x: Math.cos(a) * r + Math.cos(b) * q, y: -.72 + h * 1.5 + Math.sin(b) * q, z: Math.sin(a) * r, nx: Math.cos(a), nz: Math.sin(a), c: WHEEL[i * 77 % 360], g: 'glint' }); } }
      for (const k of [1, .55, .2]) for (const [x, y] of outline(42 * k + 6 | 0, .17 * k, .075 * k)) out.push({ x, y: y + .9, z: 0, c: [255, 232, 130] }); for (let i = 0; i < 60; i++) { const a = i * 2.39996; out.push({ x: Math.cos(a) * .09, y: -.74 - i / 60 * .18, z: Math.sin(a) * .09, nx: Math.cos(a), nz: Math.sin(a), c: [190, 105, 50] }); } return out; }
  };
  const year = () => { const d = new Date(); return d.getFullYear() + (d.getMonth() > 5 ? 1 : 0) + 543 + ''; };
  // ---------- ข้อความเป็นจุด ----------
  const FONT = s => `600 ${s}px Kanit,"Leelawadee UI",Thonburi,sans-serif`;
  function points(spec, max = 2100) { // คืนตำแหน่งบนจอ กึ่งกลางอยู่ที่ (W/2, H*.36)
    const q = lg; q.font = FONT(100); const s = Math.min(100 * Math.min(W * .9, 1040) / Math.max(...spec.map(x => q.measureText(x).width)), H * (spec.length > 2 ? .125 : spec.length > 1 ? .17 : .27)), P = Letters.layout(spec, s, max, FONT);
    const out = P.map(([x, y]) => [x + W / 2, y + H * .36]); out.half = P.half; out.wide = P.wide; out.dot = Math.min(15, Math.max(5, P.gap * 1.75)); return out;
  }
  function split(s) { // ตัดข้อความยาวเป็นหลายภาพ ภาพละไม่เกิน 2 บรรทัด
    const len = x => x.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '').length, MAX = 13, ls = [];
    for (const part of s.trim().split(/\s+/)) { // ตัดตรงเว้นวรรคก่อน ถ้ายังยาวไปค่อยตัดตามคำให้แต่ละบรรทัดยาวใกล้กัน
      const n = len(part); if (n <= MAX) { const p = ls[ls.length - 1]; if (p && len(p) + n < MAX) ls[ls.length - 1] = p + ' ' + part; else ls.push(part); continue; }
      const goal = Math.ceil(n / Math.ceil(n / MAX)) + 1; let l = '';
      for (const w of Card.words(part).flatMap(w => len(w) > MAX ? w.match(/(?:.\p{M}*){1,13}/gsu) : w)) if (l && len(l + w) > goal) { ls.push(l); l = w; } else l += w;
      if (l) ls.push(l);
    }
    const out = []; const ok = ls.filter(Boolean); for (let i = 0; i < ok.length; i += 2) out.push(ok.slice(i, i + 2)); return out;
  }
  // ---------- จัดขบวนโดรน ----------
  // frames: { text:[..] } | { count:'3' } | { shape:'bear' } | { boom:true }
  const ARR = 1.5, HOLD = f => f.pyro ? 7.5 : f.boom ? 3.4 : f.count ? 2.1 : f.shape === 'photo' ? 8.5 : f.shape ? 6 : 5.6;
  function targets(f) {
    const out = [], cy = H * .37; let extra = 0;
    if (f.shape) { const k = Math.min(W * .43, H * .29); f.dot = f.shape === 'photo' ? k * .046 : Math.max(6, k * .05); for (const p of SHAPES[f.shape]()) out.push({ ...p, x: p.x * k, y: -p.y * k, z: p.z * k, k }); }
    else { const pts = f.pts ||= points(f.count ? [f.count] : f.text), half = pts.half; f.dot = pts.dot; for (const [x, y] of pts) out.push({ x: x - W / 2, y: y - H * .36, z: 0, c: null, u: x / W, v: (y - H * .36) / half * .5 + .5 });
      if (f.count) { const r = Math.min(W * .4, H * .25); for (let j = 0; j < 2; j++) for (let i = 0; i < 110; i++) out.push({ ring: r * (1 + j * .1), an: i / 110 * TAU, dir: j ? -1 : 1, x: 0, y: 0, z: 0, c: null, u: i / 110, v: 0 }); }
      else for (let i = 0, m = Math.min(230, N - out.length); i < m; i++) out.push({ rib: i % 2, u: i / m, v: 1, x: (i / (m - 1 || 1) - .5) * Math.min(W * .84, Math.max(pts.wide, W * .3)), y: half + H * .045, z: 0, c: null }); }
    while (out.length > N) out.splice(R() * out.length | 0, 1);
    const n = out.length; for (; out.length < N; extra++) out.push({ ...out[extra * 7919 % n], dup: true }); f.cy = cy; return out;
  }
  function form(i) {
    fi = i; ft = t; dot0 = dot; const f = frames[i], style = f.shape ? 'swirl' : f.count ? 'fly' : ['write', 'swirl', 'rain'][i % 3]; f.style = style; for (const q of drones) { q.a = q.x; q.b = q.y; q.r0 = q.r; q.g0 = q.g; q.l0 = q.l; }
    if (f.boom) { for (const q of drones) { const w = R() * TAU, z = R() * 2 - 1, s = Math.sqrt(1 - z * z) * (.55 + R() * .6); q.vx = Math.cos(w) * s; q.vy = Math.sin(w) * s; q.hue = WHEEL[(w / TAU * 360 + 20) % 360 | 0]; } Sfx.play('thud'); Sfx.play('bells'); for (let k = 0; k < 4; k++) nextB = t; return; }
    const key = o => o.ring ? Math.cos(o.an) * o.ring : o.x, T = targets(f).sort((a, b) => key(a) - key(b));
    drones.sort((a, b) => a.x - b.x).forEach((q, k) => { q.o = T[k]; const nx = k / N; q.T = style === 'write' ? .95 : style === 'rain' ? 1.7 : style === 'swirl' ? 1.9 : ARR; q.d = style === 'write' ? nx * 1.7 + R() * .1 : style === 'rain' ? (1 - (q.o.v ?? .5)) * .7 + R() * .2 : R() * (f.count ? .25 : .35); });
    f.end = style === 'write' ? 1.25 : style === 'rain' ? 1.1 : f.count ? .25 : .75; Sfx.play(f.count ? 'dong' : 'whoosh'); f.rung = !!f.count;
  }
  let dot0 = 9;
  function place(o, a, f) { // ตำแหน่งบนจอของเป้าหมาย ณ เวลานี้ พร้อมหมุนสามมิติ
    let { x, y, z } = o, sh = 1; const k = o.k;
    if (o.ring) { const w = o.an + t * .9 * o.dir; x = Math.cos(w) * o.ring; y = Math.sin(w) * o.ring; }
    else if (o.rib !== undefined) { const w = o.u * 15 + t * 2.2 + o.rib * Math.PI; const v = Math.sin(o.u * Math.PI); y += Math.sin(w) * H * .016 * v; z = Math.cos(w) * 20 * v; sh = (.55 + .45 * Math.cos(w)) * Math.min(1, v * 2.5); }
    else if (o.g === 'wave') { const w = Math.sin(t * 6) * .32 - .25, px = .42 * k, py = .12 * k, dx = x - px, dy = y - py; x = px + dx * Math.cos(w) - dy * Math.sin(w); y = py + dx * Math.sin(w) + dy * Math.cos(w); }
    else if (o.g === 'legA' || o.g === 'legB') x += Math.sin(t * 7 + (o.g === 'legA' ? 0 : Math.PI)) * .2 * (y - .15 * k);
    else if (o.g === 'beat') { const w = t * 1.25 % 1, b = 1 + .1 * Math.exp(-w * 7) + .06 * Math.exp(-(((w - .22) * 14) ** 2)); x *= b; y *= b; z *= b; }
    else if (o.g === 'beatL' || o.g === 'beatR') { const m = o.g === 'beatL' ? -1 : 1, w = (t * 1.25 + (m > 0 ? .5 : 0)) % 1, b = 1 + .1 * Math.exp(-w * 7), px = m * .35 * k; x = px + (x - px) * b; y *= b; } // เต้นสลับกัน
    else if (o.g === 'arrow') { const d = Math.sin(t * 2.2) * .035 * k; x += d * Math.cos(.36); y -= d * Math.sin(.36); sh = 1.25; }
    else if (o.g === 'wing') { const w = .15 + .5 * (1 + Math.sin(t * 5.5)); z = Math.abs(x) * Math.sin(w); x *= Math.cos(w); }
    else if (o.g === 'lid') y -= Math.max(0, Math.sin(t * 3.5 - .5)) ** 2 * .11 * k;
    else if (o.g === 'float') y -= Math.sin(t * 2.2 + x * .02) * .06 * k;
    else if (o.g === 'blink') { const w = t % 2.8; if (w < .16) y = .24 * k + (y - .24 * k) * .12; }
    else if (o.g === 'photo') sh = 1 - .85 * pv;
    else if (o.g === 'glint') sh = .7 + .6 * Math.max(0, Math.sin(t * 5 + o.x * .3 + o.y * .2));
    if (f.shape === 'butterfly') y += Math.sin(t * 5.5 + 1) * .05 * k; if (f.shape === 'gift' && o.g !== 'float') y -= Math.max(0, Math.sin(t * 3.5)) ** 2 * .05 * k; if (f.shape === 'goat') y -= Math.abs(Math.sin(t * 3.5)) * .07 * k;
    const w = f.turn ?? (f.shape === 'tree' ? a * 1.15 - 1.2 : f.shape === 'photo' ? Math.sin(a * 1.1 - 2.4) * .12 : f.shape ? Math.sin(a * 1.35 - 3) * .7 : 0), co = Math.cos(w), si = Math.sin(w), X = x * co + z * si, Z = z * co - x * si, F = Math.max(W, H) * 1.1, p = F / (F - Z);
    if (o.nx !== undefined) { const n = o.nz * co - o.nx * si; sh *= n < -.1 ? 0 : .45 + .7 * Math.max(0, n); } else if (f.shape) sh *= .65 + .45 * (Z / (k * .5) + 1) / 2;
    PX = (f.cx ?? W / 2) + X * p * (f.zoom ?? 1); PY = f.cy + y * p * (f.zoom ?? 1); SH = sh;
  }
  let PX = 0, PY = 0, SH = 1; const ptr = { x: -999, y: -999, f: 0 };
  // แตะหรือลากนิ้วระหว่างโชว์: โดรนแหวกหลบ แตะแล้วมีพลุ
  addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.f = 1; });
  addEventListener('pointerdown', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.f = 1; if (mode === 'drone' && done && !e.target.closest?.('button,dialog')) { burst(e.clientX, e.clientY, Math.min(W, H) * .16); Sfx.play('pop'); } });
  function drawDrones(a) {
    const f = frames[fi], col = [0, 0, 0], hz = H * .8; ptr.f *= .975;
    if (f.boom) { const e = 1 - Math.exp(-a * 2.4), fade = Math.max(0, 1 - a / 3.1), rad = Math.min(W * .75, H * .55); for (const q of drones) { q.x = q.a + q.vx * rad * e; q.y = q.b + q.vy * rad * e + a * a * H * .025; alpha = fade * (.7 + .3 * Math.sin(t * 16 + q.p)); if (a > 1.2 && alpha > 0) alpha *= .6 + .4 * Math.sin(t * 25 + q.p * 3); spot(q.hue, q.x, q.y, dot); alpha *= .35; spot(q.hue, q.x - q.vx * 9, q.y - q.vy * 9, dot * .7); } alpha = 1; return; }
    dot = dot0 + (f.dot - dot0) * Math.min(1, a / ARR); const calm = f.shape ? .5 : 0;
    if (a > ARR + f.end + .1 && !f.ready) { f.ready = true; const n = frames[fi + 1]; if (n && (n.text || n.count)) n.pts ||= points(n.text || [n.count]); } // คำนวณภาพถัดไปตอนโดรนนิ่ง จะได้ไม่สะดุดตอนบิน
    if (!f.rung && a > ARR + f.end - .25) { f.rung = true; Sfx.play('chime'); }
    let i = 0; for (const q of drones) { i++; const o = q.o; place(o, a, f); const e = Math.min(1, Math.max(0, (a - q.d) / q.T)), k = e * e * (3 - 2 * e), m = Math.sin(e * Math.PI);
      let dep = 1, x = q.a + (PX - q.a) * k, y = q.b + (PY - q.b) * k;
      if (m > .001) { const w = m * m * (3 - 2 * m); if (f.style === 'swirl') { const u = 2 * i / N - 1, n = Math.sqrt(1 - u * u), h = i * 2.39996, z = Math.sin(h) * n, r = (a - 1.1) * 1.1, c = Math.cos(r), s = Math.sin(r), G = Math.min(W * .38, H * .21); dep = 1 - w * .42 * (1 - z * c + u * s); x += (W / 2 + (u * c + z * s) * G - x) * w; y += (f.cy + Math.cos(h) * n * G - y) * w; } else if (f.style === 'write') y += Math.sin(q.p + e * 5) * m * H * .05; else if (f.style === 'rain') y += (H * (.15 + .025 * Math.sin(x / W * 9 + t * 3) + q.p * .012) - y) * w; }
      if (ptr.f > .05) { const dx = x - ptr.x, dy = y - ptr.y, d = Math.hypot(dx, dy) || 1, r = 70; if (d < r) { const s = (r - d) * ptr.f / d; x += dx * s; y += dy * s; } }
      const vx = x - q.x, vy = y - q.y; q.x = x; q.y = y; if (o.dup && e === 1) continue;
      const c = o.c || tint(o.u, o.v); q.r = col[0] = q.r0 + (c[0] - q.r0) * k; q.g = col[1] = q.g0 + (c[1] - q.g0) * k; q.l = col[2] = q.l0 + (c[2] - q.l0) * k;
      const v0 = (1 + (SH - 1) * k) * (o.dup ? 1 - k : 1) * dep; if (v0 <= .02) continue; const lk = o.c || f.count ? 0 : e < 1 ? Math.max(0, e * 6 - 5) : Math.exp((q.d + (q.T || ARR) - a) * 3.5), v = v0 * (o.c ? 1 : 1 - .45 * m) * (1 + lk * .7); if (lk > .02) for (let j = 0; j < 3; j++) col[j] += (WHITE[j] - col[j]) * lk * .8; alpha = v; if (!o.c && e === 1) { const w = Math.sin(t * 1.9 + q.p * 40); if (w > .985) { const h = (w - .985) * 66; alpha *= 1 + h; for (let j = 0; j < 3; j++) col[j] += (255 - col[j]) * h; } } const s = o.rib !== undefined ? dot * (1 - .35 * k) : dot;
      spot(col, x + Math.sin(t * 1.3 + q.p) * calm, y + Math.cos(t * 1.7 + q.p) * calm, s);
      if (vx * vx + vy * vy > 9) { alpha = v * .4; spot(col, x - vx * .9, y - vy * .9, s * .75); alpha = v * .18; spot(col, x - vx * 1.8, y - vy * 1.8, s * .6); } // หางแสงตอนบิน
    }
    if (f.pyro && a > 2.6) { const on = Math.min(1, (a - 2.6) * 1.5) * Math.min(1, Math.max(0, (HOLD(f) - a) * 2)); for (let j = 0; j < N; j += 6) { const q = drones[j]; if (q.o.dup || q.o.rib !== undefined) continue; for (let m = 0; m < 2; m++) { const u = (t * .55 + q.p + m * .5) % 1; alpha = on * (1 - u) * (.55 + .45 * Math.sin(t * 21 + q.p * 9)); if (alpha > .02) spot(GOLD, q.x + Math.sin(q.p * 7 + m * 3) * u * 16, q.y + (u * .25 + u * u * .75) * H * .3, dot * (.62 - .3 * u)); } } } // ประกายทองโปรยลงมาจากตัวเลข
    alpha = 1;
  }
  // ---------- เวทมนตร์มือ: โดรนวิ่งตามแรงดึง จึงไหลลื่นตามมือ ----------
  let hand = null, mg0 = null, mi = 0, mt = 0, free = 0, charge = 0, words = [], wi = 0, wt = 0, turnV = 0, trail = []; const FORMS = ['tree', 'bear', 'butterfly', 'heart', 'goat', 'star'];
  const SPECIAL = { peace: () => words[0], love: () => ({ shape: 'heart' }), hearts: () => ({ shape: 'cupid' }), thumb: () => yearF }; let yearF = null;
  function assign(f) { const T = targets(f); T.forEach((o, i) => { const j = R() * (i + 1) | 0; [T[i], T[j]] = [T[j], T[i]]; }); drones.forEach((q, i) => q.o = T[i]); frames = [f]; fi = 0; f.turn = 0; f.zoom = 1; f.cx = W / 2; mt = t; }
  // ---------- เขียนกลางอากาศ: ชี้ = จรดปากกา, ท่าอื่น = ยกปากกา, แบมือค้าง = เสร็จ, กำมือค้าง = ล้าง ----------
  let ink = [], pen = null, said = null, hold = 0, holdG = null, inkSt = '', swipe = 0, sx0 = 0, lock = 0; const HOLDS = .9, base = () => said ? said[0] : { shape: FORMS[mi] };
  const long = s => { let n = 0; for (let i = 1; i < s.length; i++) n += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return n; };
  function inkState() { const s = ink.length ? 'write' : said ? 'said' : ''; if (s !== inkSt) { inkSt = s; hand.onink?.(s, s === 'said' ? said.strokes : null); } }
  function writeInk(g0, dt) {
    if (lock) { lock = g0 === 'point' ? .5 : Math.max(0, lock - dt); if (g0 === 'point') g0 = 'lift'; } // กดปุ่มเสร็จทั้งที่ยังชูนิ้วอยู่ ต้องเอานิ้วลงก่อนจึงเริ่มเขียนใหม่ได้
    if (hand.busy && hand.pts) g0 = 'lift'; // ระหว่างอ่านลายมือ ไม่ให้ท่ามือมาล้างผล
    if (g0 === 'point') { if (!pen) { pen = []; ink.push(pen); hold = 0; if (ink.length === 1) said = null; Sfx.play('squeak'); } const l = pen[pen.length - 1]; if (!l || Math.hypot(l[0] - hand.x, l[1] - hand.y) > 2) { if (pen.length < 1500) pen.push([hand.x, hand.y, t * 1000 | 0]); } }
    else { if (pen) { if (hand.pts && long(pen) < 5) ink.pop(); pen = null; }
      if (ink.length && (hand.pts && (g0 === 'open' || g0 === 'fist') || !g0)) { if (holdG !== g0) { holdG = g0; hold = 0; } hold += dt; if (hold > (g0 ? HOLDS : 3)) { hold = 0; if (g0 === 'fist') { ink = []; Sfx.play('whoosh'); } else endInk(); } } else { hold = 0; holdG = null; } }
    inkState(); return ink.length ? 'point' : g0;
  }
  function endInk() { // เส้นที่เขียน -> จุดโดรนเรียงตามลายมือ ขยายให้พอดีฟ้า
    pen = null; const st = ink.filter(s => s.length); ink = []; if (st.reduce((n, s) => n + long(s), 0) < 40) return inkState();
    said = [inkFrame(st)]; said.strokes = st; wi = 0; wt = t; mg0 = 'done'; burst(W * .25, H * .3, S1() * .3); burst(W * .75, H * .26, S1() * .3); Sfx.play('chime'); Sfx.play('bells'); inkState();
  }
  function inkFrame(st) {
    const all = st.flat(), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), k = Math.min(W * .84 / (x1 - x0 + 1), H * .34 / (y1 - y0 + 1), 2.2), pts = [];
    const lines = st.map(s => { let p = s.map(q => [W / 2 + (q[0] - (x0 + x1) / 2) * k, H * .36 + (q[1] - (y0 + y1) / 2) * k]); for (let n = 0; n < 3; n++) p = p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4] : q); return p; });
    const L = lines.reduce((n, s) => n + long(s), 0), rows = L * 3 / 6 < 1900 ? 3 : L * 2 / 6 < 1900 ? 2 : 1, gap = Math.max(6, L * rows / 1900);
    for (const p of lines) { const len = long(p), n = Math.max(1, Math.round(len / gap)); let j = 1, d = 0; for (let i = 0; i <= n; i++) { const want = len * i / n; let a = p[0], b = p[1] || p[0], seg = 0; while (j < p.length) { a = p[j - 1]; b = p[j]; seg = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d + seg >= want || j === p.length - 1) break; d += seg; j++; } const e = seg ? Math.min(1, (want - d) / seg) : 0, ux = seg ? (b[0] - a[0]) / seg : 1, uy = seg ? (b[1] - a[1]) / seg : 0; for (let r = 0; r < rows; r++) { const o = (r - (rows - 1) / 2) * gap; pts.push([a[0] + (b[0] - a[0]) * e - uy * o, a[1] + (b[1] - a[1]) * e + ux * o]); } } }
    pts.half = (y1 - y0) * k / 2 + 10; pts.wide = (x1 - x0) * k; pts.dot = Math.min(13, gap * 1.6); return { text: ['ink' + t], pts };
  }
  const S1 = () => Math.min(W, H);
  function sayText(text) { const f = split(text).map(text => ({ text })); if (!f.length || mode !== 'magic' || ink.length) return; f.strokes = said?.strokes; f.said = text; said = f; wi = 0; wt = t; mg0 = 'done'; Sfx.play('chime'); }
  function followInk(q, i, W1) { while (W1.j < W1.a.length - 1 && W1.a[W1.j + 1][2] < i * W1.gap) W1.j++; const a = W1.a[W1.j], b = W1.a[W1.j + 1]; if (!b || b[3]) return a; const e = Math.min(1, Math.max(0, (i * W1.gap - a[2]) / (b[2] - a[2] || 1))); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; }
  function inkLine() { const a = []; let d = 0; for (const s of ink) s.forEach((p, i) => { if (i) d += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); a.push([p[0], p[1], d, !i]); }); const n = Math.min(N, Math.max(12, d / 2.2 | 0)); return { a, j: 0, n, gap: d / n }; }
  function drawMagic(dt) {
    const S0 = Math.min(W, H), g0 = writeInk(hand.on ? hand.g : null, dt), hx = hand.x, hy = hand.y; let f = frames[0];
    // ปัดมือเร็ว ๆ = เปลี่ยนรูป (เฉพาะกล้อง)
    swipe = Math.max(0, swipe - dt); if (g0 !== mg0 || t - wt < .4) sx0 = hx; const vx = (hx - sx0) / Math.max(dt, .008); sx0 += (hx - sx0) * Math.min(1, dt * 14); if (g0 === 'open' && mg0 === 'open' && hand.pts && !hand.two && !swipe && !free && Math.abs(hx - sx0) > W * .13) { const d = Math.sign(vx); swipe = 1.1; said = null; mi = (mi + d + FORMS.length) % FORMS.length; for (const q of drones) { q.vx += d * W * (1.4 + R() * 1.6); q.vy += (R() - .5) * H * .7; } free = .28; assign({ shape: FORMS[mi] }); f = frames[0]; Sfx.play('whoosh'); inkState(); }
    if (g0 !== mg0) {
      if (mg0 === 'pinch') { // ปล่อยจีบ: ระเบิด แล้วกลายเป็นรูปถัดไป
        const pow = .5 + charge * .7; for (const q of drones) { const w = R() * TAU, v = (.25 + R()) * Math.min(1100, Math.max(W, H)) * pow; q.vx = Math.cos(w) * v; q.vy = Math.sin(w) * v; } free = .75; burst(hx, hy, Math.min(W, H) * .4 * pow); burst(hx, hy, Math.min(W, H) * .22); Sfx.play('thud'); Sfx.play('bells'); mi = (mi + 1) % FORMS.length; said = null; inkState(); }
      const now = SPECIAL[g0]?.() || base(), id = o => o.shape || o.text.join(); if (id(now) !== id(f)) assign(now); if (SPECIAL[g0]) Sfx.play('chime'); wi = 0; wt = t; if (g0 === 'pinch') { charge = 0; Sfx.play('whoosh'); } if (g0 === 'fist') Sfx.play('whoosh'); mg0 = g0; f = frames[0];
    }
    if (g0 === 'peace' && words.length > 1 && t - wt > 3.6) { wi = (wi + 1) % words.length; wt = t; assign(words[wi]); f = frames[0]; } // ข้อความยาวขึ้นต่อกันทีละภาพ
    if (said?.length > 1 && frames[0] === said[wi] && t - wt > 3.6) { wi = (wi + 1) % said.length; wt = t; assign(said[wi]); f = frames[0]; }
    if ((g0 === 'thumb' || g0 === 'love' || g0 === 'hearts') && t > nextB) { burst(W * (.08 + R() * .84), H * (.1 + R() * .5), S0 * (.14 + R() * .16)); nextB = t + (g0 === 'thumb' ? .4 : g0 === 'hearts' ? .3 : .9); if (g0 === 'thumb') Sfx.play('pop'); }
    const IL = g0 === 'point' ? inkLine() : null;
    free = Math.max(0, free - dt); if (g0 === 'pinch') charge = Math.min(1, charge + dt / 1.4);
    const open = g0 === 'open', tx = f.text ? 0 : open && hand.two ? hand.two.a * 2.2 : open ? (hx / W - .5) * 3.4 : Math.sin(t * .7) * .8; turnV += (tx - turnV) * Math.min(1, dt * 6); f.turn = turnV; f.zoom += ((open && hand.two ? Math.min(f.text ? 1.25 : 1.9, Math.max(.45, hand.two.d * 2)) : open && !f.text ? .75 + hand.s * .3 : g0 === 'hearts' ? 1.18 : 1) - f.zoom) * dt * 5; f.cx += ((open && !f.text ? W / 2 + (hx - W / 2) * .3 : W / 2) - f.cx) * dt * 5; const cy = H * .4 + (open && !f.text ? (hy - H * .45) * .25 : 0); f.cy += (cy - f.cy) * dt * 5;
    dot += ((g0 === 'pinch' ? 7 : g0 === 'fist' ? 8 : f.dot) - dot) * dt * 6; const S = Math.min(W, H), orb = S * (.17 - .09 * charge) * (1 + .06 * Math.sin(t * 22) * charge), stiff = g0 === 'pinch' ? 90 : g0 === 'fist' ? 34 : g0 === 'point' ? 110 : 60, damp = Math.exp(-dt * (free ? 2.2 : 2 * Math.sqrt(stiff) * .82)), col = [0, 0, 0];
    for (let i = 0; i < N; i++) { const q = drones[i], o = q.o; let x, y, sh = 1, c;
      if (g0 === 'pinch') { // ลูกพลังงานที่ปลายนิ้ว มีวงแหวนล้อม
        const u = i / N, ring = i % 4 === 0; if (ring) { const w = u * TAU * 40 + t * (5 + i % 3), r = orb * (1.7 + i % 3 * .32), tl = (i / 4 % 3 | 0) * 1.05 + t * .8, a = Math.cos(w) * r, b = Math.sin(w) * r * .32; x = hx + a * Math.cos(tl) - b * Math.sin(tl); y = hy + a * Math.sin(tl) + b * Math.cos(tl); } else { const yy = 1 - 2 * u, r = Math.sqrt(1 - yy * yy), w = i * 2.39996 + t * 4, zz = Math.sin(w) * r; x = hx + Math.cos(w) * r * orb; y = hy + yy * orb; sh = .4 + .5 * (zz + 1) / 2; }
        c = mix(WHEEL[(u * 200 + t * 160) % 360 | 0], [255, 214, 120], charge * .8); sh *= .55 + .45 * charge; }
      else if (g0 === 'fist') { const u = Math.sqrt((i + 1) / N), w = i % 3 / 3 * TAU + u * 6.5 - t * 1.5 + Math.sin(q.p) * (.1 + .16 * (1 - u)) + (i % 5 ? 0 : q.p), r = u * S * .52 + Math.cos(q.p * 3) * 8; x = hx + Math.cos(w) * r; y = hy + Math.sin(w) * r * .62; c = mix([255, 240, 200], WHEEL[(215 + u * 110) | 0], Math.min(1, u * 1.5)); sh = .5 + .6 * (1 - u); }
      else if (IL) { // โดรนเรียงตามเส้นที่เขียน ที่เหลือดับไฟรออยู่ข้างปากกา
        if (i < IL.n) { const a = followInk(q, i, IL); x = a[0]; y = a[1]; sh = .8; } else { x = hx + Math.cos(q.p * 9) * 20; y = hy + Math.sin(q.p * 7) * 20; sh = 0; } c = WHEEL[(((x / W * 300 - t * 40) % 360) + 360) % 360 | 0]; }
      else { if (o.dup) { place(o, t, f); x = PX; y = PY; sh = 0; } else { place(o, t, f); x = PX; y = PY; sh = SH; } c = o.c || tint(o.u, o.v); }
      if (!free) { q.vx += (x - q.x) * stiff * dt * (.7 + i % 7 * .1); q.vy += (y - q.y) * stiff * dt * (.7 + i % 7 * .1); } else { q.vy += 160 * dt; sh = 1; c = WHEEL[(q.p * 57 + t * 60) % 360 | 0]; }
      q.vx *= damp; q.vy *= damp; q.x += q.vx * dt; q.y += q.vy * dt; const sp = Math.hypot(q.vx, q.vy), e = Math.min(1, dt * 7); if (sh === 0 && sp > 60) sh = .5; q.r += (c[0] - q.r) * e; q.g += (c[1] - q.g) * e; q.l += (c[2] - q.l) * e; q.sh = (q.sh ?? 1) + (sh - (q.sh ?? 1)) * e; if (q.sh < .03) continue;
      col[0] = q.r; col[1] = q.g; col[2] = q.l; alpha = q.sh; spot(col, q.x, q.y, dot); if (sp > 260) { alpha = q.sh * .35; spot(col, q.x - q.vx * .02, q.y - q.vy * .02, dot * .7); }
    } alpha = 1;
  }
  const BONES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
  function drawHand() { // เส้นนีออนตามนิ้ว
    if (ink.length) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; for (const [w, a] of [[16, .1], [7, .35], [2.6, .95]]) { g.lineWidth = w; g.strokeStyle = `rgba(255,236,190,${a})`; for (const s of ink) { if (!s.length) continue; g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length - 1; i++) g.quadraticCurveTo(s[i][0], s[i][1], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); const e = s[s.length - 1]; g.lineTo(e[0] + .1, e[1]); g.stroke(); } }
      if (hold > .12 && holdG) { g.globalCompositeOperation = 'source-over'; g.lineWidth = 6; g.strokeStyle = '#ffffff30'; g.beginPath(); g.arc(hand.x, hand.y, 34, 0, TAU); g.stroke(); g.strokeStyle = holdG === 'fist' ? '#ff6d74' : '#ffd778'; g.beginPath(); g.arc(hand.x, hand.y, 34, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, hold / HOLDS)); g.stroke(); } g.restore(); }
    if (!hand.on) return; const p = hand.pts, hot = hand.g === 'pinch' || hand.g === 'hearts', c = hot ? '255,205,100' : '110,225,255'; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
    if (p) { for (const [w, a] of [[9, .12], [3.5, .4], [1.2, .9]]) { g.lineWidth = w; g.strokeStyle = `rgba(${c},${a})`; for (const h of hand.pts2 ? [p, hand.pts2] : [p]) for (const b of BONES) { g.beginPath(); b.forEach(i => g.lineTo(h[i][0], h[i][1])); g.stroke(); } } for (const i of [4, 8, 12, 16, 20]) trail.push([p[i][0], p[i][1], t, i]); }
    else trail.push([hand.x, hand.y, t, 8]); trail = trail.filter(q => t - q[2] < .45); for (const q of trail) { const a = 1 - (t - q[2]) / .45, r = (q[3] === 8 || q[3] === 4 ? 13 : 8) * a + 1; g.globalAlpha = a * .5; g.drawImage(halo, q[0] - r, q[1] - r, r * 2, r * 2); }
    if (hot) { g.globalAlpha = .5 + charge * .5; const r = Math.min(W, H) * (.2 + charge * .28); g.drawImage(halo, hand.x - r, hand.y - r, r * 2, r * 2); } g.restore();
  }
  function beams() { // ไฟส่องฟ้าจากเมือง
    g.globalCompositeOperation = 'lighter'; const L = H * .85; for (let i = 0; i < 5; i++) { const x = W * (.1 + i * .2), w = Math.sin(t * .5 + i * 1.7) * .42, c = show.colour === 'newyear' ? FEST[frames[fi]?.pal ?? 0][i % 3] : show.colour === 'rainbow' ? WHEEL[(i * 72 + t * 20) % 360 | 0] : DUO[show.colour][i % 2]; g.save(); g.translate(x, H * .79); g.rotate(w); const l = g.createLinearGradient(0, 0, 0, -L), s = `rgba(${c.map(v => v | 0).join()},`; l.addColorStop(0, s + (frames[fi]?.text ? '.055)' : '.13)')); l.addColorStop(1, s + '0)'); g.fillStyle = l; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-L * .055, -L); g.lineTo(L * .055, -L); g.lineTo(3, 0); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over';
  }
  const burst = (x, y, r) => bursts.push({ x, y, b: t, c: R() * 5 | 0, p: Array.from({ length: 70 }, () => { const a = R() * TAU, q = r * Math.sqrt(R()); return [Math.cos(a) * q, Math.sin(a) * q]; }) });
  function finish() { const f = done; done = null; mode = 'after'; f?.(); }
  // ฉากหลังหน้าเขียน: พลุกับหิมะจากตัวอักษร
  let snow = [], ab = [], an = 0;
  function drawAscii() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#050d18'); l.addColorStop(1, '#123646'); g.fillStyle = l; g.fillRect(0, 0, W, H);
    if (!snow.length) snow = Array.from({ length: 80 }, () => ({ x: R(), y: R(), v: .015 + R() * .035, c: '*.+'[R() * 3 | 0], p: R() * TAU }));
    if (t > an) { ab.push({ x: (R() < .5 ? R() * .3 : .7 + R() * .3) * W, y: H * (.1 + R() * .65), b: t, r: 80 + R() * 110, c: 1 + R() * 4 | 0 }); an = t + 1.3; }
    g.textAlign = 'center'; g.font = '700 14px Consolas,Menlo,monospace';
    for (const k of ab) { const a = t - k.b, e = 1 - Math.exp(-a * 2.2); g.fillStyle = HUES[k.c]; g.globalAlpha = Math.max(0, .8 * (1 - a / 3));
      for (let j = 0; j < 20; j++) for (let d = 1; d <= 4; d++) { const q = k.r * e * d / 4, w = j / 20 * TAU; g.fillText(d === 4 ? '*' : d === 3 ? '+' : '.', k.x + Math.cos(w) * q, k.y + Math.sin(w) * q + a * a * 7); } }
    ab = ab.filter(k => t - k.b < 3); g.fillStyle = '#eaf3ee';
    for (const s of snow) { g.globalAlpha = s.v * 14; g.fillText(s.c, s.x * W + Math.sin(t * .7 + s.p) * 12, (s.y + t * s.v) % 1.04 * H); } g.globalAlpha = 1;
  }
  function draw() {
    if (mode === 'ascii') return drawAscii();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.drawImage(back, 0, 0, W, H); skyLife();
    if (mode !== 'lantern' && mode !== 'drone' && mode !== 'magic' && t > nextB) { burst(W * (.08 + R() * .84), H * (.12 + R() * .4), Math.min(W, H) * (.12 + R() * .16)); nextB = t + (mode === 'fire' ? .55 : 1.8); }
    const lit = mode === 'drone' || mode === 'fire' || mode === 'magic'; if (lit) { g.fillStyle = `rgba(3,9,18,${.5 * Math.min(1, (fi ? 9 : t - ft) / 1.5)})`; g.fillRect(0, 0, W, H); beams(); } white = lit ? 34 : 200; body = lit ? 1.15 : 0;
    if (mode === 'drone' && frames[fi].boom && t > nextB) { burst(W * (.1 + R() * .8), H * (.1 + R() * .4), Math.min(W, H) * (.16 + R() * .16)); nextB = t + .28; }
    p0 = Math.max(0, d0); p1 = Math.min(LH, d1); if (p1 > p0) px32.fill(0xff000000, p0 * LW, p1 * LW); d0 = LH; d1 = 0; alpha = 1; // ล้างและส่งขึ้นจอเฉพาะแถวที่มีแสง
    for (const k of bursts) { const a = t - k.b, e = 1 - Math.exp(-a * 2.6); alpha = Math.max(0, 1 - a / 2.2) * .85; for (const p of k.p) { spot(k.c, k.x + p[0] * e, k.y + p[1] * e + a * a * 14, 8); spot(k.c, k.x + p[0] * e * .88, k.y + p[1] * e * .88 + a * a * 11, 4); } }
    bursts = bursts.filter(k => t - k.b < 2.2); alpha = 1;
    const a = t - ft;
    if (mode === 'magic') drawMagic(DT); else if (mode === 'drone') {
      drawDrones(a); if (a > HOLD(frames[fi])) fi + 1 < frames.length ? form(fi + 1) : finish();
    } else if (mode === 'fire') {
      const f = frames[fi]; f.pts ||= points(f, 1700); dot = f.pts.dot; const cx = W / 2, cy = H * .36;
      if (a < .9) for (let i = 0; i < 14; i++) spot(2, cx + Math.sin(i + t * 20) * 1.5, H * .8 + (cy - H * .8) * Math.max(0, a / .9 - i * .015), 12 - i * .6);
      else { const b = a - .9, e = 1 - Math.exp(-b * 4), o = Math.max(0, b - 2.6); alpha = Math.max(0, 1 - o / 1.1); f.pts.forEach((p, i) => { spot(tint(p[0] / W, .5), cx + (p[0] - cx) * e, cy + (p[1] - cy) * e + o * o * (30 + i % 7 * 14), dot + Math.sin(t * 9 + i) * 2); }); alpha = 1; }
      if (a > 4.6) if (fi + 1 < frames.length) { fi++; ft = t; } else finish();
    }
    drawPortrait(false); const top = Math.max(0, Math.min(p1 > p0 ? p0 : LH, d0)), rows = Math.min(LH, Math.max(p1, d1)) - top; g.globalCompositeOperation = 'lighter'; if (rows > 0) { lg.putImageData(img, 0, 0, 0, top, LW, rows); g.drawImage(layer, 0, top, LW, rows, 0, top / ld, W, rows / ld); } if (lit) { b1.q.drawImage(layer, 0, 0, b1.width, b1.height); b2.q.drawImage(b1, 0, 0, b2.width, b2.height); g.globalAlpha = .3; g.drawImage(b1, 0, 0, W, H); g.globalAlpha = frames[fi].count ? .25 : .6; g.drawImage(b2, 0, 0, W, H); g.globalAlpha = 1; } g.globalCompositeOperation = 'source-over';
    drawPortrait(true); if (mode === 'lantern') drawLamps(a);
    mirror(); if (lit) { const hz = H * .8; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75; g.translate(0, hz); g.scale(1, (hz - H) / hz); g.drawImage(b2, 0, 0, b2.width, b2.height * .8, 0, -hz, W, hz); g.restore(); }
    if (mode === 'lantern') { g.save(); g.beginPath(); g.rect(0, H * .8, W, H); g.clip(); drawLamps(a); g.restore(); if (a > 10) finish(); }
    if (mode === 'after') drawParty(); if (mode === 'magic') drawHand();
  }
  function script(text, o) { // ลำดับภาพของโชว์โดรน
    const [first, ...rest] = (o.shapes || []).filter(s => SHAPES[s] && (s !== 'photo' || portrait)).map(shape => ({ shape })), say = s => split(s).map(text => ({ text })); let n = 0;
    const f = [{ count: '3' }, { count: '2' }, { count: '1' }, ...(first ? [first] : []), ...(o.to ? say('ถึง ' + o.to) : []), ...say(text), ...rest, ...(o.from ? say('จาก ' + o.from) : []), { text: W > H * 1.1 ? ['HAPPY NEW YEAR', year()] : ['HAPPY', 'NEW YEAR', year()], pyro: true }, { boom: true }]; for (const x of f) x.pal = x.text && !x.pyro ? n++ % 3 : 0; return f; }
  let DT = .016;
  function loop(now) { raf = requestAnimationFrame(loop); if (now - last < (mode === 'ascii' ? 30 : 15)) return; pace(now - last); const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; DT = dt; draw(); }
  const run = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); };
  const ground = () => drones.forEach((q, i) => { q.x = W * (.1 + .8 * (i % 80) / 80); q.y = H * .8 - (i / 80 | 0) * 3; });
  size(); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resized, 150); });
  // แถบที่อยู่ของมือถือยุบหรือโผล่ก็เข้ามาตรงนี้ จึงต้องเก็บเส้นที่เขียนไว้
  function resized() { if (W === innerWidth && H === innerHeight && dpr === DPR()) return; const W0 = W, H0 = H; size(); frames.forEach(f => { delete f.pts; }); if (mode === 'drone' && !frames[fi].boom) form(fi); if (mode === 'magic') { for (const w of [...words, yearF]) w.pts = null; if (W !== W0) for (const s of ink) for (const p of s) { p[0] *= W / W0; p[1] *= H / H0; } if (said?.said) for (const w of said) w.pts = null; else if (said) said[0] = inkFrame(said.strokes); assign(SPECIAL[mg0]?.() || (said ? said[wi] : base())); } if (still) draw(); }
  return {
    ascii() { mode = 'ascii'; done = null; if (still) { t += 1; draw(); t += .8; draw(); } else run(); },
    photo, crop, sayText, ink(cmd) { if (cmd !== 'done') lock = 0; if (cmd === 'done') { lock = .5; endInk(); } else if (cmd === 'undo') { pen = null; ink.pop(); inkState(); } else { pen = null; ink = []; if (cmd === 'forget') said = null; inkState(); } },
    magic(state, text) { mode = 'magic'; const pi = FORMS.indexOf('photo'); if (pi >= 0) FORMS.splice(pi, 1); if (portrait) FORMS.splice(1, 0, 'photo'); hand = state; lock = 0; ink = []; pen = said = null; inkSt = ''; hold = swipe = 0; sx0 = hand.x; done = null; party = []; bursts = []; trail = []; show = { colour: 'rainbow' }; mg0 = null; mi = 0; free = charge = turnV = 0; words = split(text).map(text => ({ text })); if (!words.length) words = [{ text: ['รักนะ'] }]; yearF = { text: [year()] }; const later = [...words, yearF], step = () => { const f = later.shift(); if (!f || mode !== 'magic') return; f.pts ||= points(f.text); setTimeout(step, 120); }; setTimeout(step, 700); ground(); for (const q of drones) { q.vx = q.vy = 0; q.sh = 1; } assign({ shape: FORMS[0] }); ft = t - 9; run(); },
    idle() { mode = 'after'; party = []; done = null; if (still) draw(); else run(); },
    play(m, text, cb, opt = {}) { mode = m; party = []; show = { colour: 'rainbow', shapes: [], to: '', from: '', ...opt }; ptr.f = 0; msg = text; done = cb; bursts = []; ft = t;
      if (still || m === 'mail') { mode = 'after'; if (still) draw(); else run(); return finish(done = cb); }
      if (m === 'drone') { frames = script(text, show);
        ground(); form(0); }
      if (m === 'fire') { frames = split(text); fi = 0; }
      if (m === 'lantern') lamps = Array.from({ length: 95 }, () => { const s = 11 + R() ** 2.4 * 78; return { x: R(), y: H * (.35 + R() * 1.5), s, v: .035 + s / 900, o: Math.min(1, .5 + s / 90), p: R() * TAU }; }).sort((a, b) => a.s - b.s);
      run(); },
    snap(video) { // รูปท้องฟ้าตอนนี้ พร้อมภาพจากกล้องมุมล่าง
      const was = qual; if (was) { qual = 0; size(); } const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const q = c.getContext('2d'); draw(); q.drawImage(cv, 0, 0); q.scale(dpr, dpr); if (was) { qual = was; size(); } const m = Math.min(W, H), pad = m * .04;
      if (video?.videoWidth) { const w = m * .34, h = w * .75, x = pad, y = H - pad - h, s = Math.max(w / video.videoWidth, h / video.videoHeight); q.save(); q.beginPath(); q.roundRect(x, y, w, h, 14); q.clip(); q.translate(x + w / 2, y + h / 2); q.scale(-s, s); q.drawImage(video, -video.videoWidth / 2, -video.videoHeight / 2); q.restore(); q.strokeStyle = '#ffd778'; q.lineWidth = 2; q.beginPath(); q.roundRect(x, y, w, h, 14); q.stroke(); }
      q.textAlign = 'right'; q.shadowColor = '#000'; q.shadowBlur = 10; q.fillStyle = '#ffe3ad'; q.font = `400 ${m * .062}px Chonburi,Kanit,serif`; q.fillText('สวัสดีปีใหม่ ' + year(), W - pad, H - pad); return new Promise(r => c.toBlob(r, 'image/jpeg', .92)); },
    get quality() { return qual; },
    get at() { return [fi, t - ft, frames.length, frames[fi]]; }, SHAPES: Object.keys(SHAPES),
    pop() { if (!still && bursts.length < 7) burst(W * (.06 + R() * .88), H * (.08 + R() * .34), Math.min(W, H) * (.14 + R() * .14)); },
    party() { party = Array.from({ length: 80 }, () => ({ x: R(), b: t + R() * 4, v: .1 + R() * .13, w: 1 + R() * 2.4, p: R() * TAU, s: 6 + R() * 8, c: ['#ffd778', '#ffb84a', '#fff0c0', '#ff8ca0', '#8fe0ee'][R() * 5 | 0] })); for (let i = 0; i < 3; i++) burst(W * (.2 + i * .3), H * (.12 + R() * .2), Math.min(W, H) * .3); if (still) draw(); },
    plan(text, o) { const f = script(text, o); return { drones: N, frames: f.filter(x => x.text || x.shape).length, sec: f.reduce((s, x) => s + HOLD(x), 0) }; },
    skip() { if (done) finish(); }, stop() { cancelAnimationFrame(raf); done = null; }, split
  };
})();
