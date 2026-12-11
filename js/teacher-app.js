/* App Test – màn cô / thầy phụ trách / admin · luồng bản 2 (🖍️ #16, 11/12/2026).
   Mẫu Minh duyệt: thiet-ke/luong-co/ · luồng LUONG.md mục 2 (T1–T12) · D39, D41. Chỉ nói chuyện với window.Store (API-CONTRACT.md bản 3).
   Trang (theo #hash, mở được ở tab mới – Control):
     #/                trang chủ (lớp của cô; thầy/admin: chọn giáo viên) + băng "Vào lại"
     #/lop/ID          trang lớp: học sinh · Làm test trên lớp · Giao bài về nhà · Bài đã thi
     #/lop/ID/de       chọn đề + bản giấy PDF + thời gian làm bài (gợi ý 40)
     #/lop/ID/nha      giao bài về nhà (hợp đồng 3.1: createAssignment)
     #/phong/CODE      Present (chia sẻ trên Meet): link + Copy, tên bạn đã vào, Start, đồng hồ, +5, Kết thúc → tự sang chữa bài
     #/control/CODE    Control (tab riêng, chỉ cô): từng bạn, sự kiện, Start/+5/Kết thúc; thầy/admin chỉ xem khi không có quyền
     #/chua/CODE       chữa bài: thanh câu (sai nhiều → làm lâu → đúng), câu như màn con, Bút 3 màu, Hiện đáp án
     #/bai/CODE        bài đã thi: từng bạn, Tải PDF đề, Tải bảng điểm, Chữa bài chung
     #/bai/CODE/SID    bài chi tiết của một bạn
     #/nha/CODE        kết quả bài về nhà (nhãn "làm ở nhà"; roomStatus mode:"home"), Copy link, Đóng bài
   Nguyên tắc (D41f): không dòng giải thích; hướng dẫn chỉ hiện khi bấm. Present KHÔNG có điểm, chỉ tên bạn đã vào (D41g).
   Nhanh (D41e): dữ liệu tải trước và giữ trong bộ nhớ (C), nút đổi màn ngay rồi mới chờ máy chủ. */
