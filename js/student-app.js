/* Trạm Kiểm Tra Không Gian – màn học sinh · LUỒNG BẢN 4 (🎨 #28, D45; hợp đồng app/API-CONTRACT.md bản 4). Trước: bản 2 (🎨 #15, D39, D41).
   Chỉ nói chuyện với window.Store. Clean kiểu Apple: không dòng giải thích; gọi "bạn".
   Luồng: [nhắc mở trình duyệt nếu trong Zalo/Messenger] → ĐĂNG NHẬP (một trang chung; máy nhớ 30 ngày; thầy cô → teacher.html)
     → TRANG CỦA BẠN: ô "Nhập mã phòng" 6 chữ số (gõ đủ 6 số = vào, chạm số cuối bật toàn màn hình) + danh sách "Bài về nhà"
     → C4 phòng chờ (không trò) → C5 3-2-1 theo giờ máy chủ → C6 làm bài → C7 về đích + Nộp → C8 đã nộp + bong bóng → C9 lời khen → "Trang của bạn".
   Bài về nhà: chạm bài → nút Bắt đầu (startMine, đồng hồ riêng) → làm bài → Nộp → C9 ngay.
   Tình huống: vào muộn (vào thẳng bài, chung giờ kết thúc) · cùng tài khoản vào ở máy khác (KICKED → "Tài khoản này vừa vào phòng trên máy khác")
     · tải lại trang / mở lại trên cùng máy giữa bài → vào lại thẳng · lỡ thoát toàn màn hình ("Tiếp tục làm bài") · mất mạng (dải cam, store tự gửi lại)
     · Kết thúc = hết buổi (về C9 ngay; câu đã bấm Xong trước giờ kết thúc vẫn tính) · mã sai / lớp khác / phòng đã đóng → báo ngay dưới ô mã.
   Làm thử của thầy cô: student.html?preview=<testId> (#23). */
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
  function memStorage() { var m = {}; return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
  var LS = PREVIEW ? memStorage() : window.localStorage, SS = PREVIEW ? memStorage() : window.sessionStorage;
  var S = { token: null, user: null, test: null, answers: {}, times: {}, idx: 0, maxIdx: 0, inst: null, phase: null, startsAt: null, endsAt: null,
    endedAt: null, timing: null, skew: 0, finished: false, ended: false, praise: null, late: false, joinedAt: null, submittedAt: null, fsAsked: false };
  var pollTimer = null, tickTimer = null, cdTimer = null, game = null, qShownAt = null, curQid = null, warmTimer = null;

  /* ---------- lời khen (giọng Hành Trình Vũ Trụ; theo nỗ lực, không số câu đúng – D11). {t} = tên, {n} = số trạm đã làm ---------- */
  var PRAISE = {
    all: { title: "Tuyệt vời!", lines: ["Phi hành gia {t} đã bay qua đủ {n} trạm!", "Tàu của {t} đã cập bến đích.", "{t} đi hết hành trình rồi. Cả dải ngân hà vỗ tay!",
      "Không bỏ sót trạm nào – {t} thật kiên trì!", "{t} đã thắp sáng mọi hành tinh trên đường bay!", "Hành trình trọn vẹn! {t} là phi hành gia dũng cảm."] },
    most: { title: "Giỏi lắm!", lines: ["{t} đã bay qua {n} trạm – chặng bay thật dài!", "Tàu của {t} đã gần chạm đích.", "{t} chăm chỉ như một phi hành gia thật.",
      "Bao nhiêu hành tinh đã sáng lên nhờ {t}!", "{t} giữ vững tay lái suốt chặng bay!"] },
    some: { title: "Cố gắng lắm!", lines: ["{t} đã bay qua {n} trạm. Chặng sau sẽ còn xa hơn!", "Mỗi trạm {t} ghé là một ngôi sao mới!", "{t} đã cố gắng – tàu vẫn đang tăng tốc!", "Bước đầu vững vàng, {t} ơi!"] },
    few: { title: "Cất cánh rồi!", lines: ["{t} đã cất cánh – đó là bước khó nhất!", "Chuyến bay nào cũng bắt đầu từ một trạm. Cố lên {t}!", "Tàu của {t} đã rời bệ phóng. Lần sau bay xa hơn nhé!",
      "{t} dũng cảm thử sức!", "Hành trình mới chỉ bắt đầu, {t} ơi!"] }
  };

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
  function saveLocal() { if (!S.user) return; LS.setItem(pKey(), JSON.stringify({ answers: S.answers, times: S.times, idx: S.idx, maxIdx: S.maxIdx, finished: S.finished, submittedAt: S.submittedAt })); }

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
  /* ---------- #23 (D44b) ÂM THANH: js/sound.js (tự soạn, Web Audio). Chỉ kêu sau cú chạm đầu; nút tắt tiếng góc trên phải, máy nhớ. ---------- */
  var SND = window.Sound || null;
  function snd(name, a) { try { if (SND) SND[name](a); } catch (e) {} }
  function sndCorner() {      // nút góc trên phải cho mọi màn (màn làm bài dùng nút trong thanh trên – CSS ẩn nút này)
    if (!SND || document.querySelector(".snd-fixed")) return;
    document.body.appendChild(el("div.snd-fixed", SND.button()));
  }
  // tiếng chạm nhỏ cho mọi nút/thẻ bấm được (trừ Xong – có tiếng riêng – và chính nút tắt tiếng)
  document.addEventListener("pointerdown", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("button, [role=button], .bubble") : null;
    if (!t || t.disabled || t.closest(".snd-btn") || t.classList.contains("xong")) return;
    snd("tap");
  }, { capture: true, passive: true });
  function hills() {
    return UI.svg('<svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path class="h-body" d="M0 120 Q720 0 1440 120 V220 H0Z"/><path class="h-rim" d="M0 120 Q720 0 1440 120"/><ellipse class="h-crater" cx="420" cy="150" rx="70" ry="14"/><ellipse class="h-crater" cx="1040" cy="165" rx="44" ry="10"/><ellipse class="h-crater" cx="820" cy="120" rx="26" ry="6"/></svg>', "hills");
  }
  function land() {
    return UI.svg('<svg viewBox="0 0 1024 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><ellipse class="l-body" cx="512" cy="430" rx="760" ry="300"/><ellipse class="l-rim" cx="512" cy="430" rx="760" ry="300"/>' +
      '<ellipse class="l-crater" cx="300" cy="200" rx="46" ry="12"/><ellipse class="l-crater" cx="760" cy="215" rx="30" ry="8"/><ellipse class="l-crater" cx="610" cy="180" rx="18" ry="5"/>' +
      '<path class="l-pole" d="M548 150 V60"/><path class="l-flag" d="M550 62 h46 l-10 13 l10 13 h-46z"/><g transform="translate(450 70)">' +
      (!PREVIEW && hasAv(myAv()) ? avSvg(myAv(), S.user && S.user.name) : UI.mascotSVG("happy")).replace("<svg ", '<svg width="96" height="96" ') + "</g></svg>", "land");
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
    planet: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10.5" fill="var(--c-cyan)"/><path d="M13 16.5c3-2 9-2.6 14.5.6" stroke="var(--c-night)" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/><ellipse cx="20" cy="21" rx="18" ry="5.4" fill="none" stroke="var(--c-yel)" stroke-width="2.6" transform="rotate(-16 20 21)"/></svg>'
  };
  function netBadge(bad) { var b = $("#net"); if (b) b.classList.toggle("hidden", !bad); }
  function pendingN() { try { return Store.pending ? Store.pending() : 0; } catch (e) { return 0; } }
  window.addEventListener("apptest-queue", function (e) { var n = e && e.detail && e.detail.pending; if (n === 0) netBadge(false); });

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
        el("h1", "Mở bằng trình duyệt nhé"),
        el("div.inapp-steps", UI.svg(ICO.dots, "inapp-dots"), UI.svg('<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', "inapp-then"),
          el("span.inapp-menu", UI.svg(ICO.globe, "ico"), "Mở bằng trình duyệt")),
        el("button.btn.yellow.big#copy-link", { type: "button", on: { click: copyLink } }, UI.svg(ICO.copy, "ico"), "Sao chép link"),
        el("button.text-btn#stay-here", { type: "button", on: { click: function () { SS.setItem("apptest.inapp.ok", "1"); start(); } } }, "Vẫn làm ở đây"))));
  }

  /* ---------- màn báo ngắn (link sai, phòng đóng, mất mạng, bị chiếm tên) ---------- */
  function showMsg(kind, retry) {
    var T = {
      closed: ["Phòng đã đóng", "happy"],
      net: ["Mạng đang chập chờn", "wait"],
      kicked: ["Tài khoản này vừa vào phòng trên máy khác", "wow"],
      nopreview: ["Chưa mở được đề – đăng nhập trang thầy cô rồi bấm Làm thử lại nhé", "wait"]
    }[kind] || ["Có lỗi nhỏ", "wait"];
    var btn = null;
    if (kind === "net") btn = el("button.btn.yellow.big#retry", { type: "button", on: { click: retry } }, "Thử lại");
    if ((kind === "kicked" || kind === "closed") && !PREVIEW) btn = homeBtn();
    screen("s-msg s-" + kind, el("div.center-screen", hills(), el("div.wait-card.calm-card", UI.mascot(T[1], "bob big"), el("h1", T[0]), btn)));
  }
  function onKicked() { dropSession(); forgetLast(); S.finished = false; S.ended = false; showMsg("kicked"); }
  /* Lỗi chung cho mọi lượt gọi sau khi vào: true = đã xử lý (màn đã đổi). */
  function handleErr(e, retry) {
    var c = UI.errCode(e);
    if (c === "KICKED") { onKicked(); return true; }
    if (c === "BAD_TOKEN") { dropSession(); forgetLast(); showHub(); return true; }
    if (c === "ROOM_CLOSED" && !S.token) { showMsg("closed"); return true; }
    if (retry && (c === "NETWORK" || c === "TIMEOUT" || c === "BUSY" || c === "ERROR")) { showMsg("net", retry); return true; }
    return false;
  }

  function showLoading() { screen("s-loading", el("div.center-screen", el("div.joining", el("span.spin"), "…"))); }

  /* ---------- #28 (D45) · ĐĂNG NHẬP chung (mọi vai trò) – máy nhớ (Store.savedLogin, "apptest.login.v4") ---------- */
  function acc() { try { return Store.savedLogin ? Store.savedLogin() : null; } catch (e) { return null; } }
  function goStaff() {   // giữ các tham số chạy thử (store / fast / may), bỏ phần còn lại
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
    var go = el("button.btn.primary.big#lg-go", { type: "submit" }, "Vào ", UI.icon("next"));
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
        errP.textContent = c === "NETWORK" || c === "TIMEOUT" ? "Mạng chậm – thử lại nhé." : UI.errText(er); errP.classList.remove("hidden");
        form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
        if (c === "WRONG_PASSWORD") { pass.value = ""; pass.focus(); } else if (c === "USER_NOT_FOUND") user.select();
      });
    });
    screen("s-login", el("div.center-screen", hills(), form));
    if (!(window.matchMedia && matchMedia("(pointer: coarse)").matches)) setTimeout(function () { if (user.isConnected) (prefill ? pass : user).focus(); }, 60);
  }

  /* ---------- #28 (D45) · TRANG CỦA BẠN: "Nhập mã phòng" (6 chữ số) + "Bài về nhà" ---------- */
  function lastRoom() { try { return JSON.parse(LS.getItem(LAST) || "null"); } catch (e) { return null; } }
  function forgetLast() { try { LS.removeItem(LAST); } catch (e) {} }
  function resetRoom() {
    S.token = null; S.test = null; S.answers = {}; S.times = {}; S.idx = 0; S.maxIdx = 0; S.phase = null; S.startsAt = null; S.endsAt = null; S.endedAt = null;
    S.timing = null; S.finished = false; S.ended = false; S.praise = null; S.late = false; S.submittedAt = null; S.fsAsked = false; S.crew = null; KEY = ""; HOME = false;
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
  function hwDate(t) { var d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1); }
  function paintHub(a, h) {
    var digits = "", busy = false;
    if (h.user && h.user.avatar) S.user.avatar = h.user.avatar;   // 4.1: máy chủ bốc icon lần đầu → myHome trả về
    var boxes = el("div.code-boxes#code-boxes", { "aria-live": "polite" });
    for (var i = 0; i < 6; i++) boxes.appendChild(el("span.code-box"));
    var errP = el("p.err-line.hidden#code-err", { role: "alert" });
    var codeSec = el("section.hub-code",
      h.openRoomHint ? el("span.room-hint", el("i"), "Phòng của lớp đang mở") : null,
      el("h1", "Nhập mã phòng"), boxes, errP, UI.keypad(onKey));
    function paint() {
      Array.prototype.forEach.call(boxes.children, function (b, i) { b.textContent = digits[i] || ""; b.classList.toggle("on", i === digits.length && !busy); b.classList.toggle("full", i < digits.length); });
      boxes.classList.toggle("busy", busy);
    }
    function onKey(k) {
      if (busy) return;
      if (k === "del") digits = digits.slice(0, -1);
      else if (/^\d$/.test(k) && digits.length < 6) digits += k;
      else return;
      errP.classList.add("hidden"); paint();
      if (digits.length === 6) { busy = true; paint(); joinCode(digits, fail); }
    }
    function fail(e) {
      busy = false; digits = "";
      var c = UI.errCode(e);
      errP.textContent = c === "NETWORK" || c === "TIMEOUT" ? "Mạng chậm – gõ lại nhé." : UI.errText(e); errP.classList.remove("hidden");
      boxes.classList.remove("shake"); void boxes.offsetWidth; boxes.classList.add("shake");
      paint();
    }
    paint();
    var list = el("div.hw-list#hw-list");
    (h.homework || []).forEach(function (w) {
      var can = w.state === "new" || w.state === "doing";
      var tag = { "new": ["Làm", "go"], doing: ["Làm tiếp", "doing"], submitted: ["Đã nộp", "done"], closed: ["Đã đóng", "off"] }[w.state] || ["", "off"];
      var meta = [w.minutes ? w.minutes + " phút" : "", w.state === "new" && w.dueAt ? "Hạn " + hwDate(w.dueAt) : ""].filter(Boolean).join(" · ");
      list.appendChild(el("button.hw-item.st-" + w.state, { type: "button", disabled: !can, "data-key": w.key, on: { click: function () { joinHw(w, this); } } },
        UI.svg(ICO.planet, "hw-ico"), el("span.hw-txt", el("b", w.testTitle || "Bài kiểm tra"), meta ? el("small", meta) : null),
        el("span.hw-tag." + tag[1], w.state === "submitted" ? UI.icon("check") : null, tag[0], can ? UI.icon("next") : null)));
    });
    if (!list.firstChild) list.appendChild(el("p.hw-empty", "Chưa có bài"));
    var top = el("header.hub-top",
      el("div.hub-me", meIcon("me-ava"), el("b", h.user.name || a.user.name)),
      el("button.text-btn.hub-out#logout", { type: "button", on: { click: logout } }, "Đăng xuất"));
    screen("s-hub", el("div.hub", top, el("div.hub-body", codeSec, el("section.hub-hw", el("h2", "Bài về nhà"), list))));
    if (h.resume && !lastRoom()) codeSec.insertBefore(el("button.btn.primary.big.resume-room#resume-room", { type: "button", on: { click: function () { this.disabled = true; joinCode(h.resume.code, function (e) { UI.toast(UI.errText(e), "warn"); showHub(); }); } } },
      UI.icon("play"), "Vào lại · " + (h.resume.testTitle || "")), codeSec.firstChild);
    var unbind = UI.bindKeys(function (k) { if (!boxes.isConnected) return unbind(); onKey(k); });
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
    if (!home) try { LS.setItem(LAST, JSON.stringify({ code: String(r.room.code), userId: r.user.id, at: Date.now() })); } catch (e) {}
    enter();
  }

  /* ---------- vào phòng: lấy đề + tiến độ ---------- */
  function enter() {
    UI.call("getSession", S.token).then(function (s) {
      S.test = s.test; S.user = { id: (s.user && s.user.id) || S.user.id, name: (s.user && s.user.name) || S.user.name, avatar: (s.user && s.user.avatar) || S.user.avatar || myAv() };
      setTiming(Object.assign({ now: s.now }, s.room));
      var local = readJSON(pKey()) || {}, prog = s.progress || {};
      S.answers = Object.assign({}, local.answers || {}, prog.answers || {});
      S.times = Object.assign({}, local.times || {}, prog.times || {});
      Object.keys(local.times || {}).forEach(function (k) { S.times[k] = Math.max(S.times[k] || 0, local.times[k]); });
      S.finished = !!prog.finished || !!prog.submitted || !!local.finished;
      S.submittedAt = local.submittedAt || null;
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
    if (S.finished) return HOME ? showEnd() : showSubmitted();
    if (S.phase === "waiting") return HOME ? showHomeStart() : showWaiting();
    if (S.phase === "countdown" || (S.startsAt && serverNow() < S.startsAt)) { showWaiting(); return schedule(); }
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
    return UI.call("poll", S.token, info).then(function (r) {
      if (!pendingN()) netBadge(false);
      setTiming(r);
      if (r.classmates) { S.crew = { list: r.classmates, nJoined: r.nJoined, nStudents: r.nStudents }; paintCrew(); }
      if (S.phase === "ended") return onEnded();
      if (r.submitted && !S.finished) { S.finished = true; saveLocal(); }
      if (!HOME && S.startsAt) schedule();
    }, function (e) {
      var c = UI.errCode(e);
      if (c === "KICKED" || c === "BAD_TOKEN") return handleErr(e);
      netBadge(true);
    });
  }
  function stopPoll() { if (pollTimer) clearInterval(pollTimer); pollTimer = null; }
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
          el("span.in-ok", UI.icon("check"), "Đã vào phòng")),
        el("section.crew.hidden", { "aria-live": "polite" },
          el("h2.crew-h", el("b.crew-n", "0"), " bạn đã vào"),
          el("div.crew-grid")))));
    paintCrew(true);
    startPoll(waitPollMs());
    if (!S.crew) pollOnce();     // tải lại trang lúc chờ → lấy danh sách ngay, không đợi 4 giây
  }
  /* 4.1 (D47b): các bạn đã vào phòng – icon + tên gọi, vào trước đứng trước, bạn mới nảy nhẹ lên (+ "pụp" rất nhỏ nếu đang bật tiếng).
     Không id, không điểm. Danh sách đến từ joinByCode / poll (lúc chờ + 3-2-1). Máy chủ cũ không gửi → không hiện phần này. */
  var crewShown = [];
  function sigOf(c) { return (c.me ? "*" : "") + c.firstName + "|" + (c.avatar || ""); }
  function crewTile(c, isNew) {
    var t = el("div.crew-tile" + (c.me ? ".me" : "") + (isNew ? ".new" : ""), el("span.av.crew-av"), el("span.crew-name", c.firstName || ""));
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
    if (left <= 3000) { stopCount(); return showCount(); }
    if (cdTimer) clearTimeout(cdTimer);
    cdTimer = setTimeout(function () { cdTimer = null; schedule(); }, left - 3000);
  }
  function stopCount() { if (cdTimer) { clearTimeout(cdTimer); clearInterval(cdTimer); } cdTimer = null; }
  function showCount() {
    var C = 2 * Math.PI * 44;
    var arc = UI.svg('<svg viewBox="0 0 100 100"><circle class="c-track" cx="50" cy="50" r="44"/><circle class="c-arc" cx="50" cy="50" r="44" transform="rotate(-90 50 50)" stroke-dasharray="' + C.toFixed(1) + " " + C.toFixed(1) + '" style="--len:' + C.toFixed(1) + '"/></svg>', "c-svg");
    var numEl = el("span.count-num"), dots = el("div.count-dots", el("i"), el("i"), el("i"));
    screen("s-count", el("div.center-screen", el("p.kick", "Sẵn sàng"), el("div.count-wrap", arc, numEl), dots));
    var shown = 0, a = arc.querySelector(".c-arc");
    startPoll(waitPollMs());
    function step() {
      var left = S.startsAt - serverNow();
      if (left <= 0) { stopCount(); snd("go"); return showQuestion(); }
      var d = Math.max(1, Math.min(3, Math.ceil(left / 1000)));
      if (d !== shown) {
        shown = d; snd("count", d); numEl.textContent = String(d); numEl.classList.remove("pop"); void numEl.offsetWidth; numEl.classList.add("pop");
        a.classList.remove("run"); void a.getBoundingClientRect(); a.style.animationDuration = Math.min(1000, left - (d - 1) * 1000) + "ms"; a.classList.add("run");
        Array.prototype.forEach.call(dots.children, function (n, i) { n.classList.toggle("on", i < 4 - d); });
      }
    }
    step(); cdTimer = setInterval(step, 50);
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
      el("p.me", S.test && S.test.title || S.user.name), go,
      el("button.text-btn#back-hub", { type: "button", on: { click: function () { dropSession(); resetRoom(); showHub(); } } }, "Để sau"))));
  }

  /* ---------- đồng hồ + hết giờ ---------- */
  function clockNode(cls) { return S.timing ? UI.ring(cls) : null; }
  function tick() {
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
    if (S.ended) return; S.ended = true; S.phase = "ended";
    var byTime = S.endsAt && serverNow() >= S.endsAt - 1000;
    // Hết giờ khi câu đang mở đã trả lời đủ mà chưa bấm Xong → máy nộp thay (D26), giờ bấm = ngay trước giờ hết.
    if (byTime && S.inst && S.inst.isComplete && S.inst.isComplete() && S.test && !S.finished) {
      var q = S.test.questions[S.idx], v = S.inst.getValue();
      if (JSON.stringify(v) !== JSON.stringify(S.answers[q.id])) { leaveQuestion(); S.answers[q.id] = v; saveLocal(); send(q.id, v, Math.min(serverNow(), S.endsAt - 1)); }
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
      var b = el("button.station" + (done ? ".done" : "") + (cur ? ".cur" : ""), { type: "button", disabled: !reach || cur, "aria-label": "Trạm " + (i + 1) + (done ? " – đã làm" : ""),
        on: { click: function () { go(i); } } }, el("span.dot"));
      if (cur) b.appendChild(UI.mascot("happy", "rider"));
      box.appendChild(b);
    });
    box.appendChild(el("span.station.finish", { "aria-hidden": "true" }, UI.icon("star")));
    return box;
  }
  function go(i) { if (S.ended || S.finished) return; leaveQuestion(); S.idx = i; S.maxIdx = Math.max(S.maxIdx, i); saveLocal(); showQuestion(); }

  /* thời gian ở mỗi câu (cộng dồn, chỉ lúc câu đang hiện và trang đang mở) */
  function leaveQuestion() {
    if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); saveLocal(); }
    qShownAt = null; curQid = null;
    if (warmTimer) { clearTimeout(warmTimer); warmTimer = null; }
    if (S.inst && S.inst.destroy) { try { S.inst.destroy(); } catch (e) {} }
    S.inst = null;
  }
  document.addEventListener("visibilitychange", function () {
    var inTest = document.body.classList.contains("in-test") && !S.ended;
    if (document.hidden) { if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = null; saveLocal(); } }
    else if (curQid && qShownAt == null) qShownAt = Date.now();
    if (inTest && S.token) UI.call("reportEvent", S.token, document.hidden ? "hidden" : "visible").catch(function () {});
    if (!document.hidden && !HOME && S.token) schedule();       // quay lại tab lúc đang chờ / đếm → bắt kịp giờ máy chủ
  });

  /* Gửi một câu: store giữ hàng đợi (mất mạng → tự gửi lại). Không bao giờ chờ mạng mới cho đi tiếp. */
  function send(qid, v, doneAt) {
    var meta = { clientAt: Date.now(), doneAt: doneAt || serverNow(), current: S.idx, timeMs: Math.round(S.times[qid] || 0) };
    return UI.call("saveAnswer", S.token, qid, v, meta).then(function () { if (!pendingN()) netBadge(false); }, function (e) {
      var c = UI.errCode(e);
      if (e && e.queued) return netBadge(true);
      if (c === "KICKED") return onKicked();
      if (c === "ROOM_CLOSED" || c === "ROOM_ENDED") { if (!S.ended) pollOnce(); return; }   // đã hết buổi → poll xác nhận rồi về màn cuối
      if (c === "NETWORK" || c === "TIMEOUT") netBadge(true);
    });
  }

  function showQuestion() {
    if (S.ended) return showEnd();
    if (S.finished) return HOME ? showEnd() : showSubmitted();
    var qs = S.test.questions, q = qs[S.idx];
    var stageInner = el("div.stage-inner");
    var xong = el("button.btn.primary.big.xong", { type: "button" }, "Xong ", UI.icon("check"));
    var later = el("button.btn.ghost.later", { type: "button", on: { click: function () { next(); } } }, "Để sau ", UI.icon("next"));
    var back = el("button.btn.back", { type: "button", disabled: S.idx === 0, "aria-label": "Trạm trước", on: { click: function () { go(S.idx - 1); } } }, UI.icon("back"));
    var speakSlot = el("span.speak-slot");
    var top = el("header.topbar", el("div.journey-wrap", journey()), clockNode("top"), speakSlot, SND ? SND.button("in-bar") : null);
    var foot = el("footer.footbar", back, el("div.foot-right", later, xong));
    screen("s-test in-test", el("div.test-screen", top, el("main.stage", stageInner), foot, el("div#net.net.hidden", "Đang chờ mạng…")));
    curQid = q.id; qShownAt = document.hidden ? null : Date.now();
    function fillSpeak() {
      if (!q.read || speakSlot.firstChild || !UI.hasViVoice() || !speakSlot.isConnected) return;
      speakSlot.appendChild(el("button.icon-btn.green.speak", { type: "button", "aria-label": "Đọc to", on: { click: function () { UI.speak(q.read); } } }, UI.icon("speaker")));
    }
    fillSpeak(); UI.onVoices(fillSpeak);
    var jw = top.querySelector(".journey-wrap"), cur = top.querySelector(".station.cur");
    if (jw && cur && jw.scrollWidth > jw.clientWidth) jw.scrollLeft = cur.offsetLeft - jw.clientWidth / 2;
    var inst = (window.Canh && Canh.mount(q, stageInner, S.answers[q.id], { onChange: refresh })) || QTypes.mount(q, stageInner, S.answers[q.id], { onChange: refresh });
    S.inst = inst;
    function refresh() { var okv = inst.isComplete(); xong.disabled = !okv; later.classList.toggle("hidden", okv); }
    refresh();
    xong.addEventListener("click", function () {
      if (!inst.isComplete() || xong.classList.contains("sent") || S.ended) return;
      var v = inst.getValue(), doneAt = serverNow();
      if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = null; }
      S.answers[q.id] = v; saveLocal(); send(q.id, v, doneAt);
      xong.classList.add("sent"); snd("done");
      var scr = app.querySelector(".test-screen");
      if (!window.Canh || !scr) return next();
      Canh.reward(scr, inst.view || stageInner.querySelector(".qview"), xong, function () {
        if (S.inst === inst && !S.finished && !S.ended && scr.isConnected) next();   // cô kết thúc giữa chừng → không đi tiếp
      });
    });
    if (pendingN()) netBadge(true);
    startPoll(APP_CONFIG.pollStudentMs); startTick();
    askFullscreen();
    prewarm(S.idx + 1);
  }
  function next() {
    var n = S.test.questions.length;
    if (S.idx < n - 1) go(S.idx + 1);
    else { leaveQuestion(); showFinishCheck(); }
  }
  /* Tải trước câu tiếp theo lúc máy rảnh (kiểu MSB): dựng thử ngoài màn hình rồi bỏ → lần mở thật nhanh, nút không khựng. */
  function prewarm(i) {
    var q = S.test && S.test.questions[i]; if (!q) return;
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
    }, 2600);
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
  function showFinishCheck() {
    var qs = S.test.questions, missing = [];
    qs.forEach(function (q, i) { if (S.answers[q.id] === undefined) missing.push(i); });
    var many = missing.length > 6;   // nhiều trạm chưa làm → nút số tròn gọn, nút Nộp bài luôn trong màn hình
    var list = el("div.missing" + (many ? ".many" : ""));
    missing.forEach(function (i) { list.appendChild(el("button.btn.yellow", { type: "button", "aria-label": "Trạm " + (i + 1), on: { click: function () { go(i); } } }, many ? String(i + 1) : "Trạm " + (i + 1))); });
    screen("s-check in-test", el("div.center-screen",
      clockNode("corner"),
      el("div.wait-card.check-card",
        UI.mascot(missing.length ? "happy" : "wow", "bob big"),
        el("h1", missing.length ? "Gần tới đích rồi!" : "Về đích rồi!"),
        missing.length ? el("p.check-sub", "Các trạm chưa làm") : null,
        missing.length ? list : null,
        el("div.row-btns",
          el("button.btn", { type: "button", on: { click: function () { go(missing.length ? missing[0] : 0); } } }, UI.icon("back"), "Xem lại"),
          el("button.btn.coral.big.submit", { type: "button", on: { click: submit } }, UI.icon("flag"), "Nộp bài"))),
      el("div#net.net.hidden", "Đang chờ mạng…")));
    if (pendingN()) netBadge(true);
    startPoll(APP_CONFIG.pollStudentMs); startTick();
    function submit(e) {
      e.currentTarget.disabled = true;
      S.finished = true; S.submittedAt = serverNow(); saveLocal();
      UI.call("finish", S.token, { reason: "self" }).then(function (r) { if (r && r.praise) { S.praise = r.praise; paintPraise(); } }, function (er) { if (UI.errCode(er) === "KICKED") onKicked(); });
      if (S.phase === "ended" || HOME || PREVIEW) showEnd(); else showSubmitted();
    }
  }

  /* ---------- C8 · đã nộp – chờ cô kết thúc, bong bóng (bấm mới chơi; không điểm, không lưu) ---------- */
  function showSubmitted() {
    var field = el("div.bubble-field", { "aria-hidden": "true" });
    var playBtn = el("button.btn.yellow.big.play-btn", { type: "button", on: { click: function () { startGame(); } } }, "Thổi bong bóng");
    var stopBtn = el("button.btn.stop-btn", { type: "button", on: { click: function () { stopGame(); paint(); } } }, UI.icon("close"), "Dừng");
    var card = el("div.wait-card.sub-card", UI.mascot("happy", "bob big"), el("h1", "Bạn đã nộp bài!"), playBtn);
    var bar = el("div.game-bar", stopBtn);
    screen("s-sub in-test", el("div.center-screen.sub-screen", hills(), field, card, bar, clockNode("corner")));
    function paint() { var on = !!game; card.classList.toggle("hidden", on); bar.classList.toggle("hidden", !on); document.body.classList.toggle("playing", on); }
    function startGame() { stopGame(); game = Bubbles(field); paint(); }
    paint();
    startPoll(APP_CONFIG.pollStudentMs); startTick();
  }
  function stopGame() { if (game) { game.stop(); game = null; } document.body.classList.remove("playing"); }
  function Bubbles(host) {
    var COLORS = ["var(--c-green)", "var(--c-yel)", "var(--c-coral)", "var(--c-cyan)"];
    var timer = setInterval(spawn, 750), alive = true;
    spawn(); spawn();
    function spawn() {
      if (!alive || host.querySelectorAll(".bubble:not(.pop)").length >= 12) return;
      var size = 54 + Math.round(Math.random() * 46), dur = 7 + Math.random() * 5;
      var b = el("span.bubble", { role: "presentation" });
      b.style.width = b.style.height = size + "px";
      b.style.left = (4 + Math.random() * 88) + "%";
      b.style.setProperty("--c", COLORS[Math.floor(Math.random() * COLORS.length)]);
      b.style.setProperty("--sway", (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 30) + "px");
      b.style.animationDuration = dur + "s, " + (2 + Math.random() * 2) + "s";
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); pop(b); });
      b.addEventListener("animationend", function (e) { if (e.animationName === "rise") b.remove(); });
      host.appendChild(b);
    }
    function pop(b) {
      if (b.classList.contains("pop")) return;
      var r = b.getBoundingClientRect(), hr = host.getBoundingClientRect();
      var cx = r.left - hr.left + r.width / 2, cy = r.top - hr.top + r.height / 2;
      b.classList.add("pop");
      for (var i = 0; i < 6; i++) {
        var s = el("span.spark", "★"), a = i * Math.PI / 3;
        s.style.left = cx + "px"; s.style.top = cy + "px"; s.style.color = b.style.getPropertyValue("--c");
        s.style.setProperty("--dx", Math.cos(a) * 46 + "px"); s.style.setProperty("--dy", Math.sin(a) * 46 + "px");
        host.appendChild(s);
        setTimeout(function (n) { n.remove(); }.bind(null, s), 650);
      }
      setTimeout(function () { b.remove(); }, 300);
    }
    return { stop: function () { alive = false; clearInterval(timer); UI.clear(host); } };
  }

  /* ---------- C9 · kết thúc: lời khen theo nỗ lực + sao + thời gian (không số câu đúng – D11) ---------- */
  function localPraise() {
    var qs = S.test ? S.test.questions : [], nq = qs.length, na = 0;
    qs.forEach(function (q) { var v = S.answers[q.id]; if (v != null && v !== "" && !(Array.isArray(v) && !v.length)) na++; });
    var f = nq ? na / nq : 0, effort = na >= nq && nq ? "all" : f >= 0.7 ? "most" : f >= 0.3 ? "some" : "few";
    var from = S.startsAt || (S.timing && S.timing.startedAt) || serverNow(), to = S.submittedAt || S.endedAt || serverNow();
    return { stars: effort === "all" || effort === "most" ? 3 : effort === "some" ? 2 : 1, effort: effort, nAnswered: na, nQuestions: nq,
      timeUsedMs: Math.max(0, Math.min(to - from, S.endsAt && from ? S.endsAt - from : Infinity)) };
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function paintPraise() {
    var card = $(".praise-card"); if (!card) return;
    var p = S.praise || localPraise(), set = PRAISE[p.effort] || PRAISE.some, name = S.user ? S.user.name : "";
    var line = set.lines[hash(KEY + "|" + name) % set.lines.length].replace("{n}", p.nAnswered).split("{t}");
    var stars = card.querySelector(".praise-stars");
    UI.clear(stars);
    for (var i = 0; i < 3; i++) stars.appendChild(UI.svg(ICO.star, "pstar" + (i < p.stars ? " on" : "")));
    card.querySelector("h1").textContent = set.title;
    var lp = card.querySelector(".praise-line"); UI.clear(lp);
    line.forEach(function (part, k) { if (k) lp.appendChild(el("b", name)); lp.appendChild(document.createTextNode(part)); });
    var mins = Math.max(1, Math.round((p.timeUsedMs || 0) / 60000));
    card.querySelector(".time-num").textContent = mins + " phút";
    card.dataset.effort = p.effort; card.dataset.stars = p.stars;
  }
  function showEnd() {
    S.ended = S.ended || S.phase === "ended";
    var ring = UI.ring("static"); ring._set(0.72);
    screen("s-done", el("div.center-screen.s-done-c", land(),
      el("div.wait-card.praise-card", el("div.praise-stars"), el("h1"), el("p.praise-line"), el("span.time-chip", ring, el("span.time-num")),
        PREVIEW ? null : el("div.end-actions", homeBtn()))));
    paintPraise();
    var pc = $(".praise-card"); snd("praise", pc ? +pc.dataset.stars || 3 : 3);
    if (!S.praise && S.token) UI.call("getSession", S.token).then(function (s) { if (s && s.progress && s.progress.praise) { S.praise = s.progress.praise; paintPraise(); } }, function () {});
    if (S.token && pendingN() && Store.flush) Store.flush();
    if (UI.fullscreen.is()) setTimeout(function () { UI.fullscreen.exit(); }, 2500);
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
    document.title = "Làm thử · " + APP_NAME;
    app.parentNode.insertBefore(el("div.preview-banner", { role: "status" }, UI.icon("play"), "Làm thử"), app.nextSibling);
    showLoading();
    loadPreviewTest(PREVIEW).then(function (t) {
      delete t.answerKeys;
      var PS = previewStore(t);
      window.Store = PS;
      S.token = "preview"; S.test = t; S.user = { id: "preview", name: "Bạn" }; S.answers = {}; S.times = {}; S.idx = 0; S.maxIdx = 0;
      var go = el("button.btn.primary.big.start-btn#preview-start", { type: "button" }, UI.icon("play"), "Bắt đầu");
      go.addEventListener("click", function () {
        go.disabled = true;
        if (UI.fullscreen.can()) UI.fullscreen.enter();
        setTiming(PS._start()); showCount();
      });
      screen("s-wait s-home s-preview", el("div.center-screen", hills(), el("div.wait-card", el("div.orbit-wait", UI.mascot("happy", "bob"), el("span.moon")),
        el("p.me", t.title || ""), go)));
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
  window.addEventListener("beforeunload", function () { if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = Date.now(); } if (S.token) saveLocal(); });
  window.StudentApp = { state: S, serverNow: serverNow };   // để kiểm thử đọc trạng thái
  boot();
})();
