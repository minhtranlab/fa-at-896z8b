/* 💻 #211 (D119) · kind "nhay_lo_xo" – NHẢY TRÊN TIA SỐ BẰNG LÒ XO (khuôn K14B, lớp 1: cộng, trừ phạm vi 20).
   Ý Matific "Nhảy trên trục số / Giải cứu trái bóng" (CO-CHE CC01 – bước nhảy trên tia số): chỉ học cơ chế, hình tự vẽ.
   play: {kind:"nhay_lo_xo", den:20, a:7}   loại câu choice: choices[] = các lò xo ("→ 8" nảy phải 8 bước, "← 3" nảy trái 3 bước); đáp án = id lò xo.
   · Tia số 0 … den; quả bóng đứng ở số a; ô đặt lò xo (khung nét đứt) ngay dưới bóng. Khay 4 lò xo dưới cùng.
   · Chạm (hoặc kéo) một lò xo → lò xo bay vào ô dưới bóng (lò xo cũ về khay); bóng nảy từng bước theo lò xo rồi đứng ở chỗ rơi – chỉ là
     hệ quả lựa chọn của con, KHÔNG có chữ/hiệu ứng báo đúng sai (L2). Chạm lò xo trong ô (hoặc kéo ra) → về khay, bóng về chỗ cũ (L3).
   · Không lời hướng dẫn thao tác; lò xo rung nhẹ tới cú chạm đầu (L1). ↻ = mọi lò xo về khay. */
