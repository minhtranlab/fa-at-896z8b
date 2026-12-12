/* 🎨 #43B · kind "ruler_measure" – câu 14 TRUNG ĐIỂM, ĐO BẰNG THƯỚC (DAC-TA "Câu 14"; mẫu mau-tro-choi.html Q14, Minh DUYỆT 14:28).
   play: {kind:"ruler_measure", cmUnit:40}   (loại câu tap, đáp án giữ nguyên)
   · bản 7 (#45B, Minh 15:39 + 15:47): 1 cm = 40 đơn vị (cmUnit khác 30–45 → vẫn 40, cỡ Minh đã duyệt); 4 hình a, b, c, d xếp dọc trong MỘT cảnh,
     đúng tỉ lệ, KHÔNG ghi "x cm", hình d KHÔNG có chữ "MA = MB"; chữ M ở hình d đặt NGAY TRÊN điểm M (không đè nét đứt, không ra ngoài ô).
     Số đo (cm, từ A): a: AB 8, M 3 · b: AB 8, M 4 · c: AB 4, M ở 8 (ngoài đoạn, nét đứt) · d: AB 8, M cao hơn giữa AB.
   · góc trên TRÁI để trống cho nút ↻ (các ô hình bắt đầu từ y 100); thước: số "10" và chữ "cm" không đè nhau.
   · chạm hình = chọn (viền vàng) – chính là bấm thẻ trả lời a/b/c/d (thành phần tap cũ, K.answerHost), hai chiều luôn khớp.
   · thước 0–10 cm (vạch mm) nằm dưới cùng, kéo tự do, KHÔNG hít, không lưu, không chấm; kéo thước không làm chọn.
     Chạm–chạm: chạm thước (sáng viền) → chạm chỗ muốn đặt (vạch 0 về chỗ chạm).
   · thẻ trả lời: chỉ còn chữ a b c d (hình đã ở trong cảnh – không vẽ hai lần). */
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function T(x, y, s, size, cls) { return '<text class="pl-txt ' + (cls || "rm-ink") + '" x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="800" text-anchor="middle">' + esc(s) + "</text>"; }
  function rulerMk(u, cm) {   // u = đơn vị SVG cho 1 mm
    var W = cm * 10 * u + 64, m = '<rect class="rm-ruler" x="0" y="0" width="' + W + '" height="50" rx="7"/>';
    for (var i = 0; i <= cm * 10; i++) {
      var L = i % 10 === 0 ? 24 : i % 5 === 0 ? 16 : 10;
      m += '<line class="rm-tick" x1="' + (20 + i * u) + '" y1="0" x2="' + (20 + i * u) + '" y2="' + L + '" stroke-width="' + (i % 10 === 0 ? 2.2 : 1.2) + '"/>';
      if (i % 10 === 0) m += T(20 + i * u, 42, String(i / 10), 15);
    }
    return m + T(W - 13, 42, "cm", 12, "rm-cm");
  }
  var CSS =
    ".play-ruler-measure .rm-ink{fill:var(--p-ink)} .play-ruler-measure .rm-dim{fill:var(--p-hint)} .play-ruler-measure .rm-blue{fill:color-mix(in srgb,var(--c-cyan) 50%,var(--c-line))}" +
    ".play-ruler-measure .rm-line{stroke:var(--p-ink)} .play-ruler-measure .rm-pt{fill:var(--p-ink)} .play-ruler-measure .rm-m{fill:var(--p-pencil)}" +
    ".play-ruler-measure .rm-card{fill:var(--c-white);stroke:var(--p-shelf);stroke-width:4}" +
    ".play-ruler-measure .rm-shape{cursor:pointer}" +
    ".play-ruler-measure .rm-shape.on .rm-card{stroke:var(--c-yel);stroke-width:7}" +
    ".play-ruler-measure .rm-ruler{fill:var(--p-ruler);stroke:var(--p-ruler-d);stroke-width:3;opacity:.94}" +
    ".play-ruler-measure .rm-tick{stroke:var(--p-ink)} .play-ruler-measure .rm-cm{fill:var(--p-ruler-t)}" +
    ".play-ruler-measure .rm-shape.pl-drag{cursor:pointer}" +
    /* thẻ trả lời: chỉ chữ a b c d */
    ".play-ruler-measure .play-ans .opt-pic{display:none}" +
    ".play-ruler-measure .play-ans .cards{display:grid;grid-template-columns:repeat(2,minmax(3.2em,auto));gap:.5em}" +
    ".play-ruler-measure .play-ans .card-opt{min-width:3.2em;min-height:2.6em;padding:.2em .6em}" +
    ".play-ruler-measure .play-ans .rm-letter{font-size:1.3em;font-weight:800}" +
    "@media (orientation:portrait) and (max-width:600px){.play-ruler-measure .play-ans .cards{grid-template-columns:repeat(4,minmax(2.8em,auto));justify-content:center}}";

  Play.register("ruler_measure", {
    W: 600, H: 620,
    build: function (K) {
      K.style("ruler_measure", CSS);
      var P = K.play, svg = K.svg, el = K.el, U = (+P.cmUnit >= 30 && +P.cmUnit <= 45) ? +P.cmUnit : 40, X = 130;
      var SH = [{ id: "a", A: 0, B: 8, M: 3 }, { id: "b", A: 0, B: 8, M: 4 }, { id: "c", A: 0, B: 4, M: 8, dash: true }, { id: "d", A: 0, B: 8, M: 4, up: true }];
      var ids = ((K.q.choices || []).map(function (c) { return c.id; }));
      if (ids.join() !== "a,b,c,d") throw new Error("câu 14 cần 4 hình a b c d");
      el("rect", { x: 0, y: 0, width: 600, height: 620, fill: "--p-paper", "data-bg": "1" }, svg);
      var host = K.answerHost, btn = {};
      if (host) Array.prototype.forEach.call(host.querySelectorAll(".card-opt"), function (b) {
        var id = b.getAttribute("data-id"); btn[id] = b;
        if (!b.querySelector(".rm-letter")) { var s = document.createElement("span"); s.className = "rm-letter"; s.textContent = id; b.appendChild(s); }
        b.setAttribute("aria-label", "Hình " + id);
      });
      var shapes = {};
      SH.forEach(function (h, i) {
        var y0 = 100 + i * 112, y = y0 + 64, xa = X + h.A * U, xb = X + h.B * U, xm = X + h.M * U, ym = h.up ? y - 30 : y;
        var m = '<rect data-ov="o-' + h.id + '" class="rm-card" x="60" y="' + y0 + '" width="480" height="102" rx="16"/>' + T(84, y0 + 28, h.id, 16, "rm-dim");
        m += '<line class="rm-line" x1="' + xa + '" y1="' + y + '" x2="' + xb + '" y2="' + y + '" stroke-width="4" stroke-linecap="round"/>';
        if (h.dash) m += '<line class="rm-line" x1="' + xb + '" y1="' + y + '" x2="' + xm + '" y2="' + y + '" stroke-width="2.5" stroke-dasharray="7 6"/>';
        if (h.up) m += '<path class="rm-line" fill="none" stroke-width="2.5" stroke-dasharray="7 6" d="M' + xa + " " + y + " L" + xm + " " + ym + " L" + xb + " " + y + '"/>';
        [["A", xa, y], ["B", xb, y], ["M", xm, ym]].forEach(function (a) {
          var above = a[0] === "M" && h.up;   // hình d: chữ M ngay trên điểm M (nét đứt đi xuống từ M → chữ không đè nét)
          m += '<circle class="' + (a[0] === "M" ? "rm-m" : "rm-pt") + '" cx="' + a[1] + '" cy="' + a[2] + '" r="6"/>' + T(a[1], above ? a[2] - 12 : a[2] + 26, a[0], 18);
        });
        var g = el("g", { "class": "rm-shape", "data-id": h.id }, svg); g.innerHTML = m; shapes[h.id] = g;
        K.drag(g, { tap: function (p) {
          if (K.sel === "ruler") { K.select(null); put(p); return; }   // đang cầm thước (chạm–chạm) → đặt thước, không chọn hình
          if (btn[h.id]) btn[h.id].click(); paint();
        } });
      });
      var r = el("g", { "class": "rm-rulerg" }, svg); r.innerHTML = rulerMk(U / 10, 10); r.setAttribute("data-ov", "thuoc");
      var HOME = { x: 70, y: 556 }, rp = { x: HOME.x, y: HOME.y }, g0 = null;
      function place() { r.setAttribute("transform", "translate(" + rp.x.toFixed(1) + " " + rp.y.toFixed(1) + ")"); }
      function clamp() { rp.x = Math.max(-400, Math.min(540, rp.x)); rp.y = Math.max(-20, Math.min(580, rp.y)); }
      function put(p) { rp = { x: p.x - 20, y: p.y - 12 }; clamp(); place(); }
      K.drag(r, {
        start: function (p0) { K.select(null); g0 = { x: rp.x, y: rp.y, px: p0.x, py: p0.y }; },
        move: function (p) { rp = { x: g0.x + p.x - g0.px, y: g0.y + p.y - g0.py }; clamp(); place(); },
        tap: function () { if (K.sel === "ruler") K.select(null); else K.select("ruler", r); }
      });
      K.onPlace(function (id, p) { if (id === "ruler") put(p); });
      function paint() {
        for (var k in shapes) shapes[k].classList.toggle("on", !!(btn[k] && btn[k].getAttribute("aria-pressed") === "true"));
      }
      if (host) K.on(host, "click", function () { setTimeout(paint, 0); });
      return {
        reset: function () { rp = { x: HOME.x, y: HOME.y }; place(); paint(); },   // ↻: thước về chỗ cũ; KHÔNG bỏ chọn (chọn hình = câu trả lời)
        ruler: function () { return { x: rp.x, y: rp.y }; }
      };
    }
  });
})();
