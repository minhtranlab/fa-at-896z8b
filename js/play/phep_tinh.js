/* 🎨 #58A · kind "phep_tinh" + "story" – VIẾT PHÉP TÍNH ☐ ☐ ☐ = ☐ (+ CẢNH kéo/chạm) (DAC-TA-L1 bảng kind + mục "Cảnh"; mẫu mau-L1-game.html pheptinh, SC, moveScene2).
   Lõi nạp file này cho cả 2 kind (play.js bảng FILE: story → phep_tinh).
   ── phep_tinh: type drag_place (slots s1…s4, items n1…n10, cong, tru) + play {"kind":"phep_tinh"[, "scene":"ba_cam","n":9]}.
      · hàng ☐ ☐ ☐ = ☐ TO + 12 thẻ (1–10, +, −) – THẺ DÙNG LẠI ĐƯỢC; chạm thẻ → vào ô kế tiếp (ô kế tiếp viền vàng nhấp nháy); chạm ô → xoá.
      · giá trị {s1:["n9"], s2:["tru"], s3:["n3"], s4:["n6"]} (ô trống = []) – như drag_place cũ, máy chấm 4.4 không đổi.
      · không scene → HÌNH TĨNH của đề (figure 📝: thỏ 4 + 3, bóng bay 3 + 5…) vẽ to trên cảnh; sau Xong các con vật/đồ vật nhảy.
      · scene → CẢNH kéo/chạm vật qua lại TUỲ Ý, không đếm, không báo (như sư tử lớp 3):
          ba_cam n   bà (trái) + đĩa n quả cam, cháu (phải) + đĩa trống → cam sang đĩa cháu
          me_trung n mẹ + đĩa n quả trứng, chảo → trứng vào chảo
          keo a,b    Tú (a kẹo) và Na (b kẹo), bát ở giữa → kẹo vào bát        (để dành – play.a, play.b)
          ga con,me  gà con + gà mẹ, chuồng → vào chuồng                        (để dành – play.con, play.me)
          chim n     n con chim trên cành → bay lên trời
        Chạm vật → bay VÒNG CUNG sang chỗ kia (chạm lại → về); kéo cũng được (thả gần bên nào → về bên đó). Người nét in phẳng (đầu to, mắt chấm, chân que).
      · ↻: vật về chỗ cũ + xoá các ô (như mẫu). Không lộ đáp án.
   ── story: type choice + play {"kind":"story","scene":"me_trung","n":7} – cảnh như trên, đáp án là 4 thẻ chọn (thẻ cũ). ↻ chỉ đưa vật về. */
