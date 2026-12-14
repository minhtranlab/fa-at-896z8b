/* 🎨 #72 · kind "hinh_chieu" – lớp 1 HÌNH NHÌN TỪ BÊN CẠNH (đề chính "Ôn tập HK1" câu 7; mục A + E5; mẫu mau-on-tap q7).
   play: {kind:"hinh_chieu", cubes:[[x,y,z]…], look:"+x"}   loại câu tap/choice; thẻ: choices[].cells [[cột 0–2, hàng 0–2 dưới→trên]…]
         (hoặc play.cards {id:[[..]]}). Định dạng: thiet-ke/tro-choi/DINH-DANG-72.md
   · khối ghép từ các khối lập phương (lõi chiếu như solid_3d/solid_pick): mặt theo trục 3 màu (trên xanh trời, trước đỏ, bên vàng – màu Matific),
     mũi tên chỉ phía nhìn gắn vào mặt bên, xoay theo khối. KÉO trong khung = xoay khối (cô ghi "có thể xoay chiều"). Lúc mở câu khối lắc nhẹ 3 giây.
   · 4 thẻ lưới 3×3 ở dưới: CHẠM = chọn (viền vàng); chạm thẻ khác = đổi. ↻ = khối về góc đầu, GIỮ thẻ đã chọn.
   · Khối luôn vừa khung (tự co khi xoay ra góc dài) → không đè thẻ, không ra ngoài cảnh. Không chữ. Sau Xong: khối quay 1 vòng. */
