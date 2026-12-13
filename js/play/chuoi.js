/* 🎨 #58A · kind "chuoi" – CHUỖI MŨI TÊN: vẽ Y NHƯ ĐỀ GIẤY, 1 dòng, 3 ô (DAC-TA-L1 bảng kind; mẫu mau-L1-game.html chain1).
   JSON: type multi_number + play {"kind":"chuoi"}; figure g.chain[data-start] + text.op[data-op] (−4, +2, +4) theo thứ tự mũi tên;
   blanks[] theo thứ tự ô (before "6 −4→", "+2→", "+4→" – dùng khi hình thiếu).
   · ô số đầu (vàng, có sẵn số) → mũi tên có phép tính (chữ cam) → ô trống → …; ô trống là ô số của lõi (bàn phím số, gõ 1 chữ số tự sang ô sau).
   · không cảnh, không ↻. Sau Xong: các mũi tên loé lần lượt từ trái sang phải. */
(function () {
  "use strict";
  function tidyOp(s) { return String(s || "").replace(/-/g, "−").replace(/^\s*([+−×:])\s*/, "$1 ").trim(); }
  function fromFigure(q) {
    var svg = q.figure && q.figure.svg; if (!svg) return null;
    var d = new DOMParser().parseFromString(svg, "image/svg+xml"), g = d.querySelector(".chain"); if (!g) return null;
    var ops = Array.prototype.map.call(g.querySelectorAll("text.op"), function (t) { return tidyOp(t.getAttribute("data-op") || t.textContent); });
    return { start: g.getAttribute("data-start") || "", ops: ops };
  }
  function fromBlanks(q) {   // "6 −4→", "+2→" …
    var start = "", ops = [];
    (q.blanks || []).forEach(function (b, i) {
      var s = String(b.before || "").replace(/→/g, "").trim();
      if (i === 0) { var m = /^(\d+)\s*(.*)$/.exec(s); if (m) { start = m[1]; s = m[2]; } }
      ops.push(tidyOp(s));
    });
    return { start: start, ops: ops };
  }
  Play.register("chuoi", {
    html: true,
    build: function (K) {
      /* #63 (M26): TO hơn + GIỐNG PDF – số nằm GIỮA ô (line-height 1, căn giữa cả 2 chiều, ô đầu và ô trống cùng một kiểu),
         mũi tên nằm đúng ĐƯỜNG GIỮA ô, nối mép ô này sang mép ô kia; phép tính (cam) nằm trên mũi tên. Cỡ gốc = đt; K.fit phóng cả hàng
         cho vừa chỗ trống (máy tính/iPad to gần gấp đôi, đt dọc co lại nếu hẹp – chữ số không dưới ~32 px). */
      K.style("chuoi", [
        ".cu-row { display: flex; align-items: center; justify-content: center; flex-wrap: nowrap; width: max-content; font-weight: 800; --cell: 64px; }",
        ".cu-row .l1-cell, .cu-start { width: var(--cell); min-width: var(--cell); height: calc(var(--cell) * .88); min-height: 0; padding: .05em 0 0; margin: 0;",
        "  font-size: calc(var(--cell) * .62); line-height: 1; border-radius: 14px; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; flex: none; }",
        ".cu-start { background: #FFF1C9; color: var(--c-night); border: 3px solid var(--c-yel); }",
        ".cu-ar { position: relative; flex: none; width: calc(var(--cell) * .96); height: calc(var(--cell) * .88); }",
        ".cu-ar b { position: absolute; left: 0; right: 0; bottom: calc(50% + 7px); text-align: center; color: var(--c-coral); font-size: calc(var(--cell) * .36); line-height: 1; white-space: nowrap; }",
        ".cu-ar i { position: absolute; left: 4px; right: 12px; top: 50%; height: 4px; margin-top: -2px; border-radius: 2px; background: var(--c-dim); }",
        ".cu-ar i::after { content: ''; position: absolute; right: -11px; top: -6px; border-left: 12px solid var(--c-dim); border-top: 8px solid transparent; border-bottom: 8px solid transparent; }",
        ".cu-ar.glow i { background: var(--c-yel); } .cu-ar.glow i::after { border-left-color: var(--c-yel); }"
      ].join("\n"));
      var q = K.q, el = K.h, f = fromFigure(q) || fromBlanks(q), b = fromBlanks(q);
      if (!f.start) f.start = b.start;
      var row = el("div.cu-row"), ars = [];
      row.appendChild(el("span.cu-start", f.start));
      (q.blanks || []).forEach(function (bl, i) {
        var a = el("span.cu-ar", el("b", f.ops[i] || b.ops[i] || ""), el("i"));
        ars.push(a); row.appendChild(a); row.appendChild(K.num.cell(bl.id));
      });
      K.host.appendChild(row);
      if (K.fit) K.fit(row, { max: 2, min: 0.78 });
      return {
        played: function () { ars.forEach(function (a, i) { setTimeout(function () { a.classList.add("glow"); setTimeout(function () { a.classList.remove("glow"); }, 420); }, i * 260); }); },
        state: function () { return { start: f.start, ops: ars.map(function (a) { return a.firstChild.textContent; }) }; }
      };
    }
  });
})();