(function () {
  "use strict";
  var INK = "#2b1d3a", SKIN = "#F2C7A5";

  /* ---------- hình vẽ (mẫu đã duyệt) ---------- */
  function person(K, p, x, y, s, t) {
    var el = K.el, g = el("g", { transform: "translate(" + x + " " + y + ") scale(" + s + ")", "class": "pt-person" }, p);
    el("ellipse", { cx: 0, cy: 150, rx: 36, ry: 6, fill: "#000", opacity: 0.08 }, g);
    el("line", { x1: -10, y1: 104, x2: -12, y2: 146, stroke: INK, "stroke-width": 5, "stroke-linecap": "round" }, g);
    el("line", { x1: 10, y1: 104, x2: 12, y2: 146, stroke: INK, "stroke-width": 5, "stroke-linecap": "round" }, g);
    el("ellipse", { cx: -16, cy: 148, rx: 9, ry: 5, fill: INK }, g); el("ellipse", { cx: 16, cy: 148, rx: 9, ry: 5, fill: INK }, g);
    var dress = t === "ba" ? "#c58bf0" : t === "me" ? "#FF7A59" : "#6FD3FF";
    el("line", { x1: -16, y1: 56, x2: -30, y2: 98, stroke: SKIN, "stroke-width": 6, "stroke-linecap": "round" }, g);
    el("line", { x1: 16, y1: 56, x2: 32, y2: 96, stroke: SKIN, "stroke-width": 6, "stroke-linecap": "round" }, g);
    if (t === "chau") {
      var id = K.uid("ptkp"), cp = el("clipPath", { id: id }, g); el("path", { d: "M-24 46 H24 L28 106 H-28Z" }, cp);
      var b = el("g", { "clip-path": "url(#" + id + ")" }, g);
      el("rect", { x: -30, y: 40, width: 60, height: 70, fill: "#FF7A59" }, b);
      for (var i = 0; i < 4; i++) el("rect", { x: -30, y: 54 + i * 14, width: 60, height: 6, fill: "#FCB515" }, b);
    } else el("path", { d: "M0 42 L40 110 Q0 118 -40 110Z", fill: dress }, g);
    if (t === "ba") [[-12, 80], [10, 72], [18, 98], [-22, 100], [2, 100]].forEach(function (c) { el("circle", { cx: c[0], cy: c[1], r: 3.5, fill: "#fff", opacity: 0.8 }, g); });
    el("rect", { x: -6, y: 32, width: 12, height: 12, fill: SKIN }, g);
    if (t === "ba") el("circle", { cx: 0, cy: -34, r: 14, fill: "#cfcfd8" }, g);
    if (t === "na") { el("circle", { cx: -26, cy: -24, r: 12, fill: INK }, g); el("circle", { cx: 26, cy: -24, r: 12, fill: INK }, g); }
    if (t === "me") el("path", { d: "M-34 6 Q-40 40 -30 52 L-24 10Z M34 6 Q40 40 30 52 L24 10Z", fill: INK }, g);
    el("ellipse", { cx: 0, cy: 2, rx: 33, ry: 31, fill: SKIN }, g);
    el("path", { d: t === "ba" ? "M-34 8 Q-36 -32 0 -30 Q36 -32 34 8 Q30 -14 0 -16 Q-30 -14 -34 8Z" : t === "me" ? "M-35 12 Q-38 -34 0 -32 Q38 -34 35 12 Q28 -12 6 -10 L0 -18 L-6 -10 Q-28 -12 -35 12Z" : "M-35 6 Q-36 -30 0 -28 Q36 -30 35 6 Q20 -8 6 -4 L0 -12 L-6 -4 Q-20 -8 -35 6Z", fill: t === "ba" ? "#cfcfd8" : INK }, g);
    var ey = 12;
    el("circle", { cx: -10, cy: ey, r: 3.2, fill: INK }, g); el("circle", { cx: 10, cy: ey, r: 3.2, fill: INK }, g);
    if (t === "ba") { el("circle", { cx: -10, cy: ey, r: 8, fill: "none", stroke: INK, "stroke-width": 2 }, g); el("circle", { cx: 10, cy: ey, r: 8, fill: "none", stroke: INK, "stroke-width": 2 }, g); el("line", { x1: -2, y1: ey, x2: 2, y2: ey, stroke: INK, "stroke-width": 2 }, g); }
    el("circle", { cx: -20, cy: ey + 10, r: 6, fill: "#FF7A59", opacity: 0.5 }, g); el("circle", { cx: 20, cy: ey + 10, r: 6, fill: "#FF7A59", opacity: 0.5 }, g);
    el("path", { d: "M-5 " + (ey + 13) + " Q0 " + (ey + 18) + " 5 " + (ey + 13), stroke: INK, "stroke-width": 2.2, fill: "none", "stroke-linecap": "round" }, g);
    return g;
  }
  var ART = {
    orange: function (K, p) { var el = K.el, g = el("g", {}, p); el("circle", { r: 13, fill: "#FFA53D", stroke: "#D9822B", "stroke-width": 2.5 }, g); el("path", { d: "M0 -12 q6 -8 12 -4 q-6 6 -12 4Z", fill: "#58B592" }, g); el("circle", { cx: -4, cy: -4, r: 3, fill: "#fff", opacity: 0.5 }, g); return g; },
    egg: function (K, p) { var el = K.el, g = el("g", {}, p); el("ellipse", { rx: 12, ry: 15, fill: "#fff", stroke: "#c9b79c", "stroke-width": 2.5 }, g); el("ellipse", { cx: -4, cy: -5, rx: 3, ry: 4, fill: "#f4efe6" }, g); return g; },
    candy: function (K, p) { var el = K.el, g = el("g", { transform: "scale(1.2)" }, p); el("path", { d: "M-18 -7 L-9 0 L-18 7Z M18 -7 L9 0 L18 7Z", fill: "#D9573A" }, g); el("circle", { r: 10, fill: "#FF7A59", stroke: "#D9573A", "stroke-width": 2 }, g); el("circle", { cx: -3, cy: -3, r: 2.5, fill: "#fff", opacity: 0.7 }, g); return g; },
    hen: function (K, p) { var el = K.el, g = el("g", { transform: "scale(1.35)" }, p); el("ellipse", { cx: 0, cy: 4, rx: 26, ry: 20, fill: "#fff", stroke: "#c9b79c", "stroke-width": 2.5 }, g); el("circle", { cx: 16, cy: -16, r: 12, fill: "#fff", stroke: "#c9b79c", "stroke-width": 2.5 }, g);
      el("path", { d: "M12 -30 q4 -8 8 0 q4 -8 6 2Z", fill: "#FF5A4E" }, g); el("path", { d: "M27 -16 L36 -13 L27 -10Z", fill: "#FCB515" }, g); el("circle", { cx: 19, cy: -18, r: 2.2, fill: "#361D46" }, g); return g; },
    chick: function (K, p) { var el = K.el, g = el("g", { transform: "scale(1.5)" }, p); el("ellipse", { cx: 0, cy: 5, rx: 14, ry: 12, fill: "#FCB515" }, g); el("circle", { cx: 2, cy: -10, r: 9, fill: "#FCB515" }, g); el("circle", { cx: 5, cy: -11, r: 2, fill: "#361D46" }, g); el("path", { d: "M10 -10 L16 -8 L10 -6Z", fill: "#FF7A59" }, g); return g; },
    bird: function (K, p) { var el = K.el, g = el("g", {}, p); el("ellipse", { cx: 0, cy: 0, rx: 16, ry: 12, fill: "#6FD3FF", stroke: "#3a9fcc", "stroke-width": 2.5 }, g); el("circle", { cx: 11, cy: -9, r: 8, fill: "#6FD3FF", stroke: "#3a9fcc", "stroke-width": 2.5 }, g);
      el("path", { d: "M18 -9 L25 -7 L18 -5Z", fill: "#FCB515" }, g); el("circle", { cx: 13, cy: -10, r: 1.8, fill: "#361D46" }, g); el("path", { d: "M-6 -4 q-8 -12 -16 -4 q8 4 16 4Z", fill: "#3a9fcc" }, g); return g; }
  };

  /* ---------- cảnh kéo/chạm vật qua lại: toạ độ trong (y −40…320), gốc dời xuống 40 ---------- */
  var OFF = 40;
  function moveScene(K, root, cfg) {
    var it = [], gap = cfg.gap || 30, rowH = cfg.rowH == null ? 26 : cfg.rowH;
    function L(a, cols, k, gp, rh) { gp = gp || gap; rh = rh == null ? rowH : rh; return { x: a.x - (cols - 1) * gp / 2 + (k % cols) * gp, y: a.y - Math.floor(k / cols) * rh }; }   /* #181: gp / rh riêng từng nhóm (cảnh đt dọc) */
    function lay(now) {
      var t = 0, hc = cfg.groups.map(function () { return 0; });
      it.forEach(function (o) {
        var G = cfg.groups[o.gi], p = o.side ? L(cfg.to, cfg.toCols || 5, t++, cfg.toGap, cfg.toRowH) : L(G.at, G.cols || 5, hc[o.gi]++, G.gap, G.rowH);
        if (now) o.m.set(p.x, p.y); else o.m.to(p.x, p.y, { arc: 40 });
      });
    }
    function d2(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    cfg.groups.forEach(function (G, gi) {
      for (var i = 0; i < G.n; i++) (function () {
        var g = K.el("g", { "class": "pl-thing" }, root);
        K.el("circle", { r: G.hit || 22, fill: "transparent", "class": "pl-hit" }, g);
        var art = ART[G.art](K, G.sc ? K.el("g", { transform: "scale(" + G.sc + ")" }, g) : g), o = { g: g, art: art, gi: gi, side: 0, m: K.mover(g, G.at.x, G.at.y) };
        K.drag(g, {
          tap: function () { o.side = 1 - o.side; lay(); },
          start: function () { o.m.drag = true; K.top(g); },
          move: function (p) { o.m.x = p.x; o.m.y = p.y - OFF; },
          drop: function (p) { o.m.drag = false; var q = { x: p.x, y: p.y - OFF }; o.side = d2(q, cfg.to) < d2(q, G.at) ? 1 : 0; lay(); }
        });
        it.push(o);
      })();
    });
    lay(true);
    /* #181 (đt dọc): vùng đĩa / bát to là đích chạm lớn – chạm đĩa bên trái = một vật sang bên kia, chạm bên kia = một vật về */
    (cfg.zones || []).forEach(function (z) {
      var r = K.el("rect", { x: z.x, y: z.y, width: z.w, height: z.h, rx: 18, fill: "transparent", "class": "pt-zone" }, root);
      if (it[0]) root.insertBefore(r, it[0].g);
      r.addEventListener("click", function () { var c = it.filter(function (o) { return o.side === z.side; }); if (!c.length) return; c[c.length - 1].side = 1 - z.side; lay(); });
    });
    return {
      reset: function () { it.forEach(function (o) { o.side = 0; }); lay(); },
      moved: function () { return it.filter(function (o) { return o.side; }).length; },
      things: function () { return it.map(function (o) { return o.g; }); },
      hop: function () { it.filter(function (o) { return o.side; }).forEach(function (o, i) { K.later(function () { K.pop(o.art); }, i * 60); }); }
    };
  }
  var SCENES = {
    ba_cam: function (K, root, P) {
      var el = K.el, n = P.n || 9;
      el("rect", { x: 0, y: 250, width: 600, height: 90, fill: "#dff2e8", "data-bg": 1 }, root);
      person(K, root, 92, 120, 1, "ba"); person(K, root, 520, 160, 0.78, "chau");
      [212, 392].forEach(function (cx) { el("ellipse", { cx: cx, cy: 292, rx: 88, ry: 16, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 4 }, root); });
      return moveScene(K, root, { groups: [{ n: n, art: "orange", at: { x: 212, y: 282 } }], to: { x: 392, y: 282 }, gap: 30, rowH: 24 });
    },
    me_trung: function (K, root, P) {
      var el = K.el, n = P.n || 5;
      el("rect", { x: 0, y: 250, width: 600, height: 90, fill: "#f6efe4", "data-bg": 1 }, root);
      person(K, root, 92, 120, 1, "me");
      el("ellipse", { cx: 232, cy: 292, rx: 88, ry: 16, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 4 }, root);
      el("rect", { x: 500, y: 276, width: 86, height: 12, rx: 6, fill: "#361D46" }, root);
      el("ellipse", { cx: 430, cy: 286, rx: 82, ry: 22, fill: "#4a4a5a" }, root); el("ellipse", { cx: 430, cy: 282, rx: 70, ry: 15, fill: "#6a6a7a" }, root);
      return moveScene(K, root, { groups: [{ n: n, art: "egg", at: { x: 232, y: 280 }, cols: 4 }], to: { x: 430, y: 276 }, toCols: 4, gap: 30, rowH: 26 });
    },
    keo: function (K, root, P) {
      var el = K.el, a = P.a != null ? P.a : P.n || 3, b = P.b != null ? P.b : 2;
      el("rect", { x: 0, y: 250, width: 600, height: 90, fill: "#f1eefc", "data-bg": 1 }, root);
      person(K, root, 80, 130, 0.8, "chau"); person(K, root, 520, 130, 0.8, "na");
      el("ellipse", { cx: 300, cy: 290, rx: 96, ry: 22, fill: "#fff", stroke: "#c9c3e6", "stroke-width": 4 }, root); el("ellipse", { cx: 300, cy: 286, rx: 72, ry: 12, fill: "#f4f2fc" }, root);
      return moveScene(K, root, { groups: [{ n: a, art: "candy", at: { x: 130, y: 300 }, cols: 4 }, { n: b, art: "candy", at: { x: 470, y: 300 }, cols: 4 }], to: { x: 300, y: 282 }, toCols: 5, gap: 40, rowH: 24 });
    },
    ga: function (K, root, P) {
      var el = K.el, c = P.con != null ? P.con : P.n || 3, h = P.me != null ? P.me : 1;
      el("rect", { x: 0, y: 220, width: 600, height: 120, fill: "#f2ead2", "data-bg": 1 }, root);
      el("path", { d: "M410 120 L500 70 L590 120 V290 H410Z", fill: "#c99a62", stroke: "#8b6a4a", "stroke-width": 4 }, root);
      el("rect", { x: 440, y: 170, width: 120, height: 120, rx: 8, fill: "#8b6a4a" }, root);
      return moveScene(K, root, { groups: [{ n: c, art: "chick", at: { x: 150, y: 280 }, cols: 5, hit: 26 }, { n: h, art: "hen", at: { x: 320, y: 268 }, cols: 1, hit: 34 }], to: { x: 500, y: 262 }, toCols: 2, gap: 52, rowH: 50 });
    },
    chim: function (K, root, P) {
      var el = K.el, n = P.n || 8;
      el("rect", { x: 0, y: -40, width: 600, height: 380 + BAND, fill: "#e6f6ff", "data-bg": 1 }, root);   // #63: trời phủ cả dải ô
      el("path", { d: "M0 228 Q220 206 420 232", stroke: "#8b6a4a", "stroke-width": 12, fill: "none", "stroke-linecap": "round" }, root);
      el("path", { d: "M410 226 q20 -22 46 -14", stroke: "#58B592", "stroke-width": 8, fill: "none" }, root);
      return moveScene(K, root, { groups: [{ n: n, art: "bird", at: { x: 220, y: 200 }, cols: Math.min(9, n) }], to: { x: 480, y: 40 }, toCols: 3, gap: 44, rowH: -40 });
    }
  };
  /* #181 (Minh chốt 25/12, 180-9 ⭐): CẢNH RIÊNG CHO ĐIỆN THOẠI DỌC – khung 360 × 240 (+ dải ô 96) thay 600 × 360 (+136):
     cảnh cũ thu còn ~0,58 nên vật chỉ ~25 px. Cảnh dọc: vật to hơn (đích chạm ≥ 44 px khi ít vật), nội dung giữ nguyên (cùng số vật, cùng người, cùng chỗ đến).
     Nhiều vật (≥ 12) thì khoảng cách tự co cho vừa; đĩa / bát là đích chạm lớn (chạm đĩa = một vật sang bên kia). */
  var DT_W = 360, DT_PIC = 240, DT_BAND = 96;
  function dtGap(n, cols, w, h, max) { cols = Math.max(1, Math.min(cols, n)); var rows = Math.ceil(n / cols); return Math.min(max || 54, w / cols, h / rows); }
  function dtCols(n, w, h, max) { var best = 1, bg = 0; for (var c = 1; c <= n; c++) { var g = dtGap(n, c, w, h, max); if (g > bg + 0.01) { bg = g; best = c; } } return best; }
  var SCENES_DT = {
    chim: function (K, root, P) {
      var el = K.el, n = P.n || 8, cols = Math.ceil(n / 2), g = dtGap(n, cols, 290, 120, 56);
      el("rect", { x: 0, y: -40, width: DT_W, height: DT_PIC + DT_BAND, fill: "#e6f6ff", "data-bg": 1 }, root);
      el("path", { d: "M14 200 L18 70", stroke: "#8b6a4a", "stroke-width": 14, fill: "none", "stroke-linecap": "round", "data-bg": 1 }, root);   // thân cây (đáy trái, dưới nút ↻)
      el("path", { d: "M16 164 Q170 152 330 166", stroke: "#8b6a4a", "stroke-width": 11, fill: "none", "stroke-linecap": "round", "data-bg": 1 }, root);
      if (n > cols) el("path", { d: "M17 104 Q160 92 316 106", stroke: "#8b6a4a", "stroke-width": 9, fill: "none", "stroke-linecap": "round", "data-bg": 1 }, root);
      el("path", { d: "M322 162 q16 -20 34 -10", stroke: "#58B592", "stroke-width": 7, fill: "none", "data-bg": 1 }, root);
      var tc = Math.min(n, 5), tg = Math.min(50, 240 / tc);
      return moveScene(K, root, { groups: [{ n: n, art: "bird", at: { x: 176, y: 145 }, cols: cols, gap: g, rowH: 60, hit: Math.min(27, g / 2), sc: 1.35 }],
        to: { x: 220, y: -12 }, toCols: tc, toGap: tg, toRowH: -44 });
    },
    keo: function (K, root, P) {
      var el = K.el, a = P.a != null ? P.a : P.n || 3, b = P.b != null ? P.b : 2, n = a + b;
      el("rect", { x: 0, y: 140, width: DT_W, height: 60, fill: "#f1eefc", "data-bg": 1 }, root);
      person(K, root, 32, 40, 0.5, "chau"); person(K, root, 328, 40, 0.5, "na");
      var ga = dtGap(a, 2, 116, 112, 54), gb = dtGap(b, 2, 116, 112, 54), ca = a > 4 ? Math.min(3, a) : Math.min(2, a), cb = b > 4 ? Math.min(3, b) : Math.min(2, b);
      ga = dtGap(a, ca, 116, 112, 54); gb = dtGap(b, cb, 116, 112, 54);
      var tc = dtCols(n, 300, 96, 54), tg = dtGap(n, tc, 300, 96, 54);
      el("ellipse", { cx: 180, cy: 182, rx: 172, ry: 16, fill: "#fff", stroke: "#c9c3e6", "stroke-width": 4, "data-bg": 1 }, root); el("ellipse", { cx: 180, cy: 179, rx: 140, ry: 8, fill: "#f4f2fc", "data-bg": 1 }, root);
      return moveScene(K, root, { groups: [{ n: a, art: "candy", at: { x: 118, y: 56 }, cols: ca, gap: ga, rowH: ga, hit: Math.min(27, ga / 2), sc: 1.05 },
        { n: b, art: "candy", at: { x: 242, y: 56 }, cols: cb, gap: gb, rowH: gb, hit: Math.min(27, gb / 2), sc: 1.05 }],
        to: { x: 180, y: 166 }, toCols: tc, toGap: tg, toRowH: tg * 0.96 });
    },
    ba_cam: function (K, root, P) {
      var el = K.el, n = P.n || 9, c = dtCols(n, 172, 176, 54), g = dtGap(n, c, 172, 176, 54);
      el("rect", { x: 0, y: 140, width: DT_W, height: 60, fill: "#dff2e8", "data-bg": 1 }, root);
      person(K, root, 150, -28, 0.3, "ba"); person(K, root, 214, -22, 0.27, "chau");
      [94, 266].forEach(function (cx) { el("ellipse", { cx: cx, cy: 186, rx: 88, ry: 12, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 4, "data-bg": 1 }, root); });
      var y0 = 172, rows = Math.ceil(n / c);
      return moveScene(K, root, { groups: [{ n: n, art: "orange", at: { x: 94, y: y0 }, cols: c, gap: g, rowH: g, hit: Math.min(27, g / 2), sc: Math.min(1.45, g / 30) }],
        to: { x: 266, y: y0 }, toCols: c, toGap: g, toRowH: g,
        zones: [{ x: 4, y: y0 - rows * g + g / 2 - 6, w: 176, h: rows * g + 20, side: 0 }, { x: 180, y: y0 - rows * g + g / 2 - 6, w: 176, h: rows * g + 20, side: 1 }] });
    }
  };
  function dtScene(q) { var P = q.play || {}; return P.kind === "phep_tinh" && !!(P.scene && SCENES_DT[P.scene]) && innerWidth <= 600 && innerHeight > innerWidth; }
  function figVB(q) { var m = /viewBox="([\d.\s-]+)"/.exec((q.figure && q.figure.svg) || ""); var v = m ? m[1].trim().split(/\s+/).map(Number) : null; return v && v.length === 4 && v[2] > 0 && v[3] > 0 ? v : null; }
  var FIGX = 92, FIGW = 492;   // hình tĩnh: chừa góc trên trái cho ↻
  /* #63 (M26): hàng ô ☐ ☐ ☐ = ☐ nằm TRONG tranh – dải BAND đơn vị dưới đáy cảnh (story: không có dải, đáp án là thẻ chọn) */
  var BAND = 136;
  function picH(q) {
    var P = q.play || {};
    if (dtScene(q)) return DT_PIC;
    if (P.scene && SCENES[P.scene]) return 360;
    var vb = figVB(q);
    return vb ? Math.round(FIGW * vb[3] / vb[2] + 36) : 200;
  }
  function sizeOf(q) { var dt = dtScene(q); return { W: dt ? DT_W : 600, H: picH(q) + (q.play && q.play.kind === "phep_tinh" ? (dt ? DT_BAND : BAND) : 0) }; }
  /* vẽ cảnh (động hoặc tĩnh) → {reset, moved, things, hop} */
  function drawScene(K) {
    var P = K.play, svg = K.svg, el = K.el, q = K.q, H = sizeOf(q).H, dt = dtScene(q);   // nền phủ cả dải ô (#63)
    el("rect", { x: 0, y: 0, width: dt ? DT_W : 600, height: H, fill: "--p-paper", "data-bg": 1 }, svg);
    if (dt) { var rootD = el("g", { transform: "translate(0 " + OFF + ")" }, svg); return SCENES_DT[P.scene](K, rootD, P); }
    if (P.scene && SCENES[P.scene]) {
      var root = el("g", { transform: "translate(0 " + OFF + ")" }, svg);
      return SCENES[P.scene](K, root, P);
    }
    if (q.figure && q.figure.svg && window.Canh && Canh.kit && Canh.kit.nestFig) {
      var vb = figVB(q) || [0, 0, 600, 160], h = FIGW * vb[3] / vb[2];
      var wrap = el("g", { "class": "pt-fig" }, svg);
      wrap.innerHTML = Canh.kit.nestFig(q.figure.svg, FIGX, 18, FIGW, h.toFixed(1), "pt-still");
      Array.prototype.forEach.call(wrap.querySelectorAll("rect"), function (r) { if (!r.closest(".obj")) r.setAttribute("data-bg", 1); });
      var objs = Array.prototype.slice.call(wrap.querySelectorAll(".obj"));
      return {
        reset: function () {}, moved: function () { return 0; }, things: function () { return []; },
        hop: function () { objs.forEach(function (o, i) { K.later(function () { o.classList.remove("pt-hop"); void o.getBBox(); o.classList.add("pt-hop"); }, i * 60); }); }
      };
    }
    return { reset: function () {}, moved: function () { return 0; }, things: function () { return []; }, hop: function () {} };
  }
  function css(K) {
    K.style("phep_tinh", [
      ".pt-hop { animation: pt-hop .45s ease-in-out 2; transform-box: fill-box; transform-origin: bottom; } @keyframes pt-hop { 50% { transform: translateY(-14px); } }",
      /* #63: ô trong tranh (SVG) – ô kế tiếp viền vàng nhấp nháy */
      ".pt-bx { cursor: pointer; } .pt-bx.nx > rect { animation: pt-nx 1s ease-in-out infinite; } @keyframes pt-nx { 50% { stroke-opacity: .35; } }",
      "@media (prefers-reduced-motion: reduce) { .pt-bx.nx > rect { animation: none; } }",
      ".pt-panel { display: flex; flex-direction: column; align-items: center; font-family: var(--f-kid); }",
      ".pt-keys { display: grid; grid-template-columns: repeat(6, var(--pk)); gap: 9px; --pk: clamp(46px, 12.6vw, 56px); }",
      ".l1-pk { width: var(--pk); height: var(--pk); border-radius: 50%; background: var(--c-white); color: var(--c-night); border: 3px solid var(--c-white);",
      "  font: 800 calc(var(--pk) * .46)/1 var(--f-kid); box-shadow: var(--stk-shadow-sm); padding: 0; cursor: pointer; touch-action: manipulation; }",
      ".l1-pk.op { background: var(--c-cyan); }",
      ".l1-pk:active { transform: translateY(3px); }",
      ".pt-pop { animation: pl-pop .3s ease-out; }",
      /* #63 (M26): bàn phím ngoài tranh, TO, bên phải (iPad / máy tính) – đt dọc: dưới tranh, vẫn to */
      "@media (orientation: landscape) and (min-height: 600px) { .pt-keys { grid-template-columns: repeat(4, var(--pk)); --pk: clamp(64px, 10.5vh, 96px); gap: clamp(10px, 1.6vh, 16px); } }",
      "@media (max-height: 700px) and (orientation: portrait) { .pt-keys { --pk: clamp(44px, 12.4vw, 52px); gap: 8px; } }"
    ].join("\n"));
  }

  Play.register("phep_tinh", {
    answer: true,
    size: sizeOf,
    build: function (K) {
      css(K);
      var q = K.q, el = K.h, SL = (q.slots || []).map(function (s) { return s.id; });
      if (SL.length < 2 || !(q.items || []).length) throw new Error("phep_tinh: thiếu ô/thẻ");
      var txt = {}; (q.items || []).forEach(function (i) { txt[i.id] = i.text; });
      var isOp = function (id) { return /^[+−\-×:]$/.test(String(txt[id] || "").trim()); };
      var sc = drawScene(K), fill = {};
      /* #63 (M26): hàng ô ☐ ☐ ☐ = ☐ vẽ TRONG tranh (dải dưới đáy cảnh, SVG – co giãn cùng tranh, không bao giờ bị khuất);
         chạm ô → xoá. 12 thẻ (HTML) ở ngoài tranh: bên phải (màn ngang) / dưới tranh (đt dọc). */
      var DT = dtScene(q), SWd = DT ? DT_W : 600, BD = DT ? DT_BAND : BAND;   /* #181: đt dọc – dải ô hẹp (ô 64) */
      var Y0 = picH(q), BW = DT ? 64 : 100, GAP = DT ? 12 : 14, EQW = DT ? 34 : 44, nb = SL.length;
      var rowW = nb * BW + (nb - 2) * GAP + EQW + 2 * GAP, x = (SWd - rowW) / 2, by = Y0 + (BD - BW) / 2 - 4, boxes = {};
      K.el("rect", { x: DT ? 6 : 14, y: Y0 + 2, width: SWd - (DT ? 12 : 28), height: BD - 12, rx: 22, fill: "#EEF0FB", "data-bg": 1, "class": "pt-band" }, K.svg);
      SL.forEach(function (s, i) {
        if (i === nb - 1) { K.text(K.svg, x + EQW / 2, by + BW / 2 + (DT ? 13 : 18), "=", { "font-size": DT ? 40 : 58, "class": "pl-txt pt-eqs" }); x += EQW + GAP; }
        var g = K.el("g", { "class": "pt-bx l1-pbx", "data-s": s, role: "button", "aria-label": "Ô " + (i + 1), transform: "translate(" + x + " " + by + ")" }, K.svg);
        K.el("rect", { x: 0, y: 0, width: BW, height: BW, rx: DT ? 14 : 18, fill: "#fff", stroke: "#c9c3e6", "stroke-width": 4 }, g);
        var t = K.text(g, BW / 2, BW / 2 + (DT ? 16 : 24), "", { "font-size": DT ? 44 : 68 });
        g.addEventListener("click", function () { if (fill[s]) { delete fill[s]; paint(); K.changed(); } });
        boxes[s] = { g: g, r: g.firstChild, t: t };
        x += BW + GAP;
      });
      var keys = el("div.pt-keys");
      (q.items || []).forEach(function (it) {
        var k = el("button.l1-pk" + (isOp(it.id) ? ".op" : ""), { type: "button", "data-id": it.id, "aria-label": it.text }, it.text);
        k.addEventListener("click", function () {
          if (k._keo) { k._keo = false; return; }
          var s = SL.filter(function (x) { return !fill[x]; })[0]; if (!s) return;
          fill[s] = it.id; paint(); K.changed();
          K.pop(boxes[s].r);
        });
        /* #174 rà lỗi lặp K04 "Kéo thả được không bên cạnh bấm": KÉO thẻ số / dấu thả vào ô nào → vào ô đó (bấm vẫn như cũ: vào ô kế tiếp) */
        k.style.touchAction = "none";
        k.addEventListener("pointerdown", function (e) {
          if (e.button > 0) return; var x0 = e.clientX, y0 = e.clientY, gh = null, id = e.pointerId;
          function mv(ev) { if (ev.pointerId !== id) return; if (!gh && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
            if (!gh) { gh = k.cloneNode(true); gh.style.cssText = "position:fixed;left:0;top:0;z-index:70;pointer-events:none;opacity:.92;margin:0"; document.body.appendChild(gh); }
            var r = k.getBoundingClientRect(); gh.style.width = r.width + "px"; gh.style.height = r.height + "px"; gh.style.transform = "translate(" + (ev.clientX - r.width / 2) + "px," + (ev.clientY - r.height / 2) + "px)"; }
          function up(ev) { if (ev.pointerId !== id) return; window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
            if (!gh) return; gh.remove(); k._keo = true; setTimeout(function () { k._keo = false; }, 0);
            var t = document.elementFromPoint(ev.clientX, ev.clientY), bx = t && t.closest && t.closest(".pt-bx"), s = bx && bx.getAttribute("data-s");
            if (s && boxes[s]) { fill[s] = it.id; paint(); K.changed(); K.pop(boxes[s].r); } }
          window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
        });
        keys.appendChild(k);
      });
      K.panel.appendChild(el("div.pt-panel", keys));
      function paint() {
        var nx = SL.filter(function (x) { return !fill[x]; })[0];
        SL.forEach(function (s) {
          var b = boxes[s], op = !!fill[s] && isOp(fill[s]);
          b.t.textContent = fill[s] ? txt[fill[s]] : "";
          b.t.style.fill = op ? "#1a8fc0" : "";
          b.g.classList.toggle("nx", s === nx);
          b.r.setAttribute("stroke", s === nx ? "#FCB515" : "#c9c3e6");
        });
      }
      K.cue(sc.things());
      return {
        getValue: function () { var o = {}; SL.forEach(function (s) { o[s] = fill[s] ? [fill[s]] : []; }); return o; },
        isComplete: function () { return SL.every(function (s) { return !!fill[s]; }); },
        reset: function (initial) {
          fill = {};
          if (initial) { if (K.saved && typeof K.saved === "object") SL.forEach(function (s) { var id = (K.saved[s] || [])[0]; if (id && txt[id] != null) fill[s] = id; }); }
          else { sc.reset(); K.changed(); }
          paint();
        },
        played: function () { sc.hop(); },
        state: function () { return { moved: sc.moved(), fill: Object.assign({}, fill) }; }
      };
    }
  });

  Play.register("story", {
    size: sizeOf,
    build: function (K) {
      css(K);
      var sc = drawScene(K);
      K.cue(sc.things());
      return {
        reset: function (initial) { if (!initial) sc.reset(); },
        played: function () { sc.hop(); },
        state: function () { return { moved: sc.moved() }; }
      };
    }
  });
})();
