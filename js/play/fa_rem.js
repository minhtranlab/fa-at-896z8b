/* 📝 #99 · kind "fa_rem" – CÁC BẠN TRỐN SAU RÈM (tìm phần còn thiếu; hoạt động "Sau cánh gà" của TTH). Loại câu number.
   play: {kind:"fa_rem", tong:6, cao:[1,4]}   → 6 đôi giày dưới mép rèm; bạn cao ở đôi giày thứ 2 và 5 (đếm từ 0) thò đầu lên trên rèm; các bạn khác rèm che hết.
   #187 (Minh duyệt 26/12 K07-TTH-b): play.nhac = true → RÈM NHẤC: lúc đầu rèm buông chạm đất (che giày), chỉ thấy đầu bạn cao; CHẠM RÈM → rèm kéo lên:
     hiện các đôi giày (tổng số bạn) và che đầu bạn cao; chạm lại → rèm buông. Lời đề chỉ hỏi số bạn thấp. Chạm rèm là phụ (D108: không chấm, không bắt buộc).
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
        [-17, 17].forEach(function (x) {
          el("rect", { x: x - 6, y: -44, width: 12, height: 40, fill: "#F6C99B" }, gp);
          el("path", { d: "M" + (x - 13) + " 10 V-4 Q" + (x - 12) + " -13 " + x + " -13 Q" + (x + 12) + " -13 " + (x + 13) + " -4 V10Z", fill: GIAY, stroke: "#27598A", "stroke-width": 3, "stroke-linejoin": "round" }, gp);
          el("path", { d: "M" + (x - 7) + " -3 H" + (x + 7), stroke: "#fff", "stroke-width": 3, "stroke-linecap": "round" }, gp);
          el("rect", { x: x - 15, y: 8, width: 30, height: 7, rx: 3, fill: "#fff", stroke: "#27598A", "stroke-width": 2 }, gp);
        });
        var o = { g: g, gp: gp, on: false, dot: FAVat.dau(K, el("g", { transform: "translate(" + X(i) + " " + (H - 15) + ")" }, svg)) };
        K.drag(g, { tap: function () { o.on = !o.on; o.dot.setAttribute("opacity", o.on ? 1 : 0); if (o.on) K.pop(o.dot); } });
        giay.push(o);
      })(i);
      /* rèm: bức màn thấp như sân khấu rối – mép trên lượn, viền vàng, nếp gấp */
      var NHAC = !!P.nhac, YD = NHAC ? H - 6 : Y0, mo = false, DY = 100;   /* #187: rèm nhấc – buông tới đất; nhấc lên DY */
      var remK = el("g", { "class": "fr-remk" + (NHAC ? " nhac" : "") }, svg);
      var rem = el("g", { "class": "fr-rem" }, remK), d = "M8 116", f = 16, fw = (W - 16) / f, k;
      for (k = 0; k < f; k++) d += " q" + fw / 2 + " 10 " + fw + " 0";
      d += " V" + YD; for (k = 0; k < f; k++) d += " q" + -fw / 2 + " 12 " + -fw + " 0"; d += "Z";
      el("path", { d: d, fill: "#D9443F", stroke: "#A32C2C", "stroke-width": 4, "stroke-linejoin": "round" }, rem);
      for (k = 1; k < f; k++) el("path", { d: "M" + (8 + k * fw) + " 120 V" + (YD - 2), stroke: "#A32C2C", "stroke-width": k % 2 ? 5 : 3, opacity: 0.45 }, rem);
      var v = "M8 122"; for (k = 0; k < f; k++) v += " q" + fw / 2 + " 10 " + fw + " 0";
      el("path", { d: v, fill: "none", stroke: "#FCB515", "stroke-width": 9 }, rem);
      [2, W - 14].forEach(function (x) { el("rect", { x: x, y: 96, width: 12, height: Y0 - 84, rx: 5, fill: "#7a4a28" }, svg); el("circle", { cx: x + 6, cy: 92, r: 11, fill: "#FCB515" }, svg); });
      function nhac(v) { mo = v; remK.setAttribute("transform", mo ? "translate(0 " + -DY + ")" : ""); }
      if (NHAC) {
        K.style("fa_rem_nhac", ".play-fa-rem .fr-remk.nhac{transition:transform .45s ease-in-out;cursor:pointer}@media (prefers-reduced-motion:reduce){.play-fa-rem .fr-remk.nhac{transition:none}}");
        el("rect", { x: 8, y: 110, width: W - 16, height: YD - 110, fill: "transparent", "class": "pl-hit" }, rem);
        K.drag(remK, { tap: function () { nhac(!mo); } });
        K.cue([rem]);
      } else K.cue(giay.map(function (o) { return o.gp; }));
      return {
        reset: function () { giay.forEach(function (o) { o.on = false; o.dot.setAttribute("opacity", 0); }); if (NHAC) nhac(false); },
        played: function () { [rem].concat(dau).forEach(function (g, i) { var c = i ? "fr-nhun" : "fr-lay"; g.classList.remove(c); void g.getBoundingClientRect(); g.classList.add(c); }); },
        state: function () { return { giay: giay.length, dau: dau.length, cham: giay.filter(function (o) { return o.on; }).length, nhac: NHAC, mo: mo }; }
      };
    }
  });
})();
