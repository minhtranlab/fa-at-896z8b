/* 📝 #99 · kind "fa_dem" – NHÌN TRANH, ĐẾM, GÕ SỐ (chặng FA: TTH giữa kỳ câu 1, 2; dùng lại cho cuối kỳ câu 1, 13…). Loại câu number.
   play: {kind:"fa_dem", nhom:[{vat:"dau_tay", n:3}, {vat:"dau_tay", n:0, muiTen:true}], khung:"dia"}   → mỗi nhóm một đĩa, mũi tên vàng chỉ vào đĩa được hỏi
         {kind:"fa_dem", nhom:[{vat:"ga_con", n:9}], khung:"co"}                                        → một hàng trên bãi cỏ (hang: 2 → hai hàng đều nhau)
   · CHẠM vật → chấm vàng "đã đếm" (chạm lại → tắt). Không đếm hộ, không hiện số. ↻ tắt hết chấm. Ô trả lời + bàn phím: của lõi.
   · Sau Xong: vật nảy sóng (giống nhau đúng/sai). Hình vật: js/components/fa-vat.js. */
(function () {
  "use strict";
  var DIA = { 1: [[0, 0]], 2: [[-30, 2], [30, 2]], 3: [[-38, 10], [0, -14], [38, 10]], 4: [[-58, 6], [-20, -8], [20, 10], [58, -4]], 5: [[-58, 4], [-30, -20], [0, 12], [30, -20], [58, 4]] };
  /* màn rộng: cảnh trải hết bề ngang, bàn phím xuống dưới → vật to, dễ chạm; điện thoại dọc: cảnh hẹp hơn */
  function doc() { return !!(window.matchMedia && matchMedia("(orientation: portrait) and (max-width: 700px)").matches); }
  Play.register("fa_dem", {
    /* #180 (RA-HOC-SINH-179 #18): điện thoại dọc, khung "dia": các đĩa XẾP CHỒNG (mỗi đĩa một hàng), vật to và thưa hơn → vùng chạm mỗi vật ≥ 40 px (trước 27 px) */
    size: function (q) { var P = q.play || {}; return P.khung === "co" ? (doc() ? { W: 640, H: 360 } : { W: 900, H: 320 }) : doc() ? { W: 360, H: 40 + (P.nhom || [1]).length * 190 } : { W: 600, H: 330 }; },
    build: function (K) {
      var P = K.play, svg = K.svg, el = K.el, W = K.W, H = K.H, V = [], nh = P.nhom || [];
      if (!nh.length || !window.FAVat) throw new Error("fa_dem: thiếu nhom");
      function them(vat, x, y, s, r) {
        var g = el("g", { transform: "translate(" + x + " " + y + ")", "class": "fd-vat" }, svg);
        el("circle", { r: r, fill: "transparent", "class": "pl-hit" }, g);
        var art = FAVat.ve(K, g, vat, { s: s }), d = el("g", { transform: "translate(" + x + " " + (y - 30 * s - 13) + ")" }, svg), o = { g: g, art: art, dot: FAVat.dau(K, d), on: false };
        K.drag(g, { tap: function () { o.on = !o.on; o.dot.setAttribute("opacity", o.on ? 1 : 0); if (o.on) K.pop(o.dot); } });
        V.push(o);
      }
      if (P.khung === "co") {
        K.style("fa_dem", ".fd-vat{cursor:pointer}");
        el("rect", { x: 0, y: 0, width: W, height: H, fill: "#DFF3FD", "data-bg": 1 }, svg);
        el("circle", { cx: W - 66, cy: 56, r: 26, fill: "#FFE08A", "data-bg": 1 }, svg);
        el("path", { d: "M150 70 q4 -22 26 -18 q12 -18 32 -6 q22 -2 20 18 q-2 12 -16 12 h-48 q-14 0 -14 -6Z", fill: "#fff", "data-bg": 1 }, svg);
        el("path", { d: "M0 170 Q" + W / 4 + " 144 " + W / 2 + " 166 T" + W + " 160 V" + H + " H0Z", fill: "#B9E3B4", "data-bg": 1 }, svg);
        [[0.08, -34], [0.3, -22], [0.52, -32], [0.74, -20], [0.93, -36]].map(function (p) { return [W * p[0], H + p[1]]; }).forEach(function (p) { el("path", { d: "M" + p[0] + " " + p[1] + " q-3 -12 -9 -15 M" + p[0] + " " + p[1] + " v-18 M" + p[0] + " " + p[1] + " q3 -12 9 -15", stroke: "#7CC07A", "stroke-width": 3.5, fill: "none", "stroke-linecap": "round", "data-bg": 1 }, svg); });
        var n = nh[0].n, rows = P.hang || 1, per = Math.ceil(n / rows), gap = Math.min(94, (W - 76) / Math.max(1, per - 1)), s = Math.min(1.5, gap / 60);
        for (var i = 0; i < n; i++) { var r = Math.floor(i / per), c = i % per; them(nh[0].vat, W / 2 + (c - (per - 1) / 2) * gap, rows > 1 ? 150 + r * 104 : 212, s, gap / 2); }
      } else if (doc()) {   // #180: đĩa chồng dọc – mỗi đĩa một dải, mũi tên vàng nằm bên trái chỉ sang đĩa được hỏi
        el("rect", { x: 0, y: 0, width: W, height: H, fill: "--p-paper", "data-bg": 1 }, svg);
        var D2 = { 1: [[0, 0]], 2: [[-44, 0], [44, 0]], 3: [[-62, 4], [0, -10], [62, 4]], 4: [[-44, -26], [44, -26], [-44, 30], [44, 30]], 5: [[-66, -26], [0, -26], [66, -26], [-33, 30], [33, 30]] };
        nh.forEach(function (o, j) {
          var cy = 30 + j * 190 + 100, cx = W / 2 + 22;
          el("rect", { x: 0, y: cy + 40, width: W, height: 70, fill: "#F3DDBB", "data-bg": 1 }, svg);
          el("ellipse", { cx: cx, cy: cy + 10, rx: 132, ry: 80, fill: "#C9B79A" }, svg);
          el("ellipse", { cx: cx, cy: cy, rx: 132, ry: 80, fill: "#fff", stroke: "#B9B2D6", "stroke-width": 4, "class": "fd-dia" }, svg);
          el("ellipse", { cx: cx, cy: cy, rx: 104, ry: 58, fill: "#F6F4FC", stroke: "#DCD8F0", "stroke-width": 3 }, svg);
          if (o.muiTen) {
            var a = el("g", { transform: "translate(34 " + cy + ") rotate(-90) scale(.62)", "class": "fd-ten" }, svg);
            el("path", { d: "M-20 -68 H20 V14 H50 L0 66 L-50 14 H-20Z", fill: "#FCB515", stroke: "#B97A00", "stroke-width": 5, "stroke-linejoin": "round" }, a);
          }
          (D2[o.n] || []).forEach(function (p) { them(o.vat, cx + p[0], cy + 6 + p[1], 0.95, 30); });
          if (o.n > 5) throw new Error("fa_dem: đĩa tối đa 5 vật");
        });
      } else {
        el("rect", { x: 0, y: 0, width: W, height: H, fill: "--p-paper", "data-bg": 1 }, svg);
        el("rect", { x: 0, y: 186, width: W, height: H - 186, fill: "#F3DDBB", "data-bg": 1 }, svg);
        el("rect", { x: 0, y: 186, width: W, height: 8, fill: "#DDBE8E", "data-bg": 1 }, svg);
        var k = nh.length, bw = W / k;
        nh.forEach(function (o, j) {
          var cx = bw * (j + 0.5), cy = 256, rx = Math.min(124, bw / 2 - 22);
          el("ellipse", { cx: cx, cy: cy + 8, rx: rx, ry: 58, fill: "#C9B79A" }, svg);
          el("ellipse", { cx: cx, cy: cy, rx: rx, ry: 58, fill: "#fff", stroke: "#B9B2D6", "stroke-width": 4, "class": "fd-dia" }, svg);
          el("ellipse", { cx: cx, cy: cy, rx: rx - 24, ry: 40, fill: "#F6F4FC", stroke: "#DCD8F0", "stroke-width": 3 }, svg);
          if (o.muiTen) {
            var a = el("g", { transform: "translate(" + cx + " 100)", "class": "fd-ten" }, svg);
            el("path", { d: "M-20 -68 H20 V14 H50 L0 66 L-50 14 H-20Z", fill: "#FCB515", stroke: "#B97A00", "stroke-width": 5, "stroke-linejoin": "round" }, a);
          }
          (DIA[o.n] || []).forEach(function (p) { them(o.vat, cx + p[0], cy - 10 + p[1], 0.92, 24); });
          if (o.n > 5) throw new Error("fa_dem: đĩa tối đa 5 vật");
        });
      }
      K.cue(V.map(function (o) { return o.g; }).concat(Array.prototype.slice.call(svg.querySelectorAll(".fd-ten"))));
      return {
        reset: function () { V.forEach(function (o) { o.on = false; o.dot.setAttribute("opacity", 0); }); },
        played: function () { V.forEach(function (o, i) { setTimeout(function () { K.pop(o.art); }, i * 70); }); },
        state: function () { return { vat: V.length, cham: V.filter(function (o) { return o.on; }).length, nhom: nh.map(function (o) { return o.n; }) }; }
      };
    }
  });
})();
