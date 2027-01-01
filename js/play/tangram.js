/* 💻 #219 (D119, D120) · kind "tangram" – GHÉP TANGRAM (khuôn K27B). Ý cơ chế Matific CC20; hình bóng truyền thống, toạ độ tự vẽ.
   play: {kind:"tangram", hinh, ten, cho:[{t:"LT", p:[[x,y]…]}…] (các chỗ trong hình bóng – đơn vị: hình vuông tangram cạnh 4),
          ke:[chỉ số chỗ có kẻ đường chia], manh:[{t, k: xoay k·45°, f: lật}…] (mảnh cho con)}   loại câu choice: "kin" = đã phủ kín hình.
   · Bên trái: hình bóng (màu tím sẫm; Mức 1 kẻ đủ đường chia, Mức 2 kẻ một phần, Mức 3–4 chỉ bóng). Bên phải: khay mảnh (thu nhỏ).
   · KÉO mảnh vào hình bóng: thả gần đúng chỗ (đúng chiều) → mảnh tự HÍT vào. Mảnh không vừa → nằm lại chỗ thả; thả về khay → về khay.
     Mảnh đã đặt kéo ra được (L3). Chạm mảnh = chọn (viền vàng); chạm 2 lần nhanh hoặc nút ⟳ = xoay 45°; nút ⇋ = lật (chỉ hình bình hành).
   · Hít vào khi mảnh nằm TRỌN trong hình bóng, không chồng mảnh khác (nhận cả cách ghép khác bản vẽ, miễn kín hình).
     Phủ kín → hình sáng viền (không chữ, không số). ↻ = mọi mảnh về khay như lúc đầu.
   · Bản in (__in): hình bóng kẻ ĐỦ đường chia + mảnh ở khay đánh số 1, 2, 3… → con tô màu / ghi số mảnh vào hình. */
