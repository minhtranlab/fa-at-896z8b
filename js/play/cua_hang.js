/* 🎨 #71 · kind "cua_hang" – CỬA HÀNG GIÁ TIỀN (đề chính Ôn tập HK1, câu 1; thiet-ke/tro-choi/DE-CHINH-ON-TAP-HK1.md mục A; mẫu mau-on-tap q1).
   JSON: type multi_number (blanks theo thứ tự dòng: a, b) + play {"kind":"cua_hang", "items":[{"k":"tomato","price":6}×9], "rows":[["tomato","orange"],["cabbage","eggplant"]]}.
   · Cảnh: sạp 3×3 rau quả có thẻ giá "$n" (đúng ảnh cô) + 2 giỏ a) b) dưới sạp. Bên phải: a) 🍅 + 🍊 = ☐ · b) 🥬 + 🍆 = ☐ + bàn phím số (lõi #71: def.num).
   · Chạm một món → BẢN SAO bay vòng cung vào giỏ của dòng đang làm (giỏ = giấy nháp, tối đa 4); chạm món trong giỏ → bỏ ra. Không chấm giỏ.
   · #75 (M27 cô Nhung): KÉO THẢ món vào giỏ a / giỏ b (bản sao theo ngón tay; thả trúng giỏ → vào giỏ đó + dòng đó sáng; thả ngoài → bay về sạp).
     Kéo món trong giỏ sang giỏ kia → chuyển giỏ; kéo ra ngoài → bỏ ra. Chạm vẫn dùng được như cũ. Màn chỉ ghi "a", "b" (không ngoặc). Giỏ vẫn KHÔNG chấm (D76).
   · Dòng đang làm = ô số đang sáng; chạm dòng / chạm giỏ → đổi dòng. Mở câu: 9 món loé 3 lần. ↻: 2 giỏ trống (số đã gõ giữ nguyên).
   · Không chữ hướng dẫn, không báo đúng/sai. Sau Xong: món trong giỏ nảy. Giá trị = multi_number {a:"9", b:"14"} (lõi numKit). */
