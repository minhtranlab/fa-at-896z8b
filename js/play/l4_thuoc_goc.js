/* 🎨 #172 B · kind "l4_thuoc_goc" – ĐO GÓC BẰNG THƯỚC ĐO GÓC (khuôn K43, "Claude đề xuất", bản thô).
   JSON: type number (ô "Góc đỉnh O: … °" do lõi vẽ, bàn phím dưới cùng) + play {kind:"l4_thuoc_goc", O:[x,y], A:[x,y], B:[x,y]}
         (toạ độ trong khung 400 × 210 của figure – cùng số với hình tĩnh, bộ giải đọc hình).
   Cảnh: góc AOB vẽ to; thước đo góc nửa vòng (vạch từng độ, 2 hàng số 0–180 hai chiều) – kéo thân thước để dời, kéo núm tròn ở mép để XOAY.
   Tâm thước tới gần đỉnh O (≤ 14) thì tự hít vào O. Chạm–chạm: chạm thước → chạm chỗ đặt (tâm thước về chỗ chạm).
   Thước không lưu, không chấm (đáp số con gõ ở ô). ↻: thước về chỗ cũ, thẳng. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", RAD = Math.PI / 180, RR = 165;
  var CSS = ".play-l4-thuoc-goc .tg-goc{stroke:var(--p-ink)} .play-l4-thuoc-goc .tg-ink{fill:var(--p-ink)}" +
    ".play-l4-thuoc-goc .tg-than{fill:rgba(255,244,214,.82);stroke:var(--p-ruler-d);stroke-width:3}" +
    ".play-l4-thuoc-goc .tg-vach{stroke:var(--p-ink)} .play-l4-thuoc-goc .tg-so{fill:var(--p-ink);font-weight:800}" +
    ".play-l4-thuoc-goc .tg-so2{fill:#8a6a20;font-weight:700} .play-l4-thuoc-goc .tg-num{fill:var(--p-pencil);stroke:var(--p-ink);stroke-width:2.5;cursor:grab}" +
    ".play-l4-thuoc-goc .tg-thuoc.pl-sel .tg-than{stroke:var(--c-yel,#FCB515);stroke-width:6}";
  function thuoc() {
    var s = '<path class="tg-than" d="M' + (-RR - 12) + ' 0A' + (RR + 12) + ' ' + (RR + 12) + ' 0 0 1 ' + (RR + 12) + ' 0Z"/>';
    for (var d = 0; d <= 180; d++) {
      var L = d % 10 === 0 ? 18 : d % 5 === 0 ? 12 : 7, c = Math.cos(d * RAD), si = -Math.sin(d * RAD);
      s += '<line class="tg-vach" x1="' + (RR * c).toFixed(1) + '" y1="' + (RR * si).toFixed(1) + '" x2="' + ((RR - L) * c).toFixed(1) + '" y2="' + ((RR - L) * si).toFixed(1) + '" stroke-width="' + (d % 10 ? 1.1 : 2) + '"/>';
      if (d % 10 === 0) {
        s += '<text class="tg-so" font-size="12" text-anchor="middle" x="' + ((RR - 30) * c).toFixed(1) + '" y="' + ((RR - 30) * si + 4).toFixed(1) + '">' + d + "</text>";
        s += '<text class="tg-so2" font-size="10" text-anchor="middle" x="' + ((RR - 48) * c).toFixed(1) + '" y="' + ((RR - 48) * si + 4).toFixed(1) + '">' + (180 - d) + "</text>";
      }
    }
    s += '<line class="tg-vach" x1="' + (-RR - 12) + '" y1="0" x2="' + (RR + 12) + '" y2="0" stroke-width="2"/><circle class="tg-ink" cx="0" cy="0" r="4"/>';
    s += '<line class="tg-vach" x1="0" y1="0" x2="0" y2="-14" stroke-width="2"/>';
    return s;
  }
  Play.register("l4_thuoc_goc", {
    W: 600, H: 420,
    build: function (K) {
      K.style("l4_thuoc_goc", CSS);
      var P = K.play, k = 1.35, dx = 300 - P.O[0] * k, dy = 300 - P.O[1] * k, f = function (p) { return [p[0] * k + dx, p[1] * k + dy]; };
      var O = f(P.O), A = f(P.A), B = f(P.B), svg = K.svg;
      K.el("rect", { x: 0, y: 0, width: 600, height: 420, fill: "--p-paper", "data-bg": "1" }, svg);
      var g = K.el("g", {}, svg);
      g.innerHTML = '<polyline class="tg-goc" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" points="' + A.join(",") + " " + O.join(",") + " " + B.join(",") + '"/>' +
        '<circle class="tg-ink" cx="' + O[0] + '" cy="' + O[1] + '" r="6"/>' +
        lab(O[0], O[1] + 30, "O") + lab(A[0] + 20 * (A[0] - O[0]) / Math.hypot(A[0] - O[0], A[1] - O[1]), A[1] + 20 * (A[1] - O[1]) / Math.hypot(A[0] - O[0], A[1] - O[1]) + 7, "A") +
        lab(B[0] + 20 * (B[0] - O[0]) / Math.hypot(B[0] - O[0], B[1] - O[1]), B[1] + 20 * (B[1] - O[1]) / Math.hypot(B[0] - O[0], B[1] - O[1]) + 7, "B");
      function lab(x, y, t) { return '<text class="tg-ink" font-size="22" font-weight="800" text-anchor="middle" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '">' + t + "</text>"; }
      var tg = K.el("g", { "class": "tg-thuoc" }, svg); tg.innerHTML = thuoc();
      var num = K.el("circle", { "class": "tg-num", cx: RR + 4, cy: -10, r: 13 }, tg);
      var HOME = { x: 300, y: 405, r: 0 }, st = { x: HOME.x, y: HOME.y, r: 0 }, g0 = null;
      function place() { tg.setAttribute("transform", "translate(" + st.x.toFixed(1) + " " + st.y.toFixed(1) + ") rotate(" + (-st.r).toFixed(1) + ")"); }
      function hit() { if (Math.hypot(st.x - O[0], st.y - O[1]) <= 14) { st.x = O[0]; st.y = O[1]; } st.x = Math.max(-100, Math.min(700, st.x)); st.y = Math.max(0, Math.min(560, st.y)); }
      K.drag(tg, {
        start: function (p0) { K.select(null); g0 = { x: st.x, y: st.y, px: p0.x, py: p0.y }; },
        move: function (p) { st.x = g0.x + p.x - g0.px; st.y = g0.y + p.y - g0.py; place(); },
        drop: function () { hit(); place(); },
        tap: function () { if (K.sel === "thuoc") K.select(null); else K.select("thuoc", tg); }
      });
      K.drag(num, {
        start: function () { K.select(null); },
        move: function (p) { var a = Math.atan2(st.y - p.y, p.x - st.x) / RAD; st.r = Math.round(a); place(); },
        drop: function () { place(); }, tap: function () {}
      });
      K.onPlace(function (id, p) { if (id === "thuoc") { st.x = p.x; st.y = p.y; hit(); place(); } });
      return {
        reset: function () {
          st = { x: HOME.x, y: HOME.y, r: 0 };
          if (P.__in) {   /* #213 (D120): bản in – thước đo góc đặt sẵn: tâm ở O, vạch 0 nằm trên một cạnh, cạnh kia nằm trong nửa vòng thước */
            var ga = Math.atan2(O[1] - A[1], A[0] - O[0]) / RAD, gb = Math.atan2(O[1] - B[1], B[0] - O[0]) / RAD, d = ((gb - ga) % 360 + 360) % 360;
            st = { x: O[0], y: O[1], r: Math.round(d <= 180 ? ga : gb) }; num.style.display = "none";
          }
          place();
        },
        thuoc: function () { return { x: st.x, y: st.y, r: st.r, O: O }; }
      };
    }
  });
})();
