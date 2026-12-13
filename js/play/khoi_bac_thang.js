/* 🎨 #58B · kind "khoi_bac_thang" – lớp 1 ĐẾM KHỐI LẬP PHƯƠNG XẾP BẬC THANG (DAC-TA-L1 ✅ 13/12; mẫu mau-L1-game.html "stair3d").
   play: {kind:"khoi_bac_thang", cot:[2,2,3]}   loại câu choice (4 thẻ số bên cạnh như câu thường – giữ nguyên JSON 📝)
   · cot = số khối mỗi cột (trái → phải); không có / sai → đọc từ `figure` g.cube[data-col][data-row].
   · KÉO = xoay cả khối 3D (ngang tự do, nghiêng ±69°); CHẠM một khối → khối đó tô vàng, chạm lại → bỏ. Không đếm, không hiện số.
   · Lúc mở câu khối LẮC NHẸ 3 giây. Không chữ. Góc trên trái trống cho ↻ (↻ = góc đầu, bỏ hết vàng). Sau Xong: khối quay 1 vòng. */
(function () {
  "use strict";
  var W = 600, H = 420, CX = 300, CY = 212, YAW0 = 0.42, PITCH0 = 0.32;
  var CSS = ".play-khoi-bac-thang .kb-hit{cursor:grab} .play-khoi-bac-thang [data-ov=khoi]{pointer-events:none}";
  /* 6 mặt: [pháp tuyến, đỉnh, cột kề, hàng kề] – mặt bị khối kề che thì không vẽ */
  var DIR = [[[-1, 0, 0], [0, 1, 3, 2], -1, 0], [[1, 0, 0], [4, 5, 7, 6], 1, 0], [[0, -1, 0], [0, 1, 5, 4], 0, -1], [[0, 1, 0], [2, 3, 7, 6], 0, 1], [[0, 0, -1], [0, 2, 6, 4], 9, 9], [[0, 0, 1], [1, 3, 7, 5], 9, 9]];
  var COL = ["#F28C38", "#F28C38", "#e8d3a8", "#ffe6c4", "#FFF4D6", "#FFF4D6"];

  function colsOf(q) {
    var c = q.play && q.play.cot;
    if (Array.isArray(c) && c.length >= 1 && c.length <= 5 && c.every(function (v) { return v >= 1 && v <= 5 && v === Math.round(v); })) return c.map(Number);
    var svg = q.figure && q.figure.svg, h = [];
    if (svg) {
      var d = new DOMParser().parseFromString(svg, "image/svg+xml");
      Array.prototype.forEach.call(d.querySelectorAll("g.cube"), function (g) {
        var x = +g.getAttribute("data-col"), y = +g.getAttribute("data-row");
        if (x >= 0 && y >= 0) h[x] = Math.max(h[x] || 0, y + 1);
      });
    }
    if (!h.length || h.some(function (v) { return !v; })) throw new Error("khoi_bac_thang: không đọc được cột");
    return h;
  }
  function inPoly(p, P) {
    var c = false;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      var xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1];
      if (((yi > p.y) !== (yj > p.y)) && (p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }

  Play.register("khoi_bac_thang", {
    W: W, H: H,
    build: function (K) {
      K.style("khoi_bac_thang", CSS);
      var svg = K.svg, el = K.el, heights = colsOf(K.q), n = heights.length, top = Math.max.apply(null, heights);
      var S = Math.min(70, 300 / Math.max(n, top, 1)), s2 = S / 2;
      var cubes = [];
      heights.forEach(function (h, c) { for (var r = 0; r < h; r++) cubes.push({ c: c, r: r, x: (c - (n - 1) / 2) * S, y: r * S - (top - 1) * S / 2 }); });
      function has(c, r) { return c >= 0 && c < n && r >= 0 && r < heights[c]; }
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": "1" }, svg);
      el("ellipse", { cx: CX, cy: CY + top * S / 2 + 40, rx: Math.max(120, n * S * 0.8), ry: 14, fill: "#000", opacity: 0.06, "data-bg": "1" }, svg);
      var hit = el("rect", { "class": "kb-hit pl-hit", x: 0, y: 0, width: W, height: H, fill: "transparent" }, svg);
      var ly = el("g", { "data-ov": "khoi" }, svg);
      var yaw = YAW0, pitch = PITCH0, lit = {}, faces = [], g0 = null, touched = false, t0 = 0, spin = 0;
      function draw() {
        var cY = Math.cos(yaw), sY = Math.sin(yaw), cP = Math.cos(pitch), sP = Math.sin(pitch);
        function rot(v) { var x1 = v[0] * cY + v[2] * sY, z1 = -v[0] * sY + v[2] * cY; return [x1, v[1] * cP - z1 * sP, v[1] * sP + z1 * cP]; }
        faces = [];
        cubes.forEach(function (q, k) {
          var V = [];
          [-s2, s2].forEach(function (dx) { [-s2, s2].forEach(function (dy) { [-s2, s2].forEach(function (dz) { V.push(rot([q.x + dx, q.y + dy, dz])); }); }); });
          DIR.forEach(function (D, fi) {
            if (D[2] !== 9 && has(q.c + D[2], q.r + D[3])) return;
            var N = rot(D[0]); if (N[2] < 0.02) return;
            var P = D[1].map(function (i) { return [CX + V[i][0], CY - V[i][1]]; });
            faces.push({ P: P, z: D[1].reduce(function (a, i) { return a + V[i][2]; }, 0) / 4, cube: k, col: lit[k] ? (fi < 2 ? "#D99A06" : "#FCB515") : COL[fi] });
          });
        });
        faces.sort(function (a, b) { return a.z - b.z; });
        ly.innerHTML = "";
        faces.forEach(function (f) {
          el("polygon", { points: f.P.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "), fill: f.col, stroke: "#361D46", "stroke-width": 3, "stroke-linejoin": "round" }, ly);
        });
      }
      K.drag(hit, {
        start: function (p0) { touched = true; g0 = { y: yaw, p: pitch, x: p0.x, yy: p0.y }; },
        move: function (p) { yaw = g0.y + (p.x - g0.x) * 0.011; pitch = Math.max(-1.2, Math.min(1.2, g0.p - (p.y - g0.yy) * 0.011)); draw(); },
        tap: function (p) {
          touched = true;
          for (var i = faces.length - 1; i >= 0; i--) {
            if (inPoly(p, faces[i].P)) { var k = faces[i].cube; if (lit[k]) delete lit[k]; else lit[k] = 1; draw(); break; }
          }
        }
      });
      K.frame(function (dt) {
        var t = (performance.now() - t0) / 1000, ch = false;
        if (!touched && !K.reduced && t < 3.2) { yaw = YAW0 + 0.3 * Math.sin(t * 2.4) * Math.max(0, 1 - t / 3.2); ch = true; }
        if (spin > 0) { var a = Math.min(spin, dt * 0.0057); spin -= a; yaw += a; ch = true; }
        if (ch) draw();
      });
      return {
        reset: function () {   // initial hay ↻: góc đầu, bỏ hết vàng (thẻ trả lời là thành phần cũ – không đụng)
          yaw = YAW0; pitch = PITCH0; lit = {}; spin = 0; touched = false; t0 = performance.now(); draw(); },
        played: function () { if (!K.reduced) spin = Math.PI * 2; },
        state: function () { return { n: cubes.length, lit: Object.keys(lit).length, yaw: +yaw.toFixed(2), pitch: +pitch.toFixed(2), faces: faces.length }; }
      };
    }
  });
})();
