/* 🎨 #58B · kind "hinh_so" – lớp 1 HÌNH GIỐNG NHAU LÀ SỐ GIỐNG NHAU (DAC-TA-L1 ✅ 13/12; mẫu mau-L1-game.html "hinh3").
   play: {kind:"hinh_so"}   loại câu multi_number (b1 tròn · b2 vuông · b3 tam giác – giữ nguyên JSON 📝, điểm từng ô do 📝 chia)
   Kind HTML (def.html – lõi #58A): không cảnh SVG, không ↻ (không có gì để làm lại).
   · Thẻ sáng trên: 3 phép tính bằng hình, đọc từ `figure` g.pheq[data-a][data-b][data-sum] (○ + ○ = 4 …).
   · Dưới VẠCH ĐỨT: phần hỏi ○ = ☐   □ = ☐   △ = ☐ – cách xa nhau, dấu = thẳng hàng; hình của ô lấy theo chữ `before` của blank (tròn / vuông / tam giác).
   · Gõ số vào ô (bàn phím số của lõi, luật gõ lớp 1) → MỌI hình giống thế ở 3 phép tính phía trên hiện luôn số đó (nảy nhẹ). Xoá → hình trống lại.
   · Không chữ hướng dẫn. Sau Xong: các hình ở thẻ trên nảy lần lượt. */
