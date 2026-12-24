/* 🎨 #72 · kind "truc_so_the" – lớp 1 TREO THẺ SỐ LÊN TRỤC SỐ (đề chính "Ôn tập HK1" câu 5; DE-CHINH-ON-TAP-HK1.md mục A; mẫu mau-on-tap q5).
   play: {kind:"truc_so_the", max:20, marks:[0,5,10,15,20], tags:[3,12,6,7,4,9]}   loại câu multi_number (định dạng thiet-ke/tro-choi/DINH-DANG-72.md)
   · trục 0 → max, vạch từng đơn vị (vạch to + số ở marks). Khay dưới: các thẻ theo đúng thứ tự cô cho.
   · KÉO thẻ lên trục (hoặc chạm thẻ → chạm trục) → thẻ treo vào VẠCH GẦN NHẤT (E3: treo đúng vạch như Matific).
     Vạch lẻ dây ngắn, vạch chẵn dây dài → 2 thẻ cạnh nhau không đè. Vạch đã có thẻ → thẻ cũ về khay.
   · chạm thẻ đang treo / kéo xuống khay → về khay. ↻ → mọi thẻ về khay.
   · #76 (M27): mỗi thẻ có SẴN sợi dây chỉ trên đầu (cả lúc nằm khay, lúc kéo) – đầu dây có nút tròn. Thả → ĐẦU DÂY quyết vạch:
     vạch gần đầu dây nhất (đầu dây ra khỏi khay = treo). Lúc kéo, vạch sắp treo sáng lên. Treo xong dây dài ra tới trục.
   · value {t3:"3", t12:"12", …} = số ở vạch con treo thẻ đó ("" = còn trong khay). Khoá = blanks[].id (ghép theo thứ tự tags nếu không phải t<n>).
   · Cảnh là chỗ trả lời (def.answer). Không chữ. Loé thẻ khay lúc mở câu. Sau Xong: thẻ đã treo nảy lần lượt. */
