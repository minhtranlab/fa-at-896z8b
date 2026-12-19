/* 🎨 #45B · kind "solid_3d" – câu 7 KHỐI HỘP CHỮ NHẬT ĐẶC, xoay để đếm đỉnh (DAC-TA "Câu 7"; mẫu mau-tro-choi.html Q7 bản 7, Minh 14:49).
   play: {kind:"solid_3d", dims:[2.3,1.1,1]}   (câu 7 đổi sang loại number, đáp án 8 – 📝 #44)
   · KHỐI ĐẶC, không trong suốt: chỉ vẽ các mặt quay về phía con; KHÔNG vẽ cạnh khuất nét đứt, KHÔNG vẽ chấm đỉnh
     → con phải tự xoay khối mới thấy đỉnh phía sau. Không chữ, không số trong cảnh.
   · KÉO = XOAY (quay ngang tự do + nghiêng ±75°). Góc đầu nhìn từ trên xuống, thấy 3 mặt.
   · CHẠM gần một đỉnh đang thấy = thắp / tắt đèn (đèn đi theo đỉnh; đỉnh quay ra sau thì đèn bị che). Không đếm, không hiện số đèn.
   · ↻ = góc đầu, tắt hết đèn. Không lưu, không chấm. Góc trên TRÁI để trống cho nút ↻ (khối luôn nằm giữa, bán kính < 160).
   · #140 (M60, Minh 19/12): VỪA VÀO CÂU khối tự LẮC NHẸ qua lại 2 lần (~1,6 s) rồi đứng đúng góc đầu – để con biết kéo xoay được.
     Máy bật "giảm chuyển động" → không lắc. Con chạm/kéo vào cảnh hoặc bấm ↻ → thôi lắc ngay (khối giữ ở chỗ đang thấy). */
