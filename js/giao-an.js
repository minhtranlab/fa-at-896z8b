/* App Test – giao-an.js (#182, máy chủ 4.18): màn "Giáo án" của thầy cô – chọn lớp mình dạy → danh sách tuần của chặng lớp đó → mở PDF ngay trong TestHub.
   KHÔNG có giáo án nào trong web: file PDF chỉ đến từ máy chủ (Code.gs getGiaoAn) sau khi đăng nhập; máy chủ kiểm chặng (cô lớp 3A không lấy được file 1A
   dù sửa mã trong trình duyệt). Trình xem: pdf.js (vendor/pdfjs, tải khi mở lần đầu) vẽ từng trang; nút Tải về / In (mở bản gốc). Không lưu PDF trên máy
   (chỉ giữ trong bộ nhớ của trang, đóng trang là hết).
   Dùng: GiaoAn.man(host, {token, user}) – teacher-app.js gọi ở route #/giao-an. */
(function () {
  "use strict";
  var CHANG = ["TTH", "1A", "1B", "2A", "2B", "3A", "3B", "4A", "4B", "5A", "5B"];
  var TEN = { TTH: "Trạm Xuất Phát", "1A": "Mặt Trăng 1", "1B": "Mặt Trăng 2", "2A": "Sao Hỏa 1", "2B": "Sao Hỏa 2", "3A": "Sao Mộc 1", "3B": "Sao Mộc 2",
    "4A": "Sao Thổ 1", "4B": "Sao Thổ 2", "5A": "Sao Hải Vương 1", "5B": "Sao Hải Vương 2", CHUNG: "Mọi chặng" };
  var LOAI = { DayDu: "Giáo án đầy đủ", TomTat: "Giáo án tóm tắt", HuongDanChung: "Hướng dẫn chung" };
  var NHO = "apptest.giaoan.chon";   // lớp / chặng chọn lần trước (không chứa nội dung giáo án)
  var PDFJS = "vendor/pdfjs/";
  var boNho = {};                     // id → {md5, u8} – chỉ trong trang này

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
    return ({ UNKNOWN_FN: "Giáo án chưa bật trên máy chủ (cần Code.gs 4.18).", NOT_ALLOWED: "Giáo án này không thuộc chặng lớp thầy cô dạy.",
      BAD_TOKEN: "Hết phiên đăng nhập – đăng nhập lại nhé.", NO_DRIVE: "Máy chủ chưa đọc được kho giáo án (quyền Google Drive).",
      KHONG_CO: "Giáo án này chưa được nạp lên máy chủ.", NETWORK: "Không kết nối được máy chủ – kiểm tra mạng rồi thử lại.",
      TIMEOUT: "Mạng chậm quá – thử lại nhé." })[c] || ("Có trục trặc nhỏ, thử lại nhé" + (c ? " (" + c + ")" : "") + ".");
  }
  function nho(v) { try { if (v) localStorage.setItem(NHO, JSON.stringify(v)); return JSON.parse(localStorage.getItem(NHO) || "null"); } catch (e) { return null; } }
  function kb(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1000)) + " KB"; }
  function tenChang(c) { return c ? (TEN[c] || c) + " (" + c + ")" : ""; }

  /* ---------- màn danh sách ---------- */
  function man(host, ctx) {
    host.textContent = "";
    var token = ctx.token, wrap = el("div.ga");
    host.appendChild(wrap);
    wrap.appendChild(el("div.titlerow", el("h1", "Giáo án"), el("span.ga-sub", "Giáo án GA11 bản giáo viên · chỉ chặng của lớp thầy cô dạy")));
    var chonBox = el("div.ga-chon"), than = el("div.ga-than", el("p.loading", "Đang tải…"));
    wrap.appendChild(chonBox); wrap.appendChild(than);
    var S = { lop: [], boss: false, chon: null };

    function veChon() {
      chonBox.textContent = "";
      if (!S.lop.length && !S.boss) { chonBox.appendChild(el("p.ga-nhac", "Thầy cô chưa có lớp nào – nhờ thầy phụ trách thêm lớp.")); return; }
      var hang = el("div.chips.ga-lop", { role: "group", "aria-label": "Lớp của tôi" });
      S.lop.forEach(function (c) {
        var on = S.chon && S.chon.classId === c.id;
        hang.appendChild(el("button.gchip" + (on ? ".on" : ""), { type: "button", "aria-pressed": on ? "true" : "false", on: { click: function () { mo({ classId: c.id }); } } },
          c.name, el("small", c.chang ? c.chang : "chưa ghi chặng")));
      });
      if (S.lop.length) chonBox.appendChild(el("div.ga-nhan", "Lớp của tôi")), chonBox.appendChild(hang);
      if (S.boss) {
        var h2 = el("div.chips.ga-chang", { role: "group", "aria-label": "Xem theo chặng" });
        CHANG.forEach(function (c) {
          var on = S.chon && S.chon.chang === c && !S.chon.classId;
          h2.appendChild(el("button.gchip" + (on ? ".on" : ""), { type: "button", title: TEN[c], "aria-pressed": on ? "true" : "false", on: { click: function () { mo({ chang: c }); } } }, c));
        });
        chonBox.appendChild(el("div.ga-nhan", "Xem theo chặng (thầy phụ trách / admin)")); chonBox.appendChild(h2);
      }
    }
    function mo(chon) {
      S.chon = chon; nho(chon); veChon();
      than.textContent = ""; than.appendChild(el("p.loading", "Đang tải danh sách…"));
      return goi("listGiaoAn", [token, chon]).then(function (r) { if (S.chon !== chon) return; ve(r); }, function (e) {
        if (S.chon !== chon) return;
        than.textContent = ""; than.appendChild(el("div.ga-trong", el("b", loiChu(e)), el("button.gb", { type: "button", on: { click: function () { mo(chon); } } }, "Thử lại")));
      });
    }
    function ve(r) {
      than.textContent = "";
      if (r.lop) { S.lop = r.lop; }
      var chung = (r.chung || []).map(function (g) { return dong(g, [g]); });
      if (r.chuaNap) { than.appendChild(el("div.ga-trong", el("b", "Giáo án chưa được nạp lên máy chủ."), el("p", "Quản trị nạp bằng trang NAP-GIAO-AN trên máy của Minh."))); return; }
      if (r.canhBao === "CHUA_GHI_CHANG") {
        var lp = S.lop.filter(function (c) { return c.id === r.lopChon; })[0];
        var box = el("div.ga-trong.ga-canh", el("b", "Lớp chưa ghi chặng."),
          el("p", S.boss ? "Chọn chặng cho lớp " + (lp ? lp.name : "") + " (TTH, 1A…5B) – cô dạy lớp này sẽ thấy giáo án của chặng đó." : "Nhờ thầy phụ trách ghi chặng cho lớp " + (lp ? lp.name : "") + " (TTH, 1A…5B) để xem giáo án."));
        if (S.boss && lp) box.appendChild(ganChang(lp));
        than.appendChild(box);
        if (chung.length) than.appendChild(el("div.ga-nhom", el("h2", "Dùng chung"), el("ul.ga-ds", chung)));
        return;
      }
      if (!r.chang) { than.appendChild(el("p.ga-nhac", S.boss ? "Chọn một lớp hoặc một chặng ở trên." : "Chọn lớp ở trên để xem giáo án.")); if (chung.length) than.appendChild(el("div.ga-nhom", el("h2", "Dùng chung"), el("ul.ga-ds", chung))); return; }
      var lop2 = S.lop.filter(function (c) { return c.id === r.lopChon; })[0];
      than.appendChild(el("div.ga-dau", el("h2", tenChang(r.chang)), lop2 ? el("span", "Lớp " + lop2.name) : null,
        S.boss && lop2 ? el("button.lnk.ga-doi", { type: "button", on: { click: function () { this.replaceWith(ganChang(lop2)); } } }, "Đổi chặng của lớp") : null));
      var tuan = {}; (r.ds || []).forEach(function (g) { (tuan[g.tuan] = tuan[g.tuan] || []).push(g); });
      var ks = Object.keys(tuan).map(Number).sort(function (a, b) { return a - b; });
      if (!ks.length) than.appendChild(el("p.ga-nhac", "Chặng này chưa có giáo án trên máy chủ."));
      var ul = el("ul.ga-ds");
      ks.forEach(function (t) { ul.appendChild(dong(tuan[t][0], tuan[t])); });
      than.appendChild(ul);
      if (chung.length) than.appendChild(el("div.ga-nhom", el("h2", "Dùng chung"), el("ul.ga-ds", chung)));
    }
    function dong(g0, ds) {
      var nhan = g0.chang === "CHUNG" ? "" : "Tuần " + g0.tuan;
      return el("li.ga-dong", el("div.ga-ten", nhan ? el("span.ga-tuan", nhan) : null, el("b", g0.ten || LOAI[g0.loai])),
        el("div.ga-nut", ds.map(function (g) {
          return el("button.gb" + (g.loai === "DayDu" || g.loai === "HuongDanChung" ? ".primary" : ""), { type: "button", "data-id": g.id,
            "aria-label": (LOAI[g.loai] || g.loai) + " – " + (nhan ? nhan + " – " : "") + (g.ten || ""), on: { click: function () { xem(token, g); } } },
            g.loai === "TomTat" ? "Tóm tắt" : g.loai === "DayDu" ? "Đầy đủ" : "Mở", el("small", (g.trang ? g.trang + " tr · " : "") + kb(g.bytes)));
        })));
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
    goi("listGiaoAn", [token, {}]).then(function (r) {
      S.lop = r.lop || []; S.boss = !!r.boss;
      var c = nho(), ok = c && ((c.classId && S.lop.some(function (x) { return x.id === c.classId; })) || (c.chang && S.boss && CHANG.indexOf(c.chang) >= 0));
      if (!ok) c = S.lop.length === 1 || (S.lop.length && !S.boss) ? { classId: (S.lop.filter(function (x) { return x.chang; })[0] || S.lop[0]).id } : null;
      if (c) return mo(c);
      veChon(); ve(r);
    }, function (e) { than.textContent = ""; than.appendChild(el("div.ga-trong", el("b", loiChu(e)))); });
  }

  /* ---------- trình xem PDF trong trang ---------- */
  var napPdfjs = null;
  function pdfjs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (napPdfjs) return napPdfjs;
    napPdfjs = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = PDFJS + "pdf.min.js";
      s.onload = function () { if (!window.pdfjsLib) return no(new Error("pdfjs")); pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js"; ok(pdfjsLib); };
      s.onerror = function () { napPdfjs = null; no(new Error("pdfjs")); };
      document.head.appendChild(s);
    });
    return napPdfjs;
  }
  function b64u8(s) { var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  function tai(token, g) {
    var c = boNho[g.id]; if (c && c.md5 === g.md5) return Promise.resolve(c);
    return goi("getGiaoAn", [token, g.id]).then(function (r) {
      if (!r || !r.base64) throw Object.assign(new Error("KHONG_CO"), { code: "KHONG_CO" });
      var u8 = b64u8(r.base64);
      if (u8[0] !== 0x25 || u8[1] !== 0x50) throw Object.assign(new Error("HONG"), { code: "HONG" });
      return (boNho[g.id] = { md5: r.md5, u8: u8, fileName: r.fileName || g.id + ".pdf" });
    });
  }
  function xem(token, g) {
    var cu = document.querySelector(".gaxem"); if (cu) cu.remove();
    var tieuDe = (g.chang === "CHUNG" ? "" : g.chang + " · Tuần " + g.tuan + " · ") + (LOAI[g.loai] || g.loai);
    var thanX = el("div.gaxem-than", { tabindex: "0" }, el("div.gaxem-cho", el("b", "Đang mở " + (LOAI[g.loai] || "giáo án").toLowerCase() + "…"), el("span", kb(g.bytes) + (g.trang ? " · " + g.trang + " trang" : ""))));
    var zoom = 1, url = null, doc = null, trang = [], obs = null, dong = false;
    var nNho = el("button.gb.sm", { type: "button", "aria-label": "Thu nhỏ", disabled: true, on: { click: function () { doiZoom(zoom / 1.25); } } }, "−");
    var nTo = el("button.gb.sm", { type: "button", "aria-label": "Phóng to", disabled: true, on: { click: function () { doiZoom(zoom * 1.25); } } }, "+");
    var nTai = el("button.gb.sm", { type: "button", disabled: true, on: { click: function () { var c = boNho[g.id]; if (!c) return; var a = el("a", { href: blobUrl(), download: c.fileName }); document.body.appendChild(a); a.click(); a.remove(); } } }, "Tải về");
    var nIn = el("button.gb.sm", { type: "button", disabled: true, title: "Mở bản PDF gốc ở thẻ mới để in", on: { click: function () { var w = window.open(blobUrl(), "_blank"); if (!w) location.href = blobUrl(); } } }, "In");
    var bar = el("div.gaxem-bar", el("button.gb.sm.gaxem-dong", { type: "button", on: { click: dongX } }, "‹ Đóng"),
      el("div.gaxem-td", el("b", tieuDe), el("span", g.ten || "")), el("div.gaxem-nut", nNho, nTo, nTai, nIn));
    var khung = el("div.gaxem", { role: "dialog", "aria-modal": "true", "aria-label": tieuDe }, bar, thanX);
    document.body.appendChild(khung); document.body.classList.add("ga-mo");
    var daDay = false; try { history.pushState({ gaxem: 1 }, ""); daDay = true; } catch (e) {}
    function onPop() { if (!dong) dongX(true); }
    window.addEventListener("popstate", onPop);
    function onKey(e) { if (e.key === "Escape") dongX(); }
    document.addEventListener("keydown", onKey);
    function blobUrl() { if (!url) url = URL.createObjectURL(new Blob([boNho[g.id].u8], { type: "application/pdf" })); return url; }
    function dongX(tuPop) {
      if (dong) return; dong = true;
      window.removeEventListener("popstate", onPop); document.removeEventListener("keydown", onKey);
      if (obs) obs.disconnect(); if (doc) try { doc.destroy(); } catch (e) {}
      if (url) setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      khung.remove(); document.body.classList.remove("ga-mo");
      if (daDay && tuPop !== true) try { history.back(); } catch (e) {}
    }
    function bao(chu, thuLai) {
      thanX.textContent = "";
      thanX.appendChild(el("div.gaxem-cho", el("b", chu), thuLai ? el("button.gb", { type: "button", on: { click: thuLai } }, "Thử lại") : null));
    }
    function chay() {
      tai(token, g).then(function (c) {
        if (dong) return;
        nTai.disabled = nIn.disabled = false;
        return pdfjs().then(function (lib) {
          return lib.getDocument({ data: c.u8.slice(0), isEvalSupported: false }).promise.then(function (d) { if (dong) { d.destroy(); return; } doc = d; dung(); });
        }, function () {   // không nạp được pdf.js → hiện bằng trình xem của trình duyệt
          thanX.textContent = ""; thanX.appendChild(el("iframe.gaxem-if", { src: blobUrl(), title: tieuDe }));
        });
      }).catch(function (e) { if (!dong) bao(loiChu(e), chay); });
    }
    function rongKhung() { return Math.max(200, thanX.clientWidth - 24); }
    function dung() {
      thanX.textContent = ""; trang = [];
      nNho.disabled = nTo.disabled = false;
      obs = "IntersectionObserver" in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) ve(+e.target.getAttribute("data-p")); }); }, { root: thanX, rootMargin: "600px 0px" }) : null;
      var p0 = doc.getPage(1);
      p0.then(function (p) {
        var vp = p.getViewport({ scale: 1 }), tl = vp.height / vp.width;
        for (var i = 1; i <= doc.numPages; i++) {
          var o = el("div.gaxem-tr", { "data-p": i, "aria-label": "Trang " + i + "/" + doc.numPages });
          o.style.setProperty("--tl", tl);
          trang.push({ o: o, ve: 0 }); thanX.appendChild(o); if (obs) obs.observe(o);
        }
        doiCo(); if (!obs) for (var k = 1; k <= Math.min(doc.numPages, 3); k++) ve(k);
        else ve(1);
      });
    }
    function doiCo() { var w = Math.round(rongKhung() * zoom); trang.forEach(function (t) { t.o.style.width = w + "px"; }); }
    function doiZoom(z) {
      z = Math.max(0.5, Math.min(3, z)); if (Math.abs(z - zoom) < 0.01) return;
      var tl = thanX.scrollTop / Math.max(1, thanX.scrollHeight);
      zoom = z; doiCo(); thanX.scrollTop = tl * thanX.scrollHeight;
      veHien();
    }
    function veHien() {
      var k = thanX.getBoundingClientRect();
      trang.forEach(function (t, i) { t.ve = 0; var r = t.o.getBoundingClientRect(); if (r.bottom > k.top - 600 && r.top < k.bottom + 600) ve(i + 1); });
    }
    var hang = Promise.resolve();   // vẽ lần lượt từng trang (trang 1 trước; iPad đỡ tốn bộ nhớ)
    function ve(n) {
      var t = trang[n - 1]; if (!t || t.ve === zoom || dong) return; t.ve = zoom;
      hang = hang.then(function () { return veThat(n, t); });
    }
    function veThat(n, t) {
      if (dong || t.ve !== zoom) return null;
      return doc.getPage(n).then(function (p) {
        if (dong || t.ve !== zoom) return;
        var w = Math.round(rongKhung() * zoom), vp1 = p.getViewport({ scale: 1 }), dpr = Math.min(2, window.devicePixelRatio || 1);
        var sc = w / vp1.width, vp = p.getViewport({ scale: sc * dpr });
        var cv = document.createElement("canvas"); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
        cv.style.width = "100%"; cv.style.height = "100%";
        return p.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise.then(function () {
          if (dong || t.ve !== zoom) return; t.o.textContent = ""; t.o.appendChild(cv); t.o.classList.add("xong");
          return p.getAnnotations().then(function (as) {   // link trong giáo án (Matific, Công cụ FA…) bấm được như bản gốc
            if (dong || t.ve !== zoom) return;
            var vc = p.getViewport({ scale: sc });
            as.forEach(function (a) {
              if (a.subtype !== "Link" || !a.url || !/^https?:\/\//i.test(a.url)) return;
              var r = vc.convertToViewportRectangle(a.rect), x = Math.min(r[0], r[2]), y = Math.min(r[1], r[3]);
              var l = el("a.gaxem-link", { href: a.url, target: "_blank", rel: "noopener noreferrer", title: a.url });
              l.style.left = (100 * x / w) + "%"; l.style.top = (100 * y / (vc.height)) + "%";
              l.style.width = (100 * Math.abs(r[2] - r[0]) / w) + "%"; l.style.height = (100 * Math.abs(r[3] - r[1]) / vc.height) + "%";
              t.o.appendChild(l);
            });
          }).catch(function () {});
        });
      }).catch(function () { t.ve = 0; });
    }
    var hen = null;
    window.addEventListener("resize", function () { if (dong || !doc) return; clearTimeout(hen); hen = setTimeout(function () { doiCo(); veHien(); }, 200); });
    chay();
    setTimeout(function () { try { thanX.focus(); } catch (e) {} }, 0);
  }

  window.GiaoAn = { man: man, xem: xem, _CHANG: CHANG };
})();
