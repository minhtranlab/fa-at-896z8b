/* App Test – tiện ích dùng chung cho màn con và màn cô (🎨 #1). Không thư viện ngoài. */
(function () {
  "use strict";
  var UI = {};

  /* el("div.cls#id", {attrs, on:{click}}, children...) */
  UI.el = function (sel, props) {
    var m = String(sel).match(/^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i) || [];
    var node = document.createElement(m[1] || "div");
    (m[2] || "").replace(/([.#])([\w-]+)/g, function (_, t, n) { if (t === ".") node.classList.add(n); else node.id = n; });
    var kids = Array.prototype.slice.call(arguments, 2);
    if (props && (typeof props !== "object" || props.nodeType || Array.isArray(props))) { kids.unshift(props); props = null; }
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === "on") Object.keys(v).forEach(function (ev) { node.addEventListener(ev, v[ev]); });
      else if (k === "html") node.innerHTML = v;
      else if (k === "text") node.textContent = v;
      else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
      else if (v === true) node.setAttribute(k, "");
      else if (v !== false && v != null) node.setAttribute(k, v);
    });
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) add(c); else node.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return node;
  };
  UI.svg = function (markup, cls) { var s = document.createElement("span"); s.className = "svgbox" + (cls ? " " + cls : ""); s.innerHTML = markup; return s; };
  UI.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  UI.$ = function (s, root) { return (root || document).querySelector(s); };

  /* ---------- lỗi ---------- */
  UI.ERR = {
    ROOM_NOT_FOUND: "Mã phòng chưa đúng. Bạn kiểm tra lại nhé.",
    USER_NOT_FOUND: "Tên đăng nhập chưa đúng.",
    NOT_IN_CLASS: "Đây không phải phòng của lớp bạn.",
    WRONG_PASSWORD: "Mật khẩu chưa đúng.",
    BAD_TOKEN: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.",
    ROOM_ENDED: "Bài đã hết giờ.",
    NOT_ALLOWED: "Tài khoản này không được phép thực hiện thao tác này.",
    NETWORK: "Mạng hơi yếu. Bài làm của bạn vẫn được giữ và máy sẽ tự gửi lại.",
    TIMEOUT: "Mạng chậm quá. Máy sẽ tự gửi lại nhé.",
    NOT_STARTED: "Bài chưa bắt đầu. Bạn đợi một chút nhé.",
    SUBMITTED: "Bạn đã nộp bài rồi.",
    LOCKED: "Bạn đã nhập sai nhiều lần. Hãy đợi một lát rồi thử lại nhé.",
    BAD_TEST: "Không tìm thấy bài kiểm tra này.",
    BAD_QUESTION: "Không tìm thấy câu hỏi này.",
    TOO_BIG: "Câu trả lời quá dài.",
    BUSY: "Máy chủ đang bận. Bạn thử lại sau ít giây nhé.",
    LINK_NOT_FOUND: "Link chưa đúng.",
    ROOM_CLOSED: "Phòng đã đóng rồi.",
    KICKED: "Tài khoản của bạn vừa được dùng để vào bài trên máy khác.",
    NO_USERNAME: "Bạn gõ tên đăng nhập nhé.",
    NO_PASSWORD: "Tài khoản chưa có mật khẩu. Bạn hỏi thầy cô nhé.",
    DISABLED: "Tài khoản này đang tạm ngừng hoạt động. Bạn hỏi thầy cô nhé.",
    ROOM_OPEN: "Lớp này đang có phòng mở.",
    ROOM_CANCELLED: "Cô đã huỷ phòng.",   // 4.9 (#81)
    ROOM_STARTED: "Phòng đã bắt đầu – bấm Kết thúc nhé.",   // 4.9 (#81): huỷ phòng sau Start
    ERROR: "Có trục trặc nhỏ. Bạn thử lại nhé."
  };
  UI.errCode = function (e) { return (e && (e.code || e.error)) || "ERROR"; };
  UI.errText = function (e) { var c = UI.errCode(e); return UI.ERR[c] || (UI.ERR.ERROR + " (" + c + ")"); };
  /* Gọi Store và chuẩn hoá: resolve {ok:false,error} cũng thành reject. */
  UI.call = function (name) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (!window.Store || typeof Store[name] !== "function") return Promise.reject(Object.assign(new Error("NO_STORE"), { code: "ERROR" }));
    return Promise.resolve().then(function () { return Store[name].apply(Store, args); }).then(function (r) {
      if (r && r.ok === false) { var e = new Error(r.error || "ERROR"); e.code = r.error || "ERROR"; throw e; }
      return r;
    });
  };

  UI.toast = function (msg, kind) {
    var box = UI.$("#toasts") || document.body.appendChild(UI.el("div#toasts"));
    var t = UI.el("div.toast" + (kind ? "." + kind : ""), msg);
    box.appendChild(t);
    var lau = kind === "warn" || kind === "bad" ? 5200 : 2600;   // #216: lời báo lỗi giữ lâu hơn để kịp đọc
    setTimeout(function () { t.classList.add("out"); }, lau);
    setTimeout(function () { t.remove(); }, lau + 500);
  };
  /* #216 (góp ý Nguyên, Minh chốt 30/12): BẢNG BÁO sau khi LƯU / GỬI – luôn rõ ràng, không tự mất khi có nút để bấm.
     UI.bao({loai: "ok"|"loi", tieuDe, chu, nut: [{ten, fn, chinh}], giu: ms}) → {dong}. Thành công không có nút → tự tắt sau 4 s.
     Lỗi: nói lỗi gì (chu) + nút "Làm lại". Chỉ một bảng một lúc (bảng mới thay bảng cũ). */
  UI.bao = function (o) {
    o = o || {};
    var cu = UI.$("#bao-luu"); if (cu) cu.remove();
    var loi = o.loai === "loi", hen = null;
    function dong() { clearTimeout(hen); b.classList.add("out"); setTimeout(function () { b.remove(); }, 250); }
    var nut = (o.nut || []).map(function (n) {
      return UI.el("button.bao-nut" + (n.chinh ? ".chinh" : ""), { type: "button", on: { click: function () { dong(); if (n.fn) n.fn(); } } }, n.ten);
    });
    var b = UI.el("div#bao-luu.bao-luu" + (loi ? ".loi" : ".ok"), { role: loi ? "alert" : "status", "aria-live": loi ? "assertive" : "polite" },
      UI.el("span.bao-ico", { "aria-hidden": "true" }, loi ? "!" : "✓"),
      UI.el("div.bao-chu", UI.el("b", o.tieuDe || (loi ? "Chưa lưu được" : "Đã lưu")), o.chu ? UI.el("span", o.chu) : null),
      nut.length ? UI.el("div.bao-nuts", nut) : null,
      UI.el("button.bao-x", { type: "button", "aria-label": "Đóng", on: { click: dong } }, "✕"));
    document.body.appendChild(b);
    var giu = o.giu != null ? o.giu : loi ? 0 : nut.length ? 9000 : 4000;
    if (giu > 0) hen = setTimeout(dong, giu);
    return { dong: dong, node: b };
  };
  /* #216: lỗi khi lưu / gửi → câu nói rõ chuyện gì xảy ra (không chỉ mã lỗi) */
  UI.loiLuu = function (e) {
    var c = UI.errCode(e), M = {
      NETWORK: "Không gửi được tới máy chủ – mạng đang yếu hoặc mất. Kiểm tra mạng rồi bấm Làm lại.",
      OFFLINE: "Máy đang mất mạng. Có mạng lại thì bấm Làm lại.",
      TIMEOUT: "Máy chủ trả lời chậm quá. Bấm Làm lại nhé.",
      BAD_TOKEN: "Hết phiên đăng nhập. Đăng nhập lại rồi lưu lại nhé (câu trong đề vẫn được giữ trên máy).",
      NOT_ALLOWED: "Tài khoản này không được phép lưu đề.",
      LIMIT_TUAN: "Đã tạo đủ số đề của tuần này. Tuần sau tạo tiếp nhé.",
      BUSY: "Máy chủ đang bận. Chờ vài giây rồi bấm Làm lại.",
      UNKNOWN_FN: "Máy chủ chưa bật chức năng này.", TU_TAO_CHUA_BAT: "Máy chủ chưa bật Tạo đề."
    };
    return M[c] || (e && e.message && !/^[A-Z_]+$/.test(e.message) ? e.message : UI.ERR[c] || "Có trục trặc (" + c + "). Bấm Làm lại nhé.");
  };

  /* ---------- toàn màn hình ---------- */
  UI.fullscreen = {
    can: function () { var d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen); },
    is: function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
    enter: function (node) {
      node = node || document.documentElement;
      try { var p = (node.requestFullscreen || node.webkitRequestFullscreen).call(node); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {}); } catch (e) {}
    },
    exit: function () { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} },
    toggle: function () { if (this.is()) this.exit(); else this.enter(); }
  };

  /* ---------- đọc to (D24: chỉ khi máy có giọng tiếng Việt) ---------- */
  function viVoice() {
    if (!("speechSynthesis" in window)) return null;
    try { return speechSynthesis.getVoices().filter(function (x) { return /^vi/i.test(x.lang); })[0] || null; } catch (e) { return null; }
  }
  UI.hasViVoice = function () { return !!viVoice(); };
  /* Giọng đọc nạp chậm trên nhiều máy: gọi cb khi danh sách giọng thay đổi. */
  UI.onVoices = function (cb) {
    if (!("speechSynthesis" in window)) return;
    try { if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", cb); else speechSynthesis.onvoiceschanged = cb; } catch (e) {}
  };
  UI.speak = function (text) {
    var v = viVoice();
    if (!v || !text) return false;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); u.lang = "vi-VN"; u.rate = 0.9; u.voice = v;
    speechSynthesis.speak(u); return true;
  };

  /* ---------- đồng hồ tròn vơi dần, KHÔNG có số (D19) ----------
     UI.ring(cls) → node; node._set(phần còn lại 0..1). Màu: xanh → vàng khi còn ít (không đỏ, không số). */
  UI.ring = function (cls) {
    // #10 theme C: quỹ đạo vơi dần quanh một hành tinh, mặt trăng ở đầu cung; xanh → vàng khi còn <20%. Màu ở theme-c.css.
    var R = 40, C = 2 * Math.PI * R;
    var box = UI.svg('<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="orb-track" cx="50" cy="50" r="' + R + '" fill="none" stroke-width="9"/>' +
      '<circle class="ring-pie" cx="50" cy="50" r="' + R + '" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + C + ' ' + C + '" transform="rotate(-90 50 50)"/>' +
      '<circle class="orb-body" cx="50" cy="50" r="21"/><circle class="orb-crater" cx="43" cy="44" r="5"/><circle class="orb-crater" cx="57" cy="57" r="3.5"/><circle class="orb-crater" cx="58" cy="42" r="2.2"/>' +
      '<circle class="orb-moon" cx="50" cy="10" r="7.5" stroke-width="2.5"/></svg>', "tclock" + (cls ? " " + cls : ""));
    box.setAttribute("role", "img"); box.setAttribute("aria-label", "Thời gian làm bài");
    var pie = box.querySelector(".ring-pie"), moon = box.querySelector(".orb-moon");
    box._set = function (f) {
      f = Math.max(0, Math.min(1, f));
      pie.setAttribute("stroke-dasharray", (f * C).toFixed(2) + " " + C.toFixed(2));
      var a = f * 2 * Math.PI; moon.setAttribute("cx", (50 + R * Math.sin(a)).toFixed(2)); moon.setAttribute("cy", (50 - R * Math.cos(a)).toFixed(2));
      box.classList.toggle("low", f < 0.2); box.classList.toggle("empty", f <= 0);
    };
    box._set(1);
    return box;
  };
  /* Thời gian theo đồng hồ máy chủ: t = {startedAt, endsAt, skew}. Trả {left (ms), frac (0..1)}. */
  UI.timeLeft = function (t) {
    if (!t || !t.endsAt || !t.startedAt) return null;
    var n = Date.now() + (t.skew || 0), total = t.endsAt - t.startedAt;
    return { left: t.endsAt - n, frac: total > 0 ? Math.max(0, Math.min(1, (t.endsAt - n) / total)) : 0 };
  };
  /* Lấy giờ từ trả lời của store (getSession.room, poll, roomStatus); "now" = giờ máy chủ để bù lệch đồng hồ máy. */
  UI.readTiming = function (o, prev) {
    if (!o) return prev || null;
    var ms = function (v) { if (v == null || v === "") return null; var n = typeof v === "number" ? v : Date.parse(v); return isFinite(n) ? n : null; };
    var st = ms(o.startedAt), en = ms(o.endsAt), nw = ms(o.now != null ? o.now : o.serverNow);
    if (!st || !en) return prev || null;
    return { startedAt: st, endsAt: en, skew: nw ? nw - Date.now() : (prev ? prev.skew : 0) };
  };

  /* ---------- biểu tượng ---------- */
  var I = {
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    speaker: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 9l5 6M17 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5 4h13l-3 4 3 4H5z" fill="currentColor"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
    rotate: '<svg viewBox="0 0 64 64"><rect x="20" y="6" width="24" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><rect x="10" y="34" width="44" height="24" rx="5" fill="currentColor" opacity=".25"/><path d="M50 14a18 18 0 0 1 4 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M58 26l-4 5-5-4" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  UI.icon = function (name) { return UI.svg(I[name] || "", "ico"); };

  /* ---------- nhân vật (tự vẽ; theme C: mặt cười phi hành gia) ---------- */
  UI.mascotSVG = function (mood) {
    // #10 theme C: mặt cười vàng đội mũ phi hành gia (màu qua class, xem base.css .m-*)
    mood = mood || "happy";
    var mouth = mood === "wow" ? '<ellipse class="m-ink" cx="50" cy="64" rx="6" ry="7"/>'
      : mood === "wait" ? '<path class="m-ink-s" d="M42 64 Q50 68 58 64" fill="none" stroke-width="4.5" stroke-linecap="round"/>'
      : '<path class="m-ink-s" d="M38 62 q12 11 24 0" fill="none" stroke-width="4.5" stroke-linecap="round"/>';
    var eyes = mood === "wait"
      ? '<path class="m-ink-s" d="M34 50 Q39 45 44 50M56 50 Q61 45 66 50" fill="none" stroke-width="4" stroke-linecap="round"/>'
      : '<ellipse class="m-ink" cx="39" cy="49" rx="4.5" ry="6"/><ellipse class="m-ink" cx="61" cy="49" rx="4.5" ry="6"/>';
    return '<svg viewBox="0 0 100 100" class="mascot-svg" aria-hidden="true">' +
      '<circle class="m-face" cx="50" cy="54" r="33"/>' + eyes + '<circle class="m-cheek" cx="30" cy="61" r="4.5" opacity=".35"/><circle class="m-cheek" cx="70" cy="61" r="4.5" opacity=".35"/>' + mouth +
      '<circle class="m-glass" cx="50" cy="52" r="45" stroke-width="4"/><path class="m-shine" d="M22 30 a34 34 0 0 1 22 -14" fill="none" stroke-width="5" stroke-linecap="round" opacity=".8"/>' +
      '</svg>';
  };
  UI.mascot = function (mood, cls) { return UI.svg(UI.mascotSVG(mood), "mascot " + (cls || "")); };

  /* ---------- bàn phím số trên màn hình ---------- */
  UI.keypad = function (onKey) {
    var pad = UI.el("div.keypad", { role: "group", "aria-label": "Bàn phím số" });
    "1234567890".split("").forEach(function (d) {
      pad.appendChild(UI.el("button.key", { type: "button", "data-k": d, on: { click: function () { onKey(d); } } }, d));
    });
    pad.appendChild(UI.el("button.key.key-del", { type: "button", "aria-label": "Xoá", on: { click: function () { onKey("del"); } } }, UI.icon("del"), UI.el("span", "Xoá")));
    return pad;
  };

  /* Bàn phím thật (máy tính): số, Backspace, mũi tên. Trả hàm gỡ. */
  UI.bindKeys = function (handler) {
    function f(e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (/^[0-9]$/.test(e.key)) { handler(e.key); e.preventDefault(); }
      else if (e.key === "Backspace" || e.key === "Delete") { handler("del"); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") handler(e.key);
    }
    document.addEventListener("keydown", f);
    return function () { document.removeEventListener("keydown", f); };
  };

  UI.modal = function (title, body, opts) {
    opts = opts || {};
    var close = function () { wrap.remove(); if (opts.onClose) opts.onClose(); };
    var wrap = UI.el("div.modal-wrap", { on: { click: function (e) { if (e.target === wrap) close(); } } },
      UI.el("div.modal" + (opts.wide ? ".wide" : ""), { role: "dialog", "aria-modal": "true" },
        UI.el("div.modal-head", UI.el("h2", title), UI.el("button.icon-btn", { type: "button", "aria-label": "Đóng", on: { click: close } }, UI.icon("close"))),
        UI.el("div.modal-body", body)));
    document.body.appendChild(wrap);
    return { close: close, node: wrap };
  };

  UI.fmtClock = function (ms) {
    var neg = ms < 0; ms = Math.abs(ms);
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60); s = s % 60;
    return (neg ? "-" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  };

  window.UI = UI;
})();