(function () {
  "use strict";
  var INK = "#5a2a3a";
  /* #72: đt dọc → cảnh dọc 600×640 (khung khối trên, 4 thẻ 2×2 dưới – to hơn); ngang → 900×430 như mẫu q7 */
  function portrait() { return !!(window.matchMedia && matchMedia("(orientation: portrait) and (max-width: 700px)").matches); }
  var COL = { x: "#FCD34D", y: "#F05454", z: "#6FD3FF" };
  var YAW0 = -0.45, PITCH0 = 0.5;

  Play.register("hinh_chieu", {
    W: 900, H: 430, answer: true,
    size: function () { return portrait() ? { W: 600, H: 640 } : { W: 900, H: 430 }; },
    build: function (K) {
      var PT = K.W === 600, W = K.W, H = K.H, FR = PT ? { x: 96, y: 14, w: 420, h: 300 } : { x: 230, y: 12, w: 440, h: 244 };
      K.style("hinh_chieu", ".play-hinh-chieu .hc-hit{cursor:grab}.play-hinh-chieu .play-svg{touch-action:none}");
      var P = K.play, svg = K.svg, el = K.el, q = K.q;
      var CUBES = (P.cubes || [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [0, 0, 1], [2, 0, 1]]).map(function (c) { return c.map(Number); });
      var cardsSrc = P.cards || {}, optsSrc = Array.isArray(P.opts) ? P.opts : [];   // play.opts[i] = thẻ của choices[i] (đề chính L1CH-07)
      var list = (q.choices || []).map(function (c, i) { return { id: c.id, cells: c.cells || cardsSrc[c.id] || optsSrc[i] || null }; }).filter(function (c) { return Array.isArray(c.cells); });
      if (!list.length) list = Object.keys(cardsSrc).map(function (k) { return { id: k, cells: cardsSrc[k] }; });
      if (CUBES.length < 1 || list.length < 2) throw new Error("hinh_chieu: thiếu cubes / thẻ");
      function has(x, y, z) { return CUBES.some(function (c) { return c[0] === x && c[1] === y && c[2] === z; }); }
      var mn = [0, 1, 2].map(function (k) { return Math.min.apply(null, CUBES.map(function (c) { return c[k]; })); });
      var mx = [0, 1, 2].map(function (k) { return Math.max.apply(null, CUBES.map(function (c) { return c[k]; })) + 1; });
      var ctr = [0, 1, 2].map(function (k) { return (mn[k] + mx[k]) / 2; });
      /* mũi tên: phía nhìn (mặc định +x = bên phải khối) */
      var look = String(P.look || P.view || "+x"), ax = look.slice(-1), sg = look[0] === "-" ? -1 : 1, ai = { x: 0, y: 1, z: 2 }[ax] || 0;
      function arrowPt(dist, lift) { var p = ctr.slice(); p[ai] = sg > 0 ? mx[ai] + dist : mn[ai] - dist; p[2] += lift; return p; }
      /* mặt lộ ra ngoài (không giáp khối khác) */
      var FACES = [];
      var DIRS = [[1, 0, 0, "x"], [-1, 0, 0, "x"], [0, 1, 0, "y"], [0, -1, 0, "y"], [0, 0, 1, "z"], [0, 0, -1, "z"]];
      CUBES.forEach(function (c) {
        DIRS.forEach(function (d) {
          if (has(c[0] + d[0], c[1] + d[1], c[2] + d[2])) return;
          var V;
          if (d[0]) V = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]].map(function (v) { return [c[0] + (d[0] > 0 ? 1 : 0), c[1] + v[1], c[2] + v[2]]; });
          else if (d[1]) V = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]].map(function (v) { return [c[0] + v[0], c[1] + (d[1] > 0 ? 1 : 0), c[2] + v[2]]; });
          else V = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]].map(function (v) { return [c[0] + v[0], c[1] + v[1], c[2] + (d[2] > 0 ? 1 : 0)]; });
          FACES.push({ n: d, V: V, col: COL[d[3]] });
        });
      });

      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FFF0F3", "data-bg": 1 }, svg);
      var frame = el("rect", { x: FR.x, y: FR.y, width: FR.w, height: FR.h, rx: 18, fill: "#fff", stroke: "#e6c9d2", "stroke-width": 3, "data-bg": 1 }, svg);
      var ly = el("g", { "data-ov": "khoi" }, svg);
      var hit = el("rect", { "class": "hc-hit pl-hit", x: FR.x, y: FR.y, width: FR.w, height: FR.h, rx: 18, fill: "transparent" }, svg);
      var yaw = YAW0, pitch = PITCH0, touched = false, t0 = 0, spin = 0, g0 = null;
      K.drag(hit, {
        start: function (p0) { touched = true; g0 = { y: yaw, p: pitch, x: p0.x, yy: p0.y }; },
        move: function (p) { if (!g0) return; yaw = g0.y + (p.x - g0.x) * 0.012; pitch = Math.max(-0.35, Math.min(1.35, g0.p - (p.y - g0.yy) * 0.012)); draw(); },
        drop: function () { g0 = null; },
        tap: function () { touched = true; }
      });

      /* thẻ lưới 3×3 */
      var sel = null, CW = 124, gapX = Math.min(170, 760 / Math.max(1, list.length - 1)), cx0 = W / 2 - gapX * (list.length - 1) / 2;
      var cards = list.map(function (c, i) {
        var x = PT ? 306 + (i % 2 ? 1 : -1) * 92 * (list.length > 1 ? 1 : 0) : cx0 + i * gapX, y = PT ? 404 + Math.floor(i / 2) * 154 : 342, gw = el("g", { transform: "translate(" + x + " " + y + ")" }, svg), g = el("g", { "data-ov": "the-" + c.id }, gw);
        var bg = el("rect", { x: -CW / 2, y: -CW / 2, width: CW, height: CW, rx: 16, fill: "#fff", stroke: "#c9c3e6", "stroke-width": 3 }, g);
        var s = 30;
        for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) {
          var on = c.cells.some(function (v) { return +v[0] === a && +v[1] === b; });
          el("rect", { x: -45 + a * s, y: -45 + (2 - b) * s, width: s, height: s, fill: on ? "#FCD34D" : "#fff", stroke: on ? "#C9A21A" : "#d8d4ea", "stroke-width": on ? 2 : 1.5 }, g);
        }
        el("rect", { x: -CW / 2 - 6, y: -CW / 2 - 6, width: CW + 12, height: CW + 12, fill: "transparent", "class": "pl-hit" }, g);
        var o = { id: c.id, g: g, bg: bg, x: x, y: y };
        K.drag(g, { tap: function () { touched = true; sel = o.id; paintCards(); K.pop(g); K.changed(); } });
        return o;
      });
      function paintCards() {
        cards.forEach(function (o) {
          var on = sel === o.id;
          o.bg.setAttribute("fill", on ? "#FFF4D0" : "#fff"); o.bg.setAttribute("stroke", on ? "#FCB515" : "#c9c3e6"); o.bg.setAttribute("stroke-width", on ? 7 : 3);
        });
      }

      function draw() {
        var cY = Math.cos(yaw), sY = Math.sin(yaw), cP = Math.cos(pitch), sP = Math.sin(pitch);
        function pr(v) {
          var x = v[0] - ctr[0], y = v[1] - ctr[1], z = v[2] - ctr[2];
          var X = x * cY - y * sY, Yd = x * sY + y * cY;
          return { X: X, Y: -(z * cP + Yd * sP), D: Yd * cP - z * sP };
        }
        var F = [];
        FACES.forEach(function (f) {
          var n = f.n, ny = n[0] * sY + n[1] * cY, vis = ny * (-cP) + n[2] * sP;
          if (vis <= 0.001) return;
          var P2 = f.V.map(pr);
          F.push({ P2: P2, col: f.col, D: P2.reduce(function (a, b) { return a + b.D; }, 0) / 4 });
        });
        var h = pr(arrowPt(0.1, 0)), t = pr(arrowPt(1.15, 0.25));
        /* vừa khung: co lại nếu khối + mũi tên dài hơn khung (không phóng to quá cỡ gốc) */
        var xs = [h.X, t.X], ys = [h.Y, t.Y];
        F.forEach(function (f) { f.P2.forEach(function (p) { xs.push(p.X); ys.push(p.Y); }); });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
        var s = Math.min(58, (FR.w - 44) / Math.max(0.1, x1 - x0), (FR.h - 40) / Math.max(0.1, y1 - y0));
        var ox = FR.x + FR.w / 2 - (x0 + x1) / 2 * s, oy = FR.y + FR.h / 2 - (y0 + y1) / 2 * s;
        function P(p) { return (ox + p.X * s).toFixed(1) + " " + (oy + p.Y * s).toFixed(1); }
        ly.innerHTML = "";
        F.sort(function (a, b) { return b.D - a.D; }).forEach(function (f) {
          el("path", { d: "M" + f.P2.map(P).join(" L") + "Z", fill: f.col, stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, ly);
        });
        var HX = ox + h.X * s, HY = oy + h.Y * s, TX = ox + t.X * s, TY = oy + t.Y * s, an = Math.atan2(HY - TY, HX - TX), L = Math.hypot(HX - TX, HY - TY);
        if (L > 6) {
          el("line", { x1: TX.toFixed(1), y1: TY.toFixed(1), x2: HX.toFixed(1), y2: HY.toFixed(1), stroke: "#361D46", "stroke-width": 4.5, "stroke-linecap": "round" }, ly);
          var hl = Math.min(18, L * 0.6);
          el("path", { d: "M" + HX.toFixed(1) + " " + HY.toFixed(1) + " L" + (HX - hl * Math.cos(an - 0.45)).toFixed(1) + " " + (HY - hl * Math.sin(an - 0.45)).toFixed(1) +
            " L" + (HX - hl * Math.cos(an + 0.45)).toFixed(1) + " " + (HY - hl * Math.sin(an + 0.45)).toFixed(1) + "Z", fill: "#361D46", stroke: "#361D46", "stroke-width": 2, "stroke-linejoin": "round" }, ly);
        } else {
          el("circle", { cx: HX.toFixed(1), cy: HY.toFixed(1), r: 7, fill: "#361D46" }, ly);   // nhìn thẳng vào mũi tên
        }
      }
      K.frame(function (dt) {
        var t = (performance.now() - t0) / 1000, ch = false;
        if (!touched && !K.reduced && t < 3.2) { yaw = YAW0 + 0.3 * Math.sin(t * 2.4) * Math.max(0, 1 - t / 3.2); ch = true; }
        if (spin > 0) { var a = Math.min(spin, dt * 0.0057); spin -= a; yaw += a; ch = true; }
        if (ch) draw();
      });
      return {
        reset: function (initial) {
          yaw = YAW0; pitch = PITCH0; spin = 0; touched = false; t0 = performance.now(); g0 = null;
          if (initial) {
            sel = cards.some(function (o) { return o.id === K.saved; }) ? K.saved : null;
            if (!sel) K.cue(cards.map(function (o) { return o.g; }));
          }
          paintCards(); draw();
        },
        played: function () { if (!K.reduced) spin = Math.PI * 2; if (sel) cards.forEach(function (o) { if (o.id === sel) K.pop(o.g); }); },
        getValue: function () { return sel; },
        isComplete: function () { return !!sel; },
        state: function () { return { sel: sel, yaw: +yaw.toFixed(2), pitch: +pitch.toFixed(2), cards: cards.map(function (o) { return { id: o.id, x: o.x, y: o.y }; }), frame: FR }; }
      };
    }
  });
})();
