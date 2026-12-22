/* App Test – cong-cu.js (#160): mở Công cụ dạy học (Công cụ FA) ngay trong trang cong-cu.html, chỉ cho thầy cô / admin đã đăng nhập.
   1. Không có phiên → trang đăng nhập (?ve=cong-cu.html?lop=…) → quay về đúng link. Học sinh → báo, không tải gì.
   2. LUÔN hỏi máy chủ trước (congCu) – máy chủ xác nhận phiên + cho biết bản đang dùng. Bản đệm trên máy trùng sha256 thì dùng, không thì tải lại.
   3. Ghép khúc → soát sha256 → giải nén → document.write thay cả trang: địa chỉ (và ?lop=&bai=&dang=&vd=&bang=) giữ nguyên, trang là cửa sổ gốc
      (không iframe) nên Trình chiếu, Phóng to, Bút của công cụ chạy như bản gốc. HTML công cụ không bị sửa chữ nào; nút "Lớp của tôi" gắn thêm sau.
   Quyền kiểm ở MÁY CHỦ (Code.gs congCu): sửa file này trong trình duyệt cũng không lấy được gì nếu không có phiên thầy cô. */
(function () {
  "use strict";
  var LOGIN = APP_CONFIG.loginUrl || "student.html", GV = APP_CONFIG.teacherUrl || "teacher.html", LKEY = "apptest.login.v4";
  var o = document.getElementById("o"), vach = document.getElementById("vach");
  var CHIEU = /(^|[#&])fa-present=\d+/.test(location.hash);   // cửa sổ Trình chiếu dự phòng của công cụ mở lại chính địa chỉ này

  function bao(tieuDe, chu, nut) {
    o.textContent = "";
    var h = document.createElement("h1"); h.textContent = tieuDe; o.appendChild(h);
    if (chu) { var p = document.createElement("p"); p.textContent = chu; o.appendChild(p); }
    nut.forEach(function (n, i) {
      var b = document.createElement(n[1] ? "a" : "button"); b.textContent = n[0]; if (!i) b.className = "chinh";
      if (n[1]) b.href = n[1]; else { b.type = "button"; b.onclick = function () { location.reload(); }; }
      o.appendChild(b);
    });
  }
  function phien() { try { return Store.savedLogin ? Store.savedLogin() : null; } catch (e) { return null; } }
  function dangNhap() { location.replace(LOGIN + "?ve=" + encodeURIComponent("cong-cu.html" + location.search)); }
  function hocSinh() { bao("Trang này dành cho thầy cô", "", [["Về trang của bạn", LOGIN]]); }
  function tien(x) { if (vach) vach.style.width = Math.round(4 + x * 96) + "%"; }

  /* ---------- ghép, soát, giải nén ---------- */
  function b64Bytes(s) { var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  function sha256(u) {   // không có crypto.subtle (trang không https) → bỏ qua, còn kích thước + bước giải nén
    if (!(window.crypto && crypto.subtle)) return Promise.resolve(null);
    return crypto.subtle.digest("SHA-256", u).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); });
  }
  function giaiNen(gz, co) {
    var moi = typeof DecompressionStream === "function" && typeof Blob.prototype.stream === "function";
    var p = moi ? new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(function (b) { return new Uint8Array(b); }).catch(function () { return inflate(gz, co); })
      : Promise.resolve().then(function () { return inflate(gz, co); });   // iPad cũ (Safari < 16.4)
    return p.then(function (u) { if (u.length !== co) throw loi("HONG"); return new TextDecoder("utf-8").decode(u); });
  }
  function loi(code) { var e = new Error(code); e.code = code; return e; }
  /* Giải nén gzip (RFC 1951/1952) bằng JS thuần – co = số byte sau giải nén */
  function inflate(d, co) {
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    var CO = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    if (d[0] !== 31 || d[1] !== 139 || d[2] !== 8) throw loi("HONG");
    var i = 10, f = d[3], out = new Uint8Array(co), n = 0, bb = 0, bn = 0;
    if (f & 4) i += 2 + d[i] + (d[i + 1] << 8);
    if (f & 8) { while (d[i++]) {} }
    if (f & 16) { while (d[i++]) {} }
    if (f & 2) i += 2;
    function bits(k) { while (bn < k) { if (i >= d.length) throw loi("HONG"); bb |= d[i++] << bn; bn += 8; } var v = bb & ((1 << k) - 1); bb >>>= k; bn -= k; return v; }
    function cay(len) { var c = new Uint16Array(16), off = new Uint16Array(16), s = new Uint16Array(len.length), k; for (k = 0; k < len.length; k++) c[len[k]]++; c[0] = 0; for (k = 1; k < 16; k++) off[k] = off[k - 1] + c[k - 1]; for (k = 0; k < len.length; k++) if (len[k]) s[off[len[k]]++] = k; return { c: c, s: s }; }
    function ma(t) { var code = 0, first = 0, idx = 0; for (var l = 1; l < 16; l++) { code |= bits(1); var c = t.c[l]; if (code - first < c) return t.s[idx + code - first]; idx += c; first = (first + c) << 1; code <<= 1; } throw loi("HONG"); }
    var cuoi, k;
    do {
      cuoi = bits(1); var kieu = bits(2), L, D;
      if (kieu === 0) { bb = 0; bn = 0; var m = d[i] | (d[i + 1] << 8); i += 4; if (n + m > co) throw loi("HONG"); out.set(d.subarray(i, i + m), n); n += m; i += m; continue; }
      if (kieu === 3) throw loi("HONG");
      if (kieu === 1) { var a = []; for (k = 0; k < 288; k++) a.push(k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8); L = cay(a); a = []; for (k = 0; k < 30; k++) a.push(5); D = cay(a); }
      else {
        var hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = []; for (k = 0; k < 19; k++) cl.push(0);
        for (k = 0; k < hc; k++) cl[CO[k]] = bits(3);
        var C = cay(cl), z = [];
        while (z.length < hl + hd) { var s = ma(C), v = 0, r; if (s < 16) { z.push(s); continue; } if (s === 16) { v = z[z.length - 1]; r = 3 + bits(2); } else r = s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) z.push(v); }
        L = cay(z.slice(0, hl)); D = cay(z.slice(hl, hl + hd));
      }
      for (;;) {
        var y = ma(L);
        if (y < 256) { if (n >= co) throw loi("HONG"); out[n++] = y; continue; }
        if (y === 256) break;
        var len = LB[y - 257] + bits(LX[y - 257]), g = ma(D), xa = DB[g] + bits(DX[g]);
        if (xa > n || n + len > co) throw loi("HONG");
        while (len--) { out[n] = out[n - xa]; n++; }
      }
    } while (!cuoi);
    return n === co ? out : out.subarray(0, n);
  }

  /* ---------- tải ---------- */
  function taiMoi(token, tin) {
    var ds = [], tiep = 0, xong = 0;
    function mot() {
      if (tiep >= tin.nKhuc) return Promise.resolve();
      var i = tiep++;
      return Store.congCu(token, { khuc: i, sha256Gz: tin.sha256Gz }).then(function (r) { ds[i] = b64Bytes(r.b64); tien(++xong / tin.nKhuc * .92); return mot(); });
    }
    return Promise.all([mot(), mot(), mot()]).then(function () {   // 3 khúc một lúc
      var n = 0, k = 0; ds.forEach(function (u) { n += u.length; });
      var gz = new Uint8Array(n); ds.forEach(function (u) { gz.set(u, k); k += u.length; });
      return soat(gz, tin).then(function (ok) { if (!ok) throw loi("HONG"); return Store.demCongCu.ghi({ sha256Gz: tin.sha256Gz, phienBan: tin.phienBan, gz: gz.buffer }).then(function () { return gz; }); });
    });
  }
  function soat(gz, tin) { if (gz.length !== tin.bytesGz) return Promise.resolve(false); return sha256(gz).then(function (h) { return h === null || h === tin.sha256Gz; }); }
  function lay(token, lan) {
    return Store.congCu(token).then(function (tin) {
      return Store.demCongCu.doc().then(function (d) {
        var cu = d && d.sha256Gz === tin.sha256Gz && d.gz ? new Uint8Array(d.gz) : null;
        return cu ? soat(cu, tin).then(function (ok) { return ok ? cu : null; }) : null;
      }).then(function (gz) { return gz || taiMoi(token, tin); }).then(function (gz) { tien(.95); return giaiNen(gz, tin.bytes); });
    }).catch(function (e) { if ((e.code === "CONG_CU_DOI_BAN" || e.code === "HONG") && !lan) return Store.demCongCu.xoa().then(function () { return lay(token, 1); }); throw e; });
  }

  /* ---------- thay trang ---------- */
  function mo(html) {
    if (!phien()) return dangNhap();   // vừa đăng xuất ở tab khác trong lúc tải
    document.open(); document.write(html); document.close();
    if (CHIEU) return;
    canhPhien(); gan(0);
  }
  /* Đăng xuất ở tab khác, hoặc bấm Back về trang này sau khi đăng xuất → rời công cụ */
  function canhPhien() {
    window.addEventListener("storage", function (e) { if ((e.key === LKEY || e.key === null) && !phien()) dangNhap(); });
    window.addEventListener("pageshow", function (e) { if (e.persisted && !phien()) dangNhap(); });
  }
  /* Nút "Lớp của tôi": góc trên, cuộn theo trang (không đè lên công cụ). class "pres-ui" = công cụ coi là nút giao diện của riêng nó
     → không ghi vào nhật ký Trình chiếu, không làm lệch đường dẫn phần tử giữa hai cửa sổ. Phóng to thì ẩn. */
  function gan(n) {
    if (!document.body || !document.querySelector("#tabs button")) { if (n < 600) setTimeout(function () { gan(n + 1); }, 50); if (n < 600 || !document.body) return; }
    if (document.getElementById("th-ve-lop")) return;
    var st = document.createElement("style"); st.className = "pres-ui";
    st.textContent = "#th-ve-lop{position:absolute;z-index:5;top:max(12px,env(safe-area-inset-top));right:14px;display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 14px 0 8px;border-radius:999px;background:var(--card,#fff);border:1.5px solid var(--line,#D3E3DB);color:var(--ink,#361D46);font:800 14px Nunito,system-ui,sans-serif;text-decoration:none;white-space:nowrap}" +
      "#th-ve-lop svg{width:18px;height:18px}#th-ve-lop:focus-visible{outline:3px solid var(--ring,#361D46);outline-offset:2px}@media(min-width:1080px){#th-ve-lop{right:auto;left:16px}}body.rec #th-ve-lop{display:none}@media print{#th-ve-lop{display:none}}";
    var a = document.createElement("a"); a.id = "th-ve-lop"; a.className = "pres-ui"; a.href = GV; a.title = "Về Lớp của tôi";
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Lớp của tôi';
    document.body.appendChild(st); document.body.appendChild(a);
  }

  /* ---------- chạy ---------- */
  var ve = ["Lớp của tôi", GV], p = phien();
  if (!window.Store) return bao("Chưa mở được", "", [["Thử lại"], ve]);
  if (!p) return dangNhap();
  if (p.home === "student") return hocSinh();
  if (typeof Store.congCu !== "function") return bao("Công cụ dạy học chưa bật", "", [ve]);
  lay(p.token).then(mo).catch(function (e) {
    var c = e && e.code;
    if (c === "BAD_TOKEN") { try { Store.forgetLogin(); } catch (x) {} return dangNhap(); }
    if (c === "NOT_ALLOWED") return hocSinh();
    if (c === "UNKNOWN_FN") return bao("Công cụ dạy học chưa bật", "", [ve]);
    if (c === "CONG_CU_TRONG" || c === "NO_DRIVE") return bao("Công cụ dạy học chưa sẵn sàng", "Báo admin nạp công cụ giúp nhé.", [ve, ["Thử lại"]]);
    bao("Chưa tải được công cụ", "Kiểm tra mạng rồi thử lại.", [["Thử lại"], ve]);
  });
})();
