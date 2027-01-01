/* App Test – giao-an.js (#182, máy chủ 4.18): màn "Giáo án" của thầy cô – chọn lớp mình dạy → danh sách tuần của chặng lớp đó → mở PDF ngay trong TestHub.
   #184: xếp theo LOẠI FILE – tab Giáo án · Giáo án tóm tắt · Slide · Phiếu in · Đáp án phiếu; Tải / Tải cả tab (.zip gói trên máy).
   #188 (D111, máy chủ 4.19): bỏ tab "Đề kiểm tra" (đề làm trên app, có trong bộ đề). Giáo án lấy từ THƯ MỤC Drive máy tự quét – admin / thầy phụ trách thấy
   hộp "Thư mục Drive" (lần quét gần nhất, file chưa nhận + lý do, nút Quét lại). Không có trang nạp nữa.
   KHÔNG có giáo án nào trong web: file PDF chỉ đến từ máy chủ (Code.gs getGiaoAn) sau khi đăng nhập; máy chủ kiểm chặng (cô lớp 3A không lấy được file 1A
   dù sửa mã trong trình duyệt). (#182 cũ: trình xem pdf.js – #216 đã bỏ, xem dòng dưới); nút Tải về / In (mở bản gốc). Không lưu PDF trên máy
   (chỉ giữ trong bộ nhớ của trang, đóng trang là hết).
   #193: nhớ lâu trên máy (IndexedDB, khoá id + md5) + tải trước ngầm cùng tuần / tuần kế; đăng xuất hoặc đổi người → xoá kho (GiaoAn.xoaKho).
   #197 (D114): lớp theo Bộ GD (grade 1–5, máy chủ trả bo) → 2 tab "Giáo án Bộ GD" · "Giáo án FA" (FA = các chặng tương ứng, chọn chặng trong tab);
   lớp theo chặng → chỉ giáo án FA chặng đó. Bỏ dòng phụ / dòng giải thích nhỏ.
   #216 (góp ý Nguyên – Minh chốt 30/12, mô phỏng ② thiet-ke/mo-phong-giao-an): xếp theo BÀI – mỗi dòng "Tuần N · tên bài" + 5 nút icon (Giáo án, Tóm tắt,
   Slide, Phiếu in, Đáp án) + "Tải cả bài" (.zip đủ tài liệu của bài). Bấm icon → MỞ TAB MỚI bằng trình xem PDF của máy (tab mở NGAY trong cú bấm – iPad
   không chặn – rồi mới gán file: tài khoản giáo viên → Blob → tab). Bỏ 5 thẻ theo loại, "Tải cả tab", nút "Tải" từng dòng, khung xem tự làm (pdf.js).
   Vào màn là tải trước ngay tài liệu TUẦN ĐANG DẠY + TUẦN KẾ (kho IndexedDB, lần sau mở tức thì). Tài liệu vẫn KHÔNG công khai (chỉ qua getGiaoAn).
   Dùng: GiaoAn.man(host, {token, user}) – teacher-app.js gọi ở route #/giao-an. */