(function () {
  "use strict";
  var W = 700, H = 500;
  var MANH = { LT: [[0, 0], [4, 0], [2, 2]], MT: [[0, 0], [2, 0], [0, 2]], ST: [[0, 0], [2, 0], [1, 1]], SQ: [[1, 0], [2, 1], [1, 2], [0, 1]], PA: [[1, 0], [1, 2], [0, 3], [0, 1]] };
  var DT = { LT: 4, MT: 2, ST: 1, SQ: 2, PA: 2 };
  var MAU = [["#E86A5C", "#A8392D"], ["#F2994A", "#B8621A"], ["#F2C94C", "#B08A12"], ["#56B4E9", "#1F7AB0"], ["#6FCF97", "#2E8B57"], ["#BB6BD9", "#7B3A99"], ["#4FC1C1", "#1E8585"]];
  function hinh(t, k, f) {   // đỉnh tương đối trọng tâm (đơn vị), xoay k·45°, lật f
    var p = MANH[t], n = p.length, cx = 0, cy = 0; p.forEach(function (a) { cx += a[0] / n; cy += a[1] / n; });
    var A = k * Math.PI / 4, co = Math.cos(A), si = Math.sin(A);
    return p.map(function (a) { var x = a[0] - cx, y = a[1] - cy; if (f) x = -x; return [x * co - y * si, x * si + y * co]; });
  }
  function tam(p) { var x = 0, y = 0; p.forEach(function (a) { x += a[0] / p.length; y += a[1] / p.length; }); return [x, y]; }
  function trong(x, y, p) { var o = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; }
  function mau(p) {   // điểm mẫu bên trong đa giác
    var c = tam(p), o = [c];
    p.forEach(function (v, i) { var w = p[(i + 1) % p.length], m = [(v[0] + w[0]) / 2, (v[1] + w[1]) / 2];
      [0.82, 0.45].forEach(function (s) { o.push([c[0] + (v[0] - c[0]) * s, c[1] + (v[1] - c[1]) * s]); });
      o.push([c[0] + (m[0] - c[0]) * 0.85, c[1] + (m[1] - c[1]) * 0.85]); });
    return o;
  }
  function huong(t, pts) {   // chỗ trong hình → {k, f}
    var c = tam(pts), rel = pts.map(function (a) { return [a[0] - c[0], a[1] - c[1]]; });
    for (var f = 0; f < 2; f++) for (var k = 0; k < 8; k++) { var h = hinh(t, k, f); if (h.every(function (u) { return rel.some(function (v) { return Math.abs(u[0] - v[0]) < 0.02 && Math.abs(u[1] - v[1]) < 0.02; }); })) return { k: k, f: f }; }
    return { k: 0, f: 0 };
  }
  Play.register("tangram", {
    W: W, H: H, answer: true,
    build: function (K) {
      var svg = K.svg, el = K.el, P = K.play || {}, IN = !!P.__in, CHO = P.cho || [], KE = P.ke || [], MS = P.manh || [];
      if (!CHO.length || !MS.length) throw new Error("tangram: thiếu hình / mảnh");
      var xs = [], ys = []; CHO.forEach(function (c) { c.p.forEach(function (a) { xs.push(a[0]); ys.push(a[1]); }); });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var S = Math.min(62, 390 / (x1 - x0), 430 / (y1 - y0)), ox = 24 + (400 - (x1 - x0) * S) / 2 - x0 * S, oy = 22 + (450 - (y1 - y0) * S) / 2 - y0 * S;
      var TONG = CHO.reduce(function (s, c) { return s + DT[c.t]; }, 0), V = [];
      CHO.forEach(function (c) { c.p.forEach(function (a) { if (!V.some(function (v) { return Math.abs(v[0] - a[0]) < 1e-3 && Math.abs(v[1] - a[1]) < 1e-3; })) V.push(a); }); });
      svg.setAttribute("data-tg", JSON.stringify({ S: +S.toFixed(4), ox: +ox.toFixed(3), oy: +oy.toFixed(3) }));   /* bộ kiểm tương tác đọc toạ độ hình */
      function px(a) { return [ox + a[0] * S, oy + a[1] * S]; }
      function pts(p) { return p.map(function (a) { var q = px(a); return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "); }
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": 1 }, svg);
      /* hình bóng: mỗi chỗ tô cùng màu, viền cùng màu (che đường nối) */
      var bong = el("g", {}, svg);
      CHO.forEach(function (c) { el("polygon", { points: pts(c.p), fill: IN ? "#F1EEFA" : "#4B4470", stroke: "#4B4470", "stroke-width": 1.6, "stroke-linejoin": "round" }, bong); });   /* giấy: nền nhạt để con tô màu / ghi số */
      var vien = el("g", { opacity: 0 }, svg);
      CHO.forEach(function (c) { el("polygon", { points: pts(c.p), fill: "none", stroke: "#FFD23F", "stroke-width": 7, "stroke-linejoin": "round" }, vien); });
      (IN ? CHO.map(function (_, i) { return i; }) : KE).forEach(function (i) { var c = CHO[i]; if (c) el("polygon", { points: pts(c.p), fill: "none", stroke: IN ? "#4B4470" : "#C9C1EE", "stroke-width": IN ? 2.6 : 2, "stroke-dasharray": IN ? "" : "6 5", "stroke-linejoin": "round" }, svg); });
      /* khay */
      el("rect", { x: 452, y: 14, width: 238, height: 428, rx: 18, fill: "#F3F0FA", stroke: "#DCD6F0", "stroke-width": 3, "data-bg": 1 }, svg);
      var n = MS.length, cot = n > 4 ? 2 : 1, hangN = Math.ceil(n / cot), cw = 238 / cot, ch = 428 / hangN;
      var TS = Math.min(1, (Math.min(cw, ch) - 16) / (S * 4.1));
      var lop = el("g", {}, svg), ds = MS.map(function (m, i) {
        var hx = 452 + cw * (i % cot) + cw / 2, hy = 14 + ch * Math.floor(i / cot) + ch / 2;
        var g = el("g", { "data-ov": "manh-" + i, "class": "tg-manh" }, lop), gi = el("g", {}, g);
        var vung = IN ? null : el("circle", { cx: 0, cy: 0, r: 0, fill: "transparent", "class": "pl-hit" }, gi);   /* vùng chạm: mảnh nhỏ trong khay (điện thoại) vẫn dễ chạm */
        var poly = el("polygon", { fill: MAU[i % MAU.length][0], stroke: MAU[i % MAU.length][1], "stroke-width": 2.5, "stroke-linejoin": "round" }, gi);
        var o = { vung: vung, i: i, t: m.t, k0: +m.k || 0, f0: +m.f || 0, k: +m.k || 0, f: +m.f || 0, g: g, gi: gi, poly: poly, home: { x: hx, y: hy }, x: hx, y: hy, sc: TS, noi: "khay", keo: false };
        if (IN) K.text(g, 0, 8, String(i + 1), { "font-size": 22, "font-weight": 800, fill: "#fff", stroke: "#361D46", "stroke-width": 3, "paint-order": "stroke" });
        ve(o);
        if (!IN) K.drag(g, {
          start: function () { if (o.noi === "dat") o.noi = "tudo"; o.keo = true; o.sc = 1; K.top(g); ve(o); chon(o); },
          move: function (p) { o.x = p.x; o.y = p.y; ve(o); },
          drop: function (p) { o.keo = false; o.x = p.x; o.y = p.y; tha(o); },
          tap: function () { var t = Date.now(); if (daChon === o && t - (o.lanCham || 0) < 420) xoay(o); else chon(o); o.lanCham = t; }
        });
        return o;
      });
      function ve(o) {
        var h = hinh(o.t, o.k, o.f), s = S * o.sc;
        o.poly.setAttribute("points", h.map(function (a) { return (a[0] * s).toFixed(1) + "," + (a[1] * s).toFixed(1); }).join(" "));
        o.g.setAttribute("transform", "translate(" + o.x.toFixed(1) + " " + o.y.toFixed(1) + ")");
        if (o.vung) o.vung.setAttribute("r", o.noi === "khay" && !o.keo ? 40 : 0);
      }
      var daChon = null;
      function chon(o) { if (daChon && daChon !== o) daChon.poly.setAttribute("stroke-width", 2.5), daChon.poly.setAttribute("stroke", MAU[daChon.i % MAU.length][1]); daChon = o; if (o) { o.poly.setAttribute("stroke", "#FCB515"); o.poly.setAttribute("stroke-width", 5); } nutLat(); }
      /* đa giác của mảnh (đơn vị hình) khi trọng tâm ở (x, y) px */
      function daGiac(o, cx, cy) { var u = [(cx - ox) / S, (cy - oy) / S]; return hinh(o.t, o.k, o.f).map(function (a) { return [u[0] + a[0], u[1] + a[1]]; }); }
      function hop(o, p) {
        var ok = mau(p).every(function (m) { return CHO.some(function (c) { return trong(m[0], m[1], c.p); }); });
        if (!ok) return false;
        return ds.every(function (b) { if (b === o || b.noi !== "dat") return true; var q = daGiac(b, b.x, b.y);
          return !mau(p).some(function (m) { return trong(m[0], m[1], q); }) && !mau(q).some(function (m) { return trong(m[0], m[1], p); }); });
      }
      /* hít: dời mảnh để một đỉnh trùng một đỉnh của hình bóng (gần nhất, ≤ 0,9 đơn vị), mảnh phải nằm trọn và không chồng */
      function hit(o) {
        var p = daGiac(o, o.x, o.y), tot = null, d0 = 0.9;
        p.forEach(function (v) { V.forEach(function (w) { var dx = w[0] - v[0], dy = w[1] - v[1], d = Math.hypot(dx, dy); if (d < d0 + 1e-9) { var q = p.map(function (a) { return [a[0] + dx, a[1] + dy]; }); if (hop(o, q)) { d0 = d; tot = [dx, dy]; } } }); });
        if (!tot) return false;
        o.x += tot[0] * S; o.y += tot[1] * S; o.noi = "dat"; o.sc = 1; ve(o); return true;
      }
      function trenKhay(o) { return o.x > 452 && o.y < 442; }
      function tha(o) {
        if (trenKhay(o)) { o.noi = "khay"; o.x = o.home.x; o.y = o.home.y; o.sc = TS; ve(o); }
        else if (!hit(o)) { o.noi = "tudo"; o.sc = 1; o.x = Math.max(20, Math.min(440, o.x)); o.y = Math.max(20, Math.min(H - 20, o.y)); ve(o); }
        else if (K.pop) K.pop(o.gi);
        xong();
      }
      function xoay(o) { o.k = (o.k + 1) % 8; if (o.noi === "dat") o.noi = "tudo"; if (o.noi === "tudo") hit(o); ve(o); xong(); }
      function lat(o) { if (o.t !== "PA") return; o.f = 1 - o.f; if (o.noi === "dat") o.noi = "tudo"; if (o.noi === "tudo") hit(o); ve(o); xong(); }
      var kin = false;
      function xong() {
        var dt = ds.reduce(function (s, o) { return s + (o.noi === "dat" ? DT[o.t] : 0); }, 0), k2 = Math.abs(dt - TONG) < 0.01;
        if (k2 !== kin) { kin = k2; vien.setAttribute("opacity", kin ? 1 : 0); if (kin) svg.setAttribute("data-kin", "1"); else svg.removeAttribute("data-kin"); if (kin && !K.reduced) ds.forEach(function (o, i) { if (K.pop) setTimeout(function () { K.pop(o.gi); }, i * 60); }); }
        K.changed();
      }
      /* nút xoay / lật (dưới khay) */
      var nutX = null, nutL = null;
      function nut(x, ve2, ov, fn) {
        var g = el("g", { transform: "translate(" + x + " 472)", "data-ov": ov }, svg), gi = el("g", {}, g);
        el("rect", { x: -40, y: -24, width: 80, height: 48, rx: 14, fill: "#fff", stroke: "#9C95C6", "stroke-width": 3 }, gi);
        ve2(gi); el("rect", { x: -44, y: -26, width: 88, height: 52, fill: "transparent", "class": "pl-hit" }, gi);
        K.on(g, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); if (daChon) fn(daChon); });
        return { g: g, gi: gi };
      }
      function nutLat() { if (nutL) nutL.g.setAttribute("opacity", daChon && daChon.t === "PA" ? 1 : 0.35); if (nutX) nutX.g.setAttribute("opacity", daChon ? 1 : 0.35); }
      if (!IN) {
        nutX = nut(530, function (g) { el("path", { d: "M-12 4 A13 13 0 1 0 -4 -11", fill: "none", stroke: "#5B4A7A", "stroke-width": 4, "stroke-linecap": "round" }, g); el("path", { d: "M-9 -18 L-2 -11 L-11 -6Z", fill: "#5B4A7A" }, g); }, "nut-xoay", xoay);
        nutL = nut(620, function (g) { el("path", { d: "M-4 -14 L-18 10 L-4 10Z", fill: "#BB6BD9" }, g); el("path", { d: "M4 -14 L18 10 L4 10Z", fill: "none", stroke: "#BB6BD9", "stroke-width": 3 }, g); el("line", { x1: 0, y1: -18, x2: 0, y2: 16, stroke: "#5B4A7A", "stroke-width": 2.5, "stroke-dasharray": "4 3" }, g); }, "nut-lat", lat);
        nutLat();
      }
      function veKhay() { ds.forEach(function (o) { o.noi = "khay"; o.k = o.k0; o.f = o.f0; o.x = o.home.x; o.y = o.home.y; o.sc = TS; ve(o); }); }
      return {
        reset: function (initial) {
          chon(null); veKhay(); kin = false; vien.setAttribute("opacity", 0);
          if (initial) {
            if (K.saved === "kin") {   /* câu đã làm xong → dựng lại hình đã ghép kín (mảnh theo loại vào đúng chỗ bản vẽ) */
              var dung = {};
              CHO.forEach(function (c) { var o = ds.filter(function (m) { return m.t === c.t && !dung[m.i]; })[0]; if (!o) return; dung[o.i] = 1; var h = huong(c.t, c.p), cc = px(tam(c.p)); o.k = h.k; o.f = h.f; o.x = cc[0]; o.y = cc[1]; o.sc = 1; o.noi = "dat"; ve(o); });
              var dt = ds.reduce(function (s, o) { return s + (o.noi === "dat" ? DT[o.t] : 0); }, 0); kin = Math.abs(dt - TONG) < 0.01; vien.setAttribute("opacity", kin ? 1 : 0);
            }
            if (!IN && K.goiY) K.goiY(ds.map(function (o) { return o.gi; }));
          } else K.changed();
        },
        getValue: function () { return kin ? "kin" : ds.some(function (o) { return o.noi === "dat"; }) ? "chua" : ""; },
        isComplete: function () { return kin; },
        state: function () { return { kin: kin, manh: ds.map(function (o) { return { t: o.t, k: o.k, f: o.f, noi: o.noi, x: Math.round(o.x), y: Math.round(o.y) }; }), S: S, ox: ox, oy: oy }; }
      };
    }
  });
})();
