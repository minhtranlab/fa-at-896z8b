/* 🎨 #172 B · kind "l5_truc_cd" – CHUYỂN ĐỘNG TRÊN TRỤC QUÃNG ĐƯỜNG (khuôn K52, "Claude đề xuất", bản thô).
   JSON: type number / time (ô đáp số do lõi vẽ) + play {kind:"l5_truc_cd", dai, buoc, gioMax, xe:[{tu, v, mau, loai?}], nhan:[[km, "chữ"]]}   (#187: loai "dap" = xe đạp)
     v > 0 chạy sang phải, v < 0 chạy sang trái (ngược chiều). Bước giờ: 1 giờ; nếu mọi xe đến nơi không tròn giờ thì 10 phút.
   Cảnh: trục có vạch km (số theo buoc), xe ở vị trí đầu. Nút "▶" cho xe chạy thêm một bước (có mũi tên nhảy), "◀" lùi một bước; đồng hồ ghi
   "Đã đi: … giờ … phút". Xe dừng ở đầu trục; hai xe chạm nhau thì cùng dừng. Không lưu, không chấm. ↻: về lúc xuất phát.
   #178 (RA-DOC-LAP-177 dòng 3, Brain chốt 178-1): trong lúc làm bài KHÔNG có nút ◀ ▶ và KHÔNG hiện "Đã đi" (bấm cho xe chạy là đọc ra đáp số) –
   chỉ trục tĩnh + xe ở chỗ xuất phát. Nút và đồng hồ hiện SAU KHI nộp / kiểm tra: api.played() (sau Xong), màn xem lại bài đã nộp (body.s-review), nút "Kiểm tra" của trang duyệt (.dk-check),
   hoặc play.chay === true (để dành cho chế độ luyện tập).
   #195 (Minh duyệt 27/12 K52-L5-a "Lộ đáp án. Xe đi chưa mượt", K52-L5-c "animation không được lộ đáp án – chỉ minh hoạ tình huống"; luật L2):
   BỎ nút ◀ ▶ + "Đã đi" sau Kiểm tra / nộp / xem lại (bấm là đọc ra đáp số). Thay bằng hình động MINH HOẠ: xe chạy MƯỢT, lặp lại, không gắn với giờ
   (không dừng ở mốc giờ, không vệt theo giờ, không đồng hồ): một xe → chạy từ chỗ xuất phát tới đầu trục (cuối trục luôn khác đáp số – #187);
   hai xe → mỗi xe chỉ chạy một đoạn ngắn (≤ 30 % khoảng cách) về phía nhau rồi lặp, không bao giờ gặp nhau (chỗ gặp = đáp số). Máy giảm chuyển động: xe đứng yên.
   play.chay === true vẫn mở chế độ bước (để dành luyện tập).
   #210 (Minh duyệt lại 29/12 20:15 K52-L5-b): HAI XE NGƯỢC CHIỀU (bài gặp nhau) – bỏ số km ở hai đầu trục (0 và 255), chỉ ghi "255 km" ở GIỮA đường (độ dài quãng đường);
   hình động: xe nhanh chạy nhanh hơn – mỗi xe đi quãng tỉ lệ với vận tốc của nó (cùng thời gian), tổng hai quãng ≤ 60 % đường nên hai xe không bao giờ gặp nhau (không lộ đáp số).
   Hai xe cùng chiều cũng chạy theo tỉ lệ vận tốc. Một xe: như cũ. */
