/* Trạm Kiểm Tra Không Gian – ÂM THANH màn con (🎨 #23, D44b · 🎨 #36, D51). Chỉ màn con; màn cô không có âm thanh.
   Tự soạn 100% bằng Web Audio (không tệp nhạc, không nhạc có bản quyền, không thư viện).
     · nhạc nền = bản B "Lò cò Mặt Trăng" (Minh chọn D51): marimba nhịp 3-3-2 + bass gảy + chuông glockenspiel + vỗ tay nhỏ, Sol Mixolydian, 112 nhịp/phút, ≈ 34 giây rồi lặp.
     · tiếng chạm = giọt nước ngược (vút lên) · Xong / đúng = tiếng "đúng" riêng FA (#142, biến TIENG_DUNG; cũ: 3 nốt quãng 4 chồng La–Rê–Sol#) · 3-2-1 = tiếng sóng ra-đa có tiếng vọng
       · vào bài = gió vút + hợp âm · khen = thác kalimba Lydian đi lên + lấp lánh.
   D51: NHẠC NỀN MẶC ĐỊNH TẮT – chỉ chạy khi bé chạm nút nhạc (góc trên phải); máy nhớ lựa chọn trong phiên (sessionStorage "apptest.music.on").
        TIẾNG HIỆU ỨNG (chạm, Xong, 3-2-1, vào bài, khen, bạn mới vào phòng) LUÔN BẬT. Nút góc phải chỉ bật/tắt nhạc nền.
   Âm lượng nhỏ (nhạc nền ≈ −37,5 dB RMS – nhỏ hơn mẫu ~2 dB; tiếng ~ −18 dB). Chỉ kêu sau cú chạm đầu tiên (luật tự phát của trình duyệt).

   API: Sound.unlock() · Sound.music(true|false) (trang muốn có nhạc nền ở đây) · Sound.setMusic(b) · Sound.isMusicOn()
        Sound.tap() · Sound.done() · Sound.count(3|2|1) · Sound.go() · Sound.praise(stars) · Sound.pop()
        Sound.setMuted(b) · Sound.isMuted() (tắt hết – chỉ cho kiểm thử, không có nút) · Sound.button() → <button> nút nhạc · Sound.render(script, giây) → Promise<AudioBuffer> */
