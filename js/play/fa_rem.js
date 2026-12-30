/* 📝 #99 · kind "fa_rem" – CÁC BẠN TRỐN SAU RÈM (tìm phần còn thiếu; hoạt động "Sau cánh gà" của TTH). Loại câu number.
   play: {kind:"fa_rem", tong:6, cao:[1,4]}   → 6 đôi giày dưới mép rèm; bạn cao ở đôi giày thứ 2 và 5 (đếm từ 0) thò đầu lên trên rèm; các bạn khác rèm che hết.
   #187 (Minh duyệt 26/12 K07-TTH-b): play.nhac = true → RÈM NHẤC: lúc đầu rèm buông chạm đất (che giày), chỉ thấy đầu bạn cao; CHẠM RÈM → rèm kéo lên:
     hiện các đôi giày (tổng số bạn) và che đầu bạn cao; chạm lại → rèm buông. Lời đề chỉ hỏi số bạn thấp. Chạm rèm là phụ (D108: không chấm, không bắt buộc).
   #210 (Minh duyệt lại 29/12 20:15 K07-TTH-b): rèm đi lên / đi xuống MƯỢT – chạy từng khung hình (requestAnimationFrame, êm đầu êm cuối ~0,9 s; trước chỉ đổi
     thuộc tính transform nên có trình duyệt nhảy giật một cái) · vẽ CHÂN + GIÀY rõ là người: ống quần / tất màu theo từng bạn, đầu gối, giày thể thao có đế, mũi giày, dây giày.
   · CHẠM đôi giày → chấm vàng "đã đếm" (chạm lại → tắt). Không mở rèm, không đếm hộ, không làm mờ giày. ↻ tắt hết chấm. Sau Xong: rèm đung đưa, bạn cao nhún (không lộ đáp án). */
