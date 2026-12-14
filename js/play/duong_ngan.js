/* 🎨 #72 · kind "duong_ngan" – lớp 1 ĐO ĐƯỜNG ĐI, XE NÀO ĐI ĐƯỜNG NGẮN HƠN (đề chính "Ôn tập HK1" câu 6; mục A + E4; mẫu mau-on-tap q6).
   play: {kind:"duong_ngan", unit:24, ruler:13, routes:{vang:[8,9], xanh:[12,4]}, ab?:14}   loại câu multi_number
   blanks: một ô cho mỗi tuyến (tổng độ dài; id = khoá routes, hoặc b1/b2 theo thứ tự tuyến) + một ô chọn xe (ô có options / id "xe"; value = khoá tuyến đã chạm).
   value {vang:"17", xanh:"16", xe:"xanh"} hoặc {b1:"17", b2:"16", xe:"xanh"} (đề chính L1CH-06). ab / AB = độ dài A–B (mặc định 14). Định dạng: thiet-ke/tro-choi/DINH-DANG-72.md
   · bản đồ A → B, mỗi tuyến 2 đoạn (vạch vàng = xe vàng, vạch xanh = xe xanh), hình vẽ ĐÚNG TỈ LỆ (thước đo ra đúng số trong routes).
   · thước 0 → ruler: KÉO thước, thả vạch 0 gần đầu một đoạn (hoặc lên đoạn) → thước TỰ XOAY nằm dọc đoạn, vạch 0 trùng đầu đoạn, đoạn sáng lên.
     Chạm thước → chạm đoạn cũng được. Thả chỗ khác → thước về chỗ cũ (nằm ngang dưới bản đồ).
   · mỗi đoạn có ô ? (nháp – không gửi, không chấm): chạm ô → gõ số đo bằng bàn phím. Bên phải: tổng mỗi xe ☐ + 2 nút xe (chạm chọn xe đi đường ngắn hơn).
   · Gõ số: 2 chữ số tự nối (17, 16, 12 – không nhảy ô như gõ số ≤ 10 của lõi). Chạm lại ô đã có số → gõ là thay.
   · ↻ = thước về chỗ cũ + xoá số nháp trên bản đồ; KHÔNG xoá tổng / xe đã chọn. Không chữ hướng dẫn (chỉ A, B, số thước).
   · Sau Xong: hai xe chạy theo tuyến của mình từ A tới B. */
