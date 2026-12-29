/* 🎨 #172 B · kind "l4_so_do" – SƠ ĐỒ ĐOẠN THẲNG (khuôn K44, "Claude đề xuất").
   #174 (Minh 24/12 K44 "Vẽ kiểu ccfa hình ảnh ra xem? Vẽ luôn sơ đồ."): VẼ SẴN sơ đồ theo kiểu Công cụ FA (chế độ "Sơ đồ"):
   thanh dày tô màu (xanh lá; phần hơn/kém – hiệu – tô vàng), tên ở bên trái, "?" / số nằm TRONG thanh, ngoặc nhọn bên phải ghi tổng,
   chia phần bằng nhau (tổng – tỉ) bằng vạch dọc trong thanh, trung bình cộng là thanh nét đứt. Không còn kéo nhãn – con nhìn sơ đồ rồi gõ đáp số.
   #175 (Minh 24/12, câu 174-7 = A): thêm chế độ "HÌNH ẢNH" bên cạnh "Sơ đồ" – như Công cụ FA (L4.13 Tổng – hiệu): hai nút "Hình ảnh | Sơ đồ" ở góc trên;
   Hình ảnh vẽ đồ vật thật xếp theo chục (bó que 10, vỉ 10 quả / chai / túi có nhãn "10") + vật lẻ.
     · Tổng – hiệu: mỗi hàng là tên + ô "?" (con tìm); dưới vạch chấm là TẤT CẢ đồ vật (tổng), phần HƠN tô vàng như Công cụ FA – không lộ đáp số.
     · Trung bình cộng: mỗi bạn một hàng đồ vật đúng số đã cho, hàng "Trung bình" để ô "?".
   Chỉ có nút Hình ảnh khi play.hinh có (bộ sinh đặt khi số ≤ 100); bấm nút chỉ đổi cách nhìn, không đổi câu trả lời, không chấm.
   JSON (giữ như #172): type number / multi_number (ô đáp số do lõi vẽ dưới cảnh) + play {kind:"l4_so_do",
     hang:[{ten, dai?|phan?, mau?, net?:"dut"}],  cho:[{kieu:"tong"|"hieu"|"hang"|"cuoi", hang?, nhan}]  (nhan: chữ ghi lên sơ đồ) · nhan[] cũ bỏ qua
     + #175 hinh?: { vat: "que"|"dau"|"gao"|"cam"|"quyt"|"tao"|"xoai"|"bi", dv?: "l"|"kg" } · che_do?: "hinh"|"so_do" (mở ra ở chế độ nào; mặc định "so_do"). */
