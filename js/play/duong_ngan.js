/* 🎨 #72 · kind "duong_ngan" – lớp 1 ĐO ĐƯỜNG ĐI, XE NÀO ĐI ĐƯỜNG NGẮN HƠN (đề chính "Ôn tập HK1" câu 6; mục A + E4; mẫu mau-on-tap q6).
   play: {kind:"duong_ngan", unit:24, ruler:13, routes:{vang:[8,9], xanh:[12,4]}, ab?:14}   loại câu multi_number
   blanks: một ô cho mỗi tuyến (tổng độ dài; id = khoá routes, hoặc b1/b2 theo thứ tự tuyến) + một ô chọn xe (ô có options / id "xe"; value = khoá tuyến đã chạm).
   value {vang:"17", xanh:"16", xe:"xanh"} hoặc {b1:"17", b2:"16", xe:"xanh"} (đề chính L1CH-06). ab / AB = độ dài A–B (mặc định 14). Định dạng: thiet-ke/tro-choi/DINH-DANG-72.md
   · bản đồ A → B, mỗi tuyến 2 đoạn (vạch vàng = xe vàng, vạch xanh = xe xanh), hình vẽ ĐÚNG TỈ LỆ (thước đo ra đúng số trong routes).
   · thước 0 → ruler: KÉO thước, thả vạch 0 gần đầu một đoạn (hoặc lên đoạn) → thước TỰ XOAY nằm dọc đoạn, vạch 0 trùng đầu đoạn, đoạn sáng lên.
     Chạm thước → chạm đoạn cũng được. Thả chỗ khác → thước về chỗ cũ (nằm ngang dưới bản đồ).
   · mỗi đoạn có ô ? (nháp – không gửi, không chấm): chạm ô → gõ số đo bằng bàn phím. Bên phải: tổng mỗi xe ☐ + 2 nút xe (chạm chọn xe đi đường ngắn hơn).
   · Gõ số: 2 chữ số tự nối (17, 16, 12 – không nhảy ô như gõ số ≤ 10 của lõi). Chạm lại ô đã có số → gõ là thay.
   · ↻ = thước về chỗ cũ + xoá số nháp trên bản đồ; KHÔNG xoá tổng / xe đã chọn. Không chữ hướng dẫn (chỉ A, B, số thước).
   · Sau Xong: hai xe chạy theo tuyến của mình từ A tới B.
   · #76 (M27): thước BÁM ĐÚNG CHỖ NGÓN TAY CẦM (điểm cầm trên thước nằm dưới ngón tay suốt lúc kéo, kể cả khi thước đang nghiêng).
     Thả ở đâu → thước bay về ĐOẠN GẦN CHỖ THẢ NHẤT (đo từ ngón tay), nằm dọc đoạn, vạch 0 ở một đầu đoạn; thân thước luôn nằm phía TRONG hình,
     ô số đo nằm phía NGOÀI (cách đường 40) → thước không bao giờ đè ô số. Vùng cầm thước to hơn (dễ cầm trên đt).
   · #77 (M28): thước LUÔN đọc TRÁI → PHẢI – vạch 0 ở đầu BÊN TRÁI của đoạn, chữ số luôn đứng xuôi. Để thân thước vẫn nằm phía trong hình,
     thước có 2 mặt: thân TRÊN vạch đo (side "up") hoặc thân DƯỚI vạch đo (side "down") – vạch đo luôn nằm sát đường.
     Thả thước ở VÙNG DƯỚI bản đồ (dưới đường thấp nhất) hoặc xa mọi đoạn → thước về chỗ cũ (nằm ngang dưới bản đồ).
     BẤM–BẤM (lõi #77): bấm thước → thước nhấc lên (chuột: theo con trỏ) → bấm gần đoạn = đặt lên đoạn; bấm vùng dưới = cất thước; bấm lại thước = hủy.
     Bảng trả lời theo thứ tự: xe vàng = ☐ · xe xanh = ☐ · dòng "Xe buýt nào đi quãng đường ngắn hơn?" + NÚT LOA (play.ask.audio, mp3 gTTS) · 2 hình xe.
     Sau Xong: 2 xe chạy TỪ TỪ A → B theo đường của mình, CÙNG tốc độ (xe đường ngắn về trước), ~3,5 s; played() trả số ms để lõi chờ xem hết rồi mới sang câu.
   · #83 (M30.2, D82): thả thước → thước bay dọc đoạn gần nhất nhưng vạch 0 LỆCH đầu đoạn 0,6–1,2 vạch (ngẫu nhiên, lùi hoặc tiến) – như bài thước
     lớp 3, con phải tự dịch cho trùng. Thước đang nằm trên đoạn: kéo (hoặc bấm thước → bấm chỗ khác) = TRƯỢT DỌC ĐOẠN (chỉ theo đoạn); kéo xa
     khỏi đoạn (> 70) mới nhấc ra khỏi đoạn như cũ. Lệch < 0,25 vạch (#85; trước 0,15) → HÍT VÀO (trùng hẳn), đoạn sáng rõ + chấm xanh ở vạch 0.
     Ô số gõ được bất cứ lúc nào; chấm không đổi (số đo trên bản đồ vẫn là nháp). */