(function () {
  "use strict";
  var TOC = ["#5a3a22", "#361D46", "#8b5a2b"], GIAY = "#3B82C4";
  /* màn rộng: rèm thấp và dài, giày to (dễ chạm, dễ đếm); điện thoại dọc: rèm cao như sân khấu */
  function doc() { return !!(window.matchMedia && matchMedia("(orientation: portrait) and (max-width: 900px)").matches); }
  Play.register("fa_rem", {
    size: function () { return doc() ? { W: 640, H: 400 } : { W: 900, H: 330 }; },
    build: function (K) {
      var Y0 = K.H - (K.W > 700 ? 106 : 84), YG = Y0 + (K.W > 700 ? 44 : 30), P = K.play, n = +P.tong,   // Y0 mép dưới rèm · YG tâm giày
         cao = P.cao || [], el = K.el, svg = K.svg, W = K.W, H = K.H;
      if (!(n >= 2 && n <= 10) || cao.some(function (i) { return i < 1 || i >= n; })) throw new Error("fa_rem: số lạ");   // đôi đầu không cao: góc trái trên để cho ↻
      K.style("fa_rem", ".play-fa-rem .fr-nhun{animation:fr-nhun .5s ease-in-out 2}@keyframes fr-nhun{50%{transform:translateY(-9px)}}.play-fa-rem .fr-lay{transform-box:fill-box;transform-origin:top;animation:fr-lay .6s ease-in-out 2}@keyframes fr-lay{25%{transform:skewX(1.4deg)}75%{transform:skewX(-1.4deg)}}@media (prefers-reduced-motion:reduce){.play-fa-rem .fr-nhun,.play-fa-rem .fr-lay{animation:none}}");
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#EAF0FF", "data-bg": 1 }, svg);
      el("rect", { x: 0, y: Y0 + 6, width: W, height: H - Y0 - 6, fill: "#E2B98A", "data-bg": 1 }, svg);
      el("rect", { x: 0, y: Y0 + 6, width: W, height: 7, fill: "#C8965F", "data-bg": 1 }, svg);
      var gap = (W - 60) / n, X = function (i) { return 30 + gap * (i + 0.5); };
      var dau = cao.map(function (i, k) {
        var g = el("g", { transform: "translate(" + X(i) + " 92)" }, svg), m = el("g", { "class": "fr-dau" }, g), toc = TOC[k % 3];
        el("rect", { x: -26, y: 20, width: 52, height: 60, rx: 16, fill: ["#58B592", "#FCB515", "#F28C38"][k % 3] }, m);
        el("circle", { r: 31, fill: "#F6C99B" }, m);
        if (k % 2) { el("circle", { cx: -33, cy: -4, r: 11, fill: toc }, m); el("circle", { cx: 33, cy: -4, r: 11, fill: toc }, m); }
        el("path", { d: "M-32 -2 Q-34 -38 0 -38 Q34 -38 32 -2 Q18 -20 0 -18 Q-18 -20 -32 -2Z", fill: toc }, m);
        el("circle", { cx: -11, cy: 3, r: 3.6, fill: "#361D46" }, m); el("circle", { cx: 11, cy: 3, r: 3.6, fill: "#361D46" }, m);
        el("path", { d: "M-9 14 Q0 21 9 14", stroke: "#361D46", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, m);
        return m;
      });
      /* giày (vẽ trước rèm: cổ chân khuất sau rèm) */
      var giay = [], cham = [];
      for (var i = 0; i < n; i++) (function (i) {
        var s = Math.min(1.45, gap / 88), g = el("g", { transform: "translate(" + X(i) + " " + YG + ")", "class": "fr-giay" }, svg), gi = el("g", { transform: "scale(" + s.toFixed(3) + ")" }, g), gp = el("g", {}, gi);
        el("rect", { x: -gap / 2 / s, y: -36, width: gap / s, height: 72, fill: "transparent", "class": "pl-hit" }, gp);
        /* #210: chân người – bạn chẵn mặc quần dài (ống quần màu), bạn lẻ mặc váy (chân + tất cao cổ); giày thể thao mũi tròn, đế trắng, dây giày */
        var CT = -Math.max(40, (YG - 124) / s), QUAN = ["#3B82C4", "#58B592", "#7B61C9", "#F28C38", "#E5484D"][i % 5], vay = i % 2 === 1, GY = ["#3B82C4", "#E5484D", "#361D46", "#F28C38"][i % 4], VG = ["#27598A", "#A32C2C", "#1E0F28", "#B85F14"][i % 4];
        [-1, 1].forEach(function (sg) {
          var x = 16 * sg;
          if (vay) {
            el("rect", { x: x - 6.5, y: CT, width: 13, height: -8 - CT, rx: 6, fill: "#F6C99B", stroke: "#D9A273", "stroke-width": 1.5 }, gp);
            el("rect", { x: x - 7.5, y: -34, width: 15, height: 26, rx: 4, fill: "#fff", stroke: "#C9C3E6", "stroke-width": 1.5 }, gp);   // tất cao cổ
            el("path", { d: "M" + (x - 7.5) + " -27 H" + (x + 7.5), stroke: QUAN, "stroke-width": 3.5 }, gp);
          } else {
            el("rect", { x: x - 6, y: -24, width: 12, height: 18, fill: "#F6C99B" }, gp);   // cổ chân
            el("path", { d: "M" + (x - 9) + " " + CT + " H" + (x + 9) + " L" + (x + 10) + " -20 Q" + x + " -16 " + (x - 10) + " -20Z", fill: QUAN, stroke: "rgba(0,0,0,.25)", "stroke-width": 1.5, "stroke-linejoin": "round" }, gp);   // ống quần
            el("path", { d: "M" + (x - 10) + " -21 Q" + x + " -17 " + (x + 10) + " -21", stroke: "rgba(0,0,0,.3)", "stroke-width": 2, fill: "none" }, gp);
          }
          /* giày nhìn nghiêng nhẹ: mũi giày chĩa ra ngoài (chân trái sang trái, chân phải sang phải) */
          var tx = x + 9 * sg, hx = x - 8 * sg;
          el("path", { d: "M" + hx + " 10 V-6 Q" + hx + " -14 " + (x - sg) + " -14 Q" + (x + 6 * sg) + " -14 " + (x + 7 * sg) + " -6 Q" + (tx + 6 * sg) + " -4 " + (tx + 6 * sg) + " 4 V10Z", fill: GY, stroke: VG, "stroke-width": 3, "stroke-linejoin": "round" }, gp);
          el("path", { d: "M" + (x - 4 * sg) + " -9 L" + (x + 4 * sg) + " -6 M" + (x - 4 * sg) + " -4 L" + (x + 5 * sg) + " -1", stroke: "#fff", "stroke-width": 2.6, "stroke-linecap": "round" }, gp);   // dây giày
          el("rect", { x: Math.min(hx, tx + 6 * sg) - 2, y: 7, width: Math.abs(tx + 6 * sg - hx) + 4, height: 8, rx: 4, fill: "#fff", stroke: VG, "stroke-width": 2 }, gp);   // đế
        });
        var o = { g: g, gp: gp, on: false, dot: FAVat.dau(K, el("g", { transform: "translate(" + X(i) + " " + (H - 15) + ")" }, svg)) };
        K.drag(g, { tap: function () { o.on = !o.on; o.dot.setAttribute("opacity", o.on ? 1 : 0); if (o.on) K.pop(o.dot); } });
        giay.push(o);
      })(i);
      /* rèm: bức màn thấp như sân khấu rối – mép trên lượn, viền vàng, nếp gấp */
      var NHAC = !!P.nhac && !P.__in,   /* #213 (D120): bản in không nhấc rèm được → vẽ rèm thường: thấy đầu bạn cao + mọi đôi giày */ YD = NHAC ? H - 6 : Y0, mo = false, DY = Math.max(100, H - 6 - 178);   /* #210: nhấc cao hơn (mép rèm dừng ở y 178, vẫn che kín đầu + áo bạn cao) – thấy rõ chân các bạn */   /* #187: rèm nhấc – buông tới đất; nhấc lên DY */
      var remK = el("g", { "class": "fr-remk" + (NHAC ? " nhac" : "") }, svg);
      var rem = el("g", { "class": "fr-rem" }, remK), d = "M8 116", f = 16, fw = (W - 16) / f, k;
      for (k = 0; k < f; k++) d += " q" + fw / 2 + " 10 " + fw + " 0";
      d += " V" + YD; for (k = 0; k < f; k++) d += " q" + -fw / 2 + " 12 " + -fw + " 0"; d += "Z";
      el("path", { d: d, fill: "#D9443F", stroke: "#A32C2C", "stroke-width": 4, "stroke-linejoin": "round" }, rem);
      for (k = 1; k < f; k++) el("path", { d: "M" + (8 + k * fw) + " 120 V" + (YD - 2), stroke: "#A32C2C", "stroke-width": k % 2 ? 5 : 3, opacity: 0.45 }, rem);
      var v = "M8 122"; for (k = 0; k < f; k++) v += " q" + fw / 2 + " 10 " + fw + " 0";
      el("path", { d: v, fill: "none", stroke: "#FCB515", "stroke-width": 9 }, rem);
      [2, W - 14].forEach(function (x) { el("rect", { x: x, y: 96, width: 12, height: Y0 - 84, rx: 5, fill: "#7a4a28" }, svg); el("circle", { cx: x + 6, cy: 92, r: 11, fill: "#FCB515" }, svg); });
      /* #210: rèm chạy mượt từng khung hình (êm đầu êm cuối), không dùng CSS transition trên thuộc tính transform (có trình duyệt không chuyển, rèm nhảy giật) */
      var yRem = 0, raf = 0, T_REM = 900;
      function datRem(y) { yRem = y; remK.setAttribute("transform", Math.abs(y) < 0.05 ? "" : "translate(0 " + y.toFixed(2) + ")"); }
      function nhac(v, ngay) {
        mo = v; var tu = yRem, toi = mo ? -DY : 0, t0 = 0;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        if (ngay || K.reduced || !window.requestAnimationFrame) { datRem(toi); return; }
        var buoc = function (ts) {
          if (!t0) t0 = ts; var f = Math.min(1, (ts - t0) / T_REM), e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
          datRem(tu + (toi - tu) * e); raf = f < 1 ? requestAnimationFrame(buoc) : 0;
        };
        raf = requestAnimationFrame(buoc);
      }
      if (NHAC) {
        K.style("fa_rem_nhac", ".play-fa-rem .fr-remk.nhac{cursor:pointer}");
        el("rect", { x: 8, y: 110, width: W - 16, height: YD - 110, fill: "transparent", "class": "pl-hit" }, rem);
        K.drag(remK, { tap: function () { nhac(!mo); } });
        K.cue([rem]);
      } else K.cue(giay.map(function (o) { return o.gp; }));
      return {
        reset: function () { giay.forEach(function (o) { o.on = false; o.dot.setAttribute("opacity", 0); }); if (NHAC) nhac(false, true); },
        played: function () { [rem].concat(dau).forEach(function (g, i) { var c = i ? "fr-nhun" : "fr-lay"; g.classList.remove(c); void g.getBoundingClientRect(); g.classList.add(c); }); },
        state: function () { return { giay: giay.length, dau: dau.length, cham: giay.filter(function (o) { return o.on; }).length, nhac: NHAC, mo: mo, yRem: yRem }; }
      };
    }
  });
})();
