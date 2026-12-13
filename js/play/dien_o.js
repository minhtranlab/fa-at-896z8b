/* 🎨 #58A · kind "dien_o" – ĐIỀN SỐ VÀO Ô TRỐNG (DAC-TA-L1 vòng 6; mẫu mau-L1-game.html dienO).
   JSON: type choice (4 thẻ số) + play {"kind":"dien_o"}; figure g.bieu-thuc[data-expr] gồm text.ex[data-t] + rect.o-trong theo đúng thứ tự trái → phải
   (vd "☐ + 1 = 4", "1 + ☐ = 3 + 6", "4 + ☐ > 9 − 2").
   · biểu thức to, ô NÉT ĐỨT; 4 THẺ SỐ TRÒN (vàng) trên khay dưới; CHẠM thẻ → bay vòng cung vào ô (ô nét đứt biến mất); chạm lại → về khay.
     Chạm thẻ khác → thẻ cũ về, thẻ mới vào. Kéo cũng được (thả gần ô → vào). Đáp án = id thẻ (như câu chọn cũ).
   · không báo đúng/sai. Mở câu: 4 thẻ loé vàng. ↻: thẻ về khay (bỏ chọn). Sau Xong: thẻ trong ô nảy. */
(function () {
  "use strict";
  function tidy(s) { return String(s || "").replace(/-/g, "−").replace(/\s*([+−×:=<>])\s*/g, " $1 ").replace(/\s+/g, " ").trim(); }
  function tokens(q) {
    var d = new DOMParser().parseFromString((q.figure && q.figure.svg) || "<svg/>", "image/svg+xml"), g = d.querySelector(".bieu-thuc");
    if (g) {
      var out = [];
      Array.prototype.forEach.call(g.children, function (n) {
        if (n.classList.contains("o-trong")) out.push("☐");
        else if (n.tagName.toLowerCase() === "text") out.push(tidy(n.getAttribute("data-t") || n.textContent));
      });
      if (out.indexOf("☐") >= 0) return out;
      var ex = g.getAttribute("data-expr");
      if (ex) return ex.split("☐").reduce(function (a, s, i) { if (i) a.push("☐"); if (tidy(s)) a.push(tidy(s)); return a; }, []);
    }
    throw new Error("dien_o: hình thiếu biểu thức có ô trống");
  }
  Play.register("dien_o", {
    W: 600, H: 340, answer: true,
    build: function (K) {
      var q = K.q, svg = K.svg, el = K.el, tk = tokens(q);
      el("rect", { x: 0, y: 0, width: 600, height: 340, fill: "--p-paper", "data-bg": 1 }, svg);
      /* biểu thức: đo chữ (đã gắn vào trang) – chưa đo được thì ước lượng theo số ký tự */
      var ex = el("g", { "class": "do-expr" }, svg), x = 0, box = null, slot = null, BW = 84;
      tk.forEach(function (t) {
        if (t === "☐") { box = el("rect", { x: x, y: 28, width: BW, height: BW, rx: 14, fill: "#fff", stroke: "#9c95c6", "stroke-width": 4, "stroke-dasharray": "8 7" }, ex); slot = x + BW / 2; x += BW + 14; return; }
        var tt = K.text(ex, x, 92, t, { "font-size": 54, "text-anchor": "start" }), w = 0;
        try { w = tt.getComputedTextLength(); } catch (e) {}
        if (!w) w = t.replace(/\s/g, "").length * 30 + (t.split(" ").length - 1) * 14;
        x += w + 14;
      });
      var Wx = x - 14, sc = Math.min(1, 500 / Wx), ox = 300 - Wx * sc / 2 + 20;   // +20: chừa góc ↻
      ex.setAttribute("transform", "translate(" + ox.toFixed(1) + " " + (8 + 70 * (1 - sc)).toFixed(1) + ") scale(" + sc.toFixed(3) + ")");
      var SX = ox + slot * sc, SY = 8 + 70 * (1 - sc) + (28 + BW / 2) * sc;
      el("rect", { x: 70, y: 196, width: 460, height: 120, rx: 24, fill: "#eef0fb", "data-bg": 1 }, svg);
      var cs = q.choices || [], choice = null;
      var cards = cs.map(function (c, i) {
        var g = el("g", { "class": "pl-card", "data-id": c.id }, svg), home = { x: 300 + (i - (cs.length - 1) / 2) * 104, y: 256 };
        el("circle", { r: 40, fill: "#FCB515", stroke: "#fff", "stroke-width": 4 }, g);
        K.text(g, 0, 15, String(c.text), { "font-size": 40 });
        var m = K.mover(g, home.x, home.y), o = { id: c.id, g: g, m: m, home: home };
        K.drag(g, {
          tap: function () { pick(choice === o.id ? null : o.id); },
          start: function () { m.drag = true; K.top(g); },
          move: function (p) { m.x = p.x; m.y = p.y; },
          drop: function (p) { m.drag = false; if (Math.hypot(p.x - SX, p.y - SY) < 90) pick(o.id); else if (choice === o.id) pick(null); else lay(); }
        });
        return o;
      });
      function lay(now) {
        if (box) box.setAttribute("opacity", choice ? 0 : 1);
        cards.forEach(function (o) {
          var on = choice === o.id, x2 = on ? SX : o.home.x, y2 = on ? SY : o.home.y, s2 = on ? 1.05 * Math.max(0.8, sc) : 1;
          if (now) o.m.set(x2, y2, s2); else o.m.to(x2, y2, { s: s2 });
        });
      }
      function pick(id) { choice = id; lay(); K.changed(); var o = cards.filter(function (c) { return c.id === id; })[0]; if (o) K.top(o.g); }
      K.cue(cards.map(function (o) { return o.g; }));
      return {
        getValue: function () { return choice; },
        isComplete: function () { return !!choice; },
        reset: function (initial) {
          choice = initial && cards.some(function (o) { return o.id === K.saved; }) ? K.saved : null;
          lay(!!initial); if (!initial) K.changed();
        },
        played: function () { var o = cards.filter(function (c) { return c.id === choice; })[0]; if (o) K.pop(o.g.firstChild); },
        state: function () { return { choice: choice, boxHidden: !!box && box.getAttribute("opacity") === "0", tokens: tk }; }
      };
    }
  });
})();