(function () {
  "use strict";
  var el = UI.el, app = document.getElementById("app"), LS = window.localStorage;
  var G = { token: null, user: null };
  var timers = [], keyOff = [];
  var ROLE_TAG = { teacher: ["Giáo viên", ""], supervisor: ["Thầy phụ trách", "thay"], admin: ["Admin", "adm"] };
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
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wifi: '<svg viewBox="0 0 24 24"><path d="M3 8.5a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0M9 15.5a4.5 4.5 0 0 1 6 0M4 4l16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    pen: '<svg viewBox="0 0 24 24"><path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5z M14.5 6l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eraser: '<svg viewBox="0 0 24 24"><path d="M8.5 20H20M4.6 15.4l9.2-9.2a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L12 20H8.5l-3.9-3.9a.5.5 0 0 1 0-.7zM9 11l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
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
    var c = UI.errCode(e), M = { ROOM_OPEN: "Lớp này đang có phòng mở.", NOT_ALLOWED: "Tài khoản này chỉ được xem.", ROOM_CLOSED: "Phòng đã đóng.", NETWORK: "Mạng chậm – thử lại nhé." };
    return M[c] || UI.errText(e);
  }
  function hhmm(ms) { if (!ms) return ""; var d = new Date(ms); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function hms(ms) { var d = new Date(ms); return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
  function ddmm(ms) { if (!ms) return ""; var d = new Date(ms); return pad(d.getDate()) + "/" + pad(d.getMonth() + 1); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function mins(ms) { return ms == null ? "–" : Math.max(0, Math.round(ms / 60000)) + " phút"; }
  function mmss(ms) { if (ms == null) return "–"; var s = Math.round(ms / 1000); return s >= 60 ? Math.floor(s / 60) + "'" + pad(s % 60) : s + '"'; }
  function shortTitle(t) { return String(t || "").replace(/^Toán lớp \d+\s*[–-]\s*/, ""); }
  function linkOf(key) {
    if (typeof Store.linkFor === "function") return Store.linkFor(key);
    var b = APP_CONFIG.studentUrl || new URL("student.html", location.href).href;
    return b + (b.indexOf("?") >= 0 ? "&" : "?") + "p=" + encodeURIComponent(key || "");
  }
  function homeLink(key, rel) {
    if (typeof Store.homeLinkFor === "function") return Store.homeLinkFor(key);
    try { return new URL(rel || "student.html?h=" + key, APP_CONFIG.studentUrl || location.href).href; } catch (e) { return rel; }
  }
  function linkNode(url) {   // phần cuối (mã buổi) tô màu nhấn
    var m = String(url).match(/^(.*[?&][ph]=)(.*)$/);
    return m ? el("span", m[1].replace(/^https?:\/\//, ""), el("span", m[2])) : el("span", url);
  }
  function copyText(text, btn, labelDone) {
    function done() {
      if (!btn) return; var old = btn._label || btn.innerHTML; btn._label = old;
      btn.classList.add("done"); UI.clear(btn); btn.appendChild(ic("ok")); btn.appendChild(document.createTextNode(" " + (labelDone || "Đã copy")));
      setTimeout(function () { btn.classList.remove("done"); btn.innerHTML = btn._label; }, 3000);
    }
    function fallback() {
      var ta = el("textarea", { style: "position:fixed;left:-9999px;top:0" }); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {} ta.remove(); done();
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback(); } catch (e) { fallback(); }
  }
  var PDFOK = {};
  function hasPdf(url) {   // đề chưa có PDF (vd SAMPLE) → không hiện khung trống, không lỗi 404 trong iframe
    if (PDFOK[url] == null) PDFOK[url] = fetch(url, { method: "HEAD", cache: "no-store" }).then(function (r) { return r.ok; }, function () { return true; });
    return PDFOK[url];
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
  function api(name) { var a = Array.prototype.slice.call(arguments, 1); return UI.call.apply(UI, [name, G.token].concat(a)); }
  var getTest = function (id) { return cached("test:" + id, 3600e3, function () { return api("getTest", id); }); };
  var myClasses = function (tid) { return cached("cls:" + (tid || ""), 15e3, function () { return api("listMyClasses", tid ? { teacherId: tid } : {}); }); };
  var roster = function () { return cached("roster", 60e3, function () { return api("listClasses"); }); };
  var testsFor = function (cid) { return cached("tests:" + cid, 300e3, function () { return api("listTests", { classId: cid }).then(function (l) { return (l || []).filter(function (t) { return !t.draft || true; }).sort(function (a, b) { return (/SAMPLE/i.test(a.id) ? 1 : 0) - (/SAMPLE/i.test(b.id) ? 1 : 0); }); }); }); };   // đề thử SAMPLE xuống cuối
  var roomsOf = function (cid) { return cached("rooms:" + cid, 15e3, function () { return api("listRooms", cid); }); };

  /* ---------- khung trang ---------- */
  function header() {
    var r = ROLE_TAG[G.user.role] || ROLE_TAG.teacher;
    return el("header.top", el("a.logo", { href: "#/" }, UI.svg(LOGO), el("span", "App Test"), el("span.tag" + (r[1] ? "." + r[1] : ""), r[0])),
      el("div.sp"), el("span.who", G.user.name), el("button.lnk", { type: "button", on: { click: logout } }, "Đăng xuất"));
  }
  function crumb(parts) {
    var c = el("div.crumb");
    parts.forEach(function (p, i) {
      if (i) c.appendChild(ic("chev"));
      c.appendChild(i === parts.length - 1 ? el("b", p[0]) : el("a", { href: p[1] }, p[0]));
    });
    return c;
  }
  function page(cls, nodes) { document.body.className = "gv " + cls; UI.clear(app); nodes.forEach(function (n) { if (n) app.appendChild(n); }); }
  function logout() { LS.removeItem("apptest.gv"); G.token = null; G.user = null; C = {}; location.hash = "#/"; showLogin(); }
  function onFail(box) { return function (e) { if (UI.errCode(e) === "BAD_TOKEN") return logout(); if (box) { UI.clear(box); box.appendChild(el("p.err", errText(e))); } else toastErr(e); }; }
  function canAct() { return G.user && G.user.role !== "admin"; }

  /* ---------- T1 đăng nhập ---------- */
  function showLogin() {
    clearAll();
    var u = el("input.input#tu", { autocomplete: "username", autocapitalize: "none", spellcheck: "false" });
    var p = el("input.input#tp", { type: "password", autocomplete: "current-password" });
    var er = el("p.err"), b = el("button.gb.primary.big", { type: "submit" }, "Đăng nhập");
    var f = el("form.logincard", { on: { submit: function (e) {
      e.preventDefault(); er.textContent = ""; b.disabled = true;
      UI.call("login", { role: "teacher", username: u.value.trim().toLowerCase(), password: p.value }).then(function (r) {
        if (!r || r.ok === false) throw r || {};
        G.token = r.token; G.user = r.user; LS.setItem("apptest.gv", JSON.stringify(G)); route();
      }).then(null, function (x) { er.textContent = errText(x); b.disabled = false; });
    } } }, el("div.logo", UI.svg(LOGO), el("span", "App Test")),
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
    var mine = o.canControl;
    return el("section.rejoin", stars(26, 1440, 120, 3), ring,
      el("div", el("b", c.name + " đang có phòng mở"), el("p", shortTitle(o.testTitle) + " · " + state + (mine ? "" : " · " + (o.hostName || "") + " đang điều khiển"))),
      el("div.sp"), el("a.gb.yel.big", { href: "#/phong/" + o.code }, mine ? "Vào lại" : "Xem", ic("chev")));
  }
  function showHome() {
    var boss = G.user.role !== "teacher";
    var body = el("div", el("p.loading", "Đang tải…")), chips = el("div.chips");
    var sel = LS.getItem("apptest.gv.teacher") || "";
    page("t-home", [header(), el("main.wrap", el("div.titlerow", el("h1", boss ? "Tất cả các lớp" : "Lớp của cô")), boss ? chips : null, body)]);
    function paint() {
      myClasses(sel).then(function (list) {
        UI.clear(body);
        list.filter(function (c) { return c.openRoom; }).forEach(function (c) { body.appendChild(rejoinBand(c)); });
        var tb = el("tbody");
        list.forEach(function (c) {
          var now = c.openRoom ? el("span.pill.live", c.openRoom.canControl ? "Phòng đang mở" : (c.openRoom.hostName || "") + " đang host") : el("span.mut", "–");
          var last = el("td.mut", "");
          var act = c.openRoom && !c.openRoom.canControl ? el("a.gb.sm", { href: "#/phong/" + c.openRoom.code }, ic("eye"), "Xem") : el("a.gb.sm", { href: "#/lop/" + c.id }, "Mở lớp");
          tb.appendChild(el("tr", el("td", el("a.ten", { href: "#/lop/" + c.id }, c.name)), boss ? el("td", c.teacherName || "–") : null, el("td", c.nStudents + " bạn"), el("td", now), last, el("td.r", act)));
          roomsOf(c.id).then(function (rs) { var r = rs.filter(function (x) { return x.status === "ended" && x.mode !== "home"; })[0]; last.textContent = r ? shortTitle(r.testTitle) + " · " + ddmm(r.endedAt || r.createdAt) : "Chưa thi bài nào"; }, function () {});
        });
        if (!list.length) tb.appendChild(el("tr.empty-row", el("td", { colspan: "6" }, "Chưa có lớp.")));
        body.appendChild(el("table.t", el("thead", el("tr", el("th", "Lớp"), boss ? el("th", "Giáo viên") : null, el("th", "Học sinh"), el("th", "Bây giờ"), el("th", "Bài gần nhất"), el("th"))), tb));
        list.forEach(function (c) { testsFor(c.id).catch(function () {}); });   // tải trước
      }, onFail(body));
    }
    if (boss) {
      api("listTeachers").then(function (ts) {
        function chip(id, label, n) {
          return el("button.gchip" + (sel === id ? ".on" : ""), { type: "button", on: { click: function () { sel = id; LS.setItem("apptest.gv.teacher", id); UI.clear(chips); draw(); body.appendChild(el("p.loading", "Đang tải…")); paint(); } } }, label, n != null ? el("small", n + " lớp") : null);
        }
        function draw() { chips.appendChild(chip("", "Tất cả")); ts.forEach(function (t) { chips.appendChild(chip(t.id, t.name, (t.classIds || []).length)); }); }
        draw();
      }, function () {});
    }
    paint();
    every(function () { drop("cls:"); paint(); }, 30000);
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
    (marks || []).forEach(function (m, i) { s.appendChild(el("i" + (m == null || m.correct == null ? "" : m.correct ? ".ok" : ".sai") + (i && i % 5 === 0 ? ".g" : ""))); });
    return s;
  }
  function showClass(cid) {
    var head = el("div"), left = el("section", el("h2", "Học sinh"), el("p.loading", "Đang tải…")), right = el("section", el("h2", "Bài đã thi"), el("p.loading", "Đang tải…"));
    page("t-class", [header(), el("main.wrap", crumb([["Lớp của cô", "#/"], ["…", ""]]), head, el("div.two", left, right))]);
    Promise.all([classInfo(cid), kidsOf(cid), roomsOf(cid)]).then(function (r) {
      var c = r[0], kids = r[1], rooms = r[2];
      app.querySelector(".crumb b").textContent = c.name;
      UI.clear(head);
      if (c.openRoom) head.appendChild(rejoinBand(c));
      var btns = el("div.titlerow");
      if (canAct()) {
        btns.appendChild(el("button.gb.primary.big", { type: "button", disabled: c.canHost === false && !c.openRoom ? null : null, on: { click: function () {
          if (c.openRoom) return go("#/phong/" + c.openRoom.code);
          go("#/lop/" + cid + "/de");
        } } }, ic("play"), "Làm test trên lớp"));
        btns.appendChild(el("a.gb.big", { href: "#/lop/" + cid + "/nha" }, ic("home"), "Giao bài về nhà"));
      }
      head.appendChild(el("div.classhead", el("div", el("h1", c.name), el("p.sub", (c.teacherName ? c.teacherName + " · " : "") + kids.length + " bạn")), el("div.sp"), btns));
      // Bài đã thi (+ bài về nhà)
      UI.clear(right); right.appendChild(el("h2", "Bài đã thi"));
      var tb = el("tbody"), rows = [];
      rooms.forEach(function (x) {
        var home = x.mode === "home", t0 = home ? x.createdAt : x.startsAt || x.createdAt;
        rows.push({ at: x.createdAt, node: el("tr",
          el("td", el("b", ddmm(t0)), " ", home ? el("span.pill.home", "ở nhà") : el("span.mut", hhmm(t0))), el("td", shortTitle(x.testTitle)),
          el("td", x.status === "ended" || home ? [x.nSubmitted + "/" + x.nStudents, " ", x.status !== "ended" ? el("span.pill.live", "đang mở") : null] : el("span.pill.live", "đang mở"), x.nAlerts ? [" ", el("span.pill.warn", "⚠")] : null),
          el("td.r", el("a.gb.sm", { href: home ? "#/nha/" + x.code : x.status === "ended" ? "#/bai/" + x.code : "#/phong/" + x.code }, x.status === "ended" || home ? "Xem lại" : "Vào lại"))) });
      });
      rows.sort(function (a, b) { return b.at - a.at; }).forEach(function (x) { tb.appendChild(x.node); });
      if (!rows.length) tb.appendChild(el("tr.empty-row", el("td", { colspan: "4" }, "Chưa có bài nào.")));
      right.appendChild(el("table.t", el("thead", el("tr", el("th", "Ngày"), el("th", "Đề"), el("th", "Đã làm"), el("th"))), tb));
      // Học sinh + bài gần nhất
      var last = rooms.filter(function (x) { return x.status === "ended" && x.mode !== "home"; })[0];
      var paintKids = function (rs) {
        UI.clear(left); left.appendChild(el("h2", "Học sinh"));
        var by = {}; (rs ? rs.students : []).forEach(function (s) { by[s.id] = s; });
        var kb = el("tbody");
        kids.forEach(function (k) {
          var s = by[k.id], took = s && (s.joined || s.answered);
          kb.appendChild(el("tr",
            el("td", el("a.ten", { href: last ? "#/bai/" + last.code + "/" + k.id : "#/lop/" + cid }, k.name)),
            el("td", !last ? el("span.mut", "–") : took ? dotsOf(s.marks) : el("span", el("span.mut", "vắng"), canAct() ? [" · ", el("a.lnk", { href: "#/lop/" + cid + "/nha?ban=" + k.id }, "Giao bài về nhà")] : null)),
            el("td.r", took ? [el("span.big", String(s.correct)), el("span.mut", "/" + rs.nQuestions)] : el("span.mut", "")),
            el("td.r.mut", took ? mins(s.timeMs) : "")));
        });
        left.appendChild(el("table.t", el("thead", el("tr", el("th", "Tên gọi"), el("th", last ? "Bài gần nhất · " + shortTitle(last.testTitle) : "Bài gần nhất"), el("th.r", "Điểm"), el("th.r", "Thời gian"))), kb));
      };
      if (last) api("roomStatus", last.code).then(paintKids, function () { paintKids(null); }); else paintKids(null);
      testsFor(cid).then(function (ts) { if (ts[0]) getTest(ts[0].id).catch(function () {}); }, function () {});   // tải trước cho chọn đề / chữa bài
    }, onFail(left));
  }

  /* ---------- T4 chọn đề + PDF + thời gian ---------- */
  function guide() {
    sheet("Hướng dẫn một buổi thi", el("ol",
      el("li", el("b", "Chọn đề"), " và thời gian làm bài."), el("li", el("b", "Copy link"), ", gửi vào chat Meet."),
      el("li", "Trên Meet chỉ chia sẻ ", el("b", "tab Present"), " – không chia sẻ cả màn hình."),
      el("li", "Mở ", el("b", "Control"), " ở tab mới để xem từng bạn."), el("li", "Đủ bạn → ", el("b", "Start"), ". Hết giờ → ", el("b", "chữa bài"), ".")));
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
  function showChoose(cid) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-choose", [header(), el("main.wrap", crumb([["Lớp của cô", "#/"], ["…", "#/lop/" + cid], ["Làm test trên lớp", ""]]),
      el("div.titlerow", el("h1", "Chọn đề"), el("div.sp"), el("button.gb", { type: "button", on: { click: guide } }, ic("help"), "Hướng dẫn")), box)]);
    Promise.all([classInfo(cid), testsFor(cid)]).then(function (r) {
      var c = r[0], tests = r[1], cur = tests[0] && tests[0].id, minutes = (tests[0] && tests[0].minutes) || 40;
      var a = app.querySelectorAll(".crumb a"); a[1].textContent = c.name; app.querySelector("h1").textContent = "Chọn đề cho " + c.name;
      if (!tests.length) { UI.clear(box); box.appendChild(el("p.mut", "Chưa có đề cho lớp này.")); return; }
      var listBox = el("div"), frame = el("iframe", { title: "Bản giấy của đề" }), name = el("b"), sug = el("span.mut"), nopdf = el("p.nopdf.hidden", "Đề này chưa có bản giấy.");
      var open = el("a.gb.sm", { target: "_blank", rel: "noopener" }, ic("ext"), "Mở tab mới"), dl = el("a.gb.sm", { download: "" }, ic("pdf"), "Tải PDF"), key = el("a.gb.sm", { target: "_blank", rel: "noopener" }, "Đáp án (PDF)");
      var st = stepper(minutes, 5, 90, function (v) { minutes = v; });
      var choose = el("button.gb.primary.big", { type: "button", on: { click: function () {
        choose.disabled = true; choose.textContent = "Đang mở phòng…";
        api("openRoom", { classId: cid, testId: cur, minutes: minutes }).then(function (res) {
          drop("cls:"); drop("rooms:" + cid); go("#/phong/" + res.roomCode);
        }, function (e) {
          if (UI.errCode(e) === "ROOM_OPEN" && e.detail && e.detail.code) { UI.toast("Lớp đang có phòng mở – vào lại phòng đó.", "warn"); return go("#/phong/" + e.detail.code); }
          choose.disabled = false; choose.textContent = "Chọn đề này"; toastErr(e);
        });
      } } }, "Chọn đề này", ic("chev"));
      function pick(id) {
        cur = id; var t = tests.filter(function (x) { return x.id === id; })[0];
        UI.clear(listBox); listBox.appendChild(testList(tests, cur, pick));
        var url = pdfOf(t); open.href = url; dl.href = url; key.href = pdfOf(t, "key");
        hasPdf(url).then(function (yes) {
          if (cur !== id) return;
          [open, dl, key].forEach(function (x) { x.classList.toggle("hidden", !yes); });
          if (yes) { frame.classList.remove("hidden"); nopdf.classList.add("hidden"); frame.src = url + "#view=FitH"; }
          else { frame.classList.add("hidden"); nopdf.classList.remove("hidden"); frame.removeAttribute("src"); }
        });
        name.textContent = shortTitle(t.title); sug.textContent = "gợi ý " + (t.minutes || 40); st._set(t.minutes || 40);
        getTest(id).catch(function () {});
      }
      UI.clear(box);
      box.appendChild(el("div.pick", listBox, el("div.pdfwrap", el("div.pdfbar", el("b", "Bản giấy"), el("div.sp"), open, dl, key), frame, nopdf)));
      box.appendChild(el("div.choosebar", el("span", name, el("span.mut", " · " + (tests[0].nQuestions || 20) + " câu")), el("div.sp"),
        el("span.lbl", "Thời gian làm bài"), st, sug, el("a.gb", { href: "#/lop/" + cid }, "Huỷ"), choose));
      pick(cur);
    }, onFail(box));
  }

  /* ---------- Present (T5, T7–T9) ---------- */
  var STEP_ART = [
    '<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#0b1035"/><rect x="34" y="34" width="172" height="52" rx="26" fill="#1f2a78" stroke="#fff" stroke-width="3"/><path d="M70 60h20M150 60h20" stroke="#FCB515" stroke-width="5" stroke-linecap="round"/><rect x="86" y="50" width="28" height="20" rx="10" fill="none" stroke="#FCB515" stroke-width="5"/><rect x="126" y="50" width="28" height="20" rx="10" fill="none" stroke="#FCB515" stroke-width="5"/></svg>',
    '<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#0b1035"/>' + [[18, 22, "#58B592"], [84, 22, "#FCB515"], [150, 22, "#FF7A59"], [18, 66, "#6FD3FF"], [84, 66, "#B57EDC"], [150, 66, "#58B592"]].map(function (p, i) {
      return '<rect x="' + p[0] + '" y="' + p[1] + '" width="60" height="32" rx="10" fill="' + (i === 1 ? "#FCB515" : "#1f2a78") + '" stroke="#fff" stroke-width="2.5"/><circle cx="' + (p[0] + 14) + '" cy="' + (p[1] + 16) + '" r="7" fill="' + (i === 1 ? "#0b1035" : p[2]) + '"/><rect x="' + (p[0] + 26) + '" y="' + (p[1] + 12) + '" width="24" height="8" rx="4" fill="' + (i === 1 ? "#0b1035" : "#aab2ea") + '"/>';
    }).join("") + '</svg>',
    '<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#0b1035"/><circle cx="60" cy="30" r="1.5" fill="#fff"/><circle cx="200" cy="90" r="1.5" fill="#fff"/><circle cx="180" cy="20" r="1" fill="#fff"/><circle cx="120" cy="60" r="30" fill="#FCB515"/><circle cx="110" cy="54" r="4" fill="#0b1035"/><circle cx="130" cy="54" r="4" fill="#0b1035"/><path d="M108 68q12 10 24 0" stroke="#0b1035" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="120" cy="60" rx="52" ry="14" fill="none" stroke="#6FD3FF" stroke-width="3" transform="rotate(-15 120 60)"/></svg>'
  ];
  function roomPoll(code, ms, onData, onErr) {
    var busy = false, last = 0;
    function tick(force) {
      if (busy || (!force && Date.now() - last < ms - 200)) return;
      busy = true;
      api("roomStatus", code).then(function (r) { busy = false; last = Date.now(); onData(r); }, function (e) { busy = false; last = Date.now(); onErr(e); });
    }
    tick(true); every(function () { tick(false); }, 1000);
    return function () { last = 0; tick(true); };
  }
  function endFlow(code, rs, showNames, after) {
    var btnState = { busy: false };
    function force() {
      api("endAll", code, { force: true }).then(function () { drop("rooms:"); drop("cls:"); after(); }, toastErr);
    }
    if (btnState.busy) return; btnState.busy = true;
    api("endAll", code, {}).then(function (r) {
      if (r && r.ended === false) {
        var names = r.notSubmitted || [];
        var v = sheet("Kết thúc bài thi?", el("div", el("div.cnt", names.length + " bạn"), el("b", "chưa nộp bài"),
          showNames ? el("div.names", names.map(function (n) { return el("span.pill.warn", n); })) : null),
          [el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Chờ thêm"),
            el("button.gb.danger.solid.big", { type: "button", on: { click: function () { v._close(); force(); } } }, ic("stop"), "Vẫn kết thúc")], true);
      } else { drop("rooms:"); drop("cls:"); after(); }
    }, toastErr);
  }
  function showPresent(code) {
    var rs = null, sk = 0, mode = null, body = el("div", el("p.loading", "Đang tải…"));
    var strip = el("div.strip"), titleRow = el("div.titlerow");
    page("t-present", [header(), strip, el("main.wrap", titleRow, body)]);
    var V = {};
    function paintStrip() {
      UI.clear(strip); strip.appendChild(el("b", "PRESENT")); strip.appendChild(el("div.sp"));
      var cc = rs && rs.canControl;
      if (!rs || rs.phase === "waiting") strip.appendChild(el("a.gb.sm", { href: "#/control/" + code, target: "_blank", rel: "noopener" }, ic("ext"), "Mở Control (tab mới)"));
      else {
        strip.appendChild(el("a.gb.sm", { href: "#/control/" + code, target: "_blank", rel: "noopener" }, ic("ext"), "Control"));
        if (cc) {
          strip.appendChild(el("button.gb.sm", { type: "button", on: { click: plus5 } }, ic("plus"), "5 phút"));
          strip.appendChild(el("button.gb.sm.danger", { type: "button", on: { click: function () { endFlow(code, rs, false, refresh); } } }, ic("stop"), "Kết thúc"));
        }
      }
    }
    function plus5() {
      if (rs && rs.endsAt) { rs.endsAt += 5 * 60e3; paintTime(); }   // hiện ngay, máy chủ xác nhận sau
      api("extend", code, 5).then(function (r) { if (r && r.endsAt) { rs.endsAt = r.endsAt; paintTime(); } UI.toast("Đã thêm 5 phút", "good"); }, toastErr);
    }
    function paintWait() {
      mode = "wait"; UI.clear(body);
      var url = linkOf(rs.linkKey), copyB = el("button.copy", { type: "button", on: { click: function () { copyText(url, copyB, "Đã copy – dán vào Meet"); } } }, ic("copy"), "Copy link");
      V.count = el("b"); V.total = el("span"); V.ins = el("div.ins");
      var start = el("button.startbtn", { type: "button", on: { click: function () {
        start.disabled = true; mode = null;
        api("startRoom", code).then(function (r) { Object.assign(rs, r, { status: "running" }); sk = skew(r); paintRun(); paintStrip(); }, function (e) { start.disabled = false; toastErr(e); });
      } } }, ic("play"), "Start");
      body.appendChild(el("section.pres",
        el("div", el("span.lbl", "Link làm bài của buổi này"), el("div.linkv", linkNode(url)), copyB,
          el("ol.steps",
            el("li", el("span.n", "1"), UI.svg(STEP_ART[0], "shot"), el("p", "Bấm ", el("b", "link cô gửi"), " trong Meet. Ở Zalo thì bấm ", el("b", "⋯ → Mở bằng trình duyệt"), ".")),
            el("li", el("span.n", "2"), UI.svg(STEP_ART[1], "shot"), el("p", "Chọn ", el("b", "tên mình"), " → ", el("b", "Đúng rồi!"))),
            el("li", el("span.n", "3"), UI.svg(STEP_ART[2], "shot"), el("p", "Chờ cô.")))),
        el("div.joined", el("span.lbl", "Đã vào phòng"), el("div.bignum", V.count, V.total), V.ins, rs.canControl ? start : null)));
      paintJoined();
    }
    function paintJoined() {
      var j = rs.students.filter(function (s) { return s.joined; });
      V.count.textContent = String(j.length); V.total.textContent = "/" + rs.students.length + " bạn";
      UI.clear(V.ins); j.forEach(function (s) { var i = rs.students.indexOf(s); V.ins.appendChild(el("span.in", el("i", { style: "background:" + KCOL[i % KCOL.length] }), s.name)); });
    }
    function paintRun() {
      mode = "run"; UI.clear(body);
      var url = linkOf(rs.linkKey), copyB = el("button.gb.sm", { type: "button", on: { click: function () { copyText(url, copyB); } } }, ic("copy"), "Copy link");
      V.left = el("p.left"); V.range = el("p.mut"); V.ring = UI.ring(); V.cd = el("div.cd.hidden"); V.done = el("b"); V.of = el("span");
      body.appendChild(el("div.minilink", el("span.lbl", "Link"), el("b", linkNode(url)), copyB));
      body.appendChild(el("section.runs",
        el("div", el("span.lbl", "Thời gian"), V.left, V.range),
        el("div.clk", V.ring, V.cd, el("span.lbl", "Đang làm bài")),
        el("div", el("span.lbl", "Đã nộp bài"), el("div.bignum", V.done, V.of))));
      paintTime(); paintDone();
    }
    function paintDone() { var n = rs.students.filter(function (s) { return s.submitted; }).length; V.done.textContent = String(n); V.of.textContent = "/" + rs.students.length + " bạn"; }
    function paintTime() {
      if (mode !== "run" || !rs) return;
      var now = Date.now() + sk, st = rs.startsAt || rs.startedAt;
      if (st && now < st) {   // 3-2-1 đang chờ
        V.ring.classList.add("hidden"); V.cd.classList.remove("hidden"); V.cd.textContent = String(Math.ceil((st - now) / 1000));
        V.left.textContent = "Sắp bắt đầu"; V.range.textContent = ""; return;
      }
      V.ring.classList.remove("hidden"); V.cd.classList.add("hidden");
      var left = rs.endsAt - now, tot = rs.endsAt - st;
      V.ring._set(tot > 0 ? left / tot : 0);
      V.left.textContent = left > 0 ? "Còn " + Math.ceil(left / 60000) + " phút" : "Hết giờ";
      V.range.textContent = "Bắt đầu " + hhmm(st) + " · hết giờ " + hhmm(rs.endsAt);
      if (left <= 0) refresh();
    }
    var refresh = roomPoll(code, 6000, function (r) {
      var first = !rs; rs = r; sk = skew(r);
      if (first) {
        UI.clear(titleRow); titleRow.appendChild(el("h1", (r.className ? r.className + " · " : "") + shortTitle(r.testTitle)));
        titleRow.appendChild(el("div.sp")); titleRow.appendChild(el("span.mut", r.nQuestions + " câu · " + r.minutes + " phút"));
        getTest(r.testId).catch(function () {});   // tải trước cho chữa bài
      }
      if (r.status === "ended") { clearAll(); return showReview(code, true); }
      if (r.phase === "waiting" || r.status === "waiting") { if (mode !== "wait") { paintWait(); paintStrip(); } else paintJoined(); }
      else { if (mode !== "run") { paintRun(); paintStrip(); } else { paintDone(); paintTime(); } }
      if (first) paintStrip();
    }, onFail(body));
    every(paintTime, 1000);
  }

  /* ---------- Control (T6) ---------- */
  function feedKey(code) { return "apptest.gv.feed." + code; }
  function showControl(code) {
    var rs = null, sk = 0, prev = {}, feed = [];
    try { var f0 = JSON.parse(LS.getItem(feedKey(code)) || "null"); if (f0) { feed = f0.feed || []; prev = f0.prev || {}; } } catch (e) {}
    var strip = el("div"), title = el("div.titlerow"), status = el("section.status"), tbl = el("div.tblwrap"), side = el("aside.side", el("h2", "Vừa xảy ra"), el("ol.feed"));
    page("t-control", [header(), strip, el("main.wrap", title, status, el("div.cols", tbl, side))]);
    var upd = el("span.upd", { title: "Làm mới", on: { click: function () { refresh(); } } }, "");
    function ev(text, hot, t) { feed.unshift({ at: t || Date.now(), text: text, hot: !!hot }); feed = feed.slice(0, 40); }
    function diff(r) {
      var seen = Object.keys(prev).length > 0;
      r.students.forEach(function (s) {
        var p = prev[s.id] || {};
        if (seen || !feed.length) {
          if (s.joined && !p.joined) ev("<b>" + s.name + "</b> " + (s.late ? "vào muộn" : "đã vào phòng"), false, s.joinedAt);
          if ((s.kicks || 0) > (p.kicks || 0)) ev("<b>" + s.name + "</b> – vừa có máy khác vào tên này. Máy cũ đã về màn chọn tên.", true, s.lastKickAt);
          if ((s.fsExits || 0) > (p.fsExits || 0)) ev("<b>" + s.name + "</b> thoát toàn màn hình", false);
          if (s.submitted && !p.submitted) ev("<b>" + s.name + "</b> nộp bài", false, s.submittedAt);
          if (p.online && !s.online && !s.submitted && r.status === "running") ev("<b>" + s.name + "</b> mất mạng – bài đã lưu tới câu " + ((s.answered || 0)), false);
        }
        prev[s.id] = { joined: !!s.joined, kicks: s.kicks || 0, fsExits: s.fsExits || 0, submitted: !!s.submitted, online: !!s.online };
      });
      if (r.status === "running" && !prev._start) { prev._start = 1; ev("Start · " + r.students.filter(function (s) { return s.joined; }).length + " bạn trong phòng", false, r.startsAt); }
      if (r.status === "ended" && !prev._end) { prev._end = 1; ev("Kết thúc bài thi", false, r.endedAt); }
      try { LS.setItem(feedKey(code), JSON.stringify({ feed: feed, prev: prev })); } catch (e) {}
    }
    function paintStrip() {
      UI.clear(strip);
      if (rs.canControl) strip.appendChild(el("div.ctl-strip", el("b", "CONTROL"), el("span", "Chỉ cô xem – có tên và điểm. ", el("b", { style: "letter-spacing:0;font-size:13.5px" }, "Đừng chia sẻ tab này"), " trên Meet.")));
      else {
        var url = linkOf(rs.linkKey), cb = el("button.gb.sm", { type: "button", on: { click: function () { copyText(url, cb); } } }, ic("copy"), "Copy link phòng");
        strip.appendChild(el("div.ctl-strip.view", el("b", "CHỈ XEM"), el("span", (rs.hostName || "Cô") + " đang điều khiển phòng này."), el("div.sp"), rs.status !== "ended" ? cb : null));
      }
      UI.clear(title);
      title.appendChild(el("h1", "Control · " + (rs.className || "")));
      title.appendChild(upd); title.appendChild(el("div.sp"));
      var cc = rs.canControl, ended = rs.status === "ended";
      if (rs.status === "waiting") title.appendChild(el("button.gb.primary", { type: "button", disabled: !cc || null, on: { click: function (e) { e.currentTarget.disabled = true; api("startRoom", code).then(refresh, toastErr); } } }, ic("play"), "Start"));
      else if (!ended) {
        title.appendChild(el("button.gb", { type: "button", disabled: !cc || null, on: { click: function () { rs.endsAt += 300000; paintStatus(); api("extend", code, 5).then(function () { UI.toast("Đã thêm 5 phút", "good"); refresh(); }, toastErr); } } }, ic("plus"), "5 phút"));
        title.appendChild(el("button.gb.danger", { type: "button", disabled: !cc || null, on: { click: function () { endFlow(code, rs, true, refresh); } } }, ic("stop"), "Kết thúc"));
      } else title.appendChild(el("a.gb.primary", { href: "#/bai/" + code }, "Xem kết quả"));
    }
    function paintStatus() {
      UI.clear(status);
      var ring = UI.ring(), now = Date.now() + sk, st = rs.startsAt || rs.startedAt;
      var txt = rs.status === "waiting" ? "Chưa bắt đầu" : rs.status === "ended" ? "Đã kết thúc" : st && now < st ? "Sắp bắt đầu" : "Còn " + Math.max(0, Math.ceil((rs.endsAt - now) / 60000)) + " phút";
      if (rs.status === "running" && st && rs.endsAt) ring._set((rs.endsAt - now) / (rs.endsAt - st)); else ring._set(rs.status === "ended" ? 0 : 1);
      var S = rs.students, nj = S.filter(function (s) { return s.joined; }).length, ns = S.filter(function (s) { return s.submitted; }).length;
      var off = S.filter(function (s) { return s.joined && !s.online && !s.submitted; }).length, fs = S.filter(function (s) { return !s.submitted && (s.fullscreen === false); }).length;
      var w = []; if (off) w.push(off + " mất mạng"); if (fs) w.push(fs + " thoát toàn màn hình");
      status.appendChild(ring); status.appendChild(el("b", txt)); status.appendChild(el("span.s", nj + "/" + S.length + " bạn đã vào")); status.appendChild(el("span.s", ns + " bạn đã nộp"));
      if (w.length && rs.status !== "ended") status.appendChild(el("span.s.warn", w.join(" · ")));
      status.appendChild(el("div.sp"));
      [["ok", "đúng"], ["sai", "sai"], ["dang", "đang làm"], ["", "chưa tới"]].forEach(function (x) { status.appendChild(el("span.leg", el("i.q" + (x[0] ? "." + x[0] : "")), x[1])); });
    }
    function paintTable() {
      UI.clear(tbl);
      var n = rs.nQuestions || 20, hdr = el("th.qs");
      for (var i = 1; i <= n; i++) hdr.appendChild(el("i.h" + (i > 1 && (i - 1) % 5 === 0 ? ".g" : ""), (i === 1 || i % 5 === 0) ? String(i) : ""));
      var tb = el("tbody"), now = Date.now() + sk;
      rs.students.forEach(function (s) {
        var cell = el("td.qs");
        (s.marks || []).forEach(function (m, i) {
          var cls = m && m.correct != null ? (m.correct ? "ok" : "sai") : (!s.submitted && s.joined && rs.status !== "ended" && i === s.current ? "dang" : "");
          cell.appendChild(el("i.q" + (cls ? "." + cls : "") + (i && i % 5 === 0 ? ".g" : ""), { title: "Câu " + (i + 1) + (m && m.timeMs ? " · " + mmss(m.timeMs) : "") }));
        });
        var stt;
        if (s.submitted) stt = el("span.st.nop", "Đã nộp");
        else if (!s.joined) stt = el("span.st.chua", rs.status === "ended" ? "Vắng" : "Chưa vào");
        else if (rs.status === "ended") stt = el("span.pill.late", "chưa làm tới " + (s.notReached != null ? s.notReached : Math.max(0, n - (s.answered || 0))) + " câu");
        else if (!s.online) stt = el("span.st.mat", ic("wifi"), "Mất mạng");
        else stt = el("span.st", "Câu " + ((s.current || 0) + 1));
        var pills = [];
        if (s.late) pills.push(el("span.pill.late", "vào muộn"));
        if (s.kickAlert || (s.kickAlert === undefined && s.kicks && s.lastKickAt && now - s.lastKickAt < 120000)) {
          pills.push(el("span.pill.warn", "máy khác vừa vào tên này"));
          if (s.kickAlert && rs.canControl && rs.status !== "ended") pills.push(el("span.kickact",
            el("button.gb.sm", { type: "button", title: "Máy đang vào đúng là của " + s.name, on: { click: function () { resolve(s, "allow"); } } }, "Đúng bạn ấy"),
            el("button.gb.sm.danger", { type: "button", title: "Đẩy máy đang giữ tên ra – " + s.name + " chọn lại tên mình", on: { click: function () { resolve(s, "kick"); } } }, "Đẩy máy kia ra")));
        }
        if (!s.submitted && (s.fullscreen === false)) pills.push(el("span.pill.warn", "⚠ thoát toàn màn hình"));
        var wrong = (s.answered || 0) - (s.correct || 0);
        tb.appendChild(el("tr", el("td", el("a.ten", { href: "#/bai/" + code + "/" + s.id }, s.name)), el("td", el("div.stcell", stt, pills.length ? el("span", pills) : null)), cell,
          el("td.num", el("b", String(s.correct || 0)), el("span", "/" + n)), el("td.num.sai-n", wrong ? String(wrong) : "–"),
          el("td.tm", s.submitted && s.submittedAt && (rs.startsAt || rs.startedAt) ? "nộp lúc " + Math.round((s.submittedAt - (rs.startsAt || rs.startedAt)) / 60000) + "'" : s.timeMs ? mins(s.timeMs) : "–")));
      });
      tbl.appendChild(el("table.t.lop", el("thead", el("tr", el("th", "Học sinh"), el("th", "Trạng thái"), hdr, el("th.num", "Đúng"), el("th.num", "Sai"), el("th", "Thời gian"))), tb));
    }
    function resolve(s, action) {
      api("resolveKick", code, s.id, action).then(function () { UI.toast(action === "allow" ? "Đã xác nhận " + s.name : "Đã đẩy máy kia ra – " + s.name + " chọn lại tên", "good"); refresh(); }, toastErr);
    }
    function paintFeed() {
      var ol = side.querySelector(".feed"); UI.clear(ol);
      if (!feed.length) ol.appendChild(el("li", el("time", ""), el("span.mut", "–")));
      feed.forEach(function (f) { var li = el("li" + (f.hot ? ".hot" : ""), el("time", hhmm(f.at)), el("span")); li.lastChild.innerHTML = f.text; ol.appendChild(li); });
    }
    var refresh = roomPoll(code, APP_CONFIG.pollTeacherMs || 10000, function (r) {
      rs = r; sk = skew(r); diff(r); paintStrip(); paintStatus(); paintTable(); paintFeed(); upd.textContent = "Cập nhật " + hms(Date.now());
    }, onFail(tbl));
    every(function () { if (rs && rs.status === "running") paintStatus(); }, 15000);
  }

  /* ---------- T10 chữa bài ---------- */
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
      UI.clear(bar);
      [["Nhiều bạn sai", function (s) { return (s.nMissed || 0) >= thr; }], ["Ít bạn sai", function (s) { var m = s.nMissed || 0; return m > 0 && m < thr; }], ["Cả lớp đúng", function (s) { return !(s.nMissed || 0); }]].forEach(function (g) {
        var ids = order.filter(function (id) { return g[1](S[id] || {}); });
        if (!ids.length) return;
        bar.appendChild(el("div.qgrp", el("span.lbl", g[0]), el("div.row", ids.map(chip))));
      });
      bar.appendChild(el("div.navs", el("button.gb.sm", { type: "button", "aria-label": "Câu trước", on: { click: function () { step(-1); } } }, ic("back")),
        el("button.gb.sm", { type: "button", "aria-label": "Câu sau", on: { click: function () { step(1); } } }, ic("chev"))));
    }
    function step(d) { var i = order.indexOf(cur); i = i < 0 ? (d > 0 ? 0 : order.length - 1) : Math.max(0, Math.min(order.length - 1, i + d)); openQ(order[i]); }
    function paintHead() {
      UI.clear(head);
      head.appendChild(el("span.pill.live", "Chữa bài"));
      if (cur) {
        var s = S[cur] || {}, q = Q[cur];
        head.appendChild(el("h1", "Câu " + (q.i + 1) + " · " + String(q.q.skill || "").replace(/^[^·]*·\s*/, "")));
        head.appendChild(el("div.sp")); head.appendChild(el("span.mut", (s.nMissed || 0) + "/" + taken + " bạn sai" + (s.medianTimeMs ? " · trung bình " + mmss(s.medianTimeMs) : "")));
      } else { head.appendChild(el("h1", (rs.className ? rs.className + " · " : "") + shortTitle(rs.testTitle))); head.appendChild(el("div.sp")); }
      if (rs.status !== "ended") head.appendChild(el("a.gb.sm", { href: "#/control/" + code, target: "_blank", rel: "noopener" }, ic("ext"), "Control"));
      head.appendChild(el("a.lnk", { href: rs.classId ? "#/lop/" + rs.classId : "#/" }, "Về trang lớp"));
    }
    function overview() {
      cur = null; destroy(); UI.clear(stage); stage.appendChild(stars(70, 1440, 700, 11));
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
      var host = el("div.qhost"), kq = el("div.kid-q", el("p.qlbl", "Câu " + (q.i + 1) + (q.q.part ? " · " + q.q.part : "")), host);
      var ansB = el("button.ansbtn", { type: "button", on: { click: function () { showAns = !showAns; mountQ(); paintAns(); } } });
      var nOk = s.nCorrect || 0, nBad = s.nMissed || 0, tot = Math.max(1, nOk + nBad);
      var cp = el("div.classpick.hidden", el("b", "Cả lớp ở câu này"), el("div.bar", el("i", { style: "width:" + (nOk / tot * 100) + "%;background:var(--c-green)" }), el("i", { style: "width:" + (nBad / tot * 100) + "%;background:var(--c-coral)" })),
        el("span", nOk + " bạn đúng · " + nBad + " bạn sai"));
      function paintAns() { UI.clear(ansB); ansB.appendChild(ic("eye")); ansB.appendChild(document.createTextNode(showAns ? " Ẩn đáp án" : " Hiện đáp án")); ansB.classList.toggle("off", showAns); cp.classList.toggle("hidden", !showAns); }
      function mountQ() {
        if (inst && inst.destroy) try { inst.destroy(); } catch (e) {}
        var saved = showAns ? JSON.parse(JSON.stringify(q.key.answer == null ? null : q.key.answer)) : undefined;
        inst = (window.Canh && Canh.mount(q.q, host, saved, {})) || QTypes.mount(q.q, host, saved, {});
      }
      stage.appendChild(kq); stage.appendChild(ansB); stage.appendChild(cp);
      pen = penBar(stage); mountQ(); paintAns(); paintHead(); paintBar();
    }
    keyOff.push(UI.bindKeys ? (function () { function f(e) { if (e.target && /input|textarea/i.test(e.target.tagName)) return; if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1); else if (e.key === "Escape") overview(); } document.addEventListener("keydown", f); return function () { document.removeEventListener("keydown", f); }; })() : function () {});
    overview();
  }
  /* Bút 3 màu (D41: hồng neon · xanh chanh · vàng tươi) – Bút ra bút, Tẩy ra tẩy, ✕ = tắt; nét không lưu. */
  function penBar(stage) {
    var cv = el("canvas.ink"), ctx = cv.getContext("2d"), col = "var(--pen-pink)", tool = null, drawing = false, last = null;
    var cs = getComputedStyle(document.body);
    var COL = { pink: cs.getPropertyValue("--pen-pink").trim() || "#FF4FD8", lime: cs.getPropertyValue("--pen-lime").trim() || "#B8FF3C", yel: cs.getPropertyValue("--pen-yel").trim() || "#FFE14D" };
    col = COL.pink;
    function size() { var r = stage.getBoundingClientRect(), d = window.devicePixelRatio || 1; var img = cv.width ? ctx.getImageData(0, 0, cv.width, cv.height) : null; cv.width = r.width * d; cv.height = r.height * d; cv.style.width = r.width + "px"; cv.style.height = r.height + "px"; ctx.setTransform(d, 0, 0, d, 0, 0); if (img) ctx.putImageData(img, 0, 0); }
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener("pointerdown", function (e) { if (!tool) return; drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); dot(last); });
    cv.addEventListener("pointermove", function (e) { if (!drawing) return; var p = pt(e); line(last, p); last = p; });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { cv.addEventListener(n, function () { drawing = false; }); });
    function style() { ctx.globalCompositeOperation = tool === "erase" ? "destination-out" : "source-over"; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = tool === "erase" ? 34 : 5; ctx.lineCap = "round"; ctx.lineJoin = "round"; }
    function dot(p) { style(); ctx.beginPath(); ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); }
    function line(a, b) { style(); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    var bPen = el("button", { type: "button", "aria-label": "Bút", on: { click: function () { set(tool === "pen" ? null : "pen"); } } }, ic("pen"));
    var sws = ["pink", "lime", "yel"].map(function (k) { return el("button", { type: "button", "aria-label": "Màu " + k, "data-c": k, on: { click: function () { col = COL[k]; set("pen"); } } }, el("span.sw", { style: "background:" + COL[k] })); });
    var bEr = el("button", { type: "button", "aria-label": "Tẩy", on: { click: function () { set(tool === "erase" ? null : "erase"); } } }, ic("eraser"));
    var bClr = el("button", { type: "button", "aria-label": "Xoá hết", on: { click: function () { ctx.clearRect(0, 0, cv.width, cv.height); } } }, ic("trash"));
    var bX = el("button", { type: "button", "aria-label": "Đóng bút", on: { click: function () { set(null); } } }, ic("x"));
    var bar = el("div.pen", bPen);
    function set(t) {
      tool = t; cv.classList.toggle("on", !!t); cv.classList.toggle("erase", t === "erase");
      UI.clear(bar); bar.appendChild(bPen); bPen.classList.toggle("on", !!t);
      if (t) { sws.forEach(function (b) { b.classList.toggle("on", t === "pen" && COL[b.dataset.c] === col); bar.appendChild(b); }); bar.appendChild(el("hr")); bEr.classList.toggle("on", t === "erase"); bar.appendChild(bEr); bar.appendChild(bClr); bar.appendChild(el("hr")); bar.appendChild(bX); }
    }
    stage.appendChild(cv); stage.appendChild(bar); setTimeout(size, 0);
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(stage);
    set(null);
    return { off: function () { if (ro) ro.disconnect(); ctx.clearRect(0, 0, cv.width, cv.height); } };
  }

  /* ---------- T12 bài đã thi ---------- */
  function csvDownload(name, rows) {
    var csv = "﻿" + rows.map(function (r) { return r.map(function (v) { v = v == null ? "" : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\n");
    var a = el("a", { href: URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })), download: name }); document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
  }
  function showSession(code) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-sess", [header(), el("main.wrap", crumb([["Lớp của cô", "#/"], ["…", "#/"], ["Bài đã thi", ""]]), box)]);
    Promise.all([api("roomStatus", code), api("reviewStats", code).catch(function () { return null; })]).then(function (r) {
      var rs = r[0], stats = r[1], n = rs.nQuestions || 20, st = rs.startsAt || rs.startedAt;
      var a = app.querySelectorAll(".crumb a"); a[1].textContent = rs.className || "Lớp"; a[1].href = "#/lop/" + rs.classId;
      app.querySelector(".crumb b").textContent = ddmm(st) + " · " + shortTitle(rs.testTitle);
      var took = rs.students.filter(function (s) { return s.joined || s.answered; });
      var avg = took.length ? took.reduce(function (x, s) { return x + (s.correct || 0); }, 0) / took.length : 0;
      var t = { id: rs.testId };
      testsFor(rs.classId).then(function (ts) { var x = ts.filter(function (y) { return y.id === rs.testId; })[0]; if (x) { t = x; pdfA.href = pdfOf(t); } }, function () {});
      var pdfA = el("a.gb", { href: pdfOf(t), target: "_blank", rel: "noopener" }, ic("pdf"), "Tải PDF đề");
      var csvB = el("button.gb", { type: "button", on: { click: function () {
        var rows = [["Học sinh", "Điểm", "Trên", "Đã làm", "Thời gian (phút)", "Nộp"].concat(Array.apply(null, Array(n)).map(function (_, i) { return "Câu " + (i + 1); }))];
        rs.students.forEach(function (s) { rows.push([s.name, s.joined ? s.correct : "", n, s.answered || 0, s.timeMs ? Math.round(s.timeMs / 60000) : "", s.submitted ? "có" : (s.joined ? "chưa" : "vắng")].concat((s.marks || []).map(function (m) { return m == null ? "" : m.correct ? 1 : 0; }))); });
        csvDownload("bang-diem-" + (rs.className || "lop").replace(/\s+/g, "-") + "-" + ddmm(st).replace("/", "-") + ".csv", rows);
      } } }, ic("pdf"), "Tải bảng điểm");
      UI.clear(box);
      box.appendChild(el("div.sess", el("div", el("span.lbl", "Đề"), el("b", shortTitle(rs.testTitle))), el("div", el("span.lbl", "Ngày"), el("b", ddmm(st) + " · " + hhmm(st) + (rs.endedAt ? "–" + hhmm(rs.endedAt) : ""))),
        el("div", el("span.lbl", "Đã làm"), el("b", took.length + "/" + rs.students.length)), el("div", el("span.lbl", "Trung bình"), el("b", avg.toFixed(1).replace(".", ","), el("small", "/" + n))),
        el("div.sp"), pdfA, csvB, el("a.gb.primary.big", { href: "#/chua/" + code }, ic("play"), "Chữa bài chung")));
      var tb = el("tbody");
      rs.students.forEach(function (s) {
        var joined = s.joined || s.answered, nr = s.notReached != null ? s.notReached : n - (s.answered || 0);
        var stt = !joined ? el("span.mut", "vắng") : s.submitted ? el("span.st.nop", "Đã nộp") : el("span.pill.late", "chưa làm tới " + nr + " câu");
        tb.appendChild(el("tr", el("td", el("a.ten", { href: "#/bai/" + code + "/" + s.id }, s.name)), el("td", stt), el("td", joined ? dotsOf(s.marks) : ""),
          el("td.r", joined ? [el("span.big", String(s.correct || 0)), el("span.mut", "/" + n)] : el("span.mut", "–")), el("td.r.mut", joined ? mins(s.timeMs) : "–"),
          el("td.r", joined ? el("a.lnk", { href: "#/bai/" + code + "/" + s.id }, "Xem bài") : canAct() ? el("a.lnk", { href: "#/lop/" + rs.classId + "/nha?ban=" + s.id }, "Giao bài về nhà") : null)));
      });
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
    }, onFail(box));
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
        var ids = rs.students.map(function (s) { return s.id; }), at = ids.indexOf(sid);
        var prevB = el("a.gb.sm", { href: at > 0 ? "#/bai/" + code + "/" + ids[at - 1] : "#/bai/" + code + "/" + sid }, ic("back"), "Bạn trước"), nextB = el("a.gb.sm", { href: at < ids.length - 1 ? "#/bai/" + code + "/" + ids[at + 1] : "#/bai/" + code + "/" + sid }, "Bạn sau", ic("chev"));
        var nr = res.notReached != null ? res.notReached : res.nQuestions - res.nAnswered;
        UI.clear(box);
        box.appendChild(el("div.sess", el("div", el("span.lbl", "Học sinh"), el("b", res.student.name)), el("div", el("span.lbl", "Điểm"), el("b", String(res.score), el("small", "/" + res.maxScore))),
          el("div", el("span.lbl", "Thời gian"), el("b", mins(res.timeUsedMs || res.answers.reduce(function (x, a) { return x + (a.timeMs || 0); }, 0) || null))), el("div", el("span.lbl", "Nộp"), el("b", res.submitted ? (res.finishReason === "time" ? "hết giờ" : "tự nộp") : res.joined ? "chưa nộp" : "vắng")),
          nr > 0 && res.joined ? el("div", el("span.lbl", "Chưa làm tới"), el("b", nr + " câu")) : null, res.mode === "home" ? el("span.pill.home", "làm ở nhà") : null,
          el("div.sp"), prevB, nextB));
        var tb = el("tbody"), mini = el("div.mini", el("p.qlbl", ""), el("div.qhost"));
        function preview(ans) {
          var q = Q[ans.qid]; mini.querySelector(".qlbl").textContent = "Câu " + (ans.index + 1) + " · bài của " + res.student.name;
          var host = mini.querySelector(".qhost"); try { QTypes.mount(q, host, ans.value == null ? undefined : JSON.parse(JSON.stringify(ans.value)), { readOnly: true, keyboard: false }); } catch (e) { UI.clear(host); }
          Array.prototype.forEach.call(tb.children, function (tr) { tr.classList.toggle("sel", tr.dataset.q === ans.qid); });
        }
        var firstBad = null;
        res.answers.forEach(function (an) {
          var q = Q[an.qid] || {}, key = (t.answerKeys || {})[an.qid] || {};
          var yn = an.value == null ? el("span.yn.bo", "chưa làm") : an.correct ? el("span.yn.ok", "✓ đúng") : el("span.yn.sai", "✗ sai");
          if (an.value != null && !an.correct && !firstBad) firstBad = an;
          var tr = el("tr.click", { "data-q": an.qid, on: { click: function () { preview(an); } } }, el("td", el("b", String(an.index + 1))), el("td.mut", String(q.skill || "").replace(/^[^·]*·\s*/, "")),
            el("td", el("span.ansv" + (an.value != null && !an.correct ? ".sai" : ""), fmt(q, an.value))), el("td", an.value != null && an.correct ? "" : fmt(q, key.answer)), el("td", yn), el("td.r.mut", mmss(an.timeMs)));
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
    page("t-home-asg", [header(), el("main.wrap", crumb([["Lớp của cô", "#/"], ["…", "#/lop/" + cid], ["Giao bài về nhà", ""]]), el("h1", "Giao bài về nhà"), box)]);
    if (typeof Store.createAssignment !== "function") { UI.clear(box); box.appendChild(el("p.err", "Chỗ lưu chưa có phần Giao bài về nhà (chờ hợp đồng 3.1).")); return; }
    Promise.all([classInfo(cid), kidsOf(cid), testsFor(cid)]).then(function (r) {
      var c = r[0], kids = r[1], tests = r[2], cur = tests[0] && tests[0].id, minutes = (tests[0] && tests[0].minutes) || 40;
      app.querySelectorAll(".crumb a")[1].textContent = c.name;
      var pre = (qs.get("ban") || "").split(",").filter(Boolean), chosen = {}; pre.forEach(function (id) { chosen[id] = 1; });
      var listBox = el("div"), kidBox = el("div.kidpick");
      function pick(id) { cur = id; UI.clear(listBox); listBox.appendChild(testList(tests, cur, pick)); var t = tests.filter(function (x) { return x.id === id; })[0]; st._set(t.minutes || 40); }
      function paintKids() {
        UI.clear(kidBox);
        kids.forEach(function (k) { kidBox.appendChild(el("button.gchip" + (chosen[k.id] ? ".on" : ""), { type: "button", on: { click: function () { if (chosen[k.id]) delete chosen[k.id]; else chosen[k.id] = 1; paintKids(); } } }, chosen[k.id] ? ic("ok") : null, k.name)); });
      }
      var st = stepper(minutes, 5, 90, function (v) { minutes = v; });
      var d = new Date(Date.now() + 864e5); d.setHours(20, 0, 0, 0);
      var dateI = el("input.input", { type: "date", value: d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) }), timeI = el("input.input", { type: "time", value: "20:00" });
      var er = el("p.err"), result = el("div");
      var make = el("button.gb.primary.big", { type: "button", on: { click: function () {
        var ids = Object.keys(chosen); er.textContent = "";
        if (!ids.length) { er.textContent = "Chọn ít nhất một bạn."; return; }
        var due = new Date(dateI.value + "T" + (timeI.value || "20:00")).getTime();
        make.disabled = true;
        api("createAssignment", { classId: cid, testId: cur, studentIds: ids, minutes: minutes, dueAt: isFinite(due) ? due : null }).then(function (res) {
          drop("rooms:" + cid);
          var url = homeLink(res.key, res.link), cb = el("button.copy", { type: "button", on: { click: function () { copyText(url, cb, "Đã copy"); } } }, ic("copy"), "Copy link");
          UI.clear(result); result.appendChild(el("div.done-link", el("span.lbl", "Link bài về nhà"), el("div.linkv", linkNode(url)), el("div.rowf", cb, el("a.gb.big", { href: "#/nha/" + res.code }, "Xem kết quả"))));
          make.disabled = false;
        }, function (e) { make.disabled = false; toastErr(e); });
      } } }, "Tạo link");
      UI.clear(box);
      box.appendChild(el("div.form2",
        el("div", el("div.blk", el("h2", "Đề"), listBox), el("div.blk", el("h2", "Thời gian làm bài"), st)),
        el("div", el("div.blk", el("h2", "Bạn làm bài"), kidBox), el("div.blk", el("h2", "Hạn nộp"), el("div.rowf", dateI, timeI)), el("div.rowf", make, er), result)));
      pick(cur); paintKids();
    }, onFail(box));
  }
  function showHomeResult(code) {
    var box = el("div", el("p.loading", "Đang tải…"));
    page("t-home-res", [header(), el("main.wrap", crumb([["Lớp của cô", "#/"], ["…", "#/"], ["Bài về nhà", ""]]), box)]);
    api("roomStatus", code).then(function (rs) {
      var n = rs.nQuestions || 20, open = rs.status !== "ended";
      var a = app.querySelectorAll(".crumb a"); a[1].textContent = rs.className || "Lớp"; a[1].href = "#/lop/" + rs.classId;
      var url = homeLink(rs.linkKey), cb = el("button.gb", { type: "button", on: { click: function () { copyText(url, cb); } } }, ic("copy"), "Copy link");
      var closeB = open && rs.canControl ? el("button.gb.danger", { type: "button", on: { click: function () {
        var v = sheet("Đóng bài về nhà?", el("p", "Bạn đang làm dở sẽ kết thúc ngay."), [el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Chưa"),
          el("button.gb.danger.solid.big", { type: "button", on: { click: function () { v._close(); api("closeAssignment", code).then(function () { drop("rooms:"); UI.toast("Đã đóng bài", "good"); route(); }, toastErr); } } }, "Đóng bài")], true);
      } } }, "Đóng bài") : null;
      UI.clear(box);
      box.appendChild(el("div.sess", el("span.pill.home", "làm ở nhà"), el("div", el("span.lbl", "Đề"), el("b", shortTitle(rs.testTitle))),
        el("div", el("span.lbl", "Hạn bắt đầu"), el("b", rs.dueAt ? ddmm(rs.dueAt) + " · " + hhmm(rs.dueAt) : "–")), el("div", el("span.lbl", "Thời gian"), el("b", rs.minutes + " phút")),
        el("div.sp"), open ? cb : el("span.pill.dark", "Đã đóng"), closeB, el("a.gb.primary", { href: "#/chua/" + code }, ic("play"), "Chữa bài")));
      var tb = el("tbody");
      rs.students.forEach(function (s) {
        var started = s.startedAt || s.joined, stt = s.submitted ? el("span.st.nop", "Đã nộp") : started ? (open ? el("span.st", "Đang làm") : null) : el("span.st.chua", "Chưa làm");
        var nr = s.notReached != null ? s.notReached : null;
        tb.appendChild(el("tr", el("td", el("a.ten", { href: "#/bai/" + code + "/" + s.id }, s.name)), el("td", stt, nr && (s.submitted || !open) ? [" ", el("span.pill.late", "chưa làm tới " + nr + " câu")] : null),
          el("td", started ? dotsOf(s.marks) : ""), el("td.r", started ? [el("span.big", String(s.correct || 0)), el("span.mut", "/" + n)] : el("span.mut", "–")), el("td.r.mut", started ? mins(s.timeMs) : "–"),
          el("td.r", s.submittedAt ? el("span.mut", ddmm(s.submittedAt) + " " + hhmm(s.submittedAt)) : "")));
      });
      box.appendChild(el("table.t", el("thead", el("tr", el("th", "Học sinh"), el("th", "Trạng thái"), el("th", n + " câu"), el("th.r", "Điểm"), el("th.r", "Thời gian"), el("th.r", "Nộp lúc"))), tb));
      if (open) box.appendChild(el("p.mut", { style: "margin-top:14px;word-break:break-all" }, url));
    }, onFail(box));
  }

  /* ---------- điều hướng ---------- */
  function route() {
    clearAll();
    if (!G.token) return showLogin();
    var h = location.hash.replace(/^#\/?/, ""), qi = h.indexOf("?"), qs = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : "");
    if (qi >= 0) h = h.slice(0, qi);
    var p = h.split("/").filter(Boolean).map(decodeURIComponent);
    window.scrollTo(0, 0);
    if (p[0] === "lop" && p[1] && p[2] === "de") return showChoose(p[1]);
    if (p[0] === "lop" && p[1] && p[2] === "nha") return showHomework(p[1], qs);
    if (p[0] === "lop" && p[1]) return showClass(p[1]);
    if (p[0] === "phong" && p[1]) return showPresent(p[1]);
    if (p[0] === "control" && p[1]) return showControl(p[1]);
    if (p[0] === "chua" && p[1]) return showReview(p[1], false);
    if (p[0] === "bai" && p[1] && p[2]) return showKid(p[1], p[2]);
    if (p[0] === "bai" && p[1]) return showSession(p[1]);
    if (p[0] === "nha" && p[1]) return showHomeResult(p[1]);
    return showHome();
  }
  try { var s0 = JSON.parse(LS.getItem("apptest.gv") || "null"); if (s0 && s0.token) { G.token = s0.token; G.user = s0.user; } } catch (e) {}
  window.addEventListener("hashchange", route);
  window.addEventListener("storage", function (e) { if (e.key === "apptest.gv" && !e.newValue && G.token) { G.token = null; showLogin(); } });
  route();
})();
