/* 🎨 #58B · kind "chon_so" – lớp 1 CHỌN CÁC SỐ (lớn hơn …, bé hơn …) (DAC-TA-L1 ✅ 13/12 vòng 6; mẫu mau-L1-game.html "chonSo").
   play: {kind:"chon_so"}   loại câu tap + multiple:true (đáp án = tập id, vd ["a","b"] – giữ nguyên JSON 📝)
   · 1 sợi dây ngang; các thẻ số (choices[].text) đứng dưới đất. Chạm thẻ → bay lên TREO dưới dây (có kẹp + sợi treo), chạm lại → rơi xuống.
     Kéo cũng được (thả gần dây = treo, thả dưới = rơi). Cảnh là chỗ trả lời (def.answer – lõi #58A). Không chữ nào ngoài số.
   · Góc trên trái trống cho ↻ (↻ = mọi thẻ về đất, bỏ chọn). Thẻ loé vàng 3 lần khi mở câu. Sau Xong: thẻ đang treo đung đưa. */
(function () {
  "use strict";
  var W = 600, H = 330, ROPE = 96, UP = 168, HOME = 262;
  var CSS =
    "@keyframes l1b-glow{50%{filter:drop-shadow(0 0 7px #FCB515) drop-shadow(0 0 3px #FCB515)}}" +
    ".play-chon-so .l1b-cue{animation:l1b-glow 1.2s ease-in-out 3}" +
    "@media (prefers-reduced-motion:reduce){.play-chon-so .l1b-cue{animation:none}}";

  function cue(K, nodes) {
    if (K.cue) { try { K.cue(nodes); return; } catch (e) {} }
    if (K.reduced) return;
    nodes.forEach(function (n) { n.classList.remove("l1b-cue"); void n.getBBox(); n.classList.add("l1b-cue"); });
    var off = function () { nodes.forEach(function (n) { n.classList.remove("l1b-cue"); }); K.svg.removeEventListener("pointerdown", off, true); };
    K.svg.addEventListener("pointerdown", off, true);
  }

  Play.register("chon_so", {
    W: W, H: H, answer: true,   // #58A: kind tự giữ câu trả lời
    build: function (K) {
      K.style("chon_so", CSS);
      var svg = K.svg, el = K.el, q = K.q, CH = q.choices || [];
      if (CH.length < 2 || CH.length > 7) throw new Error("chon_so: số thẻ lạ");
      var TOI_THIEU = /tất cả/i.test(String(q.prompt || "")) ? 2 : 1;
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FBFAFF", "data-bg": "1" }, svg);
      /* 2 cột + dây (bắt đầu từ x 70: góc trên trái trống cho ↻) */
      el("rect", { x: 62, y: ROPE - 16, width: 10, height: 34, rx: 4, fill: "#a0663a", "data-bg": "1" }, svg);
      el("rect", { x: 528, y: ROPE - 16, width: 10, height: 34, rx: 4, fill: "#a0663a", "data-bg": "1" }, svg);
      el("path", { d: "M67 " + ROPE + " Q300 " + (ROPE + 10) + " 533 " + ROPE, stroke: "#9c95c6", "stroke-width": 5, fill: "none", "stroke-linecap": "round", "data-bg": "1" }, svg);
      el("rect", { x: 20, y: 302, width: 560, height: 8, rx: 4, fill: "#dff2e8", "data-bg": "1" }, svg);
      var step = Math.min(88, 520 / CH.length), sel = {};
      var tiles = CH.map(function (c, i) {
        var x = 300 + (i - (CH.length - 1) / 2) * step;
        var g = el("g", { "data-ov": "so" }, svg);
        var str = el("line", { x1: 0, y1: -36, x2: 0, y2: -60, stroke: "#9c95c6", "stroke-width": 3, opacity: 0 }, g);
        var clip = el("rect", { x: -7, y: -66, width: 14, height: 12, rx: 3, fill: "#F28C38", opacity: 0 }, g);
        var tx = String(c.text), dai = tx.replace(/\s/g, "").length, fs = dai <= 3 ? 40 : dai === 4 ? 30 : 25, hw = dai <= 3 ? 36 : Math.min(42, step / 2 - 2);   /* #187 (duyệt 26/12 K12-L4): số 4 chữ số ("1 001") tràn thẻ, đè viền → chữ nhỏ lại, thẻ rộng hơn */
        el("rect", { x: -hw, y: -36, width: 2 * hw, height: 72, rx: 14, fill: "#fff", stroke: "#c9c3e6", "stroke-width": 4 }, g);
        K.text(g, 0, 10 + fs * 0.13, tx, { "font-size": fs });
        el("rect", { x: -40, y: -40, width: 80, height: 80, fill: "transparent", "class": "pl-hit" }, g);
        var o = { id: c.id, g: g, str: str, clip: clip, home: { x: x, y: HOME }, up: { x: x, y: UP }, p: { x: x, y: HOME }, drag: false };
        K.drag(g, {
          start: function () { o.drag = true; K.top(g); },
          move: function (p) { o.p = { x: p.x, y: p.y }; },
          drop: function (p) { o.drag = false; put(o.id, p.y < (UP + HOME) / 2); },
          tap: function () { put(o.id, !sel[o.id]); }
        });
        return o;
      });
      function put(id, on) {
        if (on) sel[id] = 1; else delete sel[id];
        K.changed();
      }
      K.frame(function (dt) {
        var k = 1 - Math.pow(0.8, dt / 16);
        tiles.forEach(function (o) {
          var t = sel[o.id] ? o.up : o.home;
          if (!o.drag) { o.p.x += (t.x - o.p.x) * k; o.p.y += (t.y - o.p.y) * k; }
          var d = o.drag ? 0 : Math.hypot(t.x - o.p.x, t.y - o.p.y), hang = sel[o.id] && d < 6 && !o.drag;
          var sw = "";   // sau Xong: thẻ đang treo đung đưa quanh điểm treo ~1,2 s
          if (o.sw) { var ts = (performance.now() - o.sw) / 1000; if (ts > 1.2) o.sw = 0; else sw = " rotate(" + (Math.sin(ts * 16) * 9 * (1 - ts / 1.2)).toFixed(1) + " 0 -60)"; }
          o.g.setAttribute("transform", "translate(" + o.p.x.toFixed(1) + " " + (o.p.y - (sel[o.id] ? Math.min(24, d * 0.3) : 0)).toFixed(1) + ")" + sw);
          o.str.setAttribute("opacity", hang ? 1 : 0); o.clip.setAttribute("opacity", hang ? 1 : 0);
        });
      });
      return {
        reset: function (initial) {
          sel = {};
          if (initial) {
            (Array.isArray(K.saved) ? K.saved : []).forEach(function (id) { if (CH.some(function (c) { return c.id === id; })) sel[id] = 1; });
            tiles.forEach(function (o) { if (sel[o.id]) o.p = { x: o.up.x, y: o.up.y }; });
            cue(K, tiles.map(function (o) { return o.g; }));
          } else K.changed();
        },
        getValue: function () { return Object.keys(sel).sort(); },
        isComplete: function () { return Object.keys(sel).length >= TOI_THIEU; },   /* #181 (180-7 ⭐): lời "Chạm vào tất cả …" → Xong sáng khi chọn ≥ 2 */
        played: function () { if (K.reduced) return; var t0 = performance.now(); tiles.forEach(function (o) { o.sw = sel[o.id] ? t0 : 0; }); },
        state: function () { return { sel: Object.keys(sel).sort(), tiles: tiles.map(function (o) { return { id: o.id, x: Math.round(o.p.x), y: Math.round(o.p.y) }; }) }; }
      };
    }
  });
})();
