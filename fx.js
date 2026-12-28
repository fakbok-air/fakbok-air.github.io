// เอฟเฟกต์เปลี่ยนหน้าหลายแบบ สลับกันไม่ให้ซ้ำ (เพิ่มแบบใหม่ได้ใน FX)
// แต่ละแบบ: swap = เวลาที่จอถูกบังมิดแล้วสลับหน้า, end = เวลาจบ, draw(t, out) โดย out = 0..1 ช่วงเปิดหน้าใหม่
window.Fx = (() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, cv = document.createElement('canvas'), g = cv.getContext('2d'), R = Math.random, TAU = Math.PI * 2;
  cv.className = 'fx'; cv.hidden = true; document.body.append(cv);
  const COL = ['#ff5a63', '#ffa050', '#ffd16b', '#96e66e', '#68b2ec', '#be96ff', '#ff8ca0'], GL = ['★', '♥', '*', '+', '#', '●', '✦'];
  const BOX = [['#e2404c', '#8f1c2b', '#ffd778', '#c98a2c'], ['#7e63d8', '#43308c', '#ffd778', '#c98a2c'], ['#2f9e6e', '#155a41', '#ff6b73', '#a92c39'], ['#3d8fd6', '#1c4f86', '#fff1d6', '#c9b48c']]; // [กล่อง, เงากล่อง, โบว์, เงาโบว์]
  const PX = 4; let busy = false, hold = false, turn = 0;
  const low = document.createElement('canvas'), q = low.getContext('2d'); // วาดกล่องแบบละเอียดต่ำแล้วขยาย ให้เข้ากับฉากต้นไม้
  function grad(x0, x1, a, b) { const l = q.createLinearGradient(x0, 0, x1, 0); l.addColorStop(0, a); l.addColorStop(.35, a); l.addColorStop(1, b); return l; }
  function body(z, c) { // z = ความกว้างกล่อง จุดศูนย์กลางคือก้นกล่อง
    const h = z * .72; q.fillStyle = grad(-z / 2, z / 2, c[0], c[1]); q.fillRect(-z / 2, -h, z, h);
    q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(-z / 2, -h, z, z * .07); q.fillStyle = grad(-z * .1, z * .12, c[2], c[3]); q.fillRect(-z * .1, -h, z * .2, h);
    q.fillStyle = 'rgba(255,255,255,.2)'; q.fillRect(-z / 2 + z * .04, -h + z * .1, z * .05, h - z * .16);
  }
  function lid(z, c) { const w = z * 1.12, h = z * .22; q.fillStyle = grad(-w / 2, w / 2, c[0], c[1]); q.fillRect(-w / 2, -h, w, h); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(-w / 2, -h, w, h * .16); q.fillStyle = grad(-z * .1, z * .12, c[2], c[3]); q.fillRect(-z * .1, -h, z * .2, h);
    for (const m of [-1, 1]) { q.save(); q.translate(0, -h); q.rotate(m * .55); q.fillStyle = m < 0 ? c[2] : c[3]; q.beginPath(); q.ellipse(m * z * .03, -z * .17, z * .11, z * .19, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(60,20,10,.35)'; q.beginPath(); q.ellipse(m * z * .03, -z * .16, z * .045, z * .1, 0, 0, TAU); q.fill(); q.restore(); }
    q.fillStyle = c[2]; q.beginPath(); q.arc(0, -h - z * .03, z * .075, 0, TAU); q.fill(); }
  const clamp = v => Math.min(1, Math.max(0, v)), seg = (t, a, b) => clamp((t - a) / (b - a)), ease = k => k * k * (3 - 2 * k), back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  let W, H, cx, cy, z, far, bits;
  const dim = a => { g.fillStyle = `rgba(4,10,20,${a})`; g.fillRect(0, 0, W, H); };
  const halo = (x, y, r, a, c = '255,215,130') => { const l = g.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); l.addColorStop(0, `rgba(${c},${a})`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(0, 0, W, H); };
  const chunky = f => { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, low.width, low.height); q.scale(1 / PX, 1 / PX); f(); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, low.width * PX, low.height * PX); };
  const burst = (n, up) => bits = Array.from({ length: n }, () => { const a = up ? -Math.PI / 2 + (R() - .5) * 2.5 : R() * TAU, v = (.35 + R() * .95) * Math.max(H, W * .7) * (up ? 1 : .8); return { x: (R() - .5) * z * .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: COL[R() * 7 | 0], h: GL[R() * GL.length | 0], s: 14 + R() * 20, r: R() * TAU, w: (R() - .5) * 9 }; });
  const confetti = (ms, y, fade) => { if (ms <= 0) return; const s = ms / 1000; for (const b of bits) { g.save(); g.globalAlpha = clamp(fade); g.translate(cx + b.x + b.vx * s, y + b.vy * s + H * 1.15 * s * s); g.rotate(b.r + b.w * s); g.fillStyle = b.c; g.font = `700 ${b.s}px Consolas,"Segoe UI Symbol",monospace`; g.fillText(b.h, 0, 0); g.restore(); } };
  const pie = (a0, a1) => { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, far * 1.3, a0 - TAU / 4, a1 - TAU / 4); g.closePath(); };

  const FX = {
    // 1) กล่องของขวัญ
    gift: { swap: 1130, end: 1750, init() { this.c = BOX[turn++ % BOX.length]; burst(130, true); }, draw(t, out) {
      const c = this.c, by = cy + z * .42, my = by - z * .72, op = Math.max(0, (t - 800) / 330), o = Math.min(1, op);
      if (!out) { dim(Math.min(.8, t / 325)); const k = clamp(t / 280), size = back(k), sh = seg(t, 280, 800), wob = t < 800 ? Math.sin(t / 21) * .075 * sh : 0, hop = t < 800 ? Math.abs(Math.sin(t / 62)) * z * .06 * sh : 0;
        halo(cx, my, z * (1.3 + sh), .2 + .55 * sh);
        if (o > 0) { g.save(); g.translate(cx, my); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .27 + Math.sin(t / 90 + i) * .03, L = far * 1.5 * o; g.fillStyle = `rgba(255,${205 + i % 3 * 20},${120 + i % 3 * 45},${.3 * (1 - o * .4)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .075) * L, Math.sin(a - .075) * L); g.lineTo(Math.cos(a + .075) * L, Math.sin(a + .075) * L); g.fill(); } g.restore(); }
        chunky(() => { q.translate(cx, by - hop); q.rotate(wob); q.scale(size * (1 + o * .06), size * (1 - o * .05)); q.fillStyle = 'rgba(0,0,0,.4)'; q.beginPath(); q.ellipse(0, hop, z * .62, z * .07, 0, 0, TAU); q.fill(); body(z, c); if (o > 0) { q.fillStyle = '#fff6d8'; q.fillRect(-z * .47, -z * .75, z * .94, z * .06); }
          q.save(); q.translate(o * z * .75, -z * .7 - Math.sin(o * 1.9) * z * 1.15); q.rotate(o * 1.5); lid(z, c); q.restore(); }); }
      if (o > .25) { const k = (o - .25) / .75, a = 1 - out, l = g.createRadialGradient(cx, my, 0, cx, my, Math.max(1, far * 1.5 * k * k)); l.addColorStop(0, `rgba(255,252,238,${a})`); l.addColorStop(.72, `rgba(255,232,180,${a})`); l.addColorStop(1, `rgba(255,205,120,${k >= 1 ? a : 0})`); g.fillStyle = l; g.fillRect(0, 0, W, H); }
      confetti(t - 800, my, (1 - out) * 2.2); } },
    // 2) นาฬิกาตีเที่ยงคืน แล้วกวาดเปิดหน้าใหม่ตามเข็ม
    clock: { swap: 1330, end: 2000, init() { burst(90, false); }, draw(t, out) {
      const r = z * .62, k = back(seg(t, 0, 300)), hit = t > 880, sp = ease(seg(t, 250, 880));
      if (!out) { dim(Math.min(.82, t / 320)); halo(cx, cy, r * 2.4, .3 + (hit ? .4 : 0)); }
      const cover = () => { const l = g.createRadialGradient(cx, cy, 0, cx, cy, far); l.addColorStop(0, '#ffe3a0'); l.addColorStop(.5, '#e9a94a'); l.addColorStop(1, '#8c3f2a'); g.fillStyle = l; };
      if (!out && t > 930) { cover(); pie(0, TAU * ease(seg(t, 930, 1330)) + .001); g.fill(); if (t >= 1330) g.fillRect(0, 0, W, H); } else if (out) { const a = TAU * ease(out); if (a < TAU - .01) { cover(); pie(a, TAU); g.fill(); g.strokeStyle = '#fff6d8'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * far * 1.3, cy - Math.cos(a) * far * 1.3); g.stroke(); } }
      if (hit) for (let i = 0; i < 3; i++) { const u = (t - 880) / 520 - i * .18; if (u > 0 && u < 1) { g.strokeStyle = `rgba(255,240,195,${1 - u})`; g.lineWidth = 8 * (1 - u); g.beginPath(); g.arc(cx, cy, r + u * far * .8, 0, TAU); g.stroke(); } }
      const s = k * (1 - ease(seg(out, .1, .7))); if (s > .02) chunky(() => { q.translate(cx + (hit && t < 1100 ? Math.sin(t / 14) * 5 : 0), cy); q.scale(s, s); const disc = (R1, c) => { q.fillStyle = c; q.beginPath(); q.arc(0, 0, R1, 0, TAU); q.fill(); };
        for (const m of [-1, 1]) { q.save(); q.rotate(m * .62); q.translate(0, -r * 1.13); disc(r * .24, '#c98a2c'); q.translate(-r * .05, -r * .04); disc(r * .15, '#ffd778'); q.restore(); }
        disc(r * 1.1, '#8a5a1c'); disc(r * 1.05, '#ffd778'); disc(r * .92, '#fff7e6'); q.fillStyle = '#4b1f26'; for (let i = 0; i < 12; i++) { q.save(); q.rotate(i / 12 * TAU); q.fillRect(-r * (i % 3 ? .018 : .035), -r * .84, r * (i % 3 ? .036 : .07), r * (i % 3 ? .1 : .17)); q.restore(); }
        const hand = (a, L, w, c) => { q.save(); q.rotate(a); q.fillStyle = c; q.fillRect(-w / 2, -L, w, L * 1.12); q.restore(); }; hand(-TAU / 6 * (1 - sp), r * .5, r * .09, '#4b1f26'); hand(-TAU * 2 * (1 - sp), r * .74, r * .055, '#c93643'); disc(r * .08, '#c93643'); });
      confetti(t - 880, cy, (1 - out) * 2); } },
    // 3) น้องแพะลากม่าน กระต่ายกับเพนกวินวิ่งตาม
    herd: { swap: 950, end: 1850, init() {}, draw(t, out) {
      const h = Math.min(H * .3, W * .42, 230), run = W + h * 1.5, a = out ? W + 40 : -h * .2 + (W + h * .2 + 40) * ease(seg(t, 60, 950)) ** 1.05, b = out ? -h * .3 + run * out : -h * 2, ground = H * .5 + h * .62;
      const x0 = Math.max(0, b), x1 = Math.min(W, a); if (x1 > x0) { const wave = 46; g.save(); g.beginPath(); g.moveTo(out ? x0 : 0, 0); g.lineTo(x1, 0); for (let y = 0; y <= H; y += 14) g.lineTo((out ? W : x1 + Math.sin(y / 40 + t / 70) * 11), y); if (out) for (let y = H; y >= 0; y -= 14) g.lineTo(x0 + Math.sin(y / 40 + t / 70) * 11, y); else g.lineTo(0, H); g.closePath(); g.clip();
        for (let x = -wave; x < W + wave; x += wave) { const l = g.createLinearGradient(x, 0, x + wave, 0); l.addColorStop(0, '#7c1525'); l.addColorStop(.45, '#d93a4b'); l.addColorStop(1, '#7c1525'); g.fillStyle = l; g.fillRect(x, 0, wave + 1, H); }
        g.fillStyle = '#ffd778'; g.fillRect(0, H - 26, W, 8); g.fillRect(0, 18, W, 6); g.font = '700 22px "Segoe UI Symbol",sans-serif'; g.globalAlpha = .55; for (let y = 70; y < H - 40; y += 84) for (let x = (y / 84 | 0) % 2 * 50 + 20; x < W; x += 100) g.fillText('★', x, y); g.restore(); }
      const pet = (kind, x, hh, off) => { const im = Tree.sprite(kind, Math.floor(t / 45 + off) % 8), w = hh * im.width / im.height, y = ground - Math.abs(Math.sin(t / 85 + off)) * hh * .16; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + w / 2, ground + 3, w * .4, 7, 0, 0, TAU); g.fill(); g.imageSmoothingEnabled = false; g.drawImage(im, x, y - hh, w, hh); };
      if (!out) pet('goat', a - h * .12, h, 0); else { pet('rabbit', b - h * .52, h * .62, 2); pet('penguin', b - h * 1.12, h * .62, 5); } } },
    // 4) ซองจดหมาย กระดาษขยายเต็มจอแล้วแยกเปิดบนล่าง
    letter: { swap: 1230, end: 1850, init() { this.hearts = Array.from({ length: 26 }, () => ({ x: (R() - .5) * z * 2, v: 160 + R() * 420, s: 16 + R() * 22, p: R() * TAU, c: R() * 7 | 0 })); }, draw(t, out) {
      const w = z * 1.25, h = w * .64, k = back(seg(t, 0, 280)), op = ease(seg(t, 320, 600)), up = ease(seg(t, 540, 820)), gr = seg(t, 800, 1230) ** 2.2;
      if (!out) { dim(Math.min(.8, t / 325)); halo(cx, cy, z * 1.7, .35);
        chunky(() => { q.translate(cx, cy + z * .2 + gr * H); q.scale(k, k); q.rotate(Math.sin(t / 60) * .035 * (1 - op)); const tri = (c, ...p) => { q.fillStyle = c; q.beginPath(); p.forEach(([x, y]) => q.lineTo(x * w, y * h)); q.fill(); };
          q.fillStyle = '#b9483a'; q.fillRect(-w / 2, -h / 2, w, h); const flap = () => tri(op > .5 ? '#c9513f' : '#f0705a', [-.5, -.5], [.5, -.5], [0, -.5 + .58 * (1 - 2 * op)]); if (op > .5) flap();
          if (gr <= 0) { q.fillStyle = '#fff7e4'; q.fillRect(-w * .44, -h * .42 - up * h * .72, w * .88, h * .84); q.fillStyle = '#e2b6a0'; for (let i = 0; i < 4; i++) q.fillRect(-w * .34, -h * .3 - up * h * .72 + i * h * .13, w * (i === 3 ? .4 : .68), h * .035); }
          tri('#ffe3cf', [-.5, -.5], [-.5, .5], [.04, .04]); tri('#f7d3bb', [.5, -.5], [.5, .5], [-.04, .04]); tri('#fff0e2', [-.5, .5], [.5, .5], [0, -.06]); if (op <= .5) { flap(); q.fillStyle = '#c93643'; q.beginPath(); q.arc(0, h * (-.5 + .56 * (1 - 2 * op)), w * .055, 0, TAU); q.fill(); } });
        if (gr > 0) { const pw = w * .88 + (W * 1.02 - w * .88) * gr, ph = h * .84 + (H * 1.02 - h * .84) * gr, py = (cy + z * .2 - h * .72) * (1 - gr) + cy * gr; g.fillStyle = '#fff7e4'; g.fillRect(cx - pw / 2, py - ph / 2, pw, ph); if (t >= 1230) g.fillRect(0, 0, W, H); }
      } else { const o = ease(out) * H * .56; for (const m of [0, 1]) { const y = m ? H / 2 + o : -o; g.fillStyle = '#fff7e4'; g.fillRect(0, y, W, H / 2); g.fillStyle = '#e9bd6c'; g.fillRect(0, m ? y : y + H / 2 - 5, W, 5); } }
      if (t > 600) for (const b of this.hearts) { const s = (t - 600) / 1000; g.globalAlpha = clamp((1 - out) * 2); g.fillStyle = COL[b.c]; g.font = `${b.s}px "Segoe UI Symbol",sans-serif`; g.fillText('♥', cx + b.x + Math.sin(t / 200 + b.p) * 16, cy - b.v * s * 1.5); } g.globalAlpha = 1; } },
    // 5) จรวดพลุพุ่งขึ้นแตก วงสีซ้อนกันเต็มจอ แล้วเปิดเป็นวงกลม
    rocket: { swap: 1130, end: 1750, init() { burst(150, false); }, draw(t, out) {
      if (!out) { dim(Math.min(.75, t / 340)); const k = ease(seg(t, 0, 520)), y = H + 40 + (cy - H - 40) * k;
        if (t < 540) { for (let i = 24; i >= 0; i--) { const yy = y + i * H * .014; g.globalAlpha = 1 - i / 25; g.fillStyle = i % 2 ? '#ffd16b' : '#ff8470'; g.beginPath(); g.arc(cx + Math.sin(t / 40 + i) * i * .5, yy, 11 * (1 - i / 28) + 2, 0, TAU); g.fill(); } g.globalAlpha = 1; halo(cx, y, z * .8, .7); }
        ['#ff5a63', '#ffa050', '#ffd16b', '#68b2ec', '#7e63d8', '#0b1f2f'].forEach((c, i) => { const r = far * 1.12 * ease(seg(t, 530 + i * 62, 820 + i * 62)); if (r > 0) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); } });
        if (t > 500 && t < 720) halo(cx, cy, far * .7, 1 - (t - 500) / 220, '255,250,230');
      } else { g.fillStyle = '#0b1f2f'; g.fillRect(0, 0, W, H); const r = far * 1.15 * ease(out); ['#7e63d8', '#68b2ec', '#ffd16b', '#ff5a63'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r + (4 - i) * 16, 0, TAU); g.fill(); }); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
      confetti(t - 530, cy, (1 - out) * 2); } },
    // 6) ปุ่มกลับ: ลูกหิมะปาใส่จอ แล้วไหลลง (สั้นกว่าแบบอื่น)
    snow: { swap: 560, end: 1150, init() { this.b = Array.from({ length: 46 }, () => ({ a: R() * TAU, d: Math.sqrt(R()) * far, r: far * (.12 + R() * .16), w: R() * 90 })); this.v = Array.from({ length: Math.ceil(W / 26) + 1 }, (_, i) => .75 + .35 * Math.abs(Math.sin(i * 1.7)) + R() * .3); }, draw(t, out) {
      if (!out) { const k = seg(t, 0, 260); if (k < 1) { const r = 8 + z * .5 * k * k, x = cx + (1 - k) * W * .3, y = cy + (1 - k) * H * .3 - Math.sin(k * Math.PI) * H * .16, l = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); l.addColorStop(0, '#fff'); l.addColorStop(1, '#b7d2e2'); g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
        else { g.fillStyle = '#eef6fa'; for (const b of this.b) { const u = seg(t, 260 + b.w, 430 + b.w); if (u) { g.beginPath(); g.arc(cx + Math.cos(b.a) * b.d * u, cy + Math.sin(b.a) * b.d * u, b.r * u + 20 * u, 0, TAU); g.fill(); } } g.beginPath(); g.arc(cx, cy, far * 1.05 * ease(seg(t, 270, 560)), 0, TAU); g.fill(); } }
      else { g.fillStyle = '#eef6fa'; const top = i => (H + 70) * out * out * this.v[i] * 1.35; g.beginPath(); g.moveTo(0, H); this.v.forEach((_, i) => { const x = i * 26, y = top(i); i ? g.quadraticCurveTo(x - 13, y + (i % 2 ? 26 : -26) * Math.min(1, out * 4), x, y) : g.lineTo(x, y); }); g.lineTo(W + 26, H); g.fill(); } } }
  };
  // เปลี่ยนหน้าแบบพอดี ๆ: หรี่ไฟแวบเดียว มีประกายทองเล็กน้อยจากจุดที่กด ใช้กับทุกปุ่ม ยกเว้นตอนคนรับเปิดกล่องครั้งแรก
  let px = 0, py = 0, sparks = [];
  FX.soft = { swap: 180, end: 560, init() { sparks = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU + R() * .4, v = 45 + R() * 60; return [Math.cos(a) * v, Math.sin(a) * v, 1.5 + R() * 2]; }); },
    draw(t) { const v = t < 180 ? t / 180 : Math.max(0, 1 - (t - 180) / 300), k = Math.min(1, t / 520), e = 1 - (1 - k) ** 3; g.fillStyle = `rgba(6,14,28,${.82 * v * v * (3 - 2 * v)})`; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd98a'; g.globalAlpha = 1 - k; for (const [x, y, r] of sparks) { g.beginPath(); g.arc(px + x * e, py + y * e + 18 * k * k, r * (1 - k * .6), 0, TAU); g.fill(); } g.globalAlpha = 1; } };
  return {
    names: Object.keys(FX),
    get busy() { return busy; },
    get hold() { return hold; }, // true = ยังไม่ถึงจังหวะสลับหน้า ให้ฉากต้นไม้พักก่อน
    run(e, swap, kind) {
      if (busy) return; if (still) return swap();
      const name = kind === 'gift' ? 'gift' : 'soft', fx = FX[name], b = e?.currentTarget?.getBoundingClientRect?.(); document.documentElement.style.setProperty('--dir', kind === 'snow' ? -1 : 1); px = b ? b.x + b.width / 2 : innerWidth / 2; py = b ? b.y + b.height / 2 : innerHeight / 2;
      busy = hold = true; const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cx = W / 2; cy = H / 2; z = Math.min(W * .46, H * .34, 270); far = Math.hypot(W, H) * .55;
      cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; cv.hidden = false; low.width = Math.ceil(W / PX); low.height = Math.ceil(H / PX); fx.init(); if (name === 'soft') Sfx.play('tick'); else Sfx.scene(name);
      const t0 = performance.now(); let swapped = false, base = 0;
      const frame = now => {
        let t = Math.max(0, now - t0 - base); if (!swapped && t > fx.swap) t = fx.swap; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
        if (t >= fx.end) { cv.hidden = true; busy = false; return; }
        try { fx.draw(t, swapped ? Math.max(.0001, (t - fx.swap) / (fx.end - fx.swap)) : 0); } catch (err) { console.error(err); }
        if (!swapped && t >= fx.swap) { const n = performance.now(); hold = false; swapped = true; base = now - t0 - fx.swap; try { swap(); } finally { base += performance.now() - n; } }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  };
})();
