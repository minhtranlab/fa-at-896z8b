/* Trạm Kiểm Tra Không Gian – màn học sinh · LUỒNG BẢN 4 (🎨 #28, D45; hợp đồng app/API-CONTRACT.md bản 4). Trước: bản 2 (🎨 #15, D39, D41).
   Chỉ nói chuyện với window.Store. Clean kiểu Apple: không dòng giải thích; gọi "bạn".
   Luồng: [nhắc mở trình duyệt nếu trong Zalo/Messenger] → ĐĂNG NHẬP (một trang chung; máy nhớ 30 ngày; thầy cô → teacher.html)
     → TRANG CỦA BẠN: ô "Nhập mã phòng" 6 chữ số (gõ đủ 6 số = vào, chạm số cuối bật toàn màn hình) + danh sách "Bài về nhà"
     → C4 phòng chờ (không trò) → C5 3-2-1 theo giờ máy chủ → C6 làm bài → C7 về đích + Nộp → C8 đã nộp + bong bóng → C9 lời khen → "Trang của bạn".
     #91: bài TRÊN LỚP không còn Nộp bài – C7 = "Bạn đã làm xong · đợi cô kết thúc" + "Xem lại bài" (sửa được) → cô Kết thúc / hết giờ → C9.
   Bài về nhà: chạm bài → nút Bắt đầu (startMine, đồng hồ riêng) → làm bài → Nộp → C9 ngay.
   Tình huống: vào muộn (vào thẳng bài, chung giờ kết thúc) · cùng tài khoản vào ở máy khác (KICKED → "Tài khoản của bạn vừa được dùng để vào bài trên máy khác")
     · tải lại trang / mở lại trên cùng máy giữa bài → vào lại thẳng · lỡ thoát toàn màn hình ("Tiếp tục làm bài") · mất mạng (dải cam, store tự gửi lại)
     · Kết thúc = hết buổi (về C9 ngay; câu đã bấm Xong trước giờ kết thúc vẫn tính) · mã sai / lớp khác / phòng đã đóng → báo ngay dưới ô mã.
   Làm thử của thầy cô: student.html?preview=<testId> (#23). */
/* #111 (💻): 7 DẠNG CÂU MỚI ở js/play/dang-moi.js (fraction, decimal, time, wordbuild, sortbaskets, shade, buildexpr) – nạp ngay tại đây
   (không sửa HTML). Tới lúc file tới, QTypes.<dạng> là BẢN CHỜ: vẽ câu khi file nạp xong. student-app.js và teacher-app.js cùng đoạn này. */
