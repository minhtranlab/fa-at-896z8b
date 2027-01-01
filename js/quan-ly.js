/* App Test – quan-ly.js (💻 #49, D55 · 13/12/2026) – admin + thầy phụ trách quản lý lớp, thầy cô, học sinh trên web.
   Chỉ teacher-app.js gọi, và CHỈ khi vai là admin / supervisor (cô không thấy gì mới).
   Hợp đồng 4.3 (app/API-CONTRACT.md): manageOverview · manageClass · saveStudent · saveTeacher · saveClass.
   Mật khẩu học sinh: chỉ nằm trong bộ nhớ của trang lúc đang xem (không localStorage, không trong mã trang); mặc định che,
   bấm "Hiện mật khẩu" mới đưa chữ vào màn. Mật khẩu thầy cô: không bao giờ hiện – chỉ "Đặt mật khẩu mới". Thầy cô / lớp: chỉ khoá.
   #62 (🖍️, M26): trang chủ – lớp dạng ô (X.classTile của teacher-app.js), bỏ nút "Mở lớp".
   4.5 (💻 #60, D64): học sinh có nút "Xoá học sinh" (đỏ, dưới cùng hộp Sửa, xa nút Lưu) → hỏi lại 1 lần bằng hộp trong trang → deleteStudent.
   4.7 (🎨 #69, D73): THẦY PHỤ TRÁCH thêm / sửa / khoá ADMIN (hộp "Thêm thầy cô" có vai "Admin"; trang chủ có khối "Admin").
   Admin vào màn này không thấy vai Admin, không thấy danh sách admin (máy chủ cũng chặn). Admin không gắn lớp (thấy mọi lớp).
   #85 (🎨, 15/12): "Thêm học sinh" = hộp BẢNG thêm nhiều bạn một lần (bulkForm); hộp Sửa một bạn giữ như cũ (studentForm). */
