/* 📝 #99 · kind "fa_tach" – TÁCH, GỘP SỐ (sơ đồ "mấy và mấy" của công cụ FA). Loại câu number; ô trả lời nằm NGAY trong ô tròn "?" của sơ đồ.
   play: {kind:"fa_tach", tong:6, phan:2}   → hàng chấm: 2 chấm đỏ đặc + khoảng hở + 4 chấm xanh có vòng trắng (khác cả HÌNH, không chỉ màu); sơ đồ 6 → 2 và [ô].
   · CHẠM chấm → viền vàng "đã đếm" (chạm lại → tắt). Không có ↻ (không có gì phải làm lại). Sau Xong: chấm nảy sóng.
   #174 (Minh 24/12 K02 "thêm cơ chế tách bi ra (bi lúc đầu cùng màu)", "số điền trông hơi to"):
   play.tach:true → mọi bi lúc đầu CÙNG MÀU xanh, đứng liền một hàng; CHẠM bi → bi đổi đỏ và TÁCH sang nhóm trái (khoảng hở giữa hai nhóm), chạm lại → về nhóm xanh.
   Số trong sơ đồ và ô "?" nhỏ lại (46 px thay 60 px). Không chấm phần tách – chỉ chấm số trong ô "?". */
(function () {
  "use strict";
  var W = 560, H = 400;
  Play.register("fa_tach", {
    html: true,
    build: function (K) {
      var P = K.play, n = +P.tong, a = +P.phan;
      if (!(n > a && a > 0 && n <= 10)) throw new Error("fa_tach: số lạ");
      K.style("fa_tach", ".ft-box{position:relative;flex:none;width:" + W + "px;height:" + H + "px;background:var(--c-paper);border:4px solid var(--c-white);border-radius:22px;box-shadow:var(--stk-shadow-sm);box-sizing:content-box}" +
        ".ft-box svg{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation;-webkit-user-select:none;user-select:none}" +
        ".ft-box .l1-cell{position:absolute!important;left:356px;top:276px;width:84px!important;height:84px!important;min-width:0!important;min-height:0!important;margin:0!important;box-sizing:border-box;border-radius:50%;padding:0;font-size:40px;font-weight:800;line-height:1;display:flex;align-items:center;justify-content:center}" +
        ".ft-box .l1-cell.empty::before{content:'?';width:auto;height:auto;background:none;animation:none;color:var(--c-yel);line-height:1}" +
        ".ft-cham circle.v{opacity:0}.ft-cham.on circle.v{opacity:1}");
      var box = K.h("div.ft-box"), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), el = K.el;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H); box.appendChild(svg);
      var gap = Math.min(64, (W - 110) / n), x0 = W / 2 - (n - 1) * gap / 2 - 14, dots = [], TACH = !!P.tach;
      if (TACH) K.style("fa_tach_t", ".ft-cham.t>g{transition:transform .35s cubic-bezier(.3,.7,.4,1)}.ft-cham.t .ruot{transition:fill .25s,stroke .25s}@media (prefers-reduced-motion:reduce){.ft-cham.t>g{transition:none}}");
      function xep() {   // tách: bi đỏ dồn trái, khoảng hở, bi xanh bên phải (giữ thứ tự)
        var r = 0, b = 0, nr = dots.filter(function (o) { return o.red; }).length, gh = nr && nr < n ? 28 : 0, xs = W / 2 - (n - 1) * gap / 2 - gh / 2;
        dots.forEach(function (o) { var k = o.red ? r++ : nr + b++, x = xs + k * gap + (o.red ? 0 : gh); o.gi.setAttribute("transform", "translate(" + (x - o.x).toFixed(1) + " 0)"); });
      }
      for (var i = 0; i < n; i++) (function (i) {
        var red = TACH ? false : i < a, x = TACH ? W / 2 - (n - 1) * gap / 2 + i * gap : x0 + i * gap + (red ? 0 : 28), g = el("g", { "class": "ft-cham " + (red ? "do" : "xanh") + (TACH ? " t" : "") }, svg), gi = el("g", {}, g);
        el("circle", { cx: x, cy: 62, r: gap / 2, fill: "transparent" }, gi);
        el("circle", { "class": "v", cx: x, cy: 62, r: 27, fill: "none", stroke: "#FCB515", "stroke-width": 6 }, gi);
        var ruot = el("circle", { "class": "ruot", cx: x, cy: 62, r: 21, fill: red ? "#E2504C" : "#3B82C4", stroke: red ? "#A93733" : "#27598A", "stroke-width": 3 }, gi);
        var vong = !red ? el("circle", { cx: x, cy: 62, r: 9, fill: "none", stroke: "#fff", "stroke-width": 4 }, gi) : null;
        var o = { g: g, gi: gi, x: x, red: red };
        if (TACH) K.drag(g, { tap: function () {
          o.red = !o.red; g.classList.toggle("do", o.red); g.classList.toggle("xanh", !o.red);
          ruot.setAttribute("fill", o.red ? "#E2504C" : "#3B82C4"); ruot.setAttribute("stroke", o.red ? "#A93733" : "#27598A"); if (vong) vong.style.display = o.red ? "none" : "";
          xep(); K.pop(gi);
        } });
        else K.drag(g, { tap: function () { g.classList.toggle("on"); } });
        dots.push(o);
      })(i);
      [[162, 318], [398, 318]].forEach(function (p) { el("line", { x1: W / 2, y1: 186, x2: p[0], y2: p[1], stroke: "#9c95c6", "stroke-width": 8, "stroke-linecap": "round" }, svg); });
      [[W / 2, 180, n, "#FFF4D6", "#FCB515"], [162, 318, a, "#fff", "#9c95c6"]].forEach(function (c) {
        el("circle", { cx: c[0], cy: c[1], r: 44, fill: c[3], stroke: c[4], "stroke-width": 6 }, svg);
        K.text(svg, c[0], c[1] + 14, String(c[2]), { "font-size": 40 }).style.fontFamily = "var(--f-kid)";
      });
      box.appendChild(K.num.cell((K.q.blanks && K.q.blanks[0] && K.q.blanks[0].id) || "b1"));
      K.host.appendChild(box);
      if (K.fit) K.fit(box, { max: 1.25, min: 0.45 });   /* #174: không phóng quá to (Minh: "số điền trông hơi to") */
      K.cue(dots.map(function (o) { return o.gi; }));
      return {
        played: function () { dots.forEach(function (o, i) { setTimeout(function () { K.pop(o.gi); }, i * 60); }); },
        state: function () { return { do_: dots.filter(function (o) { return o.g.classList.contains("do"); }).length, xanh: dots.filter(function (o) { return o.g.classList.contains("xanh"); }).length, cham: dots.filter(function (o) { return o.g.classList.contains("on"); }).length }; }
      };
    }
  });
})();