(function () {
  "use strict";
  var W = 600, H = 420, INK = "#361D46", OUT = 40;   // #76: ô số đo cách đường 40 (cũ 30) – xa thước
  var COLS = { vang: "#FCC63A", xanh: "#4C8DF0", do: "#F05454", tim: "#9B6BD8" };
  var DASH = { vang: "#FCC63A", xanh: "#7FB2FF", do: "#FF9A9A", tim: "#C7A8F0" };
  var CSS = [
    ".play-duong-ngan .dn-panel { display: flex; flex-direction: column; align-items: center; gap: clamp(8px, 1.6vh, 16px); }",
    ".play-duong-ngan .dn-top { display: flex; flex-direction: column; align-items: center; gap: clamp(8px, 1.4vh, 14px); }",
    ".play-duong-ngan .dn-rows { display: flex; flex-direction: column; gap: clamp(6px, 1.2vh, 12px); }",
    ".play-duong-ngan .dn-row { display: flex; align-items: center; gap: .35em; font: 800 30px/1 var(--f-kid, inherit); color: var(--c-txt); }",
    ".play-duong-ngan .dn-row svg { width: 64px; height: 44px; flex: none; }",
    ".play-duong-ngan .dn-cell { min-width: 1.9em; height: 1.45em; font-size: 1em; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; cursor: pointer; }",
    ".play-duong-ngan .dn-pick { display: flex; gap: 12px; }",
    ".play-duong-ngan .dn-bus { width: 96px; height: 64px; padding: 4px; border-radius: 16px; border: 3px solid rgba(255,255,255,.25); background: rgba(255,255,255,.1); cursor: pointer; display: grid; place-items: center; }",
    ".play-duong-ngan .dn-bus svg { width: 72px; height: 48px; pointer-events: none; }",
    ".play-duong-ngan .dn-bus.on { border-color: #FCB515; background: rgba(252,181,21,.22); box-shadow: 0 0 0 4px rgba(252,181,21,.35); }",
    ".play-duong-ngan .dn-ruler { cursor: grab; }",
    ".play-duong-ngan .dn-ask { display: flex; align-items: center; gap: 10px; max-width: 330px; font: 800 20px/1.2 var(--f-kid, inherit); color: var(--c-txt); }",
    ".play-duong-ngan .dn-ask .dn-say { width: 44px; height: 44px; }",
    ".play-duong-ngan .dn-ask .dn-say svg { width: 22px; height: 22px; }",
    ".play-duong-ngan .play-svg { touch-action: none; }",
    "@media (orientation: portrait), (max-height: 520px) {",
    "  .play-duong-ngan .dn-top { gap: 6px; }",
    "  .play-duong-ngan .dn-rows { flex-direction: row; gap: 18px; }",
    "  .play-duong-ngan .dn-ask { font-size: 17px; gap: 8px; max-width: 360px; } .play-duong-ngan .dn-ask .dn-say { width: 44px; height: 44px; }",
    "  .play-duong-ngan .dn-bus { width: 72px; height: 46px; } .play-duong-ngan .dn-bus svg { width: 56px; height: 36px; }",
    "  .play-duong-ngan .dn-row { font-size: 26px; } .play-duong-ngan .dn-row svg { width: 52px; height: 36px; }",
    "  .stage .play-duong-ngan .keypad { --key: clamp(44px, 11.6vw, 50px); gap: 6px; }",   /* #181: phím ≥ 44 px (trước 40–43) */
    "}",
    /* đề câu 6 dài (3 câu): đt dọc chữ đề nhỏ lại cho bản đồ + bàn phím vừa màn (không cuộn) */
    "@media (orientation: portrait) and (max-width: 600px) { .stage .play-duong-ngan .q-text { font-size: .7em; line-height: 1.24; max-width: 25em; } .stage .qview.play-duong-ngan { gap: .35em; } }",
    "@media (max-height: 720px) and (orientation: portrait) { .play-duong-ngan .dn-panel { gap: 6px; } .stage .play-duong-ngan .keypad { --key: 44px; } }"
  ].join("\n");

  /* #181 (Minh chốt 25/12, 180-9 ⭐): BẢN ĐỒ DỌC RIÊNG cho điện thoại dọc (≤ 600 px). Cảnh cũ 600 × 420 thu còn ~0,57 ở đt → ô số 34 × 29 px,
     số trên thước 7 px. Bản dọc: khung vừa sát bản đồ (bỏ lề thừa, đơn vị cm co ≤ 24 cho vừa ~480 rộng), ô số ≥ 44 px, số thước / A / B ≥ 16 px,
     thước cất ngay dưới bản đồ. Bản đồ vẫn ĐÚNG TỈ LỆ, cùng số đo, cùng cách chơi. */
  function dtDoc() { return innerWidth <= 600 && innerHeight > innerWidth; }
  function geo(P, dt) {
    var routes = P.routes || { vang: [8, 9], xanh: [12, 4] }, keys = Object.keys(routes).slice(0, 2);
    var r0 = (routes[keys[0]] || [8, 9]).map(Number), r1 = (routes[keys[1]] || [12, 4]).map(Number);
    var lo = Math.max(Math.abs(r0[0] - r0[1]), Math.abs(r1[0] - r1[1])), hi = Math.min(r0[0] + r0[1], r1[0] + r1[1]);
    var ab0 = +(P.ab || P.AB), ab = ab0 > lo && ab0 < hi ? ab0 : (lo + 1 <= 14 && 14 <= hi - 1 ? 14 : (lo + hi) / 2);
    var U = Math.min(+P.unit || 24, 24), LEN = Math.max(5, +P.ruler || 13);
    if (!dt) return { dt: false, routes: routes, keys: keys, r0: r0, r1: r1, ab: ab, U: U, LEN: LEN, A: { x: 110, y: 240 }, W: W, H: H, OUT: OUT, home: { x: 44, y: 404, a: 0 }, busX: 50, box: 1, lab: 12, flag: 22 };
    function hh(ra, rb) { var x = (ra * ra - rb * rb + ab * ab) / (2 * ab); return Math.sqrt(Math.max(0, ra * ra - x * x)); }
    var OUTd = 46, BX = 34, left = 64;   // ô số 68 × 54 (thu ~0,72 → ≥ 44 px); bên trái chừa xe ở bến A
    U = Math.min(U, (476 - left - 66) / ab, (476 - 30) / (LEN + 1.4));
    var up = hh(r0[0], r0[1]) * U, dn = hh(r1[0], r1[1]) * U, Wd = Math.round(left + ab * U + 66);
    var Ay = Math.max(up + OUTd + BX + 8, 64), bottom = Ay + Math.max(dn + OUTd + BX, 52);
    return { dt: true, routes: routes, keys: keys, r0: r0, r1: r1, ab: ab, U: U, LEN: LEN, A: { x: left, y: Math.round(Ay) }, W: Math.max(Wd, Math.round(LEN * U + 40)), H: Math.round(bottom + 54), OUT: OUTd,
      home: { x: 18, y: Math.round(bottom + 50), a: 0 }, busX: 26, box: 1.36, lab: Math.max(22, Math.min(24, U)), flag: 26 };
  }
  function busSvg(K, p, x, y, c, s) {
    var el = K.el, g = el("g", { transform: "translate(" + x + " " + y + ") scale(" + (s || 1) + ")" }, p);
    el("rect", { x: -26, y: -15, width: 52, height: 28, rx: 8, fill: c, stroke: INK, "stroke-width": 2.5 }, g);
    el("rect", { x: -20, y: -10, width: 12, height: 10, rx: 2, fill: "#E9F7FF" }, g);
    el("rect", { x: -4, y: -10, width: 12, height: 10, rx: 2, fill: "#E9F7FF" }, g);
    el("rect", { x: 12, y: -10, width: 9, height: 14, rx: 2, fill: "#E9F7FF" }, g);
    el("circle", { cx: -14, cy: 14, r: 5, fill: INK }, g); el("circle", { cx: 14, cy: 14, r: 5, fill: INK }, g);
    return g;
  }
  function busIcon(c) {
    return '<svg viewBox="-30 -20 60 40" aria-hidden="true"><rect x="-26" y="-15" width="52" height="28" rx="8" fill="' + c + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<rect x="-20" y="-10" width="12" height="10" rx="2" fill="#E9F7FF"/><rect x="-4" y="-10" width="12" height="10" rx="2" fill="#E9F7FF"/><rect x="12" y="-10" width="9" height="14" rx="2" fill="#E9F7FF"/>' +
      '<circle cx="-14" cy="14" r="5" fill="' + INK + '"/><circle cx="14" cy="14" r="5" fill="' + INK + '"/></svg>';
  }

  Play.register("duong_ngan", {
    W: W, H: H, answer: true,
    size: function (q) { var g = geo(q.play || {}, dtDoc()); return { W: g.W, H: g.H }; },   // #181: đt dọc – khung sát bản đồ
    build: function (K) {
      K.style("duong_ngan", CSS);
      var P = K.play, svg = K.svg, el = K.el, q = K.q, h = K.h;
      var G = geo(P, dtDoc()), W = G.W, H = G.H, OUT = G.OUT;   // #181: W, H, OUT riêng câu (che biến chung)
      var routes = G.routes, keys = G.keys;
      if (keys.length !== 2 || keys.some(function (k) { return !Array.isArray(routes[k]) || routes[k].length !== 2; })) throw new Error("duong_ngan: routes cần 2 tuyến × 2 đoạn");
      var r0 = G.r0, r1 = G.r1, ab = G.ab;
      var U = G.U, LEN = G.LEN;
      /* ô: ô chọn xe = ô có `options` (hoặc id "xe"); 2 ô tổng = ô có id trùng khoá tuyến, không thì các ô còn lại theo thứ tự tuyến (b1 = vàng, b2 = xanh) */
      var BL = q.blanks || [], pb = BL.filter(function (b) { return Array.isArray(b.options); })[0] || BL.filter(function (b) { return b.id === "xe"; })[0];
      var pickId = pb ? pb.id : "xe", rest = BL.filter(function (b) { return b !== pb; }).map(function (b) { return b.id; });
      var sumId = {}; keys.forEach(function (k, i) { sumId[k] = rest.indexOf(k) >= 0 ? k : (rest.length === keys.length && keys.every(function (x) { return rest.indexOf(x) < 0; }) ? rest[i] : k); });
      /* hình đúng tỉ lệ: A, B trên một hàng; đỉnh tuyến 1 phía trên, tuyến 2 phía dưới */
      var A = { x: G.A.x, y: G.A.y }, B = { x: G.A.x + ab * U, y: G.A.y };
      function third(ra, rb, up) { var x = (ra * ra - rb * rb + ab * ab) / (2 * ab), hh = Math.sqrt(Math.max(0, ra * ra - x * x)); return { x: A.x + x * U, y: A.y + (up ? -hh : hh) * U }; }
      var apex = [third(r0[0], r0[1], true), third(r1[0], r1[1], false)];
      var ctrX = (A.x + B.x + apex[0].x + apex[1].x) / 4, ctrY = (A.y + B.y + apex[0].y + apex[1].y) / 4;
      var segs = [];
      keys.forEach(function (k, i) { segs.push({ id: k + "1", r: k, a: A, b: apex[i], len: routes[k][0] }); segs.push({ id: k + "2", r: k, a: apex[i], b: B, len: routes[k][1] }); });

      el("rect", { x: 0, y: 0, width: W, height: H, fill: "#EAF6E6", "data-bg": 1 }, svg);
      (G.dt ? [] : [[300, 205], [345, 170], [520, 380], [470, 110], [560, 300]]).forEach(function (c) { el("circle", { cx: c[0], cy: c[1], r: 9, fill: "#bfe3b1", "data-bg": 1 }, svg); });
      var glowL = el("g", {}, svg), roadL = el("g", {}, svg);
      segs.forEach(function (s) {
        s.glow = el("line", { x1: s.a.x, y1: s.a.y, x2: s.b.x, y2: s.b.y, stroke: "#FFE27A", "stroke-width": 30, "stroke-linecap": "round", opacity: 0 }, glowL);
        el("line", { x1: s.a.x, y1: s.a.y, x2: s.b.x, y2: s.b.y, stroke: "#7B8199", "stroke-width": 14, "stroke-linecap": "round" }, roadL);
        el("line", { x1: s.a.x, y1: s.a.y, x2: s.b.x, y2: s.b.y, stroke: DASH[s.r] || "#ccc", "stroke-width": 4, "stroke-dasharray": "10 7" }, roadL);
      });
      apex.forEach(function (n) { el("circle", { cx: n.x, cy: n.y, r: 7, fill: "#fff", stroke: "#7B8199", "stroke-width": 3 }, roadL); });
      /* ô số đo trên mỗi đoạn (nháp), đặt lệch ra phía ngoài hình */
      var cells = [];
      segs.forEach(function (s) {
        var mx = (s.a.x + s.b.x) / 2, my = (s.a.y + s.b.y) / 2, dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, L = Math.hypot(dx, dy);
        var nx = -dy / L, ny = dx / L; if ((mx + nx - ctrX) * nx + (my + ny - ctrY) * ny < 0) { nx = -nx; ny = -ny; }
        s.out = { x: nx, y: ny };   // #76: pháp tuyến hướng RA NGOÀI hình (phía ô số) – thân thước nằm phía ngược lại
        s.pOut = { x: mx + nx * OUT, y: my + ny * OUT }; s.pIn = { x: mx - nx * OUT, y: my - ny * OUT };   // #76: thước buộc nằm phía ngoài → ô dời vào trong
        var g = el("g", { transform: "translate(" + s.pOut.x.toFixed(1) + " " + s.pOut.y.toFixed(1) + ")", "data-ov": "o-" + s.id, "class": "dn-box" }, svg);
        var bz = G.box;   // #181: đt dọc ô to hơn (×1,36), vùng chạm 68 × 62
        var r = el("rect", { x: -22 * bz, y: -17 * bz, width: 44 * bz, height: 34 * bz, rx: 8, fill: "#fff", stroke: "#4a56b8", "stroke-width": 3, "stroke-dasharray": "6 5" }, g);
        var t = K.text(g, 0, 9 * bz, "", { "font-size": 24 * bz, fill: "#0b1035" });
        el("rect", { x: -30 * bz, y: -25 * (G.dt ? 1.24 : 1), width: 60 * bz, height: 50 * (G.dt ? 1.24 : 1), fill: "transparent", "class": "pl-hit" }, g);
        var c = { id: s.id, map: true, g: g, r: r, t: t, value: "", m: K.mover(g, s.pOut.x, s.pOut.y, { arc: 0 }) };
        K.drag(g, { tap: function () { if (K.sel === "thuoc") { K.select(null); putOn(orient(s)); } else activate(c); } });   // đang cầm thước → chạm ô ? = đặt thước lên đoạn đó (#76: cùng luật hướng)
        s.cell = c; cells.push(c);
      });
      /* xe ở bến A + cờ A, B */
      var buses = keys.map(function (k, i) { var g = el("g", { "data-ov": "xe-" + k }, svg), y0 = A.y + (i ? 42 : -42); busSvg(K, g, 0, 0, COLS[k] || "#ccc", G.dt ? 0.6 : 0.85); return { k: k, g: g, m: K.mover(g, G.busX, y0, { arc: 0 }), x0: G.busX, y0: y0 }; });
      [[A, "A"], [B, "B"]].forEach(function (f) { var g = el("g", { "data-ov": "co-" + f[1] }, svg); el("circle", { cx: f[0].x, cy: f[0].y, r: G.dt ? 19 : 16, fill: "#fff", stroke: INK, "stroke-width": 3 }, g); K.text(g, f[0].x, f[0].y + (G.dt ? 9 : 8), f[1], { "font-size": G.flag, fill: INK }); });

      /* thước */
      var HOME = G.home;
      var rg = el("g", { "class": "dn-ruler", "data-ov": "thuoc" }, svg), rIn = el("g", {}, rg), rLab = [], rFlip = false;
      /* #77: 2 mặt thước – "up": thân trên vạch đo (y −34…0) · "down": thân dưới vạch đo (y 0…34). Vạch đo (y = 0) luôn nằm sát đường; chữ số luôn xuôi. */
      var faces = {};
      ["up", "down"].forEach(function (sd) {
        var sg = sd === "up" ? -1 : 1, fg = el("g", { "data-side": sd }, rIn), lab = [];
        el("rect", { x: -12, y: sd === "up" ? -34 : 0, width: LEN * U + 24, height: 34, rx: 6, fill: "#FFE7A3", stroke: "#C9A21A", "stroke-width": 2.5, opacity: 0.95 }, fg);
        for (var i = 0; i <= LEN; i++) {
          el("line", { x1: i * U, y1: 0, x2: i * U, y2: sg * (i % 5 === 0 ? 13 : 8), stroke: INK, "stroke-width": 2 }, fg);
          var lt = K.text(fg, i * U, sd === "up" ? (G.dt ? -13 : -17) : (G.dt ? 31 : 28), String(i), { "font-size": G.dt ? G.lab : 12, fill: INK });   // #181: đt dọc số thước to (≥ 16 px)
          if (G.dt && i >= 10) { lt.setAttribute("textLength", (U * 0.92).toFixed(1)); lt.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
          lab.push(lt);
        }
        faces[sd] = { g: fg, lab: lab, cy: sd === "up" ? -21.5 : 23.5 };
      });
      var rHit = el("rect", { x: -16, y: -60, width: LEN * U + 32, height: 76, fill: "transparent", "class": "pl-hit" }, rg);   // #76: vùng cầm to hơn (thân thước 34)
      var ru = { x: HOME.x, y: HOME.y, a: 0, tx: HOME.x, ty: HOME.y, ta: 0, drag: false, on: null, grab: null, last: null, side: "up", flip: false, prev: null,
        seg: null, off: 0, lock: false, slide: null, ptype: "" };   // #83: seg = đoạn thước đang nằm {s, e, ux, uy} · off = vạch 0 cách đầu đoạn · slide = đang trượt dọc đoạn
      var zero = el("circle", { cx: 0, cy: 0, r: 8, fill: "#2FD06A", stroke: "#fff", "stroke-width": 2.5, opacity: 0, "pointer-events": "none", "data-ov": "vach-0" }, rg);   // #83: vạch 0 trùng đầu đoạn → chấm xanh
      rLab = faces.up.lab;
      function setSide(sd) {
        ru.side = sd; faces.up.g.style.display = sd === "up" ? "" : "none"; faces.down.g.style.display = sd === "down" ? "" : "none";
        rHit.setAttribute("y", sd === "up" ? -60 : -16);
        if (rLab !== faces[sd].lab) { rLab.forEach(function (t) { t.removeAttribute("transform"); }); rLab = faces[sd].lab; rFlip = false; }
      }
      setSide("up");
      function paintRuler() {
        rg.setAttribute("transform", "translate(" + ru.x.toFixed(1) + " " + ru.y.toFixed(1) + ") rotate(" + ru.a.toFixed(2) + ")");
        /* #76: thước quay quá 90° → số trên thước tự quay lại cho con đọc xuôi (không lộn ngược) */
        var f = Math.cos(ru.a * Math.PI / 180) < -0.02;
        if (f !== rFlip) { rFlip = f; var cy = faces[ru.side].cy; rLab.forEach(function (t, i) { if (f) t.setAttribute("transform", "rotate(180 " + i * U + " " + cy + ")"); else t.removeAttribute("transform"); }); }
      }
      /* #76: điểm cầm tính theo TOẠ ĐỘ TRÊN THƯỚC (lx, ly) lúc chạm – kéo: đặt thước sao cho điểm đó luôn ở dưới ngón tay (giữ góc thước) */
      function toLocal(p) { var r = ru.a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), dx = p.x - ru.x, dy = p.y - ru.y; return { x: dx * c + dy * sn, y: -dx * sn + dy * c }; }
      function follow(p) { var r = ru.a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), g = ru.grab; ru.x = ru.tx = p.x - (g.x * c - g.y * sn); ru.y = ru.ty = p.y - (g.x * sn + g.y * c); }
      K.on(rg, "pointerdown", function (e) { ru.grab = toLocal(K.pt(e)); ru.ptype = e.pointerType || "mouse"; }, true);   // nhớ điểm cầm NGAY lúc chạm
      K.drag(rg, {
        start: function (p0) {
          K.select(null); ru.prev = { x: ru.tx, y: ru.ty, a: ru.ta, on: ru.on, side: ru.side, flip: ru.flip, seg: ru.seg, off: ru.off }; ru.drag = true; if (!ru.grab) ru.grab = toLocal(p0); ru.last = p0;
          /* #83: thước đang nằm trên đoạn → TRƯỢT DỌC ĐOẠN (giữ đoạn, chỉ đổi chỗ vạch 0); chạm (bấm–bấm) thì cú nhích "nổi lên" đầu tiên bỏ qua */
          if (ru.on && ru.seg) { ru.slide = { p0: p0, off0: ru.off, skip: K.carrying && ru.ptype !== "mouse" && ru.ptype !== "pen" }; K.top(rg); return; }
          ru.slide = null; setOn(null); K.top(rg); follow(p0);
        },
        move: function (p) {
          ru.last = p;
          var sl = ru.slide;
          if (sl) {
            if (sl.skip) { sl.skip = false; return; }
            /* còn trượt khi: tay không rời xa đoạn theo chiều vuông góc (> 60 so với lúc cầm) và không gần hẳn một đoạn KHÁC hơn đoạn đang nằm */
            var g = ru.seg, perp = Math.abs((p.x - sl.p0.x) * g.uy - (p.y - sl.p0.y) * g.ux), dCur = dExt(p, ru.on), dOth = 1e9;
            segs.forEach(function (x) { if (x !== ru.on) dOth = Math.min(dOth, dSeg(p, x)); });
            var raw = sl.off0 + (p.x - sl.p0.x) * g.ux + (p.y - sl.p0.y) * g.uy;   // trượt quá 3 vạch khỏi đầu đoạn → coi như kéo thước đi chỗ khác
            if (perp <= 60 && Math.abs(raw) <= 3 * U && !(dOth < 30 && dOth + 8 < dCur)) { setOff(raw, true); return; }
            ru.slide = null; setOn(null);   // kéo xa khỏi đoạn / sang đoạn khác → nhấc thước ra (như cũ)
          }
          follow(p);
        },
        drop: function () {
          ru.drag = false; var p = ru.last || { x: ru.x, y: ru.y }; ru.grab = null; ru.last = null;
          if (ru.slide) { ru.slide = null; if (ru.on) activate(ru.on.cell); return; }   // #83: trượt xong – thước ở lại đoạn
          snapNear(p);
        },
        carry: true,   // #77 bấm–bấm (lõi): hủy → thước về đúng chỗ trước khi nhấc
        /* chạm lại "chính thước" = chạm trúng THÂN thước (không phải vùng cầm trong suốt) và không sát một đoạn khác → hủy; còn lại = đặt */
        self: function (p) {
          if (ru.slide) return Math.hypot(p.x - ru.slide.p0.x, p.y - ru.slide.p0.y) < 12;   // #83: đang trượt – chạm lại đúng chỗ vừa chạm = hủy; chạm chỗ khác = dịch thước
          var l = toLocal(p), inBody = l.x > -14 && l.x < LEN * U + 14 && (ru.side === "up" ? l.y > -38 && l.y < 4 : l.y > -4 && l.y < 38);
          if (!inBody) return false;
          var was = ru.prev && ru.prev.on; return !segs.some(function (s) { return s !== was && dSeg(p, s) < 22; });
        },
        cancel: function () {
          var o = ru.prev; ru.drag = false; ru.grab = null; ru.last = null; ru.slide = null; if (!o) { goHome(); return; }
          ru.ta = o.a; setSide(o.side); setOn(o.on, o.flip);
          if (o.on && o.seg) { ru.seg = o.seg; setOff(o.off, false); paintLock(); }
          ru.tx = o.x; ru.ty = o.y;
        },
        tap: function (p) {
          if (K.sel !== "thuoc") { K.select("thuoc", rg); return; }
          K.select(null);
          /* #76: vùng cầm thước to → chạm "chỗ đặt" có thể trúng chính thước: chạm gần một đoạn KHÁC đoạn thước đang nằm → đặt thước lên đoạn đó */
          var s1 = null, d1 = 1e9; segs.forEach(function (s) { var d = dSeg(p, s); if (d < d1) { d1 = d; s1 = s; } });
          if (s1 && s1 !== ru.on && d1 < 30) putOn(orient(s1));
        }
      });
      K.onPlace(function (id, p) { if (id === "thuoc") snapNear(p); });   // #76: chạm thước → chạm chỗ nào → đoạn gần chỗ chạm nhất
      function fits(s, from, sd, off) {
        var to = from === s.a ? s.b : s.a, an = Math.atan2(to.y - from.y, to.x - from.x), c = Math.cos(an), sn = Math.sin(an), ok = true, k = sd === "down" ? -1 : 1, o = off || 0;
        [[o - 12, 6 * k], [o + LEN * U + 12, 6 * k], [o - 12, -40 * k], [o + LEN * U + 12, -40 * k]].forEach(function (v) {
          var x = from.x + v[0] * c - v[1] * sn, y = from.y + v[0] * sn + v[1] * c;
          if (x < 4 || x > W - 4 || y < 4 || y > H - 4) ok = false;
        });
        return ok;
      }
      function dExt(p, s) {   // #83: khoảng cách tới đoạn kéo dài thêm 3 vạch mỗi đầu (chỗ thước được trượt)
        var dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, L = Math.hypot(dx, dy), e = 3 * U / L, t = Math.max(-e, Math.min(1 + e, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(p.x - s.a.x - t * dx, p.y - s.a.y - t * dy);
      }
      function dSeg(p, s) {
        var dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = Math.max(0, Math.min(1, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(p.x - s.a.x - t * dx, p.y - s.a.y - t * dy);
      }
      /* #76: thả → đoạn GẦN CHỖ THẢ NHẤT (khoảng cách từ ngón tay tới đoạn). Vạch 0 ở đầu đoạn sao cho thân thước nằm phía trong hình
         (không đè ô số) và thước không ra ngoài cảnh; hai đầu đều được thì lấy đầu theo chiều xe chạy (A → đỉnh → B). */
      /* #77 (M28): vạch 0 LUÔN ở đầu BÊN TRÁI của đoạn (đọc trái → phải, số xuôi). Chọn mặt thước (thân trên / thân dưới vạch đo) sao cho
         thân thước nằm phía TRONG hình và không ra ngoài cảnh; không được thì nằm phía ngoài (ô số của đoạn đó trượt vào trong). */
      function orient(s) {
        var e = s.a.x <= s.b.x ? s.a : s.b, to = e === s.a ? s.b : s.a, an = Math.atan2(to.y - e.y, to.x - e.x), best = null, bs = 1e9;
        ["up", "down"].forEach(function (sd, j) {
          var k = sd === "down" ? -1 : 1, body = { x: k * Math.sin(an), y: -k * Math.cos(an) };
          var outside = (body.x * s.out.x + body.y * s.out.y) > 0, sc = (fits(s, e, sd) ? 0 : 1000) + (outside ? 100 : 0) + j;
          if (sc < bs) { bs = sc; best = { s: s, e: e, an: an * 180 / Math.PI, flip: outside, side: sd }; }
        });
        return best;
      }
      /* #77: vùng dưới bản đồ (dưới đường thấp nhất + ô số) hoặc xa mọi đoạn → thước về chỗ cũ */
      var LOW = Math.max.apply(null, segs.map(function (s) { return Math.max(s.a.y, s.b.y); })) + 36;
      function snapNear(p) {
        var s0 = null, d0 = 1e9;
        segs.forEach(function (s) { var d = dSeg(p, s); if (d < d0 - 0.01) { d0 = d; s0 = s; } });
        if (p.y > LOW || d0 > 150) { goHome(); return; }
        putOn(orient(s0));
      }
      function goHome() { ru.tx = HOME.x; ru.ty = HOME.y; ru.ta = ru.a + (((0 - ru.a) % 360 + 540) % 360 - 180); setSide("up"); setOn(null); }
      /* #83: vạch 0 lệch đầu đoạn 0,6–1,2 vạch (lùi hoặc tiến – chiều nào thước còn nằm gọn trong cảnh) */
      function putOn(best) {
        var mag = (0.6 + Math.random() * 0.6) * U, sg = Math.random() < 0.5 ? -1 : 1;
        if (!fits(best.s, best.e, best.side, sg * mag) && fits(best.s, best.e, best.side, -sg * mag)) sg = -sg;
        var r = best.an * Math.PI / 180;
        ru.seg = { s: best.s, e: best.e, ux: Math.cos(r), uy: Math.sin(r) };
        ru.ta = ru.a + (((best.an - ru.a) % 360 + 540) % 360 - 180);
        setSide(best.side); setOff(sg * mag, false); setOn(best.s, best.flip);
      }
      /* đặt vạch 0 cách đầu đoạn `off` (đơn vị cảnh, + = về phía đầu kia của đoạn) · |off| < 0,25 vạch → hít vào 0 (#85; trước 0,15) */
      function setOff(off, now) {
        var g = ru.seg; if (!g) return;
        off = Math.max(-2.5 * U, Math.min(2.5 * U, off));
        var lock = Math.abs(off) < 0.25 * U; if (lock) off = 0;   // #85: 0,15 → 0,25 vạch (Brain duyệt từ #83 – điện thoại dễ khớp hơn)
        ru.off = off; ru.tx = g.e.x + g.ux * off; ru.ty = g.e.y + g.uy * off;
        if (now) { ru.x = ru.tx; ru.y = ru.ty; }
        if (lock !== ru.lock) { ru.lock = lock; paintLock(); }
      }
      function paintLock() {
        segs.forEach(function (x) { x.glow.setAttribute("opacity", x === ru.on ? (ru.lock ? 0.95 : 0.32) : 0); });
        zero.setAttribute("opacity", ru.on && ru.lock ? 1 : 0);
      }
      /* #76: flip = thước phải nằm phía ngoài (phía trong không đủ chỗ cho thước 13 vạch) → ô số của đoạn đó trượt vào phía trong, không bị đè */
      function setOn(s, flip) {
        ru.on = s; ru.flip = !!(s && flip);
        if (!s) { ru.seg = null; ru.off = 0; ru.lock = false; }
        segs.forEach(function (x) { var p = x === s && flip ? x.pIn : x.pOut; if (x.cell.m.tx !== p.x || x.cell.m.ty !== p.y) x.cell.m.to(p.x, p.y, { arc: 0 }); });
        paintLock();
        if (s) activate(s.cell);
      }

      /* bảng bên phải (HTML): tổng mỗi xe + chọn xe + bàn phím */
      var panel = K.panel, rows = h("div.dn-rows"), pickBox = h("div.dn-pick"), sums = {}, pick = null, bbtn = {};
      keys.forEach(function (k) {
        var cell = h("span.blank-box.l1-cell.dcell.dn-cell.empty", { "data-b": sumId[k], "data-r": k, role: "button", tabindex: "0" });
        var c = { id: k, map: false, el: cell, value: "" }; sums[k] = c; cells.push(c);
        cell.addEventListener("click", function () { activate(c); });
        var ic = h("span"); ic.innerHTML = busIcon(COLS[k] || "#ccc");
        rows.appendChild(h("div.dn-row", ic.firstChild, h("span", "="), cell));
        var b = h("button.dn-bus", { type: "button", "aria-label": "Xe " + k, "data-r": k }); b.innerHTML = busIcon(COLS[k] || "#ccc");
        b.addEventListener("click", function () { pick = k; paintPick(); K.pop(b); K.changed(); });
        bbtn[k] = b; pickBox.appendChild(b);
      });
      var pad = h("div.ans-pad");
      if (!(K.q && K.q.readOnly)) pad.appendChild(UI.keypad(key));
      /* #77 (M28): dòng hỏi + NÚT LOA giữa 2 tổng và 2 hình xe (chữ do cô duyệt – play.ask; mp3 gTTS play.ask.audio) */
      var ASK = P.ask || {}, askText = ASK.text || "Xe buýt nào đi quãng đường ngắn hơn?", askAudio = ASK.audio || "", own = null;
      var say = h("button.icon-btn.speak-l1.dn-say", { type: "button", "aria-label": "Nghe câu hỏi" }, UI.icon("speaker"));
      say.addEventListener("click", function () {
        var a = { audio: askAudio, read: askText };
        if (window.L1Voice && askAudio) { window.L1Voice.play(a, true); return; }   // màn con: dùng chung bộ giọng đọc (dừng giọng đề đang đọc)
        try { if (own) own.pause(); } catch (e) {}
        var spoken = false, sp = function () { if (!spoken && UI.hasViVoice && UI.hasViVoice()) { spoken = true; UI.speak(askText); } };
        if (!askAudio || !window.Audio) { sp(); return; }
        try { own = new Audio(askAudio); own.onerror = sp; var pr = own.play(); if (pr && pr.catch) pr.catch(function (e) { if (!(e && e.name === "AbortError")) sp(); }); } catch (e) { sp(); }
      });
      var ask = h("div.dn-ask", say, h("span.dn-ask-t", askText));
      /* #180 (RA-HOC-SINH-179 #14): dòng hỏi trùng y lời đề (lời đề đã có loa) → ẩn dòng hỏi, khỏi đọc lặp 2 lần */
      if (String(K.q && K.q.prompt || "").replace(/\s+/g, " ").trim() === String(askText).replace(/\s+/g, " ").trim()) ask.style.display = "none";
      panel.appendChild(h("div.dn-panel", h("div.dn-top", rows, ask, pickBox), pad));
      var unbind = UI.bindKeys(key);
      function paintPick() { keys.forEach(function (k) { bbtn[k].classList.toggle("on", pick === k); bbtn[k].setAttribute("aria-pressed", pick === k ? "true" : "false"); }); }

      var act = null, fresh = false;
      function paint(c) {
        if (c.map) { c.t.textContent = c.value; c.r.setAttribute("fill", c.value ? "#FCB515" : "#fff"); c.r.setAttribute("stroke-dasharray", c.value ? "" : "6 5"); c.r.setAttribute("stroke", act === c ? "#FF7A00" : c.value ? "#fff" : "#4a56b8"); c.r.setAttribute("stroke-width", act === c ? 5 : 3); }
        else { c.el.textContent = c.value; c.el.classList.toggle("empty", !c.value); c.el.classList.toggle("active", act === c); }
      }
      function activate(c) {
        var old = act; act = c; fresh = !!(c && c.value);
        if (old && old !== c) { paint(old); if (old.map) K.blink(old.r, false); }
        if (c) { paint(c); if (c.map) K.blink(c.r, !c.value); }
      }
      function key(k) {
        if (!act) activate(cells[0]);
        var c = act;
        if (/^[0-9]$/.test(k)) {
          if (fresh) { c.value = ""; fresh = false; }
          if (c.value.length >= 2) { if (!c.map) { c.el.classList.remove("bump"); void c.el.offsetWidth; c.el.classList.add("bump"); } return; }
          c.value = c.value === "0" ? k : c.value + k;
        } else if (k === "del") { fresh = false; c.value = c.value.slice(0, -1); }
        else return;
        paint(c); if (c.map) K.blink(c.r, !c.value);
        if (!c.map) K.changed();
      }

      K.frame(function (dt) {
        if (!ru.drag) {
          var f = K.reduced ? 1 : 1 - Math.pow(0.8, dt / 16);
          ru.x += (ru.tx - ru.x) * f; ru.y += (ru.ty - ru.y) * f; ru.a += (ru.ta - ru.a) * f;
          if (Math.abs(ru.tx - ru.x) < 0.2 && Math.abs(ru.ty - ru.y) < 0.2 && Math.abs(ru.ta - ru.a) < 0.05) { ru.x = ru.tx; ru.y = ru.ty; ru.a = ru.ta; }
        }
        paintRuler();
      });
      /* #77: xe chạy đều (không dùng mover – mover chậm dần): mỗi khung hình đặt xe theo quãng đã đi = v × t */
      var drive = null, arrive = el("circle", { cx: B.x, cy: B.y, r: 24, fill: "none", stroke: "#FCB515", "stroke-width": 6, opacity: 0, "pointer-events": "none" }, svg);
      function atLen(ps, d) {
        var l1 = Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y);
        if (d <= l1) { var t = d / l1; return { x: ps[0].x + (ps[1].x - ps[0].x) * t, y: ps[0].y + (ps[1].y - ps[0].y) * t }; }
        var l2 = Math.hypot(ps[2].x - ps[1].x, ps[2].y - ps[1].y), t2 = Math.min(1, (d - l1) / l2);
        return { x: ps[1].x + (ps[2].x - ps[1].x) * t2, y: ps[1].y + (ps[2].y - ps[1].y) * t2 };
      }
      K.frame(function (dt) {
        if (!drive) return;
        drive.t += dt; var d = drive.v * drive.t;
        buses.forEach(function (b, i) {
          var p = atLen(drive.paths[i], Math.min(d, drive.lens[i])); b.m.set(p.x, p.y); b.m.drag = true;
          if (d >= drive.lens[i] && !drive.done[b.k]) { drive.done[b.k] = drive.t; if (Object.keys(drive.done).length === 1) arrive.setAttribute("opacity", 1); }
        });
        if (Object.keys(drive.done).length === buses.length) { buses.forEach(function (b) { b.m.drag = false; }); drive.fin = true; }
        if (drive.fin) { arrive.setAttribute("opacity", Math.max(0, +arrive.getAttribute("opacity") - dt / 600)); }
      });
      return {
        reset: function (initial) {
          K.select(null);
          ru.tx = HOME.x; ru.ty = HOME.y; ru.ta = 0; ru.drag = false; ru.prev = null; ru.slide = null; setSide("up"); if (initial) { ru.x = HOME.x; ru.y = HOME.y; ru.a = 0; paintRuler(); }
          setOn(null);
          cells.forEach(function (c) { if (c.map) { c.value = ""; K.blink(c.r, false); paint(c); } });
          drive = null; buses.forEach(function (b) { b.m.drag = false; b.m.set(b.x0, b.y0); }); arrive.setAttribute("opacity", 0);
          if (initial) {
            var sv = K.saved && typeof K.saved === "object" ? K.saved : {};
            keys.forEach(function (k) { sums[k].value = sv[sumId[k]] != null ? String(sv[sumId[k]]) : ""; paint(sums[k]); });
            pick = keys.indexOf(sv[pickId]) >= 0 ? sv[pickId] : null; paintPick();
            K.cue([rIn]);
          }
          activate(segs[0].cell);
          if (P.__in) {   /* #213 (D120): giấy không có thước kéo được (hình không đúng cm) → ghi sẵn số đo từng đoạn vào ô, cất thước */
            act = null; segs.forEach(function (s) { var c = s.cell; c.r.setAttribute("stroke-dasharray", "none"); c.r.setAttribute("stroke", "#4a56b8"); c.r.setAttribute("stroke-width", 3); c.r.setAttribute("fill", "#fff"); var w = 64 * G.box; c.r.setAttribute("x", -w / 2); c.r.setAttribute("width", w); c.t.textContent = s.len + " cm"; c.t.setAttribute("font-size", 19 * G.box); K.blink(c.r, false); });
            rg.style.display = "none";
          }
        },
        destroy: function () { unbind(); try { if (own) own.pause(); } catch (e) {} },
        getValue: function () { var o = {}; keys.forEach(function (k) { o[sumId[k]] = sums[k].value; }); o[pickId] = pick || ""; return o; },
        isComplete: function () { if (K.play.chiChamXe) return !!pick; return keys.every(function (k) { return sums[k].value !== ""; }) && !!pick; },   /* #187 (làm lại #185, D108): play.chiChamXe – chỉ chấm ô chọn xe; ô quãng đường là ô nháp, không bắt buộc */
        /* #77 (M28): sau Xong hai xe chạy TỪ TỪ A → B theo đường của mình, CÙNG tốc độ → xe đường ngắn về trước (B sáng lên khi xe đầu tới).
           Nhảy từ bến ra A 0,35 s, đường dài nhất chạy 3,2 s. Trả số ms → lõi (Canh.reward) chờ xem hết rồi mới sang câu. */
        played: function () {
          var paths = buses.map(function (b, i) { return [A, apex[i], B].map(function (p) { return { x: p.x, y: p.y - 4 }; }); });
          var lens = paths.map(function (ps) { return Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) + Math.hypot(ps[2].x - ps[1].x, ps[2].y - ps[1].y); });
          if (K.reduced) { buses.forEach(function (b, i) { b.m.set(paths[i][2].x, paths[i][2].y); }); return 0; }
          var HOP = 350, RUN = 3200, v = Math.max.apply(null, lens) / RUN;
          buses.forEach(function (b, i) { b.m.to(A.x, A.y - 4 + (i ? 6 : -6), { arc: 18 }); });
          K.later(function () { drive = { t: 0, v: v, paths: paths, lens: lens, done: {} }; buses.forEach(function (b) { b.m.drag = true; }); }, HOP);
          return HOP + RUN + 350;
        },
        state: function () {
          return { U: U, A: A, B: B, apex: apex, home: HOME, low: LOW, ruler: { x: +ru.x.toFixed(1), y: +ru.y.toFixed(1), a: +ru.a.toFixed(1), on: ru.on ? ru.on.id : null, side: ru.side, carry: !!K.carrying,
              off: +(ru.off / U).toFixed(3), lock: !!(ru.on && ru.lock), e: ru.seg ? { x: ru.seg.e.x, y: ru.seg.e.y } : null, u: ru.seg ? { x: +ru.seg.ux.toFixed(4), y: +ru.seg.uy.toFixed(4) } : null, tx: +ru.tx.toFixed(1), ty: +ru.ty.toFixed(1) },
            buses: buses.map(function (b) { return { k: b.k, x: +b.m.x.toFixed(1), y: +b.m.y.toFixed(1) }; }), arrived: drive ? Object.assign({}, drive.done) : null,
            segs: segs.map(function (s) { return { id: s.id, a: s.a, b: s.b, len: s.len, mm: +(Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) / U).toFixed(3), box: s.cell.value }; }),
            act: act ? act.id : null, pick: pick, sel: K.sel, sums: keys.map(function (k) { return sums[k].value; }) };
        }
      };
    }
  });
})();
