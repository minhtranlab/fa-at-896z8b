/* 🎨 #58B · kind "sap_xep" – lớp 1 XẾP SỐ BÉ → LỚN trên BĂNG CHUYỀN (DAC-TA-L1 ✅ 13/12 vòng 6; mẫu mau-L1-game.html "sapXep").
   play: {kind:"sap_xep"}   loại câu order (giá trị = id thẻ theo ô 1 → n, ô trống = "" – giữ nguyên JSON 📝, máy chấm 4.4)
   · băng chuyền n ô (nét đứt) + con lăn; các thẻ số (items[].text) dưới đất.
   · Chạm thẻ dưới đất → nhảy lên Ô TRỐNG ĐẦU TIÊN của băng (con lăn quay); chạm thẻ trên băng → về đúng chỗ cũ dưới đất.
     Kéo cũng được: thả lên một ô của băng = vào ô đó (ô có thẻ thì 2 thẻ đổi chỗ), thả ngoài = về đất.
   · Cảnh là chỗ trả lời (def.answer – lõi #58A). Không chữ "Bé nhất/Lớn nhất" (không chữ hướng dẫn). Góc trên trái trống cho ↻.
   · Thẻ loé vàng 3 lần khi mở câu; ô kế tiếp viền vàng nhấp nháy. Sau Xong: con lăn quay, băng chở thẻ nhảy sóng. */
