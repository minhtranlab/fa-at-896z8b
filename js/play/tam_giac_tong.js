/* 💻 #219 (D119, D120) · kind "tam_giac_tong" – TAM GIÁC TỔNG (khuôn K13B). Ý cơ chế Matific CC05, hình tự vẽ.
   play: {kind:"tam_giac_tong", dich:S, o:[6 ô: số đã cho | "b1"…], the:[{id:"c1", so:3}, …]}   loại câu multi_number: {b1:"3", …}
   · Tam giác: 3 đỉnh + 3 điểm giữa cạnh là vòng tròn; số đích S ở giữa tam giác. Vòng tròn trống (nét đứt) nhận thẻ số.
   · Thẻ số ở khay bên phải: KÉO vào vòng tròn trống (thả gần là vào); kéo ra khỏi vòng tròn → về khay (L3).
     Chạm thẻ (sáng viền) rồi chạm vòng tròn trống cũng đặt được; chạm thẻ đang nằm trong vòng tròn → về khay. Vòng tròn đã có thẻ: thả thẻ khác vào → đổi chỗ.
   · Không báo đúng / sai, không hiện tổng (L2). ↻ = mọi thẻ về khay. Cảnh tự giữ câu trả lời (def.answer). Bản in (__in): vòng tròn trống để viết số. */
