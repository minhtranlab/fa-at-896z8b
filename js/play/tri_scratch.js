/* 🎨 #45B · kind "tri_scratch" – câu 18 ĐẾM TAM GIÁC, chạm 3 điểm để tô nháp (DAC-TA "Câu 18"; mẫu mau-tro-choi.html Q18 bản 7, Minh OK 14:49).
   play: {kind:"tri_scratch"}   (loại câu number, đáp án giữ nguyên)
   · hình đọc từ `figure` cũ của 📝: điểm = circle.pt[data-name], đoạn = line.seg[data-ends], nền = polygon đầu tiên (hình chữ nhật ABCD có E, H, ED, EC, EH).
   · chạm 3 điểm BẤT KỲ → tô mờ hình đó (mỗi hình một màu). Tô MỌI bộ 3 điểm, kể cả bộ không phải tam giác trong hình:
     KHÔNG kiểm, KHÔNG đếm, không báo đúng/sai – chỉ là nháp, không lộ đáp án. Chạm lại điểm đang chọn = bỏ chọn. ↻ xoá hết. Không lưu, không chấm.
   · không chữ nào ngoài tên điểm; góc trên TRÁI để trống cho nút ↻; chữ không đè nét (máy kiểm). Vùng chạm mỗi điểm ≥ 44 px.
   🎨 #58B (lớp 1, DAC-TA-L1): play.names === false → KHÔNG vẽ tên điểm, hình to hơn (không cần chừa chỗ chữ); đoạn đọc cả dạng data-ends="A|M1"
   (tên điểm nhiều chữ); điểm loé vàng 3 lần khi mở câu; hình tô hiện dần; sau Xong (api.played) nét loé vàng. Lớp 3 (names không ghi) giữ y như cũ. */
