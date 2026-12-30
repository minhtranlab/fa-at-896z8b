/* 🎨 #43A → #45A · kind "ruler_drag" – câu 4 ĐO BÚT CHÌ (DAC-TA bản 7 "Câu 4"; mẫu mau-tro-choi.html Q4, Minh OK 12/12 14:28 + 15:39).
   play: {kind:"ruler_drag", objectMm:65, snap:"cm", vat?}   (#187: vat = que | tay | la | sap | phan | keo – không có: bút chì)
   · MỌI THỨ NHỎ LẠI cho rộng chỗ đo: 1 mm = 4 đơn vị SVG (khung 600); bút chì nằm giữa, HẠ THẤP (không sát mép trên); thước 0–10 cm nằm riêng ở dưới.
   · kéo thước (ngang + dọc, không xoay) – hoặc chạm thước → chạm chỗ muốn đặt vạch 0.
   · HÍT: thả thước gần bút chì → thước trượt tới nằm ngay dưới bút, VẠCH CM GẦN NHẤT (0, 1, 2, 3 …) thẳng đầu trái bút chì
     (đặt lệch thì đọc lệch – con phải tự đặt vạch 0). Không hít vào vạch mm lẻ.
   · KHÔNG kính lúp (Minh 15:39). Không dòng hướng dẫn. Thước dài hơn vạch 10 một đoạn → số "10" không đè chữ "cm" (luật 8).
   · ↻: thước trượt về chỗ đầu. */
