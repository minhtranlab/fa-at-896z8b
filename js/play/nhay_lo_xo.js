/* 💻 #211 (D119) · kind "nhay_lo_xo" – NHẢY TRÊN TIA SỐ BẰNG LÒ XO (khuôn K14B, lớp 1: cộng, trừ phạm vi 20).
   Ý Matific "Nhảy trên trục số" (HoppingOnTheNumberLine – CO-CHE CC01): chỉ học cơ chế, hình tự vẽ.
   #215 (Minh duyệt lô 214): VẼ LẠI theo ảnh mẫu Matific – lò xo ĐỨNG trên tia số, đặt DƯỚI quả bóng; bóng nén lò xo rồi bay MỘT vòng cung
   lên tới số mới (không nảy tưng từng bước). Lò xo vẽ đều (cuộn đẳng cự, như asset-kit lo_xo), nhãn "→ 6" / "← 2" trên thân lò xo.
   play: {kind:"nhay_lo_xo", den:20, a:7 [, dich:13, dat:1]}
   · Mức 1–3 (câu choice): khay lò xo dưới cùng; chạm (hoặc kéo) một lò xo → lò xo đứng vào chỗ bóng (số a, khung nét đứt), bóng bay tới a + k.
     Chạm lò xo trên tia số → về khay, bóng về a. Đáp án = id lò xo.
   · Mức 4 (play.dat, câu tap): các lò xo RIÊNG – con đặt TỪNG lò xo vào VỊ TRÍ trên tia số: chạm lò xo ở khay → lò xo đứng vào chỗ bóng đang
     dừng (khung nét đứt), bóng bay tiếp; kéo lò xo thả vào số nào thì đứng ở số đó. Bóng đi từ a: gặp lò xo thì bay tiếp, hết lò xo thì dừng.
     Đáp số = các lò xo đang đứng trên tia số (máy chủ chấm tập, không theo thứ tự – D108). Đích (số dich) có lá cờ nhỏ (số đã ghi trong lời đề).
   · Không chữ báo đúng / sai (L2), không lời hướng dẫn thao tác; lò xo ở khay rung nhẹ tới cú chạm đầu (L1). ↻ = mọi lò xo về khay.
   · Bản in (play.__in): tia số, bóng ở a, cờ đích, khay lò xo (con khoanh lò xo ở phần lựa chọn). */
