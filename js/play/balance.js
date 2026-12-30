/* 🎨 #43A → #45A · kind "balance" – câu 17 CÂN THĂNG BẰNG (DAC-TA bản 7 "Câu 17"; mẫu mau-tro-choi.html Q17, Minh OK 12/12).
   play: {kind:"balance", item:{name, g, side:"L"|"R"}, weights:[1000, 500, 200]}
   · quả bí nằm sẵn trên đĩa (side), KHÔNG kéo được; 3 quả cân nằm trên MẶT ĐẤT dưới cân (lệch khỏi chân cân), to nhỏ theo khối lượng.
     KHÔNG có chữ "Kệ quả cân" (Minh 15:39) – trong cảnh chỉ có chữ trên quả cân.
   · kéo (hoặc chạm quả cân → chạm đĩa) lên đĩa trái/phải, chuyển đĩa; thả chỗ khác (không phải đĩa) → quả cân TRƯỢT về chỗ của nó trên đất.
     Mọi di chuyển trượt mượt (không nhảy). Nhiều quả trên 1 đĩa: xếp ngang, thu nhỏ cho vừa đĩa.
   · bên nặng hạ xuống, nghiêng CỐ ĐỊNH ±9° (không theo độ chênh – không đoán số); bằng nhau → ngang, trục xanh. Đĩa luôn treo thẳng.
   · ↻ = về hình ban đầu: chỉ quả bí trên cân, 3 quả cân trượt về đất, cân về nghiêng như lúc đầu.
   · hình không đè nhau (luật 8): dây treo đĩa là khung "mái nhà" + 2 dây đứng ở mép đĩa → không cắt qua vật / chữ trên đĩa. */
