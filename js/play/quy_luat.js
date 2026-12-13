/* 🎨 #58B · kind "quy_luat" – lớp 1 HÌNH THEO QUY LUẬT (DAC-TA-L1 ✅ 13/12; mẫu mau-L1-game.html "quyLuat").
   play: {kind:"quy_luat"}   loại câu tap (đáp án = id thẻ hình, giữ nguyên JSON 📝)
   · dãy hình đọc từ `figure`: .shp[data-shape] (tron / vuong / tamgiac) theo thứ tự trái → phải, ô ? = rect.hoi.
   · thẻ hình đọc từ choices[].svg .shp[data-shape]. Hình nằm dưới đất; chạm → bay vòng cung lên ô ?; chạm lại → về. Kéo cũng được.
   · KHÔNG loé sáng (DAC-TA). Không chữ nào trong cảnh. Góc trên trái trống cho ↻. Sau Xong: dãy hình nhảy sóng. */
(function () {
  "use strict";
  var W = 600, H = 370;
  var CSS =
    ".play-quy-luat .ql-hop{transform-box:fill-box;transform-origin:bottom;animation:ql-hop .45s ease-in-out 2}" +
    "@keyframes ql-hop{50%{transform:translateY(-22px)}}" +
    "@media (prefers-reduced-motion:reduce){.play-quy-luat .ql-hop{animation:none}}";

  function cx(n) {
    if (n.tagName === "circle") return +n.getAttribute("cx");
    if (n.tagName === "rect") return +n.getAttribute("x") + (+n.getAttribute("width") || 0) / 2;
    var p = (n.getAttribute("points") || "").trim().split(/[\s,]+/).map(Number), s = 0, k = 0;
    for (var i = 0; i < p.length; i += 2) { s += p[i]; k++; }
    return k ? s / k : 0;
  }
  function shapesOf(svgText) {
    if (!svgText) return [];
    var d = new DOMParser().parseFromString(svgText, "image/svg+xml");
    return Array.prototype.map.call(d.querySelectorAll(".shp[data-shape]"), function (n) { return { k: n.getAttribute("data-shape"), x: cx(n) }; })
      .sort(function (a, b) { return a.x - b.x; }).map(function (o) { return o.k; });
  }
  function shp(K, p, k) {
    var g = K.el("g", {}, p), el = K.el;
    if (k === "vuong") el("rect", { x: -26, y: -26, width: 52, height: 52, rx: 4, fill: "#6FD3FF", stroke: "#3a9fcc", "stroke-width": 4 }, g);
    else if (k === "tamgiac") el("path", { d: "M0 -30 L30 24 L-30 24Z", fill: "#7fcf9e", stroke: "#3E9474", "stroke-width": 4, "stroke-linejoin": "round" }, g);
    else el("circle", { r: 28, fill: "#FF9F86", stroke: "#D9573A", "stroke-width": 4 }, g);
    return g;
  }

  Play.register("quy_luat", {
    W: W, H: H, answer: true,   // #58A: kind tự giữ câu trả lời
    build: function (K) {
      K.style("quy_luat", CSS);
      var svg = K.svg, el = K.el, q = K.q;
      var seq = shapesOf(q.figure && q.figure.svg);
      var CH = (q.choices || []).map(function (c) { return { id: c.id, k: shapesOf(c.svg)[0] }; }).filter(function (c) { return c.k; });
      if (seq.length < 2 || seq.length > 7 || CH.length < 2) throw new Error("quy_luat: không đọc được hình");
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": "1" }, svg);
      /* hàng dãy hình + ô ? (nét đứt) ở cuối */
      el("rect", { x: 20, y: 98, width: 560, height: 96, rx: 20, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 4, "data-bg": "1" }, svg);
      var nAll = seq.length + 1, step = Math.min(77, 480 / (nAll - 1)), x0 = 536 - (nAll - 1) * step;
      var seqG = seq.map(function (k, i) {
        var o = el("g", { transform: "translate(" + (x0 + i * step) + " 146)", "data-ov": "day" }, svg);
        var g = shp(K, o, k); g.classList.add("ql-bn"); return g;
      });
      var ring = el("rect", { x: 500, y: 110, width: 72, height: 72, rx: 12, fill: "none", stroke: "#9c95c6", "stroke-width": 4, "stroke-dasharray": "8 7" }, svg);
      var slot = { x: 536, y: 146 };
      /* thẻ hình dưới đất */
      el("rect", { x: 90, y: 252, width: 420, height: 100, rx: 24, fill: "#eef0fb", "data-bg": "1" }, svg);
      var gap = Math.min(120, 330 / Math.max(1, CH.length - 1));
      var sel = null;
      var cards = CH.map(function (c, i) {
        var g = el("g", { "data-ov": "the" }, svg);
        shp(K, g, c.k);
        el("circle", { r: 40, fill: "transparent", "class": "pl-hit" }, g);
        var home = { x: 300 + (i - (CH.length - 1) / 2) * gap, y: 302 };
        var o = { id: c.id, g: g, home: home, p: { x: home.x, y: home.y }, drag: false };
        K.drag(g, {
          start: function () { o.drag = true; K.top(g); },
          move: function (p) { o.p = { x: p.x, y: p.y }; },
          drop: function (p) { o.drag = false; if (Math.hypot(p.x - slot.x, p.y - slot.y) < 70) choose(o.id); else if (sel === o.id) choose(null); },
          tap: function () { choose(sel === o.id ? null : o.id); }
        });
        return o;
      });
      function choose(id) { sel = id; K.changed(); }
      K.frame(function (dt) {
        var k = 1 - Math.pow(0.78, dt / 16);
        cards.forEach(function (o) {
          var t = sel === o.id ? slot : o.home;
          if (!o.drag) { o.p.x += (t.x - o.p.x) * k; o.p.y += (t.y - o.p.y) * k; }
          var d = o.drag ? 0 : Math.hypot(t.x - o.p.x, t.y - o.p.y);
          o.g.setAttribute("transform", "translate(" + o.p.x.toFixed(1) + " " + (o.p.y - Math.min(50, d * 0.3)).toFixed(1) + ")");
        });
        ring.setAttribute("opacity", sel ? 0 : 1);
      });
      return {
        reset: function (initial) {
          if (initial) { sel = CH.some(function (c) { return c.id === K.saved; }) ? K.saved : null; cards.forEach(function (o) { if (o.id === sel) o.p = { x: slot.x, y: slot.y }; }); }
          else choose(null);
        },
        getValue: function () { return sel; },
        isComplete: function () { return !!sel; },
        played: function () {
          var list = seqG.slice(), on = cards.filter(function (o) { return o.id === sel; })[0];
          if (on) list.push(on.g.firstChild);
          list.forEach(function (g, i) { g.classList.remove("ql-hop"); g.style.animationDelay = i * 90 + "ms"; void g.getBBox(); g.classList.add("ql-hop"); });
        },
        state: function () { return { sel: sel, seq: seq, cards: cards.map(function (o) { return { id: o.id, x: Math.round(o.p.x), y: Math.round(o.p.y) }; }) }; }
      };
    }
  });
})();
