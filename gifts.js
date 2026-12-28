// ของขวัญ 3 กล่องใต้ต้นไม้: เซียมซี คูปองลับแบบขูด นับถอยหลังปีใหม่
window.Gifts = (() => {
  const $ = i => document.getElementById(i), dlg = $('gift'), body = $('gbody'), R = Math.random; let timer, source = () => ({ coupons: [], from: '' });
  const el = (tag, text, cls, to = body) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ---------- วันปีใหม่ ----------
  function left(now = new Date()) { if (now.getMonth() === 0 && now.getDate() <= 15) return null; const s = Math.max(0, Math.floor((new Date(now.getFullYear() + 1, 0, 1) - now) / 1000)); return { d: s / 86400 | 0, h: s / 3600 % 24 | 0, m: s / 60 % 60 | 0, s: s % 60 }; }
  const two = n => String(n).padStart(2, '0');
  // ---------- เซียมซี ----------
  const LUCK = [['โชคใหญ่', 'ปีนี้เรื่องที่รอมานานจะมีข่าวดี อย่าเพิ่งถอดใจตรงโค้งสุดท้าย'], ['ความรักสดใส', 'คนใกล้ตัวรักคุณมากกว่าที่เขาพูดออกมา ลองกอดเขาดูสักที'], ['การเงินคล่องตัว', 'เงินจะเข้ามาหลายทาง แต่ของลดราคาก็จะเข้ามาหลายทางเหมือนกัน'], ['งานรุ่งเรียนเด่น', 'ความพยายามเงียบ ๆ ของคุณจะมีคนเห็น และเห็นชัดด้วย'], ['ได้เดินทาง', 'จะได้ไปที่ที่อยากไปมานาน เตรียมที่ว่างในมือถือไว้ถ่ายรูปได้เลย'], ['สุขภาพแข็งแรง', 'นอนให้พอ ดื่มน้ำให้เยอะ แล้วปีนี้คุณจะวิ่งไวเหมือนน้องแพะ'], ['มิตรภาพดี', 'เพื่อนเก่าจะทักมา และรอบนี้ไม่ได้มายืมเงิน'], ['ใจเบาสบาย', 'เรื่องที่เคยหนักจะค่อย ๆ เล็กลง คุณเก่งขึ้นกว่าปีที่แล้วเยอะ'], ['ของอร่อยตามมา', 'จะเจอร้านโปรดร้านใหม่ อย่าลืมพาคนที่ส่งการ์ดนี้ไปด้วย'], ['สมหวัง', 'พรข้อแรกที่คุณนึกถึงตอนนี้ มีโอกาสเป็นจริงสูงมาก'], ['เริ่มต้นใหม่', 'เป็นปีที่เหมาะจะลองสิ่งที่กลัวมานาน ลองก้าวเล็ก ๆ ก่อนก็ได้'], ['มีคนคิดถึง', 'มีคนหนึ่งคิดถึงคุณบ่อยมาก ไม่งั้นคงไม่ส่งสิ่งนี้มาให้']];
  const HUE = [['แดง', '#e2404c'], ['ทอง', '#e9b94c'], ['เขียว', '#2f9e6e'], ['ฟ้า', '#3d8fd6'], ['ม่วง', '#7e63d8'], ['ชมพู', '#ef7fa8']];
  function luck() {
    el('p', 'ตั้งใจนึกถึงเรื่องที่อยากรู้ แล้วเขย่าเลย');
    const cup = el('button', '', 'cup'); cup.setAttribute('aria-label', 'เขย่าเซียมซี');
    cup.innerHTML = `<svg viewBox="0 0 160 190" aria-hidden="true"><g id="sticks">${[42, 56, 70, 84, 98, 112].map((x, i) => `<rect x="${x}" y="${28 + i * 17 % 26}" width="8" height="110" rx="3" fill="#f3cf8c"/><rect x="${x}" y="${28 + i * 17 % 26}" width="8" height="15" rx="3" fill="#d93a4b"/>`).join('')}<g class="win"><rect x="76" y="30" width="10" height="110" rx="3" fill="#ffe7b0"/><rect x="76" y="30" width="10" height="18" rx="3" fill="#ffb52e"/></g></g><path d="M30 78h100l-9 104H39Z" fill="#b3283a"/><path d="M30 78h34l-3 104H39Z" fill="#d8475a"/><path d="M28 72h104v14H28Zm9 88h86l-1 10H38Z" fill="#f0c25e"/><path d="m80 100 7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="#f0c25e"/></svg>`;
    const out = el('div', '', 'fortune'); out.setAttribute('role', 'status'); const btn = el('button', 'เขย่าเซียมซี', 'main'); let last = -1, busy = false;
    const shake = () => { if (busy) return; busy = true; out.replaceChildren(); cup.classList.remove('up'); cup.classList.add('shake'); Sfx.play('rattle');
      setTimeout(() => { let n; do n = R() * LUCK.length | 0; while (n === last); last = n; const h = HUE[R() * 6 | 0]; cup.classList.remove('shake'); cup.classList.add('up'); Sfx.play('chime');
        el('h3', `ใบที่ ${n + 1} ${LUCK[n][0]}`, '', out); el('p', LUCK[n][1], '', out); const p = el('p', '', 'lucky', out), dot = el('i', '', '', p); dot.style.background = h[1]; el('span', `สีมงคล ${h[0]}  เลขนำโชค ${1 + R() * 9 | 0}`, '', p); btn.textContent = 'เขย่าอีกครั้ง'; busy = false; }, still ? 50 : 1050); };
    cup.onclick = btn.onclick = shake;
  }
  // ---------- คูปองขูด ----------
  function coupon() {
    const c = source(), list = (c.coupons || []).filter(s => s.trim()).slice(0, 3);
    if (!list.length) { el('p', 'กล่องนี้มีแต่กอดอุ่น ๆ หนึ่งที รับไปเลย', 'big'); return; }
    list.sort(() => R() - .5); const hint = el('p', list.length > 1 ? `เลือกขูดได้ใบเดียวนะ จาก ${list.length} ใบ` : 'ใช้นิ้วหรือเมาส์ขูดดูเลย'); hint.setAttribute('role', 'status'); let chosen = null; const all = [];
    for (const text of list) { const box = el('div', '', 'ticket'), t = el('b', text, '', box); t.setAttribute('aria-hidden', 'true'); const cv = el('canvas', '', '', box); cv.tabIndex = 0; cv.setAttribute('role', 'button'); cv.setAttribute('aria-label', 'ขูดคูปองใบนี้'); all.push(box);
      cv.width = 360; cv.height = 90; const g = cv.getContext('2d', { willReadFrequently: true }), l = g.createLinearGradient(0, 0, 360, 90); l.addColorStop(0, '#d9a441'); l.addColorStop(.5, '#ffe3a0'); l.addColorStop(1, '#c98a2c'); g.fillStyle = l; g.fillRect(0, 0, 360, 90); g.fillStyle = '#8a5a1c'; g.textAlign = 'center'; g.font = '600 24px Kanit,"Leelawadee UI",sans-serif'; g.fillText('ขูดตรงนี้', 180, 54); g.font = '18px "Segoe UI Symbol",sans-serif'; g.globalAlpha = .4; for (let i = 0; i < 12; i++) g.fillText('★', 16 + i * 30, i % 2 ? 22 : 80); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.lineWidth = 34; g.lineCap = 'round';
      let prev = null, n = 0, done = false;
      const take = () => { if (chosen && chosen !== box) return false; if (!chosen) { chosen = box; all.forEach(b => b.classList.toggle('off', b !== box)); } return !done; };
      const finish = () => { done = true; cv.remove(); t.removeAttribute('aria-hidden'); Sfx.play('chime'); hint.textContent = `ได้คูปอง “${text}”`; box.classList.add('won');
        const a = el('a', 'ส่งไปทวงทาง LINE', 'btn main'); a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://line.me/R/share?text=' + encodeURIComponent(`ขูดได้คูปองปีใหม่: ${text}\nเตรียมตัวไว้ได้เลยนะ`); };
      const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 360, (e.clientY - r.top) / r.height * 90]; };
      const rub = e => { if (!prev || done) return; const p = at(e); g.beginPath(); g.moveTo(...prev); g.lineTo(p[0] + .1, p[1]); g.stroke(); prev = p; if (++n % 5 === 0) { Sfx.play('scratch'); const d = g.getImageData(0, 0, 360, 90).data; let k = 0; for (let i = 3; i < d.length; i += 160) if (d[i] < 90) k++; if (k / (d.length / 160) > .48) finish(); } };
      cv.onpointerdown = e => { if (take()) { cv.setPointerCapture(e.pointerId); prev = at(e); rub(e); } }; cv.onpointermove = rub; cv.onpointerup = cv.onpointercancel = () => prev = null; cv.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && take()) { e.preventDefault(); finish(); } }; }
  }
  // ---------- นับถอยหลัง ----------
  function count() {
    const p = el('p', ''), row = el('div', '', 'clockrow'), cells = ['วัน', 'ชั่วโมง', 'นาที', 'วินาที'].map(n => { const d = el('div', '', '', row), b = el('b', '00', '', d); el('span', n, '', d); return b; }), wish = el('p', 'เหลือเวลาบอกรักใครสักคนก่อนขึ้นปีใหม่อีกเท่านี้เอง');
    let was = ''; const tick = () => { const t = left(); if (!t) { p.textContent = ''; row.hidden = true; wish.textContent = 'ปีใหม่มาถึงแล้ว ขอให้เป็นปีที่ใจดีกับคุณนะ'; wish.className = 'big'; return; } p.textContent = 'อีกไม่นานจะปีใหม่แล้ว'; [t.d, two(t.h), two(t.m), two(t.s)].forEach((v, i) => cells[i].textContent = v); if (was && was !== t.s + '') Sfx.play('tick'); was = t.s + ''; }; tick(); timer = setInterval(tick, 1000);
  }
  const LIST = [['เซียมซีปีใหม่', luck, '#7e63d8'], ['คูปองลับ', coupon, '#e2404c'], ['นับถอยหลังปีใหม่', count, '#2f9e6e']];
  function open(i) { clearInterval(timer); $('gtitle').textContent = LIST[i][0]; body.replaceChildren(); LIST[i][1](); if (!dlg.open) dlg.showModal(); }
  function choose() { clearInterval(timer); $('gtitle').textContent = 'ยังมีของขวัญอีก 3 กล่อง'; body.replaceChildren(); const row = el('div', '', 'boxes'); LIST.forEach(([n, , c], i) => { const b = el('button', '', '', row); b.innerHTML = `<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M10 34h60v46H10Z" fill="${c}"/><path d="M5 22h70v15H5Z" fill="${c}"/><path d="M5 22h70v4H5Z" fill="#fff5"/><path d="M34 22h12v58H34Z" fill="#ffd778"/><path d="M40 22C20 22 20 2 32 6q7 4 8 16Q41 10 48 6c12-4 12 16-8 16Z" fill="none" stroke="#ffd778" stroke-width="6"/></svg>`; el('span', n, '', b); b.onclick = () => { Sfx.play('pop'); open(i); }; }); dlg.showModal(); }
  $('gclose').onclick = () => dlg.close(); dlg.onclose = () => clearInterval(timer);
  dlg.onclick = e => { if (e.target !== dlg) return; const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); };
  return { open, choose, left, two, set source(f) { source = f; } };
})();
