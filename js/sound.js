/* Trạm Kiểm Tra Không Gian – ÂM THANH màn con (🎨 #23, D44b). Chỉ màn con; màn cô không có âm thanh.
   Tự soạn 100% bằng Web Audio (không tệp nhạc, không nhạc có bản quyền, không thư viện).
   Chọn "đầu xa" thay vì kiểu quen (chuông sine, arpeggio Đô trưởng, chiptune 8-bit):
     · nhạc nền nhịp 12/8 (lắc lư kiểu châu Phi: mõ gỗ gõ "standard bell" x.x.xx.x.x.x), giọng Rê Lydian (nốt Sol# – nghe "lơ lửng không gian"),
       đàn kalimba tổng hợp FM + bass "bóp bong bóng" + lắc cát rất nhẹ + nền hơi thở; 2 đoạn A/B ≈ 42 giây rồi lặp.
     · tiếng chạm = giọt nước ngược (vút lên) · Xong = 3 nốt quãng 4 chồng (La–Rê–Sol#) · 3-2-1 = tiếng sóng ra-đa có tiếng vọng
       · vào bài = gió vút + hợp âm · khen = thác kalimba Lydian đi lên + lấp lánh.
   Âm lượng nhỏ (nhạc nền ~ -32 dB, tiếng ~ -18 dB). Chỉ kêu sau cú chạm đầu tiên (luật tự phát của trình duyệt).
   Tắt/bật: Sound.button() – nút tròn góc trên phải; nhớ theo máy (localStorage "apptest.sound.muted").

   API: Sound.unlock() · Sound.music(true|false) · Sound.tap() · Sound.done() · Sound.count(3|2|1) · Sound.go() · Sound.praise(stars)
        Sound.setMuted(b) · Sound.isMuted() · Sound.button() → <button> · Sound.render(script, giây) → Promise<AudioBuffer> (nghe thử / kiểm) */