(function () {
  "use strict";
  var YAW0 = 0.55, PITCH0 = 0.42, PMAX = 75 * Math.PI / 180;
  /* 6 mặt: mỗi mặt một sắc xanh cố định (con nhận ra mặt khi xoay) */
  var FACES = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
  var SHADE = ["sd-f0", "sd-f1", "sd-f2", "sd-f3", "sd-f4", "sd-f1"];
  var CSS =
    ".play-solid-3d .sd-face{stroke:color-mix(in srgb,var(--c-green-d) 60%,#000);stroke-width:4;stroke-linejoin:round}" +
    ".play-solid-3d .sd-f0{fill:var(--c-green)} .play-solid-3d .sd-f1{fill:var(--c-green-d)}" +
    ".play-solid-3d .sd-f2{fill:color-mix(in srgb,var(--c-green) 65%,#fff)} .play-solid-3d .sd-f3{fill:color-mix(in srgb,var(--c-green) 85%,var(--c-green-d))}" +
    ".play-solid-3d .sd-f4{fill:color-mix(in srgb,var(--c-green) 80%,#fff)}" +
    ".play-solid-3d .sd-lamp{fill:var(--c-yel);stroke:var(--c-white);stroke-width:3;pointer-events:none}" +
    ".play-solid-3d .sd-shadow{fill:#000;opacity:.07}" +
    ".play-solid-3d .sd-hit{cursor:grab} .play-solid-3d [data-ov=khoi]{pointer-events:none}";   /* mọi chạm/kéo đi vào vùng chạm phủ cả cảnh */

  Play.register("solid_3d", {
    W: 600, H: 340,
    build: function (K) {
      K.style("solid_3d", CSS);
      var svg = K.svg, el = K.el, d = (K.play.dims || [2.3, 1.1, 1]).map(Number);
      if (d.length !== 3 || d.some(function (v) { return !(v > 0); })) d = [2.3, 1.1, 1];
      /* nửa cạnh (đơn vị cảnh): khối lớn nhất vừa vòng tròn bán kính 150 quanh tâm */
      var R = Math.hypot(d[0], d[1], d[2]), k = 150 / R, dx = d[0] * k, dy = d[1] * k, dz = d[2] * k;
      var CX = 300, CY = 172, V = [];
      [-dx, dx].forEach(function (x) { [-dy, dy].forEach(function (y) { [-dz, dz].forEach(function (z) { V.push([x, y, z]); }); }); });
      el("rect", { x: 0, y: 0, width: 600, height: 340, fill: "--p-paper", "data-bg": "1" }, svg);
      el("ellipse", { "class": "sd-shadow", cx: CX, cy: CY + 150, rx: 150, ry: 14, "data-bg": "1" }, svg);
      var hit = el("rect", { "class": "sd-hit pl-hit", x: 0, y: 0, width: 600, height: 340, fill: "transparent" }, svg);
      var ly = el("g", { "data-ov": "khoi" }, svg);
      var yaw = YAW0, pitch = PITCH0, lit = {}, P = [], vis = {}, g0 = null, wob = null, WOB_MS = 1600;
      function draw() {
        var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        var Rv = V.map(function (v) { var x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy; return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp]; });
        P = Rv.map(function (r) { return [CX + r[0], CY - r[1]]; }); vis = {};
        ly.innerHTML = "";
        /* khối ĐẶC: chỉ mặt quay về phía con (tâm mặt có z > 0), xa vẽ trước */
        FACES.map(function (f, i) { return { f: f, i: i, z: f.reduce(function (a, j) { return a + Rv[j][2]; }, 0) / 4 }; })
          .filter(function (o) { return o.z > 1; }).sort(function (a, b) { return a.z - b.z; })
          .forEach(function (o) {
            o.f.forEach(function (j) { vis[j] = 1; });
            el("polygon", { "class": "sd-face " + SHADE[o.i], points: o.f.map(function (j) { return P[j][0].toFixed(1) + "," + P[j][1].toFixed(1); }).join(" ") }, ly);
          });
        Object.keys(lit).forEach(function (j) { if (vis[j]) el("circle", { "class": "sd-lamp", cx: P[j][0], cy: P[j][1], r: 11 }, ly); });
      }
      /* vùng chạm đỉnh ≥ 44 px trên màn: bán kính theo tỉ lệ cảnh */
      function reach() {
        var m = svg.getScreenCTM(), sc = m ? Math.abs(m.a) : 1;
        return Math.max(30, 26 / (sc || 1));
      }
      /* #140: lắc nhẹ khi vào câu – 2 lần qua lại, biên độ giảm dần, kết thúc đúng góc đầu */
      K.frame(function (dt) {
        if (!wob) return;
        wob.t += dt; if (wob.t < 0) return;
        if (wob.t >= WOB_MS) { wob = null; yaw = YAW0; pitch = PITCH0; draw(); return; }
        var u = wob.t / WOB_MS, fade = 1 - u;
        yaw = YAW0 + 0.42 * Math.sin(u * Math.PI * 4) * fade;
        pitch = PITCH0 + 0.07 * Math.sin(u * Math.PI * 2) * fade;
        draw();
      });
      var touched = false;
      K.on(K.box || svg, "pointerdown", function () { touched = true; wob = null; }, true);
      if (!K.reduced) K.later(function () { if (!touched) wob = { t: 0 }; }, 400);
      K.drag(hit, {
        start: function (p0) { g0 = { yaw: yaw, pitch: pitch, x: p0.x, y: p0.y }; },
        move: function (p) {
          yaw = g0.yaw + (p.x - g0.x) * 0.011;
          pitch = Math.max(-PMAX, Math.min(PMAX, g0.pitch - (p.y - g0.y) * 0.011));
          draw();
        },
        tap: function (p) {
          var best = -1, bd = reach();
          P.forEach(function (q, j) { if (!vis[j]) return; var dd = Math.hypot(q[0] - p.x, q[1] - p.y); if (dd < bd) { bd = dd; best = j; } });
          if (best >= 0) { if (lit[best]) delete lit[best]; else lit[best] = 1; draw(); }
        }
      });
      return {
        reset: function () { wob = null; yaw = YAW0; pitch = PITCH0; lit = {}; draw(); },
        state: function () {   // chỉ cho máy kiểm
          return { wob: !!wob, yaw: yaw, pitch: pitch, lit: Object.keys(lit).length, shown: ly.querySelectorAll(".sd-lamp").length,
            vis: Object.keys(vis).map(Number), P: P.map(function (q) { return [Math.round(q[0]), Math.round(q[1])]; }) };
        }
      };
    }
  });
})();
