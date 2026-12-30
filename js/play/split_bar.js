/* 🎨 #43A → #45A · kind "split_bar" – câu 16 VÀNG CỦA VẸT (DAC-TA bản 7 "Câu 16"; mẫu mau-tro-choi.html Q16, Minh OK 12/12 14:49).
   play: {kind:"split_bar", total:40, maxParts:8, taker:"vet"}
   · tàu cướp biển (thân, cột buồm, buồm, biển), thuyền trưởng bên trái, vẹt đậu trên sào bên phải, MỘT cục vàng liền trên boong (không số).
   · chạm cục vàng → chia thêm 1 phần (1 → 2 → … tối đa maxParts), các phần bằng nhau.
   · kéo 1 phần cho vẹt (hoặc chạm con vẹt: vẹt lấy phần cuối – cách chạm thay cho kéo) → vẹt cắp phần đó BAY RA KHỎI MÀN (không mờ dần);
     sau đó không chia thêm, không kéo phần khác.
   · ↻: vẹt bay về TAY KHÔNG, cục vàng về 1 khối nguyên. Không hiện số nào.
   · #45A: góc trên TRÁI trống cho ↻ (mặt trời dời ra giữa); buồm nằm DƯỚI sào vẹt → không che mỏ vẹt (luật 8: hình không đè nhau). */
