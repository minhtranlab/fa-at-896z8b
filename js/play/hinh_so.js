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
    ".play-hinh-so .hs-card{background:var(--c-paper,#FBFAFF);color:var(--c-night,#0b1035);border:4px solid var(--c-white,#fff);border-radius:20px;padding:10px 22px;display:flex;flex-direction:column;gap:8px;box-shadow:var(--stk-shadow-sm,0 5px 0 rgba(11,16,53,.45))}" +
    ".play-hinh-so .hs-eq{display:grid;grid-template-columns:52px 30px 52px 30px 56px;align-items:center;justify-items:center;font:800 34px/1 var(--f-kid,inherit)}" +
    ".play-hinh-so .hs-ic{position:relative;width:48px;height:48px;display:inline-block}" +
    ".play-hinh-so .hs-ic svg{position:absolute;inset:0;width:100%;height:100%}" +
    ".play-hinh-so .hs-ic b{position:absolute;inset:0;display:grid;place-items:center;font:800 24px/1 var(--f-kid,inherit);color:var(--c-night,#0b1035);padding-top:2px}" +
    ".play-hinh-so .hs-ic.tamgiac b{padding-top:14px;font-size:21px}" +
    ".play-hinh-so .hs-ask{display:grid;grid-template-columns:repeat(3,auto);gap:clamp(12px,4vw,34px);margin-top:18px;padding-top:16px;border-top:3px dashed var(--c-line-2,#4a56b8);justify-content:center;width:100%}" +
    ".play-hinh-so .hs-ask>div{display:grid;grid-template-columns:40px 30px auto;align-items:center;justify-items:center;font:800 30px/1 var(--f-kid,inherit)}" +
    ".play-hinh-so .hs-ask .hs-ic{width:38px;height:38px}" +
    ".play-hinh-so .hs-ask .blank-box{min-width:56px;height:56px;font-size:32px;display:inline-grid;place-items:center;box-sizing:border-box}" +
    ".play-hinh-so .hs-pop{animation:hs-pop .32s ease-out}@keyframes hs-pop{50%{transform:scale(1.25)}}" +
    "@media (max-width:420px){.play-hinh-so .hs-eq{grid-template-columns:44px 26px 44px 26px 50px;font-size:30px}.play-hinh-so .hs-ic{width:42px;height:42px}" +
    ".play-hinh-so .hs-ask>div{grid-template-columns:32px 26px auto;font-size:28px}.play-hinh-so .hs-ask .hs-ic{width:30px;height:30px}.play-hinh-so .hs-ask .blank-box{min-width:52px;height:52px}}" +
    /* màn thấp (đt dọc Zalo 390×664 – vùng hình chỉ ~217 px): gọn lại; còn thiếu thì JS co vừa khung (zoom) */
    "@media (max-height:740px){.play-hinh-so .hs-card{padding:4px 16px;gap:2px;border-width:3px}.play-hinh-so .hs-eq{font-size:28px;grid-template-columns:40px 24px 40px 24px 46px}" +
    ".play-hinh-so .hs-ic{width:38px;height:38px}.play-hinh-so .hs-ic b{font-size:21px}.play-hinh-so .hs-ask{margin-top:8px;padding-top:8px}.play-hinh-so .hs-ask .blank-box{height:48px}}" +
    /* iPad / màn to: thẻ và ô to hơn cho dễ nhìn */
    "@media (min-width:900px) and (min-height:700px){.play-hinh-so .hs-card{padding:14px 30px;gap:12px}.play-hinh-so .hs-eq{grid-template-columns:68px 40px 68px 40px 70px;font-size:44px}" +
    ".play-hinh-so .hs-ic{width:62px;height:62px}.play-hinh-so .hs-ic b{font-size:30px}.play-hinh-so .hs-ic.tamgiac b{padding-top:18px;font-size:26px}" +
    ".play-hinh-so .hs-ask{margin-top:26px;padding-top:22px;gap:18px}.play-hinh-so .hs-ask>div{grid-template-columns:44px 30px auto;font-size:36px}.play-hinh-so .hs-ask .hs-ic{width:42px;height:42px}" +
    ".play-hinh-so .hs-ask .blank-box{min-width:60px;height:64px;font-size:36px}}" +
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
      /* vừa khung: nội dung cao hơn chỗ lõi chia cho cảnh → co cả khối (zoom: ô số + chữ co theo, không đè đề / bàn phím) */
      function fit() {   // co cả khối nếu cao hơn chỗ lõi chia, hoặc hàng hỏi rộng hơn khung
        wrap.style.zoom = "";
        var hh = K.host.clientHeight, ch = wrap.scrollHeight, ww = K.host.clientWidth, cw = Math.max(ask.scrollWidth, card.offsetWidth), z = 1;
        if (hh > 40 && ch > hh) z = (hh - 2) / ch;
        if (ww > 40 && cw > ww) z = Math.min(z, (ww - 2) / cw);
        if (z < 1) wrap.style.zoom = Math.max(0.6, z).toFixed(3);
      }
      if (window.ResizeObserver) { var ro = new ResizeObserver(fit); ro.observe(K.host); }
      requestAnimationFrame(fit);
      return {
        reset: function () { paint(false); fit(); },
        destroy: function () { if (ro) ro.disconnect(); },
        played: function () {
          if (K.reduced) return;
          shown.forEach(function (o, i) { o.n.classList.remove("hs-pop"); o.n.style.animationDelay = i * 70 + "ms"; void o.n.offsetWidth; o.n.classList.add("hs-pop"); });
        },
        state: function () { return { shown: shown.map(function (o) { return o.k + ":" + o.n._b.textContent; }), eqs: eqs.length }; }
      };
    }
  });
})();
