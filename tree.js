// ฉากเปิด: ต้นไม้ หมี และคำว่า HAPPY NEW YEAR จากตัวอักษร: จุด 3D -> ฉายลงตาราง -> วาดเป็นตัวอักษร
window.Tree = (() => {
  const cv = document.getElementById('tree'), g = cv.getContext('2d'), R = Math.random, TAU = Math.PI * 2;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const COL = { pine: [52, 150, 98], frost: [190, 226, 210], bark: [142, 94, 60], red: [232, 62, 74], gold: [255, 206, 104],
    blue: [104, 178, 236], white: [222, 226, 230], pink: [255, 140, 160],
    violet: [190, 150, 255], lime: [150, 230, 110], orange: [255, 160, 80], brown: [186, 122, 70], cream: [250, 218, 170], ink: [34, 24, 26], slate: [74, 98, 146], moss: [40, 116, 78] };
  const LV = 14; // ระดับความสว่าง ยิ่งเยอะแสงเงายิ่งเนียน
  const RAIN = ['red', 'orange', 'gold', 'lime', 'blue', 'violet', 'pink'];
  const END = 11.6, LIT = 8.6, T0 = -2.2, DROP = [0, 5.4, 5.9], // LIT = ไฟติดทั้งต้น, DROP = หมีลงมา
    PITCH = .22, CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const GIFTS = [['violet', 'gold'], ['red', 'white'], ['lime', 'red']]
    .map(([box, bow], i) => { const x = (i - 1) * .3; return { x, z: 1.12, w: .25, h: [.24, .33, .27][i], box, bow }; });
  const pts = []; // spin = หมุนไปกับต้นไม้, b = เวลาที่เริ่มปรากฏ, l = ความสว่าง
  const add = (x, y, z, ch, col, b, l = .8, spin = 1) => pts.push({ x, y, z, ch, col, b, l, spin, tw: R() * TAU });
  const pick = s => s[R() * s.length | 0];
  const radius = f => { const p = f * 6 % 1; return .98 * (1 - f) * (1.12 - .42 * p) + .03; };

  const bulbs = Array.from({ length: 90 }, (_, i) => { const f = .02 + i / 90 * .9, a = -f * TAU * 6, r = .98 * (1 - f) * 1.14 + .05; return { x: Math.cos(a) * r, y: .24 + f * 2.05, z: Math.sin(a) * r, c: RAIN[i % 7], b: 5 + f * 1.8 }; });
  for (let i = 0; i < 5000; i++) { const f = 1 - Math.sqrt(R()), a = R() * TAU, r = radius(f) * .74; add(Math.cos(a) * r, .2 + f * 2.05, Math.sin(a) * r, pick('/\\|x'), 'moss', f * 4 + .3, .1 + R() * .14); } // เงาด้านในพุ่ม
  for (let T = 0; T < 12; T++) { // กิ่งสน 12 ชั้น ปลายกิ่งห้อยลง มีหิมะเกาะด้านบน
    const f = T / 12.4, big = 1.1 * (1 - f) + .05, n = 400 + 2700 * big | 0, k = 9 + T % 3 * 2;
    for (let i = 0; i < n; i++) { const a = R() * TAU, u = Math.sqrt(R()), c = Math.cos(a * k + T * 1.7), w = big * (.86 + .14 * c) * u, under = R() ** 2;
      let x = Math.cos(a) * w, z = Math.sin(a) * w, y = .33 + f * 2.05 - .19 * u * u * (.5 + big * .5) - under * .085 + .012 * c, col = 'pine', l = .24 + .8 * u * u * (1 - under * .75) + c * .1 + R() * .12, h = pick('/\\^xAYv|');
      if (u > .5 && under < .1 && c > -.5 && R() < .5) { col = 'frost'; l = .72 + R() * .3; h = pick('*^x'); }
      else for (const q of bulbs) if ((q.x - x) ** 2 + (q.y - y) ** 2 + (q.z - z) ** 2 < .0085) { if (R() < .5) { col = q.c; l = .42 + R() * .2; } break; } // แสงไฟอาบใบสน
      add(x, y, z, h, col, f * 4 + R() * .5, l); } }
  for (let i = 0; i < 700; i++) { const a = R() * TAU; add(Math.cos(a) * .13, R() * .3, Math.sin(a) * .13, pick('|#H'), 'bark', R() * .4); }
  for (let i = 0; i < 1800; i++) {
    const f = i / 1800 * .95, a = f * TAU * 5, r = .98 * (1 - f) * 1.1 + .05;
    add(Math.cos(a) * r, .26 + f * 2.05 + R() * .035, Math.sin(a) * r, pick('~=s'), i % 9 ? 'red' : 'gold', 4 + f * 2.4, 1);
  }
  for (let i = 0; i < 38; i++) {
    const f = .04 + i / 38 * .84, a = i * 2.4, r = .98 * (1 - f) * 1.12 + .05, col = RAIN[i % 7];
    for (let j = 0; j < 150; j++) { // ลูกบอลแก้ว มีเงาและจุดสะท้อนแสง
      const u = R() * TAU, v = Math.acos(2 * R() - 1), q = .064, nx = Math.sin(v) * Math.cos(u), ny = Math.cos(v), nz = Math.sin(v) * Math.sin(u), out = nx * Math.cos(a) + nz * Math.sin(a), e = out * .75 + ny * .6; if (out < -.2) continue;
      add(Math.cos(a) * r + q * nx, .22 + f * 2.05 + q * ny, Math.sin(a) * r + q * nz, pick('O0@8'), e > .9 ? 'white' : col, 6 + i * .045, e > .9 ? 1.3 : .28 + .72 * Math.max(0, e));
    }
  }
  for (let i = 0; i < 1500; i++) { // ดาวยอดต้น
    const a = R() * TAU, k = Math.abs(((a / TAU * 5) % 1) - .5) * 2, r = Math.sqrt(R()) * (.09 + .13 * k ** 1.5);
    add(Math.sin(a) * r, 2.4 + Math.cos(a) * r, (R() - .5) * .07, pick('*+#'), 'gold', 8.6 + r, 1.1);
  }
  GIFTS.forEach((q, i) => { const first = pts.length;
    const b = 6.3 + i * .22, n = .015;
    for (let x = -q.w / 2; x <= q.w / 2; x += n) {
      const cross = Math.abs(x) < .035;
      for (let y = 0; y <= q.h; y += n) {
        const band = Math.abs(y - q.h * .55) < .025;
        add(q.x + x, y, q.z + q.w / 2, cross || band ? '#' : pick('%&8'), cross || band ? q.bow : q.box, b + y, (cross || band ? .92 : .66) * (1.12 - .5 * Math.abs(x / q.w + .22)) * (y > q.h * .8 ? 1.12 : y > q.h * .76 ? .4 : .62 + .45 * y / q.h), 0);
      }
      for (let z = -q.w / 2; z <= q.w / 2; z += n) add(q.x + x, q.h, q.z + z, cross ? '#' : '=', cross ? q.bow : q.box, b + .35, 1, 0);
    }
    for (let j = 0; j < 300; j++) { const t = j / 300 * TAU; // โบว์
      add(q.x + Math.sin(t) * .11, q.h + .055 + Math.sin(2 * t) * .05, q.z + q.w / 2, '@', q.bow, b + .5, 1.1, 0); }
    for (let k = first; k < pts.length; k++) pts[k].gift = i + 1;
  });
  // ไฟกะพริบหลากสีพันรอบต้น
  for (const q of bulbs) for (let k = 0; k < 7; k++) add(q.x * 1.02 + (R() - .5) * .035, q.y + (R() - .5) * .035, q.z * 1.02 + (R() - .5) * .035, 'o', k ? q.c : 'white', q.b, 1.35);
  // หมี: ประกอบจากทรงรี วาดเฉพาะผิวด้านหน้า แสงมาจากซ้ายบน
  function bear(bx, bz, k, fur, light, scarf, b, wave) { const id = wave ? 2 : 1;
    const part = (x, y, z, rx, ry, rz, col, l = 1, chars = '%&8#', arm = 0) => { const n = 6200 * (rx * ry) / .05 * k * k + 120 | 0;
      for (let i = 0; i < n; i++) { const u = R() * TAU, nz = R(), q = Math.sqrt(1 - nz * nz), nx = Math.cos(u) * q, ny = Math.sin(u) * q;
        add(bx + (x + nx * rx) * k, (y + ny * ry) * k, bz + (z + nz * rz) * k, pick(chars), col, b, l * (.14 + .86 * Math.max(0, .78 * nz + .48 * ny - .36 * nx) + .14 * (1 - nz) ** 3 + (R() - .5) * (col === fur ? .2 : .06)), 0);
        const p = pts[pts.length - 1]; p.bear = id; p.eye = l === .5; if (arm) { p.arm = arm; p.px = bx + .2 * k; p.py = .5 * k; } } };
    part(0, .3, 0, .27, .3, .2, fur); part(0, .27, .1, .17, .2, .13, light);                       // ตัว พุง
    part(-.2, .07, .2, .12, .1, .12, fur); part(.2, .07, .2, .12, .1, .12, fur);                  // ขา
    part(-.2, .08, .3, .065, .06, .03, light); part(.2, .08, .3, .065, .06, .03, light);          // อุ้งเท้า
    part(-.27, .34, .1, .085, .16, .09, fur);                                                      // แขนซ้าย
    wave ? part(.33, .64, .06, .085, .17, .09, fur, 1.05, '%&8#', 1) : part(.27, .34, .1, .085, .16, .09, fur);
    part(-.22, 1.02, 0, .105, .105, .06, fur); part(.22, 1.02, 0, .105, .105, .06, fur); part(-.22, 1.02, .05, .055, .055, .03, light, 1.1); part(.22, 1.02, .05, .055, .055, .03, light, 1.1); // หู
    part(0, .8, .05, .27, .23, .2, fur, 1.05); part(0, .72, .22, .12, .09, .08, 'cream', 1.05);       // หัว ปาก
    part(-.105, .85, .28, .036, .044, .02, 'ink', .5, '@'); part(.105, .85, .28, .036, .044, .02, 'ink', .5, '@'); part(-.117, .867, .32, .011, .013, .006, 'white', 1.5, '*'); part(.093, .867, .32, .011, .013, .006, 'white', 1.5, '*'); part(-.012, .772, .37, .014, .008, .005, 'white', 1.2, '*'); part(0, .76, .34, .045, .03, .02, 'ink', 1, '@'); // ตา จมูก
    part(-.17, .755, .24, .04, .028, .02, 'pink', 1.1, 'o'); part(.17, .755, .24, .04, .028, .02, 'pink', 1.1, 'o');                                  // แก้ม
    part(0, .575, .1, .24, .05, .2, scarf, 1.15, '=#'); part(.09, .46, .27, .045, .11, .03, scarf, 1.15, '=#');                                       // ผ้าพันคอ
  }
  bear(-.74, .95, .88, 'brown', 'cream', 'red', DROP[1], 0); bear(.7, .95, .8, 'white', 'pink', 'blue', DROP[2], 1);
  for (let i = 0; i < 1500; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 1.75; add(Math.cos(a) * r, 0, Math.sin(a) * r, pick('.,:'), 'frost', R() * 1.2, .5); }

  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), l = q.createRadialGradient(16, 16, 0, 16, 16, 16); l.addColorStop(0, '#ffffff'); l.addColorStop(.35, '#ffffffb0'); l.addColorStop(1, '#ffffff00'); q.fillStyle = l; q.fillRect(0, 0, 32, 32); return c; })(); // เกล็ดหิมะนุ่ม
  let letters = [], bloom, bg2, W, H, s, cx, cy, cw, ch, nx, ny, zb, cell, atlas, tint, slot, tw, th, layer, lg, img, px, back, flakes, dpr;
  function project(x, y, z) {
    const d = z * CP + y * SP, k = 5 / (5 - d);
    return [cx + x * s * k, cy - (y * CP - z * SP) * s * k, d];
  }
  // รวมตัวอักษรทุกแบบไว้ในภาพเดียว (atlas) แล้วคัดลอกพิกเซลเองตอนวาด เร็วกว่าสั่ง drawImage ทีละตัวมาก
  function buildAtlas() {
    const keys = new Set(pts.map(p => p.ch + p.col));
    for (const c in COL) for (const h of '*+.#%&@') keys.add(h + c);
    tw = Math.ceil(cw * 1.6 * dpr); th = Math.ceil(ch * 1.3 * dpr); slot = new Map();
    const a = document.createElement('canvas'); a.width = tw * LV; a.height = th * keys.size;
    const q = a.getContext('2d', { willReadFrequently: true }); q.font = `700 ${ch * dpr}px Consolas,Menlo,monospace`; q.textAlign = 'center'; q.textBaseline = 'middle';
    let row = 0; tint = new Uint32Array(keys.size * LV); // สีเนื้อด้านหลังตัวอักษร ทำให้วัตถุทึบ ไม่เห็นฉากทะลุ
    for (const k of keys) {
      slot.set(k, row);
      for (let lv = 0; lv < LV; lv++) { q.fillStyle = `rgb(${COL[k.slice(1)].map(v => Math.min(255, v * (.2 + lv * .115)) | 0)})`; q.fillText(k[0], (lv + .5) * tw, (row + .5) * th);
        if (!'.,:'.includes(k[0])) { const [R1, G1, B1] = COL[k.slice(1)].map(v => Math.min(255, v * (.2 + lv * .115) * .6) | 0); tint[row * LV + lv] = 0xff000000 | B1 << 16 | G1 << 8 | R1; } }
      row++;
    }
    atlas = new Uint32Array(q.getImageData(0, 0, a.width, a.height).data.buffer);
    layer = document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height;
    lg = layer.getContext('2d'); img = lg.createImageData(cv.width, cv.height); px = new Uint32Array(img.data.buffer);
  }
  function blit(id, x0, y0) {
    const aw = tw * LV, bw = cv.width, bh = cv.height, sx = id % LV * tw, sy = (id / LV | 0) * th;
    for (let y = 0; y < th; y++) {
      const Y = y0 + y; if (Y < 0 || Y >= bh) continue;
      for (let x = 0; x < tw; x++) {
        const v = atlas[(sy + y) * aw + sx + x], X = x0 + x;
        if (!v || X < 0 || X >= bw) continue; const n = Y * bw + X, o = px[n], a = v >>> 24;
        if (!(o >>> 24) || a > 250) { px[n] = v; continue; } const k = a / 255, m = 1 - k; // ผสมขอบตัวอักษรกับสีเนื้อ
        px[n] = 0xff000000 | ((v >> 16 & 255) * k + (o >> 16 & 255) * m) << 16 | ((v >> 8 & 255) * k + (o >> 8 & 255) * m) << 8 | ((v & 255) * k + (o & 255) * m);
      }
    }
  }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const low = document.querySelector('main:not([hidden]) .low:not([hidden])'), base = W >= 900 ? H - 26 : low ? low.offsetTop : H * .75, y1 = W > 640 ? 14 : document.getElementById('home').hidden ? 62 : 20, one = W > 640, wide = W >= 900;
    const th = Math.min(H * .085, W * (one ? .075 : .138)), top = y1 + th * (one ? 1.25 : 2.35); // พื้นที่ของคำว่า HAPPY NEW YEAR
    s = Math.min(W / (wide ? 4.6 : 2.72), (base - top - 4) / 3.32); cx = wide ? W * .68 : W / 2; cy = (top + base) / 2 + s * 1.23;
    cw = Math.max(2.4, s * .0165); ch = cw * 1.6; nx = Math.ceil(W / cw); ny = Math.ceil(H / ch);
    bloom = document.createElement('canvas'); bloom.width = Math.ceil(W / 5); bloom.height = Math.ceil(H / 5); bg2 = bloom.getContext('2d'); bg2.imageSmoothingQuality = 'high';
    zb = new Float32Array(nx * ny); cell = new Int32Array(nx * ny); buildAtlas();
    back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height;
    const b = back.getContext('2d'); b.scale(dpr, dpr);
    let sd = 21; const rr = () => (sd = sd * 16807 % 2147483647) / 2147483647, hz = project(0, 0, -1.9)[1];
    let l = b.createLinearGradient(0, 0, 0, hz); l.addColorStop(0, '#040a16'); l.addColorStop(.6, '#0c2336'); l.addColorStop(1, '#1f4654'); b.fillStyle = l; b.fillRect(0, 0, W, hz + 2);
    b.fillStyle = '#e8f0f2'; for (let i = 0; i < 170; i++) { b.globalAlpha = .1 + rr() ** 3 * .8; const q = .6 + rr() * 1.1; b.beginPath(); b.arc(rr() * W, rr() * hz * .85, q, 0, TAU); b.fill(); } b.globalAlpha = 1;
    const mx = W * (wide ? .3 : .87), my = wide ? H * .24 : top + 34, mr = wide ? 34 : 19; // พระจันทร์
    l = b.createRadialGradient(mx, my, mr * .5, mx, my, mr * 7); l.addColorStop(0, '#dfeaf055'); l.addColorStop(.3, '#a9c6d322'); l.addColorStop(1, '#a9c6d300'); b.fillStyle = l; b.fillRect(0, 0, W, H);
    l = b.createRadialGradient(mx - mr * .3, my - mr * .3, 0, mx, my, mr); l.addColorStop(0, '#fdfbef'); l.addColorStop(1, '#cfd6d2'); b.fillStyle = l; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
    b.fillStyle = '#a9b3b340'; for (const [u, v, q] of [[-.3, -.1, .24], [.28, .3, .2], [.2, -.4, .13], [-.15, .45, .12]]) { b.beginPath(); b.arc(mx + u * mr, my + v * mr, q * mr, 0, TAU); b.fill(); }
    for (const [hh, c1, c2, st] of [[.26, '#3d6473', '#23495a', 120], [.16, '#234a5a', '#183a49', 80]]) { // ภูเขาหิมะ
      const pk = []; for (let x = -st; x < W + st * 2; x += st * (.7 + rr() * .6)) pk.push([x, hz - H * hh * (.45 + rr() * .55)]);
      l = b.createLinearGradient(0, hz - H * hh, 0, hz); l.addColorStop(0, c1); l.addColorStop(1, c2); b.fillStyle = l; b.beginPath(); b.moveTo(-st, hz + 2); pk.forEach((p, i) => { b.lineTo(p[0], p[1]); const n = pk[i + 1]; if (n) b.lineTo((p[0] + n[0]) / 2 + rr() * 12, Math.max(p[1], n[1]) + H * hh * .24); }); b.lineTo(W + st, hz + 2); b.fill();
      b.fillStyle = '#c4d9de3d'; for (const p of pk) { const q = st * .2; b.beginPath(); b.moveTo(p[0], p[1]); b.lineTo(p[0] - q, p[1] + q * .9); b.lineTo(p[0] - q * .4, p[1] + q * .65); b.lineTo(p[0], p[1] + q * 1.1); b.lineTo(p[0] + q * .45, p[1] + q * .7); b.lineTo(p[0] + q, p[1] + q); b.fill(); } }
    for (const [c, k, gap] of [['#16343f', .55, 11], ['#0c232d', 1, 19]]) for (let x = -10; x < W + 20; x += gap * (.6 + rr() * .8)) { const q = (26 + rr() * 34) * k * Math.max(.8, H / 900), y = hz + 5; b.fillStyle = c; b.beginPath(); for (let i = 0; i < 4; i++) { const yy = y - q * i * .22, w = q * .27 * (1 - i * .2); b.moveTo(x, yy - q * .42); b.lineTo(x - w, yy); b.lineTo(x + w, yy); } b.fill(); } // ป่าสน
    l = b.createLinearGradient(0, hz - H * .1, 0, hz + 6); l.addColorStop(0, '#8fb4bd00'); l.addColorStop(1, '#8fb4bd2e'); b.fillStyle = l; b.fillRect(0, hz - H * .1, W, H * .1 + 6); // หมอก
    l = b.createLinearGradient(0, hz, 0, H); l.addColorStop(0, '#3a6473'); l.addColorStop(.3, '#234b5b'); l.addColorStop(1, '#0d2430'); b.fillStyle = l; b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) b.lineTo(x, hz + 3 + Math.sin(x / 90) * 3 + Math.sin(x / 37) * 1.5); b.lineTo(W, H); b.fill(); // พื้นหิมะ
    b.save(); b.translate(cx, cy + s * .2); b.scale(1, .3); l = b.createRadialGradient(0, 0, 0, 0, 0, s * 2); l.addColorStop(0, '#ffc98a66'); l.addColorStop(.5, '#ffb07026'); l.addColorStop(1, '#ffb07000'); b.fillStyle = l; b.beginPath(); b.arc(0, 0, s * 2, 0, TAU); b.fill(); b.restore(); // แสงไฟบนหิมะ
    const shade = (x, z, w, a) => { const p = project(x, 0, z); b.save(); b.translate(p[0] + w * s * .16, p[1] + 2); b.scale(1, .24); const q = b.createRadialGradient(0, 0, 0, 0, 0, w * s); q.addColorStop(0, `rgba(3,12,18,${a})`); q.addColorStop(.6, `rgba(3,12,18,${a * .6})`); q.addColorStop(1, 'rgba(3,12,18,0)'); b.fillStyle = q; b.beginPath(); b.arc(0, 0, w * s, 0, TAU); b.fill(); b.restore(); };
    shade(0, 0, 1.35, .7); shade(-.74, 1, .56, .85); shade(.7, 1, .54, .85); for (const q of GIFTS) shade(q.x, q.z + .1, .27, .8);
    b.fillStyle = '#e9f4f6'; for (let i = 0; i < 160; i++) { b.globalAlpha = .08 + rr() * .3; b.fillRect(rr() * W, hz + 8 + rr() * (H - hz), 1.2, 1.2); } b.globalAlpha = 1;
    l = b.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .45, W / 2, H / 2, Math.max(W, H) * .75); l.addColorStop(0, '#02060c00'); l.addColorStop(1, '#02060c99'); b.fillStyle = l; b.fillRect(0, 0, W, H);
    flakes = Array.from({ length: Math.min(190, W * H / 3600 | 0) }, () => { const z = R() ** 2.2; return { x: R() * W, y: R() * H, v: 16 + z * 70, p: R() * TAU, r: .8 + z * 4.2, a: .75 - z * .35, w: 6 + z * 16 }; });
    // แปลงคำอวยพรเป็นช่องตัวอักษร ตัวละสี
    letters = []; const rows = one ? ['HAPPY NEW YEAR'] : ['HAPPY', 'NEW YEAR'], m = document.createElement('canvas'); m.width = nx; m.height = ny; const q = m.getContext('2d', { willReadFrequently: true });
    let n = 0; rows.forEach((row, ri) => { q.font = `900 ${th * 1.2}px Kanit,Arial,sans-serif`; const gap = th * .1, w = [...row].reduce((v, c) => v + q.measureText(c).width + gap, -gap); let x = W / 2 - w / 2; const y = y1 + th * (.6 + ri * 1.12);
      for (const c of row) { const cwid = q.measureText(c).width; if (c !== ' ') { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, nx, ny); q.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0); q.font = `900 ${th * 1.2}px Kanit,Arial,sans-serif`; q.textBaseline = 'middle'; q.fillText(c, x, y);
          const d = q.getImageData(0, 0, nx, ny).data; for (let i = 0; i < nx * ny; i++) if (d[i * 4 + 3] > 105) letters.push({ x: (i % nx + .5) * cw, y: ((i / nx | 0) + .5) * ch, c: RAIN[n % 7], b: 9 + n * .11, ch: pick('#%&@'), n }); n++; }
        x += cwid + gap; } });
  }
  // ---------- สัตว์ปีใหม่ (ปีมะแม) วาดจากแผนที่สี แตะแล้ววิ่งหนี ----------
  // แต่ละชิ้นเป็นทรงรี: [x, y, z, กว้าง, สูง, สี, เอียง, จังหวะขา]  (y นับจากพื้น หันขวา)
  const leg = (x, y, r, h, c, hoof, off, z = 0) => [[x, y, z, r, h, c, 0, off], [x + .6, 3, z + .5, r + .8, 3.2, hoof, 0, off]];
  const KIND = {
    goat: { w: 100, h: 94, parts: [...leg(27, 15, 3.6, 15, 'cream', 'brown', 2, -9), ...leg(66, 15, 3.6, 15, 'cream', 'brown', 4, -9), [9, 57, 0, 5, 8, 'white', .7], [42, 43, 0, 31, 17, 'white'], [20, 43, 1, 14, 15, 'white'], [62, 45, 2, 14, 16, 'white'], ...leg(19, 15, 4, 15, 'white', 'brown', 0, 6), ...leg(59, 15, 4, 15, 'white', 'brown', 3, 6),
      [71, 59, 3, 9, 16, 'white', -.5], [73, 88, 1, 3, 10, 'gold', .75], [79, 88, 4, 3, 11, 'gold', .5], [82, 72, 5, 12, 8, 'white', -.35], [91, 67, 7, 7, 5.5, 'cream', -.3], [97, 68, 11, 2, 1.6, 'pink'], [70, 73, 9, 8, 3, 'pink', .35], [88, 56, 4, 2.6, 7, 'cream', .1], [84, 75, 16, 2, 2.3, 'ink'], [70, 52, 13, 10, 3.6, 'red', -.45], [75, 45, 17, 3.4, 3.6, 'gold']] },
    deer: { w: 104, h: 122, parts: [...leg(27, 20, 3, 21, 'brown', 'ink', 2, -9), ...leg(66, 20, 3, 21, 'brown', 'ink', 4, -9), [7, 60, 0, 4, 7, 'cream', .6], [42, 54, 0, 30, 15, 'brown'], [20, 55, 1, 14, 15, 'brown'], [63, 57, 2, 13, 16, 'brown'], [42, 43, 3, 21, 6, 'cream'], ...leg(18, 20, 3.5, 21, 'brown', 'ink', 0, 6), ...leg(60, 20, 3.5, 21, 'brown', 'ink', 3, 6),
      [73, 74, 3, 8, 20, 'brown', -.4], [66, 62, 9, 5, 11, 'cream', -.3], [73, 108, 1, 1.7, 13, 'cream', .35], [66, 112, 1, 1.5, 8, 'cream', 1], [87, 109, 2, 1.7, 13, 'cream', -.25], [93, 112, 2, 1.5, 7, 'cream', -.9], [84, 93, 5, 12, 8, 'brown', -.3], [94, 88, 7, 7, 5, 'cream', -.25], [100, 89, 12, 3, 2.8, 'red'], [73, 97, 9, 8, 3, 'cream', .4], [86, 96, 16, 2, 2.4, 'ink'],
      ...[[28, 60], [37, 63], [47, 60], [33, 53], [20, 62]].map(([x, y]) => [x, y, 14, 1.8, 1.6, 'cream'])] },
    rabbit: { w: 72, h: 74, parts: [[5, 22, 2, 6.5, 6.5, 'white'], [29, 21, 0, 22, 17, 'white'], [44, 21, 2, 11, 14, 'white'], [17, 17, 6, 13, 14, 'white'], [20, 4, 9, 11, 4, 'cream', 0, 0], [47, 5, 9, 8, 4, 'cream', 0, 3], [55, 57, 1, 4, 15, 'white', -.12], [47, 57, 6, 4.4, 15, 'white', .25], [47, 57, 9, 2, 11, 'pink', .25], [54, 37, 7, 13, 11.5, 'white'], [61, 33, 11, 6, 5, 'cream'], [66, 35, 16, 2, 1.7, 'pink'], [57, 40, 18, 2.3, 2.9, 'ink'], [51, 33, 15, 3, 2, 'pink']] },
    penguin: { w: 52, h: 76, parts: [[19, 3, 6, 8, 3.2, 'orange', 0, 0], [33, 3, 6, 8, 3.2, 'orange', 0, 3], [25, 31, 0, 18, 27, 'slate'], [29, 28, 9, 13, 21, 'white'], [26, 60, 4, 14, 13, 'slate'], [31, 58, 10, 9, 8, 'white'], [42, 57, 13, 7, 3, 'orange', -.1], [33, 62, 20, 2, 2.5, 'ink'], [26, 47, 15, 15, 3.8, 'red'], [20, 38, 18, 3.6, 8, 'red', .15], [10, 33, 12, 4.2, 15, 'slate', -.3, 9]] },
    bird: { w: 60, h: 40, parts: [[9, 18, 0, 11, 3, 'blue', .2], [29, 17, 0, 17, 9.5, 'blue'], [32, 13, 4, 12, 6.5, 'orange'], [45, 24, 4, 8, 7.5, 'blue'], [54, 23, 5, 4.5, 2, 'gold'], [47, 26, 13, 1.7, 2, 'ink'], [25, 22, 10, 13, 6, 'violet', .3, 8]] } };
  let animals = [], sparks = [];
  const ptr = { x: -999, y: -999, on: false, down: false, moved: 0 }, jump = [0, -9, -9], shake = { b: -9 };
  const boxOf = a => { const f = KIND[a.k], p = a.p; return { x: a.x, y: a.y - f.h * p, w: f.w * p, h: f.h * p }; };
  function herd() { const kinds = W < 640 ? ['goat', 'rabbit', 'penguin', 'bird', 'bird'] : ['goat', 'rabbit', 'penguin', 'deer', 'goat', 'bird', 'bird', 'bird'], p = Math.min(1.12, Math.max(.76, W * .00092));
    animals = kinds.map((k, i) => ({ k, p: p * (k === 'bird' ? .85 : k === 'deer' ? 1.1 : 1), x: W * ((i * .27 + .08) % 1), y: 0, air: k === 'bird', alt: .2 + i * .37 % .4, dir: i % 2 ? 1 : -1, v: 14 + i * 3, flee: 0, wait: 0, rest: 0, ph: i * 1.7, vy: 0 })); }
  function scare(a, x) { a.dir = a.x + boxOf(a).w / 2 >= x ? 1 : -1; a.flee = 2.4; a.rest = 0; a.scared = t; if (a.air) a.alt = .1 + R() * .45; const b = boxOf(a); for (let i = 0; i < 7; i++) spark(b.x + b.w / 2, b.y + b.h, (R() - .5) * 90 - a.dir * 50, -R() * 70, 'white', '.', .7); }
  function spark(x, y, vx, vy, c, h, life = 1, size = 15) { if (sparks.length < 320) sparks.push({ x, y, vx, vy, c, h, b: t, life, size }); }
  function pop(x, y, chars, n = 26) { for (let i = 0; i < n; i++) { const a = R() * TAU, v = 50 + R() * 150; spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, RAIN[i % 7], pick(chars), .8 + R() * .7, 13 + R() * 9); } }
  function moveAnimals(dt) { for (const a of animals) { const b = boxOf(a);
      if (a.wait > 0) { a.wait -= dt; continue; }
      let v = a.v; if (a.flee > 0) { a.flee -= dt; v = a.air ? 330 : 270; }
      else if (ptr.on && Math.hypot(ptr.x - b.x - b.w / 2, ptr.y - b.y - b.h / 2) < b.w * .9) { a.dir = b.x + b.w / 2 >= ptr.x ? 1 : -1; v = 85; } // เมาส์เข้าใกล้: เดินเลี่ยง
      else if (!a.air) { if (a.rest > 0) { a.rest -= dt; v = 0; } else if (R() < dt * .12) a.rest = 1.5 + R() * 2; }
      a.go = v; a.x += a.dir * v * dt; a.ph += dt * (v ? 3 + v * .05 : 0);
      if (a.x > W + 20 || a.x < -b.w - 20) { a.x = a.dir > 0 ? -b.w - 10 : W + 10; if (a.flee > 0) { a.flee = 0; a.wait = 1 + R() * 1.5; } }
      const goal = a.air ? H * a.alt + Math.sin(t * 1.4 + a.v) * 10 : H - 5 - Math.abs(Math.sin(a.ph)) * (a.k === 'rabbit' ? 13 : a.flee > 0 ? 16 : 2); a.y = a.air && a.y ? a.y + (goal - a.y) * Math.min(1, dt * 2.5) : goal; } }
  function animalShadows() { for (const a of animals) if (!a.air && a.wait <= 0) { const b = boxOf(a); g.fillStyle = '#020a1088'; g.beginPath(); g.ellipse(b.x + b.w * .5, H - 5, b.w * .42, 4.5, 0, 0, TAU); g.fill(); } }
  function drawAnimals() { for (const a of animals) { if (a.wait > 0) continue; const b = boxOf(a), run = a.flee > 0 ? 9 : 4.5, step = a.go || a.air ? 1 : 0;
      const ps = KIND[a.k].parts.map(([x, y, z, rx, ry, c, rot = 0, off]) => { if (off === 8) { const w = Math.sin(t * (a.flee > 0 ? 26 : 11) + a.v); rot += w * .5; y += w * 7; ry *= .7 + Math.abs(w) * .7; } else if (off === 9) rot -= Math.abs(Math.sin(t * (a.flee > 0 ? 18 : 3))) * (a.flee > 0 ? 1 : .2); else if (off !== undefined && step) { const w = Math.sin(a.ph * 2 + off); x += w * run * (y < 6 ? 1.25 : .5); if (y < 6) y += Math.max(0, Math.cos(a.ph * 2 + off)) * run * .6; } return [x, y, z, rx, ry, c, Math.cos(rot), Math.sin(rot), Math.min(rx, ry)]; });
      for (let y = Math.floor(b.y / ch); y * ch < b.y + b.h; y++) for (let x = Math.floor(b.x / cw) - 2; x * cw < b.x + b.w + 6; x++) {
        let px0 = ((x + .5) * cw - b.x) / a.p; const py = (b.y + b.h - (y + .5) * ch) / a.p; if (a.dir < 0) px0 = KIND[a.k].w - px0; let best = -99, col, l = 0;
        for (const [ex, ey, z, rx, ry, c, co, si, m] of ps) { const dx = px0 - ex, dy = py - ey, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, q = 1 - u * u - v * v; if (q <= 0) continue; const nz = Math.sqrt(q), d = z + nz * m; if (d <= best) continue;
          best = d; col = c; const ny = v * co + u * si, nx = (u * co - v * si) * a.dir; l = .2 + .85 * Math.max(0, .62 * nz + .66 * ny - .32 * nx); if (z < -5) l *= .5; }
        if (col) put((x + .5) * cw, (y + .5) * ch, 40, '#%&@'[(x * 7 + y * 3) & 3], col, col === 'ink' ? .5 : l + ((x * 13 + y * 7) % 5) * .018); } } }
  const spriteCache = {};
  function sprite(k, i) { // ภาพสัตว์วิ่ง 8 จังหวะ ใช้ในเอฟเฟกต์เปลี่ยนหน้า
    const key = k + i; if (spriteCache[key]) return spriteCache[key]; const { w, h, parts } = KIND[k], S = .7, c = document.createElement('canvas'); c.width = w * S + 8; c.height = h * S + 4 | 0; const q = c.getContext('2d'), im = q.createImageData(c.width, c.height), ph = i / 8 * TAU;
    const ps = parts.map(([x, y, z, rx, ry, col, rot = 0, off]) => { if (off === 9) rot -= Math.abs(Math.sin(ph)); else if (off !== undefined && off !== 8) { const v = Math.sin(ph + off); x += v * 9 * (y < 6 ? 1.25 : .5); if (y < 6) y += Math.max(0, Math.cos(ph + off)) * 5; } return [x, y, z, rx, ry, col, Math.cos(rot), Math.sin(rot), Math.min(rx, ry)]; });
    for (let Y = 0; Y < c.height; Y++) for (let X = 0; X < c.width; X++) { const x = (X - 3) / S, y = (c.height - 1 - Y) / S; let best = -99, col, l = 0;
      for (const [ex, ey, z, rx, ry, cc, co, si, m] of ps) { const dx = x - ex, dy = y - ey, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, e = 1 - u * u - v * v; if (e <= 0) continue; const nz = Math.sqrt(e), d = z + nz * m; if (d <= best) continue; best = d; col = cc; l = .3 + .85 * Math.max(0, .62 * nz + .66 * (v * co + u * si) - .32 * (u * co - v * si)); if (z < -5) l *= .55; }
      if (col) { const o = (Y * c.width + X) * 4; COL[col].forEach((v, n) => im.data[o + n] = v * l * 1.05); im.data[o + 3] = 255; } }
    q.putImageData(im, 0, 0); return spriteCache[key] = c; }
  function drawSparks() { g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const k of sparks) { const a = t - k.b; g.globalAlpha = Math.max(0, 1 - a / k.life); g.fillStyle = `rgb(${COL[k.c]})`; g.font = `700 ${k.size}px Consolas,"Segoe UI Symbol",monospace`; g.fillText(k.h, k.x + k.vx * a, k.y + k.vy * a + 90 * a * a); }
    for (const a of animals) if (t - a.scared < .7 && a.wait <= 0) { const b = boxOf(a); g.globalAlpha = 1; g.fillStyle = '#ffd16b'; g.font = '800 22px Kanit,sans-serif'; g.fillText('!', b.x + b.w * (a.dir > 0 ? .8 : .2), b.y - 12); }
    g.globalAlpha = 1; g.textAlign = 'start'; g.textBaseline = 'alphabetic'; sparks = sparks.filter(k => t - k.b < k.life); }
  let ongift = null; const giftBox = i => { const q = GIFTS[i], a = project(q.x - q.w / 2, q.h + .14, q.z + q.w / 2), b = project(q.x + q.w / 2, 0, q.z + q.w / 2); return [a[0] - 3, a[1] - 4, b[0] + 3, b[1] + 8]; };
  function tap(x, y) {
    const a = animals.find(a => { const b = boxOf(a); return a.wait <= 0 && x > b.x - 14 && x < b.x + b.w + 14 && y > b.y - 14 && y < b.y + b.h + 14; });
    if (a) { Sfx.play(a.k === 'goat' ? 'goat' : 'squeak'); return scare(a, x); }
    if (t >= LIT) for (let i = 0; i < 3; i++) { const b = giftBox(i); if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) { Sfx.play('pop'); pop((b[0] + b[2]) / 2, b[1], '★♥*+', 30); setTimeout(() => ongift?.(i), still ? 0 : 380); return; } }
    for (const [id, bx, k] of [[1, -.74, .88], [2, .7, .8]]) { const p = project(bx, .55 * k, .95); if (Math.abs(x - p[0]) < s * .36 && Math.abs(y - p[1]) < s * .66) { jump[id] = t; Sfx.play('boing'); for (let i = 0; i < 12; i++) spark(p[0] + (R() - .5) * s * .4, p[1] - s * .4, (R() - .5) * 90, -70 - R() * 90, i % 2 ? 'pink' : 'red', '♥', 1.4, 15 + R() * 10); return; } }
    const top = project(0, 2.6, 0), low = project(0, 0, 0); if (y > top[1] && y < low[1] && Math.abs(x - cx) < s * 1.15 * (y - top[1]) / (low[1] - top[1]) + 14) { shake.b = t; Sfx.play('bells'); pop(x, y, '*+oO', 34); return; }
    Sfx.play('pop'); pop(x, y, '*+.★');
  }
  function move(e) { const dx = e.clientX - ptr.x, d = Math.hypot(dx, e.clientY - ptr.y); if (ptr.on && ptr.down) { spin += dx * .009; ptr.moved += d; }
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; if (d > 3 && !still) spark(ptr.x + (R() - .5) * 12, ptr.y + (R() - .5) * 12, (R() - .5) * 30, -10 - R() * 25, RAIN[R() * 7 | 0], pick('*+.★'), .9, 11 + R() * 9); }
  function bind(m) { const hot = e => !cv.hidden && !e.target.closest('button');
    m.addEventListener('pointermove', e => { if (!cv.hidden) move(e); });
    m.addEventListener('pointerdown', e => { if (!hot(e)) return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = ptr.down = true; ptr.moved = 0; tap(e.clientX, e.clientY); if (t < END) t = END; if (still) draw(); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) m.addEventListener(n, e => { ptr.down = false; if (e.pointerType !== 'mouse' || n === 'pointerleave') { ptr.on = false; ptr.x = ptr.y = -999; } }); }
  // ---------- ลำดับฉากเปิด ----------
  let lastT = T0, nextShell = 0, litDone = false, onlit = null;
  const glowAt = (x, y, r, a, c = '255,225,160') => { const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `rgba(255,255,255,${a})`); l.addColorStop(.25, `rgba(${c},${a * .6})`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const shell = (x, y, r) => shells.push({ x, y, b: t, c: RAIN[R() * 7 | 0], p: Array.from({ length: 46 }, (_, i) => { const a = i / 46 * TAU, q = r * (.85 + R() * .25); return { x: Math.cos(a) * q, y: Math.sin(a) * q }; }) });
  const comet1 = q => { const e = project(0, 0, .3), k = q * q; return [W * .98 + (e[0] - W * .98) * q, -30 + (e[1] + 30) * (k * .7 + q * .3)]; };
  const comet2 = q => { const e = project(0, 2.4, 0), k = 1 - (1 - q) ** 2, a = q * TAU * 1.25; return [e[0] + Math.sin(a) * s * 1.35 * (1 - q) - (1 - q) * s * .2, H * .95 + (e[1] - H * .95) * k]; };
  function crossed(v) { return lastT < v && t >= v && t - lastT < .5; }
  function direct() { // เหตุการณ์ตามเวลา
    if (t > 0 && t < 4.4) for (let i = 0; i < 3; i++) { const f = t / 4.4, a = t * 5.2 + i * TAU / 3, r = 1.2 * (1 - f) + .1, p = project(Math.cos(a) * r, .2 + f * 2.1, Math.sin(a) * r); spark(p[0], p[1], (R() - .5) * 26, 14, i ? 'gold' : 'white', pick('*+.★'), .8, 11 + R() * 9); }
    if (crossed(0)) { const p = project(0, 0, .3); for (let i = 0; i < 70; i++) { const a = R() * Math.PI, v = 90 + R() * 260; spark(p[0], p[1], Math.cos(a) * v, -Math.sin(a) * v * .8, i % 3 ? 'white' : 'gold', pick('*+.'), 1 + R() * .7, 12 + R() * 10); } }
    for (const id of [1, 2]) if (crossed(DROP[id] + .5)) { jump[id] = t; const p = project(id === 1 ? -.74 : .7, 0, .95); for (let i = 0; i < 26; i++) spark(p[0] + (R() - .5) * s * .6, p[1], (R() - .5) * 230, -50 - R() * 130, 'white', pick('.*'), .9, 13 + R() * 9); }
    if (crossed(LIT)) { const p = project(0, 2.4, 0); pop(p[0], p[1], '*+★', 60); pop(p[0], p[1], '★*', 30); nextShell = t + .2; }
    if (t > LIT && t > nextShell) { shell(W * (R() < .5 ? .06 + R() * .28 : .66 + R() * .28), H * (.14 + R() * .3), Math.min(W, H) * (.13 + R() * .12)); nextShell = t + (t < END + 1 ? .45 : 4 + R() * 3); }
    if (t >= LIT + .5 && !litDone) { litDone = true; onlit?.(); }
    lastT = t;
  }
  function drawIntro(lit) {
    g.globalCompositeOperation = 'lighter';
    for (const [from, len, path] of [[T0, -T0, comet1], [LIT - 1.5, 1.5, comet2]]) { const q = (t - from) / len; if (q <= 0 || q >= 1) continue; for (let i = 26; i >= 0; i--) { const k = q - i * .012; if (k < 0) continue; const p = path(k); glowAt(p[0], p[1], (i ? 15 : 46) * (1 - i / 34), i ? .5 * (1 - i / 27) : 1); } const p = path(q); spark(p[0], p[1], (R() - .5) * 60, R() * 40, pick(['gold', 'white', 'pink']), pick('*+.'), .8, 11 + R() * 8); }
    if (t > 0 && t < 1.2) { const p = project(0, 0, .3), k = t / 1.2; g.strokeStyle = `rgba(255,226,160,${.8 * (1 - k)})`; g.lineWidth = 7 * (1 - k) + 1; for (const m of [1, .6]) { g.beginPath(); g.ellipse(p[0], p[1], W * .75 * k * m, W * .2 * k * m, 0, 0, TAU); g.stroke(); } glowAt(p[0], p[1], s * 1.6, .9 * (1 - k)); }
    if (lit > 0 && lit < 1.5) { const p = project(0, 2.4, 0), k = lit / 1.5; g.fillStyle = `rgba(255,236,190,${.55 * (1 - k) ** 3})`; g.fillRect(0, 0, W, H); glowAt(p[0], p[1], s * (1.2 + k * 3), (1 - k) ** 1.5); g.strokeStyle = `rgba(255,240,200,${.7 * (1 - k) ** 2})`; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, r = s * (.3 + k * 2.6); g.beginPath(); g.moveTo(p[0] + Math.cos(a) * r * .35, p[1] + Math.sin(a) * r * .35); g.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r); g.stroke(); } }
    else if (lit > 0) { const p = project(0, 2.4, 0); glowAt(p[0], p[1], s * .75, .2 + Math.sin(t * 2.2) * .05); }
    g.globalCompositeOperation = 'source-over';
  }
  let t = still ? END : 0, spin = 0, last = 0, shells = [], raf = 0;
  function put(x, y, d, chr, col, l) {
    const i = x / cw | 0, j = y / ch | 0; if (x < 0 || y < 0 || i >= nx || j >= ny) return;
    const n = j * nx + i; if (d <= zb[n]) return;
    zb[n] = d; cell[n] = slot.get(chr + col) * LV + Math.max(0, Math.min(LV - 1, Math.round(l * 9)));
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); if (t > LIT - 1) Aurora(g, W, H * .56, t, .5 * Math.min(1, (t - LIT + 1) / 3));
    animalShadows(); zb.fill(-99); cell.fill(-1);
    const lit = t - LIT, power = lit < 0 ? .5 : 1 + .9 * Math.exp(-lit * 2.2);
    const dark = lit < 0 ? .72 - .3 * Math.max(0, t / LIT) : Math.max(0, .42 - lit); if (dark > 0) { g.fillStyle = `rgba(1,4,10,${dark})`; g.fillRect(0, 0, W, H); }
    const wa = t - shake.b, wob = wa < .8 ? (1 - wa / .8) * s * .022 : 0, PR = Math.max(44, s * .36);
    const push = q => { if (!ptr.on) return; const dx = q[0] - ptr.x, dy = q[1] - ptr.y, d = Math.hypot(dx, dy); if (d < PR && d > .1) { const f = (1 - d / PR) ** 2 * PR * .42 / d; q[0] += dx * f; q[1] += dy * f; } }; // ตัวอักษรแหวกหนีนิ้ว
    const ca = Math.cos(spin), sa = Math.sin(spin);
    for (const p of pts) {
      if (p.b > t) continue;
      let x = p.spin ? p.x * ca + p.z * sa : p.x, y = p.y, z = p.spin ? p.z * ca - p.x * sa : p.z; const age = t - p.b;
      if (t < END && age < .8) { const k = (1 - age / .8) ** 2; // ลอยหมุนวนเข้าที่
        if (p.spin && y) { const c = Math.cos(k * 2.6), n = Math.sin(k * 2.6), o = 1 + k * 1.5, X = x; x = (X * c + z * n) * o; z = (z * c - X * n) * o; y -= k * .3; } else if (!p.bear && p.y) y += k * 1.1; }
      if (p.bear && t < END) y += Math.max(0, 1 - (t - DROP[p.bear]) / .5) ** 2 * 3;
      if (p.arm) { const w = Math.sin(t * 5) * .28 - .15, dx = x - p.px, dy = y - p.py; x = p.px + dx * Math.cos(w) - dy * Math.sin(w); y = p.py + dx * Math.sin(w) + dy * Math.cos(w); }
      if (p.gift && t > END) { const a = (t + 5 - p.gift * .22) % 5; if (a < .5) y += Math.sin(a / .5 * Math.PI) * .09; } // กล่องขยับเรียกให้แตะ
      if (p.eye && (t + p.bear * 1.7) % 4.3 < .16) continue; // กะพริบตา
      if (p.bear) { y += Math.sin(t * 1.9 + p.bear) * .012 * p.y; const a = t - jump[p.bear]; if (a < 1.1) y += Math.abs(Math.sin(a / 1.1 * TAU)) * .24 * (1 - a / 1.3); }
      const q = project(x, y, z); if (p.spin && wob) q[0] += Math.sin(t * 34 + p.y * 3) * wob * p.y; push(q);
      const fresh = Math.max(0, .7 - (t - p.b)), light = (p.spin ? .74 + z * .3 - x * .13 : 1) * power;
      put(q[0], q[1], q[2], p.ch, p.col, p.l * light + fresh + (p.l >= 1 && p.spin ? Math.sin(t * 2.5 + p.tw) * .1 : 0));
    }
    for (const l of letters) { const a = t - l.b; if (a < 0) continue; const q = [l.x, l.y - Math.max(0, 1 - a * 3) * 26]; push(q); put(q[0], q[1], 60, l.ch, l.c, 1.05 + Math.max(0, .6 - a) + Math.sin(t * 3 - l.n * .7) * .18); }
    drawAnimals();
    for (const k of shells) { const a = t - k.b; if (a < 0) continue;
      for (const q of k.p) { const e = 1 - Math.exp(-a * 2.6);
        for (const m of [1, .86, .7]) put(k.x + q.x * e * m, k.y + q.y * e * m + a * a * 16, -50, a < 1.3 ? (m === 1 ? '*' : '+') : '.', k.c, (1.4 - a * .55) * m); } }
    shells = shells.filter(k => t - k.b < 2.2);
    px.fill(0);
    const ox = (tw - cw * dpr) / 2, oy = (th - ch * dpr) / 2;
    for (let n = 0; n < cell.length; n++) { const c = cell[n] >= 0 && tint[cell[n]]; if (!c) continue;
      const x0 = Math.round(n % nx * cw * dpr), x1 = Math.min(cv.width, Math.round((n % nx + 1) * cw * dpr)), y0 = Math.round((n / nx | 0) * ch * dpr), y1 = Math.min(cv.height, Math.round(((n / nx | 0) + 1) * ch * dpr));
      for (let y = y0; y < y1; y++) px.fill(c, y * cv.width + x0, y * cv.width + x1); }
    for (let n = 0; n < cell.length; n++) if (cell[n] >= 0) blit(cell[n], Math.round(n % nx * cw * dpr - ox), Math.round((n / nx | 0) * ch * dpr - oy));
    lg.putImageData(img, 0, 0); g.drawImage(layer, 0, 0, W, H);
    // แสงเรือง: ย่อภาพแล้วขยายกลับมาซ้อนแบบบวกแสง
    bg2.clearRect(0, 0, bloom.width, bloom.height); bg2.drawImage(layer, 0, 0, bloom.width, bloom.height); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(bloom, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const f of flakes) { g.globalAlpha = f.a; const q = f.r * 3; g.drawImage(soft, f.x + Math.sin(t * .7 + f.p) * f.w - q / 2, f.y - q / 2, q, q); }
    g.globalAlpha = 1;
    drawIntro(lit); drawSparks();
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (window.Fx?.hold) { last = now; return; }
    if (now - last < 30) return; // ราว 30 เฟรมต่อวินาที ประหยัดแบต
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    t += dt * (t < END ? 1.5 : 1); moveAnimals(dt); direct(); spin += dt * .45; for (const f of flakes) { f.y += f.v * dt; if (f.y > H + 10) { f.y = -10; f.x = R() * W; } }
    draw(); 
  }
  addEventListener('resize', () => { if (!cv.hidden) { size(); herd(); moveAnimals(.001); draw(); } });
  for (const i of ['home', 'view']) bind(document.getElementById(i));
  return {
    get animals() { return animals.map(a => ({ k: a.k, dir: a.dir, wait: a.wait, flee: a.flee, ...boxOf(a) })); },
    sprite, giftBox,
    set ongift(f) { ongift = f; },
    set onlit(f) { onlit = f; },
    show(restart) { cv.hidden = false; litDone = false; shells = []; if (!still) { t = restart ? T0 : END + 1; lastT = t; nextShell = t + 2; } if (restart) spin = 0; size(); if (!animals.length || restart) herd(); sparks = []; ptr.on = false; if (still) { moveAnimals(.001); draw(); onlit?.(); } else { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); } },
    hide() { cv.hidden = true; cancelAnimationFrame(raf); },
    skip() { t = Math.max(t, END); }
  };
})();