(function () {
  "use strict";
  var KEY = "apptest.sound.muted";
  var AC = window.AudioContext || window.webkitAudioContext;
  var muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) {}

  /* ---------- nhạc lý ---------- */
  var MUS = 0.2, DUCK = 0.08;                                            // mức nhạc nền / lúc khen
  var BEAT = 60 / 92, STEP = BEAT / 3, BAR = STEP * 12, BARS = 8;          // 12/8, nhịp chấm đen = 92
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  // Rê Lydian: D E F# G# A B C#. Hợp âm 8 ô nhịp: Dmaj7 | E/D | Dmaj7 | E/D | Bm7 | C#m7 | Dmaj9 | E
  var BASS = [38, 38, 38, 38, 35, 37, 38, 40];
  var PAD = [[62, 66, 69, 73], [64, 68, 71, 74], [62, 66, 69, 73], [64, 68, 71, 74], [59, 62, 66, 69], [61, 64, 68, 71], [62, 66, 69, 76], [64, 68, 71, 76]];
  // giai điệu đoạn A: [bước 0..11, nốt]
  var MEL = [
    [[0, 81], [2, 78], [4, 81], [7, 85], [9, 81]],
    [[0, 80], [2, 83], [4, 80], [5, 76], [9, 83], [11, 80]],
    [[0, 78], [2, 81], [4, 86], [7, 85], [9, 81], [11, 78]],
    [[0, 80], [3, 78], [6, 76], [9, 71]],
    [[0, 86], [2, 83], [4, 78], [7, 81], [9, 83]],
    [[0, 85], [2, 80], [4, 76], [7, 80], [9, 83]],
    [[0, 81], [2, 85], [4, 88], [5, 86], [7, 81], [9, 78]],
    [[0, 80], [4, 83], [6, 88]]
  ];
  var BELL = [0, 2, 4, 5, 7, 9, 11];                                   // mõ gỗ 12/8
  var BELL_SET = {}; BELL.forEach(function (s) { BELL_SET[s] = 1; });

  /* ---------- máy ---------- */
  function Engine(ctx) {
    var E = { ctx: ctx };
    var master = ctx.createGain(); master.gain.value = 1;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ctx.destination);
    var music = ctx.createGain(); music.gain.value = MUS; music.connect(master);
    var sfx = ctx.createGain(); sfx.gain.value = 0.45; sfx.connect(master);
    // phòng vang nhỏ (tự sinh) – "không gian"
    var verb = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 1.6), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; }
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = rnd() * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir;
    var verbIn = ctx.createGain(); verbIn.gain.value = 0.22; verbIn.connect(verb); verb.connect(master);
    // tiếng ồn trắng dùng chung
    var nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0);
    for (var k = 0; k < nd.length; k++) nd[k] = rnd();
    E.master = master; E.music = music; E.sfx = sfx;

    function env(g, t, a, peak, dec) {
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
    }
    function osc(type, f, t, stop) { var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(stop); return o; }

    /* đàn kalimba: FM (sóng điều chế ×4 tắt nhanh = tiếng "tinh" của phím sắt) + bội âm lệch ×5.95 */
    E.kalimba = function (t, m, vel, out, dec) {
      var f = hz(m), D = dec || 1.3, g = ctx.createGain(), car = osc("sine", f, t, t + D + 0.1);
      var mod = osc("sine", f * 4, t, t + 0.2), mg = ctx.createGain();
      mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(1, t + 0.09);
      mod.connect(mg); mg.connect(car.frequency);
      var tine = osc("sine", f * 5.95, t, t + 0.2), tg = ctx.createGain(); env(tg, t, 0.002, vel * 0.18, 0.12);
      tine.connect(tg); tg.connect(out || music);
      env(g, t, 0.004, vel, D); car.connect(g); g.connect(out || music);
      var s = ctx.createGain(); s.gain.value = 0.9; g.connect(s); s.connect(verbIn);
    };
    /* bass "bóp bong bóng": sine trượt từ quãng 8 xuống */
    E.bass = function (t, m, vel) {
      var f = hz(m), o = osc("sine", f * 2, t, t + 0.6), g = ctx.createGain();
      o.frequency.exponentialRampToValueAtTime(f, t + 0.045);
      env(g, t, 0.008, vel, 0.42); o.connect(g); g.connect(music);
    };
    E.kick = function (t, vel) {
      var o = osc("sine", 120, t, t + 0.4), g = ctx.createGain();
      o.frequency.exponentialRampToValueAtTime(46, t + 0.12); env(g, t, 0.004, vel, 0.28); o.connect(g); g.connect(music);
    };
    E.shaker = function (t, vel) {
      var s = ctx.createBufferSource(); s.buffer = nb; var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 7200; bp.Q.value = 0.9;
      var g = ctx.createGain(); env(g, t, 0.003, vel, 0.055); s.connect(bp); bp.connect(g); g.connect(music); s.start(t, Math.random() * 0.5); s.stop(t + 0.1);
    };
    E.tok = function (t, vel, p) {   // mõ gỗ nhỏ
      var o = osc("triangle", p || 1760, t, t + 0.1), g = ctx.createGain();
      o.frequency.exponentialRampToValueAtTime((p || 1760) * 0.9, t + 0.05); env(g, t, 0.002, vel, 0.05); o.connect(g); g.connect(music);
    };
    E.pad = function (t, notes, dur, vel) {
      notes.forEach(function (m) {
        [-7, 7].forEach(function (cents) {
          var o = osc("triangle", hz(m - 12) * Math.pow(2, cents / 1200), t, t + dur + 1.2), lp = ctx.createBiquadFilter(), g = ctx.createGain();
          lp.type = "lowpass"; lp.frequency.value = 1000;
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + 0.7); g.gain.setValueAtTime(vel, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.1);
          o.connect(lp); lp.connect(g); g.connect(music);
        });
      });
    };
    E.noiseSweep = function (t, f0, f1, dur, vel) {
      var s = ctx.createBufferSource(); s.buffer = nb; var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.5;
      bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(bp); bp.connect(g); g.connect(sfx); s.start(t); s.stop(t + dur + 0.05);
    };

    /* một bước nhạc (bước = 1 móc đơn 12/8). cycle chẵn = đoạn A (giai điệu), lẻ = đoạn B (rải hợp âm thấp, thưa hơn) */
    E.step = function (t, n) {
      var bar = Math.floor(n / 12) % BARS, s = n % 12, cyc = Math.floor(n / (12 * BARS)), B = cyc % 2 === 1;
      if (s === 0) { E.kick(t, 0.5); E.pad(t, PAD[bar], BAR - 0.3, 0.012); }
      if (s === 6 || (s === 10 && bar % 2)) E.kick(t, 0.28);
      if (s === 0) E.bass(t, BASS[bar], 0.42);
      if (s === 5) E.bass(t, BASS[bar] + 7, 0.26);
      if (s === 9) E.bass(t, BASS[bar] + 12, 0.22);
      E.shaker(t, s % 3 === 0 ? 0.05 : 0.022);
      if (BELL_SET[s]) E.tok(t, s === 0 ? 0.05 : 0.032, s === 5 || s === 11 ? 1568 : 1760);
      if (!B) MEL[bar].forEach(function (p) { if (p[0] === s) E.kalimba(t, p[1], 0.17, null, 1.1); });
      else if (BELL_SET[s] && s !== 4 && s !== 9) { var ch = PAD[bar]; E.kalimba(t, ch[(s * 3 + bar) % 4], 0.1, null, 0.8); }
    };
    return E;
  }

  /* ---------- trực tiếp ---------- */
  var ctx = null, E = null, playing = false, wantMusic = false, nextN = 0, nextT = 0, timer = null, lastTap = 0, lastPop = 0;
  function ready() {
    if (!AC) return false;
    if (!ctx) { try { ctx = new AC(); E = Engine(ctx); E.master.gain.value = muted ? 0 : 1; } catch (e) { ctx = null; return false; } }
    if (ctx.state === "suspended" && !document.hidden) { try { ctx.resume(); } catch (e) {} }
    return true;
  }
  function pump() {
    if (!E || !playing) return;
    while (nextT < ctx.currentTime + 0.15) { E.step(nextT, nextN); nextN++; nextT += STEP; }
  }
  function startMusic() {
    if (playing || muted || !ready() || !ctx || ctx.state !== "running") return;
    playing = true; nextN = 0; nextT = ctx.currentTime + 0.08;
    E.music.gain.cancelScheduledValues(ctx.currentTime); E.music.gain.setValueAtTime(MUS, ctx.currentTime);
    pump(); timer = setInterval(pump, 40);
  }
  function stopMusic() { playing = false; if (timer) clearInterval(timer); timer = null; }
  function sfxOk() { return !muted && ready() && ctx.state === "running"; }
  function duck(sec) { if (!E) return; var g = E.music.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(DUCK, t + 0.1); g.setValueAtTime(DUCK, t + sec); g.linearRampToValueAtTime(MUS, t + sec + 0.8); }

  /* tiếng (dùng chung cho trực tiếp và kết xuất) */
  var FX = {
    tap: function (E, t) {   // giọt nước ngược
      var c = E.ctx, o = c.createOscillator(), g = c.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(1480, t + 0.035); o.start(t); o.stop(t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      o.connect(g); g.connect(E.sfx);
    },
    done: function (E, t) { [[69, 0], [74, 0.075], [80, 0.15]].forEach(function (p) { E.kalimba(t + p[1], p[0] + 12, 0.42, E.sfx, 1.2); }); },
    pop: function (E, t) {   // #33A: "pụp" rất nhỏ khi có bạn mới vào phòng chờ – bọt nảy lên + một nốt kalimba nhẹ
      var c = E.ctx, o = c.createOscillator(), g = c.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.06); o.start(t); o.stop(t + 0.16);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g); g.connect(E.sfx);
      E.kalimba(t + 0.05, 88, 0.12, E.sfx, 0.7);
    },
    count: function (E, t, n) {
      var m = { 3: 81, 2: 83, 1: 85 }[n] || 81, c = E.ctx, o = c.createOscillator(), mo = c.createOscillator(), mg = c.createGain(), g = c.createGain();
      o.type = "sine"; o.frequency.value = hz(m); mo.type = "sine"; mo.frequency.value = hz(m) * 1.5; mg.gain.value = hz(m) * 0.25;
      mo.connect(mg); mg.connect(o.frequency); o.start(t); mo.start(t); o.stop(t + 0.7); mo.stop(t + 0.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g); g.connect(E.sfx);
      var sendE = c.createGain(); sendE.gain.value = 0.6; g.connect(sendE); sendE.connect(echoOf(E));
    },
    go: function (E, t) {
      E.noiseSweep(t, 260, 3800, 0.55, 0.22);
      [62, 69, 76, 80].forEach(function (m, i) { E.kalimba(t + 0.42 + i * 0.03, m + 12, 0.3, E.sfx, 1.6); });
    },
    praise: function (E, t, stars) {
      var run = [74, 76, 78, 80, 81, 83, 85, 86, 88];
      run.forEach(function (m, i) { E.kalimba(t + i * 0.055, m, 0.3 + i * 0.012, E.sfx, 1.0); });
      var t2 = t + run.length * 0.055 + 0.05, c = E.ctx;
      [50, 69, 76, 80, 85].forEach(function (m) { E.kalimba(t2, m + (m < 60 ? 12 : 0), m < 60 ? 0.35 : 0.26, E.sfx, 2.2); });
      var bo = c.createOscillator(), bg = c.createGain(); bo.type = "sine"; bo.frequency.value = hz(38); bo.start(t2); bo.stop(t2 + 1.6);
      bg.gain.setValueAtTime(0.0001, t2); bg.gain.linearRampToValueAtTime(0.35, t2 + 0.02); bg.gain.exponentialRampToValueAtTime(0.0001, t2 + 1.4); bo.connect(bg); bg.connect(E.sfx);
      var n = 3 + 3 * Math.max(1, Math.min(3, stars || 3)), seed = 3;
      for (var i = 0; i < n; i++) {
        seed = (seed * 48271) % 2147483647;
        var ts = t2 + 0.12 + i * 0.09, m2 = [93, 95, 97, 98, 100][seed % 5];
        var o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = hz(m2); o.start(ts); o.stop(ts + 0.3);
        g.gain.setValueAtTime(0.0001, ts); g.gain.linearRampToValueAtTime(0.07, ts + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, ts + 0.22); o.connect(g); g.connect(E.sfx);
      }
    }
  };
  var echoes = typeof WeakMap === "function" ? new WeakMap() : null;
  function echoOf(E) {   // tiếng vọng 1 lần/động cơ
    if (echoes && echoes.has(E)) return echoes.get(E);
    var c = E.ctx, d = c.createDelay(1), fb = c.createGain(), out = c.createGain();
    d.delayTime.value = STEP; fb.gain.value = 0.35; out.gain.value = 0.55; d.connect(fb); fb.connect(d); d.connect(out); out.connect(E.sfx);
    if (echoes) echoes.set(E, d); return d;
  }
  function fx(name, a) {
    if (muted || !ready()) return;
    if (ctx.state === "running") return FX[name](E, ctx.currentTime + 0.005, a);
    try { ctx.resume().then(function () { FX[name](E, ctx.currentTime + 0.005, a); }); } catch (e) {}   // cú chạm đầu: chờ mở khoá rồi kêu
  }

  /* ---------- mở khoá bằng cú chạm đầu tiên ---------- */
  function unlock() {
    if (!ready()) return;
    if (ctx.state !== "running") { try { ctx.resume().then(function () { if (wantMusic) startMusic(); }); } catch (e) {} }
    else if (wantMusic) startMusic();
  }
  ["pointerdown", "keydown", "touchend"].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { stopMusic(); try { ctx.suspend(); } catch (e) {} }
    else { try { ctx.resume().then(function () { if (wantMusic) startMusic(); }); } catch (e) {} }
  });

  /* ---------- nút tắt tiếng ---------- */
  var ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6.2l10-2.2v11.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.6" cy="17.6" r="2.6" fill="currentColor"/><circle cx="16.6" cy="15.4" r="2.6" fill="currentColor"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6.2l10-2.2v11.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/><circle cx="6.6" cy="17.6" r="2.6" fill="currentColor" opacity=".45"/><circle cx="16.6" cy="15.4" r="2.6" fill="currentColor" opacity=".45"/><path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  var buttons = [];
  function paintBtn(b) { b.innerHTML = muted ? ICON_OFF : ICON_ON; b.setAttribute("aria-pressed", muted ? "true" : "false"); b.setAttribute("aria-label", muted ? "Bật tiếng" : "Tắt tiếng"); b.classList.toggle("off", muted); }
  function setMuted(v) {
    muted = !!v; try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
    if (E) { var t = ctx.currentTime; E.master.gain.cancelScheduledValues(t); E.master.gain.setValueAtTime(E.master.gain.value, t); E.master.gain.linearRampToValueAtTime(muted ? 0 : 1, t + 0.15); }
    if (muted) stopMusic(); else if (wantMusic) { unlock(); startMusic(); }
    buttons = buttons.filter(function (b) { return b.isConnected || b === buttons[buttons.length - 1]; }); buttons.forEach(paintBtn);
  }
  function button(cls) {
    var b = document.createElement("button"); b.type = "button"; b.className = "snd-btn" + (cls ? " " + cls : "");
    b.addEventListener("click", function (e) { e.stopPropagation(); setMuted(!muted); if (!muted) fx("tap"); });
    paintBtn(b); buttons.push(b); return b;
  }

  /* ---------- kết xuất ra AudioBuffer (trang nghe thử, kiểm mức âm) ----------
     script: [[giây, "music"|"tap"|"done"|"pop"|"count"|"go"|"praise"|"musicOff", tham số]] */
  function render(script, seconds, rate) {
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = rate || 44100;
    var oc = new OAC(2, Math.ceil(seconds * sr), sr), RE = Engine(oc);
    RE.master.gain.value = 1;
    var mOn = null, mOff = seconds;
    script.forEach(function (s) { if (s[1] === "music") mOn = s[0]; if (s[1] === "musicOff") mOff = s[0]; });
    if (mOn != null) {
      for (var n = 0, t = mOn + 0.05; t < mOff; n++, t += STEP) RE.step(t, n);
      RE.music.gain.setValueAtTime(MUS, mOff - 1.5); RE.music.gain.linearRampToValueAtTime(0.0001, mOff);
    }
    script.forEach(function (s) {
      if (FX[s[1]]) {
        FX[s[1]](RE, s[0], s[2]);
        if (s[1] === "praise") { RE.music.gain.setValueAtTime(MUS, s[0]); RE.music.gain.linearRampToValueAtTime(DUCK, s[0] + 0.1); RE.music.gain.setValueAtTime(DUCK, s[0] + 2.5); RE.music.gain.linearRampToValueAtTime(MUS, s[0] + 3.3); }
      }
    });
    return oc.startRendering();
  }

  window.Sound = {
    unlock: unlock,
    music: function (on) { wantMusic = !!on; if (on) { if (sfxOk()) startMusic(); } else stopMusic(); },
    tap: function () { var n = Date.now(); if (n - lastTap < 45) return; lastTap = n; fx("tap"); },
    done: function () { fx("done"); },
    pop: function () { var n = Date.now(); if (n - lastPop < 250) return; lastPop = n; fx("pop"); },   // không chồng tiếng khi nhiều bạn vào cùng lúc
    count: function (n) { fx("count", n); },
    go: function () { fx("go"); },
    praise: function (stars) { if (sfxOk()) duck(2.6); fx("praise", stars); },
    setMuted: setMuted, isMuted: function () { return muted; }, button: button, render: render,
    _loopSeconds: BAR * BARS * 2
  };
})();
