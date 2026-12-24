/* 🎨 #58B · kind "solid_pick" – lớp 1 CHỌN KHỐI (lập phương / hộp chữ nhật) (DAC-TA-L1 ✅ 13/12; mẫu mau-L1-game.html "khoi").
   play: {kind:"solid_pick"}   loại câu tap (đáp án = id hình, giữ nguyên JSON 📝)
   · 4 hình to xếp 2×2, đọc từ choices[].svg g.solid[data-kind]: lapphuong · hopcn · vuong (tấm mỏng) · chunhat (tấm mỏng) · cau (khối cầu) · #176: tru (khối trụ), tron (hình tròn phẳng).
   · KÉO trong ô = xoay hình đó (hình phẳng là tấm mỏng → xoay thấy mỏng); CHẠM = chọn (viền vàng). Lúc mở câu các khối LẮC NHẸ 3 giây.
   · Cảnh là chỗ trả lời (def.answer – lõi #58A). Không chữ nào. Góc trên trái trống cho ↻. Sau Xong: khối đã chọn quay 1 vòng. */
(function () {
  "use strict";
  var W = 600, H = 612;
  var CSS = ".play-solid-pick .sp-hit{cursor:grab}";
  var FACES = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
  var SH = [1, 0.72, 1.18, 0.86, 1.08, 0.8];

  function kindOf(svgText) {
    if (!svgText) return null;
    var m = /data-kind="([a-z]+)"/.exec(svgText); return m ? m[1] : null;
  }
  function solid(dx, dy, dz, col) {
    var V = [], flat = dz < 5;
    [-dx, dx].forEach(function (x) { [-dy, dy].forEach(function (y) { [-dz, dz].forEach(function (z) { V.push([x, y, z]); }); }); });
    var y0 = flat ? 0.22 : 0.5, p0 = flat ? 0.12 : 0.4;
    return { V: V, col: col, yaw: y0, pitch: p0, y0: y0, p0: p0 };
  }
  function hex(c, k) {   // làm sáng / tối màu (không dùng filter – nhẹ cho iPad)
    var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) * 1.6 : v * k))); }
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }

  Play.register("solid_pick", {
    W: W, H: H, answer: true,   // #58A: kind tự giữ câu trả lời
    build: function (K) {
      K.style("solid_pick", CSS);
      var svg = K.svg, el = K.el, q = K.q;
      var list = (q.choices || []).map(function (c) { return { id: c.id, kind: kindOf(c.svg) }; });
      if (list.length < 3 || list.length > 4 || list.some(function (c) { return !c.kind; })) throw new Error("solid_pick: cần 3–4 hình có data-kind");   /* #174: Mức 1 có 3 hình (trước rơi về bản cũ) – hình thứ 3 nằm giữa hàng dưới */
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": "1" }, svg);
      var ly = el("g", { "data-ov": "khoi" }, svg);
      var sel = null, touched = false, t0 = 0, spin = 0;
      var cells = list.map(function (c, i) {
        var cx = list.length === 3 && i === 2 ? 300 : 150 + (i % 2) * 300, cy = 216 + Math.floor(i / 2) * 260;
        var s = c.kind === "cau" || c.kind === "tru" || c.kind === "tron" ? null : c.kind === "lapphuong" ? solid(60, 60, 60, "#FCB515") : c.kind === "hopcn" ? solid(88, 46, 40, "#58B592")
          : c.kind === "vuong" ? solid(62, 62, 2, "#6FD3FF") : solid(85, 48, 2, "#FF7A59");
        var o = { id: c.id, kind: c.kind, cx: cx, cy: cy, s: s, g0: null };
        var hit = el("rect", { "class": "sp-hit pl-hit", x: cx - 140, y: cy - 125, width: 280, height: 250, rx: 22, fill: "transparent" }, svg);
        K.drag(hit, {
          start: function (p0) { touched = true; if (o.s) o.g0 = { y: o.s.yaw, p: o.s.pitch, x: p0.x, yy: p0.y }; },
          move: function (p) {
            if (!o.s || !o.g0) return;
            o.s.yaw = o.g0.y + (p.x - o.g0.x) * 0.012;
            o.s.pitch = Math.max(-1.4, Math.min(1.4, o.g0.p - (p.y - o.g0.yy) * 0.012));
            draw();
          },
          tap: function () { touched = true; sel = o.id; K.changed(); if (K.pop) K.pop(hit); draw(); }
        });
        return o;
      });
      function drawSolid(o) {
        var s = o.s, cY = Math.cos(s.yaw), sY = Math.sin(s.yaw), cP = Math.cos(s.pitch), sP = Math.sin(s.pitch);
        var R = s.V.map(function (v) { var x1 = v[0] * cY + v[2] * sY, z1 = -v[0] * sY + v[2] * cY; return [x1, v[1] * cP - z1 * sP, v[1] * sP + z1 * cP]; });
        FACES.map(function (f, i) { return { f: f, i: i, z: f.reduce(function (a, k) { return a + R[k][2]; }, 0) / 4 }; })
          .filter(function (x) { return x.z > 0.5; }).sort(function (a, b) { return a.z - b.z; })
          .forEach(function (x) {
            el("polygon", { points: x.f.map(function (k) { return (o.cx + R[k][0]).toFixed(1) + "," + (o.cy - R[k][1]).toFixed(1); }).join(" "),
              fill: hex(s.col, SH[x.i]), stroke: "#361D46", "stroke-width": 3, "stroke-linejoin": "round" }, ly);
          });
      }
      function draw() {
        ly.innerHTML = "";
        cells.forEach(function (o) {
          var on = sel === o.id;
          el("rect", { x: o.cx - 138, y: o.cy - 123, width: 276, height: 246, rx: 22, fill: "#fff", stroke: on ? "#FCB515" : "#DCD8F0", "stroke-width": on ? 8 : 4, "data-bg": "1" }, ly);
          if (o.s) drawSolid(o);
          else if (o.kind === "tru") {   /* #176: khối trụ (SK-TTH-10) – vẽ tĩnh như khối cầu */
            el("path", { d: "M" + (o.cx - 58) + " " + (o.cy - 62) + "v124a58 18 0 0 0 116 0v-124", fill: "#7FD1AE", stroke: "#361D46", "stroke-width": 3, "stroke-linejoin": "round" }, ly);
            el("ellipse", { cx: o.cx, cy: o.cy - 62, rx: 58, ry: 18, fill: "#B8E3CF", stroke: "#361D46", "stroke-width": 3 }, ly);
            el("rect", { x: o.cx - 40, y: o.cy - 36, width: 12, height: 100, rx: 6, fill: "#fff", opacity: 0.45 }, ly);
          } else if (o.kind === "tron") {   /* #176: hình tròn phẳng (tấm mỏng) – để phân biệt với khối cầu */
            el("ellipse", { cx: o.cx, cy: o.cy + 6, rx: 78, ry: 74, fill: "#FFB38A", stroke: "#361D46", "stroke-width": 3 }, ly);
          } else {
            el("circle", { cx: o.cx, cy: o.cy, r: 70, fill: "#c58bf0", stroke: "#361D46", "stroke-width": 3 }, ly);
            el("ellipse", { cx: o.cx - 24, cy: o.cy - 26, rx: 20, ry: 13, fill: "#fff", opacity: 0.5 }, ly);
          }
        });
      }
      K.frame(function (dt) {
        var t = (performance.now() - t0) / 1000, ch = false;
        if (!touched && !K.reduced && t < 3.2) {   // lắc nhẹ 3 giây lúc mở câu
          cells.forEach(function (o, i) { if (o.s) o.s.yaw = o.s.y0 + 0.35 * Math.sin(t * 2.4 + i) * Math.max(0, 1 - t / 3.2); });
          ch = true;
        }
        if (spin > 0) {
          var a = Math.min(spin, dt * 0.0057);   // 1 vòng ≈ 1,1 s
          spin -= a; var o = cells.filter(function (c) { return c.id === sel; })[0]; if (o && o.s) o.s.yaw += a;
          ch = true;
        }
        if (ch) draw();
      });
      return {
        reset: function (initial) {   // ↻: hình về góc đầu, GIỮ hình đã chọn (chọn = chạm hình khác)
          cells.forEach(function (o) { if (o.s) { o.s.yaw = o.s.y0; o.s.pitch = o.s.p0; } });
          if (initial) sel = list.some(function (c) { return c.id === K.saved; }) ? K.saved : null;
          touched = false; spin = 0; t0 = performance.now(); draw();
        },
        played: function () { if (!K.reduced) spin = Math.PI * 2; },
        getValue: function () { return sel; },
        isComplete: function () { return !!sel; },
        state: function () { return { sel: sel, kinds: cells.map(function (o) { return o.kind; }), yaw: cells.map(function (o) { return o.s ? +o.s.yaw.toFixed(2) : null; }) }; }
      };
    }
  });
})();
