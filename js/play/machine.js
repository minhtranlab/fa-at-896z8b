/* 🎨 #43B · kind "machine" – câu 6 MÁY BIẾN SỐ chạy xuôi (DAC-TA "Câu 6"; dùng chung câu 19; mẫu mau-tro-choi.html Q6/Q19, Minh OK 12/12 14:49).
   play: {kind:"machine", card:"35"}            (câu 6)   · {kind:"machine", card:"?", out:"60"} (câu 19)
         ops: ["giảm 5 đơn vị","giảm 3 lần"] (không bắt buộc – mặc định đọc text.op trong `figure` cũ của 📝)
   · 2 máy, mỗi máy một màu (máy 1 cam, máy 2 xanh lá), biển tên to bên ngoài nối bằng cột vào máy: "Máy <phép>".
   · ô "số đưa vào" trống; ô "số ra" trống (câu 6) hoặc hiện sẵn `out` (câu 19, #48); thẻ nằm dưới ô "số đưa vào", mũi tên chỉ vào ô.
   · kéo thẻ vào ô "số đưa vào" (hoặc chạm thẻ → chạm ô) → máy chạy, bánh răng quay; thẻ đi qua máy 1 ra thành "?" (KHÔNG hiện số giữa),
     qua máy 2 vẫn "?" (câu 6) hoặc thành `out` (câu 19 – số đề đã cho); dừng ở ô "số ra". ↻ làm lại.
   · #140 (M60): 2 máy đứng PHÍA TRÊN băng chuyền (băng chạy liền bên dưới, không bị che); thẻ đi trên mặt băng, qua dưới miệng máy. */
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function T(x, y, s, size, cls) { return '<text class="pl-txt ' + (cls || "mc-ink") + '" x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="800" text-anchor="middle">' + esc(s) + "</text>"; }
  function gearMk() {
    var t = ""; for (var i = 0; i < 8; i++) t += '<rect class="k-yel" x="-6" y="-31" width="12" height="13" rx="3" transform="rotate(' + i * 45 + ')"/>';
    return '<g class="mc-gear">' + t + '<circle class="k-yel" r="22"/><circle class="k-yeld" r="8"/></g>';
  }
  var CSS =
    ".play-machine .mc-ink{fill:var(--p-ink)} .play-machine .mc-w{fill:var(--c-white)} .play-machine .mc-dim{fill:var(--p-hint)}" +
    ".play-machine .mc-slot{fill:none;stroke:var(--p-hint);stroke-width:3;stroke-dasharray:7 6}" +
    ".play-machine .mc-card rect.mc-face{fill:var(--c-yel);stroke:var(--c-white);stroke-width:4}" +
    ".play-machine .s-greend{stroke:var(--c-green-d)}" +
    ".play-machine .mc-beam{fill:var(--c-yel);opacity:0;pointer-events:none}";

  Play.register("machine", {
    W: 600, H: 340,
    build: function (K) {
      K.style("machine", CSS);
      var P = K.play, svg = K.svg, el = K.el, q = K.q, ops = P.ops;
      if (!ops && q.figure && q.figure.svg) {
        var d = new DOMParser().parseFromString(q.figure.svg, "image/svg+xml");
        ops = Array.prototype.map.call(d.querySelectorAll("text.op"), function (t) { return t.textContent.trim(); });
      }
      if (!ops || (ops.length !== 2 && ops.length !== 1)) throw new Error("máy cần 1 hoặc 2 phép (text.op)");   /* #174: 1 phép → một máy ở giữa (câu L5 Mức 1, 3 trước đây rơi về bản thường) */
      var card0 = String(P.card == null ? "?" : P.card), out = P.out != null ? String(P.out) : null;
      /* bản 7 (#45B, mẫu mau-tro-choi.html): góc trên TRÁI trống cho ↻; băng chuyền CHỈ nằm giữa 2 ô (không chạm mũi tên / ô);
         2 biển tên cách nhau, chữ tự thu cho vừa biển; data-bg = nền, data-ov = khối không được đè nhau (máy kiểm)
         #140 (M60, Minh 19/12): MÁY ĐẶT PHÍA TRÊN BĂNG CHUYỀN – băng chuyền chạy liền một dải bên dưới, không máy nào che/cắt;
         thẻ nằm trên mặt băng, đi QUA DƯỚI miệng máy (miệng máy chiếu tia xuống thẻ khi thẻ đi qua) rồi ra ô "số ra". */
      var IN = 70, OUT = 530, MX = ops.length === 1 ? [300] : [215, 385], BY = 192, HX = IN, HY = 298, BT = BY + 29, m = "";
      m += '<rect data-bg="1" x="0" y="0" width="600" height="340" style="fill:var(--p-paper)"/>';
      m += '<g class="mc-belt"><rect x="118" y="' + BT + '" width="364" height="16" rx="8" style="fill:var(--p-ink)"/>';
      for (var i = 0; i < 9; i++) m += '<circle class="k-line3" cx="' + (134 + i * 41.5).toFixed(1) + '" cy="' + (BT + 8) + '" r="4"/>';
      m += '<rect class="k-line3" x="150" y="' + (BT + 16) + '" width="10" height="22" rx="3"/><rect class="k-line3" x="440" y="' + (BT + 16) + '" width="10" height="22" rx="3"/>';   // 2 chân băng
      m += "</g>";
      [[IN, "số đưa vào", "o-vao"], [OUT, "số ra", "o-ra"]].forEach(function (a) {
        /* #48 (D54, cô Nhung): câu 19 cho sẵn số ra (`out`) → hiện "60" trong ô "số ra" NGAY TỪ ĐẦU (trước chỉ hiện khi thẻ chạy tới) */
        var given = a[2] === "o-ra" && out != null ? T(a[0], BY + 10, out, 30, "mc-ink mc-out") : "";
        m += '<g data-ov="' + a[2] + '"><rect class="mc-slot" x="' + (a[0] - 40) + '" y="' + (BY - 35) + '" width="80" height="70" rx="14"/>' + T(a[0], BY - 46, a[1], 17, "mc-dim") + given + "</g>";
      });
      [["coral", "corald"], ["green", "greend"]].slice(0, ops.length).forEach(function (c, k) {
        var x = MX[k], op = ops[k];
        m += '<line class="s-' + c[1] + '" x1="' + x + '" y1="62" x2="' + x + '" y2="70" stroke-width="6" stroke-linecap="round"/>' +
          '<g data-ov="bien' + k + '"><rect class="k-' + c[0] + ' s-white" stroke-width="4" x="' + (x - 80) + '" y="4" width="160" height="58" rx="14"/>' +
          T(x, 27, "Máy", 16, "mc-w") + T(x, 53, op, 22, "mc-w mc-op") + "</g>" +
          '<path class="mc-beam mc-beam' + k + '" d="M' + (x - 24) + " 160 L" + (x + 24) + " 160 L" + (x + 40) + " " + (BT - 2) + " L" + (x - 40) + " " + (BT - 2) + ' Z"/>' +
          '<g data-ov="may' + k + '"><rect class="k-' + c[0] + " s-" + c[1] + '" stroke-width="5" x="' + (x - 62) + '" y="70" width="124" height="80" rx="16"/>' +
          '<path class="k-' + c[1] + '" d="M' + (x - 34) + " 148 H" + (x + 34) + " L" + (x + 24) + " 160 H" + (x - 24) + ' Z"/>' +   // miệng máy (nhìn xuống băng)
          '<g transform="translate(' + x + ' 110) scale(.9)">' + gearMk() + "</g></g>";
      });
      /* mũi tên từ thẻ chỉ lên ô "số đưa vào" (câu 6 và 19) */
      m += '<g data-ov="mui-ten"><path class="s-coral" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 10" d="M' + HX + " " + (HY - 34) + " V" + (BY + 50) + '"/>' +
        '<path class="s-coral" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M' + (HX - 12) + " " + (BY + 56) + " L" + HX + " " + (BY + 43) + " L" + (HX + 12) + " " + (BY + 56) + '"/></g>';
      var bg = el("g", {}, svg); bg.innerHTML = m;
      var gears = bg.querySelectorAll(".mc-gear"), beams = bg.querySelectorAll(".mc-beam");
      /* chữ phép tính dài ("tăng 12 đơn vị") → thu cỡ chữ cho nằm trọn trong biển (đo lại khi phông đã nạp) */
      function fit() { Array.prototype.forEach.call(bg.querySelectorAll(".mc-op"), function (t) {
        var fs = 22; t.setAttribute("font-size", fs);
        try { while (fs > 14 && t.getComputedTextLength() > 140) { fs -= 1; t.setAttribute("font-size", fs); } } catch (e) {}
      }); }
      fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      var card = el("g", { "class": "mc-card" }, svg);
      card.innerHTML = '<rect class="pl-hit" x="-44" y="-36" width="88" height="72" fill="transparent"/><rect data-ov="the" class="mc-face" x="-34" y="-27" width="68" height="54" rx="12"/>' + T(0, 11, card0, 28);
      var face = card.querySelector(".mc-face"), ct = card.querySelector("text"), st = "wait", t = 0, pos = { x: HX, y: HY };
      var given = bg.querySelector(".mc-out");   // số ra đề cho (câu 19): thẻ chạy tới nơi thì thẻ "là" số đó → ẩn số in sẵn (không 2 số chồng nhau)
      function place() { card.setAttribute("transform", "translate(" + pos.x + " " + pos.y + ")"); }
      function inSlot(p) { return Math.hypot(p.x - IN, p.y - BY) < 85; }
      function run() { K.select(null); face.removeAttribute("data-ov"); st = "run"; t = 0; pos = { x: IN, y: BY }; place(); }
      K.frame(function (dt) {
        if (st !== "run") return;
        t = Math.min(1, t + dt / (K.reduced ? 600 : 2600));
        var x = IN + (OUT - IN) * t; pos = { x: x, y: BY }; place();
        if (x - IN > 145) ct.textContent = "?";
        if (out != null && x - IN > 315) ct.textContent = out;   // #140: đổi số ngay dưới miệng máy 2 (thẻ không còn bị máy che)
        for (var b = 0; b < beams.length; b++) beams[b].style.opacity = Math.abs(x - MX[b]) < 44 ? 0.55 : 0;   // tia từ miệng máy xuống thẻ đang đi qua dưới máy
        for (var i = 0; i < gears.length; i++) gears[i].setAttribute("transform", "rotate(" + (t * 720).toFixed(1) + ")");
        if (t >= 1) { st = "end"; for (var e = 0; e < beams.length; e++) beams[e].style.opacity = 0; if (given) given.style.visibility = "hidden"; }
      });
      K.drag(card, {
        start: function () { if (st === "wait") { K.select(null); K.top(card); } },
        move: function (p) { if (st === "wait") { pos = { x: p.x, y: p.y }; place(); } },
        drop: function (p) { if (st !== "wait") return; if (inSlot(p)) run(); else { pos = { x: HX, y: HY }; place(); } },
        tap: function () { if (st !== "wait") return; if (K.sel === "card") K.select(null); else K.select("card", card); }
      });
      K.onPlace(function (id, p) { if (id === "card" && st === "wait" && inSlot(p)) run(); });
      return {
        reset: function () {
          st = "wait"; t = 0; for (var b = 0; b < beams.length; b++) beams[b].style.opacity = 0; if (given) given.style.visibility = ""; face.setAttribute("data-ov", "the"); ct.textContent = card0; pos = { x: HX, y: HY }; place();
          for (var i = 0; i < gears.length; i++) gears[i].removeAttribute("transform");
        },
        state: function () { return st; }   // chỉ cho máy kiểm
      };
    }
  });
})();
