/* 🎨 #43A → #45A · kind "share_bags" – câu 11 CHIA KẸO CHO BẠN NGOÀI HÀNH TINH (DAC-TA bản 7 "Câu 11"; mẫu mau-tro-choi.html Q11, Minh OK).
   play: {kind:"share_bags", friends:4, bags:8, bagSize:10, loose:7}
   · các bạn ngoài hành tinh (viền, tay, chân, má hồng, mắt bóng), mỗi bạn một đĩa; túi kẹo buộc nơ ghi bagSize;
     hũ thủy tinh đậy nắp có `loose` viên kẹo bọc giấy – nhìn thấy, KHÔNG kéo được (con tự chia phần lẻ).
   · kéo túi lên đĩa bạn nào cũng được (hoặc chạm túi → chạm bạn/đĩa), kéo / chạm về hàng. Không báo đúng/sai, không đếm.
   · khung đặt tính chia + "Số dư" là thành phần cũ (column) – play.js đặt cạnh / dưới cảnh.
   · #45A (luật 8): góc trên TRÁI trống cho ↻ (4 bạn dời sang phải); đĩa không chạm nhau; kẹo trong hũ xếp 2 cột không chồng nhau;
     túi trượt mượt tới chỗ (không nhảy). Túi chồng trên đĩa là chồng có chủ ý (DAC-TA). */