(function () {
  "use strict";
  var INK = "#361D46";
  /* #72: đt dọc → cảnh dọc 600×580 (thẻ to gấp ~1,4 lần, khay 2 hàng); máy ngang / iPad → 900×430 như mẫu q5 */
  function portrait() { return !!(window.matchMedia && matchMedia("(orientation: portrait) and (max-width: 700px)").matches); }
  /* #76: khay cao hơn + thẻ thấp hơn để sợi dây trên đầu thẻ (STR) nằm gọn trong khay */
  var STR = 30;
  var LAND = { W: 900, H: 430, Y: 112, X0: 60, X1: 840, tray: [70, 300, 760, 122], cols: 6, rowY: [356], gapMax: 118 };
  var PORT = { W: 600, H: 590, Y: 146, X0: 50, X1: 552, tray: [40, 318, 520, 256], cols: 3, rowY: [372, 488], gapMax: 150 };

  Play.register("truc_so_the", {
    W: 900, H: 430, answer: true,
    size: function () { var L = portrait() ? PORT : LAND; return { W: L.W, H: L.H }; },
    build: function (K) {
      var L = K.W === PORT.W && K.H === PORT.H ? PORT : LAND, W = L.W, H = L.H, Y = L.Y, X0 = L.X0, X1 = L.X1, DROP_Y = L.tray[1] - 4;   // #76: so với ĐẦU DÂY
      K.style("truc_so_the", ".play-truc-so-the .play-svg{touch-action:none}");   // cả cảnh là chỗ kéo thẻ – không để trình duyệt cuộn/huỷ kéo (Chrome pointercancel)
      var P = K.play, svg = K.svg, el = K.el, q = K.q;
      var max = Math.max(5, +P.max || 20), U = (X1 - X0) / max;
      var marks = Array.isArray(P.marks) ? P.marks : [0, 5, 10, 15, 20].filter(function (n) { return n <= max; });
      var nums = (P.tags || [3, 12, 6, 7, 4, 9]).map(Number);
      var bl = (q.blanks || []).map(function (b) { return b.id; });
      var ids = nums.map(function (n, i) { return bl.indexOf("t" + n) >= 0 ? "t" + n : (bl.length === nums.length ? bl[i] : "t" + n); });
      function X(n) { return X0 + n * U; }

      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FFFBF2", "data-bg": 1 }, svg);
      /* trục số */
      var axis = el("g", { "data-ov": "truc" }, svg);
      el("line", { x1: X0 - 22, y1: Y, x2: X1 + 26, y2: Y, stroke: INK, "stroke-width": 4, "stroke-linecap": "round" }, axis);
      el("path", { d: "M" + (X1 + 34) + " " + Y + " l-14 -9 v18Z", fill: INK }, axis);
      for (var n = 0; n <= max; n++) {
        var big = marks.indexOf(n) >= 0;
        el("line", { x1: X(n), y1: Y - (big ? 14 : 9), x2: X(n), y2: Y + (big ? 14 : 9), stroke: INK, "stroke-width": big ? 4 : 2.5 }, axis);
        if (big) K.text(svg, X(n), Y - 24, String(n), { "font-size": L === PORT ? 31 : 26, fill: INK, "data-ov": "so-" + n });   // #180: đt dọc số trên trục to hơn (≥ 16 px)
      }
      /* khay */
      el("rect", { x: L.tray[0], y: L.tray[1], width: L.tray[2], height: L.tray[3], rx: 24, fill: "#F4EAD8", stroke: "#D9C3A0", "stroke-width": 3, "data-bg": 1 }, svg);
      var perRow = Math.max(L.cols, Math.ceil(nums.length / L.rowY.length)), gap = Math.min(L.gapMax, (L.tray[2] - 100) / Math.max(1, perRow - 1));
      var holes = el("g", {}, svg);
      /* #76: vạch sắp treo (đầu dây đang ở gần) sáng lên lúc kéo */
      var aim = el("circle", { cx: 0, cy: Y, r: 15, fill: "#FCB515", opacity: 0, "pointer-events": "none" }, svg);
      svg.insertBefore(aim, axis);
      /* #180 (RA-HOC-SINH-179 #6): đt dọc vạch cách nhau ~14 px – lúc kéo hiện SỐ TO của vạch sắp treo (bong bóng trên trục), lệch vài px là thấy ngay */
      var aimB = el("g", { opacity: 0, "pointer-events": "none" }, svg);
      el("path", { d: "M-34 -78 H34 Q44 -78 44 -68 V-30 Q44 -20 34 -20 H10 L0 -8 L-10 -20 H-34 Q-44 -20 -44 -30 V-68 Q-44 -78 -34 -78Z", fill: "#361D46" }, aimB);
      var aimT = K.text(aimB, 0, -35, "", { "font-size": 40, fill: "#FFD45C" });
      var tags = nums.map(function (num, i) {
        var r = Math.floor(i / perRow), inRow = Math.min(perRow, nums.length - r * perRow), c = i - r * perRow;
        var home = { x: W / 2 + (c - (inRow - 1) / 2) * gap, y: L.rowY[Math.min(r, L.rowY.length - 1)] };
        el("rect", { x: home.x - 25, y: home.y - 12, width: 50, height: 70, rx: 12, fill: "none", stroke: "#D9C3A0", "stroke-width": 2.5, "stroke-dasharray": "6 6" }, holes);
        var g = el("g", { "class": "tst-tag" }, svg);
        var str = el("line", { x1: 0, y1: -1, x2: 0, y2: -1 - STR, stroke: "#8a6a4a", "stroke-width": 2.5, "stroke-linecap": "round" }, g);   // #76: dây có sẵn
        var knot = el("circle", { cx: 0, cy: -1 - STR, r: 5.5, fill: "#fff", stroke: "#8a6a4a", "stroke-width": 2.5 }, g);
        var body = el("g", { "data-ov": "the-" + num }, g);
        el("path", { d: "M-23 0 L-12 -10 H12 L23 0 V48 Q23 56 15 56 H-15 Q-23 56 -23 48Z", fill: "#FFD9C4", stroke: "#B5714E", "stroke-width": 3, "stroke-linejoin": "round" }, body);
        el("circle", { cx: 0, cy: -1, r: 4, fill: "#fff", stroke: "#B5714E", "stroke-width": 2 }, body);
        K.text(body, 0, 38, String(num), { "font-size": 28, fill: INK });
        el("rect", { x: -39, y: -16, width: 78, height: 80, fill: "transparent", "class": "pl-hit" }, g);   // #180: vùng chạm rộng hơn (đt dọc ≥ 44 px)
        /* #76: cầm được cả sợi dây (dải hẹp) – CHỈ khi thẻ ở khay; thẻ đã treo thì tắt, để không che vạch bên cạnh khi chạm–chạm */
        var strHit = el("rect", { x: -12, y: -10 - STR, width: 24, height: STR - 6, fill: "transparent", "class": "pl-hit" }, g);
        var t = { id: ids[i], num: num, g: g, str: str, knot: knot, strHit: strHit, body: body, home: home, at: null, m: K.mover(g, home.x, home.y), off: null };
        K.drag(g, {
          start: function (p0) { K.select(null); t.off = { x: t.m.x - p0.x, y: t.m.y - p0.y }; t.m.drag = true; K.top(g); },
          move: function (p) { t.m.x = t.m.tx = p.x + t.off.x; t.m.y = t.m.ty = p.y + t.off.y; aimAt(tipY(t) < DROP_Y ? near(t.m.x) : null); },
          drop: function () { t.m.drag = false; aimAt(null); var at = tipY(t) < DROP_Y ? near(t.m.x) : null; place(t, at); },   // #76: ĐẦU DÂY quyết vạch · vị trí kéo cuối (không dùng toạ độ lúc nhấc tay – có máy báo 0)
          /* #77 bấm–bấm: chuột → thẻ theo con trỏ, bấm = thả (đầu dây quyết vạch như kéo); chạm → chạm vạch nào treo vạch đó (theo chỗ chạm), chạm khay → về khay */
          carry: true,
          place: function (p) { t.m.drag = false; aimAt(null); place(t, p.y < L.tray[1] - 18 ? near(p.x) : null); },
          cancel: function () { t.m.drag = false; aimAt(null); place(t, t.at); },
          tap: function () {
            if (t.at != null) { K.select(null); place(t, null); return; }
            if (K.sel === t.id) K.select(null); else K.select(t.id, g);
          }
        });
        return t;
      });
      function near(x) { return Math.max(0, Math.min(max, Math.round((x - X0) / U))); }
      function tipY(t) { return t.m.y - 1 - STR; }   // #76: đầu dây (nút tròn) – toạ độ cảnh
      function aimAt(n) {
        if (n == null) { aim.setAttribute("opacity", 0); aimB.setAttribute("opacity", 0); return; }
        aim.setAttribute("cx", X(n)); aim.setAttribute("opacity", 0.55);
        aimT.textContent = String(n); aimB.setAttribute("transform", "translate(" + Math.max(46, Math.min(W - 46, X(n))) + " " + (Y - 34) + ")"); aimB.setAttribute("opacity", 1); K.top(aimB);
      }
      function spot(n) { return { x: X(n), y: Y + (n % 2 ? 24 : 92) + 10 }; }
      function place(t, at, now) {
        if (at != null) tags.forEach(function (o) { if (o !== t && o.at === at) { o.at = null; o.m.to(o.home.x, o.home.y); } });
        t.at = at;
        var p = at == null ? t.home : spot(at);
        if (now) t.m.set(p.x, p.y); else t.m.to(p.x, p.y, { arc: 40 });
        if (now) return;
        if (K.pop && at != null) K.later(function () { K.pop(t.body); }, 380);
        K.changed();
      }
      K.onPlace(function (id, p) {
        var t = tags.filter(function (o) { return o.id === id; })[0];
        if (t && p.y < L.tray[1] - 18) place(t, near(p.x));
      });
      /* #76: dây luôn có: ở khay / lúc kéo dài STR; đã treo (đứng yên) → dài tới trục; đang bay lên → dài dần */
      K.frame(function () {
        tags.forEach(function (t) {
          var hang = t.at != null && !t.m.drag, y2 = -1 - STR;
          if (hang) y2 = Math.min(-1 - STR, Y - t.m.y);
          t.str.setAttribute("y2", y2.toFixed(1)); t.knot.setAttribute("cy", y2.toFixed(1));
          /* #180 (RA-HOC-SINH-179 #7): thẻ đã treo cầm được cả ở DÂY – dải hẹp, dừng cách trục 26 đơn vị để không che vạch bên cạnh */
          if (hang && y2 < -1 - STR - 4) { var top = y2 + 26; t.strHit.setAttribute("y", top.toFixed(1)); t.strHit.setAttribute("height", Math.max(0, -10 - top).toFixed(1)); t.strHit.setAttribute("x", -9); t.strHit.setAttribute("width", 18); t.strHit.style.display = ""; }
          else if (t.at != null) t.strHit.style.display = "none";
          else { t.strHit.setAttribute("y", -10 - STR); t.strHit.setAttribute("height", STR - 6); t.strHit.setAttribute("x", -12); t.strHit.setAttribute("width", 24); t.strHit.style.display = ""; }
        });
      });
      return {
        reset: function (initial) {
          K.select(null);
          var sv = initial && K.saved && typeof K.saved === "object" ? K.saved : {};
          tags.forEach(function (t) { t.at = null; });
          tags.forEach(function (t) {
            var v = sv[t.id], n2 = v === "" || v == null ? null : parseInt(v, 10);
            if (initial) place(t, isNaN(n2) || n2 == null ? null : Math.max(0, Math.min(max, n2)), true);
            else t.m.to(t.home.x, t.home.y);
          });
          if (!initial) K.changed();
          if (tags.every(function (t) { return t.at == null; })) K.cue(tags.map(function (t) { return t.body; }));
        },
        getValue: function () { var o = {}; tags.forEach(function (t) { o[t.id] = t.at == null ? "" : String(t.at); }); return o; },
        isComplete: function () { return tags.every(function (t) { return t.at != null; }); },
        played: function () { tags.filter(function (t) { return t.at != null; }).sort(function (a, b) { return a.at - b.at; }).forEach(function (t, i) { K.later(function () { K.pop(t.body); }, i * 110); }); },
        state: function () {
          return { U: U, Y: Y, X0: X0, tags: tags.map(function (t) { return { id: t.id, num: t.num, at: t.at, x: Math.round(t.m.x), y: Math.round(t.m.y), hx: Math.round(t.home.x), hy: Math.round(t.home.y) }; }) };
        }
      };
    }
  });
})();