(function () {
  "use strict";
  var DEF = { pts: { A: [40, 30], E: [220, 30], B: [400, 30], C: [400, 220], H: [220, 220], D: [40, 220] }, segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["E", "D"], ["E", "C"], ["E", "H"]] };
  var FILL = ["--c-coral", "--c-cyan", "--c-green", "--p-bag", "--c-yel"];
  var CSS =
    ".play-tri-scratch .ts-bg{fill:var(--p-ruler)} .play-tri-scratch .ts-seg{stroke:var(--p-ink)}" +
    ".play-tri-scratch .ts-dot{fill:var(--p-pencil);transition:r .15s}" +
    ".play-tri-scratch .ts-pt.on .ts-dot{fill:var(--c-yel);stroke:var(--c-white);stroke-width:3}" +
    ".play-tri-scratch .ts-pt{cursor:pointer}" +
    ".play-tri-scratch .ts-fill{fill-opacity:.35;pointer-events:none}" +
    ".play-tri-scratch .ts-fin{animation:ts-fin .4s ease-out}@keyframes ts-fin{from{fill-opacity:0}}" +
    ".play-tri-scratch .ts-seg{transition:stroke .3s} .play-tri-scratch .ts-seg.ts-flash{stroke:var(--c-yel)}" +
    "@keyframes l1b-glow{50%{filter:drop-shadow(0 0 7px #FCB515) drop-shadow(0 0 3px #FCB515)}}" +
    ".play-tri-scratch .l1b-cue{animation:l1b-glow 1.2s ease-in-out 3}" +
    "@media (prefers-reduced-motion:reduce){.play-tri-scratch .ts-fin,.play-tri-scratch .l1b-cue{animation:none}}";
  /* đọc hình cũ */
  function readFigure(q) {
    var svg = q.figure && q.figure.svg; if (!svg) return DEF;
    var d = new DOMParser().parseFromString(svg, "image/svg+xml"), pts = {}, segs = [];
    Array.prototype.forEach.call(d.querySelectorAll("circle.pt"), function (c) {
      var n = c.getAttribute("data-name"); if (n) pts[n] = [+c.getAttribute("cx"), +c.getAttribute("cy")];
    });
    Array.prototype.forEach.call(d.querySelectorAll("line.seg"), function (l) {   // "AB" hoặc "A|M1"
      var e = l.getAttribute("data-ends") || "", ab = e.indexOf("|") >= 0 ? e.split("|") : e.length === 2 ? [e[0], e[1]] : null;
      if (ab && ab.length === 2 && ab[0] && ab[1]) segs.push(ab);
    });
    var poly = d.querySelector("polygon"), bg = poly ? poly.getAttribute("points") : null;
    if (Object.keys(pts).length < 3 || !segs.length || segs.some(function (s) { return !pts[s[0]] || !pts[s[1]]; })) return DEF;
    return { pts: pts, segs: segs, bg: bg };
  }

  Play.register("tri_scratch", {
    W: 580, H: 310,
    build: function (K) {
      K.style("tri_scratch", CSS);
      var F = readFigure(K.q), svg = K.svg, el = K.el, names = Object.keys(F.pts), L1 = K.play.names === false;
      /* đặt hình vào giữa cảnh, chừa góc trên trái cho ↻ */
      var xs = names.map(function (n) { return F.pts[n][0]; }), ys = names.map(function (n) { return F.pts[n][1]; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var s = L1 ? Math.min(1.3, 400 / Math.max(1, x1 - x0), 250 / Math.max(1, y1 - y0)) : Math.min(1, 360 / Math.max(1, x1 - x0), 190 / Math.max(1, y1 - y0));
      var ox = 330 - (x0 + x1) / 2 * s, oy = (L1 ? 158 : 165) - (y0 + y1) / 2 * s, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      var P = {}; names.forEach(function (n) { P[n] = [ox + F.pts[n][0] * s, oy + F.pts[n][1] * s]; });
      el("rect", { x: 0, y: 0, width: 580, height: 310, fill: "--p-paper", "data-bg": "1" }, svg);
      var bgPts = F.bg ? F.bg.trim().split(/[\s,]+/).map(Number) : null;
      if (bgPts && bgPts.length >= 6) {
        var pp = []; for (var i = 0; i + 1 < bgPts.length; i += 2) pp.push((ox + bgPts[i] * s).toFixed(1) + "," + (oy + bgPts[i + 1] * s).toFixed(1));
        el("polygon", { "class": "ts-bg", points: pp.join(" "), "data-bg": "1" }, svg);
      }
      var fills = el("g", { "data-ovok": "to-nhap" }, svg);
      var segEls = F.segs.map(function (e) {
        var a = P[e[0]], b = P[e[1]];
        return el("line", { "class": "ts-seg", x1: a[0], y1: a[1], x2: b[0], y2: b[1], "stroke-width": L1 ? 6 : 5, "stroke-linecap": "round" }, svg);
      });
      var dots = {}, sel = [], tri = [], fresh = false, first = true;
      names.forEach(function (n) {
        var x = P[n][0], y = P[n][1], ox0 = F.pts[n][0], oy0 = F.pts[n][1];
        var g = el("g", { "class": "ts-pt", "data-name": n }, svg);
        el("circle", { "class": "pl-hit", cx: x, cy: y, r: 36, fill: "transparent" }, g);
        dots[n] = el("circle", { "class": "ts-dot", cx: x, cy: y, r: L1 ? 9 : 7 }, g);
        /* tên điểm ra phía ngoài hình: trái/phải theo vị trí, trên/dưới theo vị trí */
        var dx = ox0 < cx - 50 ? -24 : ox0 > cx + 50 ? 24 : 0, dy = oy0 < cy ? -14 : 34;
        if (!L1) K.text(g, x + dx, y + dy, n, { "font-size": 22 });
        K.drag(g, { tap: function () {
          var k = sel.indexOf(n);
          if (k >= 0) sel.splice(k, 1); else sel.push(n);
          if (sel.length === 3) { tri.push(sel.slice()); sel = []; fresh = true; }
          draw();
        } });
      });
      function draw() {
        fills.innerHTML = "";
        tri.forEach(function (t, i) {
          el("polygon", { "class": "ts-fill" + (L1 && fresh && i === tri.length - 1 ? " ts-fin" : ""), points: t.map(function (n) { return P[n].join(","); }).join(" "), fill: FILL[i % FILL.length] }, fills);
        });
        fresh = false;
        names.forEach(function (n) { var on = sel.indexOf(n) >= 0; dots[n].setAttribute("r", on ? (L1 ? 16 : 13) : (L1 ? 9 : 7)); dots[n].parentNode.classList.toggle("on", on); });
      }
      return {
        reset: function () {
          sel = []; tri = []; draw();
          if (L1 && first && !K.reduced) {   // lớp 1: điểm chạm được loé vàng 3 lần khi mở câu (tắt khi chạm)
            var nodes = names.map(function (n) { return dots[n]; });
            if (K.cue) { try { K.cue(nodes); } catch (e) {} }
            else {
              nodes.forEach(function (d) { d.classList.add("l1b-cue"); });
              var off = function () { nodes.forEach(function (d) { d.classList.remove("l1b-cue"); }); svg.removeEventListener("pointerdown", off, true); };
              svg.addEventListener("pointerdown", off, true);
            }
          }
          first = false;
        },
        played: function () {   // sau Xong: nét tam giác loé vàng
          if (K.reduced) return;
          segEls.forEach(function (l) { l.classList.add("ts-flash"); });
          K.later(function () { segEls.forEach(function (l) { l.classList.remove("ts-flash"); }); }, 700);
        },
        state: function () { return { sel: sel.slice(), tri: tri.length }; }   // chỉ cho máy kiểm
      };
    }
  });
})();
