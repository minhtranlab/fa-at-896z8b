/* 📝 #99 · kind "fa_cham" – CHẠM VÀO HÌNH ĐÚNG (TTH giữa kỳ câu 6; dùng lại: cuối kỳ câu 4, 9, 11 và câu "nói" 10 nếu Minh duyệt). Loại câu tap, 1 đáp án.
   choices: [{id:"a", text:"", ve:{hinh:"tamgiac", xoay:-90}}, …]  (ve.vat:"…" = vật trong fa-vat.js) · play: {kind:"fa_cham", mau:"#3B82C4"} – mọi hình CÙNG MÀU.
   · Màn ngang: một hàng đúng thứ tự; điện thoại dọc: 2 × 2 cho hình to. CHẠM → thẻ viền vàng; chạm hình khác → đổi; chạm lại → bỏ. ↻ bỏ chọn. Không báo đúng/sai.
   · Sau Xong: 4 hình nhảy sóng. */
(function () {
  "use strict";
  function doc() { return !!(window.matchMedia && matchMedia("(orientation: portrait) and (max-width: 700px)").matches); }
  Play.register("fa_cham", {
    answer: true,
    size: function (q) { var n = (q.choices || []).length; return doc() && n === 4 ? { W: 600, H: 620 } : { W: Math.max(600, n * 220), H: 400 }; },
    build: function (K) {
      var CH = K.q.choices || [], n = CH.length, W = K.W, H = K.H, el = K.el, svg = K.svg, luoi = n === 4 && H > 500, cols = luoi ? 2 : n, sel = null;
      if (n < 2 || !window.FAVat) throw new Error("fa_cham: thiếu choices");
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "--p-paper", "data-bg": 1 }, svg);
      var top = 58, cw = (W - 20) / cols, chh = (H - top - 14) / (luoi ? 2 : 1);
      var cs = CH.map(function (c, i) {
        var g = el("g", { transform: "translate(" + (10 + cw * (i % cols + 0.5)) + " " + (top + chh * (Math.floor(i / cols) + 0.5)) + ")", "class": "fc-the", "data-id": c.id }, svg);
        var w = cw - 16, h = chh - 14, r = Math.min(w, h) / 2 - 22;
        var nen = el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 24, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 4 }, g), gi = el("g", {}, g), v = c.ve || {};
        if (v.hinh) FAVat.hinh(K, gi, v.hinh, Math.min(r, v.xoay % 90 ? 78 : 88), K.play.mau, v.xoay || 0); else FAVat.ve(K, gi, v.vat, { s: r / 34 });
        K.drag(g, { tap: function () { sel = sel === c.id ? null : c.id; paint(); if (sel) K.pop(gi); K.changed(); } });
        return { id: c.id, nen: nen, gi: gi };
      });
      function paint() { cs.forEach(function (o) { var on = sel === o.id; o.nen.setAttribute("stroke", on ? "#FCB515" : "#DCD8F0"); o.nen.setAttribute("stroke-width", on ? 10 : 4); o.nen.setAttribute("fill", on ? "#FFF4D6" : "#fff"); }); }
      K.cue(cs.map(function (o) { return o.gi; }));
      return {
        reset: function (dau) { sel = dau && cs.some(function (o) { return o.id === K.saved; }) ? K.saved : null; paint(); if (!dau) K.changed(); },
        getValue: function () { return sel; }, isComplete: function () { return !!sel; },
        played: function () { cs.forEach(function (o, i) { setTimeout(function () { K.pop(o.gi); }, i * 90); }); },
        state: function () { return { sel: sel, n: n, luoi: luoi }; }
      };
    }
  });
})();