(function () {
  "use strict";
  var CHANG = ["TTH", "1A", "1B", "2A", "2B", "3A", "3B", "4A", "4B", "5A", "5B"];
  var TEN = { TTH: "Trạm Xuất Phát", "1A": "Mặt Trăng 1", "1B": "Mặt Trăng 2", "2A": "Sao Hỏa 1", "2B": "Sao Hỏa 2", "3A": "Sao Mộc 1", "3B": "Sao Mộc 2",
    "4A": "Sao Thổ 1", "4B": "Sao Thổ 2", "5A": "Sao Hải Vương 1", "5B": "Sao Hải Vương 2", CHUNG: "Mọi chặng" };
  var BO_FA = { "1": ["TTH", "1A"], "2": ["1B", "2A"], "3": ["2B", "3A", "3B"], "4": ["4A", "4B"], "5": ["5A", "5B"] };   // #197 = Code.gs GA_BO_FA
  var LOAI = { DayDu: "Giáo án đầy đủ", TomTat: "Giáo án tóm tắt", HuongDanChung: "Hướng dẫn chung", Slide: "Slide", PhieuIn: "Phiếu in", DapAn: "Đáp án phiếu in" };
  var TAB = [   // #184: thứ tự tab = Minh chốt 25/12 07:40
    { k: "DayDu", ten: "Giáo án", tep: "GiaoAn" },
    { k: "TomTat", ten: "Giáo án tóm tắt", tep: "GiaoAnTomTat" },
    { k: "Slide", ten: "Slide", tep: "Slide" },
    { k: "PhieuIn", ten: "Phiếu in", tep: "PhieuIn" },
    { k: "DapAn", ten: "Đáp án phiếu", tep: "DapAnPhieu" }];   // #188: bỏ tab "Đề kiểm tra" (Minh 27/12) · #197: bỏ dòng giải thích dưới tab
  var NHO = "apptest.giaoan.chon";   // lớp / chặng chọn lần trước (không chứa nội dung giáo án)
  var boNho = {};                     // id → {md5, u8} – trong trang; #193: có IndexedDB thì chỉ giữ file vừa mở, không có thì giữ như cũ
  /* #193: KHO TRÊN MÁY (IndexedDB "apptest-giaoan"): tep {id, md5, ab, fileName} + meta {id, md5, bytes, luc}. Mở file: md5 khớp danh sách → hiện ngay,
     không gọi máy chủ; lệch → tải lại, ghi đè. Kho > ~150 MB → bỏ file lâu không mở. Lỗi IndexedDB (Safari riêng tư…) → lùi về boNho như cũ. */
  var Kho = (function () {
    var TEN_DB = "apptest-giaoan", GIOI = 150e6, dbP = null, san = false, hong = false;
    function req(r) { return new Promise(function (ok, no) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
    function hanGio(p, ms, v) { return Promise.race([p, new Promise(function (ok) { setTimeout(function () { ok(v); }, ms); })]); }
    function moDb() {
      if (hong) return Promise.reject(new Error("NO_IDB"));
      if (dbP) return dbP;
      var p = dbP = new Promise(function (ok, no) {
        var idb = null; try { idb = window.indexedDB; } catch (e) {}
        if (!idb) return no(new Error("NO_IDB"));
        var r, het = false; try { r = idb.open(TEN_DB, 1); } catch (e) { return no(e); }
        var hen = setTimeout(function () { het = true; no(new Error("IDB_CHAM")); }, 4000);
        r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains("tep")) d.createObjectStore("tep", { keyPath: "id" }); if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "id" }); };
        r.onsuccess = function () {
          clearTimeout(hen); var d = r.result; if (het) { try { d.close(); } catch (e) {} return; }
          d.onversionchange = function () { try { d.close(); } catch (e) {} if (dbP === p) { dbP = null; san = false; } };
          ok(d);
        };
        r.onerror = function () { clearTimeout(hen); no(r.error || new Error("IDB")); };
      });
      p.then(function () { if (dbP === p) san = true; }, function () { if (dbP === p) { dbP = null; hong = true; san = false; } });
      return p;
    }
    function tatCaMeta(d) {
      var st = d.transaction("meta", "readonly").objectStore("meta");
      if (st.getAll) return req(st.getAll());
      return new Promise(function (ok, no) { var a = [], r = st.openCursor(); r.onsuccess = function () { var c = r.result; if (c) { a.push(c.value); c["continue"](); } else ok(a); }; r.onerror = function () { no(r.error); }; });
    }
    function lay(id) {
      return hanGio(moDb().then(function (d) {
        var tx = d.transaction(["tep", "meta"], "readwrite"), mt = tx.objectStore("meta");
        return Promise.all([req(tx.objectStore("tep").get(id)), req(mt.get(id))]).then(function (v) {
          var t = v[0], m = v[1]; if (!t || !m || !t.ab) return null;
          try { m.luc = Date.now(); mt.put(m); } catch (e) {}   // ghi lần mở gần nhất (để dọn file lâu không mở)
          return { md5: t.md5, u8: new Uint8Array(t.ab), fileName: t.fileName };
        });
      }), 3000, null).catch(function () { return null; });
    }
    function donDep(giu, gioi) {
      gioi = gioi || GIOI;
      return moDb().then(function (d) {
        return tatCaMeta(d).then(function (ms) {
          var tong = ms.reduce(function (s, m) { return s + (m.bytes || 0); }, 0), bo = [];
          if (tong <= gioi) return;
          ms.sort(function (a, b) { return (a.luc || 0) - (b.luc || 0); });
          for (var i = 0; i < ms.length && tong > gioi; i++) { if (ms[i].id === giu) continue; tong -= ms[i].bytes || 0; bo.push(ms[i].id); }
          return new Promise(function (ok) {
            var tx = d.transaction(["tep", "meta"], "readwrite");
            bo.forEach(function (id) { tx.objectStore("tep")["delete"](id); tx.objectStore("meta")["delete"](id); });
            tx.oncomplete = tx.onerror = tx.onabort = function () { ok(); };
          });
        });
      });
    }
    function ghi(id, m) {
      function mot() {
        return moDb().then(function (d) {
          return new Promise(function (ok, no) {
            var u = m.u8, ab = u.byteOffset === 0 && u.buffer.byteLength === u.byteLength ? u.buffer : u.slice().buffer;
            var tx = d.transaction(["tep", "meta"], "readwrite");
            tx.objectStore("tep").put({ id: id, md5: m.md5, ab: ab, fileName: m.fileName });
            tx.objectStore("meta").put({ id: id, md5: m.md5, bytes: u.byteLength, luc: Date.now() });
            tx.oncomplete = function () { ok(); }; tx.onerror = tx.onabort = function () { no(tx.error || new Error("IDB")); };
          });
        });
      }
      return mot().then(function () { return donDep(id); }, function (e) {   // đầy bộ nhớ trình duyệt → dọn bớt một nửa rồi thử lại một lần
        if (hong) throw e;
        return donDep(id, GIOI / 2).then(mot).then(function () { return donDep(id); });
      });
    }
    function coSan() { return hanGio(moDb().then(tatCaMeta).then(function (ms) { var o = {}; ms.forEach(function (m) { o[m.id] = m.md5; }); return o; }), 3000, {}).catch(function () { return {}; }); }
    function xoa() {
      var d = dbP; dbP = null; san = false;
      return (d ? d.then(function (db) { try { db.close(); } catch (e) {} }, function () {}) : Promise.resolve()).then(function () {
        return new Promise(function (ok) {
          var idb = null; try { idb = window.indexedDB; } catch (e) {}
          if (!idb) return ok();
          try { var r = idb.deleteDatabase(TEN_DB); r.onsuccess = r.onerror = r.onblocked = function () { ok(); }; } catch (e) { ok(); }
        });
      });
    }
    return { moDb: moDb, lay: lay, ghi: ghi, coSan: coSan, xoa: xoa, co: function () { return san; }, _GIOI: function (v) { if (v) GIOI = v; return GIOI; } };
  })();
  var dangBam = 0, dangTai = {};      // #193: số file cô bấm đang chờ (tải trước nhường) · id → promise đang tải (không tải trùng)
  var TT = { luot: 0 };               // #193: lượt tải trước – đổi lớp / mở file khác / đăng xuất → lượt cũ tự dừng
  var CHU = "apptest.giaoan.chu";     // #193: kho thuộc người nào (đổi người đăng nhập → xoá kho)
  function doiChu(u) {
    var id = u && (u.id || u.username) ? String(u.id || u.username) : "";
    try { var cu = localStorage.getItem(CHU); if (cu && id && cu !== id) xoaKho(); if (id) localStorage.setItem(CHU, id); } catch (e) {}
  }
  function xoaKho() { TT.luot++; boNho = {}; try { localStorage.removeItem(CHU); localStorage.removeItem(DSN); } catch (e) {} return Kho.xoa(); }
  /* #216 (mục 6c): nhớ danh sách lần trước (chỉ tên bài / mã file – không nội dung) → vào Giáo án hiện NGAY, rồi làm mới từ máy chủ. Đăng xuất / đổi người → xoá. */
  var DSN = "apptest.giaoan.ds";
  function dsDoc(k) { try { var v = JSON.parse(localStorage.getItem(DSN) || "null"); return v && v.k === k ? v.r : null; } catch (e) { return null; } }   // k = khoá lựa chọn (chuỗi)
  function dsGhi(k, r) { try { var o = Object.assign({}, r); delete o.now; localStorage.setItem(DSN, JSON.stringify({ k: k, r: o })); } catch (e) {} }
  /* #193: tải trước ngầm – cô mở 1 file → lần lượt (một file một lúc) các file còn lại CÙNG TUẦN (mọi loại) rồi tuần kế tiếp, bỏ file đã có trên máy.
     Nhường file cô bấm; dừng khi rời trang Giáo án / đổi lớp; không tải khi máy bật Tiết kiệm dữ liệu; chỉ chạy khi có IndexedDB. */
  function taiTruoc(token, g, ds, conSong) {
    var luot = ++TT.luot;
    if (!g || g.chang === "CHUNG" || !ds || !ds.length) return;
    try { if (navigator.connection && navigator.connection.saveData) return; } catch (e) {}
    var t = Number(g.tuan), thu = TAB.map(function (x) { return x.k; });
    function xep(a, b) { return (thu.indexOf(a.loai) + 1 || 99) - (thu.indexOf(b.loai) + 1 || 99); }
    var hang = ds.filter(function (x) { return x.id !== g.id && Number(x.tuan) === t; }).sort(xep)
      .concat(ds.filter(function (x) { return x.id !== g.id && Number(x.tuan) === t + 1; }).sort(xep));
    Kho.moDb().then(function () { return Kho.coSan(); }).then(function (co) {
      hang = hang.filter(function (x) { return co[x.id] !== x.md5; });
      var i = 0;
      (function buoc() {
        if (luot !== TT.luot || !conSong()) return;
        if (dangBam > 0) { setTimeout(buoc, 500); return; }   // cô đang chờ file khác → nhường
        if (i >= hang.length) return;
        tai(token, hang[i++], true).then(function () { setTimeout(buoc, 200); }, function () {});   // lỗi (mạng, hết phiên…) → dừng, không gọi dồn
      })();
    }, function () {});
  }
  /* #216 (mục 6a): VÀO MÀN là tải trước ngay mọi tài liệu của TUẦN ĐANG DẠY rồi TUẦN KẾ (chưa cần cô bấm) – lần lượt từng file, bỏ file đã có trong kho,
     nhường file cô bấm, dừng khi đổi lớp / rời màn; máy bật Tiết kiệm dữ liệu → không tải. Không có IndexedDB (Safari riêng tư) → không tải trước. */
  function taiTruocTuan(token, ds, tuans, conSong) {
    var luot = ++TT.luot;
    if (!ds || !ds.length) return Promise.resolve(0);
    try { if (navigator.connection && navigator.connection.saveData) return Promise.resolve(0); } catch (e) {}
    var thu = TAB.map(function (x) { return x.k; });
    function xep(a, b) { return (thu.indexOf(a.loai) + 1 || 99) - (thu.indexOf(b.loai) + 1 || 99); }
    var hang = []; tuans.forEach(function (t) { hang = hang.concat(ds.filter(function (x) { return Number(x.tuan) === Number(t) && x.chang !== "CHUNG"; }).sort(xep)); });
    return Kho.moDb().then(function () { return Kho.coSan(); }).then(function (co) {
      hang = hang.filter(function (x) { return co[x.id] !== x.md5; });
      var i = 0, n = 0;
      return new Promise(function (xong) {
        (function buoc() {
          if (luot !== TT.luot || !conSong()) return xong(n);
          if (dangBam > 0) { setTimeout(buoc, 400); return; }   // cô đang chờ file khác → nhường
          if (i >= hang.length) return xong(n);
          tai(token, hang[i++], true).then(function () { n++; setTimeout(buoc, 120); }, function () { xong(n); });   // lỗi (mạng, hết phiên…) → dừng, không gọi dồn
        })();
      });
    }, function () { return 0; });
  }
  function danhDau(id) {
    var ls = document.querySelectorAll(".ga-dong");
    for (var i = 0; i < ls.length; i++) if (ls[i].getAttribute("data-id") === id) { var s = ls[i].querySelector(".ga-san"); if (s) s.hidden = false; }
    var ns = document.querySelectorAll(".ga-ic[data-id]"); for (var j = 0; j < ns.length; j++) if (ns[j].getAttribute("data-id") === id) ns[j].classList.add("san");   // #216
  }
  function danhDauSan(goc) {
    if (!Kho.co() && !goc) return;
    Kho.coSan().then(function (co) {
      var ls = (goc || document).querySelectorAll(".ga-dong");
      for (var i = 0; i < ls.length; i++) { var id = ls[i].getAttribute("data-id"), s = ls[i].querySelector(".ga-san"); if (s && co[id] && co[id] === ls[i].getAttribute("data-md5")) s.hidden = false; }
      var ns = (goc || document).querySelectorAll(".ga-ic[data-id]");   // #216: icon có chấm xanh = đã có trên máy (mở tức thì)
      for (var j = 0; j < ns.length; j++) { var k = ns[j].getAttribute("data-id"); if (co[k] && co[k] === ns[j].getAttribute("data-md5")) ns[j].classList.add("san"); }
    });
  }

  function el(tag, props) {
    var m = /^([a-z0-9]+)((?:\.[\w-]+)*)$/i.exec(tag), n = document.createElement(m ? m[1] : tag);
    if (m && m[2]) n.className = m[2].slice(1).replace(/\./g, " ");
    var kids = Array.prototype.slice.call(arguments, 1);
    if (props && typeof props === "object" && !(props instanceof Node) && !Array.isArray(props)) {
      kids.shift();
      Object.keys(props).forEach(function (k) {
        var v = props[k]; if (v == null || v === false) return;
        if (k === "on") Object.keys(v).forEach(function (e) { n.addEventListener(e, v[e]); });
        else if (k === "cls") n.className += (n.className ? " " : "") + v;
        else n.setAttribute(k, v === true ? "" : v);
      });
    }
    (function add(xs) { xs.forEach(function (x) { if (x == null || x === false) return; if (Array.isArray(x)) add(x); else n.appendChild(x instanceof Node ? x : document.createTextNode(String(x))); }); })(kids);
    return n;
  }
  function goi(fn, args) {
    if (window.Store && typeof Store[fn] === "function") return Promise.resolve(Store[fn].apply(Store, args));
    if (window.Store && typeof Store._call === "function") return Store._call(fn, args, { tries: 2, timeout: 60000 });
    return Promise.reject(Object.assign(new Error("UNKNOWN_FN"), { code: "UNKNOWN_FN" }));
  }
  function loiChu(e) {
    var c = (e && (e.code || e.error)) || "";
    return ({ UNKNOWN_FN: "Giáo án chưa bật trên máy chủ (cần Code.gs 4.18).", NOT_ALLOWED: "Giáo án này không thuộc lớp thầy cô dạy.",
      BAD_TOKEN: "Hết phiên đăng nhập – đăng nhập lại nhé.", NO_DRIVE: "Máy chủ chưa đọc được kho giáo án (quyền Google Drive).",
      KHONG_CO: "File này vừa được bỏ khỏi thư mục hoặc chưa có – tải lại danh sách nhé.", TL_CHUA_BAT: "Thư mục tài liệu chưa bật (chủ Sheet chạy taiLieuBat).",   // #188 NETWORK: "Không kết nối được máy chủ – kiểm tra mạng rồi thử lại.",
      TIMEOUT: "Mạng chậm quá – thử lại nhé." })[c] || ("Có trục trặc nhỏ, thử lại nhé" + (c ? " (" + c + ")" : "") + ".");
  }
  function nho(v) { try { if (v) localStorage.setItem(NHO, JSON.stringify(v)); return JSON.parse(localStorage.getItem(NHO) || "null"); } catch (e) { return null; } }
  function kb(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1000)) + " KB"; }
  function laBo(c) { return /^BO[1-5]$/.test(String(c || "")); }   // #197: giáo án Bộ GD (mã BO1..BO5)
  function tenChang(c) { return !c ? "" : laBo(c) ? "Bộ GD · Lớp " + c.slice(2) : (TEN[c] || c) + " (" + c + ")"; }
  function tenNgan(c) { return laBo(c) ? "Bộ GD lớp " + c.slice(2) : c; }

  /* ---------- màn danh sách ---------- */
  function man(host, ctx) {
    host.textContent = "";
    var token = ctx.token, wrap = el("div.ga");
    host.appendChild(wrap); doiChu(ctx.user); TT.luot++;   // #193
    wrap.appendChild(el("div.titlerow", el("h1", "Giáo án")));   // #197: bỏ dòng phụ
    var chonBox = el("div.ga-chon"), than = el("div.ga-than", el("p.loading", "Đang tải…"));
    var tmBox = el("div.ga-tm", { hidden: true });   // #188: hộp "Thư mục Drive" – chỉ admin / thầy phụ trách
    wrap.appendChild(chonBox); wrap.appendChild(tmBox); wrap.appendChild(than);
    var S = { lop: [], boss: false, chon: null, ds: [] };

    function veChon() {
      chonBox.textContent = "";
      if (!S.lop.length && !S.boss) { chonBox.appendChild(el("p.ga-nhac", "Thầy cô chưa có lớp nào.")); return; }
      var hang = el("div.chips.ga-lop", { role: "group", "aria-label": "Lớp của tôi" });
      S.lop.forEach(function (c) {
        var on = S.chon && S.chon.classId === c.id;
        hang.appendChild(el("button.gchip" + (on ? ".on" : ""), { type: "button", "aria-pressed": on ? "true" : "false", on: { click: function () { mo({ classId: c.id }); } } },
          c.name, el("small", c.chang ? c.chang : c.bo ? "Bộ GD" : "chưa ghi chặng")));   // #197
      });
      if (S.lop.length) chonBox.appendChild(el("div.ga-nhan", "Lớp của tôi")), chonBox.appendChild(hang);
      if (S.boss) {
        var h2 = el("div.chips.ga-chang", { role: "group", "aria-label": "Xem theo chặng" });
        CHANG.forEach(function (c) {
          var on = S.chon && S.chon.chang === c && !S.chon.classId && !S.chon.bo;
          h2.appendChild(el("button.gchip" + (on ? ".on" : ""), { type: "button", title: TEN[c], "aria-pressed": on ? "true" : "false", on: { click: function () { mo({ chang: c }); } } }, c));
        });
        chonBox.appendChild(el("div.ga-nhan", "Xem theo chặng")); chonBox.appendChild(h2);
        var h3 = el("div.chips.ga-chang.ga-bolop", { role: "group", "aria-label": "Xem giáo án Bộ GD theo lớp" });   // #197
        ["1", "2", "3", "4", "5"].forEach(function (n) {
          var on = S.chon && S.chon.bo === n && !S.chon.classId;
          h3.appendChild(el("button.gchip" + (on ? ".on" : ""), { type: "button", "aria-pressed": on ? "true" : "false", on: { click: function () { mo({ bo: n }); } } }, "Lớp " + n));
        });
        chonBox.appendChild(el("div.ga-nhan", "Bộ GD")); chonBox.appendChild(h3);
      }
    }
    function mo(chon, im, khiLoi) {   // #216: im = đang hiện danh sách nhớ (không xoá màn) · khiLoi = lần đầu theo lựa chọn nhớ mà lỗi → cách cũ
      var cu = nho(); if (cu && cu.tab && !chon.tab) chon.tab = cu.tab;   // #184: giữ tab đang xem khi đổi lớp
      if (cu && cu.nhom && !chon.nhom) chon.nhom = cu.nhom;              // #197: giữ tab Bộ GD / FA
      S.chon = chon; nho(chon); veChon(); TT.luot++;   // #193: đổi lớp → dừng tải trước
      var k0 = JSON.stringify({ classId: chon.classId, chang: chon.chang, bo: chon.bo });
      if (!im) { var sn = dsDoc(k0); than.textContent = ""; if (sn) ve(sn); else than.appendChild(el("p.loading", "Đang tải danh sách…")); }
      return goi("listGiaoAn", [token, chon]).then(function (r) {
        if (S.chon !== chon) return;
        if (r.boss != null) S.boss = !!r.boss; if (r.lop) S.lop = r.lop; dsGhi(k0, r);
        veChon(); ve(r); if (!S.tm) { S.tm = 1; taiTM(); }
      }, function (e) {
        if (S.chon !== chon) return;
        if (khiLoi) return khiLoi(e);
        than.textContent = ""; than.appendChild(el("div.ga-trong", el("b", loiChu(e)), el("button.gb", { type: "button", on: { click: function () { mo(chon); } } }, "Thử lại")));
      });
    }
    /* #184 (Minh 25/12 07:40): xếp theo LOẠI FILE, không theo tuần – chọn lớp → hàng tab Giáo án · Giáo án tóm tắt · Slide · Phiếu in · Đáp án phiếu
       (+ Đề kiểm tra: chỉ là link sang đề làm trên app, không phát PDF đề). Bấm một tab → ngay danh sách đủ các tuần của chặng, mỗi dòng "Tuần N · tên buổi". */
    function ve(r) {
      than.textContent = ""; S.ds = r.ds || [];   // #193: danh sách để tải trước
      if (r.lop) { S.lop = r.lop; }
      var chung = (r.chung || []).map(function (g) { return dongFile(g); });
      if (r.chuaNap) { than.appendChild(el("div.ga-trong", el("b", "Chưa có giáo án nào."))); return; }   // #188 · #197: bỏ dòng giải thích
      if (r.canhBao === "CHUA_GHI_CHANG") {
        var lp = S.lop.filter(function (c) { return c.id === r.lopChon; })[0];
        var box = el("div.ga-trong.ga-canh", el("b", "Lớp chưa ghi chặng."), S.boss ? null : el("p", "Nhờ thầy phụ trách ghi chặng cho lớp " + (lp ? lp.name : "") + "."));   // #197: gọn
        if (S.boss && lp) box.appendChild(ganChang(lp));
        than.appendChild(box);
        if (chung.length) than.appendChild(el("div.ga-nhom", el("h2", "Dùng chung"), el("ul.ga-ds", chung)));
        return;
      }
      if (!r.chang && !r.bo) { than.appendChild(el("p.ga-nhac", "Chọn lớp ở trên.")); if (chung.length) than.appendChild(el("div.ga-nhom", el("h2", "Dùng chung"), el("ul.ga-ds", chung))); return; }
      var lop2 = S.lop.filter(function (c) { return c.id === r.lopChon; })[0];
      than.appendChild(el("div.ga-dau", el("h2", r.bo ? (lop2 ? lop2.name : "Lớp " + r.bo) : tenChang(r.chang)), lop2 && !r.bo ? el("span", "Lớp " + lop2.name) : null,
        S.boss && lop2 ? el("button.lnk.ga-doi", { type: "button", on: { click: function () { this.replaceWith(ganChang(lop2)); } } }, r.bo ? "Gắn chặng cho lớp" : "Đổi chặng của lớp") : null));
      if (!r.bo) { veBai(than, r.ds || [], r.chang, chung, r); return; }
      /* #197 (D114): lớp Bộ GD → hai tab "Giáo án Bộ GD" · "Giáo án FA" (FA = chặng tương ứng, chọn chặng ngay trong tab) */
      var boDs = r.boDs || [], faChang = r.faChang || BO_FA[r.bo] || [], faDem = r.faDem || {};
      var tongFa = faChang.reduce(function (s, k) { return s + (faDem[k] || 0); }, 0);
      var c1 = nho() || {}, nhom = c1.nhom === "bo" || c1.nhom === "fa" ? c1.nhom : boDs.length ? "bo" : "fa";
      var thanh = el("div.ga-bo", { role: "tablist", "aria-label": "Bộ giáo án" }), noiNhom = el("div.ga-bonoi"), nutN = {};
      [["bo", "Giáo án Bộ GD", boDs.length], ["fa", "Giáo án FA", tongFa]].forEach(function (x) {
        nutN[x[0]] = el("button.ga-botab", { type: "button", role: "tab", "data-nhom": x[0], "aria-selected": "false", on: { click: function () { chonNhom(x[0]); } } }, x[1], el("small", String(x[2])));
        thanh.appendChild(nutN[x[0]]);
      });
      than.appendChild(thanh); than.appendChild(noiNhom);
      function chonNhom(k) {
        nhom = k; var c = nho() || {}; c.nhom = k; nho(c); if (S.chon) S.chon.nhom = k;
        ["bo", "fa"].forEach(function (x) { nutN[x].classList.toggle("on", x === k); nutN[x].setAttribute("aria-selected", x === k ? "true" : "false"); });
        noiNhom.textContent = ""; TT.luot++;
        if (k === "bo") {
          S.ds = boDs;
          if (!boDs.length) noiNhom.appendChild(el("p.ga-nhac.ga-botrong", "Chưa có giáo án Bộ GD cho lớp này"));
          else veBai(noiNhom, boDs, "BO" + r.bo, [], r);
          return;
        }
        S.ds = r.ds || [];
        var goc = S.chon && S.chon.classId ? { classId: S.chon.classId } : { bo: r.bo };
        if (faChang.length > 1) noiNhom.appendChild(el("div.chips.ga-fachang", { role: "group", "aria-label": "Chặng FA" }, faChang.map(function (ch) {
          var on = ch === r.chang;
          return el("button.gchip" + (on ? ".on" : ""), { type: "button", "aria-pressed": on ? "true" : "false", on: { click: function () { if (!on) mo(Object.assign({}, goc, { chang: ch, nhom: "fa" })); } } },
            ch, el("small", TEN[ch]));
        })));
        veBai(noiNhom, r.ds || [], r.chang, chung, r);
      }
      chonNhom(nhom);
    }
    /* #216 (mô phỏng ② Minh duyệt): danh sách theo BÀI của một chặng / một lớp Bộ GD – mỗi dòng = Tuần + tên bài + 5 nút icon + "Tải cả bài".
       Tuần đang dạy (máy chủ: cột currentWeek của lớp; chưa ghi → tuần cô mở gần nhất trên máy này; chưa có → tuần đầu) có nhãn "Đang dạy",
       tự cuộn tới, và cùng TUẦN KẾ được tải trước ngay khi vào màn. */
    function veBai(host2, dsAll, chang, chung, r) {
      var theoTuan = {}, tuans = [];
      dsAll.forEach(function (g) { var t = Number(g.tuan) || 0; if (!theoTuan[t]) { theoTuan[t] = {}; tuans.push(t); } theoTuan[t][g.loai] = g; });
      tuans.sort(function (a, b) { return a - b; });
      if (!tuans.length) { host2.appendChild(el("p.ga-nhac", "Chưa có giáo án.")); if (chung.length) host2.appendChild(el("div.ga-nhom", el("h2", "Dùng chung"), el("ul.ga-ds", chung))); return; }
      var khoaNho = "apptest.giaoan.tuan." + (r.lopChon || chang), tNho = 0; try { tNho = +localStorage.getItem(khoaNho) || 0; } catch (e) {}
      var tDay = Number(r.tuanLop) || 0;
      if (!theoTuan[tDay]) tDay = theoTuan[tNho] ? tNho : tuans[0];
      var ul = el("ul.ga-ds.ga-bais"), dongDay = null;
      tuans.forEach(function (t) {
        var f = theoTuan[t], g0 = f.DayDu || f.TomTat || f.Slide || f.PhieuIn || f.DapAn, ten = (g0 && g0.ten) || "";
        var cac = TAB.map(function (x) { return f[x.k]; }).filter(Boolean);
        var nut = TAB.map(function (x) { return nutLoai(f[x.k], x, t, ten, khoaNho); });
        var zipB = el("button.ga-ic.ga-zip", { type: "button", disabled: cac.length ? null : true, title: "Tải 1 file .zip gồm đủ " + cac.length + " tài liệu của bài (" + kb(cac.reduce(function (s0, g) { return s0 + (g.bytes || 0); }, 0)) + ")",
          "aria-label": "Tải cả bài Tuần " + t + " (.zip)", on: { click: function () { taiCaBai(this, cac, chang, t); } } }, el("b", { "aria-hidden": "true" }, "🗜️"), el("span", "Tải cả bài"));
        var li = el("li.ga-dong.ga-bai" + (t === tDay ? ".ga-day" : ""), { "data-tuan": String(t) },
          el("div.ga-ten", el("span.ga-tuan", "Tuần " + t), el("b", ten), t === tDay ? el("span.ga-daytag", "Đang dạy") : null),
          el("div.ga-ics", nut, zipB));
        if (t === tDay) dongDay = li;
        ul.appendChild(li);
      });
      host2.appendChild(ul);
      if (chung.length) host2.appendChild(el("div.ga-nhom", el("h2", "Dùng chung"), el("ul.ga-ds", chung)));
      danhDauSan(host2);
      if (dongDay && tuans.length > 3) setTimeout(function () { try { var y = dongDay.getBoundingClientRect().top; if (y > window.innerHeight * 0.7) window.scrollBy({ top: y - 140, behavior: "smooth" }); } catch (e) {} }, 60);
      /* (6a) tải trước tuần đang dạy + tuần kế ngay */
      var c0 = S.chon, sau = tuans[tuans.indexOf(tDay) + 1];
      taiTruocTuan(token, dsAll, sau != null ? [tDay, sau] : [tDay], function () { return document.body.contains(wrap) && S.chon === c0; }).then(function (n) { if (n) danhDauSan(host2); });
    }
    var EMO = { DayDu: "📘", TomTat: "📝", Slide: "🖥️", PhieuIn: "📄", DapAn: "✅" }, NGAN = { DayDu: "Giáo án", TomTat: "Tóm tắt", Slide: "Slide", PhieuIn: "Phiếu in", DapAn: "Đáp án" };
    function nutLoai(g, x, t, ten, khoaNho) {
      if (!g) return el("button.ga-ic.trong", { type: "button", disabled: true, title: "Bài này chưa có " + x.ten.toLowerCase() }, el("b", { "aria-hidden": "true" }, EMO[x.k]), el("span", NGAN[x.k]));
      var nhan = (LOAI[g.loai] || x.ten) + " – Tuần " + t + (ten ? " – " + ten : "");
      return el("button.ga-ic", { type: "button", "data-id": g.id, "data-md5": g.md5 || "", title: "Mở " + (LOAI[g.loai] || x.ten).toLowerCase() + " ở tab mới (" + (g.trang ? g.trang + " trang · " : "") + kb(g.bytes) + ")", "aria-label": "Mở " + nhan + " ở tab mới",
        on: { click: function () { try { localStorage.setItem(khoaNho, String(t)); } catch (e) {} moTab(token, g, this); } } }, el("b", { "aria-hidden": "true" }, EMO[x.k]), el("span", NGAN[x.k]));
    }
    /* "Dùng chung" (hướng dẫn chung…): một dòng một file, một nút mở tab mới */
    function dongFile(g) {
      return el("li.ga-dong", { "data-id": g.id, "data-md5": g.md5 || "" }, el("div.ga-ten", el("b", g.ten || LOAI[g.loai])),
        el("div.ga-ics", el("button.ga-ic", { type: "button", "data-id": g.id, "data-md5": g.md5 || "", "aria-label": "Mở " + (g.ten || LOAI[g.loai]) + " ở tab mới", on: { click: function () { moTab(token, g, this); } } },
          el("b", { "aria-hidden": "true" }, "📘"), el("span", "Mở"))));
    }
    /* "Tải cả bài": lấy lần lượt từng file của bài (máy chủ kiểm quyền từng file như khi mở; có trong kho thì lấy kho) → gói .zip ngay trên máy */
    function taiCaBai(b, ds, chang, t) {
      if (b.disabled) return; b.disabled = true; var i = 0, tep = [], chu = b.querySelector("span");
      function buoc() {
        if (i >= ds.length) {
          var ten = (laBo(chang) ? "BoGD-Lop" + chang.slice(2) : "FA-" + chang) + "-Tuan" + (t < 10 ? "0" : "") + t + ".zip";
          luuFile(zip(tep), ten); b.disabled = false; chu.textContent = "Tải cả bài";
          if (window.NhatKy) NhatKy.ghi("tai_ca_bai", { chang: chang, tuan: t, soFile: tep.length });
          return;
        }
        chu.textContent = "Đang tải " + (i + 1) + "/" + ds.length + "…";
        var g = ds[i];
        return tai(token, g).then(function (c) { tep.push({ ten: c.fileName, u8: c.u8 }); i++; return buoc(); });
      }
      Promise.resolve().then(buoc).catch(function (e) { b.disabled = false; chu.textContent = "Tải cả bài"; UIloi("Chưa tải được cả bài", loiChu(e), function () { taiCaBai(b, ds, chang, t); }); });
    }
    /* #188: hộp "Thư mục Drive" (admin / thầy phụ trách, máy chủ 4.19 quetTaiLieu). Máy chủ cũ (UNKNOWN_FN) → không hiện. */
    function veTM(t, moi) {
      tmBox.textContent = ""; tmBox.hidden = false;
      var l = (moi && moi.kq) || t.luot, nut = el("button.gb.primary.ga-tmquet", { type: "button", on: { click: quetTM } }, "Quét lại");
      var dau = el("div.ga-tmdau", el("b", "Thư mục Drive"), el("span.ga-tmtt", !t.bat ? "chưa bật" : l ? "quét " + gioTM(l.luc) + (t.theoGio ? " · tự quét mỗi giờ" : "") : "chưa quét lần nào"), t.bat ? nut : null);
      tmBox.appendChild(dau);
      if (!t.bat || !l) return;   // #197: bỏ dòng giải thích (trạng thái đã ghi ở dòng đầu hộp)
      if (l.canhBao) tmBox.appendChild(el("p.ga-tmcb", { role: "alert" }, l.canhBao));
      var tc = l.theoChang || {}, ks = ["TTH", "1A", "1B", "2A", "2B", "3A", "3B", "4A", "4B", "5A", "5B", "BO1", "BO2", "BO3", "BO4", "BO5", "CHUNG"].filter(function (k) { return tc[k]; });   // #197: + Bộ GD
      tmBox.appendChild(el("p.ga-tmso", el("b", (l.nNhan || 0) + " file đã nhận"), ks.length ? " · " + ks.map(function (k) { return (k === "CHUNG" ? "Chung" : tenNgan(k)) + " " + tc[k]; }).join(" · ") : ""));
      var cc = l.congCu;
      if (cc) tmBox.appendChild(el("p.ga-tmso", el("b", "Công cụ dạy học: "), cc.phienBan ? "bản " + cc.phienBan + (cc.tt === "moi" ? " (vừa cập nhật)" : "") + (cc.tenFile ? " · " + cc.tenFile : "") : "chưa có file", cc.tt === "loi" && cc.lyDo ? el("span.ga-tmloi", " – " + cc.lyDo) : null));
      var ds = l.chua || [];
      if (l.nChua) {
        var d = el("details.ga-tmchua", moi && moi.kq ? { open: true } : {}, el("summary", l.nChua + " file chưa nhận" + (ds.length < l.nChua ? " (hiện " + ds.length + ")" : "")),
          el("ul", ds.map(function (c) { return el("li", el("code", c.d), el("span", c.l)); })));
        tmBox.appendChild(d);
      } else tmBox.appendChild(el("p.ga-tmok", "Không có file nào bị bỏ sót."));
    }
    function gioTM(t) { var d = new Date(t), h = function (n) { return ("0" + n).slice(-2); }; return h(d.getHours()) + ":" + h(d.getMinutes()) + " " + h(d.getDate()) + "/" + h(d.getMonth() + 1); }
    function taiTM() {
      if (!S.boss) return;
      goi("quetTaiLieu", [token, { xem: true }]).then(function (t) { veTM(t); }, function (e) { var c = (e && (e.code || e.error)) || ""; if (c !== "UNKNOWN_FN" && c !== "NOT_ALLOWED") { tmBox.hidden = false; tmBox.textContent = ""; tmBox.appendChild(el("p.ga-tmcb", "Thư mục Drive: " + loiChu(e))); } });
    }
    function quetTM() {
      var b = tmBox.querySelector(".ga-tmquet"); if (!b || b.disabled) return;
      b.disabled = true; b.textContent = "Đang quét…"; b.classList.add("busy");
      var p = window.Store && typeof Store._call === "function" ? Store._call("quetTaiLieu", [token], { tries: 1, timeout: 330000 }) : goi("quetTaiLieu", [token]);
      Promise.resolve(p).then(function (t) {
        veTM(t, t);
        if (t.kq && t.kq.doi) { if (S.chon) mo(S.chon); else goi("listGiaoAn", [token, {}]).then(function (r) { ve(r); }); }
        if (window.UI && UI.toast) UI.toast("Đã quét: " + (t.kq ? t.kq.nNhan : 0) + " file", "ok");
      }, function (e) {
        var c = (e && (e.code || e.error)) || "";
        b.disabled = false; b.textContent = "Quét lại"; b.classList.remove("busy");
        UIbao(c === "TIMEOUT" || c === "NETWORK" ? "Chưa nhận được kết quả – máy chủ có thể vẫn đang quét, lát nữa mở lại trang." : c === "DANG_QUET" ? "Đang có lượt quét khác, chờ vài phút." : (e && e.message) || loiChu(e));
      });
    }
    function ganChang(lp) {
      var s = el("select.ga-sel", { "aria-label": "Chặng của lớp " + lp.name }, el("option", { value: "" }, "– chọn chặng –"),
        CHANG.map(function (c) { var o = el("option", { value: c }, c + " · " + TEN[c]); if (lp.chang === c) o.selected = true; return o; }));
      var b = el("button.gb.primary", { type: "button", on: { click: function () {
        if (!s.value) return; b.disabled = true;
        goi("ganChangLop", [token, lp.id, s.value]).then(function () { lp.chang = s.value; mo({ classId: lp.id }); }, function (e) { b.disabled = false; alert(loiChu(e)); });
      } } }, "Lưu chặng");
      return el("div.ga-gan", s, b);
    }
    function dauTien() { return goi("listGiaoAn", [token, {}]).then(function (r) {
      S.lop = r.lop || []; S.boss = !!r.boss; if (!S.tm) { S.tm = 1; taiTM(); }   // #188
      var c = nho(), ok = c && ((c.classId && S.lop.some(function (x) { return x.id === c.classId; })) || (c.bo && S.boss && BO_FA[c.bo]) || (c.chang && S.boss && CHANG.indexOf(c.chang) >= 0));   // #197: + bo
      if (!ok) c = S.lop.length === 1 || (S.lop.length && !S.boss) ? { classId: (S.lop.filter(function (x) { return x.chang || x.bo; })[0] || S.lop[0]).id } : null;
      if (c) return mo(c);
      veChon(); ve(r);
    }, function (e) { than.textContent = ""; than.appendChild(el("div.ga-trong", el("b", loiChu(e)))); }); }
    /* #216 (6c): đã nhớ lớp / chặng lần trước → MỘT lượt gọi (listGiaoAn theo lựa chọn đó cũng trả danh sách lớp + quyền), hiện ngay danh sách nhớ.
       Chưa nhớ, hoặc lựa chọn nhớ không còn hợp lệ → cách cũ (hỏi danh sách lớp trước). */
    var c0 = nho(), dau = c0 && (c0.classId || c0.chang || c0.bo) ? c0 : null;
    if (dau) {
      var sn0 = dsDoc(JSON.stringify({ classId: dau.classId, chang: dau.chang, bo: dau.bo }));
      if (sn0) { S.lop = sn0.lop || []; S.boss = !!sn0.boss; }
      mo(dau, false, function () { S.chon = null; than.textContent = ""; than.appendChild(el("p.loading", "Đang tải…")); dauTien(); });
    } else dauTien();
  }

  /* ---------- #184: lưu file + gói zip (không nén, tên UTF-8) ---------- */
  function UIbao(s) { if (window.UI && typeof UI.toast === "function") UI.toast(s, "warn"); else alert(s); }
  function luuFile(blob, ten) {
    var u = URL.createObjectURL(blob), a = el("a", { href: u, download: ten });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  var CRC = null;
  function crc32(u) {
    if (!CRC) { CRC = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) x = CRC[(x ^ u[i]) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(tep) {
    var enc = new TextEncoder(), phan = [], cd = [], off = 0, d = new Date();
    var gio = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), ngay = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    tep.forEach(function (f) {
      var ten = enc.encode(f.ten), crc = crc32(f.u8), n = f.u8.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, gio, true); h.setUint16(12, ngay, true); h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, n, true);
      h.setUint16(26, ten.length, true); h.setUint16(28, 0, true);
      phan.push(h.buffer, ten, f.u8);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, gio, true); c.setUint16(14, ngay, true); c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, n, true);
      c.setUint16(28, ten.length, true); c.setUint32(42, off, true);
      cd.push(c.buffer, ten);
      off += 30 + ten.length + n;
    });
    var lcd = cd.reduce(function (s, x) { return s + x.byteLength; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, tep.length, true); e.setUint16(10, tep.length, true); e.setUint32(12, lcd, true); e.setUint32(16, off, true);
    return new Blob(phan.concat(cd, [e.buffer]), { type: "application/zip" });
  }

  function b64u8(s) { var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  /* #193: tai(token, g, nen) – thứ tự: bộ nhớ trang → kho trên máy (md5 khớp danh sách) → máy chủ (rồi ghi vào kho). nen = tải trước ngầm (không giữ trong trang). */
  function tai(token, g, nen) {
    var c = boNho[g.id]; if (c && c.md5 === g.md5) return Promise.resolve(c);
    var p = dangTai[g.id];
    if (!p) {
      p = dangTai[g.id] = Kho.lay(g.id).then(function (k) {
        if (k && k.md5 === g.md5) return k;
        return goi("getGiaoAn", [token, g.id]).then(function (r) {
          if (!r || !r.base64) throw Object.assign(new Error("KHONG_CO"), { code: "KHONG_CO" });
          var u8 = b64u8(r.base64);
          if (u8[0] !== 0x25 || u8[1] !== 0x50) throw Object.assign(new Error("HONG"), { code: "HONG" });
          var m = { md5: g.md5 || r.md5, u8: u8, fileName: r.fileName || g.id + ".pdf" };
          if (Kho.co() || !nen) Kho.ghi(g.id, m).then(function () { danhDau(g.id); }, function () {});   // ghi kho ngầm, không bắt cô chờ
          return m;
        });
      });
      var bo = function () { if (dangTai[g.id] === p) delete dangTai[g.id]; };
      p.then(bo, bo);
    }
    if (!nen) { dangBam++; var xong = function () { dangBam--; }; p.then(xong, xong); }
    return p.then(function (m) {
      if (!nen) { if (Kho.co()) boNho = {}; boNho[g.id] = m; }   // có kho → trong trang chỉ giữ file vừa mở (đỡ tốn bộ nhớ iPad)
      return m;
    });
  }
  /* #216 (mục 8): MỞ TAB MỚI bằng trình xem PDF có sẵn của máy. Tab mở NGAY trong cú bấm (iPad Safari chỉ cho mở tab trong cú bấm) với trang chờ
     "Đang mở…", rồi mới lấy file (bộ nhớ trang → kho trên máy → máy chủ, qua tài khoản giáo viên) → Blob → gán vào tab. Trình duyệt chặn tab
     → bảng báo có nút "Mở" (cú bấm mới). Không có link công khai: Blob chỉ sống trong máy này. */
  function moTab(token, g, nut) {
    var w = null; try { w = window.open("", "_blank"); } catch (e) {}
    var tieuDe = (LOAI[g.loai] || "Giáo án") + (g.chang === "CHUNG" ? "" : " – " + tenNgan(g.chang) + " – Tuần " + g.tuan);
    if (w) try { w.document.open(); w.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + tieuDe.replace(/</g, "&lt;") + '</title></head>' +
      '<body style="margin:0;font:600 17px system-ui,-apple-system,sans-serif;color:#361D46;background:#f6f4fa;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center">' +
      '<div><div style="width:42px;height:42px;margin:0 auto 14px;border:4px solid #e3dfea;border-top-color:#361D46;border-radius:50%;animation:x 1s linear infinite"></div>Đang mở ' + tieuDe.replace(/</g, "&lt;") + '…<style>@keyframes x{to{transform:rotate(360deg)}}</style></div></body></html>'); w.document.close(); } catch (e) {}
    if (nut) nut.classList.add("dang");
    var t0 = Date.now();
    return tai(token, g).then(function (c) {
      if (nut) nut.classList.remove("dang");
      var url = URL.createObjectURL(new Blob([c.u8], { type: "application/pdf" }));
      setTimeout(function () { URL.revokeObjectURL(url); }, 30 * 60e3);
      if (window.NhatKy) NhatKy.ghi("mo_giao_an", { id: g.id, loai: g.loai, chang: g.chang, tuan: g.tuan, ms: Date.now() - t0 });
      if (w && !w.closed) { w.location.href = url; return { tab: true, ms: Date.now() - t0 }; }
      UIbao2({ loai: "ok", tieuDe: "Tài liệu đã sẵn sàng", chu: tieuDe, nut: [{ ten: "Mở", chinh: true, fn: function () { var w2 = window.open(url, "_blank"); if (!w2) location.href = url; } }] });
      return { tab: false, ms: Date.now() - t0 };
    }, function (e) {
      if (nut) nut.classList.remove("dang");
      if (w && !w.closed) try { w.close(); } catch (x) {}
      UIloi("Chưa mở được tài liệu", loiChu(e), function () { moTab(token, g, nut); });
      throw e;
    }).catch(function () {});
  }
  function UIbao2(o) { if (window.UI && UI.bao) UI.bao(o); else alert(o.tieuDe + (o.chu ? "\n" + o.chu : "")); }
  function UIloi(td, chu, lai) { if (window.UI && UI.bao) UI.bao({ loai: "loi", tieuDe: td, chu: chu, nut: lai ? [{ ten: "Làm lại", chinh: true, fn: lai }] : [] }); else alert(td + "\n" + chu); }

  window.GiaoAn = { man: man, moTab: moTab, xoaKho: xoaKho, _CHANG: CHANG, _TAB: TAB, _BO_FA: BO_FA, _zip: zip, _Kho: Kho, _tai: tai, _taiTruoc: taiTruoc, _taiTruocTuan: taiTruocTuan };   // #216: moTab thay xem   // #193: xoaKho – teacher-app gọi khi đăng xuất
})();
