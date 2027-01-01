/* 💻 #219 (D119, D120) · kind "robot_lenh" – ROBOT DẪN ĐƯỜNG (khuôn K12E, kiểu lập trình). Ý cơ chế Matific CC21, hình tự vẽ.
   play: {kind:"robot_lenh", hang, cot, robot:[r,c], co:[r,c], da:[[r,c]…], sao:[[r,c]…], o:L}   loại câu order: ["phai","len",…] (id thẻ lệnh)
   · Lưới ô: robot ở ô xuất phát, lá cờ ở ô đích, tảng đá (không đi vào được), ngôi sao (phải nhặt hết).
   · Khay 4 thẻ lệnh ↑ ↓ ← → (bên phải): KÉO thẻ xuống hàng lệnh (L ô, dưới lưới) – chạm thẻ = thêm vào cuối hàng.
     Thẻ trong hàng: kéo sang chỗ khác = đổi thứ tự, kéo ra khỏi hàng = bỏ; chạm = bỏ (L3).
   · Nút PLAY ▶: robot đi từng bước theo lệnh (nhặt sao trên đường). Đi ra ngoài lưới / vào ô đá → robot khựng tại chỗ một nhịp rồi tự về ô xuất phát;
     hết lệnh mà chưa tới cờ (hoặc còn sao) → dừng một nhịp rồi về ô xuất phát. Tới cờ đủ sao → cờ sáng. Sửa lệnh → robot về chỗ cũ.
   · Câu trả lời = chuỗi lệnh trong hàng (chấm: chuỗi đưa robot tới đích – nhiều chuỗi đúng). Không chữ hướng dẫn (L1).
   · Bản in (__in): lưới + hàng ô trống để con viết mũi tên; khay lệnh, nút PLAY không in (data-ov "nut-…"). */
