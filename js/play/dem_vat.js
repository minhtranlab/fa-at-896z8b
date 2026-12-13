/* 🎨 #58A · kind "dem_vat" – ĐẾM VẬT (DAC-TA-L1 bảng kind; mẫu mau-L1-game.html demVat, Minh duyệt vòng 1–6).
   JSON: type choice + play {"kind":"dem_vat","mode":"vao_chau"|"cham","obj":"ca"|"tao"}; số vật = số g.obj trong figure của 📝.
   · mode "vao_chau" (cá): cá bơi lượn trong nước; CHẠM con nào → vòng nước toả ra + con đó nhảy VÒNG CUNG vào chậu, xếp hàng; chạm con trong chậu → về chỗ cũ.
     Kéo cũng được: thả xuống chậu → vào chậu; thả chỗ khác → về.
   · mode "cham" (táo trên cây, không vẽ giỏ): CHẠM quả → chấm vàng trên đầu quả (chạm lại → tắt).
   · không đếm hộ, không hiện số; đáp án = 1 trong 4 thẻ (thành phần choice cũ, K.answerHost). Mở câu: các vật loé vàng 3 lần.
   · ↻: mọi vật về chỗ cũ, tắt chấm (thẻ đã chọn giữ nguyên). Sau Xong: cá trong chậu ngoe nguẩy / táo có chấm nảy. */
