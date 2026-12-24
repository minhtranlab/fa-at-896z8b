/* 🎨 #58B · kind "quy_luat" – lớp 1 HÌNH THEO QUY LUẬT (DAC-TA-L1 ✅ 13/12; mẫu mau-L1-game.html "quyLuat").
   play: {kind:"quy_luat"}   loại câu tap (đáp án = id thẻ hình, giữ nguyên JSON 📝)
   · dãy hình đọc từ `figure`: .shp[data-shape] (tron / vuong / tamgiac) theo thứ tự trái → phải, ô ? = rect.hoi.
   · thẻ hình đọc từ choices[].svg .shp[data-shape]. Hình nằm dưới đất; chạm → bay vòng cung lên ô ?; chạm lại → về. Kéo cũng được.
   · KHÔNG loé sáng (DAC-TA). Không chữ nào trong cảnh. Góc trên trái trống cho ↻. Sau Xong: dãy hình nhảy sóng. */
(function () {
  "use strict";
  var W = 600, H = 370;
  var CSS =
    ".play-quy-luat .ql-hop{transform-box:fill-box;transform-origin:bottom;animation:ql-hop .45s ease-in-out 2}" +
    "@keyframes ql-hop{50%{transform:translateY(-22px)}}" +
    "@media (prefers-reduced-motion:reduce){.play-quy-luat .ql-hop{animation:none}}";

  function cx(n) {
    if (n.tagName === "circle") return +n.getAttribute("cx");
    if (n.tagName === "rect") return +n.getAttribute("x") + (+n.getAttribute("width") || 0) / 2;
    var p = (n.getAttribute("points") || "").trim().split(/[\s,]+/).map(Number), s = 0, k = 0;
    for (var i = 0; i < p.length; i += 2) { s += p[i]; k++; }
    return k ? s / k : 0;
  }
  function shapesOf(svgText) {
    if (!svgText) return [];
    var d = new DOMParser().parseFromString(svgText, "image/svg+xml");
    return Array.prototype.map.call(d.querySelectorAll(".shp[data-shape]"), function (n) { return { k: n.getAttribute("data-shape"), x: cx(n) }; })
      .sort(function (a, b) { return a.x - b.x; }).map(function (o) { return o.k; });
  }
  function shp(K, p, k) {
    var g = K.el("g", {}, p), el = K.el;
    if (k === "vuong") el("rect", { x: -26, y: -26, width: 52, height: 52, rx: 4, fill: "#6FD3FF", stroke: "#3a9fcc", "stroke-width": 4 }, g);
    else if (k === "tamgiac") el("path", { d: "M0 -30 L30 24 L-30 24Z", fill: "#7fcf9e", stroke: "#3E9474", "stroke-width": 4, "stroke-linejoin": "round" }, g);
    else el("circle", { r: 28, fill: "#FF9F86", stroke: "#D9573A", "stroke-width": 4 }, g);
    return g;
  }

  /* ---------- #72 (đề chính L1 câu 10): TREO TRÁI CÂY theo quy luật – play.fruit / play.seq (định dạng thiet-ke/tro-choi/DINH-DANG-72.md)
     play: {kind:"quy_luat", fruit:true, seq:["tao","nho","nho",…], tray:["tao","dao","nho","chanh","le"]}   loại câu drag_place
     slots[] = các móc trống (theo thứ tự), items[] = loại quả. value {m10:["tao"], m11:["nho"], …} (một loại quả dùng được nhiều móc).
     · dây 12 móc: quả đã treo sẵn + móc trống viền xanh nét đứt (móc trống kế tiếp nhấp nháy). Khay quả dưới (loé lúc mở câu, dây không loé).
     · CHẠM quả ở khay → một quả GIỐNG HỆT bay vào móc trống kế tiếp; KÉO quả ở khay → thả vào móc trống nào cũng được (móc đã có quả → thay).
     · chạm quả con đã treo → bay về khay (biến mất). ↻ → bỏ hết quả con đã treo. Không chữ. Sau Xong: cả dây quả nhảy sóng. */
  var FRUIT = {
    tao: function (K, p) { var e = K.el; e("path", { d: "M0 -12 Q-20 -22 -21 0 Q-19 22 0 19 Q19 22 21 0 Q20 -22 0 -12Z", fill: "#FF5A4E", stroke: "#C73A30", "stroke-width": 3 }, p); e("path", { d: "M0 -12 q-1 -8 4 -12", stroke: "#7a5a1a", "stroke-width": 3, fill: "none" }, p); e("path", { d: "M3 -16 q9 -7 14 -1 q-8 5 -14 1Z", fill: "#58B592" }, p); },
    nho: function (K, p) { var e = K.el; [[-9, -8], [0, -8], [9, -8], [-5, 2], [5, 2], [0, 12]].forEach(function (c) { e("circle", { cx: c[0], cy: c[1], r: 6.5, fill: "#8E5BC9", stroke: "#5E3A8E", "stroke-width": 2 }, p); }); e("path", { d: "M0 -14 v-8", stroke: "#7a5a1a", "stroke-width": 3 }, p); e("path", { d: "M1 -18 q8 -6 12 0 q-7 4 -12 0Z", fill: "#58B592" }, p); },
    dao: function (K, p) { var e = K.el; e("path", { d: "M0 -16 Q-20 -18 -19 2 Q-16 20 0 18 Q16 20 19 2 Q20 -18 0 -16Z", fill: "#FFB38A", stroke: "#E07C52", "stroke-width": 3 }, p); e("path", { d: "M0 -15 Q-6 0 0 17", stroke: "#E07C52", "stroke-width": 2, fill: "none" }, p); e("path", { d: "M0 -16 q6 -9 13 -6 q-6 6 -13 6Z", fill: "#58B592" }, p); },
    chanh: function (K, p) { var e = K.el; e("ellipse", { rx: 20, ry: 14, fill: "#FFE75A", stroke: "#CDB52A", "stroke-width": 3 }, p); e("path", { d: "M-20 0 l-5 0 M20 0 l5 0", stroke: "#CDB52A", "stroke-width": 4, "stroke-linecap": "round" }, p); e("ellipse", { cx: -6, cy: -4, rx: 5, ry: 3, fill: "#fff", opacity: 0.5 }, p); },
    le: function (K, p) { var e = K.el; e("path", { d: "M0 -18 Q-9 -18 -9 -6 Q-19 4 -15 14 Q-9 22 0 21 Q9 22 15 14 Q19 4 9 -6 Q9 -18 0 -18Z", fill: "#C8DC5A", stroke: "#8FA332", "stroke-width": 3 }, p); e("path", { d: "M0 -18 q1 -7 4 -9", stroke: "#7a5a1a", "stroke-width": 3, fill: "none" }, p); },
    chuoi: function (K, p) { var e = K.el; e("path", { d: "M-14 -20 Q-22 6 2 20 Q18 22 20 15 Q2 12 -4 -18Z", fill: "#FFD84A", stroke: "#C9A21A", "stroke-width": 3, "stroke-linejoin": "round" }, p); },
    cam: function (K, p) { var e = K.el; e("circle", { r: 19, fill: "#FFA53D", stroke: "#D9822B", "stroke-width": 3 }, p); e("path", { d: "M0 -18 q8 -10 16 -5 q-8 8 -16 5Z", fill: "#58B592" }, p); }
  };
  var ALIAS = { apple: "tao", grape: "nho", peach: "dao", lemon: "chanh", pear: "le", banana: "chuoi", orange: "cam" };
  function fk(k) { k = String(k || "").toLowerCase(); return FRUIT[k] ? k : ALIAS[k] || k; }
  function isFruit(q) { var p = (q && q.play) || {}; return !!(p.fruit || Array.isArray(p.seq)); }

  function buildFruit(K) {
    var FW = 900, svg = K.svg, el = K.el, q = K.q, P = K.play;
    K.style("quy_luat_tc", ".play-quy-luat .play-svg.qt-svg{touch-action:none}.play-quy-luat .qt-hop{transform-box:fill-box;transform-origin:top;animation:qt-hop .45s ease-in-out 2}@keyframes qt-hop{50%{transform:translateY(-18px)}}@media (prefers-reduced-motion:reduce){.play-quy-luat .qt-hop{animation:none}}");
    svg.classList.add("qt-svg");
    var seq = (P.seq || []).map(fk);
    var slotIds = (q.slots || []).map(function (s) { return s.id; });
    var nHooks = Math.max(+P.hooks || 0, seq.length + slotIds.length);
    if (seq.length < 2 || !slotIds.length || nHooks > 14) throw new Error("quy_luat trái cây: thiếu seq / slots");
    /* móc trống: play.blank (chỉ số móc, đề chính L1CH-10: [9,10,11]) – không có thì các móc cuối */
    var blankAt = Array.isArray(P.blank) && P.blank.length === slotIds.length ? P.blank.map(Number) : slotIds.map(function (x, j) { return nHooks - slotIds.length + j; });
    var itemIds = (q.items || []).map(function (it) { return it.id; });
    var trayKinds = (P.tray || itemIds).map(fk).filter(function (k) { return FRUIT[k]; });
    var idOf = {}; trayKinds.forEach(function (k, i) { var raw = (P.tray || itemIds)[i]; idOf[k] = itemIds.indexOf(raw) >= 0 ? raw : (itemIds.filter(function (x) { return fk(x) === k; })[0] || raw); });
    function kindOfId(id) { var r = null; Object.keys(idOf).forEach(function (k) { if (idOf[k] === id) r = k; }); return r || fk(id); }
    /* #72: đt dọc (K.W 600) → dây chia 2 hàng (6 móc/hàng), khay dưới; ngang → 1 dây 12 móc như mẫu q10 */
    var PT = K.W === 600, FH = K.H, perRow = PT ? Math.ceil(nHooks / 2) : nHooks, TRY = PT ? 470 : 346;
    FW = K.W;
    el("rect", { x: 0, y: 0, width: FW, height: FH, fill: "#FFF7EC", "data-bg": 1 }, svg);
    var step = PT ? Math.min(80, 400 / Math.max(1, perRow - 1)) : Math.min(66, 760 / (nHooks - 1));
    var X = function (i) { var c = i % perRow; return (PT ? 310 : FW / 2) + (c - (perRow - 1) / 2) * step; };
    var Yr = function (i) { var r = Math.floor(i / perRow), c = i % perRow; return (PT ? 70 + r * 170 : 64) + Math.sin(c / Math.max(1, perRow - 1) * Math.PI) * (PT ? 22 : 34); };
    for (var rr = 0; rr * perRow < nHooks; rr++) {
      var a0 = rr * perRow, a1 = Math.min(nHooks, a0 + perRow) - 1, y0 = PT ? 66 + rr * 170 : 60;
      var rope = "M" + (X(a0) - (PT ? 24 : 40)) + " " + y0;
      for (var i = a0; i <= a1; i++) rope += " L" + X(i) + " " + Yr(i).toFixed(1);
      el("path", { d: rope + " L" + (X(a1) + (PT ? 24 : 40)) + " " + y0, stroke: "#B5714E", "stroke-width": 4, fill: "none", "data-ov": "day" + (rr ? "-" + (rr + 1) : "") }, svg);
    }
    var hooks = [], fixedG = [], si = 0;
    for (var h = 0; h < nHooks; h++) {
      var hx = X(h), hy = Yr(h), bi = blankAt.indexOf(h);
      if (bi < 0 && si >= seq.length) continue;
      el("line", { x1: hx, y1: hy, x2: hx, y2: hy + 24, stroke: "#B5714E", "stroke-width": 2.5 }, svg);
      if (bi < 0) {
        var gw = el("g", { transform: "translate(" + hx + " " + (hy + 56) + ") scale(1.2)", "data-ov": "qua-" + h }, svg), gi = el("g", {}, gw);
        (FRUIT[seq[si++]] || FRUIT.tao)(K, gi); fixedG.push(gi);
      } else {
        var ring = el("circle", { cx: hx, cy: hy + 52, r: 26, fill: "#fff", "fill-opacity": 0.6, stroke: "#4C8DF0", "stroke-width": 4, "stroke-dasharray": "7 6" }, svg);
        hooks.push({ id: slotIds[bi], x: hx, y: hy + 56, ring: ring, fruit: null, at: h });
      }
    }
    hooks.sort(function (a, b) { return a.at - b.at; });
    /* #180 (RA-HOC-SINH-179 #3): bé "chạm vật rồi chạm ô muốn đặt" – vật vừa chạm-đặt nhớ 3 giây: chạm ô trống khác → vật chuyển sang ô đó */
    var vua = null;
    function vuaDat() { return vua && Date.now() - vua.t < 3000 && vua.c.hook && !vua.c.gone ? vua.c : null; }
    hooks.forEach(function (o) { o.ring.style.pointerEvents = "all"; o.ring.addEventListener("click", function () { var v = vuaDat(); vua = null; if (v && !o.fruit) hang(o, v); }); });
    /* khay */
    if (PT) el("rect", { x: 24, y: TRY - 60, width: 552, height: 120, rx: 24, fill: "#F4E2C6", stroke: "#D9B98A", "stroke-width": 3, "data-bg": 1 }, svg);
    else el("rect", { x: 130, y: 286, width: 640, height: 120, rx: 24, fill: "#F4E2C6", stroke: "#D9B98A", "stroke-width": 3, "data-bg": 1 }, svg);
    var tgap = PT ? Math.min(106, 440 / Math.max(1, trayKinds.length - 1)) : Math.min(116, 520 / Math.max(1, trayKinds.length - 1));
    var tray = trayKinds.map(function (k, j) {
      var tx = FW / 2 + (j - (trayKinds.length - 1) / 2) * tgap, gw = el("g", { transform: "translate(" + tx + " " + TRY + ") scale(1.35)" }, svg);
      var gi = el("g", { "data-ov": "khay-" + k }, gw); FRUIT[k](K, gi);
      el("circle", { r: 34, fill: "transparent", "class": "pl-hit" }, gw);
      var t = { k: k, id: idOf[k], x: tx, y: TRY, g: gw, gi: gi };
      var copy = null;
      K.drag(gw, {
        start: function () { K.select(null); copy = spawn(k, tx, TRY); copy.m.drag = true; },
        move: function (p) { if (copy) { copy.m.x = copy.m.tx = p.x; copy.m.y = copy.m.ty = p.y; } },
        drop: function () {
          if (!copy) return; var c = copy, p = { x: c.m.x, y: c.m.y }; copy = null; c.m.drag = false;
          var best = null, bd = 70;
          hooks.forEach(function (o) { var d = Math.hypot(p.x - o.x, p.y - o.y); if (d < bd) { bd = d; best = o; } });
          if (best) hang(best, c); else home(c);
        },
        tap: function () { var o = hooks.filter(function (x) { return !x.fruit; })[0]; if (!o) return; var c = spawn(k, tx, TRY); hang(o, c); K.pop(gi); vua = { c: c, t: Date.now() }; }
      });
      return t;
    });
    function spawn(k, x, y) {
      var g = el("g", {}, svg), gi = el("g", { "data-ov": "treo-" + k }, g);
      FRUIT[k](K, gi); el("circle", { r: 30, fill: "transparent", "class": "pl-hit" }, g);
      var c = { k: k, g: g, gi: gi, m: K.mover(g, x, y, { s: 1.35 }), hook: null };
      K.top(g);
      K.drag(g, {
        start: function () { if (c.hook) { c.hook.fruit = null; c.hook = null; mark(); } c.m.drag = true; K.top(g); },
        move: function (p) { c.m.x = c.m.tx = p.x; c.m.y = c.m.ty = p.y; },
        drop: function () {
          c.m.drag = false; var p = { x: c.m.x, y: c.m.y }, best = null, bd = 70;
          hooks.forEach(function (o) { var d = Math.hypot(p.x - o.x, p.y - o.y); if (d < bd) { bd = d; best = o; } });
          if (best) hang(best, c); else home(c);
        },
        tap: function () {
          var v = vuaDat(); vua = null;
          if (v === c) return;   /* #180: chạm vật rồi chạm đúng ô nó vừa treo → giữ (trước: bị gỡ về khay) */
          if (v && c.hook) { hang(c.hook, v); return; }   // chạm ô đang treo vật khác → vật vừa đặt treo vào ô đó (vật cũ về khay)
          if (c.hook) { c.hook.fruit = null; c.hook = null; } home(c); }
      });
      return c;
    }
    function home(c) {
      if (c.hook) { c.hook.fruit = null; c.hook = null; }
      var t = tray.filter(function (x) { return x.k === c.k; })[0] || { x: FW / 2, y: TRY };
      c.m.to(t.x, t.y, { s: 1.35 }); c.gone = true;
      K.later(function () { if (c.g.parentNode) c.g.parentNode.removeChild(c.g); }, K.reduced ? 0 : 520);
      mark(); K.changed();
    }
    function hang(o, c, now) {
      if (o.fruit && o.fruit !== c) home(o.fruit);
      if (c.hook && c.hook !== o) c.hook.fruit = null;
      o.fruit = c; c.hook = o;
      if (now) c.m.set(o.x, o.y, 1.2); else c.m.to(o.x, o.y, { s: 1.2, arc: 50 });
      mark(); if (!now) K.changed();
    }
    function mark() {
      var next = hooks.filter(function (o) { return !o.fruit; })[0];
      hooks.forEach(function (o) { o.ring.setAttribute("opacity", o.fruit ? 0 : 1); K.blink(o.ring, o === next); });
    }
    function clearAll(now) {
      hooks.forEach(function (o) {
        var c = o.fruit; if (!c) return; o.fruit = null; c.hook = null;
        if (now) { if (c.g.parentNode) c.g.parentNode.removeChild(c.g); } else home(c);
      });
      mark();
    }
    return {
      reset: function (initial) {
        K.select(null);
        if (initial) {
          clearAll(true);
          var sv = K.saved && typeof K.saved === "object" ? K.saved : {};
          hooks.forEach(function (o) { var v = sv[o.id], id = Array.isArray(v) ? v[0] : v; if (id) { var k = kindOfId(id); if (FRUIT[k]) hang(o, spawn(k, o.x, o.y), true); } });
          if (!hooks.some(function (o) { return o.fruit; })) K.cue(tray.map(function (t) { return t.gi; }));
        } else { clearAll(false); K.changed(); }
        mark();
      },
      getValue: function () { var v = {}; hooks.forEach(function (o) { v[o.id] = o.fruit ? [idOf[o.fruit.k] || o.fruit.k] : []; }); return v; },
      isComplete: function () { return hooks.every(function (o) { return !!o.fruit; }); },
      played: function () {
        var list = fixedG.concat(hooks.filter(function (o) { return o.fruit; }).map(function (o) { return o.fruit.gi; }));
        list.forEach(function (g, j) { g.classList.remove("qt-hop"); g.style.animationDelay = j * 70 + "ms"; void g.getBBox(); g.classList.add("qt-hop"); });
      },
      state: function () {
        return { fruit: true, seq: seq, hooks: hooks.map(function (o) { return { id: o.id, x: Math.round(o.x), y: Math.round(o.y), k: o.fruit ? o.fruit.k : null }; }),
          tray: tray.map(function (t) { return { k: t.k, id: t.id, x: Math.round(t.x), y: t.y }; }) };
      }
    };
  }

  Play.register("quy_luat", {
    W: W, H: H, answer: true,   // #58A: kind tự giữ câu trả lời
    size: function (q) {   // #72: trái cây = cảnh rộng (đt dọc: cảnh dọc 600×560, dây 2 hàng)
      if (!isFruit(q)) return null;
      return window.matchMedia && matchMedia("(orientation: portrait) and (max-width: 700px)").matches ? { W: 600, H: 560 } : { W: 900, H: 430 };
    },
    build: function (K) {
      if (isFruit(K.q)) return buildFruit(K);   // #72
      K.style("quy_luat", CSS);
      var svg = K.svg, el = K.el, q = K.q;
      var seq = shapesOf(q.figure && q.figure.svg);
      var CH = (q.choices || []).map(function (c) { return { id: c.id, k: shapesOf(c.svg)[0] }; }).filter(function (c) { return c.k; });
      if (seq.length < 2 || seq.length > 7 || CH.length < 2) throw new Error("quy_luat: không đọc được hình");
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": "1" }, svg);
      /* hàng dãy hình + ô ? (nét đứt) ở cuối */
      el("rect", { x: 20, y: 98, width: 560, height: 96, rx: 20, fill: "#fff", stroke: "#DCD8F0", "stroke-width": 4, "data-bg": "1" }, svg);
      var nAll = seq.length + 1, step = Math.min(77, 480 / (nAll - 1)), x0 = 536 - (nAll - 1) * step;
      var seqG = seq.map(function (k, i) {
        var o = el("g", { transform: "translate(" + (x0 + i * step) + " 146)", "data-ov": "day" }, svg);
        var g = shp(K, o, k); g.classList.add("ql-bn"); return g;
      });
      var ring = el("rect", { x: 500, y: 110, width: 72, height: 72, rx: 12, fill: "none", stroke: "#9c95c6", "stroke-width": 4, "stroke-dasharray": "8 7" }, svg);
      var slot = { x: 536, y: 146 };
      /* thẻ hình dưới đất */
      el("rect", { x: 90, y: 252, width: 420, height: 100, rx: 24, fill: "#eef0fb", "data-bg": "1" }, svg);
      var gap = Math.min(120, 330 / Math.max(1, CH.length - 1));
      var sel = null;
      var cards = CH.map(function (c, i) {
        var g = el("g", { "data-ov": "the" }, svg);
        shp(K, g, c.k);
        el("circle", { r: 40, fill: "transparent", "class": "pl-hit" }, g);
        var home = { x: 300 + (i - (CH.length - 1) / 2) * gap, y: 302 };
        var o = { id: c.id, g: g, home: home, p: { x: home.x, y: home.y }, drag: false };
        K.drag(g, {
          start: function () { o.drag = true; K.top(g); },
          move: function (p) { o.p = { x: p.x, y: p.y }; },
          drop: function (p) { o.drag = false; if (Math.hypot(p.x - slot.x, p.y - slot.y) < 70) choose(o.id); else if (sel === o.id) choose(null); },
          tap: function () { choose(sel === o.id ? null : o.id); }
        });
        return o;
      });
      function choose(id) { sel = id; K.changed(); }
      K.frame(function (dt) {
        var k = 1 - Math.pow(0.78, dt / 16);
        cards.forEach(function (o) {
          var t = sel === o.id ? slot : o.home;
          if (!o.drag) { o.p.x += (t.x - o.p.x) * k; o.p.y += (t.y - o.p.y) * k; }
          var d = o.drag ? 0 : Math.hypot(t.x - o.p.x, t.y - o.p.y);
          o.g.setAttribute("transform", "translate(" + o.p.x.toFixed(1) + " " + (o.p.y - Math.min(50, d * 0.3)).toFixed(1) + ")");
        });
        ring.setAttribute("opacity", sel ? 0 : 1);
      });
      return {
        reset: function (initial) {
          if (initial) { sel = CH.some(function (c) { return c.id === K.saved; }) ? K.saved : null; cards.forEach(function (o) { if (o.id === sel) o.p = { x: slot.x, y: slot.y }; }); }
          else choose(null);
        },
        getValue: function () { return sel; },
        isComplete: function () { return !!sel; },
        played: function () {
          var list = seqG.slice(), on = cards.filter(function (o) { return o.id === sel; })[0];
          if (on) list.push(on.g.firstChild);
          list.forEach(function (g, i) { g.classList.remove("ql-hop"); g.style.animationDelay = i * 90 + "ms"; void g.getBBox(); g.classList.add("ql-hop"); });
        },
        state: function () { return { sel: sel, seq: seq, cards: cards.map(function (o) { return { id: o.id, x: Math.round(o.p.x), y: Math.round(o.p.y) }; }) }; }
      };
    }
  });
})();
