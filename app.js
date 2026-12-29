{
  const $ = i => document.getElementById(i), all = s => document.querySelectorAll(s);
  const COUPONS = ['พาไปกินของอร่อย 1 มื้อ', 'กอดฟรีไม่จำกัดครั้ง', 'ดูหนังด้วยกัน เลือกเรื่องได้เลย']; // ใช้กับกล่องของขวัญหน้าแรกเท่านั้น
  let letter = { to: '', from: '', body: '' }, viewing = null, preview = false, vi = 0;
  try { const o = JSON.parse(localStorage.nyLetter); for (const k in letter) if (typeof o[k] === 'string') letter[k] = o[k]; } catch {}
  const save = () => { try { localStorage.nyLetter = JSON.stringify(letter); } catch {} };
  const firstPic = c => c.pics[Card.used(c.pages).find(id => c.pics[id])];
  const press = (b, on) => b.setAttribute('aria-pressed', on);

  let seen = false; // ฉากเปิดเต็ม ๆ เล่นครั้งแรก กลับมาหน้าแรกอีกครั้งไม่ต้องรอ
  function intro(id, full) { const m = $(id); m.classList.remove('lit'); Tree.onlit = () => m.classList.add('lit'); Tree.show(full); }
  function go(p) {
    Hands.stop(); hush(); for (const i of ['home', 'write', 'view', 'magic']) $(i).hidden = i !== p;
    if (p === 'home') { Sky.stop(); intro('home', !seen); seen = true; } else { Tree.hide(); if (p === 'write') Sky.idle(); else if (p !== 'view') Sky.ascii(); }
    if (p === 'write') { for (const k in letter) $(k).value = letter[k]; grow(); showPlan(); live.start(); } else live.stop();
    scrollTo(0, 0);
  }
  all('[data-go]').forEach(b => b.onclick = e => Fx.run(e, () => go(b.dataset.go), b.matches('header>:first-child') ? 'snow' : undefined));

  // ---------- เขียนจดหมาย แล้วใส่ซอง ----------
  // โดรนขึ้นได้ไม่เกิน 6 ภาพ ข้อความที่ยาวกว่านั้นอ่านต่อในจดหมายตอนจบ
  function skyText() { const w = letter.body.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, ' ').trim().split(/\s+/).filter(Boolean); let s = ''; for (const x of w) { const n = s ? s + ' ' + x : x; if (n.length > 240 || Sky.split(n).length > 6) { if (!s) { for (const ch of Card.words(x)) { if ((s + ch).length > 240 || Sky.split(s + ch).length > 6) break; s += ch; } } cutOff = true; return s; } s = n; } cutOff = false; return s; }
  let cutOff = false; const YEAR = new Date().getFullYear() + (new Date().getMonth() > 5 ? 1 : 0) + 543 + '', SHAPES = ['heart', 'gift'];
  function showPlan() { const s = skyText(); if (!s) { $('plan').textContent = ''; return; } const p = Sky.plan(s, { to: letter.to.trim(), from: letter.from.trim(), shapes: SHAPES }); $('plan').textContent = `โดรน ${p.drones.toLocaleString()} ลำ แปร ${p.frames} ภาพ ราว ${Math.round(p.sec)} วินาที` + (cutOff ? ' ข้อความยาว ส่วนที่เหลืออ่านต่อในจดหมายตอนจบ' : ''); }
  // ---------- จุดไฟตัวอย่าง: ข้อความที่พิมพ์เรียงเป็นโดรนให้เห็นสด ๆ ----------
  const live = (() => {
    const cv = $('live'), g = cv.getContext('2d'), N = 900, R = Math.random, still = matchMedia('(prefers-reduced-motion:reduce)').matches, HNY = [['HAPPY', 'NEW YEAR'], [YEAR]];
    const P = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, a: 0, ta: 0, p: R() * 6.283 })), glow = ['#ff4a5c', '#ff8a4a', '#ffd873'].map(c => { const s = document.createElement('canvas'); s.width = s.height = 32; const q = s.getContext('2d'), l = q.createRadialGradient(16, 16, 0, 16, 16, 16); l.addColorStop(0, '#fff'); l.addColorStop(.22, c); l.addColorStop(.45, c + '66'); l.addColorStop(1, c + '00'); q.fillStyle = l; q.fillRect(0, 0, 32, 32); return s; });
    let W = 0, H = 0, D = 1, raf = 0, frames = HNY, i = 0, timer = 0, dot = 8;
    const font = s => `600 ${s}px Kanit,"Leelawadee UI",Thonburi,sans-serif`;
    function form(n) { if (!W) return; i = n % frames.length; const spec = frames[i]; g.font = font(100); const s = Math.min(100 * W * .94 / Math.max(...spec.map(x => g.measureText(x).width)), H * (spec.length > 1 ? .36 : .6)), pts = Letters.layout(spec, s, N, font);
      dot = Math.max(5, Math.min(17, pts.gap * 2.3)); P.sort((a, b) => a.x - b.x); const T = [...pts].sort((a, b) => a[0] - b[0]), k = T.length; P.forEach((p, j) => { const q = T[k >= N ? j : Math.floor(j * k / N)]; if (!q) { p.ta = 0; return; } p.tx = q[0] + W / 2; p.ty = q[1] + H / 2; p.ta = k >= N || Math.floor(j * k / N) !== Math.floor((j - 1) * k / N) ? 1 : 0; }); if (still) { for (const p of P) { p.x = p.tx; p.y = p.ty; p.a = p.ta; } draw(0); } }
    function draw(t) { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; for (const p of P) { if (p.a < .03) continue; g.globalAlpha = Math.min(1, p.a * (.82 + .18 * Math.sin(t * 3 + p.p))); g.drawImage(glow[Math.min(2, Math.max(0, p.y / H * 3 | 0))], p.x - dot / 2, p.y - dot / 2, dot, dot); } }
    function loop(n) { raf = requestAnimationFrame(loop); for (const p of P) { p.vx = (p.vx + (p.tx - p.x) * .035) * .8; p.vy = (p.vy + (p.ty - p.y) * .035) * .8; p.x += p.vx; p.y += p.vy; p.a += (p.ta - p.a) * .09; } draw(n / 1000); }
    const next = () => { clearInterval(timer); timer = setInterval(() => form(i + 1), 4200); };
    function size() { W = cv.clientWidth; H = cv.clientHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; }
    return { start() { size(); for (const p of P) { p.x = R() * W; p.y = H + R() * 60; p.a = 0; } this.text(false); cancelAnimationFrame(raf); if (!still) raf = requestAnimationFrame(loop); }, stop() { cancelAnimationFrame(raf); clearInterval(timer); clearTimeout(this.w); }, resize() { size(); form(i); },
      text(last) { const f = Sky.split(skyText()); frames = f.length ? f : HNY; form(last ? frames.length - 1 : 0); next(); }, type() { clearTimeout(this.w); this.w = setTimeout(() => this.text(true), 260); } };
  })();
  let typed = 0; const cheer = () => { showPlan(); live.type(); if (++typed % 7 === 0) Sky.pop(); }; // พิมพ์ไปเรื่อย ๆ มีพลุขึ้นให้
  const grow = () => { const b = $('body'); b.style.height = 'auto'; b.style.height = b.scrollHeight + 'px'; };
  for (const k in letter) $(k).oninput = () => { letter[k] = $(k).value; $('st').textContent = ''; if (k === 'body') grow(); cheer(); save(); };
  $('to').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('body').focus(); } };
  function sealed(on) { $('letter').hidden = on; $('ready').hidden = !on; $('out').hidden = $('fout').hidden = true; $('st').textContent = ''; $('addr').textContent = on ? 'พร้อมส่งให้' + (letter.to.trim() ? ' ' + letter.to.trim() : 'เขาแล้ว') : ''; }
  // จัดข้อความลงกระดาษมีเส้น หน้าละ 14 บรรทัด ยาวเกินก็ขึ้นหน้าใหม่ให้เอง
  const ROWS = 14, STEP = 75, line = (row, v, x = 100) => ({ t: 'text', l: 1, x, y: 164 + STEP * (row + (v.split('\n').length - 1) / 2), s: 50, r: 0, c: 1, f: 0, v });
  function compose() {
    const to = letter.to.trim(), from = letter.from.trim(), rows = Card.layout(line(0, letter.body.trim())).ls, pages = [{ bg: 12, items: to ? [line(0, 'ถึง ' + to)] : [] }]; let at = to ? 1 : 0;
    while (rows.length) { if (at >= ROWS) { pages.push({ bg: 12, items: [] }); at = 0; } const part = rows.splice(0, ROWS - at); if (part.some(s => s.trim())) pages.at(-1).items.push(line(at, part.join('\n'))); at += part.length; }
    if (from) { if (at >= ROWS) { pages.push({ bg: 12, items: [] }); at = 0; } const v = 'จาก ' + from; pages.at(-1).items.push(line(Math.min(ROWS - 1, at + 1), v, 924 - Card.layout(line(0, v)).w)); }
    return Card.clean({ to, from, msg: skyText() || 'สวัสดีปีใหม่', mode: 'drone', colour: 'newyear', coupons: [], shapes: SHAPES, pages: pages });
  }
  const tooLong = () => { const b = letter.body.trim(); return Card.layout(line(0, b)).ls.length > ROWS * Card.MAXPAGES - 3; };
  const launch = () => { preview = true; show(compose()); play(); };
  $('seal').onclick = async e => {
    const at = { currentTarget: e.currentTarget }; if (!letter.body.trim()) { $('st').textContent = 'พิมพ์ข้อความให้โดรนก่อนนะ'; return $('body').focus(); }
    await Card.fonts; if (tooLong()) { $('st').textContent = 'ข้อความยาวเกินไป ลองตัดให้สั้นลงอีกนิด'; return; }
    Fx.run(at, () => { sealed(true); launch(); });
  };
  $('unseal').onclick = () => { sealed(false); grow(); showPlan(); $('body').focus(); };

  // ---------- ส่ง ----------
  // บันทึกทั้งเว็บพร้อมจดหมายเป็นไฟล์เดียว เปิดได้เลยไม่ต้องมีเว็บ
  let cardFile = null; const bundle = () => window.BUNDLE ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'bundle.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  $('file').onclick = async () => { try { await bundle(); } catch { $('st').textContent = 'สร้างไฟล์ไม่ได้ หาไฟล์ bundle.js ไม่เจอ'; return; }
    const js = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'), card = compose(), html = window.BUNDLE.replace('/*CARD*/', () => `window.CARD=${js(card)};window.BUNDLE=${js(window.BUNDLE)}`);
    const name = 'ฝากบอก' + (card.to ? 'ถึง' + card.to.replace(/[\\/:*?"<>|\s.]+/g, '-') : 'ปีใหม่') + '.html'; cardFile = new File([html], name, { type: 'text/html' }); const l = document.createElement('a'); l.href = URL.createObjectURL(cardFile); l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 60000);
    $('out').hidden = true; $('fout').hidden = !navigator.canShare?.({ files: [cardFile] }); $('st').textContent = `บันทึก "${name}" ไว้ในดาวน์โหลดแล้ว ส่งไฟล์นี้ให้เขา แล้วให้เปิดด้วยเบราว์เซอร์`; };
  $('fshare').onclick = async () => { try { await navigator.share({ files: [cardFile] }); } catch (e) { if (e.name !== 'AbortError') $('st').textContent = 'แชร์ไม่ได้ ลองส่งไฟล์จากดาวน์โหลดแทน'; } };
  $('preview').onclick = e => Fx.run(e, launch);
  if (window.SITE || location.protocol.startsWith('http')) { $('file').classList.remove('main'); $('make').classList.add('main'); $('file').before($('make')); } // ออนไลน์แล้วให้ส่งเป็นลิงก์ก่อน
  // ---------- ลิงก์สั้น (เว็บหลักและ claude.ai): ทั้งฉบับย่อเป็นรหัส a-z 0-9 กับ - ต่อท้ายลิงก์ ----------
  const SITE = window.SITE || '';
  const Tiny = {
    pack(l) { const b = []; for (const ch of [l.to.trim(), l.from.trim(), l.body.trim()].join('\x01')) { const c = ch.codePointAt(0); if (c < 128) b.push(c); else if (c >= 0xE00 && c < 0xE80) b.push(c - 0xE00 + 128); else b.push(2, c >> 16, c >> 8 & 255, c & 255); } // อักษรไทยเหลือตัวละ 1 ไบต์
      let s = ''; b.forEach(x => s += String.fromCharCode(x)); return 'm-' + this.safe(s); },
    safe: s => btoa(s).replace(/=+$/, '').replace(/\+/g, '-0').replace(/\//g, '-1'), raw: t => atob(t.replace(/-0/g, '+').replace(/-1/g, '/')),
    // เว็บหลัก: ข้อความยาวบีบอัดต่อเป็น z- แล้วใช้แบบที่สั้นกว่า
    async zip(s, S) { const u = await Card.pipe(Uint8Array.from(s, c => c.charCodeAt(0)), S); let o = ''; u.forEach(x => o += String.fromCharCode(x)); return o; },
    async short(l) { const m = this.pack(l); try { const z = 'z-' + this.safe(await this.zip(this.raw(m.slice(2)), new CompressionStream('deflate-raw'))); return z.length < m.length ? z : m; } catch { return m; } },
    async open(h) { const z = String(h).match(/^#z-([A-Za-z0-9-]+)$/); if (!z) return this.read(h); try { return this.read('m-' + this.safe(await this.zip(this.raw(z[1]), new DecompressionStream('deflate-raw')))); } catch { return null; } },
    read(h) { const m = String(h).match(/(?:^|#)m-([A-Za-z0-9-]+)\s*$/); if (!m) return null;
      try { const s = atob(m[1].replace(/-0/g, '+').replace(/-1/g, '/')); let o = ''; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c === 2) { o += String.fromCodePoint(s.charCodeAt(i + 1) << 16 | s.charCodeAt(i + 2) << 8 | s.charCodeAt(i + 3)); i += 3; } else o += c < 128 ? s[i] : String.fromCharCode(c - 128 + 0xE00); }
        const [to, from, ...b] = o.split('\x01'), body = b.join(' ').slice(0, 3000); if (!body.trim()) return null; const keep = letter; letter = { to: to.slice(0, 30), from: from.slice(0, 30), body }; try { return compose(); } finally { letter = keep; } } catch { return null; } }
  };
  if (SITE) {
    document.body.classList.add('site'); if (window.CAM) document.body.classList.add('cam'); $('ptitle').textContent = 'กดค้างที่รูปเพื่อบันทึก';
    const b = document.createElement('div'); b.id = 'got'; b.innerHTML = '<label for="gotin">ได้ลิงก์ฝากบอกมาแล้วไม่ขึ้น วางตรงนี้</label><input id="gotin" autocomplete="off" placeholder="วางลิงก์ที่ได้รับ"><small role="status"></small>'; document.querySelector('#home .low').append(b);
    $('gotin').oninput = e => { const v = e.target.value.trim(), c = v && Tiny.read(v); b.lastChild.textContent = v && !c ? 'ลิงก์ไม่ครบ ลองคัดลอกมาใหม่ทั้งอัน' : ''; if (c) { e.target.value = ''; preview = false; show(c); } };
  }
  $('make').onclick = async () => {
    try { if (SITE || location.protocol.startsWith('http')) $('link').value = (SITE || location.origin + location.pathname) + '#' + (SITE ? Tiny.pack(letter) : await Tiny.short(letter)); else { const u = new URL(location.href); u.hash = 'c=' + await Card.encode(compose()); $('link').value = u.href; } } catch { $('st').textContent = 'เบราว์เซอร์นี้เก่าเกินไป สร้างลิงก์ไม่ได้ ลองอัปเดตเบราว์เซอร์ก่อน'; return; }
    $('line').href = 'https://line.me/R/share?text=' + encodeURIComponent('มีฝากบอกปีใหม่ถึงเธอ\n' + $('link').value); $('out').hidden = false; $('fout').hidden = true; $('share').hidden = !!SITE || !navigator.share;
    $('st').textContent = location.protocol === 'file:' ? 'ตอนนี้เว็บยังอยู่ในเครื่อง ลิงก์จะเปิดได้แค่เครื่องนี้จนกว่าจะอัปขึ้นเน็ต ถ้าจะส่งตอนนี้ให้ใช้ไฟล์' : $('link').value.length > 4000 ? 'ลิงก์ค่อนข้างยาว บางแอปอาจตัดลิงก์ ลองเปิดทดสอบก่อนส่ง' : 'ลิงก์พร้อมส่งแล้ว';
  };

  $('copy').onclick = async () => { try { await navigator.clipboard.writeText($('link').value); $('st').textContent = 'คัดลอกแล้ว'; } catch { $('link').select(); $('st').textContent = 'กดคัดลอกจากช่องลิงก์ได้เลย'; } };
  $('share').onclick = async () => { try { await navigator.share({ text: 'มีฝากบอกปีใหม่ถึงเธอ', url: $('link').value }); } catch (e) { if (e.name !== 'AbortError') $('st').textContent = 'แชร์ไม่ได้ ลองคัดลอกลิงก์แทน'; } };

  // เสียงพูดในการ์ดรุ่นก่อน ยังกดฟังได้
  let au = null; const hush = () => { if (au) { au.pause(); au = null; } voiceUI(); };
  function voiceUI() { $('voice').hidden = !viewing?.voice; $('voice').textContent = au ? 'หยุดเสียง' : 'ฟังเสียง' + (viewing?.from ? 'จาก ' + viewing.from : 'พูดถึงคุณ'); }
  $('voice').onclick = () => { const was = au; hush(); if (was) return; au = new Audio(viewing.voice); au.onended = hush; au.play().catch(() => { hush(); $('voice').textContent = 'เบราว์เซอร์นี้เล่นเสียงนี้ไม่ได้'; }); voiceUI(); };
  const filled = c => { const p = c.pages.filter(p => p.items.some(o => o.t !== 'text' || o.v.trim())); return p.length ? p : c.pages.slice(0, 1); }; // ข้ามหน้าว่าง
  // พลิกหน้ากระดาษ ซ้ายหรือขวาตามทิศที่เปลี่ยนหน้า
  const leaf = (el, dir) => { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) el.animate([{ transform: `perspective(1100px) translateX(${dir * 45}%) rotateY(${dir * 75}deg) scale(.9)`, opacity: .15 }, { transform: `perspective(1100px) rotateY(${dir * -9}deg)`, opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); };

  // ---------- หน้าคนรับ ----------
  function show(c) { viewing = c; Card.loadPics(c.pics); Sky.photo(firstPic(c), c.face); go('view'); $('gt').textContent = c.to ? 'มีฝากบอกถึง ' + c.to : 'มีฝากบอกถึงคุณ'; $('gf').textContent = c.from ? 'จาก ' + c.from : 'จากใครบางคน'; $('reply').textContent = preview ? 'ไปหน้าส่ง' : 'เขียนตอบกลับ'; $('gate').hidden = false; $('reveal').hidden = $('env').hidden = $('skip').hidden = true; Sky.stop(); intro('view', !preview); }
  function reveal() { $('env').hidden = $('skip').hidden = true; $('reveal').hidden = false; voiceUI(); flip(0); $('final').className = 'ink'; $('stage').classList.add('ink'); Sky.party(); Sfx.play('bells'); }
  // การ์ดเอียงตามเมาส์ นิ้ว หรือการเอียงมือถือ
  const tilt = (x, y) => { const s = $('stage').style, c = v => Math.max(-1, Math.min(1, v)); s.setProperty('--x', c(x)); s.setProperty('--y', c(y)); };
  $('reveal').addEventListener('pointermove', e => tilt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1)); addEventListener('deviceorientation', e => { if (e.gamma !== null && !$('reveal').hidden) tilt(e.gamma / 30, (e.beta - 45) / 30); });
  function flip(n) { const ps = filled(viewing); vi = Math.min(ps.length - 1, Math.max(0, n)); $('vbar').hidden = ps.length < 2; $('vno').textContent = `${vi + 1} / ${ps.length}`; $('vprev').disabled = !vi; $('vnext').disabled = vi === ps.length - 1;
    $('final').className = ''; $('stage').classList.remove('ink'); Card.draw($('paper'), { ...ps[vi], items: [] }); Card.draw($('final'), ps[vi]); $('final').setAttribute('aria-label', 'การ์ดเขียนว่า ' + ps[vi].items.filter(o => o.t === 'text').map(o => o.v).join(' ') + (ps[vi].items.some(o => o.t === 'pic') ? ' มีรูปถ่าย' : '')); }
  Card.onpic = () => { if (!$('reveal').hidden) Card.draw($('final'), filled(viewing)[vi]); };
  function play() { hush(); Tree.hide(); $('gate').hidden = $('reveal').hidden = true; $('skip').hidden = viewing.mode === 'mail'; if (viewing.mode === 'mail') { Sky.idle(); $('env').className = ''; $('env').hidden = false; } else Sky.play(viewing.mode, viewing.msg.trim() || 'สวัสดีปีใหม่', reveal, viewing); }
  const page = d => { const was = vi; flip(vi + d); if (vi !== was) leaf($('stage'), d); }; $('vprev').onclick = () => page(-1); $('vnext').onclick = () => page(1); let sx = 0;
  $('final').onpointerdown = e => sx = e.clientX; $('final').onpointerup = e => { const d = e.clientX - sx; if (Math.abs(d) > 40) page(d < 0 ? 1 : -1); };
  addEventListener('keydown', e => { if (!$('view').hidden && !$('reveal').hidden) { if (e.key === 'ArrowRight') page(1); if (e.key === 'ArrowLeft') page(-1); } });
  $('open').onclick = $('again').onclick = e => Fx.run(e, play, !preview && e.currentTarget.id === 'open' ? 'gift' : undefined); $('skip').onclick = () => Sky.skip(); $('env').onclick = () => { if ($('env').className) return; $('env').className = 'on'; Sfx.play('chime'); setTimeout(reveal, 1500); };
  $('reply').onclick = e => Fx.run(e, () => { if (on) $('music').click(); if (preview) { preview = false; return go('write'); } try { history.replaceState(null, '', location.pathname); } catch {} const to = viewing.from, from = viewing.to; letter = { to, from, body: '' }; save(); sealed(false); go('write'); }, preview ? 'snow' : 'letter');
  // Auld Lang Syne (สาธารณสมบัติ) สังเคราะห์เสียงสด
  const song = 'g1 C1.5 C.5 C1 E1 D1.5 C.5 D1 E1 C1.5 C.5 E1 G1 A3 A1 G1.5 E.5 E1 C1 D1.5 C.5 D1 E1 C1.5 a.5 a1 g1 C3'.split(' '), hz = { g: 392, a: 440, C: 523.25, D: 587.33, E: 659.25, G: 783.99, A: 880 }; let ac, timer, when, idx, on = false;
  const plan = () => { if (when < ac.currentTime) when = ac.currentTime + .1; while (when < ac.currentTime + 1.5) { const n = song[idx++ % song.length], d = +n.slice(1) * .55; for (const [k, v] of [[1, .13], [2, .04], [.5, .06]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = hz[n[0]] * k; a.gain.setValueAtTime(0, when); a.gain.linearRampToValueAtTime(v, when + .015); a.gain.exponentialRampToValueAtTime(.0005, when + d + .8); o.connect(a).connect(ac.destination); o.start(when); o.stop(when + d + .8); } when += d; } };
  $('music').onclick = () => { on = !on; $('music').textContent = on ? 'ปิดเพลง' : 'เปิดเพลง'; press($('music'), on); if (on) { ac = new AudioContext(); when = ac.currentTime + .1; idx = 0; plan(); timer = setInterval(plan, 500); } else { clearInterval(timer); ac.close(); } };

  // ของขวัญใต้ต้นไม้ เสียง และข้อความนับถอยหลังหน้าแรก
  Gifts.source = () => $('view').hidden ? { coupons: COUPONS, from: '' } : viewing; Tree.ongift = i => { if (!Fx.busy) Gifts.open(i); }; $('more').onclick = () => { Sfx.play('chime'); Gifts.choose(); };
  const sound = () => all('.snd').forEach(b => { b.classList.toggle('off', !Sfx.on); b.setAttribute('aria-label', Sfx.on ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'); }); all('.snd').forEach(b => b.onclick = () => { Sfx.toggle(); sound(); }); sound();
  const TIPS = ['ลองแตะกล่องของขวัญใต้ต้นไม้ดูสิ', '', 'แตะน้องแพะ น้องหมี หรือต้นไม้ก็ได้นะ', '']; let beat = 0;
  setInterval(() => { if ($('home').hidden) return; beat++; const s = TIPS[(beat / 5 | 0) % 4], l = Gifts.left(); $('tip').textContent = s || (l ? `อีก ${l.d} วัน ${Gifts.two(l.h)}:${Gifts.two(l.m)}:${Gifts.two(l.s)} จะปีใหม่แล้ว` : 'สวัสดีปีใหม่!'); }, 1000);
  // เวทมนตร์มือ: เข้าจากหน้าแรก หรือหลังอ่านการ์ดจบ แล้วกลับไปที่เดิม
  let back = 'home'; all('.tomagic').forEach(b => b.onclick = e => Fx.run(e, () => { back = $('view').hidden ? 'home' : 'view'; const c = back === 'view' ? viewing : null; Sky.photo(c && firstPic(c), c?.face); go('magic'); Hands.start(c?.msg.trim() || 'สวัสดีปีใหม่'); }));
  $('mback').onclick = e => Fx.run(e, () => { go(back); if (back === 'view') { Sky.idle(); reveal(); } }, 'snow');
  addEventListener('resize', () => { if (!$('write').hidden) { grow(); live.resize(); } if (!$('reveal').hidden) flip(vi); });
  async function boot() { await Promise.race([Card.fonts, new Promise(r => setTimeout(r, 2500))]); const m = location.hash.match(/^#c=([\w-]+)/); preview = false;
    const tiny = await Tiny.open(location.hash); if (tiny) return show(tiny); if (/^#[mz]-/.test(location.hash)) { go('home'); if (SITE) $('got').lastChild.textContent = 'ลิงก์นี้ไม่ครบ ลองวางลิงก์เต็มที่ได้รับตรงนี้'; else document.querySelector('#home p').textContent = 'ลิงก์ฝากบอกนี้ไม่สมบูรณ์ ลองขอให้คนส่งคัดลอกมาใหม่อีกครั้ง'; return; }
    if (!m && window.CARD) try { return show(Card.clean(window.CARD)); } catch {}
    if (m) try { return show(await Card.decode(m[1])); } catch { go('home'); document.querySelector('#home p').textContent = 'ลิงก์ฝากบอกนี้ไม่สมบูรณ์ ลองขอให้คนส่งคัดลอกมาใหม่อีกครั้ง'; return; } go('home'); }
  Card.fonts.then(() => { if (!$('write').hidden) { grow(); live.resize(); } }); addEventListener('hashchange', boot); boot();
}
