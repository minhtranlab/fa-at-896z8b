/* 🎨 #58A · kind "tinh_doc" – TÍNH: 2 phép tính XẾP DỌC, số to, gõ bằng bàn phím số (DAC-TA-L1 bảng kind; mẫu mau-L1-game.html tinh2).
   JSON: type multi_number + play {"kind":"tinh_doc"}; mỗi blanks[]: before = phép tính ("10 − 3 =", "8 − 3 + 2 ="), label (nếu có) sau ô.
   · không cảnh, không ↻ (không có gì để làm lại) – chỉ phép tính + ô; bàn phím số của lõi (gõ 1 chữ số → tự sang ô sau, "1" chờ "0" → 10).
   · dấu "=" các dòng thẳng hàng (lưới 2 cột); chữ số ≥ 32 px trên điện thoại.
   · sau Xong: từng dòng nảy nhẹ (giống nhau đúng/sai). */
(function () {
  "use strict";
  function tidy(s) { return String(s || "").replace(/-/g, "−").replace(/\s*([+−×:=<>])\s*/g, " $1 ").replace(/\s+/g, " ").trim(); }
  Play.register("tinh_doc", {
    html: true,
    build: function (K) {
      K.style("tinh_doc", [
        /* #63 (M26): phép tính TO hơn (máy tính đang nhỏ) – cỡ gốc 40 px (đt), K.fit phóng cho vừa chỗ trống (tới ~92 px trên máy tính, như câu điền ô) */
        ".td-list { display: grid; grid-template-columns: auto auto; align-items: center; justify-content: center; column-gap: .32em; row-gap: .5em; width: max-content;",
        "  font-size: 40px; font-weight: 800; color: var(--c-txt); line-height: 1; }",
        ".td-ex { text-align: right; white-space: nowrap; }",
        ".td-list .l1-cell { min-width: 1.75em; height: 1.45em; min-height: 0; font-size: 1em; line-height: 1; padding: .05em .2em 0; border-radius: 16px; box-sizing: border-box; }",
        ".td-lab { grid-column: 2; font-size: .5em; color: var(--c-dim); }",
        ".td-row-pop { animation: pl-pop .35s ease-out; }"
      ].join("\n"));
      var el = K.h, list = el("div.td-list"), rows = [];
      (K.q.blanks || []).forEach(function (b) {
        var ex = el("span.td-ex", tidy(b.before)), cell = K.num.cell(b.id);
        list.appendChild(ex); list.appendChild(cell); rows.push(ex, cell);
        if (b.label) list.appendChild(el("span.td-lab", b.label));
      });
      K.host.appendChild(list);
      if (K.fit) K.fit(list, { max: 2.3, min: 0.8 });
      return {
        played: function () { rows.forEach(function (n, i) { setTimeout(function () { n.classList.remove("td-row-pop"); void n.offsetWidth; n.classList.add("td-row-pop"); }, i * 60); }); },
        state: function () { return { rows: rows.length / 2 }; }
      };
    }
  });
})();
