// ข้อมูลการ์ด + การวาดการ์ด + การแปลงเป็นลิงก์ (พิกัดการ์ด 1000 x 1250)
window.Card = (() => {
  const MAXPAGES = 8, MAXTEXT = 1200, W = 1000, H = 1250, TAU = Math.PI * 2;
  const FONTS = [['Mali', 'ลายมือ', 600], ['Itim', 'น่ารัก', 400], ['Charm', 'อ่อนช้อย', 700], ['Kanit', 'ทันสมัย', 600], ['Chonburi', 'หัวเรื่อง', 400]];
  const COLORS = ['#ffffff', '#1c2b33', '#e23d3d', '#f0705a', '#ffc94d', '#2f9e6e', '#2b7fc4', '#ef7fa8'];
  const STICKERS = ['🎆', '🎇', '🎉', '🎊', '🥂', '🎁', '✨', '⭐', '🌙', '❤️', '💌', '🌸', '🍀', '🐱', '🐶', '🐰', '🧸', '😊', '🥰', '😘', '🥳', '😂', '🙏', '🔥'];
  const BG = [
    ['#fff3df', (g, r) => dots(g, r, ['#f0705a', '#ffc94d', '#2b7fc4', '#2f9e6e'])], ['#07131f', (g, r) => fireAscii(g, r)],
    ['#d93a35', g => rays(g, '#e34e42')], ['#ffd3d8', (g, r) => dots(g, r, ['#fff', '#ef7fa8'])],
    ['#bfe3d4', g => waves(g, '#a9d6c4')], ['#ffc94d', g => rays(g, '#ffd671')], ['#ffffff', g => lines(g)], ['#1f6f86', g => waves(g, '#2a8199')],
    ['#071a1a', (g, r) => treeAscii(g, r)], ['#fbf1dc', g => paper(g)], ['#260b18', (g, r) => heartAscii(g, r)], ['#0a1526', (g, r) => yearAscii(g, r)], ['#ffffff', g => ruled(g)]];
  const DARK = [1, 2, 7, 8, 10, 11], BGORDER = [1, 8, 10, 11, 9, 0, 3, 2, 4, 5, 6, 7];
  // ---- พื้นหลังแบบภาพจากตัวอักษรเรืองแสง ----
  const pickC = (r, s) => s[r() * s.length | 0];
  function glyphs(g, size, blur) { g.font = `700 ${size}px Consolas,Menlo,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowBlur = blur * g.getTransform().a; }
  function ch(g, c, x, y, col, a) { g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = g.shadowColor = col; g.fillText(c, x, y); }
  function night(g, top, low, r) { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, top); l.addColorStop(1, low); g.fillStyle = l; g.fillRect(0, 0, W, H);
    glyphs(g, 17, 0); for (let i = 0; i < 90; i++) ch(g, pickC(r, '..*+'), r() * W, r() * H, '#e6efe9', .12 + r() * .4); }
  function boom(g, r, x, y, R, col) { const n = Math.round(R / 7); for (let j = 0; j < n; j++) { const a = j / n * TAU + r() * .06, q = R * (.82 + r() * .22);
    for (let d = q * .2; d < q; d += 19) { const e = d / q; ch(g, e > .85 ? '*' : e > .55 ? '+' : pickC(r, ':.'), x + Math.cos(a) * d, y + Math.sin(a) * d + e * e * R * .09, e > .85 ? '#fff6df' : col, .3 + e * .7); } } }
  function fireAscii(g, r) { night(g, '#050d18', '#12384a', r); glyphs(g, 21, 12);
    boom(g, r, 205, 190, 185, '#ff8470'); boom(g, r, 800, 165, 200, '#ffd16b'); boom(g, r, 505, 95, 110, '#8fe0ee'); boom(g, r, 90, 930, 120, '#ffa9c4'); boom(g, r, 915, 905, 130, '#8fe0ee');
    glyphs(g, 20, 0); let h = 5; for (let x = 8; x < W; x += 13) { if (r() < .22) h = 3 + r() * 9 | 0; for (let k = 0; k < h; k++) { const lit = r() < .16; ch(g, lit ? '=' : pickC(r, '#H|'), x, H - 14 - k * 19, lit ? '#ffdf9a' : '#3f7185', lit ? .95 : .5); } } }
  function treeAscii(g, r) { night(g, '#050d18', '#0e3230', r); glyphs(g, 19, 7); const top = 860, bot = 1165;
    for (let y = top; y < bot; y += 15) { const f = (y - top) / (bot - top), p = f * 5 % 1, w = 14 + 285 * f * (.66 + .4 * p); for (let x = -w; x <= w; x += 13) { const e = Math.abs(x) / w, rib = Math.abs(((f * 5 + x / w * .35) % 1) - .5) < .055;
      rib ? ch(g, '~', 500 + x, y, '#ff5a63', 1) : ch(g, pickC(r, '/\\^*xAY'), 500 + x, y, p > .86 ? '#cdeadd' : '#3fb07a', .95 - e * .5); } }
    for (let y = bot; y < 1215; y += 15) for (let x = -26; x <= 26; x += 13) ch(g, '#', 500 + x, y, '#a8744a', .9);
    glyphs(g, 25, 18); for (let i = 0; i < 24; i++) { const f = .12 + i / 24 * .84, w = 250 * f; ch(g, pickC(r, 'O@'), 500 + (r() * 2 - 1) * w, top + f * (bot - top), ['#ffd16b', '#ff8470', '#8fe0ee', '#ffa9c4'][i % 4], 1); }
    glyphs(g, 21, 20); for (let k = 0; k < 5; k++) for (let d = 0; d < 48; d += 11) { const a = k / 5 * TAU - TAU / 4; ch(g, '*', 500 + Math.cos(a) * d, 826 + Math.sin(a) * d, '#ffdc85', 1); }
    glyphs(g, 19, 0); for (let i = 0; i < 330; i++) ch(g, pickC(r, '.,:*'), r() * W, 1200 + r() * 50, '#dcebe4', .2 + r() * .5); }
  function heartAscii(g, r) { night(g, '#16060f', '#4a1729', r); glyphs(g, 23, 14);
    for (let i = 0; i < 620; i++) { const a = r() * TAU, k = 27.5 * (.93 + r() * .13), x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      ch(g, pickC(r, '*+x.o'), 500 + x * k, 590 - y * k * 1.12, ['#ff6f86', '#ffa9b8', '#ffd7a0'][i % 3], .4 + r() * .6); } }
  function yearAscii(g, r) { night(g, '#050d18', '#1b3350', r); const n = new Date(), s = String(n.getFullYear() + (n.getMonth() > 5 ? 1 : 0) + 543), c = document.createElement('canvas'); c.width = 100; c.height = 34;
    const q = c.getContext('2d', { willReadFrequently: true }); q.font = '700 38px Arial,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, 50, 18, 96); const d = q.getImageData(0, 0, 100, 34).data; glyphs(g, 15, 9);
    for (let y = 0; y < 34; y++) for (let x = 0; x < 100; x++) if (d[(y * 100 + x) * 4 + 3] > 110) ch(g, pickC(r, '2570*#'), 50 + x * 9, 935 + y * 8.4, y < 12 ? '#fff1c9' : y < 23 ? '#ffd16b' : '#ff9d6b', .75 + r() * .25);
    glyphs(g, 21, 12); boom(g, r, 150, 150, 135, '#ffa9c4'); boom(g, r, 850, 150, 135, '#ffd16b'); }
  function paper(g) { const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, '#fffaf0'); l.addColorStop(1, '#f1dfbb'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.strokeStyle = '#b98a45'; g.lineWidth = 3; g.strokeRect(38, 38, W - 76, H - 76); g.lineWidth = 1.5; g.strokeRect(52, 52, W - 104, H - 104);
    glyphs(g, 26, 0); for (const [x, y] of [[45, 45], [955, 45], [45, 1205], [955, 1205]]) { g.globalAlpha = 1; g.fillStyle = '#f8edd6'; g.fillRect(x - 40, y - 40, 80, 80); for (let k = 0; k < 8; k++) for (let d = 9; d < 38; d += 13) ch(g, d > 30 ? '*' : '+', x + Math.cos(k / 8 * TAU) * d, y + Math.sin(k / 8 * TAU) * d, k % 2 ? '#c93f45' : '#b98a45', 1); } }
  const rnd = n => () => (n = n * 16807 % 2147483647) / 2147483647;
  function dots(g, r, cs) { for (let i = 0; i < 110; i++) { g.save(); g.translate(r() * W, r() * H); g.rotate(r() * TAU); g.fillStyle = cs[i % cs.length]; i % 2 ? g.fillRect(-12, -4, 24, 8) : (g.beginPath(), g.arc(0, 0, 7, 0, TAU), g.fill()); g.restore(); } }
  function rays(g, c) { g.fillStyle = c; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(500, 625); g.arc(500, 625, 1000, a, a + TAU / 32); g.fill(); } }
  function waves(g, c) { g.strokeStyle = c; g.lineWidth = 22; for (let y = 0; y < H + 80; y += 78) { g.beginPath(); for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, y + Math.sin(x / 80) * 20); g.stroke(); } }
  function ruled(g) { g.fillStyle = '#f3d9dc'; for (let y = 194; y < 1200; y += 75) g.fillRect(90, y, W - 180, 2.5); } // กระดาษจดหมาย
  function lines(g) { g.fillStyle = '#d5e4ee'; for (let y = 90; y < H; y += 78) g.fillRect(0, y, W, 3); }

  const m = document.createElement('canvas').getContext('2d');
  const font = o => o.t === 'text' ? `${FONTS[o.f][2]} ${o.s}px ${FONTS[o.f][0]},"Leelawadee UI",Thonburi,sans-serif` : `${o.s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
  const words = s => window.Intl?.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(s)].map(x => x.segment) : s.split(/(?<= )/);
  // ---- รูปถ่าย: การ์ดเก็บแค่รหัส ตัวรูปอยู่ใน card.pics ----
  const MAXPICS = 6, FRAMES = ['โพลารอยด์', 'หัวใจ', 'วงกลม', 'ขอบทอง'], imgs = new Map();
  function loadPics(pics) { return Promise.all(Object.entries(pics || {}).map(([id, src]) => { if (imgs.get(id)?.src === src) return imgs.get(id).decode?.().catch(() => {}); const im = new Image(); im.src = src; imgs.set(id, im); return im.decode().then(() => api.onpic?.(), () => {}); })); }
  const used = pages => [...new Set(pages.flatMap(p => p.items.filter(o => o.t === 'pic').map(o => o.v)))];
  function picBox(o) { const w = o.s; return o.f === 0 ? { w, h: w * .9 / o.a + w * .22, iw: w * .9, ih: w * .9 / o.a } : o.f === 3 ? { w, h: w / o.a, iw: w, ih: w / o.a } : { w, h: w, iw: w, ih: w }; }
  function heart(g, r) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; g.lineTo(r * Math.sin(a) ** 3, -r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 16.5); } g.closePath(); }
  function drawPic(g, o, k) {
    const B = picBox(o), im = imgs.get(o.v), up = o.f === 0 ? -(B.h - B.ih) / 2 + B.w * .05 : 0, shape = () => { if (o.f === 1) heart(g, B.w / 2); else if (o.f === 2) { g.beginPath(); g.arc(0, 0, B.w / 2, 0, TAU); } else { g.beginPath(); g.roundRect(-B.iw / 2, up - B.ih / 2, B.iw, B.ih, o.f ? 18 : 4); } };
    g.shadowColor = '#0009'; g.shadowBlur = 26 * k; g.shadowOffsetY = 10 * k;
    if (o.f === 0) { g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect(-B.w / 2, -B.h / 2, B.w, B.h, 8); g.fill(); } else { shape(); g.fillStyle = '#f3cf8c'; g.fill(); }
    g.shadowColor = '#0000'; g.save(); shape(); g.clip(); g.fillStyle = '#d9c7a8'; g.fillRect(-B.w, -B.h, B.w * 2, B.h * 2);
    if (im?.naturalWidth) { const s = Math.max(B.iw / im.naturalWidth, B.ih / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, up - h / 2 + Math.max(0, h - B.ih) * .12, w, h); } g.restore();
    if (o.f) { const l = g.createLinearGradient(-B.w / 2, -B.h / 2, B.w / 2, B.h / 2); ['#fff1c4', '#e0a63e', '#fff6d8', '#c98a2c', '#ffe3a0'].forEach((c, i) => l.addColorStop(i / 4, c)); shape(); g.lineWidth = 11; g.strokeStyle = l; g.stroke(); }
  }
  function shrink(src, max, q, type = 'image/jpeg') { return new Promise((ok, no) => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); ok({ src: c.toDataURL(type, q), a: c.width / c.height }); }; im.onerror = no; im.src = src; }); }
  async function mini(pics) { // ย่อรูปให้เล็กพอจะอยู่ในลิงก์
    const out = {}, ids = Object.keys(pics), room = 6500 / (ids.length || 1); for (const id of ids) for (const m of [360, 300, 250, 200, 160, 120, 90]) { const r = (await shrink(pics[id], m, .45, 'image/webp')).src; out[id] = r; if (r.length <= room) break; } return out; }
  function layout(o) { // ตัดบรรทัดภาษาไทยตามคำ
    if (o.t === 'pic') { const b = picBox(o); return { ls: [], w: b.w, h: b.h, lh: 0 }; }
    m.font = font(o); if (o.t === 'st') return { ls: [o.v], w: o.s * 1.25, h: o.s * 1.25, lh: 0 };
    const ls = []; for (const para of o.v.split('\n')) { let l = ''; for (const w of words(para)) { if (l && m.measureText(l + w).width > (o.l ? 800 : 880)) { ls.push(l); l = w.trimStart(); } else l += w; } ls.push(l); }
    const lh = o.s * 1.5; return { ls, lh, w: Math.max(60, ...ls.map(l => m.measureText(l).width)) + 24, h: ls.length * lh };
  }
  function bg(g, i) { g.save(); g.fillStyle = BG[i][0]; g.fillRect(0, 0, W, H); BG[i][1](g, rnd(77)); g.restore(); }
  const cache = new Map(); // วาดพื้นหลังครั้งเดียวต่อขนาด ตอนลากของจะได้ลื่น
  function bgImage(i, w, h) { const key = i + ':' + w; let c = cache.get(key); if (!c) { if (cache.size > 16) cache.clear(); c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.scale(w / W, w / W); bg(g, i); cache.set(key, c); } return c; }
  function draw(cv, card, sel, width) {
    const w = width || cv.clientWidth || 400, d = Math.min(devicePixelRatio || 1, 2), pw = Math.round(w * d), ph = Math.round(w * d * 1.25);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    const g = cv.getContext('2d'), k = cv.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bgImage(card.bg, pw, ph), 0, 0); g.setTransform(k, 0, 0, k, 0, 0);
    for (const o of card.items) {
      if (o.t === 'pen') { g.strokeStyle = g.fillStyle = COLORS[o.c]; g.lineWidth = o.w; g.lineCap = g.lineJoin = 'round'; g.beginPath();
        const p = o.p; if (p.length < 4) { g.arc(p[0], p[1], o.w / 2, 0, TAU); g.fill(); continue; }
        g.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
        g.lineTo(p[p.length - 2], p[p.length - 1]); g.stroke(); continue; }
      const L = layout(o); g.save(); g.translate(o.x, o.y); g.rotate(o.r * Math.PI / 180); if (o.t === 'pic') { g.save(); drawPic(g, o, k); g.restore(); } g.font = font(o); g.textAlign = o.l ? 'left' : 'center'; g.textBaseline = 'middle'; g.fillStyle = o.t === 'text' ? COLORS[o.c] : '#000';
      if (o.t === 'text' && DARK.includes(card.bg)) { g.shadowColor = o.c === 1 ? '#fff8' : COLORS[o.c] + '99'; g.shadowBlur = 20 * k; }
      L.ls.forEach((l, i) => g.fillText(l, 0, (i - (L.ls.length - 1) / 2) * L.lh)); g.shadowBlur = 0;
      if (o === sel) { g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = '#f0705a'; g.strokeRect(-L.w / 2, -L.h / 2, L.w, L.h); g.strokeStyle = '#fff'; g.lineDashOffset = 12; g.strokeRect(-L.w / 2, -L.h / 2, L.w, L.h); }
      g.restore();
    }
  }
  function fit(o) { // ข้อความยาว: ย่อขนาดให้พอดีหน้า คืนค่า false ถ้าย่อสุดแล้วยังล้น
    while (o.s > 40 && layout(o).h > H - 130) o.s -= 2;
    const h = layout(o).h; o.y = h > H - 130 ? H / 2 : Math.min(H - 65 - h / 2, Math.max(65 + h / 2, o.y)); return h <= H - 130;
  }
  function hit(card, x, y) { for (let i = card.items.length - 1; i >= 0; i--) { const o = card.items[i]; if (o.t === 'pen') continue;
    const L = layout(o), a = -o.r * Math.PI / 180, dx = x - o.x, dy = y - o.y, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(u) < Math.max(45, L.w / 2) && Math.abs(v) < Math.max(45, L.h / 2)) return o; } }

  const num = (v, a, b, d) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  function clean(o) { // ตรวจข้อมูลที่มากับลิงก์ ไม่เชื่อค่าที่ผิดรูปแบบ
    if (!o || typeof o !== 'object') throw Error('bad card');
    const int = (v, n) => Math.round(num(v, 0, n - 1, 0));
    const page = o => ({ bg: int(o?.bg, BG.length), items: items(o?.items) });
    const pages = (Array.isArray(o.pages) && o.pages.length ? o.pages.slice(0, MAXPAGES) : [o]).map(page), pics = {}; for (const id of used(pages).slice(0, MAXPICS)) { const s = o.pics && Object.hasOwn(o.pics, id) ? o.pics[id] : ''; if (typeof s === 'string' && s.length < 9e5 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) pics[id] = s; }
    for (const p of pages) p.items = p.items.filter(q => q.t !== 'pic' || pics[q.v]);
    return { pages, pics, voice: typeof o.voice === 'string' && o.voice.length > 1500 && o.voice.length < 2e6 && /^data:audio\/[\w.+-]+(;codecs=[\w."]+)?;base64,[A-Za-z0-9+/=]+$/.test(o.voice) ? o.voice : '', face: { x: num(o.face?.x, 0, 1, .5), y: num(o.face?.y, 0, 1, .36), z: num(o.face?.z, 1, 5, 1) }, to: str(o.to, 30), from: str(o.from, 30), coupons: (Array.isArray(o.coupons) ? o.coupons : []).slice(0, 3).map(s => str(s, 60)), shapes: (Array.isArray(o.shapes) ? [...new Set(o.shapes)] : ['tree', 'bear', 'heart']).filter(s => Sky.SHAPES.includes(s)).slice(0, 3), colour: ['rainbow', 'gold', 'pink', 'ice', 'newyear'].includes(o.colour) ? o.colour : 'rainbow', msg: str(o.msg, 240), mode: ['drone', 'fire', 'lantern', 'mail'].includes(o.mode) ? o.mode : 'drone' };
    function items(list) { return (Array.isArray(list) ? list : []).slice(0, 300).map(q => {
        if (!q) return null; if (q.t === 'pen') { const p = (Array.isArray(q.p) ? q.p : []).slice(0, 4000).map(v => num(v, -200, 1500, 0)); if (p.length % 2) p.pop(); return p.length ? { t: 'pen', c: int(q.c, COLORS.length), w: num(q.w, 2, 60, 12), p } : null; }
        const b = { x: num(q.x, 0, W, 500), y: num(q.y, 0, H, 600), s: num(q.s, 30, 420, 80), r: num(q.r, -180, 180, 0) };
        if (q.t === 'text') return { t: 'text', ...q.l ? { l: 1 } : {}, ...b, c: int(q.c, COLORS.length), f: int(q.f, FONTS.length), v: str(q.v, MAXTEXT) };
        if (q.t === 'pic') return /^\w{1,12}$/.test(q.v) ? { t: 'pic', ...b, s: num(q.s, 120, 950, 520), v: q.v, f: int(q.f, FRAMES.length), a: num(q.a, .3, 3.4, 1) } : null;
        return q.t === 'st' && STICKERS.includes(q.v) ? { t: 'st', ...b, v: q.v } : null; }).filter(Boolean); }
  }
  const pipe = async (u8, S) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(S)).arrayBuffer());
  async function encode(c) { const u = await pipe(new TextEncoder().encode(JSON.stringify(c)), new CompressionStream('deflate-raw')); let s = ''; u.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  async function decode(s) { const u = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); return clean(JSON.parse(new TextDecoder().decode(await pipe(u, new DecompressionStream('deflate-raw'))))); }
  // ฟอนต์โหลดเบื้องหลัง เว็บเปิดได้ก่อนแม้เน็ตช้า
  const fl = document.getElementById('webfonts'), css = fl.sheet && fl.media === 'all' ? Promise.resolve() : new Promise(r => { fl.addEventListener('load', () => setTimeout(r, 50)); fl.addEventListener('error', r); });
  const fonts = css.then(() => Promise.allSettled(FONTS.map(f => document.fonts.load(`${f[2]} 40px ${f[0]}`, 'กa'))));
  const api = { layout, MAXPICS, FRAMES, loadPics, used, shrink, mini, W, H, FONTS, COLORS, STICKERS, BG, BGORDER, DARK, MAXPAGES, fit, draw, bg, hit, clean, pipe, encode, decode, words, fonts }; return api;
})();
