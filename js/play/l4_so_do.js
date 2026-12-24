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
  function huy(x, y, t) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + VANG + '" stroke="' + INK + '" stroke-width="2"/><text x="' + x + '" y="' + (y + 4.5) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + INK + '">' + t + "</text>"; }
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
    if (loai === "th") {   /* tổng – hiệu: dòng chữ "Tất cả: T" + chú thích "▢ = 1 l"; dưới là TẤT CẢ đồ vật theo chục, phần hơn trong khung vàng (như Công cụ FA) */
      var lon = Math.max(H[0].dai, H[1].dai), be = Math.min(H[0].dai, H[1].dai), T = lon + be, D = lon - be, c = 17, dv = TEN_DV[k], du = dv ? " " + dv[1] : "";
      y = oy + 4;
      m += '<text x="20" y="' + (y + 18) + '" font-size="18" font-weight="800" fill="' + INK + '">Tất cả: ' + T + du + "</text>";
      if (dv) m += vat(k, WW - 80, y + 11, 24) + '<text x="' + (WW - 62) + '" y="' + (y + 18) + '" font-size="17" font-weight="800" fill="' + INK + '">= 1 ' + dv[1] + "</text>";
      var nhanH = "Phần hơn: " + D + du, kh = khoi(k, T - D, c), kd = khoi(k, D, c);
      var lhW = 0, lhH = 0; kd.forEach(function (e) { lhW += e.w + 8; lhH = Math.max(lhH, e.h); }); lhW = Math.max(lhW + 8, nhanH.length * 8.6 + 16);
      kh.push({ w: lhW, h: lhH + 42, ve: function (x, yy) {   // phần hơn: khung vàng nhạt, nhãn trên (huy hiệu "10" không đè nhãn)
        var s = '<rect x="' + x + '" y="' + (yy + 22) + '" width="' + r1(lhW) + '" height="' + (lhH + 20) + '" rx="9" fill="#FCE9B8" stroke="' + VANG + '" stroke-width="3"/>';
        s += '<text x="' + (x + 6) + '" y="' + (yy + 16) + '" font-size="15" font-weight="800" fill="' + INK + '">' + esc(nhanH) + "</text>";
        var xx = x + 8; kd.forEach(function (e) { s += e.ve(xx, yy + 36); xx += e.w + 8; }); return s; } });
      var L = xep(kh, 20, WW - 18, 10); y += 40;
      L.dong.forEach(function (d, i) { var hd = L.cao[i]; d.forEach(function (e) { m += e.k.ve(e.x, y + (hd - e.k.h)); }); y += hd + 10; });
      return { m: m, cao: y - oy + 2 };
    }
    /* trung bình cộng */
    var c2 = 13, wt2 = 0; H.forEach(function (h) { if (h.net !== "dut") wt2 = Math.max(wt2, wTen(tenOf(h))); });
    var x0 = 10 + wt2 + 12, wtb = wTen("Trung bình"); y = oy + 6;
    H.forEach(function (h, i) {
      var tb = h.net === "dut", ten = tenOf(h) === "TB" ? "Trung bình" : tenOf(h);
      if (tb) { y += 4; m += '<line x1="16" y1="' + (y - 6) + '" x2="' + (WW - 16) + '" y2="' + (y - 6) + '" stroke="#B7AEC2" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>'; m += the(10, y + 4, ten, wtb) + hoi(Math.max(x0, 10 + wtb + 12), y + 3); y += 48; return; }
      var L = xep(khoi(k, h.dai, c2), x0, WW - 48, 8), y1 = y, hang = 0; L.cao.forEach(function (a) { hang += a + 8; }); hang = Math.max(hang, 42);
      m += the(10, y + (hang - 34) / 2 - 2, ten, wt2);
      var yy = y, xl = x0; L.dong.forEach(function (d, j) { d.forEach(function (e) { m += e.k.ve(e.x, yy + 6); xl = e.x + e.k.w; }); yy += L.cao[j] + 8; });
      m += '<text x="' + (xl + 12) + '" y="' + (yy - L.cao[L.cao.length - 1] / 2 - 2) + '" font-size="22" font-weight="900" fill="' + INK + '">' + h.dai + "</text>";
      y = y1 + hang + 6;
    });
    return { m: m, cao: y - oy + 4 };
  }
  function kichThuoc(q) {
    var P = q.play || {}, hs = caoSoDo(P), loai = loaiHinh(P);
    if (!loai) return { W: 640, H: hs, top: 0, hs: hs, hh: 0, loai: null };
    var hep = typeof innerWidth === "number" && innerWidth < 700 && innerHeight > innerWidth, WW = hep ? 400 : 640, kS = WW / 640;   /* #176 (CON-MO #175 "K44 Hình ảnh nhỏ ở 390"): đt dọc cảnh rộng 400 – sơ đồ thu theo (như cũ) */
    var hh = hinhAnh(P, 0, WW).cao;
    return { W: WW, H: TOP + Math.max(hs * kS, hh), top: TOP, hs: hs * kS, hh: hh, loai: loai, kS: kS };
  }
  function nut(x, w, t, on) {
    return '<g class="sd-nut" data-che="' + (t === "Hình ảnh" ? "hinh" : "so_do") + '" role="button" aria-pressed="' + on + '" style="cursor:pointer"><rect x="' + x + '" y="6" width="' + w + '" height="34" rx="17" fill="' + (on ? INK : "transparent") + '"/><text x="' + (x + w / 2) + '" y="29" text-anchor="middle" font-size="17" font-weight="800" fill="' + (on ? "#FFFFFF" : INK) + '">' + t + "</text></g>";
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
          m += '<rect x="8" y="4" width="216" height="38" rx="19" fill="#F1ECF5"/>' + nut(10, 110, "Hình ảnh", che === "hinh") + nut(122, 100, "Sơ đồ", che === "so_do");
          if (che === "hinh") m += hinhAnh(P, z.top + Math.max(0, (z.H - z.top - z.hh) / 2), z.W).m;
          else m += z.kS && z.kS !== 1 ? '<g transform="translate(0 ' + (z.top + Math.max(0, (z.H - z.top - z.hs) / 2)) + ') scale(' + z.kS + ')">' + veSoDo(P, 0) + '</g>' : veSoDo(P, z.top + Math.max(0, (z.H - z.top - z.hs) / 2));
        } else m += veSoDo(P, 0);
        g.innerHTML = m;
        Array.prototype.forEach.call(g.querySelectorAll(".sd-nut"), function (b) {
          b.addEventListener("click", function (e) { e.stopPropagation(); var c = b.getAttribute("data-che"); if (c !== che) { che = c; ve(); } });
        });
        g.setAttribute("data-che", che);
      }
      ve();
      return { trangThai: function () { return (P.cho || []).map(function (c) { return c.nhan; }).concat(["che:" + che]); } };
    }
  });
})();