(function () {
  "use strict";
  Play.register("split_bar", {
    W: 600, H: 430,
    build: function (K) {
      var P = K.play, svg = K.svg, el = K.el, MAX = Math.max(2, Math.min(12, +P.maxParts || 8));
      el("rect", { x: 0, y: 0, width: 600, height: 430, fill: "--p-air", "data-bg": 1 }, svg);
      el("circle", { cx: 330, cy: 62, r: 30, fill: "--c-yel", opacity: 0.5, "data-bg": 1 }, svg);
      /* cột buồm + sào vẹt + buồm (buồm dưới sào: không che mỏ / đuôi vẹt) */
      var mast = el("g", {}, svg);
      el("rect", { x: 514, y: 40, width: 12, height: 260, fill: "--p-pole" }, mast);
      el("path", { d: "M526 182 Q586 230 526 284Z", fill: "--c-white", stroke: "--p-shelf", "stroke-width": 3, "data-ov": "buom" }, mast);
      el("rect", { x: 470, y: 150, width: 56, height: 9, rx: 4, fill: "--p-pole" }, mast);
      /* thân tàu + biển */
      el("path", { d: "M10 300 H590 L556 372 Q300 392 44 372Z", fill: "--p-wood", stroke: "--p-wood-d", "stroke-width": 4 }, svg);
      el("rect", { x: 10, y: 292, width: 580, height: 12, rx: 4, fill: "--p-wood-d" }, svg);
      for (var i = 0; i < 7; i++) el("circle", { cx: 90 + i * 72, cy: 334, r: 9, fill: "--p-wood-d" }, svg);
      el("path", { d: "M0 392 Q50 376 100 392 T200 392 T300 392 T400 392 T500 392 T600 392 V430 H0Z", fill: "--p-sea", "data-bg": 1 }, svg);
      /* thuyền trưởng (bên trái) */
      var c = el("g", { "data-ov": "thuyen-truong" }, svg);
      el("rect", { x: 54, y: 250, width: 16, height: 44, fill: "--p-ink" }, c); el("rect", { x: 78, y: 250, width: 16, height: 44, fill: "--p-ink" }, c);
      el("path", { d: "M44 256 L50 180 Q74 166 98 180 L104 256Z", fill: "--c-coral" }, c); el("rect", { x: 48, y: 222, width: 52, height: 8, fill: "--p-ink" }, c);
      el("rect", { x: 70, y: 220, width: 10, height: 12, fill: "--c-yel" }, c);
      el("circle", { cx: 74, cy: 150, r: 26, fill: "--p-skin" }, c); el("path", { d: "M50 156 Q74 196 98 156 Q74 170 50 156Z", fill: "--p-hair" }, c);
      el("circle", { cx: 84, cy: 146, r: 4, fill: "--p-ink" }, c); el("rect", { x: 58, y: 142, width: 14, height: 9, rx: 3, fill: "--p-ink" }, c);
      el("path", { d: "M38 130 Q74 92 110 130 Q74 120 38 130Z", fill: "--c-night" }, c); el("path", { d: "M44 128 Q74 116 104 128", stroke: "--c-yel", "stroke-width": 3, fill: "none" }, c);
      el("path", { d: "M98 190 Q122 210 128 236", stroke: "--c-coral", "stroke-width": 14, "stroke-linecap": "round", fill: "none" }, c);
      /* vẹt (bay đi rồi bay về) – chạm vẹt = đưa phần cuối cho vẹt */
      var pr = el("g", { "class": "pl-fly pl-parrot" }, svg), pv = el("g", { "data-ov": "vet" }, pr);
      el("ellipse", { cx: 498, cy: 112, rx: 24, ry: 32, fill: "--c-green" }, pv); el("ellipse", { cx: 484, cy: 116, rx: 12, ry: 24, fill: "--c-green-d", transform: "rotate(15 484 116)" }, pv);
      el("circle", { cx: 504, cy: 80, r: 19, fill: "--c-green" }, pv); el("circle", { cx: 510, cy: 75, r: 5, fill: "--c-white" }, pv); el("circle", { cx: 511, cy: 75, r: 2.5, fill: "--c-night" }, pv);
      el("path", { d: "M521 78 Q536 84 522 94Z", fill: "--c-yel" }, pv); el("path", { d: "M490 140 L484 172 L500 144Z", fill: "--c-coral" }, pv); el("path", { d: "M504 142 L510 174 L514 144Z", fill: "--c-cyan" }, pv);
      el("rect", { x: 458, y: 50, width: 84, height: 128, fill: "transparent", "class": "pl-hit" }, pr);   // vùng chạm vẹt
      var zone = { x: 498, y: 120 }, layer = el("g", {}, svg), carry = null;
      var n = 1, taken = -1, parts = [];
      var X0 = 140, WB = 330, Y = 236, HB = 56;
      function geom(i) { var gap = n > 1 ? 10 : 0, pw = (WB - gap * (n - 1)) / n; return { x: X0 + i * (pw + gap), w: pw }; }
      var off = {}, back = {};
      K.frame(function (dt) {   // phần vàng thả trượt về chỗ (mượt, không nhảy)
        var f = K.reduced ? 1 : Math.min(1, 0.22 * dt / 16);
        Object.keys(back).forEach(function (i) {
          var o = off[i], g = back[i]; if (!o || !g.parentNode) { delete back[i]; return; }
          o[0] -= o[0] * f; o[1] -= o[1] * f;
          if (Math.abs(o[0]) < 0.3 && Math.abs(o[1]) < 0.3) { g.removeAttribute("transform"); delete back[i]; delete off[i]; }
          else g.setAttribute("transform", "translate(" + o[0].toFixed(1) + " " + o[1].toFixed(1) + ")");
        });
      });
      function draw() {
        while (layer.firstChild) layer.removeChild(layer.firstChild);
        parts = []; off = {}; back = {};
        for (var i = 0; i < n; i++) {
          if (i === taken) { parts.push(null); continue; }
          (function (i) {
            var gm = geom(i), g = el("g", { "class": "pl-gold", "data-ov": "vang" }, layer);
            el("rect", { x: gm.x - (n > 1 ? 5 : 0), y: Y - 24, width: gm.w + (n > 1 ? 10 : 0), height: HB + 48, fill: "transparent", "class": "pl-hit" }, g);   // vùng chạm cao hơn thỏi vàng
            el("rect", { x: gm.x, y: Y, width: gm.w, height: HB, rx: 12, fill: "--p-gold", stroke: "--p-gold-d", "stroke-width": 4 }, g);
            el("rect", { x: gm.x + 7, y: Y + 8, width: Math.max(gm.w - 14, 4), height: 9, rx: 4, fill: "--p-gold-l" }, g);
            parts.push(g);
            K.drag(g, {
              start: function () { if (taken < 0) K.top(g); },
              move: function (p) { if (taken < 0) { off[i] = [p.x - (gm.x + gm.w / 2), p.y - (Y + HB / 2)]; g.setAttribute("transform", "translate(" + off[i][0].toFixed(1) + " " + off[i][1].toFixed(1) + ")"); } },
              drop: function (p) { if (taken < 0 && Math.hypot(p.x - zone.x, p.y - zone.y) < 120) give(i); else back[i] = g; },   // không trúng vẹt → trượt về chỗ cũ
              tap: function () { if (taken < 0 && n < MAX) { n++; draw(); } }
            });
          })(i);
        }
      }
      function give(i) {
        if (taken >= 0 || !parts[i]) return;
        var gm = geom(i), g = parts[i];
        taken = i; carry = g;
        g.setAttribute("transform", "translate(" + (zone.x - 6 - (gm.x + gm.w / 2)).toFixed(1) + " " + (zone.y + 58 - (Y + HB / 2)).toFixed(1) + ")");   // vẹt cắp vàng ở chân
        g.classList.remove("pl-drag"); g.removeAttribute("data-ov");
        pr.appendChild(g);
        K.later(function () { pr.style.transform = "translate(240px,-330px)"; }, K.reduced ? 0 : 300);
      }
      K.drag(pr, { tap: function () { if (taken < 0) give(n - 1); } });
      return {
        reset: function () {
          n = 1; taken = -1;
          if (P.__in) { var m213 = /1\/(\d+)/.exec(K.q.prompt || ""); if (m213) n = Math.max(1, Math.min(MAX, +m213[1])); }   /* #213 (D120): bản in – thỏi vàng chia sẵn n phần */
          if (carry && carry.parentNode) carry.parentNode.removeChild(carry);
          carry = null; pr.style.transform = ""; draw();
        },
        state: function () { return { n: n, taken: taken, flying: !!pr.style.transform }; }
      };
    }
  });
})();
