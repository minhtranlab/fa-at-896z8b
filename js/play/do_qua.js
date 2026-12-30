/* 🎨 #76 · kind "do_qua" – lớp 1 BÀI ĐỐ HÌNH TRÁI CÂY (đề chính "Ôn tập HK1" câu 10 MỚI – cô Nhung, M27; ảnh thiet-ke/M27/cau10-co-gui.png).
   JSON: type multi_number · blanks [{id:"tao"},{id:"cam"},{id:"dua"}] (mỗi ô = giá một loại quả)
         play {kind:"do_qua", rows:[[["tao","cam"],8], [["tao","cam","dua"],10], [["cam","dua"],7]]}
         (ô không mang tên quả → play.ask[i] là quả của ô thứ i).  answer {tao:"3", cam:"5", dua:"2"}.
   · Cảnh: 3 dòng hình quả:  🍎 + 🍊 = 8 · 🍎 + 🍊 + 🍍 = 10 · 🍊 + 🍍 = 7  (dứa vẽ như cửa hàng câu 1). Không chữ.
   · Bên phải (đt dọc: dưới): 🍎 = ☐ · 🍊 = ☐ · 🍍 = ☐ + bàn phím số (lõi #71 def.num – gõ số lớp 1 như mọi câu).
   · Ô đang gõ → mọi quả cùng loại trong cảnh sáng lên. Chạm một quả trong cảnh → gõ vào ô của quả đó. Chạm dòng → ô dòng đó.
   · Không báo đúng/sai. ↻: chỉ bỏ sáng, về ô đầu (số đã gõ giữ – như các câu gõ số). Sau Xong: các quả nảy lần lượt.
   CSS riêng (style id "do-qua-76") – không dùng chung CSS của #71 (Terminal khác đang sửa).
   · #83 (M30.3, D82 – cô muốn CÓ CÁI CÂN): dưới 3 dòng phép tính hình là CÂN ĐĨA (dáng như kind balance câu 9) + KHAY 3 loại quả (táo, cam, dứa).
     Bấm–bấm (hoặc kéo) một quả trong khay → quả mới nhấc lên → bấm đĩa trái / phải = đặt lên (mỗi đĩa tối đa 8 quả, mỗi loại bao nhiêu cũng được).
     Quả trên đĩa: bấm → nhấc → bấm đĩa kia = chuyển đĩa · bấm chỗ khác = trả về khay. "Nặng" của mỗi quả = giá của nó, KHÔNG hiện số:
     máy tự giải từ 3 dòng phép tính của đề (không thêm đáp án vào đề; play.weights {tao:3,…} nếu muốn đặt tay; giải không ra → không có cân).
     Cân nghiêng CỐ ĐỊNH ±9° về bên nặng hơn (như câu 9 – không đoán số qua độ nghiêng); hai đĩa bằng nhau (có quả) → nằm ngang + đòn cân sáng xanh.
     ↻ = dọn cân (quả về khay), số đã gõ giữ nguyên. Cân là giấy nháp: không lưu, không gửi, không chấm. */