(function () {
  if (!window.QTypes || QTypes.__dmLoad) return; QTypes.__dmLoad = 1; QTypes.__dmWait = QTypes.__dmWait || [];
  var me = document.currentScript, src = (me && me.src) || "", base = src ? src.split("?")[0].replace(/[^\/]+$/, "") : "js/";
  ["fraction", "decimal", "time", "wordbuild", "sortbaskets", "shade", "buildexpr"].forEach(function (t) {
    if (QTypes[t]) return;
    QTypes[t] = { dmStub: true, format: function (q, v) { return JSON.stringify(v); },
      render: function (q, host, saved, opts) {
        var inner = null, dead = false, box = document.createElement("div"); box.className = "dm-wait"; host.appendChild(box);
        function go() { if (dead || QTypes[t].dmStub) return; if (box.parentNode) box.parentNode.removeChild(box); inner = QTypes[t].render(q, host, saved, opts); }
        if (QTypes.__dmReady) go(); else QTypes.__dmWait.push(go);
        return { getValue: function () { return inner ? inner.getValue() : saved; }, isComplete: function () { return inner ? inner.isComplete() : false; },
          destroy: function () { dead = true; if (inner && inner.destroy) inner.destroy(); } };
      } };
  });
  var s = document.createElement("script"); s.async = false;
  s.src = base + "play/dang-moi.js" + (src.indexOf("?") >= 0 ? src.slice(src.indexOf("?")) : "");
  (document.head || document.documentElement).appendChild(s);
})();
(function () {
  "use strict";
  var el = UI.el, $ = UI.$;
  var APP_NAME = (window.APP_CONFIG && APP_CONFIG.appName) || "Trạm Kiểm Tra Không Gian";   // #23 (D44a) tên app con thấy
  var app = $("#app");
  var Q = new URLSearchParams(location.search);
  /* #23 (D44d) chế độ LÀM THỬ cho thầy cô: student.html?preview=<testId> – y hệt luồng con (câu, công cụ, đồng hồ, lời khen)
     nhưng đề nạp 1 lần rồi chạy hoàn toàn trên máy: không gửi câu nào, không lưu gì (kể cả trên máy), có dải "Làm thử". */
  var PREVIEW = (Q.get("preview") || "").trim();
  /* #28 (D45) LUỒNG BẢN 4: một trang chung → đăng nhập tài khoản (máy nhớ) → trang của bạn: ô "Nhập mã phòng" 6 số + "Bài về nhà"
     → mã → phòng chờ → 3-2-1 → làm bài → khen (như bản 3). Bỏ cách vào cũ (link ?p= / ?h= + chọn tên). Thầy cô đăng nhập ở đây → teacher.html.
     KEY = phòng đang làm ("c<mã>" trên lớp, "h<khoá>" bài về nhà) – đặt khi vào phòng; dùng để giữ bài trên máy. */
  var KEY = PREVIEW ? "preview" : "";
  var HOME = false;
  /* #91 (Minh 15/12 15:04): bài TRÊN LỚP (cô host, có nút Kết thúc) – con KHÔNG tự nộp: làm xong → "Bạn đã làm xong · đợi cô kết thúc"
     + "Xem lại bài" (từ câu 1, SỬA ĐƯỢC, lưu như lúc làm) tới khi cô Kết thúc / hết giờ. Bài về nhà + Làm thử (không ai bấm Kết thúc) giữ Nộp bài. */
  function inClass() { return !HOME && !PREVIEW && !rieng(); }
  /* #166 (Code.gs 4.16, khối B): cô "Mở lại bài" cho bạn này. S.mo = {at, rieng}; rieng = phòng đã đóng, bạn có hạn riêng
     → không còn ai bấm Kết thúc hộ, nên làm như bài về nhà: có nút Nộp bài, nộp xong ra màn khen. */
  function rieng() { return !!(S.mo && S.mo.rieng); }
  /* #91: trò chơi chờ ("Ghép đôi bằng 10", "Tàu theo dãy số") + "Chơi lại cho vui" – TẮT bằng cờ (mã giữ lại; ý tưởng chép ở
     thiet-ke/y-tuong-tro-choi-lop-duoi.md cho các trò lớp dưới). Bật lại: APP_CONFIG.kidGames = true. */
  var KID_GAMES = !!(window.APP_CONFIG && APP_CONFIG.kidGames);
  function memStorage() { var m = {}; return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
  var LS = PREVIEW ? memStorage() : window.localStorage, SS = PREVIEW ? memStorage() : window.sessionStorage;
  var S = { token: null, user: null, test: null, answers: {}, times: {}, idx: 0, maxIdx: 0, inst: null, phase: null, startsAt: null, endsAt: null,
    endedAt: null, timing: null, skew: 0, finished: false, ended: false, praise: null, late: false, joinedAt: null, submittedAt: null, fsAsked: false, mo: null };
  var pollTimer = null, tickTimer = null, cdTimer = null, game = null, qShownAt = null, curQid = null, warmTimer = null;

  /* ---------- lời khen THEO SAO (🎨 #36, D50b + D51: Minh duyệt cả 10 câu; tiêu đề theo M22 #41: 3★ "Tuyệt vời!", 2★ "Giỏi lắm!", 1★ "Bạn đã cố gắng!"). {t} = tên. KHÔNG hiện số câu đúng, không câu nào sai. ----------
     Sao theo SỐ CÂU ĐÚNG (praise.nCorrect của hợp đồng 4.2) – ngưỡng P1 cho đề 20 câu: 0–5 ★ · 6–12 ★★ · 13–20 ★★★;
     đề cỡ khác tính theo tỉ lệ: ≥ 13/20 (65%) → 3 sao, ≥ 6/20 (30%) → 2 sao, còn lại 1 sao (luôn ít nhất 1 sao). */
  var PRAISE = {
    3: { title: "Tuyệt vời!", lines: ["{t} làm bài chắc tay quá!", "Bài hôm nay {t} làm rất tốt!", "{t} giỏi lắm! Giữ phong độ này nhé.", "Tuyệt quá, {t} ơi! Bài làm rất cẩn thận."] },
    2: { title: "Giỏi lắm!", lines: ["{t} làm tốt lắm! Lần sau mình làm chắc hơn nữa nhé.", "{t} đã làm hết sức mình. Giỏi quá!", "Mỗi lần làm bài, {t} lại tiến bộ thêm một chút."] },
    1: { title: "Bạn đã cố gắng!", lines: ["Cảm ơn {t} đã làm bài thật chăm chỉ!", "{t} đã cố gắng rất nhiều. Thầy cô rất vui!", "Lần sau {t} sẽ làm tốt hơn nữa. Cố lên nhé!"] }
  };
  function starsFor(nCorrect, nQ) {   // số nguyên, không sai số làm tròn: 13/20 ↔ 20·n ≥ 13·nQ
    if (!(nQ > 0) || typeof nCorrect !== "number") return null;
    return 20 * nCorrect >= 13 * nQ ? 3 : 20 * nCorrect >= 6 * nQ ? 2 : 1;
  }

  /* ---------- lưu trên máy (theo link) ---------- */
  function sKey() { return "apptest.s3." + KEY; }
  var CUR = "apptest.v4.cur";          // tab này đang ở phòng nào (sessionStorage) → tải lại trang vào thẳng
  var LAST = "apptest.v4.last";        // máy này vừa vào phòng nào (localStorage) → mở lại trang: "Vào lại" tự động, không đẩy máy khác
  function pKey() { return sKey() + "." + (S.user && S.user.id); }
  function readJSON(k) { try { return JSON.parse(LS.getItem(k) || "null"); } catch (e) { return null; } }
  /* Phiên (token) giữ theo TAB (sessionStorage): tải lại trang vẫn vào thẳng; mở tab mới thì chọn tên lại (cùng máy → máy chủ coi là vào lại, không đẩy).
     Bài đã làm (answers, times, câu đang làm) giữ theo máy (localStorage) để không mất khi đóng tab. */
  function saveSession() { SS.setItem(sKey(), JSON.stringify({ token: S.token, user: S.user })); SS.setItem(CUR, JSON.stringify({ key: KEY, home: HOME })); }
  function dropSession() { SS.removeItem(sKey()); SS.removeItem(CUR); S.token = null; }
  function readSession() { try { return JSON.parse(SS.getItem(sKey()) || "null"); } catch (e) { return null; } }
  function saveLocal() { if (!S.user) return; LS.setItem(pKey(), JSON.stringify({ answers: S.answers, times: S.times, idx: S.idx, maxIdx: S.maxIdx, finished: S.finished, submittedAt: S.submittedAt, reachedEnd: !!S.reachedEnd, review: !!S.review, atDone: !!S.atDone, mo: S.mo ? S.mo.at : null })); }

  /* ---------- giờ máy chủ ---------- */
  function serverNow() { return Store.serverNow ? Store.serverNow() : Date.now() + S.skew; }
  function ms(v) { if (v == null || v === "") return null; var n = typeof v === "number" ? v : Date.parse(v); return isFinite(n) ? n : null; }
  function setTiming(o) {
    if (!o) return;
    if (o.now != null && !Store.serverNow) S.skew = ms(o.now) - Date.now();
    if (o.startsAt !== undefined) S.startsAt = ms(o.startsAt);
    if (o.endsAt !== undefined) S.endsAt = ms(o.endsAt);
    if (o.endedAt !== undefined) S.endedAt = ms(o.endedAt);
    var st = o.roomStatus || o.status;
    S.phase = o.phase || (st === "ended" ? "ended" : st === "waiting" ? "waiting" : (S.startsAt && serverNow() < S.startsAt ? "countdown" : "running"));
    if (st === "ended" || S.endedAt) S.phase = "ended";
    var start = ms(o.startedAt) || S.startsAt;
    S.timing = start && S.endsAt ? { startedAt: start, endsAt: S.endsAt, skew: serverNow() - Date.now() } : S.timing;
  }

  /* ---------- khung chung ---------- */
  function screen(cls, kids) {
    stopPoll(); stopTick(); stopGame(); stopCount(); leaveQuestion(); hideResume();
    document.body.className = cls;
    UI.clear(app); app.appendChild(kids);
    if (SKY) SKY.set(/\bin-test\b/.test(cls) ? "calm" : "full");   // #33A (D47): làm bài → chỉ sao lấp lánh rất chậm; màn khác → trời bay
  }
  /* ---------- #33A (D47) TRỜI BAY + ICON MỖI BẠN ----------
     Trời: js/sky.js – một lớp cố định SAU #app. Icon: js/avatars.js (AVATARS.svg(id), id "av01"…"av16" của máy chủ – D49).
     Icon của bạn thay mặt cười ở: trang của bạn (góc trên), phòng chờ, bài về nhà (Bắt đầu), màn khen (cắm cờ). Đăng nhập + Làm thử giữ mặt cười. */
  var SKY = null;
  function myAv() {
    var a = null; try { a = acc(); } catch (e) {}
    return (S.user && S.user.avatar) || (a && a.user && a.user.avatar) || null;
  }
  function hasAv(id) { return !!(window.AVATARS && id && AVATARS.has(id)); }
  function avSvg(id, title) { return window.AVATARS ? AVATARS.svg(id, title) : ""; }
  /* icon của chính bạn; chưa có icon (máy chủ cũ / chưa bốc) → mặt cười như trước */
  function meIcon(cls, mascotCls) {
    var id = myAv();
    if (!hasAv(id)) return UI.mascot("happy", mascotCls || cls);
    var n = el("span.av." + cls); n.innerHTML = avSvg(id, S.user && S.user.name); return n;
  }
  /* ---------- ÂM THANH: js/sound.js (tự soạn, Web Audio). #23 (D44b) · #36 (D51): nhạc nền MẶC ĐỊNH TẮT, chỉ bật khi bé chạm nút nhạc
     góc trên phải (nhớ trong phiên); tiếng hiệu ứng (chạm, Xong, 3-2-1, vào bài, khen) luôn bật. ---------- */
  var SND = window.Sound || null;
  function snd(name, a) { try { if (SND) SND[name](a); } catch (e) {} }
  function sndCorner() {      // nút nhạc góc trên phải cho mọi màn (màn làm bài dùng nút trong thanh trên – CSS ẩn nút này)
    if (!SND || document.querySelector(".snd-fixed")) return;
    document.body.appendChild(el("div.snd-fixed", SND.button()));
  }
  // tiếng chạm nhỏ cho mọi nút/thẻ bấm được (trừ Xong – có tiếng riêng –, nút nhạc và trò toán – trò tự kêu)
  document.addEventListener("pointerdown", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("button, [role=button]") : null;
    if (!t || t.disabled || t.closest(".snd-btn") || t.closest(".mg") || t.classList.contains("xong")) return;
    snd("tap");
  }, { capture: true, passive: true });
  /* ---------- #58A GIỌNG ĐỌC ĐỀ lớp 1 (DAC-TA-L1 luật 6): câu có `audio` (mp3 edge-tts của 📝, đường dẫn tính từ app/) ----------
     · TỰ PHÁT khi mở câu · nút loa CAM bên trái đề để nghe lại · tắt/bật bằng nút âm thanh trên thanh trên (đề có giọng đọc: nút này là
       "âm thanh": tắt = tắt giọng đọc tự phát + tắt nhạc nền; bật = giọng đọc tự phát lại). Nhớ trong phiên (sessionStorage).
     · chưa có file / không phát được: tự phát thì IM LẶNG, không lỗi; bấm loa thì dùng giọng máy tiếng Việt nếu máy có (luật 6), không thì im.
     · trình duyệt chặn tự phát âm thanh khi chưa chạm: mở khoá 1 lần ở cú chạm đầu (Bắt đầu / Vào phòng) bằng một đoạn im lặng. */
  var Voice = (function () {
    var VKEY = "apptest.voice.on", a = null, unlocked = false, seq = 0, spoke = false;
    var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
    function au() { if (!a && window.Audio) { try { a = new Audio(); a.preload = "auto"; } catch (e) { a = null; } } return a; }
    function isOn() { try { return SS.getItem(VKEY) !== "0"; } catch (e) { return true; } }
    function setOn(v) { try { SS.setItem(VKEY, v ? "1" : "0"); } catch (e) {} }
    function unlock() {
      if (unlocked) return;
      var x = au(); if (!x) return;
      unlocked = true;
      if (!x.paused) return;
      var my = ++seq;
      try {
        x.muted = true; x.src = SILENT;
        var p = x.play(), fin = function () { if (seq === my) { try { x.pause(); } catch (e) {} } x.muted = false; };
        if (p && p.then) p.then(fin, function () { x.muted = false; unlocked = false; }); else fin();
      } catch (e) { x.muted = false; unlocked = false; }
    }
    function fallback(q, my) { if (my !== seq || spoke) return; if (q.read && UI.hasViVoice()) { spoke = true; UI.speak(q.read); } }
    function play(q, manual) {
      stop();
      if (!q || !q.audio || (!manual && !isOn())) return;
      var x = au(); if (!x) { if (manual) fallback(q, seq); return; }
      var my = ++seq;
      x.onerror = function () { if (manual) fallback(q, my); };
      try {
        x.muted = false; x.src = q.audio;
        var p = x.play();
        if (p && p.catch) p.catch(function (e) { if (manual && !(e && e.name === "AbortError")) fallback(q, my); });
      } catch (e) { if (manual) fallback(q, my); }
    }
    function stop() {
      seq++;
      if (a) { try { a.onerror = null; a.pause(); } catch (e) {} }
      if (spoke) { spoke = false; try { speechSynthesis.cancel(); } catch (e) {} }
    }
    document.addEventListener("pointerdown", unlock, { capture: true, passive: true });
    document.addEventListener("keydown", unlock, { capture: true, passive: true });
    return { play: play, stop: stop, isOn: isOn, setOn: setOn };
  })();
  window.L1Voice = Voice;   // #77: cảnh lớp 1 có nút loa riêng (câu 6 "Xe buýt nào đi quãng đường ngắn hơn?") phát qua cùng bộ giọng đọc
  var VOICE_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var VOICE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" opacity=".45"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function hasVoice(t) { return !!(t && (t.questions || []).some(function (q) { return q && q.audio; })); }
  /* #142 (M61): GIỌNG ĐỌC CHỈ CHO ĐỀ LỚP 1 VÀ TTH. Đề lớp 2 trở lên (L3-HK1, L3-HK1-DE4 và mọi đề sau): không đọc đề, không nút loa
     (cả loa đọc máy), không nạp file âm thanh – con tự đọc. Quyết theo lớp của đề: `grade` / `chang` (mã chặng FA: 10 TTH, 11 1A, 12 1B, 21 2A…);
     máy chủ không gửi `grade` → theo mã đề (L1-…, FA-TTH-…, TTH…). Không rõ lớp → không đọc. Đề không được đọc: bỏ `audio`, `read`, `play.ask.audio`
     ngay khi nhận đề (trước Play.preload) → không nút loa, không yêu cầu mạng tới mp3, cảnh đi đường lớp của đề (không đi đường lớp 1 vì có audio). */
  function voiceOk(t) {
    if (!t) return false;
    if (/^DUYET-K[1T]-/i.test(String(t.id || ""))) return true;   /* #157: bài duyệt khuôn lớp 1 / tiền tiểu học (khối 90) vẫn có giọng đọc như đề thật */
    var g = Number(t.chang != null && t.chang !== "" ? t.chang : t.grade);
    if (isFinite(g) && g > 0) return g >= 10 ? g < 20 : g <= 1;
    var id = String(t.id || "");
    return /^L1(?![0-9])/i.test(id) || /^(FA-)?TTH(?![a-z])/i.test(id) || /^FA-1[AB](?![a-z0-9])/i.test(id);
  }
  function quietTest(t) {
    if (!t || voiceOk(t)) return t;
    (t.questions || []).forEach(function (q) { if (!q) return; delete q.audio; delete q.read; if (q.play && q.play.ask) delete q.play.ask.audio; });
    t.noVoice = true; return t;
  }
  window.FAVoice = { ok: voiceOk };   // bộ kiểm #142 đọc
  function voiceBtn() {   // đề có giọng đọc: nút âm thanh trên thanh trên (thay nút nhạc – cùng chỗ, cùng kiểu)
    var b = el("button.snd-btn.in-bar.voice-btn", { type: "button" });
    function paint() {
      var on = Voice.isOn(); b.innerHTML = on ? VOICE_ON : VOICE_OFF; b.classList.toggle("off", !on);
      b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("aria-label", on ? "Tắt âm thanh" : "Bật âm thanh");
    }
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var on = !Voice.isOn(); Voice.setOn(on);
      if (!on) { Voice.stop(); try { if (SND && SND.isMusicOn && SND.isMusicOn()) SND.setMusic(false); } catch (x) {} }
      else { var q = S.test && S.test.questions[S.idx]; if (q) Voice.play(q, false); }
      paint();
    });
    paint(); return b;
  }
  /* #63 (D68): con thấy tên đề KHÔNG có phần ngoặc cuối ("Toán 1 – Đề 1 (dễ)" → "Toán 1 – Đề 1"); màn cô giữ nguyên tên đầy đủ */
  /* #73 (D75): đề chính "Toán 1 – Ôn tập HK1" → con thấy "Ôn tập HK1" (chỉ bỏ tiền tố "Toán N – " khi sau đó là "Ôn tập"; Đề 1/2/3 giữ như cũ) */
  function kidTitle(t) { return String(t || "").replace(/\s*\([^()]*\)\s*$/, "").replace(/^Toán \d+ – (?=Ôn tập)/, "").trim(); }
  function hills() {
    return UI.svg('<svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path class="h-body" d="M0 120 Q720 0 1440 120 V220 H0Z"/><path class="h-rim" d="M0 120 Q720 0 1440 120"/><ellipse class="h-crater" cx="420" cy="150" rx="70" ry="14"/><ellipse class="h-crater" cx="1040" cy="165" rx="44" ry="10"/><ellipse class="h-crater" cx="820" cy="120" rx="26" ry="6"/></svg>', "hills");
  }
  /* #63 (M26): màn cuối – mặt cười + cờ là hình RIÊNG (.land-me), không nằm trong hình mặt trăng: hình mặt trăng "slice" theo bề ngang
     nên trên màn rộng (máy tính, iPad) phần trên bị cắt mất nửa mặt cười. css/student.css đặt .land-me đứng đúng trên vành trăng. */
  function land() {
    var me = (!PREVIEW && hasAv(myAv()) ? avSvg(myAv(), S.user && S.user.name) : UI.mascotSVG("happy")).replace("<svg ", '<svg x="10" y="20" width="96" height="96" ');
    /* #75 (M27): hành tinh dưới chân mặt cười cầm cờ là QUẢ CẦU TRÒN (đường kính ≥ 1,5 bề ngang màn) – trước là elip dẹt "slice",
       trên đt dọc / iPad đỉnh gần như phẳng (Minh: "bị móp phía trên"). Khung .land-clip cắt phần cầu tràn ngang, KHÔNG cắt mặt cười. */
    return UI.svg('<span class="land-clip"><svg class="land-moon" viewBox="0 0 1000 1000" aria-hidden="true"><circle class="l-body" cx="500" cy="500" r="494"/>' +
      '<ellipse class="l-crater" cx="400" cy="62" rx="34" ry="9"/><ellipse class="l-crater" cx="612" cy="58" rx="20" ry="6"/><ellipse class="l-crater" cx="290" cy="150" rx="40" ry="11"/>' +
      '<ellipse class="l-crater" cx="730" cy="170" rx="28" ry="8"/><ellipse class="l-crater" cx="190" cy="262" rx="30" ry="9"/><ellipse class="l-crater" cx="560" cy="210" rx="16" ry="5"/>' +
      '<circle class="l-rim" cx="500" cy="500" r="494"/></svg></span>' +
      '<svg class="land-me" viewBox="0 0 160 120" aria-hidden="true"><path class="l-pole" d="M108 100 V10"/><path class="l-flag" d="M110 12 h46 l-10 13 l10 13 h-46z"/>' + me + "</svg>", "land");
  }
  var ICO = {
    dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="3.3" fill="currentColor"/><circle cx="12" cy="12" r="3.3" fill="currentColor"/><circle cx="19" cy="12" r="3.3" fill="currentColor"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 5.5V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.2l2.9 6.4 7 .7-5.3 4.7 1.6 6.9L12 17.3l-6.2 3.6 1.6-6.9L2.1 9.3l7-.7z"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M4 21c.8-4.2 4-6.4 8-6.4s7.2 2.2 8 6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="4.4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12.4 12H21M18 12v3.4M21 12v2.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M3.5 11.2 12 4l8.5 7.2M6 9.6V20h4.5v-5.2h3V20H18V9.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2.5 20c0-3.6 2.5-6 5.5-6s5.5 2.4 5.5 6"/><path d="M14.5 20c0-2.6 1.1-4.6 2.7-4.6s3.3 1.4 3.8 4.6"/></svg>',   // #205
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',   // #205
    planet: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10.5" fill="var(--c-cyan)"/><path d="M13 16.5c3-2 9-2.6 14.5.6" stroke="var(--c-night)" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/><ellipse cx="20" cy="21" rx="18" ry="5.4" fill="none" stroke="var(--c-yel)" stroke-width="2.6" transform="rotate(-16 20 21)"/></svg>'
  };
  /* #61: dải "Đang đợi mạng…" CHỈ hiện khi (a) một lần gửi bị lỗi mạng (câu nằm trong hàng đợi chờ gửi lại) hoặc
     (b) có câu chờ máy chủ nhận quá NET_SLOW_MS (8 s). Gửi xong hết (hàng đợi = 0) → tự ẩn. Gửi chậm bình thường
     (~1,3–3 s/lượt, lớp 1 tự sang câu sau 1,2 s) không làm dải hiện. Hàng đợi của store giữ nguyên như cũ – bài không mất. */
  var NET_SLOW_MS = 8000;
  var NET = { err: false, inflight: {}, seq: 0, orphanSince: 0, timer: null };
  function pendingN() { try { return Store.pending ? Store.pending() : 0; } catch (e) { return 0; } }
  function netOldest() { var t = 0; for (var k in NET.inflight) if (!t || NET.inflight[k] < t) t = NET.inflight[k]; return t; }
  function netCheck() {
    var n = pendingN(), now = Date.now(), oldest = netOldest();
    if (!n && !oldest) { NET.err = false; NET.orphanSince = 0; }
    // câu còn trong hàng đợi mà không có lượt gửi nào của trang này đang chờ (vd tải lại trang) → tính giờ kẹt từ lúc thấy
    if (n && !oldest) { if (!NET.orphanSince) NET.orphanSince = now; } else NET.orphanSince = 0;
    var since = oldest || NET.orphanSince;
    var bad = NET.err || (since && now - since >= NET_SLOW_MS);
    var b = $("#net"); if (b) b.classList.toggle("hidden", !bad);
    if (NET.timer) { clearTimeout(NET.timer); NET.timer = null; }
    if (!bad && since) NET.timer = setTimeout(netCheck, Math.max(200, NET_SLOW_MS - (now - since) + 50));   // tới mốc 8 s thì xét lại
    else if (bad) NET.timer = setTimeout(netCheck, 2000);                                                 // đang hiện → xét lại cho tới khi gửi xong
  }
  function netBadge(bad) { if (bad) NET.err = true; else if (!pendingN()) NET.err = false; netCheck(); }   // bad = lần gửi bị lỗi
  window.addEventListener("apptest-queue", function (e) { var n = e && e.detail && e.detail.pending; if (n === 0) { NET.err = false; netCheck(); } });

  /* ---------- C1 · mở trong Zalo / Messenger / Facebook ---------- */
  function inApp() { return /Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\//i.test(navigator.userAgent || "") || Q.get("inapp") === "1"; }
  function copyLink() {
    var url = location.href.replace(/[?&]inapp=1/, "");
    function fallback() {
      var t = el("textarea", { readonly: true, style: { position: "fixed", left: "-9999px" } }); t.value = url; document.body.appendChild(t); t.select();
      var okc = false; try { okc = document.execCommand("copy"); } catch (e) {} t.remove(); return okc;
    }
    var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(url).then(function () { return true; }, fallback) : Promise.resolve(fallback());
    p.then(function (okc) { UI.toast(okc ? "Đã chép link" : url, okc ? "good" : ""); });
  }
  function showInApp() {
    screen("s-inapp", el("div.center-screen.s-inapp",
      /* #21: vẽ nút ⋯ (giống nút menu của Zalo ở góc trên phải) + nhãn ngắn + mũi tên chỉ vào nút */
      el("div.inapp-point",
        el("span.inapp-tip", "Bấm ⋯ → Mở bằng trình duyệt"),
        UI.svg('<svg viewBox="0 0 60 24"><path class="arw" d="M4 12 H42"/><path class="arw-head" d="M58 12 l-16 -9 v18z"/></svg>', "inapp-arw"),
        el("span.inapp-zalo", UI.svg(ICO.dots))),
      el("div.wait-card.inapp-card",
        el("h1", "Bạn mở bài bằng trình duyệt nhé."),
        el("div.inapp-steps", UI.svg(ICO.dots, "inapp-dots"), UI.svg('<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', "inapp-then"),
          el("span.inapp-menu", UI.svg(ICO.globe, "ico"), "Mở bằng trình duyệt")),
        el("button.btn.yellow.big#copy-link", { type: "button", on: { click: copyLink } }, UI.svg(ICO.copy, "ico"), "Sao chép link"),
        el("button.text-btn#stay-here", { type: "button", on: { click: function () { SS.setItem("apptest.inapp.ok", "1"); start(); } } }, "Vẫn làm ở đây"))));
  }

  /* ---------- màn báo ngắn (link sai, phòng đóng, mất mạng, bị chiếm tên) ---------- */
  function showMsg(kind, retry) {
    var T = {
      closed: ["Phòng đã đóng rồi", "happy"],
      net: ["Mạng đang yếu. Đợi một chút rồi bấm Thử lại nhé.", "wait"],
      kicked: ["Tài khoản của bạn vừa được dùng để vào bài trên máy khác", "wow"],
      nopreview: ["Chưa mở được đề – đăng nhập trang giáo viên rồi bấm Làm thử lại nhé", "wait"]
    }[kind] || ["Có trục trặc nhỏ", "wait"];
    var btn = null;
    if (kind === "net") btn = el("button.btn.yellow.big#retry", { type: "button", on: { click: retry } }, "Thử lại");
    if ((kind === "kicked" || kind === "closed") && !PREVIEW) btn = homeBtn();
    screen("s-msg s-" + kind, el("div.center-screen", hills(), el("div.wait-card.calm-card", UI.mascot(T[1], "bob big"), el("h1", T[0]), btn)));
  }
  function onCancelled() {   // #81: phòng bị huỷ (trước Start) – không lưu gì, về trang gõ mã + báo nhẹ
    stopPoll(); dropSession(); forgetLast(); S.finished = false; S.ended = false;
    if (UI.fullscreen.is()) UI.fullscreen.exit();
    showHub(); UI.toast("Cô đã huỷ phòng", "warn");
  }
  function onKicked() { dropSession(); forgetLast(); S.finished = false; S.ended = false; showMsg("kicked"); }
  /* Lỗi chung cho mọi lượt gọi sau khi vào: true = đã xử lý (màn đã đổi). */
  function handleErr(e, retry) {
    var c = UI.errCode(e);
    if (c === "KICKED") { onKicked(); return true; }
    if (c === "ROOM_CANCELLED") { onCancelled(); return true; }   // #81
    if (c === "BAD_TOKEN") { dropSession(); forgetLast(); showHub(); return true; }
    if (c === "ROOM_CLOSED" && !S.token) { showMsg("closed"); return true; }
    if (retry && (c === "NETWORK" || c === "TIMEOUT" || c === "BUSY" || c === "ERROR")) { showMsg("net", retry); return true; }
    return false;
  }

  function showLoading() { screen("s-loading", el("div.center-screen", el("div.joining", el("span.spin"), "…"))); }

  /* ---------- #28 (D45) · ĐĂNG NHẬP chung (mọi vai trò) – máy nhớ (Store.savedLogin, "apptest.login.v4") ---------- */
  function acc() { try { return Store.savedLogin ? Store.savedLogin() : null; } catch (e) { return null; } }
  /* #160: ?ve= – chưa đăng nhập mà bấm link công cụ trong giáo án → đăng nhập xong quay về ĐÚNG link đó. Chỉ nhận trang nội bộ cong-cu.html + tham số (không nhận địa chỉ nào khác). */
  function veCongCu() { var v = Q.get("ve") || ""; return v.length <= 300 && /^cong-cu\.html(\?[\w=&.,%~+-]*)?$/.test(v) ? v : ""; }
  function goStaff() {   // giữ các tham số chạy thử (store / fast / may), bỏ phần còn lại
    if (veCongCu()) { location.replace(veCongCu()); return; }
    var keep = new URLSearchParams(); ["store", "fast", "may"].forEach(function (k) { if (Q.get(k)) keep.set(k, Q.get(k)); });
    location.replace((APP_CONFIG.teacherUrl || "teacher.html") + (keep.toString() ? "?" + keep : ""));
  }
  function showLogin(prefill) {
    var user = el("input#lg-user", { type: "text", name: "username", autocomplete: "username", autocapitalize: "none", autocorrect: "off", spellcheck: "false", enterkeyhint: "next", "aria-label": "Tên đăng nhập" });
    var pass = el("input#lg-pass", { type: "password", name: "password", autocomplete: "current-password", enterkeyhint: "go", "aria-label": "Mật khẩu" });
    if (prefill) user.value = prefill;
    var eye = el("button.eye-btn#lg-eye", { type: "button", "aria-label": "Hiện mật khẩu", on: { click: function () {
      var show = pass.type === "password"; pass.type = show ? "text" : "password"; eye.classList.toggle("on", show); eye.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu"); } } }, UI.svg(ICO.eye));
    var errP = el("p.err-line.hidden#lg-err", { role: "alert" });
    var go = el("button.btn.primary.big#lg-go", { type: "submit" }, "Đăng nhập ", UI.icon("next"));   // #63 (M26, nhờ của #62): "Vào" → "Đăng nhập"
    var form = el("form.login-card", { novalidate: true, autocomplete: "on" },
      el("div.login-brand", UI.mascot("happy", "bob"), el("h1", APP_NAME)),
      el("div.login-fields",
        el("label.fld", el("span.fld-lbl", UI.svg(ICO.user, "ico"), "Tên đăng nhập"), user),
        el("label.fld", el("span.fld-lbl", UI.svg(ICO.key, "ico"), "Mật khẩu"), el("span.pw-wrap", pass, eye)),
        errP, go));
    user.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); pass.focus(); } });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var u = user.value.trim(), pw = pass.value;
      errP.classList.add("hidden");
      if (!u) { errP.textContent = UI.ERR.NO_USERNAME; errP.classList.remove("hidden"); user.focus(); return; }
      if (!pw) { errP.textContent = "Bạn gõ mật khẩu nhé."; errP.classList.remove("hidden"); pass.focus(); return; }
      go.disabled = true; go.classList.add("busy");
      Store.login({ username: u, password: pw }).then(function (r) {
        if (!r || !r.ok) throw r || { code: "ERROR" };
        if (r.home === "staff") return goStaff();
        showHub();
      }).catch(function (er) {
        go.disabled = false; go.classList.remove("busy");
        var c = UI.errCode(er);
        errP.textContent = c === "NETWORK" || c === "TIMEOUT" ? "Mạng hơi chậm. Bạn bấm Đăng nhập lần nữa nhé." : UI.errText(er); errP.classList.remove("hidden");
        form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
        if (c === "WRONG_PASSWORD") { pass.value = ""; pass.focus(); } else if (c === "USER_NOT_FOUND") user.select();
      });
    });
    screen("s-login", el("div.center-screen", hills(), form));
    if (!(window.matchMedia && matchMedia("(pointer: coarse)").matches)) setTimeout(function () { if (user.isConnected) (prefill ? pass : user).focus(); }, 60);
  }

  /* ---------- #28 (D45) · TRANG CỦA BẠN: "Nhập mã phòng" (6 chữ số) + "Bài về nhà" ---------- */
  /* "máy này vừa vào phòng nào" là trí nhớ của MÁY. Bài kiểm nhiều "máy" trong 1 trình duyệt (?may=<tên>, như store-mock) → nhớ theo tab,
     để 2 tab "khác máy" không lẫn nhau (ở máy thật mỗi máy có localStorage riêng nên không đổi gì). */
  var DEV = !PREVIEW && /[?&]may=/.test(location.search) ? window.sessionStorage : LS;
  function lastRoom() { try { return JSON.parse(DEV.getItem(LAST) || "null"); } catch (e) { return null; } }
  function forgetLast() { try { DEV.removeItem(LAST); } catch (e) {} }
  function resetRoom() {
    S.token = null; S.test = null; S.answers = {}; S.times = {}; S.idx = 0; S.maxIdx = 0; S.phase = null; S.startsAt = null; S.endsAt = null; S.endedAt = null;
    S.timing = null; S.finished = false; S.ended = false; S.praise = null; S.late = false; S.submittedAt = null; S.fsAsked = false; S.crew = null; KEY = ""; HOME = false;
    S.reachedEnd = false; S.fromCheck = false; S.praiseGaveUp = false; S.review = false; S.atDone = false; S.editAt = null; EDIT = null; S.mo = null;
  }
  function homeBtn() { return el("button.btn.yellow.big#to-hub", { type: "button", on: { click: function () { dropSession(); resetRoom(); showHub(); } } }, UI.svg(ICO.home, "ico"), "Trang của bạn"); }
  function logout() { var a = acc(); dropSession(); forgetLast(); resetRoom(); Promise.resolve(Store.logout ? Store.logout(a && a.token) : null).catch(function () {}); showLogin(); }
  function showHub() {
    var a = acc();
    if (!a) return showLogin();
    if (a.home === "staff") return goStaff();
    S.user = { id: a.user.id, name: a.user.name, avatar: a.user.avatar || null };
    showLoading();
    UI.call("myHome", a.token).then(function (h) {
      var last = lastRoom();
      if (h.resume && last && last.code === h.resume.code && last.userId === h.user.id) return joinCode(h.resume.code, null, true);   // máy này đang làm dở → vào lại luôn
      paintHub(a, h);
    }, function (e) {
      var c = UI.errCode(e);
      if (c === "BAD_TOKEN" || c === "NOT_ALLOWED") { if (Store.forgetLogin) Store.forgetLogin(); return showLogin(); }
      showMsg("net", showHub);
    });
  }
  /* ---------- #205 (D110, D112): "Dành cho phụ huynh" – phụ huynh dùng chính tài khoản của con, con xem được. Điểm hiện khi con nộp bài
     (bài trên lớp: khi buổi kết thúc), báo cáo bản thường (con làm tốt / cần luyện thêm); nhận xét của cô chỉ khi cô đã Gửi. Không Mức / Dễ / Khó. ---------- */
  var THU = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  function phSo(x) { return x == null ? "–" : String(Math.round(x * 100) / 100).replace(".", ","); }
  function phNgay(t) { var d = new Date(t); return THU[d.getDay()] + ", " + d.getDate() + "/" + (d.getMonth() + 1); }
  function phCard(it) {
    var nha = it.mode === "home", tag = el("span.ph-mode" + (nha ? ".nha" : ""), nha ? "Bài về nhà" : "Làm trên lớp");
    var when = nha ? (it.at ? "Giao " + hwDate(it.at) : "") + (it.dueAt ? " · hạn " + hwDate(it.dueAt) : "") : it.at ? phNgay(it.at) : "";
    var tt = el("div.pc-tt", el("b", String(kidTitle(it.title) || "Bài kiểm tra").replace(/^Toán lớp \d+\s*[–-]\s*/, "")), el("small", when, tag));
    if (it.chuaLam) return el("article.pc.mo", el("div.pc-h", tt), el("p.pc-empty", "Con chưa làm bài này (đã hết hạn)."));
    var sao = el("div.pc-st"); for (var i = 1; i <= 3; i++) sao.appendChild(el(i <= it.sao ? "span" : "i", "★"));
    var card = el("article.pc", el("div.pc-h", tt, el("div.pc-score", el("div.pc-big", phSo(it.score), el("small", "/" + phSo(it.maxScore))), sao)));
    card.appendChild(el("p.pc-line", it.nDung + " câu đúng / " + it.nQ + " câu" + (it.nMot ? " · " + it.nMot + " câu đúng một phần" : "") + (it.nTrong ? " · " + it.nTrong + " câu chưa làm" : "")));
    var ulT = el("ul"), ulL = el("ul");
    if ((it.tot || []).length) it.tot.forEach(function (g) { ulT.appendChild(el("li", el("b", g.ten), " ", el("span.mut", g.d + "/" + g.n + " câu đúng"))); });
    else if ((it.dung || []).length) ulT.appendChild(el("li", "Con làm đúng câu " + it.dung.slice(0, 6).join(", ") + (it.dung.length > 6 ? "…" : "")));
    else ulT.appendChild(el("li.mut", "Lần sau con làm tốt hơn nhé."));
    (it.luyen || []).slice(0, 5).forEach(function (w) { ulL.appendChild(el("li", el("b", "Câu " + w.n), " · " + w.ten, w.c === "p" ? el("span.mut", " (đúng một phần)") : w.c === "x" ? el("span.mut", " (chưa làm)") : null)); });
    if ((it.luyen || []).length > 5) ulL.appendChild(el("li.mut", "và " + (it.luyen.length - 5) + " câu khác"));
    if (!(it.luyen || []).length) ulL.appendChild(el("li", "Con làm đúng hết các câu."));
    card.appendChild(el("div.pc-grid", el("div.pc-box.tot", el("h3", "Con làm tốt"), ulT), el("div.pc-box.luyen", el("h3", "Con cần luyện thêm"), ulL)));
    if (it.nhanXet && it.nhanXet.text) card.appendChild(el("div.pc-nx", el("h3", "Nhận xét của cô"), el("p", it.nhanXet.text), el("div.by", (it.nhanXet.ten ? it.nhanXet.ten + " gửi" : "Đã gửi") + (it.nhanXet.at ? " ngày " + hwDate(it.nhanXet.at) : ""))));
    else card.appendChild(el("div.pc-nx.chua", "Cô chưa gửi nhận xét"));
    return card;
  }
  function showParent() {
    var a = acc();
    if (!a) return showLogin();
    var list = el("div.ph-list#ph-list", el("div.joining", el("span.spin"), "…"));
    var sub = el("p.ph-sub", meIcon("ph-ava"), S.user && S.user.name ? "Kết quả học của " + S.user.name : "");
    screen("s-ph", el("div.ph-wrap", el("div.ph",
      el("div.ph-head", el("button.ph-back#ph-back", { type: "button", on: { click: showHub } }, UI.svg(ICO.back, "ph-ico"), "Về trang của con")),
      el("h1", "Dành cho phụ huynh"), sub, list)));
    UI.call("listChildReports", a.token).then(function (r) {
      if (!list.isConnected) return;
      if (r.classes && r.classes.length) sub.appendChild(document.createTextNode(" · " + r.classes.map(function (c) { return c.name; }).join(", ")));
      UI.clear(list);
      (r.items || []).forEach(function (it) { list.appendChild(phCard(it)); });
      if (!list.firstChild) list.appendChild(el("p.ph-trong", "Con chưa làm bài nào."));
    }, function (e) {
      var c = UI.errCode(e);
      if (c === "BAD_TOKEN" || c === "NOT_ALLOWED") { if (Store.forgetLogin) Store.forgetLogin(); return showLogin(); }
      if (!list.isConnected) return;
      UI.clear(list); list.appendChild(el("p.ph-trong", c === "UNKNOWN_FN" ? "Mục này chưa mở. Thầy cô sẽ báo khi dùng được." : "Mạng hơi chậm. Bạn thử lại nhé."));
      if (c !== "UNKNOWN_FN") list.appendChild(el("button.btn.primary#ph-lai", { type: "button", on: { click: showParent } }, "Thử lại"));
    });
  }
  function hwDate(t) { var d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1); }
  function paintHub(a, h) {
    var digits = "", busy = false;
    if (h.user && h.user.avatar) S.user.avatar = h.user.avatar;   // 4.1: máy chủ bốc icon lần đầu → myHome trả về
    var boxes = el("div.code-boxes#code-boxes", { "aria-live": "polite" });
    for (var i = 0; i < 6; i++) boxes.appendChild(el("span.code-box"));
    var errP = el("p.err-line.hidden#code-err", { role: "alert" });
    var joining = el("p.code-joining.hidden#code-joining", { "aria-live": "polite" }, el("span.spin"), "Đang vào phòng…");
    var codeSec = el("section.hub-code",
      h.openRoomHint ? el("span.room-hint", el("i"), "Lớp mình đang mở phòng") : null,
      el("h1", "Nhập mã phòng"), boxes, errP, joining, UI.keypad(onKey));
    function paint() {
      Array.prototype.forEach.call(boxes.children, function (b, i) { b.textContent = digits[i] || ""; b.classList.toggle("on", i === digits.length && !busy); b.classList.toggle("full", i < digits.length); });
      boxes.classList.toggle("busy", busy); joining.classList.toggle("hidden", !busy);
    }
    /* #36 (D50e): đủ 6 số là VÀO NGAY trên mọi máy (điện thoại, iPad, laptop) – không cần Enter.
       Nhận cả số gõ bàn phím thật (kể cả bộ gõ tiếng Việt / bàn phím số – đọc e.code), dán cả mã (Ctrl/⌘+V). */
    function onKey(k) {
      if (busy) return;
      if (k === "del") digits = digits.slice(0, -1);
      else if (/^\d$/.test(k) && digits.length < 6) digits += k;
      else if (k === "enter" && digits.length === 6) { /* gõ lại Enter sau lỗi mạng: vào lại */ }
      else return;
      errP.classList.add("hidden"); paint();
      if (digits.length === 6) { busy = true; paint(); joinCode(digits, fail); }
    }
    function keyOf(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return null;
      if (/^[0-9]$/.test(e.key)) return e.key;
      var m = /^(?:Digit|Numpad)([0-9])$/.exec(e.code || ""); if (m) return m[1];
      if (e.key === "Backspace" || e.key === "Delete") return "del";
      if (e.key === "Enter" || e.key === "NumpadEnter") return "enter";
      return null;
    }
    function onKeyDown(e) {
      if (!boxes.isConnected) return unbindKeys();
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var k = keyOf(e); if (!k) return;
      if (k === "enter" && e.target && e.target.closest && e.target.closest("button")) return;   // Enter trên nút (Đăng xuất, bài về nhà) giữ nguyên
      e.preventDefault(); onKey(k);
    }
    function onPaste(e) {
      if (!boxes.isConnected) return unbindKeys();
      var t = ((e.clipboardData || window.clipboardData || { getData: function () { return ""; } }).getData("text") || "").replace(/\D/g, "");
      if (!t || busy) return;
      e.preventDefault(); digits = ""; t.slice(0, 6).split("").forEach(function (d) { if (!busy) onKey(d); });
    }
    function unbindKeys() { document.removeEventListener("keydown", onKeyDown); document.removeEventListener("paste", onPaste); }
    function fail(e) {
      busy = false; digits = "";
      var c = UI.errCode(e);
      errP.textContent = c === "NETWORK" || c === "TIMEOUT" ? "Mạng hơi chậm. Bạn nhập lại mã phòng nhé." : UI.errText(e); errP.classList.remove("hidden");
      boxes.classList.remove("shake"); void boxes.offsetWidth; boxes.classList.add("shake");
      paint();
    }
    paint();
    var list = el("div.hw-list#hw-list");
    (h.homework || []).forEach(function (w) {
      var can = w.state === "new" || w.state === "doing";
      var tag = { "new": ["Làm bài", "go"], doing: ["Làm tiếp", "doing"], submitted: ["Đã nộp", "done"], closed: ["Hết hạn", "off"] }[w.state] || ["", "off"];
      var meta = [w.minutes ? w.minutes + " phút" : "", w.state === "new" && w.dueAt ? "Hạn " + hwDate(w.dueAt) : ""].filter(Boolean).join(" · ");
      list.appendChild(el("button.hw-item.st-" + w.state, { type: "button", disabled: !can, "data-key": w.key, on: { click: function () { joinHw(w, this); } } },
        UI.svg(ICO.planet, "hw-ico"), el("span.hw-txt", el("b", kidTitle(w.testTitle) || "Bài kiểm tra"), meta ? el("small", meta) : null),
        el("span.hw-tag." + tag[1], w.state === "submitted" ? UI.icon("check") : null, tag[0], can ? UI.icon("next") : null)));
    });
    if (!list.firstChild) list.appendChild(el("p.hw-empty", "Chưa có bài nào"));
    var top = el("header.hub-top",
      el("div.hub-me", meIcon("me-ava"), el("b", h.user.name || a.user.name)),
      typeof Store.listChildReports === "function" ? el("button.ph-btn#ph-btn", { type: "button", on: { click: function () { unbindKeys(); showParent(); } } }, UI.svg(ICO.ph, "ph-ico"), el("span.lbl-dai", "Dành cho phụ huynh"), el("span.lbl-ngan", "Phụ huynh")) : null,   // #205 (D110)
      el("button.text-btn.hub-out#logout", { type: "button", on: { click: logout } }, "Đăng xuất"));
    screen("s-hub", el("div.hub", top, el("div.hub-body", codeSec, el("section.hub-hw", el("h2", "Bài về nhà"), list))));
    if (h.resume && !lastRoom()) codeSec.insertBefore(el("button.btn.primary.big.resume-room#resume-room", { type: "button", on: { click: function () { this.disabled = true; joinCode(h.resume.code, function (e) { UI.toast(UI.errText(e), "warn"); showHub(); }); } } },
      UI.icon("play"), "Làm tiếp · " + kidTitle(h.resume.testTitle)), codeSec.firstChild);
    document.addEventListener("keydown", onKeyDown); document.addEventListener("paste", onPaste);
  }
  /* vào phòng trên lớp bằng mã (fail = null → lỗi thì về trang của bạn) */
  function joinCode(code, fail, auto) {
    var a = acc(); if (!a) return showLogin();
    if (!auto && UI.fullscreen.can()) UI.fullscreen.enter();      // cú chạm số cuối mở toàn màn hình (trình duyệt cần cú chạm)
    if (auto) showLoading();
    var done = false, slow = setTimeout(function () { if (!done) { done = true; bad({ code: "TIMEOUT" }); } }, 30000);   // Google có thể chậm khi cả lớp vào cùng lúc
    UI.call("joinByCode", a.token, code, Store.deviceId ? { deviceId: Store.deviceId() } : {}).then(function (r) {
      if (done) return; done = true; clearTimeout(slow);
      took(r, "c" + r.room.code, false);
    }, function (e) { if (done) return; done = true; clearTimeout(slow); bad(e); });
    function bad(e) {
      var c = UI.errCode(e);
      if (c === "BAD_TOKEN" || (c === "NOT_ALLOWED" && !a.token)) { if (Store.forgetLogin) Store.forgetLogin(); return showLogin(); }
      if (auto) forgetLast();
      if (UI.fullscreen.is()) UI.fullscreen.exit();
      if (fail) fail(e); else showHub();
    }
  }
  function joinHw(w, btn) {
    var a = acc(); if (!a) return showLogin();
    if (btn) { btn.disabled = true; btn.classList.add("busy"); }
    UI.call("joinHomework", a.token, w.key, Store.deviceId ? { deviceId: Store.deviceId() } : {}).then(function (r) { took(r, "h" + w.key, true); }, function (e) {
      if (btn) { btn.disabled = false; btn.classList.remove("busy"); }
      var c = UI.errCode(e);
      if (c === "BAD_TOKEN") { if (Store.forgetLogin) Store.forgetLogin(); return showLogin(); }
      UI.toast(UI.errText(e), "warn");
      if (c === "ROOM_CLOSED" || c === "ROOM_NOT_FOUND") showHub();
    });
  }
  function took(r, key, home) {
    resetRoom(); KEY = key; HOME = home;
    S.token = r.token; S.user = { id: r.user.id, name: r.user.name, avatar: r.user.avatar || myAv() }; S.late = !!r.late;
    S.crew = r.classmates ? { list: r.classmates, nJoined: r.nJoined, nStudents: r.nStudents } : null;   // 4.1: các bạn đã vào phòng
    saveSession(); setTiming(Object.assign({ now: r.now }, r.room));
    if (!home) try { DEV.setItem(LAST, JSON.stringify({ code: String(r.room.code), userId: r.user.id, at: Date.now() })); } catch (e) {}
    enter();
  }

  /* ---------- vào phòng: lấy đề + tiến độ ---------- */
  function enter() {
    UI.call("getSession", S.token).then(function (s) {
      if (s.test) quietTest(s.test);   // #142: đề lớp ≥ 2 – bỏ giọng đọc trước khi nạp cảnh
      if (window.Play && s.test) Play.preload(s.test);   // #43: nạp sẵn cảnh game của đề
      S.test = s.test; S.user = { id: (s.user && s.user.id) || S.user.id, name: (s.user && s.user.name) || S.user.name, avatar: (s.user && s.user.avatar) || S.user.avatar || myAv() };
      setTiming(Object.assign({ now: s.now }, s.room));
      var local = readJSON(pKey()) || {}, prog = s.progress || {};
      /* #169: cô mở lại bài → store đã gộp câu máy chủ có + câu trên máy còn gửi bù được. Câu chỉ có trên máy mà không gửi được (làm sau giờ…)
         thì KHÔNG hiện là "đã làm", để con làm lại chứ không mất câu mà không biết. */
      S.answers = prog.moLai && prog.moLai.khoa ? Object.assign({}, prog.answers || {}) : Object.assign({}, local.answers || {}, prog.answers || {});
      S.times = Object.assign({}, local.times || {}, prog.times || {});
      Object.keys(local.times || {}).forEach(function (k) { S.times[k] = Math.max(S.times[k] || 0, local.times[k]); });
      S.mo = prog.moLai || null;
      if (S.mo && local.mo !== S.mo.at) { local.finished = false; local.submittedAt = null; local.review = false; local.atDone = false; }   // #166: dấu "đã nộp" trên máy là của lần trước khi cô mở lại
      S.finished = !!prog.finished || !!prog.submitted || !!local.finished;
      S.submittedAt = local.submittedAt || null; S.reachedEnd = !!local.reachedEnd;
      S.review = !!local.review && inClass(); S.atDone = !!local.atDone && inClass();   // #91: tải lại trang lúc đang xem lại / ở màn "đã làm xong"
      S.praise = prog.praise || null; S.late = !!prog.late || S.late;
      S.idx = typeof local.idx === "number" ? local.idx : (prog.current || 0);
      S.idx = Math.max(0, Math.min(S.idx, S.test.questions.length - 1));
      S.maxIdx = Math.max(local.maxIdx || 0, prog.current || 0, S.idx);
      S.test.questions.forEach(function (q, i) { if (S.answers[q.id] !== undefined) S.maxIdx = Math.max(S.maxIdx, Math.min(i + 1, S.test.questions.length - 1)); });
      saveLocal();
      route();
    }, function (e) { if (!handleErr(e, enter)) showMsg("net", enter); });
  }
  function route() {
    if (S.phase === "ended") return showEnd();
    if (S.finished) return HOME || rieng() ? showEnd() : showSubmitted();
    if (S.phase === "waiting") return HOME ? showHomeStart() : showWaiting();
    if (S.phase === "countdown" || (S.startsAt && serverNow() < S.startsAt)) { showWaiting(); return schedule(); }
    if (inClass() && S.atDone && S.reachedEnd) return showFinishCheck();   // #91
    return showQuestion();
  }

  /* ---------- poll ---------- */
  function startPoll(msEvery) {
    stopPoll();
    pollTimer = setInterval(pollOnce, msEvery || APP_CONFIG.pollStudentMs);
  }
  function pollOnce() {
    var info = { current: S.idx };
    if (UI.fullscreen.can() && document.body.classList.contains("in-test")) info.fullscreen = UI.fullscreen.is();
    if (inClass() && S.test && !S.finished && !S.ended) info.done = doneNow();   // #95 (Code.gs 4.14): cờ "đã làm xong" – máy chủ cũ bỏ qua
    return UI.call("poll", S.token, info).then(function (r) {
      if (typeof info.done === "boolean") DONE.sent = info.done;
      if (!pendingN()) netBadge(false);
      setTiming(r);
      if (r.classmates) { S.crew = { list: r.classmates, nJoined: r.nJoined, nStudents: r.nStudents }; paintCrew(); }
      if (S.phase === "ended") return onEnded();
      if (S.finished && moMoi(r)) return moLai();   // #166: đang ở màn "đã nộp" mà cô mở lại
      if (r.submitted && !S.finished) { S.finished = true; saveLocal(); }
      if (!HOME && S.startsAt) schedule();
    }, function (e) {
      var c = UI.errCode(e);
      if (c === "KICKED" || c === "BAD_TOKEN") return handleErr(e);
      if (c === "ROOM_CANCELLED") return onCancelled();   // #81 (M29): cô huỷ phòng lúc chờ → về ô gõ mã
      netCheck();   // #61: poll hỏng không phải lần gửi bài hỏng → dải chỉ theo hàng đợi gửi bài
    });
  }
  /* #166: lần mở lại MỚI (khác lần đang giữ – bạn vừa nộp lại mà lệnh nộp chưa tới máy chủ thì không tính là mở lần nữa) */
  function moMoi(r) { return !!(r && r.moLai && !r.submitted && r.status === "running" && r.moLai.at !== (S.mo && S.mo.at)); }
  function moLai() {
    stopPoll(); RV = null; Voice.stop();
    S.ended = false; S.finished = false; S.submittedAt = null; S.praise = null; S.praiseGaveUp = false; S.atDone = false; S.review = false; S.editAt = null;
    showLoading(); UI.toast("Cô đã mở lại bài cho bạn", "good"); enter();
  }
  /* Màn khen: hỏi thưa (20 giây/lần, thôi sau 20 phút; quay lại tab thì hỏi ngay) xem cô có mở lại không. Lỗi / bị đẩy tên → im lặng, giữ màn khen. */
  var MO_HOI = { ms: APP_CONFIG.pollMoLaiMs || 20000, den: 0 };
  function hoiMoLai() {
    if (!S.token || !document.body.classList.contains("s-done") || Date.now() > MO_HOI.den) return stopPoll();
    if (document.hidden) return;
    var t = S.token;
    UI.call("poll", t, {}).then(function (r) { if (S.token === t && document.body.classList.contains("s-done") && moMoi(r)) { setTiming(r); moLai(); } },
      function (e) { var c = UI.errCode(e); if (c === "KICKED" || c === "BAD_TOKEN") MO_HOI.den = 0; });
  }
  function stopPoll() { if (pollTimer) clearInterval(pollTimer); pollTimer = null; }
  /* #95 (Code.gs 4.14): cờ "ĐÃ LÀM XONG" của bài TRÊN LỚP – để giáo viên thấy "Đã làm xong" / "Đang làm" và hộp Kết thúc chỉ đếm
     bạn đang làm. KHÔNG phải nộp: con vẫn xem lại + sửa tới khi giáo viên Kết thúc. Bật khi mọi câu đã có câu trả lời (= tới màn
     "Bạn đã làm xong"); tắt khi đang Xem lại mà làm trống / sửa dở một câu (rời câu đó thì câu cũ vẫn giữ → bật lại).
     Gửi kèm poll; cờ đổi → poll ngay (tick mỗi giây), không chờ lượt 4 giây. Bài về nhà / Làm thử: không gửi. */
  var DONE = { sent: null, at: 0 };
  function blankV(v) {
    if (v == null) return true;
    if (typeof v === "string") return !v.trim();
    if (Array.isArray(v)) return !v.length || v.every(blankV);
    if (typeof v === "object") return Object.keys(v).every(function (k) { return blankV(v[k]); });
    return false;
  }
  function doneNow() {
    if (!inClass() || !S.test || S.finished || S.ended || S.editBlank) return false;
    return S.test.questions.every(function (q) { return !blankV(S.answers[q.id]); });
  }
  function doneSync() {
    if (!inClass() || !S.token || !S.test || S.ended || S.finished) return;
    if (doneNow() !== DONE.sent && Date.now() - DONE.at > 2500) { DONE.at = Date.now(); pollOnce(); }
  }
  function waitPollMs() { return Math.min(APP_CONFIG.pollWaitMs || 4000, APP_CONFIG.pollStudentMs || 4000); }

  /* ---------- C4 · chờ cô (có sao, không trò chơi) ---------- */
  function showWaiting() {
    crewShown = [];
    screen("s-wait", el("div.center-screen",
      hills(),
      el("div.wait-room",
        el("div.wait-card.wait-self",
          el("div.orbit-wait", meIcon("me-big", "bob"), el("span.moon")),
          el("p.me", S.user.name),
          el("span.in-ok", UI.icon("check"), "Bạn đã vào phòng"),
          el("p.wait-hint", "Đợi một chút nhé, sắp bắt đầu rồi!")),
        el("section.crew.hidden", { "aria-live": "polite" },
          el("h2.crew-h", el("b.crew-n", "0"), " bạn đã vào phòng"),
          el("div.crew-grid")))));
    paintCrew(true);
    startPoll(waitPollMs());
    if (!S.crew) pollOnce();     // tải lại trang lúc chờ → lấy danh sách ngay, không đợi 4 giây
    preload();
  }
  /* #36 (D50e) vào bài nhanh: đề đã tải lúc vào phòng (getSession); lúc chờ dựng sẵn câu 1 ngoài màn hình (cảnh, hình, phông chữ)
     để khi hết 3-2-1 câu 1 hiện ngay, không khựng. */
  function preload() {
    try { if (document.fonts && document.fonts.load) ["700 24px Nunito", "800 24px Nunito"].forEach(function (f) { document.fonts.load(f).catch(function () {}); }); } catch (e) {}
    prewarm(S.idx || 0, 600);
  }
  /* 4.1 (D47b): các bạn đã vào phòng – icon + tên gọi, vào trước đứng trước, bạn mới nảy nhẹ lên (+ "pụp" rất nhỏ nếu đang bật tiếng).
     Không id, không điểm. Danh sách đến từ joinByCode / poll (lúc chờ + 3-2-1). Máy chủ cũ không gửi → không hiện phần này. */
  var crewShown = [];
  function crewName(c) { return c.name || c.firstName || ""; }   // #81 (M29, Code.gs 4.9): họ tên đầy đủ; máy chủ cũ chỉ có firstName
  function sigOf(c) { return (c.me ? "*" : "") + crewName(c) + "|" + (c.avatar || ""); }
  function crewTile(c, isNew) {
    var t = el("div.crew-tile" + (c.me ? ".me" : "") + (isNew ? ".new" : ""), el("span.av.crew-av"), el("span.crew-name", crewName(c)));
    t.firstChild.innerHTML = avSvg(c.avatar, c.firstName);
    return t;
  }
  function paintCrew(first) {
    var sec = $(".crew"); if (!sec || !S.crew || !S.crew.list) return;
    var list = S.crew.list, grid = sec.querySelector(".crew-grid"), sig = list.map(sigOf);
    var prefix = crewShown.length <= sig.length && crewShown.every(function (x, i) { return x === sig[i]; });
    if (!prefix || first) { UI.clear(grid); crewShown = []; }
    var added = 0;
    for (var i = crewShown.length; i < list.length; i++) { grid.appendChild(crewTile(list[i], !first && prefix)); added++; }
    crewShown = sig;
    sec.querySelector(".crew-n").textContent = String(S.crew.nJoined != null ? S.crew.nJoined : list.length);
    sec.classList.remove("hidden");
    document.querySelector(".wait-room").classList.add("has-crew");
    if (added && !first && prefix && list.slice(-added).some(function (c) { return !c.me; })) snd("pop");
  }

  /* ---------- C5 · đếm 3-2-1 theo giờ máy chủ, mọi máy cùng lúc ---------- */
  /* Gọi lại bao nhiêu lần cũng được (mỗi lượt poll, khi quay lại tab): luôn tính lại theo giờ máy chủ,
     nên máy bị ẩn/ngủ (hẹn giờ bị trình duyệt hoãn) quay lại vẫn vào đúng chỗ. */
  function schedule() {
    if (!S.startsAt || S.phase === "ended") return;
    var b = document.body.classList;
    if (!b.contains("s-wait") && !b.contains("s-count")) return;
    var left = S.startsAt - serverNow();
    if (left <= 0) { stopCount(); return showQuestion(); }     // vào muộn / nhận startsAt trễ / máy vừa thức → vào luôn
    if (b.contains("s-count")) return;                         // đang đếm – step() tự lo
    stopCount(); return showCount();                           // #36: thầy cô vừa Start → đếm ngược NGAY theo giờ máy chủ (…5-4-3-2-1), không chờ tới 3 giây cuối
  }
  function stopCount() { if (cdTimer) { clearTimeout(cdTimer); clearInterval(cdTimer); } cdTimer = null; }
  function showCount() {
    var C = 2 * Math.PI * 44;
    var arc = UI.svg('<svg viewBox="0 0 100 100"><circle class="c-track" cx="50" cy="50" r="44"/><circle class="c-arc" cx="50" cy="50" r="44" transform="rotate(-90 50 50)" stroke-dasharray="' + C.toFixed(1) + " " + C.toFixed(1) + '" style="--len:' + C.toFixed(1) + '"/></svg>', "c-svg");
    var numEl = el("span.count-num"), dots = el("div.count-dots", el("i"), el("i"), el("i"));
    screen("s-count", el("div.center-screen", el("p.kick", "Chuẩn bị nhé!"), el("div.count-wrap", arc, numEl), dots));
    var shown = 0, a = arc.querySelector(".c-arc");
    startPoll(waitPollMs());
    function step() {
      var left = S.startsAt - serverNow();
      if (left <= 0) { stopCount(); snd("go"); return showQuestion(); }
      var d = Math.max(1, Math.min(9, Math.ceil(left / 1000)));
      if (d !== shown) {
        shown = d; if (d <= 3) snd("count", d); numEl.textContent = String(d); numEl.classList.remove("pop"); void numEl.offsetWidth; numEl.classList.add("pop");
        a.classList.remove("run"); void a.getBoundingClientRect(); a.style.animationDuration = Math.min(1000, left - (d - 1) * 1000) + "ms"; a.classList.add("run");
        Array.prototype.forEach.call(dots.children, function (n, i) { n.classList.toggle("on", i < 4 - d); });
      }
    }
    step(); cdTimer = setInterval(step, 50);
    prewarm(S.idx || 0, 200);
  }

  /* ---------- bài về nhà: nút Bắt đầu (đồng hồ riêng) ---------- */
  function showHomeStart() {
    var go = el("button.btn.primary.big.start-btn#home-start", { type: "button" }, UI.icon("play"), "Bắt đầu");
    go.addEventListener("click", function () {
      go.disabled = true;
      if (UI.fullscreen.can()) UI.fullscreen.enter();
      UI.call("startMine", S.token).then(function (r) { setTiming(r); S.phase = "running"; showQuestion(); }, function (e) {
        go.disabled = false;
        if (UI.errCode(e) === "ROOM_CLOSED") { S.phase = "ended"; return showMsg("closed"); }
        if (!handleErr(e)) UI.toast(UI.errText(e), "warn");
      });
    });
    screen("s-wait s-home", el("div.center-screen", hills(), el("div.wait-card", el("div.orbit-wait", meIcon("me-big", "bob"), el("span.moon")),
      el("p.me", S.test && kidTitle(S.test.title) || S.user.name), go,
      el("button.text-btn#back-hub", { type: "button", on: { click: function () { dropSession(); resetRoom(); showHub(); } } }, "Để sau"))));
  }

  /* ---------- đồng hồ + hết giờ ---------- */
  function clockNode(cls) { return S.timing ? UI.ring(cls) : null; }
  function tick() {
    doneSync();   // #95
    var t = UI.timeLeft(S.timing);
    if (!t) return;
    Array.prototype.forEach.call(document.querySelectorAll(".tclock:not(.static)"), function (n) { if (n._set) n._set(t.frac); });
    if (t.left <= 0 && !S.ended) confirmTimeUp(t.left);
  }
  var confirming = false;
  function confirmTimeUp(left) {
    if (confirming || S.ended) return;
    confirming = true;
    UI.call("poll", S.token, { current: S.idx }).then(function (r) {
      confirming = false; setTiming(r);
      if (S.phase === "ended") onEnded(); else if (S.timing && UI.timeLeft(S.timing).left <= 0 && left < -15000) onEnded();
    }, function (e) {
      confirming = false;
      if (UI.errCode(e) === "KICKED") return onKicked();
      netBadge(true);
      if (left < -15000) onEnded();                          // mất mạng lúc hết giờ: tự nộp sau 15 giây
    });
  }
  function startTick() { stopTick(); tick(); tickTimer = setInterval(tick, 1000); }
  function stopTick() { if (tickTimer) clearInterval(tickTimer); tickTimer = null; }

  /* Kết thúc (hết giờ / cô Kết thúc / bài về nhà hết giờ riêng) → màn cuối NGAY (D41d). */
  function onEnded() {
    if (S.ended) return;
    flushEdit();   // #91: câu vừa sửa lúc xem lại (chưa kịp gửi) → gửi TRƯỚC "finish", giờ sửa = lúc con sửa
    S.ended = true; S.phase = "ended";
    var byTime = S.endsAt && serverNow() >= S.endsAt - 1000;
    // Hết giờ khi câu đang mở đã trả lời đủ mà chưa bấm Xong → máy nộp thay (D26), giờ bấm = ngay trước giờ hết.
    // #91: bài trên lớp – cô bấm Kết thúc cũng vậy, giờ bấm = lúc con sửa câu lần cuối (sửa sau giờ kết thúc → máy chủ không tính).
    var byHost = !byTime && inClass() && S.editAt;
    if ((byTime || byHost) && S.inst && S.inst.isComplete && S.inst.isComplete() && S.test && !S.finished) {
      var q = S.test.questions[S.idx], v = S.inst.getValue();
      var at = byTime ? Math.min(serverNow(), S.endsAt - 1) : S.editAt;
      if (JSON.stringify(v) !== JSON.stringify(S.answers[q.id])) { leaveQuestion(); S.answers[q.id] = v; saveLocal(); send(q.id, v, at); }
    }
    if (!S.finished) {
      S.finished = true; S.submittedAt = Math.min(serverNow(), S.endedAt || S.endsAt || serverNow()); saveLocal();
      UI.call("finish", S.token, { reason: "time" }).then(function (r) { if (r && r.praise) { S.praise = r.praise; paintPraise(); } }, function () {});
    }
    showEnd();
  }

  /* ---------- C6 · làm bài ---------- */
  function journey() {
    var qs = S.test.questions, box = el("div.journey", { role: "navigation", "aria-label": "Các trạm" });
    box.appendChild(el("div.journey-line"));
    qs.forEach(function (q, i) {
      var done = S.answers[q.id] !== undefined, cur = i === S.idx, reach = i <= S.maxIdx;
      var b = el("button.station" + (done ? ".done" : "") + (cur ? ".cur" : ""), { type: "button", disabled: !reach || cur, "aria-label": "Câu " + (i + 1) + (done ? " – đã làm" : ""),
        on: { click: function () { go(i); } } }, el("span.dot"));
      if (cur) b.appendChild(UI.mascot("happy", "rider"));
      box.appendChild(b);
    });
    /* #36 (D50e): đã về đích một lần → ngôi sao đích là nút "Về đích" (xem trạm chưa làm + Nộp bài) */
    if (S.reachedEnd) box.appendChild(el("button.station.finish.can#to-finish", { type: "button", "aria-label": "Về đích", on: { click: toFinish } }, UI.icon("star")));
    else box.appendChild(el("span.station.finish", { "aria-hidden": "true" }, UI.icon("star")));
    return box;
  }
  function go(i, fromCheck) { if (S.ended || S.finished) return; leaveQuestion(); S.fromCheck = !!fromCheck; S.atDone = false; S.idx = i; S.maxIdx = Math.max(S.maxIdx, i); saveLocal(); showQuestion(); }
  function toFinish() { if (S.ended || S.finished) return; leaveQuestion(); S.fromCheck = false; saveLocal(); showFinishCheck(); }

  /* thời gian ở mỗi câu (cộng dồn, chỉ lúc câu đang hiện và trang đang mở) */
  function leaveQuestion() {
    flushEdit();   // #91
    if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); saveLocal(); }
    qShownAt = null; curQid = null;
    if (warmTimer) { clearTimeout(warmTimer); warmTimer = null; }
    if (S.inst && S.inst.destroy) { try { S.inst.destroy(); } catch (e) {} }
    S.inst = null; S.editBlank = false;   // #95: rời câu đang sửa dở → câu cũ vẫn giữ
    Voice.stop();   // #58A
  }
  document.addEventListener("visibilitychange", function () {
    var inTest = document.body.classList.contains("in-test") && !S.ended;
    if (document.hidden) { if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = null; saveLocal(); } }
    else if (curQid && qShownAt == null) qShownAt = Date.now();
    if (inTest && S.token) UI.call("reportEvent", S.token, document.hidden ? "hidden" : "visible").catch(function () {});
    if (!document.hidden && document.body.classList.contains("s-done")) hoiMoLai();   // #166
    if (!document.hidden && !HOME && S.token) schedule();       // quay lại tab lúc đang chờ / đếm → bắt kịp giờ máy chủ
  });

  /* #91 XEM LẠI + SỬA (bài trên lớp): đổi câu trả lời → đủ (isComplete) và khác bản đã lưu → tự lưu sau 1,2 s (như bấm Xong lúc làm:
     lưu máy + gửi máy chủ, giờ bấm = lúc sửa). Rời câu (Câu trước / Câu sau / trạm / về màn "đã làm xong") hoặc cô Kết thúc → gửi ngay.
     Sửa dở (chưa đủ) → giữ câu trả lời cũ. */
  var EDIT = null, EDIT_MS = 1200;
  function queueEdit(q, v) {
    if (EDIT) clearTimeout(EDIT.timer);
    if (JSON.stringify(v) === JSON.stringify(S.answers[q.id])) { EDIT = null; return; }
    EDIT = { qid: q.id, v: v, at: S.editAt || serverNow() };
    EDIT.timer = setTimeout(flushEdit, EDIT_MS);
  }
  function dropEdit(qid) { if (EDIT && EDIT.qid === qid) { clearTimeout(EDIT.timer); EDIT = null; } }
  function flushEdit() {
    if (!EDIT) return;
    var e = EDIT; EDIT = null; clearTimeout(e.timer);
    if (S.finished || JSON.stringify(e.v) === JSON.stringify(S.answers[e.qid])) return;
    S.answers[e.qid] = e.v; saveLocal(); send(e.qid, e.v, e.at);
  }

  /* Gửi một câu: store giữ hàng đợi (mất mạng → tự gửi lại). Không bao giờ chờ mạng mới cho đi tiếp. */
  function send(qid, v, doneAt) {
    var meta = { clientAt: Date.now(), doneAt: doneAt || serverNow(), current: S.idx, timeMs: Math.round(S.times[qid] || 0) };
    var sid = ++NET.seq; NET.inflight[sid] = Date.now(); netCheck();   // #61: bắt đầu tính giờ chờ của lượt gửi này
    function settled() { delete NET.inflight[sid]; }
    return UI.call("saveAnswer", S.token, qid, v, meta).then(function () { settled(); netBadge(false); }, function (e) {
      settled();
      var c = UI.errCode(e);
      if (e && e.queued) return netBadge(true);
      if (c === "KICKED") return onKicked();
      if (c === "ROOM_CLOSED" || c === "ROOM_ENDED") { if (!S.ended) pollOnce(); return; }   // đã hết buổi → poll xác nhận rồi về màn cuối
      if (c === "NETWORK" || c === "TIMEOUT") netBadge(true);
    });
  }

  function showQuestion() {
    if (S.ended) return showEnd();
    if (S.finished) return HOME || rieng() ? showEnd() : showSubmitted();
    var qs = S.test.questions, q = qs[S.idx];
    var EDITING = inClass() && S.review && S.reachedEnd;   // #91: đang "Xem lại bài" (sửa được)
    var stageInner = el("div.stage-inner");
    var xong = el("button.btn.primary.big.xong", { type: "button" }, "Xong ", UI.icon("check"));
    var later = el("button.btn.ghost.later", { type: "button", on: { click: function () { next(); } } }, "Để sau ", UI.icon("next"));
    /* #91: "◀ Câu trước" đứng NGAY CẠNH nút đi tiếp (Để sau / Xong / Câu sau) ở mọi câu */
    var back = el("button.btn.back.prev#q-prev", { type: "button", disabled: S.idx === 0, "aria-label": "Câu trước", on: { click: function () { go(S.idx - 1); } } }, UI.icon("back"), el("span.prev-t", "Câu trước"));
    var lastQ = S.idx === qs.length - 1;
    var fwd = EDITING ? (lastQ ? el("button.btn.primary.big.rv-next.rv-fin#q-next", { type: "button", on: { click: function () { next(); } } }, "Xem xong ", UI.icon("check"))
      : el("button.btn.primary.big.rv-next#q-next", { type: "button", "aria-label": "Câu sau", on: { click: function () { next(); } } }, "Câu sau ", UI.icon("next"))) : null;
    /* #36 (D50e): đã về đích một lần → luôn có nút "Về đích" để quay lại màn Nộp bài (đi từ đó sang thì Xong / Để sau cũng tự quay về) */
    var toEnd = S.reachedEnd ? el("button.btn.ghost.to-end#to-end", { type: "button", "aria-label": "Về đích", on: { click: toFinish } }, UI.icon("flag"), el("span.to-end-t", "Về đích")) : null;
    var speakSlot = el("span.speak-slot");
    var voiced = hasVoice(S.test);   // #58A: đề lớp 1 có giọng đọc → nút âm thanh (giọng đọc + nhạc) thay nút nhạc
    var tag = EDITING ? el("span.rv-tag.ed-tag", UI.icon("eye"), el("span.rv-tag-t", "Xem lại bài")) : null;
    var top = el("header.topbar" + (EDITING ? ".ed-top" : ""), tag, el("div.journey-wrap", journey()), clockNode("top"), speakSlot, voiced ? voiceBtn() : SND ? SND.button("in-bar") : null);
    var foot = el("footer.footbar" + (S.fromCheck ? ".from-check" : "") + (EDITING ? ".ed-foot" : ""), toEnd, el("div.foot-right", back, EDITING ? fwd : later, EDITING ? null : xong));
    screen("s-test in-test" + (EDITING ? " s-edit" : ""), el("div.test-screen", top, el("main.stage", stageInner), foot, el("div#net.net.hidden", "Đang đợi mạng… Bài của bạn vẫn được giữ.")));
    curQid = q.id; qShownAt = document.hidden ? null : Date.now(); S.editAt = null;
    function fillSpeak() {
      if (!q.read || q.audio || speakSlot.firstChild || !UI.hasViVoice() || !speakSlot.isConnected) return;   // #58A: câu có audio dùng loa cam cạnh đề
      speakSlot.appendChild(el("button.icon-btn.green.speak", { type: "button", "aria-label": "Nghe đọc đề", on: { click: function () { UI.speak(q.read); } } }, UI.icon("speaker")));
    }
    fillSpeak(); UI.onVoices(fillSpeak);
    var jw = top.querySelector(".journey-wrap"), cur = top.querySelector(".station.cur");
    if (jw && cur && jw.scrollWidth > jw.clientWidth) jw.scrollLeft = cur.offsetLeft - jw.clientWidth / 2;
    function changed() {   // #91: con vừa đổi câu trả lời → nhớ giờ sửa; đang xem lại → tự lưu
      S.editAt = serverNow(); refresh();
      if (!EDITING || S.inst !== inst) return;
      S.editBlank = !inst.isComplete();   // #95: đang xem lại mà làm trống / sửa dở → cờ "đã làm xong" tắt (tick gửi ngay)
      if (inst.isComplete()) { try { queueEdit(q, inst.getValue()); } catch (e) {} }
      else dropEdit(q.id);   // sửa dở (chưa đủ) → bỏ lần lưu đang chờ, giữ câu trả lời cũ
    }
    var inst = (window.Canh && Canh.mount(q, stageInner, S.answers[q.id], { onChange: changed })) || QTypes.mount(q, stageInner, S.answers[q.id], { onChange: changed });
    S.inst = inst; S.editAt = null; S.editBlank = false;
    vuaNgang(stageInner, inst);
    function ensureSpeak() {   // #58A: loa cam bên trái đề (nghe lại) – gắn lại nếu câu đổi sang bản cũ (kind nạp lỗi)
      if (!q.audio) return;
      var qp = stageInner.querySelector(".q-prompt");
      if (!qp || qp.querySelector(".speak-l1")) return;
      qp.classList.add("has-voice");
      qp.insertBefore(el("button.icon-btn.speak-l1", { type: "button", "aria-label": "Nghe đọc đề", on: { click: function () { Voice.play(q, true); } } }, UI.icon("speaker")), qp.firstChild);
    }
    ensureSpeak();
    if (q.audio) setTimeout(function () { if (S.inst === inst && !S.ended && !S.finished) Voice.play(q, false); }, 300);   // tự phát khi mở câu
    function refresh() {
      if (!inst) return;   // kind gọi onChange ngay lúc dựng (trước khi có inst)
      ensureSpeak(); var okv = inst.isComplete(); xong.disabled = !okv; later.classList.toggle("hidden", okv); if (xongMo) { xongMo.hidden = okv; datMo(); } }
    function datMo() { if (!xongMo || xongMo.hidden) return; var f = function () { xongMo.style.left = xong.offsetLeft + "px"; xongMo.style.top = xong.offsetTop + "px"; xongMo.style.width = xong.offsetWidth + "px"; xongMo.style.height = xong.offsetHeight + "px"; }; f(); requestAnimationFrame(f); }
    /* #180 (RA-HOC-SINH-179 #31): chạm nút Xong đang mờ → các ô / chỗ còn trống RUNG nhẹ (trước: không có gì xảy ra, bé không biết còn thiếu gì) */
    var xongMo = null;
    if (!EDITING) {
      xongMo = el("span.xong-mo", { "aria-hidden": "true", on: { click: function () {
        var o = stageInner.querySelectorAll(".dcell.empty, .doc-cell.empty, .pp-drop:not(.filled), .l2-drop:not(.co):empty, .l2-oten:not(.co), .slot-card:empty"), list = Array.prototype.slice.call(o, 0, 12);
        if (!list.length) { var a = stageInner.querySelector(".doc-ans, .play-ans, .c20-ansline, .cards, .play-hold"); if (a) list = [a]; }
        list.forEach(function (n) { n.classList.remove("rung180"); void n.offsetWidth; n.classList.add("rung180"); setTimeout(function () { n.classList.remove("rung180"); }, 700); });
      } } });
      xong.parentNode.insertBefore(xongMo, xong.nextSibling);
      window.addEventListener("resize", function rs() { if (!xongMo.isConnected) return window.removeEventListener("resize", rs); datMo(); });
    }
    refresh();
    xong.addEventListener("click", function () {
      if (!inst.isComplete() || xong.classList.contains("sent") || S.ended) return;
      var v = inst.getValue(), doneAt = serverNow();
      if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = null; }
      S.answers[q.id] = v; saveLocal(); send(q.id, v, doneAt);
      xong.classList.add("sent"); snd("done"); Voice.stop();
      var scr = app.querySelector(".test-screen");
      if (!window.Canh || !scr) return next();
      Canh.reward(scr, inst.view || stageInner.querySelector(".qview"), xong, function () {
        if (S.inst === inst && !S.finished && !S.ended && scr.isConnected) next();   // cô kết thúc giữa chừng → không đi tiếp
      });
    });
    netCheck();   // #61: màn mới → vẽ dải theo trạng thái gửi hiện tại (không bật chỉ vì câu trước còn đang gửi)
    startPoll(APP_CONFIG.pollStudentMs); startTick();
    askFullscreen();
    prewarm(S.idx + 1);
  }
  /* #180 (RA-HOC-SINH-179 #19, #20): ĐIỆN THOẠI NGANG – câu dài hơn khung (phải cuộn, lời đề cuộn mất, khay khuất, bàn phím đè ô) → thu CẢ CÂU
     cho vừa khung (dựng câu trong khung ảo cao hơn rồi thu lại, ≥ 0,6), không còn cuộn. Lần đầu gặp đt ngang trong bài: nhắc nhẹ "xoay dọc máy"
     (tự tắt, không chặn – máy khoá xoay vẫn làm được). Đt dọc / iPad / máy tính: không đụng. */
  var NGANG = window.matchMedia ? matchMedia("(orientation: landscape) and (max-height: 500px)") : null;
  function vuaNgang(si, inst) {
    var st = si.parentNode, raf = 0, lan = 0;
    function run() {
      raf = 0; if (!si.isConnected || S.inst !== inst) return;
      si.style.zoom = ""; si.style.height = "";
      if (!NGANG || !NGANG.matches || !st) return;
      nhacXoay();
      var H = st.clientHeight, sh = st.scrollHeight; if (H < 60) return;
      function de() {   // ô trả lời bị bàn phím đè (bố cục bị ép, không tràn nên không cuộn)
        var pad = si.querySelector(".ans-pad"); if (!pad) return false; var pr = pad.getBoundingClientRect();
        return Array.prototype.some.call(si.querySelectorAll(".blank-box, .doc-cell, .dcell"), function (c) { if (pad.contains(c)) return false; var r = c.getBoundingClientRect(); return r.width > 0 && !(r.bottom <= pr.top || r.top >= pr.bottom || r.right <= pr.left || r.left >= pr.right); });
      }
      if (sh <= H + 8 && !de()) return;
      var tot = { z: 1, xau: Math.max(0, sh - H) + (de() ? 30 : 0) };   // giữ lần thu tốt nhất (có bố cục lớn theo chiều cao khung → thu không giúp)
      var z = sh > H + 8 ? Math.max(0.6, Math.floor(H / sh * 1000) / 1000) : 0.92;
      for (var k = 0; k < 5; k++) {
        si.style.zoom = String(z); si.style.height = (100 / z).toFixed(2) + "%";
        sh = st.scrollHeight; var con = sh > H + 4, dd = de(), xau = Math.max(0, sh - H) + (dd ? 30 : 0);
        if (xau < tot.xau) tot = { z: z, xau: xau };
        if ((!con && !dd) || z <= 0.6) break;
        z = Math.max(0.6, Math.floor(z * (con ? H / sh : 0.92) * 1000) / 1000);
      }
      if (tot.z === 1) { si.style.zoom = ""; si.style.height = ""; } else { si.style.zoom = String(tot.z); si.style.height = (100 / tot.z).toFixed(2) + "%"; }
    }
    function later() { if (!raf) raf = requestAnimationFrame(run); }
    later(); setTimeout(later, 350); setTimeout(later, 1000);
    if (NGANG && NGANG.addEventListener) { NGANG.addEventListener("change", later); var off = function () { NGANG.removeEventListener("change", later); }; var w = inst && inst.destroy; if (inst) inst.destroy = function () { off(); if (w) return w.apply(this, arguments); }; }
    window.addEventListener("resize", function rs() { if (!si.isConnected) return window.removeEventListener("resize", rs); later(); });
  }
  function nhacXoay() {
    if (S.xoayNhac || document.querySelector(".xoay-doc")) return; S.xoayNhac = true;
    var b = el("div.xoay-doc", { role: "status" }, el("span", "📱 Con xoay dọc máy cho dễ làm nhé"), el("button", { type: "button", "aria-label": "Đóng", on: { click: function () { b.remove(); } } }, "OK"));
    document.body.appendChild(b); setTimeout(function () { if (b.isConnected) b.remove(); }, 4500);
  }
  function next() {
    var n = S.test.questions.length;
    if (S.fromCheck) return toFinish();                   // đi từ màn "Gần tới đích" sang làm 1 trạm → xong là quay lại đó
    if (S.idx < n - 1) go(S.idx + 1);
    else { leaveQuestion(); showFinishCheck(); }
  }
  /* Tải trước câu tiếp theo lúc máy rảnh (kiểu MSB): dựng thử ngoài màn hình rồi bỏ → lần mở thật nhanh, nút không khựng. */
  function prewarm(i, delay) {
    var q = S.test && S.test.questions[i]; if (!q) return;
    if (warmTimer) clearTimeout(warmTimer);
    warmTimer = setTimeout(function () {
      warmTimer = null;
      var run = function () {
        var host = el("div.stage-inner", { "aria-hidden": "true", style: { position: "fixed", left: "-10000px", top: "0", width: "900px", height: "560px", visibility: "hidden", pointerEvents: "none" } });
        document.body.appendChild(host);
        var w = null;
        try { w = (window.Canh && Canh.mount(q, host, S.answers[q.id], { keyboard: false })) || QTypes.mount(q, host, S.answers[q.id], { keyboard: false }); } catch (e) {}
        setTimeout(function () { try { if (w && w.destroy) w.destroy(); } catch (e) {} host.remove(); }, 400);
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 }); else run();
    }, delay == null ? 2600 : delay);
  }

  /* ---------- lỡ thoát toàn màn hình → "Tiếp tục làm bài" ---------- */
  function showResume() {
    if ($(".resume-wrap") || !UI.fullscreen.can()) return;
    document.body.appendChild(el("div.resume-wrap", el("button.btn.primary.big#resume", { type: "button", on: { click: function () { hideResume(); UI.fullscreen.enter(); } } }, UI.icon("play"), "Tiếp tục làm bài")));
  }
  function hideResume() { var w = $(".resume-wrap"); if (w) w.remove(); }
  function askFullscreen() { if (!S.fsAsked && UI.fullscreen.can() && !UI.fullscreen.is()) { S.fsAsked = true; showResume(); } }
  function onFsChange() {
    var inTest = document.body.classList.contains("in-test") && !S.ended && !S.finished;
    if (!inTest) return;
    S.fsAsked = true;
    if (UI.fullscreen.is()) { hideResume(); if (S.token) UI.call("reportEvent", S.token, "fullscreen_back").catch(function () {}); }
    else { showResume(); if (S.token) UI.call("reportEvent", S.token, "fullscreen_exit").catch(function () {}); }
  }
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);

  /* ---------- C7 · về đích ---------- */
  /* #36 (D50e): "Gần tới đích" rõ ràng – mỗi trạm chưa làm là một nút có số; chạm → làm trạm đó → Xong (hoặc Để sau) là TỰ QUAY LẠI đây.
     Từ lúc tới đây một lần, mọi câu đều có nút "Về đích" (cờ) + ngôi sao đích trên đường trạm bấm được → về lại màn này để Nộp bài. */
  function showFinishCheck() {
    var qs = S.test.questions, missing = [];
    qs.forEach(function (q, i) { if (S.answers[q.id] === undefined) missing.push(i); });
    if (!S.reachedEnd || S.maxIdx < qs.length - 1) { S.reachedEnd = true; S.maxIdx = qs.length - 1; saveLocal(); }   // mọi trạm mở để quay lại
    S.fromCheck = false;
    if (inClass()) return showClassDone(missing);   // #91: bài trên lớp – không có Nộp bài
    var many = missing.length > 6;   // nhiều trạm chưa làm → nút số tròn gọn, nút Nộp bài luôn trong màn hình
    var list = el("div.missing" + (many ? ".many" : ""));
    missing.forEach(function (i) { list.appendChild(el("button.btn.yellow.miss-st", { type: "button", "aria-label": "Câu " + (i + 1), on: { click: function () { go(i, true); } } }, many ? String(i + 1) : "Câu " + (i + 1))); });
    screen("s-check in-test", el("div.center-screen",
      clockNode("corner"),
      el("div.wait-card.check-card",
        UI.mascot(missing.length ? "happy" : "wow", "bob big"),
        el("h1", missing.length ? "Còn vài câu chưa làm" : "Bạn làm hết bài rồi!"),
        missing.length ? el("p.check-sub", "Các câu chưa làm") : null,
        missing.length ? list : null,
        missing.length ? el("p.check-back", UI.icon("flag"), "Làm xong sẽ quay lại đây để nộp bài") : null,
        el("div.row-btns",
          el("button.btn.review", { type: "button", on: { click: function () { go(missing.length ? missing[0] : 0, !!missing.length); } } }, UI.icon("back"), missing.length ? "Làm tiếp" : "Xem lại bài"),
          el("button.btn.coral.big.submit", { type: "button", on: { click: submit } }, UI.icon("flag"), "Nộp bài"))),
      el("div#net.net.hidden", "Đang đợi mạng… Bài của bạn vẫn được giữ.")));
    netCheck();   // #61: màn mới → vẽ dải theo trạng thái gửi hiện tại (không bật chỉ vì câu trước còn đang gửi)
    startPoll(APP_CONFIG.pollStudentMs); startTick();
    function submit(e) {
      if (missing.length && !submit.ok) {   /* #157 (#98 mục 2): bài về nhà còn câu chưa làm → hỏi lại một lần "Còn n câu chưa làm, vẫn nộp?" */
        var row = e.currentTarget.parentNode; UI.clear(row);
        row.classList.add("ask-submit");
        row.appendChild(el("p.check-sub.ask-msg", "Còn " + missing.length + " câu chưa làm, vẫn nộp?"));
        /* #180 (RA-HOC-SINH #30): còn câu trống → "Làm tiếp" là nút CHÍNH (to, nổi), "Vẫn nộp" là nút phụ – bé khỏi bấm nộp luôn */
        row.appendChild(el("button.btn.review.submit.van-nop", { type: "button", on: { click: function (ev) { submit.ok = true; submit(ev); } } }, UI.icon("flag"), "Vẫn nộp"));
        row.appendChild(el("button.btn.primary.big.lam-tiep", { type: "button", on: { click: function () { go(missing[0], true); } } }, UI.icon("back"), "Làm tiếp"));
        return;
      }
      e.currentTarget.disabled = true;
      S.finished = true; S.submittedAt = serverNow(); saveLocal();
      UI.call("finish", S.token, { reason: "self" }).then(function (r) { if (r && r.praise) { S.praise = r.praise; paintPraise(); } }, function (er) { if (UI.errCode(er) === "KICKED") onKicked(); });
      if (S.phase === "ended" || HOME || PREVIEW || rieng()) showEnd(); else showSubmitted();
    }
  }

  /* ---------- #91 · bài TRÊN LỚP: làm tới câu cuối → "Bạn đã làm xong · đợi cô kết thúc" + "Xem lại bài" (KHÔNG Nộp bài) ----------
     Còn câu chưa làm → danh sách câu như màn "Gần tới đích" (chạm → làm → quay lại đây) + "Xem lại bài".
     Xem lại = về câu 1, câu trả lời cũ hiện sẵn, SỬA ĐƯỢC (tự lưu), dải trạm bấm được, ◀ Câu trước / Câu sau ▶.
     Không gửi "finish": cô bấm Kết thúc / hết giờ → onEnded (máy tự nộp như cũ, reason "time") → màn cuối. */
  function showClassDone(missing) {
    S.atDone = true; S.review = false; saveLocal();
    var many = missing.length > 6;
    var list = el("div.missing" + (many ? ".many" : ""));
    missing.forEach(function (i) { list.appendChild(el("button.btn.yellow.miss-st", { type: "button", "aria-label": "Câu " + (i + 1), on: { click: function () { go(i, true); } } }, many ? String(i + 1) : "Câu " + (i + 1))); });
    function review() { S.review = true; go(0); }
    screen("s-check s-done-wait in-test", el("div.center-screen",
      clockNode("corner"),
      el("div.wait-card.check-card.done-card",
        UI.mascot(missing.length ? "happy" : "wow", "bob big"),
        el("h1", missing.length ? "Còn vài câu chưa làm" : "Bạn đã làm xong!"),
        missing.length ? el("p.check-sub", "Các câu chưa làm") : null,
        missing.length ? list : null,
        el("p.done-wait", missing.length ? "Làm xong sẽ quay lại đây · đợi giáo viên kết thúc nhé" : "Đợi giáo viên kết thúc bài nhé"),
        el("div.row-btns",
          el("button.btn.primary.big.review#rv-open", { type: "button", on: { click: review } }, UI.icon("eye"), "Xem lại bài"))),
      el("div#net.net.hidden", "Đang đợi mạng… Bài của bạn vẫn được giữ.")));
    netCheck();
    startPoll(APP_CONFIG.pollStudentMs); startTick();
  }

  /* ---------- C8 · đã nộp – chờ thầy cô kết thúc + 2 TRÒ TOÁN NHỎ (🎨 #36, D50c + D51: cả hai, 2 nút) ----------
     Thay trò bong bóng. Chạm là chơi; không điểm, không giờ, không lưu, không gửi gì. Chạy bằng chạm trên điện thoại (dọc hay ngang).
       · "Ghép đôi bằng 10": chạm 2 ngôi sao cộng lại bằng 10 → hai sao nhập làm một "a + b = 10", rồi mọc cặp mới.
       · "Tàu theo dãy số": dãy 4 hành tinh cách đều (+1, +2, +5, +10, +3, +4, −1, −2, −10) → chạm số tiếp theo, tàu bay sang hành tinh mới. */
  function showSubmitted() {
    var field = el("div.mg-field");
    var p1 = el("button.btn.yellow.big.play-btn.mg-go#mg-pairs", { type: "button", on: { click: function () { startGame("pairs"); } } }, UI.svg(MG_ICON.pairs, "ico"), "Ghép đôi bằng 10");
    var p2 = el("button.btn.big.play-btn.mg-go.cyan#mg-seq", { type: "button", on: { click: function () { startGame("seq"); } } }, UI.svg(MG_ICON.seq, "ico"), "Tàu theo dãy số");
    var stopBtn = el("button.btn.stop-btn", { type: "button", on: { click: function () { stopGame(); paint(); } } }, UI.icon("close"), "Dừng");
    var card = el("div.wait-card.sub-card", UI.mascot("happy", "bob big"), el("h1", "Bạn đã nộp bài!"), againBtns(KID_GAMES),
      KID_GAMES ? el("p.mg-lead", "Chơi trò chơi Toán học") : null, KID_GAMES ? el("div.mg-btns", p1, p2) : null);   // #91: trò chơi chờ tắt bằng cờ
    var bar = el("div.game-bar", stopBtn);
    screen("s-sub in-test", el("div.center-screen.sub-screen", hills(), field, card, bar, clockNode("corner")));
    function paint() { var on = !!game; card.classList.toggle("hidden", on); bar.classList.toggle("hidden", !on); document.body.classList.toggle("playing", on); }
    function startGame(kind) { stopGame(); game = MiniGame[kind](field); paint(); }
    paint();
    startPoll(APP_CONFIG.pollStudentMs); startTick();
  }
  function stopGame() { if (game) { game.stop(); game = null; } document.body.classList.remove("playing"); }

  /* ---------- #83 (M30.1, D82) SAU KHI NỘP: XEM LẠI BÀI + CHƠI LẠI CHO VUI ----------
     · Xem lại: ◀ ▶ (hoặc chạm trạm) qua từng câu; câu hiện như lúc làm với CÂU TRẢ LỜI CỦA BẠN, KHOÁ (không chạm / kéo / gõ được),
       không đúng / sai, không đáp án. Bài trên lớp (từ màn đã nộp) + bài về nhà (từ màn khen).
     · Chơi lại (chỉ bài trên lớp, phòng chưa Kết thúc): làm lại cả đề từ câu 1 – câu trả lời chỉ giữ trong trang, KHÔNG lưu máy,
       KHÔNG gửi máy chủ, không chấm; đầu màn có nhãn "Chơi lại – không tính điểm"; hết đề (hoặc Dừng) → về màn đã nộp.
     · Bài trên lớp vẫn hỏi máy chủ như màn đã nộp → cô bấm Kết thúc phòng là về màn cuối như cũ. */
  var RV = null;   // {mode: "review" | "replay", idx, answers (chơi lại)}
  function againBtns(withReplay) {
    if (!S.test || !S.test.questions || !S.test.questions.length) return null;
    return el("div.again-btns",
      el("button.btn.primary.big#rv-open", { type: "button", on: { click: function () { RV = { mode: "review", idx: 0 }; showReview(0); } } }, UI.icon("eye"), "Xem lại bài"),
      withReplay ? el("button.btn.coral.big#rp-open", { type: "button", on: { click: function () { RV = { mode: "replay", idx: 0, answers: {} }; showReplay(0); } } }, UI.icon("play"), "Chơi lại cho vui") : null);
  }
  function closeAux() {
    RV = null; Voice.stop();
    if (S.ended || S.phase === "ended") return showEnd();
    if (HOME || PREVIEW || rieng()) return showEnd(true);
    showSubmitted();
  }
  function auxJourney(idx, done, onGo) {
    var box = el("div.journey.rv-journey", { role: "navigation", "aria-label": "Các câu" });
    box.appendChild(el("div.journey-line"));
    S.test.questions.forEach(function (q, i) {
      var cur = i === idx, b = el("button.station" + (done(q) ? ".done" : "") + (cur ? ".cur" : ""), { type: "button", disabled: cur, "aria-label": "Câu " + (i + 1), on: { click: function () { onGo(i); } } }, el("span.dot"));
      if (cur) b.appendChild(UI.mascot("happy", "rider"));
      box.appendChild(b);
    });
    box.appendChild(el("span.station.finish", { "aria-hidden": "true" }, UI.icon("star")));
    return box;
  }
  function auxTop(tag, idx, done, onGo) {
    var top = el("header.topbar.rv-top", tag, el("div.journey-wrap", auxJourney(idx, done, onGo)), clockNode("top"), hasVoice(S.test) ? voiceBtn() : SND ? SND.button("in-bar") : null);
    setTimeout(function () { var jw = top.querySelector(".journey-wrap"), cur = top.querySelector(".station.cur"); if (jw && cur && jw.scrollWidth > jw.clientWidth) jw.scrollLeft = cur.offsetLeft - jw.clientWidth / 2; }, 0);
    return top;
  }
  function addSpeak(host, q) {   // loa cam bên trái đề (như lúc làm bài)
    if (!q.audio) return;
    var qp = host.querySelector(".q-prompt");
    if (!qp || qp.querySelector(".speak-l1")) return;
    qp.classList.add("has-voice");
    qp.insertBefore(el("button.icon-btn.speak-l1", { type: "button", "aria-label": "Nghe đọc đề", on: { click: function () { Voice.play(q, true); } } }, UI.icon("speaker")), qp.firstChild);
  }
  function auxLive() { if (!HOME && !PREVIEW && S.token) startPoll(APP_CONFIG.pollStudentMs); startTick(); }   // trên lớp: cô Kết thúc → onEnded → màn cuối

  /* khoá câu khi xem lại: cảnh + ô + bàn phím + ↻ không nhận chạm (inert; CSS pointer-events dự phòng); gõ phím do khoá chung bên dưới */
  function lockView(host) {
    function lock() { Array.prototype.forEach.call(host.querySelectorAll(".c20-body, .play-body, .ans-pad, .keypad, .play-tools, .play-panel"), function (n) { n.inert = true; n.setAttribute("aria-disabled", "true"); }); }
    lock(); setTimeout(lock, 0); setTimeout(lock, 500);   // kind nạp chậm / về bản cũ → khoá lại phần mới vẽ
  }
  window.addEventListener("keydown", function (e) {
    if (!document.body.classList.contains("s-review") || !RV) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopImmediatePropagation(); var n = RV.idx + (e.key === "ArrowRight" ? 1 : -1); if (n >= 0 && n < S.test.questions.length) showReview(n); return; }
    if (/^[0-9]$/.test(e.key) || e.key === "Backspace" || e.key === "Delete" || e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  function showReview(i) {
    if (!S.test) return closeAux();
    var qs = S.test.questions, n = qs.length; i = Math.max(0, Math.min(i || 0, n - 1));
    RV = { mode: "review", idx: i };
    var q = qs[i], stageInner = el("div.stage-inner"), last = i === n - 1;
    var tag = el("span.rv-tag", UI.icon("eye"), el("span.rv-tag-t", "Xem lại bài"));
    var top = auxTop(tag, i, function (x) { return S.answers[x.id] !== undefined; }, function (k) { showReview(k); });
    var prev = el("button.btn.back#rv-prev", { type: "button", disabled: i === 0, "aria-label": "Câu trước", on: { click: function () { showReview(i - 1); } } }, UI.icon("back"));
    var count = el("span.rv-count", (i + 1) + " / " + n);
    var nxt = last ? el("button.btn.primary.big.rv-next.rv-fin#rv-next", { type: "button", on: { click: closeAux } }, "Xem xong ", UI.icon("check"))
      : el("button.btn.primary.big.rv-next#rv-next", { type: "button", "aria-label": "Câu sau", on: { click: function () { showReview(i + 1); } } }, "Câu sau ", UI.icon("next"));
    var quit = el("button.btn.ghost.to-end.rv-quit#rv-quit", { type: "button", "aria-label": "Thoát xem lại", on: { click: closeAux } }, UI.icon("close"), el("span.to-end-t", "Thoát"));
    var foot = el("footer.footbar.rv-foot", prev, quit, el("div.foot-right", count, nxt));
    screen("s-test in-test s-review", el("div.test-screen", top, el("main.stage", stageInner), foot));
    var answer = S.answers[q.id];
    var inst = (window.Canh && Canh.mount(q, stageInner, answer, { keyboard: false })) || QTypes.mount(q, stageInner, answer, { readOnly: true, keyboard: false });
    S.inst = inst;
    if (answer === undefined) stageInner.classList.add("rv-blank");
    addSpeak(stageInner, q); setTimeout(function () { if (S.inst === inst) addSpeak(stageInner, q); }, 400);
    lockView(stageInner);
    auxLive();
  }

  function showReplay(i) {
    if (!S.test || !RV || RV.mode !== "replay") RV = { mode: "replay", idx: 0, answers: {} };
    var qs = S.test.questions, n = qs.length; i = Math.max(0, Math.min(i || 0, n - 1));
    RV.idx = i;
    var q = qs[i], stageInner = el("div.stage-inner");
    var xong = el("button.btn.primary.big.xong", { type: "button" }, "Xong ", UI.icon("check"));
    var later = el("button.btn.ghost.later", { type: "button", on: { click: function () { after(); } } }, "Để sau ", UI.icon("next"));
    var back = el("button.btn.back", { type: "button", disabled: i === 0, "aria-label": "Câu trước", on: { click: function () { showReplay(i - 1); } } }, UI.icon("back"));
    var stop = el("button.btn.ghost.to-end.rp-stop#rp-stop", { type: "button", "aria-label": "Dừng chơi", on: { click: closeAux } }, UI.icon("close"), el("span.to-end-t", "Dừng"));
    var tag = el("span.rv-tag.rp-tag", UI.icon("play"), el("span.rv-tag-t", "Chơi lại – không tính điểm"));
    var top = auxTop(tag, i, function (x) { return RV.answers[x.id] !== undefined; }, function (k) { showReplay(k); });
    var foot = el("footer.footbar.rp-foot", back, stop, el("div.foot-right", later, xong));
    screen("s-test in-test s-replay", el("div.test-screen", top, el("main.stage", stageInner), foot));
    var inst = (window.Canh && Canh.mount(q, stageInner, RV.answers[q.id], { onChange: refresh })) || QTypes.mount(q, stageInner, RV.answers[q.id], { onChange: refresh });
    S.inst = inst;
    function refresh() { addSpeak(stageInner, q); var okv = inst.isComplete(); xong.disabled = !okv; later.classList.toggle("hidden", okv); }
    refresh();
    if (q.audio) setTimeout(function () { if (S.inst === inst && RV) Voice.play(q, false); }, 300);
    function after() { if (!RV || S.inst !== inst) return; if (i < n - 1) showReplay(i + 1); else closeAux(); }
    xong.addEventListener("click", function () {
      if (!inst.isComplete() || xong.classList.contains("sent") || !RV) return;
      RV.answers[q.id] = inst.getValue();   // chỉ trong trang: không saveLocal, không send, không chấm
      xong.classList.add("sent"); snd("done"); Voice.stop();
      var scr = app.querySelector(".test-screen");
      if (!window.Canh || !scr) return after();
      Canh.reward(scr, inst.view || stageInner.querySelector(".qview"), xong, function () { if (scr.isConnected) after(); });
    });
    auxLive();
  }
  var MG_ICON = {
    pairs: '<svg viewBox="0 0 24 24"><path d="M8 3.2l1.6 3.4 3.7.4-2.8 2.5.8 3.6L8 11.3l-3.3 1.8.8-3.6L2.7 7l3.7-.4z" fill="currentColor"/><path d="M16 10.2l1.6 3.4 3.7.4-2.8 2.5.8 3.6-3.3-1.8-3.3 1.8.8-3.6-2.8-2.5 3.7-.4z" fill="currentColor"/></svg>',
    seq: '<svg viewBox="0 0 24 24"><circle cx="4" cy="15" r="2.6" fill="currentColor"/><circle cx="11" cy="15" r="2.6" fill="currentColor"/><circle cx="18" cy="15" r="2.6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2.4 1.8"/><path d="M11 3.5c2 1.6 2.8 3.6 2.8 6l-1.2 1.6h-3.2l-1.2-1.6c0-2.4.8-4.4 2.8-6z" fill="currentColor"/></svg>'
  };
  var MiniGame = (function () {
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var COLORS = ["var(--c-yel)", "var(--c-green)", "var(--c-cyan)", "var(--c-coral)"];

    /* Ghép đôi bằng 10 */
    function pairs(host) {
      var TARGET = 10, N = 8, alive = true, sel = null, busy = false, timers = [];
      var wrap = h("div", "mg mg-pairs");
      wrap.appendChild(h("p", "mg-tip", "Chạm 2 ngôi sao cộng lại bằng " + TARGET));
      var grid = h("div", "mg-grid"); wrap.appendChild(grid);
      host.appendChild(wrap);
      var vals = [];
      for (var k = 0; k < N / 2; k++) { var a = rnd(1, TARGET - 1); vals.push(a, TARGET - a); }
      shuffle(vals).forEach(function (v, i) {
        var b = h("button", "mg-star"); b.type = "button"; b.setAttribute("aria-label", "Ngôi sao " + v);
        b.innerHTML = ICO.star; b.appendChild(h("span", "mg-num", String(v)));
        b.style.setProperty("--c", COLORS[i % COLORS.length]); b.style.setProperty("--d", (Math.random() * 3).toFixed(2) + "s");
        b.dataset.v = v;
        b.addEventListener("click", function () { pick(b); });
        grid.appendChild(b);
      });
      function later(f, ms) { timers.push(setTimeout(function () { if (alive) f(); }, ms)); }
      function pick(b) {
        if (!alive || busy) return;
        if (!sel) { sel = b; b.classList.add("on"); snd("tap"); return; }
        if (sel === b) { b.classList.remove("on"); sel = null; return; }
        var a = sel, sum = +a.dataset.v + +b.dataset.v; sel = null;
        if (sum === TARGET) {
          busy = true; b.classList.add("on"); snd("done");
          var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
          var mx = (ra.left + rb.left) / 2 + ra.width / 2 - wr.left, my = (ra.top + rb.top) / 2 + ra.height / 2 - wr.top;
          [a, b].forEach(function (c) { var r = c.getBoundingClientRect(); c.style.setProperty("--tx", (mx - (r.left - wr.left + r.width / 2)) + "px"); c.style.setProperty("--ty", (my - (r.top - wr.top + r.height / 2)) + "px"); c.classList.add("merge"); });
          var burst = h("div", "mg-burst", a.dataset.v + " + " + b.dataset.v + " = " + TARGET); burst.style.left = mx + "px"; burst.style.top = my + "px"; wrap.appendChild(burst);
          later(function () {
            burst.remove();
            var x = rnd(1, TARGET - 1), nv = shuffle([x, TARGET - x]);    // 2 sao thành 1 cặp mới → luôn còn cặp để ghép
            [a, b].forEach(function (c, k) { c.classList.remove("merge", "on"); c.dataset.v = nv[k]; c.setAttribute("aria-label", "Ngôi sao " + nv[k]); c.querySelector(".mg-num").textContent = nv[k]; c.classList.add("pop-in"); });
            later(function () { a.classList.remove("pop-in"); b.classList.remove("pop-in"); }, 500);
            shuffle([].slice.call(grid.children)).forEach(function (c) { grid.appendChild(c); });   // xáo chỗ để cặp mới không đứng cạnh nhau
            busy = false;
          }, 900);
        } else {
          b.classList.add("on"); snd("tap");
          [a, b].forEach(function (c) { c.classList.add("nope"); });
          later(function () { [a, b].forEach(function (c) { c.classList.remove("nope", "on"); }); }, 520);
        }
      }
      return { stop: function () { alive = false; timers.forEach(clearTimeout); wrap.remove(); } };
    }

    /* Tàu theo dãy số */
    var RULES = [1, 2, 5, 10, 3, 4, -1, -2, -10];
    function seq(host) {
      var alive = true, busy = false, timers = [], planets = [], ans = null;
      var wrap = h("div", "mg mg-seq");
      wrap.appendChild(h("p", "mg-tip", "Chạm số tiếp theo"));
      var track = h("div", "mg-track"), ship = h("div", "mg-ship"), pickRow = h("div", "mg-pick");
      ship.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4c9 8 13 19 13 31l-6 9H25l-6-9C19 23 23 12 32 4z" fill="var(--c-white)"/><circle cx="32" cy="26" r="6" fill="var(--c-cyan)" stroke="var(--c-night)" stroke-width="3"/><path d="M19 35l-9 11 11 1zM45 35l9 11-11 1z" fill="var(--c-coral)"/><path d="M26 46h12l-6 13z" fill="var(--c-yel)" class="flame"/></svg>';
      wrap.appendChild(track); wrap.appendChild(pickRow); track.appendChild(ship);
      host.appendChild(wrap);
      function round() {
        if (!alive) return;
        busy = false;
        var step = RULES[rnd(0, RULES.length - 1)], start;
        if (step > 0) start = step >= 10 ? rnd(0, 4) * 10 : rnd(1, 20);
        else start = step <= -10 ? rnd(5, 9) * 10 : rnd(Math.abs(step) * 4 + 1, 30);      // dãy lùi: số cuối vẫn ≥ 0
        var nums = [0, 1, 2, 3, 4].map(function (i) { return start + i * step; });
        ans = nums[4];
        [].slice.call(track.querySelectorAll(".mg-planet")).forEach(function (p) { p.remove(); });
        planets = nums.map(function (n, i) {
          var p = h("div", "mg-planet" + (i === 4 ? " q" : ""), i === 4 ? "?" : String(n));
          p.style.setProperty("--c", COLORS[i % COLORS.length]); p.style.setProperty("--i", i);
          track.appendChild(p); return p;
        });
        placeShip(3, false);
        var opts = [ans];
        [ans + step, ans - 1, ans + 1, ans - step * 2, ans + 2, nums[3]].forEach(function (c) { if (opts.length < 3 && c >= 0 && opts.indexOf(c) < 0) opts.push(c); });
        while (opts.length < 3) { var z = ans + rnd(-5, 5); if (z >= 0 && opts.indexOf(z) < 0) opts.push(z); }
        UI.clear(pickRow);
        shuffle(opts).forEach(function (v, i) {
          var b = h("button", "mg-opt", String(v)); b.type = "button"; b.style.setProperty("--c", COLORS[(i + 1) % COLORS.length]);
          b.addEventListener("click", function () { choose(b, v); }); pickRow.appendChild(b);
        });
      }
      function placeShip(i, anim) {
        var p = planets[i]; if (!p) return;
        ship.classList.toggle("fly", !!anim);
        ship.style.left = (p.offsetLeft + p.offsetWidth / 2) + "px";
        ship.style.top = (p.offsetTop - 6) + "px";
      }
      function choose(b, v) {
        if (!alive || busy || b.classList.contains("dim")) return;
        if (v === ans) {
          busy = true; snd("done"); b.classList.add("right");
          var q = planets[4]; q.textContent = String(ans); q.classList.remove("q"); q.classList.add("lit");
          placeShip(4, true);
          timers.push(setTimeout(round, 1500));
        } else { snd("tap"); b.classList.add("nope", "dim"); timers.push(setTimeout(function () { b.classList.remove("nope"); }, 500)); }
      }
      round();
      var ro = window.ResizeObserver ? new ResizeObserver(function () { if (!busy) placeShip(3, false); }) : null; if (ro) ro.observe(track);
      return { stop: function () { alive = false; timers.forEach(clearTimeout); if (ro) ro.disconnect(); wrap.remove(); } };
    }
    return { pairs: pairs, seq: seq };
  })();

  /* ---------- C9 · kết thúc: SAO THEO SỐ CÂU ĐÚNG + lời khen theo sao + thời gian (🎨 #36, D50b + D51) ----------
     Số câu đúng chỉ dùng để chọn 1/2/3 sao – KHÔNG hiện con số, không câu nào đúng/sai. Máy chủ trả praise.nCorrect (finish / getSession, hợp đồng 4.2).
     Chưa có số (đang chờ máy chủ) → sao mờ chờ một chút; mất mạng / máy chủ cũ / Làm thử (không có đáp án) → sao theo nỗ lực như cũ. */
  function localPraise() {
    var qs = S.test ? S.test.questions : [], nq = qs.length, na = 0;
    qs.forEach(function (q) { var v = S.answers[q.id]; if (v != null && v !== "" && !(Array.isArray(v) && !v.length)) na++; });
    var f = nq ? na / nq : 0, effort = na >= nq && nq ? "all" : f >= 0.7 ? "most" : f >= 0.3 ? "some" : "few";
    var from = (rieng() && S.timing && S.timing.startedAt) || S.startsAt || (S.timing && S.timing.startedAt) || serverNow(), to = S.submittedAt || S.endedAt || serverNow();
    return { stars: effort === "all" || effort === "most" ? 3 : effort === "some" ? 2 : 1, effort: effort, nAnswered: na, nQuestions: nq,
      timeUsedMs: Math.max(0, Math.min(to - from, S.endsAt && from ? S.endsAt - from : Infinity)) };
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  var praiseTimer = null, praiseSung = false;
  function praiseStars(p) {   // → {stars, final}
    var nq = (p && p.nQuestions) || (S.test ? S.test.questions.length : 0);
    var byCorrect = p ? starsFor(p.nCorrect, nq) : null;
    if (byCorrect) return { stars: byCorrect, final: true };
    var waiting = !PREVIEW && S.token && !S.praiseGaveUp && !(p && S.praise);   // máy chủ đã trả praise mà không có nCorrect = máy chủ cũ → khỏi chờ
    if (waiting) return { stars: 0, final: false };
    return { stars: Math.max(1, Math.min(3, (p && p.stars) || localPraise().stars)), final: true };
  }
  function paintPraise() {
    var card = $(".praise-card"); if (!card) return;
    var p = S.praise || localPraise(), r = praiseStars(S.praise), name = S.user ? S.user.name : "";
    var stars = card.querySelector(".praise-stars");
    UI.clear(stars);
    for (var i = 0; i < 3; i++) stars.appendChild(UI.svg(ICO.star, "pstar" + (i < r.stars ? " on" : "")));
    card.classList.toggle("pending", !r.final);
    var lp = card.querySelector(".praise-line"); UI.clear(lp);
    if (r.final) {
      var set = PRAISE[r.stars] || PRAISE[1];
      card.querySelector("h1").textContent = set.title;
      set.lines[hash(KEY + "|" + name) % set.lines.length].split("{t}").forEach(function (part, k) { if (k) lp.appendChild(el("b", name)); lp.appendChild(document.createTextNode(part)); });
      if (praiseTimer) { clearTimeout(praiseTimer); praiseTimer = null; }
      if (!praiseSung) { praiseSung = true; snd("praise", r.stars); }
    } else card.querySelector("h1").textContent = "";
    var mins = Math.max(1, Math.round((p.timeUsedMs || 0) / 60000));
    card.querySelector(".time-num").textContent = "Làm trong " + mins + " phút";
    card.dataset.stars = r.final ? r.stars : "";
  }
  function showEnd(again) {   // again = quay lại từ Xem lại bài (#83) – không hát lời khen lần nữa
    S.ended = S.ended || S.phase === "ended";
    RV = null;
    var ring = UI.ring("static"); ring._set(0.72);
    screen("s-done", el("div.center-screen.s-done-c", land(),
      el("div.wait-card.praise-card", el("div.praise-stars"), el("h1"), el("p.praise-line"), el("span.time-chip", ring, el("span.time-num")),
        PREVIEW ? null : el("div.end-actions", HOME ? againBtns(false) : null, homeBtn()))));   // #83: bài về nhà – thêm "Xem lại bài"
    if (again !== true) praiseSung = false;
    if (praiseTimer) clearTimeout(praiseTimer);
    praiseTimer = setTimeout(function () { praiseTimer = null; if (!S.praise || starsFor(S.praise.nCorrect, S.praise.nQuestions || 1) == null) { S.praiseGaveUp = true; paintPraise(); } }, 9000);
    paintPraise();
    function ask(again) {
      if (!S.token || (S.praise && S.praise.nCorrect != null)) return;
      UI.call("getSession", S.token).then(function (s) {
        if (s && s.progress && s.progress.praise) { S.praise = s.progress.praise; paintPraise(); }
        else if (again) setTimeout(function () { if ($(".praise-card")) ask(false); }, 3000);   // finish còn đang gửi → hỏi lại 1 lần
      }, function () {});
    }
    if (!PREVIEW && (!S.praise || S.praise.nCorrect == null)) ask(true);
    if (S.token && pendingN() && Store.flush) Store.flush();
    if (!PREVIEW && S.token) { if (again !== true) MO_HOI.den = Date.now() + 20 * 60e3; stopPoll(); pollTimer = setInterval(hoiMoLai, MO_HOI.ms); }   // #166
    if (UI.fullscreen.is()) setTimeout(function () { if (document.body.classList.contains("s-done")) UI.fullscreen.exit(); }, 2500);
  }

  /* ---------- LÀM THỬ (thầy cô) ---------- */
  /* Đề: Store.getTest bằng phiên thầy cô đang đăng nhập trên máy này (bản 4: Store.savedLogin(); bản 3: localStorage "apptest.gv") – chỉ ĐỌC.
     Bản mock (thử trên máy) không có phiên thì lấy đề mẫu sẵn trong trang. Đáp án bỏ ngay (màn con không cần). */
  function loadPreviewTest(id) {
    var real = window.Store, gv = null;
    try { var v4 = real && real.savedLogin && real.savedLogin(); gv = v4 && v4.home === "staff" ? v4 : JSON.parse(window.localStorage.getItem("apptest.gv") || "null"); } catch (e) {}   // #28: phiên chung bản 4, hoặc phiên cô bản 3
    function local() {
      var list = (window.MOCK_EXTRA_TESTS || []).map(function (x) { return x.test; }).concat(window.SAMPLE_TEST ? [window.SAMPLE_TEST] : []);
      var t = list.filter(function (x) { return x && x.id === id; })[0];
      return t ? Promise.resolve(JSON.parse(JSON.stringify(t))) : Promise.reject({ code: "BAD_TEST" });
    }
    if (real && real.getTest && gv && gv.token) return UI.call("getTest", gv.token, id).then(function (t) { return t; }, function (e) { return local().catch(function () { throw e; }); });
    return local();
  }
  function previewStore(test) {
    var startsAt = null, endsAt = null, endedAt = null, mins = Math.max(1, +test.minutes || 40);
    function P(v) { return Promise.resolve(v); }
    function room() {
      if (endsAt && !endedAt && Date.now() >= endsAt) endedAt = endsAt;
      return { now: Date.now(), status: endedAt ? "ended" : startsAt ? "running" : "waiting", startsAt: startsAt, startedAt: startsAt, endsAt: endsAt, endedAt: endedAt, minutes: mins };
    }
    var ok = function () { return P({ ok: true }); };
    return {
      preview: true,
      serverNow: function () { return Date.now(); }, pending: function () { return 0; }, flush: function () {}, deviceId: function () { return "preview"; },
      getSession: function () { return P({ test: test, user: S.user, room: room(), progress: {}, now: Date.now() }); },
      poll: function () { return P(Object.assign(room(), { submitted: false })); },
      saveAnswer: ok, saveAnswers: ok, finish: ok, reportEvent: ok, warmUp: ok,
      startMine: function () { return P(room()); },
      _start: function () { startsAt = Date.now() + 2990; endsAt = startsAt + mins * 60000; return room(); }
    };
  }
  function bootPreview() {
    document.title = "Làm thử · " + APP_NAME; document.documentElement.classList.add("is-preview");
    app.parentNode.insertBefore(el("div.preview-banner", { role: "status" }, UI.icon("play"), "Làm thử"), app.nextSibling);
    showLoading();
    loadPreviewTest(PREVIEW).then(function (t) {
      delete t.answerKeys;
      var PS = previewStore(t);
      window.Store = PS;
      S.token = "preview"; S.test = quietTest(t); S.user = { id: "preview", name: "Bạn" }; S.answers = {}; S.times = {}; S.idx = 0; S.maxIdx = 0;
      var go = el("button.btn.primary.big.start-btn#preview-start", { type: "button" }, UI.icon("play"), "Bắt đầu");
      go.addEventListener("click", function () {
        go.disabled = true;
        if (UI.fullscreen.can()) UI.fullscreen.enter();
        setTiming(PS._start()); showCount();
      });
      screen("s-wait s-home s-preview", el("div.center-screen", hills(), el("div.wait-card", el("div.orbit-wait", UI.mascot("happy", "bob"), el("span.moon")),
        el("p.me", kidTitle(t.title)), go)));
    }, function () { showMsg("nopreview"); });
  }

  /* ---------- khởi động ---------- */
  function start() {
    var a = acc();
    if (!a) return showLogin();
    if (a.home === "staff") return goStaff();
    var cur = null; try { cur = JSON.parse(SS.getItem(CUR) || "null"); } catch (e) {}
    if (cur && cur.key) { KEY = cur.key; HOME = !!cur.home; }
    var saved = KEY ? readSession() : null;
    if (saved && saved.token && saved.user && saved.user.id === a.user.id) { S.token = saved.token; S.user = saved.user; return enter(); }   // tải lại trang giữa bài
    KEY = ""; HOME = false;
    showHub();
  }
  function boot() {
    if (window.Sky && !SKY) { var sh = el("div#sky"); document.body.insertBefore(sh, app); SKY = Sky.mount(sh, "full"); }
    sndCorner(); snd("music", true);     // nhạc nền nhỏ – chỉ bắt đầu sau cú chạm đầu tiên (luật trình duyệt)
    if (PREVIEW) return bootPreview();
    if (!window.Store) { app.textContent = "Chưa nạp được chỗ lưu (Store)."; return; }
    if (inApp() && SS.getItem("apptest.inapp.ok") !== "1") return showInApp();
    start();
  }
  window.addEventListener("beforeunload", function (e) {
    if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = Date.now(); } if (S.token) saveLocal();
    if (dangLam() && !ROI.ok) { e.preventDefault(); e.returnValue = ""; return ""; }   /* #180: bài chưa nộp → trình duyệt hỏi lại trước khi đóng / tải lại trang */
  });
  /* #180 (RA-HOC-SINH-179 #2 KẸT): vuốt ngang trên màn cảm ứng (Chrome Android / Chromebook: vuốt trái → phải = Lùi trang) hay nút Lùi
     làm con rời bài. Vào màn làm bài → đẩy thêm MỘT bậc lịch sử (cùng địa chỉ); Lùi → bắt popstate, đẩy lại bậc đó (con vẫn ở trang)
     và hỏi "Con muốn rời bài?" – nút chính "Ở lại làm bài"; "Rời bài" mới lùi thật. Bài đã nộp / hết giờ / chưa vào bài → Lùi như thường.
     Cùng với touch-action: pan-y của khung chơi + overscroll-behavior-x: none (student.css, base.css). */
  var ROI = { bac: false, ok: false };
  function dangLam() { var c = document.body.classList; return c.contains("in-test") && !S.ended && !S.finished; }
  function giuBac() { if (ROI.bac || !dangLam()) return; try { history.pushState({ at180: 1 }, "", location.href); ROI.bac = true; } catch (e) {} }
  function hoiRoi() {
    if (document.querySelector(".roi-ask")) return;
    var o = el("div.roi-ask", { role: "dialog", "aria-modal": "true", "aria-label": "Rời bài?" });
    function dong() { o.remove(); }
    o.appendChild(el("div.wait-card.roi-card", UI.mascot("happy", "bob"), el("h1", "Con muốn rời bài?"), el("p.check-sub", "Bài chưa nộp. Con ở lại làm tiếp nhé!"),
      el("div.row-btns",
        el("button.btn.review.roi-di", { type: "button", on: { click: function () { dong(); ROI.ok = true; ROI.bac = false; history.back(); } } }, "Rời bài"),
        el("button.btn.primary.big.roi-o", { type: "button", on: { click: dong } }, UI.icon("play"), "Ở lại làm bài"))));
    document.body.appendChild(o);
    var f = o.querySelector(".roi-o"); if (f && f.focus) f.focus();
  }
  window.addEventListener("popstate", function () {
    if (!ROI.bac) return;
    ROI.bac = false;
    if (dangLam()) { giuBac(); hoiRoi(); }
    else { ROI.ok = true; history.back(); }   // đã nộp / hết giờ: bậc thêm không giữ ai lại – lùi tiếp như con muốn
  });
  if (window.MutationObserver) new MutationObserver(function () { if (dangLam()) giuBac(); else { var a = document.querySelector(".roi-ask"); if (a) a.remove(); } }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.StudentApp = { state: S, serverNow: serverNow };   // để kiểm thử đọc trạng thái
  boot();
})();
