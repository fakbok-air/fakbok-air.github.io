// เวทมนตร์มือ: กล้องจับมือ (MediaPipe ทำงานในเครื่อง ไม่ส่งภาพออกไปไหน) แล้วสั่งโดรนด้วยท่ามือ ไม่มีกล้องก็ใช้เมาส์หรือนิ้วแทนได้
window.Hands = (() => {
  const V = '1.5.0', OWN = window.CAM && new URL('mp', document.baseURI).href, CDN = OWN || 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + V, MODEL = OWN ? OWN + '/hand.bin' : 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
  const $ = i => document.getElementById(i), M = { on: false, x: 0, y: 0, g: null, s: 1, pts: null, turn: 0 };
  let video, stream, marker, live = false, raw = null, streak = 0, lost = 0, lastT = -1, raf = 0, run = 0;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
  // จำแนกท่าจากจุดข้อมือ 21 จุด: 0 ข้อมือ, 4 ปลายโป้ง, 8 ชี้, 12 กลาง, 16 นาง, 20 ก้อย
  function classify(p, was) {
    const palm = dist(p[0], p[9]) || 1, up = [8, 12, 16, 20].map(i => dist(p[i], p[0]) > dist(p[i - 2], p[0]) * 1.12), pinch = dist(p[4], p[8]) / palm, n = up.filter(Boolean).length;
    const curled = dist(p[8], p[5]) < palm * .45 && !up[1] && !up[2] && !up[3]; // กำหมัด ปลายโป้งก็อยู่ใกล้นิ้วชี้ จึงต้องแยกออก
    if (!curled && pinch < (was === 'pinch' ? .42 : .27)) return 'pinch';
    const far = dist(p[4], p[5]) / palm, high = p[5].y - p[4].y; // นิ้วโป้งกางออก และชี้ขึ้นเหนือข้อนิ้ว
    if (n === 0) return far > .5 && high > palm * .3 ? 'thumb' : 'fist';
    if (up[0] && up[3] && !up[1] && !up[2]) return 'love'; if (up[0] && !up[1] && !up[2] && !up[3]) return 'point'; if (up[0] && up[1] && !up[2] && !up[3]) return 'peace'; return n >= 3 ? 'open' : null;
  }
  function pair(a, b) { // สองมือประกบเป็นหัวใจ: ปลายชี้ชนกัน ปลายโป้งชนกัน และปลายชี้อยู่เหนือปลายโป้ง
    const palm = (dist(a[0], a[9]) + dist(b[0], b[9])) / 2 || 1; return dist(a[8], b[8]) < palm * .6 && dist(a[4], b[4]) < palm * .6 && (a[4].y + b[4].y - a[8].y - b[8].y) / 2 > palm * .25;
  }
  let main = null;
  function feed(all) { // all = จุดของแต่ละมือ 0..1 ในภาพกล้อง (ยังไม่กลับซ้ายขวา)
    let p = all[0], other = null; if (all[1]) { if (main && Math.hypot(all[1][0].x - main.x, all[1][0].y - main.y) < Math.hypot(p[0].x - main.x, p[0].y - main.y)) p = all[1]; other = p === all[0] ? all[1] : all[0]; } main = p ? { x: p[0].x, y: p[0].y } : null; // ตามมือเดิมไว้
    if (!p) { if (++lost > 8) { M.on = false; M.g = null; M.pts = M.pts2 = M.two = null; tell(); } return; } lost = 0;
    const ar = video ? video.videoWidth / video.videoHeight : 4 / 3, flat = p => p.map(a => ({ x: a.x * ar, y: a.y, z: (a.z || 0) * ar })), q = flat(p), g = other && pair(q, flat(other)) ? 'hearts' : classify(q, M.g);
    if (g === raw) streak++; else { raw = g; streak = 1; } let fresh = !M.on; if (g && g !== M.g && streak >= 3) { M.g = g; fresh = true; } // ต้องเห็นท่าเดิม 3 ภาพติด กันสั่น
    const fit = a => [innerWidth * (.5 - (a.x - .5) * 1.25), innerHeight * (.5 + (a.y - .5) * 1.2)], c = M.g === 'hearts' && other ? { x: (p[8].x + other[8].x + p[4].x + other[4].x) / 4, y: (p[8].y + other[8].y + p[4].y + other[4].y) / 4 } : M.g === 'point' || M.g === 'peace' ? p[8] : M.g === 'pinch' ? { x: (p[4].x + p[8].x) / 2, y: (p[4].y + p[8].y) / 2 } : { x: (p[0].x + p[9].x) / 2, y: (p[0].y + p[9].y) / 2 }, [x, y] = fit(c), go = Math.hypot(x - M.x, y - M.y), k = fresh ? 1 : M.g === 'point' ? Math.min(.85, .28 + go / 70) : .45; // เริ่มท่าใหม่ให้ย้ายจุดทันที เส้นจะได้ไม่ลากพาด / เขียนช้ากรองสั่นมาก เขียนเร็วตามทัน
    M.two = other && M.g === 'open' && classify(flat(other)) === 'open' ? { d: Math.abs(p[9].x - other[9].x), a: Math.atan2(p[9].y - other[9].y, Math.abs(p[9].x - other[9].x)) * (p[9].x < other[9].x ? -1 : 1) } : null;
    M.x += (x - M.x) * k; M.y += (y - M.y) * k; M.s += (Math.min(1.5, Math.max(.6, dist(q[0], q[9]) / .3)) - M.s) * .2; const old = M.pts; M.pts = p.map((a, i) => { const b = fit(a), o = old?.[i]; return o ? [o[0] + (b[0] - o[0]) * .6, o[1] + (b[1] - o[1]) * .6] : b; }); M.pts2 = other ? other.map(fit) : null; M.on = true; tell();
  }
  let shown; function tell() { const g = M.g === 'lift' ? 'point' : M.g || ''; if (g === shown) return; shown = g; document.querySelectorAll('#moves [data-g]').forEach(e => e.classList.toggle('on', e.dataset.g === g)); }
  const say = s => $('mst').textContent = s;
  function loop() { if (!live) return; raf = requestAnimationFrame(loop); if (video.readyState < 2 || video.currentTime === lastT) return; lastT = video.currentTime; let r; try { r = marker.detectForVideo(video, performance.now()); } catch (e) { console.warn(e); return; } feed(r.landmarks); }
  async function camera() {
    if (live) return; const id = ++run; $('mcam').disabled = true; say('กำลังขอใช้กล้อง');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw { name: 'NoCam' };
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }); if (id !== run) return s.getTracks().forEach(k => k.stop()); stream = s;
      video = $('mvid'); video.srcObject = s; await video.play(); if (id !== run) return; $('mvid').hidden = false; say('กำลังโหลดตัวจับมือ ครั้งแรกรอสักครู่');
      if (!marker) { const { HandLandmarker, FilesetResolver } = await import(CDN + (OWN ? '/vision.js' : '/vision_bundle.mjs')), files = await FilesetResolver.forVisionTasks(OWN || CDN + '/wasm'), opt = d => ({ baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: 'VIDEO', numHands: 2 }); try { marker = await HandLandmarker.createFromOptions(files, opt('GPU')); } catch { marker = await HandLandmarker.createFromOptions(files, opt('CPU')); } }
      if (id !== run) return; live = true; $('mcam').hidden = true; $('mlow').classList.add('live'); say('ยกมือให้กล้องเห็น แล้วลองทำมือจีบ'); loop();
    } catch (e) { if (id !== run) return; console.warn(e); release(); $('mcam').disabled = false; say(e.name === 'NotAllowedError' ? window.CAM ? 'ถ้าเพิ่งกดอนุญาต ให้กดเปิดกล้องอีกครั้ง ถ้าเปิดในแอป ลองเปิดลิงก์ใน Chrome หรือ Safari แทน' : 'ยังไม่ได้อนุญาตให้ใช้กล้อง เล่นด้วยเมาส์หรือนิ้วไปก่อนได้' : e.name === 'NotFoundError' || e.name === 'NoCam' ? 'ไม่เจอกล้อง เล่นด้วยเมาส์หรือนิ้วแทนได้เลย' : e.name === 'NotReadableError' ? 'กล้องถูกแอปอื่นใช้อยู่ ปิดแล้วลองใหม่' : 'โหลดตัวจับมือไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองใหม่'); }
  }
  function release() { live = false; $('mlow').classList.remove('live'); cancelAnimationFrame(raf); stream?.getTracks().forEach(k => k.stop()); stream = null; if (video) { video.srcObject = null; video.hidden = true; } }
  function stop() { run++; shot = 0; $('mcount').hidden = true; M.pts2 = null; release(); M.on = false; M.g = null; M.pts = M.two = null; M.pen = false; bar(''); shown = undefined; tell(); }
  function start(text) { stop(); $('mcam').hidden = $('mcam').disabled = false; say(window.SITE && !window.CAM ? 'กดค้างบนจอแล้วปล่อย หรือแตะท่ามือด้านล่าง' : 'กดเปิดกล้อง หรือกดค้างบนจอแล้วปล่อย'); M.x = innerWidth / 2; M.y = innerHeight * .4; Sky.magic(M, text); }
  // เมาส์หรือนิ้ว: ขยับ = หมุน, กดค้าง = จีบ, ปล่อย = ระเบิด
  const box = $('magic'), at = e => { M.x = e.clientX; M.y = e.clientY; };
  box.addEventListener('pointerdown', e => { if (live || e.target.closest('button,#wbar,#moves')) return; at(e); M.on = true; M.g = M.pen ? 'point' : 'pinch'; tell(); try { box.setPointerCapture(e.pointerId); } catch {} });
  box.addEventListener('pointermove', e => { if (live) return; at(e); if (!M.g) M.g = 'open'; M.on = true; tell(); });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { if (live) return; if (M.pen) { M.g = 'lift'; return; } if (M.g !== 'pinch') return; M.g = 'open'; tell(); });
  document.querySelectorAll('#moves [data-g]').forEach(b => b.onclick = () => { if (live) { if (b.dataset.g === 'point') say(HOW); return; } Sky.ink('clear'); M.pen = b.dataset.g === 'point'; if (M.pen) { M.on = true; M.g = 'lift'; tell(); say('ใช้นิ้วหรือเมาส์ลากเขียนบนฟ้าได้เลย เขียนเสร็จกด "เสร็จแล้ว"'); return; } M.on = true; M.x = innerWidth / 2; M.y = innerHeight * .4; M.g = b.dataset.g; tell(); if (M.g === 'pinch') setTimeout(() => { if (!live && M.g === 'pinch') { M.g = 'open'; tell(); } }, 1300); });
  // ---------- เขียนข้อความ ----------
  const HOW = 'ชูนิ้วชี้เพื่อเขียน ชูสองนิ้วเพื่อยกปากกา แบมือค้างไว้เมื่อเขียนเสร็จ กำมือค้างไว้เพื่อล้าง'; let strokes = null, text = '', job = 0;
  function bar(s) { $('wbar').hidden = !s; $('wdone').hidden = $('wundo').hidden = $('wclear').hidden = s !== 'write'; $('wpaste').hidden = s !== 'said' || !api.onpaste; if (s !== 'said') { $('wguess').replaceChildren(); text = ''; job++; M.busy = false; } }
  M.onink = (s, st) => { bar(s); if (s === 'write') say(live ? HOW : 'เขียนต่อได้เลย เสร็จแล้วกดปุ่มด้านล่าง'); if (s === 'said') { strokes = st; if (M.pen) { M.pen = false; M.g = 'open'; tell(); } say(live ? 'โดรนแปรเป็นลายมือคุณแล้ว ทำมือจีบแล้วปล่อยเพื่อไปรูปถัดไป' : 'โดรนแปรเป็นลายมือคุณแล้ว'); } };
  async function read() { // อ่านลายมือเป็นตัวพิมพ์ ส่งเฉพาะพิกัดเส้นไปที่บริการของ Google เมื่อผู้ใช้กดปุ่มเอง
    const id = ++job, st = strokes; if (!st) return; M.busy = true; $('wread').disabled = true; say('กำลังอ่านลายมือ');
    try { const t0 = st[0][0][2], r = await (await fetch('https://inputtools.google.com/request?itc=th-t-i0-handwrit&app=demopage', { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: innerWidth, writing_area_height: innerHeight }, pre_context: '', max_num_results: 4, max_completions: 0, language: 'th', ink: st.map(s => [s.map(p => Math.round(p[0])), s.map(p => Math.round(p[1])), s.map(p => p[2] - t0)]) }] }) })).json(); if (id !== job) return;
      const list = (r[0] === 'SUCCESS' && r[1]?.[0]?.[1] || []).filter(s => typeof s === 'string' && s.trim()).map(s => s.trim().slice(0, 60)).slice(0, 4); if (!list.length) throw Error('empty');
      const pick = s => { text = s; Sky.sayText(s); [...$('wguess').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === s)); }; $('wguess').replaceChildren(...list.map(s => { const b = document.createElement('button'); b.textContent = s; b.onclick = () => pick(s); return b; })); pick(list[0]); say(list.length > 1 ? 'ถ้าอ่านผิด เลือกคำที่ถูกได้' : 'อ่านได้แล้ว');
    } catch (e) { if (id === job) { console.warn(e); say(e.message === 'empty' ? 'อ่านไม่ออก ลองเขียนตัวใหญ่ขึ้นแล้วกดใหม่' : 'ติดต่อ Google ไม่ได้ เช็กอินเทอร์เน็ตแล้วกดอีกครั้ง'); } }
    finally { if (id === job) M.busy = false; $('wread').disabled = false; }
  }
  $('wdone').onclick = () => Sky.ink('done'); $('wundo').onclick = () => Sky.ink('undo'); $('wclear').onclick = () => Sky.ink('clear');
  $('wread').onclick = () => { if (!$('wdone').hidden) { strokes = null; Sky.ink('done'); if (!strokes) return say('เส้นสั้นไป ลองเขียนใหม่อีกครั้ง'); } read(); }; // กดตอนกำลังเขียนอยู่ = เสร็จแล้วอ่านเลย
  $('wpaste').onclick = () => { api.onpaste?.(strokes, text); $('wpaste').hidden = true; say('แปะลงการ์ดของคุณแล้ว'); Sfx.play('pop'); };
  $('mhelp').onclick = () => $('help').showModal(); $('hclose').onclick = () => $('help').close();
  // ถ่ายรูป: นับ 3 แล้วเก็บภาพท้องฟ้า
  let blob, shot = 0; const pic = $('photo');
  $('mshot').onclick = async () => { if (shot) return; const id = shot = Date.now(), n = $('mcount'); n.hidden = false; for (const k of [3, 2, 1]) { n.textContent = k; Sfx.play('tick'); await new Promise(r => setTimeout(r, 800)); if (id !== shot) return; } n.hidden = true; blob = await Sky.snap(live ? video : null); shot = 0; if (box.hidden || !blob) return; Sfx.play('pop'); URL.revokeObjectURL($('pimg').src); $('psave').href = $('pimg').src = URL.createObjectURL(blob); $('pshare').hidden = !navigator.canShare?.({ files: [new File([blob], 'newyear.jpg', { type: 'image/jpeg' })] }); pic.showModal(); };
  $('pshare').onclick = async () => { try { await navigator.share({ files: [new File([blob], 'newyear.jpg', { type: 'image/jpeg' })] }); } catch {} }; $('pclose').onclick = () => pic.close();
  $('mcam').onclick = camera; document.addEventListener('visibilitychange', () => { if (document.hidden && (live || stream)) { stop(); $('mcam').hidden = $('mcam').disabled = false; say('ปิดกล้องให้แล้ว กดเปิดใหม่ได้เลย'); } });
  const api = { onpaste: null, start, stop, camera, classify, pair, feed, M, get live() { return live; } }; return api;
})();