(function () {
  "use strict";
  var INK = "#361D46";
  var CSS = [
    ".play-do-qua .dq-rows { display: flex; flex-direction: column; align-items: stretch; gap: clamp(6px, 1.2vh, 12px); }",
    ".play-do-qua .dq-row { display: flex; align-items: center; justify-content: center; gap: .25em; font: 800 34px/1 var(--f-kid); color: var(--c-txt, #f6f4ff);",
    "  padding: 5px 14px; border-radius: 16px; border: 3px solid transparent; cursor: pointer; touch-action: manipulation; white-space: nowrap; }",
    ".play-do-qua .dq-row.act { border-color: rgba(252, 181, 21, .6); background: rgba(252, 181, 21, .08); }",
    ".play-do-qua .dq-ic { width: 1.6em; height: 1.6em; flex: none; display: block; overflow: visible; }",
    ".play-do-qua .dq-row .l1-cell { min-width: 1.9em; height: 1.55em; min-height: 0; font-size: 1em; line-height: 1; padding: .06em .2em 0; border-radius: 14px; box-sizing: border-box; }",
    ".play-do-qua .dq-pop { animation: pl-pop .35s ease-out; }",
    ".play-do-qua .play-svg { touch-action: manipulation; }",
    ".play-l1.play-do-qua .l1-body .l1-snp { gap: clamp(10px, 1.8vh, 18px); }",
    ".play-do-qua .keypad { --key: clamp(44px, min(5.6vw, 8.4vh), 64px); }",
    "@media (orientation: landscape) and (min-height: 600px) {",
    "  .play-l1.play-do-qua .l1-body.l1-sn > .l1-main { flex-direction: row; align-items: center; gap: clamp(14px, 2.4vw, 32px); }",
    "  .play-l1.play-do-qua .l1-body.l1-sn > .l1-main > .play-hold { flex: 1 1 auto; height: 100%; width: auto; }",
    "}",
    "@media (orientation: landscape) and (max-height: 599px) {",
    "  .play-do-qua .dq-row { font-size: 26px; padding: 3px 8px; }",
    "  .play-do-qua .keypad { --key: clamp(40px, 11.4vw, 50px); gap: 8px 7px; }",
    "}",
    /* đt dọc: 3 dòng quả = ☐ (trái) | bàn phím 3 cột (phải) – cảnh được cao hơn */
    "@media (orientation: portrait) {",
    "  .play-l1.play-do-qua .l1-body .l1-snp { flex-direction: row; align-items: center; justify-content: center; gap: 12px; }",
    "  .play-do-qua .dq-rows { gap: 8px; }",
    "  .play-do-qua .dq-row { font-size: 28px; padding: 3px 8px; gap: .2em; }",
    "  .play-do-qua .keypad { --key: clamp(40px, 11.5vw, 50px); grid-template-columns: repeat(3, var(--key)); grid-template-rows: none; gap: 8px; }",
    "  .play-do-qua .key-del { grid-column: auto; grid-row: auto; }",
    "}"
  ].join("\n");

  /* quả vẽ quanh (0, 0), cao ~56 – táo, cam (như cửa hàng câu 1), dứa (như cửa hàng câu 1) */
  var FRUIT = {
    tao: function (el, p) {
      el("path", { d: "M0 -12 C-8 -22 -26 -18 -26 0 C-26 16 -14 28 -6 27 C-3 27 -2 25 0 25 C2 25 3 27 6 27 C14 28 26 16 26 0 C26 -18 8 -22 0 -12Z", fill: "#E8423A", stroke: "#A82A24", "stroke-width": 3, "stroke-linejoin": "round" }, p);
      el("path", { d: "M0 -12 Q1 -20 5 -26", stroke: "#6B4A2B", "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, p);
      el("path", { d: "M4 -20 Q14 -28 20 -20 Q12 -14 4 -20Z", fill: "#58B592", stroke: "#3E9474", "stroke-width": 2 }, p);
      el("ellipse", { cx: -12, cy: -4, rx: 4, ry: 7, fill: "#fff", opacity: 0.4 }, p);
    },
    cam: function (el, p) {
      el("circle", { r: 24, fill: "#FFA53D", stroke: "#D9822B", "stroke-width": 3 }, p);
      el("path", { d: "M0 -23 q10 -12 20 -6 q-10 10 -20 6Z", fill: "#58B592" }, p);
      el("circle", { cx: -8, cy: -8, r: 5, fill: "#fff", opacity: 0.45 }, p);
      [[6, 4], [-4, 10], [10, -6], [-10, 2]].forEach(function (d) { el("circle", { cx: d[0], cy: d[1], r: 1.4, fill: "#D9822B" }, p); });
    },
    dua: function (el, p) {
      var g = el("g", { transform: "translate(0 4) scale(1.15)" }, p);
      el("ellipse", { cx: 0, cy: 8, rx: 16, ry: 20, fill: "#F2B33D", stroke: "#B07A1E", "stroke-width": 3 }, g);
      el("path", { d: "M-12 -4 L12 20 M-15 8 L4 27 M-6 -10 L15 10 M12 -4 L-12 20 M15 8 L-4 27 M6 -10 L-15 10", stroke: "#B07A1E", "stroke-width": 1.8 }, g);
      el("path", { d: "M0 -12 l-10 -14 l8 6 l2 -10 l2 10 l8 -6Z", fill: "#58B592", stroke: "#3E9474", "stroke-width": 2.5, "stroke-linejoin": "round" }, g);
    }
  };
  var ALIAS = { apple: "tao", orange: "cam", pineapple: "dua", thom: "dua", khom: "dua" };
  function fk(k) { k = String(k || "").toLowerCase(); return FRUIT[k] ? k : ALIAS[k] || null; }

  function rowsOf(P) { return (P.rows || []).map(function (r) { return { q: (r[0] || r.q || []).map(fk), sum: +(r[1] != null ? r[1] : r.sum) }; }); }
  function kindsOf(q) { var P = q.play || {}; return (q.blanks || []).map(function (b, i) { return fk(b.id) || fk((P.ask || [])[i]); }); }
  /* #83: "nặng" mỗi quả cho cân = nghiệm của các dòng phép tính (khử Gauss); sai / thiếu dòng → null (không có cân) */
  function weightsOf(q) {
    var P = q.play || {}, ks = kindsOf(q);
    if (P.balance === false || !ks.length || ks.some(function (k) { return !k; })) return null;
    if (P.weights && typeof P.weights === "object") { var w0 = {}; ks.forEach(function (k) { w0[k] = +P.weights[k]; }); return ks.every(function (k) { return w0[k] > 0; }) ? w0 : null; }
    var rows = rowsOf(P), n = ks.length;
    if (rows.length < n || rows.some(function (r) { return isNaN(r.sum) || r.q.some(function (k) { return ks.indexOf(k) < 0; }); })) return null;
    var M = rows.map(function (r) { var v = ks.map(function (k) { return r.q.filter(function (x) { return x === k; }).length; }); v.push(r.sum); return v; });
    for (var c = 0; c < n; c++) {
      var pv = -1; for (var i = c; i < M.length; i++) if (Math.abs(M[i][c]) > 1e-9) { pv = i; break; }
      if (pv < 0) return null;
      var t = M[c]; M[c] = M[pv]; M[pv] = t;
      var d = M[c][c]; M[c] = M[c].map(function (x) { return x / d; });
      for (var j = 0; j < M.length; j++) if (j !== c && Math.abs(M[j][c]) > 1e-12) { var f = M[j][c]; M[j] = M[j].map(function (x, k) { return x - f * M[c][k]; }); }
    }
    var w = {}; ks.forEach(function (k, i) { w[k] = Math.round(M[i][n] * 1000) / 1000; });
    var ok = ks.every(function (k) { return w[k] > 0; }) && rows.every(function (r) { return Math.abs(r.q.reduce(function (a, k) { return a + w[k]; }, 0) - r.sum) < 1e-6; });
    return ok ? w : null;
  }

  /* ---------- #83: CÂN ĐĨA + KHAY QUẢ (phần dưới cảnh, y 266–616; dáng như kind balance câu 9) ---------- */
  function balance(K, kinds, W8) {
    var el = K.el, svg = K.svg, PV = { x: 300, y: 330 }, HALF = 150, RIM = 92, MAXP = 8, GAPX = 36, GAPY = 30;
    el("rect", { x: 14, y: 266, width: 572, height: 348, rx: 22, fill: "#FFF1DC", stroke: "#EBD9BC", "stroke-width": 2.5, "data-bg": 1 }, svg);
    el("rect", { x: 70, y: 520, width: 460, height: 10, rx: 5, fill: "--p-shelf", "data-bg": 1 }, svg);   // mặt đất
    el("polygon", { points: "300,488 262,520 338,520", fill: "--p-ink" }, svg);
    el("rect", { x: 294, y: 330, width: 12, height: 166, rx: 4, fill: "--p-ink" }, svg);
    var halo = el("rect", { x: 136, y: 314, width: 328, height: 32, rx: 16, fill: "#7CF2A0", opacity: 0, "pointer-events": "none" }, svg);   // thăng bằng → sáng
    var beam = el("rect", { x: 150, y: 324, width: 300, height: 12, rx: 6, fill: "--p-ink" }, svg);
    var pivot = el("circle", { cx: 300, cy: 330, r: 12, fill: "--c-yel" }, svg);
    var bowl = "M-88 " + RIM + " H88 Q76 " + (RIM + 24) + " 0 " + (RIM + 24) + " Q-76 " + (RIM + 24) + " -88 " + RIM + "Z";
    var pans = {};
    ["L", "R"].forEach(function (sd) {
      var g = el("g", { "class": "dq-pan", "data-side": sd }, svg);
      el("path", { d: "M0 0 V12 M-84 " + RIM + " V30 L0 12 L84 30 V" + RIM, fill: "none", stroke: "--p-ink", "stroke-width": 3, "stroke-linejoin": "round" }, g);
      el("path", { d: bowl, fill: "--p-pan", stroke: "--p-pan-d", "stroke-width": 2 }, g);
      el("path", { d: "M-100 20 H100 V" + (RIM + 34) + " H-100Z", fill: "transparent", "class": "pl-hit" }, g);   // bấm cả vùng đĩa
      pans[sd] = { g: g };
    });
    /* khay: mỗi loại một đống 3 quả – lấy bao nhiêu cũng được */
    el("rect", { x: 92, y: 540, width: 416, height: 66, rx: 18, fill: "#F3E2B8", stroke: "#C9A869", "stroke-width": 3, "data-bg": 1 }, svg);
    var layer = null, on = { L: [], R: [] }, fly = [], ghost = null, ang = 0, PP = { L: { x: PV.x - HALF, y: PV.y }, R: { x: PV.x + HALF, y: PV.y } };
    var src = kinds.map(function (k, i) {
      var x = 300 + (i - (kinds.length - 1) / 2) * 130, y = 574;
      var g = el("g", { "class": "dq-src", "data-k": k, "data-ov": "khay-" + k, role: "button", "aria-label": k, transform: "translate(" + x + " " + y + ")" }, svg);
      [[-21, 8], [21, 8], [0, -9]].forEach(function (d) { var a = el("g", { transform: "translate(" + d[0] + " " + d[1] + ") scale(0.6)" }, g); FRUIT[k](el, a); });
      el("rect", { x: -58, y: -34, width: 116, height: 66, fill: "transparent", "class": "pl-hit" }, g);
      var o = { k: k, g: g, x: x, y: y - 4 };
      K.drag(g, {
        carry: true,   // bấm–bấm (lõi #77): bấm khay → quả mới nhấc lên (chuột: theo con trỏ) → bấm đĩa = đặt lên; bấm chỗ khác / bấm lại khay → quả về khay
        start: function (p0) { var c = mk(k); c.drag = true; c.x = c.px = p0.x; c.y = c.py = p0.y - 6; put(c); ghost = c; return c.g; },
        move: function (p) { if (ghost) { ghost.px = p.x; ghost.py = p.y - 6; } },
        drop: function (p) { var c = ghost; ghost = null; if (c) { c.drag = false; land(c, panAt(p), o); } },
        tap: function () { var c = mk(k); c.x = o.x; c.y = o.y; land(c, sum("L") <= sum("R") ? "L" : "R", o); }   // (lớp 3 – không dùng) chạm = đặt lên đĩa nhẹ hơn
      });
      return o;
    });
    layer = el("g", { "class": "dq-bal" }, svg);   // quả trên cân nằm trên cùng
    function mk(k) {
      var g = el("g", { "class": "dq-w", "data-k": k }, layer);
      el("circle", { r: 19, fill: "transparent", "class": "pl-hit" }, g);
      var art = el("g", { transform: "scale(0.56)" }, g); FRUIT[k](el, art);
      return { k: k, g: g, art: art, x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0, drag: false, bound: false };
    }
    function put(c) { c.g.setAttribute("transform", "translate(" + c.x.toFixed(1) + " " + c.y.toFixed(1) + ")"); }
    function sum(sd) { return on[sd].reduce(function (a, c) { return a + W8[c.k]; }, 0); }
    function sideOf(c) { return on.L.indexOf(c) >= 0 ? "L" : on.R.indexOf(c) >= 0 ? "R" : null; }
    function panAt(p) {
      var best = null, bd = 1e9;
      ["L", "R"].forEach(function (sd) { var d = Math.hypot(p.x - PP[sd].x, p.y - (PP[sd].y + RIM - 24)); if (d < bd) { bd = d; best = sd; } });
      return bd < 112 ? best : null;
    }
    function srcOf(k) { return src.filter(function (o) { return o.k === k; })[0]; }
    function goBack(c) {   // về khay rồi biến
      var o = srcOf(c.k); c.drag = false; c.tx = o.x; c.ty = o.y; c.g.style.pointerEvents = "none"; fly.push(c);
      K.later(function () { c.g.style.transition = "opacity .2s"; c.g.style.opacity = "0"; }, 300);
      K.later(function () { var i = fly.indexOf(c); if (i >= 0) fly.splice(i, 1); if (c.g.parentNode) c.g.parentNode.removeChild(c.g); }, 520);
    }
    function land(c, sd, o) {
      if (!sd) { goBack(c); return; }
      if (on[sd].length >= MAXP) { K.pop(pans[sd].g.lastChild.previousSibling); goBack(c); return; }   // đĩa đầy → quả về khay
      on[sd].push(c); bind(c); if (o) K.pop(o.g);
    }
    function bind(c) {
      if (c.bound) return; c.bound = true;
      K.drag(c.g, {
        carry: true,   // quả trên đĩa: bấm → nhấc → bấm đĩa kia = chuyển · bấm ngoài đĩa = về khay · bấm lại = hủy
        start: function () { c.drag = true; c.px = c.x; c.py = c.y; K.top(c.g); c.art.setAttribute("transform", "scale(0.66)"); return c.g; },
        move: function (p) { c.px = p.x; c.py = p.y - 6; },
        drop: function (p) {
          c.drag = false; c.art.setAttribute("transform", "scale(0.56)");
          var to = panAt(p), from = sideOf(c);
          if (to === from) return;
          if (from) on[from].splice(on[from].indexOf(c), 1);
          if (!to) { goBack(c); return; }
          if (on[to].length >= MAXP) { if (from) on[from].push(c); return; }
          on[to].push(c);
        },
        cancel: function () { c.drag = false; c.art.setAttribute("transform", "scale(0.56)"); },
        tap: function () { var f = sideOf(c); if (f) on[f].splice(on[f].indexOf(c), 1); goBack(c); }
      });
    }
    function step(dt, snap) {
      var L = sum("L"), R = sum("R"), tg = L === R ? 0 : (R > L ? 9 : -9), f = Math.min(1, 0.12 * dt / 16);
      ang = K.reduced || snap ? tg : ang + (tg - ang) * f;
      if (Math.abs(tg - ang) < 0.01) ang = tg;
      var a = ang * Math.PI / 180, rot = "rotate(" + ang.toFixed(3) + " " + PV.x + " " + PV.y + ")", lit = L === R && L > 0;
      beam.setAttribute("transform", rot); halo.setAttribute("transform", rot); halo.setAttribute("opacity", lit ? 0.8 : 0);
      pivot.style.fill = lit ? "var(--c-green)" : "var(--c-yel)";
      PP = { L: { x: PV.x - HALF * Math.cos(a), y: PV.y - HALF * Math.sin(a) }, R: { x: PV.x + HALF * Math.cos(a), y: PV.y + HALF * Math.sin(a) } };
      ["L", "R"].forEach(function (sd) {
        pans[sd].g.setAttribute("transform", "translate(" + PP[sd].x.toFixed(2) + " " + PP[sd].y.toFixed(2) + ")");
        var list = on[sd].filter(function (c) { return !c.drag; });
        list.forEach(function (c, j) {
          var row = Math.floor(j / 4), inRow = Math.min(4, list.length - row * 4), col = j % 4;
          c.tx = PP[sd].x + (col - (inRow - 1) / 2) * GAPX; c.ty = PP[sd].y + RIM - 17 - row * GAPY;
        });
      });
      var g2 = Math.min(1, 0.22 * dt / 16);
      on.L.concat(on.R, fly, ghost ? [ghost] : []).forEach(function (c) {
        if (c.drag) { c.x = c.px; c.y = c.py; }
        else if (K.reduced || snap) { c.x = c.tx; c.y = c.ty; }
        else { c.x += (c.tx - c.x) * g2; c.y += (c.ty - c.y) * g2; if (Math.abs(c.tx - c.x) < 0.05) c.x = c.tx; if (Math.abs(c.ty - c.y) < 0.05) c.y = c.ty; }
        put(c);
      });
    }
    K.frame(step);
    svg.style.touchAction = "none";
    return {
      cues: src.map(function (o) { return o.g; }),
      clear: function (first) {   // ↻ = dọn cân: quả về khay
        if (K.uncarry) K.uncarry();
        on.L.splice(0).concat(on.R.splice(0)).forEach(function (c) { if (first) { if (c.g.parentNode) c.g.parentNode.removeChild(c.g); } else goBack(c); });
        if (first) { ang = 0; step(16, true); }
      },
      played: function () { K.pop(pivot); },
      state: function () {
        var pos = function (c) { return { k: c.k, x: Math.round(c.x), y: Math.round(c.y) }; };
        return { L: on.L.map(function (c) { return c.k; }), R: on.R.map(function (c) { return c.k; }), sumL: sum("L"), sumR: sum("R"), ang: +ang.toFixed(2),
          lit: +halo.getAttribute("opacity") > 0, pans: { L: { x: +PP.L.x.toFixed(1), y: +(PP.L.y + RIM - 24).toFixed(1) }, R: { x: +PP.R.x.toFixed(1), y: +(PP.R.y + RIM - 24).toFixed(1) } },
          src: src.map(function (o) { return { k: o.k, x: o.x, y: o.y }; }), onPan: on.L.concat(on.R).map(pos), w: W8 };
      }
    };
  }

  /* ---------- #214 (Minh 30/12, K42B): CÂN CHƠI ĐƯỢC BẰNG THẺ SỐ – play.the_so = 10 | 20 ----------
     #215 (Minh duyệt lô 214): quả VÀ thẻ số đặt được lên BẤT KỲ đĩa nào (vd trái: 6 + 🍎, phải: 12) – kéo tới gần đĩa nào thì vào đĩa đó
     (bên trái / phải trục cân); kéo vật trên đĩa sang đĩa kia được. Chạm ở khay = đặt nhanh (quả → đĩa trái, thẻ → đĩa phải) như #214;
     chạm vật trên đĩa = cất về khay. Mỗi đĩa tối đa 8 vật (đầy → vật về khay). Hai bên bằng nhau → thăng bằng.
     Cân nghiêng CỐ ĐỊNH ±9° về bên nặng hơn, bằng nhau (có vật cả hai bên) → nằm ngang + đòn cân sáng xanh: con tìm được số của mỗi quả.
     Giấy nháp: không lưu, không chấm (D108). Bản in (play.__in) không vẽ cân – chỉ các dòng hình = số. */
  function balanceSo(K, kinds, W8, NMAX) {
    var el = K.el, svg = K.svg, PV = { x: 300, y: 330 }, HALF = 150, RIM = 92, MAXP = 8, GAPX = 40, GAPY = 30;
    var HN = NMAX > 10 ? 2 : 1, HB = 616 + HN * 54 + 8;
    el("rect", { x: 14, y: 266, width: 572, height: HB - 266, rx: 22, fill: "#FFF1DC", stroke: "#EBD9BC", "stroke-width": 2.5, "data-bg": 1 }, svg);
    el("rect", { x: 70, y: 520, width: 460, height: 10, rx: 5, fill: "--p-shelf", "data-bg": 1 }, svg);
    el("polygon", { points: "300,488 262,520 338,520", fill: "--p-ink" }, svg);
    el("rect", { x: 294, y: 330, width: 12, height: 166, rx: 4, fill: "--p-ink" }, svg);
    var halo = el("rect", { x: 136, y: 314, width: 328, height: 32, rx: 16, fill: "#7CF2A0", opacity: 0, "pointer-events": "none" }, svg);
    var beam = el("rect", { x: 150, y: 324, width: 300, height: 12, rx: 6, fill: "--p-ink" }, svg);
    var pivot = el("circle", { cx: 300, cy: 330, r: 12, fill: "--c-yel" }, svg);
    var bowl = "M-88 " + RIM + " H88 Q76 " + (RIM + 24) + " 0 " + (RIM + 24) + " Q-76 " + (RIM + 24) + " -88 " + RIM + "Z";
    var pans = {};
    ["L", "R"].forEach(function (sd) {
      var g = el("g", { "class": "dq-pan", "data-side": sd }, svg);
      el("path", { d: "M0 0 V12 M-84 " + RIM + " V30 L0 12 L84 30 V" + RIM, fill: "none", stroke: "--p-ink", "stroke-width": 3, "stroke-linejoin": "round" }, g);
      el("path", { d: bowl, fill: "--p-pan", stroke: "--p-pan-d", "stroke-width": 2 }, g);
      pans[sd] = { g: g };
    });
    /* khay quả (trên) + khay thẻ số (dưới, 1…NMAX, mỗi hàng 10 thẻ) */
    el("rect", { x: 92, y: 540, width: 416, height: 66, rx: 18, fill: "#F3E2B8", stroke: "#C9A869", "stroke-width": 3, "data-bg": 1 }, svg);
    el("rect", { x: 22, y: 612, width: 556, height: HN * 54 + 4, rx: 16, fill: "#E9F2FB", stroke: "#B9CFE6", "stroke-width": 2.5, "data-bg": 1 }, svg);
    var layer = null, on = { L: [], R: [] }, fly = [], ang = 0, PP = { L: { x: PV.x - HALF, y: PV.y }, R: { x: PV.x + HALF, y: PV.y } }, hint = [];
    function veThe(g, v, sc) { var a = el("g", { transform: "scale(" + sc + ")" }, g); el("rect", { x: -23, y: -20, width: 46, height: 40, rx: 9, fill: "#FFFFFF", stroke: "#3B82C4", "stroke-width": 3 }, a); K.text(a, 0, 9, String(v), { "font-size": 24, fill: INK }); return a; }
    var src = [];
    kinds.forEach(function (k, i) {
      var x = 300 + (i - (kinds.length - 1) / 2) * 130, y = 574;
      var g = el("g", { "class": "dq-src", "data-k": k, "data-ov": "khay-" + k, role: "button", "aria-label": k, transform: "translate(" + x + " " + y + ")" }, svg), gi = el("g", {}, g);
      [[-21, 8], [21, 8], [0, -9]].forEach(function (d) { var a = el("g", { transform: "translate(" + d[0] + " " + d[1] + ") scale(0.6)" }, gi); FRUIT[k](el, a); });
      el("rect", { x: -58, y: -34, width: 116, height: 66, fill: "transparent", "class": "pl-hit" }, g);
      src.push({ k: k, v: W8[k], sd: "L", g: g, x: x, y: y - 4 }); hint.push(gi);
    });
    for (var n = 1; n <= NMAX; n++) {
      var row = Math.floor((n - 1) / 10), col = (n - 1) % 10, x = 300 + (col - 4.5) * 54, y = 641 + row * 54;
      var g = el("g", { "class": "dq-src", "data-k": "so" + n, "data-ov": "the-" + n, role: "button", "aria-label": "thẻ số " + n, transform: "translate(" + x + " " + y + ")" }, svg), gi = el("g", {}, g);
      veThe(gi, n, 1); el("rect", { x: -26, y: -24, width: 52, height: 48, fill: "transparent", "class": "pl-hit" }, g);
      src.push({ k: "so" + n, v: n, sd: "R", g: g, x: x, y: y });
      if (n === 1 || n === NMAX) hint.push(gi);
    }
    layer = el("g", { "class": "dq-bal" }, svg);
    function mk(o) {
      var g = el("g", { "class": "dq-w", "data-k": o.k }, layer);
      el("circle", { r: 19, fill: "transparent", "class": "pl-hit" }, g);
      var art;
      if (o.sd === "L") { art = el("g", { transform: "scale(0.56)" }, g); FRUIT[o.k](el, art); } else art = veThe(g, o.v, 0.74);
      return { o: o, k: o.k, v: o.v, sd: o.sd, pan: null, g: g, x: o.x, y: o.y, tx: o.x, ty: o.y, drag: false };   // sd = loại (L quả / R thẻ), pan = đĩa đang nằm
    }
    function put(c) { c.g.setAttribute("transform", "translate(" + c.x.toFixed(1) + " " + c.y.toFixed(1) + ")"); }
    function sum(sd) { return on[sd].reduce(function (a, c) { return a + c.v; }, 0); }
    function ganDia(p) { return ["L", "R"].some(function (sd) { return Math.hypot(p.x - PP[sd].x, p.y - (PP[sd].y + RIM - 24)) < 130; }) || p.y < 530; }
    function sideAt(p) { return p.x < PV.x ? "L" : "R"; }
    function goBack(c) {
      var i = c.pan ? on[c.pan].indexOf(c) : -1; if (i >= 0) on[c.pan].splice(i, 1); c.pan = null;
      c.drag = false; c.tx = c.o.x; c.ty = c.o.y; c.g.style.pointerEvents = "none"; fly.push(c);
      K.later(function () { c.g.style.transition = "opacity .2s"; c.g.style.opacity = "0"; }, 300);
      K.later(function () { var j = fly.indexOf(c); if (j >= 0) fly.splice(j, 1); if (c.g.parentNode) c.g.parentNode.removeChild(c.g); }, 520);
    }
    function vao(c, sd) {   // đặt c vào đĩa sd (đầy → về khay)
      if (c.pan === sd) return true;
      if (on[sd].length >= MAXP) { goBack(c); return false; }
      if (c.pan) on[c.pan].splice(on[c.pan].indexOf(c), 1);
      on[sd].push(c); c.pan = sd; return true;
    }
    function len(c, sd) {
      if (!vao(c, sd || c.sd)) return;
      K.pop(c.o.g);
      K.drag(c.g, {
        start: function () { c.drag = true; K.top(c.g); return c.g; },
        move: function (p) { c.x = p.x; c.y = p.y - 6; },
        drop: function (p) { c.drag = false; if (!ganDia(p)) goBack(c); else vao(c, sideAt(p)); },
        cancel: function () { c.drag = false; },
        tap: function () { goBack(c); }
      });
    }
    src.forEach(function (o) {
      var ghost = null;
      K.drag(o.g, {
        start: function (p0) { ghost = mk(o); ghost.drag = true; ghost.x = p0.x; ghost.y = p0.y - 6; put(ghost); return ghost.g; },
        move: function (p) { if (ghost) { ghost.x = p.x; ghost.y = p.y - 6; } },
        drop: function (p) { var c = ghost; ghost = null; if (!c) return; c.drag = false; if (ganDia(p)) len(c, sideAt(p)); else { c.tx = o.x; c.ty = o.y; goBack(c); } },
        cancel: function () { if (ghost) { var c = ghost; ghost = null; c.drag = false; goBack(c); } },
        tap: function () { len(mk(o)); }
      });
    });
    function step(dt, snap) {
      var L = sum("L"), R = sum("R"), tg = L === R ? 0 : (R > L ? 9 : -9), f = Math.min(1, 0.12 * dt / 16);
      ang = K.reduced || snap ? tg : ang + (tg - ang) * f;
      if (Math.abs(tg - ang) < 0.01) ang = tg;
      var a = ang * Math.PI / 180, rot = "rotate(" + ang.toFixed(3) + " " + PV.x + " " + PV.y + ")", lit = L === R && L > 0;
      beam.setAttribute("transform", rot); halo.setAttribute("transform", rot); halo.setAttribute("opacity", lit ? 0.8 : 0);
      pivot.style.fill = lit ? "var(--c-green)" : "var(--c-yel)";
      PP = { L: { x: PV.x - HALF * Math.cos(a), y: PV.y - HALF * Math.sin(a) }, R: { x: PV.x + HALF * Math.cos(a), y: PV.y + HALF * Math.sin(a) } };
      ["L", "R"].forEach(function (sd) {
        pans[sd].g.setAttribute("transform", "translate(" + PP[sd].x.toFixed(2) + " " + PP[sd].y.toFixed(2) + ")");
        var list = on[sd].filter(function (c) { return !c.drag; }), per = 4, gx = GAPX;
        list.forEach(function (c, j) {
          var row = Math.floor(j / per), inRow = Math.min(per, list.length - row * per), col = j % per;
          c.tx = PP[sd].x + (col - (inRow - 1) / 2) * gx; c.ty = PP[sd].y + RIM - 17 - row * GAPY;
        });
      });
      var g2 = Math.min(1, 0.22 * dt / 16);
      on.L.concat(on.R, fly).forEach(function (c) {
        if (c.drag) { /* theo tay */ }
        else if (K.reduced || snap) { c.x = c.tx; c.y = c.ty; }
        else { c.x += (c.tx - c.x) * g2; c.y += (c.ty - c.y) * g2; if (Math.abs(c.tx - c.x) < 0.05) c.x = c.tx; if (Math.abs(c.ty - c.y) < 0.05) c.y = c.ty; }
        put(c);
      });
    }
    K.frame(step);
    svg.style.touchAction = "none";
    return {
      cues: hint,
      clear: function (first) {
        on.L.slice().concat(on.R.slice()).forEach(function (c) { if (first) { c.pan = null; if (c.g.parentNode) c.g.parentNode.removeChild(c.g); } else goBack(c); });
        if (first) on = { L: [], R: [] };
        if (first) { ang = 0; step(16, true); }
      },
      played: function () { K.pop(pivot); },
      state: function () { return { L: on.L.map(function (c) { return c.k; }), R: on.R.map(function (c) { return c.k; }), sumL: sum("L"), sumR: sum("R"), ang: +ang.toFixed(2), lit: +halo.getAttribute("opacity") > 0,
        src: src.map(function (o) { return { k: o.k, x: o.x, y: o.y }; }), pans: { L: { x: +PP.L.x.toFixed(1), y: +(PP.L.y + RIM - 24).toFixed(1) }, R: { x: +PP.R.x.toFixed(1), y: +(PP.R.y + RIM - 24).toFixed(1) } } }; }
    };
  }

  Play.register("do_qua", {
    W: 600, H: 400, num: true,
    size: function (q) { var P = q.play || {}; if (P.__in && P.the_so) return { W: 600, H: 400 }; if (P.the_so && weightsOf(q)) return { W: 600, H: 616 + (+P.the_so > 10 ? 2 : 1) * 54 + 12 }; return weightsOf(q) ? { W: 600, H: 620 } : { W: 600, H: 400 }; },   /* #214: thẻ số → cao thêm khay thẻ; bản in không có cân */   // #83: có cân → cảnh cao hơn (3 dòng trên, cân + khay dưới)
    build: function (K) {
      K.style("do-qua-76", CSS);
      var el = K.el, svg = K.svg, P = K.play, h = K.h, bl = K.q.blanks || [];
      var rowsP = (P.rows || []).map(function (r) { return { q: (r[0] || r.q || []).map(fk), sum: +(r[1] != null ? r[1] : r.sum) }; });
      if (!rowsP.length || rowsP.some(function (r) { return !r.q.length || r.q.some(function (k) { return !k; }) || isNaN(r.sum); })) throw new Error("do_qua: thiếu rows");
      if (bl.length < 1) throw new Error("do_qua: thiếu ô (blanks)");
      var kinds = bl.map(function (b, i) { return fk(b.id) || fk((P.ask || [])[i]); });
      if (kinds.some(function (k) { return !k; })) throw new Error("do_qua: ô không rõ quả");

      var WTS = P.__in && P.the_so ? null : weightsOf(K.q), SO = P.the_so ? Math.max(5, Math.min(20, +P.the_so)) : 0, HH = WTS ? (SO ? 616 + (SO > 10 ? 2 : 1) * 54 + 12 : 620) : 400, TOPH = WTS ? 258 : 400;
      el("rect", { x: 0, y: 0, width: 600, height: HH, fill: "#FFF8EC", "data-bg": 1 }, svg);
      /* 3 dòng: quả + quả (+ quả) = số. Mỗi quả có quầng sáng (ô của quả đó đang gõ → sáng). #83: có cân → 3 dòng gọn ở phần trên */
      var fruits = [], SC = WTS ? 1 : 1.2, FW = WTS ? 76 : 84, PW = WTS ? 40 : 46, EQ = WTS ? 44 : 50, NW = WTS ? 62 : 70, rowH = TOPH / rowsP.length, FS = WTS ? 38 : 44, NS2 = WTS ? 42 : 48;
      rowsP.forEach(function (r, ri) {
        var CX = WTS ? 345 : 300;   // #83: có cân → dời 3 dòng sang phải một chút, nút ↻ góc trái trên không đè quả (màn điện thoại)
        var y = rowH * (ri + 0.5), wTot = r.q.length * FW + (r.q.length - 1) * PW + EQ + NW, x = CX - wTot / 2;
        el("rect", { x: CX - wTot / 2 - 18, y: y - rowH / 2 + 8, width: wTot + 36, height: rowH - 16, rx: 22, fill: "#fff", stroke: "#EBD9BC", "stroke-width": 2.5, "data-bg": 1 }, svg);
        r.q.forEach(function (k, j) {
          var cx = x + FW / 2, g = el("g", { "class": "dq-fruit", "data-ov": "qua-" + ri + "-" + j, "data-k": k, role: "button", "aria-label": k, transform: "translate(" + cx + " " + y + ") scale(" + SC + ")" }, svg);
          var halo = el("circle", { r: 33, fill: "#FCB515", opacity: 0 }, g);
          var body = el("g", {}, g); FRUIT[k](el, body);
          el("rect", { x: -34, y: -34, width: 68, height: 68, fill: "transparent", "class": "pl-hit" }, g);
          fruits.push({ k: k, g: g, halo: halo, body: body });
          K.drag(g, { tap: function () { var i = kinds.indexOf(k); if (i >= 0) panel.pick(i); K.pop(body); } });
          x += FW;
          if (j < r.q.length - 1) { K.text(svg, x + PW / 2, y + FS * 0.34, "+", { "font-size": FS, fill: INK }); x += PW; }
        });
        K.text(svg, x + EQ / 2, y + FS * 0.34, "=", { "font-size": FS, fill: INK }); x += EQ;
        K.text(svg, x + NW / 2, y + NS2 * 0.34, String(r.sum), { "font-size": NS2, fill: INK, "data-ov": "tong-" + ri });
      });

      /* bảng: 🍎 = ☐ · 🍊 = ☐ · 🍍 = ☐ + bàn phím (lõi) */
      var NS = "http://www.w3.org/2000/svg";
      function icon(k) { var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "-30 -32 60 62"); s.setAttribute("class", "dq-ic"); s.setAttribute("aria-hidden", "true"); FRUIT[k](el, s); return s; }
      var d = K.num.digits, list = h("div.dq-rows"), nodes = [], cur = -1;
      kinds.forEach(function (k, i) {
        var row = h("div.dq-row", { "data-i": i, "data-k": k });
        row.appendChild(icon(k)); row.appendChild(h("span", "=")); row.appendChild(K.num.cell(bl[i].id));
        row.addEventListener("click", function (e) { if (!(e.target.closest && e.target.closest(".dcell"))) panel.pick(i); else setTimeout(sync, 0); });
        list.appendChild(row); nodes.push(row);
      });
      K.panel.appendChild(list); K.panel.appendChild(K.numPad);
      function idx(i) { var id = bl[i] && bl[i].id, k = -1; d.cells.forEach(function (c, j) { if (c.id === id && k < 0) k = j; }); return k; }
      function sync() {
        var c = d.cells[d.active], i = -1;
        if (c) bl.forEach(function (b, j) { if (b.id === c.id) i = j; });
        if (i === cur) return;
        cur = i;
        nodes.forEach(function (n, j) { n.classList.toggle("act", j === i); });
        fruits.forEach(function (f) { f.halo.setAttribute("opacity", !P.__in && i >= 0 && f.k === kinds[i] ? 0.35 : 0); });   /* #214: bản in không sáng quầng quả */
      }
      var panel = { pick: function (i) { var k = idx(i); if (k >= 0) d.setActive(k); sync(); } };
      K.num.on(function () { sync(); });
      K.on(K.numPad, "click", function () { setTimeout(sync, 0); });
      K.on(document, "keyup", function () { setTimeout(sync, 0); });
      var bal = WTS ? (SO ? balanceSo(K, kinds, WTS, SO) : balance(K, kinds, WTS)) : null;
      K.cue(fruits.map(function (f) { return f.body; }).concat(bal ? bal.cues : []));
      return {
        reset: function (initial) { if (bal) bal.clear(!!initial); if (initial) { setTimeout(sync, 0); return; } panel.pick(0); },
        played: function () {
          if (bal) bal.played();
          fruits.forEach(function (f, i) { K.later(function () { K.pop(f.body); }, i * 90); });
          nodes.forEach(function (n, j) { K.later(function () { n.classList.remove("dq-pop"); void n.offsetWidth; n.classList.add("dq-pop"); }, j * 70); });
        },
        state: function () {
          return { cur: cur, kinds: kinds, rows: rowsP, fruits: fruits.map(function (f) { var m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(f.g.getAttribute("transform")); return { k: f.k, x: +m[1], y: +m[2], lit: +f.halo.getAttribute("opacity") > 0 }; }),
            bal: bal ? bal.state() : null };
        }
      };
    }
  });
})();
