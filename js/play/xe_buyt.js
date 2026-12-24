/* 🎨 #71 · kind "xe_buyt" – XE BUÝT ĐÓN / TRẢ KHÁCH (đề chính Ôn tập HK1, câu 2; DE-CHINH-ON-TAP-HK1.md mục A; mẫu mau-on-tap q2).
   JSON: type multi_number (blanks a, b, c – before "9 − 5 =") + play {"kind":"xe_buyt", "rows":[[9,-5],[10,-4,5],[8,4,-2]]}
   (thiếu rows → đọc từ before của từng ô).
   · Cảnh: xe buýt 12 chỗ (6 cửa sổ × 2 người), trạm có biển phép tính kế tiếp "− 5" / "+ 5". Bên phải 3 dòng phép tính + bàn phím số.
   · Dòng đang làm đổi (chạm dòng / gõ xong sang ô sau) → xe chạy vào trạm với đúng số khách đầu.
   · Chạm NÚT CỬA (loé 3 lần lúc mở câu) → bước kế tiếp, từng người một (~1 s/bước): "−" khách xuống đứng ở trạm; "+" khách ở trạm lên xe.
     Hết bước → nút cửa mờ. ↻ = chạy lại dòng đó từ đầu (số đã gõ giữ nguyên).
   · #75 (M27, con lớp 1 – mọi thứ CHẬM LẠI): đổi dòng → xe cũ TỪ TỪ chạy đi (1,6 s, nhanh dần) rồi xe mới TỪ TỪ chạy đến (1,8 s, chậm dần), không nhảy;
     khách lên / xuống từng người ~0,8 s/người. Chữ số phép tính to hơn (snBig).
   · Không chữ hướng dẫn, không báo đúng/sai, không hiện số khách. Sau Xong: xe nảy. Giá trị = multi_number {a:"4", b:"11", c:"10"}. */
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
  /* #75 (M27): chữ số phép tính TO HƠN cho câu 2 (xe_buyt) + câu 4 (quai_vat) – GIỐNG HỆT ở 2 file (style id "l1-sn-big-75"); câu 1 giữ cỡ cũ */
  var CSS_BIG = [
    ".l1-snp.sn-big .sn-row { font-size: 40px; }",
    ".l1-snp.sn-big .sn-lb { font-size: .6em; }",
    "@media (orientation: landscape) and (max-height: 599px) { .l1-snp.sn-big .sn-row { font-size: 30px; } }",
    "@media (orientation: portrait) {",
    "  .play-l1 .l1-body.l1-sn .l1-snp.sn-big .sn-row { font-size: 27px; padding: 3px 5px; }",
    "  .play-l1 .l1-body.l1-sn .l1-snp.sn-big { gap: 8px; }",
    "  .l1-sn .l1-snp.sn-big .keypad { --key: clamp(36px, 10.4vw, 44px); }",
    "}"
  ].join("\n");
  function snBig(K) { K.style("l1-sn-big-75", CSS_BIG); K.panel.classList.add("sn-big"); }


  var INK = "#361D46", SKIN = "#F2C7A5", COLS = ["#FF7A59", "#58B592", "#6FD3FF", "#FCB515", "#B48CE0", "#FF9EC4"];
  function tidy(s) { return String(s || "").replace(/-/g, "−").replace(/\s*([+−=])\s*/g, " $1 ").replace(/\s+/g, " ").trim(); }
  function parseRow(s) {   // "10 − 4 + 5 =" → [10, -4, 5]
    var t = String(s || "").replace(/=.*$/, "").replace(/−/g, "-").replace(/\s+/g, ""), m = t.match(/^(\d+)((?:[+-]\d+)+)$/);
    if (!m) return null;
    var out = [+m[1]]; m[2].replace(/([+-])(\d+)/g, function (_, o, n) { out.push(o === "-" ? -n : +n); });
    return out;
  }
  function walker(K, p, c) {   // người đi bộ (đứng ở trạm) – gốc = chân
    var el = K.el, g = el("g", { "class": "xb-walker" }, p), b = el("g", { transform: "scale(.9)" }, g);
    el("circle", { cx: 0, cy: -32, r: 9, fill: SKIN, stroke: INK, "stroke-width": 2 }, b);
    el("path", { d: "M-11 -20 Q0 -24 11 -20 L9 4 H-9Z", fill: c, stroke: INK, "stroke-width": 2, "stroke-linejoin": "round" }, b);
    el("path", { d: "M-5 4 v14 M5 4 v14", stroke: INK, "stroke-width": 4, "stroke-linecap": "round" }, b);
    return g;
  }

  Play.register("xe_buyt", {
    W: 600, H: 440, num: true, teens: true,
    build: function (K) {
      var el = K.el, svg = K.svg, P = K.play, bl = K.q.blanks || [];
      var rowsP = P.rows && P.rows.length ? P.rows : bl.map(function (b) { return parseRow(b.before); });
      if (!rowsP.length || rowsP.some(function (r) { return !r || r.length < 2; })) throw new Error("xe_buyt: thiếu rows");
      var ids = blanksOf(K, rowsP.length), SEATS = 12;
      /* nền */
      el("rect", { x: 0, y: 0, width: 600, height: 440, fill: "#DFF3FF", "data-bg": 1 }, svg);
      el("ellipse", { cx: 380, cy: 64, rx: 58, ry: 18, fill: "#fff", "data-bg": 1 }, svg); el("ellipse", { cx: 190, cy: 56, rx: 44, ry: 14, fill: "#fff", "data-bg": 1 }, svg);
      el("rect", { x: 0, y: 330, width: 600, height: 110, fill: "#8C93B0", "data-bg": 1 }, svg); el("rect", { x: 0, y: 320, width: 600, height: 14, fill: "#C9CDE0", "data-bg": 1 }, svg);
      for (var x = 20; x < 600; x += 90) el("rect", { x: x, y: 384, width: 50, height: 8, rx: 4, fill: "#fff", opacity: 0.8, "data-bg": 1 }, svg);
      /* trạm: cột + biển xe buýt + biển phép tính kế tiếp */
      el("rect", { x: 568, y: 150, width: 8, height: 176, fill: "#5b6390" }, svg);
      el("rect", { x: 542, y: 108, width: 56, height: 50, rx: 12, fill: "#2F6FD6", stroke: "#fff", "stroke-width": 3 }, svg);
      el("rect", { x: 554, y: 120, width: 32, height: 20, rx: 5, fill: "#fff" }, svg); el("circle", { cx: 560, cy: 146, r: 3.5, fill: "#fff" }, svg); el("circle", { cx: 580, cy: 146, r: 3.5, fill: "#fff" }, svg);
      var badge = el("g", { transform: "translate(548 66)", "class": "xb-badge" }, svg);
      el("rect", { x: -40, y: -24, width: 80, height: 48, rx: 24, fill: "#FF7A59", stroke: "#fff", "stroke-width": 3 }, badge);
      var badgeT = K.text(badge, 0, 10, "", { "font-size": 28, fill: "#fff" });
      /* xe (toạ độ trong nhóm: thân 0…390, nóc y 168) */
      var BUSX = 56, bus = el("g", { "class": "xb-bus" }, svg), by = 168;
      el("rect", { x: 0, y: by, width: 390, height: 140, rx: 28, fill: "#FCC63A", stroke: "#B88A14", "stroke-width": 4 }, bus);
      el("rect", { x: 2, y: by + 104, width: 386, height: 12, fill: "#F29E1F" }, bus);
      var seats = [];
      for (var w = 0; w < 6; w++) {
        var wx = 22 + w * 52;
        el("rect", { x: wx, y: by + 20, width: 44, height: 52, rx: 10, fill: "#E9F7FF", stroke: "#B88A14", "stroke-width": 3 }, bus);
        for (var hh = 0; hh < 2; hh++) {
          var i = w * 2 + hh, hx = wx + 12 + hh * 20, sg = el("g", { "class": "xb-seat", opacity: 0 }, bus);
          el("path", { d: "M" + (hx - 9) + " " + (by + 71) + " Q" + hx + " " + (by + 52) + " " + (hx + 9) + " " + (by + 71) + "Z", fill: COLS[i % 6], stroke: INK, "stroke-width": 1.8 }, sg);
          el("circle", { cx: hx, cy: by + 44, r: 8, fill: SKIN, stroke: INK, "stroke-width": 1.8 }, sg);
          seats.push(sg);
        }
      }
      el("rect", { x: 340, y: by + 18, width: 38, height: 98, rx: 8, fill: "#BFE6FF", stroke: "#B88A14", "stroke-width": 3 }, bus);
      for (var wx2 = 70; wx2 <= 300; wx2 += 230) { el("circle", { cx: wx2, cy: by + 142, r: 26, fill: "#3a3f5c" }, bus); el("circle", { cx: wx2, cy: by + 142, r: 11, fill: "#c9cde0" }, bus); }
      el("circle", { cx: 384, cy: by + 92, r: 7, fill: "#fff8c8", stroke: "#B88A14", "stroke-width": 2 }, bus);
      /* nút cửa (chạm → bước kế tiếp) */
      var door = el("g", { "class": "xb-door", role: "button", "aria-label": "Mở cửa", transform: "translate(359 " + (by + 64) + ")" }, bus);
      el("circle", { r: 40, fill: "transparent", "class": "pl-hit" }, door);   // #180 (RA-HOC-SINH-179 #21): vùng chạm nút cửa rộng hơn (đt dọc ≥ 40 px, trước 23–27 px)
      var doorC = el("g", {}, door);
      el("circle", { r: 18, fill: "#2F6FD6", stroke: "#fff", "stroke-width": 3 }, doorC);
      el("path", { d: "M-3 -7 L-10 0 L-3 7 M3 -7 L10 0 L3 7", stroke: "#fff", "stroke-width": 3, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, doorC);
      var busM = K.mover(bus, BUSX, 0, { arc: 0 });
      var crowdL = el("g", { "class": "xb-crowd" }, svg);
      /* trạng thái một dòng */
      var st = { row: -1, step: 1, on: 0, busy: false, tok: 0, crowd: [], shown: false }, colorN = 0;
      function seatsPaint() { seats.forEach(function (s, i) { s.setAttribute("opacity", i < st.on ? 1 : 0); }); }
      function slotX(j) { return 470 + j * 21; }
      var DOORX = function () { return busM.tx + 359; };
      function newWalker(x) { var g = walker(K, crowdL, COLS[(colorN++) % 6]); var m = K.mover(g, x, 318, { arc: 0 }); m.k = 0.12; return { g: g, m: m }; }
      function drop(p) { if (p.g.parentNode) p.g.parentNode.removeChild(p.g); }
      function shoo() { st.crowd.splice(0).forEach(function (p) { p.m.k = 0.12; p.m.to(660, 318, { arc: 0 }); K.later(function () { drop(p); }, 1300); }); }
      function prep() {   // biển + khách chờ cho bước kế tiếp
        var r = rowsP[st.row], op = r[st.step];
        door.style.opacity = op == null ? 0.45 : 1;
        if (op == null) { badge.setAttribute("opacity", 0); return; }
        badge.setAttribute("opacity", 1); badgeT.textContent = (op < 0 ? "− " : "+ ") + Math.abs(op);
        if (op > 0) { shoo(); for (var j = 0; j < op; j++) { var p = newWalker(640 + j * 24); p.m.k = 0.08; p.m.to(slotX(j), 318); st.crowd.push(p); } }
      }
      /* #75: xe chạy theo thời gian (không nhảy): drive(x0 → x1, ms, kiểu) – nhanh dần khi đi, chậm dần khi đến */
      var LEAVE = 1600, ARRIVE = 1800, PER = 800, tw = null;
      function easeIn(u) { return u * u; }
      function easeOut(u) { return 1 - (1 - u) * (1 - u); }
      K.frame(function (dt) {
        if (!tw) return;
        tw.t += dt; var u = Math.min(1, tw.t / tw.ms);
        busM.set(tw.x0 + (tw.x1 - tw.x0) * tw.ease(u), 0);
        if (u >= 1) { var d = tw.done; tw = null; if (d) d(); }
      });
      function drive(x0, x1, ms, ease, done) {
        if (K.reduced) { tw = null; busM.set(x1, 0); if (done) K.later(done, 30); return; }
        busM.set(x0, 0); tw = { x0: x0, x1: x1, t: 0, ms: ms, ease: ease, done: done };
      }
      function run(i) {
        var tok = ++st.tok, r = rowsP[i], first = !st.shown;
        st.row = i; st.step = 1; st.busy = true; st.shown = true;
        shoo(); badge.setAttribute("opacity", 0); door.style.opacity = 0.45;
        function arrive() {
          if (tok !== st.tok) return;
          st.on = Math.max(0, Math.min(SEATS, r[0])); seatsPaint();
          drive(-440, BUSX, ARRIVE, easeOut, function () { if (tok !== st.tok) return; st.busy = false; prep(); });
        }
        if (first) arrive();
        else drive(busM.x, 640, LEAVE, easeIn, arrive);   // xe cũ (giữ khách cũ) chạy đi hết khung rồi xe mới đến
      }
      function stepNow() {
        var r = rowsP[st.row], op = r && r[st.step];
        if (st.busy || op == null) { K.pop(doorC); return; }
        var tok = st.tok, n = Math.abs(op), gap = K.reduced ? 0 : PER;
        st.busy = true; K.pop(doorC); badge.setAttribute("opacity", 0);
        if (op < 0) shoo();
        for (var j = 0; j < n; j++) (function (j) {
          K.later(function () {
            if (tok !== st.tok) return;
            if (op < 0) {
              if (st.on <= 0) return;
              st.on--; seatsPaint();
              var p = newWalker(DOORX()); p.m.k = 0.07; p.m.to(slotX(st.crowd.length), 318); st.crowd.push(p);
            } else {
              var q = st.crowd.shift(); if (!q) return;
              q.m.k = 0.09; q.m.to(DOORX(), 318);
              K.later(function () { drop(q); if (tok !== st.tok) return; st.on = Math.min(SEATS, st.on + 1); seatsPaint(); }, K.reduced ? 0 : 640);
            }
          }, j * gap);
        })(j);
        K.later(function () { if (tok !== st.tok) return; st.step++; st.busy = false; prep(); }, (n - 1) * gap + (K.reduced ? 20 : 900));   // #75: người cuối lên/xuống xong (~0,65 s) rồi mới sang bước sau
      }
      K.drag(door, { tap: stepNow });
      /* dòng phép tính */
      var rows = rowsP.map(function (r, i) {
        var ex = bl[i] && bl[i].before ? tidy(String(bl[i].before).replace(/^\s*[a-z]\)\s*/i, "")) : r.map(function (v, j) { return j ? (v < 0 ? "− " : "+ ") + Math.abs(v) : String(v); }).join(" ") + " =";
        return { id: ids[i], label: String.fromCharCode(97 + i) + ")", parts: [ex, "☐"] };
      });
      snBig(K);
      var panel = snPanel(K, rows, function (i) { run(i); });
      K.cue([door]);
      return {
        reset: function (initial) { if (initial) setTimeout(panel.sync, 0); else run(Math.max(0, panel.cur())); },
        played: function () { K.pop(bus.firstChild); panel.pop(); },
        state: function () { return { row: st.row, step: st.step, on: st.on, busy: st.busy, crowd: st.crowd.length, busX: Math.round(busM.x), driving: !!tw, badge: badge.getAttribute("opacity") === "0" ? "" : badgeT.textContent }; }
      };
    }
  });
})();
