/* 💻 #211 (D119) · kind "xep_khoi" – XẾP KHỐI LẬP PHƯƠNG ĐƠN VỊ VÀO HỘP (khuôn K50B, lớp 5: thể tích hình hộp chữ nhật, hình lập phương).
   Ý cơ chế "đặt khối để đo – dựng hình theo khối" (CO-CHE CC33); Claude đề xuất, hình tự vẽ.
   play: {kind:"xep_khoi", a:4, b:3, c:2}   loại câu number (ô gõ số + bàn phím của lõi).
   · Hộp rỗng vẽ nét đứt (phối cảnh). Nút ▲ thêm MỘT LỚP khối (a × b khối) vào đáy hộp, nút ▼ bớt một lớp. Không đếm hộ, không hiện số (L2).
   · Giấy nháp: không chấm (D108). ↻ = hộp rỗng. Nút rung nhẹ tới cú chạm đầu (L1). */
(function () {
  "use strict";
  var W = 600, H = 340;
  Play.register("xep_khoi", {
    W: W, H: H,
    build: function (K) {
      var svg = K.svg, el = K.el, P = K.play, A = Math.max(1, Math.min(7, +P.a || 3)), B = Math.max(1, Math.min(7, +P.b || 2)), C = Math.max(1, Math.min(6, +P.c || 2)), lop = 0;
      var s = Math.min(46, Math.floor(420 / ((A + B) * 0.866)), Math.floor(290 / ((A + B) * 0.5 + C)));
      var wBox = (A + B) * s * 0.866, hBox = (A + B) * s * 0.5 + C * s, ox = 70 + (420 - wBox) / 2 + B * s * 0.866, oy = 20 + (300 - hBox) / 2 + C * s;
      function pr(x, y, z) { return [ox + (x - y) * s * 0.866, oy + (x + y) * s * 0.5 - z * s]; }
      function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#F6F4FC", "data-bg": 1 }, svg);
      /* đáy + 3 cạnh sau của hộp (nét đứt) */
      var keHop = el("g", { "data-bg": 1, fill: "none", stroke: "#7A6B9A", "stroke-width": 2, "stroke-dasharray": "6 5" }, svg);
      el("polygon", { points: pts([pr(0, 0, 0), pr(A, 0, 0), pr(A, B, 0), pr(0, B, 0)]), fill: "#ECE8F7" }, keHop);
      [[0, 0], [A, 0], [0, B]].forEach(function (c) { var p1 = pr(c[0], c[1], 0), p2 = pr(c[0], c[1], C); el("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] }, keHop); });
      el("polygon", { points: pts([pr(0, 0, C), pr(A, 0, C), pr(A, B, C), pr(0, B, C)]) }, keHop);
      var khoi = el("g", { "pointer-events": "none" }, svg), truoc = el("g", { "data-bg": 1, fill: "none", stroke: "#7A6B9A", "stroke-width": 2, "stroke-dasharray": "6 5", "pointer-events": "none" }, svg);
      [[A, B]].forEach(function (c) { var p1 = pr(c[0], c[1], 0), p2 = pr(c[0], c[1], C); el("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] }, truoc); });
      function cube(x, y, z) {
        var g = el("g", {}, khoi);
        el("polygon", { points: pts([pr(x, y, z + 1), pr(x + 1, y, z + 1), pr(x + 1, y + 1, z + 1), pr(x, y + 1, z + 1)]), fill: "#FFE08A", stroke: "#8A6A10", "stroke-width": 1.4 }, g);
        el("polygon", { points: pts([pr(x, y + 1, z), pr(x + 1, y + 1, z), pr(x + 1, y + 1, z + 1), pr(x, y + 1, z + 1)]), fill: "#F2B53A", stroke: "#8A6A10", "stroke-width": 1.4 }, g);
        el("polygon", { points: pts([pr(x + 1, y, z), pr(x + 1, y + 1, z), pr(x + 1, y + 1, z + 1), pr(x + 1, y, z + 1)]), fill: "#E09A1E", stroke: "#8A6A10", "stroke-width": 1.4 }, g);
      }
      function ve() {
        while (khoi.firstChild) khoi.removeChild(khoi.firstChild);
        for (var z = 0; z < lop; z++) for (var d = 0; d <= A + B - 2; d++) for (var x = 0; x < A; x++) { var y = d - x; if (y >= 0 && y < B) cube(x, y, z); }
      }
      var nut = [];
      [["them", 1, 150, "M0 -13 L13 7 L-13 7Z"], ["bot", -1, 214, "M0 13 L13 -7 L-13 -7Z"]].forEach(function (b) {
        var g = el("g", { "data-ov": "nut-" + b[0], transform: "translate(545 " + b[2] + ")" }, svg), gi = el("g", {}, g);
        el("rect", { x: -28, y: -26, width: 56, height: 52, rx: 12, fill: "#FFFFFF", stroke: "#9C95C6", "stroke-width": 3 }, gi);
        el("path", { d: b[3], fill: "#5B4A7A" }, gi);
        K.on(g, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); lop = Math.max(0, Math.min(C, lop + b[1])); ve(); });
        nut.push(gi);
      });
      return {
        reset: function (initial) { lop = 0; ve(); if (initial && K.goiY) K.goiY([nut[0]]); },
        state: function () { return { lop: lop }; }
      };
    }
  });
})();