(function () {
  "use strict";
  /* #180 (RA-HOC-SINH-179 #10): đt dọc – khung hẹp hơn (500 × 300 thay 600 × 330) nên cả cảnh to thêm ~20 % (1 mm ≈ 2,9 px thay 2,3 px),
     số trên thước 22 thay 15 (≈ 16 px trên màn). Vẫn KHÔNG kính lúp (Minh 12/12 15:39). Máy rộng giữ nguyên. */
  function doc() { return !!(window.matchMedia && matchMedia("(orientation: portrait) and (max-width: 700px)").matches); }
  Play.register("ruler_drag", {
    W: 600, H: 330,
    size: function () { return doc() ? { W: 500, H: 300 } : { W: 600, H: 330 }; },
    build: function (K) {
      var P = K.play, svg = K.svg, el = K.el, u = 4, CM = 10, SW = K.W || 600, SH = K.H || 330, HEP = SW < 600;
      var L = Math.max(20, Math.min(100, +P.objectMm || 65)) * u, PL = Math.round(Math.max(HEP ? 40 : 110, (SW - L) / 2 - 20)), PY = HEP ? 120 : 140, PH = 22;
      el("rect", { x: 0, y: 0, width: SW, height: SH, fill: "--p-paper", "data-bg": 1 }, svg);
      /* bút chì: tẩy + đai + thân + gỗ + ngòi (dài đúng objectMm) */
      var VAT = P.vat, pen = el("g", { "data-ov": VAT ? "vat-" + VAT : "but-chi" }, svg), body = L - 24;
      /* #187 (làm lại #185, RA-2 dòng 8): vật đo khác bút chì – play.vat que | tay | la | sap | phan | keo; vật dài ĐÚNG objectMm (từ PL tới PL + L) */
      if (VAT === "que") { el("rect", { x: PL, y: PY + 7, width: L, height: 8, rx: 4, fill: "#F2B35A", stroke: "#B9772B", "stroke-width": 2 }, pen); }
      else if (VAT === "tay") { el("rect", { x: PL, y: PY - 2, width: L, height: PH + 4, rx: 8, fill: "#F7A8B8", stroke: "#C8687D", "stroke-width": 2.5 }, pen); el("rect", { x: PL + L * 0.45, y: PY - 2, width: L * 0.55, height: PH + 4, fill: "#5AA9E6", stroke: "#2F6FA6", "stroke-width": 2.5 }, pen); }
      else if (VAT === "la") { el("path", { d: "M" + PL + " " + (PY + PH / 2) + " Q" + (PL + L * 0.5) + " " + (PY - 16) + " " + (PL + L) + " " + (PY + PH / 2) + " Q" + (PL + L * 0.5) + " " + (PY + PH + 16) + " " + PL + " " + (PY + PH / 2) + "Z", fill: "#7CC576", stroke: "#3F8A3A", "stroke-width": 2.5 }, pen); el("path", { d: "M" + PL + " " + (PY + PH / 2) + " H" + (PL + L - 6), stroke: "#3F8A3A", "stroke-width": 2 }, pen); }
      else if (VAT === "sap") { el("rect", { x: PL, y: PY, width: L - 18, height: PH, rx: 3, fill: "#E5484D" }, pen); el("rect", { x: PL + 8, y: PY + 3, width: L - 34, height: PH - 6, fill: "#FFF1B8" }, pen); el("polygon", { points: (PL + L - 18) + "," + PY + " " + (PL + L) + "," + (PY + PH / 2) + " " + (PL + L - 18) + "," + (PY + PH), fill: "#E5484D" }, pen); }
      else if (VAT === "phan") { el("rect", { x: PL, y: PY + 3, width: L, height: PH - 6, rx: 5, fill: "#FFFFFF", stroke: "#B8B0C8", "stroke-width": 2.5 }, pen); }
      else if (VAT === "keo") { var kw = Math.min(16, L * 0.22); el("polygon", { points: PL + "," + PY + " " + (PL + kw) + "," + (PY + PH / 2) + " " + PL + "," + (PY + PH), fill: "#FCB515", stroke: "#B07A00", "stroke-width": 2 }, pen); el("polygon", { points: (PL + L) + "," + PY + " " + (PL + L - kw) + "," + (PY + PH / 2) + " " + (PL + L) + "," + (PY + PH), fill: "#FCB515", stroke: "#B07A00", "stroke-width": 2 }, pen); el("rect", { x: PL + kw, y: PY + 1, width: L - 2 * kw, height: PH - 2, rx: 9, fill: "#F28C38", stroke: "#B05A00", "stroke-width": 2 }, pen); }
      if (!VAT) {
      el("rect", { x: PL, y: PY, width: body, height: PH, fill: "--p-pencil" }, pen);
      el("rect", { x: PL, y: PY, width: 11, height: PH, fill: "--p-eraser" }, pen);
      el("rect", { x: PL + 11, y: PY, width: 7, height: PH, fill: "--p-band" }, pen);
      el("rect", { x: PL, y: PY + 8, width: body, height: 4, fill: "--p-pencil-l" }, pen);
      el("polygon", { points: (PL + body) + "," + PY + " " + (PL + L) + "," + (PY + PH / 2) + " " + (PL + body) + "," + (PY + PH), fill: "--p-wood-tip" }, pen);
      el("polygon", { points: (PL + L - 7) + "," + (PY + 7.5) + " " + (PL + L) + "," + (PY + PH / 2) + " " + (PL + L - 7) + "," + (PY + 14.5), fill: "--p-ink" }, pen);
      }
      /* thước: u đơn vị cho 1 mm, vạch 0 cách mép trái 20; mép phải cách vạch 10 cm 44 → chữ "cm" không đè số 10 */
      var r = el("g", { "class": "pl-ruler" }, svg), rv = el("g", { "data-ov": "thuoc" }, r), RW = CM * 10 * u + 64, RH = 46;
      el("rect", { x: 0, y: 0, width: RW, height: RH, rx: 6, fill: "--p-ruler", stroke: "--p-ruler-d", "stroke-width": 3, opacity: 0.96 }, rv);
      for (var i = 0; i <= CM * 10; i++) {
        var len = i % 10 === 0 ? 24 : i % 5 === 0 ? 16 : 10;
        el("line", { x1: 20 + i * u, y1: 0, x2: 20 + i * u, y2: len, stroke: "--p-ink", "stroke-width": i % 10 === 0 ? 2.2 : 1.3 }, rv);
        if (i % 10 === 0) K.text(rv, 20 + i * u, HEP ? 43 : 40, String(i / 10), { "font-size": HEP ? 24 : 15 });
      }
      K.text(rv, RW - 14, 40, "cm", { "font-size": HEP ? 17 : 11, fill: "--p-ruler-t" });
      el("rect", { x: 0, y: -14, width: RW, height: RH + 22, fill: "transparent", "class": "pl-hit" }, r);   // vùng chạm cao hơn thước (đt dọc)
      var HOME = HEP ? { x: 18, y: 226 } : { x: 60, y: 250 }, rp = { x: HOME.x, y: HOME.y }, tg = null, g0 = null, dragging = false;
      function place() { r.setAttribute("transform", "translate(" + rp.x.toFixed(1) + " " + rp.y.toFixed(1) + ")"); }
      function clamp(p) { p.x = Math.max(-(RW - 80), Math.min(SW - 80, p.x)); p.y = Math.max(0, Math.min(SH - RH, p.y)); return p; }
      function snapOf(p) {   // gần bút chì → hít: sát dưới bút, vạch cm gần nhất thẳng đầu trái bút
        var q = { x: p.x, y: p.y };
        if (q.y > PY - 40 && q.y < PY + 110) {
          q.y = PY + PH + 4;
          var k = Math.round((PL - q.x - 20) / (10 * u)); k = Math.max(0, Math.min(CM, k));
          q.x = PL - 20 - k * 10 * u;
        }
        return clamp(q);
      }
      function glide(to) { tg = to; if (K.reduced) { rp = { x: to.x, y: to.y }; tg = null; place(); } }   // trượt mượt tới chỗ (K.frame)
      K.frame(function (dt) {
        if (!tg || dragging) return;
        var f = Math.min(1, 0.25 * dt / 16), dx = tg.x - rp.x, dy = tg.y - rp.y;
        if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) { rp = { x: tg.x, y: tg.y }; tg = null; } else { rp.x += dx * f; rp.y += dy * f; }
        place();
      });
      K.drag(r, {
        start: function (p0) { K.select(null); dragging = true; tg = null; g0 = { x: rp.x, y: rp.y, px: p0.x, py: p0.y }; },
        move: function (p) { rp = clamp({ x: g0.x + p.x - g0.px, y: g0.y + p.y - g0.py }); place(); },
        drop: function () { dragging = false; glide(snapOf(rp)); },
        tap: function () { if (K.sel === "r") K.select(null); else K.select("r", r); }
      });
      K.onPlace(function (id, p) { glide(snapOf(clamp({ x: p.x - 20, y: p.y }))); });
      var first = true;
      return {
        reset: function () { dragging = false; K.select(null); if (first) { rp = P.__in ? { x: PL - 20, y: PY + PH + 4 } : { x: HOME.x, y: HOME.y }; tg = null; place(); first = false; }   /* #213 (D120): bản in – thước nằm sẵn dưới vật, vạch 0 thẳng đầu trái */ else glide({ x: HOME.x, y: HOME.y }); },
        state: function () {
          var at = tg || rp;   // chỗ thước sẽ nằm (sau khi trượt xong)
          return { x: at.x, y: at.y, zeroAt: at.x + 20, pencilLeft: PL, snapped: at.y === PY + PH + 4, moving: !!tg, u: u, home: HOME };
        }
      };
    }
  });
})();