(function () {
  "use strict";
  var el = UI.el;
  var ROLE = { teacher: "Giáo viên", supervisor: "Giáo viên phụ trách", admin: "Admin" };
  var GRADES = ["", "1", "2", "3", "4", "5"];
  /* #99: nhánh "Chặng FA" – mã 2 chữ số (máy chủ nhận sẵn, tự lọc đề theo lớp) ↔ tên chặng. thiet-ke/de-5-chang/DESIGN-BUILD-PLAN.md mục C2 */
  var CHANG = [["10", "TTH"], ["11", "1A"], ["12", "1B"], ["21", "2A"], ["22", "2B"], ["31", "3A"], ["32", "3B"], ["41", "4A"], ["42", "4B"], ["51", "5A"], ["52", "5B"]];
  var C = {};   // bộ nhớ trong trang (mất khi tải lại): tổng quan 15 giây
  function drop() { C = {}; }
  function overview(X) {
    if (C.ov && Date.now() - C.ov.at < 15000) return C.ov.p;
    var p = X.api("manageOverview").then(null, function (e) { C.ov = null; throw e; });
    C.ov = { at: Date.now(), p: p }; return p;
  }
  function msg(e) {
    var c = UI.errCode(e);
    if (/^(USERNAME_TAKEN|BAD_INPUT|BAD_PASSWORD|CLASS_NOT_FOUND|USER_NOT_FOUND|IN_ROOM)$/.test(c) && e && e.message && e.message !== c) return e.message;
    if (c === "UNKNOWN_FN" && e && /deleteStudent/.test(e.message || "")) return "Máy chủ chưa có bản 4.5 (xoá học sinh) – nhờ Brain dán Code.gs mới.";
    return ({ NOT_ALLOWED: "Tài khoản này không dùng được chức năng này.", NETWORK: "Mạng chậm – thử lại nhé.", TIMEOUT: "Mạng chậm – thử lại nhé.",
      UNKNOWN_FN: "Máy chủ chưa có bản 4.3 – nhờ Brain dán Code.gs mới.", USERNAME_TAKEN: "Tên đăng nhập này đã có người dùng.",
      IN_ROOM: IN_ROOM_TXT })[c] || UI.errText(e);
  }
  function sortVi(a, b) { return String(a.name).localeCompare(String(b.name), "vi"); }
  /* "Nguyễn Văn An" → "an.nguyen" (gợi ý, sửa được) */
  function suggestUser(name) {
    var w = String(name || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean);
    if (!w.length) return "";
    return w.length === 1 ? w[0] : w[w.length - 1] + "." + w[0];
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(null, function () { return fallback(); });
    return fallback();
    function fallback() {
      var a = el("textarea", { style: { position: "fixed", top: "-1000px", opacity: "0" } }); a.value = t; document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove();
      return ok ? Promise.resolve() : Promise.reject(new Error("copy"));
    }
  }

  /* ---------- ô nhập ---------- */
  var uid = 0;
  function field(label, input, hint) { var id = "ql" + (++uid); input.id = id; return el("div.fld", el("label.lbl", { for: id }, label), input, hint ? el("small.qhint", hint) : null); }
  function txt(v, o) { var i = el("input.input", Object.assign({ type: "text", autocomplete: "off", spellcheck: "false" }, o || {})); i.value = v == null ? "" : String(v); return i; }
  function select(opts, cur) {
    var s = el("select.input.qsel");
    opts.forEach(function (o) { var x = el("option", { value: o[0] }, o[1]); if (String(o[0]) === String(cur == null ? "" : cur)) x.selected = true; s.appendChild(x); });
    return s;
  }
  /* hộp form: nút Lưu bận khi gửi, lỗi hiện ngay trong hộp (không đóng) */
  function formBox(X, title, rows, onSave, extra) {
    var fid = "qf" + (++uid);
    var er = el("p.err.qerr"), save = el("button.gb.primary.big", { type: "submit", form: fid }, X.ic("ok"), "Lưu");
    var f = el("form.qform#" + fid, { on: { submit: function (e) {
      e.preventDefault(); er.textContent = ""; save.disabled = true; save.classList.add("busy");
      Promise.resolve().then(onSave).then(function (r) { v._close(); return r; }, function (e2) { save.disabled = false; save.classList.remove("busy"); er.textContent = msg(e2); });
    } } }, rows, er);
    var cancel = el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Huỷ");
    var v = X.sheet(title, f, [extra || null, el("div.sp"), cancel, save]);
    v.querySelector(".sheet").classList.add("qsheet");
    setTimeout(function () { var i = f.querySelector("input"); if (i) i.focus(); }, 30);
    return v;
  }
  /* Khoá: bấm 2 lần (lần 1 đổi chữ "Bấm lần nữa để khoá", 4 giây) – khỏi hộp confirm của trình duyệt. Mở khoá: 1 lần. */
  function lockBtn(X, locked, what, onToggle) {
    var armed = null;
    var b = el("button.gb.big" + (locked ? "" : ".danger"), { type: "button", title: locked ? "" : "Khoá: không đăng nhập được, bài cũ giữ nguyên, mở khoá lại được", on: { click: function () {
      if (!locked && !armed) { b.textContent = "Bấm lần nữa để khoá"; b.classList.add("solid"); armed = setTimeout(function () { armed = null; b.textContent = "Khoá tài khoản"; b.classList.remove("solid"); }, 4000); return; }
      clearTimeout(armed); b.disabled = true;
      onToggle(!locked).then(null, function (x) { b.disabled = false; UI.toast(msg(x), "warn"); });
    } } }, locked ? "Mở khoá" : "Khoá tài khoản");
    return b;
  }
  /* ---------- 4.5: xoá học sinh ---------- */
  var IN_ROOM_TXT = "Bạn đang trong phòng thi – kết thúc phòng rồi xoá.";
  function closeAll() { Array.prototype.forEach.call(document.querySelectorAll(".veil"), function (v) { v.remove(); }); }
  /* Khối đỏ dưới cùng hộp Sửa: bấm → hỏi máy chủ (số bài, có đang trong phòng không) → hộp xác nhận trong trang (không dùng confirm của trình duyệt). */
  function deleteZone(X, k, form) {
    var er = form.querySelector(".qerr");
    var b = el("button.gb.big.danger.qdelbtn", { type: "button", on: { click: function () {
      if (er) er.textContent = "";
      b.disabled = true; b.classList.add("busy");
      X.api("deleteStudent", { id: k.id, check: true }).then(function (info) {
        b.disabled = false; b.classList.remove("busy");
        if (info.inRoom) { if (er) er.textContent = IN_ROOM_TXT; else UI.toast(IN_ROOM_TXT, "warn"); return; }
        askDelete(X, k, info.nTests || 0);
      }, function (e) { b.disabled = false; b.classList.remove("busy"); if (er) er.textContent = msg(e); else UI.toast(msg(e), "warn"); });
    } } }, X.ic("trash"), "Xoá học sinh");
    return el("div.qdel", el("p.qdelnote", "Nhập nhầm? Xoá hẳn tài khoản này (khác Khoá: không mở lại được)."), b);
  }
  function askDelete(X, k, n) {
    var er = el("p.err.qerr");
    var body = el("div.qask",
      el("p.qasktxt", "Xoá hẳn ", el("b", k.name), " (", el("code.qun", k.username), ")? Không lấy lại được."),
      n > 0 ? el("p.qaskwarn", "Bạn này đã làm " + n + " bài – bài làm cũng bị xoá khỏi báo cáo.") : null, er);
    var cancel = el("button.gb.big", { type: "button", on: { click: function () { v._close(); } } }, "Huỷ");
    var go = el("button.gb.big.danger.solid.qdelgo", { type: "button", on: { click: function () {
      er.textContent = ""; go.disabled = true; cancel.disabled = true; go.classList.add("busy");
      X.api("deleteStudent", { id: k.id }).then(function () { closeAll(); done(X, "Đã xoá " + k.name); },
        function (e) { go.disabled = false; cancel.disabled = false; go.classList.remove("busy"); er.textContent = msg(e); });
    } } }, X.ic("trash"), "Xoá");
    var v = X.sheet("Xoá học sinh?", body, [el("div.sp"), cancel, go], true);
    v.classList.add("qaskveil"); v.querySelector(".sheet").classList.add("qsheet", "qasksheet");
    setTimeout(function () { cancel.focus(); }, 30);
    return v;
  }
  function done(X, text) { drop(); X.drop("cls:"); X.drop("roster"); UI.toast(text, "good"); X.route(); }

  /* ---------- học sinh ---------- */
  function studentForm(X, cls, classes, k) {
    var isNew = !k;
    var name = txt(k ? k.name : "", { autocomplete: "off", autocapitalize: "words" });
    var user = txt(k ? k.username : "", { autocapitalize: "none", autocorrect: "off", inputmode: "email" });
    var pass = txt(k && k.passState === "plain" ? k.password : "", { autocapitalize: "none", autocorrect: "off", placeholder: k && k.passState !== "plain" ? "Gõ mật khẩu mới" : "vd: 1234" });
    var sel = select(classes.slice().sort(sortVi).map(function (c) { return [c.id, c.name]; }), cls.id);
    var typed = !isNew;
    if (isNew) {
      user.addEventListener("input", function () { typed = !!user.value; });
      name.addEventListener("input", function () { if (!typed) user.value = suggestUser(name.value); });
    }
    var hint = k && k.passState === "hashed" ? "Mật khẩu cũ đã mã hoá – không xem được. Gõ mật khẩu mới để đặt lại." : k && k.passState === "none" ? "Bạn này chưa có mật khẩu." : null;
    var rows = [field("Họ tên", name), el("div.qtwo", field("Tên đăng nhập", user), field("Mật khẩu", pass, hint)), field(isNew ? "Lớp" : "Lớp (đổi = chuyển lớp)", sel)];
    function send(extra) {
      var p = { name: name.value, username: user.value };
      if (isNew) { p.password = pass.value; p.classId = sel.value; }
      else {
        p.id = k.id;
        if (pass.value.trim() && !(k.passState === "plain" && pass.value.trim() === k.password)) p.password = pass.value;   // đổi mới gửi (đổi mật khẩu = máy cũ phải đăng nhập lại)
        if (sel.value !== cls.id) { p.classId = sel.value; p.fromClassId = cls.id; }
      }
      return X.api("saveStudent", Object.assign(p, extra || {}));
    }
    var fv = formBox(X, isNew ? "Thêm học sinh · " + cls.name : "Sửa học sinh", rows, function () {
      return send().then(function (r) { done(X, isNew ? "Đã thêm " + r.student.name + " – đăng nhập được ngay" : "Đã lưu " + r.student.name); });
    }, isNew ? null : lockBtn(X, k.locked, k.name, function (lock) {
      return X.api("saveStudent", { id: k.id, locked: lock }).then(function () { document.querySelector(".veil") && document.querySelector(".veil").remove(); done(X, (lock ? "Đã khoá " : "Đã mở khoá ") + k.name); });
    }));
    if (!isNew) fv.querySelector(".sheet").appendChild(deleteZone(X, k, fv));   // 4.5: dưới cùng, xa nút Lưu
  }

  /* ---------- #85: THÊM NHIỀU học sinh một lần (cùng lớp) – hộp dạng BẢNG ----------
     Mỗi dòng: Họ tên | Tên đăng nhập | Mật khẩu (+ ✕ xoá dòng). Sẵn 5 dòng trống, "+ Thêm dòng". Dán nhiều dòng từ Excel / Google Sheet / Zalo
     (tách theo Tab, hoặc dấu phẩy khi dán vào ô Họ tên; mỗi dòng 1 bạn) → tự chia ra các dòng. #89: KHÔNG tự gợi ý tên đăng nhập nữa –
     giáo viên tự gõ; ô trống khi bấm Lưu → đỏ "Thiếu tên đăng nhập". Kiểm trước khi lưu (trùng trong bảng / đã có, thiếu mật khẩu…) → ô đỏ + lý do ngắn.
     "Lưu tất cả": #89 – gọi saveStudents (Code.gs 4.11) MỘT lần cho cả bảng (> 30 bạn thì chia lô 30), thanh "Đã lưu 8/8"; dòng xong biến mất,
     dòng lỗi ở lại để sửa; hộp chỉ tự đóng khi hết dòng. Máy chủ chưa 4.11 (UNKNOWN_FN) → tự lùi về cách cũ: saveStudent LẦN LƯỢT từng dòng.
     Thêm 1 bạn kiểu cũ: chỉ điền 1 dòng. */
  var BULK_ROWS = 5, BULK_MAX = 60, BULK_LO = 30, NO_BATCH = false;   // #89: BULK_LO = tối đa 1 lượt saveStudents (MAX_KIDS của Code.gs) · NO_BATCH: máy chủ chưa 4.11
  function normU(s) { return String(s == null ? "" : s).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }   // = normUser_ của Code.gs
  function passBad(pw) {   // = passProblem_ của Code.gs (chữ ngắn cho ô)
    pw = String(pw == null ? "" : pw).trim();
    if (!pw) return "Thiếu mật khẩu";
    if (pw.toLowerCase() === "off" || /^(s256\$|plain:)/i.test(pw)) return "Mật khẩu này không dùng được";
    if (pw.length > 100) return "Mật khẩu dài quá";
    return null;
  }
  /* chữ dán → các dòng [ [ô, ô, ô], … ] bắt đầu từ cột col (0 họ tên · 1 tên đăng nhập · 2 mật khẩu) */
  function splitPaste(text, col) {
    var lines = String(text || "").replace(/\r\n?/g, "\n").split("\n").filter(function (l) { return l.replace(/[\t ,;]/g, "") !== ""; });
    var tab = /\t/.test(text), comma = !tab && col === 0;
    var out = lines.map(function (l) {
      var c = tab ? l.split("\t") : comma ? l.split(/\s*[,;]\s*/) : [l];
      c = c.map(function (x) { return x.trim(); });
      if (c.length > 1 && /^\d{1,3}[.)]?$/.test(c[0]) && col === 0) c.shift();   // cột STT của Excel
      if (col === 0 && c[0]) c[0] = c[0].replace(/^\d{1,3}\s*[.)\-:]\s+/, "");     // "1. Nguyễn Văn An" (Zalo)
      return c.slice(0, 3 - col);
    });
    if (out.length && /^(stt|ho( va)? ten|ten dang nhap|mat khau|username|name)$/.test(normU(out[0][0]))) out.shift();   // dòng tiêu đề
    return out;
  }
  function bulkForm(X, cls, classes, kids) {
    var known = {};   // tên đăng nhập đã có (chữ đã chuẩn hoá) → họ tên người dùng
    (kids || []).forEach(function (k) { if (k.username) known[normU(k.username)] = k.name; });
    overview(X).then(function (ov) { (ov.teachers || []).concat(ov.admins || []).forEach(function (t) { if (t.username && !known[normU(t.username)]) known[normU(t.username)] = t.name; }); refresh(); }, function () {});
    var rows = [], tried = false, busy = false, saved = [], closed = false;
    var sel = select(classes.slice().sort(sortVi).map(function (c) { return [c.id, c.name]; }), cls.id);
    var list = el("div.qblist", { role: "table", "aria-label": "Học sinh mới" });
    var head = el("div.qbhead", { role: "row" }, el("span.qbn", "#"), el("span", { role: "columnheader" }, "Họ tên"), el("span", { role: "columnheader" }, "Tên đăng nhập"), el("span", { role: "columnheader" }, "Mật khẩu"), el("span"));
    var addBtn = el("button.gb.sm.qbadd", { type: "button", on: { click: function () { var r = addRow(); r.name.focus(); } } }, X.ic("plus"), "Thêm dòng");
    var progBar = el("i"), progTxt = el("span.qprogtxt"), prog = el("div.qprog", { hidden: true, role: "status", "aria-live": "polite" }, el("div.qprogbar", progBar), progTxt);
    var er = el("p.err.qerr");
    var body = el("div.qbulk",
      el("div.qbtop", field("Lớp", sel), el("p.qbtip", el("b", "Mẹo: "), "dán nhiều dòng từ Excel / Google Sheet / Zalo vào ô Họ tên (mỗi dòng 1 bạn: họ tên, tên đăng nhập, mật khẩu) – bảng tự chia ra.")),
      head, list, addBtn, prog, er);
    var cancel = el("button.gb.big", { type: "button", on: { click: function () { close(); } } }, "Huỷ");
    var save = el("button.gb.primary.big.qbsave", { type: "button", on: { click: function () { saveAll(); } } }, X.ic("ok"), "Lưu tất cả");
    var v = X.sheet("Thêm học sinh · " + cls.name, body, [cancel, el("div.sp"), save]);
    var sh = v.querySelector(".sheet"); sh.classList.add("qsheet", "qbsheet");
    v.insertBefore(el("div.qbackstop"), v.firstChild);   // bấm ra ngoài hộp KHÔNG đóng (khỏi mất các dòng đang gõ)
    var xBtn = v.querySelector(".gh button");
    if (xBtn) xBtn.addEventListener("click", function () { after(); });
    for (var i = 0; i < BULK_ROWS; i++) addRow();
    setTimeout(function () { if (rows[0]) rows[0].name.focus(); }, 30);

    function addRow(at) {
      if (rows.length >= BULK_MAX) { er.textContent = "Mỗi lần tối đa " + BULK_MAX + " bạn – lưu rồi thêm tiếp nhé."; return rows[rows.length - 1]; }
      var r = { err: {}, srv: null };
      r.name = txt("", { autocapitalize: "words", "aria-label": "Họ tên", placeholder: "Họ tên" });
      r.user = txt("", { autocapitalize: "none", autocorrect: "off", inputmode: "email", "aria-label": "Tên đăng nhập", placeholder: "Tên đăng nhập" });
      r.pass = txt("", { autocapitalize: "none", autocorrect: "off", "aria-label": "Mật khẩu", placeholder: "Mật khẩu" });
      r.num = el("span.qbn");
      r.msg = el("p.qbmsg");
      r.x = el("button.gb.sm.qbx", { type: "button", "aria-label": "Xoá dòng", title: "Xoá dòng", on: { click: function () { dropRow(r); } } }, X.ic("x"));
      r.el = el("div.qbrow", { role: "row" }, r.num, r.name, r.user, r.pass, r.x, r.msg);
      [r.name, r.user, r.pass].forEach(function (inp, col) {
        inp.addEventListener("input", function () { r.srv = null; refresh(); });
        inp.addEventListener("paste", function (e) { onPaste(e, r, col); });
        inp.addEventListener("keydown", function (e) {
          if (e.key !== "Enter" || e.isComposing) return;
          e.preventDefault();   // Enter = xuống dòng dưới (như bảng tính), không lưu
          var k = rows.indexOf(r), nx = rows[k + 1] || addRow(); (nx[["name", "user", "pass"][col]] || nx.name).focus();
        });
      });
      if (at != null && at < rows.length) { list.insertBefore(r.el, rows[at].el); rows.splice(at, 0, r); }
      else { list.appendChild(r.el); rows.push(r); }
      refresh();
      return r;
    }
    function dropRow(r) {
      if (busy) return;
      var k = rows.indexOf(r); if (k < 0) return;
      rows.splice(k, 1); r.el.remove();
      if (!rows.length) addRow();
      refresh();
      var nx = rows[Math.min(k, rows.length - 1)]; if (nx) nx.name.focus();
    }
    function blank(r) { return !r.name.value.trim() && !r.user.value.trim() && !r.pass.value.trim(); }
    function onPaste(e, r, col) {
      var t = e.clipboardData && e.clipboardData.getData("text/plain");
      if (!t) return;
      var multi = /\n./.test(t.replace(/\r/g, "").replace(/\n+$/, "")), cut = /\t/.test(t) || (col === 0 && /[,;]/.test(t));
      if (!multi && !cut) return;   // dán 1 ô bình thường
      e.preventDefault();
      var data = splitPaste(t, col), k = rows.indexOf(r);
      data.forEach(function (cells, j) {
        var row = rows[k + j] || addRow(); if (!row) return;
        cells.forEach(function (c, ci) {
          var f = ["name", "user", "pass"][col + ci]; if (!f) return;
          row[f].value = c;
        });
        row.srv = null;
      });
      refresh();
      var last = rows[Math.min(k + data.length, rows.length - 1)]; if (last && data.length > 1) last.name.focus();
    }
    function check(r) {
      var e = {};
      if (blank(r)) return e;
      var nm = r.name.value.trim(), un = r.user.value.trim(), nu = normU(un);
      if (!nm) e.name = "Thiếu họ tên"; else if (nm.length > 80) e.name = "Họ tên dài quá";
      if (!un) e.user = "Thiếu tên đăng nhập";
      else if (/\s/.test(un)) e.user = "Tên đăng nhập không có dấu cách";
      else if (nu.length > 40) e.user = "Tên đăng nhập dài quá";
      else {
        var twin = rows.filter(function (o) { return o !== r && !blank(o) && normU(o.user.value) === nu; })[0];
        if (twin) e.user = "Trùng dòng " + (rows.indexOf(twin) + 1);
        else if (known[nu]) e.user = "Đã có người dùng (" + known[nu] + ")";
      }
      var pb = passBad(r.pass.value); if (pb) e.pass = pb;
      return e;
    }
    function refresh() {
      rows.forEach(function (r, k) {
        r.num.textContent = String(k + 1);
        var e = check(r);
        if (!tried) { e = e.user && /^(Trùng|Đã có)/.test(e.user) ? { user: e.user } : {}; }   // trước lần Lưu đầu: chỉ báo trùng tên đăng nhập
        if (r.srv) { e = Object.assign({}, e); e[r.srv.f || "row"] = e[r.srv.f] || r.srv.m; }
        r.err = e;
        ["name", "user", "pass"].forEach(function (f) { r[f].classList.toggle("bad", !!e[f]); r[f].setAttribute("aria-invalid", e[f] ? "true" : "false"); });
        var why = [e.name, e.user, e.pass, e.row].filter(Boolean);
        r.msg.textContent = why.join(" · ");
        r.el.classList.toggle("qbbad", why.length > 0);
      });
      var n = rows.filter(function (r) { return !blank(r); }).length;
      save.lastChild.textContent = n > 1 ? "Lưu tất cả (" + n + ")" : "Lưu tất cả";
    }
    function lock(on) {
      busy = on;
      rows.forEach(function (r) { [r.name, r.user, r.pass].forEach(function (i) { i.readOnly = on; }); r.x.disabled = on; });
      [addBtn, save, cancel, sel].concat(xBtn ? [xBtn] : []).forEach(function (b) { b.disabled = on; });
      save.classList.toggle("busy", on);
    }
    function setProg(k, n) { prog.hidden = false; progBar.style.width = (n ? Math.round(k / n * 100) : 0) + "%"; progTxt.textContent = "Đã lưu " + k + "/" + n; }
    function fieldOf(e) {   // lỗi máy chủ → ô nào đỏ
      var c = UI.errCode(e), m = String((e && e.message) || "");
      if (c === "USERNAME_TAKEN" || /tên đăng nhập/i.test(m)) return "user";
      if (c === "BAD_PASSWORD" || /mật khẩu/i.test(m)) return "pass";
      if (/họ tên/i.test(m)) return "name";
      return null;
    }
    function saveAll() {
      if (busy) return;
      tried = true; er.textContent = ""; refresh();
      var filled = rows.filter(function (r) { return !blank(r); });
      if (!filled.length) { er.textContent = "Chưa có bạn nào – gõ họ tên vào bảng nhé."; rows[0].name.focus(); return; }
      var todo = filled.filter(function (r) { var e = check(r); return !e.name && !e.user && !e.pass; });
      if (!todo.length) { er.textContent = "Sửa các ô đỏ rồi bấm Lưu tất cả nhé."; return; }
      lock(true);
      var n = todo.length, k = 0, classId = sel.value;
      setProg(0, n);
      function payload(r) { return { name: r.name.value.trim(), username: r.user.value.trim(), password: r.pass.value.trim() }; }
      function good(r, res) {   // 1 bạn đã lưu → dòng biến mất
        k++; setProg(k, n);
        var st = (res && res.student) || { name: r.name.value.trim(), username: r.user.value.trim() };
        saved.push(st); known[normU(st.username)] = st.name;
        var j = rows.indexOf(r); if (j >= 0) rows.splice(j, 1);
        r.el.remove();
      }
      function bad(r, e) {      // 1 bạn lỗi → dòng ở lại, ô đỏ + lý do của máy chủ
        r.el.classList.remove("qbsaving");
        if (UI.errCode(e) === "USERNAME_TAKEN") known[normU(r.user.value)] = (/\(([^)]+)\)/.exec(String(e.message || "")) || [])[1] || "người khác";
        r.srv = { f: fieldOf(e), m: msg(e) };
      }
      function asErr(x) { var e = new Error((x && x.message) || (x && x.error) || "ERROR"); e.code = (x && x.error) || "ERROR"; return e; }
      /* cách cũ (máy chủ chưa 4.11): saveStudent lần lượt từng dòng */
      function oneByOne(list, i) {
        if (i >= list.length) return finish();
        var r = list[i];
        r.el.classList.add("qbsaving");
        X.api("saveStudent", Object.assign(payload(r), { classId: classId })).then(function (res) { good(r, res); refresh(); oneByOne(list, i + 1); },
          function (e) { bad(r, e); refresh(); oneByOne(list, i + 1); });
      }
      /* #89: saveStudents MỘT lượt cho mỗi lô ≤ 30 bạn */
      function lot(i) {
        if (i >= n) return finish();
        if (NO_BATCH) return oneByOne(todo, i);
        var part = todo.slice(i, i + BULK_LO);
        part.forEach(function (r) { r.el.classList.add("qbsaving"); });
        X.api("saveStudents", { classId: classId, students: part.map(payload) }).then(function (res) {
          var rs = (res && res.results) || [];
          part.forEach(function (r, j) { var x = rs[j]; if (x && x.ok) good(r, x); else bad(r, asErr(x)); });
          refresh(); lot(i + BULK_LO);
        }, function (e) {
          part.forEach(function (r) { r.el.classList.remove("qbsaving"); });
          if (UI.errCode(e) === "UNKNOWN_FN") { NO_BATCH = true; return oneByOne(todo, i); }   // máy chủ chưa 4.11 → tự lùi về cách cũ (từng bạn)
          part.forEach(function (r) { bad(r, e); }); refresh(); lot(i + BULK_LO);
        });
      }
      lot(0);
      function finish() {
        lock(false); refresh();
        var left = rows.filter(function (r) { return !blank(r); }).length;
        if (!left) { v._close(); after(); return; }
        er.textContent = (k ? "Đã lưu " + k + "/" + n + " bạn · " : "") + "còn " + left + " dòng cần sửa (ô đỏ) – sửa rồi bấm Lưu tất cả.";
        var bad = rows.filter(function (r) { return r.el.classList.contains("qbbad"); })[0]; if (bad) bad.el.scrollIntoView({ block: "nearest" });
      }
    }
    function close() { if (busy) return; v._close(); after(); }
    function after() {   // hộp đã đóng → vẽ lại trang lớp nếu có bạn mới
      if (closed) return; closed = true;
      if (!saved.length) return;
      done(X, saved.length === 1 ? "Đã thêm " + saved[0].name + " – đăng nhập được ngay" : "Đã thêm " + saved.length + " bạn – đăng nhập được ngay");
    }
    return v;
  }

  /* Phần "Tài khoản học sinh" trên trang lớp (dưới 2 cột như màn cô) */
  function classPanel(X, cid, mount) {
    document.body.classList.add("qboss");
    var box = el("section.qacc", el("div.titlerow", el("h2", "Tài khoản học sinh")), el("p.loading", "Đang tải…"));
    mount.appendChild(box);
    X.api("manageClass", cid).then(function (d) {
      var cls = d["class"], kids = d.students.slice(), show = false;
      UI.clear(box);
      var eye = el("button.gb.sm.qeye", { type: "button", "aria-pressed": "false", on: { click: function () { show = !show; eye.setAttribute("aria-pressed", String(show)); eye.lastChild.textContent = show ? "Che mật khẩu" : "Hiện mật khẩu"; paint(); } } }, X.ic("eye"), el("span", "Hiện mật khẩu"));
      var cp = el("button.gb.sm", { type: "button", on: { click: function () {
        var lines = [cls.name, "Họ tên · Tên đăng nhập · Mật khẩu"];
        kids.forEach(function (k) { lines.push(k.name + " · " + k.username + " · " + (k.passState === "plain" ? k.password : k.passState === "hashed" ? "(cần đặt lại)" : "(chưa có)") + (k.locked ? " · (đang khoá)" : "")); });
        copyText(lines.join("\n")).then(function () { UI.toast("Đã sao chép danh sách " + kids.length + " bạn", "good"); }, function () { UI.toast("Máy không cho sao chép – bấm Hiện mật khẩu rồi chép tay nhé.", "warn"); });
      } } }, X.ic("copy"), "Sao chép danh sách");
      var add = el("button.gb.primary.sm", { type: "button", on: { click: function () { bulkForm(X, cls, d.classes, kids); } } }, X.ic("plus"), "Thêm học sinh");   // #85: hộp bảng nhiều bạn
      box.appendChild(el("div.titlerow.qlbar", el("h2", "Tài khoản học sinh"), el("span.mut", kids.length + " bạn"), el("div.sp"), eye, cp, add));
      var tb = el("tbody");
      box.appendChild(el("div.qscroll", el("table.t.qkids", el("thead", el("tr", el("th", "Họ tên"), el("th", "Tên đăng nhập"), el("th", "Mật khẩu"), el("th.r", ""))), tb)));
      function passCell(k) {
        if (k.passState === "plain") return show ? el("code.qpw", k.password) : el("span.qdots", { "aria-label": "đã che" }, "••••");
        if (k.passState === "hashed") return el("button.lnk.qreset", { type: "button", on: { click: function () { studentForm(X, cls, d.classes, k); } } }, "đã mã hoá – đặt lại");
        if (k.passState === "off") return el("span.pill.warn", "đã tắt");
        return el("span.pill.warn", "chưa có");
      }
      function paint() {
        UI.clear(tb);
        kids.forEach(function (k) {
          tb.appendChild(el("tr" + (k.locked ? ".qlocked" : ""),
            el("td", el("div.who2", X.avatar(k.avatar, k.name, "sm"), el("b", k.name), k.locked ? el("span.pill.warn", "đang khoá") : null)),
            el("td", el("code.qun", k.username)), el("td", passCell(k)),
            el("td.r", el("button.gb.sm", { type: "button", "aria-label": "Sửa " + k.name, on: { click: function () { studentForm(X, cls, d.classes, k); } } }, X.ic("pen"), el("span", "Sửa")))));
        });
        if (!kids.length) tb.appendChild(el("tr.empty-row", el("td", { colspan: "4" }, "Lớp chưa có học sinh – bấm “Thêm học sinh”.")));
      }
      paint();
    }, function (e) { UI.clear(box); box.appendChild(el("h2", "Tài khoản học sinh")); box.appendChild(el("p.err", msg(e))); });
  }

  /* ---------- lớp ---------- */
  function classForm(X, c) {
    return overview(X).then(function (ov) {
      var isNew = !c;
      var name = txt(c ? c.name : "", { autocapitalize: "sentences", placeholder: "vd: L3 Thứ Ba 19h" });
      var g = select(GRADES.map(function (x) { return [x, x ? "Lớp " + x : "–"]; }).concat(CHANG.map(function (x) { return [x[0], "Chặng FA " + x[1]]; })), c ? c.grade : "");
      var ts = ov.teachers.filter(function (t) { return !t.locked || (c && t.id === c.teacherId); }).sort(sortVi);
      var t = select([["", "Chưa có giáo viên"]].concat(ts.map(function (x) { return [x.id, x.name + (x.role === "supervisor" ? " (giáo viên phụ trách)" : "")]; })), c ? c.teacherId : "");
      formBox(X, isNew ? "Thêm lớp" : "Sửa lớp", [field("Tên lớp", name), el("div.qtwo", field("Khối", g), field("Giáo viên của lớp", t))], function () {
        var p = { name: name.value, grade: g.value, teacherId: t.value }; if (!isNew) p.id = c.id;
        return X.api("saveClass", p).then(function (r) { done(X, isNew ? "Đã thêm lớp " + r["class"].name : "Đã lưu lớp " + r["class"].name); });
      });
    }, function (e) { UI.toast(msg(e), "warn"); });
  }

  /* ---------- thầy cô ---------- */
  function teacherForm(X, t, preset) {
    return overview(X).then(function (ov) {
      var isNew = !t, me = ov.me && t && ov.me.id === t.id;
      var canAdmin = !!ov.canManageAdmins, wasAdmin = !!t && t.role === "admin";   // 4.7: vai Admin chỉ thầy phụ trách thấy; admin đã có không đổi sang thầy cô (và ngược lại)
      var name = txt(t ? t.name : "", { autocapitalize: "words" });
      var user = txt(t ? t.username : "", { autocapitalize: "none", autocorrect: "off", inputmode: "email" });
      var pass = txt("", { autocapitalize: "none", autocorrect: "off", placeholder: isNew ? "" : "Để trống = giữ mật khẩu cũ" });
      var typed = !isNew;
      /* #157 (#98 mục 2): hộp Thêm giáo viên KHÔNG tự gợi ý tên đăng nhập – cô gõ tên đăng nhập */
      var role = t ? t.role : (preset === "admin" && ov.canManageAdmins ? "admin" : "teacher");
      var roleBox = el("div.chips.qroles");
      function drawRole() {
        UI.clear(roleBox);
        var opts = wasAdmin ? ["admin"] : isNew && canAdmin ? ["teacher", "supervisor", "admin"] : ["teacher", "supervisor"];
        opts.forEach(function (r) { roleBox.appendChild(el("button.gchip" + (role === r ? ".on" : "") + (r === "admin" ? ".qadm" : ""), { type: "button", "aria-pressed": role === r ? "true" : "false", disabled: me || wasAdmin ? true : null, on: { click: function () { role = r; drawRole(); } } }, ROLE[r])); });
        if (clsFld) clsFld.hidden = role === "admin";
        if (admNote) admNote.hidden = role !== "admin";
      }
      var clsFld = null, admNote = el("p.mut.qadmnote", { hidden: true }, "Admin xem + quản lý mọi lớp, giao bài về nhà; không host phòng thi trên lớp. Chỉ giáo viên phụ trách thêm / sửa admin.");
      var pick = {}; (t ? t.classIds : []).forEach(function (id) { pick[id] = 1; });
      var cbox = el("div.chips.qcls");
      ov.classes.slice().sort(sortVi).forEach(function (c) {
        var b = el("button.gchip" + (pick[c.id] ? ".on" : ""), { type: "button", "aria-pressed": pick[c.id] ? "true" : "false", on: { click: function () { pick[c.id] = !pick[c.id]; b.classList.toggle("on", !!pick[c.id]); b.setAttribute("aria-pressed", pick[c.id] ? "true" : "false"); } } }, c.name);
        cbox.appendChild(b);
      });
      if (!ov.classes.length) cbox.appendChild(el("span.mut", "Chưa có lớp nào."));
      clsFld = el("div.fld.qclsfld", el("span.lbl", "Các lớp"), cbox);
      drawRole();
      var rows = [field("Họ tên", name), el("div.qtwo", field("Tên đăng nhập", user), field(isNew ? "Mật khẩu" : "Đặt mật khẩu mới", pass, isNew ? null : (wasAdmin ? "Mật khẩu admin" : "Mật khẩu giáo viên") + " được mã hoá – không xem lại được.")),
        el("div.fld", el("span.lbl", "Vai"), roleBox, admNote), clsFld];
      formBox(X, isNew ? (role === "admin" ? "Thêm admin" : "Thêm giáo viên") : wasAdmin ? "Sửa admin" : "Sửa giáo viên", rows, function () {
        var p = { name: name.value, username: user.value };
        if (role !== "admin") p.classIds = Object.keys(pick).filter(function (k) { return pick[k]; });
        if (!me && !wasAdmin) p.role = role;
        if (isNew || pass.value.trim()) p.password = pass.value;
        if (!isNew) p.id = t.id;
        return X.api("saveTeacher", p).then(function (r) { done(X, isNew ? "Đã thêm " + (r.teacher.role === "admin" ? "admin " : "") + r.teacher.name + " – đăng nhập được ngay" : "Đã lưu " + r.teacher.name); });
      }, isNew || me ? null : lockBtn(X, t.locked, t.name, function (lock) {
        return X.api("saveTeacher", { id: t.id, locked: lock }).then(function () { var v = document.querySelector(".veil"); if (v) v.remove(); done(X, (lock ? "Đã khoá " : "Đã mở khoá ") + t.name); });
      }));
    }, function (e) { UI.toast(msg(e), "warn"); });
  }

  /* ---------- trang chủ admin / thầy phụ trách: mỗi thầy cô 1 khối ---------- */
  function home(X, body, list) {
    document.body.classList.add("qboss");
    return overview(X).then(function (ov) {
      UI.clear(body);
      if (ov.me && (ov.me.role === "admin" || ov.me.role === "supervisor")) driveNut(X, body);   // 4.16 khối C · #188 (4.19, D111): + thầy phụ trách
      list.filter(function (c) { return c.openRoom; }).forEach(function (c) { body.appendChild(X.rejoinBand(c)); });
      var byId = {}; list.forEach(function (c) { byId[c.id] = c; });
      var used = {};
      var ts = ov.teachers.slice().sort(function (a, b) { return (a.locked ? 1 : 0) - (b.locked ? 1 : 0) || sortVi(a, b); });
      ts.forEach(function (t) {
        var cs = t.classIds.map(function (id) { return byId[id]; }).filter(Boolean).sort(sortVi);
        cs.forEach(function (c) { used[c.id] = 1; });
        body.appendChild(block(X, t, cs));
      });
      var rest = list.filter(function (c) { return !used[c.id]; }).sort(sortVi);
      if (rest.length) body.appendChild(block(X, null, rest));
      if (ov.canManageAdmins) body.appendChild(adminBlock(X, ov.admins || []));   // 4.7 (D73): chỉ thầy phụ trách
      if (!ts.length && !list.length) body.appendChild(el("p.mut", "Chưa có giáo viên, chưa có lớp. Bấm “Thêm lớp” / “Thêm giáo viên”."));
    });
  }
  function initials(n) { var w = String(n || "?").trim().split(/\s+/); return (w[w.length - 1] || "?").slice(0, 1).toUpperCase(); }
  function block(X, t, cs) {
    var head = t ? el("div.qhead", el("span.qini" + (t.role === "supervisor" ? ".thay" : ""), initials(t.name)),
      el("div.qwho", el("b", t.name), el("span.qmeta", el("span.pill" + (t.role === "supervisor" ? ".home" : ".lop"), ROLE[t.role] || t.role), " ", el("code.qun", t.username), t.locked ? [" ", el("span.pill.warn", "đang khoá")] : null)),
      el("div.sp"), el("button.gb.sm", { type: "button", on: { click: function () { teacherForm(X, t); } } }, X.ic("pen"), "Sửa"))
      : el("div.qhead", el("span.qini.none", "?"), el("div.qwho", el("b", "Chưa có giáo viên"), el("span.qmeta", "Bấm lớp → Sửa lớp để gắn giáo viên")));
    /* #62 (M26): lớp dạng ô như trang chủ của cô – bấm ô là vào lớp (bỏ nút "Mở lớp") */
    var g = el("div.ctiles.qtiles");
    cs.forEach(function (c) { g.appendChild(X.classTile(c, false)); });
    return el("section.qblk" + (t && t.locked ? ".qoff" : ""), head, cs.length ? g : el("p.mut.qempty", "Chưa có lớp."));
  }
  /* 4.7 (D73): khối "Admin" cuối trang chủ của thầy phụ trách – mỗi admin 1 dòng + Sửa (tên, tên đăng nhập, mật khẩu, khoá) */
  function adminBlock(X, admins) {
    var rows = el("div.qadmins");
    admins.slice().sort(function (a, b) { return (a.locked ? 1 : 0) - (b.locked ? 1 : 0) || sortVi(a, b); }).forEach(function (t) {
      rows.appendChild(el("div.qhead.qadmrow" + (t.locked ? ".qoff" : ""), el("span.qini.adm", initials(t.name)),
        el("div.qwho", el("b", t.name), el("span.qmeta", el("span.pill.dark", "Admin"), " ", el("code.qun", t.username), t.locked ? [" ", el("span.pill.warn", "đang khoá")] : null, !t.hasPassword ? [" ", el("span.pill.warn", "chưa có mật khẩu")] : null)),
        el("div.sp"), el("button.gb.sm", { type: "button", "aria-label": "Sửa admin " + t.name, on: { click: function () { teacherForm(X, t); } } }, X.ic("pen"), "Sửa")));
    });
    if (!admins.length) rows.appendChild(el("p.mut.qempty", "Chưa có admin."));
    var add = el("button.gb.sm.qaddadm", { type: "button", on: { click: function () { teacherForm(X, null, "admin"); } } }, X.ic("plus"), "Thêm admin");
    return el("section.qblk.qadmblk", el("div.titlerow.qadmtitle", el("h2", "Admin"), el("div.sp"),   /* #196 (D114): bỏ dòng phụ */ add), rows);
  }
  /* ---------- 4.16 khối C (#169 4b): đề thả vào Google Drive – admin (#188 / 4.19: + thầy phụ trách; máy chủ cũ trả NOT_ALLOWED → không có nút) ----------
     Trang chủ hỏi máy chủ 1 lần (nhớ 1 phút): UNKNOWN_FN (máy chủ cũ) → không có nút; chưa bật → nút mờ "chưa bật"; đã bật → hộp có "Quét ngay" + kết quả từng đề. */
  var DR = { luc: 0, p: null };
  function driveTin(X) {
    if (!DR.p || Date.now() - DR.luc > 60000) { DR.luc = Date.now(); DR.p = X.api("quetDrive", { xem: true }).then(null, function (e) { if (UI.errCode(e) !== "UNKNOWN_FN") DR.p = null; return null; }); }
    return DR.p;
  }
  function driveNut(X, body) {
    if (!window.Store || typeof Store.quetDrive !== "function") return;
    driveTin(X).then(function (t) {
      var hang = body.parentNode && body.parentNode.querySelector(".titlerow");
      if (!t || !hang || hang.querySelector(".qdrive")) return;
      hang.appendChild(el("button.gb.qdrive" + (t.bat ? "" : ".tat"), { type: "button", title: t.bat ? "Nạp đề từ Google Drive" : "Đề từ Drive – chưa bật", on: { click: function () { if (t.bat) driveHop(X); else UI.toast("Chưa bật nạp đề từ Google Drive", "warn"); } } },
        "Đề từ Drive", t.bat ? null : el("span.soonpill", "chưa bật")));
    });
  }
  var DR_TT = { nap: ["Đã nạp", ".ok"], loi: ["Lỗi", ".warn"], cho: ["Chờ", ".lop"] };
  function driveDong(x, luc) {
    var t = DR_TT[x.tt] || DR_TT.cho;
    return el("li.qdrow", el("div.qdtop", el("code.qun", x.ma), el("span.pill" + t[1], t[0]), el("span.mut", [x.nCau ? x.nCau + " câu" : "", luc ? gio(luc) : ""].filter(Boolean).join(" · "))),
      x.lyDo ? el("p.qdly", x.lyDo) : null, x.nguoi && x.tt !== "cho" ? el("p.qdng", x.nguoi) : null);
  }
  function gio(t) { var d = new Date(t), h = function (n) { return ("0" + n).slice(-2); }; return h(d.getHours()) + ":" + h(d.getMinutes()) + " " + h(d.getDate()) + "/" + h(d.getMonth() + 1); }
  function driveHop(X) {
    var than = el("div.qdbox", { "aria-live": "polite" }, el("p.loading", "Đang tải…")), er = el("p.err.qerr");
    var nut = el("button.gb.primary.big.qdquet", { type: "button", on: { click: quet } }, "Quét ngay");
    var v = X.sheet("Đề từ Google Drive", el("div.qdcuon", than, er), [nut]); v.querySelector(".sheet").classList.add("qsheet", "qdsheet");
    function ve(t, kq) {
      UI.clear(than);
      var l = t.luot, cb = kq ? t.canhBao : l && l.canhBao, ls = (t.lichSu || []).filter(function (x) { return !kq || !l || x.luc < l.luc; });   // việc vừa quét đã hiện ở trên
      if (cb) than.appendChild(el("p.qdcb", { role: "alert" }, cb));
      if (kq) { than.appendChild(el("h3", "Vừa quét")); than.appendChild(kq.length ? el("ul.qdlist.qdmoi", kq.map(function (x) { return driveDong(x); })) : el("p.mut", cb ? "Chưa xem file nào." : "Không có file mới.")); }
      else than.appendChild(el("p.mut", (l ? "Quét lần cuối " + gio(l.luc) + (l.cho ? " · " + l.cho + " đề đang chờ" : "") : "Chưa quét lần nào") + (t.theoGio ? " · tự quét mỗi giờ" : " · không tự quét")));
      if (ls.length) { than.appendChild(el("h3", "Gần đây")); than.appendChild(el("ul.qdlist", ls.map(function (x) { return driveDong(x, x.luc); }))); }
    }
    function tai() { return X.api("quetDrive", { xem: true }).then(function (t) { if (v.isConnected) ve(t); }, function (e) { UI.clear(than); er.textContent = msg(e); }); }
    function quet() {
      er.textContent = ""; nut.disabled = true; nut.classList.add("busy"); nut.textContent = "Đang quét…";
      X.api("quetDrive").then(function (t) { ve(t, t.kq || []); if ((t.kq || []).some(function (x) { return x.tt === "nap"; })) X.drop("tests:"); }, function (e) {
        var c = UI.errCode(e);
        er.textContent = c === "TIMEOUT" || c === "NETWORK" ? "Chưa nhận được kết quả. Máy chủ có thể vẫn đang quét, vài phút nữa mở lại hộp này để xem." : c === "DRIVE_CHUA_BAT" ? "Chưa bật nạp đề từ Google Drive." : /^(DANG_QUET|NO_DRIVE)$/.test(c) && e.message ? e.message : msg(e);
      }).then(function () { nut.disabled = false; nut.classList.remove("busy"); nut.textContent = "Quét ngay"; });
    }
    tai();
  }
  function homeButtons(X) {
    return [el("button.gb", { type: "button", on: { click: function () { classForm(X, null); } } }, X.ic("plus"), "Thêm lớp"),
      el("button.gb", { type: "button", on: { click: function () { teacherForm(X, null); } } }, X.ic("plus"), "Thêm giáo viên")];
  }
  /* nút trên đầu trang lớp */
  function classButtons(X, cid) {
    return [el("button.gb.big", { type: "button", on: { click: function () { X.api("manageClass", cid).then(function (d) { bulkForm(X, d["class"], d.classes, d.students); }, function (e) { UI.toast(msg(e), "warn"); }); } } }, X.ic("plus"), "Thêm học sinh"),
      el("button.gb.big", { type: "button", on: { click: function () { overview(X).then(function (ov) { var c = ov.classes.filter(function (x) { return x.id === cid; })[0]; if (c) classForm(X, c); }, function (e) { UI.toast(msg(e), "warn"); }); } } }, X.ic("pen"), "Sửa lớp")];
  }

  window.QuanLy = { truoc: function (X) { overview(X).then(null, function () {}); } /* #216 (6c): hỏi tổng quan SONG SONG với danh sách lớp (trước: nối tiếp) */, home: home, homeButtons: homeButtons, classPanel: classPanel, classButtons: classButtons, drop: drop, isBoss: function (u) { return !!u && (u.role === "admin" || u.role === "supervisor"); } };
})();