(function () {
  "use strict";
  var W = 640, H = 380;
  var DINH = [[200, 50], [120, 190], [40, 330], [200, 330], [360, 330], [280, 190]];   // 0 đỉnh trên, 1 giữa trái, 2 đáy trái, 3 giữa đáy, 4 đáy phải, 5 giữa phải
  Play.register("tam_giac_tong", {
    W: W, H: H, answer: true,
    build: function (K) {
      var svg = K.svg, el = K.el, P = K.play || {}, O = P.o || [], THE = P.the || [], IN = !!P.__in;
      if (O.length !== 6) throw new Error("tam_giac_tong: cần 6 ô");
      var dai = Math.max.apply(null, THE.map(function (t) { return String(t.so).length; }).concat(O.map(function (x) { return typeof x === "number" ? String(x).length : 1; })));
      var R = dai >= 4 ? 36 : dai === 3 ? 33 : 30, FS = dai >= 4 ? 19 : dai === 3 ? 22 : 28;
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": 1 }, svg);
      /* cạnh tam giác */
      el("path", { d: "M" + DINH[0] + " L" + DINH[2] + " L" + DINH[4] + "Z", fill: "#EFEAFB", stroke: "#9C95C6", "stroke-width": 6, "stroke-linejoin": "round" }, svg);
      /* số đích ở giữa (ngôi sao) */
      var sx = 200, sy = 248, sao = "";
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 26 : 50; sao += (i ? "L" : "M") + (sx + rr * Math.cos(a)).toFixed(1) + " " + (sy + rr * Math.sin(a)).toFixed(1); }
      el("path", { d: sao + "Z", fill: "#FFE08A", stroke: "#E0A100", "stroke-width": 3, "stroke-linejoin": "round" }, svg);
      K.text(svg, sx, sy + (dai >= 4 ? 7 : 9), String(P.dich), { "font-size": dai >= 4 ? 20 : 26, "font-weight": 800, fill: "#5B3A00" });
      /* vòng tròn */
      var cho = {};   // id ô → {x, y, the}
      O.forEach(function (x, i) {
        var p = DINH[i];
        if (typeof x === "number") {
          el("circle", { cx: p[0], cy: p[1], r: R, fill: "#fff", stroke: "#6E5AA8", "stroke-width": 4 }, svg);
          K.text(svg, p[0], p[1] + FS * 0.35, String(x), { "font-size": FS, "font-weight": 700, fill: "#361D46" });
        } else {
          var c = el("circle", { cx: p[0], cy: p[1], r: R, fill: "#FFF8DC", stroke: "#C9A227", "stroke-width": 3.5, "stroke-dasharray": "7 6", "data-ov": "o-" + x }, svg);
          cho[x] = { id: x, x: p[0], y: p[1], c: c, the: null };
          if (!IN) K.on(c, "pointerdown", function (e) { if (e.button > 0) return; if (chon && !cho[x].the) { e.preventDefault(); dat(chon, x); boChon(); } });
        }
      });
      /* khay thẻ bên phải: 2 cột */
      var TW = dai >= 4 ? 92 : 76, TH = 60, cot = 2, x0 = 430, y0 = 60;
      el("rect", { x: 400, y: 24, width: 222, height: 332, rx: 18, fill: "#F3F0FA", stroke: "#DCD6F0", "stroke-width": 3, "data-bg": 1 }, svg);
      var the = THE.map(function (t, i) {
        var hx = 511 + ((i % cot) - 0.5) * (TW + 16), hy = y0 + Math.floor(i / cot) * (TH + 30) + TH / 2;
        var g = el("g", { "data-ov": "the-" + t.id, "class": "tg-the" }, svg), gi = el("g", {}, g);   /* gợi ý rung (CSS transform) đặt ở lớp trong – không đè translate */
        var nen = el("rect", { x: -TW / 2, y: -TH / 2, width: TW, height: TH, rx: 14, fill: "#fff", stroke: "#9C95C6", "stroke-width": 3.5 }, gi);
        K.text(gi, 0, FS * 0.36, String(t.so), { "font-size": FS + 2, "font-weight": 800, fill: "#361D46" });
        el("rect", { x: -TW / 2 - 4, y: -TH / 2 - 4, width: TW + 8, height: TH + 8, fill: "transparent", "class": "pl-hit" }, gi);
        var o = { id: t.id, so: t.so, g: g, gi: gi, nen: nen, home: { x: hx, y: hy }, p: { x: hx, y: hy }, o: null, keo: false };
        if (!IN) K.drag(g, {
          start: function () { o.keo = true; K.top(g); boChon(); },
          move: function (p) { o.p = { x: p.x, y: p.y }; },
          drop: function (p) { o.keo = false; var gan = null, d0 = 1e9; for (var k in cho) { var d = Math.hypot(cho[k].x - p.x, cho[k].y - p.y); if (d < d0) { d0 = d; gan = k; } } if (gan && d0 < R + 34) dat(o, gan); else ve(o); },
          tap: function () { if (o.o) { ve(o); boChon(); return; } if (chon === o) { boChon(); return; } boChon(); chon = o; nen.setAttribute("stroke", "#FCB515"); nen.setAttribute("stroke-width", 6); }
        });
        g.setAttribute("transform", "translate(" + hx + " " + hy + ")");
        return o;
      });
      var chon = null;
      function boChon() { if (chon) { chon.nen.setAttribute("stroke", "#9C95C6"); chon.nen.setAttribute("stroke-width", 3.5); } chon = null; }
      function ve(o) { if (o.o) { cho[o.o].the = null; o.o = null; } K.changed(); }
      function dat(o, id) {
        var c = cho[id]; if (!c) return;
        if (c.the && c.the !== o) { var cu = c.the; if (o.o) { cho[o.o].the = cu; cu.o = o.o; } else { cu.o = null; } }
        else if (o.o && o.o !== id) cho[o.o].the = null;
        c.the = o; o.o = id; K.changed();
      }
      K.frame(function (dt) {
        var k = 1 - Math.pow(0.78, dt / 16);
        the.forEach(function (o) {
          if (o.keo) { o.g.setAttribute("transform", "translate(" + o.p.x.toFixed(1) + " " + o.p.y.toFixed(1) + ")"); return; }
          var t = o.o ? { x: cho[o.o].x, y: cho[o.o].y } : o.home;
          o.p.x += (t.x - o.p.x) * k; o.p.y += (t.y - o.p.y) * k;
          var s = o.o ? Math.min(1, (2 * R + 4) / TW) : 1;
          o.g.setAttribute("transform", "translate(" + o.p.x.toFixed(1) + " " + o.p.y.toFixed(1) + ") scale(" + s.toFixed(3) + ")");
        });
      });
      function giaTri() { var v = {}; for (var k in cho) v[k] = cho[k].the ? String(cho[k].the.so) : ""; return v; }
      return {
        reset: function (initial) {
          boChon(); for (var k in cho) cho[k].the = null; the.forEach(function (o) { o.o = null; if (K.reduced || initial) { o.p = { x: o.home.x, y: o.home.y }; } });
          if (initial) {
            var sv = K.saved && typeof K.saved === "object" ? K.saved : {};
            Object.keys(cho).forEach(function (k) { var so = sv[k]; if (so == null || so === "") return; var o = the.filter(function (t) { return !t.o && String(t.so) === String(so); })[0]; if (o) { o.o = k; cho[k].the = o; o.p = { x: cho[k].x, y: cho[k].y }; } });
            if (!IN && K.goiY) K.goiY(the.map(function (o) { return o.gi; }));
          } else K.changed();
        },
        getValue: function () { return giaTri(); },
        isComplete: function () { return Object.keys(cho).every(function (k) { return !!cho[k].the; }); },
        state: function () { var s = {}; for (var k in cho) s[k] = cho[k].the ? cho[k].the.id : ""; return { o: s }; }
      };
    }
  });
})();
