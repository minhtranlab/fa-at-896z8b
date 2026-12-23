/* 🎨 #172 B · kind "l5_quat" – BIỂU ĐỒ HÌNH QUẠT (khuôn K39 lớp 5, "Claude đề xuất", bản thô).
   JSON: type number (ô đáp số do lõi vẽ) + play {kind:"l5_quat", tieu:"…", phan:[{ten, pt, mau}]}   (pt: phần trăm, tổng 100)
   Cảnh: hình tròn chia quạt đúng tỉ lệ + chú giải "tên pt%". Chạm một quạt (hoặc dòng chú giải) → quạt đó nhô ra, dòng chú giải sáng;
   chạm lần nữa → về chỗ. Chỉ để đọc biểu đồ, không lưu, không chấm. ↻: mọi quạt về chỗ. */
(function () {
  "use strict";
  var CSS = ".play-l5-quat .q-ink{fill:var(--p-ink);font-weight:800} .play-l5-quat .q-lat{cursor:pointer;transition:transform .2s}" +
    ".play-l5-quat .q-dong{cursor:pointer} .play-l5-quat .q-dong.on rect.q-nen{fill:#FFF4D6;stroke:var(--p-ruler-d);stroke-width:3}";
  function vn(x) { return String(Math.round(x * 10) / 10).replace(".", ","); }
  Play.register("l5_quat", {
    W: 600, H: 340,
    build: function (K) {
      K.style("l5_quat", CSS);
      var P = K.play, ds = P.phan || [], svg = K.svg, cx = 170, cy = 185, r = 130, a0 = -90, RAD = Math.PI / 180;
      K.el("rect", { x: 0, y: 0, width: 600, height: 340, fill: "--p-paper", "data-bg": "1" }, svg);
      if (P.tieu) K.el("text", { "class": "q-ink", x: 300, y: 32, "font-size": 20, "text-anchor": "middle" }, svg).textContent = P.tieu;
      var on = {}, lat = [], dong = [];
      ds.forEach(function (d, i) {
        var a1 = a0 + 360 * d.pt / 100, mid = (a0 + a1) / 2, n = K.el("g", { "class": "q-lat" }, svg);
        var p0 = [cx + r * Math.cos(a0 * RAD), cy + r * Math.sin(a0 * RAD)], p1 = [cx + r * Math.cos(a1 * RAD), cy + r * Math.sin(a1 * RAD)];
        n.innerHTML = d.pt >= 100 ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + d.mau + '"/>' :
          '<path d="M' + cx + " " + cy + "L" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + "A" + r + " " + r + " 0 " + (d.pt > 50 ? 1 : 0) + " 1 " + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + 'Z" fill="' + d.mau + '" stroke="#fff" stroke-width="3"/>';
        lat.push({ n: n, dx: 16 * Math.cos(mid * RAD), dy: 16 * Math.sin(mid * RAD) });
        var y = 90 + i * 52, l = K.el("g", { "class": "q-dong" }, svg);
        l.innerHTML = '<rect class="q-nen" x="330" y="' + (y - 22) + '" width="250" height="42" rx="10" fill="transparent"/><rect x="342" y="' + (y - 11) + '" width="22" height="22" rx="4" fill="' + d.mau + '"/><text class="q-ink" font-size="19" x="374" y="' + (y + 7) + '">' + d.ten + " " + vn(d.pt) + "%</text>";
        dong.push(l);
        var bam = function () { on[i] = !on[i]; ve(); };
        K.drag(n, { tap: bam }); K.drag(l, { tap: bam });
        a0 = a1;
      });
      function ve() { lat.forEach(function (o, i) { o.n.setAttribute("transform", on[i] ? "translate(" + o.dx.toFixed(1) + " " + o.dy.toFixed(1) + ")" : ""); dong[i].classList.toggle("on", !!on[i]); }); }
      return { reset: function () { on = {}; ve(); }, dangChon: function () { return Object.keys(on).filter(function (k) { return on[k]; }).map(Number); } };
    }
  });
})();
