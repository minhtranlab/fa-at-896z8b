/* Trạm Kiểm Tra Không Gian (App Test) – màn người dạy / thầy phụ trách / admin (🖍️ #16, #24, #29 · 11/12/2026).
   #29 (D45): đăng nhập chung (phiên "apptest.login.v4" của hợp đồng 4), Host → MỘT trang (mã 6 số, ai đã vào, Start, đếm ngược,
   tiến độ từng bạn, +5, Kết thúc) – bỏ Present và tab Control; bỏ hướng dẫn nhiều bước (PDF của 🎨 #28); giao bài về nhà không còn link.
   Mẫu Minh duyệt: thiet-ke/luong-co/ (co-*, v4-*) · luồng LUONG.md mục 2 · D39, D41, D44, D45. Chỉ nói chuyện với window.Store (API-CONTRACT.md bản 4; chạy cả với chỗ lưu 3.x).
   Trang (theo #hash):
     #/                trang chủ (lớp của cô; thầy/admin: chọn giáo viên) + băng "Vào lại"
     #/lop/ID          trang lớp: học sinh · Làm test trên lớp · Giao bài về nhà · Bài đã thi
     #/lop/ID/de       chọn đề + bản giấy PDF + thời gian làm bài (gợi ý 40) · Làm thử · Host · link "Hướng dẫn cho các con (PDF)"
     #/lop/ID/nha      giao bài về nhà (createAssignment) – bạn được giao thấy bài sau khi đăng nhập
     #/phong/CODE      phòng: mã 6 số to + ô từng bạn + Start → đếm ngược + tiến độ từng bạn + 5 phút + Kết thúc → tự sang chữa bài
                       (#/control/CODE cũ → chuyển về đây); thầy/admin chỉ xem khi không có quyền
     #/chua/CODE       chữa bài: thanh câu (sai nhiều → làm lâu → đúng), câu như màn con, Bút 3 màu, Hiện đáp án
     #/bai/CODE        bài đã thi: từng bạn, Tải PDF đề, Tải bảng điểm, Chữa bài chung
     #/bai/CODE/SID    bài chi tiết của một bạn
     #/ban/CID/SID     Hồ sơ một bạn (#24, D44c): lộ trình level theo tuần, kỹ năng đúng/tổng + các lần, mọi bài đã làm
     #/nha/CODE        kết quả bài về nhà (roomStatus mode:"home"), Đóng bài
   Nguyên tắc (D41f): không dòng giải thích. Trang phòng có tên + điểm, chỉ cô xem (D45-3: không chia sẻ màn hình).
   Nhanh (D41e): dữ liệu tải trước và giữ trong bộ nhớ (C), nút đổi màn ngay rồi mới chờ máy chủ. */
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
  var el = UI.el, app = document.getElementById("app"), LS = window.localStorage;
  var G = { token: null, user: null };
  if (window.NhatKy) NhatKy.dat(function () { return G.token; });   /* #216 D123: nhật ký hoạt động gửi theo phiên đang dùng */
  var timers = [], keyOff = [];
  var ROLE_TAG = { teacher: ["Giáo viên", ""], supervisor: ["Giáo viên phụ trách", "thay"], admin: ["Admin", "adm"] };
  var APP_NAME = APP_CONFIG.appName || "Trạm Kiểm Tra Không Gian";
  /* #62 (M26, D67): màn cô gọn – TẠM ẨN mọi phần kỹ năng (trang lớp: chấm tuần / số vững; Hồ sơ: lộ trình, bảng kỹ năng, các lần).
     Code giữ nguyên. Bật lại: config.js thêm  showSkills: true  (hoặc thử nhanh: teacher.html?kynang=1). */
  var SKILLS = !!APP_CONFIG.showSkills || /[?&]kynang=1(&|$)/.test(location.search);
  var KCOL = ["#58B592", "#FCB515", "#FF7A59", "#6FD3FF", "#B57EDC", "#4a56b8", "#D99A06", "#3E9474"];

  /* ---------- tiện ích ---------- */
  var SVGI = {
    chev: '<svg viewBox="0 0 24 24"><path d="M9.5 5.5L16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M5 15V6a2 2 0 0 1 2-2h8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.6-7.2a1 1 0 0 0 0-1.7L8.5 3.94A1 1 0 0 0 7 4.8z" fill="currentColor"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7M12 17.2v.1" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
    luoi: '<svg viewBox="0 0 24 24"><path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>',   // #160: 3 mục thanh trên (mẫu A)
    bang: '<svg viewBox="0 0 24 24"><path d="M3.5 4.5h17v11h-17zM12 15.5V20M8 20h8M7.5 12l3-3.2 2.4 2.2 3.6-4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sach: '<svg viewBox="0 0 24 24"><path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10.5M9 8.5h6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wifi: '<svg viewBox="0 0 24 24"><path d="M3 8.5a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0M9 15.5a4.5 4.5 0 0 1 6 0M4 4l16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    pen: '<svg viewBox="0 0 24 24"><path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5z M14.5 6l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eraser: '<svg viewBox="0 0 24 24"><path d="M8.5 20H20M4.6 15.4l9.2-9.2a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L12 20H8.5l-3.9-3.9a.5.5 0 0 1 0-.7zM9 11l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.4" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M2.8 19.5c.8-3.4 3.3-5.2 6.2-5.2s5.4 1.8 6.2 5.2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="17" cy="9.5" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.6 14.4c2.4.1 4 1.6 4.6 4.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',   // #82
    star: '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" fill="currentColor"/></svg>',   // #82
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
  };
  function ic(n) { return UI.svg(SVGI[n] || "", "ico"); }
  var LOGO = '<svg viewBox="0 0 34 30"><circle cx="17" cy="15" r="10" fill="#0b1035"/><ellipse cx="17" cy="15" rx="16" ry="5" fill="none" stroke="#FCB515" stroke-width="2.6" transform="rotate(-20 17 15)"/></svg>';
  function stars(n, w, h, seed) {
    var s = seed || 7, out = "";
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) out += '<circle cx="' + Math.round(rnd() * w) + '" cy="' + Math.round(rnd() * h) + '" r="' + [0.8, 1.2, 1.6, 2][Math.floor(rnd() * 4)] + '" fill="#fff" opacity="' + [0.35, 0.5, 0.7, 0.9][Math.floor(rnd() * 4)] + '"/>';
    return UI.svg('<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice">' + out + '</svg>', "stars");
  }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function every(fn, ms) { var t = setInterval(fn, ms); timers.push(t); return t; }
  function clearAll() { timers.splice(0).forEach(clearInterval); keyOff.splice(0).forEach(function (f) { f(); }); var v = document.querySelector(".veil"); if (v) v.remove(); }
  function toastErr(e) { UI.toast(errText(e), "warn"); }
  function errText(e) {
    var c = UI.errCode(e), M = { ROOM_OPEN: "Lớp này đang có phòng mở.", NOT_ALLOWED: "Tài khoản này chỉ được xem.", ROOM_CLOSED: "Phòng đã đóng.", NETWORK: "Mạng chậm – thử lại nhé.",
      ROOM_CANCELLED: "Phòng này đã được huỷ.", ROOM_STARTED: "Phòng đã bắt đầu – không huỷ được, bấm Kết thúc nhé.", UNKNOWN_FN: "Máy chủ chưa cập nhật (cần Code.gs 4.9)." };
    return M[c] || UI.errText(e);
  }
  function hhmm(ms) { if (!ms) return ""; var d = new Date(ms); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function hms(ms) { var d = new Date(ms); return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
  function ddmm(ms) { if (!ms) return ""; var d = new Date(ms); return pad(d.getDate()) + "/" + pad(d.getMonth() + 1); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function mins(ms) { return ms == null ? "–" : Math.max(0, Math.round(ms / 60000)) + " phút"; }
  function secs(ms) { var t = Math.max(0, Math.round(ms / 1000)); return t >= 60 ? Math.floor(t / 60) + " phút" + (t % 60 ? " " + (t % 60) + " giây" : "") : t + " giây"; }   // #82: "x giây"
  function mmss(ms) { if (ms == null) return "–"; var s = Math.round(ms / 1000); return s >= 60 ? Math.floor(s / 60) + "'" + pad(s % 60) : s + '"'; }
  function shortTitle(t) { return String(t || "").replace(/^Toán lớp \d+\s*[–-]\s*/, ""); }
  var PDFOK = {};
  function hasPdf(url) {   // đề chưa có PDF (vd SAMPLE) → không hiện khung trống, không lỗi 404 trong iframe
    if (PDFOK[url] == null) PDFOK[url] = fetch(url, { method: "HEAD", cache: "no-store" }).then(function (r) { return r.ok; }, function () { return true; });
    return PDFOK[url];
  }
  /* Đáp án PDF (D50, #37-5): chỉ người dạy đã đăng nhập, lấy QUA MÁY CHỦ – Store.answerKey(token, {testId}) (hợp đồng 4.2, 💻 #38)
     → {url} hoặc {base64|pdfBase64, mime?, fileName?}. Bản GitHub công khai không có file đáp án. Chỗ lưu chưa có hàm → chỉ dùng file
     data/pdf/<đề>-dap-an.pdf nếu có (máy của Minh / thử nội bộ); không có → ẩn nút. Màn con không có nút này. */
  function keyAvail(t) { return typeof Store.answerKey === "function" ? Promise.resolve(true) : hasPdf(pdfOf(t, "key")); }
  function openKey(testId, btn) {
    if (typeof Store.answerKey !== "function") { window.open(pdfOf({ id: testId }, "key"), "_blank", "noopener"); return; }
    var w = window.open("", "_blank"); btn.disabled = true;   // mở tab ngay khi bấm (trình duyệt không chặn), điền sau khi máy chủ trả
    if (w) try { w.document.title = "Đáp án"; w.document.body.textContent = "Đang tải đáp án…"; } catch (e) {}
    apiRaw("answerKey", { testId: testId }).then(function (r) {   // #61: tab đáp án đã mở → luôn điền, kể cả khi cô đã sang trang khác
      btn.disabled = false; var href = r && (r.url || r.link);
      if (!href) {
        var b64 = r && (r.base64 || r.pdfBase64 || r.data); if (!b64) throw { code: "NOT_FOUND", message: "Đề này chưa có đáp án PDF." };
        var bin = atob(String(b64).replace(/^data:[^,]*,/, "")), u8 = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        href = URL.createObjectURL(new Blob([u8], { type: r.mime || "application/pdf" }));
      }
      if (w) w.location.href = href; else window.open(href, "_blank");
    }, function (e) { btn.disabled = false; if (w) w.close(); toastErr(e); });
  }
  function pdfOf(t, kind) { if (kind !== "key" && t && t.pdfUrl) return t.pdfUrl; return "data/pdf/" + (t ? t.id : "") + (kind === "key" ? "-dap-an.pdf" : "-de.pdf"); }
  function skew(o) { return o && o.now ? o.now - Date.now() : 0; }
  function sheet(title, body, actions, bad) {
    var v = el("div.veil", { on: { click: function (e) { if (e.target === v) close(); } } },
      el("div.sheet" + (bad ? ".bad" : ""), { role: "dialog", "aria-modal": "true" },
        el("div.gh", el("b", title), el("button.gb.sm", { type: "button", "aria-label": "Đóng", on: { click: close } }, ic("x"))), body, actions ? el("div.row", actions) : null));
    function close() { v.remove(); }
    document.body.appendChild(v); v._close = close; return v;
  }

  /* ---------- bộ nhớ đệm + tải trước (D41e) ---------- */
  var C = {};
  function cached(key, ttl, fn) {
    var c = C[key];
    if (c && (Date.now() - c.at < ttl)) return c.p;
    var p = fn().then(null, function (e) { if (C[key] && C[key].p === p) delete C[key]; throw e; });
    C[key] = { at: Date.now(), p: p }; return p;
  }
  function drop(prefix) { Object.keys(C).forEach(function (k) { if (k.indexOf(prefix) === 0) delete C[k]; }); }
  /* #61: mỗi lần đổi trang (route) NAV tăng 1. Lời gọi máy chủ bắt đầu ở trang cũ mà trả lời sau khi đã rời trang thì KHÔNG chạy
     callback nữa (giữ treo) → hẹn giờ / trả lời muộn của trang phòng không vẽ đè trang Chọn đề (lỗi teacher-app.js:360 sau Kết thúc).
     Bộ nhớ đệm (cached) giữ promise gốc nên trang sau vẫn dùng được kết quả. */
  var NAV = 0;
  function guard(p) { var g = NAV; return new Promise(function (ok, bad) { p.then(function (v) { if (g === NAV) ok(v); }, function (e) { if (g === NAV) bad(e); }); }); }
  function apiRaw(name) { var a = Array.prototype.slice.call(arguments, 1); return UI.call.apply(UI, [name, G.token].concat(a)); }
  function api() { return guard(apiRaw.apply(null, arguments)); }
  /* Máy chủ đã có Code.gs 4.9 chưa (cancelRoom + reviewAnswers)? Hỏi thử reviewAnswers với mã phòng giả – không ghi gì.
     4.8 trả UNKNOWN_FN → ẨN "Huỷ phòng" + "Đáp án các bạn" (không hiện nút bấm ra lỗi); 4.9 → hiện. Chỉ nhớ "có" (dán 4.9 xong, tải lại là thấy). */
  var V49 = null, V49P = null;
  function has49() {
    if (V49 === true) return Promise.resolve(true);
    try { if (sessionStorage.getItem("apptest.gv.v49") === "1") { V49 = true; return Promise.resolve(true); } } catch (e) {}
    if (!V49P) V49P = apiRaw("reviewAnswers", "000000", "-").then(function () { return true; }, function (e) { return !!e && UI.errCode(e) !== "UNKNOWN_FN" && !/NETWORK|TIMEOUT|OFFLINE/.test(UI.errCode(e) || ""); }).then(function (y) {
      V49P = null; if (y) { V49 = true; try { sessionStorage.setItem("apptest.gv.v49", "1"); } catch (e) {} } return y; });
    return V49P;
  }
  function when49(node) { if (V49 !== true) { node.classList.add("hidden"); has49().then(function (y) { node.classList.toggle("hidden", !y); }); } return node; }
  /* ---------- #166 · MỞ LẠI BÀI cho một bạn (nộp nhầm, mất mạng) – Code.gs 4.16 khối B ----------
     Nút chỉ hiện khi máy chủ có hàm moLaiBai (hỏi thử 1 lần với mã phòng giả, không ghi gì; chưa có → 5 phút sau mới hỏi lại). */
  var MO = { co: null, luc: 0, p: null };
  function coMoLai() {
    if (MO.co === true || (MO.co === false && Date.now() - MO.luc < 300e3)) return Promise.resolve(MO.co);
    try { if (sessionStorage.getItem("apptest.gv.molai") === "1") { MO.co = true; return Promise.resolve(true); } } catch (e) {}
    if (!MO.p) MO.p = apiRaw("moLaiBai", "000000", "-").then(function () { return true; }, function (e) { return UI.errCode(e) === "ROOM_NOT_FOUND"; }).then(function (y) {
      MO.p = null; MO.co = y; MO.luc = Date.now(); if (y) try { sessionStorage.setItem("apptest.gv.molai", "1"); } catch (e) {} return y; });
    return MO.p;
  }
  function moDang(s) { return !!(s.moLai && s.moLai.dang); }
  function moNut(code, rs, s, after) {   // null = bạn này không có gì để mở lại
    if (moDang(s) || !(s.submitted || ((rs.status === "ended" || s.phase === "ended") && (s.joined || s.answered)))) return null;   // s.phase (bài về nhà): bạn hết giờ riêng mà máy mất mạng chưa nộp được
    var b = el("button.gb.sm.monut", { type: "button", title: "Cho " + s.name + " làm tiếp bài này", on: { click: function () { moHop(code, rs, s, after); } } }, "Mở lại");
    if (MO.co !== true) { b.classList.add("hidden"); coMoLai().then(function (y) { b.classList.toggle("hidden", !y); }); }
    return b;
  }
  function moConLai(s, rs) { var den = s.moLai.den || s.endsAt || rs.endsAt; return den ? Math.max(1, Math.ceil((den - (typeof Store.serverNow === "function" ? Store.serverNow() : Date.now())) / 60000)) : null; }
  function moNhan(s, rs) { var c = moConLai(s, rs); return el("span.st.molai", "Đang làm lại" + (c ? " · còn " + c + " phút" : "")); }
  function moHop(code, rs, s, after) {
    var n = rs.nQuestions || 20, home = rs.mode === "home", kt = home ? s.endsAt : rs.endsAt, now = rs.now || Date.now();
    var dong = rs.status === "ended" || (home && (!kt || kt - now < 5 * 60e3));   // hết giờ rồi → bạn này có giờ riêng, cô chọn mấy phút
    var phut = Math.max(5, Math.min(rs.minutes || 40, 60, s.moLai ? 5 : Math.ceil(((kt || 0) - (s.submittedAt || kt || 0)) / 60e3) || 5));
    var yes = el("button.gb.primary.big.moyes", { type: "button", on: { click: function () {
      yes.disabled = true; UI.clear(yes); yes.appendChild(document.createTextNode("Đang mở…"));
      api("moLaiBai", code, s.id, dong ? { phut: phut, luc: now } : { luc: now }).then(function (r) {
        v._close(); drop("rooms:"); drop("kids:"); drop("la:");
        UI.toast(r.already ? s.name + " đang được làm lại rồi" : "Đã mở lại. Bảo " + s.name + (home ? " vào lại bài về nhà nhé." : " mở lại trang làm bài, hoặc gõ mã " + (rs.code || code) + "."), "good");
        after();
      }, function (e) {
        v._close(); var c = UI.errCode(e);
        if (c === "UNKNOWN_FN") { MO.co = false; MO.luc = Date.now(); try { sessionStorage.removeItem("apptest.gv.molai"); } catch (x) {} }
        UI.toast({ UNKNOWN_FN: "Máy chủ chưa bật phần Mở lại bài.", CHUA_NOP: s.name + " đang làm bài, chưa cần mở lại.", QUA_HAN: "Bài đã đóng quá 7 ngày, không mở lại được.",
          NOT_IN_ROOM: s.name + " chưa vào phòng nên chưa có bài để mở lại.", NOT_STARTED: s.name + " chưa bắt đầu làm bài." }[c] || errText(e), "warn");
        after();
      });
    } } }, "Mở lại");
    var v = sheet("Mở lại bài cho " + s.name + "?", el("div.mohop",
      el("p", "Bạn làm tiếp từ bài đang có, " + (s.answered || 0) + "/" + n + " câu đã làm còn nguyên. Nộp lại thì điểm tính lại."),
      el("p.mut", "Điểm bây giờ " + diem(scoreOf(s, rs)) + "/" + diem(maxOf(rs, n)) + " được ghi vào lịch sử."),
      dong ? el("div.mophut", el("span.lbl", "Cho thêm"), stepper(phut, 1, 60, function (x) { phut = x; })) : el("p", home ? "Bạn làm tiếp trong thời gian còn lại của bạn." : "Bạn làm tiếp theo giờ chung của phòng."),
      rs.status === "ended" && !home ? el("p.moluu", "Nếu lớp đã chữa bài chung thì bạn có thể đã biết đáp án.") : null),
      [el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Không"), yes]);
  }
  /* Trang kết quả tự làm mới 10 giây/lần khi có bạn đang làm lại; vẽ lại chỉ khi có gì đổi. */
  function moTheoDoi(code, rs, veLai) {
    if (!rs.students.some(moDang)) return;
    var dau = function (r) { return JSON.stringify(r.students.map(function (s) { return [s.submitted, s.answered, s.score, s.moLai && [s.moLai.at, s.moLai.dang, moDang(s) && moConLai(s, r)]]; })); }, cu = dau(rs), ban = false;
    var hen = every(function () {
      if (document.hidden || ban || document.querySelector(".veil")) return;
      ban = true; api("roomStatus", code).then(function (r) { ban = false; if (!r.students.some(moDang)) clearInterval(hen); if (dau(r) !== cu) { cu = dau(r); drop("rooms:"); drop("kids:"); veLai(); } }, function () { ban = false; });
    }, APP_CONFIG.pollTeacherMs || 10000);
  }
  var getTest = function (id) { return guard(cached("test:" + id, 3600e3, function () { return apiRaw("getTest", id); })); };
  var myClasses = function (tid) { return guard(cached("cls:" + (tid || ""), 15e3, function () { return apiRaw("listMyClasses", tid ? { teacherId: tid } : {}); })); };
  var roster = function () { return guard(cached("roster", 60e3, function () { return apiRaw("listClasses"); })); };
  /* #177 (#162, M78): máy chủ trả MỌI đề cô được thấy (không gửi classId – máy chủ chỉ lọc "grade trống hoặc trùng" nên đề chưa ghi lớp hiện ở mọi lớp);
     màn Chọn đề / Giao bài tự lọc theo khối của lớp (locDe) và có nút "Xem tất cả đề". Code.gs giữ nguyên 4.17. */
  var testsAll = function () { return guard(cached("tests:*", 300e3, function () { return apiRaw("listTests", {}).then(function (l) { return (l || []).filter(function (t) { return !t.draft || true; }).sort(function (a, b) { return (/SAMPLE/i.test(a.id) ? 1 : 0) - (/SAMPLE/i.test(b.id) ? 1 : 0); }); }); })); };   // đề thử SAMPLE xuống cuối
  var testsFor = function () { return testsAll(); };
  /* Khối: "1".."5" hoặc "TTH". Lớp: cột grade của lớp trên Sheet ("3", "Lớp 3", "0" / "TTH" = Tiền tiểu học); trống → null. */
  function khoiLop(g) {
    var s = String(g == null ? "" : g).trim().replace(/^lớp\s*/i, "");
    if (!s) return null;
    if (/^0$|tth|tiền/i.test(s)) return "TTH";
    var m = /^(\d{1,2})$/.exec(s); return m ? String(Number(m[1])) : s.toUpperCase();
  }
  /* Đề: cột grade của đề (nếu có) → mã đề "L1-…", "L3-…" → đề giáo viên tạo "GV-…" (máy chủ ghi grade = lớp đã chọn khi tạo; trống = Tiền tiểu học)
     → mã có "TTH" → không rõ (null: chỉ hiện khi bấm "Xem tất cả đề"). */
  function khoiDe(t) {
    var g = khoiLop(t && t.grade); if (g) return g;
    var id = String(t && t.id || ""), m = /^L(\d{1,2})-/i.exec(id);
    if (m) return String(Number(m[1]));
    if (/^GV-/i.test(id)) return "TTH";
    if (/(^|-)TTH(-|$)/i.test(id)) return "TTH";
    return null;
  }
  function tenKhoi(k) { return k === "TTH" ? "Tiền tiểu học" : "lớp " + k; }
  /* → {ds: đề hiện, k: khối lớp (null = lớp chưa ghi khối), an: số đề bị ẩn} */
  function locDe(c, tests, xemHet) {
    var k = khoiLop(c && c.grade);
    if (!k) return { ds: tests, k: null, an: 0 };
    var hop = tests.filter(function (t) { return khoiDe(t) === k; });
    return { ds: xemHet ? tests : hop, k: k, an: tests.length - hop.length, hop: hop.length };
  }
  /* dòng trên danh sách đề: nhắc "Lớp chưa ghi khối" hoặc nút nhỏ "Xem tất cả đề" / "Chỉ đề lớp N" */
  function locBar(L, xemHet, doi) {
    if (!L.k) return el("p.locde.mut", "Lớp chưa ghi khối – đang hiện tất cả đề.");
    if (!L.an) return null;
    return el("p.locde", el("span.mut", xemHet ? "Đang hiện tất cả đề." : "Đề " + tenKhoi(L.k) + " (" + L.hop + ")."), " ",
      el("button.lnk", { type: "button", "data-loc": xemHet ? "hop" : "het", on: { click: function () { doi(!xemHet); } } }, xemHet ? "Chỉ đề " + tenKhoi(L.k) : "Xem tất cả đề (" + (L.hop + L.an) + ")"));
  }
  /* #62 (D69): "Bài đã thi", Hồ sơ, "Bài gần nhất" không hiện phòng đã đóng mà không bạn nào vào (phòng thử của bộ kiểm) – lọc ở màn, Code.gs giữ nguyên. */
  function hasWork(x) { return !(x && x.status === "ended" && x.nJoined === 0 && !x.nSubmitted); }
  var roomsOf = function (cid) { return guard(cached("rooms:" + cid, 15e3, function () { return apiRaw("listRooms", cid).then(function (l) { return (l || []).filter(hasWork); }); })); };

  /* ---------- khung trang ---------- */
  function thanhTren() {
    var r = ROLE_TAG[G.user.role] || ROLE_TAG.teacher;
    var atHome = /^#?\/?$/.test(location.hash);   // #62 (M26): nút "Trang chủ" cạnh tên – về màn các lớp (bấm logo cũng vậy)
    /* #78: điện thoại – tên app ẩn (giữ logo, title/aria vẫn có tên), "Trang chủ" còn icon (≤ 410 px), mọi chữ 1 dòng (css/teacher.css "#78") */
    return el("header.top", el("a.logo", { href: "#/", title: APP_NAME, "aria-label": APP_NAME }, UI.svg(LOGO), el("span.appname", APP_NAME), el("span.tag" + (r[1] ? "." + r[1] : ""), r[0])),
      el("div.sp"), mucLop(atHome, "a.hlink.sec", "Lớp của tôi"), mucCongCu("a.hlink.sec.cc", "Công cụ dạy học"), mucDe("a.hlink.sec", "Đề của tôi"), mucGiaoAn("a.hlink.sec"),
      el("span.who", G.user.name), el("button.lnk.out", { type: "button", on: { click: logout } }, "Đăng xuất"));
  }
  /* #160 (CHOT #158 – mẫu A): "Lớp của tôi · Công cụ dạy học · Giáo án (sắp có)" trên thanh trên; điện thoại (≤ 760 px) 3 mục thành hàng tab ngay dưới.
     Màn chữa bài / tổng kết (khít chiều cao màn hình) không có hàng tab: điện thoại chỉ giữ nút "Lớp của tôi" như nút Trang chủ trước đây. */
  function header() {
    var atHome = /^#?\/?$/.test(location.hash), f = document.createDocumentFragment(), khit = /^#?\/?(chua|tongket)\//.test(location.hash);
    var h = thanhTren(); f.appendChild(h);
    if (!khit) { h.classList.add("withtabs"); f.appendChild(el("nav.tabs2", { "aria-label": "Mục chính" }, mucLop(atHome, "a", "Lớp của tôi"), mucCongCu("a.cc", "Công cụ"), mucDe("a", "Đề"), mucGiaoAn("a"))); }
    return f;
  }
  function mucLop(on, tag, chu) { return el(tag + (on ? ".on" : ""), { href: "#/", title: "Lớp của tôi", "aria-current": on ? "page" : null, on: { click: function (e) { e.preventDefault(); go("#/"); } } }, ic("luoi"), el("span.hl-t", chu)); }
  /* #171 (CHOT #168): "Đề của tôi" – giáo viên tự tạo đề (js/tu-tao-de.js). Máy chủ chưa có 4.17 thì màn tự báo "chưa bật". */
  function mucDe(tag, chu) { var on = /^#?\/?(de-cua-toi|tao-de|de-gv)/.test(location.hash); return el(tag + (on ? ".on" : ""), { href: "#/de-cua-toi", title: "Đề của tôi", "aria-current": on ? "page" : null, on: { click: function (e) { e.preventDefault(); go("#/de-cua-toi"); } } }, ic("sach"), el("span.hl-t", chu)); }
  function showTuTao(man, id, goiY, tuKn) {
    var host = el("main.wrap.td-host"), boss = G.user && G.user.role !== "teacher";
    page("tutao", [header(), host]);
    if (!window.TuTaoDe) { host.appendChild(el("p", "Thiếu js/tu-tao-de.js")); return; }
    var nav0 = NAV;
    // lớp mặc định = khối của lớp đầu tiên giáo viên dạy (CHOT: "mặc định lớp đang dạy")
    UI.call("listMyClasses", G.token).then(function (r) { var ds = Array.isArray(r) ? r : (r && (r.classes || r.lop)) || []; var c0 = ds.filter(function (c) { return c && c.grade; })[0]; return c0 ? String(c0.grade) : ""; }, function () { return ""; }).then(function (lop) {
      if (nav0 !== NAV) return;
      var ctx = { token: G.token, user: G.user, go: go, lop: (tuKn && tuKn.lop) || lop || "2", tuKn: tuKn || null };   // #205
      if (man === "gv" && boss) return TuTaoDe.deGv(host, ctx);
      if (man === "tao") return TuTaoDe.trinhTao(host, ctx, id && id !== "moi" ? id : null, goiY || null);
      if (boss) host.appendChild(el("p", el("a", { href: "#/de-gv" }, "Đề giáo viên tạo (mọi giáo viên) ›")));
      var h2 = el("div"); host.appendChild(h2); TuTaoDe.deCuaToi(h2, ctx);
    });
  }
  /* #182: "Giáo án" → #/giao-an (js/giao-an.js): cô chọn lớp mình dạy → giáo án GA11 của chặng lớp đó, mở PDF ngay trong TestHub. PDF chỉ đến từ máy chủ
     sau đăng nhập (Code.gs 4.18 getGiaoAn kiểm chặng) – không có giáo án nào trong web. Máy chủ < 4.18 → mục mờ + "chưa bật" (đọc contract warmUp như Công cụ). */
  var GA = window.GiaoAn && typeof Store.warmUp === "function" ? null : false;
  function veGA(a) {
    var tat = GA === false, p = a.querySelector(".soonpill"); a.classList.toggle("soon", tat);
    if (tat) { a.removeAttribute("href"); a.setAttribute("role", "button"); a.tabIndex = 0; a.title = "Giáo án – chưa bật"; if (!p) a.appendChild(el("span.soonpill", "chưa bật")); }
    else { a.href = "#/giao-an"; a.removeAttribute("role"); a.title = "Giáo án"; if (p) p.remove(); }
    return a;
  }
  function mucGiaoAn(tag) {
    var on = /^#?\/?giao-an/.test(location.hash);
    return veGA(el(tag + ".ga-muc" + (on ? ".on" : ""), { "aria-current": on ? "page" : null, on: { click: function (e) { e.preventDefault(); if (GA === false) { UI.toast("Giáo án chưa bật (máy chủ cần bản 4.18)", "warn"); return; } go("#/giao-an"); } } },
      ic("sach"), el("span.hl-t", "Giáo án")));
  }
  function showGiaoAn() {
    var host = el("main.wrap.ga-host"); page("giaoan", [header(), host]);
    if (!window.GiaoAn) { host.appendChild(el("p", "Thiếu js/giao-an.js")); return; }
    GiaoAn.man(host, { token: G.token, user: G.user });
  }
  /* Máy chủ có Công cụ dạy học (Code.gs ≥ 4.16) chưa? Đọc `contract` của lượt warmUp mà store đã tự gọi khi trang mở (không gọi thêm).
     Chưa có → mục mờ + "chưa bật", bấm chỉ hiện lời nhắn. Hỏi không được (mạng) → để như bật, trang cong-cu.html tự báo. */
  var CC = typeof Store.congCu === "function" && typeof Store.warmUp === "function" ? null : false;
  if (CC === null || GA === null) { try { Store.warmUp().then(function (r) {
    var c = /^(\d+)\.(\d+)$/.exec(String((r && r.contract) || "")); if (!c) return;
    if (GA === null) { GA = +c[1] > 4 || (+c[1] === 4 && +c[2] >= 18); Array.prototype.forEach.call(document.querySelectorAll(".top .ga-muc, .tabs2 .ga-muc"), veGA); }   // #182
    if (CC === null) { CC = +c[1] > 4 || (+c[1] === 4 && +c[2] >= 16); Array.prototype.forEach.call(document.querySelectorAll(".top .cc, .tabs2 .cc"), veCC); }
  }, function () {}); } catch (e) {} }
  function veCC(a) {
    var tat = CC === false, p = a.querySelector(".soonpill"); a.classList.toggle("soon", tat);
    if (tat) { a.removeAttribute("href"); a.setAttribute("role", "button"); a.tabIndex = 0; a.title = "Công cụ dạy học – chưa bật"; if (!p) a.appendChild(el("span.soonpill", "chưa bật")); }
    else { a.href = "cong-cu.html"; a.title = "Công cụ dạy học"; if (p) p.remove(); }
    return a;
  }
  function mucCongCu(tag, chu) {
    return veCC(el(tag, { on: { click: function (e) { if (CC === false) { e.preventDefault(); UI.toast("Công cụ dạy học chưa bật", "warn"); } } } }, ic("bang"), el("span.hl-t", chu)));
  }
  function crumb(parts) {
    var c = el("div.crumb");
    parts.forEach(function (p, i) {
      if (i) c.appendChild(ic("chev"));
      c.appendChild(i === parts.length - 1 ? el("b", p[0]) : el("a", { href: p[1] }, p[0]));
    });
    return c;
  }
  function page(cls, nodes) { document.body.className = "gv " + cls; UI.clear(app); nodes.forEach(function (n) { if (n) app.appendChild(n); }); wrapTables(app); }
  /* #78: bảng rộng (20 chấm câu, bảng so đáp án…) trên điện thoại cuộn ngang TRONG khung của nó, không kéo cả trang sang ngang.
     Bảng vẽ sau khi máy chủ trả lời → theo dõi #app, bọc mọi table.t chưa bọc vào div.tscroll (quan-ly.js tự bọc .qscroll – bỏ qua). */
  function wrapTables(root) {
    Array.prototype.forEach.call(root.querySelectorAll("table.t"), function (t) {
      var p = t.parentNode; if (!p || p.classList.contains("tscroll") || p.classList.contains("qscroll")) return;
      var w = document.createElement("div"); w.className = "tscroll"; p.insertBefore(w, t); w.appendChild(t);
    });
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { wrapTables(app); return; }
  }).observe(app, { childList: true, subtree: true });
  /* D45-1: một trang đăng nhập chung, phiên nhớ trên máy (localStorage "apptest.login.v4", hợp đồng 4) dùng chung với student.html.
     Chỗ lưu chưa có bản 4 (store-mock 3.x) → giữ phiên riêng "apptest.gv" như cũ. */
  var V4 = typeof Store.savedLogin === "function";
  function logout() {
    if (window.NhatKy && G.token) { try { NhatKy.ghi("dang_xuat"); NhatKy.chotGio(); NhatKy.guiNgay(); } catch (e) {} }   /* #216 D123 */
    try { Object.keys(LS).forEach(function (k) { if (k.indexOf("apptest.home.cls.") === 0) LS.removeItem(k); }); } catch (e) {}   /* #216: danh sách lớp nhớ */
    var t = G.token; LS.removeItem("apptest.gv"); G.token = null; G.user = null; C = {};
    try { if (window.GiaoAn && typeof GiaoAn.xoaKho === "function") GiaoAn.xoaKho(); } catch (e) {}   // #193: đăng xuất → xoá giáo án đã lưu trên máy
    if (V4) { try { if (typeof Store.logout === "function") Store.logout(t); else Store.forgetLogin(); } catch (e) {} }
    location.hash = "#/"; showLogin();
  }
  function useLogin(r) {
    if (r.home === "student") { location.replace(APP_CONFIG.studentUrl || "student.html"); return false; }   // tài khoản học sinh mở nhầm trang cô
    G.token = r.token; G.user = r.user; if (!V4) LS.setItem("apptest.gv", JSON.stringify(G)); return true;
  }
  function onFail(box) { return function (e) { if (UI.errCode(e) === "BAD_TOKEN") return logout(); if (box) { UI.clear(box); box.appendChild(el("p.err", errText(e))); } else toastErr(e); }; }
  function canAct() { return G.user && G.user.role !== "admin"; }            // host phòng thi live: cô / thầy phụ trách (admin: không)
  function canAssign() { return !!G.user; }                                     // #66 (D72, Code.gs 4.6): giao bài về nhà – cả admin

  /* ---------- T1 đăng nhập ---------- */
  function showLogin() {
    clearAll();
    if (APP_CONFIG.loginUrl) { location.replace(APP_CONFIG.loginUrl); return; }   // trang đăng nhập chung của 🎨 (#28), nếu cấu hình
    var u = el("input.input#tu", { autocomplete: "username", autocapitalize: "none", spellcheck: "false" });
    var p = el("input.input#tp", { type: "password", autocomplete: "current-password" });
    var er = el("p.err"), b = el("button.gb.primary.big", { type: "submit" }, "Đăng nhập");
    var f = el("form.logincard", { on: { submit: function (e) {
      e.preventDefault(); er.textContent = ""; b.disabled = true;
      UI.call("login", V4 ? { username: u.value.trim(), password: p.value } : { role: "teacher", username: u.value.trim().toLowerCase(), password: p.value }).then(function (r) {
        if (!r || r.ok === false) throw r || {};
        if (useLogin(r)) route();
      }).then(null, function (x) { er.textContent = errText(x); b.disabled = false; });
    } } }, el("div.logo", UI.svg(LOGO), el("span", APP_NAME)),
      el("div.fld", el("label.lbl", { for: "tu" }, "Tên đăng nhập"), u), el("div.fld", el("label.lbl", { for: "tp" }, "Mật khẩu"), p), b, er);
    page("t-login", [el("main.skyin", stars(140, 1440, 900, 7), f)]);
    u.focus();
  }

  /* ---------- T2 trang chủ ---------- */
  function rejoinBand(c) {
    var o = c.openRoom, ring = UI.ring();
    var left = o.endsAt ? o.endsAt - Date.now() : null;
    if (o.startsAt && o.endsAt) ring._set(Math.max(0, (o.endsAt - Date.now()) / (o.endsAt - o.startsAt))); else ring._set(1);
    var state = o.phase === "waiting" ? "đang chờ các bạn vào" : o.phase === "ended" ? "đã kết thúc" : "đang làm bài" + (left > 0 ? " · còn " + Math.ceil(left / 60000) + " phút" : "");
    var mine = o.canControl, stuck = mine && o.status !== "ended" && (o.phase === "waiting" || o.status === "waiting" || (o.endsAt && left <= 0));
    if (stuck && o.phase !== "waiting" && o.status !== "waiting") state = "đã hết giờ";
    return el("section.rejoin" + (stuck ? ".stuck" : ""), stars(26, 1440, 120, 3), ring,
      el("div", el("b", stuck ? "Phòng " + fmtCode(o.code) + " vẫn đang mở – Kết thúc?" : c.name + " đang có phòng mở"),
        el("p", (stuck ? c.name + " · " : "") + shortTitle(o.testTitle) + " · " + state + (mine ? "" : " · " + (o.hostName || "") + " đang điều khiển"))),
      el("div.sp"), stuck ? el("button.gb.big.endnow", { type: "button", on: { click: function () { endStuck(o); } } }, ic("stop"), "Kết thúc") : null,
      el("a.gb.yel.big", { href: "#/phong/" + o.code }, mine ? "Vào lại" : "Xem", ic("chev")));
  }
  function fmtCode(code) { var c = String(code || ""); return /^\d{6}$/.test(c) ? c.slice(0, 3) + " " + c.slice(3) : c; }
  /* D46b: phòng Host rồi quên (chưa Start, hoặc đã hết giờ) – cô kết thúc ngay từ trang chủ / trang lớp. Kết quả vẫn xem được dù không bấm. */
  function endStuck(o) {
    var v = sheet("Kết thúc phòng " + fmtCode(o.code) + "?", el("p", shortTitle(o.testTitle)),
      [el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Chưa"),
        el("button.gb.danger.solid.big", { type: "button", on: { click: function (e) {
          e.currentTarget.disabled = true; v._close();
          api("endAll", o.code, { force: true }).then(function () { drop("cls:"); drop("rooms:"); UI.toast("Đã kết thúc phòng " + fmtCode(o.code), "good"); route(); }, toastErr);
        } } }, ic("stop"), "Kết thúc")], true);
  }
  function showHome() {
    var boss = G.user.role !== "teacher";
    var QL = boss && window.QuanLy && QuanLy.isBoss(G.user) ? QuanLy : null;   // #49 (D55): admin + thầy phụ trách – trang chủ xếp theo thầy cô
    var body = el("div", el("p.loading", "Đang tải…")), chips = el("div.chips");
    var sel = QL ? "" : LS.getItem("apptest.gv.teacher") || "";
    page("t-home", [header(), el("main.wrap", el("div.titlerow", el("h1", boss ? "Tất cả các lớp" : "Lớp của tôi"), QL ? [el("div.sp"), QL.homeButtons(X)] : null), boss && !QL ? chips : null, body)]);
    /* #216 (6c): nhớ danh sách lớp lần trước trên máy (tên lớp, sĩ số – không có bài làm) → trang chủ hiện NGAY, rồi làm mới từ máy chủ.
       Bản nhớ không vẽ dải "Phòng đang mở" (có thể đã cũ). Đăng xuất → xoá. */
    var HK = "apptest.home.cls." + ((G.user && G.user.id) || "") + "." + sel, veNho = false;
    function nhoLop(list) { try { LS.setItem(HK, JSON.stringify(list.map(function (c) { return { id: c.id, name: c.name, grade: c.grade, nStudents: c.nStudents, teacherName: c.teacherName }; }))); } catch (e) {} }
    if (!QL) { try { var sn = JSON.parse(LS.getItem(HK) || "null"); if (sn && sn.length) { veNho = true; flat(sn, true); } } catch (e) {} }
    function paint() {
      if (QL && QL.truoc) QL.truoc(X);
      myClasses(sel).then(function (list) {
        nhoLop(list);
        if (QL) return QL.home(X, body, list).then(function () { list.forEach(function (c) { testsFor(c.id).catch(function () {}); }); },
          function (e) { if (UI.errCode(e) === "BAD_TOKEN") throw e; flat(list); });   // máy chủ chưa 4.3 → bảng cũ
        flat(list);
      }).then(null, veNho ? function (e) { if (UI.errCode(e) === "BAD_TOKEN") return logout(); toastErr(e); } : onFail(body));
    }
    function flat(list, nho) {
        UI.clear(body);
        if (nho) body.setAttribute("data-nho", "1"); else body.removeAttribute("data-nho");
        list.filter(function (c) { return c.openRoom; }).forEach(function (c) { body.appendChild(rejoinBand(c)); });
        var g = el("div.ctiles");   // #62 (M26): ô lớp – bấm ô là vào lớp (bỏ nút "Mở lớp")
        list.forEach(function (c) { g.appendChild(classTile(c, boss)); });
        body.appendChild(list.length ? g : el("p.mut", "Chưa có lớp."));
        list.forEach(function (c) { testsFor(c.id).catch(function () {}); });   // tải trước
    }
    if (boss && !QL) {
      api("listTeachers").then(function (ts) {
        function chip(id, label, n) {
          return el("button.gchip" + (sel === id ? ".on" : ""), { type: "button", on: { click: function () { sel = id; LS.setItem("apptest.gv.teacher", id); UI.clear(chips); draw(); body.appendChild(el("p.loading", "Đang tải…")); paint(); } } }, label, n != null ? el("small", n + " lớp") : null);
        }
        function draw() { chips.appendChild(chip("", "Tất cả")); ts.forEach(function (t) { chips.appendChild(chip(t.id, t.name, (t.classIds || []).length)); }); }
        draw();
      }, function () {});
    }
    paint();
    /* #157 (#98 mục 2): trang chủ cô KHÔNG tải lại mỗi vài giây – giãn ≥ 60 s; tab ẩn thì thôi; quay lại tab (sau ≥ 60 s) thì tải ngay */
    var lastPaint = Date.now(), paint0 = paint; paint = function () { lastPaint = Date.now(); return paint0.apply(null, arguments); };
    every(function () { if (document.hidden || Date.now() - lastPaint < 55000) return; drop("cls:"); if (QL) QL.drop(); paint(); }, 60000);
    var onVis = function () { if (!document.hidden && Date.now() - lastPaint >= 60000) { drop("cls:"); if (QL) QL.drop(); paint(); } };
    document.addEventListener("visibilitychange", onVis); keyOff.push(function () { document.removeEventListener("visibilitychange", onVis); });
  }

  /* #62 (M26): ô lớp ở trang chủ (cô; thầy phụ trách / admin qua quan-ly.js) – tên, sĩ số, bài gần nhất; cả ô là link vào lớp. */
  function classTile(c, showTeacher) {
    var o = c.openRoom, last = el("span.cl", "");
    roomsOf(c.id).then(function (rs) { var r = rs.filter(function (x) { return x.status === "ended" && x.mode !== "home"; })[0]; last.textContent = r ? shortTitle(r.testTitle) + " · " + ddmm(r.endedAt || r.createdAt) : "Chưa thi bài nào"; }, function () {});
    return el("a.ctile", { href: "#/lop/" + c.id, "data-id": c.id },
      el("b.cn", c.name), el("span.cm", (showTeacher && c.teacherName ? c.teacherName + " · " : "") + (c.nStudents != null ? c.nStudents + " bạn" : "")),
      o ? el("span.cnow", el("span.pill.live", o.canControl ? "Phòng đang mở" : (o.hostName || "") + " đang host")) : null, last);
  }

  /* ---------- T3 trang lớp ---------- */
  function classInfo(cid) {
    return myClasses("").then(function (list) {
      var c = list.filter(function (x) { return x.id === cid; })[0];
      if (c) return c;
      drop("cls:"); return myClasses("").then(function (l2) { return l2.filter(function (x) { return x.id === cid; })[0] || { id: cid, name: cid, canHost: false }; });
    });
  }
  function kidsOf(cid) { return roster().then(function (l) { var c = l.filter(function (x) { return x.id === cid; })[0]; return c ? c.students : []; }); }
  function dotsOf(marks, nd) {
    var s = el("span.dots");
    (marks || []).forEach(function (m, i) { s.appendChild(el("i" + (m == null || m.correct == null ? "" : m.correct ? ".ok" : nua(m) ? ".nua" : ".sai") + (i && i % 5 === 0 ? ".g" : ""))); });
    return s;
  }
  /* #55 (D58, Code.gs 4.4): điểm lẻ viết kiểu Việt "5,5"; câu nhiều ô đúng một phần (marks[].points > 0) chấm nửa xanh. */
  function diem(x) { return x == null ? "–" : String(Math.round(Number(x) * 100) / 100).replace(".", ","); }
  function nua(m) { return !!(m && m.correct === false && m.points > 0); }
  function scoreOf(s, rs) { return rs && rs.pointsMode && s.score != null ? s.score : (s.correct || 0); }   // đề lớp 3: số câu đúng như cũ
  function maxOf(rs, n) { return rs && rs.pointsMode && rs.maxScore != null ? rs.maxScore : n; }
  /* #183 (đề V1 GA11): câu có loaiDiem "vua_suc" / "thu_thach" → điểm VỪA SỨC + điểm THỬ THÁCH (mỗi câu 1 điểm, đúng / sai).
     Tính ở màn cô từ đúng / sai từng câu (studentResult.answers / roomStatus.marks) + loaiDiem của câu (getTest) – Code.gs giữ nguyên 4.18.
     dung: mảng true / false / null theo thứ tự đề. Đề không có loaiDiem → null (màn như cũ). */
  function vsTt(qs, dung) {
    if (!qs || !qs.some(function (q) { return q && q.loaiDiem; })) return null;
    var o = { vs: [0, 0], tt: [0, 0] };
    qs.forEach(function (q, i) { var k = q.loaiDiem === "thu_thach" ? "tt" : "vs"; o[k][1]++; if (dung[i] === true) o[k][0]++; });
    return o;
  }
  function vsTtChu(o) { return o ? "Vừa sức " + o.vs[0] + "/" + o.vs[1] + (o.tt[1] ? " · Thử thách " + o.tt[0] + "/" + o.tt[1] : "") : ""; }
  /* ---------- #205 (D109, D112, D113): "Ưu tiên dạy gì cho lớp này" – n bài gần nhất có kết quả (cả bài về nhà), 5 kỹ năng nhiều bạn sai.
     Ô tick → "Tạo đề kiểm tra" (mở Tạo đề với đúng các kỹ năng, mỗi kỹ năng 1 câu) / "Giao bài về nhà" (tạo đề như trên rồi giao cả lớp). ---------- */
  var UT_N = "apptest.gv.ut.n";
  var MF_MO = "apptest.gv.mf.mo", MF = { data: null, loi: null, p: null };   // #206: bảng kỹ năng ↔ Matific (tải 1 lần)
  function mfTai() {
    if (!MF.p) MF.p = fetch("data/matific-ky-nang.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { MF.data = j; return j; }, function (e) { MF.loi = e; MF.p = null; throw e; });
    return MF.p;
  }
  function lopCua(c, keys) {   // khối lớp cho đề: cột grade của lớp, không có thì theo mã kỹ năng (L3-… / SK-3A-… / SK-TTH-…)
    var k = khoiLop(c && c.grade); if (k) return k === "0" ? "TTH" : k;
    var m = /^(?:L(\d+)-|SK-(TTH|\d))/.exec((keys || [])[0] || ""); return m ? (m[1] ? (m[1] === "10" ? "TTH" : m[1].charAt(0)) : m[2]) : "";
  }
  function uuTien(host, cid, c, kids) {
    if (typeof Store.uuTienLop !== "function") return;
    var ST = { n: [2, 3, 5].indexOf(+LS.getItem(UT_N)) >= 0 ? +LS.getItem(UT_N) : 3, chon: {}, mo: {}, vd: {}, giai: {}, ban: false }, D = null, nav0 = NAV;
    var MS = { mo: LS.getItem(MF_MO) !== "0", the: {}, them: {}, ban: {} };   // #206: mục "Hoạt động Matific gợi ý" (mở / thu gọn nhớ ở máy)
    var sec = el("section.ut#ut"); host.appendChild(sec);
    function tai() {
      UI.clear(sec); sec.appendChild(dau()); sec.appendChild(el("p.loading", "Đang tải…"));
      apiRaw("uuTienLop", cid, ST.n).then(function (d) { if (nav0 !== NAV) return; D = d; ve(); }, function (e) {
        if (nav0 !== NAV) return;
        if (UI.errCode(e) === "UNKNOWN_FN") { sec.remove(); return; }   // máy chủ chưa có #205 → không hiện mục
        UI.clear(sec); sec.appendChild(dau()); sec.appendChild(el("p.err", errText(e)));
      });
    }
    function dau() {
      var so = el("div.ut-so", el("span.ut-lb", "Tính theo"));
      [2, 3, 5].forEach(function (n) { so.appendChild(el("button.ut-so-b", { type: "button", "aria-pressed": String(ST.n === n), "data-n": String(n), on: { click: function () { if (ST.n === n) return; ST.n = n; try { LS.setItem(UT_N, String(n)); } catch (e) {} ST.chon = {}; ST.mo = {}; ST.vd = {}; ST.giai = {}; tai(); } } }, n + " bài")); });
      so.appendChild(el("span.ut-lb", "gần nhất"));
      return el("div.ut-h", el("h2", "Ưu tiên dạy gì cho lớp này"), el("span.sp"), so);
    }
    function nguon() { return D.bai.map(function (b) { return shortTitle(b.title) + " (" + ddmm(b.at) + (b.nha ? ", ở nhà" : "") + ")"; }).join(" · "); }
    function ve() {
      UI.clear(sec); sec.appendChild(dau());
      if (!D.bai.length) { sec.appendChild(el("p.ut-trong", "Lớp chưa có bài nào có kết quả.")); return; }
      if (!D.list.length) { sec.appendChild(el("p.ut-trong", "Các bài gần nhất cả lớp làm đúng hết.")); return; }
      var chon = D.list.filter(function (g) { return ST.chon[g.key]; }), nK = D.nKids || kids.length;
      var ul = el("ul.ut-list");
      D.list.forEach(function (g, gi) {
        var pt = Math.round(g.ti * 100), id = "utcb-" + gi;
        function lat(o) { return function () { o[g.key] = !o[g.key]; ve(); }; }
        var cb = el("input.sk-cb", { type: "checkbox", id: id, "data-key": g.key, disabled: g.taoDuoc ? null : "disabled", title: g.taoDuoc ? null : "Kỹ năng này chưa tạo được câu", on: { change: function (e) { if (e.target.checked) ST.chon[g.key] = 1; else delete ST.chon[g.key]; ve(); } } });
        cb.checked = !!ST.chon[g.key];
        var li = el("li.sk" + (ST.chon[g.key] ? ".on" : ""),
          el("div.sk-row", cb, el("label.sk-name", { "for": id }, g.ten),
            el("span.sk-rate",
              el("button.sk-so.sk-pt", { type: "button", "aria-expanded": String(!!ST.giai[g.key]), on: { click: lat(ST.giai) } }, el("b", pt + "%")),
              el("button.sk-so.sk-luot", { type: "button", "aria-expanded": String(!!ST.giai[g.key]), on: { click: lat(ST.giai) } }, el("small", g.nBan + "/" + nK + " bạn sai · " + g.sai + "/" + g.tot + " lượt"))),
            el("span.sk-bar", el("i", { style: "width:" + pt + "%" }))),
          ST.giai[g.key] ? el("p.sk-giai", "Tính trên " + (D.bai.length > 1 ? D.bai.length + " bài gần nhất: " : "bài ") + nguon() + ". Có " + g.nCau + " câu thuộc kỹ năng này; mỗi bạn làm một câu là một lượt, cả lớp " + g.tot + " lượt, " + g.sai + " lượt chưa đúng = " + pt + "%. " + g.nBan + "/" + nK + " bạn sai ít nhất một câu.") : null,
          el("div.sk-tabs",
            el("button.sk-tab.sk-vd", { type: "button", "aria-expanded": String(!!ST.vd[g.key]), on: { click: lat(ST.vd) } }, (ST.vd[g.key] ? "▲ " : "▼ ") + "Câu ví dụ"),
            el("button.sk-tab.sk-ai", { type: "button", "aria-expanded": String(!!ST.mo[g.key]), on: { click: lat(ST.mo) } }, (ST.mo[g.key] ? "▲ " : "▼ ") + "Xem bạn nào sai")),
          ST.vd[g.key] && g.ex ? el("div.sk-ex", el("span.lb", "Câu " + g.ex.n + " · " + ddmm(g.ex.at) + (g.ex.nha ? " · ở nhà" : "") + " · " + g.ex.sai + "/" + g.ex.lam + " bạn chưa đúng"), g.ex.loi) : null);
        if (ST.mo[g.key]) {
          var kb = el("div.sk-kids");
          g.ban.forEach(function (k) {
            kb.appendChild(el("div.kr", avatar(k.avatar, k.ten, "xs"), el("a.kn", { href: "#/ban/" + cid + "/" + k.id }, k.ten),
              k.ws.map(function (w) { return el("span.qc" + (w.c === "p" ? ".p" : w.c === "x" ? ".x" : ""), "Câu " + w.n + " · " + ddmm(w.at) + (w.nha ? " · ở nhà" : "") + (w.c === "p" ? " · đúng một phần" : w.c === "x" ? " · bỏ trống" : "")); })));
          });
          if ((g.dungHet || []).length) kb.appendChild(el("p.kr-ok", "Làm đúng hết: " + g.dungHet.join(", ")));
          li.appendChild(kb);
        }
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      var n = chon.length, nt = n ? " (" + n + " câu)" : "", keys = chon.map(function (g) { return g.key; });
      /* #208 (M207): cả hai nút đều MỞ màn soạn đề (n câu theo các kỹ năng đã tick) – cô xem, đổi mức, thêm / bỏ câu, lưu – rồi mới giao */
      var soan = function (dich) { go("#/tao-de/moi?kn=" + encodeURIComponent(keys.join(",")) + "&lop=" + encodeURIComponent(lopCua(c, keys)) + "&lop-id=" + encodeURIComponent(cid) + "&dich=" + dich); };
      var bDe = el("button.gb.primary.ut-tao-b", { type: "button", disabled: n ? null : "disabled", on: { click: function () { soan("kt"); } } }, "Tạo đề kiểm tra" + nt);
      var bNha = el("button.gb.ut-nha-b", { type: "button", disabled: n && canAssign() && c.canAssign !== false ? null : "disabled", on: { click: function () { soan("nha"); } } }, ic("home"), "Giao bài về nhà" + nt);
      sec.appendChild(el("div.ut-tao", el("div.ut-nut", bDe, bNha)));
      var mf = el("div.mf-host"); sec.appendChild(mf); veMf(mf);   // #206
    }
    /* #206 (D118): "Hoạt động Matific gợi ý" dưới 5 kỹ năng – chỉ bài của đúng các kỹ năng lớp đang yếu (data/matific-ky-nang.json, dựng từ Sheet
       LIST CHÍNH tab Thẻ v2: khớp trước, gần sau). Kỹ năng không có bài → không hiện. Bấm bài → ảnh + "Học sinh làm gì" + link Matific + nút "Đã giao"
       (máy chủ danhDauDaGiao: mỗi lần bấm = 1 lần giao, ghi ngày giờ). Cô lớp mình, thầy phụ trách / admin mọi lớp (cùng quyền với Ưu tiên). */
    function mfDs() {   // [{g, ds:[{s, h, a}]}] – bài trùng giữa các kỹ năng chỉ hiện ở kỹ năng đầu
      var M = MF.data; if (!M) return [];
      var da = {}, out = [];
      D.list.forEach(function (g) {
        var raw = (M.kyNang || {})[g.key] || [];
        if (!raw.length && g.khung) g.khung.forEach(function (k) { raw = raw.concat((M.khung || {})[k] || []); });
        var ds = [];
        raw.forEach(function (x) { var a = M.hoatDong[x.s]; if (a && !da[x.s]) { da[x.s] = 1; ds.push({ s: x.s, h: x.h, a: a, g: x.g || "" }); } });   // #207: g = ghi chú bài gần
        if (ds.length) out.push({ g: g, ds: ds });
      });
      return out;
    }
    function lanGiao(s) { return ((D.daGiao || {})[s] || []); }
    function ngayGio(ms) { return ddmm(ms) + " " + hhmm(ms); }
    function veMf(host) {
      UI.clear(host);
      if (!MF.data) { if (!MF.loi) mfTai().then(function () { if (nav0 === NAV && host.isConnected) veMf(host); }, function () {}); return; }
      var ds = mfDs(); if (!ds.length) return;
      var nBai = ds.reduce(function (t, x) { return t + x.ds.length; }, 0);
      var box = el("div.mf" + (MS.mo ? ".on" : ""));
      box.appendChild(el("button.mf-h", { type: "button", "aria-expanded": String(MS.mo), on: { click: function () { MS.mo = !MS.mo; try { LS.setItem(MF_MO, MS.mo ? "1" : "0"); } catch (e) {} veMf(host); } } },
        el("span.mf-mui", MS.mo ? "▲" : "▼"), el("span.mf-tit", "Hoạt động Matific gợi ý"), el("small", nBai + " hoạt động · " + ds.length + " kỹ năng")));
      if (MS.mo) ds.forEach(function (x) {
        var g = x.g, them = MS.them[g.key], hien = them ? x.ds : x.ds.slice(0, 3);
        var grid = el("div.mf-grid");
        hien.forEach(function (it) { grid.appendChild(mfThe(it, g, host)); });
        box.appendChild(el("div.mf-kn", el("h3", g.ten), grid,
          x.ds.length > 3 ? el("button.mf-them", { type: "button", on: { click: function () { MS.them[g.key] = !them; veMf(host); } } }, them ? "Thu gọn" : "Xem thêm " + (x.ds.length - 3) + " hoạt động") : null));
      });
      host.appendChild(box);
    }
    function mfThe(it, g, host) {   // #208 (M207): bấm thẻ không phóng to thẻ; chỉ bấm ảnh → ảnh to trên lớp phủ
      var a = it.a, s = it.s, ls = lanGiao(s), n = ls.length;
      var anh = a.anh ? el("button.mf-anh-b", { type: "button", "aria-label": "Xem ảnh to", on: { click: function () { mfZoom(a); } } },
        el("img.mf-anh", { src: a.anh, alt: "", loading: "lazy", on: { error: function (e) { e.target.parentNode.replaceWith(theChu(a)); } } })) : theChu(a);
      var b = el("button.gb.sm.mf-giao", { type: "button", disabled: MS.ban[s] ? "disabled" : null, on: { click: function () { daGiao(s, host); } } }, MS.ban[s] ? "Đang ghi…" : "Đã giao");
      return el("article.mf-it" + (n ? ".da" : ""), { "data-s": s },
        el("div.mf-dau", anh, el("span.mf-ten", a.ten), el("span.mf-kn2", g.ten), it.g ? el("span.mf-gan", it.g) : null,
          n ? el("span.mf-pill", { title: ls.map(function (x) { return "Lần " + x.lan + " · " + ngayGio(x.at) + (x.ten ? " · " + x.ten : ""); }).join("\n") }, "Đã giao" + (n > 1 ? " " + n + " lần" : "") + " · " + ddmm(ls[n - 1].at)) : null),
        el("div.mf-nut", el("a.gb.sm.mf-link", { href: a.link, target: "_blank", rel: "noopener" }, "Mở trên Matific ↗"), b));
    }
    function mfZoom(a) {   // lớp phủ ảnh to: chạm ra ngoài, ✕ hoặc Esc để đóng
      var dong = el("button.mf-z-x", { type: "button", "aria-label": "Đóng" }, "✕");
      var v = el("div.mf-zoom", { role: "dialog", "aria-modal": "true", "aria-label": a.ten },
        el("figure.mf-z-in", dong, el("img.mf-z-img", { src: a.anh, alt: a.ten }), el("figcaption", el("b", a.ten), a.lam ? el("span", a.lam) : null)));
      function tat() { v.remove(); document.removeEventListener("keydown", phim); }
      function phim(e) { if (e.key === "Escape") tat(); }
      v.addEventListener("click", function (e) { if (e.target === v) tat(); });
      dong.addEventListener("click", tat); document.addEventListener("keydown", phim);
      document.body.appendChild(v); dong.focus();
    }
    function theChu(a) {   // bài không có ảnh: thẻ chữ (tên trò + biểu tượng)
      return el("span.mf-anh.mf-chu", ic("play"), el("b", String(a.ten || "").split(" – ")[0]));
    }
    function daGiao(s, host) {
      MS.ban[s] = true; veMf(host);
      apiRaw("danhDauDaGiao", cid, s).then(function (r) {
        MS.ban[s] = false; D.daGiao = r.daGiao || D.daGiao; if (nav0 !== NAV) return;
        veMf(host); var l = r.lich || []; UI.toast("Đã ghi: giao lần " + l.length + " · " + ngayGio((l[l.length - 1] || {}).at), "good");
      }, function (e) {
        MS.ban[s] = false; if (nav0 !== NAV) return; veMf(host);
        UI.toast(UI.errCode(e) === "UNKNOWN_FN" ? "Máy chủ chưa có nút Đã giao (#206)" : errText(e), "warn");
      });
    }
    tai();
  }
  function showClass(cid) {
    var head = el("div"), left = el("section", el("h2", "Học sinh"), el("p.loading", "Đang tải…")), right = el("section", el("h2", "Bài đã thi"), el("p.loading", "Đang tải…"));
    var QL = window.QuanLy && QuanLy.isBoss(G.user) ? QuanLy : null, mg = el("div.qmount");   // #49 (D55): admin + thầy phụ trách – thêm học sinh, mật khẩu
    var utBox = el("div.ut-host");   // #205: "Ưu tiên dạy gì cho lớp này"
    page("t-class", [header(), el("main.wrap", crumb([["Các lớp", "#/"], ["…", ""]]), head, el("div.two", left, right), utBox, QL ? mg : null)]);
    Promise.all([classInfo(cid), kidsOf(cid), roomsOf(cid)]).then(function (r) {
      var c = r[0], kids = r[1], rooms = r[2];
      app.querySelector(".crumb b").textContent = c.name;
      UI.clear(head);
      if (c.openRoom) head.appendChild(rejoinBand(c));
      var btns = el("div.titlerow");
      if (canAct())
        btns.appendChild(el("button.gb.primary.big", { type: "button", disabled: c.canHost === false && !c.openRoom ? null : null, on: { click: function () {
          if (c.openRoom) return go("#/phong/" + c.openRoom.code);
          go("#/lop/" + cid + "/de");
        } } }, ic("play"), "Làm test trên lớp"));
      if (canAssign() && c.canAssign !== false) btns.appendChild(el("a.gb.big", { href: "#/lop/" + cid + "/nha" }, ic("home"), "Giao bài về nhà"));
      if (QL) { QL.classButtons(X, cid).forEach(function (b) { btns.appendChild(b); }); QL.classPanel(X, cid, mg); }
      head.appendChild(el("div.classhead", el("div", el("h1", c.name), el("p.sub", (c.teacherName ? c.teacherName + " · " : "") + kids.length + " bạn")), el("div.sp"), btns));
      // Bài đã thi (+ bài về nhà)
      UI.clear(right); right.appendChild(el("h2", "Bài đã thi"));
      var tb = el("tbody"), rows = [];
      rooms.forEach(function (x) {
        var home = x.mode === "home", t0 = home ? x.createdAt : x.startsAt || x.createdAt, over = !home && x.status !== "ended" && x.endsAt && x.endsAt < Date.now();
        rows.push({ at: x.createdAt, node: el("tr",
          el("td", el("b", ddmm(t0)), " ", home ? el("span.pill.home", "ở nhà") : el("span.mut", hhmm(t0))), el("td", shortTitle(x.testTitle)),
          el("td", x.status === "ended" || home ? [x.nSubmitted + "/" + x.nStudents, " ", x.status !== "ended" ? el("span.pill.live", "đang mở") : null] : el("span.pill.live", "đang mở"), x.nAlerts ? [" ", el("span.pill.warn", "⚠")] : null),
          el("td.r", el("a.gb.sm", { href: home ? "#/nha/" + x.code : x.status === "ended" || over ? "#/bai/" + x.code : "#/phong/" + x.code }, x.status === "ended" || home || over ? "Xem lại" : "Vào lại"))) });
      });
      rows.sort(function (a, b) { return b.at - a.at; });
      /* #208 (M207): chỉ 5 bài gần nhất, "Xem thêm" mới hiện hết */
      var BT_N = 5, btHet = false, btNut = el("button.gb.sm.bt-them", { type: "button", on: { click: function () { btHet = !btHet; veBt(); } } });
      var veBt = function () {
        UI.clear(tb);
        (btHet ? rows : rows.slice(0, BT_N)).forEach(function (x) { tb.appendChild(x.node); });
        btNut.textContent = btHet ? "Thu gọn" : "Xem thêm " + (rows.length - BT_N) + " bài";
      };
      veBt();
      if (!rows.length) tb.appendChild(el("tr.empty-row", el("td", { colspan: "4" }, "Chưa có bài nào.")));
      right.appendChild(el("table.t", el("thead", el("tr", el("th", "Ngày"), el("th", "Đề"), el("th", "Đã làm"), el("th"))), tb));
      if (rows.length > BT_N) right.appendChild(el("div.bt-more", btNut));
      // Học sinh: tóm tắt kỹ năng trên lộ trình (D50, #37-1) – chấm theo tuần (vững / đang lên / cần ôn / chưa kiểm) + số kỹ năng vững / cần ôn
      var paintKids = function (S) {
        UI.clear(left); left.appendChild(el("h2", "Học sinh"));
        var kb = el("tbody");
        kids.forEach(function (k) {
          var m = S && S.by[k.id], wk = el("div.wk"), nv = 0, no = 0;
          if (S) S.W.forEach(function (w) {
            var c = m && m.w[w.w], L = c ? lvOf(c.c, c.t) : "x";
            wk.appendChild(el("i." + L + (S.cur && w.w === S.cur ? ".cur" : ""), { title: "Tuần " + w.w + (w.name ? " · " + w.name : "") + (c ? " · " + c.c + "/" + c.t + " câu đúng" : " · chưa kiểm") }));
          });
          if (m) Object.keys(m.k).forEach(function (id) { var L = lvOf(m.k[id].c, m.k[id].t); if (L === "v") nv++; else if (L === "o") no++; });
          kb.appendChild(el("tr",
            el("td", el("div.who2", avatar(k.avatar, k.name, "sm"), el("a.ten", { href: "#/ban/" + cid + "/" + k.id }, k.name))),
            el("td", !S ? el("span.mut", "…") : m ? wk : el("span.mut", "chưa làm bài nào")),
            el("td.r", m ? el("span.lv.v", nv + " vững") : null), el("td.r", m && no ? el("span.lv.o", no + " cần ôn") : null)));
        });
        left.appendChild(el("table.t.kidsk", el("thead", el("tr", el("th", "Tên gọi"), el("th", "Kỹ năng theo tuần" + (S && S.W.length ? " (" + S.W.length + " tuần)" : "")), el("th.r", ""), el("th.r", ""))), kb));
      };
      var paintTiles = function () {   // #62 (M26): danh sách học sinh dạng ô, chỉ tên (bấm → Hồ sơ)
        UI.clear(left); left.appendChild(el("h2", "Học sinh"));
        var g = el("div.kidtiles");
        kids.forEach(function (k) { g.appendChild(el("a.kidtile", { href: "#/ban/" + cid + "/" + k.id }, avatar(k.avatar, k.name, "sm"), el("span.kn", k.name))); });
        left.appendChild(kids.length ? g : el("p.mut", "Lớp chưa có học sinh."));
      };
      if (SKILLS) { paintKids(null); classSkills(c, rooms).then(paintKids, function () { paintKids({ W: [], by: {} }); }); }
      else paintTiles();
      uuTien(utBox, cid, c, kids);   // #205
      testsFor(cid).then(function (ts) { var t0 = locDe(c, ts).ds[0]; if (t0) getTest(t0.id).catch(function () {}); }, function () {});   // tải trước cho chọn đề / chữa bài (#177: đề đầu của khối lớp)
    }, onFail(left));
  }

  /* ---------- T4 chọn đề + PDF + thời gian ---------- */
  /* D45-3, D45-5: không còn hướng dẫn nhiều bước trên màn – một PDF (🎨 #28) cô tự mở / chia sẻ khi cần. */
  var GUIDE_PDF = APP_CONFIG.guidePdf || "data/pdf/huong-dan-hoc-sinh.pdf";
  function guideLink() {
    var a = el("a.lnk.guide", { href: GUIDE_PDF, target: "_blank", rel: "noopener" }, ic("pdf"), "Hướng dẫn cho các con (PDF)"), yes = null;
    hasPdf(GUIDE_PDF).then(function (y) { yes = y; });
    a.addEventListener("click", function (e) { if (yes === false) { e.preventDefault(); UI.toast("Chưa có file hướng dẫn (PDF).", "warn"); } });
    return a;
  }
  /* D47: icon mỗi bạn – bộ hình chung của 🎨 (js/avatars.js → AVATARS.svg(id)); id trống / lạ → huy hiệu mặc định của bộ;
     chưa có file → vòng tròn chữ cái đầu (không vỡ màn). Hợp đồng 4.1: students[].avatar. */
  function avatar(id, name, size) {
    var n = el("span.av" + (size ? "." + size : ""));
    if (window.AVATARS && typeof AVATARS.svg === "function") n.innerHTML = AVATARS.svg(id || "", name || "");
    else { n.classList.add("av0"); n.textContent = String(name || "?").trim().slice(0, 1).toUpperCase(); }
    return n;
  }
  /* Mã phòng 6 số (hợp đồng 4) → "482 715", nửa sau màu vàng; mã cũ (chữ) giữ nguyên. */
  function codeNode(code, cls) {
    var c = String(code || "");
    return /^\d{6}$/.test(c) ? el("div." + (cls || "codebig"), c.slice(0, 3) + " ", el("span", c.slice(3))) : el("div." + (cls || "codebig"), c);
  }
  /* D44d: "Làm thử" – mở đúng màn con ở chế độ thử (🎨 #23: student.html?preview=<testId>), thao tác như con, không lưu. */
  function tryTest(testId) {
    if (!testId) return;
    var u; try { u = new URL("student.html?preview=" + encodeURIComponent(testId), APP_CONFIG.studentUrl || location.href).href; } catch (e) { u = "student.html?preview=" + encodeURIComponent(testId); }
    window.open(u, "_blank", "noopener");
  }
  function stepper(val, lo, hi, onChange) {
    var b = el("b", String(val)), minus, plusB;
    function set(v) { val = Math.max(lo, Math.min(hi, v)); b.textContent = String(val); minus.disabled = val <= lo; plusB.disabled = val >= hi; onChange(val); }
    minus = el("button", { type: "button", "aria-label": "Bớt 5 phút", on: { click: function () { set(val - 5); } } }, "−");
    plusB = el("button", { type: "button", "aria-label": "Thêm 5 phút", on: { click: function () { set(val + 5); } } }, "+");
    var n = el("span.stepper", minus, b, el("span", "phút"), plusB);
    n._set = set; setTimeout(function () { set(val); }, 0); return n;
  }
  function testList(tests, cur, onPick) {
    var ul = el("ul.tests");
    tests.forEach(function (t) {
      ul.appendChild(el("li" + (t.id === cur ? ".on" : ""), el("button", { type: "button", "data-id": t.id, on: { click: function () { onPick(t.id); } } },
        el("i.radio"), el("b", t.title), el("span.s", t.nQuestions + " câu · gợi ý " + (t.minutes || 40) + " phút"))));
    });
    return ul;
  }
  /* #78: Chọn đề trên điện thoại chờ máy chủ ~2–3 s ("Đang tải…", đo trên link thật 14/12). Máy nhớ tên lớp + danh sách đề lần trước
     (localStorage, theo tài khoản + lớp) → mở lại thấy NGAY; máy chủ trả lời sau mà khác (thêm / bớt đề) thì vẽ lại nếu cô chưa bấm gì.
     Lần đầu trên máy: khung xương (3 dòng xám) dưới chữ "Đang tải…". */
  var CKEY = "apptest.gv.chonde.v1";
  function chooseMem(cid, v) {
    try {
      var all = JSON.parse(LS.getItem(CKEY) || "{}"), k = (G.user && (G.user.id || G.user.username) || "") + "|" + cid;
      if (v === undefined) { var x = all[k]; return x && x.c && Array.isArray(x.tests) && Date.now() - x.at < 30 * 86400e3 ? x : null; }
      all[k] = { at: Date.now(), c: { id: v.c.id, name: v.c.name, grade: v.c.grade == null ? "" : v.c.grade }, tests: v.tests };   // #177: nhớ cả khối lớp (lọc đề)
      LS.setItem(CKEY, JSON.stringify(all));
    } catch (e) { return null; }
  }
  function chooseSig(c, tests) { return JSON.stringify([c && c.name, c && c.grade == null ? "" : String(c && c.grade), (tests || []).map(function (t) { return [t.id, t.title, t.nQuestions, t.minutes, t.pdfUrl || ""]; })]); }
  function showChoose(cid, qs) {
    var de0 = qs && qs.get("de");   // #208: đề vừa soạn từ "Ưu tiên dạy gì" → chọn sẵn
    var box = el("div", el("p.loading", "Đang tải…"), el("div.skel", { "aria-hidden": "true" }, el("i"), el("i"), el("i")));
    page("t-choose", [header(), el("main.wrap", crumb([["Các lớp", "#/"], ["…", "#/lop/" + cid], ["Làm test trên lớp", ""]]),
      el("div.titlerow", el("h1", "Chọn đề"), el("div.sp"), guideLink()), box)]);
    var mem = chooseMem(cid), drawn = null, touched = false;
    box.addEventListener("click", function () { touched = true; }, true);
    box.addEventListener("input", function () { touched = true; }, true);
    if (mem && !de0) { drawn = chooseSig(mem.c, mem.tests); draw(mem.c, mem.tests); }
    Promise.all([classInfo(cid), testsFor(cid)]).then(function (r) {
      chooseMem(cid, { c: r[0], tests: r[1] });
      if (drawn !== null && (drawn === chooseSig(r[0], r[1]) || touched)) return;   // đã vẽ từ bản nhớ, giống nhau (hoặc cô đang chọn) → giữ
      draw(r[0], r[1]);
    }, function (e) { if (drawn === null) onFail(box)(e); });
    var xemHet = false;
    function draw(c, all) {
      if (!document.body.classList.contains("t-choose") || !box.isConnected) return;   // #61: đã rời trang Chọn đề → không vẽ
      if (de0 && !touched && all.some(function (t) { return t.id === de0; }) && !locDe(c, all, xemHet).ds.some(function (t) { return t.id === de0; })) xemHet = true;
      var L = locDe(c, all, xemHet), tests = L.ds, bar = locBar(L, xemHet, function (v) { xemHet = v; touched = true; draw(c, all); });   // #177 (#162)
      var t0 = (de0 && !touched && tests.filter(function (t) { return t.id === de0; })[0]) || tests[0];
      var cur = t0 && t0.id, minutes = (t0 && t0.minutes) || 40;
      var a = app.querySelectorAll(".crumb a"); if (a[1]) a[1].textContent = c.name; app.querySelector("h1").textContent = "Chọn đề cho " + c.name;
      if (!tests.length) { UI.clear(box); box.appendChild(el("p.mut", L.k && all.length ? "Chưa có đề " + tenKhoi(L.k) + "." : "Chưa có đề cho lớp này.")); if (bar) box.appendChild(bar); return; }
      var listBox = el("div"), frame = el("iframe", { title: "Bản giấy của đề" }), name = el("b"), sug = el("span.mut"), nopdf = el("p.nopdf.hidden", "Đề này chưa có bản giấy.");
      var open = el("a.gb.sm", { target: "_blank", rel: "noopener" }, ic("ext"), "Mở tab mới"), dl = el("a.gb.sm", { download: "" }, ic("pdf"), "Tải PDF"), key = el("button.gb.sm", { type: "button", on: { click: function () { openKey(cur, key); } } }, ic("pdf"), "Đáp án (PDF)");
      var st = stepper(minutes, 5, 90, function (v) { minutes = v; });
      var choose = el("button.gb.primary.big", { type: "button", on: { click: function () {
        choose.disabled = true; choose.textContent = "Đang mở phòng…";
        api("openRoom", { classId: cid, testId: cur, minutes: minutes }).then(function (res) {
          drop("cls:"); drop("rooms:" + cid); if (window.NhatKy) NhatKy.ghi("mo_phong", { lop: cid, de: cur, phong: res.roomCode, phut: minutes }); go("#/phong/" + res.roomCode);
        }, function (e) {
          if (UI.errCode(e) === "ROOM_OPEN" && e.detail && e.detail.code) { UI.toast("Lớp đang có phòng mở – vào lại phòng đó.", "warn"); return go("#/phong/" + e.detail.code); }
          choose.disabled = false; choose.textContent = "Host"; UI.bao({ loai: "loi", tieuDe: "Chưa mở được phòng", chu: errText(e) === UI.errText(e) ? UI.loiLuu(e) : errText(e), nut: [{ ten: "Làm lại", chinh: true, fn: function () { choose.click(); } }] });   /* #216 */
        });
      } } }, "Host", ic("chev"));
      function pick(id) {
        cur = id; var t = tests.filter(function (x) { return x.id === id; })[0];
        UI.clear(listBox); listBox.appendChild(testList(tests, cur, pick));
        var url = pdfOf(t); open.href = url; dl.href = url;
        key.classList.add("hidden"); keyAvail(t).then(function (y) { if (cur === id) key.classList.toggle("hidden", !y); });
        hasPdf(url).then(function (yes) {
          if (cur !== id) return;
          [open, dl].forEach(function (x) { x.classList.toggle("hidden", !yes); });
          if (yes) { frame.classList.remove("hidden"); nopdf.classList.add("hidden"); frame.src = url + "#view=FitH"; }
          else { frame.classList.add("hidden"); nopdf.classList.remove("hidden"); frame.removeAttribute("src"); }
        });
        name.textContent = shortTitle(t.title); sug.textContent = "gợi ý " + (t.minutes || 40); st._set(t.minutes || 40);
        getTest(id).catch(function () {});
      }
      UI.clear(box);
      if (bar) box.appendChild(bar);
      box.appendChild(el("div.pick", listBox, el("div.pdfwrap", el("div.pdfbar", el("b", "Bản giấy"), el("div.sp"), open, dl, key), frame, nopdf)));
      box.appendChild(el("div.choosebar", el("span", name, el("span.mut", " · " + (t0.nQuestions || 20) + " câu")), el("div.sp"),
        el("span.lbl", "Thời gian làm bài"), st, sug, el("a.gb", { href: "#/lop/" + cid }, "Huỷ"),
        el("button.gb", { type: "button", on: { click: function () { tryTest(cur); } } }, ic("play"), "Làm thử"), choose));
      pick(cur);
    }
  }

  /* ---------- Phòng (D45-4): một trang – mã 6 số, ai đã vào, Start; đang làm: đếm ngược, tiến độ từng bạn, +5, Kết thúc ---------- */
  function roomPoll(code, ms, onData, onErr) {
    var busy = false, last = 0;
    function tick(force) {
      var gap = typeof ms === "function" ? ms() : ms;
      if (busy || (!force && Date.now() - last < gap - 200)) return;
      busy = true;
      api("roomStatus", code).then(function (r) { busy = false; last = Date.now(); onData(r); }, function (e) { busy = false; last = Date.now(); onErr(e); });
    }
    tick(true); every(function () { if (!document.hidden) tick(false); }, 1000);   // tab ẩn → không hỏi (💻 #22)
    var vis = function () { if (!document.hidden) tick(true); }; document.addEventListener("visibilitychange", vis); keyOff.push(function () { document.removeEventListener("visibilitychange", vis); });
    if (typeof Store.warmUp === "function") try { Store.warmUp({ code: code }); } catch (e) {}
    return function () { last = 0; tick(true); };
  }
  /* Kết thúc: hộp "N bạn chưa nộp" hiện NGAY từ roomStatus đang có trên màn (💻 #22), lệnh gửi nền. */
  /* #92: bấm Kết thúc → nút khoá + "Đang kết thúc…" ngay (endAll trên Google mất vài giây); lỗi → trả nút lại như cũ. */
  /* #95 (Code.gs 4.14): máy chủ có cờ "đã làm xong" (summary.nDoneWork) → bài trên lớp: hộp Kết thúc chỉ đếm bạn ĐANG LÀM
     (đã vào, chưa nộp, chưa làm xong); không còn ai → kết thúc luôn. Máy chủ < 4.14 (không có cờ) → như cũ ("N bạn chưa nộp bài"). */
  function hasDoneFlag(rs) { return !!(rs && rs.summary && typeof rs.summary.nDoneWork === "number" && rs.mode !== "home"); }
  function endFlow(code, rs, showNames, after, btn) {
    var DW = hasDoneFlag(rs);
    var left = (rs && rs.students || []).filter(function (s) { return DW ? s.joined && !s.submitted && !s.doneWork : !s.submitted; });
    function busy(on) {
      if (!btn) return;
      if (on) { btn._old = btn._old || Array.prototype.slice.call(btn.childNodes); UI.clear(btn); btn.appendChild(document.createTextNode("Đang kết thúc…")); }
      else if (btn._old) { UI.clear(btn); btn._old.forEach(function (n) { btn.appendChild(n); }); btn._old = null; }
      btn.disabled = !!on; btn.classList.toggle("busy", !!on); btn.setAttribute("aria-busy", on ? "true" : "false");
    }
    function go() {
      busy(true); UI.toast("Đang kết thúc…");
      api("endAll", code, { force: true }).then(function () { drop("rooms:"); drop("cls:"); after(); }, function (e) { busy(false); toastErr(e); });
    }
    if (!left.length) return go();
    var v = sheet("Kết thúc bài thi?", el("div", el("div.cnt", (DW ? "Còn " : "") + left.length + " bạn"), el("b", DW ? "đang làm. Vẫn kết thúc?" : "chưa nộp bài"),
      showNames ? el("div.names", left.map(function (s) { return el("span.pill.warn", s.name); })) : null),
      [el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Chờ thêm"),
        el("button.gb.danger.solid.big", { type: "button", on: { click: function (e) { e.currentTarget.disabled = true; v._close(); go(); } } }, ic("stop"), "Vẫn kết thúc")], true);
  }
  function showRoom(code) {
    var rs = null, sk = 0, mode = null, startingAt = 0, V = {};
    var RKEY = "apptest.gv.showres." + code, showRes = false;   // #82 (M30.4): "Hiện kết quả" mặc định TẮT, nhớ theo phòng
    try { showRes = localStorage.getItem(RKEY) === "1"; } catch (e) {}
    var peekK = null, peekInst = null, peekPen = null;           // #82 (M30.5): câu đang mở dưới bảng (chơi thử, không lưu) · #166: + bộ bút của màn chữa bài (nét chỉ nằm trên canvas máy này)
    function peekBo() { if (peekInst && peekInst.destroy) try { peekInst.destroy(); } catch (e) {} peekInst = null; if (peekPen) peekPen.off(); peekPen = null; document.body.classList.remove("peek-to"); }
    keyOff.push(peekBo);
    (function () { function f(e) { if (e.key === "Escape" && document.body.classList.contains("peek-to")) peekTo(false); } document.addEventListener("keydown", f); keyOff.push(function () { document.removeEventListener("keydown", f); }); })();
    function peekTo(on) {   // #166: câu phủ cả màn để cô hướng dẫn
      document.body.classList.toggle("peek-to", on); var b = V.peek && V.peek.querySelector(".peekbig"); if (!b) return;
      b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? "Thu nhỏ" : "Phóng to";
    }
    var strip = el("div"), titleRow = el("div.titlerow", el("h1", "…")), bar = el("section.hostbar"), body = el("div", el("p.loading", "Đang tải…"));
    var upd = el("span.upd", { title: "Làm mới", on: { click: function () { refresh(); } } }, "");
    page("t-room", [header(), strip, el("main.wrap", crumb([["Các lớp", "#/"], ["…", "#/"], ["…", ""]]), titleRow, bar, body)]);
    function now() { return Date.now() + sk; }
    function cc() { return rs && rs.canControl; }
    function paintHead() {
      var a = app.querySelectorAll(".crumb a"); a[1].textContent = rs.className || "Lớp"; a[1].href = "#/lop/" + rs.classId;
      app.querySelector(".crumb b").textContent = shortTitle(rs.testTitle);
      UI.clear(titleRow); titleRow.appendChild(el("h1", (rs.className ? rs.className + " · " : "") + shortTitle(rs.testTitle)));
      titleRow.appendChild(el("div.sp")); titleRow.appendChild(pdfBtns()); titleRow.appendChild(mode === "run" ? upd : el("span.mut", rs.nQuestions + " câu · " + rs.minutes + " phút"));
      UI.clear(strip);
      if (!cc()) strip.appendChild(el("div.ctl-strip.view", el("b", "CHỈ XEM"), el("span", (rs.hostName || "Người dạy") + " đang điều khiển phòng này.")));
    }
    /* #82 (M30.6): đang host vẫn mở được PDF đề + đáp án (tab mới) – như trang Chọn đề */
    var pdfBox = null;
    function pdfBtns() {
      if (pdfBox) return pdfBox;
      var de = el("a.gb.sm.pdf-de.hidden", { target: "_blank", rel: "noopener" }, ic("pdf"), "Đề (PDF)");
      var key = el("button.gb.sm.pdf-key.hidden", { type: "button", on: { click: function () { openKey(rs.testId, key); } } }, ic("pdf"), "Đáp án (PDF)");
      pdfBox = el("div.pdfbtns", de, key);
      testsFor(rs.classId).then(function (ts) { return (ts || []).filter(function (x) { return x.id === rs.testId; })[0] || { id: rs.testId }; }, function () { return { id: rs.testId }; }).then(function (t) {
        var url = pdfOf(t); de.href = url;
        hasPdf(url).then(function (y) { de.classList.toggle("hidden", !y); });
        keyAvail(t).then(function (y) { key.classList.toggle("hidden", !y); });
      });
      return pdfBox;
    }
    /* ---- chờ: mã to + ô từng bạn + Start ---- */
    function paintWait() {
      mode = "wait"; paintHead(); UI.clear(bar); UI.clear(body);
      bar.appendChild(el("div", el("span.lbl", "Mã phòng"), codeNode(rs.code || code)));
      bar.appendChild(el("div.sp"));
      if (cc()) {
        var start = el("button.startbig", { type: "button", on: { click: function () {
          start.disabled = true; startingAt = Date.now();
          var nowS = typeof Store.serverNow === "function" ? Store.serverNow() : now();   // vẽ 3-2-1 ngay (máy chủ cũng +12 giây), lấy giờ thật khi có trả lời
          var old = { status: rs.status, phase: rs.phase, startsAt: rs.startsAt, endsAt: rs.endsAt };
          Object.assign(rs, { status: "running", phase: "countdown", startsAt: nowS + 12000, endsAt: nowS + 12000 + (rs.minutes || 40) * 60e3 }); sk = nowS - Date.now(); paintRun();
          api("startRoom", code).then(function (r) { Object.assign(rs, r, { status: "running" }); sk = skew(r); paintTime(); }, function (e) { Object.assign(rs, old); paintWait(); toastErr(e); });
        } } }, ic("play"), "Start");
        bar.appendChild(when49(el("button.gb.cancelroom", { type: "button", on: { click: function (e) { cancelFlow(e.currentTarget); } } }, ic("x"), "Huỷ phòng")));   // #81 (M29): cạnh Start, màu phụ
        bar.appendChild(start);
      }
      V.seat = el("div.seat"); V.count = el("b"); V.total = el("span");
      body.appendChild(el("div.roomgrid", el("section", el("h2", "Các bạn trong lớp"), V.seat),
        el("aside.side2", el("span.lbl", "Đã vào phòng"), el("div.big2", V.count, V.total), guideLink())));
      paintSeats();
    }
    function paintSeats() {
      var S = rs.students, n = 0; UI.clear(V.seat);
      S.forEach(function (s) {
        if (s.joined) n++;
        V.seat.appendChild(el("div" + (s.joined ? ".on2" : ""), avatar(s.avatar, s.name), el("span.nm", s.name), el("small", s.joined ? "vào " + hhmm(s.joinedAt) : "chưa vào")));
      });
      V.count.textContent = String(n); V.total.textContent = "/" + S.length + " bạn";
    }
    /* #81 (M29, Code.gs 4.9): Huỷ phòng TRƯỚC Start – hỏi lại 1 lần → máy chủ xoá sạch (phòng + bài + sự kiện), các con đang chờ về ô gõ mã */
    function cancelFlow(btn) {
      var v = sheet("Huỷ phòng này?", el("p.cxmsg", "Các con đang chờ sẽ ra ngoài, không lưu gì."),
        [el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Không"),
          el("button.gb.danger.solid.big.cxyes", { type: "button", on: { click: function (e) {
            e.currentTarget.disabled = true; if (btn) btn.disabled = true; v._close(); UI.toast("Đang huỷ phòng…");
            var cid = rs && rs.classId;
            api("cancelRoom", code).then(function (r) { drop("rooms:"); drop("cls:"); drop("home"); UI.toast("Đã huỷ phòng", "good"); clearAll(); go("#/lop/" + ((r && r.classId) || cid || "")); },
              function (e2) { if (btn) btn.disabled = false; toastErr(e2); if (UI.errCode(e2) === "ROOM_STARTED") refresh(); });
          } } }, ic("x"), "Huỷ phòng")], true);
    }
    /* ---- đang làm: đếm ngược + bảng tiến độ ---- */
    function plus5() {
      if (rs.endsAt) { rs.endsAt += 5 * 60e3; paintTime(); }   // hiện ngay, máy chủ xác nhận sau
      api("extend", code, 5).then(function (r) { if (r && r.endsAt) { rs.endsAt = r.endsAt; paintTime(); } UI.toast("Đã thêm 5 phút", "good"); }, toastErr);
    }
    function paintRun() {
      mode = "run"; paintHead(); UI.clear(bar); UI.clear(body);
      V.ring = UI.ring(); V.num = el("b"); V.sub = el("small");
      bar.appendChild(el("div.cdown", V.ring, el("div", V.num, V.sub)));
      bar.appendChild(el("div.sp"));
      bar.appendChild(el("div.minicode", el("span.lbl", "Mã phòng"), codeNode(rs.code || code, "codebig.sm")));
      if (cc()) {
        bar.appendChild(el("button.gb", { type: "button", on: { click: plus5 } }, ic("plus"), "5 phút"));
        bar.appendChild(el("button.gb.danger.endbtn", { type: "button", on: { click: function (e) { endFlow(code, rs, true, endedNow, e.currentTarget); } } }, ic("stop"), "Kết thúc"));
      }
      V.status = el("section.status"); V.tbl = el("div.tblwrap"); V.peek = el("section.peek.hidden", { "aria-live": "polite" });
      body.appendChild(V.status); body.appendChild(V.tbl); body.appendChild(V.peek);
      V.tbl.addEventListener("click", function (e) {   // #82: bấm chấm (hoặc số câu ở đầu cột) → hiện câu đó dưới bảng
        var t = e.target && e.target.closest ? e.target.closest("[data-k]") : null;
        if (t) openPeek(Number(t.getAttribute("data-k")));
      });
      paintTime(); paintProgress();
    }
    function paintTime() {
      if (mode !== "run" || !rs) return;
      var t = now(), st = rs.startsAt || rs.startedAt;
      if (st && t < st) { V.ring._set(1); V.num.textContent = String(Math.ceil((st - t) / 1000)); V.sub.textContent = "sắp bắt đầu"; return; }
      var left = Math.max(0, rs.endsAt - t), tot = rs.endsAt - st, sec = Math.ceil(left / 1000);
      V.ring._set(tot > 0 ? left / tot : 0);
      V.num.textContent = Math.floor(sec / 60) + ":" + pad(sec % 60);
      V.sub.textContent = left > 0 ? "còn lại · hết giờ " + hhmm(rs.endsAt) : "hết giờ";
      if (left <= 0 && !V.endAsked) { V.endAsked = 1; refresh(); bar.appendChild(el("a.gb.yel", { href: "#/bai/" + code }, "Xem kết quả", ic("chev"))); }
    }
    function paintProgress() {
      var S = rs.students, n = rs.nQuestions || 20, t = now(), st = rs.startsAt || rs.startedAt;
      var nj = S.filter(function (s) { return s.joined; }).length, ns = S.filter(function (s) { return s.submitted; }).length;
      var DW = hasDoneFlag(rs), nd = S.filter(function (s) { return s.doneWork && !s.submitted; }).length;   // #95
      var off = S.filter(function (s) { return s.joined && !s.online && !s.submitted; }).length, fs = S.filter(function (s) { return !s.submitted && s.fullscreen === false; }).length;
      var w = []; if (off) w.push(off + " mất mạng"); if (fs) w.push(fs + " thoát toàn màn hình");
      UI.clear(V.status);
      V.status.appendChild(el("b", nj + "/" + S.length + " bạn đã vào"));
      if (DW) V.status.appendChild(el("span.s.dw", nd + " bạn đã làm xong"));   // #95
      if (!DW || ns) V.status.appendChild(el("span.s", ns + " bạn đã nộp"));
      if (w.length) V.status.appendChild(el("span.s.warn", w.join(" · ")));
      V.status.appendChild(el("div.sp"));
      (showRes ? [["ok", "đúng"]].concat(rs.pointsMode ? [["nua", "đúng một phần"]] : [], [["sai", "sai"], ["dang", "đang làm"], ["", "chưa tới"]])
        : [["lam", "đã làm"], ["dang", "đang làm"], ["", "chưa tới"]]).forEach(function (x) { V.status.appendChild(el("span.leg", el("i.q" + (x[0] ? "." + x[0] : "")), x[1])); });
      V.status.appendChild(el("button.gb.sm.restoggle" + (showRes ? ".on" : ""), { type: "button", "aria-pressed": showRes ? "true" : "false", title: "Bật / tắt chấm đúng – sai và cột điểm",
        on: { click: function () { showRes = !showRes; try { localStorage.setItem(RKEY, showRes ? "1" : "0"); } catch (e) {} paintProgress(); } } }, el("span.sw2"), "Hiện kết quả"));
      var hdr = el("th.qs");
      for (var i = 1; i <= n; i++) hdr.appendChild(el("i.h" + (i > 1 && (i - 1) % 5 === 0 ? ".g" : "") + (peekK === i - 1 ? ".sel" : ""), { "data-k": String(i - 1), title: "Câu " + i + " – bấm để xem câu", role: "button" }, (i === 1 || i % 5 === 0) ? String(i) : ""));
      var tb = el("tbody");
      S.forEach(function (s) {
        var cell = el("td.qs"), marks = s.marks || [];
        for (var k = 0; k < n; k++) {
          var m = marks[k], here = !s.submitted && s.joined && i0(s) === k, cls;
          if (showRes) cls = m && m.correct != null ? (m.correct ? "ok" : nua(m) ? "nua" : "sai") : (here ? "dang" : "");
          else cls = here ? "dang" : (m && m.correct != null ? "lam" : "");   // #82 (M30.4): trung tính – đã làm / đang làm / chưa tới
          cell.appendChild(el("i.q" + (cls ? "." + cls : "") + (k && k % 5 === 0 ? ".g" : ""), { "data-k": String(k), title: "Câu " + (k + 1) + (m && m.timeMs ? " · " + mmss(m.timeMs) : "") + " – bấm để xem câu" }));
        }
        var stt, pills = [];
        if (s.submitted) stt = el("span.st.nop", "Đã nộp");
        else if (!s.joined) stt = el("span.st.chua", "Chưa vào");
        else if (DW && s.doneWork) stt = el("span.st.xong", ic("ok"), "Đã làm xong");   // #95: con vẫn xem lại / sửa được tới khi Kết thúc
        else if (!s.online) stt = el("span.st.mat", ic("wifi"), "Mất mạng" + (s.lastSeen ? " · " + mmss(t - s.lastSeen).replace("'", " phút ").replace(/"$/, " giây") : ""));
        else stt = el("span.st.lam", (DW && !moDang(s) ? "Đang làm · " : "") + "Câu " + (i0(s) + 1));   // #95: máy chủ 4.14 → "Đang làm · Câu N"
        var lateM = s.joinedAt && st ? Math.round((s.joinedAt - st) / 60000) : 0;
        if (s.late) pills.push(el("span.pill.late", "vào muộn" + (lateM >= 1 ? " " + lateM + "'" : "")));
        if (!s.submitted && s.fullscreen === false) pills.push(el("span.st.fs", "⚠ thoát toàn màn hình"));
        var wrong = (s.answered || 0) - (s.correct || 0);
        tb.appendChild(el("tr", el("td", el("div.who2", avatar(s.avatar, s.name, "sm"), el("a.ten", { href: "#/bai/" + code + "/" + s.id, target: "_blank", rel: "noopener" }, s.name))), el("td", el("div.stcell", moDang(s) ? moNhan(s, rs) : null, stt, pills.length ? el("span", pills) : null, moNut(code, rs, s, refresh))), cell,
          showRes ? el("td.num", el("b", diem(scoreOf(s, rs))), el("span", "/" + diem(maxOf(rs, n)))) : null, showRes ? el("td.num.sai-n", wrong > 0 ? String(wrong) : "–") : null,
          el("td.tm", s.submitted && s.submittedAt && st ? "nộp lúc " + Math.max(1, Math.round((s.submittedAt - st) / 60000)) + "'" : s.timeMs ? mins(s.timeMs) : "–")));
      });
      UI.clear(V.tbl);
      V.tbl.appendChild(el("table.t.lop" + (showRes ? ".res" : ".neutral"), el("thead", el("tr", el("th", "Học sinh"), el("th", "Trạng thái"), hdr, showRes ? el("th.num", rs.pointsMode ? "Điểm" : "Đúng") : null, showRes ? el("th.num", "Sai") : null, el("th", "Thời gian"))), tb));
      upd.textContent = "Cập nhật " + hms(Date.now());
    }
    /* #82 (M30.5): một câu của đề dưới bảng – chơi được như màn con (bộ vẽ câu của chữa bài), KHÔNG lưu, KHÔNG gửi máy chủ, không đúng / sai */
    function openPeek(k) {
      if (!rs || !(k >= 0)) return;
      getTest(rs.testId).then(function (t) {
        var q = t.questions[k]; if (!q) return;
        var to = document.body.classList.contains("peek-to"); peekBo();   // sang câu khác → nét vẽ cũ mất
        peekK = k; UI.clear(V.peek); V.peek.classList.remove("hidden");
        var host = el("div.qhost");
        V.peek.appendChild(el("div.peekhead", el("b", "Câu " + (k + 1)), el("div.sp"),   /* #196 (D114): bỏ dòng phụ */
          el("button.gb.sm.peekbig", { type: "button", "aria-pressed": "false", on: { click: function () { peekTo(!document.body.classList.contains("peek-to")); } } }, "Phóng to"),
          el("button.gb.sm.peekx", { type: "button", "aria-label": "Đóng câu", title: "Đóng", on: { click: closePeek } }, ic("x"))));
        var pq = el("div.kid-q.peekq", host), pbar = el("div.peekpen"); V.peek.appendChild(pbar); V.peek.appendChild(pq);
        peekPen = penBar(pq, pbar); if (to) peekTo(true);
        peekInst = (window.Canh && Canh.mount(q, host, undefined, {})) || QTypes.mount(q, host, undefined, {});
        paintSel();
        if (V.peek.scrollIntoView) try { V.peek.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
      }, toastErr);
    }
    function closePeek() {
      peekBo(); peekK = null; UI.clear(V.peek); V.peek.classList.add("hidden"); paintSel();
    }
    function paintSel() { Array.prototype.forEach.call(V.tbl.querySelectorAll("th.qs i.h"), function (x) { x.classList.toggle("sel", Number(x.getAttribute("data-k")) === peekK); }); }
    function i0(s) { return Math.max(0, Math.min((rs.nQuestions || 20) - 1, s.current != null ? s.current : (s.answered || 0))); }
    /* #92: endAll xong → sang chữa bài NGAY (không chờ thêm 1 lượt roomStatus); bảng ngừng cập nhật để không vẽ đè */
    var ended = false;
    function endedNow() { if (ended) return; ended = true; clearAll(); showReview(code, true); }
    var refresh = roomPoll(code, function () { return mode === "run" ? (APP_CONFIG.pollTeacherMs || 4000) : 3000; /* D50: nhanh hơn – 💻 #38 làm roomStatus nhẹ (bộ nhớ đệm) */ }, function (r) {
      if (ended) return;
      if (rs && r.status === "waiting" && mode === "run" && Date.now() - startingAt < 20000) return;   // đã bấm Start, máy chủ chưa kịp ghi
      var first = !rs; rs = r; sk = skew(r);
      if (first) getTest(r.testId).catch(function () {});   // tải trước cho chữa bài
      if (r.status === "ended") { ended = true; clearAll(); return showReview(code, true); }
      if (r.phase === "waiting" || r.status === "waiting") { if (mode !== "wait") paintWait(); else paintSeats(); }
      else { if (mode !== "run") paintRun(); else { paintTime(); paintProgress(); } }
    }, function (e) {
      if (UI.errCode(e) === "ROOM_CANCELLED") { clearAll(); drop("rooms:"); drop("cls:"); UI.toast("Phòng này đã được huỷ.", "warn"); return go("#/lop/" + ((e.detail && e.detail.classId) || (rs && rs.classId) || "")); }   // #81: huỷ ở tab / máy khác
      onFail(body)(e);
    });
    every(paintTime, 1000);
  }

  /* ---------- T10 chữa bài ---------- */
  /* #92: "Đáp án các bạn" tải MỘT lần cho cả bài: exportRoom (có từ bản 2 – bài làm mới nhất của mọi bạn, mọi câu) → giữ trong máy.
     Đổi câu / ẩn – hiện hộp KHÔNG gọi máy chủ lại. Cùng phòng trong 2 phút (vd Tổng kết → quay lại chữa bài) dùng lại bản đã tải. */
  function kidsExport(code) { return cached("kids:" + code, 120e3, function () { return apiRaw("exportRoom", code); }); }
  function blankV(v) {
    if (v === null || v === undefined) return true;
    if (typeof v === "string") return v.trim() === "";
    if (Array.isArray(v)) return v.length === 0 || v.every(blankV);
    if (typeof v === "object") { var k = Object.keys(v); return k.length === 0 || k.every(function (x) { return blankV(v[x]); }); }
    return false;
  }
  /* bản exportRoom → hàm (studentId, qid) → bản lưu mới nhất. Sheet: latest[sid][qid] · store-mock: students[].attempt.answers[qid] */
  function latestOfExport(ex) {
    if (ex && ex.latest) return function (sid, qid) { var m = ex.latest[sid]; return m ? m[qid] : null; };
    var by = {}; ((ex && ex.students) || []).forEach(function (s) { by[s.id] = (s.attempt && s.attempt.answers) || {}; });
    return function (sid, qid) { return by[sid] ? by[sid][qid] : null; };
  }
  function showReview(code, fromPresent) {
    page("t-rv", [header(), el("div.rvhead", el("p.loading", "Đang tải…"))]);
    Promise.all([api("reviewStats", code), api("roomStatus", code)]).then(function (r) {
      var stats = r[0], rs = r[1];
      return getTest(rs.testId).then(function (t) { reviewUI(code, stats, rs, t, fromPresent); });
    }).then(null, onFail(app.querySelector(".rvhead")));
  }
  function reviewUI(code, stats, rs, test, fromPresent) {
    var Q = {}; test.questions.forEach(function (q, i) { Q[q.id] = { q: q, i: i, key: (test.answerKeys || {})[q.id] || {} }; });
    var S = {}; stats.questions.forEach(function (s) { S[s.qid] = s; });
    var taken = stats.nTaken || 0, thr = Math.max(2, Math.ceil(taken / 3));
    var order = (stats.order && stats.order.length ? stats.order : stats.questions.map(function (s) { return s.qid; })).filter(function (id) { return Q[id]; });
    var seen = {}, cur = null, inst = null, showAns = false;
    try { seen = JSON.parse(sessionStorage.getItem("apptest.gv.seen." + code) || "{}"); } catch (e) {}
    var head = el("div.rvhead"), stage = el("div.stage"), bar = el("nav.qbar");
    page("t-rv", [header(), head, stage, bar]);
    // thanh câu
    function chip(id) {
      var s = S[id] || {}, miss = s.nMissed || 0, n = Q[id].i + 1;
      return el("button.qn" + (miss >= thr ? ".w3" : miss > 0 ? ".w2" : "") + (id === cur ? ".on" : "") + (seen[id] ? ".seen" : ""), { type: "button", "data-q": id, on: { click: function () { openQ(id); } } },
        String(n), el("small", miss ? miss + " sai" : mmss(s.medianTimeMs)));
    }
    function paintBar() {
      UI.clear(bar); var scr = el("div.qscroll"); bar.appendChild(scr);   // #82: nhóm câu cuộn ngang trong .qscroll; menu chữa bài luôn đứng ở góc phải
      [["Nhiều bạn sai", function (s) { return (s.nMissed || 0) >= thr; }], ["Ít bạn sai", function (s) { var m = s.nMissed || 0; return m > 0 && m < thr; }], ["Cả lớp đúng", function (s) { return !(s.nMissed || 0); }]].forEach(function (g) {
        var ids = order.filter(function (id) { return g[1](S[id] || {}); });
        if (!ids.length) return;
        scr.appendChild(el("div.qgrp", el("span.lbl", g[0]), el("div.row", ids.map(chip))));
      });
      scr.appendChild(el("div.navs", el("button.gb.sm", { type: "button", "aria-label": "Câu trước", on: { click: function () { step(-1); } } }, ic("back")),
        el("button.gb.sm", { type: "button", "aria-label": "Câu sau", on: { click: function () { step(1); } } }, ic("chev"))));
      bar.appendChild(menu); paintMenu();   // #82 (M30.7): menu chữa bài dưới cùng bên phải – không đè đề
    }
    /* #82 (M30.7–9): [Hiện đáp án] [Đáp án các bạn] [Kết thúc chữa bài] */
    var bAns = el("button.gb.rvans", { type: "button", on: { click: function () { if (cur && curToggle) curToggle(); } } });
    var bKids = el("button.gb.rvkids", { type: "button", "aria-pressed": "false", "aria-controls": "kbox", on: { click: function () { if (cur) { kidsOpen = !kidsOpen; paintKids(); } } } }, ic("user"), "Đáp án các bạn");
    var bEnd = el("button.gb.primary.rvend", { type: "button", on: { click: endReview } }, ic("stop"), "Kết thúc chữa bài");
    /* như reviewAnswers (4.9): chỉ người host / giáo viên phụ trách / admin thấy đáp án các bạn */
    var canKids = !!G.user && (G.user.role !== "teacher" || rs.hostId === G.user.id || !!rs.canControl);
    if (!canKids) bKids.classList.add("hidden");
    var menu = el("div.rvmenu", bAns, bKids, bEnd), curToggle = null;
    function paintMenu() {
      UI.clear(bAns); bAns.appendChild(ic("eye")); bAns.appendChild(document.createTextNode(showAns ? "Ẩn đáp án" : "Hiện đáp án"));
      bAns.classList.toggle("on", !!(cur && showAns)); bAns.setAttribute("aria-pressed", cur && showAns ? "true" : "false");
      bAns.disabled = !cur; bKids.disabled = !cur;
      var ko = !!(cur && kidsOpen); bKids.classList.toggle("on", ko); bKids.setAttribute("aria-pressed", ko ? "true" : "false");
    }
    /* #92: "Đáp án các bạn" = HỘP NHỎ nổi ở góc dưới phải (ngay trên menu), không phải hộp che màn; câu tự chừa chỗ bên phải nên hộp
       không đè hình câu hỏi. Bấm lại nút (hoặc ✕) thì ẩn. Đang mở mà sang câu khác → hộp đổi theo câu mới. Dữ liệu: kidsAll() – 1 lần. */
    var kidsOpen = false, kbox = el("aside.kbox.hidden", { id: "kbox", "aria-live": "polite", "aria-label": "Đáp án các bạn" }), KD = null, RA = {};
    function kidsAll() {
      if (!KD) KD = kidsExport(code).then(function (ex) { return latestOfExport(ex); }, function () { return null; });   // lỗi → lùi về reviewAnswers từng câu (mỗi câu 1 lần)
      return KD;
    }
    function kidsFor(id) {
      return kidsAll().then(function (get) {
        if (!get) return RA[id] || (RA[id] = apiRaw("reviewAnswers", code, id).then(null, function (e) { delete RA[id]; throw e; }));
        return (rs.students || []).slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), "vi"); }).map(function (u) {
          var a = get(u.id, id), has = !!a && !blankV(a.value);
          return { studentId: u.id, name: String(u.name || "").trim(), avatar: u.avatar || null, joined: !!(u.joined || u.answered), answered: has, value: has ? a.value : null, timeMs: has && a.timeMs != null ? a.timeMs : null };
        });
      });
    }
    /* Hộp mở → câu chừa chỗ cho hộp, chọn cách đầu tiên mà bố cục câu vẫn y như lúc đóng hộp (không phần nào tràn / bị cắt):
       máy ngang: chừa bên phải → chừa phía dưới → thu nhỏ câu (0,9 … 0,6); máy dọc: chừa phía dưới → thu nhỏ. Không cách nào vừa → cách ít tràn nhất,
       phần câu còn lại cuộn được trong khung (hộp KHÔNG bao giờ nằm đè lên khung câu). */
    function fitQ() {
      var kq = stage.querySelector(".kid-q"), h = kq && kq.querySelector(".qhost"), pn = stage.querySelector(".pen");
      if (!kq || !h) return;
      var inner = h.firstElementChild;
      kq.style.right = kq.style.bottom = ""; kbox.style.maxHeight = ""; if (inner) inner.style.zoom = ""; if (pn) pn.style.top = pn.style.bottom = pn.style.transform = "";
      if (!(kidsOpen && cur) || kbox.classList.contains("hidden")) return;
      var sr = stage.getBoundingClientRect(), br = kbox.getBoundingClientRect(), wide = br.width < sr.width * 0.6;
      var R = Math.round(sr.right - br.left + 16) + "px";
      if (wide) { kbox.style.maxHeight = "45%"; br = kbox.getBoundingClientRect(); kbox.style.maxHeight = ""; }   // chừa phía dưới: hộp thấp lại (≤ 45%), cuộn trong hộp
      var Bt = Math.round(sr.bottom - br.top + 14), Bq = (!wide && sr.width <= 560 ? Bt + 62 : Bt) + "px";
      if (!wide && pn) { pn.style.top = "auto"; pn.style.transform = "none"; pn.style.bottom = Bt + "px"; }   // máy dọc: bút ngay trên hộp
      function bad() {
        var r = h.getBoundingClientRect(), n = 0;
        Array.prototype.forEach.call(h.querySelectorAll("*"), function (e) {
          if (!e.getClientRects().length) return; var b = e.getBoundingClientRect();
          if (b.width > 4 && b.height > 4 && (b.left < r.left - 3 || b.right > r.right + 3 || b.top < r.top - 3 || b.bottom > r.bottom + 3)) n++;
        });
        return n + (h.scrollHeight > h.clientHeight + 3 ? 1000 : 0) + (h.scrollWidth > h.clientWidth + 3 ? 1000 : 0);
      }
      function use(m) { kq.style.right = m[0] === "r" ? R : ""; kq.style.bottom = m[0] === "b" ? Bq : ""; kbox.style.maxHeight = m[0] === "b" && wide ? "45%" : ""; if (inner) inner.style.zoom = m[1] < 1 ? String(m[1]) : ""; }
      var base = bad();   // như lúc đóng hộp (cả khung)
      var modes = wide ? [["r", 1], ["b", 1], ["r", .9], ["b", .9], ["r", .8], ["b", .8], ["r", .7], ["b", .7], ["r", .6], ["b", .6]] : [["b", 1], ["b", .9], ["b", .8], ["b", .7], ["b", .6]];
      var best = null, bestV = Infinity;
      for (var i = 0; i < modes.length; i++) { use(modes[i]); var v = bad(); if (v <= base) { best = modes[i]; break; } if (v < bestV) { bestV = v; best = modes[i]; } }
      use(best); kq.setAttribute("data-fit", best[0] + best[1]);
    }
    var fitT = 0, onRs = function () { clearTimeout(fitT); fitT = setTimeout(fitQ, 120); };
    window.addEventListener("resize", onRs); keyOff.push(function () { window.removeEventListener("resize", onRs); clearTimeout(fitT); });
    /* #157 (#98 kiểu D): mỗi "nhóm" = một phần chấm → dãy ô số. ok=true/false chỉ tính khi withOk (đang Hiện đáp án); null = chưa tô màu */
    function kdTxt(q, id) { var it = (q.items || []).concat(q.choices || []).filter(function (x) { return x.id === id; })[0]; return it ? (it.text || it.alt || id) : id; }
    function kdSame(x, y) {
      if (Array.isArray(x) || Array.isArray(y)) return JSON.stringify(x == null ? [] : x) === JSON.stringify(y == null ? [] : y);
      if (x && y && typeof x === "object" && typeof y === "object") { var ks = Object.keys(x).concat(Object.keys(y)); return ks.every(function (k) { return kdSame(x[k], y[k]); }); }
      return String(x == null ? "" : x).trim() === String(y == null ? "" : y).trim();
    }
    function kdGroups(q, key, v, withOk) {
      var g0 = kdGroups0(q, key, v, withOk);
      if (withOk && key && g0.some(function (g) { return g.ok === null; })) {   // nhóm chưa có đúng/sai riêng (số, chọn, kéo thả…) → tô theo cả câu
        var alts = [key.answer].concat(key.accept || []), all = alts.some(function (k) { return kdSame(v, k) || (q.type === "tap" && Array.isArray(k) && Array.isArray(v) && k.slice().sort().join("|") === v.slice().sort().join("|")); });
        g0.forEach(function (g) { if (g.ok === null) g.ok = all; });
      }
      return g0;
    }
    function kdGroups0(q, key, v, withOk) {
      var a = key && key.answer, alts = [a].concat((key && key.accept) || []), t = q.type, tk = function (ok) { return withOk ? ok : null; };
      if (v && typeof v === "object" && !Array.isArray(v) && t === "number") v = v[Object.keys(v)[0]];
      if (t === "number") return [{ ok: null, cells: [v] }];
      if (t === "column" && v && typeof v === "object") { var dOk = String(v.digits || "") === String(a && a.digits); return [{ ok: tk(dOk), cells: [v.digits] }].concat(q.column && q.column.remainder ? [{ ok: tk(dOk && String(v.rest || "") === String(a && a.rest)), cells: [v.rest] }] : []); }
      if (t === "multi_number" && v && typeof v === "object") {
        var parts = q.parts || [{ ids: (q.blanks || []).map(function (b) { return b.id; }) }], best = null;
        alts.forEach(function (k) {
          var r = parts.map(function (p) { return { ok: tk(p.ids.every(function (id) { return String(v[id] == null ? "" : v[id]) === String(k && k[id]); })), cells: p.ids.map(function (id) { return v[id]; }) }; });
          var c = r.filter(function (x) { return x.ok === true; }).length; if (!best || c > best.c) best = { c: c, r: r };
        });
        return best ? best.r : [];
      }
      if (t === "drag_place" && v && typeof v === "object") {
        var cell = function (sl) { var ids = v[sl.id] || []; return ids.length ? ids.map(function (i) { return kdTxt(q, i); }).join("") : ""; };
        var L = (q.slots || []).filter(function (sl) { return !/^=/.test(sl.label || ""); }), R = (q.slots || []).filter(function (sl) { return /^=/.test(sl.label || ""); });
        return [{ ok: null, cells: L.map(cell) }].concat(R.length ? [{ ok: null, cells: R.map(cell) }] : []);
      }
      if (Array.isArray(v)) return [{ ok: null, cells: v.map(function (i) { return kdTxt(q, i); }) }];
      if (t === "tap" || t === "choice") return [{ ok: null, cells: [kdTxt(q, v)] }];
      return [{ ok: null, cells: [fmt(q, v).replace(/\[\s*([^\]]*?)\s*\]/g, "$1")] }];
    }
    function paintKids() {
      var on = !!(cur && kidsOpen);
      kbox.classList.toggle("hidden", !on); stage.classList.toggle("kopen", on); paintMenu();
      if (!on) { UI.clear(kbox); fitQ(); return; }
      var id = cur, q = Q[id], list = el("div.kansw");
      UI.clear(kbox);
      kbox.appendChild(el("div.kbh", el("b", "Đáp án các bạn · Câu " + (q.i + 1)),
        el("button.gb.sm.kbx", { type: "button", "aria-label": "Ẩn đáp án các bạn", title: "Ẩn", on: { click: function () { kidsOpen = false; paintKids(); } } }, ic("x"))));
      kbox.appendChild(list);
      var t0 = setTimeout(function () { if (!list.firstChild) list.appendChild(el("p.loading", "Đang tải…")); }, 150);   // đã có sẵn trong máy thì không nháy "Đang tải"
      guard(kidsFor(id)).then(function (rows) {
        clearTimeout(t0); if (cur !== id || !kidsOpen) return;
        UI.clear(list);
        var shown = (rows || []).filter(function (x) { return x.joined || x.answered; });
        if (!shown.length) { list.appendChild(el("p.mut", "Chưa bạn nào vào phòng.")); fitQ(); return; }
        shown.forEach(function (x) {   // #157 (#98 kiểu D): chỉ tên + ô số bạn điền; các phần cách xa, ô trống viền đứt; màu đúng/sai CHỈ khi bấm "Hiện đáp án"
          if (!x.answered) { list.appendChild(el("div.kdr.chua", el("span.kdn", x.name), el("span.kdv", "chưa làm"))); return; }
          list.appendChild(el("div.kdr", el("span.kdn", x.name), el("span.kchips", kdGroups(q.q, q.key, x.value, showAns).map(function (g) {
            return el("span.kgrp", g.cells.map(function (c) { var e = c === "" || c == null; return el("span.ko" + (e ? ".trong" : g.ok === true ? ".ok" : g.ok === false ? ".sai" : ""), e ? "" : String(c)); }));
          }))));
        });
        fitQ();
      }, function (e) { clearTimeout(t0); if (cur !== id) return; UI.clear(list); list.appendChild(el("p.err", errText(e))); fitQ(); });
      fitQ();
    }
    function endReview() {
      var v = sheet("Kết thúc chữa bài", el("p.cxmsg", "Hiện tổng kết cho cả lớp?"),
        [el("button.gb.big.rvno", { type: "button", on: { click: function () { v._close(); go(rs.classId ? "#/lop/" + rs.classId : "#/"); } } }, "Không, về trang lớp"),
          el("button.gb.primary.big.rvsum", { type: "button", on: { click: function () { v._close(); go("#/tongket/" + code); } } }, ic("star"), "Hiện tổng kết")]);
    }
    function step(d) { var i = order.indexOf(cur); i = i < 0 ? (d > 0 ? 0 : order.length - 1) : Math.max(0, Math.min(order.length - 1, i + d)); openQ(order[i]); }
    function paintHead() {
      UI.clear(head);
      head.appendChild(el("span.pill.live", "Chữa bài"));
      if (cur) {
        var s = S[cur] || {}, q = Q[cur];
        head.appendChild(el("h1", "Câu " + (q.i + 1)));
        head.appendChild(el("div.sp"));
        if (showAns) head.appendChild(el("span.pill.cpill", (s.nCorrect || 0) + " bạn đúng · " + (s.nMissed || 0) + " bạn sai"));   // #82: thay khung "Cả lớp ở câu này" (đè đề)
        else head.appendChild(el("span.mut", (s.nMissed || 0) + "/" + taken + " bạn sai" + (s.medianTimeMs ? " · trung bình " + mmss(s.medianTimeMs) : "")));
      } else { head.appendChild(el("h1", (rs.className ? rs.className + " · " : "") + shortTitle(rs.testTitle))); head.appendChild(el("div.sp")); }
      if (rs.status !== "ended") head.appendChild(el("a.gb.sm", { href: "#/phong/" + code }, "Về phòng"));
      head.appendChild(el("a.lnk", { href: rs.classId ? "#/lop/" + rs.classId : "#/" }, "Về trang lớp"));
    }
    function overview() {
      cur = null; showAns = false; curToggle = null; destroy(); UI.clear(stage); stage.appendChild(stars(70, 1440, 700, 11)); paintKids();
      var avg = 0; stats.questions.forEach(function (s) { avg += s.avgTimeMs || 0; });
      var allOk = stats.questions.filter(function (s) { return taken && !(s.nMissed || 0); }).length;
      stage.appendChild(el("div.ov", el("h2", "Cùng chữa bài!"), el("div.ovstats",
        el("div", el("b", String(taken)), el("span", "bạn đã làm")), el("div", el("b", Math.round(avg / 60000) + "'"), el("span", "trung bình cả lớp")),
        el("div", el("b", String(allOk)), el("span", "câu cả lớp đều đúng")))));
      paintHead(); paintBar();
    }
    function destroy() { if (inst && inst.destroy) try { inst.destroy(); } catch (e) {} inst = null; if (pen) pen.off(); }
    var pen = null;
    function openQ(id) {
      destroy(); cur = id; showAns = false; seen[id] = 1;
      try { sessionStorage.setItem("apptest.gv.seen." + code, JSON.stringify(seen)); } catch (e) {}
      var q = Q[id], s = S[id] || {};
      UI.clear(stage);
      var host = el("div.qhost"), kq = el("div.kid-q", el("p.qlbl", "Câu " + (q.i + 1)), host);
      var nOk = s.nCorrect || 0, nBad = s.nMissed || 0, tot = Math.max(1, nOk + nBad);
      var cp = el("div.classpick.hidden", el("b", "Cả lớp ở câu này"), el("div.bar", el("i", { style: "width:" + (nOk / tot * 100) + "%;background:var(--c-green)" }), el("i", { style: "width:" + (nBad / tot * 100) + "%;background:var(--c-coral)" })),
        el("span", nOk + " bạn đúng · " + nBad + " bạn sai"));
      function paintAns() { cp.classList.toggle("hidden", !showAns); paintMenu(); paintHead(); }
      curToggle = function () { showAns = !showAns; mountQ(); paintAns(); if (kidsOpen) paintKids(); };   // #82 (M30.7): nút Hiện đáp án ở menu dưới phải
      function mountQ() {
        if (inst && inst.destroy) try { inst.destroy(); } catch (e) {}
        var saved = showAns ? JSON.parse(JSON.stringify(q.key.answer == null ? null : q.key.answer)) : undefined;
        inst = (window.Canh && Canh.mount(q.q, host, saved, {})) || QTypes.mount(q.q, host, saved, {});
      }
      stage.appendChild(kq); stage.appendChild(cp); stage.appendChild(kbox);
      pen = penBar(stage); mountQ(); paintAns(); paintHead(); paintBar(); paintKids();
    }
    keyOff.push(UI.bindKeys ? (function () { function f(e) { if (e.target && /input|textarea/i.test(e.target.tagName)) return; if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1); else if (e.key === "Escape") overview(); } document.addEventListener("keydown", f); return function () { document.removeEventListener("keydown", f); }; })() : function () {});
    if (canKids) kidsAll();   // tải ngầm ngay khi màn chữa bài hiện (không chạy song song reviewStats – để màn đổi nhanh nhất), bấm nút là có ngay
    overview();
  }
  /* ---------- #82 (M30.9) TỔNG KẾT – màn để share, vui, chữ to: bục 3 bạn đứng đầu (điểm cao nhất; bằng điểm → tổng thời gian ít hơn)
     + "Cả lớp" (icon + tên + sao, KHÔNG điểm, KHÔNG thứ hạng – xếp theo tên). Sao như màn con.
     #92: nút gọn "Cả lớp" – bấm hiện danh sách cả lớp CÓ điểm, bấm lại ẩn (thay nút "Hiện điểm cả lớp"). ---------- */
  function starsOf(got, max) { if (!(max > 0)) return 1; return 20 * got >= 13 * max - 1e-9 ? 3 : 20 * got >= 6 * max - 1e-9 ? 2 : 1; }   // cùng ngưỡng starsFor của màn con (≥ 65% → 3, ≥ 30% → 2, còn lại 1) · #85: got/max = điểm / tổng điểm
  function starRow(k) { var r = el("span.sstars", { "aria-label": k + " sao" }); for (var i = 0; i < 3; i++) r.appendChild(el("i" + (i < k ? ".on" : ""), "★")); return r; }
  function showSummary(code) {
    var box = el("div.sumbox", el("p.loading", "Đang tải…"));
    page("t-sum", [header(), box]);
    api("roomStatus", code).then(function (rs) {
      var n = rs.nQuestions || 20, mx = maxOf(rs, n), KEY = "apptest.gv.sumscore." + code, showAll = false;
      try { showAll = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
      var took = rs.students.filter(function (s) { return s.joined || s.answered; }).map(function (s) {
        var sc = Number(scoreOf(s, rs)) || 0;
        return { s: s, sc: sc, t: s.timeMs || 0, st: starsOf(sc, mx) };   // #85: sao theo ĐIỂM / tổng điểm (đề chấm phần); đề lớp 3 điểm = số câu đúng → như cũ
      });
      var top = took.slice().sort(function (a, b) { return (b.sc - a.sc) || ((a.t || 9e15) - (b.t || 9e15)) || String(a.s.name).localeCompare(String(b.s.name), "vi"); }).slice(0, 3);
      var byName = took.slice().sort(function (a, b) { return String(a.s.name).localeCompare(String(b.s.name), "vi"); });
      UI.clear(box);
      box.appendChild(stars(90, 1440, 900, 5));
      if (!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) box.appendChild(el("div.fw", [1, 2, 3, 4, 5].map(function (i) { return el("span.fw" + i, [0, 1, 2, 3, 4, 5, 6, 7].map(function (j) { return el("i", { style: "--a:" + (j * 45) + "deg" }); })); })));
      box.appendChild(el("div.sumhead", el("h1", "Tổng kết"), el("p", (rs.className || "") + " · " + shortTitle(rs.testTitle))));
      var pod = el("div.podium");
      [1, 0, 2].forEach(function (i) {
        var x = top[i]; if (!x) return;
        pod.appendChild(el("div.pod.p" + (i + 1), el("div.pwho", avatar(x.s.avatar, x.s.name, "lg"), el("b.pn", x.s.name), starRow(x.st), el("span.psc", diem(x.sc), el("small", "/" + diem(mx)))),
          el("div.pblock", el("span", String(i + 1)))));
      });
      if (top.length) box.appendChild(pod);
      box.appendChild(el("p.cheer", took.length ? "Cả lớp đã làm bài rất chăm chỉ – giỏi lắm!" : "Chưa có bạn nào làm bài."));
      var grid = el("div.sumgrid");
      function paintAll() {
        UI.clear(grid);
        byName.forEach(function (x) { grid.appendChild(el("div.stile", avatar(x.s.avatar, x.s.name), el("b.sn", x.s.name), starRow(x.st), showAll ? el("span.ssc", diem(x.sc) + "/" + diem(mx)) : null)); });
        tg.classList.toggle("on", showAll); tg.setAttribute("aria-pressed", showAll ? "true" : "false");
      }
      var tg = el("button.gb.sumtoggle", { type: "button", title: "Bấm để hiện / ẩn điểm cả lớp", on: { click: function () { showAll = !showAll; try { sessionStorage.setItem(KEY, showAll ? "1" : "0"); } catch (e) {} paintAll(); } } }, "Cả lớp");
      box.appendChild(el("section.sumall", el("div.sumallh", tg), grid));
      box.appendChild(el("div.sumfoot", el("a.gb.primary.big.sumdone", { href: rs.classId ? "#/lop/" + rs.classId : "#/" }, "Xong")));
      paintAll();
    }, onFail(box));
  }

  /* Bút 4 màu (D41: hồng neon · xanh chanh · vàng tươi; #92: + đen) – Bút ra bút; Tẩy = chạm nét nào xoá CẢ nét đó; Thùng rác (nút riêng, D50) = xoá hết;
     ✕ = tắt bút. Nét không lưu, đổi câu là mất. */
  function penBar(stage, chua) {   // chua (#166): chỗ đặt thanh bút khi không để nổi trên câu
    var cv = el("canvas.ink"), ctx = cv.getContext("2d"), tool = null, cur = null, strokes = [];
    var cs = getComputedStyle(document.body);
    var COL = { pink: cs.getPropertyValue("--pen-pink").trim() || "#FF4FD8", lime: cs.getPropertyValue("--pen-lime").trim() || "#B8FF3C", yel: cs.getPropertyValue("--pen-yel").trim() || "#FFE14D",
      black: "#14161F" };   // #92: bút đen – hình nền trắng (vd câu 11 lớp 3) thì vàng / xanh chanh khó nhìn
    var COLNAME = { pink: "hồng", lime: "xanh chanh", yel: "vàng", black: "đen" };
    var col = COL.pink, W = 5, R = 18;
    function size() { var r = stage.getBoundingClientRect(), d = window.devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; cv.style.width = r.width + "px"; cv.style.height = r.height + "px"; ctx.setTransform(d, 0, 0, d, 0, 0); redraw(); }
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function drawStroke(st) {
      ctx.strokeStyle = st.c; ctx.fillStyle = st.c; ctx.lineWidth = W; ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (st.p.length === 1) { ctx.beginPath(); ctx.arc(st.p[0].x, st.p[0].y, W / 2, 0, Math.PI * 2); ctx.fill(); return; }
      ctx.beginPath(); ctx.moveTo(st.p[0].x, st.p[0].y); for (var i = 1; i < st.p.length; i++) ctx.lineTo(st.p[i].x, st.p[i].y); ctx.stroke();
    }
    function redraw() { ctx.clearRect(0, 0, cv.width, cv.height); strokes.forEach(drawStroke); }
    function eraseAt(p) {
      var n = strokes.length;
      strokes = strokes.filter(function (st) { return !st.p.some(function (q) { var dx = q.x - p.x, dy = q.y - p.y; return dx * dx + dy * dy < R * R; }); });
      if (strokes.length !== n) redraw();
    }
    cv.addEventListener("pointerdown", function (e) {
      if (!tool) return; cv.setPointerCapture(e.pointerId); var p = pt(e);
      if (tool === "erase") { cur = "erase"; eraseAt(p); return; }
      cur = { c: col, p: [p] }; strokes.push(cur); drawStroke(cur);
    });
    cv.addEventListener("pointermove", function (e) {
      if (!cur) return; var p = pt(e);
      if (cur === "erase") return eraseAt(p);
      var l = cur.p[cur.p.length - 1]; cur.p.push(p);
      ctx.strokeStyle = cur.c; ctx.lineWidth = W; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    });
    ["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function () { cur = null; }); });
    var bPen = el("button", { type: "button", "aria-label": "Bút", title: "Bút", on: { click: function () { set(tool ? null : "pen"); } } }, ic("pen"));
    var sws = ["pink", "lime", "yel", "black"].map(function (k) { return el("button", { type: "button", "aria-label": "Màu " + COLNAME[k], title: "Bút " + COLNAME[k], "data-c": k, on: { click: function () { col = COL[k]; set("pen"); } } }, el("span.sw", { style: "background:" + COL[k] })); });
    var bEr = el("button", { type: "button", "aria-label": "Tẩy", title: "Tẩy – chạm nét nào xoá cả nét đó", on: { click: function () { set(tool === "erase" ? "pen" : "erase"); } } }, ic("eraser"));
    var bAll = el("button.trash", { type: "button", "aria-label": "Xoá hết", title: "Xoá hết", on: { click: function () { strokes = []; redraw(); } } }, ic("trash"));
    var bX = el("button", { type: "button", "aria-label": "Đóng bút", title: "Tắt bút", on: { click: function () { set(null); } } }, ic("x"));
    var bar = el("div.pen", bPen);
    function set(t) { tool = t; paint(); }
    function paint() {
      cv.classList.toggle("on", !!tool); cv.classList.toggle("erase", tool === "erase");
      UI.clear(bar); bar.appendChild(bPen); bPen.classList.toggle("on", !!tool);
      if (tool) {
        sws.forEach(function (b) { b.classList.toggle("on", tool === "pen" && COL[b.dataset.c] === col); bar.appendChild(b); });
        bar.appendChild(el("hr")); bEr.classList.toggle("on", tool === "erase"); bar.appendChild(bEr); bar.appendChild(bAll);
        bar.appendChild(el("hr")); bar.appendChild(bX);
      }
    }
    stage.appendChild(cv); (chua || stage).appendChild(bar); setTimeout(size, 0);
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(stage);
    set(null);
    return { off: function () { if (ro) ro.disconnect(); strokes = []; ctx.clearRect(0, 0, cv.width, cv.height); } };
  }

  /* ---------- T12 bài đã thi ---------- */
  function csvDownload(name, rows) {
    var csv = "﻿" + rows.map(function (r) { return r.map(function (v) { v = v == null ? "" : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\n");
    var a = el("a", { href: URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })), download: name }); document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
  }
  function showSession(code) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-sess", [header(), el("main.wrap", crumb([["Các lớp", "#/"], ["…", "#/"], ["Bài đã thi", ""]]), box)]);
    (function tai(lai) { Promise.all([api("roomStatus", code), api("reviewStats", code).catch(function () { return null; })]).then(function (r) {
      if (!lai) moTheoDoi(code, r[0], function () { tai(true); });
      var lamLai = function () { clearAll(); tai(); };   // #166
      var rs = r[0], stats = r[1], n = rs.nQuestions || 20, st = rs.startsAt || rs.startedAt;
      var a = app.querySelectorAll(".crumb a"); a[1].textContent = rs.className || "Lớp"; a[1].href = "#/lop/" + rs.classId;
      app.querySelector(".crumb b").textContent = ddmm(st) + " · " + shortTitle(rs.testTitle);
      var took = rs.students.filter(function (s) { return s.joined || s.answered; });
      var avg = took.length ? took.reduce(function (x, s) { return x + scoreOf(s, rs); }, 0) / took.length : 0, mx = maxOf(rs, n);
      var t = { id: rs.testId };
      testsFor(rs.classId).then(function (ts) { var x = ts.filter(function (y) { return y.id === rs.testId; })[0]; if (x) { t = x; pdfA.href = pdfOf(t); } }, function () {});
      var pdfA = el("a.gb", { href: pdfOf(t), target: "_blank", rel: "noopener" }, ic("pdf"), "Tải PDF đề");
      var csvB = el("button.gb", { type: "button", on: { click: function () {
        var rows = [["Học sinh", "Điểm", "Trên", "Đã làm", "Thời gian (phút)", "Nộp"].concat(Array.apply(null, Array(n)).map(function (_, i) { return "Câu " + (i + 1); }))];
        rs.students.forEach(function (s) { rows.push([s.name, s.joined ? (rs.pointsMode ? diem(scoreOf(s, rs)) : s.correct) : "", rs.pointsMode ? diem(mx) : n, s.answered || 0, s.timeMs ? Math.round(s.timeMs / 60000) : "", s.submitted ? "có" : (s.joined ? "chưa" : "vắng")].concat((s.marks || []).map(function (m) { return m == null ? "" : m.points != null ? diem(m.points) : m.correct ? 1 : 0; }))); });
        csvDownload("bang-diem-" + (rs.className || "lop").replace(/\s+/g, "-") + "-" + ddmm(st).replace("/", "-") + ".csv", rows);
      } } }, ic("pdf"), "Tải bảng điểm");
      UI.clear(box);
      box.appendChild(el("div.sess", el("div", el("span.lbl", "Đề"), el("b", shortTitle(rs.testTitle))), el("div", el("span.lbl", "Ngày"), el("b", ddmm(st) + " · " + hhmm(st) + (rs.endedAt ? "–" + hhmm(rs.endedAt) : ""))),
        el("div", el("span.lbl", "Đã làm"), el("b", took.length + "/" + rs.students.length)), el("div", el("span.lbl", "Trung bình"), el("b", avg.toFixed(1).replace(".", ","), el("small", "/" + diem(mx)))),
        el("div.sp"), pdfA, csvB, el("a.gb.primary.big", { href: "#/chua/" + code }, ic("play"), "Chữa bài chung"), BC_ON && took.length ? bcClassButton(code) : null));   // #88: Xuất cả lớp
      var tb = el("tbody"), slots = {}, vsO = {};   // #183: vsO = ô điểm từng bạn (thêm dòng "Vừa sức · Thử thách" khi đề V1)
      rs.students.forEach(function (s) {
        var joined = s.joined || s.answered, nr = s.notReached != null ? s.notReached : n - (s.answered || 0);
        var stt = !joined ? el("span.mut", "vắng") : s.submitted ? el("span.st.nop", "Đã nộp") : el("span.pill.late", "chưa làm tới " + nr + " câu");
        if (moDang(s)) stt = moNhan(s, rs);   // #166
        var tdSt = slots[s.id] = el("td.bcst-td", stt, " ", moNut(code, rs, s, lamLai));
        tb.appendChild(el("tr", el("td", el("a.ten", { href: "#/bai/" + code + "/" + s.id }, s.name)), tdSt, el("td", joined ? dotsOf(s.marks) : ""),
          (vsO[s.id] = el("td.r", joined ? [el("span.big", diem(scoreOf(s, rs))), el("span.mut", "/" + diem(mx))] : el("span.mut", "–"))), el("td.r.mut", joined ? mins(s.timeMs) : "–"),
          el("td.r", joined ? [el("a.lnk", { href: "#/bai/" + code + "/" + s.id }, "Xem bài"), BC_ON ? bcLink(code, s.id, ".ml") : null] : canAssign() ? el("a.lnk", { href: "#/lop/" + rs.classId + "/nha?ban=" + s.id }, "Giao bài về nhà") : null)));   // #88: + Báo cáo
      });
      if (BC_ON && took.length) bcChips(code, slots);   // #88: chip "Đã lưu nhận xét"
      getTest(rs.testId).then(function (tt) {   // #183: đề V1 → dưới điểm thêm "Vừa sức x/y · Thử thách x/y"
        rs.students.forEach(function (s) { var v = (s.joined || s.answered) && vsTt(tt.questions, (s.marks || []).map(function (m) { return m ? m.correct : null; })); if (v && vsO[s.id]) vsO[s.id].appendChild(el("div.vstt-o.mut", vsTtChu(v))); });
      }, function () {});
      var side = el("aside.side", el("h2", "Câu cần xem lại"));
      if (stats) {
        var ol = el("ol.worst"), tk = Math.max(1, stats.nTaken || 1), Sx = {}; stats.questions.forEach(function (q) { Sx[q.qid] = q; });
        (stats.order || []).map(function (id) { return Sx[id]; }).filter(function (q) { return q && q.nMissed > 0; }).slice(0, 5).forEach(function (q) {
          ol.appendChild(el("li", el("div.wq", el("b", "Câu " + (q.index + 1)), el("span", String(q.skill || "").replace(/^[^·]*·\s*/, ""))), el("div.bar", el("i", { style: "width:" + Math.round(q.nMissed / tk * 100) + "%" })),
            el("div.wn", el("b", String(q.nMissed)), " bạn sai", el("small", "TB " + mmss(q.medianTimeMs)))));
        });
        side.appendChild(ol);
      }
      box.appendChild(el("div.cols", el("div", el("table.t", el("thead", el("tr", el("th", "Học sinh"), el("th"), el("th", n + " câu"), el("th.r", "Điểm"), el("th.r", "Thời gian"), el("th"))), tb)), side));
    }, onFail(box)); })();
  }

  /* ---------- T12 bài của một bạn ---------- */
  function fmt(q, v) { try { return v == null ? "" : QTypes.format(q, v); } catch (e) { return JSON.stringify(v); } }
  function showKid(code, sid) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-kid", [header(), el("main.wrap", crumb([["…", "#/"], ["…", "#/bai/" + code], ["…", ""]]), box)]);
    Promise.all([api("studentResult", code, sid), api("roomStatus", code)]).then(function (r) {
      var res = r[0], rs = r[1];
      return getTest(rs.testId).then(function (t) {
        var Q = {}; t.questions.forEach(function (q) { Q[q.id] = q; });
        var a = app.querySelectorAll(".crumb a"); a[0].textContent = rs.className || "Lớp"; a[0].href = "#/lop/" + rs.classId; a[1].textContent = ddmm(rs.startsAt || rs.startedAt) + " · " + shortTitle(rs.testTitle);
        app.querySelector(".crumb b").textContent = res.student.name;
        var nr = res.notReached != null ? res.notReached : res.nQuestions - res.nAnswered;
        UI.clear(box);
        box.appendChild(el("div.sess", el("div", el("span.lbl", "Học sinh"), el("b", res.student.name)), el("div", el("span.lbl", "Điểm"), el("b", diem(res.score), el("small", "/" + diem(res.maxScore)))),
          el("div", el("span.lbl", "Thời gian"), el("b", mins(res.timeUsedMs || res.answers.reduce(function (x, a) { return x + (a.timeMs || 0); }, 0) || null))), el("div", el("span.lbl", "Nộp"), el("b", res.submitted ? (res.finishReason === "time" ? "hết giờ" : "tự nộp") : res.joined ? "chưa nộp" : "vắng")),
          (function () { var v = vsTt(t.questions, t.questions.map(function (q) { var an = res.answers.filter(function (x) { return x.qid === q.id; })[0]; return an ? an.correct : null; })); return v ? el("div.vstt", el("span.lbl", "Điểm V1"), el("b", vsTtChu(v))) : null; })(),   // #183
          nr > 0 && res.joined ? el("div", el("span.lbl", "Chưa làm tới"), el("b", nr + " câu")) : null, res.mode === "home" ? el("span.pill.home", "làm ở nhà") : null,
          el("div.sp"), BC_ON && (res.joined || res.nAnswered) ? when410(el("a.gb.bcnut", { href: "#/bao-cao/" + code + "/" + sid }, ic("pdf"), "Báo cáo")) : null));   // #88   // #62 (M26): bỏ "Bạn trước / Bạn sau" – đang xem bạn nào thì chỉ bạn đó
        if (res.lichSuMo && res.lichSuMo.length) box.appendChild(el("div.lichsumo", el("b", "Đã mở lại " + res.lichSuMo.length + " lần"), res.lichSuMo.map(function (m) {   // #166
          return el("span", (m.ten || "Giáo viên") + " mở " + hhmm(m.at) + " ngày " + ddmm(m.at) + ", trước đó " + diem(m.diem) + "/" + diem(m.toiDa) + " điểm (" + m.lam + " câu)" + (m.nopLuc ? ", nộp " + hhmm(m.nopLuc) : ", chưa nộp")); })));
        var tb = el("tbody"), mini = el("div.mini", el("p.qlbl", ""), el("div.qhost"));
        function preview(ans) {
          var q = Q[ans.qid]; mini.querySelector(".qlbl").textContent = "Câu " + (ans.index + 1) + " · bài của " + res.student.name;
          var host = mini.querySelector(".qhost"); try { QTypes.mount(q, host, ans.value == null ? undefined : JSON.parse(JSON.stringify(ans.value)), { readOnly: true, keyboard: false }); } catch (e) { UI.clear(host); }
          Array.prototype.forEach.call(tb.children, function (tr) { tr.classList.toggle("sel", tr.dataset.q === ans.qid); });
        }
        var firstBad = null;
        res.answers.forEach(function (an) {
          var q = Q[an.qid] || {}, key = (t.answerKeys || {})[an.qid] || {};
          var yn = an.value == null ? el("span.yn.bo", "chưa làm") : an.correct ? el("span.yn.ok", "✓ đúng") : an.points > 0 ? el("span.yn.nua", "◐ đúng một phần · " + diem(an.points) + "/" + diem(an.maxPoints) + " điểm") : el("span.yn.sai", "✗ sai");
          if (an.value != null && !an.correct && !firstBad) firstBad = an;
          var tr = el("tr.click", { "data-q": an.qid, on: { click: function () { preview(an); } } }, el("td", el("b", String(an.index + 1))), el("td.mut", String(q.skill || "").replace(/^[^·]*·\s*/, "")),
            el("td", el("span.ansv", fmt(q, an.value))), /* #92: câu sai KHÔNG gạch ngang – chỉ ghi câu trả lời + dấu ở cột Kết quả */ el("td", an.value != null && an.correct ? "" : fmt(q, key.answer)), el("td", yn), el("td.r.mut", mmss(an.timeMs)));
          tb.appendChild(tr);
        });
        box.appendChild(el("div.kid", el("table.t.cmp", el("thead", el("tr", el("th", "Câu"), el("th", "Kỹ năng"), el("th", "Trả lời"), el("th", "Đáp án"), el("th", "Kết quả"), el("th.r", "Thời gian"))), tb), mini));
        preview(firstBad || res.answers[0]);
      });
    }).then(null, onFail(box));
  }

  /* ---------- Giao bài về nhà (D41b, hợp đồng 3.1 TẠM) ---------- */
  function showHomework(cid, qs) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-home-asg", [header(), el("main.wrap", crumb([["Các lớp", "#/"], ["…", "#/lop/" + cid], ["Giao bài về nhà", ""]]), el("h1", "Giao bài về nhà"), box)]);
    if (typeof Store.createAssignment !== "function") { UI.clear(box); box.appendChild(el("p.err", "Chỗ lưu chưa có phần Giao bài về nhà (chờ hợp đồng 3.1).")); return; }
    Promise.all([classInfo(cid), kidsOf(cid), testsFor(cid)]).then(function (r) {
      var c = r[0], kids = r[1], all = r[2], xemHet = false, L = locDe(c, all, false), tests = L.ds, cur = tests[0] && tests[0].id, minutes = (tests[0] && tests[0].minutes) || 40;   // #177 (#162): chỉ đề hợp khối lớp
      var de0 = qs.get("de");   // #205: đề vừa tạo từ "Ưu tiên dạy gì" → chọn sẵn (lọc khối không có thì xem tất cả đề)
      if (de0 && all.some(function (t) { return t.id === de0; })) { if (!tests.some(function (t) { return t.id === de0; })) { xemHet = true; L = locDe(c, all, true); tests = L.ds; } cur = de0; minutes = (all.filter(function (t) { return t.id === de0; })[0] || {}).minutes || 40; }
      var barBox = el("div");
      function veBar() { UI.clear(barBox); var b = locBar(L, xemHet, function (v) { xemHet = v; L = locDe(c, all, v); tests = L.ds; if (!tests.some(function (t) { return t.id === cur; })) cur = tests[0] && tests[0].id; veBar(); if (cur) pick(cur); else { UI.clear(listBox); listBox.appendChild(el("p.mut", "Chưa có đề " + tenKhoi(L.k) + ".")); } }); if (b) barBox.appendChild(b); }
      app.querySelectorAll(".crumb a")[1].textContent = c.name;
      var pre = (qs.get("ban") || "").split(",").filter(Boolean), chosen = {}; pre.forEach(function (id) { chosen[id] = 1; });
      if (qs.get("ca-lop") === "1") kids.forEach(function (k) { chosen[k.id] = 1; });   // #208: từ màn soạn đề "Giao bài về nhà" → tick sẵn cả lớp
      var listBox = el("div"), kidBox = el("div.kidpick");
      function pick(id) { cur = id; UI.clear(listBox); listBox.appendChild(testList(tests, cur, pick)); var t = tests.filter(function (x) { return x.id === id; })[0]; if (t) st._set(t.minutes || 40); }
      // D44f: chọn nhiều bạn một lần – ô chọn + "Mọi bạn vắng" (bài trên lớp gần nhất) / "Cả lớp" / "Bỏ chọn"
      var absent = [], why = {}, quick = el("div.quick");
      function paintKids() {
        UI.clear(kidBox);
        kids.forEach(function (k) {
          var cb = el("input", { type: "checkbox", "data-id": k.id, on: { change: function () { if (cb.checked) chosen[k.id] = 1; else delete chosen[k.id]; paintKids(); } } });
          cb.checked = !!chosen[k.id];
          kidBox.appendChild(el("label.kidrow" + (chosen[k.id] ? ".on" : ""), cb, el("span", k.name), why[k.id] ? el("small.mut", why[k.id]) : null));
        });
        var n = Object.keys(chosen).length; countB.textContent = n ? n + " bạn" : "";
      }
      function setAll(ids) { chosen = {}; ids.forEach(function (id) { chosen[id] = 1; }); paintKids(); }
      var countB = el("b.kcount");
      var bAbs = el("button.gb.sm", { type: "button", on: { click: function () { setAll(absent); } } }, "Mọi bạn vắng");
      quick.appendChild(bAbs); quick.appendChild(el("button.gb.sm", { type: "button", on: { click: function () { setAll(kids.map(function (k) { return k.id; })); } } }, "Cả lớp"));
      quick.appendChild(el("button.gb.sm", { type: "button", on: { click: function () { setAll([]); } } }, "Bỏ chọn")); quick.appendChild(countB);
      bAbs.disabled = true;
      roomsOf(cid).then(function (rooms) {
        var last = rooms.filter(function (x) { return x.status === "ended" && x.mode !== "home"; })[0];
        if (!last) return;
        return api("roomStatus", last.code).then(function (rs) {
          rs.students.forEach(function (s) { var gone = !(s.joined || s.answered); if (gone || (s.notReached || 0) > 0) { absent.push(s.id); why[s.id] = gone ? "vắng" : "chưa xong"; } });
          bAbs.disabled = !absent.length; bAbs.textContent = "Mọi bạn vắng / chưa xong (" + absent.length + ")"; paintKids();
        });
      }).then(null, function () {});
      var st = stepper(minutes, 5, 90, function (v) { minutes = v; });
      var d = new Date(Date.now() + 864e5); d.setHours(20, 0, 0, 0);
      var dateI = el("input.input", { type: "date", value: d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) }), timeI = el("input.input", { type: "time", value: "20:00" });
      var er = el("p.err"), result = el("div");
      var make = el("button.gb.primary.big", { type: "button", on: { click: function () {
        var ids = Object.keys(chosen); er.textContent = "";
        if (!cur) { er.textContent = "Chọn một đề."; return; }   // #177: lọc theo khối có thể không còn đề nào
        if (!ids.length) { er.textContent = "Chọn ít nhất một bạn."; return; }
        var due = new Date(dateI.value + "T" + (timeI.value || "20:00")).getTime();
        make.disabled = true;
        api("createAssignment", { classId: cid, testId: cur, studentIds: ids, minutes: minutes, dueAt: isFinite(due) ? due : null }).then(function (res) {
          drop("rooms:" + cid);
          var names = kids.filter(function (k) { return chosen[k.id]; }).map(function (k) { return k.name; });   // D45: bạn được giao thấy bài sau khi đăng nhập – không còn link
          UI.clear(result); result.appendChild(el("div.sentok", el("div", el("b", "Đã giao cho " + (names.length === kids.length && kids.length > 3 ? "cả lớp (" + names.length + " bạn)" : names.join(", "))),
            el("p.mut", (isFinite(due) ? "Hạn bắt đầu làm " + ddmm(due) + " · " + hhmm(due) + " · " : "") + minutes + " phút")), el("a.gb", { href: "#/nha/" + res.code }, "Xem kết quả")));
          make.disabled = false;
          if (window.NhatKy) NhatKy.ghi("giao_bai", { lop: cid, de: cur, soHs: ids.length, phut: minutes, ma: res.code });   /* #216 D123 */
        }, function (e) { make.disabled = false; UI.bao({ loai: "loi", tieuDe: "Chưa giao được bài", chu: errText(e) === UI.errText(e) ? UI.loiLuu(e) : errText(e), nut: [{ ten: "Làm lại", chinh: true, fn: function () { make.click(); } }] }); });   /* #216 */
      } } }, "Giao bài");
      UI.clear(box);
      box.appendChild(el("div.form2",
        el("div", el("div.blk", el("div.blkh", el("h2", "Đề"), el("button.gb.sm", { type: "button", on: { click: function () { tryTest(cur); } } }, ic("play"), "Làm thử")), barBox, listBox), el("div.blk", el("h2", "Thời gian làm bài"), st)),
        el("div", el("div.blk", el("h2", "Bạn làm bài"), quick, kidBox), el("div.blk", el("h2", "Hạn bắt đầu làm"), el("div.rowf", dateI, timeI)), el("div.rowf", make, er), result)));
      veBar(); if (cur) pick(cur); else listBox.appendChild(el("p.mut", L.k && all.length ? "Chưa có đề " + tenKhoi(L.k) + "." : "Chưa có đề cho lớp này.")); paintKids();
    }, onFail(box));
  }
  function showHomeResult(code) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-home-res", [header(), el("main.wrap", crumb([["Các lớp", "#/"], ["…", "#/"], ["Bài về nhà", ""]]), box)]);
    (function tai(lai) { api("roomStatus", code).then(function (rs) {
      if (!lai) moTheoDoi(code, rs, function () { tai(true); });
      var lamLai = function () { clearAll(); tai(); };   // #166
      var n = rs.nQuestions || 20, open = rs.status !== "ended";
      var a = app.querySelectorAll(".crumb a"); a[1].textContent = rs.className || "Lớp"; a[1].href = "#/lop/" + rs.classId;
      var closeB = open && rs.canControl ? el("button.gb.danger", { type: "button", on: { click: function () {
        var v = sheet("Đóng bài về nhà?", el("p", "Bạn đang làm dở sẽ kết thúc ngay."), [el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Chưa"),
          el("button.gb.danger.solid.big", { type: "button", on: { click: function () { v._close(); api("closeAssignment", code).then(function () { drop("rooms:"); UI.toast("Đã đóng bài", "good"); route(); }, toastErr); } } }, "Đóng bài")], true);
      } } }, "Đóng bài") : null;
      UI.clear(box);
      box.appendChild(el("div.sess", el("span.pill.home", "làm ở nhà"), el("div", el("span.lbl", "Đề"), el("b", shortTitle(rs.testTitle))),
        el("div", el("span.lbl", "Hạn bắt đầu"), el("b", rs.dueAt ? ddmm(rs.dueAt) + " · " + hhmm(rs.dueAt) : "–")), el("div", el("span.lbl", "Thời gian"), el("b", rs.minutes + " phút")),
        el("div.sp"), open ? null : el("span.pill.dark", "Đã đóng"), closeB, el("a.gb.primary", { href: "#/chua/" + code }, ic("play"), "Chữa bài"),
        BC_ON && rs.students.some(function (s) { return s.startedAt || s.joined; }) ? bcClassButton(code) : null));   // #88: Xuất cả lớp
      var tb = el("tbody");
      rs.students.forEach(function (s) {
        var started = s.startedAt || s.joined, stt = s.submitted ? el("span.st.nop", "Đã nộp") : started ? (open ? (s.phase === "ended" ? el("span.st.hetgio", "Hết giờ, chưa nộp") : el("span.st", "Đang làm")) : null) : el("span.st.chua", "Chưa làm");
        var nr = s.notReached != null ? s.notReached : null; if (moDang(s)) stt = moNhan(s, rs);
        tb.appendChild(el("tr", el("td", el("a.ten", { href: "#/bai/" + code + "/" + s.id }, s.name)), el("td", stt, nr && (s.submitted || !open) ? [" ", el("span.pill.late", "chưa làm tới " + nr + " câu")] : null, " ", moNut(code, rs, s, lamLai)),
          el("td", started ? dotsOf(s.marks) : ""), el("td.r", started ? [el("span.big", diem(scoreOf(s, rs))), el("span.mut", "/" + diem(maxOf(rs, n)))] : el("span.mut", "–")), el("td.r.mut", started ? mins(s.timeMs) : "–"),
          el("td.r", s.submittedAt ? el("span.mut", ddmm(s.submittedAt) + " " + hhmm(s.submittedAt)) : "", BC_ON && started ? bcLink(code, s.id, ".ml") : null)));   // #88: + Báo cáo
      });
      box.appendChild(el("table.t", el("thead", el("tr", el("th", "Học sinh"), el("th", "Trạng thái"), el("th", n + " câu"), el("th.r", "Điểm"), el("th.r", "Thời gian"), el("th.r", "Nộp lúc"))), tb));
    }, onFail(box)); })();
  }

  /* ---------- Hồ sơ một bạn (#24, D44c) ----------
     Dữ liệu: Store.studentProfile + listStudentAttempts (hợp đồng 3.3, 💻 #26) khi có; chưa có → màn tự tính từ listRooms + studentResult
     + kỹ năng của từng câu (getTest → questions[].skillIds, thiếu thì data/test-<id>.json của 📝 #25) + lộ trình data/skills-L<khối>.json. */
  function fetchJson(url) { return guard(cached("json:" + url, 3600e3, function () { return fetch(url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }); })); }
  function qSkills(testId) {   // qid → {skillIds, week}
    return getTest(testId).then(function (t) {
      var m = {}, miss = false;
      t.questions.forEach(function (q) { if (q.skillIds && q.skillIds.length) m[q.id] = { skillIds: q.skillIds, week: q.week }; else miss = true; });
      if (!miss || /SAMPLE/i.test(testId)) return m;   // đề thử không gắn kỹ năng
      return fetchJson("data/test-" + testId + ".json").then(function (f) {
        (f.questions || []).forEach(function (q) { if (!m[q.id] && q.skillIds) m[q.id] = { skillIds: q.skillIds, week: q.week }; });
        return m;
      }, function () { return m; });
    }, function () { return {}; });
  }
  /* Trang lớp (#37-1): kỹ năng cả lớp từ marks[] của roomStatus – mỗi bài 1 lượt gọi (không gọi riêng từng bạn). */
  function classSkills(c, rooms) {
    var done = rooms.filter(function (x) { return x.status === "ended" || x.mode === "home"; });
    var key = "csk:" + c.id + ":" + done.map(function (x) { return x.code; }).join(","); if (C[key] && Date.now() - C[key].at < 60e3) return Promise.resolve(C[key].v);
    var skillsP = fetchJson("data/skills-L" + (c.grade || 3) + ".json").then(null, function () { return fetchJson("data/skills-L3.json"); }).then(null, function () { return { pathWeeks: 0, weeks: [], skills: [] }; });
    return Promise.all([skillsP, Promise.all(done.map(function (x) {
      return Promise.all([api("roomStatus", x.code), getTest(x.testId), qSkills(x.testId)]).then(function (r) { return { rs: r[0], t: r[1], qm: r[2] }; }, function () { return null; });
    }))]).then(function (r) {
      var path = r[0], wkOf = {}, by = {}, nW = path.pathWeeks || (path.weeks || []).length, W = [];
      (path.skills || []).forEach(function (k) { wkOf[k.id] = k.week; });
      for (var w = 1; w <= nW; w++) W.push({ w: w, name: ((path.weeks || [])[w - 1] || {}).name || "" });
      r[1].filter(Boolean).forEach(function (x) {
        (x.rs.students || []).forEach(function (s) {
          (s.marks || []).forEach(function (mk, i) {
            if (!mk || mk.correct == null) return;   // chưa làm tới
            var q = x.t.questions[i], tag = q && x.qm[q.id]; if (!tag) return;
            var m = by[s.id] || (by[s.id] = { w: {}, k: {} });
            tag.skillIds.forEach(function (id) {
              var k = m.k[id] || (m.k[id] = { c: 0, t: 0 }); k.t++; if (mk.correct) k.c++;
              var wk = wkOf[id]; if (!wk) return; var ww = m.w[wk] || (m.w[wk] = { c: 0, t: 0 }); ww.t++; if (mk.correct) ww.c++;
            });
          });
        });
      });
      var v = { W: W, by: by, cur: c.currentWeek || null }; C[key] = { at: Date.now(), v: v }; return v;
    });
  }
  function profileData(cid, sid, grade) {
    var skillsP = !SKILLS ? Promise.resolve({ pathWeeks: 0, weeks: [], skills: [] }) :   // #62: tắt kỹ năng → không tải lộ trình / kỹ năng từng câu
      fetchJson("data/skills-L" + (grade || 3) + ".json").then(null, function () { return fetchJson("data/skills-L3.json"); }).then(null, function () { return { pathWeeks: 0, weeks: [], skills: [] }; });
    return Promise.all([skillsP, roomsOf(cid)]).then(function (r) {
      var path = r[0], rooms = r[1].filter(function (x) { return x.status === "ended" || x.mode === "home"; });
      return Promise.all(rooms.map(function (x) {
        return api("studentResult", x.code, sid).then(function (res) {
          if (!res || (!res.joined && !(res.answers || []).some(function (a) { return a.value != null; }))) return null;
          if (!SKILLS) return { room: x, res: res, qm: {} };
          return qSkills(res.room.testId || x.testId).then(function (qm) { return { room: x, res: res, qm: qm }; });
        }, function () { return null; });
      })).then(function (list) { return { path: path, attempts: list.filter(Boolean).sort(function (a, b) { return (a.res.room.startsAt || a.room.createdAt) - (b.res.room.startsAt || b.room.createdAt); }) }; });
    });
  }
  function lvOf(c, t) { if (!t) return "x"; var q = c / t; return q >= 0.8 ? "v" : q >= 0.5 ? "l" : "o"; }
  var LV = { v: "vững", l: "đang lên", o: "cần ôn", x: "chưa kiểm" };
  function showProfile(cid, sid) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-prof", [header(), el("main.wrap", crumb([["Các lớp", "#/"], ["…", "#/lop/" + cid], ["…", ""]]), box)]);
    Promise.all([classInfo(cid), kidsOf(cid)]).then(function (r0) {
      var c = r0[0], kid = r0[1].filter(function (k) { return k.id === sid; })[0] || { id: sid, name: sid };
      var a = app.querySelectorAll(".crumb a"); a[1].textContent = c.name; app.querySelector(".crumb b").textContent = kid.name;
      return profileData(cid, sid, c.grade).then(function (D) { if (SKILLS) paintProfile(box, c, kid, D); else paintLean(box, c, kid, D); });
    }).then(null, onFail(box));
  }
  function paintProfile(box, c, kid, D) {
    var path = D.path, SK = {}, order = [];
    (path.skills || []).forEach(function (k) { SK[k.id] = { id: k.id, name: k.name, part: k.part || "", week: k.week, c: 0, t: 0, hist: [] }; order.push(k.id); });
    var maxWeekSeen = 0;
    D.attempts.forEach(function (at) {
      (at.res.answers || []).forEach(function (an) {
        if (an.value == null) return;   // chưa làm tới: không tính vào kỹ năng
        var tag = at.qm[an.qid]; if (!tag) return;
        tag.skillIds.forEach(function (id) {
          var k = SK[id] || (SK[id] = { id: id, name: id, part: "", week: null, c: 0, t: 0, hist: [] });
          k.t++; if (an.correct) k.c++; k.hist.push(!!an.correct);
          if (k.week && k.week > maxWeekSeen) maxWeekSeen = k.week;
        });
      });
    });
    var nW = path.pathWeeks || (path.weeks || []).length, W = [];
    for (var w = 1; w <= nW; w++) W.push({ w: w, name: ((path.weeks || [])[w - 1] || {}).name || "", c: 0, t: 0 });
    Object.keys(SK).forEach(function (id) { var k = SK[id]; if (k.week && W[k.week - 1]) { W[k.week - 1].c += k.c; W[k.week - 1].t += k.t; } });
    var cur = c.currentWeek || null, tested = Object.keys(SK).map(function (id) { return SK[id]; }).filter(function (k) { return k.t; });
    var last = D.attempts[D.attempts.length - 1];
    UI.clear(box);
    box.appendChild(el("div.hshead", avatar(kid.avatar, kid.name, "lg"), el("div", el("h1", kid.name), el("p.sub", c.name + (path.level ? " · Level " + String(path.level).replace(/^L/, "") : ""))),
      el("div.kpis", el("div", el("span.lbl", "Bài đã làm"), el("b", String(D.attempts.length))),
        el("div", el("span.lbl", "Bài gần nhất"), el("b", last ? [diem(last.res.score), el("small", "/" + diem(last.res.maxScore))] : "–")),
        el("div", el("span.lbl", "Kỹ năng vững"), el("b", String(tested.filter(function (k) { return lvOf(k.c, k.t) === "v"; }).length), el("small", "/" + tested.length))))));
    if (nW) box.appendChild(roadSVG(W, cur || (maxWeekSeen ? null : null), path, maxWeekSeen));
    // kỹ năng theo tuần giáo trình (D46a: tuần 1 → cuối, không xếp yếu lên trước); chưa gắn tuần / ngoài lộ trình ở cuối
    var tb = el("tbody"), pos = {}; order.forEach(function (id, i) { pos[id] = i; });
    function byWeek(x, y) { return (x.week || 1e6) - (y.week || 1e6) || (pos[x.id] != null ? pos[x.id] : 1e6) - (pos[y.id] != null ? pos[y.id] : 1e6) || String(x.name).localeCompare(String(y.name)); }
    tested.sort(byWeek).forEach(function (k) {
      var L = lvOf(k.c, k.t), dots = el("span.dots.tr");
      k.hist.forEach(function (v) { dots.appendChild(el("i." + (v ? "ok" : "sai"))); });
      tb.appendChild(el("tr", el("td", el("b", k.name), el("small", k.part)), el("td.mut", k.week ? "T" + k.week : "ngoài lộ trình"), el("td", el("span.lv." + L, LV[L])),
        el("td.r", el("span.big", String(k.c)), el("span.mut", "/" + k.t)), el("td", el("span.mbar", el("i." + L, { style: "width:" + Math.round(k.c / k.t * 100) + "%" }))), el("td", dots)));
    });
    if (!tested.length) tb.appendChild(el("tr.empty-row", el("td", { colspan: "6" }, "Chưa có bài nào.")));
    var untested = Object.keys(SK).map(function (id) { return SK[id]; }).filter(function (k) { return !k.t; });
    var more = untested.length ? el("details.untested", el("summary", "Chưa kiểm (" + untested.length + ")"), el("ul", untested.sort(byWeek).map(function (k) { return el("li", el("span.mut", k.week ? "T" + k.week : "–"), " ", k.name); }))) : null;
    box.appendChild(el("div.hsgrid",
      el("section", el("h2", "Kỹ năng"), el("table.t.sk", el("thead", el("tr", el("th", "Kỹ năng"), el("th", "Tuần"), el("th"), el("th.r", "Đúng"), el("th"), el("th", "Các lần"))), tb), more),
      el("section", el("h2", "Các bài đã làm"), attemptsTable(kid, D, true))));
  }
  /* các bài đã làm (mới trước) – bấm dòng là xem bài. withDots: chấm từng câu (chỉ khi bật kỹ năng) */
  function attemptsTable(kid, D, withDots) {
    var tb2 = el("tbody");
    D.attempts.slice().reverse().forEach(function (at) {
      var res = at.res, home = at.room.mode === "home", t0 = res.room.startsAt || at.room.createdAt, marks = (res.answers || []).map(function (an) { return an.value == null ? null : { correct: !!an.correct, points: an.points }; });
      tb2.appendChild(el("tr.click", { on: { click: function () { go("#/bai/" + at.room.code + "/" + kid.id); } } },
        el("td", el("b", ddmm(t0))), el("td", el("div", shortTitle(res.room.testTitle || at.room.testTitle), " ", el("span.pill" + (home ? ".home" : ".lop"), home ? "ở nhà" : "trên lớp")), withDots ? dotsOf(marks) : null),
        el("td.r", el("span.big", diem(res.score)), el("span.mut", "/" + diem(res.maxScore))), el("td.r.mut", mins(res.timeUsedMs || res.answers.reduce(function (x, a) { return x + (a.timeMs || 0); }, 0) || null)),
        el("td.r", el("a.lnk", { href: "#/bai/" + at.room.code + "/" + kid.id }, "Xem"), BC_ON ? bcLink(at.room.code, kid.id, ".ml") : null)));   // #88: + Báo cáo
    });
    if (!D.attempts.length) tb2.appendChild(el("tr.empty-row", el("td", { colspan: "5" }, "Chưa làm bài nào.")));
    return el("table.t.tests2", el("thead", el("tr", el("th", "Ngày"), el("th", "Đề"), el("th.r", "Điểm"), el("th.r", "Thời gian"), el("th"))), tb2);
  }
  /* #62 (M26): Hồ sơ gọn – tên + lớp, chỉ danh sách "Bài đã làm" (đề, ngày, điểm, thời gian) → bấm xem bài. */
  function paintLean(box, c, kid, D) {
    UI.clear(box);
    box.appendChild(el("div.hshead", avatar(kid.avatar, kid.name, "lg"), el("div", el("h1", kid.name), el("p.sub", c.name))));
    box.appendChild(el("section.lean", el("h2", "Bài đã làm"), attemptsTable(kid, D, false)));
  }
  function roadSVG(W, cur, path, seen) {
    var n = W.length, x0 = 60, x1 = 1300, COLS = { v: "#58B592", l: "#FCB515", o: "#FF7A59", x: "#4a56b8" }, out = [];
    var px = function (i) { return x0 + i * (x1 - x0) / Math.max(1, n - 1); };
    var reached = cur || n;   // chưa biết lớp đang ở tuần mấy → coi cả lộ trình đã học
    out.push('<path d="M' + x0 + ' 96 L' + x1 + ' 96" stroke="#34409a" stroke-width="6" stroke-linecap="round"/>');
    out.push('<path d="M' + x0 + ' 96 L' + px(reached - 1).toFixed(0) + ' 96" stroke="#aab2ea" stroke-width="6" stroke-linecap="round"/>');
    W.forEach(function (w, i) {
      var on = w.w <= reached, L = lvOf(w.c, w.t), x = px(i).toFixed(0);
      out.push('<circle cx="' + x + '" cy="96" r="' + (on ? 15 : 11) + '" fill="' + (on ? COLS[L] : "#141c55") + '" stroke="' + (on ? "#fff" : "#4a56b8") + '" stroke-width="3"><title>Tuần ' + w.w + (w.t ? " · " + w.c + "/" + w.t + " câu đúng" : "") + '</title></circle>');
      out.push('<text x="' + x + '" y="' + (on ? 101 : 100) + '" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="' + (on ? 13 : 11) + '" fill="' + (on ? "#0b1035" : "#6f78b8") + '">' + w.w + '</text>');
      var nm = String(w.name).split(/[:,(]/)[0].trim(); if (nm.length > 20) nm = nm.slice(0, 19) + "…";
      out.push('<text x="' + x + '" y="' + (i % 2 ? 146 : 52) + '" text-anchor="middle" font-family="Noto Sans" font-size="11.5" fill="' + (on ? "#cfd5ff" : "#6f78b8") + '">' + nm.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</text>');
    });
    if (cur) { var xc = px(cur - 1).toFixed(0); out.push('<path d="M' + xc + ' 66 l0 -10" stroke="#FCB515" stroke-width="3"/><rect x="' + (xc - 58) + '" y="6" width="116" height="26" rx="13" fill="#FCB515"/><text x="' + xc + '" y="24" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="12.5" fill="#0b1035">Lớp đang ở đây</text>'); }
    var lg = el("div.legend"); [["v", "vững"], ["l", "đang lên"], ["o", "cần ôn"], ["x", "chưa kiểm"]].forEach(function (x) { lg.appendChild(el("span", el("i", { style: "background:" + COLS[x[0]] }), x[1])); });
    if (cur) lg.appendChild(el("span", el("i.hollow"), "chưa học"));
    return el("section.road", el("h2", "Lộ trình " + (path.level ? "Level " + String(path.level).replace(/^L/, "") : ""), el("span", W.length + " tuần")), UI.svg('<svg viewBox="0 0 1360 160" class="path">' + out.join("") + '</svg>', "pathbox"), lg);
  }

  /* ---------- 🖍️ #88 Báo cáo từng bạn (PDF gửi phụ huynh) – plan thiet-ke/bao-cao/DESIGN-BUILD-PLAN-BAO-CAO.md mục B, C ----------
     #/bao-cao/CODE/SID: trang A4 xem trước (khung iframe – CSS báo cáo không lẫn màn) + Xưng Cô/Thầy + "Gợi ý của máy" (chỉ đọc, luôn soạn lại)
     + MỘT ô "Nhận xét gửi phụ huynh" (/500) + Lưu (saveReport: bản cô + gợi ý máy) + Xuất PDF (tự lưu trước, markExported) + "In / Lưu PDF" dự phòng.
     Bài đã thi: link Báo cáo + chip "Đã lưu nhận xét" + Xuất cả lớp (1 PDF, để in). Xem bài + Hồ sơ: nút/link Báo cáo.
     Máy chủ chưa có 4.10 (getReport → UNKNOWN_FN) hoặc APP_CONFIG.baoCao = false → ẩn hết. Nháp chưa lưu giữ ở máy (localStorage). */
  var BC_ON = APP_CONFIG.baoCao !== false && !!window.BaoCao && !!window.MAU_CAU;
  var V410 = null, V410P = null, LEAVE = null, LASTH = null;
  function has410() {
    if (!BC_ON || !window.Store || typeof Store.getReport !== "function") return Promise.resolve(false);
    if (V410 === true) return Promise.resolve(true);
    try { if (sessionStorage.getItem("apptest.gv.v410") === "1") { V410 = true; return Promise.resolve(true); } } catch (e) {}
    if (!V410P) V410P = apiRaw("getReport", "000000", "-").then(function () { return true; }, function (e) { return !!e && UI.errCode(e) !== "UNKNOWN_FN" && !/NETWORK|TIMEOUT|OFFLINE|BAD_TOKEN/.test(UI.errCode(e) || ""); }).then(function (y) {
      V410P = null; if (y) { V410 = true; try { sessionStorage.setItem("apptest.gv.v410", "1"); } catch (e) {} } return y; });
    return V410P;
  }
  function when410(node) { if (V410 !== true) { node.classList.add("hidden"); has410().then(function (y) { node.classList.toggle("hidden", !y); }); } return node; }
  function bcLink(code, sid, cls) { return when410(el("a.lnk.bcl" + (cls || ""), { href: "#/bao-cao/" + code + "/" + sid, on: { click: function (e) { e.stopPropagation(); } } }, "Báo cáo")); }
  function bcXung() { var x = LS.getItem("apptest.gv.xung"); return x === "thầy" || x === "cô" ? x : (/^thầy/i.test((G.user && G.user.name) || "") ? "thầy" : "cô"); }
  function bcHHMM(ms) { return ms ? hhmm(ms) + (ddmm(ms) !== ddmm(Date.now()) ? " " + ddmm(ms) : "") : ""; }
  /* Xuất cả lớp: 1 PDF, mỗi bạn đã vào 1 trang – bản cô đã lưu, bạn chưa lưu dùng gợi ý của máy (hỏi trước). Để in, không gửi phụ huynh (không markExported). */
  function bcExportClass(code, btn) {
    var GV = MAU_CAU.giaoDien.manGiaoVien, lbl = btn.querySelector(".bct"), old = lbl.textContent;
    btn.disabled = true; lbl.textContent = "Đang tải…";
    function done() { btn.disabled = false; lbl.textContent = old; }
    apiRaw("getClassReport", code).then(function (cr) {
      return getTest(cr.room.testId).then(function (t) {
        if (!cr.students.length) { done(); UI.toast("Chưa bạn nào làm bài này.", "warn"); return; }
        var go = function () {
          var xm = bcXung(), ds = cr.students.map(function (s) { return s.student; });
          var pages = cr.students.map(function (s) {
            return BaoCao.dung({ student: s.student, class: cr.class, room: cr.room, result: s.result, classScores: cr.classScores, questionStats: cr.questionStats },
              { bank: MAU_CAU, test: t, xung: s.saved ? s.saved.xung : xm, thuTu: BaoCao.thuTuOf(ds, s.student.id), text: s.saved ? s.saved.finalText : null, dongTrong: true }).html;
          });
          var fname = BaoCao.tenFileLop(cr.class && cr.class.name, cr.room.testTitle, cr.room.startsAt), k = BaoCao.khung(BaoCao.taiLieu(pages, fname.replace(/\.pdf$/, ""), true), { an: true });
          lbl.textContent = "Đang tạo PDF…";
          return k.ready.then(function (doc) { return BaoCao.xuatPdf(doc, fname, function (i, n) { lbl.textContent = "Đang tạo trang " + i + "/" + n + "…"; }); })
            .then(function (r) { k.iframe.remove(); done(); UI.toast("Đã tạo " + r.fileName + " (" + r.nPages + " trang)", "good"); },
              function (e) { k.iframe.remove(); done(); UI.toast(UI.errCode(e) === "VENDOR" ? "Chưa tải được bộ tạo PDF. Kiểm tra mạng rồi thử lại." : errText(e), "warn"); });
        };
        var chua = cr.students.filter(function (s) { return !s.saved; }).length;
        if (!chua) return go();
        var v = sheet(GV.nutXuatLop, el("p", GV.hoiXuatLop.replace("{n}", chua)),
          [el("button.gb.big", { type: "button", on: { click: function () { v._close(); done(); } } }, "Chưa"),
            el("button.gb.primary.big", { type: "button", on: { click: function () { v._close(); go(); } } }, "Vẫn xuất")]);
      });
    }).then(null, function (e) { done(); toastErr(e); });
  }
  function bcClassButton(code) {
    var GV = MAU_CAU.giaoDien.manGiaoVien, b = el("button.gb.bcxl", { type: "button" }, ic("pdf"), el("span.bct", GV.nutXuatLop));
    b.addEventListener("click", function () { bcExportClass(code, b); });
    return when410(el("span.bcxlw", b, el("small", GV.ghiChuXuatLop)));
  }
  /* chip "Đã lưu nhận xét" ở bảng Bài đã thi (1 lượt getClassReport, chạy nền) */
  function bcChips(code, slots) {
    has410().then(function (y) {
      if (!y) return;
      api("getClassReport", code).then(function (cr) {
        (cr.students || []).forEach(function (s) { var n = slots[s.student.id]; if (n && s.saved) n.appendChild(el("span.pill.bcda", MAU_CAU.giaoDien.manGiaoVien.chipDaLuu)); });
      }, function () {});
    });
  }
  function showReport(code, sid) {
    var GV = MAU_CAU.giaoDien.manGiaoVien;
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-bc", [header(), el("main.wrap", crumb([["…", "#/"], ["…", "#/bai/" + code], ["Báo cáo", ""]]), box)]);
    if (!BC_ON) { UI.clear(box); box.appendChild(el("p.err", "Báo cáo đang tắt.")); return; }
    Promise.all([api("getReport", code, sid), api("roomStatus", code).catch(function () { return null; })]).then(function (r) {
      var rep = r[0], rs = r[1];
      return getTest(rep.room.testId).then(function (t) { paintReport(box, code, sid, rep, rs, t); });
    }).then(null, onFail(box));
  }
  function paintReport(box, code, sid, rep, rs, t) {
    var GV = MAU_CAU.giaoDien.manGiaoVien, name = rep.student.name, room = rep.room;
    var a = app.querySelectorAll(".crumb a"); a[0].textContent = (rep.class && rep.class.name) || "Lớp"; a[0].href = "#/lop/" + (rep.class ? rep.class.id : "");
    a[1].textContent = ddmm(room.startsAt) + " · " + shortTitle(room.testTitle); a[1].href = (room.mode === "home" ? "#/nha/" : "#/bai/") + code;
    app.querySelector(".crumb b").textContent = "Báo cáo · " + name;
    var ds = rs ? rs.students.filter(function (s) { return s.joined || s.answered; }).map(function (s) { return { id: s.id, name: s.name }; }) : [];
    var thuTu = BaoCao.thuTuOf(ds, sid);
    var DK = "apptest.gv.bc." + code + "." + sid, draft = null;
    try { draft = JSON.parse(LS.getItem(DK) || "null"); } catch (e) {}
    var saved = rep.saved || null, xung = (draft && draft.xung) || (saved && saved.xung) || bcXung();
    var fname = BaoCao.tenFile(name, room.testTitle, room.startsAt);
    function build(text) { return BaoCao.dung(rep, { bank: MAU_CAU, test: t, xung: xung, thuTu: thuTu, text: text }); }
    var goiY = build(null).goiY;
    var ta = el("textarea.bcta", { rows: "10", maxlength: "500", placeholder: GV.goiYNhap.replace(/^Sửa lại theo lời của cô/, "Sửa lại theo lời của " + xung), "aria-label": GV.nhanXetGui });
    ta.value = draft ? draft.text : saved ? saved.finalText || "" : goiY;
    var dirty = !!draft && (!saved || draft.text !== saved.finalText || draft.xung !== saved.xung);
    var dem = el("span.bcdem"), st = el("span.bcst"), gy = el("div.bcgy", goiY);
    function setSt() {
      st.className = "bcst" + (dirty ? " chua" : saved ? " da" : " chua");
      st.textContent = dirty || !saved ? GV.chuaLuu + (draft && dirty ? " (nháp trên máy này)" : "") : "✓ " + GV.daLuu.replace("{gio}", bcHHMM(saved.savedAt));
    }
    function count() { dem.textContent = ta.value.length + "/500"; dem.classList.toggle("het", ta.value.length >= 500); }
    // xem trước: khung iframe rộng 794 px (A4), thu nhỏ vừa cột. #142: cao theo SỐ TRANG (nhận xét dài / bạn sai nhiều câu → trang 2) – không cắt;
    // khung chỉ để xem (pointer-events: none ở css) → vuốt / lăn chuột trên khung cuộn cả màn (iPad, đt), không bị khung "nuốt".
    var xem = el("div.bcxem"), kh = el("div.bckhung"); xem.appendChild(kh);
    var K = BaoCao.khung(BaoCao.taiLieu([build(ta.value).html], fname.replace(/\.pdf$/, "")), { parent: kh, title: "Xem trước báo cáo " + name });
    function fit() { var w = Math.max(200, xem.clientWidth - 2 * (parseFloat(getComputedStyle(xem).paddingLeft) || 0)), s = Math.min(1, w / 794), H = parseFloat(K.iframe.style.height) || 1123;
      kh.style.width = Math.floor(794 * s) + "px"; kh.style.height = Math.ceil(H * s) + "px"; K.iframe.style.transform = "scale(" + s + ")"; }
    var tm = null;
    function repaint() { clearTimeout(tm); tm = setTimeout(function () { K.ready.then(function (doc) { doc.body.innerHTML = build(ta.value).html; BaoCao.vuaTrang(doc); K.iframe.style.height = BaoCao.caoTaiLieu(doc) + "px"; fit(); }); }, 200); }
    K.ready.then(fit);
    function keepDraft() { try { if (dirty) LS.setItem(DK, JSON.stringify({ text: ta.value, xung: xung, at: Date.now() })); else LS.removeItem(DK); } catch (e) {} }
    ta.addEventListener("input", function () { dirty = !saved || ta.value !== saved.finalText || xung !== saved.xung; count(); setSt(); keepDraft(); repaint(); });
    // Xưng: gợi ý soạn lại; ô sửa đổi theo nếu cô chưa sửa gì (đang đúng bằng gợi ý cũ)
    var seg = el("span.bcseg", { role: "group", "aria-label": GV.xungHo });
    [["cô", GV.co], ["thầy", GV.thay]].forEach(function (x) {
      seg.appendChild(el("button" + (x[0] === xung ? ".on" : ""), { type: "button", "aria-pressed": x[0] === xung ? "true" : "false", "data-x": x[0], on: { click: function () {
        if (x[0] === xung) return;
        var was = ta.value === goiY; xung = x[0]; LS.setItem("apptest.gv.xung", xung);
        Array.prototype.forEach.call(seg.children, function (b) { var on = b.getAttribute("data-x") === xung; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
        goiY = build(null).goiY; gy.textContent = goiY; if (was) ta.value = goiY;
        ta.placeholder = GV.goiYNhap.replace(/^Sửa lại theo lời của cô/, "Sửa lại theo lời của " + xung);
        dirty = !saved || ta.value !== saved.finalText || xung !== saved.xung; count(); setSt(); keepDraft(); repaint();
      } } }, x[1]));
    });
    var chep = el("button.lnk.bcchep", { type: "button", on: { click: function () { ta.value = goiY; ta.dispatchEvent(new Event("input")); ta.focus(); } } }, "⤓ " + GV.chepGoiY);
    var saving = null;
    function luu() {
      if (saving) return saving;
      st.className = "bcst"; st.textContent = GV.dangLuu; luuB.disabled = true;
      var text = ta.value.replace(/\s+$/, "");
      saving = apiRaw("saveReport", code, sid, { finalText: text, suggestedText: goiY, xung: xung, bankVersion: String(MAU_CAU.version || "") }).then(function (r) {
        saving = null; luuB.disabled = false;
        saved = { finalText: text, suggestedText: goiY, xung: xung, bankVersion: MAU_CAU.version, savedAt: (r && r.savedAt) || Date.now(), exportedAt: saved && saved.exportedAt };
        dirty = ta.value !== text; keepDraft(); setSt(); drop("bcl:");
        return r;
      }, function (e) {
        saving = null; luuB.disabled = false; st.className = "bcst loi"; st.textContent = GV.loiLuu; toastErr(e); try { e._daBao = true; } catch (x) {}   // chữ vẫn trong ô + nháp trên máy
        throw e;
      });
      return saving;
    }
    var luuB = el("button.gb.bcluu", { type: "button", on: { click: function () { luu().then(function () { UI.toast("Đã lưu nhận xét", "good"); }, function () {}); } } }, GV.nutLuu);
    /* #205 (D110): "Gửi phụ huynh" – lưu rồi đánh dấu đã gửi (exportedAt, như Xuất PDF): nhận xét hiện ở trang "Dành cho phụ huynh" của con */
    var gst = el("span.bcgui");
    function veGui() { gst.textContent = saved && saved.exportedAt ? "✓ Đã gửi phụ huynh " + ddmm(saved.exportedAt) : ""; }
    var guiB = el("button.gb.primary.bcguib", { type: "button", on: { click: function () {
      guiB.disabled = true;
      (dirty || !saved ? luu() : Promise.resolve()).then(function () { return apiRaw("markExported", code, sid); }).then(function (m) {
        guiB.disabled = false; if (saved) saved.exportedAt = (m && m.exportedAt) || Date.now(); veGui(); drop("bcl:"); UI.toast("Đã gửi cho phụ huynh", "good");
      }, function (e) { guiB.disabled = false; if (!(e && e._daBao)) toastErr(e); });
    } } }, "Gửi phụ huynh");
    var fl = el("small.bcfile", fname);
    var xB = el("button.gb.primary.big.bcxuat", { type: "button" }, ic("pdf"), el("span.bct", GV.nutXuatPdf));
    xB.addEventListener("click", function () {
      var lbl = xB.querySelector(".bct"); xB.disabled = true; lbl.textContent = "Đang tạo PDF…";
      function done() { xB.disabled = false; lbl.textContent = GV.nutXuatPdf; }
      (dirty || !saved ? luu() : Promise.resolve()).then(function () {
        var k = BaoCao.khung(BaoCao.taiLieu([build(saved.finalText).html], fname.replace(/\.pdf$/, "")), { an: true });
        return k.ready.then(function (doc) { return BaoCao.xuatPdf(doc, fname); }).then(function (res) {
          k.iframe.remove(); done();
          apiRaw("markExported", code, sid).then(function (m) { if (saved) saved.exportedAt = (m && m.exportedAt) || Date.now(); veGui(); drop("bcl:"); }, function () {});
          UI.toast("Đã tạo " + res.fileName, "good");
        }, function (e) { k.iframe.remove(); throw e; });
      }).then(null, function (e) { done(); if (UI.errCode(e) === "VENDOR") UI.toast("Chưa tải được bộ tạo PDF. Thử lại, hoặc bấm “In / Lưu PDF”.", "warn"); else if (!(e && e._daBao)) toastErr(e); });
    });
    var inB = el("button.lnk.bcin", { type: "button", on: { click: function () { K.ready.then(function (doc) { try { doc.defaultView.focus(); doc.defaultView.print(); } catch (e) { toastErr(e); } }); } } }, "In / Lưu PDF");
    var res = rep.result || {};
    var pan = el("aside.bcpan",
      el("h2", name + " · " + diem(res.score) + "/" + diem(res.maxScore)),
      el("div.bcsub", "Máy gợi ý sẵn, " + xung + " sửa theo lời mình rồi bấm Lưu. PDF dùng bản đã lưu."),
      el("div.bclab", el("span", GV.xungHo), seg),
      el("div.bclab", el("span", GV.goiYMay), chep), gy,
      el("div.bclab", el("label", { for: "bcta" }, GV.nhanXetGui), dem), ta,
      el("div.bcluuh", luuB, guiB, st, gst),
      el("div.bcxuatw", xB, fl, el("div.bcphu", inB)));
    ta.id = "bcta";
    UI.clear(box);
    box.appendChild(el("div.bcgrid", xem, pan));
    count(); setSt(); veGui(); fit();
    window.addEventListener("resize", fit); keyOff.push(function () { window.removeEventListener("resize", fit); clearTimeout(tm); });
    // hỏi khi rời trang mà chưa lưu (đổi trang trong app + đóng tab)
    LEAVE = function () { return !dirty || window.confirm("Nhận xét của " + name + " chưa lưu. Vẫn rời trang? (Nháp vẫn giữ trên máy này.)"); };
    var bu = function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", bu); keyOff.push(function () { window.removeEventListener("beforeunload", bu); });
  }

  /* ---------- điều hướng ---------- */
  /* #49 (D55): đồ dùng chung cho js/quan-ly.js (admin + thầy phụ trách) */
  /* #216 D123: việc quản lý (lưu / xoá / khoá lớp, thầy cô, học sinh) thành công → nhật ký "quan_ly" (không ghi mật khẩu, tên học sinh) */
  function apiQl(name, p) {
    var r = apiRaw.apply(null, arguments);
    if (window.NhatKy && /^(save|delete|set|reset|move|import)/i.test(String(name))) Promise.resolve(r).then(function () {
      var o = p && typeof p === "object" ? p : {}, ct = { ham: name };
      if (o.id) ct.id = String(o.id).slice(0, 40); if (o.classId) ct.lop = o.classId; if (o.locked != null) ct.khoa = !!o.locked;
      if (Array.isArray(o.students)) ct.soHs = o.students.length;
      NhatKy.ghi("quan_ly", ct);
    }, function () {});
    return r;
  }
  var X = { ic: ic, sheet: sheet, api: apiQl /* #61: quan-ly.js tự giữ promise trong bộ nhớ của nó → không chặn */, drop: drop, route: function () { route(); }, roomsOf: function (c) { return roomsOf(c); }, rejoinBand: rejoinBand,
    shortTitle: shortTitle, ddmm: ddmm, avatar: avatar, classTile: classTile /* #62: ô lớp */ };
  /* #216 (D123): nhật ký – xem kết quả / báo cáo / lớp / giáo án / quản lý (mỗi trang ghi 1 lần mỗi lượt mở) */
  var NK_LAST = "";
  function nkTrang(p) {
    if (!window.NhatKy) return;
    var k = p.join("/"); if (k === NK_LAST) return; NK_LAST = k;
    var v = null, ct = {};
    if (p[0] === "lop" && p[1]) { v = "xem_lop"; ct.lop = p[1]; if (p[2]) ct.muc = p[2]; }
    else if ((p[0] === "bai" || p[0] === "nha" || p[0] === "chua" || p[0] === "tongket") && p[1]) { v = "xem_ket_qua"; ct.phong = p[1]; ct.loai = p[0]; if (p[2]) ct.hs = p[2]; }
    else if (p[0] === "ban" && p[1]) { v = "xem_ket_qua"; ct.loai = "ho-so"; ct.lop = p[1]; ct.hs = p[2] || ""; }
    else if (p[0] === "bao-cao" && p[1]) { v = "xem_bao_cao"; ct.phong = p[1]; ct.hs = p[2] || ""; }
    else if (p[0] === "phong" && p[1]) { v = "xem_trang"; ct.trang = "phong"; ct.phong = p[1]; }
    else if (p[0] === "giao-an" || p[0] === "de-cua-toi" || p[0] === "de-gv") { v = "xem_trang"; ct.trang = p[0]; }
    else if (p[0] === "quan-ly" || p[0] === "ql") { v = "quan_ly"; ct.trang = p.join("/"); }
    if (v) NhatKy.ghi(v, ct);
  }
  function route() {
    if (LEAVE && location.hash !== LASTH && !LEAVE()) { history.replaceState(null, "", LASTH || "#/"); return; }   // #88: nhận xét chưa lưu → hỏi trước khi rời
    LEAVE = null; LASTH = location.hash;
    NAV++;   // #61: trả lời muộn của trang cũ không vẽ nữa (xem guard)
    clearAll();
    if (!G.token) return showLogin();
    var h = location.hash.replace(/^#\/?/, ""), qi = h.indexOf("?"), qs = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : "");
    if (qi >= 0) h = h.slice(0, qi);
    var p = h.split("/").filter(Boolean).map(decodeURIComponent);
    window.scrollTo(0, 0);
    nkTrang(p);   /* #216 D123 */
    if (p[0] === "lop" && p[1] && (p[2] === "de" || p[2] === "nha") && qs.get("de")) drop("tests:");   // #208: đề vừa lưu ở màn soạn đề → tải lại danh sách đề
    if (p[0] === "lop" && p[1] && p[2] === "de") return showChoose(p[1], qs);
    if (p[0] === "lop" && p[1] && p[2] === "nha") return showHomework(p[1], qs);
    if (p[0] === "lop" && p[1]) return showClass(p[1]);
    if (p[0] === "phong" && p[1]) return showRoom(p[1]);
    if (p[0] === "control" && p[1]) { location.replace("#/phong/" + p[1]); return; }   // tab Control cũ → trang phòng (D45-4)
    if (p[0] === "chua" && p[1]) return showReview(p[1], false);
    if (p[0] === "bai" && p[1] && p[2]) return showKid(p[1], p[2]);
    if (p[0] === "bai" && p[1]) return showSession(p[1]);
    if (p[0] === "nha" && p[1]) return showHomeResult(p[1]);
    if (p[0] === "tongket" && p[1]) return showSummary(p[1]);   // #82 (M30.9)
    if (p[0] === "ban" && p[1] && p[2]) return showProfile(p[1], p[2]);
    if (p[0] === "bao-cao" && p[1] && p[2]) return showReport(p[1], p[2]);   // #88
    if (p[0] === "de-cua-toi") return showTuTao("de");   // #171
    if (p[0] === "tao-de") return showTuTao("tao", p[1], qs.get("goi-y"), qs.get("kn") || qs.get("lop-id") ? { kn: (qs.get("kn") || "").split(",").filter(Boolean), lop: qs.get("lop") || "", classId: qs.get("lop-id") || "", dich: qs.get("dich") || "" } : null);   // #208: + dich (nha / kt), giữ cả khi đã lưu (#/tao-de/ID?lop-id=&dich=)   // #205: kn = kỹ năng từ "Ưu tiên dạy gì"
    if (p[0] === "de-gv") return showTuTao("gv");
    if (p[0] === "giao-an") return showGiaoAn();   // #182
    return showHome();
  }
  var SKEY = V4 ? "apptest.login.v4" : "apptest.gv", checking = null;
  if (V4) {
    var s1 = null; try { s1 = Store.savedLogin(); } catch (e) {}
    if (s1 && s1.home === "student") { location.replace(APP_CONFIG.studentUrl || "student.html"); return; }
    if (s1 && s1.token) { G.token = s1.token; G.user = s1.user; if (typeof Store.me === "function") checking = s1.token; }
  } else { try { var s0 = JSON.parse(LS.getItem("apptest.gv") || "null"); if (s0 && s0.token) { G.token = s0.token; G.user = s0.user; } } catch (e) {} }
  window.addEventListener("hashchange", route);
  window.addEventListener("storage", function (e) { if (e.key === SKEY && !e.newValue && G.token) { G.token = null; G.user = null; C = {}; showLogin(); } });
  route();
  if (checking) UI.call("me", checking).then(function (r) { if (r && r.user && G.token === checking) G.user = Object.assign(G.user || {}, r.user); },
    function (e) { if (UI.errCode(e) === "BAD_TOKEN" && G.token === checking) { try { Store.forgetLogin(); } catch (x) {} G.token = null; G.user = null; C = {}; showLogin(); } });
})();
