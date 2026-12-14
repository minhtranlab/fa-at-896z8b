/* 🎨 #58A · kind "dien_o" – ĐIỀN SỐ VÀO Ô TRỐNG (DAC-TA-L1 vòng 6; mẫu mau-L1-game.html dienO).
   JSON: type choice (4 thẻ số) + play {"kind":"dien_o"}; figure g.bieu-thuc[data-expr] gồm text.ex[data-t] + rect.o-trong theo đúng thứ tự trái → phải
   (vd "☐ + 1 = 4", "1 + ☐ = 3 + 6", "4 + ☐ > 9 − 2").
   · biểu thức to, ô NÉT ĐỨT; 4 THẺ SỐ TRÒN (vàng) trên khay dưới; CHẠM thẻ → bay vòng cung vào ô (ô nét đứt biến mất); chạm lại → về khay.
     Chạm thẻ khác → thẻ cũ về, thẻ mới vào. Kéo cũng được (thả gần ô → vào). Đáp án = id thẻ (như câu chọn cũ).
   · không báo đúng/sai. Mở câu: 4 thẻ loé vàng. ↻: thẻ về khay (bỏ chọn). Sau Xong: thẻ trong ô nảy.
   ── #71 MỞ RỘNG (đề chính Ôn tập HK1 câu 3): type multi_number + play {"kind":"dien_o", "rows":[["☐","+","☐","+","5","=","10"],["4","+","☐","−","☐","=","6"]],
      "cards":[2,3,4,5,6,7,8,9]}; blanks theo thứ tự ô ☐ từ trên xuống, trái sang phải (a1, a2, b1, b2).
   · nhiều dòng (a) b) …), nhiều ô nét đứt, khay 8 thẻ số tròn. Chạm thẻ → bay vào Ô KẾ TIẾP còn trống (ô kế tiếp nhấp nháy); chạm thẻ trong ô → về khay.
     Kéo cũng được (thả gần ô nào → vào ô đó; ô đã có thẻ → thẻ cũ về khay). MỖI THẺ DÙNG 1 LẦN (E2): thẻ đi rồi để lại chỗ nét đứt trên khay.
   · giá trị = multi_number {a1:"2", a2:"3", b1:"6", b2:"4"} (ô trống = ""); máy chấm theo danh sách cặp đúng (📝 #73, E2). ↻: mọi thẻ về khay. */