(function () {
  "use strict";
  var W = 600, H = 360, BY = 154, HOME = 302;
  var CSS =
    "@keyframes l1b-glow{50%{filter:drop-shadow(0 0 7px #FCB515) drop-shadow(0 0 3px #FCB515)}}" +
    ".play-sap-xep .l1b-cue{animation:l1b-glow 1.2s ease-in-out 3}" +
    ".play-sap-xep .sx-next{animation:sx-pulse 1s ease-in-out infinite}" +
    "@keyframes sx-pulse{50%{stroke-opacity:.35}}" +
    ".play-sap-xep .sx-hop{transform-box:fill-box;transform-origin:bottom;animation:sx-hop .45s ease-in-out 2}" +
    "@keyframes sx-hop{50%{transform:translateY(-18px)}}" +
    "@media (prefers-reduced-motion:reduce){.play-sap-xep .l1b-cue,.play-sap-xep .sx-next,.play-sap-xep .sx-hop{animation:none}}";

  function cue(K, nodes) {
    if (K.cue) { try { K.cue(nodes); return; } catch (e) {} }
    if (K.reduced) return;
    nodes.forEach(function (n) { n.classList.remove("l1b-cue"); void n.getBBox(); n.classList.add("l1b-cue"); });
    var off = function () { nodes.forEach(function (n) { n.classList.remove("l1b-cue"); }); K.svg.removeEventListener("pointerdown", off, true); };
    K.svg.addEventListener("pointerdown", off, true);
  }

  Play.register("sap_xep", {
    W: W, H: H, answer: true,   // #58A: kind tự giữ câu trả lời
    build: function (K) {
      K.style("sap_xep", CSS);
      var svg = K.svg, el = K.el, q = K.q, items = q.items || [], n = items.length;
      if (n < 2 || n > 6) throw new Error("sap_xep: số thẻ lạ");
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": "1" }, svg);
      /* #63 (M26): ô đầu (vàng) lòi ra ngoài băng – băng bắt đầu từ x = 70 (chừa góc ↻) nên bước ô ≤ 440 / n: mọi ô nằm TRONG băng (5 ô → bước 88) */
      var step = Math.min(100, 440 / n), sx = items.map(function (_, i) { return 300 + (i - (n - 1) / 2) * step; });
      var bx0 = sx[0] - step / 2 - 10, bx1 = sx[n - 1] + step / 2 + 10;
      bx0 = Math.max(70, Math.min(bx0, 300 - 230)); bx1 = Math.min(570, Math.max(bx1, 300 + 230));
      el("rect", { x: bx0, y: 102, width: bx1 - bx0, height: 104, rx: 20, fill: "#4a4a6a", "data-bg": "1" }, svg);
      el("rect", { x: bx0 + 10, y: 112, width: bx1 - bx0 - 20, height: 84, rx: 14, fill: "#5c5c80", "data-bg": "1" }, svg);
      var rollers = [], nr = Math.max(4, Math.round((bx1 - bx0) / 60));
      for (var i = 0; i < nr; i++) {
        var rx = bx0 + 24 + i * (bx1 - bx0 - 48) / (nr - 1), r = el("g", { transform: "translate(" + rx + " 218)", "data-bg": "1" }, svg);
        el("circle", { r: 12, fill: "#361D46" }, r); el("line", { x1: -9, y1: 0, x2: 9, y2: 0, stroke: "#9c95c6", "stroke-width": 3 }, r);
        rollers.push([r, rx]);
      }
      var boxes = sx.map(function (x) { return el("rect", { x: x - 40, y: BY - 40, width: 80, height: 80, rx: 12, fill: "none", stroke: "#9c95c6", "stroke-width": 3, "stroke-dasharray": "7 6" }, svg); });
      var slotOf = {}, spin = 0, ang = 0, belt = 0;
      var tiles = items.map(function (it, i) {
        var g = el("g", { "data-ov": "so" }, svg);
        var inner = el("g", {}, g);
        el("rect", { x: -38, y: -38, width: 76, height: 76, rx: 14, fill: "#fff", stroke: "#c9c3e6", "stroke-width": 4 }, inner);
        K.text(inner, 0, 15, String(it.text), { "font-size": String(it.text).length > 1 ? 38 : 42 });
        el("rect", { x: -42, y: -42, width: 84, height: 84, fill: "transparent", "class": "pl-hit" }, g);
        var o = { i: i, id: it.id, g: g, inner: inner, home: { x: sx[i], y: HOME }, p: { x: sx[i], y: HOME }, drag: false };
        K.drag(g, {
          start: function () { o.drag = true; K.top(g); },
          move: function (p) { o.p = { x: p.x, y: p.y }; },
          drop: function (p) {
            o.drag = false;
            var k = -1, best = 60;
            sx.forEach(function (x, j) { var d = Math.hypot(p.x - x, p.y - BY); if (d < best) { best = d; k = j; } });
            if (k < 0) { delete slotOf[i]; return sync(); }
            var other = Object.keys(slotOf).filter(function (t) { return slotOf[t] === k && +t !== i; })[0];
            if (other != null) { if (slotOf[i] != null) slotOf[other] = slotOf[i]; else delete slotOf[other]; }
            slotOf[i] = k; spin = 12; sync();
          },
          tap: function () {
            var v = vuaDat(); vua = null;
            if (slotOf[i] != null) {
              if (v === i) return;   /* #180: chạm thẻ rồi chạm đúng ô nó vừa vào → giữ (trước: bị gỡ ra) */
              if (v != null && slotOf[v] != null) { var a = slotOf[v]; slotOf[v] = slotOf[i]; slotOf[i] = a; spin = 12; return sync(); }   // chạm ô có thẻ khác → thẻ vừa đặt vào ô này, đổi chỗ
              delete slotOf[i];
            }
            else { var k = nextEmpty(); if (k < 0) return; slotOf[i] = k; spin = 12; vua = { i: i, t: Date.now() }; }
            sync();
          }
        });
        return o;
      });
      /* #180 (RA-HOC-SINH-179 #3): thẻ vừa chạm-đặt nhớ 3 giây – chạm ô trống khác → thẻ sang ô đó; chạm lại ô của nó → giữ */
      var vua = null;
      function vuaDat() { return vua && Date.now() - vua.t < 3000 && slotOf[vua.i] != null ? vua.i : null; }
      boxes.forEach(function (b, k) {
        b.setAttribute("fill", "transparent"); b.style.pointerEvents = "all";
        b.addEventListener("click", function () { var v = vuaDat(); vua = null; if (v == null) return; var used = Object.keys(slotOf).some(function (t) { return slotOf[t] === k; }); if (used) return; slotOf[v] = k; spin = 12; sync(); });
      });
      function nextEmpty() { var used = Object.keys(slotOf).map(function (t) { return slotOf[t]; }); for (var k = 0; k < n; k++) if (used.indexOf(k) < 0) return k; return -1; }
      function value() { var v = sx.map(function () { return ""; }); Object.keys(slotOf).forEach(function (t) { v[slotOf[t]] = items[t].id; }); return v; }
      function sync() { K.changed(); paint(); }
      function paint() {   // ô kế tiếp viền vàng nhấp nháy; ô đã có số ẩn viền (không lòi nét đứt sau thẻ)
        var nx = nextEmpty(), used = Object.keys(slotOf).map(function (t) { return slotOf[t]; });
        boxes.forEach(function (b, k) { var on = k === nx; b.setAttribute("stroke", on ? "#FCB515" : "#9c95c6"); b.classList.toggle("sx-next", on); b.setAttribute("opacity", used.indexOf(k) >= 0 ? 0 : 1); });
      }
      K.frame(function (dt) {
        var k = 1 - Math.pow(0.78, dt / 16);
        if (spin > 0) { spin -= dt / 16; ang += dt * 0.9; }
        if (belt > 0) { belt -= dt; ang += dt * 0.9; }
        rollers.forEach(function (r) { r[0].setAttribute("transform", "translate(" + r[1] + " 218) rotate(" + (ang % 360).toFixed(0) + ")"); });
        tiles.forEach(function (o) {
          var s = slotOf[o.i], t = s != null ? { x: sx[s], y: BY } : o.home;
          if (!o.drag) { o.p.x += (t.x - o.p.x) * k; o.p.y += (t.y - o.p.y) * k; }
          var d = o.drag ? 0 : Math.hypot(t.x - o.p.x, t.y - o.p.y);
          o.g.setAttribute("transform", "translate(" + o.p.x.toFixed(1) + " " + (o.p.y - Math.min(40, d * 0.25)).toFixed(1) + ")");
        });
      });
      return {
        reset: function (initial) {
          slotOf = {}; spin = 0; belt = 0;
          if (initial) {
            (Array.isArray(K.saved) ? K.saved : []).forEach(function (id, k) { if (!id) return; items.forEach(function (it, t) { if (it.id === id) slotOf[t] = k; }); });
            tiles.forEach(function (o) { var s = slotOf[o.i]; if (s != null) o.p = { x: sx[s], y: BY }; });
            cue(K, tiles.map(function (o) { return o.g; }));
            paint();
          } else sync();
        },
        getValue: function () { return value(); },
        isComplete: function () { return Object.keys(slotOf).length === n; },
        played: function () {
          if (K.reduced) return; belt = 1100;
          tiles.filter(function (o) { return slotOf[o.i] != null; }).sort(function (a, b) { return slotOf[a.i] - slotOf[b.i]; }).forEach(function (o, j) {
            o.inner.classList.remove("sx-hop"); o.inner.style.animationDelay = j * 90 + "ms"; void o.inner.getBBox(); o.inner.classList.add("sx-hop");
          });
        },
        state: function () { return { value: value(), tiles: tiles.map(function (o) { return { id: o.id, x: Math.round(o.p.x), y: Math.round(o.p.y) }; }) }; }
      };
    }
  });
})();
