// เสียงเอฟเฟกต์ สังเคราะห์สดในเบราว์เซอร์ ไม่ต้องใช้ไฟล์เสียง (ดังเฉพาะหลังผู้ใช้แตะแล้วเท่านั้น)
window.Sfx = (() => {
  let ac, on = true; try { on = localStorage.nyMute !== '1'; } catch {}
  const ctx = () => { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, len, { type = 'sine', v = .12, to = f, at = 0, vib = 0 } = {}) { const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    if (vib) { const l = c.createOscillator(), m = c.createGain(); l.frequency.value = 13; m.gain.value = vib; l.connect(m).connect(o.frequency); l.start(t); l.stop(t + len); }
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a).connect(c.destination); o.start(t); o.stop(t + len + .02); }
  function noise(len, f0, f1, v = .2, at = 0) { const c = ctx(), t = c.currentTime + at, b = c.createBuffer(1, c.sampleRate * len | 0, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), q = c.createBiquadFilter(), a = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + len); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(q).connect(a).connect(c.destination); s.start(t); }
  const bell = (f, at = 0, v = .1) => { tone(f, 1.1, { v, at }); tone(f * 2.76, .6, { v: v * .3, at }); };
  const S = {
    bells: () => [1047, 1319, 1568, 2093].forEach((f, i) => bell(f, i * .07, .07)),
    goat: () => tone(430, .55, { type: 'sawtooth', v: .07, to: 340, vib: 45 }),
    squeak: () => tone(900, .16, { v: .09, to: 1700 }),
    boing: () => { tone(190, .32, { type: 'triangle', v: .2, to: 520 }); tone(1300, .3, { v: .05, at: .2, to: 1600 }); },
    pop: () => { noise(.22, 1800, 500, .18); tone(620, .12, { v: .08, to: 1200 }); },
    chime: () => [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * .09, .08)),
    tick: () => noise(.04, 3200, 2600, .16), dong: () => { bell(392, 0, .2); bell(523, 0, .1); },
    whoosh: () => noise(.6, 350, 2600, .16), thud: () => { tone(130, .25, { v: .3, to: 50 }); noise(.2, 900, 300, .2); },
    rattle: () => { for (let i = 0; i < 9; i++) noise(.05, 1500 + i % 3 * 500, 1200, .16, i * .1); }, scratch: () => noise(.07, 4200, 3000, .05)
  };
  const FX = { gift: [['whoosh', 0], ['tick', 420], ['tick', 600], ['pop', 800], ['chime', 860]], clock: [['tick', 250], ['tick', 420], ['tick', 590], ['tick', 760], ['dong', 890]], herd: [['whoosh', 0], ['goat', 220], ['squeak', 1050]], letter: [['whoosh', 0], ['squeak', 330], ['chime', 720]], rocket: [['whoosh', 0], ['thud', 520], ['pop', 560], ['bells', 640]], snow: [['whoosh', 0], ['thud', 260]] };
  const play = n => { if (on) try { S[n]?.(); } catch {} };
  return { play, scene: k => { if (on) for (const [n, ms] of FX[k] || []) setTimeout(play, ms, n); }, get on() { return on; }, toggle() { on = !on; try { localStorage.nyMute = on ? '0' : '1'; } catch {} if (on) play('chime'); return on; } };
})();