(function () {
  "use strict";
  var C = ["--c-green", "--c-cyan", "--c-coral", "--c-yel"], CD = ["--c-green-d", "--p-jar-d", "--c-coral-d", "--c-yel-d"];
  Play.register("share_bags", {
    W: 600, H: 360,
    build: function (K) {
      var P = K.play, svg = K.svg, el = K.el;
      /* #214 (Minh 30/12, K16B): play.ngang → màn ngang (iPad, máy tính, đt ngang): hình TO bên trái, phép chia (+ ô số dư) bên phải, bàn phím dưới cùng;
         đt dọc: hình trên (hết bề ngang). Đề cũ L3-HK1 câu 11 (không có play.ngang) giữ bố cục cũ. */
      if (P.ngang && !P.__in) {
        svg.setAttribute("data-sb214", "1");
        Play.style("sb214", "@media (orientation: landscape) and (min-height: 501px){" +
          ".play-doc:has(svg[data-sb214]) .doc-body{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) auto;column-gap:clamp(10px,2.4vw,32px);row-gap:clamp(6px,1.2vh,14px)}" +
          ".play-doc:has(svg[data-sb214]) .doc-hold{grid-column:1;grid-row:1;height:100%;min-height:0}" +
          ".play-doc:has(svg[data-sb214]) .doc-ans{grid-column:2;grid-row:1;padding-right:clamp(6px,2vw,28px);align-self:center}" +
          ".play-doc:has(svg[data-sb214]) .doc-bottom{grid-column:1 / 3;grid-row:2}}" +
          "@media (orientation: landscape) and (max-height: 500px){" +   /* đt ngang: bố cục 2 cột chung (hình trái | trả lời + bàn phím phải) – phép chia gọn lại để ô số dư không khuất */
          ".stage div.play-doc:has(svg[data-sb214]) .doc-ans{gap:4px;font-size:.78em}" +
          ".stage div.play-doc:has(svg[data-sb214]) .doc-ans .dcell{min-height:0;height:40px;width:40px}" +
          ".stage div.play-doc:has(svg[data-sb214]) .doc-ans .div-rest{margin-top:0}}");
      }
      var NF = Math.max(2, Math.min(4, +P.friends || 4)), NB = Math.max(1, Math.min(8, +P.bags || 8)), NL = Math.max(0, Math.min(8, +P.loose || 0));
      var size = String(P.bagSize || 10);
      el("rect", { x: 0, y: 0, width: 600, height: 360, fill: "--p-paper", "data-bg": 1 }, svg);
      el("rect", { x: 0, y: 178, width: 600, height: 182, fill: "--p-floor", "data-bg": 1 }, svg);
      /* bạn đứng từ x 170 → 530 (chừa góc trên trái cho ↻ – đt dọc cảnh chỉ ~0,5 lần); khoảng cách 120 → đĩa (rộng 108) không chạm nhau */
      var ax = [], gap = NF > 1 ? Math.min(120, 360 / (NF - 1)) : 0, x0 = NF > 1 ? 530 - gap * (NF - 1) : 350;
      for (var f = 0; f < NF; f++) ax.push(Math.round(x0 + gap * f));
      var PR = Math.min(54, Math.floor(gap / 2) - 4) || 54;
      ax.forEach(function (x, i) {
        var g = el("g", { "class": "pl-friend", "data-ov": "ban-" + (i + 1), "data-ovok": "dia-" + i }, svg), c = C[i % 4], d = CD[i % 4];
        el("line", { x1: x - 12, y1: 30, x2: x - 22, y2: 8, stroke: d, "stroke-width": 4, "stroke-linecap": "round" }, g);
        el("line", { x1: x + 12, y1: 30, x2: x + 22, y2: 8, stroke: d, "stroke-width": 4, "stroke-linecap": "round" }, g);
        el("circle", { cx: x - 22, cy: 8, r: 7, fill: "--c-white", stroke: d, "stroke-width": 3 }, g); el("circle", { cx: x + 22, cy: 8, r: 7, fill: "--c-white", stroke: d, "stroke-width": 3 }, g);
        el("ellipse", { cx: x - 20, cy: 126, rx: 12, ry: 7, fill: d }, g); el("ellipse", { cx: x + 20, cy: 126, rx: 12, ry: 7, fill: d }, g);
        el("path", { d: "M" + (x - 38) + " 120 Q" + (x - 42) + " 28 " + x + " 28 Q" + (x + 42) + " 28 " + (x + 38) + " 120Z", fill: c, stroke: d, "stroke-width": 4 }, g);
        el("ellipse", { cx: x, cy: 98, rx: 22, ry: 18, fill: "--c-white", opacity: 0.45 }, g);
        el("ellipse", { cx: x - 18, cy: 40, rx: 8, ry: 5, fill: "--c-white", opacity: 0.5, transform: "rotate(-30 " + (x - 18) + " 40)" }, g);
        el("circle", { cx: x, cy: 60, r: 15, fill: "--c-white", stroke: d, "stroke-width": 3 }, g); el("circle", { cx: x + 2, cy: 62, r: 7, fill: "--c-night" }, g); el("circle", { cx: x + 5, cy: 58, r: 2.5, fill: "--c-white" }, g);
        el("circle", { cx: x - 22, cy: 78, r: 5, fill: "--p-blush", opacity: 0.8 }, g); el("circle", { cx: x + 22, cy: 78, r: 5, fill: "--p-blush", opacity: 0.8 }, g);
        el("path", { d: "M" + (x - 9) + " 82 Q" + x + " 92 " + (x + 9) + " 82", stroke: "--c-night", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, g);
        el("path", { d: "M" + (x - 38) + " 96 q-16 16 -6 40", stroke: d, "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, g);
        el("path", { d: "M" + (x + 38) + " 96 q16 16 6 40", stroke: d, "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, g);
        var pl = el("g", { "data-ov": "dia-" + (i + 1), "data-ovok": "dia-" + i }, svg);
        el("ellipse", { cx: x, cy: 154, rx: PR, ry: 14, fill: "--c-white", stroke: "--p-band", "stroke-width": 3 }, pl);
        el("ellipse", { cx: x, cy: 151, rx: Math.round(PR * 0.7), ry: 7, fill: "--p-floor" }, pl);
      });
      /* hũ kẹo lẻ (thấy được, nắp đậy, không kéo được) */
      if (NL) {
        var j = el("g", { "class": "pl-jar", "data-ov": "hu-keo" }, svg);
        el("path", { d: "M496 232 Q490 226 500 222 H580 Q590 226 584 232 V326 Q584 340 570 340 H510 Q496 340 496 326Z", fill: "--p-jar", stroke: "--p-jar-d", "stroke-width": 4 }, j);
        el("rect", { x: 486, y: 204, width: 108, height: 24, rx: 9, fill: "--c-coral", stroke: "--c-coral-d", "stroke-width": 3 }, j);
        el("rect", { x: 500, y: 210, width: 80, height: 5, rx: 2, fill: "--c-white", opacity: 0.45 }, j);
        el("rect", { x: 501, y: 242, width: 5, height: 76, rx: 2.5, fill: "--c-white", opacity: 0.7 }, j);
        /* kẹo bọc giấy: 2 cột × 4 hàng, từ đáy lên – các viên không chạm nhau */
        [[524, 324], [562, 324], [524, 302], [562, 302], [524, 280], [562, 280], [524, 258], [562, 258]].slice(0, NL).forEach(function (p, k) {
          var w = el("g", { transform: "translate(" + p[0] + " " + p[1] + ") rotate(" + (k % 2 ? 8 : -8) + ")" }, j);
          el("path", { d: "M-14 -6 L-8 0 L-14 6Z M14 -6 L8 0 L14 6Z", fill: CD[k % 4] }, w); el("circle", { r: 9, fill: C[k % 4], stroke: CD[k % 4], "stroke-width": 2 }, w);
          el("circle", { cx: -3, cy: -3, r: 2.5, fill: "--c-white", opacity: 0.8 }, w);
        });
      }
      /* túi kẹo */
      var bags = [], loc = [];
      for (var b = 0; b < NB; b++) (function (i) {
        var g = el("g", { "class": "pl-bag", "data-i": i }, svg), vb = el("g", { "data-ov": "tui-" + (i + 1) }, g);
        el("path", { d: "M-22 24 Q-28 -4 -10 -14 L-18 -28 Q0 -22 18 -28 L10 -14 Q28 -4 22 24 Q0 30 -22 24Z", fill: "--p-bag", stroke: "--p-bag-d", "stroke-width": 3, "stroke-linejoin": "round" }, vb);
        el("path", { d: "M-12 -14 Q0 -8 12 -14", stroke: "--c-yel", "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, vb); el("circle", { cx: 0, cy: -12, r: 4, fill: "--c-yel" }, vb);
        el("circle", { cx: -12, cy: 2, r: 3, fill: "--c-white", opacity: 0.5 }, vb); el("circle", { cx: 13, cy: 16, r: 3, fill: "--c-white", opacity: 0.5 }, vb);
        el("rect", { x: -46, y: -36, width: 92, height: 70, fill: "transparent", "class": "pl-hit" }, g);   // vùng chạm to (đt dọc: cảnh thu ~0,6 lần → ≈ 54×41 px)
        K.text(vb, 0, 15, size, { "font-size": 17, fill: "--c-white" });
        bags.push(g);
        K.drag(g, {
          start: function () { K.select(null); K.top(g); drag = i; },
          move: function (p) { cp[i] = [p.x, p.y]; put(i); },
          drop: function (p) { drag = -1; loc[i] = where(p); draw(); },
          tap: function () { if (K.sel === i) K.select(null); else K.select(i, g); }
        });
      })(b);
      function where(p) {
        if (p.y < 215) { var best = 0; ax.forEach(function (x, k) { if (Math.abs(p.x - x) < Math.abs(p.x - ax[best])) best = k; }); return best; }
        return -1;
      }
      K.onPlace(function (i, p) { loc[i] = where(p); draw(); });
      var drag = -1, cp = [], tg = [];
      function put(i) { bags[i].setAttribute("transform", "translate(" + cp[i][0].toFixed(1) + " " + cp[i][1].toFixed(1) + ")"); }
      /* chỗ đích của từng túi; túi trượt tới đó mượt (K.frame) */
      function draw(snap) {
        var cnt = ax.map(function () { return 0; }), h = 0;
        bags.forEach(function (g, i) {
          var a = loc[i];
          if (a < 0) { tg[i] = [52 + (h % 4) * 106, h < 4 ? 250 : 322]; h++; g.removeAttribute("data-ovok"); }   // 2 hàng × 4 túi, cách xa → dễ chạm
          else { var k = cnt[a]++; tg[i] = [ax[a] + ((k % 2) - 0.5) * 46, 140 - Math.floor(k / 2) * 22]; g.setAttribute("data-ovok", "dia-" + a); }   // túi trên đĩa: chồng có chủ ý (cùng bạn, cùng đĩa)
          if (snap || !cp[i] || K.reduced) { cp[i] = tg[i].slice(); put(i); }
        });
      }
      K.frame(function (dt) {
        var f = Math.min(1, 0.22 * dt / 16);
        bags.forEach(function (g, i) {
          if (i === drag || !cp[i] || !tg[i]) return;
          var dx = tg[i][0] - cp[i][0], dy = tg[i][1] - cp[i][1]; if (!dx && !dy) return;
          if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) cp[i] = tg[i].slice(); else { cp[i][0] += dx * f; cp[i][1] += dy * f; }
          put(i);
        });
      });
      var first = true;
      return {
        reset: function () { for (var i = 0; i < NB; i++) loc[i] = -1; drag = -1; K.select(null); draw(first); first = false; },
        state: function () { return { loc: loc.slice(), pos: cp.map(function (c) { return [Math.round(c[0]), Math.round(c[1])]; }), ax: ax.slice() }; }
      };
    }
  });
})();