(function () {
  "use strict";
  /* ---------- dùng chung 3 kind #71 (cua_hang · xe_buyt · quai_vat) – GIỐNG HỆT ở 3 file (style id "l1-sn-71") ---------- */
  var CSS_SN = [
    ".l1-sn .l1-snp { gap: clamp(10px, 1.8vh, 18px); }",
    ".sn-rows { display: flex; flex-direction: column; align-items: stretch; gap: clamp(6px, 1.2vh, 12px); }",
    ".sn-row { display: flex; align-items: center; justify-content: center; gap: .22em; font: 800 30px/1 var(--f-kid); color: var(--c-txt, #f6f4ff); white-space: nowrap;",
    "  padding: 5px 12px; border-radius: 16px; border: 3px solid transparent; cursor: pointer; touch-action: manipulation; }",
    ".sn-row.act { border-color: rgba(252, 181, 21, .6); background: rgba(252, 181, 21, .08); }",
    ".sn-lb { font-size: .7em; color: var(--c-dim, #aab2ea); margin-right: .15em; }",
    ".sn-ic { width: 1.5em; height: 1.5em; flex: none; display: block; }",
    ".sn-row .l1-cell { min-width: 1.9em; height: 1.55em; min-height: 0; font-size: 1em; line-height: 1; padding: .06em .2em 0; border-radius: 14px; box-sizing: border-box; }",
    ".sn-pop { animation: pl-pop .35s ease-out; }",
    ".l1-sn .keypad { --key: clamp(44px, min(5.6vw, 8.4vh), 64px); }",
    "@media (orientation: landscape) and (max-height: 599px) {",
    "  .sn-row { font-size: 24px; padding: 3px 8px; }",
    "  .l1-sn .keypad { --key: clamp(40px, 11.4vw, 50px); gap: 8px 7px; }",
    "}",
    /* đt dọc: dòng phép tính (trái) | bàn phím 3 cột (phải) – cảnh được cao hơn */
    "@media (orientation: portrait) {",
    "  .play-l1 .l1-body.l1-sn .l1-snp { flex-direction: row; align-items: center; justify-content: center; gap: 10px; }",
    "  .sn-rows { gap: 6px; }",
    "  .sn-row { font-size: 22px; padding: 3px 6px; gap: .18em; }",
    "  .l1-sn .keypad { --key: clamp(38px, 11vw, 46px); grid-template-columns: repeat(3, var(--key)); grid-template-rows: none; gap: 7px; }",
    "  .l1-sn .key-del { grid-column: auto; grid-row: auto; }",
    "}",
    "@media (orientation: landscape) and (min-height: 600px) {",
    "  .play-l1 .l1-body.l1-sn > .l1-main { flex-direction: row; align-items: center; gap: clamp(14px, 2.4vw, 32px); }",
    "  .play-l1 .l1-body.l1-sn > .l1-main > .play-hold { flex: 1 1 auto; height: 100%; width: auto; }",
    "}"
  ].join("\n");
  /* rows: [{id (blank), label, parts:["7 −", "☐", "= 3"] hoặc node}] → dòng HTML trong K.panel + bàn phím; onRow(i) khi dòng đang làm đổi */
  function snPanel(K, rows, onRow) {
    K.style("l1-sn-71", CSS_SN);
    var h = K.h, d = K.num.digits, list = h("div.sn-rows"), nodes = [], cur = -1;
    rows.forEach(function (r, i) {
      var row = h("div.sn-row", { "data-i": i });
      if (r.label) row.appendChild(h("span.sn-lb", r.label));
      r.parts.forEach(function (p) {
        if (p === "☐") row.appendChild(K.num.cell(r.id));
        else if (typeof p === "string") row.appendChild(h("span.sn-tx", p));
        else if (p) row.appendChild(p);
      });
      row.addEventListener("click", function (e) { if (!(e.target.closest && e.target.closest(".dcell"))) pick(i); else setTimeout(sync, 0); });
      list.appendChild(row); nodes.push(row);
    });
    K.panel.appendChild(list); K.panel.appendChild(K.numPad);
    function idx(i) { var id = rows[i] && rows[i].id, k = -1; d.cells.forEach(function (c, j) { if (c.id === id && k < 0) k = j; }); return k; }
    function pick(i) { var k = idx(i); if (k >= 0) d.setActive(k); sync(); }
    function sync() {
      var c = d.cells[d.active], i = -1;
      if (c) rows.forEach(function (r, j) { if (r.id === c.id) i = j; });
      if (i < 0) return;
      nodes.forEach(function (n, j) { n.classList.toggle("act", j === i); });
      if (i !== cur) { var was = cur; cur = i; if (onRow) onRow(i, was); }
    }
    K.num.on(function () { sync(); });
    K.on(K.numPad, "click", function () { setTimeout(sync, 0); });
    K.on(document, "keyup", function () { setTimeout(sync, 0); });
    return { nodes: nodes, pick: pick, sync: sync, cur: function () { return cur; },
      pop: function () { nodes.forEach(function (n, j) { setTimeout(function () { n.classList.remove("sn-pop"); void n.offsetWidth; n.classList.add("sn-pop"); }, j * 70); }); } };
  }
  function blanksOf(K, n) { var b = (K.q.blanks || []).map(function (x) { return x.id; }); if (b.length < n) throw new Error(K.play.kind + ": thiếu ô (blanks)"); return b; }
  /* ---------- hết phần dùng chung ---------- */

  var ITEM = {
    tomato: function (el, p) { el("circle", { r: 19, fill: "#F0533E", stroke: "#B83426", "stroke-width": 3 }, p); el("path", { d: "M0 -18 l5 -7 l2 7 l8 -1 l-6 6 M0 -18 l-5 -7 l-2 7 l-8 -1 l6 6", fill: "#3E9474", stroke: "#2E7559", "stroke-width": 2, "stroke-linejoin": "round" }, p); el("ellipse", { cx: -7, cy: -3, rx: 4, ry: 6, fill: "#fff", opacity: 0.4 }, p); },
    cabbage: function (el, p) { el("circle", { r: 22, fill: "#B6DE7E", stroke: "#6FA343", "stroke-width": 3 }, p); el("path", { d: "M-14 -12 Q0 4 -4 20 M14 -12 Q0 4 4 20 M0 -21 V18", stroke: "#7DB24E", "stroke-width": 2.5, fill: "none" }, p); el("path", { d: "M-22 2 Q-10 -6 0 6 Q10 -6 22 2", stroke: "#6FA343", "stroke-width": 3, fill: "none" }, p); },
    carrot: function (el, p) { el("path", { d: "M-10 -14 L10 -14 L2 26 Q0 30 -2 26Z", fill: "#FF8A2A", stroke: "#C9601A", "stroke-width": 3, "stroke-linejoin": "round" }, p); el("path", { d: "M-6 -4 h6 M-3 6 h6 M-4 15 h4", stroke: "#C9601A", "stroke-width": 2 }, p); el("path", { d: "M0 -14 l-8 -12 M0 -14 l0 -14 M0 -14 l8 -12", stroke: "#3E9474", "stroke-width": 4, "stroke-linecap": "round" }, p); },
    banana: function (el, p) { el("path", { d: "M-14 -24 Q-24 6 4 24 Q20 26 22 18 Q2 14 -4 -22Z", fill: "#FFD84A", stroke: "#C9A21A", "stroke-width": 3, "stroke-linejoin": "round" }, p); el("path", { d: "M-14 -24 l-3 -4", stroke: "#7a5a1a", "stroke-width": 4, "stroke-linecap": "round" }, p); },
    orange: function (el, p) { el("circle", { r: 19, fill: "#FFA53D", stroke: "#D9822B", "stroke-width": 3 }, p); el("path", { d: "M0 -18 q8 -10 16 -5 q-8 8 -16 5Z", fill: "#58B592" }, p); el("circle", { cx: -6, cy: -6, r: 4, fill: "#fff", opacity: 0.45 }, p); },
    corn: function (el, p) { el("ellipse", { cx: 0, cy: -2, rx: 11, ry: 22, fill: "#FFD84A", stroke: "#C9A21A", "stroke-width": 3 }, p); el("path", { d: "M-9 -12 h18 M-11 -2 h22 M-10 8 h20 M-4 -22 v38 M4 -22 v38", stroke: "#E3B72A", "stroke-width": 2 }, p); el("path", { d: "M-3 24 Q-22 6 -16 -14 Q-10 6 0 14Z M3 24 Q22 6 16 -14 Q10 6 0 14Z", fill: "#8CC66B", stroke: "#5E9A45", "stroke-width": 2.5 }, p); },
    pineapple: function (el, p) { el("ellipse", { cx: 0, cy: 8, rx: 16, ry: 20, fill: "#F2B33D", stroke: "#B07A1E", "stroke-width": 3 }, p); el("path", { d: "M-12 -4 L12 20 M-15 8 L4 27 M-6 -10 L15 10 M12 -4 L-12 20 M15 8 L-4 27 M6 -10 L-15 10", stroke: "#B07A1E", "stroke-width": 1.8 }, p); el("path", { d: "M0 -12 l-10 -14 l8 6 l2 -10 l2 10 l8 -6Z", fill: "#58B592", stroke: "#3E9474", "stroke-width": 2.5, "stroke-linejoin": "round" }, p); },
    pepper: function (el, p) { el("path", { d: "M-18 -8 Q-20 -18 -8 -16 Q0 -12 8 -16 Q20 -18 18 -8 Q20 14 8 22 Q0 18 -8 22 Q-20 14 -18 -8Z", fill: "#E8423A", stroke: "#A82A24", "stroke-width": 3 }, p); el("path", { d: "M0 -14 q0 -8 6 -10", stroke: "#3E9474", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, p); el("path", { d: "M-8 -6 Q-11 6 -6 14", stroke: "#fff", "stroke-width": 3, opacity: 0.4, fill: "none" }, p); },
    eggplant: function (el, p) { el("path", { d: "M-6 -16 Q-22 6 -10 22 Q4 32 14 16 Q20 2 6 -14Z", fill: "#7B4BA8", stroke: "#4E2C72", "stroke-width": 3 }, p); el("path", { d: "M-8 -16 Q0 -24 8 -14 Q2 -10 -8 -16Z", fill: "#58B592", stroke: "#3E9474", "stroke-width": 2.5 }, p); el("path", { d: "M0 -20 v-6", stroke: "#3E9474", "stroke-width": 4, "stroke-linecap": "round" }, p); }
  };
  var DEF_ITEMS = [{ k: "tomato", price: 6 }, { k: "cabbage", price: 9 }, { k: "carrot", price: 4 }, { k: "banana", price: 7 }, { k: "orange", price: 3 }, { k: "corn", price: 5 },
    { k: "pineapple", price: 8 }, { k: "pepper", price: 2 }, { k: "eggplant", price: 5 }];
  var NAME = { tomato: "cà chua", cabbage: "bắp cải", carrot: "cà rốt", banana: "chuối", orange: "cam", corn: "ngô", pineapple: "dứa", pepper: "ớt chuông", eggplant: "cà tím" };
  var NS = "http://www.w3.org/2000/svg";
  function icon(K, k) {
    var v = document.createElementNS(NS, "svg"); v.setAttribute("viewBox", "-30 -30 60 60"); v.setAttribute("class", "sn-ic"); v.setAttribute("aria-label", NAME[k] || k);
    if (ITEM[k]) ITEM[k](K.el, K.el("g", {}, v));
    return v;
  }

  Play.register("cua_hang", {
    W: 600, H: 440, num: true, teens: true,
    build: function (K) {
      var el = K.el, svg = K.svg, P = K.play, items = (P.items && P.items.length ? P.items : DEF_ITEMS).slice(0, 9);
      var rowsK = P.rows && P.rows.length ? P.rows : [["tomato", "orange"], ["cabbage", "eggplant"]];
      var ids = blanksOf(K, rowsK.length), MAXB = 4;
      el("rect", { x: 0, y: 0, width: 600, height: 440, fill: "#FBF3E4", "data-bg": 1 }, svg);
      el("rect", { x: 78, y: 58, width: 488, height: 258, rx: 18, fill: "#F3E2B8", stroke: "#C9A869", "stroke-width": 4, "data-bg": 1 }, svg);
      /* sạp 3×3: thẻ giá bên trái món */
      var goods = items.map(function (it, i) {
        var cx = 166 + (i % 3) * 152, cy = 104 + Math.floor(i / 3) * 82;
        var tg = el("g", { transform: "translate(" + (cx - 48) + " " + cy + ")", "class": "ch-tag" }, svg);
        el("path", { d: "M-22 -14 H18 L28 0 L18 14 H-22Z", fill: "#FFF6D6", stroke: "#C9A869", "stroke-width": 2.5, "stroke-linejoin": "round" }, tg);
        el("circle", { cx: 19, cy: 0, r: 3, fill: "#C9A869" }, tg);
        K.text(tg, -3, 8, "$" + it.price, { "font-size": 22, fill: "#2A5E86" });
        var g = el("g", { "class": "ch-good", "data-k": it.k, transform: "translate(" + (cx + 16) + " " + cy + ")", role: "button", "aria-label": NAME[it.k] || it.k }, svg);
        el("circle", { r: 30, fill: "transparent", "class": "pl-hit" }, g);
        var art = el("g", { transform: "scale(1.05)" }, g); if (ITEM[it.k]) ITEM[it.k](el, art);
        var o = { k: it.k, g: g, x: cx + 16, y: cy };
        var gh = null;   // #75: bản sao theo ngón tay khi kéo
        K.drag(g, {
          tap: function () { add(o); },
          carry: true,   // #77 bấm–bấm: bấm món → bản sao nhấc lên (chuột: theo con trỏ) → bấm giỏ = thả vào giỏ; bấm lại món / ra ngoài → hủy
          start: function () { gh = ghost(o.k, o.x, o.y); return gh.g; },
          move: function (p) { if (gh) gh.m.set(p.x, p.y - 6); },
          drop: function (p) { var b = gh; gh = null; if (b) land(b, o, basketAt(p)); }
        });
        return o;
      });
      /* 2 giỏ (mỗi dòng một giỏ) */
      var BX = rowsK.length > 2 ? null : [170, 430];
      var baskets = rowsK.map(function (r, i) {
        var x = BX ? BX[i] : 600 * (i + 0.5) / rowsK.length, n = rowsK.length;
        var g = el("g", { "class": "ch-basket", "data-i": i, role: "button" }, svg);
        var ring = el("rect", { x: x - 118, y: 328, width: 236, height: 104, rx: 20, fill: "none", stroke: "#FCB515", "stroke-width": 5, opacity: 0, "data-bg": 1 }, g);
        K.text(g, x - 92, 392, String.fromCharCode(97 + i), { "font-size": 28, fill: "#8a7a9e" });
        el("path", { d: "M" + (x - 66) + " 362 H" + (x + 92) + " L" + (x + 78) + " 422 H" + (x - 52) + "Z", fill: "#E9B872", stroke: "#A87532", "stroke-width": 3.5, "stroke-linejoin": "round", "data-ovok": "bk" + i }, g);
        el("path", { d: "M" + (x - 46) + " 362 Q" + (x + 13) + " 322 " + (x + 72) + " 362", fill: "none", stroke: "#A87532", "stroke-width": 4, "data-ovok": "bk" + i }, g);
        for (var j = 0; j < 4; j++) el("path", { d: "M" + (x - 42 + j * 38) + " 368 L" + (x - 36 + j * 38) + " 416", stroke: "#C8924A", "stroke-width": 2.5, "data-bg": 1 }, g);
        el("rect", { x: x - 70, y: 322, width: 166, height: 104, fill: "transparent", "class": "pl-hit" }, g);
        g.addEventListener("click", function () { panel.pick(i); });
        void n;
        return { x: x + 13, cx: x, ring: ring, g: g, ins: [] };
      });
      var layer = el("g", { "class": "ch-copies" }, svg);
      function slot(b, j) { return { x: b.x + (j - (MAXB - 1) / 2) * 38, y: 350 }; }
      function relay(b) { b.ins.forEach(function (c, j) { var s = slot(b, j); c.m.to(s.x, s.y, { arc: 10 }); }); }
      /* #75: giỏ dưới điểm thả (vùng giỏ = khung sáng 236×104 + nới 14 px; thả hơi cao trên miệng giỏ vẫn nhận) */
      function basketAt(p) {
        for (var i = 0; i < baskets.length; i++) { var b = baskets[i]; if (p.y > 300 && p.y < 446 && Math.abs(p.x - b.cx) < 132) return i; }
        return -1;
      }
      function ghost(k, x, y) {   // bản sao nổi (đang kéo) – to hơn chút, có bóng
        var g = el("g", { "class": "ch-copy ch-ghost", "data-k": k }, layer);
        el("circle", { r: 20, fill: "transparent", "class": "pl-hit" }, g);
        var art = el("g", { transform: "scale(1.1)" }, g); ITEM[k](el, art);
        var c = { k: k, g: g, art: art, m: K.mover(g, x, y, { arc: 0 }) };
        c.m.drag = true; return c;
      }
      function adopt(c, i) {   // gắn bản sao c vào giỏ i (bay tới chỗ trống)
        var b = baskets[i];
        c.g.setAttribute("class", "ch-copy"); c.g.setAttribute("data-ovok", "bk" + i); c.art.setAttribute("transform", "scale(0.84)"); c.m.drag = false;
        b.ins.push(c); var s = slot(b, b.ins.length - 1); c.m.to(s.x, s.y, { arc: 40 });
        K.drag(c.g, {
          tap: function () { remove(c); },
          carry: true,   // #77: bấm món trong giỏ → nhấc lên → bấm giỏ kia = chuyển giỏ · bấm ngoài giỏ = bỏ ra · bấm lại = hủy
          start: function () { c.m.drag = true; K.top(c.g); c.art.setAttribute("transform", "scale(1.1)"); },
          move: function (p) { c.m.set(p.x, p.y - 6); },
          drop: function (p) {
            c.m.drag = false; c.art.setAttribute("transform", "scale(0.84)");
            var to = basketAt(p), from = owner(c);
            if (to < 0) { remove(c); return; }
            if (to === from) { relay(baskets[from]); return; }
            if (baskets[to].ins.length >= MAXB) { K.pop(baskets[to].g); relay(baskets[from]); return; }
            baskets[from].ins.splice(baskets[from].ins.indexOf(c), 1); relay(baskets[from]);
            adoptMove(c, to); panel.pick(to);
          }
        });
      }
      function adoptMove(c, i) { var b = baskets[i]; c.g.setAttribute("data-ovok", "bk" + i); b.ins.push(c); var s = slot(b, b.ins.length - 1); c.m.to(s.x, s.y, { arc: 30 }); }
      function owner(c) { for (var i = 0; i < baskets.length; i++) if (baskets[i].ins.indexOf(c) >= 0) return i; return -1; }
      function land(c, o, i) {   // thả bản sao đang kéo: trúng giỏ còn chỗ → vào giỏ (dòng đó sáng); không → bay về sạp rồi biến
        if (i >= 0 && baskets[i].ins.length < MAXB) { adopt(c, i); panel.pick(i); return; }
        if (i >= 0) K.pop(baskets[i].g);
        c.m.drag = false; c.m.to(o.x, o.y, { arc: 20 }); c.g.style.pointerEvents = "none";
        K.later(function () { c.g.style.transition = "opacity .2s"; c.g.style.opacity = "0"; }, 380);
        K.later(function () { if (c.g.parentNode) c.g.parentNode.removeChild(c.g); }, 620);
      }
      function add(o) {
        var i = panel.cur(); if (i < 0) i = 0;
        var b = baskets[i]; if (!b || b.ins.length >= MAXB) { if (b) K.pop(b.g); return; }
        var c = ghost(o.k, o.x, o.y); c.m.drag = false; adopt(c, i);
        var s = slot(b, b.ins.length - 1); c.m.to(s.x, s.y, { arc: 70 });
      }
      function remove(c) {
        var i = owner(c); if (i < 0) return;
        var b = baskets[i]; b.ins.splice(b.ins.indexOf(c), 1); c.g.style.transition = "opacity .25s"; c.g.style.opacity = "0"; c.g.style.pointerEvents = "none";
        K.later(function () { if (c.g.parentNode) c.g.parentNode.removeChild(c.g); }, 280);
        relay(b);
      }
      function clearAll() {
        baskets.forEach(function (b) { b.ins.splice(0).forEach(function (c) { if (c.g.parentNode) c.g.parentNode.removeChild(c.g); }); });
        [].slice.call(layer.querySelectorAll(".ch-ghost")).forEach(function (n) { n.parentNode.removeChild(n); });
      }
      /* dòng trả lời: a) 🍅 + 🍊 = ☐ */
      var rows = rowsK.map(function (r, i) {
        var parts = []; r.forEach(function (k, j) { if (j) parts.push("+"); parts.push(icon(K, k)); }); parts.push("=", "☐");
        return { id: ids[i], label: String.fromCharCode(97 + i), parts: parts };
      });
      var panel = snPanel(K, rows, function (i) { baskets.forEach(function (b, j) { b.ring.setAttribute("opacity", j === i ? 0.85 : 0); }); });
      K.cue(goods.map(function (o) { return o.g; }));
      return {
        reset: function (initial) { clearAll(); if (initial) setTimeout(panel.sync, 0); },
        played: function () { baskets.forEach(function (b) { b.ins.forEach(function (c, j) { K.later(function () { K.pop(c.art); }, j * 70); }); }); panel.pop(); },
        state: function () { return { goods: goods.length, row: panel.cur(), baskets: baskets.map(function (b) { return b.ins.map(function (c) { return c.k; }); }) }; }
      };
    }
  });
})();
