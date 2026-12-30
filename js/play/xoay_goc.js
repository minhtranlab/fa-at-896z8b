/* 💻 #211 (D119) · kind "xoay_goc" – ĐẶT ỐNG PHÓNG ĐÚNG GÓC trên thước đo góc (khuôn K43B, lớp 4: đo góc; góc nhọn, tù, bẹt).
   Ý Matific "Súng thần công – Đo góc bằng thước đo góc" (CannonProtractor…): chỉ học cơ chế, hình tự vẽ (ống phóng bóng, không có súng).
   play: {kind:"xoay_goc", dau:0}   loại câu number, kind TỰ GIỮ câu trả lời (số đo góc của ống phóng, bước 5°).
   · Mặt đất nằm ngang; thước đo góc nửa vòng (vạch 5°, số mỗi 10°) đặt ở gốc ống phóng. Kéo ống phóng (hoặc chạm một chỗ phía trên mặt đất)
     → ống xoay theo, dính vào bội số 5°. Hai nút ◀ ▶ xoay từng 5°. KHÔNG hiện số đo đang đặt (con tự đọc trên thước – L2).
   · ↻ = ống về chỗ cũ (nằm sát đất). Không lời hướng dẫn thao tác; ống phóng rung nhẹ tới cú chạm đầu (L1). */
