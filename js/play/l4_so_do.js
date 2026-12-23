/* 🎨 #172 B · kind "l4_so_do" – SƠ ĐỒ ĐOẠN THẲNG (khuôn K44, "Claude đề xuất").
   #174 (Minh 24/12 K44 "Vẽ kiểu ccfa hình ảnh ra xem? Vẽ luôn sơ đồ."): VẼ SẴN sơ đồ theo kiểu Công cụ FA (chế độ "Sơ đồ"):
   thanh dày tô màu (xanh lá; phần hơn/kém – hiệu – tô vàng), tên ở bên trái, "?" / số nằm TRONG thanh, ngoặc nhọn bên phải ghi tổng,
   chia phần bằng nhau (tổng – tỉ) bằng vạch dọc trong thanh, trung bình cộng là thanh nét đứt. Không còn kéo nhãn – con nhìn sơ đồ rồi gõ đáp số.
   JSON (giữ như #172): type number / multi_number (ô đáp số do lõi vẽ dưới cảnh) + play {kind:"l4_so_do",
     hang:[{ten, dai?|phan?, mau?, net?:"dut"}],  cho:[{kieu:"tong"|"hieu"|"hang"|"cuoi", hang?, nhan}]  (nhan: chữ ghi lên sơ đồ) · nhan[] cũ bỏ qua. */
(function () {
  "use strict";
  var XANH = "#58B592", XANH_D = "#2F7D5E", VANG = "#FCB515", INK = "#361D46";
  var MAU = ["#58B592", "#6FB7E8", "#F4A261", "#B99AE0"];
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  Play.register("l4_so_do", {
    size: function (q) { var P = q.play || {}, n = (P.hang || []).length, coHieu = (P.cho || []).some(function (c) { return c.kieu === "hieu"; }); return { W: 640, H: 14 + (coHieu ? 38 : 0) + n * 58 }; },
    build: function (K) {
      K.style("l4_so_do_174", ".play-l4-so-do .play-tools{display:none}");   /* sơ đồ vẽ sẵn – không có gì để làm lại */
      var P = K.play, H = P.hang || [], C = P.cho || [], svg = K.svg, X0 = 132, WMAX = 330;
      var coHieu = C.some(function (c) { return c.kieu === "hieu"; }), coTong = C.some(function (c) { return c.kieu === "tong"; });
      var HH = 14 + (coHieu ? 38 : 0) + H.length * 58, BH = 36;
      var len = H.map(function (h) { return h.phan != null ? h.phan : h.dai; }), max = Math.max.apply(null, len), sc = WMAX / max;
      var Y = function (i) { return 10 + (coHieu ? 38 : 0) + i * 58; };   // mép trên thanh i
      var m = '<rect x="0" y="0" width="640" height="' + HH + '" fill="#FFFFFF" data-bg="1"/>';
      var nhanO = {}; C.forEach(function (c) { if (c.kieu === "hang" || c.kieu === "cuoi") nhanO[c.kieu + c.hang] = c.nhan; });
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
      var g = K.el("g", { "font-family": "Nunito, Arial, sans-serif" }, svg); g.innerHTML = m;
      return { trangThai: function () { return C.map(function (c) { return c.nhan; }); } };
    }
  });
})();
