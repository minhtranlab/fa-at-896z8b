/* 📝 #99 · kind "fa_tach" – TÁCH, GỘP SỐ (sơ đồ "mấy và mấy" của công cụ FA). Loại câu number; ô trả lời nằm NGAY trong ô tròn "?" của sơ đồ.
   play: {kind:"fa_tach", tong:6, phan:2}   → hàng chấm: 2 chấm đỏ đặc + khoảng hở + 4 chấm xanh có vòng trắng (khác cả HÌNH, không chỉ màu); sơ đồ 6 → 2 và [ô].
   · CHẠM chấm → viền vàng "đã đếm" (chạm lại → tắt). Không có ↻ (không có gì phải làm lại). Sau Xong: chấm nảy sóng. */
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
        ".ft-box .l1-cell{position:absolute!important;left:342px;top:262px;width:112px!important;height:112px!important;min-width:0!important;min-height:0!important;margin:0!important;box-sizing:border-box;border-radius:50%;padding:0;font-size:60px;font-weight:800;line-height:1;display:flex;align-items:center;justify-content:center}" +
        ".ft-box .l1-cell.empty::before{content:'?';width:auto;height:auto;background:none;animation:none;color:var(--c-yel);line-height:1}" +
        ".ft-cham circle.v{opacity:0}.ft-cham.on circle.v{opacity:1}");
      var box = K.h("div.ft-box"), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), el = K.el;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H); box.appendChild(svg);
      var gap = Math.min(64, (W - 110) / n), x0 = W / 2 - (n - 1) * gap / 2 - 14, dots = [];
      for (var i = 0; i < n; i++) (function (i) {
        var red = i < a, x = x0 + i * gap + (red ? 0 : 28), g = el("g", { "class": "ft-cham " + (red ? "do" : "xanh") }, svg), gi = el("g", {}, g);
        el("circle", { cx: x, cy: 62, r: gap / 2, fill: "transparent" }, gi);
        el("circle", { "class": "v", cx: x, cy: 62, r: 27, fill: "none", stroke: "#FCB515", "stroke-width": 6 }, gi);
        el("circle", { cx: x, cy: 62, r: 21, fill: red ? "#E2504C" : "#3B82C4", stroke: red ? "#A93733" : "#27598A", "stroke-width": 3 }, gi);
        if (!red) el("circle", { cx: x, cy: 62, r: 9, fill: "none", stroke: "#fff", "stroke-width": 4 }, gi);
        K.drag(g, { tap: function () { g.classList.toggle("on"); } }); dots.push({ g: g, gi: gi });
      })(i);
      [[162, 318], [398, 318]].forEach(function (p) { el("line", { x1: W / 2, y1: 186, x2: p[0], y2: p[1], stroke: "#9c95c6", "stroke-width": 8, "stroke-linecap": "round" }, svg); });
      [[W / 2, 180, n, "#FFF4D6", "#FCB515"], [162, 318, a, "#fff", "#9c95c6"]].forEach(function (c) {
        el("circle", { cx: c[0], cy: c[1], r: 54, fill: c[3], stroke: c[4], "stroke-width": 6 }, svg);
        K.text(svg, c[0], c[1] + 21, String(c[2]), { "font-size": 60 }).style.fontFamily = "var(--f-kid)";
      });
      box.appendChild(K.num.cell((K.q.blanks && K.q.blanks[0] && K.q.blanks[0].id) || "b1"));
      K.host.appendChild(box);
      if (K.fit) K.fit(box, { max: 1.6, min: 0.45 });
      K.cue(dots.map(function (o) { return o.gi; }));
      return {
        played: function () { dots.forEach(function (o, i) { setTimeout(function () { K.pop(o.gi); }, i * 60); }); },
        state: function () { return { do_: dots.filter(function (o) { return o.g.classList.contains("do"); }).length, xanh: dots.filter(function (o) { return o.g.classList.contains("xanh"); }).length, cham: dots.filter(function (o) { return o.g.classList.contains("on"); }).length }; }
      };
    }
  });
})();