(function () {
  "use strict";
  var W = 640, H = 420;
  var LENH = { len: [-1, 0], xuong: [1, 0], trai: [0, -1], phai: [0, 1] };
  var MUI = { len: "M0 -15 L14 5 L5 5 L5 15 L-5 15 L-5 5 L-14 5Z", xuong: "M0 15 L14 -5 L5 -5 L5 -15 L-5 -15 L-5 -5 L-14 -5Z", trai: "M-15 0 L5 -14 L5 -5 L15 -5 L15 5 L5 5 L5 14Z", phai: "M15 0 L-5 -14 L-5 -5 L-15 -5 L-15 5 L-5 5 L-5 14Z" };
  var MAU = { len: "#3E8ED0", xuong: "#E8743B", trai: "#3BA55C", phai: "#9B59D0" };
  Play.register("robot_lenh", {
    W: W, H: H, answer: true,
    build: function (K) {
      var svg = K.svg, el = K.el, P = K.play || {}, IN = !!P.__in;
      var RR = Math.max(2, Math.min(5, +P.hang || 3)), CC = Math.max(2, Math.min(6, +P.cot || 4)), L = Math.max(1, Math.min(9, +P.o || 3));
      var S = Math.min(72, Math.floor(390 / CC), Math.floor(290 / RR)), gx = 26 + Math.round((390 - CC * S) / 2), gy = 14 + Math.round((290 - RR * S) / 2);
      function cx(c) { return gx + c * S + S / 2; } function cy(r) { return gy + r * S + S / 2; }
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": 1 }, svg);
      /* lưới */
      for (var r = 0; r < RR; r++) for (var c = 0; c < CC; c++) el("rect", { x: gx + c * S, y: gy + r * S, width: S, height: S, fill: (r + c) % 2 ? "#E6F1FB" : "#F4F9FE", stroke: "#AFCBE6", "stroke-width": 2 }, svg);
      el("rect", { x: gx, y: gy, width: CC * S, height: RR * S, fill: "none", stroke: "#5E8DB8", "stroke-width": 4, rx: 6, "pointer-events": "none" }, svg);
      /* đá */
      (P.da || []).forEach(function (d) {
        var g = el("g", { transform: "translate(" + cx(d[1]) + " " + cy(d[0]) + ") scale(" + (S / 72).toFixed(3) + ")" }, svg);
        el("path", { d: "M-26 16 Q-30 -4 -14 -14 Q-4 -26 10 -18 Q28 -14 27 4 Q30 18 14 22 L-18 22 Q-28 22 -26 16Z", fill: "#9A9187", stroke: "#5E564D", "stroke-width": 3 }, g);
        el("path", { d: "M-10 -6 Q-2 -12 8 -8", fill: "none", stroke: "#C9C1B6", "stroke-width": 3, "stroke-linecap": "round" }, g);
      });
      /* sao */
      var saoG = (P.sao || []).map(function (s) {
        var g = el("g", { transform: "translate(" + cx(s[1]) + " " + cy(s[0]) + ") scale(" + (S / 72).toFixed(3) + ")" }, svg), d = "";
        for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 9 : 22; d += (i ? "L" : "M") + (rr * Math.cos(a)).toFixed(1) + " " + (rr * Math.sin(a)).toFixed(1); }
        el("path", { d: d + "Z", fill: "#FFD23F", stroke: "#D49A00", "stroke-width": 3, "stroke-linejoin": "round" }, g);
        return { o: s, g: g };
      });
      /* cờ */
      var co = el("g", { transform: "translate(" + cx(P.co[1]) + " " + cy(P.co[0]) + ") scale(" + (S / 72).toFixed(3) + ")" }, svg);
      var coSang = el("circle", { r: 32, fill: "#FFE58A", opacity: 0 }, co);
      el("rect", { x: -14, y: -26, width: 4, height: 52, rx: 2, fill: "#6B4F2A" }, co);
      var la = el("path", { d: "M-10 -26 L22 -16 L-10 -6Z", fill: "#E5484D", stroke: "#A8282C", "stroke-width": 2, "stroke-linejoin": "round" }, co);
      el("ellipse", { cx: -12, cy: 26, rx: 12, ry: 4, fill: "#6B4F2A", opacity: 0.5 }, co);
      /* robot */
      var rb = el("g", { "pointer-events": "none" }, svg), rbi = el("g", { transform: "scale(" + (S / 72).toFixed(3) + ")" }, rb);
      el("line", { x1: 0, y1: -24, x2: 0, y2: -32, stroke: "#4A4E69", "stroke-width": 3 }, rbi); el("circle", { cx: 0, cy: -33, r: 4, fill: "#E5484D" }, rbi);
      el("rect", { x: -20, y: -24, width: 40, height: 28, rx: 9, fill: "#B8D8F2", stroke: "#3A5A80", "stroke-width": 3 }, rbi);
      el("circle", { cx: -8, cy: -11, r: 4.5, fill: "#22324A" }, rbi); el("circle", { cx: 8, cy: -11, r: 4.5, fill: "#22324A" }, rbi);
      el("rect", { x: -16, y: 6, width: 32, height: 18, rx: 5, fill: "#8DB7DE", stroke: "#3A5A80", "stroke-width": 3 }, rbi);
      el("rect", { x: -6, y: 11, width: 12, height: 6, rx: 2, fill: "#FCB515" }, rbi);
      var pos = { x: cx(P.robot[1]), y: cy(P.robot[0]) };
      function veRb() { rb.setAttribute("transform", "translate(" + pos.x.toFixed(1) + " " + pos.y.toFixed(1) + ")"); }
      veRb();
      /* hàng lệnh: L ô, dưới lưới */
      var SW = Math.min(54, Math.floor(470 / L) - 8), rowY = 352, rowX = 26 + Math.round((470 - L * (SW + 8) + 8) / 2);
      function oX(i) { return rowX + i * (SW + 8) + SW / 2; }
      el("rect", { x: rowX - 10, y: rowY - SW / 2 - 10, width: L * (SW + 8) + 12, height: SW + 20, rx: 14, fill: "#EEF1F8", stroke: "#C9D1E6", "stroke-width": 3 }, svg);
      for (var i = 0; i < L; i++) el("rect", { x: oX(i) - SW / 2, y: rowY - SW / 2, width: SW, height: SW, rx: 10, fill: "#fff", stroke: "#9AA8C8", "stroke-width": 2.5, "stroke-dasharray": "6 5" }, svg);
      function veThe(parent, k, sc) {
        var g = el("g", {}, parent);
        el("rect", { x: -25, y: -25, width: 50, height: 50, rx: 11, fill: "#fff", stroke: MAU[k], "stroke-width": 4 }, g);
        el("path", { d: MUI[k], fill: MAU[k], transform: "scale(" + (sc || 1) + ")" }, g);
        el("rect", { x: -28, y: -28, width: 56, height: 56, fill: "transparent", "class": "pl-hit" }, g);
        return g;
      }
      var cmds = [], the = [], chay = false, thang = false, tw = null, hang = [];
      if (IN) return { reset: function () {}, getValue: function () { return []; }, isComplete: function () { return false; } };
      /* khay lệnh: chữ thập */
      var kx = 548, ky = 150, kd = 60, khay = [];
      el("rect", { x: kx - 92, y: ky - 92, width: 184, height: 184, rx: 22, fill: "#F3F0FA", stroke: "#DCD6F0", "stroke-width": 3, "data-ov": "nut-khay" }, svg);
      [["len", 0, -1], ["xuong", 0, 1], ["trai", -1, 0], ["phai", 1, 0]].forEach(function (d) {
        var g = el("g", { transform: "translate(" + (kx + d[1] * kd) + " " + (ky + d[2] * kd) + ")", "data-ov": "nut-" + d[0] }, svg), gi = veThe(g, d[0]);
        khay.push(gi);
        var ma = null;
        K.drag(g, {
          start: function (p0) { if (chay) return; ma = el("g", { "pointer-events": "none" }, svg); veThe(ma, d[0]); ma.setAttribute("transform", "translate(" + p0.x + " " + p0.y + ")"); },
          move: function (p) { if (ma) ma.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ")"); },
          drop: function (p) { if (ma) { ma.remove(); ma = null; } if (chay) return; if (trongHang(p)) { var i = chiSo(p); if (cmds.length >= L) cmds[Math.min(i, L - 1)] = d[0]; else cmds.splice(Math.min(i, cmds.length), 0, d[0]); doi(); } },
          tap: function () { if (chay || cmds.length >= L) return; cmds.push(d[0]); doi(); }
        });
      });
      /* nút PLAY */
      var play = el("g", { transform: "translate(" + 600 + " " + rowY + ")", "data-ov": "nut-play", "class": "rb-play" }, svg), pli = el("g", {}, play);
      el("circle", { r: 30, fill: "#2FAE66", stroke: "#1E7A46", "stroke-width": 4 }, pli);
      el("path", { d: "M-9 -14 L15 0 L-9 14Z", fill: "#fff" }, pli);
      el("circle", { r: 34, fill: "transparent", "class": "pl-hit" }, pli);
      K.on(play, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); chayLenh(); });
      function trongHang(p) { return p.y > rowY - SW / 2 - 26 && p.y < rowY + SW / 2 + 26 && p.x > rowX - 30 && p.x < rowX + L * (SW + 8) + 20; }
      function chiSo(p) { return Math.max(0, Math.min(L - 1, Math.round((p.x - oX(0)) / (SW + 8)))); }
      /* vẽ thẻ trong hàng theo cmds */
      function doi() {
        the.forEach(function (t) { t.g.remove(); }); the = [];
        cmds.forEach(function (k, i) {
          var g = el("g", { transform: "translate(" + oX(i) + " " + rowY + ") scale(" + (SW / 54).toFixed(3) + ")", "data-ov": "lenh-" + i }, svg); veThe(g, k);
          var t = { g: g, k: k, i: i };
          K.drag(g, {
            start: function () { if (chay) return; K.top(g); },
            move: function (p) { if (!chay) g.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") scale(" + (SW / 54).toFixed(3) + ")"); },
            drop: function (p) { if (chay) return doi(); cmds.splice(t.i, 1); if (trongHang(p)) cmds.splice(Math.min(chiSo(p), cmds.length), 0, t.k); doi(); },
            tap: function () { if (chay) return; cmds.splice(t.i, 1); doi(); }
          });
          the.push(t);
        });
        veMoi(); K.changed();
      }
      /* sửa lệnh → robot về chỗ cũ, cờ tắt, sao hiện lại */
      function veMoi() { tw = null; hang = []; chay = false; svg.removeAttribute("data-ban"); svg.removeAttribute("data-thang"); if (rb.compareDocumentPosition(co) & 4) svg.insertBefore(co, rb);   /* cờ về dưới robot */ thang = false; pos = { x: cx(P.robot[1]), y: cy(P.robot[0]) }; veRb(); coSang.setAttribute("opacity", 0); la.setAttribute("fill", "#E5484D"); saoG.forEach(function (s) { s.g.setAttribute("opacity", 1); }); }
      /* hoạt hình: hàng đợi các bước {to:{x,y}, ms, xong} */
      function di(x, y, ms, xong) { hang.push({ to: { x: x, y: y }, ms: ms, xong: xong }); }
      function cho(ms, xong) { hang.push({ cho: ms, xong: xong }); }
      K.frame(function (dt) {
        if (!tw && hang.length) { var h = hang.shift(); tw = { h: h, t: 0, from: { x: pos.x, y: pos.y } }; }
        if (!tw) return;
        var h2 = tw.h; tw.t += dt;
        if (h2.cho != null) { if (tw.t >= h2.cho) { var f0 = h2.xong; tw = null; if (f0) f0(); } return; }
        var u = Math.min(1, tw.t / (K.reduced ? 1 : h2.ms)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        pos.x = tw.from.x + (h2.to.x - tw.from.x) * e; pos.y = tw.from.y + (h2.to.y - tw.from.y) * e; veRb();
        if (u >= 1) { var f = h2.xong; tw = null; if (f) f(); }
      });
      function chayLenh() {
        if (chay || !cmds.length) return;
        veMoi(); chay = true; svg.setAttribute("data-ban", "1");
        var r0 = P.robot[0], c0 = P.robot[1], da = {}, sao = {}, nhat = 0, hong = false;
        (P.da || []).forEach(function (x) { da[x[0] + "," + x[1]] = 1; }); saoG.forEach(function (s, i) { sao[s.o[0] + "," + s.o[1]] = i; });
        var r = r0, c = c0;
        for (var i = 0; i < cmds.length && !hong; i++) {
          var d = LENH[cmds[i]], r2 = r + d[0], c2 = c + d[1];
          if (r2 < 0 || c2 < 0 || r2 >= RR || c2 >= CC || da[r2 + "," + c2]) {   // khựng: nhích nửa ô rồi lùi lại, dừng một nhịp
            hong = true; var x0 = cx(c), y0 = cy(r);
            di(x0 + d[1] * S * 0.32, y0 + d[0] * S * 0.32, 180); di(x0, y0, 180); cho(520);
            break;
          }
          r = r2; c = c2;
          (function (rr, ccc) { di(cx(ccc), cy(rr), 380, function () { var k = rr + "," + ccc; if (sao[k] != null) { saoG[sao[k]].g.setAttribute("opacity", 0.12); delete sao[k]; nhat++; } }); })(r, c);
          cho(90);
        }
        cho(10, function () {
          var ok = !hong && r === P.co[0] && c === P.co[1] && Object.keys(sao).length === 0;
          if (ok) { thang = true; svg.setAttribute("data-thang", "1"); K.top(co); coSang.setAttribute("opacity", 1);   /* cờ nổi lên trên robot cho thấy rõ */ la.setAttribute("fill", "#FCB515"); chay = false; svg.removeAttribute("data-ban"); if (K.pop) K.pop(co); return; }
          cho(hong ? 10 : 520, function () {
            di(cx(c0), cy(r0), 520, function () { chay = false; svg.removeAttribute("data-ban"); saoG.forEach(function (s) { s.g.setAttribute("opacity", 1); }); });
          });
        });
      }
      return {
        reset: function (initial) {
          if (initial) { cmds = (Array.isArray(K.saved) ? K.saved : []).filter(function (k) { return LENH[k]; }).slice(0, L); if (K.goiY) K.goiY(khay.concat([pli])); }
          else cmds = [];
          if (initial) doi0(); else doi();
        },
        getValue: function () { return cmds.slice(); },
        isComplete: function () { return cmds.length === L; },
        state: function () { return { cmds: cmds.slice(), robot: [Math.round(pos.x), Math.round(pos.y)], thang: thang, chay: chay }; }
      };
      function doi0() { var c0 = K.changed; K.changed = function () {}; doi(); K.changed = c0; }
    }
  });
})();