(function () {
  "use strict";
  var W = 600, H = 420, INK = "#361D46";
  var COLS = { vang: "#FCC63A", xanh: "#4C8DF0", do: "#F05454", tim: "#9B6BD8" };
  var DASH = { vang: "#FCC63A", xanh: "#7FB2FF", do: "#FF9A9A", tim: "#C7A8F0" };
  var CSS = [
    ".play-duong-ngan .dn-panel { display: flex; flex-direction: column; align-items: center; gap: clamp(8px, 1.6vh, 16px); }",
    ".play-duong-ngan .dn-top { display: flex; flex-direction: column; align-items: center; gap: clamp(8px, 1.4vh, 14px); }",
    ".play-duong-ngan .dn-rows { display: flex; flex-direction: column; gap: clamp(6px, 1.2vh, 12px); }",
    ".play-duong-ngan .dn-row { display: flex; align-items: center; gap: .35em; font: 800 30px/1 var(--f-kid, inherit); color: var(--c-txt); }",
    ".play-duong-ngan .dn-row svg { width: 64px; height: 44px; flex: none; }",
    ".play-duong-ngan .dn-cell { min-width: 1.9em; height: 1.45em; font-size: 1em; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; cursor: pointer; }",
    ".play-duong-ngan .dn-pick { display: flex; gap: 12px; }",
    ".play-duong-ngan .dn-bus { width: 96px; height: 64px; padding: 4px; border-radius: 16px; border: 3px solid rgba(255,255,255,.25); background: rgba(255,255,255,.1); cursor: pointer; display: grid; place-items: center; }",
    ".play-duong-ngan .dn-bus svg { width: 72px; height: 48px; pointer-events: none; }",
    ".play-duong-ngan .dn-bus.on { border-color: #FCB515; background: rgba(252,181,21,.22); box-shadow: 0 0 0 4px rgba(252,181,21,.35); }",
    ".play-duong-ngan .dn-ruler { cursor: grab; }",
    ".play-duong-ngan .play-svg { touch-action: none; }",
    "@media (orientation: portrait), (max-height: 520px) {",
    "  .play-duong-ngan .dn-top { flex-direction: row; gap: 14px; }",
    "  .play-duong-ngan .dn-pick { flex-direction: column; gap: 8px; }",
    "  .play-duong-ngan .dn-bus { width: 72px; height: 46px; } .play-duong-ngan .dn-bus svg { width: 56px; height: 36px; }",
    "  .play-duong-ngan .dn-row { font-size: 26px; } .play-duong-ngan .dn-row svg { width: 52px; height: 36px; }",
    "  .stage .play-duong-ngan .keypad { --key: clamp(40px, 11vw, 50px); gap: 6px; }",
    "}",
    /* đề câu 6 dài (3 câu): đt dọc chữ đề nhỏ lại cho bản đồ + bàn phím vừa màn (không cuộn) */
    "@media (orientation: portrait) and (max-width: 600px) { .stage .play-duong-ngan .q-text { font-size: .7em; line-height: 1.24; max-width: 25em; } .stage .qview.play-duong-ngan { gap: .35em; } }",
    "@media (max-height: 720px) and (orientation: portrait) { .play-duong-ngan .dn-panel { gap: 6px; } .stage .play-duong-ngan .keypad { --key: 40px; } }"
  ].join("\n");

  function busSvg(K, p, x, y, c, s) {
    var el = K.el, g = el("g", { transform: "translate(" + x + " " + y + ") scale(" + (s || 1) + ")" }, p);
    el("rect", { x: -26, y: -15, width: 52, height: 28, rx: 8, fill: c, stroke: INK, "stroke-width": 2.5 }, g);
    el("rect", { x: -20, y: -10, width: 12, height: 10, rx: 2, fill: "#E9F7FF" }, g);
    el("rect", { x: -4, y: -10, width: 12, height: 10, rx: 2, fill: "#E9F7FF" }, g);
    el("rect", { x: 12, y: -10, width: 9, height: 14, rx: 2, fill: "#E9F7FF" }, g);
    el("circle", { cx: -14, cy: 14, r: 5, fill: INK }, g); el("circle", { cx: 14, cy: 14, r: 5, fill: INK }, g);
    return g;
  }
  function busIcon(c) {
    return '<svg viewBox="-30 -20 60 40" aria-hidden="true"><rect x="-26" y="-15" width="52" height="28" rx="8" fill="' + c + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<rect x="-20" y="-10" width="12" height="10" rx="2" fill="#E9F7FF"/><rect x="-4" y="-10" width="12" height="10" rx="2" fill="#E9F7FF"/><rect x="12" y="-10" width="9" height="14" rx="2" fill="#E9F7FF"/>' +
      '<circle cx="-14" cy="14" r="5" fill="' + INK + '"/><circle cx="14" cy="14" r="5" fill="' + INK + '"/></svg>';
  }

  Play.register("duong_ngan", {
    W: W, H: H, answer: true,
    build: function (K) {
      K.style("duong_ngan", CSS);
      var P = K.play, svg = K.svg, el = K.el, q = K.q, h = K.h;
      var routes = P.routes || { vang: [8, 9], xanh: [12, 4] }, keys = Object.keys(routes).slice(0, 2);
      if (keys.length !== 2 || keys.some(function (k) { return !Array.isArray(routes[k]) || routes[k].length !== 2; })) throw new Error("duong_ngan: routes cần 2 tuyến × 2 đoạn");
      var r0 = routes[keys[0]].map(Number), r1 = routes[keys[1]].map(Number);
      var lo = Math.max(Math.abs(r0[0] - r0[1]), Math.abs(r1[0] - r1[1])), hi = Math.min(r0[0] + r0[1], r1[0] + r1[1]);
      var ab0 = +(P.ab || P.AB), ab = ab0 > lo && ab0 < hi ? ab0 : (lo + 1 <= 14 && 14 <= hi - 1 ? 14 : (lo + hi) / 2);
      var U = Math.min(+P.unit || 24, 24), LEN = Math.max(5, +P.ruler || 13);
      /* ô: ô chọn xe = ô có `options` (hoặc id "xe"); 2 ô tổng = ô có id trùng khoá tuyến, không thì các ô còn lại theo thứ tự tuyến (b1 = vàng, b2 = xanh) */
      var BL = q.blanks || [], pb = BL.filter(function (b) { return Array.isArray(b.options); })[0] || BL.filter(function (b) { return b.id === "xe"; })[0];
      var pickId = pb ? pb.id : "xe", rest = BL.filter(function (b) { return b !== pb; }).map(function (b) { return b.id; });
      var sumId = {}; keys.forEach(function (k, i) { sumId[k] = rest.indexOf(k) >= 0 ? k : (rest.length === keys.length && keys.every(function (x) { return rest.indexOf(x) < 0; }) ? rest[i] : k); });
      /* hình đúng tỉ lệ: A, B trên một hàng; đỉnh tuyến 1 phía trên, tuyến 2 phía dưới */
      var A = { x: 110, y: 240 }, B = { x: 110 + ab * U, y: 240 };
      function third(ra, rb, up) { var x = (ra * ra - rb * rb + ab * ab) / (2 * ab), hh = Math.sqrt(Math.max(0, ra * ra - x * x)); return { x: A.x + x * U, y: A.y + (up ? -hh : hh) * U }; }
      var apex = [third(r0[0], r0[1], true), third(r1[0], r1[1], false)];
      var ctrX = (A.x + B.x + apex[0].x + apex[1].x) / 4, ctrY = (A.y + B.y + apex[0].y + apex[1].y) / 4;
      var segs = [];
      keys.forEach(function (k, i) { segs.push({ id: k + "1", r: k, a: A, b: apex[i], len: routes[k][0] }); segs.push({ id: k + "2", r: k, a: apex[i], b: B, len: routes[k][1] }); });

      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#EAF6E6", "data-bg": 1 }, svg);
      [[300, 205], [345, 170], [520, 380], [470, 110], [560, 300]].forEach(function (c) { el("circle", { cx: c[0], cy: c[1], r: 9, fill: "#bfe3b1", "data-bg": 1 }, svg); });
      var glowL = el("g", {}, svg), roadL = el("g", {}, svg);
      segs.forEach(function (s) {
        s.glow = el("line", { x1: s.a.x, y1: s.a.y, x2: s.b.x, y2: s.b.y, stroke: "#FFE27A", "stroke-width": 30, "stroke-linecap": "round", opacity: 0 }, glowL);
        el("line", { x1: s.a.x, y1: s.a.y, x2: s.b.x, y2: s.b.y, stroke: "#7B8199", "stroke-width": 14, "stroke-linecap": "round" }, roadL);
        el("line", { x1: s.a.x, y1: s.a.y, x2: s.b.x, y2: s.b.y, stroke: DASH[s.r] || "#ccc", "stroke-width": 4, "stroke-dasharray": "10 7" }, roadL);
      });
      apex.forEach(function (n) { el("circle", { cx: n.x, cy: n.y, r: 7, fill: "#fff", stroke: "#7B8199", "stroke-width": 3 }, roadL); });
      /* ô số đo trên mỗi đoạn (nháp), đặt lệch ra phía ngoài hình */
      var cells = [];
      segs.forEach(function (s) {
        var mx = (s.a.x + s.b.x) / 2, my = (s.a.y + s.b.y) / 2, dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, L = Math.hypot(dx, dy);
        var nx = -dy / L, ny = dx / L; if ((mx + nx - ctrX) * nx + (my + ny - ctrY) * ny < 0) { nx = -nx; ny = -ny; }
        var g = el("g", { transform: "translate(" + (mx + nx * 30).toFixed(1) + " " + (my + ny * 30).toFixed(1) + ")", "data-ov": "o-" + s.id, "class": "dn-box" }, svg);
        var r = el("rect", { x: -22, y: -17, width: 44, height: 34, rx: 8, fill: "#fff", stroke: "#4a56b8", "stroke-width": 3, "stroke-dasharray": "6 5" }, g);
        var t = K.text(g, 0, 9, "", { "font-size": 24, fill: "#0b1035" });
        el("rect", { x: -30, y: -25, width: 60, height: 50, fill: "transparent", "class": "pl-hit" }, g);
        var c = { id: s.id, map: true, g: g, r: r, t: t, value: "" };
        K.drag(g, { tap: function () { if (K.sel === "thuoc") { K.select(null); snap({ x: (s.a.x + s.b.x) / 2, y: (s.a.y + s.b.y) / 2 }, true, s); } else activate(c); } });   // đang cầm thước → chạm ô ? = đặt thước lên đoạn đó
        s.cell = c; cells.push(c);
      });
      /* xe ở bến A + cờ A, B */
      var buses = keys.map(function (k, i) { var g = el("g", { "data-ov": "xe-" + k }, svg), y0 = A.y + (i ? 42 : -42); busSvg(K, g, 0, 0, COLS[k] || "#ccc", 0.85); return { k: k, g: g, m: K.mover(g, 50, y0, { arc: 0 }), x0: 50, y0: y0 }; });
      [[A, "A"], [B, "B"]].forEach(function (f) { var g = el("g", { "data-ov": "co-" + f[1] }, svg); el("circle", { cx: f[0].x, cy: f[0].y, r: 16, fill: "#fff", stroke: INK, "stroke-width": 3 }, g); K.text(g, f[0].x, f[0].y + 8, f[1], { "font-size": 22, fill: INK }); });

      /* thước */
      var HOME = { x: 44, y: 404, a: 0 };
      var rg = el("g", { "class": "dn-ruler", "data-ov": "thuoc" }, svg), rIn = el("g", {}, rg);
      el("rect", { x: -12, y: -34, width: LEN * U + 24, height: 34, rx: 6, fill: "#FFE7A3", stroke: "#C9A21A", "stroke-width": 2.5, opacity: 0.95 }, rIn);
      for (var i = 0; i <= LEN; i++) {
        el("line", { x1: i * U, y1: 0, x2: i * U, y2: i % 5 === 0 ? -13 : -8, stroke: INK, "stroke-width": 2 }, rIn);
        K.text(rIn, i * U, -17, String(i), { "font-size": 12, fill: INK });
      }
      el("rect", { x: -12, y: -40, width: LEN * U + 24, height: 46, fill: "transparent", "class": "pl-hit" }, rg);
      var ru = { x: HOME.x, y: HOME.y, a: 0, tx: HOME.x, ty: HOME.y, ta: 0, drag: false, on: null, off: null };
      function paintRuler() { rg.setAttribute("transform", "translate(" + ru.x.toFixed(1) + " " + ru.y.toFixed(1) + ") rotate(" + ru.a.toFixed(2) + ")"); }
      K.drag(rg, {
        start: function (p0) { K.select(null); ru.drag = true; ru.off = { x: ru.x - p0.x, y: ru.y - p0.y }; setOn(null); K.top(rg); },
        move: function (p) { ru.x = ru.tx = p.x + ru.off.x; ru.y = ru.ty = p.y + ru.off.y; },
        drop: function () { ru.drag = false; snap({ x: ru.x, y: ru.y }); },
        tap: function () { if (K.sel === "thuoc") K.select(null); else K.select("thuoc", rg); }
      });
      K.onPlace(function (id, p) { if (id === "thuoc") snap(p, true); });
      function fits(s, from) {
        var to = from === s.a ? s.b : s.a, an = Math.atan2(to.y - from.y, to.x - from.x), c = Math.cos(an), sn = Math.sin(an), ok = true;
        [[-12, 6], [LEN * U + 12, 6], [-12, -40], [LEN * U + 12, -40]].forEach(function (v) {
          var x = from.x + v[0] * c - v[1] * sn, y = from.y + v[0] * sn + v[1] * c;
          if (x < 4 || x > W - 4 || y < 4 || y > H - 4) ok = false;
        });
        return ok;
      }
      function dSeg(p, s) {
        var dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = Math.max(0, Math.min(1, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(p.x - s.a.x - t * dx, p.y - s.a.y - t * dy);
      }
      function snap(p, byTap, only) {
        var best = null, bs = 1e9;
        segs.forEach(function (s) {
          if (only && s !== only) return;
          var ds = dSeg(p, s);
          [s.a, s.b].forEach(function (e) {
            var de = Math.hypot(p.x - e.x, p.y - e.y);
            if (!(de < 60 || ds < (byTap ? 36 : 28))) return;
            var to = e === s.a ? s.b : s.a, an = Math.atan2(to.y - e.y, to.x - e.x) * 180 / Math.PI, da = Math.abs(((an - ru.a) % 360 + 540) % 360 - 180);
            var sc = (byTap ? ds * 3 : de) + da * 0.6 + (fits(s, e) ? 0 : 500);
            if (sc < bs) { bs = sc; best = { s: s, e: e, an: an }; }
          });
        });
        if (!best) { ru.tx = HOME.x; ru.ty = HOME.y; ru.ta = 0; setOn(null); return; }
        ru.tx = best.e.x; ru.ty = best.e.y; ru.ta = ru.a + (((best.an - ru.a) % 360 + 540) % 360 - 180);
        setOn(best.s);
      }
      function setOn(s) { ru.on = s; segs.forEach(function (x) { x.glow.setAttribute("opacity", x === s ? 0.9 : 0); }); if (s) activate(s.cell); }

      /* bảng bên phải (HTML): tổng mỗi xe + chọn xe + bàn phím */
      var panel = K.panel, rows = h("div.dn-rows"), pickBox = h("div.dn-pick"), sums = {}, pick = null, bbtn = {};
      keys.forEach(function (k) {
        var cell = h("span.blank-box.l1-cell.dcell.dn-cell.empty", { "data-b": sumId[k], "data-r": k, role: "button", tabindex: "0" });
        var c = { id: k, map: false, el: cell, value: "" }; sums[k] = c; cells.push(c);
        cell.addEventListener("click", function () { activate(c); });
        var ic = h("span"); ic.innerHTML = busIcon(COLS[k] || "#ccc");
        rows.appendChild(h("div.dn-row", ic.firstChild, h("span", "="), cell));
        var b = h("button.dn-bus", { type: "button", "aria-label": "Xe " + k, "data-r": k }); b.innerHTML = busIcon(COLS[k] || "#ccc");
        b.addEventListener("click", function () { pick = k; paintPick(); K.pop(b); K.changed(); });
        bbtn[k] = b; pickBox.appendChild(b);
      });
      var pad = h("div.ans-pad");
      if (!(K.q && K.q.readOnly)) pad.appendChild(UI.keypad(key));
      panel.appendChild(h("div.dn-panel", h("div.dn-top", rows, pickBox), pad));
      var unbind = UI.bindKeys(key);
      function paintPick() { keys.forEach(function (k) { bbtn[k].classList.toggle("on", pick === k); bbtn[k].setAttribute("aria-pressed", pick === k ? "true" : "false"); }); }

      var act = null, fresh = false;
      function paint(c) {
        if (c.map) { c.t.textContent = c.value; c.r.setAttribute("fill", c.value ? "#FCB515" : "#fff"); c.r.setAttribute("stroke-dasharray", c.value ? "" : "6 5"); c.r.setAttribute("stroke", act === c ? "#FF7A00" : c.value ? "#fff" : "#4a56b8"); c.r.setAttribute("stroke-width", act === c ? 5 : 3); }
        else { c.el.textContent = c.value; c.el.classList.toggle("empty", !c.value); c.el.classList.toggle("active", act === c); }
      }
      function activate(c) {
        var old = act; act = c; fresh = !!(c && c.value);
        if (old && old !== c) { paint(old); if (old.map) K.blink(old.r, false); }
        if (c) { paint(c); if (c.map) K.blink(c.r, !c.value); }
      }
      function key(k) {
        if (!act) activate(cells[0]);
        var c = act;
        if (/^[0-9]$/.test(k)) {
          if (fresh) { c.value = ""; fresh = false; }
          if (c.value.length >= 2) { if (!c.map) { c.el.classList.remove("bump"); void c.el.offsetWidth; c.el.classList.add("bump"); } return; }
          c.value = c.value === "0" ? k : c.value + k;
        } else if (k === "del") { fresh = false; c.value = c.value.slice(0, -1); }
        else return;
        paint(c); if (c.map) K.blink(c.r, !c.value);
        if (!c.map) K.changed();
      }

      K.frame(function (dt) {
        if (!ru.drag) {
          var f = K.reduced ? 1 : 1 - Math.pow(0.8, dt / 16);
          ru.x += (ru.tx - ru.x) * f; ru.y += (ru.ty - ru.y) * f; ru.a += (ru.ta - ru.a) * f;
          if (Math.abs(ru.tx - ru.x) < 0.2 && Math.abs(ru.ty - ru.y) < 0.2 && Math.abs(ru.ta - ru.a) < 0.05) { ru.x = ru.tx; ru.y = ru.ty; ru.a = ru.ta; }
        }
        paintRuler();
      });
      var driving = [];
      return {
        reset: function (initial) {
          K.select(null);
          ru.tx = HOME.x; ru.ty = HOME.y; ru.ta = 0; if (initial) { ru.x = HOME.x; ru.y = HOME.y; ru.a = 0; paintRuler(); }
          setOn(null);
          cells.forEach(function (c) { if (c.map) { c.value = ""; K.blink(c.r, false); paint(c); } });
          buses.forEach(function (b) { b.m.set(b.x0, b.y0); });
          if (initial) {
            var sv = K.saved && typeof K.saved === "object" ? K.saved : {};
            keys.forEach(function (k) { sums[k].value = sv[sumId[k]] != null ? String(sv[sumId[k]]) : ""; paint(sums[k]); });
            pick = keys.indexOf(sv[pickId]) >= 0 ? sv[pickId] : null; paintPick();
            K.cue([rIn]);
          }
          activate(segs[0].cell);
        },
        destroy: function () { unbind(); },
        getValue: function () { var o = {}; keys.forEach(function (k) { o[sumId[k]] = sums[k].value; }); o[pickId] = pick || ""; return o; },
        isComplete: function () { return keys.every(function (k) { return sums[k].value !== ""; }) && !!pick; },
        played: function () {   // hai xe chạy theo tuyến của mình tới B
          buses.forEach(function (b, i) {
            var pts = [A, apex[i], B], j = 0;
            (function go() { if (j >= pts.length) return; var p = pts[j++]; b.m.to(p.x, p.y - 4, { arc: 0 }); K.later(go, K.reduced ? 0 : 340); })();
          });
        },
        state: function () {
          return { U: U, A: A, B: B, apex: apex, home: HOME, ruler: { x: +ru.x.toFixed(1), y: +ru.y.toFixed(1), a: +ru.a.toFixed(1), on: ru.on ? ru.on.id : null },
            segs: segs.map(function (s) { return { id: s.id, a: s.a, b: s.b, len: s.len, mm: +(Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) / U).toFixed(3), box: s.cell.value }; }),
            act: act ? act.id : null, pick: pick, sel: K.sel, sums: keys.map(function (k) { return sums[k].value; }) };
        }
      };
    }
  });
})();