(function () {
  "use strict";
  var W = 600, H = 360, Y0 = 182, XL = 46, XR = 554, TRAY = 340, SH = 72, SW = 44;
  var INK = "#361D46";
  Play.register("nhay_lo_xo", {
    W: W, H: H, answer: true,
    build: function (K) {
      var svg = K.svg, el = K.el, q = K.q, P = K.play, CH = q.choices || [], DAT = !!P.dat || q.type === "tap";
      var N = Math.max(5, Math.min(20, +P.den || 20)), A = Math.max(0, Math.min(N, +P.a || 0)), step = (XR - XL) / N;
      function X(v) { return XL + v * step; }
      function buoc(t) { var m = /([→←])\s*(\d+)/.exec(String(t)); return m ? (m[1] === "←" ? -m[2] : +m[2]) : 0; }
      /* nền + tia số */
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#F4FBFF", "data-bg": 1 }, svg);
      el("rect", { x: 0, y: Y0 + 2, width: W, height: H - Y0, fill: "#EAF6E4", "data-bg": 1 }, svg);
      el("rect", { x: 10, y: TRAY - 100, width: W - 20, height: 114, rx: 18, fill: "#FFF1DC", stroke: "#EBD9BC", "stroke-width": 2.5, "data-bg": 1 }, svg);
      el("line", { x1: XL - 18, y1: Y0, x2: XR + 18, y2: Y0, stroke: INK, "stroke-width": 4, "stroke-linecap": "round", "data-bg": 1 }, svg);
      el("path", { d: "M" + (XR + 20) + " " + (Y0 - 7) + " L" + (XR + 30) + " " + Y0 + " L" + (XR + 20) + " " + (Y0 + 7) + "Z", fill: INK, "data-bg": 1 }, svg);
      for (var v = 0; v <= N; v++) {
        el("line", { x1: X(v), y1: Y0 - 8, x2: X(v), y2: Y0 + 8, stroke: INK, "stroke-width": v % 5 === 0 ? 3.5 : 2.5, "data-bg": 1 }, svg);
        K.text(svg, X(v), Y0 + 30, String(v), { "font-size": N > 10 ? 17 : 22, "data-bg": 1 });
      }
      /* cờ đích (số đã có trong lời đề) */
      var DICH = P.dich != null ? +P.dich : (function () { var m = /tới (?:đúng )?số (\d+)\??$/.exec(String(q.prompt || "")); return m ? +m[1] : null; })();
      if (DICH != null && DICH >= 0 && DICH <= N) {
        var fx = X(DICH), fg = el("g", { "data-ov": "co-dich", "pointer-events": "none" }, svg);
        el("line", { x1: fx, y1: Y0 - 2, x2: fx, y2: Y0 - 58, stroke: INK, "stroke-width": 3, "stroke-linecap": "round" }, fg);
        el("path", { d: "M" + fx + " " + (Y0 - 58) + " L" + (fx + 22) + " " + (Y0 - 50) + " L" + fx + " " + (Y0 - 42) + "Z", fill: "#58B592", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, fg);
      }
      /* lò xo: cuộn đều (5 vòng) giữa đế vàng và mặt nảy cam, nhãn bước nhảy trên thân. Gốc (0,0) = giữa đáy đế. */
      function veLoXo(g, k, nen) {
        var inner = el("g", { "class": "lx-than" }, g), x0 = -SW / 2 + 5, x1 = SW / 2 - 5, yb = -7, yt = -SH + 7, n = 6, st = (yb - yt) / n, sau = "", truoc = "";
        for (var i = 0; i < n; i++) {
          var y = yb - i * st, xm = (x0 + x1) / 2;
          truoc += "M" + x0 + " " + (y - st * 0.5).toFixed(1) + "Q" + xm + " " + (y + st * 0.55).toFixed(1) + " " + x1 + " " + (y - st * 0.5).toFixed(1);
          sau += "M" + x1 + " " + (y - st * 0.5).toFixed(1) + "Q" + xm + " " + (y - st * 1.55).toFixed(1) + " " + x0 + " " + (y - st * 1.5).toFixed(1);
        }
        el("path", { d: sau, fill: "none", stroke: "#7D8699", "stroke-width": 2.6, "stroke-linecap": "round" }, inner);
        el("path", { d: truoc, fill: "none", stroke: INK, "stroke-width": 4.2, "stroke-linecap": "round" }, inner);
        el("path", { d: truoc, fill: "none", stroke: "#D9DEE8", "stroke-width": 1.6, "stroke-linecap": "round" }, inner);
        var mat = el("rect", { x: -SW / 2 + 2, y: -SH - 1, width: SW - 4, height: 7, rx: 3, fill: "#FF7A59", stroke: INK, "stroke-width": 2.2 }, g);
        el("rect", { x: -SW / 2, y: -7, width: SW, height: 7, rx: 3, fill: "#FCB515", stroke: INK, "stroke-width": 2.2 }, g);
        /* nhãn trên thân lò xo (như nhãn trên lọ lò xo Matific) – không che số dưới tia */
        el("rect", { x: -24, y: -31, width: 48, height: 21, rx: 6, fill: nen || "#FFFFFF", stroke: INK, "stroke-width": 2 }, g);
        K.text(g, 0, -14.5, (k > 0 ? "→ " : "← ") + Math.abs(k), { "font-size": 17, fill: INK });
        return { inner: inner, mat: mat };
      }
      /* chỗ đặt lò xo kế tiếp (khung nét đứt ở chỗ bóng đang đứng) */
      var cho = el("rect", { x: -SW / 2 - 4, y: -SH - 4, width: SW + 8, height: SH + 6, rx: 8, fill: "#FFFFFF", "fill-opacity": 0.6, stroke: "#9C95C6", "stroke-width": 2.5, "stroke-dasharray": "6 4", "data-ov": "o-lo-xo", "pointer-events": "none" }, svg);
      function veCho(v) { if (v == null || v < 0 || v > N || (!DAT && dat.length)) { cho.setAttribute("opacity", 0); return; } cho.setAttribute("opacity", 1); cho.setAttribute("transform", "translate(" + X(v).toFixed(1) + " " + Y0 + ")"); }
      /* khay lò xo */
      var gap = Math.min(132, (W - 60) / Math.max(1, CH.length)), lop = el("g", {}, svg);
      var lx = CH.map(function (c, i) {
        var hx = W / 2 + (i - (CH.length - 1) / 2) * gap, g = el("g", { "data-ov": "lo-xo", "data-id": c.id, role: "button", "aria-label": "lò xo " + c.text }, lop), gi = el("g", {}, g);
        var k = buoc(c.text), ve = veLoXo(gi, k);
        el("rect", { x: -SW / 2 - 12, y: -SH - 10, width: SW + 24, height: SH + 40, fill: "transparent", "class": "pl-hit" }, g);
        var o = { id: c.id, k: k, g: g, gi: gi, ve: ve, home: { x: hx, y: TRAY - 12 }, pos: null };
        o.m = K.mover(g, o.home.x, o.home.y);
        return o;
      });
      var dat = [];   // lò xo đang đứng trên tia số (theo thứ tự đặt)
      function o$(id) { return lx.filter(function (o) { return o.id === id; })[0]; }
      function tai(v) { return dat.filter(function (o) { return o.pos === v; })[0]; }
      /* bóng */
      var ball = el("g", { "data-ov": "bong", "pointer-events": "none" }, svg);
      el("circle", { r: 15, fill: "#F2545B", stroke: INK, "stroke-width": 3 }, ball);
      el("path", { d: "M-15 0 Q0 -8 15 0 M-15 0 Q0 8 15 0", fill: "none", stroke: "#FFFFFF", "stroke-width": 2.2, opacity: 0.8 }, ball);
      el("circle", { cx: -5, cy: -6, r: 3.5, fill: "#FFFFFF", opacity: 0.8 }, ball);
      var bp = { x: X(A), y: Y0 - 17 }, bay = [], bt = 0, cuoi = A;
      function yNghi(v) { return tai(v) ? Y0 - SH - 16 : Y0 - 17; }
      function veBong() { ball.setAttribute("transform", "translate(" + bp.x.toFixed(1) + " " + bp.y.toFixed(1) + ")"); }
      /* đường bay: từ a, gặp lò xo thì nảy một vòng cung tới v + k (ra ngoài tia thì dừng ở đầu tia); mỗi lò xo dùng một lần */
      function duong() {
        var v = A, out = [], dung = {};
        while (true) {
          var o = tai(v); if (!o || dung[o.id]) break; dung[o.id] = 1;
          var t = Math.max(0, Math.min(N, v + o.k)); out.push({ tu: v, toi: t, o: o }); if (t === v) break; v = t;
        }
        return { buoc: out, cuoi: v };
      }
      function chay(ngay) {
        var d = duong(); cuoi = d.cuoi; bay = d.buoc.slice(); bt = 0;
        if (ngay || K.reduced || !bay.length) { bay = []; bp.x = X(cuoi); bp.y = yNghi(cuoi); veBong(); }
        else { bp.x = X(A); bp.y = yNghi(A); veBong(); }
        veCho(DAT ? cuoi : A);
      }
      function veNen(o, len) { o.gi.setAttribute("transform", len ? "translate(0 " + (SH * 0.18).toFixed(1) + ") scale(1 " + 0.82 + ")" : ""); }
      K.frame(function (dt) {
        if (!bay.length) return;
        var b = bay[0], dur = 420 + 28 * Math.abs(b.toi - b.tu); bt += dt;
        if (bt < 140) { veNen(b.o, true); bp.y = Y0 - SH - 16 + SH * 0.18 * (bt / 140); veBong(); return; }   // nén lò xo
        veNen(b.o, false);
        var t = Math.min(1, (bt - 140) / dur), x0 = X(b.tu), x1 = X(b.toi), y0 = Y0 - SH - 16, y1 = yNghi(b.toi), hh = Math.min(80, 36 + 5 * Math.abs(b.toi - b.tu));
        bp.x = x0 + (x1 - x0) * t; bp.y = y0 + (y1 - y0) * t - 4 * hh * t * (1 - t); veBong();
        if (t >= 1) { bay.shift(); bt = 0; }
      });
      function veDat() { dat.forEach(function (o) { o.m.to(X(o.pos), Y0); }); }
      function vao(o, v) {   // đặt lò xo o đứng ở số v (choice: chỉ một lò xo, ở số a)
        if (!DAT) { v = A; dat.slice().forEach(function (x) { if (x !== o) ve(x); }); }
        if (v < 0 || v > N) { ve(o); return; }
        var cu = tai(v); if (cu && cu !== o) ve(cu);
        if (dat.indexOf(o) < 0) dat.push(o); o.pos = v; K.top(o.g); veDat(); chay(false); K.changed();
      }
      function ve(o) { var i = dat.indexOf(o); if (i >= 0) dat.splice(i, 1); o.pos = null; o.m.to(o.home.x, o.home.y); veNen(o, false); }
      function veVe(o) { ve(o); chay(false); K.changed(); }
      if (!P.__in) lx.forEach(function (o) {
        K.drag(o.g, {
          start: function () { o.m.drag = true; K.top(o.g); },
          move: function (p) { o.m.set(p.x, p.y + 12); o.m.drag = true; },
          drop: function (p) {
            o.m.drag = false;
            var v = Math.round((p.x - XL) / step);
            if (p.y > Y0 - SH - 70 && p.y < TRAY - 104 && v >= 0 && v <= N) vao(o, DAT ? v : A);
            else if (o.pos != null) veVe(o); else o.m.to(o.home.x, o.home.y);
          },
          tap: function () { if (o.pos != null) veVe(o); else vao(o, DAT ? cuoi : A); }
        });
      });
      chay(true);
      if (P.__in) return { reset: function () {}, getValue: function () { return DAT ? [] : ""; }, isComplete: function () { return false; } };
      function gia() { return DAT ? dat.map(function (o) { return o.id; }).sort() : (dat[0] ? dat[0].id : ""); }
      return {
        reset: function (initial) {
          dat.slice().forEach(function (o) { ve(o); o.m.set(o.home.x, o.home.y); });
          if (initial) {
            var sv = DAT ? (Array.isArray(K.saved) ? K.saved : []) : (typeof K.saved === "string" && K.saved ? [K.saved] : []);
            var v0 = A; sv.forEach(function (id) { var o = o$(id); if (!o || o.pos != null) return; dat.push(o); o.pos = v0; o.m.set(X(v0), Y0); v0 = Math.max(0, Math.min(N, v0 + o.k)); if (!DAT) return; });
            chay(true);
            if (K.goiY) K.goiY(lx.map(function (o) { return o.gi; }));
          } else { chay(true); K.changed(); }
        },
        getValue: function () { return gia(); },
        isComplete: function () { return dat.length > 0; },
        state: function () { return { dat: dat.map(function (o) { return [o.id, o.pos]; }), bong: cuoi, bay: bay.length }; }
      };
    }
  });
})();