(function () {
  "use strict";
  var W = 600, H = 340, Y0 = 168, XL = 60, XR = 556, SLOT = { y: 244 }, TRAY = 306;
  Play.register("nhay_lo_xo", {
    W: W, H: H, answer: true,
    build: function (K) {
      var svg = K.svg, el = K.el, q = K.q, P = K.play, CH = q.choices || [];
      var N = Math.max(5, Math.min(20, +P.den || 20)), A = Math.max(0, Math.min(N, +P.a || 0)), step = (XR - XL) / N;
      function X(v) { return XL + v * step; }
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#F4FBFF", "data-bg": 1 }, svg);
      el("rect", { x: 0, y: Y0 + 2, width: W, height: H - Y0, fill: "#EAF6E4", "data-bg": 1 }, svg);
      el("line", { x1: XL - 18, y1: Y0, x2: XR + 18, y2: Y0, stroke: "#361D46", "stroke-width": 4, "stroke-linecap": "round", "data-bg": 1 }, svg);
      el("path", { d: "M" + (XR + 20) + " " + (Y0 - 7) + " L" + (XR + 30) + " " + Y0 + " L" + (XR + 20) + " " + (Y0 + 7) + "Z", fill: "#361D46", "data-bg": 1 }, svg);
      for (var v = 0; v <= N; v++) {
        el("line", { x1: X(v), y1: Y0 - 9, x2: X(v), y2: Y0 + 9, stroke: "#361D46", "stroke-width": v % 5 === 0 ? 3.5 : 2.5, "data-bg": 1 }, svg);
        K.text(svg, X(v), Y0 + 30, String(v), { "font-size": N > 10 ? 17 : 22, "data-bg": 1 });
      }
      /* ô đặt lò xo dưới bóng (khung nét đứt) – cao hơn khay */
      var bx = X(A), HAI0 = !!P.hai || CH.some(function (c) { return buoc(c.text).length > 1; }), SW = HAI0 ? 134 : 68, sx = Math.max(SW / 2 + 6, Math.min(W - SW / 2 - 6, bx)), slot = el("rect", { x: sx - SW / 2, y: SLOT.y - 22, width: SW, height: 44, rx: 10, fill: "#FFFFFF", stroke: "#9C95C6", "stroke-width": 3, "stroke-dasharray": "7 5", "data-ov": "o-lo-xo" }, svg);
      el("line", { x1: bx, y1: Y0 + 40, x2: sx, y2: SLOT.y - 22, stroke: "#9C95C6", "stroke-width": 2, "stroke-dasharray": "3 4", "data-bg": 1 }, svg);
      /* quả bóng */
      var ball = el("g", { "data-ov": "bong" }, svg);
      el("circle", { r: 15, fill: "#F2545B", stroke: "#361D46", "stroke-width": 3 }, ball);
      el("path", { d: "M-15 0 Q0 -8 15 0 M-15 0 Q0 8 15 0", fill: "none", stroke: "#FFFFFF", "stroke-width": 2.2, opacity: 0.8 }, ball);
      el("circle", { cx: -5, cy: -6, r: 3.5, fill: "#FFFFFF", opacity: 0.8 }, ball);
      var bp = { x: bx, y: Y0 - 17 }, hops = [], ht = 0;
      function veBong() { ball.setAttribute("transform", "translate(" + bp.x.toFixed(1) + " " + bp.y.toFixed(1) + ")"); }
      veBong();
      /* lò xo (thẻ) */
      /* #214 (Minh 30/12, K14B Mức 4): play.hai → mỗi thẻ là HAI lò xo nối tiếp ("→ 7  ← 4"): bóng nảy lò xo đầu rồi nảy tiếp lò xo sau. Thẻ rộng hơn. */
      var HAI = !!P.hai || CH.some(function (c) { return buoc(c.text).length > 1; }), CW = HAI ? 128 : 96;
      var gap = Math.min(HAI ? 140 : 128, 560 / CH.length), sel = null;
      var cards = CH.map(function (c, i) {
        var hx = W / 2 + (i - (CH.length - 1) / 2) * gap, g = el("g", { "data-ov": "lo-xo", "data-id": c.id }, svg), gi = el("g", {}, g);   /* gi: nhóm trong (rung nhẹ L1 – không đè transform của g) */
        el("rect", { x: -CW / 2, y: -22, width: CW, height: 44, rx: 12, fill: "#FFF6D8", stroke: "#E0A100", "stroke-width": 3 }, gi);
        if (HAI) { var bs = buoc(c.text); bs.forEach(function (b0, j) { var cx = (j - 0.5) * CW / 2; el("path", { d: "M" + (cx - 26) + " 13 l3 -5 l4 10 l4 -10 l4 10 l3 -5", fill: "none", stroke: "#C9A24A", "stroke-width": 2, "stroke-linejoin": "round" }, gi); K.text(gi, cx, 4, (b0 > 0 ? "→ " : "← ") + Math.abs(b0), { "font-size": 21, fill: "#361D46" }); });
          el("line", { x1: 0, y1: -16, x2: 0, y2: 16, stroke: "#E0A100", "stroke-width": 2, "stroke-dasharray": "3 3" }, gi); }
        else { el("path", { d: "M-42 0 l3 -9 l5 18 l5 -18 l5 18 l3 -9", fill: "none", stroke: "#C9A24A", "stroke-width": 2.4, "stroke-linejoin": "round" }, gi);
        K.text(gi, 12, 9, String(c.text), { "font-size": 24, fill: "#361D46" }); }
        el("rect", { x: -CW / 2 - 2, y: -24, width: CW + 4, height: 48, fill: "transparent", "class": "pl-hit" }, g);
        var o = { id: c.id, g: g, gi: gi, home: { x: hx, y: TRAY }, m: K.mover(g, hx, TRAY), k: buoc(c.text) };
        K.drag(g, {
          start: function () { o.m.drag = true; K.top(g); },
          move: function (p) { o.m.set(p.x, p.y); o.m.drag = true; },
          drop: function (p) { o.m.drag = false; if (Math.abs(p.x - sx) < 70 && Math.abs(p.y - SLOT.y) < 46) dat(o.id); else if (sel === o.id) bo(); else o.m.to(o.home.x, o.home.y); },
          tap: function () { if (sel === o.id) bo(); else dat(o.id); }
        });
        return o;
      });
      function buoc(t) { var out = [], re = /([→←])\s*(\d+)/g, m; while ((m = re.exec(String(t)))) out.push(m[1] === "←" ? -m[2] : +m[2]); return out.length ? out : [0]; }   // #214: một hoặc hai lò xo
      function card(id) { return cards.filter(function (o) { return o.id === id; })[0]; }
      function nay(ks) {   // bóng nảy từng bước theo từng lò xo (ra ngoài tia thì dừng ở đầu tia); #214: lò xo sau nảy tiếp từ chỗ lò xo trước
        hops = []; var cur = A;
        [].concat(ks).forEach(function (k, j) { var dir = k < 0 ? -1 : 1; if (j) hops.push([cur, cur, 1]);
          for (var i = 0; i < Math.abs(k); i++) { var nx = cur + dir; if (nx < 0 || nx > N) break; hops.push([cur, nx]); cur = nx; } });
        ht = 0; if (K.reduced) { bp.x = X(cur); bp.y = Y0 - 17; hops = []; veBong(); }
      }
      function dat(id) {
        if (sel && sel !== id) { var c0 = card(sel); c0.m.to(c0.home.x, c0.home.y); }
        sel = id; var o = card(id); K.top(o.g); o.m.to(sx, SLOT.y); nay(o.k); K.changed();
      }
      function bo() { if (!sel) return; var o = card(sel); o.m.to(o.home.x, o.home.y); sel = null; hops = []; bp.x = bx; bp.y = Y0 - 17; veBong(); K.changed(); }
      K.frame(function (dt) {
        if (!hops.length) return;
        ht += dt / 260; var h = hops[0], t = Math.min(1, ht);
        bp.x = X(h[0]) + (X(h[1]) - X(h[0])) * t; bp.y = Y0 - 17 - (h[2] ? 0 : Math.sin(Math.PI * t) * 46); veBong();   // h[2]: nghỉ một nhịp giữa hai lò xo
        if (t >= 1) { hops.shift(); ht = 0; }
      });
      return {
        reset: function (initial) {
          if (sel) { var o = card(sel); o.m.set(o.home.x, o.home.y); } sel = null; hops = []; bp.x = bx; bp.y = Y0 - 17; veBong();
          if (initial) {
            var sv = typeof K.saved === "string" ? K.saved : null;
            if (sv && card(sv)) { sel = sv; card(sv).m.set(sx, SLOT.y); nay(card(sv).k); hops = []; var end = A; card(sv).k.forEach(function (kk) { end = Math.max(0, Math.min(N, end + kk)); }); bp.x = X(end); veBong(); }
            if (K.goiY) K.goiY(cards.map(function (o) { return o.gi; }));
          } else K.changed();
        },
        getValue: function () { return sel || ""; },
        isComplete: function () { return !!sel; },
        state: function () { return { sel: sel, bong: Math.round((bp.x - XL) / step) }; }
      };
    }
  });
})();
