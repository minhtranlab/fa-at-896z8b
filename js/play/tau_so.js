/* 🎨 #58B · kind "tau_so" – lớp 1 DÃY SỐ CÒN THIẾU = ĐOÀN TÀU (DAC-TA-L1 ✅ 13/12; mẫu thiet-ke/tro-choi/mau-L1/mau-L1-game.html "tau").
   play: {kind:"tau_so"}   loại câu choice (đáp án = id thẻ, giữ nguyên JSON 📝)
   · dãy đọc từ `figure`: rect.the[data-v] (số) và rect.the.hoi (toa trống), theo thứ tự trái → phải.
   · đầu máy có khói; toa có số = xanh có bánh; toa trống = khung nét đứt KHÔNG bánh.
   · 4 thẻ đáp án = toa tàu CÙNG MÀU XANH, có bánh, nằm dưới đất. Chạm thẻ → bay vòng cung đúng vào chỗ toa trống; chạm lại → về đất.
     Kéo cũng được (thả gần toa trống = chọn, thả chỗ khác = về). Cảnh CHÍNH là chỗ trả lời (def.answer – lõi #58A).
   · không chữ nào ngoài số; góc trên trái để trống cho ↻. Sau Xong: tàu chạy đi rồi về (~1,1 s). */
(function () {
  "use strict";
  var W = 600, H = 420;
  var CSS =
    "@keyframes l1b-glow{50%{filter:drop-shadow(0 0 7px #FCB515) drop-shadow(0 0 3px #FCB515)}}" +
    ".play-tau-so .l1b-cue{animation:l1b-glow 1.2s ease-in-out 3}" +
    ".play-tau-so .ts-puff{transform-box:fill-box;transform-origin:center;animation:ts-puff 2.4s ease-out infinite;opacity:0}" +
    "@keyframes ts-puff{0%{transform:translate(0,0) scale(.5);opacity:.7}100%{transform:translate(16px,-28px) scale(1.5);opacity:0}}" +
    "@media (prefers-reduced-motion:reduce){.play-tau-so .ts-puff,.play-tau-so .l1b-cue{animation:none}}";

  function cue(K, nodes) {
    if (K.cue) { try { K.cue(nodes); return; } catch (e) {} }
    if (K.reduced) return;
    nodes.forEach(function (n) { n.classList.remove("l1b-cue"); void n.getBBox(); n.classList.add("l1b-cue"); });
    var off = function () { nodes.forEach(function (n) { n.classList.remove("l1b-cue"); }); K.svg.removeEventListener("pointerdown", off, true); };
    K.svg.addEventListener("pointerdown", off, true);
  }
  function readSeq(q) {
    var svg = q.figure && q.figure.svg, out = [];
    if (svg) {
      var d = new DOMParser().parseFromString(svg, "image/svg+xml");
      Array.prototype.forEach.call(d.querySelectorAll("rect.the"), function (r) {
        out.push({ x: +r.getAttribute("x") || 0, v: r.classList.contains("hoi") ? null : r.getAttribute("data-v") });
      });
      out.sort(function (a, b) { return a.x - b.x; });
    }
    out = out.map(function (o) { return o.v; });
    if (out.length < 3 || out.length > 5 || out.filter(function (v) { return v == null; }).length !== 1) throw new Error("tau_so: không đọc được dãy");
    return out;
  }

  Play.register("tau_so", {
    W: W, H: H, answer: true,   // #58A: kind tự giữ câu trả lời (thẻ trong cảnh = trả lời)
    build: function (K) {
      K.style("tau_so", CSS);
      var svg = K.svg, el = K.el, q = K.q, seq = readSeq(q);
      var CH = (q.choices || []).slice(0, 4);
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": "1" }, svg);
      /* đường ray */
      el("rect", { x: 0, y: 242, width: W, height: 8, fill: "#9c95c6", "data-bg": "1" }, svg);
      for (var i = 0; i < 15; i++) el("rect", { x: 10 + i * 40, y: 250, width: 24, height: 7, fill: "#c9c3e6", "data-bg": "1" }, svg);
      /* đoàn tàu (cả đầu máy + toa) trong 1 nhóm để chạy đi rồi về */
      var train = el("g", { "data-ov": "tau" }, svg);
      var n = seq.length, step = n <= 4 ? 110 : 98, lx = n <= 4 ? 40 : 12, x0 = lx + 92;
      var wheels = [];
      function wheel(parent, cx, cy) {
        var w = el("g", {}, parent);
        el("circle", { cx: cx, cy: cy, r: 12, fill: "#361D46" }, w);
        el("line", { x1: cx - 9, y1: cy, x2: cx + 9, y2: cy, stroke: "#9c95c6", "stroke-width": 3 }, w);
        return w;
      }
      /* khói */
      var pf = el("g", { transform: "translate(" + (lx + 20) + " 126)" }, train);
      [0, 1, 2].forEach(function (k) { var c = el("circle", { r: 9, fill: "#c9c3e6", "class": "ts-puff" }, pf); c.style.animationDelay = k * 0.8 + "s"; });
      el("rect", { x: lx, y: 156, width: 84, height: 66, rx: 10, fill: "#FF7A59" }, train);
      el("rect", { x: lx + 46, y: 122, width: 34, height: 44, rx: 6, fill: "#D9573A" }, train);
      el("rect", { x: lx + 52, y: 130, width: 22, height: 18, rx: 4, fill: "#e6f6ff" }, train);
      el("rect", { x: lx + 10, y: 134, width: 14, height: 24, rx: 4, fill: "#361D46" }, train);
      [lx + 20, lx + 66].forEach(function (cx) { wheels.push([wheel(train, cx, 230), cx, 230]); });
      var slot = null, slotBox = null;
      seq.forEach(function (v, k) {
        var x = x0 + k * step;
        if (k) el("rect", { x: x - 12, y: 196, width: 14, height: 6, fill: "#361D46" }, train);
        if (v == null) {
          slotBox = el("rect", { x: x, y: 148, width: 88, height: 74, rx: 12, fill: "#fff", stroke: "#9c95c6", "stroke-width": 4, "stroke-dasharray": "8 7" }, train);
          slot = { x: x + 44, y: 185 };
        } else {
          el("rect", { x: x, y: 148, width: 88, height: 74, rx: 12, fill: "#6FD3FF", stroke: "#3a9fcc", "stroke-width": 4 }, train);
          [x + 20, x + 68].forEach(function (cx) { wheels.push([wheel(train, cx, 230), cx, 230]); });
          K.text(train, x + 44, 199, String(v), { "font-size": 40 });
        }
      });
      /* khay thẻ dưới đất */
      el("rect", { x: 30, y: 292, width: 540, height: 122, rx: 24, fill: "#eef0fb", "data-bg": "1" }, svg);
      var gap = CH.length > 1 ? Math.min(130, 480 / (CH.length - 1)) : 0;
      var cards = CH.map(function (c, k) {
        var g = el("g", { "data-ov": "the" }, svg);
        el("rect", { x: -44, y: -37, width: 88, height: 74, rx: 12, fill: "#6FD3FF", stroke: "#3a9fcc", "stroke-width": 4 }, g);
        K.text(g, 0, 14, String(c.text), { "font-size": 40 });
        el("rect", { x: -44, y: -40, width: 88, height: 100, fill: "transparent", "class": "pl-hit" }, g);
        var wl = [-24, 24].map(function (dx) { return [wheel(g, dx, 45), dx, 45]; });
        var home = { x: 300 + (k - (CH.length - 1) / 2) * gap, y: 342 };
        var o = { id: c.id, g: g, wl: wl, home: home, p: { x: home.x, y: home.y }, drag: null };
        K.drag(g, {
          start: function () { o.drag = { x: o.p.x, y: o.p.y }; K.top(g); },
          move: function (p, p0) { o.drag = { x: o.p.x = p.x, y: o.p.y = p.y }; },
          drop: function (p) {
            o.drag = null;
            var near = Math.hypot(p.x - (slot.x + dx), p.y - slot.y) < 90;
            if (near) choose(o.id); else if (sel === o.id) choose(null);
          },
          tap: function () { choose(sel === o.id ? null : o.id); }
        });
        return o;
      });
      function valid(v) { return CH.some(function (c) { return c.id === v; }) ? v : null; }
      var sel = null, dx = 0, go = 0, roll = 0;   // go: 1 = đang chạy đi, 2 = đang vào lại từ trái
      function choose(id) {
        sel = id; K.changed();
        cards.forEach(function (o) { if (o.id === sel) K.top(o.g); });
      }
      function ease(k, dt) { return 1 - Math.pow(1 - k, dt / 16); }
      K.frame(function (dt) {
        if (go) {
          dx += dt * 1.3;                         // ~1,1 s: chạy hết sang phải rồi vào lại từ trái
          if (dx > 700) { dx -= 1400; go = 2; }
          if (go === 2 && dx >= 0) { dx = 0; go = 0; }
          roll += dt * 1.3 / 12;
        }
        train.setAttribute("transform", "translate(" + dx + " 0)");
        wheels.forEach(function (w) { w[0].setAttribute("transform", "rotate(" + (roll * 57 % 360) + " " + w[1] + " " + w[2] + ")"); });
        cards.forEach(function (o) {
          if (o.drag) { o.g.setAttribute("transform", "translate(" + o.p.x + " " + o.p.y + ")"); return; }
          var on = sel === o.id, t = on ? { x: slot.x + dx, y: slot.y } : o.home;
          var k = on && go ? 1 : ease(0.2, dt);
          o.p.x += (t.x - o.p.x) * k; o.p.y += (t.y - o.p.y) * k;
          var d = Math.hypot(t.x - o.p.x, t.y - o.p.y), arc = go ? 0 : Math.min(50, d * 0.3);
          o.g.setAttribute("transform", "translate(" + o.p.x.toFixed(1) + " " + (o.p.y - arc).toFixed(1) + ")");
          o.wl.forEach(function (w) { w[0].setAttribute("transform", on ? "rotate(" + (roll * 57 % 360) + " " + w[1] + " " + w[2] + ")" : ""); });
        });
        slotBox.setAttribute("opacity", sel ? 0 : 1);
      });
      return {
        reset: function (initial) {
          go = 0; dx = 0; roll = 0;
          if (initial) { sel = valid(K.saved); cards.forEach(function (o) { if (o.id === sel) { o.p = { x: slot.x, y: slot.y }; } }); cue(K, cards.map(function (o) { return o.g; })); }
          else choose(null);
        },
        played: function () { if (!K.reduced) { go = 1; dx = 0.01; } },
        getValue: function () { return sel; },
        isComplete: function () { return !!sel; },
        state: function () { return { sel: sel, go: go, slot: slot, cards: cards.map(function (o) { return { id: o.id, x: Math.round(o.p.x), y: Math.round(o.p.y) }; }) }; }   // máy kiểm
      };
    }
  });
})();
