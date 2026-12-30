/* App Test – CẢNH cho từng câu của đề L3-HK1 (🎨 #13, chuyển từ bản mẫu đã duyệt thiet-ke/20-cau/, D36–D38, câu 2 phương án B).
   Chỉ là lớp "khoác áo" bên ngoài 7 dạng câu sẵn có: dùng nguyên thành phần trong js/components/, KHÔNG đổi định dạng trả lời
   (DINH-DANG-TRA-LOI.md), không đổi API, không chấm. Đáp án không có ở đây (D17).

   Canh.mount(q, host, saved, opts) → inst {getValue, isComplete, destroy, view} | null
     null = câu không có cảnh (hoặc đề đã đổi khác bản cảnh vẽ) → student-app.js dùng QTypes.mount như cũ.
   Canh.reward(screen, view, xong, then): sau Xong – hoạt hình riêng của cảnh (lớp .played) + sao bay lên trạm + chùm sao,
     GIỐNG HỆT cho đúng và sai (D19/D22), rồi gọi then() để sang câu sau.
   Công cụ nháp (không lưu, không chấm): kính lúp câu 4, viên bi chạy máy câu 6/19, thắp đỉnh câu 7.
   Màu: chỉ token theme C (css/canh.css). Mỗi cảnh có "need" – các chữ phải có trong đề; thiếu → không dùng cảnh (an toàn khi 📝 sửa đề). */
