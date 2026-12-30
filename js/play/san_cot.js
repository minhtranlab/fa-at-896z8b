/* 💻 #211 (D119) · kind "san_cot" – SAN BẰNG CÁC CỘT KHỐI để tìm SỐ TRUNG BÌNH CỘNG (khuôn K44B, lớp 4).
   Ý Matific "Giá trị trung bình – Tính trung bình cộng" (PileComparisonAverage…, MeanWithFruit…): chỉ học cơ chế, hình tự vẽ.
   play: {kind:"san_cot", cot:[7,3,6,4], ten:["An","Bình","Chi","Dũng"], moi:1, dv:"viên bi"}   loại câu number (ô gõ số + bàn phím của lõi).
   · Mỗi bạn một cột khối (1 khối = moi đơn vị). Chạm khối trên cùng của một cột (khối nhấc lên, sáng viền) rồi chạm cột khác → khối chuyển sang;
     kéo khối trên cùng sang cột khác cũng được. Chạm lại khối đang nhấc = bỏ. Giấy nháp: không chấm (D108), không hiện số trung bình (L2).
   · Khung cố định: chừa sẵn chỗ cho cột cao nhất có thể (L27). ↻ = các cột về như lúc đầu. */
(function () {
  "use strict";
  var W = 600, H = 340, Y0 = 290, TOP = 30;
  var MAU = ["#3B82C4", "#E5484D", "#58B592", "#F28C38", "#8E6BD9"];
  Play.register("san_cot", {
    W: W, H: H,
    build: function (K) {
      var svg = K.svg, el = K.el, P = K.play, C0 = (P.cot || []).slice(0, 5).map(function (x) { return Math.max(0, Math.round(+x || 0)); }), N = C0.length;
      var tong = C0.reduce(function (a, b) { return a + b; }, 0), cap = Math.min(tong, Math.max.apply(null, C0) + 2), sz = Math.min(44, Math.floor((Y0 - TOP) / Math.max(cap, 6)));   /* cột cao nhất được = cột cao nhất lúc đầu + 2 (khung cố định, khối to dễ chạm) */
      var gap = Math.min(110, 470 / N), x0 = 330 - gap * (N - 1) / 2, cot = C0.slice(), sel = -1, mau = C0.map(function (n, i) { var a = []; for (var k = 0; k < n; k++) a.push(MAU[i % 5]); return a; });   /* #214 (Minh): khối chuyển sang cột khác GIỮ NGUYÊN MÀU – mỗi cột là chồng màu */
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": 1 }, svg);
      el("line", { x1: 60, y1: Y0, x2: 580, y2: Y0, stroke: "#5B4A7A", "stroke-width": 4, "stroke-linecap": "round", "data-bg": 1 }, svg);
      if (P.moi > 1) { var lg = el("g", { "data-bg": 1, transform: "translate(470 26)" }, svg); el("rect", { x: 0, y: -12, width: 22, height: 22, rx: 3, fill: "#BFD9F2", stroke: "#361D46", "stroke-width": 2 }, lg); K.text(lg, 30, 6, "= " + P.moi + " " + (P.dv || ""), { "font-size": 16, "text-anchor": "start" }); }
      var vung = [], ghost = null;
      for (var i = 0; i < N; i++) (function (i) {
        var x = x0 + i * gap;
        var v = el("rect", { x: x - gap / 2 + 4, y: TOP - 6, width: gap - 8, height: Y0 - TOP + 6, rx: 12, fill: "transparent", "data-ov": "cot-" + i }, svg);
        K.on(v, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); bam(i, e); });
        var mx213 = Math.max.apply(null, (P.ten || [""]).map(function (t) { return String(t || "").length; }).concat([1]));   /* #213: tên dài ("Nhóm Nam") thu chữ cho khỏi đè tên bên cạnh */
        K.text(svg, x, Y0 + 30, String((P.ten || [])[i] || ""), { "font-size": Math.min(N > 3 ? 20 : 24, Math.floor((gap - 8) / (mx213 * 0.62))), "data-bg": 1 });
        vung.push({ x: x, v: v, g: el("g", { "pointer-events": "none" }, svg) });
      })(i);
      function ve() {
        vung.forEach(function (c, i) {
          while (c.g.firstChild) c.g.removeChild(c.g.firstChild);
          for (var k = 0; k < cot[i]; k++) {
            var top = k === cot[i] - 1, nh = top && sel === i;
            el("rect", { x: c.x - sz * 0.7, y: Y0 - (k + 1) * sz - (nh ? 10 : 0), width: sz * 1.4 - 2, height: sz - 2, rx: 4, fill: mau[i][k] || MAU[i % 5], stroke: nh ? "#FCB515" : "#361D46", "stroke-width": nh ? 4 : 2, opacity: 0.92 }, c.g);
          }
        });
      }
      function chuyen(a, b) { if (a === b || a < 0 || !cot[a] || cot[b] >= cap) { sel = -1; ve(); return; } cot[a]--; cot[b]++; mau[b].push(mau[a].pop()); sel = -1; ve(); }
      function bam(i, e) {
        if (sel >= 0) { chuyen(sel, i); return; }
        if (!cot[i]) return;
        sel = i; ve();
        /* kéo: thả ở cột khác → chuyển */
        var id = e.pointerId, p0 = K.pt(e), keo = false;
        function mv(ev) { if (ev.pointerId !== id) return; var p = K.pt(ev); if (!keo && Math.hypot(p.x - p0.x, p.y - p0.y) > 10) keo = true;
          if (keo) { if (!ghost) ghost = el("rect", { width: sz - 2, height: sz - 2, rx: 4, fill: mau[i][mau[i].length - 1] || MAU[i % 5], stroke: "#FCB515", "stroke-width": 3, opacity: 0.8, "pointer-events": "none" }, svg); ghost.setAttribute("x", p.x - sz / 2); ghost.setAttribute("y", p.y - sz / 2); } }
        function up(ev) { if (ev.pointerId !== id) return; window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
          if (ghost) { ghost.remove(); ghost = null; } if (!keo) return; var p = K.pt(ev), j = -1; vung.forEach(function (c, k) { if (Math.abs(p.x - c.x) < gap / 2) j = k; }); if (j >= 0 && j !== i) chuyen(i, j); else { sel = -1; ve(); } }
        window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
      }
      ve();
      return {
        reset: function (initial) { cot = C0.slice(); mau = C0.map(function (n, i) { var a = []; for (var k = 0; k < n; k++) a.push(MAU[i % 5]); return a; }); sel = -1; ve(); if (initial && K.goiY) { var c = vung[C0.indexOf(Math.max.apply(null, C0))]; if (c) K.goiY([c.g]); } },
        state: function () { return { cot: cot.slice(), mau: mau.map(function (a) { return a.slice(); }) }; }
      };
    }
  });
})();
