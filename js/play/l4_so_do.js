/* 🎨 #172 B · kind "l4_so_do" – SƠ ĐỒ ĐOẠN THẲNG, KÉO NHÃN VÀO SƠ ĐỒ (khuôn K44, "Claude đề xuất", bản thô).
   JSON: type number / multi_number (ô đáp số do lõi vẽ dưới cảnh) + play {kind:"l4_so_do",
     hang:[{ten, dai?|phan?, mau, net?:"dut"}],   dai = độ dài (số liệu), phan = số phần bằng nhau (tổng – tỉ); don = px / đơn vị (hình tĩnh)
     nhan:["86 l","14 l","?","?"],                 thẻ nhãn trong khay dưới cùng
     cho:[{kieu:"tong"|"hieu"|"hang"|"cuoi", hang?, nhan}]}   chỗ đặt nhãn (ô nét đứt) trên sơ đồ
   Con kéo (hoặc chạm thẻ → chạm ô) thẻ nhãn vào ô nét đứt; thả gần ô (≤ 60) thì hít vào, xa thì về khay. Đặt sai chỗ vẫn để (không chấm) –
   sơ đồ chỉ để con tự vẽ bài toán; đáp số gõ ở ô. ↻: mọi thẻ về khay. */
(function () {
  "use strict";
  var CSS = ".play-l4-so-do .sd-ink{fill:var(--p-ink)} .play-l4-so-do .sd-line{stroke:var(--p-ink)}" +
    ".play-l4-so-do .sd-cho{fill:#fff;stroke:var(--p-hint);stroke-width:2.5;stroke-dasharray:7 5}" +
    ".play-l4-so-do .sd-the rect{fill:#FFF4D6;stroke:var(--p-ruler-d);stroke-width:3} .play-l4-so-do .sd-the text{fill:var(--p-ink);font-weight:800}" +
    ".play-l4-so-do .sd-the.pl-sel rect{stroke:var(--p-ink);stroke-width:4} .play-l4-so-do .sd-khay{fill:var(--p-floor,#eef0fb)}";
  Play.register("l4_so_do", {
    size: function (q) { var n = (q.play.hang || []).length; return { W: 600, H: 120 + n * 72 + 90 }; },
    build: function (K) {
      K.style("l4_so_do", CSS);
      var P = K.play, H = P.hang || [], svg = K.svg, X0 = 130, Wmax = 340, H0 = 120 + H.length * 72 + 90;
      var len = H.map(function (h) { return h.phan != null ? h.phan : h.dai; }), max = Math.max.apply(null, len), sc = Wmax / max;
      K.el("rect", { x: 0, y: 0, width: 600, height: H0, fill: "--p-paper", "data-bg": "1" }, svg);
      var g = K.el("g", {}, svg), m = "", Y = function (i) { return 80 + i * 72; };
      H.forEach(function (h, i) {
        var w = len[i] * sc, y = Y(i), n = h.phan || 1;
        m += '<text class="sd-ink" font-size="18" font-weight="800" x="14" y="' + (y + 6) + '">' + h.ten + "</text>";
        m += '<line x1="' + X0 + '" y1="' + y + '" x2="' + (X0 + w).toFixed(1) + '" y2="' + y + '" stroke="' + (h.mau || "#3B82C4") + '" stroke-width="7" stroke-linecap="round"' + (h.net === "dut" ? ' stroke-dasharray="10 7"' : "") + "/>";
        for (var j = 0; j <= n; j++) m += '<line class="sd-line" x1="' + (X0 + w * j / n).toFixed(1) + '" y1="' + (y - 11) + '" x2="' + (X0 + w * j / n).toFixed(1) + '" y2="' + (y + 11) + '" stroke-width="3"/>';
      });
      var cho = (P.cho || []).map(function (c, i) {
        var x, y, w0 = 74;
        if (c.kieu === "tong") { var r = X0 + Math.max.apply(null, len.slice(0, 2)) * sc; m += '<path class="sd-line" fill="none" stroke-width="3" d="M' + (r + 14) + " " + Y(0) + "V" + Y(Math.min(1, H.length - 1)) + '"/>'; x = r + 26 + w0 / 2; y = (Y(0) + Y(Math.min(1, H.length - 1))) / 2; }
        else if (c.kieu === "hieu") { var a = X0 + len[1] * sc, b = X0 + len[0] * sc; m += '<path class="sd-line" fill="none" stroke-width="3" d="M' + a + " " + (Y(0) - 14) + "V" + (Y(0) - 24) + "H" + b + "V" + (Y(0) - 14) + '"/>'; x = (a + b) / 2; y = Y(0) - 44; }
        else if (c.kieu === "cuoi") { x = X0 + len[c.hang] * sc + 14 + w0 / 2; y = Y(c.hang); }
        else { x = X0 + len[c.hang] * sc / 2; y = Y(c.hang) + (c.hang === 0 && !(P.cho || []).some(function (z) { return z.kieu === "hieu"; }) ? -30 : 30); }
        x = Math.min(600 - w0 / 2 - 4, x);
        return { id: "c" + i, x: x, y: y, the: null };
      });
      g.innerHTML = m;
      cho.forEach(function (c) { K.el("rect", { "class": "sd-cho", x: c.x - 37, y: c.y - 17, width: 74, height: 34, rx: 9 }, g); });
      var khayY = H0 - 50; K.el("rect", { "class": "sd-khay", x: 10, y: khayY - 32, width: 580, height: 64, rx: 14 }, svg);
      var the = (P.nhan || []).map(function (t, i, a) {
        var home = { x: 300 + (i - (a.length - 1) / 2) * 92, y: khayY }, n = K.el("g", { "class": "sd-the" }, svg);
        n.innerHTML = '<rect x="-38" y="-18" width="76" height="36" rx="9"/><text font-size="18" text-anchor="middle" y="7">' + t + "</text>";
        var o = { n: n, home: home, at: { x: home.x, y: home.y }, cho: null }, g0;
        function put() { n.setAttribute("transform", "translate(" + o.at.x.toFixed(1) + " " + o.at.y.toFixed(1) + ")"); }
        function tha(p) {
          var best = null, d0 = 60; cho.forEach(function (c) { var d = Math.hypot(c.x - p.x, c.y - p.y); if (d < d0 && (!c.the || c.the === o)) { d0 = d; best = c; } });
          if (o.cho) o.cho.the = null; o.cho = best;
          if (best) { best.the = o; o.at = { x: best.x, y: best.y }; } else o.at = { x: home.x, y: home.y };
          put();
        }
        K.drag(n, { start: function (p0) { K.select(null); K.top(n); g0 = { x: o.at.x, y: o.at.y, px: p0.x, py: p0.y }; }, move: function (p) { o.at = { x: g0.x + p.x - g0.px, y: g0.y + p.y - g0.py }; put(); },
          drop: function () { tha(o.at); }, tap: function () { if (K.sel === o) K.select(null); else K.select(o, n); } });
        o.put = put; o.tha = tha; put(); return o;
      });
      K.onPlace(function (id, p) { if (id && id.tha) id.tha(p); });
      return {
        reset: function () { the.forEach(function (o) { o.cho = null; o.at = { x: o.home.x, y: o.home.y }; o.put(); }); cho.forEach(function (c) { c.the = null; }); },
        trangThai: function () { return cho.map(function (c) { return c.the ? P.nhan[the.indexOf(c.the)] : null; }); }
      };
    }
  });
})();
