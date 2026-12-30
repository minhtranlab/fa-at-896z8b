/* 💻 #211 (D119) · kind "luoi_di" – MÈO ĐI TRÊN LƯỚI Ô (khuôn K12B, tiền tiểu học: vị trí – trên, dưới, trái, phải).
   Ý Matific (CO-CHE CC21 "chuỗi lệnh dẫn đường trên lưới"): chỉ học cơ chế, hình tự vẽ.
   play: {kind:"luoi_di", hang:4, cot:4, meo:[r,c], vat:[["tho",r,c],…]}   loại câu choice: choices[] = các con vật trên lưới (id), đáp án = id con vật mèo gặp.
   · Lưới ô; mèo ở ô xuất phát; vài con vật đứng ở các ô. Bên phải: 4 nút mũi tên ↑ ↓ ← → (mỗi lần mèo đi 1 ô).
     Chạm một ô bất kỳ → mèo đi tới ô đó (đi ngang rồi dọc). Câu trả lời = con vật ở ô mèo đang đứng (ô trống = chưa gặp ai).
   · Mèo đi là do con điều khiển, không tự đi theo lời đề (L2). Không chữ hướng dẫn; mũi tên rung nhẹ tới cú chạm đầu (L1). ↻ = mèo về chỗ cũ. */
