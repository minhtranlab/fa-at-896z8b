/* 📝 #99 · THƯ VIỆN HÌNH cho đề 5 chặng FA (TTH…2B) – dùng chung cho mọi kind fa_*. Plan: thiet-ke/de-5-chang/DESIGN-BUILD-PLAN.md mục C3.
   FAVat.ve(K, parent, ten, {s}) → nhóm <g>, tâm (0,0), nằm gọn trong khoảng ±30 khi s = 1. Thêm vật mới = thêm 1 hàm vào VE (không sửa kind).
   FAVat.hinh(K, parent, ten, r, mau) → hình phẳng: tron · vuong · tamgiac · chunhat (r = nửa cạnh dài).  FAVat.dau(K, parent) → chấm vàng đánh dấu "đã đếm".
   Vật vẽ nền sáng, nét cùng tông đậm hơn (như dem_vat, quy_luat); phân biệt vật bằng HÌNH DÁNG, không chỉ bằng màu. */
(function () {
  "use strict";
  var VE = {
    dau_tay: function (e, g) {
      e("path", { d: "M0 26 C-14 20 -25 4 -22 -7 C-20 -17 -8 -18 0 -13 C8 -18 20 -17 22 -7 C25 4 14 20 0 26Z", fill: "#F2545B", stroke: "#B8323B", "stroke-width": 3, "stroke-linejoin": "round" }, g);
      [[-11, -3], [0, 2], [11, -3], [-6, 10], [6, 10], [0, 18]].forEach(function (p) { e("ellipse", { cx: p[0], cy: p[1], rx: 1.7, ry: 2.8, fill: "#FFE08A" }, g); });
      e("path", { d: "M0 -12 L-15 -15 L-7 -20 L-9 -28 L0 -22 L9 -28 L7 -20 L15 -15Z", fill: "#58B592", stroke: "#3E9474", "stroke-width": 2, "stroke-linejoin": "round" }, g);
    },
    cam: function (e, g) {
      e("circle", { cy: 2, r: 23, fill: "#FFA53D", stroke: "#D9822B", "stroke-width": 3 }, g);
      [[-9, 8], [6, 12], [10, -2], [-3, -4]].forEach(function (p) { e("circle", { cx: p[0], cy: p[1], r: 1.5, fill: "#D9822B" }, g); });
      e("path", { d: "M0 -20 Q10 -32 20 -26 Q12 -16 0 -20Z", fill: "#58B592", stroke: "#3E9474", "stroke-width": 2 }, g);
    },
    tao: function (e, g) {
      e("path", { d: "M0 -14 Q-22 -24 -24 0 Q-22 26 0 22 Q22 26 24 0 Q22 -24 0 -14Z", fill: "#FF5A4E", stroke: "#C73A30", "stroke-width": 3 }, g);
      e("path", { d: "M0 -14 Q2 -24 6 -28", stroke: "#7a5233", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
      e("path", { d: "M6 -22 Q18 -30 22 -20 Q12 -16 6 -22Z", fill: "#58B592" }, g);
      e("ellipse", { cx: -9, cy: -4, rx: 4, ry: 7, fill: "#fff", opacity: 0.5 }, g);
    },
    ga_con: function (e, g) {
      e("path", { d: "M-6 20 V29 M6 20 V29 M-11 29 H-2 M2 29 H11", stroke: "#E8752A", "stroke-width": 3.5, "stroke-linecap": "round", fill: "none" }, g);
      e("ellipse", { cx: 0, cy: 8, rx: 19, ry: 15, fill: "#FFD84A", stroke: "#D9A51A", "stroke-width": 3 }, g);
      e("circle", { cx: 3, cy: -13, r: 14, fill: "#FFD84A", stroke: "#D9A51A", "stroke-width": 3 }, g);
      e("path", { d: "M-8 1 A14 14 0 0 0 14 -3 L3 -13Z", fill: "#FFD84A" }, g);                       // xoá nét đầu – thân cho liền
      e("path", { d: "M-3 -26 Q-2 -32 2 -27 Q5 -33 7 -26", stroke: "#D9A51A", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, g);
      e("path", { d: "M16 -15 L26 -11 L16 -7Z", fill: "#E8752A", stroke: "#B9551A", "stroke-width": 1.5, "stroke-linejoin": "round" }, g);
      e("circle", { cx: 7, cy: -15, r: 2.8, fill: "#361D46" }, g);
      e("path", { d: "M-14 6 Q-8 17 3 10 Q-2 2 -14 6Z", fill: "#FFC21F", stroke: "#D9A51A", "stroke-width": 2 }, g);
    },
    vit_con: function (e, g) {
      e("path", { d: "M-6 21 V28 M6 21 V28 M-13 29 H-3 M1 29 H12", stroke: "#E8752A", "stroke-width": 4, "stroke-linecap": "round", fill: "none" }, g);
      e("path", { d: "M-28 -4 Q-18 2 -6 2 L10 2 Q24 6 20 14 Q14 23 -4 22 Q-24 20 -28 -4Z", fill: "#FFF3D0", stroke: "#B89A55", "stroke-width": 3, "stroke-linejoin": "round" }, g);
      e("circle", { cx: 10, cy: -12, r: 13, fill: "#FFF3D0", stroke: "#B89A55", "stroke-width": 3 }, g);
      e("rect", { x: 1, y: -6, width: 16, height: 12, fill: "#FFF3D0" }, g);
      e("path", { d: "M21 -14 Q32 -15 33 -9 Q27 -5 20 -7Z", fill: "#F28C38", stroke: "#B9551A", "stroke-width": 1.5, "stroke-linejoin": "round" }, g);
      e("circle", { cx: 13, cy: -15, r: 2.8, fill: "#361D46" }, g);
      e("path", { d: "M-17 6 Q-8 18 4 11 Q-2 4 -17 6Z", fill: "#EBD9A4", stroke: "#B89A55", "stroke-width": 2 }, g);
    },
    /* #183 (đề V1 TTH cuối kỳ câu 1): con cá, ngôi sao – cùng kiểu (nền sáng, nét đậm cùng tông, ±30) */
    ca: function (e, g) {
      e("path", { d: "M-27 0 Q-10 -19 12 -10 L27 -20 L24 0 L27 20 L12 10 Q-10 19 -27 0Z", fill: "#FFB26B", stroke: "#C4672C", "stroke-width": 3, "stroke-linejoin": "round" }, g);
      e("path", { d: "M-4 -12 Q2 0 -4 12", stroke: "#C4672C", "stroke-width": 2.4, fill: "none" }, g);
      e("circle", { cx: -15, cy: -3, r: 3, fill: "#361D46" }, g);
    },
    sao: function (e, g) {
      e("path", { d: "M0 -27 L8 -9 L27 -8 L13 5 L17 24 L0 14 L-17 24 L-13 5 L-27 -8 L-8 -9Z", fill: "#FFD95A", stroke: "#C98E0A", "stroke-width": 3, "stroke-linejoin": "round" }, g);
    }
  };
  function bo(K, g) { return function (t, a) { return K.el(t, a, g); }; }
  function ve(K, parent, ten, o) {
    if (!VE[ten]) throw new Error("FAVat: chưa có hình “" + ten + "”");
    o = o || {}; var g = K.el("g", { "class": "fa-vat", "data-vat": ten }, parent), gi = K.el("g", o.s && o.s !== 1 ? { transform: "scale(" + o.s + ")" } : {}, g);
    VE[ten](bo(K, gi)); return g;
  }
  function hinh(K, parent, ten, r, mau, xoay) {
    var a = { fill: mau || "#3B82C4", stroke: "#27598A", "stroke-width": 5, "stroke-linejoin": "round", "class": "fa-hinh", "data-hinh": ten }, g = K.el("g", xoay ? { transform: "rotate(" + xoay + ")" } : {}, parent);
    if (ten === "tron") K.el("circle", Object.assign({ r: r * 0.88 }, a), g);
    else if (ten === "vuong") K.el("rect", Object.assign({ x: -r * 0.78, y: -r * 0.78, width: r * 1.56, height: r * 1.56 }, a), g);
    else if (ten === "chunhat") K.el("rect", Object.assign({ x: -r, y: -r / 2, width: r * 2, height: r }, a), g);
    else if (ten === "tamgiac") K.el("path", Object.assign({ d: "M0 " + -r + " L" + r * 0.92 + " " + r * 0.62 + " L" + -r * 0.92 + " " + r * 0.62 + "Z" }, a), g);
    else throw new Error("FAVat: hình lạ " + ten);
    return g;
  }
  function dau(K, parent) { return K.el("circle", { r: 9, fill: "#FCB515", stroke: "#fff", "stroke-width": 3, opacity: 0, "class": "fa-dau" }, parent); }
  window.FAVat = { ve: ve, hinh: hinh, dau: dau, co: function (t) { return !!VE[t]; }, ten: function () { return Object.keys(VE); } };
})();