(function () {
  "use strict";
  var el = UI.el, NS = "http://www.w3.org/2000/svg";

  /* ---------- tiện ích SVG ---------- */
  function figParts(svg) {   // hình của 📝 → {vb:[x,y,w,h], inner}
    var d = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
    var vb = (d.getAttribute("viewBox") || "0 0 100 100").split(/[\s,]+/).map(Number);
    return { vb: vb, inner: d.innerHTML, doc: d };
  }
  function nestFig(svg, x, y, w, h, cls) {   // nhúng hình của 📝 vào cảnh, giữ nguyên nội dung
    var f = figParts(svg);
    return '<svg class="fig ' + (cls || "") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="' + f.vb.join(" ") + '" font-family="Nunito, Arial, sans-serif">' + f.inner + "</svg>";
  }
  function panel(x, y, w, h) { return '<rect class="k-paper c20-paper" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="20"/>'; }
  var skyN = 0;
  function sky(W, H) {   // nền cửa sổ phi thuyền + chân trời hành tinh (không chấm sao – D30). id riêng mỗi lần vẽ.
    var k = ++skyN, g = "c20sky" + k, c = "c20win" + k;
    return '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="st-sky"/><stop offset="1" class="st-deep"/></linearGradient>' +
      '<clipPath id="' + c + '"><rect x="0" y="0" width="' + W + '" height="' + H + '" rx="26"/></clipPath></defs>' +
      '<g clip-path="url(#' + c + ')"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#' + g + ')"/>' +
      '<ellipse class="k-panel2" cx="' + W * 0.5 + '" cy="' + (H * 1.55) + '" rx="' + W * 0.95 + '" ry="' + H * 0.75 + '"/>' +
      '<ellipse class="s-line2" fill="none" stroke-width="3" cx="' + W * 0.5 + '" cy="' + (H * 1.55) + '" rx="' + W * 0.95 + '" ry="' + H * 0.75 + '"/>' +
      '<circle class="k-line" cx="' + W * 0.9 + '" cy="' + H * 0.16 + '" r="' + H * 0.07 + '"/><ellipse class="s-line3" fill="none" stroke-width="3" cx="' + W * 0.9 + '" cy="' + H * 0.16 + '" rx="' + H * 0.12 + '" ry="' + H * 0.035 + '"/></g>' +
      '<rect class="s-line2 c20-frame" fill="none" x="1.5" y="1.5" width="' + (W - 3) + '" height="' + (H - 3) + '" rx="25" stroke-width="3"/>';
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function clipOf(markup) { var m = /clipPath id="([^"]+)"/.exec(markup); return m ? m[1] : ""; }
  function txt(x, y, s, size, cls) { return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 30) + '" font-weight="800" text-anchor="middle" class="' + (cls || "t-ink") + '">' + esc(s) + "</text>"; }
  function post(x, y, len) { return '<line class="s-line3" x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + len) + '" stroke-width="6" stroke-linecap="round"/>'; }
  function sign(x, y, w, h) { return '<g class="sign"><line class="s-line3" x1="' + x + '" y1="' + (y + h / 2) + '" x2="' + x + '" y2="' + (y + h / 2 + 40) + '" stroke-width="6"/><rect class="k-paper c20-sign" x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="16"/></g>'; }

  /* ---------- khung cảnh co giãn giữ tỉ lệ + neo phần tử HTML vào toạ độ cảnh ---------- */
  function Box(ctx, markup, W, H, cls) {
    var box = el("div.c20-box" + (cls ? "." + cls : ""));
    box.innerHTML = '<svg class="c20-svg" viewBox="0 0 ' + W + " " + H + '" xmlns="' + NS + '">' + markup + "</svg>";
    var self = { box: box, svg: box.firstChild, W: W, H: H, relayout: [] };
    self.at = function (node, x, y, cls2) {   // đặt node tại (x,y) toạ độ cảnh (tâm node)
      var a = el("div.c20-anchor" + (cls2 ? "." + cls2.split(" ").join(".") : ""), node);
      a.style.left = (x / W * 100) + "%"; a.style.top = (y / H * 100) + "%"; a._x = x / W; a._y = y / H;
      box.appendChild(a); return a;
    };
    self.fit = function (host) {   // vừa khung cha, giữ tỉ lệ W:H; cỡ chữ neo theo tỉ lệ
      var r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
      /* #213 (Minh 30/12 iPad "hình bé tí" ở thẻ câu mẫu Tạo đề / trang duyệt): khung cha nằm trong vùng thu bằng CSS zoom → rect đã nhân zoom còn cỡ cảnh
         đặt bằng px chưa nhân → cảnh co hai lần. Đổi rect về px của khung (chia hệ số zoom đo được). Không zoom (màn con) → z = 1, như cũ. */
      var z213 = host.offsetWidth ? r.width / host.offsetWidth : 1; if (Math.abs(z213 - 1) > 0.02 && z213 > 0) r = { width: r.width / z213, height: r.height / z213 };
      var T = self.tools && self.tools.isConnected ? self.tools : null, TW = 52, mode = "", ml = 0, mt = 0;   // #215 D122b: nút ↻ NGOÀI khung cảnh
      if (T) box.classList.add("tools-ngoai");
      var padL = T ? 0 : parseFloat(getComputedStyle(box).paddingLeft) || 0;   // #45A: khung cảnh game ở màn thấp chừa dải trái cho nút ↻ (css/play.css) – cảnh 20-cau: 0
      var w = Math.min(r.width - padL, r.height * W / H), h = w * H / W;
      if (T) {   /* chỗ trống bên trái khung (khung đứng giữa) → nút bên trái; không thì trên khung (đẩy khung xuống); không nữa thì chừa dải trái (khung nhỏ lại chút) */
        var nT = T.children.length || 1, TH = nT * 44 + (nT - 1) * 6;
        if (r.width - w >= 2 * TW) mode = "trai";
        else if (r.height - h >= TW && nT * TW <= w) { mode = "tren"; if (r.height - h < 2 * TW) mt = TW; }
        else { w = Math.max(40, Math.min(r.width - TW, r.height * W / H)); h = w * H / W; mode = "trai"; ml = TW; }
        void TH;
      }
      box.style.width = (w + padL) + "px"; box.style.height = h + "px";
      if (T) {
        box.style.marginLeft = ml ? ml + "px" : ""; box.style.marginTop = mt ? mt + "px" : "";
        T.classList.toggle("tools-tren", mode === "tren");
        T.style.left = (box.offsetLeft - (mode === "trai" ? TW : 0)) + "px"; T.style.top = (box.offsetTop - (mode === "tren" ? TW : 0)) + "px";
      }
      box.style.setProperty("--k", (w / W).toFixed(4));
      box.style.fontSize = Math.max(16, Math.min(30, 30 * w / W * 1.15)) + "px";
      /* #36: cảnh nhỏ (điện thoại dọc) mà chữ không nhỏ hơn 16px → ô trả lời / nút neo trong cảnh có thể lòi ra mép: kéo vào trong khung */
      Array.prototype.forEach.call(box.querySelectorAll(":scope > .c20-anchor:not(.tool-corner)"), function (a) {
        if (a._x == null) return;
        var aw = a.offsetWidth, ah = a.offsetHeight, cx = a._x * w, cy = a._y * h;
        a.style.left = (aw && cx < aw / 2 + 2 ? aw / 2 + 2 + "px" : aw && cx > w - aw / 2 - 2 ? w - aw / 2 - 2 + "px" : a._x * 100 + "%");
        a.style.top = (ah && cy < ah / 2 + 2 ? ah / 2 + 2 + "px" : ah && cy > h - ah / 2 - 2 ? h - ah / 2 - 2 + "px" : a._y * 100 + "%");
      });
      self.relayout.forEach(function (f) { f(); });
    };
    return self;
  }
  function fitInto(ctx, holder, B) {
    holder.appendChild(B.box);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { B.fit(holder); });
      ro.observe(holder); ctx.off.push(function () { ro.disconnect(); });
    } else {
      var f = function () { B.fit(holder); };
      window.addEventListener("resize", f); ctx.off.push(function () { window.removeEventListener("resize", f); });
    }
    requestAnimationFrame(function () { B.fit(holder); });
    return B;
  }
  function holder(cls) { return el("div.c20-hold" + (cls ? "." + cls : "")); }

  /* ---------- phần trả lời: dùng nguyên thành phần của app ---------- */
  function numberAns(ctx) {   // number: lấy riêng ô và bàn phím để đặt ô vào cảnh
    var q = ctx.q, r = QTypes._blankRow(q, ctx.saved, { onChange: ctx.changed }, QTypes._Digits, false);
    var blank = r.row.querySelector(".blank"); blank.classList.add("c20-blank");
    var pad = el("div.ans-pad");
    ctx.off.push(QTypes._attachPad(r.d, pad, ctx.opts));
    r.d.setActive(0);
    return { blank: blank, pad: pad, d: r.d,
      inst: { getValue: function () { return r.d.cells[0].value; }, isComplete: function () { return r.d.cells[0].value !== ""; } } };
  }
  function typeAns(ctx, host) {   // các dạng còn lại: vẽ nguyên thành phần
    var inst = QTypes[ctx.q.type].render(ctx.q, host, ctx.saved, { onChange: ctx.changed, keyboard: ctx.opts.keyboard });
    if (inst.destroy) ctx.off.push(inst.destroy);
    return inst;
  }

  /* ---------- tranh nhân vật (chỉ màu token theme C) ---------- */
  var ART = {
    lion: function (x, y, s, cls) {
      return '<g class="lion ' + (cls || "") + '" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="lion-in">' +
        '<ellipse class="k-yeld" cx="0" cy="78" rx="58" ry="42"/><rect class="k-yeld" x="-44" y="92" width="22" height="40" rx="10"/><rect class="k-yeld" x="22" y="92" width="22" height="40" rx="10"/>' +
        '<path class="s-yeld" fill="none" stroke-width="9" stroke-linecap="round" d="M52 70 q34 -6 30 -40"/><circle class="k-corald" cx="82" cy="28" r="10"/>' +
        '<circle class="k-corald" cx="0" cy="0" r="60"/><circle class="k-coral" cx="0" cy="0" r="52"/>' +
        '<circle class="k-yel" cx="-36" cy="-34" r="14"/><circle class="k-yel" cx="36" cy="-34" r="14"/><circle class="k-yel" cx="0" cy="4" r="40"/>' +
        '<ellipse class="k-night" cx="-14" cy="-6" rx="5" ry="7"/><ellipse class="k-night" cx="14" cy="-6" rx="5" ry="7"/>' +
        '<ellipse class="k-paper" cx="0" cy="18" rx="17" ry="12"/><path class="k-night" d="M-7 9 h14 l-7 8z"/>' +
        '<path class="s-night lion-mouth" fill="none" stroke-width="3" stroke-linecap="round" d="M-8 23 q8 7 16 0"/></g></g>';
    },
    rocket: function (x, y, s) {
      return '<g class="rocket" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="rocket-in">' +
        '<path class="k-yel rocket-fire" d="M-16 96 Q0 150 16 96 Z"/>' +
        '<path class="k-coral" d="M-30 50 L-54 96 L-30 86 Z"/><path class="k-coral" d="M30 50 L54 96 L30 86 Z"/>' +
        '<path class="k-paper" d="M0 -90 C36 -50 36 40 30 92 L-30 92 C-36 40 -36 -50 0 -90 Z"/>' +
        '<path class="k-coral" d="M0 -90 C14 -74 22 -58 26 -44 L-26 -44 C-22 -58 -14 -74 0 -90 Z"/>' +
        '<circle class="k-sky" cx="0" cy="-8" r="17"/><circle class="s-line3" fill="none" stroke-width="5" cx="0" cy="-8" r="17"/><circle class="k-cyan" cx="-5" cy="-13" r="5"/>' +
        '<rect class="k-paperline" x="-22" y="34" width="44" height="7" rx="3"/><rect class="k-paperline" x="-22" y="54" width="44" height="7" rx="3"/></g>' +
        '<rect class="k-line2" x="-70" y="100" width="140" height="16" rx="8"/></g>';
    },
    crane: function (x, y, s) {
      return '<g class="crane" transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
        '<rect class="k-line2" x="-14" y="-110" width="28" height="210" rx="6"/><path class="s-line3" fill="none" stroke-width="4" d="M-14 -90 L14 -60 M14 -90 L-14 -60 M-14 -40 L14 -10 M14 -40 L-14 -10 M-14 10 L14 40 M14 10 L-14 40"/>' +
        '<rect class="k-yel" x="-30" y="-122" width="150" height="20" rx="8"/><rect class="k-corald" x="-60" y="-120" width="34" height="26" rx="6"/>' +
        '<rect class="k-panel" x="66" y="96" width="68" height="14" rx="7"/>' +   // #23 (D44e): bệ đỡ – thùng hàng hạ êm xuống đây (không bay lên trời)
        '<line class="s-dim crane-rope" x1="100" y1="-102" x2="100" y2="-30" stroke-width="3"/>' +
        '<g class="crane-hook"><rect class="k-coral" x="74" y="-30" width="52" height="40" rx="6"/><path class="s-corald" fill="none" stroke-width="4" d="M74 -10 h52 M100 -30 v40"/></g>' +
        '<rect class="k-panel" x="-50" y="96" width="100" height="18" rx="9"/></g>';
    },
    robot: function (x, y, s) {
      return '<g class="robot" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="robot-in">' +
        '<line class="s-line3" x1="0" y1="-96" x2="0" y2="-74" stroke-width="5"/><circle class="k-coral" cx="0" cy="-100" r="8"/>' +
        '<rect class="k-paper" x="-40" y="-76" width="80" height="58" rx="16"/><rect class="k-sky" x="-30" y="-64" width="60" height="30" rx="12"/>' +
        '<circle class="k-cyan robot-eye" cx="-13" cy="-49" r="7"/><circle class="k-cyan robot-eye" cx="13" cy="-49" r="7"/>' +
        '<rect class="k-green" x="-46" y="-12" width="92" height="76" rx="18"/><circle class="k-yel" cx="0" cy="18" r="12"/>' +
        '<g class="robot-arm"><rect class="k-greend" x="40" y="-4" width="48" height="16" rx="8"/><circle class="k-yel" cx="94" cy="4" r="12"/></g>' +
        '<rect class="k-greend" x="-74" y="-4" width="30" height="16" rx="8"/>' +
        '<rect class="k-greend" x="-34" y="62" width="20" height="34" rx="8"/><rect class="k-greend" x="14" y="62" width="20" height="34" rx="8"/></g></g>';
    },
    alien: function (x, y, s, c) {
      return '<g class="alien" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="alien-in">' +
        '<line class="s-' + c + '" x1="-12" y1="-30" x2="-18" y2="-52" stroke-width="5" stroke-linecap="round"/><line class="s-' + c + '" x1="12" y1="-30" x2="18" y2="-52" stroke-width="5" stroke-linecap="round"/>' +
        '<circle class="k-' + c + '" cx="-18" cy="-54" r="7"/><circle class="k-' + c + '" cx="18" cy="-54" r="7"/>' +
        '<path class="k-' + c + '" d="M-30 30 C-34 -36 34 -36 30 30 Q15 22 0 30 Q-15 22 -30 30 Z"/>' +
        '<circle class="k-paper" cx="0" cy="-6" r="12"/><circle class="k-night" cx="2" cy="-5" r="6"/>' +
        '<path class="s-night" fill="none" stroke-width="3" stroke-linecap="round" d="M-8 12 q8 6 16 0"/></g></g>';
    },
    planet: function (cls, ring) {
      return '<svg class="c20-planet" viewBox="0 0 120 90"><circle class="' + cls + '" cx="60" cy="45" r="30"/>' +
        '<circle class="k-white" opacity=".35" cx="50" cy="36" r="9"/>' +
        (ring ? '<ellipse class="s-dim" fill="none" stroke-width="5" cx="60" cy="47" rx="54" ry="12" transform="rotate(-12 60 47)"/>' : "") + "</svg>";
    },
    crystal: function (cls) {
      return '<svg class="c20-crystal" viewBox="0 0 60 60"><path class="' + cls + '" d="M30 4 L52 22 L30 56 L8 22 Z"/><path class="k-white" opacity=".45" d="M30 4 L40 22 L30 56 L20 22 Z"/></svg>';
    },
    magnifier: '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M15 15l5.5 5.5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  var ICON13 = {   // câu 13: đồ vật cao bằng nhau (không lộ đáp án qua kích thước). #13: chai đổi sang san hô, hộp sữa có viền – thấy rõ cả trên thẻ trắng lẫn thẻ vàng
    "Bình": '<svg viewBox="0 0 60 70"><path class="k-cyan" d="M14 20 h32 l4 44 h-40 z"/><path class="s-paper" fill="none" stroke-width="5" d="M46 26 q12 4 8 20 q-2 8 -8 8"/><rect class="k-paper s-line3" stroke-width="3" x="18" y="8" width="24" height="12" rx="4"/><path class="k-white" opacity=".4" d="M18 30 h6 v28 h-6z"/></svg>',
    "Cốc": '<svg viewBox="0 0 60 70"><path class="k-green" d="M12 8 h36 l-5 56 h-26 z"/><path class="k-white" opacity=".4" d="M17 14 h6 l2 44 h-5z"/></svg>',
    "Hộp sữa": '<svg viewBox="0 0 60 70"><path class="k-paper s-line3" stroke-width="3" stroke-linejoin="round" d="M14 22 l16 -14 l16 14 v42 h-32 z"/><path class="k-coral" d="M14 38 h32 v14 h-32z"/><rect class="k-yel" x="26" y="2" width="8" height="10" rx="2"/></svg>',
    "Chai": '<svg viewBox="0 0 60 70"><rect class="k-cyan" x="24" y="2" width="12" height="8" rx="2"/><path class="k-coral" d="M24 10 h12 v10 q12 6 12 18 v26 h-36 v-26 q0 -12 12 -18 z"/><path class="k-white" opacity=".45" d="M17 40 h6 v20 h-6z"/></svg>'
  };

  /* ---------- các kiểu cảnh dùng chung ---------- */
  function numberScene(markupFn, W, H, bx, by, cls) {   // cảnh có ô số đặt tại (bx,by)
    return function (ctx, A) {
      var B = Box(ctx, markupFn(ctx.q), W, H, cls); B.at(A.blank, bx, by, "on-sign");
      var h = holder(); fitInto(ctx, h, B); return { scene: h, side: A.pad };
    };
  }
  function consoleScene(deco, decoW, decoH, cls, framed) {   // khung bảng điều khiển cho đặt tính (câu 2, 5, 8, 11)
    return function (ctx) {
      var host = el("div.c20-colhost"), inst = typeAns(ctx, host);
      var main = host.querySelector(".ans-main"), pad = host.querySelector(".ans-pad");
      var con = el("div.c20-console", el("i.bolt.b1"), el("i.bolt.b2"), el("i.bolt.b3"), el("i.bolt.b4"), main);
      var dh = holder("c20-deco"); fitInto(ctx, dh, Box(ctx, deco, decoW, decoH));
      /* #23 (D44e): bỏ ô xanh sáng cột khi đặt tính – con tự biết cột (thay phương án B ở #13). */
      /* #140 (M60) LUẬT CHUNG: câu KHÔNG có bối cảnh vũ trụ (vở, thùng, đồ vật thường…) → tranh + bảng đặt tính nằm TRONG KHUNG CẢNH
         (cửa sổ phi thuyền + tranh giấy, như câu 12 "mẹ mua 45 kg gạo"), không để đồ vật bay giữa vũ trụ. Bật bằng framed = true. */
      return { scene: el("div.c20-colscene." + cls + (framed ? ".c20-framed" : ""), dh, con), side: pad, inst: inst };
    };
  }
  /* #140: tranh trong phòng (nền tường + sàn + cửa sổ, cùng màu tranh câu 12 DE4) cho câu không bối cảnh vũ trụ – inner = đồ vật trong tranh */
  function roomPic(W, H, inner) {
    return panel(0, 0, W, H) + '<rect x="10" y="10" width="' + (W - 20) + '" height="' + (H - 20) + '" rx="14" fill="#FFF4D6"/>' +
      '<path d="M10 ' + (H - 78) + " H" + (W - 10) + " V" + (H - 24) + " Q" + (W - 10) + " " + (H - 10) + " " + (W - 24) + " " + (H - 10) + " H24 Q10 " + (H - 10) + " 10 " + (H - 24) + ' Z" fill="#F3D9A4"/>' +
      '<rect x="' + (W - 74) + '" y="22" width="52" height="40" rx="7" fill="#E8F6F0" stroke="#361D46" stroke-width="3"/><path d="M' + (W - 48) + " 22 V62 M" + (W - 74) + " 42 H" + (W - 22) + '" stroke="#361D46" stroke-width="2.5"/>' + inner;
  }
  function gear(x, y, k) {
    var t = ""; for (var i = 0; i < 10; i++) t += '<rect class="k-yel" x="-6" y="-36" width="12" height="14" rx="3" transform="rotate(' + i * 36 + ')"/>';
    return '<g transform="translate(' + x + " " + y + ')"><g class="gear-in g' + k + '">' + t + '<circle class="k-yel" r="26"/><circle class="k-yeld" r="10"/></g></g>';
  }
  function machineScene(dir) {   // câu 6 (xuôi) và 19 (ngược): máy do app vẽ từ chữ/số trong hình của 📝 (không đổi nội dung)
    return function (ctx, A) {
      var F = figParts(ctx.q.figure.svg).doc;
      var vin = F.querySelector("text.in").textContent.trim(), vout = F.querySelector("text.out").textContent.trim();
      var ops = Array.prototype.map.call(F.querySelectorAll("text.op"), function (t) { return t.textContent.trim(); });
      var labs = Array.prototype.map.call(F.querySelectorAll("text"), function (t) { return t.textContent.trim(); }).filter(function (t) { return /^số /.test(t); });
      if (ops.length !== 2) throw new Error("máy cần 2 phép");
      var W = 760, H = 262, X = [84, 232, 380, 528, 676], m = "";
      m += '<rect class="k-panel" x="18" y="30" width="724" height="180" rx="28"/><rect class="s-line2" fill="none" stroke-width="4" x="18" y="30" width="724" height="180" rx="28"/>';
      m += '<rect class="k-panel2" x="36" y="164" width="688" height="24" rx="12"/><line class="c20-belt" x1="50" y1="176" x2="710" y2="176"/>';
      m += '<circle class="k-line3" cx="50" cy="176" r="9"/><circle class="k-line3" cx="710" cy="176" r="9"/>';
      [1, 3].forEach(function (i, k) {
        m += '<rect class="k-sky" x="' + (X[i] - 66) + '" y="42" width="132" height="116" rx="20"/><rect class="s-line2" fill="none" stroke-width="3" x="' + (X[i] - 66) + '" y="42" width="132" height="116" rx="20"/>' +
          gear(X[i], 86, k) + '<rect class="k-coral c20-op" x="' + (X[i] - 72) + '" y="124" width="144" height="34" rx="17"/>' + txt(X[i], 148, ops[k] || "", 18, "t-white");
      });
      m += '<path class="k-line2" d="M' + (X[0] - 40) + ' 46 h80 l-12 28 h-56 z"/>';   // phễu đổ số vào
      m += '<rect class="k-paper" x="' + (X[0] - 46) + '" y="74" width="92" height="76" rx="16"/>' + (dir > 0 ? txt(X[0], 125, vin, 36) : "");
      m += '<rect class="k-paper" x="' + (X[2] - 42) + '" y="78" width="84" height="68" rx="16"/>' + txt(X[2], 122, "…", 32, "t-ink c20-mid");
      m += '<path class="k-line2" d="M' + (X[4] - 30) + ' 150 l-10 30 h80 l-10 -30 z"/>';   // máng ra
      m += '<circle class="' + (dir > 0 ? "k-paper" : "k-green") + '" cx="' + X[4] + '" cy="110" r="44"/><circle class="s-white" fill="none" stroke-width="4" cx="' + X[4] + '" cy="110" r="44"/>' + (dir > 0 ? "" : txt(X[4], 123, vout, 36, "t-white"));
      m += txt(X[0], 244, labs[0] || "", 20, "t-dim") + txt(X[4], 244, labs[1] || "", 20, "t-dim");
      m += '<g class="c20-ball"><circle r="20" class="k-cyan"/><circle r="20" class="s-white" fill="none" stroke-width="4"/>' + txt(0, 8, dir > 0 ? vin : vout, 20) + "</g>";
      var B = Box(ctx, m, W, H, "c20-sc6");
      B.at(A.blank, dir > 0 ? X[4] : X[0], 112, "on-mach");
      var run = el("button.btn.c20-run", { type: "button" }, UI.icon(dir > 0 ? "play" : "back"), el("span", dir > 0 ? "Chạy máy" : "Chạy ngược"));
      B.at(run, X[2], 238, "run");
      var ball = B.svg.querySelector(".c20-ball");
      run.addEventListener("click", function () {   // viên bi mang số đầu vào chạy qua máy rồi biến vào cửa ra – không hiện số giữa, không hiện kết quả
        var xs = dir > 0 ? X : X.slice().reverse(), y = 176 - 22;
        ball.style.display = "block"; B.box.classList.add("running");
        ball.animate([
          { transform: "translate(" + xs[0] + "px," + y + "px) scale(1)", opacity: 1 },
          { transform: "translate(" + xs[2] + "px," + y + "px) scale(.9)", opacity: 1, offset: .5 },
          { transform: "translate(" + xs[4] + "px," + y + "px) scale(.4)", opacity: 0 }], { duration: 2200, easing: "ease-in-out" }).onfinish = function () { ball.style.display = "none"; B.box.classList.remove("running"); };
      });
      var h = holder(); fitInto(ctx, h, B);
      return { scene: h, side: A.pad };
    };
  }

  /* ---------- 20 cảnh (theo id câu của 📝) ---------- */
  var SC = {};
  SC["L3HK1-01"] = { need: ["8 kg"], number: true, make: numberScene(function () {
    return sky(640, 340) +
      '<rect class="k-panel" x="20" y="268" width="600" height="14" rx="7" opacity=".6"/>' +
      ART.lion(150, 196, 0.7, "lion-con") + '<g transform="translate(150 304)"><ellipse class="k-line2" cx="0" cy="0" rx="62" ry="14"/><path class="k-coral" d="M-34 -6 q14 -22 30 -6 q12 -18 30 2 z"/></g>' +
      sign(150, 74, 120, 56) + txt(150, 85, "8 kg", 32) +
      ART.lion(430, 182, 1.04, "lion-bo") + post(430, 60, 56);
  }, 640, 340, 430, 52, "c20-sc1") };

  SC["L3HK1-02"] = { type: "column", make: consoleScene(ART.rocket(90, 140, 1), 180, 280, "sc2") };
  SC["L3HK1-05"] = { type: "column", make: consoleScene(ART.crane(90, 150, 0.95), 240, 280, "sc5") };
  SC["L3HK1-08"] = { type: "column", make: consoleScene(ART.robot(90, 150, 1.05), 210, 280, "sc8") };
  function candy(x, y, c, d) { return '<g transform="translate(' + x + " " + y + ')"><g class="candy" style="--dy:' + d + 'px"><path class="k-' + c + '" d="M-14 -4 l-8 -6 v20 l8 -6 z M14 -4 l8 -6 v20 l-8 -6 z"/><ellipse class="k-' + c + '" rx="15" ry="11"/><path class="s-white" fill="none" stroke-width="3" d="M-6 -6 q6 6 0 12 M2 -6 q6 6 0 12"/></g></g>'; }
  SC["L3HK1-11"] = { type: "column", make: consoleScene(ART.alien(45, 70, 0.8, "green") + ART.alien(125, 70, 0.8, "cyan") + ART.alien(45, 200, 0.8, "coral") + ART.alien(125, 200, 0.8, "yel") +
    candy(45, -40, "yel", 66) + candy(125, -40, "coral", 70) + candy(45, -40, "cyan", 196) + candy(125, -40, "green", 200), 170, 270, "sc11") };

  SC["L3HK1-03"] = { type: "tap", make: function (ctx) {   // ăng-ten: sau Xong cả 4 góc cùng phát sóng (không lộ đáp án)
    var host = el("div.c20-ant"), inst = typeAns(ctx, host);
    host.querySelectorAll(".card-opt").forEach(function (b) {
      var s = b.querySelector("svg"), pl = s && s.querySelector("polyline.angle"); if (!pl) return;
      var v = pl.getAttribute("points").trim().split(/\s+/)[1].split(",");
      var g = document.createElementNS(NS, "g"); g.setAttribute("class", "c20-wave"); g.setAttribute("transform", "translate(" + v[0] + " " + v[1] + ")");
      g.innerHTML = '<circle r="14"/><circle r="14"/><circle r="14"/>'; s.insertBefore(g, s.firstChild);
    });
    return { scene: host, side: null, inst: inst };
  } };

  SC["L3HK1-04"] = { number: true, fig: true, make: function (ctx, A) {   // kính lúp: bấm nút để bật/tắt; khi bật, kính đi theo chuột / ngón tay
    var svg = ctx.q.figure.svg, f = figParts(svg), W = f.vb[2] + 40, H = f.vb[3] + 40;
    var B = Box(ctx, panel(0, 0, W, H) + nestFig(svg, 20, 20, f.vb[2], f.vb[3], "ruler") +
      '<path class="c20-scribble" pathLength="100" d="M40 ' + (H - 12) + ' q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>', W, H, "c20-sc4");
    var lens = el("div.c20-lens.hidden"), lensSvg = el("div.c20-lens-in"); lensSvg.innerHTML = svg; lens.appendChild(lensSvg);
    var btn = el("button.c20-tool", { type: "button", "aria-label": "Kính lúp", "aria-pressed": "false" }); btn.innerHTML = ART.magnifier;
    B.box.appendChild(lens); B.at(btn, W - 8, 8, "tool-corner");
    var Z = 2.6, on = false;
    function show(px, py) {   // px,py: toạ độ trong box (px)
      var br = B.box.getBoundingClientRect(), k = br.width / W, R = Math.max(60, br.height * 0.8) / 2;
      lens.classList.remove("hidden");
      lens.style.width = lens.style.height = 2 * R + "px";
      lens.style.left = (px - R) + "px"; lens.style.top = (py - R) + "px";
      lensSvg.style.width = (f.vb[2] * k * Z) + "px";
      lensSvg.style.left = (R - (px - 20 * k) * Z) + "px"; lensSvg.style.top = (R - (py - 20 * k) * Z) + "px";
    }
    function mid() { var br = B.box.getBoundingClientRect(); show(br.width * 0.6, br.height * 0.5); }
    function setOn(v) {
      on = v; btn.classList.toggle("on", v); btn.setAttribute("aria-pressed", v ? "true" : "false"); B.box.classList.toggle("lens-on", v);
      if (v) mid(); else lens.classList.add("hidden");
    }
    function at(e) { var br = B.box.getBoundingClientRect(); show(Math.max(0, Math.min(br.width, e.clientX - br.left)), Math.max(0, Math.min(br.height, e.clientY - br.top))); }
    B.box.addEventListener("pointermove", function (e) { if (on && !e.target.closest(".c20-tool")) at(e); });
    B.box.addEventListener("pointerdown", function (e) { if (!on || e.target.closest(".c20-tool")) return; at(e); try { B.box.setPointerCapture(e.pointerId); } catch (x) {} });
    btn.addEventListener("click", function () { setOn(!on); });
    B.relayout.push(function () { if (on) mid(); });
    var h = holder("c20-tall"); fitInto(ctx, h, B);
    return { scene: el("div.c20-stack", h, el("div.c20-ansline", A.blank)), side: A.pad };
  } };

  SC["L3HK1-06"] = { number: true, fig: true, make: machineScene(1) };
  SC["L3HK1-19"] = { number: true, fig: true, make: machineScene(-1) };

  SC["L3HK1-07"] = { type: "choice", fig: true, make: function (ctx) {   // thắp đèn đỉnh (nháp, không lưu)
    var host = el("div"), inst = typeAns(ctx, host), cards = host.querySelector(".cards");
    cards.querySelectorAll(".card-opt").forEach(function (b, i) { b.insertBefore(UI.svg(ART.crystal(["k-cyan", "k-green", "k-coral", "k-yel"][i % 4]), "c20-gem"), b.firstChild); });
    var svg = ctx.q.figure.svg, f = figParts(svg), W = f.vb[2] + 20, H = f.vb[3] + 10;
    var B = Box(ctx, panel(0, 0, W, H) + nestFig(svg, 10, 5, f.vb[2], f.vb[3], "solids"), W, H, "c20-sc7");
    var fs = B.svg.querySelector("svg.fig"), seen = {};
    fs.querySelectorAll("line").forEach(function (l) {
      [["x1", "y1"], ["x2", "y2"]].forEach(function (k) {
        var x = +l.getAttribute(k[0]), y = +l.getAttribute(k[1]), key = Math.round(x) + "," + Math.round(y);
        if (seen[key]) return; seen[key] = 1;
        var g = document.createElementNS(NS, "g"); g.setAttribute("class", "c20-vtx"); g.setAttribute("transform", "translate(" + x + " " + y + ")");
        g.innerHTML = '<circle r="17" class="hit"/><path class="lamp" d="M0 -15 L4 -4 L15 0 L4 4 L0 15 L-4 4 L-15 0 L-4 -4 Z"/>';
        g.addEventListener("click", function () { g.classList.toggle("on"); });
        fs.appendChild(g);
      });
    });
    /* #36 (D50e): sau Xong CHỈ hai khối xoay (mỗi khối quay quanh trục đứng của nó), chữ tên khối và khung đứng yên.
       Gom các mặt/cạnh/đèn đỉnh của từng khối vào 1 nhóm theo vị trí ngang (khoảng trống lớn nhất giữa 2 khối). */
    (function groupSolids() {
      var parts = Array.prototype.filter.call(fs.children, function (n) { return /^(polygon|line|path|rect|g)$/i.test(n.tagName) && !(n.tagName.toLowerCase() === "g" && !n.classList.contains("c20-vtx")); });
      function xOf(n) {
        var t = n.tagName.toLowerCase();
        if (t === "line") return (+n.getAttribute("x1") + +n.getAttribute("x2")) / 2;
        if (t === "polygon") { var ps = n.getAttribute("points").trim().split(/[\s,]+/).map(Number), sx = 0, k = 0; for (var i = 0; i < ps.length; i += 2) { sx += ps[i]; k++; } return sx / k; }
        if (t === "g") { var m = /translate\(([-\d.]+)/.exec(n.getAttribute("transform") || ""); return m ? +m[1] : 0; }
        try { var b = n.getBBox(); return b.x + b.width / 2; } catch (e) { return 0; }
      }
      var xs = parts.map(xOf).slice().sort(function (a, b) { return a - b; }), cut = null, gap = 0;
      for (var i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] > gap) { gap = xs[i] - xs[i - 1]; cut = (xs[i] + xs[i - 1]) / 2; }
      if (cut == null || gap < 30) return;
      var gA = document.createElementNS(NS, "g"), gB = document.createElementNS(NS, "g");
      gA.setAttribute("class", "c20-solid s1"); gB.setAttribute("class", "c20-solid s2");
      fs.insertBefore(gA, fs.firstChild); fs.insertBefore(gB, gA.nextSibling);
      parts.forEach(function (n) { (xOf(n) < cut ? gA : gB).appendChild(n); });
    })();
    var h = holder("c20-wide"); fitInto(ctx, h, B);
    return { scene: el("div.c20-row2", h, cards), side: null, inst: inst };
  } };

  SC["L3HK1-09"] = { type: "choice", make: function (ctx) {   // bốn hành tinh
    var host = el("div.c20-orbit"), inst = typeAns(ctx, host);
    var looks = [["k-coral", true], ["k-cyan", false], ["k-green", true], ["k-yel", false]];
    host.querySelectorAll(".card-opt").forEach(function (b, i) { b.insertBefore(UI.svg(ART.planet(looks[i % 4][0], looks[i % 4][1]), "c20-pl"), b.firstChild); });
    return { scene: host, side: null, inst: inst };
  } };

  SC["L3HK1-10"] = { type: "drag_place", fig: true, make: function (ctx) {   // dán nhãn hình tròn (bố cục B: hình bên trái, 4 chỗ + 2 thẻ bên phải)
    var host = el("div"), inst = typeAns(ctx, host);
    var svg = ctx.q.figure.svg, f0 = figParts(svg), W = f0.vb[2] + 40, H = f0.vb[3] + 20;
    var B = Box(ctx, panel(0, 0, W, H) + '<ellipse class="c20-ring10" cx="' + (W / 2) + '" cy="' + (H / 2 + 10) + '" rx="170" ry="34" transform="rotate(-14 ' + (W / 2) + " " + (H / 2 + 10) + ')"/>' +
      nestFig(svg, 20, 10, f0.vb[2], f0.vb[3], "circle10"), W, H, "c20-sc10");
    var fb = holder("c20-wide"); fitInto(ctx, fb, B);
    var slots = host.querySelector(".pp-slots"); if (slots) slots.classList.add("c20-dock3");
    var lbl = host.querySelector(".pp-pool-label"); if (lbl) lbl.textContent = "";
    return { scene: el("div.c20-row2.sc10b", fb, host), side: null, inst: inst };
  } };

  SC["L3HK1-12"] = { number: true, fig: true, make: function (ctx, A) {   // sao chổi đuôi dài
    var W = 720, H = 250, k = 540 / 560, fx = 20, fy = 46;
    /* #36 (D50e): sao chổi vẽ lại – đầu sáng có quầng, đuôi 3 dải thon. Sau Xong mỗi sao chổi bay MỘT VÒNG nhào lộn rồi về đúng đầu dây
       (đuôi luôn ở phía sau hướng bay; không bay ra khỏi khung). */
    var com = function (x, y, c, d, dn) { return '<g class="comet' + (dn ? " down" : "") + '" transform="translate(' + x + " " + y + ')"><g class="comet-in" style="--d:' + d + 'ms">' +
      '<g class="comet-tail"><path class="' + c + '" opacity=".35" d="M-6 -15 Q-70 -16 -132 -2 Q-70 16 -6 15 Z"/><path class="' + c + '" opacity=".55" d="M-6 -10 Q-56 -9 -104 0 Q-56 9 -6 10 Z"/><path class="k-white" opacity=".55" d="M-6 -4 Q-40 -3 -70 0 Q-40 3 -6 4 Z"/></g>' +
      '<circle r="23" class="' + c + ' comet-glow" opacity=".3"/><circle r="16" class="' + c + '"/><circle r="16" class="s-white" fill="none" stroke-width="4"/><circle cx="-5" cy="-5" r="5" class="k-white" opacity=".7"/></g></g>'; };
    var B = Box(ctx, sky(W, H) + panel(8, 24, 566, 200) + nestFig(ctx.q.figure.svg, fx, fy, 540, 164, "ropes") +
      com(fx + 548 * k, fy + 50 * k, "k-yel", 0, true) + com(fx + 236 * k, fy + 130 * k, "k-coral", 180, false) + post(648, 120, 90), W, H, "c20-sc12");
    B.at(A.blank, 648, 112, "on-sign stack");
    var h = holder(); fitInto(ctx, h, B); return { scene: h, side: A.pad };
  } };

  SC["L3HK1-13"] = { type: "order", make: function (ctx) {   // kệ bậc thang: 4 chỗ đặt là 4 cốc rỗng to dần (ít → nhiều); đồ vật cao bằng nhau (không lộ đáp án)
    var q = ctx.q, host = el("div.c20-shelf"), inst = typeAns(ctx, host);
    host.querySelectorAll(".chip").forEach(function (c) {
      var t = c.textContent, k = Object.keys(ICON13).filter(function (n) { return t.indexOf(n) === 0; })[0];
      if (k) c.insertBefore(UI.svg(ICON13[k], "c20-thing"), c.firstChild);
    });
    var cells = host.querySelectorAll(".order-cell"), n = cells.length;
    cells.forEach(function (cell, i) {
      var cup = UI.svg('<svg viewBox="0 0 80 80"><path class="s-dim c20-cup" d="M14 8 h52 l-7 64 h-38 z"/><path class="k-cyan c20-water" d="M' + (20 - i) + ' ' + (60 - i * 8) + ' h' + (40 + 2 * i) + ' l-2 12 h-' + (36 + 2 * i) + ' z"/></svg>', "c20-cupbox");
      cup.style.setProperty("--s", (0.62 + i * 0.16).toFixed(2));
      var num = cell.querySelector(".order-num");
      cell.insertBefore(cup, num);
      cell.style.setProperty("--step", i);
      num.textContent = i === 0 ? (q.orderHint && q.orderHint.first || "") : i === n - 1 ? (q.orderHint && q.orderHint.last || "") : "";
    });
    var hint = host.querySelector(".order-hint"); if (hint) hint.remove();   // bỏ ⬅ ➡ (iPad hiện thành emoji)
    host.querySelectorAll(".order-arrow").forEach(function (a) { a.remove(); });
    var lbl = host.querySelector(".pp-pool-label"); if (lbl) lbl.textContent = "";
    return { scene: host, side: null, inst: inst };
  } };

  SC["L3HK1-14"] = { type: "tap", make: function (ctx) {   // 4 đường ray; sau Xong cả 4 con tàu chạy từ A sang B (giống nhau, không lộ đáp án)
    var host = el("div.c20-lanes"), inst = typeAns(ctx, host);
    host.querySelectorAll(".card-opt svg").forEach(function (s) {
      var a = s.querySelector('.pt[data-name="A"]'), b = s.querySelector('.pt[data-name="B"]'); if (!a || !b) return;
      var g = document.createElementNS(NS, "g"); g.setAttribute("class", "c20-train");
      g.style.setProperty("--ax", a.getAttribute("cx") + "px"); g.style.setProperty("--ay", (+a.getAttribute("cy") - 14) + "px");
      g.style.setProperty("--bx", b.getAttribute("cx") + "px"); g.style.setProperty("--by", (+b.getAttribute("cy") - 14) + "px");
      /* #36 (D50e): tàu vẽ lại (đầu máy có ống khói, khói phụt, bánh quay) và CHỈ HIỆN SAU KHI XONG – trước đó không che điểm A, M, B */
      g.innerHTML = '<g class="tr-smoke"><circle class="k-white" cx="10" cy="-24" r="4"/><circle class="k-white" cx="4" cy="-32" r="5"/></g>' +
        '<rect class="k-line3" x="6" y="-22" width="7" height="10" rx="2"/><rect class="k-coral" x="-20" y="-13" width="40" height="19" rx="6"/><rect class="k-corald" x="-20" y="-20" width="16" height="12" rx="3"/>' +
        '<rect class="k-cyan" x="-17" y="-17" width="10" height="7" rx="2"/><path class="k-yel" d="M20 -5 l6 5 l-6 5 z"/>' +
        '<g class="tr-wheel" transform="translate(-10 8)"><circle class="k-night" r="5"/><path class="s-white" stroke-width="1.6" d="M-3.5 0 h7 M0 -3.5 v7"/></g>' +
        '<g class="tr-wheel" transform="translate(10 8)"><circle class="k-night" r="5"/><path class="s-white" stroke-width="1.6" d="M-3.5 0 h7 M0 -3.5 v7"/></g>';
      s.appendChild(g);
    });
    return { scene: host, side: null, inst: inst };
  } };

  SC["L3HK1-15"] = { type: "choice", need: ["6 × (15 − 8)"], make: function (ctx) {   // mở khoá cửa phi thuyền
    var host = el("div"), inst = typeAns(ctx, host), cards = host.querySelector(".cards");
    cards.querySelectorAll(".card-opt").forEach(function (b, i) { b.insertBefore(UI.svg(ART.crystal(["k-cyan", "k-green", "k-coral", "k-yel"][i % 4]), "c20-gem"), b.firstChild); });
    var W = 640, H = 170, s = sky(W, H), clip = clipOf(s);
    var B = Box(ctx, s +
      '<g clip-path="url(#' + clip + ')"><g class="cockpit"><rect class="k-panel" x="70" y="18" width="500" height="152" rx="10"/><rect class="k-sky" x="150" y="34" width="340" height="80" rx="40"/><circle class="k-coral" cx="420" cy="74" r="22"/><ellipse class="s-dim" fill="none" stroke-width="4" cx="420" cy="76" rx="38" ry="8"/>' +
      '<rect class="k-line2" x="110" y="126" width="420" height="34" rx="12"/><circle class="k-green" cx="170" cy="143" r="8"/><circle class="k-yel" cx="200" cy="143" r="8"/><circle class="k-cyan" cx="230" cy="143" r="8"/><rect class="k-panel2" x="300" y="134" width="190" height="18" rx="9"/></g>' +
      '<g class="door"><rect class="k-panel door-l" x="70" y="18" width="250" height="152" rx="10"/><rect class="k-panel door-r" x="320" y="18" width="250" height="152" rx="10"/>' +
      '<rect class="s-line2" fill="none" stroke-width="4" x="70" y="18" width="500" height="152" rx="10"/><line class="s-line2" x1="320" y1="18" x2="320" y2="170" stroke-width="4"/></g></g>' +
      '<g class="lock"><rect class="k-paper c20-lock" x="110" y="38" width="420" height="96" rx="20"/>' + txt(320, 108, "6 × (15 − 8)", 62) +   /* #166: phép tính to hơn (44 → 62) */
      '<circle class="k-line3 lock-led" cx="549" cy="150" r="9"/></g>', W, H, "c20-sc15");
    var h = holder("c20-short"); fitInto(ctx, h, B);
    return { scene: el("div.c20-stack", h, cards), side: null, inst: inst };
  } };

  SC["L3HK1-16"] = { need: ["40 đồng vàng", "1/5"], number: true, make: numberScene(function () {
    return sky(640, 340) +
      '<g class="ship"><path class="k-corald" d="M40 232 H600 L560 300 H80 Z"/><path class="k-coral" d="M40 232 H600 L590 250 H50 Z"/>' +
      '<line class="s-line3" x1="320" y1="40" x2="320" y2="232" stroke-width="8"/><path class="k-paper" d="M326 52 Q420 110 326 200 Z"/><path class="k-yel" d="M360 108 l6 14 l15 1 l-12 9 l4 15 l-13 -8 l-13 8 l4 -15 l-12 -9 l15 -1 z"/></g>' +
      '<g class="chest"><rect class="k-yeld" x="70" y="150" width="130" height="82" rx="10"/><path class="k-yel" d="M70 168 Q135 116 200 168 Z"/><rect class="k-yel" x="70" y="164" width="130" height="14"/><rect class="k-panel" x="125" y="178" width="20" height="24" rx="4"/>' +
      '<circle class="k-yel coin" cx="100" cy="146" r="9"/><circle class="k-yel coin" cx="122" cy="138" r="9"/><circle class="k-yel coin" cx="160" cy="142" r="9"/></g>' +
      sign(135, 88, 96, 52) + txt(135, 99, "40", 34) +
      /* #36 (D50e): thẻ "1/5" treo CAO HƠN đầu vẹt (không che) · vẹt vẽ lại (đuôi dài, cánh, chân) – sau Xong vẹt vỗ cánh bay sang rương,
         ngậm 1 đồng vàng rồi bay VỀ CHỖ CŨ: cả con vẹt (cả đuôi) luôn ở trong khung, không bay mất. Vẽ thẻ trước để vẹt bay qua phía trước thẻ. */
      '<g class="tag15"><rect class="k-paper" x="222" y="74" width="56" height="42" rx="12"/><path class="k-paper" d="M243 115 h14 l-7 9 z"/>' + txt(250, 104, "1/5", 26) + '</g>' +
      '<g class="parrot" transform="translate(250 176)"><g class="parrot-in"><g class="parrot-body">' +
        '<path class="k-cyan" d="M-6 30 L-26 86 L-12 82 L-2 36 Z"/><path class="k-coral" d="M2 32 L-8 90 L4 84 L10 34 Z"/>' +                     // đuôi dài 2 màu
        '<path class="s-yeld" fill="none" d="M-6 37 v10 M6 37 v10" stroke-width="4" stroke-linecap="round"/>' +                          // chân
        '<ellipse class="k-green" cx="0" cy="8" rx="21" ry="30"/><ellipse class="k-yel" cx="6" cy="14" rx="10" ry="16" opacity=".85"/>' +            // thân + bụng
        '<g class="parrot-wing"><path class="k-greend" d="M-4 -6 Q-32 2 -24 38 Q-8 30 -2 6 Z"/></g>' +                                               // cánh
        '<circle class="k-green" cx="2" cy="-26" r="17"/><path class="k-coral" d="M-12 -38 q6 -12 16 -8 q-8 2 -10 10 z"/>' +                         // đầu + mào
        '<path class="k-yel" d="M15 -31 q15 3 8 17 l-11 -6 z"/><circle class="k-paper" cx="7" cy="-30" r="6"/><circle class="k-night" cx="8.5" cy="-30" r="3"/>' +
        '<g class="parrot-coin"><circle class="k-yel" cx="25" cy="-16" r="7"/><circle class="s-yeld" fill="none" stroke-width="2" cx="25" cy="-16" r="4"/></g>' +
      '</g></g></g>' +
      '<g class="bag"><path class="k-yeld" d="M440 230 q-30 -70 34 -88 h32 q64 18 34 88 z"/><path class="s-corald" fill="none" stroke-width="6" d="M474 144 l16 -14 l16 14"/></g>' +
      post(470, 80, 56);
  }, 640, 340, 470, 70, "c20-sc16") };

  SC["L3HK1-17"] = { number: true, fig: true, make: function (ctx, A) {   // cân thăng bằng; thẻ treo ở quả bí (📝 bọc quả bí trong g.item)
    var W = 840, H = 360;
    var B = Box(ctx, panel(210, 20, 620, 320) + nestFig(ctx.q.figure.svg, 220, 30, 600, 300, "scale") +
      '<line class="c20-string" x1="150" y1="236" x2="266" y2="182"/><circle class="k-line3" cx="266" cy="182" r="5"/>', W, H, "c20-sc17");
    var item = B.svg.querySelector("svg.fig .item"); if (item) item.classList.add("c20-pumpkin");
    B.at(A.blank, 104, 262, "on-tag");
    var h = holder(); fitInto(ctx, h, B); return { scene: h, side: A.pad };
  } };

  SC["L3HK1-18"] = { number: true, fig: true, make: function (ctx, A) {   // đếm tam giác; cả hình loé sáng khi Xong
    var W = 480, H = 300;
    var B = Box(ctx, panel(0, 0, W, H) + nestFig(ctx.q.figure.svg, 20, 14, 440, 260, "tri"), W, H, "c20-sc18");
    var h = holder("c20-tall"); fitInto(ctx, h, B);
    return { scene: el("div.c20-stack", h, el("div.c20-ansline", A.blank)), side: A.pad };
  } };

  /* câu 20 – #36 (D50e): sau Xong mỗi lọ bi NGHIÊNG ĐỔ về phía giỏ (xoay quanh góc đáy phải), bi trượt ra miệng lọ rồi rơi vào giỏ.
     Bi KHÔNG bay xuyên qua thành lọ. Toạ độ: lọ rộng 96, miệng ở y 146, đáy ở y 264; bi chạy theo biến CSS do hàm này tính sẵn. */
  SC["L3HK1-20"] = { need: ["52 viên bi"], number: true, make: numberScene(function () {
    var BALLS = [[-26, 60, "k-cyan"], [0, 66, "k-coral"], [26, 60, "k-green"], [-13, 40, "k-yel"], [13, 42, "k-cyan"], [0, 20, "k-coral"]];
    function rot(px, py, x, y, deg) { var r = deg * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), dx = x - px, dy = y - py; return [px + dx * c - dy * sn, py + dx * sn + dy * c]; }
    function jar(x, cls, deg, k0) {
      var P = [x + 48, 264], body = "M" + (x - 48) + " 150 h96 v94 q0 20 -20 20 h-56 q-20 0 -20 -20 z";
      var m = "", mouth = rot(P[0], P[1], x, 146, deg);
      function local(ax, ay, bx, by) { var q = rot(P[0], P[1], ax, ay, -deg); return "" + (q[0] - bx).toFixed(1) + "px," + (q[1] - by).toFixed(1) + "px"; }   // điểm tuyệt đối → độ dời trong lọ đã nghiêng
      BALLS.forEach(function (b, j) {
        var bx = x + b[0], by = 170 + b[1];
        var mx = mouth[0] + (j % 3 - 1) * 8, my = mouth[1] + 6;                                                       // trượt ra miệng lọ
        var tx = 428 + ((j * 2 + k0) % 12) * 13, ty = 184 - ((j + k0) % 2) * 15;                                      // chỗ nằm trong giỏ (đống bi nhô trên miệng giỏ)
        var px2 = (mx + tx) / 2, py2 = Math.min(my, ty) - 16 - (j % 2) * 10;                                            // đỉnh đường rơi
        var m1 = local(mx, my, bx, by).split(","), p1 = local(px2, py2, bx, by).split(","), t1 = local(tx, ty, bx, by).split(",");
        m += '<circle class="' + b[2] + ' marble" style="--mx:' + m1[0] + ';--my:' + m1[1] + ';--px:' + p1[0] + ';--py:' + p1[1] + ';--tx:' + t1[0] + ';--ty:' + t1[1] +
          ';--d:' + (650 + j * 50 + (k0 ? 120 : 0)) + 'ms" cx="' + bx + '" cy="' + by + '" r="12"/>';
      });
      return '<g class="jar ' + cls + '" style="--r:' + deg + 'deg;--ox:' + P[0] + 'px;--oy:' + P[1] + 'px"><path class="k-sky" opacity=".75" d="' + body + '"/>' + m +
        '<path class="s-dim" fill="none" stroke-width="5" d="' + body + '"/><rect class="k-line3" x="' + (x - 54) + '" y="138" width="108" height="16" rx="8"/></g>';
    }
    return sky(640, 340) + jar(110, "jar-b", 38, 1) + jar(260, "jar-a", 78, 0) +
      '<rect class="k-paper" x="62" y="70" width="96" height="56" rx="14"/>' + txt(110, 96, "Bình", 22) + txt(110, 120, "52", 24) +
      '<rect class="k-paper" x="212" y="84" width="96" height="40" rx="14"/>' + txt(260, 112, "An", 24) +
      '<g class="basket"><path class="k-coral" d="M380 196 h230 l-24 92 h-182 z"/><path class="s-corald" fill="none" stroke-width="5" d="M396 222 h198 M404 252 h182"/><rect class="k-corald" x="372" y="186" width="246" height="18" rx="9"/></g>' +
      post(495, 120, 64);
  }, 640, 340, 495, 108, "c20-sc20") };

  /* =====================================================================================================
     #136 · ĐỀ L3-HK1-DE4 (cô Nhung, Toán 3 – Ôn tập HK1 – Đề số 4): trình bày GIỐNG đề L3-HK1 – chỉ dùng lại các khuôn cảnh ở trên
     (bảng điều khiển đặt tính · biển số trên nền cửa sổ phi thuyền · cửa khoá phép tính · bốn hành tinh · kệ bậc thang).
     Không đổi câu, cách trả lời, cách chấm (máy chủ Code.gs 4.14 chấm như cũ). Câu 6, 7, 17, 18 có `play` (máy số, khối xoay, cân)
     → play.js vẽ, không qua đây. Đề đổi chữ (thiếu `need`) → câu đó về cách hiện thường. Hình vật lấy từ asset-kit (#135). */
  var ICO = {   // hình asset-kit (#135) chép nguyên – không id trong hình nên nhúng nhiều lần không đụng nhau
    can_nho: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-.6 0 41.2 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 8V32M5 12H35M5 12L1.8 23M5 12L8.2 23M35 12L31.8 23M35 12L38.2 23\" fill=\"none\"/><path d=\"M10 36Q10 31 20 31Q30 31 30 36Z\" fill=\"#8CC8F0\"/><path d=\"M1 23H9Q8.6 28 5 28Q1.4 28 1 23ZM31 23H39Q38.6 28 35 28Q31.4 28 31 23Z\" fill=\"#FCB515\"/><circle cx=\"20\" cy=\"8\" r=\"3\" fill=\"#FCB515\"/></g></svg>",
    thuoc_ke: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"13\" width=\"36\" height=\"14\" rx=\"2\" fill=\"#FCB515\"/><path d=\"M6.5 13V20.5M10.5 13V17.5M14.5 13V20.5M18.5 13V17.5M22.5 13V20.5M26.5 13V17.5M30.5 13V20.5M34.5 13V17.5\" fill=\"none\"/></g></svg>",
    binh_nuoc: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M23 9Q23 2 29 2Q34 2 34 9\" fill=\"none\" stroke-width=\"3.2\"/><path d=\"M5 13Q5 9 9 9H31Q35 9 35 13V35Q35 38 32 38H8Q5 38 5 35Z\" fill=\"#FCB515\"/><rect x=\"8\" y=\"4.5\" width=\"8\" height=\"5\" rx=\"1.5\" fill=\"#361D46\"/><rect x=\"7.5\" y=\"17\" width=\"25\" height=\"15\" rx=\"3\" fill=\"#FFF\"/></g></svg>",
    tao: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12C14 8 6 10 6 20C6 29 13 35 17 34C18.5 33.5 21.5 33.5 23 34C27 35 34 29 34 20C34 10 26 8 20 12Z\" fill=\"#58B592\"/><path d=\"M20 12C20 9 21 6 23 4\" fill=\"none\"/><path d=\"M22 8C25 3 31 3 33 5C30 9 26 10 22 8Z\" fill=\"#58B592\"/><path d=\"M11 18C11 15 13 13 15 13\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>",
    dua_hau: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"21\" rx=\"16.5\" ry=\"13.5\" fill=\"#58B592\"/><path d=\"M9 13Q14 21 9 29M16 8.5Q21 21 16 33.5M25 8.5Q20 21 25 33.5M32 13Q27 21 32 29\" fill=\"none\" stroke=\"#2F7F5C\" stroke-width=\"2.6\"/><ellipse cx=\"20\" cy=\"21\" rx=\"16.5\" ry=\"13.5\" fill=\"none\"/></g></svg>",
    cam: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"13.5\" fill=\"#FCB515\"/><path d=\"M20 9C22 4 28 3 30 5C28 9 24 10 20 9Z\" fill=\"#58B592\"/><circle cx=\"16\" cy=\"20\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"23\" cy=\"25\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"18\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M12 20C12 17 14 15 16 14\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>",
    buoi: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -.9 40 40.9\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6.5C29.5 6.5 36.5 14 36.5 23C36.5 31.5 29.5 37.5 20 37.5C10.5 37.5 3.5 31.5 3.5 23C3.5 14 10.5 6.5 20 6.5Z\" fill=\"#C9E36A\"/><path d=\"M20 6.5V3\" fill=\"none\"/><path d=\"M20 4C23 0 29 0 31 2C29 6 24 6 20 4Z\" fill=\"#58B592\"/><path d=\"M10 19C11 15 14 12 17 11\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>",
    quyen_vo: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"6\" width=\"25\" height=\"29\" rx=\"3\" fill=\"#8CC8F0\"/><path d=\"M12 31H33V35H12Q8 35 8 32Z\" fill=\"#FFF\"/><path d=\"M13 6V31\" fill=\"none\"/><rect x=\"17\" y=\"12\" width=\"11\" height=\"6\" rx=\"1.5\" fill=\"#FFF\"/></g></svg>",
    thung: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 14L11.5 7H35L28.5 14Z\" fill=\"#E2BC74\"/><path d=\"M28.5 14L35 7V31L28.5 37Z\" fill=\"#E2BC74\"/><rect x=\"5\" y=\"14\" width=\"23.5\" height=\"23\" rx=\"2\" fill=\"#F3D9A4\"/><path d=\"M16.8 14V21M15.5 7L22 14\" fill=\"none\" stroke=\"#B5651D\" stroke-width=\"2\"/></g></svg>"
  };
  function ico(id, x, y, w, cls) {   // đặt hình ICO[id] tại (x, y), rộng w, giữ tỉ lệ
    var s = ICO[id], vb = /viewBox="([^"]+)"/.exec(s)[1].split(/\s+/).map(Number), h = w * vb[3] / vb[2];
    return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h.toFixed(1) + '" viewBox="' + vb.join(" ") + '">' +
      s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + "</svg>";
  }
  function figSign(cls) {   // hình của 📝 trong khung giấy trên nền cửa sổ phi thuyền + biển có ô số bên phải (như câu 12 L3-HK1)
    return function (ctx, A) {
      var svg = ctx.q.figure.svg, f = figParts(svg), FH = 250, FW = Math.round(f.vb[2] * FH / f.vb[3]);
      if (FW > 420) { FW = 420; FH = Math.round(f.vb[3] * FW / f.vb[2]); }
      var H = 300, W = FW + 56 + 190, sx = W - 100, fy = Math.round((H - FH) / 2);
      var B = Box(ctx, sky(W, H) + panel(12, fy - 14, FW + 32, FH + 28) + nestFig(svg, 28, fy, FW, FH, "de4fig") + post(sx, 150, 124), W, H, "c20-de4." + cls);
      B.at(A.blank, sx, 128, "on-sign stack");
      var h = holder("de4h"); fitInto(ctx, h, B); return { scene: h, side: A.pad };
    };
  }
  function lockScene(expr) {   // cửa khoá phi thuyền như câu 15 L3-HK1: phép tính chữ to trên khoá, 4 viên đá quý là 4 lựa chọn
    return function (ctx) {
      var host = el("div"), inst = typeAns(ctx, host), cards = host.querySelector(".cards");
      cards.querySelectorAll(".card-opt").forEach(function (b, i) { b.insertBefore(UI.svg(ART.crystal(["k-cyan", "k-green", "k-coral", "k-yel"][i % 4]), "c20-gem"), b.firstChild); });
      var W = 640, H = 170, s = sky(W, H), clip = clipOf(s), fs = Math.min(66, Math.floor((/^[\d\s()+−×:.]+$/.test(expr) ? 740 : 680) / expr.length));   // #166: phép tính to hơn (trước: tối đa 44)
      var B = Box(ctx, s +
        '<g clip-path="url(#' + clip + ')"><g class="cockpit"><rect class="k-panel" x="70" y="18" width="500" height="152" rx="10"/><rect class="k-sky" x="150" y="34" width="340" height="80" rx="40"/><circle class="k-coral" cx="420" cy="74" r="22"/><ellipse class="s-dim" fill="none" stroke-width="4" cx="420" cy="76" rx="38" ry="8"/>' +
        '<rect class="k-line2" x="110" y="126" width="420" height="34" rx="12"/><circle class="k-green" cx="170" cy="143" r="8"/><circle class="k-yel" cx="200" cy="143" r="8"/><circle class="k-cyan" cx="230" cy="143" r="8"/><rect class="k-panel2" x="300" y="134" width="190" height="18" rx="9"/></g>' +
        '<g class="door"><rect class="k-panel door-l" x="70" y="18" width="250" height="152" rx="10"/><rect class="k-panel door-r" x="320" y="18" width="250" height="152" rx="10"/>' +
        '<rect class="s-line2" fill="none" stroke-width="4" x="70" y="18" width="500" height="152" rx="10"/><line class="s-line2" x1="320" y1="18" x2="320" y2="170" stroke-width="4"/></g></g>' +
        '<g class="lock"><rect class="k-paper c20-lock" x="' + (expr.length > 12 ? 84 : 110) + '" y="38" width="' + (expr.length > 12 ? 472 : 420) + '" height="96" rx="20"/>' + txt(320, Math.round(86 + fs * 0.36), expr, fs) +
        '<circle class="k-line3 lock-led" cx="549" cy="150" r="9"/></g>', W, H, "c20-sc15");
      var h = holder("c20-short"); fitInto(ctx, h, B);
      return { scene: el("div.c20-stack.c20-lockq", h, cards), side: null, inst: inst };
    };
  }
  /* #140 (M60) LUẬT CHUNG "LẬP SỐ BẰNG THẺ CHỮ SỐ": câu gõ số kiểu "tìm/lập số có n chữ số …" → hàng THẺ chữ số 0–9 dưới khung cảnh;
     bấm thẻ → chữ số lên ô trống đầu tiên (ô trăm → chục → đơn vị); bấm ô có số → gỡ (thẻ về hàng). KHÔNG gõ, không bàn phím.
     Đề có "khác nhau" → mỗi thẻ dùng 1 lần (như bộ thẻ thật: thẻ đã đặt lên ô thì hàng còn chỗ trống). Gửi như câu gõ số: chuỗi chữ số
     theo ô ("105") – máy chủ 4.14 chấm như cũ, không đổi đáp án. Đủ n ô mới bấm Xong được. Khung: cửa sổ phi thuyền + tranh giấy (như câu 12);
     chữ điều kiện lấy nguyên từ hình của 📝 (bỏ các ô "?"). */
  function lapSo(n) {
    var NAMES = { 1: ["đơn vị"], 2: ["chục", "đơn vị"], 3: ["trăm", "chục", "đơn vị"], 4: ["nghìn", "trăm", "chục", "đơn vị"] }[n];
    return function (ctx) {
      var q = ctx.q, saved = ctx.saved, once = /khác nhau/.test(q.prompt || "");
      var F = q.figure && q.figure.svg ? figParts(q.figure.svg).doc : null;
      var cond = F ? Array.prototype.map.call(F.querySelectorAll("text"), function (t) { return { t: t.textContent.trim(), fill: t.getAttribute("fill") || "" }; }).filter(function (c) { return c.t && c.t !== "?"; }) : [];
      var before = (q.blanks && q.blanks[0] && q.blanks[0].before) || "";
      var W = 640, H = cond.length ? 330 : 220, SW = 96, SH = 108, GAP = 18, x0 = W / 2 - (n * SW + (n - 1) * GAP) / 2 + (before ? 50 : 0), sy = 58;
      var m = sky(W, H) + panel(18, 16, W - 36, H - 32);
      if (before) m += txt(x0 - 70, sy + SH / 2 + 10, before, 28);
      for (var i = 0; i < n; i++) {
        var sx = x0 + i * (SW + GAP);
        m += txt(sx + SW / 2, sy - 12, NAMES[i], 19, "t-dim") +
          '<g class="ls-slot" data-i="' + i + '" role="button" tabindex="0" aria-label="ô ' + NAMES[i] + '">' +
          '<rect class="ls-box" x="' + sx + '" y="' + sy + '" width="' + SW + '" height="' + SH + '" rx="16"/>' +
          '<text class="ls-dig" x="' + (sx + SW / 2) + '" y="' + (sy + SH / 2 + 22) + '" font-size="64" font-weight="800" text-anchor="middle"></text></g>';
      }
      if (cond.length) {
        m += '<rect x="70" y="' + (sy + SH + 24) + '" width="' + (W - 140) + '" height="' + (cond.length * 38 + 22) + '" rx="16" fill="#E8F6F0"/>';
        cond.forEach(function (c, k) {   // chữ + màu nguyên như hình của 📝
          m += '<text x="' + W / 2 + '" y="' + (sy + SH + 24 + 44 + k * 38) + '" font-size="27" font-weight="800" text-anchor="middle" class="t-ink"' + (/^#[0-9a-f]{3,8}$/i.test(c.fill) ? ' style="fill:' + c.fill + '"' : "") + ">" + esc(c.t) + "</text>";
        });
      }
      var B = Box(ctx, m, W, H, "c20-lapso-box");
      var slots = Array.prototype.slice.call(B.svg.querySelectorAll(".ls-slot")), val = [];
      for (var j = 0; j < n; j++) val.push("");
      var row = el("div.c20-dcards", { role: "group", "aria-label": "Thẻ chữ số" }), cards = {};
      "1234567890".split("").forEach(function (d) {
        var b = el("button.c20-dcard", { type: "button", "data-d": d, "aria-label": "thẻ " + d }, el("span", d));
        b.addEventListener("click", function () { put(d); });
        cards[d] = b; row.appendChild(b);
      });
      function paint() {
        slots.forEach(function (g, i) { g.querySelector(".ls-dig").textContent = val[i]; g.classList.toggle("full", val[i] !== ""); });
        var next = val.indexOf(""); slots.forEach(function (g, i) { g.classList.toggle("next", i === next); });
        if (once) Object.keys(cards).forEach(function (d) { var used = val.indexOf(d) >= 0; cards[d].classList.toggle("used", used); cards[d].disabled = used; });
      }
      function pop(g) { if (!g || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return; g.classList.remove("pop"); void g.getBoundingClientRect(); g.classList.add("pop"); }
      function put(d) {
        var i = val.indexOf(""); if (i < 0) return;
        if (once && val.indexOf(d) >= 0) return;
        val[i] = d; paint(); pop(slots[i]); ctx.changed();
      }
      function take(i) { if (val[i] === "") return; val[i] = ""; paint(); ctx.changed(); }
      slots.forEach(function (g, i) {
        g.addEventListener("click", function () { take(i); });
        g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " " || e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); take(i); } });
      });
      String(saved == null ? "" : saved).replace(/\D/g, "").slice(0, n).split("").forEach(function (d) { if (d) put(d); });
      paint();
      var h = holder("c20-lshold"); fitInto(ctx, h, B);
      return { scene: el("div.c20-stack.c20-lapso", h, row), side: null,
        inst: { getValue: function () { return val.join(""); }, isComplete: function () { return val.indexOf("") < 0; } } };
    };
  }
  /* đặt tính: cùng bảng điều khiển + hình trang trí của L3-HK1 (tên lửa, cần cẩu, rô-bốt); câu 11: vở và 7 thùng; câu 16: hai bạn ngoài hành tinh */
  SC["L3HK1DE4-02"] = SC["L3HK1-02"];
  SC["L3HK1DE4-05"] = SC["L3HK1-05"];
  SC["L3HK1DE4-08"] = SC["L3HK1-08"];
  /* #140 (M60): câu 11 không có bối cảnh vũ trụ → vở và 7 thùng ở TRONG PHÒNG (tranh giấy), cả câu trong khung cảnh như câu 12 */
  SC["L3HK1DE4-11"] = { type: "column", need: ["quyển vở", "7 thùng"], make: consoleScene(roomPic(440, 160,
    '<rect x="22" y="62" width="104" height="10" rx="4" fill="#B5651D" stroke="#361D46" stroke-width="2.5"/>' +
    '<rect x="32" y="72" width="8" height="66" rx="3" fill="#B5651D" stroke="#361D46" stroke-width="2.5"/><rect x="108" y="72" width="8" height="66" rx="3" fill="#B5651D" stroke="#361D46" stroke-width="2.5"/>' +
    '<g class="alien"><g class="alien-in">' + ico("quyen_vo", 50, 14, 40) + ico("quyen_vo", 42, 26, 40) + ico("quyen_vo", 56, 36, 40) + "</g></g>" +
    [0, 1, 2, 3, 4, 5, 6].map(function (i) { return ico("thung", 146 + i * 39, 98, 38); }).join("")), 440, 160, "sc11", true) };
  SC["L3HK1DE4-16"] = { type: "column", make: consoleScene(ART.alien(60, 80, 0.9, "coral") + ART.alien(112, 196, 0.9, "cyan"), 170, 270, "sc16") };
  /* câu gõ số có hình của 📝: hình trong khung giấy + biển có ô số */
  SC["L3HK1DE4-01"] = { number: true, fig: true, need: ["truyện cổ tích", "48 quyển"], make: figSign("de4-q1") };
  SC["L3HK1DE4-04"] = { number: true, fig: true, need: ["đường kính AB", "14 cm"], make: figSign("de4-q4") };
  SC["L3HK1DE4-12"] = { number: true, fig: true, need: ["45 kg", "1/5"], make: figSign("de4-q12") };     // cả nhà ăn cơm + bao gạo (M47: không sơ đồ)
  /* #140 (M60): câu 19 LẬP SỐ bằng THẺ CHỮ SỐ (không gõ) – xem lapSo() */
  SC["L3HK1DE4-19"] = { number: true, own: true, fig: true, need: ["ba chữ số", "tổng các chữ số"], make: lapSo(3) };
  SC["L3HK1DE4-20"] = { number: true, fig: true, need: ["24 bạn nữ", "6 bạn"], make: figSign("de4-q20") };   // nhóm bạn lố nhố (không đúng số)
  /* câu chọn chỉ có phép tính: phép tính chữ to trên cửa khoá (như câu 15 L3-HK1) */
  SC["L3HK1DE4-10"] = { type: "choice", need: ["32 × 3"], make: lockScene("32 × 3") };
  SC["L3HK1DE4-14"] = { type: "choice", need: ["84 : 4 + 3"], make: lockScene("84 : 4 + 3") };
  SC["L3HK1DE4-15"] = { type: "choice", need: ["Hiệu của 812 và 357"], make: lockScene("Hiệu của 812 và 357") };
  /* câu 3 (đổi đơn vị): mỗi thẻ có hình đồ đo theo đơn vị trên thẻ (cân · thước · bình) – M47 "thêm hình cho vui mắt", không lộ đáp án */
  SC["L3HK1DE4-03"] = { type: "choice", need: ["Câu nào đúng?"], make: function (ctx) {
    var host = el("div.c20-units"), inst = typeAns(ctx, host);
    host.querySelectorAll(".card-opt").forEach(function (b) {
      var t = (b.querySelector(".opt-text") || b).textContent, k = /\d\s*k?g\b/.test(t) ? "can_nho" : /\d\s*m?l\b/.test(t) ? "binh_nuoc" : "thuoc_ke";
      b.insertBefore(UI.svg(ICO[k], "c20-uic"), b.firstChild);
    });
    return { scene: host, side: null, inst: inst };
  } };
  /* câu 9 (đọc số): bốn hành tinh như câu 9 L3-HK1 */
  SC["L3HK1DE4-09"] = { type: "choice", need: ["Số 604"], make: SC["L3HK1-09"].make };
  /* câu 13 (xếp quả theo cân nặng): kệ bậc thang như câu 13 L3-HK1 – thẻ có HÌNH QUẢ (cùng cỡ, không lộ nặng nhẹ); bậc có quả cân to dần (nhẹ → nặng) thay cốc nước */
  SC["L3HK1DE4-13"] = { type: "order", need: ["cân nặng"], make: function (ctx) {
    var q = ctx.q, host = el("div.c20-shelf"), inst = typeAns(ctx, host), FR = { "Táo": "tao", "Dưa hấu": "dua_hau", "Cam": "cam", "Bưởi": "buoi" };
    host.querySelectorAll(".chip").forEach(function (c) {
      var t = c.textContent, k = Object.keys(FR).filter(function (n) { return t.indexOf(n) === 0; })[0];
      if (k) c.insertBefore(UI.svg(ICO[FR[k]], "c20-thing"), c.firstChild);
    });
    var cells = host.querySelectorAll(".order-cell"), n = cells.length;
    cells.forEach(function (cell, i) {
      var wt = UI.svg('<svg viewBox="0 0 80 80"><path class="k-line3" d="M16 74 L24 30 H56 L64 74 Z"/><path class="s-line3" fill="none" stroke-width="6" stroke-linecap="round" d="M32 30 Q40 12 48 30"/></svg>', "c20-cupbox");
      wt.style.setProperty("--s", (0.62 + i * 0.16).toFixed(2));
      var num = cell.querySelector(".order-num");
      cell.insertBefore(wt, num);
      cell.style.setProperty("--step", i);
      num.textContent = i === 0 ? (q.orderHint && q.orderHint.first || "") : i === n - 1 ? (q.orderHint && q.orderHint.last || "") : "";
    });
    var hint = host.querySelector(".order-hint"); if (hint) hint.remove();
    host.querySelectorAll(".order-arrow").forEach(function (a) { a.remove(); });
    var lbl = host.querySelector(".pp-pool-label"); if (lbl) lbl.textContent = "";
    return { scene: host, side: null, inst: inst };
  } };

  /* ---------- Canh.mount ---------- */
  function usable(q, S) {
    if (!S || !QTypes[q.type]) return false;
    if (S.number && q.type !== "number") return false;
    if (S.type && q.type !== S.type) return false;
    if (S.fig && !(q.figure && q.figure.svg)) return false;
    return (S.need || []).every(function (s) { return (q.prompt || "").indexOf(s) >= 0; });
  }
  function mount(q, host, saved, opts) {
    opts = opts || {};
    if (opts.readOnly) return null;
    /* #150 (M68, thiet-ke/LUAT-TUONG-TAC.md): câu có layout "doc" → BỐ CỤC DỌC (đề → hình → trả lời → bàn phím / khay dưới cùng).
       Đề đã duyệt trước #150 không có trường này → đi đường cũ bên dưới, không đổi. */
    if (q && q.layout === "doc" && !opts.noPlay && window.Play && Play.mountDoc && QTypes[q.type]) {
      var dv = null; try { dv = Play.mountDoc(q, host, saved, opts, KIT); } catch (e) { if (window.console) console.warn("Play: bỏ bố cục dọc " + q.id + " – " + e.message); }
      if (dv) return dv;
    }
    /* #43 (🎲 #40, D52): câu có trường `play` → cảnh GAME (js/components/play.js + js/play/<kind>.js) thay cho cảnh 20-cau.
       Không có `play` (hoặc play.js chưa nạp / lỗi) → như cũ. */
    if (q && q.play && q.play.kind && !opts.noPlay && window.Play && QTypes[q.type]) {
      var pv = null; try { pv = Play.mount(q, host, saved, opts, KIT); } catch (e) { if (window.console) console.warn("Play: bỏ cảnh game " + q.id + " – " + e.message); }
      if (pv) return pv;
    }
    var S = SC[q && q.id];
    if (!usable(q, S)) return null;
    var ctx = { q: q, saved: saved, opts: opts, off: [], changed: function () { if (opts.onChange) opts.onChange(); } };
    function cleanup() { ctx.off.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); }
    var view, inst;
    try {
      var n = parseInt(String(q.id).slice(-2), 10);
      view = el("div.qview.c20.qtype-" + q.type + ".c20-q" + n);
      view.appendChild(el("div.q-prompt", el("p.q-text", q.prompt || "")));
      var A = q.type === "number" && !S.own ? numberAns(ctx) : {};   // #140: S.own = cảnh tự giữ câu trả lời (lập số bằng thẻ) – không bàn phím
      var R = S.make(ctx, A);
      inst = R.inst || A.inst;
      view.appendChild(el("div.c20-body" + (q.type === "number" ? ".num" : ""), R.scene, R.side || null));
      if (view.querySelector(".c20-lock")) view.classList.add("c20-tinh");   // #166: câu chỉ có phép tính (cửa khoá) → chữ to hơn (canh.css)
    } catch (e) {   // đề đổi khác bản cảnh vẽ → bỏ cảnh, dùng cách hiện thường
      cleanup();
      if (window.console) console.warn("Canh: bỏ cảnh " + q.id + " – " + e.message);
      return null;
    }
    UI.clear(host); host.appendChild(view);
    return { view: view, getValue: inst.getValue, isComplete: inst.isComplete, destroy: cleanup };
  }

  /* ---------- thưởng chung sau Xong: giống nhau cho đúng và sai ---------- */
  function reward(scr, view, xong, then) {
    scr.classList.add("rewarding"); if (view) view.classList.add("played");
    var st = scr.querySelector(".station.cur"), reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var played = view && view.classList.contains("c20");
    /* #58A (DAC-TA-L1 luật 5): lớp 1 – hoạt hình riêng của cảnh (api.played) + sao bay, ~1,2 s rồi tự sang câu sau */
    var l1 = view && view.classList.contains("play-l1");
    var hold = 0;   // #77: cảnh lớp 1 báo hoạt hình dài hơn (played() trả số ms, vd câu 6 xe chạy ~3,5 s) → chờ xem hết rồi mới sang câu (tối đa 6 s)
    if (l1 && view._onPlayed) { var r = view._onPlayed(); hold = typeof r === "number" && r > 0 ? Math.min(6000, r) : 0; }
    var l1ms = Math.max(1200, hold);
    if (!st || !xong || !document.body.animate) { setTimeout(then, l1 ? l1ms : played ? 1500 : 300); return; }
    var a = xong.getBoundingClientRect(), b = st.getBoundingClientRect();
    var star = el("div.c20-fly", UI.icon("star")); document.body.appendChild(star);
    var x0 = a.left + a.width / 2 - 28, y0 = a.top + a.height / 2 - 28, x1 = b.left + b.width / 2 - 28, y1 = b.top + b.height / 2 - 28;
    var mx = (x0 + x1) / 2 + 60, my = Math.min(y0, y1) + (Math.max(y0, y1) - Math.min(y0, y1)) * 0.35;
    star.animate([
      { transform: "translate(" + x0 + "px," + y0 + "px) scale(.6) rotate(0deg)" },
      { transform: "translate(" + mx + "px," + my + "px) scale(1.5) rotate(160deg)", offset: .55 },
      { transform: "translate(" + x1 + "px," + y1 + "px) scale(.7) rotate(300deg)" }], { duration: reduce ? 300 : 950, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = function () {
      star.remove(); st.classList.add("done", "c20-pop");
      if (!reduce) burst(b.left + b.width / 2, b.top + b.height / 2);
    };
    setTimeout(then, l1 && hold ? l1ms : reduce ? 700 : l1 ? 1200 : played ? 2100 : 1300);
  }
  function burst(cx, cy) {
    var cols = ["var(--c-yel)", "var(--c-cyan)", "var(--c-green)", "var(--c-coral)"];
    for (var i = 0; i < 10; i++) {
      var s = el("div.c20-spark", UI.icon("star")); s.style.color = cols[i % 4]; s.style.left = cx + "px"; s.style.top = cy + "px";
      document.body.appendChild(s);
      var ang = i / 10 * Math.PI * 2, d = 46 + (i % 3) * 16;
      s.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: "translate(calc(-50% + " + Math.cos(ang) * d + "px), calc(-50% + " + Math.sin(ang) * d + "px)) scale(1)", opacity: 0 }],
        { duration: 700, easing: "ease-out", fill: "forwards" }).onfinish = (function (n) { return function () { n.remove(); }; })(s);
    }
  }

  /* bộ dựng cảnh dùng chung cho play.js (#43) */
  var KIT = { Box: Box, fitInto: fitInto, holder: holder, numberAns: numberAns, typeAns: typeAns, figParts: figParts, nestFig: nestFig, panel: panel, ART: ART, txt: txt, esc: esc };
  window.Canh = { mount: mount, reward: reward, kit: KIT, has: function (q) { return !!(q && q.play && q.play.kind && window.Play) || usable(q, SC[q && q.id]); } };
})();
