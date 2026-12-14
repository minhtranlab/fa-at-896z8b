/* 🎨 #76 · kind "do_qua" – lớp 1 BÀI ĐỐ HÌNH TRÁI CÂY (đề chính "Ôn tập HK1" câu 10 MỚI – cô Nhung, M27; ảnh thiet-ke/M27/cau10-co-gui.png).
   JSON: type multi_number · blanks [{id:"tao"},{id:"cam"},{id:"dua"}] (mỗi ô = giá một loại quả)
         play {kind:"do_qua", rows:[[["tao","cam"],8], [["tao","cam","dua"],10], [["cam","dua"],7]]}
         (ô không mang tên quả → play.ask[i] là quả của ô thứ i).  answer {tao:"3", cam:"5", dua:"2"}.
   · Cảnh: 3 dòng hình quả:  🍎 + 🍊 = 8 · 🍎 + 🍊 + 🍍 = 10 · 🍊 + 🍍 = 7  (dứa vẽ như cửa hàng câu 1). Không chữ.
   · Bên phải (đt dọc: dưới): 🍎 = ☐ · 🍊 = ☐ · 🍍 = ☐ + bàn phím số (lõi #71 def.num – gõ số lớp 1 như mọi câu).
   · Ô đang gõ → mọi quả cùng loại trong cảnh sáng lên. Chạm một quả trong cảnh → gõ vào ô của quả đó. Chạm dòng → ô dòng đó.
   · Không báo đúng/sai. ↻: chỉ bỏ sáng, về ô đầu (số đã gõ giữ – như các câu gõ số). Sau Xong: các quả nảy lần lượt.
   CSS riêng (style id "do-qua-76") – không dùng chung CSS của #71 (Terminal khác đang sửa). */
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

  Play.register("do_qua", {
    W: 600, H: 400, num: true,
    build: function (K) {
      K.style("do-qua-76", CSS);
      var el = K.el, svg = K.svg, P = K.play, h = K.h, bl = K.q.blanks || [];
      var rowsP = (P.rows || []).map(function (r) { return { q: (r[0] || r.q || []).map(fk), sum: +(r[1] != null ? r[1] : r.sum) }; });
      if (!rowsP.length || rowsP.some(function (r) { return !r.q.length || r.q.some(function (k) { return !k; }) || isNaN(r.sum); })) throw new Error("do_qua: thiếu rows");
      if (bl.length < 1) throw new Error("do_qua: thiếu ô (blanks)");
      var kinds = bl.map(function (b, i) { return fk(b.id) || fk((P.ask || [])[i]); });
      if (kinds.some(function (k) { return !k; })) throw new Error("do_qua: ô không rõ quả");

      el("rect", { x: 0, y: 0, width: 600, height: 400, fill: "#FFF8EC", "data-bg": 1 }, svg);
      /* 3 dòng: quả + quả (+ quả) = số. Mỗi quả có quầng sáng (ô của quả đó đang gõ → sáng) */
      var fruits = [], FW = 84, PW = 46, EQ = 50, NW = 70, rowH = 400 / rowsP.length;
      rowsP.forEach(function (r, ri) {
        var y = rowH * (ri + 0.5), wTot = r.q.length * FW + (r.q.length - 1) * PW + EQ + NW, x = 300 - wTot / 2;
        el("rect", { x: 300 - wTot / 2 - 18, y: y - rowH / 2 + 8, width: wTot + 36, height: rowH - 16, rx: 22, fill: "#fff", stroke: "#EBD9BC", "stroke-width": 2.5, "data-bg": 1 }, svg);
        r.q.forEach(function (k, j) {
          var cx = x + FW / 2, g = el("g", { "class": "dq-fruit", "data-ov": "qua-" + ri + "-" + j, "data-k": k, role: "button", "aria-label": k, transform: "translate(" + cx + " " + y + ") scale(1.2)" }, svg);
          var halo = el("circle", { r: 33, fill: "#FCB515", opacity: 0 }, g);
          var body = el("g", {}, g); FRUIT[k](el, body);
          el("rect", { x: -34, y: -34, width: 68, height: 68, fill: "transparent", "class": "pl-hit" }, g);
          fruits.push({ k: k, g: g, halo: halo, body: body });
          K.drag(g, { tap: function () { var i = kinds.indexOf(k); if (i >= 0) panel.pick(i); K.pop(body); } });
          x += FW;
          if (j < r.q.length - 1) { K.text(svg, x + PW / 2, y + 15, "+", { "font-size": 44, fill: INK }); x += PW; }
        });
        K.text(svg, x + EQ / 2, y + 15, "=", { "font-size": 44, fill: INK }); x += EQ;
        K.text(svg, x + NW / 2, y + 16, String(r.sum), { "font-size": 48, fill: INK, "data-ov": "tong-" + ri });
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
        fruits.forEach(function (f) { f.halo.setAttribute("opacity", i >= 0 && f.k === kinds[i] ? 0.35 : 0); });
      }
      var panel = { pick: function (i) { var k = idx(i); if (k >= 0) d.setActive(k); sync(); } };
      K.num.on(function () { sync(); });
      K.on(K.numPad, "click", function () { setTimeout(sync, 0); });
      K.on(document, "keyup", function () { setTimeout(sync, 0); });
      K.cue(fruits.map(function (f) { return f.body; }));
      return {
        reset: function (initial) { if (initial) { setTimeout(sync, 0); return; } panel.pick(0); },
        played: function () {
          fruits.forEach(function (f, i) { K.later(function () { K.pop(f.body); }, i * 90); });
          nodes.forEach(function (n, j) { K.later(function () { n.classList.remove("dq-pop"); void n.offsetWidth; n.classList.add("dq-pop"); }, j * 70); });
        },
        state: function () {
          return { cur: cur, kinds: kinds, rows: rowsP, fruits: fruits.map(function (f) { var m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(f.g.getAttribute("transform")); return { k: f.k, x: +m[1], y: +m[2], lit: +f.halo.getAttribute("opacity") > 0 }; }) };
        }
      };
    }
  });
})();