(function () {
  "use strict";
  var ICO = {"tho": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -.6 40 40.7\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"15\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(-10 15 10)\"/><ellipse cx=\"25\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(10 25 10)\"/><circle cx=\"20\" cy=\"21\" r=\"8.5\"/><ellipse cx=\"20\" cy=\"31\" rx=\"11\" ry=\"7.5\"/></g><g fill=\"#F7F2FB\" stroke=\"none\"><ellipse cx=\"15\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(-10 15 10)\"/><ellipse cx=\"25\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(10 25 10)\"/><circle cx=\"20\" cy=\"21\" r=\"8.5\"/><ellipse cx=\"20\" cy=\"31\" rx=\"11\" ry=\"7.5\"/></g><path d=\"M15 4.5Q13 10 14.6 15M25 4.5Q27 10 25.4 15\" fill=\"none\" stroke=\"#F3A7B5\" stroke-width=\"2.6\"/><circle cx=\"16.6\" cy=\"20\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"23.4\" cy=\"20\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M18.6 23.6H21.4L20 25Z\" fill=\"#F38C9C\" stroke=\"none\"/><path d=\"M18 26.2Q19 27.4 20 25.8Q21 27.4 22 26.2\" fill=\"none\" stroke-width=\"1.4\"/><circle cx=\"14\" cy=\"24\" r=\"1.8\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".7\"/><circle cx=\"26\" cy=\"24\" r=\"1.8\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".7\"/><path d=\"M15 38Q17 35 19 38M21 38Q23 35 25 38\" fill=\"none\" stroke-width=\"1.6\"/></g></svg>", "ga": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 31V37.5M22 31V37.5M13 37.5H18.5M19.5 37.5H25\" fill=\"none\" stroke=\"#E08A1E\" stroke-width=\"2.6\"/><path d=\"M9 23C4 19 3.5 12 5.5 9.5C8.5 12 11 14.5 14 17Z\" fill=\"#E2BC74\"/><path d=\"M7 22C7 15.5 13 13.5 19 16C19 10 22.5 6 27 6C31 6 33 9 33 13C33 16 31.5 18 30.5 20.5C31.5 28 26 32.5 19 32.5C11.5 32.5 7 28.5 7 22Z\" fill=\"#FFF3DE\"/><path d=\"M12.5 21.5Q18 28 25 22.5\" fill=\"none\"/><path d=\"M23.5 7.5Q23 3 26.5 4.5Q28.5 1.5 31 5Q34.5 4.5 33 8.5Z\" fill=\"#F07C6C\" stroke-width=\"2\"/><path d=\"M33 10.5L38.5 13L33 15.5Z\" fill=\"#FCB515\" stroke-width=\"2\"/><path d=\"M32 15.5Q33.5 19.5 31.2 19.6Q29.6 18 31 15.8Z\" fill=\"#F07C6C\" stroke-width=\"1.6\"/><circle cx=\"28.4\" cy=\"10.6\" r=\"1.7\" fill=\"#361D46\" stroke=\"none\"/></g></svg>", "vit": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40.6 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><path d=\"M5 25C5 19 11 17 18 19L21 19C20 15 21 8 27 8C32 8 34 12 33 16C32 19 30 20 29 22C34 24 34 33 22 34L14 34C8 34 5 30 5 25Z\"/></g><g fill=\"#FFF\" stroke=\"none\"><path d=\"M5 25C5 19 11 17 18 19L21 19C20 15 21 8 27 8C32 8 34 12 33 16C32 19 30 20 29 22C34 24 34 33 22 34L14 34C8 34 5 30 5 25Z\"/></g><path d=\"M32 13L39 14.5Q39 17.5 32 17Z\" fill=\"#FCB515\"/><circle cx=\"27.5\" cy=\"13\" r=\"1.7\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M11 25Q17 30 24 25\" fill=\"none\"/></g></svg>", "meo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"20\" cy=\"23.5\" rx=\"13.5\" ry=\"11.5\"/><path d=\"M8 17L9 4.5L18 12.5Z\"/><path d=\"M32 17L31 4.5L22 12.5Z\"/></g><g fill=\"#E9E1F1\" stroke=\"none\"><ellipse cx=\"20\" cy=\"23.5\" rx=\"13.5\" ry=\"11.5\"/><path d=\"M8 17L9 4.5L18 12.5Z\"/><path d=\"M32 17L31 4.5L22 12.5Z\"/></g><path d=\"M10.3 13.5L11 8L14.8 11.4ZM29.7 13.5L29 8L25.2 11.4Z\" fill=\"#F7B9B0\" stroke=\"none\"/><circle cx=\"15\" cy=\"22\" r=\"1.9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"22\" r=\"1.9\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M18.3 26H21.7L20 28Z\" fill=\"#F7B9B0\" stroke=\"none\"/><path d=\"M20 28Q18.5 30.5 16.5 29.5M20 28Q21.5 30.5 23.5 29.5\" fill=\"none\" stroke-width=\"1.6\"/><path d=\"M4 25L12.5 26.5M4.5 29.5L12.5 28.5M36 25L27.5 26.5M35.5 29.5L27.5 28.5\" fill=\"none\" stroke-width=\"1.4\" opacity=\".7\"/></g></svg>", "cho_mat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-.9 0 41.8 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><circle cx=\"20\" cy=\"22\" r=\"12.5\"/><ellipse cx=\"8\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(18 8 18)\"/><ellipse cx=\"32\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(-18 32 18)\"/></g><g fill=\"#F6C76B\" stroke=\"none\"><circle cx=\"20\" cy=\"22\" r=\"12.5\"/><ellipse cx=\"8\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(18 8 18)\"/><ellipse cx=\"32\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(-18 32 18)\"/></g><ellipse cx=\"8\" cy=\"18.5\" rx=\"2.6\" ry=\"7\" transform=\"rotate(18 8 18.5)\" fill=\"#C98A2E\" stroke=\"none\"/><ellipse cx=\"32\" cy=\"18.5\" rx=\"2.6\" ry=\"7\" transform=\"rotate(-18 32 18.5)\" fill=\"#C98A2E\" stroke=\"none\"/><ellipse cx=\"20\" cy=\"27.5\" rx=\"6.5\" ry=\"5\" fill=\"#FFF\"/><ellipse cx=\"20\" cy=\"24.6\" rx=\"2.6\" ry=\"1.9\" fill=\"#361D46\"/><path d=\"M17.5 29Q20 31 22.5 29\" fill=\"none\" stroke-width=\"2.2\"/><circle cx=\"15\" cy=\"19.5\" r=\"1.8\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"19.5\" r=\"1.8\" fill=\"#361D46\" stroke=\"none\"/></g></svg>", "lon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"18.5\" cy=\"23\" rx=\"13\" ry=\"9\"/><rect x=\"8.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><rect x=\"14\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"21\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"26.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><circle cx=\"30\" cy=\"18\" r=\"7.5\"/></g><g fill=\"#F8B8C4\" stroke=\"none\"><ellipse cx=\"18.5\" cy=\"23\" rx=\"13\" ry=\"9\"/><rect x=\"8.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><rect x=\"14\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"21\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"26.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><circle cx=\"30\" cy=\"18\" r=\"7.5\"/></g><path d=\"M26 12L27.5 5.5L32 10.5Z\" fill=\"#F38C9C\"/><ellipse cx=\"36\" cy=\"19.5\" rx=\"3\" ry=\"3.6\" fill=\"#F38C9C\"/><circle cx=\"35.5\" cy=\"18.4\" r=\".8\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"35.5\" cy=\"20.8\" r=\".8\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"30\" cy=\"15.8\" r=\"1.6\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M6 20.5Q2.5 20 3 17Q4 14.5 6.5 16.5\" fill=\"none\" stroke-width=\"1.8\"/></g></svg>", "ech": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"8\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"32\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"20\" cy=\"27\" rx=\"11\" ry=\"10\"/><ellipse cx=\"20\" cy=\"16.5\" rx=\"12.5\" ry=\"8\"/><circle cx=\"12.5\" cy=\"10.5\" r=\"5.2\"/><circle cx=\"27.5\" cy=\"10.5\" r=\"5.2\"/><ellipse cx=\"5.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"34.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"15\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/><ellipse cx=\"25\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/></g><g fill=\"#7FBF5A\" stroke=\"none\"><ellipse cx=\"8\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"32\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"20\" cy=\"27\" rx=\"11\" ry=\"10\"/><ellipse cx=\"20\" cy=\"16.5\" rx=\"12.5\" ry=\"8\"/><circle cx=\"12.5\" cy=\"10.5\" r=\"5.2\"/><circle cx=\"27.5\" cy=\"10.5\" r=\"5.2\"/><ellipse cx=\"5.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"34.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"15\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/><ellipse cx=\"25\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/></g><ellipse cx=\"20\" cy=\"29.5\" rx=\"6.5\" ry=\"6\" fill=\"#D9F0C8\" stroke=\"none\"/><path d=\"M13 33Q15 30 17 33M23 33Q25 30 27 33\" fill=\"none\" stroke-width=\"1.8\"/><path d=\"M3.5 31Q7 27 11 30M36.5 31Q33 27 29 30\" fill=\"none\" stroke-width=\"1.8\"/><circle cx=\"12.5\" cy=\"10\" r=\"3.2\" fill=\"#fff\"/><circle cx=\"27.5\" cy=\"10\" r=\"3.2\" fill=\"#fff\"/><circle cx=\"13\" cy=\"10.5\" r=\"1.6\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"27\" cy=\"10.5\" r=\"1.6\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M14 18.5Q20 22.5 26 18.5\" fill=\"none\" stroke-width=\"2\"/><circle cx=\"10\" cy=\"19\" r=\"1.6\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".8\"/><circle cx=\"30\" cy=\"19\" r=\"1.6\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".8\"/><circle cx=\"8\" cy=\"30\" r=\"1.2\" fill=\"#4E8A35\" stroke=\"none\"/><circle cx=\"32\" cy=\"30.5\" r=\"1.2\" fill=\"#4E8A35\" stroke=\"none\"/></g></svg>"};
  var W = 600, H = 340;
  function uri(k) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(ICO[k] || ICO.tho); }
  Play.register("luoi_di", {
    W: W, H: H, answer: true,
    build: function (K) {
      var svg = K.svg, el = K.el, P = K.play, R = Math.max(2, Math.min(5, +P.hang || 4)), C = Math.max(2, Math.min(6, +P.cot || 4));
      var S = Math.min(Math.floor(300 / R), Math.floor(340 / C), 76), gx = 62 + Math.round((340 - C * S) / 2), gy = 20 + Math.round((300 - R * S) / 2);
      var M0 = P.meo || [0, 0], pos = [M0[0], M0[1]], moved = false, path = [];
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": 1 }, svg);
      var cells = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) (function (r, c) {
        var o = el("rect", { x: gx + c * S, y: gy + r * S, width: S, height: S, fill: (r + c) % 2 ? "#EAF6E4" : "#F6FBF2", stroke: "#B7DCA2", "stroke-width": 2.5, "data-ov": "o-" + r + "-" + c }, svg);
        K.on(o, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); toi(r, c); });
        cells.push(o);
      })(r, c);
      el("rect", { x: gx, y: gy, width: C * S, height: R * S, fill: "none", stroke: "#6FA85A", "stroke-width": 4, rx: 6, "data-bg": 1, "pointer-events": "none" }, svg);
      var at = {};
      (P.vat || []).forEach(function (v) {
        at[v[1] + "," + v[2]] = v[0];
        var im = el("image", { href: uri(v[0]), x: gx + v[2] * S + S * 0.14, y: gy + v[1] * S + S * 0.14, width: S * 0.72, height: S * 0.72, "pointer-events": "none" }, svg);
      });
      var meo = el("g", { "data-ov": "meo", "pointer-events": "none" }, svg);
      el("circle", { r: S * 0.42, fill: "#FFF3C4", stroke: "#FCB515", "stroke-width": 3 }, meo);
      el("image", { href: uri("meo"), x: -S * 0.36, y: -S * 0.36, width: S * 0.72, height: S * 0.72 }, meo);
      var mp = { x: 0, y: 0 };
      function cx(c) { return gx + c * S + S / 2; } function cy(r) { return gy + r * S + S / 2; }
      function veMeo() { meo.setAttribute("transform", "translate(" + mp.x.toFixed(1) + " " + mp.y.toFixed(1) + ")"); }
      mp.x = cx(pos[1]); mp.y = cy(pos[0]); veMeo();
      /* 4 nút mũi tên */
      var PX = 512, PY = 170, B = 50, nut = [];
      [["len", 0, -1, "M0 -14 L13 6 L-13 6Z"], ["xuong", 0, 1, "M0 14 L13 -6 L-13 -6Z"], ["trai", -1, 0, "M-14 0 L6 -13 L6 13Z"], ["phai", 1, 0, "M14 0 L-6 -13 L-6 13Z"]].forEach(function (d) {
        var g = el("g", { "data-ov": "nut-" + d[0], transform: "translate(" + (PX + d[1] * (B + 6)) + " " + (PY + d[2] * (B + 6)) + ")", "class": "pl-nut" }, svg), gi = el("g", {}, g);
        el("rect", { x: -B / 2, y: -B / 2, width: B, height: B, rx: 12, fill: "#FFFFFF", stroke: "#9C95C6", "stroke-width": 3 }, gi);
        el("path", { d: d[3], fill: "#5B4A7A" }, gi);
        K.on(g, "pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); toi(pos[0] + d[2], pos[1] + d[1]); });
        nut.push(gi);
      });
      function toi(r, c) {
        if (r < 0 || c < 0 || r >= R || c >= C) return;
        if (r === pos[0] && c === pos[1]) return;
        path.push([pos[0], c]); path.push([r, c]); pos = [r, c]; moved = true; K.changed();
        if (K.reduced) { path = []; mp.x = cx(c); mp.y = cy(r); veMeo(); }
      }
      K.frame(function (dt) {
        if (!path.length) return;
        var t = path[0], tx = cx(t[1]), ty = cy(t[0]), d = Math.hypot(tx - mp.x, ty - mp.y), v = dt * 0.45;
        if (d <= v) { mp.x = tx; mp.y = ty; path.shift(); } else { mp.x += (tx - mp.x) / d * v; mp.y += (ty - mp.y) / d * v; }
        veMeo();
      });
      function giaTri() { if (!moved) return ""; var k = at[pos[0] + "," + pos[1]]; var ch = (K.q.choices || []).filter(function (x) { return x.vat === k && x.o === pos[0] + "," + pos[1]; })[0] || (K.q.choices || []).filter(function (x) { return x.id === k; })[0]; return ch ? ch.id : "o" + pos[0] + pos[1]; }
      return {
        reset: function (initial) {
          pos = [M0[0], M0[1]]; moved = false; path = []; mp.x = cx(pos[1]); mp.y = cy(pos[0]); veMeo();
          if (initial) {
            var sv = typeof K.saved === "string" ? K.saved : "";
            var ch = (K.q.choices || []).filter(function (x) { return x.id === sv; })[0];
            if (ch && ch.o) { var p = ch.o.split(","); pos = [+p[0], +p[1]]; moved = true; mp.x = cx(pos[1]); mp.y = cy(pos[0]); veMeo(); }
            if (K.goiY) K.goiY(nut);
          } else K.changed();
        },
        getValue: function () { return giaTri(); },
        isComplete: function () { return moved; },
        state: function () { return { meo: pos.slice() }; }
      };
    }
  });
})();