(function () {
  "use strict";
  var MKEY = "apptest.music.on";                 // D51: nhớ trong phiên (tab) – mặc định tắt
  /* #142 (M61): TIẾNG "ĐÚNG" riêng của FA (kêu khi bấm Xong và khi con làm đúng trong trò chơi chờ) – thay 3 nốt kalimba cũ (nghe giống nhiều app).
     Đổi phương án ở ĐÚNG MỘT BIẾN này: 1 = "Pí-pú tên lửa" · 2 = "Bong bóng sao" · 3 = "Đĩa bay chào" · 0 = tiếng cũ.
     Nghe thử cả 3: thiet-ke/tieng-dung/xem.html. (APP_CONFIG.tiengDung, nếu có, đè biến này.) */
  var TIENG_DUNG = 1;
  var AC = window.AudioContext || window.webkitAudioContext;
  var muted = false, musicOn = false;
  try { musicOn = sessionStorage.getItem(MKEY) === "1"; } catch (e) {}
  try { localStorage.removeItem("apptest.sound.muted"); } catch (e) {}   // nút cũ (tắt hết tiếng, #23) – bỏ, để tiếng hiệu ứng luôn bật

  /* ---------- nhạc nền: bản B "Lò cò Mặt Trăng" (🎨 #36, Minh chọn D51) ----------
     Vui, nảy: marimba nhịp 3-3-2, bass gảy dây, chuông glockenspiel hỏi–đáp, vỗ tay nhỏ, Sol Mixolydian, 112 nhịp/phút, 8 ô nhịp × 2 lượt ≈ 34 giây rồi lặp.
     Nguồn mẫu: thiet-ke/m20/nhac/nhac-moi.js (bản nghe thử B-lo-co-mat-trang.m4a ≈ −35,5 dB RMS). Ở đây nhỏ hơn mẫu thêm ~2 dB (Minh: "nhỏ hơn chút"). */
  var MUS = 0.15, DUCK = 0.05;                                            // mức nhạc nền (mẫu 0.19) / lúc khen
  var BPM = 112, STEP = 60 / BPM / 4, BARS = 8;                            // 16 bước / ô nhịp
  var BCH = [[67, 71, 74, 79], [67, 72, 76, 79], [65, 69, 72, 77], [67, 72, 76, 79], [67, 71, 74, 79], [67, 72, 76, 79], [65, 69, 72, 77], [67, 69, 72, 74]];
  var BBASS = [43, 48, 41, 48, 43, 48, 41, 38];
  var BMEL = [[[0, 86], [3, 88], [6, 86], [8, 83], [12, 79]], [[0, 84], [3, 88], [6, 91], [10, 88]], [[0, 89], [3, 88], [6, 84], [8, 81], [11, 84], [14, 86]], [[0, 84], [8, 79]],
    [[0, 86], [2, 86], [3, 88], [6, 91], [8, 89], [12, 86]], [[0, 88], [3, 84], [6, 79], [8, 84]], [[0, 89], [3, 91], [6, 93], [10, 89], [12, 84]], [[0, 86], [4, 84], [8, 81], [12, 79]]];
  var BARP = [0, 3, 6, 8, 11, 14], BPLK = { 0: 0, 4: 12, 6: 7, 10: 0, 12: 12, 14: 7 };
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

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
    // phòng vang riêng của nhạc nền: đi QUA kênh music (tắt nhạc / hạ nhạc lúc khen thì tiếng vang cũng hạ theo)
    var mverb = ctx.createConvolver(); mverb.buffer = ir;
    var mvIn = ctx.createGain(), mvOut = ctx.createGain(); mvOut.gain.value = 0.3; mvIn.connect(mverb); mverb.connect(mvOut); mvOut.connect(music);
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
    /* nhạc cụ của bản B (cùng cách tổng hợp như mẫu nhac-moi.js) – tất cả vào kênh music */
    function partials(t, f, list, vel, send) {   // [[tỉ lệ, mức, tắt]]
      var g = ctx.createGain(); g.connect(music); if (send) { var sg = ctx.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(mvIn); }
      list.forEach(function (p) { var o = osc("sine", f * p[0], t, t + p[2] + 0.05), pg = ctx.createGain(); env(pg, t, 0.003, vel * p[1], p[2]); o.connect(pg); pg.connect(g); });
    }
    E.marimba = function (t, m, vel) { partials(t, hz(m), [[1, 1, 0.42], [3.93, 0.35, 0.06], [9.2, 0.12, 0.025]], vel, 0.15); };
    E.glock = function (t, m, vel) { partials(t, hz(m), [[1, 1, 0.9], [2.76, 0.25, 0.25], [5.4, 0.1, 0.1]], vel, 0.35); };
    E.pluck = function (t, m, vel, dec, bright) {   // bass / hợp âm gảy dây: răng cưa qua lọc thấp đóng nhanh
      var f = hz(m), o = osc("sawtooth", f, t, t + dec + 0.1), o2 = osc("triangle", f * 2, t, t + dec + 0.1), lp = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain();
      lp.type = "lowpass"; lp.Q.value = 2; lp.frequency.setValueAtTime(f * (bright || 6), t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + dec * 0.5);
      g2.gain.value = 0.25; o2.connect(g2); g2.connect(lp); o.connect(lp);
      env(g, t, 0.003, vel, dec); lp.connect(g); g.connect(music); var sg = ctx.createGain(); sg.gain.value = 0.3; g.connect(sg); sg.connect(mvIn);
    };
    E.kick = function (t, vel) {
      var o = osc("sine", 105, t, t + 0.4), g = ctx.createGain();
      o.frequency.exponentialRampToValueAtTime(44, t + 0.13); env(g, t, 0.004, vel, 0.3); o.connect(g); g.connect(music);
    };
    function noiseHit(t, freq, q, vel, dec, send) {
      var s = ctx.createBufferSource(); s.buffer = nb; var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
      var g = ctx.createGain(); env(g, t, 0.002, vel, dec); s.connect(bp); bp.connect(g); g.connect(music); s.start(t, Math.random() * 0.5); s.stop(t + dec + 0.05);
      if (send) { var sg = ctx.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(mvIn); }
    }
    E.shaker = function (t, vel) { noiseHit(t, 6800, 0.9, vel, 0.05); };
    E.clap = function (t, vel) { [0, 0.011, 0.023].forEach(function (d, i) { noiseHit(t + d, 1400, 1.1, vel * (i === 2 ? 1 : 0.6), i === 2 ? 0.12 : 0.012, 0.35); }); };
    E.noiseSweep = function (t, f0, f1, dur, vel) {
      var s = ctx.createBufferSource(); s.buffer = nb; var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.5;
      bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(bp); bp.connect(g); g.connect(sfx); s.start(t); s.stop(t + dur + 0.05);
    };

    /* một bước nhạc (16 bước / ô nhịp). Lượt chẵn: chuông hát đủ giai điệu; lượt lẻ: chỉ ô nhịp lẻ (hỏi – đáp) */
    E.step = function (t, n) {
      var bar = Math.floor(n / 16) % BARS, s = n % 16, cyc = Math.floor(n / (16 * BARS)), ch = BCH[bar], r = BBASS[bar];
      var ai = BARP.indexOf(s); if (ai >= 0) E.marimba(t, ch[(ai + bar) % 4], ai === 0 ? 0.16 : 0.11);
      if (BPLK[s] !== undefined) E.pluck(t, r + BPLK[s], s === 0 ? 0.2 : 0.13, 0.26, 5);
      if (s === 0 || s === 8 || (s === 11 && bar % 2)) E.kick(t, s === 11 ? 0.16 : 0.3);
      if (s === 4 || s === 12) E.clap(t, 0.09);
      E.shaker(t, s % 4 === 2 ? 0.04 : 0.018);
      if (s === 2 || s === 10) ch.forEach(function (m, i) { E.pluck(t + i * 0.014, m - 12, 0.035, 0.18, 4); });
      if (cyc % 2 === 0 || bar % 2 === 1) BMEL[bar].forEach(function (p) { if (p[0] === s) E.glock(t, p[1], 0.085); });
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
  function musicWanted() { return wantMusic && musicOn && !muted; }
  function startMusic() {
    if (playing || !musicWanted() || !ready() || !ctx || ctx.state !== "running") return;
    playing = true; nextN = 0; nextT = ctx.currentTime + 0.08;
    var g = E.music.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(MUS, t + 0.6);   // vào nhẹ
    pump(); timer = setInterval(pump, 40);
  }
  function stopMusic() {
    playing = false; if (timer) clearInterval(timer); timer = null;
    if (E && ctx) { var g = E.music.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.25); }   // tắt êm, không cụt
  }
  function sfxOk() { return !muted && ready() && ctx.state === "running"; }
  function duck(sec) { if (!E || !playing) return; var g = E.music.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(DUCK, t + 0.1); g.setValueAtTime(DUCK, t + sec); g.linearRampToValueAtTime(MUS, t + sec + 0.8); }

  /* tiếng (dùng chung cho trực tiếp và kết xuất) */
  var FX = {
    tap: function (E, t) {   // giọt nước ngược
      var c = E.ctx, o = c.createOscillator(), g = c.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(1480, t + 0.035); o.start(t); o.stop(t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      o.connect(g); g.connect(E.sfx);
    },
    done: function (E, t) { var n = dungSo(); return (n === 0 ? FX.dungCu : FX["dung" + n] || FX.dung1)(E, t); },
    dungCu: function (E, t) { [[69, 0], [74, 0.075], [80, 0.15]].forEach(function (p) { E.kalimba(t + p[1], p[0] + 12, 0.42, E.sfx, 1.2); }); },   // tiếng cũ (#23)
    /* 1 · "Pí-pú tên lửa": một tiếng "búp" vút lên quãng 8 (bọt bay) rồi 2 nốt gỗ tròn Sol → Mi' uốn giọng lên cuối (như "yay!"), lấp lánh rất nhỏ. ~0,5 s */
    dung1: function (E, t) {
      var c = E.ctx;
      var o = c.createOscillator(), g = c.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(392, t); o.frequency.exponentialRampToValueAtTime(784, t + 0.06); o.start(t); o.stop(t + 0.14);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(g); g.connect(E.sfx);
      [[0.085, 79, 0.36, 0.22], [0.2, 88, 0.42, 0.36]].forEach(function (n, i) {
        var ts = t + n[0], f = hz(n[1]), a = c.createOscillator(), b = c.createOscillator(), lp = c.createBiquadFilter(), ga = c.createGain(), gb = c.createGain();
        a.type = "triangle"; b.type = "sine";
        a.frequency.setValueAtTime(f * (i ? 0.94 : 0.98), ts); a.frequency.exponentialRampToValueAtTime(f, ts + (i ? 0.05 : 0.02));
        b.frequency.setValueAtTime(f * 2 * (i ? 0.94 : 0.98), ts); b.frequency.exponentialRampToValueAtTime(f * 2, ts + (i ? 0.05 : 0.02));
        lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.7;
        a.start(ts); b.start(ts); a.stop(ts + n[3] + 0.05); b.stop(ts + n[3] + 0.05);
        ga.gain.setValueAtTime(0.0001, ts); ga.gain.linearRampToValueAtTime(n[2], ts + 0.006); ga.gain.exponentialRampToValueAtTime(0.0001, ts + n[3]);
        gb.gain.value = 0.18; a.connect(lp); b.connect(gb); gb.connect(lp); lp.connect(ga); ga.connect(E.sfx);
      });
      [[0.3, 2349], [0.36, 2794]].forEach(function (p) {
        var s2 = c.createOscillator(), sg = c.createGain(); s2.type = "sine"; s2.frequency.value = p[1]; s2.start(t + p[0]); s2.stop(t + p[0] + 0.2);
        sg.gain.setValueAtTime(0.0001, t + p[0]); sg.gain.linearRampToValueAtTime(0.035, t + p[0] + 0.004); sg.gain.exponentialRampToValueAtTime(0.0001, t + p[0] + 0.16);
        s2.connect(sg); sg.connect(E.sfx);
      });
    },
    /* 2 · "Bong bóng sao": 2 bọt nước "bóp" nảy lên (bọt sau cao hơn) trên một tiếng "bụp" trầm mềm, đuôi một nốt chuông nhỏ. ~0,45 s */
    dung2: function (E, t) {
      var c = E.ctx;
      [[0, 300, 1150, 0.46], [0.1, 420, 1700, 0.4]].forEach(function (p) {
        var ts = t + p[0], o = c.createOscillator(), g = c.createGain(); o.type = "sine";
        o.frequency.setValueAtTime(p[1], ts); o.frequency.exponentialRampToValueAtTime(p[2], ts + 0.075); o.start(ts); o.stop(ts + 0.12);
        g.gain.setValueAtTime(0.0001, ts); g.gain.linearRampToValueAtTime(p[3], ts + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, ts + 0.1);
        o.connect(g); g.connect(E.sfx);
      });
      var k = c.createOscillator(), kg = c.createGain(); k.type = "sine";
      k.frequency.setValueAtTime(190, t); k.frequency.exponentialRampToValueAtTime(110, t + 0.09); k.start(t); k.stop(t + 0.14);
      kg.gain.setValueAtTime(0.0001, t); kg.gain.linearRampToValueAtTime(0.42, t + 0.006); kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      k.connect(kg); kg.connect(E.sfx);
      [[1, 0.26, 0.32], [2.76, 0.06, 0.12]].forEach(function (p) {   // chuông nhỏ Đô'' (không qua phòng vang – đuôi gọn)
        var b = c.createOscillator(), bg = c.createGain(), ts = t + 0.2; b.type = "sine"; b.frequency.value = hz(84) * p[0]; b.start(ts); b.stop(ts + p[2] + 0.05);
        bg.gain.setValueAtTime(0.0001, ts); bg.gain.linearRampToValueAtTime(p[1], ts + 0.004); bg.gain.exponentialRampToValueAtTime(0.0001, ts + p[2]);
        b.connect(bg); bg.connect(E.sfx);
      });
    },
    /* 3 · "Đĩa bay chào": tiếng "uiii" mềm của đĩa bay – sóng sin rung nhẹ trượt từ Sol lên Đô' rồi tắt, kèm bè quãng 5 thấp. ~0,55 s */
    dung3: function (E, t) {
      var c = E.ctx;
      [[1, 0.24, "sine"], [0.667, 0.1, "triangle"]].forEach(function (p) {
        var o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain(), f0 = hz(79) * p[0], f1 = hz(84) * p[0];
        o.type = p[2]; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.18);
        lfo.type = "sine"; lfo.frequency.setValueAtTime(9, t); lfo.frequency.linearRampToValueAtTime(15, t + 0.4); lg.gain.value = f1 * 0.025;
        lfo.connect(lg); lg.connect(o.frequency); o.start(t); lfo.start(t); o.stop(t + 0.6); lfo.stop(t + 0.6);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(p[1], t + 0.04); g.gain.setValueAtTime(p[1], t + 0.24); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        o.connect(g); g.connect(E.sfx);
      });
    },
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
  function dungSo() { var v = window.APP_CONFIG && APP_CONFIG.tiengDung; v = v == null || v === "" ? TIENG_DUNG : Number(v); return v >= 0 && v <= 3 ? Math.round(v) : 1; }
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
    if (ctx.state !== "running") { try { ctx.resume().then(function () { startMusic(); }); } catch (e) {} }
    else startMusic();
  }
  ["pointerdown", "keydown", "touchend"].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { playing = false; if (timer) clearInterval(timer); timer = null; try { ctx.suspend(); } catch (e) {} }
    else { try { ctx.resume().then(function () { startMusic(); }); } catch (e) {} }
  });

  /* ---------- nút NHẠC (góc trên phải) – D51: chỉ bật/tắt nhạc nền; tiếng hiệu ứng không đổi ---------- */
  var ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6.2l10-2.2v11.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.6" cy="17.6" r="2.6" fill="currentColor"/><circle cx="16.6" cy="15.4" r="2.6" fill="currentColor"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6.2l10-2.2v11.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/><circle cx="6.6" cy="17.6" r="2.6" fill="currentColor" opacity=".45"/><circle cx="16.6" cy="15.4" r="2.6" fill="currentColor" opacity=".45"/><path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  var buttons = [];
  function paintBtn(b) { b.innerHTML = musicOn ? ICON_ON : ICON_OFF; b.setAttribute("aria-pressed", musicOn ? "true" : "false"); b.setAttribute("aria-label", musicOn ? "Tắt nhạc" : "Bật nhạc"); b.classList.toggle("off", !musicOn); }
  function paintAll() { buttons = buttons.filter(function (b) { return b.isConnected || b === buttons[buttons.length - 1]; }); buttons.forEach(paintBtn); }
  function setMusic(v) {
    musicOn = !!v; try { sessionStorage.setItem(MKEY, musicOn ? "1" : "0"); } catch (e) {}
    if (musicOn) unlock(); else stopMusic();
    paintAll();
  }
  function setMuted(v) {   // tắt HẾT (kiểm thử / sau này) – không có nút trên màn
    muted = !!v;
    if (E) { var t = ctx.currentTime; E.master.gain.cancelScheduledValues(t); E.master.gain.setValueAtTime(E.master.gain.value, t); E.master.gain.linearRampToValueAtTime(muted ? 0 : 1, t + 0.15); }
    if (muted) stopMusic(); else unlock();
  }
  function button(cls) {
    var b = document.createElement("button"); b.type = "button"; b.className = "snd-btn" + (cls ? " " + cls : "");
    b.addEventListener("click", function (e) { e.stopPropagation(); setMusic(!musicOn); });
    paintBtn(b); buttons.push(b); return b;
  }

  /* ---------- kết xuất ra AudioBuffer (trang nghe thử, kiểm mức âm) ----------
     script: [[giây, "music"|"tap"|"done"|"pop"|"count"|"go"|"praise"|"musicOff"|"dung1"|"dung2"|"dung3"|"dungCu", tham số]] */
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
    setMusic: setMusic, isMusicOn: function () { return musicOn; }, isPlaying: function () { return playing; },
    tap: function () { var n = Date.now(); if (n - lastTap < 45) return; lastTap = n; fx("tap"); },
    done: function () { fx("done"); },
    pop: function () { var n = Date.now(); if (n - lastPop < 250) return; lastPop = n; fx("pop"); },   // không chồng tiếng khi nhiều bạn vào cùng lúc
    count: function (n) { fx("count", n); },
    go: function () { fx("go"); },
    praise: function (stars) { if (sfxOk()) duck(2.6); fx("praise", stars); },
    setMuted: setMuted, isMuted: function () { return muted; }, button: button, render: render,
    tiengDung: dungSo,   // #142: phương án tiếng "đúng" đang dùng (0–3)
    _loopSeconds: STEP * 16 * BARS * 2, _level: MUS
  };
})();
