/* 🎨 #58A · kind "so_sanh" + "so_sanh_n" – SO SÁNH bằng thẻ CÁ SẤU (DAC-TA-L1 bảng kind; mẫu mau-L1-game.html soSanh, dau4 – Minh duyệt vòng 1–6).
   Lõi nạp file này cho cả 2 kind (play.js bảng FILE: so_sanh_n → so_sanh).
   ── so_sanh: type choice (choices text ">", "<", "=") + play {"kind":"so_sanh","nhap":true}; 2 vế đọc từ figure text.ve[data-side=trai|phai].
      `9 − 2 ◯ 3 + 2`; 3 thẻ dấu cá sấu dưới khay; CHẠM thẻ → bay vòng cung vào vòng, VÒNG CHẤM GẠCH BIẾN MẤT, cá sấu ĐỚP; chạm lại → về khay.
      Kéo cũng được (thả gần vòng → vào). nhap:true → dưới mỗi vế KHUNG 10 Ô nháp: chạm ô → chấm (tuỳ con, không lưu, không chấm).
   #99 (chặng FA): play.vat {obj:"tao", trai:6, phai:9} → thay khung nháp bằng 2 KHUNG VẬT (một hàng, cùng cỡ, cùng khoảng cách), số ngay dưới khung;
      chạm vật → chấm vàng "đã đếm". Không có play.vat → y như cũ.
   ── so_sanh_n: type drag_place (slots s1…sn label "3+7 … 8+2", items g1 l1 e1 g2 l2 e2) + play {"kind":"so_sanh_n"}.
      n hàng `vế ◯ vế`; ô kế tiếp viền vàng nhấp nháy; chạm thẻ cá sấu → vào ô kế tiếp (cá sấu đớp); chạm ô có dấu → xoá, ô đó thành ô kế tiếp.
      Giá trị: {s1:["e1"], s2:["g2"]} – hàng thứ k dùng thẻ thứ k cùng chữ (máy chấm 4.4 chấm theo CHỮ trên thẻ).
   Không lộ đáp án, không báo đúng/sai. ↻: mọi thẻ về khay (bỏ dấu đã chọn), xoá chấm nháp. Sau Xong: cá sấu đã đặt đớp. */