(function () {
  "use strict";
  function label(g) { return g >= 1000 && g % 1000 === 0 ? g / 1000 + " kg" : g + " g"; }
  var RIM = 100, ON = 85;   // vành đĩa thấp hơn điểm treo RIM; vật trên đĩa nằm trong ±ON (dây đứng ở ±92)
  Play.register("balance", {
    W: 600, H: 450,
    build: function (K) {
      var P = K.play, svg = K.svg, el = K.el;
      var item = P.item || { name: "bí", g: 800, side: "L" }, side0 = item.side === "R" ? "R" : "L";
      /* #72 (đề chính L1 câu 9): item.kg / weightsKg (kg) · item.kind "dua_hau" (quả dưa hấu thay quả bí). Lớp 3 không đổi. */
      if (item.g == null && item.kg != null) item = Object.assign({}, item, { g: item.kg * 1000 });
      var ws = (P.weights || (P.weightsKg ? P.weightsKg.map(function (k) { return k * 1000; }) : null) || [1000, 500, 200]).slice(0, 5).sort(function (a, b) { return b - a; });
      var melon = item.kind === "dua_hau" || item.obj === "dua_hau" || /dưa/i.test(item.name || ""), wRef = Math.max(1000, ws[0] || 0);
      el("rect", { x: 0, y: 0, width: 600, height: 450, fill: "--p-paper", "data-bg": 1 }, svg);
      el("rect", { x: 40, y: 398, width: 520, height: 14, rx: 7, fill: "--p-shelf", "data-bg": 1 }, svg);   // mặt đất
      /* #76 (M27): lớp 1 – chân cân chạm sát mặt đất (đáy chân = mặt đất y 398). Lớp 3 giữ như cũ. */
      if (K.L1) { el("polygon", { points: "300,350 256,398 344,398", fill: "--p-ink" }, svg); el("rect", { x: 294, y: 150, width: 12, height: 206, rx: 4, fill: "--p-ink" }, svg); }
      else { el("polygon", { points: "300,330 262,372 338,372", fill: "--p-ink" }, svg); el("rect", { x: 294, y: 150, width: 12, height: 185, rx: 4, fill: "--p-ink" }, svg); }
      var beam = el("rect", { x: 100, y: 144, width: 400, height: 12, rx: 6, fill: "--p-ink" }, svg);
      var pivot = el("circle", { cx: 300, cy: 150, r: 12, fill: "--c-yel" }, svg);
      var pans = {};
      ["L", "R"].forEach(function (s) {
        var g = el("g", {}, svg);
        el("path", { d: "M0 0 V12 M-92 " + RIM + " V30 L0 12 L92 30 V" + RIM, fill: "none", stroke: "--p-ink", "stroke-width": 3, "stroke-linejoin": "round" }, g);
        el("path", { d: "M-96 " + RIM + " H96 Q84 " + (RIM + 26) + " 0 " + (RIM + 26) + " Q-84 " + (RIM + 26) + " -96 " + RIM + "Z", fill: "--p-pan", stroke: "--p-pan-d", "stroke-width": 2 }, g);
        pans[s] = g;
      });
      /* quả bí (cố định trên đĩa) */
      /* #201 (D117, báo cáo #200): vẽ ĐÚNG vật theo item.name – đu đủ, bắp cải có hình riêng; tên khác chưa có hình → thẻ ghi tên (không vẽ quả bí sai nghĩa). Quả bí: tên "bí" hoặc không có tên. */
      var ten = String(item.name || "").trim(), loai = melon ? "dua_hau" : /đu đủ/i.test(ten) ? "du_du" : /bắp cải|cải bắp/i.test(ten) ? "bap_cai" : !ten || /^(quả\s+)?bí/i.test(ten) ? "bi" : "the";
      var pk = el("g", { "class": "pl-item", "data-ov": melon ? "dua-hau" : loai === "du_du" ? "du-du" : loai === "bap_cai" ? "bap-cai" : loai === "the" ? "the-ten" : "qua-bi" }, svg);
      if (melon) {   // #72: dưa hấu (vỏ xanh sọc đậm) – như mẫu mau-on-tap q9
        /* #76 (M27): sọc vẽ theo kinh tuyến, hai đầu sọc nằm TRÊN vỏ (không lòi ra ngoài) + vẽ vỏ viền lại lên trên cùng */
        el("ellipse", { cx: 0, cy: -38, rx: 50, ry: 38, fill: "#5DB866" }, pk);
        [-34, -17, 0, 17, 34].forEach(function (d) {
          var hy = 38 * Math.sqrt(1 - Math.pow(d / 50, 2)) - 4.5, cx = d * 1.32;
          el("path", { d: "M" + d + " " + (-38 - hy).toFixed(1) + " Q" + cx.toFixed(1) + " -38 " + d + " " + (-38 + hy).toFixed(1), stroke: "#2E7337", "stroke-width": 5, "stroke-linecap": "round", fill: "none" }, pk);
        });
        el("ellipse", { cx: 0, cy: -38, rx: 50, ry: 38, fill: "none", stroke: "#2E7337", "stroke-width": 3 }, pk);
        el("ellipse", { cx: -20, cy: -56, rx: 9, ry: 6, fill: "#fff", opacity: 0.3 }, pk);
        el("path", { d: "M0 -76 q3 -7 9 -8", stroke: "#6B4A2B", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, pk);
      } else if (loai === "du_du") {   // đu đủ: quả thuôn hình giọt nằm ngang (đầu cuống nhỏ, đuôi phình), vỏ vàng cam loang xanh, cuống xanh
        var DD = "M-58 -40 Q-50 -58 -14 -56 Q32 -56 52 -38 Q64 -20 48 -6 Q24 8 -16 -6 Q-48 -16 -58 -40Z";
        el("path", { d: DD, fill: "#F7A23A" }, pk);
        el("path", { d: "M-56 -42 Q-44 -56 -14 -54 Q-30 -44 -34 -24 Q-50 -26 -56 -42Z", fill: "#7DB843" }, pk);
        el("path", { d: "M-6 -50 Q18 -48 30 -40", stroke: "#9CCB5A", "stroke-width": 5, "stroke-linecap": "round", fill: "none" }, pk);
        el("path", { d: "M-4 -20 Q22 -14 44 -18", stroke: "#E5862A", "stroke-width": 3, "stroke-linecap": "round", fill: "none" }, pk);
        el("path", { d: DD, fill: "none", stroke: "#B8651A", "stroke-width": 3, "stroke-linejoin": "round" }, pk);
        el("ellipse", { cx: 12, cy: -42, rx: 12, ry: 4.5, fill: "#fff", opacity: 0.4 }, pk);
        el("path", { d: "M-58 -40 q-8 -4 -10 -12", stroke: "#3E9474", "stroke-width": 6, "stroke-linecap": "round", fill: "none" }, pk);
      } else if (loai === "bap_cai") {   // bắp cải: tròn xanh, lá ngoài đậm ôm quanh, gân lá nhạt
        el("circle", { cx: 0, cy: -38, r: 40, fill: "#6DBB5E" }, pk);
        el("path", { d: "M-40 -38 Q-44 -70 -8 -78 Q-30 -56 -26 -30 Q-24 -6 0 2 Q-36 2 -40 -38Z", fill: "#4E9E48" }, pk);
        el("path", { d: "M40 -38 Q44 -70 8 -78 Q30 -56 26 -30 Q24 -6 0 2 Q36 2 40 -38Z", fill: "#4E9E48" }, pk);
        el("circle", { cx: 0, cy: -40, r: 22, fill: "#A8DB8C" }, pk);
        el("path", { d: "M0 -62 V-18 M-12 -56 Q-4 -40 -8 -22 M12 -56 Q4 -40 8 -22 M-30 -50 Q-22 -34 -26 -16 M30 -50 Q22 -34 26 -16", stroke: "#E4F5D6", "stroke-width": 2.6, "stroke-linecap": "round", fill: "none" }, pk);
        el("circle", { cx: 0, cy: -38, r: 40, fill: "none", stroke: "#3A7F35", "stroke-width": 3 }, pk);
      } else if (loai === "the") {   // tên chưa có hình → thẻ ghi tên
        var tw = Math.max(96, 30 + 15 * ten.length);
        el("rect", { x: -tw / 2, y: -66, width: tw, height: 56, rx: 14, fill: "#fff", stroke: "--p-ink", "stroke-width": 3 }, pk);
        var tt = el("text", { x: 0, y: -29, "text-anchor": "middle", "font-size": 27, "font-weight": 800, fill: "--p-ink" }, pk); tt.textContent = ten;
      } else {
        el("ellipse", { cx: -26, cy: -34, rx: 30, ry: 34, fill: "--p-pump" }, pk); el("ellipse", { cx: 26, cy: -34, rx: 30, ry: 34, fill: "--p-pump" }, pk);
        el("ellipse", { cx: 0, cy: -35, rx: 28, ry: 36, fill: "--p-pump-l" }, pk); el("rect", { x: -5, y: -80, width: 10, height: 16, rx: 3, fill: "--c-green" }, pk);
      }
      var items = { pk: { g: pk, w: melon ? 104 : loai === "du_du" ? 112 : loai === "bap_cai" ? 84 : loai === "the" ? Math.min(180, Math.max(96, 30 + 15 * ten.length)) : 112, m: item.g } }, ids = [];
      /* quả cân: to nhỏ theo khối lượng */
      var sizeOf = function (m) { var t = Math.min(1, Math.max(0, Math.sqrt(m / wRef))); return { w: Math.round(52 + 34 * t), h: Math.round(38 + 28 * t) }; };
      ws.forEach(function (m, i) {
        var id = "w" + i, sz = sizeOf(m), g = el("g", { "class": "pl-weight", "data-id": id }, svg), vis = el("g", { "data-ov": "qua-can-" + label(m).replace(" ", "") }, g);
        el("rect", { x: -9, y: -sz.h - 12, width: 18, height: 14, rx: 4, fill: "--p-metal-d" }, vis);
        el("path", { d: "M" + (-sz.w / 2) + " 0 L" + (sz.w / 2) + " 0 L" + (sz.w * 0.38) + " " + (-sz.h) + " L" + (-sz.w * 0.38) + " " + (-sz.h) + "Z", fill: "--p-metal" }, vis);
        var hw = Math.max(sz.w + 10, 84), hh = Math.max(sz.h + 22, 80);
        el("rect", { x: -hw / 2, y: -hh + 4, width: hw, height: hh, fill: "transparent", "class": "pl-hit" }, g);   // vùng chạm to (đt dọc ≈ 50×47 px)
        /* #203 (Minh 29/12 K32 "trên iPad chữ 500 g, 600 g… lòi ra ngoài quả cân, chữ trắng lẫn nền"): chữ đơn vị (g / kg) nhỏ hơn số,
           cả nhãn co cho nằm gọn trong mặt quả cân (đo bề rộng thật – iPad dùng phông khác cũng không tràn); chữ màu VÀNG viền tím than: lỡ lòi ra vẫn đọc được. */
        var lb = label(m).split(" "), fz = sz.w > 70 ? 22 : 19, tq = K.text(vis, 0, -sz.h * 0.34, "", { "font-size": fz, fill: "#FFD84D", stroke: "#2A1636", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round" });
        var t1 = el("tspan", {}, tq); t1.textContent = lb[0]; var t2 = el("tspan", { "font-size": Math.round(fz * 0.66), dx: 2 }, tq); t2.textContent = lb[1] || "";
        (function (tq, wMat) { function co() { try { var L = tq.getComputedTextLength(); if (L > wMat && L > 0) tq.setAttribute("transform", "scale(" + (wMat / L).toFixed(3) + " 1)"); } catch (e) {} }
          co(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(co); })(tq, sz.w * 0.72);
        items[id] = { g: g, w: sz.w, m: m }; ids.push(id);
        K.drag(g, {
          start: function () { K.select(null); drag = id; },
          move: function (p) { dp = p; },
          drop: function (p) { loc[id] = where(p); drag = null; dp = null; },
          carry: true, cancel: function () { drag = null; dp = null; },   // #77: lớp 1 bấm–bấm (lõi chỉ bật cho lớp 1); hủy → quả cân về chỗ cũ
          tap: function () { if (K.sel === id) K.select(null); else K.select(id, g); }
        });
      });
      /* chỗ trên mặt đất: hai bên chân cân, lệch khỏi chân cân và không nằm dưới đĩa */
      var slots = {}, XS = [115, 205, 480, 395, 550];
      ids.forEach(function (id, i) { slots[id] = XS[i % XS.length]; });
      var loc = {}, drag = null, dp = null, ang = -9, cp = {}, panPos = { L: { x: 100, y: 150 }, R: { x: 500, y: 150 } };
      function where(p) {
        var d = function (s) { return Math.hypot(p.x - panPos[s].x, p.y - (panPos[s].y + RIM - 30)); };
        var dl = d("L"), dr = d("R");
        if (Math.min(dl, dr) < 130) return dl < dr ? "L" : "R";
        return "S";   // không phải đĩa → trượt về đất
      }
      K.onPlace(function (id, p) { loc[id] = where(p); });
      function sum(s) { return ids.filter(function (k) { return loc[k] === s; }).reduce(function (a, k) { return a + items[k].m; }, 0) + (s === side0 ? item.g : 0); }
      function put(k, c) { items[k].g.setAttribute("transform", "translate(" + c[0].toFixed(2) + " " + c[1].toFixed(2) + ") scale(" + c[2].toFixed(3) + ")"); }
      function step(dt, snap) {
        var L = sum("L"), R = sum("R"), tg = L === R ? 0 : (R > L ? 9 : -9), f = Math.min(1, 0.12 * dt / 16);
        ang = K.reduced || snap ? tg : ang + (tg - ang) * f;
        if (Math.abs(tg - ang) < 0.01) ang = tg;
        var a = ang * Math.PI / 180;
        beam.setAttribute("transform", "rotate(" + ang.toFixed(3) + " 300 150)");
        pivot.style.fill = L === R ? "var(--c-green)" : "var(--c-yel)";
        panPos = { L: { x: 300 - 200 * Math.cos(a), y: 150 - 200 * Math.sin(a) }, R: { x: 300 + 200 * Math.cos(a), y: 150 + 200 * Math.sin(a) } };
        /* chỗ đích của từng vật (đĩa hoặc đất) → vật trượt tới đó mượt */
        var T = {};
        ["L", "R"].forEach(function (s) {
          pans[s].setAttribute("transform", "translate(" + panPos[s].x.toFixed(2) + " " + panPos[s].y.toFixed(2) + ")");
          var on = (s === side0 ? ["pk"] : []).concat(ids.filter(function (k) { return loc[k] === s && drag !== k; }));
          var tot = on.reduce(function (acc, k) { return acc + items[k].w + 4; }, -4), sc = Math.min(1, ON * 2 / Math.max(tot, 1)), x = panPos[s].x - tot * sc / 2;
          on.forEach(function (k) { var w = items[k].w * sc; T[k] = [x + w / 2, panPos[s].y + RIM + 1, sc]; x += w + 4 * sc; });
        });
        ids.forEach(function (k) { if (loc[k] === "S" && drag !== k) T[k] = [slots[k], 398, 1]; });
        put("pk", T.pk);
        var g2 = Math.min(1, 0.22 * dt / 16);
        ids.forEach(function (k) {
          if (drag === k && dp) { cp[k] = [dp.x, dp.y + 30, 1]; K.top(items[k].g); }
          else if (!cp[k] || K.reduced || snap) cp[k] = T[k].slice();
          else for (var i = 0; i < 3; i++) { cp[k][i] += (T[k][i] - cp[k][i]) * g2; if (Math.abs(T[k][i] - cp[k][i]) < 0.05) cp[k][i] = T[k][i]; }
          put(k, cp[k]);
        });
      }
      K.frame(step);
      var first = true;
      return {
        /* ↻: về hình ban đầu – lần đầu đặt ngay; các lần sau quả cân trượt về đất, cân nghiêng về như lúc đầu (mượt) */
        reset: function () {
          ids.forEach(function (k) { loc[k] = "S"; }); drag = null; dp = null; K.select(null);
          if (first && P.__in) {   /* #213 (D120): bản in – quả cân đặt sẵn lên đĩa sao cho cân THĂNG BẰNG (giấy không kéo được); quả thừa nằm dưới đất */
            var best = null, n3 = Math.pow(3, ids.length);
            for (var c = 0; c < n3; c++) { var x = c, L = side0 === "L" ? item.g : 0, R = side0 === "R" ? item.g : 0, dd = {}, dung = 0, cung = 0;
              ids.forEach(function (k) { var v = x % 3; x = (x - v) / 3; dd[k] = v === 0 ? "S" : v === 1 ? "L" : "R"; if (v) dung++; if (dd[k] === side0) cung++; if (v === 1) L += items[k].m; else if (v === 2) R += items[k].m; });
              if (L === R && dung && (!best || cung < best.cung || cung === best.cung && dung < best.dung)) best = { d: dd, cung: cung, dung: dung }; }
            if (best) { ids.forEach(function (k) { loc[k] = best.d[k]; }); ang = 0; step(16, true); first = false; return; }
          }
          if (first) { ang = -9; step(16, true); first = false; if (K.L1) { svg.style.touchAction = "none"; } if (K.L1) K.cue(ids.map(function (k) { return items[k].g.firstChild; })); }   // #72: lớp 1 – quả cân loé lúc mở câu
        },
        played: function () { if (K.L1 && K.pop) K.pop(pivot); },   // #72: lớp 1 – sau Xong trục cân nảy
        state: function () {
          var pos = {}; ids.forEach(function (k) { pos[k] = cp[k] ? [Math.round(cp[k][0]), Math.round(cp[k][1])] : null; });
          return { L: sum("L"), R: sum("R"), loc: Object.assign({}, loc), ang: ang, pos: pos, home: Object.assign({}, slots) };
        }
      };
    }
  });
})();