(function () {
  "use strict";
  var SHP = {
    tron: '<circle cx="20" cy="20" r="17" fill="#FDE7E6" stroke="#E2504C" stroke-width="3"/>',
    vuong: '<rect x="3" y="3" width="34" height="34" rx="2" fill="#E3F1FB" stroke="#3B82C4" stroke-width="3"/>',
    tamgiac: '<path d="M20 2 L38 37 H2Z" fill="#E2F4EC" stroke="#58B592" stroke-width="3" stroke-linejoin="round"/>'
  };
  var CSS =
    ".play-hinh-so .hs-wrap{display:flex;flex-direction:column;align-items:center;gap:0;width:100%}" +
    ".play-hinh-so .hs-card{background:var(--c-paper,#FBFAFF);color:var(--c-night,#0b1035);border:4px solid var(--c-white,#fff);border-radius:20px;padding:12px 26px;display:flex;flex-direction:column;gap:10px;box-shadow:var(--stk-shadow-sm,0 5px 0 rgba(11,16,53,.45))}" +
    ".play-hinh-so .hs-eq{display:grid;grid-template-columns:66px 38px 66px 38px 74px;align-items:center;justify-items:center;font:800 44px/1 var(--f-kid,inherit)}" +
    ".play-hinh-so .hs-ic{position:relative;width:62px;height:62px;display:inline-block}" +
    ".play-hinh-so .hs-ic svg{position:absolute;inset:0;width:100%;height:100%}" +
    ".play-hinh-so .hs-ic b{position:absolute;inset:0;display:grid;place-items:center;font:800 31px/1 var(--f-kid,inherit);color:var(--c-night,#0b1035);padding-top:3px}" +
    ".play-hinh-so .hs-ic.tamgiac b{padding-top:18px;font-size:27px}" +
    /* #174 (Minh 24/12 K42 "Đáp án viết ngang khó nhìn"): phần hỏi xếp DỌC – mỗi hình một dòng ○ = ☐, nằm bên phải thẻ phép tính (dấu = thẳng hàng) */
    ".play-hinh-so .hs-wrap{flex-direction:row;align-items:center;justify-content:center;gap:0 26px;width:max-content}" +
    ".play-hinh-so .hs-ask{display:grid;grid-template-columns:auto;gap:14px;margin:0;padding:6px 0 6px 24px;border-left:3px dashed var(--c-line-2,#4a56b8);justify-content:center;width:max-content}" +
    ".play-hinh-so .hs-ask>div{display:grid;grid-template-columns:38px 24px auto;align-items:center;justify-items:center;font:800 30px/1 var(--f-kid,inherit)}" +
    ".play-hinh-so .hs-ask .hs-ic{width:34px;height:34px}" +
    ".play-hinh-so .hs-ask .blank-box{min-width:56px;height:56px;font-size:32px;line-height:1;padding:.05em 0 0;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}" +
    ".play-hinh-so .hs-pop{animation:hs-pop .32s ease-out}@keyframes hs-pop{50%{transform:scale(1.25)}}" +
    /* #63 (M26): bỏ các cỡ theo màn – hình + phép tính TO HƠN, DÙNG HẾT CHỖ: K.fit (lõi) phóng/co cả khối cho vừa khung (zoom ≤ 2,2) */
    "@media (prefers-reduced-motion:reduce){.play-hinh-so .hs-pop{animation:none}}";

  function shapeOfText(t) {
    t = String(t || "").toLowerCase();
    if (/tam\s*gi/.test(t)) return "tamgiac";
    if (/vu[ôo]ng/.test(t)) return "vuong";
    if (/tr[òo]n/.test(t)) return "tron";
    return null;
  }
  function readEqs(q) {
    var svg = q.figure && q.figure.svg, out = [];
    if (svg) {
      var d = new DOMParser().parseFromString(svg, "image/svg+xml");
      Array.prototype.forEach.call(d.querySelectorAll("g.pheq"), function (g) {
        var a = g.getAttribute("data-a"), b = g.getAttribute("data-b"), s = g.getAttribute("data-sum");
        if (SHP[a] && SHP[b] && s != null) out.push([a, b, s]);
      });
    }
    return out;
  }

  Play.register("hinh_so", {
    html: true,
    build: function (K) {
      K.style("hinh_so", CSS);
      var q = K.q, h = K.h, eqs = readEqs(q), blanks = q.blanks || [];
      var map = blanks.map(function (b) { return { id: b.id, k: shapeOfText(b.before) }; });
      if (!K.num || !K.host || eqs.length < 2 || map.length < 2 || map.some(function (m) { return !m.k; })) throw new Error("hinh_so: thiếu hình / ô / lõi");
      var idOf = {}; map.forEach(function (m) { idOf[m.k] = m.id; });
      function icon(k, big) {
        var s = h("span.hs-ic." + k); s.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + SHP[k] + "</svg>";
        if (big) { var b = h("b"); s.appendChild(b); s._b = b; }
        return s;
      }
      var wrap = h("div.hs-wrap"), card = h("div.hs-card"), shown = [];
      eqs.forEach(function (e) {
        var A = icon(e[0], true), B = icon(e[1], true);
        shown.push({ k: e[0], n: A }, { k: e[1], n: B });
        card.appendChild(h("div.hs-eq", { "aria-label": "phép tính bằng hình" }, A, h("span", "+"), B, h("span", "="), h("span", String(e[2]))));
      });
      var ask = h("div.hs-ask");
      map.forEach(function (m) { ask.appendChild(h("div", icon(m.k, false), h("span", "="), K.num.cell(m.id))); });
      wrap.appendChild(card); wrap.appendChild(ask);
      K.host.appendChild(wrap);
      var last = {};
      function paint(anim) {
        shown.forEach(function (o) {
          var v = idOf[o.k] ? K.num.value(idOf[o.k]) : "";
          if (o.n._b.textContent !== v) {
            o.n._b.textContent = v;
            if (anim && v && !K.reduced) { o.n.classList.remove("hs-pop"); void o.n.offsetWidth; o.n.classList.add("hs-pop"); }
          }
        });
        map.forEach(function (m) { last[m.id] = K.num.value(m.id); });
      }
      K.num.on(function () { paint(true); });
      /* vừa khung (#63, M26 "to hơn, dùng hết chỗ"): hàng hỏi (ô trả lời) phóng TRƯỚC – to tới 1,7 lần, không quá ~45 % chiều cao, không dưới 0,75;
         thẻ phép tính bằng hình lấy HẾT phần còn lại (tới 2,4 lần). Không bao giờ tràn khung (không đè, không cuộn – D53). */
      var raf = 0;
      function fit() {   /* #174: thẻ phép tính + cột hỏi đứng cạnh nhau → phóng/co CẢ KHỐI cho vừa khung (≤ 2 lần, không tràn, không đè) */
        raf = 0; if (!wrap.isConnected) return;
        card.style.zoom = ""; ask.style.zoom = ""; wrap.style.zoom = "";
        var hh = K.host.clientHeight, ww = K.host.clientWidth;
        if (hh < 40 || ww < 40) return;
        var z = Math.max(0.35, Math.min(1.5, (ww - 8) / wrap.offsetWidth, (hh - 6) / wrap.offsetHeight));   /* ≤ 1,5 lần: ô điền không quá to (rà lỗi lặp K02) */
        if (Math.abs(z - 1) > 0.01) wrap.style.zoom = z.toFixed(3);
      }
      function later() { if (!raf) raf = requestAnimationFrame(fit); }
      if (window.ResizeObserver) { var ro = new ResizeObserver(later); ro.observe(K.host); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
      fit();
      return {
        reset: function () { paint(false); fit(); },
        destroy: function () { if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); },
        played: function () {
          if (K.reduced) return;
          shown.forEach(function (o, i) { o.n.classList.remove("hs-pop"); o.n.style.animationDelay = i * 70 + "ms"; void o.n.offsetWidth; o.n.classList.add("hs-pop"); });
        },
        state: function () { return { shown: shown.map(function (o) { return o.k + ":" + o.n._b.textContent; }), eqs: eqs.length }; }
      };
    }
  });
})();
