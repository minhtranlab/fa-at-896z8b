/* 🎨 #71 · kind "quai_vat" – QUÁI VẬT ĂN CHERRY (đề chính Ôn tập HK1, câu 4; DE-CHINH-ON-TAP-HK1.md mục A; mẫu mau-on-tap q4).
   Cảnh mới cùng họ phep_tinh nhưng ô trả lời là SỐ (multi_number) → file riêng, lõi #71 (def.num).
   JSON: type multi_number (blanks a, b, c – before "7 −", label "= 3") + play {"kind":"quai_vat", "rows":[[7,3],[8,5],[14,6]]}
   (thiếu rows → đọc số đầu ở before, số còn lại ở label).
   · Cảnh: đĩa cherry trên bàn, quái vật ló sau bàn (loé 3 lần lúc mở câu). Bên phải: 7 − ☐ = 3 · 8 − ☐ = 5 · 14 − ☐ = 6 + bàn phím số.
   · Dòng đang làm đổi (chạm dòng / gõ xong sang ô sau) → đĩa có đúng số cherry đầu (7 / 8 / 14).
   · Chạm quái vật → há miệng, ăn 1 quả (bay vào miệng) – chạm tiếp tới khi còn lại đúng 3 / 5 / 6 quả; quả bị ăn BIẾN MẤT HẲN (không để cuống, không lộ đáp án).
   · #75 (M27): MỖI LẦN CHẠM quái vật ăn 1 quả (con đếm số lần chạm), tới khi còn đúng 3 / 5 / 6; cherry nằm gọn trong lòng đĩa; tai nối liền mặt;
     chữ số phép tính to hơn (snBig).
   · ↻ = xem lại (đĩa đầy lại số đầu của dòng đó; số đã gõ giữ nguyên). Không chữ hướng dẫn, không báo đúng/sai. Sau Xong: quái vật nhún.
   Giá trị = multi_number {a:"4", b:"3", c:"8"}. */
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


  var INK = "#361D46";
  function tidy(s) { return String(s || "").replace(/-/g, "−").replace(/\s*([+−=])\s*/g, " $1 ").replace(/\s+/g, " ").trim(); }
  function num(s) { var m = String(s || "").match(/\d+/); return m ? +m[0] : null; }
  function cherry(K, p) {   // #75: quả NẰM trên đĩa – bóng dưới quả, cuống ngắn nghiêng (không dựng đứng như sắp bay)
    var el = K.el, g = el("g", { "class": "qv-cherry" }, p), a = el("g", {}, g);
    el("ellipse", { cx: 1, cy: 15.5, rx: 10, ry: 3.6, fill: "#4E9CC9", opacity: 0.35 }, a);
    el("path", { d: "M0 -2 Q3 -11 10 -14", stroke: "#3E9474", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, a);
    el("circle", { cx: 0, cy: 6, r: 10, fill: "#D7263D", stroke: "#9E1729", "stroke-width": 2.5 }, a);
    el("circle", { cx: -3, cy: 2, r: 3, fill: "#fff", opacity: 0.6 }, a);
    return g;
  }

  Play.register("quai_vat", {
    W: 600, H: 440, num: true, teens: true,
    build: function (K) {
      var el = K.el, svg = K.svg, P = K.play, bl = K.q.blanks || [];
      var rowsP = P.rows && P.rows.length ? P.rows : bl.map(function (b) { return [num(b.before), num(b.label)]; });
      if (!rowsP.length || rowsP.some(function (r) { return !r || r[0] == null || r[1] == null || r[1] > r[0]; })) throw new Error("quai_vat: thiếu rows");
      var ids = blanksOf(K, rowsP.length);
      el("rect", { x: 0, y: 0, width: 600, height: 440, fill: "#E6F4F0", "data-bg": 1 }, svg);
      /* quái vật (sau bàn) */
      var MX = 462, MY = 196, mon = el("g", { "class": "qv-monster", role: "button", "aria-label": "Quái vật", transform: "translate(" + MX + " " + MY + ")" }, svg);
      el("rect", { x: -84, y: -78, width: 168, height: 140, fill: "transparent", "class": "pl-hit" }, mon);
      var body = el("g", { "class": "qv-body" }, mon);
      /* #75: tai vẽ TRƯỚC thân, chân tai nằm trong đầu → tai nối liền mặt (không lơ lửng) */
      el("path", { d: "M-56 -6 L-66 -72 L-20 -40Z M56 -6 L66 -72 L20 -40Z", fill: "#7FD18B", stroke: "#3E9474", "stroke-width": 3.5, "stroke-linejoin": "round", "class": "qv-ears" }, body);
      el("path", { d: "M-52 -24 L-60 -60 L-36 -42Z M52 -24 L60 -60 L36 -42Z", fill: "#B6EBBE", "class": "qv-ears" }, body);
      el("path", { d: "M-70 70 Q-78 -40 0 -50 Q78 -40 70 70Z", fill: "#7FD18B", stroke: "#3E9474", "stroke-width": 4 }, body);
      [[-26, -18], [24, -22]].forEach(function (e) { el("circle", { cx: e[0], cy: e[1], r: 15, fill: "#fff", stroke: "#3E9474", "stroke-width": 3 }, body); el("circle", { cx: e[0] + 4, cy: e[1] + 2, r: 6, fill: INK }, body); });
      var shut = el("path", { d: "M-26 18 Q0 34 26 18", stroke: "#2E7559", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, body);
      var open = el("g", { opacity: 0 }, body);
      el("path", { d: "M-34 12 Q0 66 34 12Z", fill: "#7a2a3a", stroke: "#3E9474", "stroke-width": 3 }, open);
      el("path", { d: "M-26 14 l6 8 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8 l4 -6", fill: "#fff", stroke: "none" }, open);
      /* bàn + đĩa */
      el("rect", { x: 0, y: 250, width: 600, height: 190, fill: "#C98F5A", "data-bg": 1 }, svg); el("rect", { x: 0, y: 250, width: 600, height: 14, fill: "#A8733F", "data-bg": 1 }, svg);
      el("ellipse", { cx: 250, cy: 344, rx: 214, ry: 72, fill: "#9AD3F0", stroke: "#4E9CC9", "stroke-width": 4, "data-bg": 1 }, svg);
      el("ellipse", { cx: 250, cy: 340, rx: 182, ry: 56, fill: "#C7E9FA", stroke: "#B0DDF4", "stroke-width": 2, "data-bg": 1 }, svg);
      var layer = el("g", { "class": "qv-plate" }, svg);
      var st = { row: -1, left: 0, busy: false, tok: 0, ch: [], eaten: 0 };
      function spot(j, n) {   // #75: mọi quả nằm GỌN trong lòng đĩa – ≤ 8 quả: 1 hàng; nhiều hơn: 2 hàng so le
        if (n <= 8) return { x: 250 + (j - (n - 1) / 2) * (n > 7 ? 40 : 44), y: 334 };
        var per = Math.ceil(n / 2), r = j < per ? 0 : 1, k = r ? j - per : j, m = r ? n - per : per;
        return { x: 250 + (k - (m - 1) / 2) * 42 + (r ? 21 : 0) - 10, y: r ? 354 : 316 };
      }
      function fill(i) {
        var tok = ++st.tok, n = rowsP[i][0];
        st.row = i; st.busy = false; st.left = n; st.eaten = 0;
        st.ch.splice(0).forEach(function (c) { if (c.parentNode) c.parentNode.removeChild(c); });
        open.setAttribute("opacity", 0); shut.setAttribute("opacity", 1); mon.style.opacity = 1;
        for (var j = 0; j < n; j++) { var s = spot(j, n), c = cherry(K, layer); c.setAttribute("transform", "translate(" + s.x + " " + s.y + ")"); st.ch.push(c); }
        st.ch.forEach(function (c, j) { K.later(function () { if (tok === st.tok) K.pop(c.firstChild); }, j * 30); });
      }
      /* #75 (M27): MỖI LẦN CHẠM quái vật ăn ĐÚNG 1 QUẢ (con đếm số lần chạm). Ăn tới khi đĩa còn đúng số quả "còn lại" của dòng;
         chạm thêm → quái vật nảy, không ăn nữa (đĩa luôn khớp phép tính). */
      var shutT = 0;
      function eat() {
        var r = rowsP[st.row]; if (!r) return;
        if (st.left <= r[1] || !st.ch.length) { K.pop(body); return; }
        var tok = st.tok, c = st.ch.pop(); st.left--; st.eaten++;
        open.setAttribute("opacity", 1); shut.setAttribute("opacity", 0);
        var m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(c.getAttribute("transform") || "") || [0, 250, 320];
        K.top(c); var mv = K.mover(c, +m[1], +m[2], { arc: 50 }); mv.to(MX, MY + 30, { s: 0.4 });
        K.later(function () { if (c.parentNode) c.parentNode.removeChild(c); K.pop(body); }, K.reduced ? 0 : 360);
        clearTimeout(shutT);
        shutT = K.later(function () {
          if (tok !== st.tok) return;
          open.setAttribute("opacity", 0); shut.setAttribute("opacity", 1);
          if (st.left <= r[1]) mon.style.opacity = 0.75;   // no rồi: mờ nhẹ
        }, K.reduced ? 30 : 520);
      }
      K.drag(mon, { tap: eat });
      var rows = rowsP.map(function (r, i) {
        var b = bl[i] || {};
        return { id: ids[i], label: "", parts: [b.before ? tidy(String(b.before).replace(/^\s*[a-z]\)\s*/i, "")) : r[0] + " −", "☐", b.label || b.after ? tidy(b.label || b.after) : "= " + r[1]] };
      });
      snBig(K);
      var panel = snPanel(K, rows, function (i) { fill(i); });
      K.cue([mon]);
      return {
        reset: function (initial) { if (initial) setTimeout(panel.sync, 0); else fill(Math.max(0, panel.cur())); },
        played: function () { mon.style.opacity = 1; K.pop(body); panel.pop(); },
        state: function () { return { row: st.row, left: st.left, busy: st.busy, eaten: st.eaten, onPlate: layer.querySelectorAll(".qv-cherry").length }; }
      };
    }
  });
})();