(function () {
  "use strict";
  var G = "#3E9474";
  function tidy(s) { return String(s || "").replace(/-/g, "−").replace(/\s*([+−×:])\s*/g, " $1 ").replace(/\s+/g, " ").trim(); }
  /* thẻ cá sấu: khung trắng + hàm (nhóm .jaw) hình dấu; plain = chỉ hàm (vẽ trong vòng) */
  function croc(K, p, sign, plain) {
    var el = K.el, g0 = el("g", {}, p);
    if (!plain) el("rect", { x: -46, y: -38, width: 92, height: 76, rx: 18, fill: "#fff", stroke: "#c9c3e6", "stroke-width": 3 }, g0);
    var g = el("g", { "class": "ss-jaw" }, g0); g0.jaw = g;
    if (sign === "=") { el("rect", { x: -26, y: -16, width: 52, height: 10, rx: 5, fill: G }, g); el("rect", { x: -26, y: 6, width: 52, height: 10, rx: 5, fill: G }, g); }
    else {
      var d = sign === ">" ? 1 : -1, ax = -24 * d, bx = 24 * d;
      el("path", { d: "M" + ax + " -24 L" + bx + " 0 L" + ax + " 24", stroke: G, "stroke-width": 11, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      [0.3, 0.6].forEach(function (t) { [-1, 1].forEach(function (s) { var x = ax + (bx - ax) * t, y = s * 24 * (1 - t); el("path", { d: "M" + (x - 4) + " " + (y - s * 2) + " L" + (x + 4) + " " + (y - s * 2) + " L" + x + " " + (y + s * 7) + "Z", fill: "#fff" }, g); }); });
      el("circle", { cx: bx - 8 * d, cy: -8, r: 4, fill: "#0b1035" }, g);
    }
    return g0;
  }
  function chomp(n) { if (!n) return; n.classList.remove("ss-ch"); void n.getBBox(); n.classList.add("ss-ch"); }
  function css(K) {
    K.style("so_sanh", ".ss-jaw { transform-box: fill-box; transform-origin: center; } .ss-ch { animation: ss-chomp .22s ease-in-out 4; } @keyframes ss-chomp { 50% { transform: scaleY(.3); } }" +
      "@media (prefers-reduced-motion: reduce) { .ss-ch { animation: none; } }");
  }
  var SIGNS = [">", "<", "="];

  Play.register("so_sanh", {
    W: 600, H: 400, answer: true,
    build: function (K) {
      css(K);
      var q = K.q, svg = K.svg, el = K.el, P = K.play;
      var d = new DOMParser().parseFromString((q.figure && q.figure.svg) || "<svg/>", "image/svg+xml");
      var L = d.querySelector('.ve[data-side="trai"]'), R = d.querySelector('.ve[data-side="phai"]');
      if (!L || !R) throw new Error("so_sanh: hình thiếu 2 vế (.ve)");
      var idOf = {}; (q.choices || []).forEach(function (c) { idOf[String(c.text).trim()] = c.id; });
      if (!SIGNS.every(function (s) { return idOf[s]; })) throw new Error("so_sanh: thẻ không phải > < =");
      el("rect", { x: 0, y: 0, width: 600, height: 400, fill: "--p-paper", "data-bg": 1 }, svg);
      var V = P.vat && window.FAVat ? P.vat : null, LX = V ? 154 : 160, RX = V ? 446 : 450, OX = V ? 300 : 305, OY = V ? 196 : 74;   // #99
      K.text(svg, LX, OY + 18, tidy(L.textContent), { "font-size": V ? 60 : 52 });
      K.text(svg, RX, OY + 18, tidy(R.textContent), { "font-size": V ? 60 : 52 });
      var ring = el("circle", { cx: OX, cy: OY, r: 44, fill: "#fff", stroke: "#9c95c6", "stroke-width": 4, "stroke-dasharray": "8 7" }, svg);
      var dots = [];
      if (V) [[LX, V.trai], [RX, V.phai]].forEach(function (k) {
        el("rect", { x: k[0] - 140, y: 58, width: 280, height: 76, rx: 18, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 4 }, svg);
        for (var i = 0; i < k[1]; i++) (function (x) {   // khoảng cách 30 cho cả 2 bên → bên nhiều hơn dài hơn
          var c = el("g", { "class": "ss-vat" }, svg), g = el("g", { transform: "translate(" + x + " 102)" }, c);
          el("rect", { x: -15, y: -38, width: 30, height: 64, fill: "transparent", "class": "pl-hit" }, g);
          FAVat.ve(K, g, V.obj, { s: 0.56 });
          var dot = el("circle", { cx: x, cy: 74, r: 7, fill: "#FCB515", stroke: "#fff", "stroke-width": 2.5, opacity: 0 }, c); dots.push(dot);
          K.drag(c, { tap: function () { var on = dot.getAttribute("opacity") !== "1"; dot.setAttribute("opacity", on ? 1 : 0); if (on) K.pop(dot); } });
        })(k[0] + (i - (k[1] - 1) / 2) * 30);
      });
      else if (P.nhap !== false) [160, 450].forEach(function (cx) {
        for (var r = 0; r < 2; r++) for (var c = 0; c < 5; c++) (function (x, y) {
          var cell = el("g", { "class": "pl-cell" }, svg);
          el("rect", { x: x, y: y, width: 38, height: 38, fill: "#fff", stroke: "#9c95c6", "stroke-width": 2.5 }, cell);
          var dot = el("circle", { cx: x + 19, cy: y + 19, r: 13, fill: "#FF7A59", opacity: 0 }, cell); dots.push(dot);
          K.drag(cell, { tap: function () { var on = dot.getAttribute("opacity") !== "1"; dot.setAttribute("opacity", on ? 1 : 0); if (on) K.pop(dot); } });
        })(cx - 95 + c * 38, 140 + r * 38);
      });
      el("rect", { x: 110, y: 266, width: 390, height: 112, rx: 24, fill: "#eef0fb", "data-bg": 1 }, svg);
      var choice = null;
      var cards = SIGNS.map(function (sg, i) {
        var g = el("g", { "class": "pl-croc", "data-id": idOf[sg], "data-sign": sg }, svg), home = { x: 175 + i * 130, y: 322 };
        croc(K, g, sg);
        var m = K.mover(g, home.x, home.y), o = { id: idOf[sg], g: g, m: m, home: home };
        K.drag(g, {
          tap: function () { pick(choice === o.id ? null : o.id); },
          start: function () { m.drag = true; K.top(g); },
          move: function (p) { m.x = p.x; m.y = p.y; },
          drop: function (p) { m.drag = false; var near = Math.hypot(p.x - OX, p.y - OY) < 110; if (near) pick(o.id); else if (choice === o.id) pick(null); else lay(); }
        });
        return o;
      });
      function lay(now) {
        ring.setAttribute("opacity", choice ? 0 : 1);
        cards.forEach(function (o) {
          var on = choice === o.id;
          if (now) o.m.set(on ? OX : o.home.x, on ? OY : o.home.y, on ? 0.86 : 1);
          else o.m.to(on ? OX : o.home.x, on ? OY : o.home.y, { s: on ? 0.86 : 1 });
        });
      }
      function pick(id) {
        choice = id; lay(); K.changed();
        var o = cards.filter(function (c) { return c.id === id; })[0];
        if (o) { K.top(o.g); K.later(function () { chomp(o.g.jaw); }, 260); }
      }
      K.cue(cards.map(function (o) { return o.g; }));
      return {
        getValue: function () { return choice; },
        isComplete: function () { return !!choice; },
        reset: function (initial) {
          if (initial) { choice = cards.some(function (o) { return o.id === K.saved; }) ? K.saved : null; lay(true); return; }
          choice = null; dots.forEach(function (d) { d.setAttribute("opacity", 0); }); lay(); K.changed();
        },
        played: function () { var o = cards.filter(function (c) { return c.id === choice; })[0]; if (o) chomp(o.g.jaw); },
        state: function () { return { choice: choice, ringHidden: ring.getAttribute("opacity") === "0", dots: dots.filter(function (d) { return d.getAttribute("opacity") === "1"; }).length }; }
      };
    }
  });

  /* ---------- so_sanh_n: n hàng điền dấu ---------- */
  function rowsOf(q) {
    return (q.slots || []).map(function (s) {
      var parts = String(s.label || "").split(/…|\.\.\./);
      return { id: s.id, l: tidy(parts[0]), r: tidy(parts.slice(1).join("")) };
    });
  }
  Play.register("so_sanh_n", {
    answer: true,
    size: function (q) { var n = Math.max(1, (q.slots || []).length); return { W: 600, H: 60 + n * 92 + 150 }; },
    build: function (K) {
      css(K);
      var q = K.q, svg = K.svg, el = K.el, rows = rowsOf(q), n = rows.length, H = 60 + n * 92 + 150;
      if (!n) throw new Error("so_sanh_n: không có ô");
      var itemsBy = {}; (q.items || []).forEach(function (it) { var t = String(it.text).trim(); (itemsBy[t] = itemsBy[t] || []).push(it.id); });
      var textOf = {}; (q.items || []).forEach(function (it) { textOf[it.id] = String(it.text).trim(); });
      if (!SIGNS.every(function (s) { return itemsBy[s]; })) throw new Error("so_sanh_n: thẻ không phải > < =");
      el("rect", { x: 0, y: 0, width: 600, height: H, fill: "--p-paper", "data-bg": 1 }, svg);
      var fill = [], sel = null, Y = function (i) { return 104 + i * 92; };
      var R = rows.map(function (r, i) {
        var y = Y(i), g = el("g", { "class": "pl-row", "data-i": i }, svg);
        el("rect", { x: 92, y: y - 40, width: 476, height: 80, rx: 18, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 3 }, g);
        K.text(g, 212, y + 15, r.l, { "font-size": 42 }); K.text(g, 448, y + 15, r.r, { "font-size": 42 });
        var c = el("circle", { cx: 330, cy: y, r: 31, fill: "#fff", stroke: "#9c95c6", "stroke-width": 4, "stroke-dasharray": "7 6" }, g);
        var sym = el("g", { transform: "translate(330 " + y + ") scale(.62)" }, g);
        K.drag(g, { tap: function () { if (fill[i]) { fill[i] = null; sel = i; draw(); K.changed(); } else { sel = i; draw(); } } });
        return { c: c, sym: sym, was: "" };
      });
      var TY = Y(n - 1) + 40 + 74;
      el("rect", { x: 120, y: TY - 54, width: 400, height: 108, rx: 24, fill: "#eef0fb", "data-bg": 1 }, svg);
      var cc = SIGNS.map(function (sg, k) {
        var hx = 190 + k * 130, g = el("g", { "class": "pl-croc", "data-sign": sg, transform: "translate(" + hx + " " + TY + ")" }, svg);
        croc(K, g, sg);
        /* #174 (Minh 24/12 K04 "Kéo thả đc ko bên cạnh bấm"): CHẠM thẻ → vào ô kế tiếp (như cũ) · KÉO thẻ thả vào hàng nào → vào ô hàng đó (thẻ cá sấu vẫn còn ở khay) */
        var m = K.mover ? K.mover(g, hx, TY) : null;
        K.drag(g, {
          tap: function () { place(sg); },
          start: function () { if (m) { m.drag = true; K.top(g); } },
          move: function (p) { if (m) { m.x = p.x; m.y = p.y; } },
          drop: function (p) {
            if (!m) return; m.drag = false;
            var hit = -1; for (var i = 0; i < n; i++) if (Math.abs(p.y - Y(i)) < 46 && p.x > 60) hit = i;
            m.set(hx, TY, 1);
            if (hit >= 0) { fill[hit] = sg; sel = null; draw(); K.changed(); }
          }
        });
        return g;
      });
      function nextRow() { if (sel != null && !fill[sel]) return sel; for (var i = 0; i < n; i++) if (!fill[i]) return i; return -1; }
      function place(sg) { var i = nextRow(); if (i < 0) return; fill[i] = sg; sel = null; draw(); K.changed(); }
      function draw() {
        var nx = nextRow();
        R.forEach(function (o, i) {
          o.c.setAttribute("stroke", i === nx ? "#FCB515" : "#9c95c6");
          o.c.setAttribute("opacity", fill[i] ? 0 : 1);
          K.blink(o.c, i === nx);
          var v = fill[i] || "";
          if (o.was !== v) {
            while (o.sym.firstChild) o.sym.removeChild(o.sym.firstChild);
            if (v) { var g = croc(K, o.sym, v, true); chomp(g.jaw); }
            o.was = v;
          }
        });
      }
      K.cue(cc);
      function value() {
        var used = {}, out = {};
        rows.forEach(function (r, i) {
          var sg = fill[i]; if (!sg) { out[r.id] = []; return; }
          var list = itemsBy[sg], k = used[sg] || 0; used[sg] = k + 1;
          out[r.id] = [list[Math.min(k, list.length - 1)]];
        });
        return out;
      }
      return {
        getValue: value,
        isComplete: function () { return rows.every(function (r, i) { return !!fill[i]; }); },
        reset: function (initial) {
          fill = []; sel = null;
          if (initial && K.saved && typeof K.saved === "object") rows.forEach(function (r, i) { var id = (K.saved[r.id] || [])[0]; if (id && textOf[id]) fill[i] = textOf[id]; });
          R.forEach(function (o) { o.was = null; });
          draw(); if (!initial) K.changed();
        },
        played: function () { R.forEach(function (o, i) { var j = o.sym.querySelector(".ss-jaw"); if (j) K.later(function () { chomp(j); }, i * 120); }); },
        state: function () { return { fill: fill.slice(), next: nextRow() }; }
      };
    }
  });
})();