(function () {
  "use strict";
  var FISH_C = [["#6FD3FF", "#3a9fcc"], ["#FF7A59", "#D9573A"], ["#58B592", "#3E9474"]];
  /* chỗ vật (mẫu đã duyệt: 8 cá, 9 táo); số khác → tự rải lưới */
  var POS = {
    ca8: [[125, 90, 0], [230, 52, 1], [400, 80, 0], [520, 60, 1], [150, 160, 1], [300, 150, 0], [470, 180, 0], [240, 225, 1]],
    tao9: [[130, 110], [200, 60], [290, 40], [380, 70], [460, 110], [170, 180], [270, 140], [360, 175], [440, 190]]
  };
  function grid(n, ca) {
    var out = [], cols = Math.min(5, Math.ceil(n / 2)), rows = Math.ceil(n / cols);
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
      var x = 300 + (c - (inRow - 1) / 2) * (ca ? 100 : 80) + (r % 2 ? 20 : -20), y = ca ? 60 + r * (200 / Math.max(1, rows - 1 || 1)) : 60 + r * 60;
      out.push([x, Math.min(ca ? 235 : 200, y), (i + r) % 2]);
    }
    return out;
  }
  Play.register("dem_vat", {
    W: 600, H: 420,
    build: function (K) {
      var P = K.play, svg = K.svg, el = K.el, q = K.q;
      var fig = (q.figure && q.figure.svg) || "", n = (fig.match(/class="obj"/g) || []).length || 8;
      var obj = P.obj || ((fig.match(/data-obj="(\w+)"/) || [])[1]) || "ca", fish = obj === "ca", bowl = P.mode !== "cham" && fish;
      K.style("dem_vat", ".dv-wig { animation: pl-wig .3s ease-in-out 4; transform-box: fill-box; transform-origin: center; }" +
        "@keyframes dv-spl { from { transform: scale(.3); opacity: .9; } to { transform: scale(2.6); opacity: 0; } } .dv-spl { animation: dv-spl .6s ease-out forwards; transform-box: fill-box; transform-origin: center; }");
      /* nền */
      if (fish) {
        el("rect", { x: 0, y: 0, width: 600, height: 300, fill: "#cfeefc", "data-bg": 1 }, svg);
        el("path", { d: "M0 260 Q150 240 300 260 T600 260 V300 H0Z", fill: "#b5e3f7", "data-bg": 1 }, svg);
        el("rect", { x: 0, y: 300, width: 600, height: 120, fill: "--p-paper", "data-bg": 1 }, svg);
        if (bowl) el("path", { d: "M90 318 H510 L480 396 Q300 412 120 396Z", fill: "#e9e4fb", stroke: "#9c95c6", "stroke-width": 4, "class": "dv-bowl" }, svg);
      } else {
        el("rect", { x: 0, y: 0, width: 600, height: 420, fill: "--p-paper", "data-bg": 1 }, svg);
        el("rect", { x: 0, y: 330, width: 600, height: 90, fill: "#dff2e8", "data-bg": 1 }, svg);
        el("rect", { x: 280, y: 230, width: 40, height: 110, rx: 8, fill: "#8b6a4a", "data-bg": 1 }, svg);
        el("ellipse", { cx: 300, cy: 140, rx: 252, ry: 126, fill: "#7fcf9e", "data-bg": 1 }, svg);
        el("ellipse", { cx: 300, cy: 130, rx: 222, ry: 104, fill: "#93dbb0", "data-bg": 1 }, svg);
      }
      var pos = POS[obj + n] || grid(n, fish);
      function drawFish(p, c) {
        var g = el("g", {}, p);
        el("path", { d: "M-30 0 Q-10 -22 18 0 Q-10 22 -30 0Z", fill: c[0], stroke: c[1], "stroke-width": 3 }, g);
        el("path", { d: "M16 0 L34 -14 L34 14Z", fill: c[0], stroke: c[1], "stroke-width": 3, "stroke-linejoin": "round" }, g);
        el("circle", { cx: -16, cy: -4, r: 4, fill: "#0b1035" }, g);
        return g;
      }
      function drawApple(p) {
        var g = el("g", {}, p);
        el("path", { d: "M0 -14 Q-22 -24 -24 0 Q-22 26 0 22 Q22 26 24 0 Q22 -24 0 -14Z", fill: "#FF5A4E", stroke: "#C73A30", "stroke-width": 3 }, g);
        el("path", { d: "M0 -14 Q2 -24 6 -28", stroke: "#7a5233", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
        el("path", { d: "M6 -22 Q18 -30 22 -20 Q12 -16 6 -22Z", fill: "#58B592" }, g);
        el("ellipse", { cx: -9, cy: -4, rx: 4, ry: 7, fill: "#fff", opacity: 0.5 }, g);
        return g;
      }
      var it = pos.slice(0, n).map(function (a, i) {
        var g = el("g", { "class": "pl-obj", "data-i": i }, svg);
        el("circle", { r: 34, fill: "transparent", "class": "pl-hit" }, g);   // vùng chạm ≥ 44 px
        var art = fish ? drawFish(g, FISH_C[i % 3]) : drawApple(g);
        var o = { g: g, art: art, home: { x: a[0], y: a[1] }, p: { x: a[0], y: a[1] }, flip: !!a[2], slot: -1, on: false, drag: false, lift: 0 };
        o.dot = el("circle", { r: 9, fill: "#FCB515", stroke: "#fff", "stroke-width": 3, opacity: 0, "class": "dv-dot" }, svg);
        K.drag(g, {
          tap: function () { if (!bowl) { o.on = !o.on; o.dot.setAttribute("opacity", o.on ? 1 : 0); if (o.on) K.pop(o.dot); return; } toggle(o); },
          start: function () { if (!bowl) return; o.drag = true; K.top(g); },
          move: function (p) { if (o.drag) { o.p.x = p.x; o.p.y = p.y; } },
          drop: function (p) { if (!o.drag) return; o.drag = false; var inB = p.y > 300; if (inB && o.slot < 0) put(o); else if (!inB && o.slot >= 0) o.slot = -1; }
        });
        return o;
      });
      function put(o) { var used = it.map(function (t) { return t.slot; }), k = 0; while (used.indexOf(k) >= 0) k++; o.slot = k; }
      function toggle(o) {
        if (o.slot < 0) {
          put(o);
          var sp = el("g", { transform: "translate(" + o.p.x + " " + o.p.y + ")" }, svg);
          el("circle", { r: 16, fill: "none", stroke: "#fff", "stroke-width": 4, "class": "dv-spl" }, sp);
          setTimeout(function () { sp.remove(); }, 700);
        } else o.slot = -1;
      }
      var gap = Math.min(50, 360 / Math.max(1, n - 1));
      function target(o) { return o.slot < 0 ? o.home : { x: 300 - (n - 1) * gap / 2 + o.slot * gap, y: 352 }; }
      var T = 0;
      K.frame(function (dt) {
        T += dt / 1000;
        var f = 1 - Math.pow(1 - 0.16, dt / 16);
        it.forEach(function (o, i) {
          var t = target(o);
          if (!o.drag) { o.p.x += (t.x - o.p.x) * (K.reduced ? 1 : f); o.p.y += (t.y - o.p.y) * (K.reduced ? 1 : f); }
          var d = o.drag ? 0 : Math.hypot(t.x - o.p.x, t.y - o.p.y), arc = -Math.min(70, d * 0.35);
          var sw = o.slot < 0 && !o.drag && !K.reduced ? (fish ? Math.sin(T * 1.6 + i) * 7 : Math.sin(T * 2 + i) * 1.5) : 0;
          var bob = o.slot < 0 && !o.drag && !K.reduced ? Math.sin(T * 2.2 + i * 1.3) * 3 : 0;
          var sc = o.slot < 0 ? 1 : 0.72;
          o.g.setAttribute("transform", "translate(" + (o.p.x + sw).toFixed(1) + " " + (o.p.y + arc + bob).toFixed(1) + ") scale(" + (o.flip ? -sc : sc) + " " + sc + ")");
          o.dot.setAttribute("transform", "translate(" + (o.p.x + sw).toFixed(1) + " " + (o.p.y + bob - (fish ? 26 : 34)).toFixed(1) + ")");
        });
      });
      K.cue(it.map(function (o) { return o.g; }));
      return {
        reset: function (initial) {
          it.forEach(function (o) { o.slot = -1; o.on = false; o.drag = false; o.dot.setAttribute("opacity", 0); if (initial) { o.p.x = o.home.x; o.p.y = o.home.y; } });
        },
        played: function () {
          it.forEach(function (o, i) {
            var ok = bowl ? o.slot >= 0 : o.on;
            if (!ok) return;
            setTimeout(function () { var a = bowl ? o.art : o.dot; a.classList.remove("dv-wig", "pl-pop"); void a.getBBox(); a.classList.add(bowl ? "dv-wig" : "pl-pop"); }, i * 50);
          });
        },
        state: function () { return { n: n, inBowl: it.filter(function (o) { return o.slot >= 0; }).length, dots: it.filter(function (o) { return o.on; }).length, mode: bowl ? "vao_chau" : "cham" }; }
      };
    }
  });
})();