(function () {
  "use strict";
  var W = 600, H = 340, OX = 300, OY = 286, RR = 178;
  Play.register("xoay_goc", {
    W: W, H: H, answer: true,
    build: function (K) {
      var svg = K.svg, el = K.el, P = K.play, a0 = Math.max(0, Math.min(180, +P.dau || 0)), goc = a0, moved = false;
      function pt(r, d) { var t = d * Math.PI / 180; return [OX + r * Math.cos(t), OY - r * Math.sin(t)]; }
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#F2F8FF", "data-bg": 1 }, svg);
      el("rect", { x: 0, y: OY, width: W, height: H - OY, fill: "#E3F1D6", "data-bg": 1 }, svg);
      el("line", { x1: 40, y1: OY, x2: 560, y2: OY, stroke: "#5B4A7A", "stroke-width": 4, "stroke-linecap": "round", "data-bg": 1 }, svg);
      /* thước đo góc */
      var pa = pt(RR, 0), pb = pt(RR, 180);
      el("path", { d: "M" + pb[0] + " " + OY + " A" + RR + " " + RR + " 0 0 1 " + pa[0] + " " + OY + "Z", fill: "rgba(255,255,255,.82)", stroke: "#9C95C6", "stroke-width": 2.5, "data-bg": 1 }, svg);
      for (var d = 0; d <= 180; d += 5) {
        var l = d % 10 === 0 ? 16 : 9, p1 = pt(RR, d), p2 = pt(RR - l, d);
        el("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: "#5B4A7A", "stroke-width": d % 10 === 0 ? 2.2 : 1.4, "data-bg": 1 }, svg);
        if (d % 10 === 0) { var pl = pt(d === 0 || d === 180 ? RR - 22 : RR - 30, d); K.text(svg, pl[0], pl[1] + (d === 0 || d === 180 ? -6 : 5),   /* #214: số 0, 180 nằm trên mặt đất (trước bị vạch đất gạch ngang) */ String(d), { "font-size": 13, fill: "#5B4A7A", "font-weight": 700, "data-bg": 1 }); }
      }
      el("circle", { cx: OX, cy: OY, r: 5, fill: "#5B4A7A", "data-bg": 1 }, svg);
      /* ống phóng (xoay quanh gốc) */
      /* #214 (Minh 30/12): ống HẸP, đầu ống dừng TRƯỚC vòng số của thước (không che 0, 180, số nào) – vạch chỉ góc nối tiếp ở vòng vạch chia, chừa chỗ cho số. */
      var TIP = RR - 46;
      function veOng(g, mau, hep) {
        var w = hep ? 12 : 20;
        el("rect", { x: -6, y: -w / 2, width: TIP - 4, height: w, rx: w / 2, fill: mau, stroke: "#8A4A16", "stroke-width": hep ? 2 : 2.6 }, g);
        el("rect", { x: TIP - 14, y: -w / 2 - 3, width: 14, height: w + 6, rx: 4, fill: "#FCB515", stroke: "#8A4A16", "stroke-width": hep ? 2 : 2.6 }, g);
        el("line", { x1: 0, y1: 0, x2: TIP + 4, y2: 0, stroke: "#361D46", "stroke-width": 1.8, "stroke-dasharray": "6 4" }, g);
        el("line", { x1: RR - 18, y1: 0, x2: RR + 8, y2: 0, stroke: "#E5484D", "stroke-width": 2.6, "stroke-linecap": "round" }, g);
      }
      if (P.__in && Array.isArray(P.lc) && P.lc.length) {   /* #214: BẢN IN = chọn đáp án – 4 ống vẽ sẵn ở 4 góc, mỗi ống một chữ A–D ngoài thước */
        P.lc.forEach(function (gg, i) {
          var g = el("g", { transform: "translate(" + OX + " " + OY + ") rotate(" + (-gg) + ")" }, svg); veOng(g, "#F28C38", true);
          var pc = pt(RR + 24, gg); el("circle", { cx: pc[0], cy: pc[1], r: 14, fill: "#FFFFFF", stroke: "#361D46", "stroke-width": 2.4 }, svg);
          K.text(svg, pc[0], pc[1] + 7, "ABCD".charAt(i), { "font-size": 20, fill: "#361D46", "font-weight": 800 });
        });
        el("circle", { cx: OX, cy: OY, r: 11, fill: "#5B4A7A", stroke: "#361D46", "stroke-width": 2.4 }, svg);
        return { reset: function () {}, getValue: function () { return ""; }, isComplete: function () { return false; } };
      }
      var ong = el("g", { "data-ov": "ong-phong" }, svg), oi = el("g", {}, ong);
      veOng(oi, "#F28C38", false);
      el("circle", { cx: 0, cy: 0, r: 14, fill: "#5B4A7A", stroke: "#361D46", "stroke-width": 3 }, ong);
      el("circle", { cx: TIP - 10, cy: 0, r: 30, fill: "transparent", "class": "pl-hit" }, ong);
      function ve() { ong.setAttribute("transform", "translate(" + OX + " " + OY + ") rotate(" + (-goc) + ")"); }
      ve();
      function dat(g) { g = Math.max(0, Math.min(180, Math.round(g / 5) * 5)); if (g === goc && moved) return; goc = g; moved = true; ve(); K.changed(); }
      function gocTu(p) { var dx = p.x - OX, dy = OY - p.y; if (dy < -8) return null; return Math.atan2(Math.max(0, dy), dx) * 180 / Math.PI; }
      K.on(svg, "pointerdown", function (e) {
        if (e.button > 0) return; var p = K.pt(e), g = gocTu(p); if (g == null || Math.hypot(p.x - OX, p.y - OY) < 24) return;
        if (e.target.closest && e.target.closest("[data-nut]")) return;
        e.preventDefault(); dat(g); var id = e.pointerId;
        function mv(ev) { if (ev.pointerId !== id) return; var g2 = gocTu(K.pt(ev)); if (g2 != null) dat(g2); }
        function up(ev) { if (ev.pointerId !== id) return; window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); }
        window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
      });
      /* nút ◀ ▶ xoay 5° */
      [["trai", 486, 5, "M8 0 L-6 -10 L-6 10Z"], ["phai", 546, -5, "M-8 0 L6 -10 L6 10Z"]].forEach(function (b) {
        var g = el("g", { "data-nut": b[0], "data-ov": "nut-" + b[0], transform: "translate(" + b[1] + " 316)" }, svg);
        el("rect", { x: -24, y: -18, width: 48, height: 36, rx: 10, fill: "#FFFFFF", stroke: "#9C95C6", "stroke-width": 3 }, g);
        el("path", { d: b[0] === "trai" ? "M-8 0 L6 -10 L6 10Z" : "M8 0 L-6 -10 L-6 10Z", fill: "#5B4A7A" }, g);
        K.on(g, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); e.stopPropagation(); dat(goc + b[2]); });
      });
      /* #215 (Minh duyệt lô 214, cân nhắc): nút BẮN (góc dưới trái, xanh lá, hình quả bóng) – bóng bay ra từ đầu ống theo đường cong, nảy trên đất rồi biến.
         Chỉ cho vui: không đổi số đo góc, không chấm, không lộ đáp án (D108 / L2). Đang bay thì bấm lại không bắn thêm. */
      var bay = null;
      var nb = el("g", { "data-nut": "ban", "data-ov": "nut-ban", role: "button", "aria-label": "Bắn bóng", transform: "translate(62 316)" }, svg);
      el("rect", { x: -32, y: -18, width: 64, height: 36, rx: 12, fill: "#58B592", stroke: "#2F7D5B", "stroke-width": 3 }, nb);
      el("circle", { cx: 10, cy: 0, r: 9, fill: "#FFFFFF", stroke: "#361D46", "stroke-width": 2.4 }, nb);
      el("path", { d: "M-20 -6H-6M-24 0H-4M-20 6H-6", stroke: "#FFFFFF", "stroke-width": 3, "stroke-linecap": "round", fill: "none" }, nb);
      function xongBay() { if (!bay) return; bay.stop = true; if (bay.g.parentNode) bay.g.parentNode.removeChild(bay.g); bay = null; }
      function ban() {
        if (bay) return;
        var t = goc * Math.PI / 180, p0 = pt(TIP + 4, goc), V = 9.5, G = 0.26;
        var g = el("g", { "data-ov": "bong-bay", "pointer-events": "none" }, svg), vet = el("g", {}, g);
        var bo = el("circle", { cx: p0[0], cy: p0[1], r: 9, fill: "#FFFFFF", stroke: "#361D46", "stroke-width": 2.4 }, g);
        bay = { g: g, x: p0[0], y: p0[1], vx: V * Math.cos(t), vy: -V * Math.sin(t), nay: 0, n: 0, stop: false };
        var b = bay, last = 0;
        if (K.pop) K.pop(oi);
        function buoc(ts) {
          if (b.stop) return;
          var dt = last ? Math.min(40, ts - last) : 16, f = dt / 16; last = ts;
          b.x += b.vx * f; b.y += b.vy * f; b.vy += G * f;
          if (b.y > OY - 9 && b.vy > 0) { b.y = OY - 9; b.vy *= -0.5; b.vx *= 0.75; b.nay++; }
          bo.setAttribute("cx", b.x.toFixed(1)); bo.setAttribute("cy", b.y.toFixed(1));
          if (++b.n % 3 === 0) { var c = el("circle", { cx: b.x.toFixed(1), cy: b.y.toFixed(1), r: 3, fill: "#F28C38", opacity: 0.55 }, vet); if (vet.childNodes.length > 40) vet.removeChild(vet.firstChild); void c; }
          if (b.nay > 2 || b.x < -30 || b.x > W + 30 || Math.abs(b.vx) < 0.3 && b.nay) { K.later ? K.later(xongBay, 350) : setTimeout(xongBay, 350); b.stop = true; return; }
          requestAnimationFrame(buoc);
        }
        if (K.reduced) { K.later ? K.later(xongBay, 400) : setTimeout(xongBay, 400); return; }
        requestAnimationFrame(buoc);
      }
      K.on(nb, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); e.stopPropagation(); ban(); });
      return {
        destroy: function () { xongBay(); },
        reset: function (initial) {
          xongBay();
          goc = a0; moved = false;
          if (initial && K.saved != null && K.saved !== "" && !isNaN(+K.saved)) { goc = +K.saved; moved = true; }
          ve(); if (initial) { if (K.goiY) K.goiY([oi]); } else K.changed();
        },
        getValue: function () { return moved ? String(goc) : ""; },
        isComplete: function () { return moved; },
        state: function () { return { goc: goc, bay: !!bay }; }
      };
    }
  });
})();