(function () {
  "use strict";
  var CSS = ".play-l5-truc-cd .cd-ink{fill:var(--p-ink)} .play-l5-truc-cd .cd-line{stroke:var(--p-ink)}" +
    ".play-l5-truc-cd .cd-nut rect{fill:#fff;stroke:var(--p-ink);stroke-width:3} .play-l5-truc-cd .cd-nut text{fill:var(--p-ink);font-weight:900}" +
    ".play-l5-truc-cd .cd-nut{cursor:pointer} .play-l5-truc-cd .cd-dh{fill:var(--p-ink);font-weight:800}";
  Play.register("l5_truc_cd", {
    W: 600, H: 300,
    build: function (K) {
      K.style("l5_truc_cd", CSS);
      var P = K.play, L = +P.dai, x0 = 50, x1 = 550, k = (x1 - x0) / L, svg = K.svg, xe = P.xe || [];
      var tDen = xe.length === 2 ? Math.abs(xe[1].tu - xe[0].tu) / (Math.abs(xe[0].v) + Math.abs(xe[1].v)) * 60 : xe.length ? (xe[0].v > 0 ? L - xe[0].tu : xe[0].tu) / Math.abs(xe[0].v) * 60 : 60;
      var tronGio = Math.abs(tDen / 60 - Math.round(tDen / 60)) < 1e-9;
      var BUOC = tronGio ? 60 : 10, MAX = Math.round((+P.gioMax || 5) * 60);
      K.el("rect", { x: 0, y: 0, width: 600, height: 300, fill: "--p-paper", "data-bg": "1" }, svg);
      /* #180 (RA-HOC-SINH-179 #16): chữ trên trục to hơn (số 15 → 24, nhãn 16 → 22) – trước ~7 px trên trang duyệt iPad, ~8 px ở đt */
      var FS = 24, FN = 22;
      var g = K.el("g", {}, svg), m = '<line class="cd-line" x1="' + x0 + '" y1="170" x2="' + x1 + '" y2="170" stroke-width="5"/>';
      var GAP2 = xe.length === 2 && xe[0].v * xe[1].v < 0;   /* #210: bài gặp nhau – vạch hai đầu, không số; "L km" giữa đường */
      if (GAP2) { [x0, x1].forEach(function (xx) { m += '<line class="cd-line" x1="' + xx + '" y1="160" x2="' + xx + '" y2="180" stroke-width="3"/>'; });
        m += '<text class="cd-ink cd-dai" font-size="' + FS + '" font-weight="800" text-anchor="middle" x="' + ((x0 + x1) / 2) + '" y="206">' + String(P.dai).replace(/\B(?=(\d{3})+(?!\d))/g, function () { return String(P.dai).length > 4 ? " " : ""; }) + " km</text>"; }
      else for (var v = 0; v <= L + 1e-9; v += +P.buoc) m += '<line class="cd-line" x1="' + (x0 + v * k).toFixed(1) + '" y1="160" x2="' + (x0 + v * k).toFixed(1) + '" y2="180" stroke-width="3"/><text class="cd-ink" font-size="' + FS + '" font-weight="800" text-anchor="middle" x="' + (x0 + v * k).toFixed(1) + '" y="206">' + v + "</text>";
      (P.nhan || []).forEach(function (n) { var nw = String(n[1]).length * FN * 0.27 + 4, nx = Math.max(nw, Math.min(600 - nw, x0 + n[0] * k));   /* #187 (duyệt 26/12 K52-L5-c): nhãn dài ("7 giờ 55 phút") ở đầu trục bị cắt chữ đầu → dời vào trong khung */
        m += '<text class="cd-ink" font-size="' + FN + '" font-weight="800" text-anchor="middle" x="' + nx.toFixed(1) + '" y="236">' + n[1] + "</text>"; });
      g.innerHTML = m;
      var vet = K.el("g", {}, svg);
      var xs = xe.map(function (x) { var n = K.el("g", {}, svg);
        if (x.loai === "dap") { n.innerHTML = '<circle cx="-16" cy="-2" r="11" fill="none" stroke="#361D46" stroke-width="4"/><circle cx="16" cy="-2" r="11" fill="none" stroke="#361D46" stroke-width="4"/><path d="M-16 -2 L-4 -2 L8 -18 L-8 -18 Z M8 -18 L16 -2 M-8 -18 L-10 -24 M8 -18 L6 -26 L13 -26" fill="none" stroke="' + (x.mau || "#3B82C4") + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M-14 -24 H-6" stroke="#361D46" stroke-width="4" stroke-linecap="round"/>'; return n; }   /* #187 (duyệt 26/12 K52-L5-c): người đi xe đạp → vẽ xe đạp, không vẽ ô tô */
        /* #209 (Minh 29/12 tối K52-L5-b "ô tô và xe máy mà, sao lại vẽ 2 ô tô"): loai "may" = xe máy (quay đầu theo chiều chạy) */
        if (x.loai === "may") { n.innerHTML = '<g transform="' + (x.v < 0 ? 'scale(-1.3 1.3)' : 'scale(1.3)') + '"><circle cx="-18" cy="-2" r="10" fill="#361D46"/><circle cx="18" cy="-2" r="10" fill="#361D46"/><circle cx="-18" cy="-2" r="4" fill="#fff"/><circle cx="18" cy="-2" r="4" fill="#fff"/>' +
          '<path d="M-18 -2 L-5 -16 H10 L18 -2" fill="none" stroke="#361D46" stroke-width="3.5" stroke-linejoin="round"/><path d="M-16 -16 H8 Q15 -16 15 -23 H-9 Q-17 -23 -16 -16Z" fill="' + (x.mau || "#58B592") + '" stroke="#361D46" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M10 -16 L15 -31 H23" fill="none" stroke="#361D46" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="-24" r="3.5" fill="#FCB515" stroke="#361D46" stroke-width="2"/></g>'; return n; }
        n.innerHTML = '<rect x="-26" y="-20" width="52" height="22" rx="6" fill="' + (x.mau || "#FCB515") + '" stroke="#361D46" stroke-width="3"/><circle cx="-14" cy="5" r="7" fill="#361D46"/><circle cx="14" cy="5" r="7" fill="#361D46"/>'; return n; });
      var dh = K.el("text", { "class": "cd-dh", x: 300, y: 64, "font-size": 22, "text-anchor": "middle" }, svg);
      function nut(x, chu, fn) { var b = K.el("g", { "class": "cd-nut", transform: "translate(" + x + " 262)" }, svg); b.innerHTML = '<rect x="-34" y="-22" width="68" height="44" rx="12"/><text font-size="22" text-anchor="middle" y="8">' + chu + "</text>"; K.drag(b, { tap: fn }); return b; }
      var t = 0;
      function viTri(t) {   // phút → km của từng xe (dừng ở đầu trục; hai xe ngược chiều gặp nhau thì dừng)
        var p = xe.map(function (x) { return Math.max(0, Math.min(L, x.tu + x.v * t / 60)); });
        if (xe.length === 2 && xe[0].v * xe[1].v < 0) { var gap = Math.abs(xe[1].tu - xe[0].tu) / (Math.abs(xe[0].v) + Math.abs(xe[1].v)) * 60; if (t >= gap) p = xe.map(function (x) { return x.tu + x.v * gap / 60; }); }
        return p;
      }
      function ve() {
        var p = viTri(t), vt = "";
        xs.forEach(function (n, i) { n.setAttribute("transform", "translate(" + (x0 + p[i] * k).toFixed(1) + " " + (150 - i * 30) + ")"); });
        for (var s = BUOC; s <= t; s += BUOC) { var a = viTri(s - BUOC), b = viTri(s); xe.forEach(function (x, i) { var xa = x0 + a[i] * k, xb = x0 + b[i] * k; if (Math.abs(xb - xa) > 1) vt += '<path d="M' + xa.toFixed(1) + " " + (128 - i * 30) + "Q" + ((xa + xb) / 2).toFixed(1) + " " + (100 - i * 30) + " " + xb.toFixed(1) + " " + (128 - i * 30) + '" fill="none" stroke="' + (x.mau || "#FCB515") + '" stroke-width="3" stroke-dasharray="6 5"/>'; }); }
        vet.innerHTML = vt;
        dh.textContent = "Đã đi: " + Math.floor(t / 60) + " giờ" + (t % 60 ? " " + (t % 60) + " phút" : "");
      }
      var mo = false, n1 = nut(230, "◀", function () { if (mo && t > 0) { t -= BUOC; ve(); } }), n2 = nut(370, "▶", function () { if (mo && t < MAX) { t += BUOC; ve(); } });
      function an(x) { [n1, n2, dh].forEach(function (n) { if (x) { n.setAttribute("display", "none"); n.setAttribute("aria-hidden", "true"); } else { n.removeAttribute("display"); n.removeAttribute("aria-hidden"); } }); }
      function bat() { if (mo) return; mo = true; an(false); ve(); }   // sau khi nộp / kiểm tra mới cho xe chạy
      an(true);
      /* #195: hình động minh hoạ (không lộ đáp số) – xem chú thích đầu tệp */
      var dich = xe.map(function (x) {
        var vt = Math.abs(xe[0].v) + (xe[1] ? Math.abs(xe[1].v) : 0), vmax = Math.max.apply(null, xe.map(function (y) { return Math.abs(y.v); }));
        if (xe.length === 2 && xe[0].v * xe[1].v < 0) { var gap = Math.abs(xe[1].tu - xe[0].tu); return x.tu + (x.v > 0 ? 1 : -1) * gap * 0.6 * Math.abs(x.v) / vt; }   // #210: quãng tỉ lệ vận tốc, tổng 60 %
        if (xe.length === 2) return Math.max(0, Math.min(L, x.tu + (x.v > 0 ? 1 : -1) * L * 0.25 * Math.abs(x.v) / vmax));   // cùng chiều: #210 tỉ lệ vận tốc
        return x.v > 0 ? L : 0;
      }), tm = 0, CHU = 5200, NGHI = 900;
      function veMH(dt) {
        if (mo) return;
        tm = (tm + dt) % (CHU + NGHI); var f = Math.min(1, tm / CHU), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        xs.forEach(function (n, i) { var km = xe[i].tu + (dich[i] - xe[i].tu) * e; n.setAttribute("transform", "translate(" + (x0 + km * k).toFixed(1) + " " + (150 - i * 30) + ")"); n.style.opacity = tm > CHU ? Math.max(0, 1 - (tm - CHU) / NGHI * 1.6).toFixed(2) : "1"; });
      }
      if (!K.reduced && !P.chay) K.frame(veMH);
      if (P.chay === true) bat();
      return { reset: function () { t = 0; tm = 0; if (mo) ve(); else veMH(0); }, gio: function () { return t; }, mo: function () { return mo; }, bat: bat };
    }
  });
})();