(function () {
  "use strict";
  function tidy(s) { return String(s || "").replace(/-/g, "−").replace(/\s*([+−×:=<>])\s*/g, " $1 ").replace(/\s+/g, " ").trim(); }
  function tokens(q) {
    var d = new DOMParser().parseFromString((q.figure && q.figure.svg) || "<svg/>", "image/svg+xml"), g = d.querySelector(".bieu-thuc");
    if (g) {
      var out = [];
      Array.prototype.forEach.call(g.children, function (n) {
        if (n.classList.contains("o-trong")) out.push("☐");
        else if (n.tagName.toLowerCase() === "text") out.push(tidy(n.getAttribute("data-t") || n.textContent));
      });
      if (out.indexOf("☐") >= 0) return out;
      var ex = g.getAttribute("data-expr");
      if (ex) return ex.split("☐").reduce(function (a, s, i) { if (i) a.push("☐"); if (tidy(s)) a.push(tidy(s)); return a; }, []);
    }
    throw new Error("dien_o: hình thiếu biểu thức có ô trống");
  }
  /* ---------- #71: nhiều dòng, nhiều ô, khay 8 thẻ dùng 1 lần ---------- */
  function isMulti(q) { return !!q && q.type === "multi_number" && !!(q.play && q.play.rows && q.play.rows.length); }
  var MW = 600, MH = 384, MHT = 540;   // MHT: đt dọc – khay 2 hàng × 4 thẻ, thẻ to hơn (chọn theo màn lúc mở câu)
  function tallNow() { return !!(window.matchMedia && matchMedia("(orientation: portrait)").matches); }
  function buildMulti(K) {
    var tall = K.H > MH, MH2 = K.H;
    var q = K.q, P = K.play, svg = K.svg, el = K.el, ids = (q.blanks || []).map(function (b) { return b.id; });
    var nBox = P.rows.reduce(function (a, r) { return a + r.filter(function (t) { return t === "☐"; }).length; }, 0);
    if (ids.length < nBox) throw new Error("dien_o: thiếu ô (blanks)");
    el("rect", { x: 0, y: 0, width: MW, height: MH2, fill: "--p-paper", "data-bg": 1 }, svg);
    /* dòng: chữ/số to, ô nét đứt 76×76 */
    var BW = 76, boxes = [], k = 0, rowY = P.rows.length > 2 ? 64 : tall ? 118 : 112, rowH = P.rows.length > 2 ? 78 : tall ? 124 : 102;
    function tw(t) { return t === "☐" ? BW + 10 : Math.max(46, String(t).length * 30 + 12); }
    P.rows.forEach(function (r, i) {
      var cy = rowY + i * rowH, w = r.reduce(function (a, t) { return a + tw(t); }, 0), x = 336 - w / 2;
      K.text(svg, x - 40, cy + 12, String.fromCharCode(97 + i) + ")", { "font-size": 32, fill: "#8a7a9e" });
      r.forEach(function (t) {
        var ww = tw(t);
        if (t === "☐") {
          var g = el("g", { "class": "do-box", "data-b": ids[k] }, svg);
          var rc = el("rect", { x: x + 5, y: cy - BW / 2, width: BW, height: BW, rx: 16, fill: "#fff", stroke: "#4a56b8", "stroke-width": 3.5, "stroke-dasharray": "9 7" }, g);
          boxes.push({ id: ids[k++], x: x + ww / 2, y: cy, g: g, r: rc, card: null });
        } else K.text(svg, x + ww / 2, cy + 16, String(t).replace(/-/g, "−"), { "font-size": 48 });
        x += ww;
      });
    });
    /* khay + thẻ */
    var cs = (P.cards && P.cards.length ? P.cards : [2, 3, 4, 5, 6, 7, 8, 9]).map(String), n = cs.length;
    var per = tall ? Math.ceil(n / 2) : n, nr = tall ? 2 : 1, gap = tall ? Math.min(124, 540 / per) : Math.min(70, 540 / n), CR = tall ? 38 : 30, RH = tall ? 96 : 0;
    var TY = MH2 - 62 - (nr - 1) * RH;
    el("rect", { x: 300 - (per * gap) / 2 - 14, y: TY - CR - 16, width: per * gap + 28, height: 2 * CR + 32 + (nr - 1) * RH, rx: 22, fill: "#EEF0FF", stroke: "#c9c3e6", "stroke-width": 3, "data-bg": 1 }, svg);
    var cards = cs.map(function (t, i) {
      var row = Math.floor(i / per), hx = 300 + (i % per - (Math.min(per, n - row * per) - 1) / 2) * gap, hy = TY + row * RH;
      el("circle", { cx: hx, cy: hy, r: CR - 1, fill: "none", stroke: "#c9c3e6", "stroke-width": 3, "stroke-dasharray": "6 6", "data-bg": 1 }, svg);
      var g = el("g", { "class": "pl-card", "data-v": t }, svg);
      el("circle", { r: CR, fill: "#FCB515", stroke: "#fff", "stroke-width": 4 }, g);
      K.text(g, 0, CR * 0.47, t, { "font-size": CR * 1.27, fill: "#0b1035" });
      var o = { t: t, g: g, home: { x: hx, y: hy }, box: null, m: K.mover(g, hx, hy) };
      K.drag(g, {
        tap: function () { if (o.box) home(o); else { var b = nextBox(); if (b) put(o, b); else K.pop(g.firstChild); } lay(); },
        start: function () { o.m.drag = true; K.top(g); },
        move: function (p) { o.m.x = p.x; o.m.y = p.y; },
        drop: function (p) {
          o.m.drag = false;
          var best = null, bd = 64; boxes.forEach(function (b) { var d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = b; } });
          if (best) put(o, best); else home(o);
          lay();
        }
      });
      return o;
    });
    function nextBox() { return boxes.filter(function (b) { return !b.card; })[0] || null; }
    function home(o) { if (o.box) { o.box.card = null; o.box = null; } }
    function put(o, b) { if (b.card === o) return; home(o); if (b.card) home(b.card); b.card = o; o.box = b; K.top(o.g); }
    function lay(now) {
      var nx = nextBox();
      boxes.forEach(function (b) { b.r.setAttribute("opacity", b.card ? 0 : 1); K.blink(b.r, b === nx); });
      cards.forEach(function (o) {
        var x2 = o.box ? o.box.x : o.home.x, y2 = o.box ? o.box.y : o.home.y, s2 = o.box ? 34 / CR : 1;
        if (now) o.m.set(x2, y2, s2); else o.m.to(x2, y2, { s: s2 });
      });
      if (!now) K.changed();
    }
    K.cue(cards.map(function (o) { return o.g; }));
    return {
      getValue: function () { var v = {}; boxes.forEach(function (b) { v[b.id] = b.card ? b.card.t : ""; }); return v; },
      isComplete: function () { return boxes.every(function (b) { return !!b.card; }); },
      reset: function (initial) {
        cards.forEach(home);
        if (initial && K.saved && typeof K.saved === "object") boxes.forEach(function (b) {
          var v = K.saved[b.id]; if (v == null || v === "") return;
          var o = cards.filter(function (c) { return !c.box && c.t === String(v); })[0]; if (o) put(o, b);
        });
        lay(!!initial);
      },
      played: function () { boxes.forEach(function (b, i) { if (b.card) K.later(function () { K.pop(b.card.g.firstChild); }, i * 70); }); },
      state: function () { return { boxes: boxes.map(function (b) { return b.card ? b.card.t : ""; }), tray: cards.filter(function (c) { return !c.box; }).length }; }
    };
  }

  Play.register("dien_o", {
    W: 600, H: 340, answer: true,
    size: function (q) { return isMulti(q) ? { W: MW, H: tallNow() ? MHT : MH } : null; },
    build: function (K) {
      if (isMulti(K.q)) return buildMulti(K);
      var q = K.q, svg = K.svg, el = K.el, tk = tokens(q);
      el("rect", { x: 0, y: 0, width: 600, height: 340, fill: "--p-paper", "data-bg": 1 }, svg);
      /* biểu thức: đo chữ (đã gắn vào trang) – chưa đo được thì ước lượng theo số ký tự */
      var ex = el("g", { "class": "do-expr" }, svg), x = 0, box = null, slot = null, BW = 84;
      tk.forEach(function (t) {
        if (t === "☐") { box = el("rect", { x: x, y: 28, width: BW, height: BW, rx: 14, fill: "#fff", stroke: "#9c95c6", "stroke-width": 4, "stroke-dasharray": "8 7" }, ex); slot = x + BW / 2; x += BW + 14; return; }
        var tt = K.text(ex, x, 92, t, { "font-size": 54, "text-anchor": "start" }), w = 0;
        try { w = tt.getComputedTextLength(); } catch (e) {}
        if (!w) w = t.replace(/\s/g, "").length * 30 + (t.split(" ").length - 1) * 14;
        x += w + 14;
      });
      var Wx = x - 14, sc = Math.min(1, 500 / Wx), ox = 300 - Wx * sc / 2 + 20;   // +20: chừa góc ↻
      ex.setAttribute("transform", "translate(" + ox.toFixed(1) + " " + (8 + 70 * (1 - sc)).toFixed(1) + ") scale(" + sc.toFixed(3) + ")");
      var SX = ox + slot * sc, SY = 8 + 70 * (1 - sc) + (28 + BW / 2) * sc;
      el("rect", { x: 70, y: 196, width: 460, height: 120, rx: 24, fill: "#eef0fb", "data-bg": 1 }, svg);
      var cs = q.choices || [], choice = null;
      var cards = cs.map(function (c, i) {
        var g = el("g", { "class": "pl-card", "data-id": c.id }, svg), home = { x: 300 + (i - (cs.length - 1) / 2) * 104, y: 256 };
        el("circle", { r: 40, fill: "#FCB515", stroke: "#fff", "stroke-width": 4 }, g);
        K.text(g, 0, 15, String(c.text), { "font-size": 40 });
        var m = K.mover(g, home.x, home.y), o = { id: c.id, g: g, m: m, home: home };
        K.drag(g, {
          tap: function () { pick(choice === o.id ? null : o.id); },
          start: function () { m.drag = true; K.top(g); },
          move: function (p) { m.x = p.x; m.y = p.y; },
          drop: function (p) { m.drag = false; if (Math.hypot(p.x - SX, p.y - SY) < 90) pick(o.id); else if (choice === o.id) pick(null); else lay(); }
        });
        return o;
      });
      function lay(now) {
        if (box) box.setAttribute("opacity", choice ? 0 : 1);
        cards.forEach(function (o) {
          var on = choice === o.id, x2 = on ? SX : o.home.x, y2 = on ? SY : o.home.y, s2 = on ? 1.05 * Math.max(0.8, sc) : 1;
          if (now) o.m.set(x2, y2, s2); else o.m.to(x2, y2, { s: s2 });
        });
      }
      function pick(id) { choice = id; lay(); K.changed(); var o = cards.filter(function (c) { return c.id === id; })[0]; if (o) K.top(o.g); }
      K.cue(cards.map(function (o) { return o.g; }));
      return {
        getValue: function () { return choice; },
        isComplete: function () { return !!choice; },
        reset: function (initial) {
          choice = initial && cards.some(function (o) { return o.id === K.saved; }) ? K.saved : null;
          lay(!!initial); if (!initial) K.changed();
        },
        played: function () { var o = cards.filter(function (c) { return c.id === choice; })[0]; if (o) K.pop(o.g.firstChild); },
        state: function () { return { choice: choice, boxHidden: !!box && box.getAttribute("opacity") === "0", tokens: tk }; }
      };
    }
  });
})();
