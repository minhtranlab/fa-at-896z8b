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
      K.style("chuoi", [
        ".cu-row { display: flex; align-items: center; justify-content: center; flex-wrap: nowrap; font-weight: 800; --cell: clamp(46px, 12.5vw, 76px); }",
        ".cu-row .l1-cell, .cu-start { width: var(--cell); min-width: var(--cell); height: calc(var(--cell) * .92); min-height: 0; padding: 0; font-size: calc(var(--cell) * .68); border-radius: 14px; box-sizing: border-box; }",
        ".cu-start { display: grid; place-items: center; background: #FFF1C9; color: var(--c-night); border: 3px solid var(--c-yel); }",
        ".cu-ar { display: flex; flex-direction: column; align-items: center; width: clamp(40px, 11vw, 84px); flex: none; }",
        ".cu-ar b { color: var(--c-coral); font-size: clamp(18px, 5vw, 26px); line-height: 1.1; margin-bottom: 4px; white-space: nowrap; }",
        ".cu-ar i { display: block; width: 78%; height: 4px; border-radius: 2px; background: var(--c-dim); position: relative; }",
        ".cu-ar i::after { content: ''; position: absolute; right: -3px; top: -6px; border-left: 11px solid var(--c-dim); border-top: 8px solid transparent; border-bottom: 8px solid transparent; }",
        ".cu-ar.glow i, .cu-ar.glow i::after { background: var(--c-yel); border-left-color: var(--c-yel); }",
        ".cu-ar.glow i::after { background: transparent; }"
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
      return {
        played: function () { ars.forEach(function (a, i) { setTimeout(function () { a.classList.add("glow"); setTimeout(function () { a.classList.remove("glow"); }, 420); }, i * 260); }); },
        state: function () { return { start: f.start, ops: ars.map(function (a) { return a.firstChild.textContent; }) }; }
      };
    }
  });
})();