(function () {
  "use strict";
  var XANH = "#58B592", XANH_D = "#2F7D5E", VANG = "#FCB515", INK = "#361D46";
  var MAU = ["#58B592", "#6FB7E8", "#F4A261", "#B99AE0"];
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function r1(x) { return Math.round(x * 10) / 10; }
  var TOP = 48;   // dải nút "Hình ảnh | Sơ đồ"

  /* ---------- SƠ ĐỒ (như #174) ---------- */
  function caoSoDo(P) { var n = (P.hang || []).length, coHieu = (P.cho || []).some(function (c) { return c.kieu === "hieu"; }); return 14 + (coHieu ? 38 : 0) + n * 58; }
  function veSoDo(P, oy) {
    var H = P.hang || [], C = P.cho || [], X0 = 132, WMAX = 330, BH = 36;
    var coHieu = C.some(function (c) { return c.kieu === "hieu"; }), coTong = C.some(function (c) { return c.kieu === "tong"; });
    var len = H.map(function (h) { return h.phan != null ? h.phan : h.dai; }), max = Math.max.apply(null, len), sc = WMAX / max;
    var Y = function (i) { return oy + 10 + (coHieu ? 38 : 0) + i * 58; };   // mép trên thanh i
    var m = "", nhanO = {}; C.forEach(function (c) { if (c.kieu === "hang" || c.kieu === "cuoi") nhanO[c.kieu + c.hang] = c.nhan; });
    var hieu = null;
    if (coHieu && H.length >= 2) { var dai = len[0] >= len[1] ? 0 : 1, ngan = 1 - dai; hieu = { hang: dai, a: X0 + len[ngan] * sc, b: X0 + len[dai] * sc, nhan: C.filter(function (c) { return c.kieu === "hieu"; })[0].nhan }; }
    H.forEach(function (h, i) {
      var w = len[i] * sc, y = Y(i), n = h.phan || 0, dut = h.net === "dut", mau = h.mau && !coHieu ? (MAU[i % MAU.length]) : XANH;
      m += '<text x="' + (X0 - 14) + '" y="' + (y + BH / 2 + 6) + '" text-anchor="end" font-size="22" font-weight="800" fill="' + INK + '">' + esc(String(h.ten).replace(/:\s*$/, "")) + "</text>";
      var wThan = hieu && hieu.hang === i ? hieu.a - X0 : w;
      if (dut) m += '<rect x="' + X0 + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + BH + '" rx="3" fill="#F3EEF6" stroke="' + INK + '" stroke-width="2.5" stroke-dasharray="8 5"/>';
      else {
        m += '<rect x="' + X0 + '" y="' + y + '" width="' + wThan.toFixed(1) + '" height="' + BH + '" fill="' + mau + '" stroke="' + XANH_D + '" stroke-width="2"/>';
        if (hieu && hieu.hang === i) m += '<rect x="' + hieu.a.toFixed(1) + '" y="' + y + '" width="' + (hieu.b - hieu.a).toFixed(1) + '" height="' + BH + '" fill="' + VANG + '" stroke="#C98A00" stroke-width="2"/>';
      }
      for (var j = 1; j < n; j++) m += '<path d="M' + (X0 + w * j / n).toFixed(1) + " " + y + "V" + (y + BH) + '" stroke="' + XANH_D + '" stroke-width="2.4"/>';
      var t = nhanO["hang" + i];
      if (t != null) m += '<text x="' + (X0 + wThan / 2).toFixed(1) + '" y="' + (y + BH / 2 + 7) + '" text-anchor="middle" font-size="24" font-weight="900" fill="' + INK + '">' + esc(t) + "</text>";
      var tc = nhanO["cuoi" + i];
      if (tc != null) m += '<text x="' + (X0 + w + 12).toFixed(1) + '" y="' + (y + BH / 2 + 8) + '" font-size="24" font-weight="900" fill="' + INK + '">' + esc(tc) + "</text>";
    });
    if (hieu) {
      var yh = Y(hieu.hang) - 6, xm = (hieu.a + hieu.b) / 2;
      m += '<path d="M' + hieu.a.toFixed(1) + " " + yh + "V" + (yh - 8) + "H" + hieu.b.toFixed(1) + "V" + yh + '" fill="none" stroke="' + INK + '" stroke-width="2.4"/>';
      m += '<text x="' + xm.toFixed(1) + '" y="' + (yh - 14) + '" text-anchor="middle" font-size="20" font-weight="800" fill="' + INK + '">' + esc(hieu.nhan) + "</text>";
    }
    if (coTong && H.length >= 2) {   // ngoặc nhọn bên phải hai thanh đầu
      var r = X0 + Math.max(len[0], len[1]) * sc + 12, y0 = Y(0), y1 = Y(1) + BH, ym = (y0 + y1) / 2, k = 12;
      m += '<path d="M' + r + " " + y0 + "Q" + (r + k) + " " + y0 + " " + (r + k) + " " + (y0 + k) + "V" + (ym - k) + "Q" + (r + k) + " " + ym + " " + (r + 2 * k) + " " + ym + "Q" + (r + k) + " " + ym + " " + (r + k) + " " + (ym + k) + "V" + (y1 - k) + "Q" + (r + k) + " " + y1 + " " + r + " " + y1 + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
      m += '<text x="' + (r + 2 * k + 8) + '" y="' + (ym + 8) + '" font-size="26" font-weight="900" fill="' + INK + '">' + esc(C.filter(function (c) { return c.kieu === "tong"; })[0].nhan) + "</text>";
    }
    return m;
  }

  /* ---------- HÌNH ẢNH (#175) ---------- */
  /* một đồ vật tâm (x, y), cỡ ô c */
  function vat(k, x, y, c) {
    var r = r1(c * 0.42), s = ' stroke="' + INK + '" stroke-width="1.6"';
    if (k === "dau") return '<path d="M' + r1(x - r * 0.35) + " " + r1(y - r) + "h" + r1(r * 0.7) + "v" + r1(r * 0.35) + "l" + r1(r * 0.35) + " " + r1(r * 0.3) + "v" + r1(r * 1.35) + "h" + r1(-r * 1.4) + "v" + r1(-r * 1.35) + "l" + r1(r * 0.35) + " " + r1(-r * 0.3) + 'z" fill="#F6C744"' + s + ' stroke-linejoin="round"/>';
    if (k === "gao") return '<path d="M' + r1(x - r * 0.85) + " " + r1(y + r) + "Q" + r1(x - r * 1.1) + " " + r1(y - r * 0.1) + " " + r1(x - r * 0.42) + " " + r1(y - r * 0.55) + "L" + r1(x - r * 0.3) + " " + r1(y - r * 0.95) + "H" + r1(x + r * 0.3) + "L" + r1(x + r * 0.42) + " " + r1(y - r * 0.55) + "Q" + r1(x + r * 1.1) + " " + r1(y - r * 0.1) + " " + r1(x + r * 0.85) + " " + r1(y + r) + 'z" fill="#F3E3C3"' + s + ' stroke-linejoin="round"/><path d="M' + r1(x - r * 0.45) + " " + r1(y - r * 0.55) + "H" + r1(x + r * 0.45) + '" stroke="#B5714E" stroke-width="1.8"/>';   /* túi gạo 1 kg (miệng buộc) */
    if (k === "xoai") return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r1(r * 1.05) + '" ry="' + r1(r * 0.78) + '" fill="#F7C948"' + s + "/>";
    if (k === "bi") return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#8EC9F0"' + s + '/><circle cx="' + r1(x - r * 0.3) + '" cy="' + r1(y - r * 0.3) + '" r="' + r1(r * 0.25) + '" fill="#fff"/>';
    var mau = k === "tao" ? "#E5484D" : k === "quyt" ? "#F7A538" : "#F28C38";
    return '<circle cx="' + x + '" cy="' + r1(y + r * 0.1) + '" r="' + r + '" fill="' + mau + '"' + s + '/><path d="M' + x + " " + r1(y - r * 0.8) + "q" + r1(r * 0.5) + " " + r1(-r * 0.55) + " " + r1(r * 0.95) + " " + r1(-r * 0.25) + "q" + r1(-r * 0.45) + " " + r1(r * 0.5) + " " + r1(-r * 0.95) + " " + r1(r * 0.25) + 'z" fill="#58B592" stroke="' + INK + '" stroke-width="1.2"/>';
  }
  function que(x, y, h) { return '<rect x="' + r1(x - 3.5) + '" y="' + y + '" width="7" height="' + h + '" rx="3.5" fill="' + VANG + '" stroke="' + INK + '" stroke-width="1.6"/>'; }
  /* #203 (Minh 29/12 K44 "vẽ 10 cái rồi đóng khung là người ta hiểu là có 10 cái… không cần những số nhỏ nhỏ nữa, quá loạn"): bỏ huy hiệu "10" */
  function huy(x, y, t) { return ""; }
  function huy175(x, y, t) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + VANG + '" stroke="' + INK + '" stroke-width="2"/><text x="' + x + '" y="' + (y + 4.5) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + INK + '">' + t + "</text>"; }
  /* các "khối" đồ vật của số n: chục (bó / vỉ 10) + lẻ. c: cỡ ô. → [{w, h, ve(x, y)}] */
  function khoi(k, n, c) {
    var out = [], ch = Math.floor(n / 10), le = n % 10, i;
    if (k === "que") {
      var qh = Math.round(c * 2.6);
      for (i = 0; i < ch; i++) out.push({ w: 10 * 8 + 14, h: qh + 10, ve: function (x, y) { var s = ""; for (var j = 0; j < 10; j++) s += que(x + 11 + j * 8, y + 5, qh); return s + '<rect x="' + (x + 4) + '" y="' + r1(y + 5 + qh / 2 - 4) + '" width="86" height="8" rx="3" fill="' + XANH + '" stroke="' + INK + '" stroke-width="1.6"/>' + huy(x + 88, y + 4, "10"); } });
      if (le) out.push({ w: le * 10 + 8, h: qh + 10, ve: function (x, y) { var s = ""; for (var j = 0; j < le; j++) s += que(x + 9 + j * 10, y + 5, qh); return s; } });
      return out;
    }
    var fw = 5 * c + 10, fh = 2 * c + 10;
    function vi(m, nhan) { return { w: fw, h: fh, ve: function (x, y) { var s = '<rect x="' + x + '" y="' + y + '" width="' + fw + '" height="' + fh + '" rx="7" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"' + (nhan ? "" : ' stroke-dasharray="5 4"') + "/>";
      for (var j = 0; j < m; j++) s += vat(k, r1(x + 5 + c / 2 + (j % 5) * c), r1(y + 5 + c / 2 + Math.floor(j / 5) * c), c);
      return s + (nhan ? huy(x + fw - 4, y - 1, "10") : ""); } }; }
    for (i = 0; i < ch; i++) out.push(vi(10, true));
    if (le) out.push(vi(le, false));
    return out;
  }
  /* xếp khối thành dòng trong bề rộng [x0, x1] → {dong:[[{k,x}]], cao} */
  function xep(ks, x0, x1, gap) {
    var dong = [[]], x = x0;
    ks.forEach(function (k) { if (x + k.w > x1 && dong[dong.length - 1].length) { dong.push([]); x = x0; } dong[dong.length - 1].push({ k: k, x: x }); x += k.w + gap; });
    var cao = dong.map(function (d) { return Math.max.apply(null, d.map(function (e) { return e.k.h; })); });
    return { dong: dong, cao: cao };
  }
  function the(x, y, t, w) {   // thẻ tên vàng (như Công cụ FA)
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="34" rx="17" fill="' + VANG + '" stroke="' + INK + '" stroke-width="2.2"/><text x="' + (x + w / 2) + '" y="' + (y + 23) + '" text-anchor="middle" font-size="19" font-weight="800" fill="' + INK + '">' + esc(t) + "</text>";
  }
  function hoi(x, y) { return '<rect x="' + x + '" y="' + y + '" width="46" height="36" rx="7" fill="' + VANG + '" stroke="' + INK + '" stroke-width="2.2" stroke-dasharray="5 4"/><text x="' + (x + 23) + '" y="' + (y + 26) + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + INK + '">?</text>'; }
  var TEN_DV = { dau: ["chai", "l"], gao: ["túi", "kg"] };
  /* loại câu vẽ được: tổng – hiệu (2 hàng có dai + cho tổng & hiệu) · trung bình cộng (hàng cuối nét đứt) */
  function loaiHinh(P) {
    var H = P.hang || [], C = P.cho || [];
    if (!P.hinh || H.some(function (h) { return h.dai == null || h.dai !== Math.round(h.dai) || h.dai < 0; })) return null;
    if (H.length === 2 && C.some(function (c) { return c.kieu === "tong"; }) && C.some(function (c) { return c.kieu === "hieu"; }))   /* hiệu / tổng ghi "?" (dạng ẩn) → không vẽ: hình sẽ lộ */
      return H[0].dai + H[1].dai <= 100 && !C.some(function (c) { return (c.kieu === "hieu" || c.kieu === "tong") && String(c.nhan).trim() === "?"; }) ? "th" : null;
    if (H.length >= 3 && H[H.length - 1].net === "dut") return Math.max.apply(null, H.map(function (h) { return h.dai; })) <= 60 ? "tb" : null;
    return null;
  }
  function wTen(t) { return Math.max(70, Math.round(String(t).length * 11 + 28)); }
  /* dựng Hình ảnh → {m, cao} (oy: mép trên) */
  function hinhAnh(P, oy, WW) {   /* #176: WW = bề rộng cảnh (640; điện thoại dọc 400 → đồ vật to hơn, xếp nhiều dòng) */
    WW = WW || 640;
    var H = P.hang || [], loai = loaiHinh(P), k = P.hinh.vat || "que", m = "", y;
    var tenOf = function (h) { return String(h.ten).replace(/:\s*$/, ""); };
    if (loai === "th") return minhHoaTH(P, oy, WW, k);   /* #209 (Minh 29/12 tối K44-L4-b "hình confusing quá, vẽ minh hoạ thôi") */
    /* trung bình cộng */
    return veTB(P, oy, WW, tbDau(P));
  }
  /* #209 (Minh 29/12 tối K44-L4-a "có thể kéo các nhóm 10 hạt hoặc 1 hạt qua lại nhau – just for explore, có nút refresh"):
     trạng thái mỗi hàng {f: số vỉ 10, l: số hạt lẻ}; vẽ mỗi hàng CAO CỐ ĐỊNH (đủ chỗ FCAP khung) để kéo qua lại không xô cảnh.
     Vỉ 10 (khung liền) kéo sang hàng khác = 10 quả; khung lẻ (nét đứt) kéo = 1 quả; chạm vỉ 10 → tách thành 10 quả lẻ. Không số đếm, không chấm. */
  function tbDau(P) { return (P.hang || []).filter(function (h) { return h.net !== "dut"; }).map(function (h) { return { f: Math.floor(h.dai / 10), l: h.dai % 10 }; }); }
  function soKhung(r) { return r.f + Math.ceil(r.l / 10); }
  function tbHinhHoc(P, WW) {
    var H = P.hang || [], tenOf = function (h) { return String(h.ten).replace(/:\s*$/, ""); }, c2 = 13, wt2 = 0;
    H.forEach(function (h) { if (h.net !== "dut") wt2 = Math.max(wt2, wTen(tenOf(h))); });
    var x0 = 10 + wt2 + 12, fw = 5 * c2 + 10, fh = 2 * c2 + 10, perLine = Math.max(1, Math.floor((WW - 48 - x0 + 8) / (fw + 8)));
    var fmax = Math.max.apply(null, tbDau(P).map(soKhung).concat([1])), FCAP = Math.max(fmax, perLine), lines = Math.ceil(FCAP / perLine);
    return { c2: c2, wt2: wt2, x0: x0, fw: fw, fh: fh, perLine: perLine, FCAP: FCAP, hang: Math.max(lines * (fh + 8), 42), tenOf: tenOf };
  }
  function veTB(P, oy, WW, st) {
    var H = P.hang || [], k = P.hinh.vat || "que", G = tbHinhHoc(P, WW), m = "", y = oy + 6, r = 0, rows = [];
    var wtb = wTen("Trung bình");
    H.forEach(function (h) {
      var tb = h.net === "dut", ten = G.tenOf(h) === "TB" ? "Trung bình" : G.tenOf(h);
      if (tb) { y += 4; m += '<line x1="16" y1="' + (y - 6) + '" x2="' + (WW - 16) + '" y2="' + (y - 6) + '" stroke="#B7AEC2" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>'; m += the(10, y + 4, ten, wtb) + hoi(Math.max(G.x0, 10 + wtb + 12), y + 3); y += 48; return; }
      var s = st[r] || { f: 0, l: 0 }, ks = [], j;
      for (j = 0; j < s.f; j++) ks.push({ t: 10, n: 10 });
      for (var L = s.l; L > 0; L -= 10) ks.push({ t: 1, n: Math.min(10, L) });
      m += the(10, y + (G.hang - 34) / 2 - 2, ten, G.wt2);
      rows.push({ y0: y, y1: y + G.hang + 6 });
      ks.forEach(function (e, idx) {
        var x = G.x0 + (idx % G.perLine) * (G.fw + 8), yy = y + 6 + Math.floor(idx / G.perLine) * (G.fh + 8), q = "";
        q += '<rect x="' + x + '" y="' + yy + '" width="' + G.fw + '" height="' + G.fh + '" rx="7" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2"' + (e.t === 10 ? "" : ' stroke-dasharray="5 4"') + "/>";
        for (var u = 0; u < e.n; u++) q += vat(k, r1(x + 5 + G.c2 / 2 + (u % 5) * G.c2), r1(yy + 5 + G.c2 / 2 + Math.floor(u / 5) * G.c2), G.c2);
        m += '<g class="' + (e.t === 10 ? "tb-vi" : "tb-le") + '" data-r="' + r + '" data-x="' + x + '" data-y="' + yy + '" style="cursor:grab">' + q + "</g>";
      });
      y += G.hang + 6; r++;
    });
    return { m: m, cao: y - oy + 4, rows: rows, G: G };
  }
  /* #209: tổng – hiệu chỉ MINH HOẠ tình huống (không bày hết đồ vật, không tách phần hơn): hai vật chứa (bao gạo / thùng dầu / giỏ), vật thứ nhất cao hơn,
     tên dưới mỗi vật, ngoặc chung "Tất cả: T", phần cao hơn tô vàng nhạt + "nhiều hơn D". Không lộ đáp số (mỗi vật ghi "?"). */
  function minhHoaTH(P, oy, WW, k) {
    var H = P.hang || [], C = P.cho || [], tenOf = function (h) { return String(h.ten).replace(/:\s*$/, ""); };
    var tong = String((C.filter(function (c) { return c.kieu === "tong"; })[0] || {}).nhan || ""), hieu = String((C.filter(function (c) { return c.kieu === "hieu"; })[0] || {}).nhan || "");
    var lon = H[0].dai >= H[1].dai ? 0 : 1, cx = [WW * 0.33, WW * 0.67], w = Math.min(150, WW * 0.28), day = oy + 196, hMax = 150, hMin = Math.max(70, Math.round(hMax * Math.min(H[0].dai, H[1].dai) / Math.max(H[0].dai, H[1].dai)));
    hMin = Math.min(hMin, hMax - 34);   // phần hơn luôn thấy rõ
    var m = "", MAU = k === "dau" ? ["#F6C744", "#F6C744"] : k === "gao" ? ["#F3E3C3", "#F3E3C3"] : ["#F7C948", "#F7C948"];
    function vatChua(x, h, mau) {
      var t = day - h;
      if (k === "dau") return '<rect x="' + r1(x - w / 2) + '" y="' + t + '" width="' + w + '" height="' + h + '" rx="14" fill="' + mau + '" stroke="' + INK + '" stroke-width="3"/><rect x="' + r1(x - w / 2) + '" y="' + r1(t + h * 0.3) + '" width="' + w + '" height="6" fill="#E0A92E"/><rect x="' + r1(x - w / 2) + '" y="' + r1(t + h * 0.68) + '" width="' + w + '" height="6" fill="#E0A92E"/><rect x="' + r1(x - 14) + '" y="' + (t - 12) + '" width="28" height="14" rx="4" fill="#8a6a4a" stroke="' + INK + '" stroke-width="2.5"/>';
      return '<path d="M' + r1(x - w / 2 + 6) + " " + day + "Q" + r1(x - w / 2 - 10) + " " + r1(t + h * 0.45) + " " + r1(x - w * 0.3) + " " + r1(t + 16) + "L" + r1(x - w * 0.22) + " " + t + "H" + r1(x + w * 0.22) + "L" + r1(x + w * 0.3) + " " + r1(t + 16) + "Q" + r1(x + w / 2 + 10) + " " + r1(t + h * 0.45) + " " + r1(x + w / 2 - 6) + " " + day + 'Z" fill="' + mau + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M' + r1(x - w * 0.26) + " " + r1(t + 16) + "H" + r1(x + w * 0.26) + '" stroke="#B5714E" stroke-width="4" stroke-linecap="round"/>';
    }
    var hs = [0, 0]; hs[lon] = hMax; hs[1 - lon] = hMin;
    m += '<line x1="20" y1="' + day + '" x2="' + (WW - 20) + '" y2="' + day + '" stroke="#B7AEC2" stroke-width="3" stroke-linecap="round"/>';
    [0, 1].forEach(function (i) { m += vatChua(cx[i], hs[i], MAU[i]) + '<text x="' + r1(cx[i]) + '" y="' + r1(day - hs[i] / 2 + 12) + '" text-anchor="middle" font-size="34" font-weight="900" fill="' + INK + '">?</text>'; });
    m += '<rect x="' + r1(cx[lon] - w / 2 - 8) + '" y="' + (day - hMax - 6) + '" width="' + r1(w + 16) + '" height="' + (hMax - hMin + 6) + '" rx="8" fill="#FCB515" fill-opacity=".3" stroke="' + VANG + '" stroke-width="3" stroke-dasharray="7 5"/>';   // phần hơn: khung vàng trong suốt đè lên phần cao hơn
    m += '<line x1="' + r1(cx[1 - lon] - w / 2 - 14) + '" y1="' + (day - hMin) + '" x2="' + r1(cx[lon] + w / 2 + 10) + '" y2="' + (day - hMin) + '" stroke="' + INK + '" stroke-width="2" stroke-dasharray="4 5"/>';
    m += '<text x="' + r1(cx[lon]) + '" y="' + (day - hMax - 16) + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + INK + '">nhiều hơn ' + esc(hieu) + "</text>";
    [0, 1].forEach(function (i) { var t = tenOf(H[i]), tw = wTen(t); m += the(r1(cx[i] - tw / 2), day + 10, t, tw); });
    var bx0 = r1(cx[0] - w / 2), bx1 = r1(cx[1] + w / 2), by = day + 56;
    m += '<path d="M' + bx0 + " " + by + "Q" + bx0 + " " + (by + 12) + " " + (bx0 + 10) + " " + (by + 12) + "H" + r1((bx0 + bx1) / 2 - 10) + "Q" + r1((bx0 + bx1) / 2) + " " + (by + 12) + " " + r1((bx0 + bx1) / 2) + " " + (by + 22) + "Q" + r1((bx0 + bx1) / 2) + " " + (by + 12) + " " + r1((bx0 + bx1) / 2 + 10) + " " + (by + 12) + "H" + (bx1 - 10) + "Q" + bx1 + " " + (by + 12) + " " + bx1 + " " + by + '" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
    m += '<text x="' + r1((bx0 + bx1) / 2) + '" y="' + (by + 46) + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + INK + '">Tất cả: ' + esc(tong) + "</text>";
    return { m: m, cao: by + 54 - oy };
  }
  function kichThuoc(q) {
    var P = q.play || {}, hs = caoSoDo(P), loai = loaiHinh(P);
    if (!loai) return { W: 640, H: hs, top: 0, hs: hs, hh: 0, loai: null };
    var hep = typeof innerWidth === "number" && innerWidth < 700 && innerHeight > innerWidth, WW = hep ? 400 : 640, kS = WW / 640;   /* #176 (CON-MO #175 "K44 Hình ảnh nhỏ ở 390"): đt dọc cảnh rộng 400 – sơ đồ thu theo (như cũ) */
    var hh = hinhAnh(P, 0, WW).cao;
    /* #203 (Minh 29/12 K44 "có hình ảnh được rồi, cần gì sơ đồ"): câu vẽ được hình → CHỈ hình ảnh, bỏ nút "Hình ảnh | Sơ đồ" và chế độ sơ đồ */
    return { W: WW, H: hh + 8, top: 0, hs: hs * kS, hh: hh, loai: loai, kS: kS };
  }
  function nut(x, w, t, on) {
    return '<g class="sd-nut" data-che="' + (t === "Hình ảnh" ? "hinh" : "so_do") + '" role="button" aria-pressed="' + on + '" style="cursor:pointer"><rect x="' + x + '" y="6" width="' + w + '" height="34" rx="17" fill="' + (on ? INK : "transparent") + '"/><text x="' + (x + w / 2) + '" y="29" text-anchor="middle" font-size="17" font-weight="800" fill="' + (on ? "#FFFFFF" : INK) + '">' + t + "</text></g>";
  }

  /* #209: K44 trung bình cộng – kéo vỉ 10 / quả lẻ qua lại giữa các hàng (khám phá), nút ↻ về như đầu */
  function keoTB(K, P, z, g) {
    K.style("l4_so_do_209", ".play-l4-so-do.tb209 .play-tools{display:flex;left:auto!important;right:4px}.play-l4-so-do .tb-vi,.play-l4-so-do .tb-le{touch-action:none}.play-l4-so-do .tb-keo{opacity:.35}");
    K.view.classList.add("tb209");
    var st = tbDau(P), bg = '<rect x="0" y="0" width="' + z.W + '" height="' + z.H + '" fill="#FFFFFF" data-bg="1"/>', R = null, ghost = null;
    function hangO(y) { for (var i = 0; i < R.rows.length; i++) if (y >= R.rows[i].y0 - 4 && y < R.rows[i].y1 + 2) return i; return -1; }
    function chuyen(a, b, t) {
      if (a === b || b < 0) return false;
      var A = st[a], B = st[b];
      if (t === 10) { if (A.f < 1) return false; var nb = { f: B.f + 1, l: B.l }; if (soKhung(nb) > R.G.FCAP) return false; A.f--; B.f++; return true; }
      if (A.l < 1) return false; var nb2 = { f: B.f, l: B.l + 1 }; if (soKhung(nb2) > R.G.FCAP) return false; A.l--; B.l++; return true;
    }
    function ve() {
      R = veTB(P, 4, z.W, st); g.innerHTML = bg + R.m; g.setAttribute("data-che", "hinh");
      Array.prototype.forEach.call(g.querySelectorAll(".tb-vi, .tb-le"), function (n) {
        var r = +n.getAttribute("data-r"), t = n.classList.contains("tb-vi") ? 10 : 1, off = null;
        K.drag(n, {
          start: function (p0) { ghost = (t === 10 ? n : n.querySelector("circle, ellipse, path")).cloneNode(true); if (t === 1) { var gg = K.el("g", {}, g); gg.appendChild(ghost); ghost = gg; } else g.appendChild(ghost);
            ghost.setAttribute("pointer-events", "none"); off = p0; if (t === 10) n.classList.add("tb-keo"); },
          move: function (p) { if (ghost) ghost.setAttribute("transform", "translate(" + r1(p.x - off.x) + " " + r1(p.y - off.y) + ")"); },
          drop: function (p) { if (ghost) ghost.remove(); ghost = null; n.classList.remove("tb-keo"); if (chuyen(r, hangO(p.y), t)) { ve(); var o = g.querySelectorAll('[data-r="' + hangO(p.y) + '"]'); if (K.pop && o.length) K.pop(o[o.length - 1]); } },
          cancel: function () { if (ghost) ghost.remove(); ghost = null; n.classList.remove("tb-keo"); },
          tap: function () { if (t === 10 && st[r].f > 0 && Math.ceil((st[r].l + 10) / 10) + st[r].f - 1 <= R.G.FCAP) { st[r].f--; st[r].l += 10; ve(); } }   /* chạm vỉ 10 → tách thành 10 quả lẻ */
        });
      });
    }
    ve();
    return {
      reset: function (init) { if (init) return; st = tbDau(P); ve(); },
      trangThai: function () { return (P.cho || []).map(function (c) { return c.nhan; }).concat(["che:hinh"]); },
      state: function () { return st.map(function (r) { return r.f * 10 + r.l; }); }
    };
  }
  Play.register("l4_so_do", {
    size: function (q) { var z = kichThuoc(q); return { W: z.W, H: z.H }; },
    build: function (K) {
      K.style("l4_so_do_174", ".play-l4-so-do .play-tools{display:none}");   /* sơ đồ vẽ sẵn – không có gì để làm lại */
      var P = K.play, z = kichThuoc(K.q), che = z.loai && P.che_do === "hinh" ? "hinh" : "so_do";
      var g = K.el("g", { "font-family": "Nunito, Arial, sans-serif" }, K.svg);
      function ve() {
        var m = '<rect x="0" y="0" width="' + z.W + '" height="' + z.H + '" fill="#FFFFFF" data-bg="1"/>';
        if (z.loai) {
          che = "hinh"; m += hinhAnh(P, 4, z.W).m;   /* #203: chỉ hình ảnh */
        } else m += veSoDo(P, 0);
        g.innerHTML = m;
        Array.prototype.forEach.call(g.querySelectorAll(".sd-nut"), function (b) {
          b.addEventListener("click", function (e) { e.stopPropagation(); var c = b.getAttribute("data-che"); if (c !== che) { che = c; ve(); } });
        });
        g.setAttribute("data-che", che);
      }
      ve();
      if (z.loai === "tb") return keoTB(K, P, z, g);
      return { trangThai: function () { return (P.cho || []).map(function (c) { return c.nhan; }).concat(["che:" + che]); } };
    }
  });
})();
