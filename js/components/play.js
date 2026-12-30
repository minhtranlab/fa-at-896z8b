/* App Test – LÕI CÂU "RA GAME" (🎨 #43 phần A · 🎲 #40 · D52 · đặc tả thiet-ke/tro-choi/DAC-TA.md · mẫu thiet-ke/tro-choi/mau-tro-choi.html)
   Câu có trường `play` ({kind, …}) → Canh.mount gọi Play.mount: vẽ đề + CẢNH GAME (js/play/<kind>.js) + ô trả lời như cũ.
   #45A (D53, DAC-TA bản 7): KHÔNG có dòng hướng dẫn (bỏ `hint` – chỉ có đề); nút ↻ nằm TRONG khung cảnh, góc trên TRÁI (cảnh chừa trống góc này).
   Không có `play` → như cũ (cảnh 20-cau / thành phần thường). Đáp án, loại câu, định dạng trả lời KHÔNG đổi.

   Luật chung (DAC-TA 1–11) lõi lo:
   · ô trả lời + bàn phím là thành phần cũ (QTypes) – không bao giờ khoá, gõ lúc nào cũng được, kể cả khi chưa làm gì trong cảnh;
   · kéo VÀ chạm–chạm: K.drag() bắt pointer ở window (không setPointerCapture – vật phải lên trên cùng khi kéo), ngưỡng 6 px phân biệt chạm với kéo;
     K.select()/K.onPlace(): chạm vật (sáng viền) → chạm chỗ đặt;
   · nút ↻ (trong khung cảnh, góc trên trái): kind.reset() – đưa cảnh về đúng hình ban đầu, KHÔNG xoá số đã gõ;
   · cảnh không lưu, không gửi: mỗi lần mở câu là cảnh mới (quay lại câu → cảnh về đầu, ô trả lời giữ);
   · không dòng hướng dẫn, không chữ nào ngoài đề; màn cô chữa bài (teacher-app gọi Canh.mount) thấy y cảnh này ở trạng thái đầu.

   Viết một kind (js/play/<kind>.js – cửa sổ A: balance, split_bar, share_bags, ruler_drag · cửa sổ B: các kind còn lại):
     Play.register("<kind>", { W: 600, H: 400, build: function (K) { …vẽ vào K.svg…; return { reset: fn, destroy?: fn }; } });
   reset() được gọi ngay sau build (trạng thái đầu) và mỗi lần bấm ↻.
   K: q · play (= q.play) · svg · box · W · H · el(tag, attrs, parent) · text(parent, x, y, chữ, attrs) · pt(event) → toạ độ cảnh
      drag(node, {start(p0), move(p, p0), drop(p, p0), tap(p), carry?, place?(p), cancel?(p0), self?(p)}) · top(node) · select(id, node) / sel · onPlace(fn(id, p))
        #77 lớp 1: carry: true → chạm (không kéo) = BẤM–BẤM (nhấc vật lên, chạm chỗ đích = thả) thay cho tap; xem "BẤM – BẤM" trong makeKit
      later(fn, ms) · frame(fn(dt)) · on(target, ev, fn, opts) · tool(svgMarkup, nhãn, onClick) → nút dưới ↻ (góc trên trái) · uid(tiền tố)
      style(id, cssText) (CSS riêng của kind, nạp 1 lần) · reduced (máy bật giảm chuyển động) · answerHost (nút/thẻ trả lời của loại câu không phải số)
   Màu: lớp k-…, s-…, t-… của canh.css, hoặc attrs fill/stroke = "--tên" → var(--tên) (token theme C + bảng --p-* trong css/play.css).
   Kind chưa có / nạp lỗi → cảnh hiện hình cũ (`figure`) đứng yên, ô trả lời vẫn dùng được. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var KINDS = {}, LOADING = {}, STYLED = {}, FAILED = {}, seq = 0;
  var me = document.currentScript, src = (me && me.src) || "";
  var BASE = src ? src.replace(/components\/play\.js(\?.*)?$/, "play/") : "js/play/";
  var VQ = /\?/.test(src) ? "?" + src.split("?")[1] : "";        // build-web gắn ?v=… vào play.js → kind dùng cùng ?v= (không lấy bản cũ trong bộ nhớ đệm)
  var REDO = '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M4 3.8v5h5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function register(kind, def) { KINDS[kind] = def; }
  /* #58A: vài kind lớp 1 nằm chung file với kind "anh em" (dùng chung hình vẽ): story → phep_tinh.js (cảnh), so_sanh_n → so_sanh.js (cá sấu) */
  var FILE = { story: "phep_tinh", so_sanh_n: "so_sanh" };
  /* #150 (M68): mọi kind "l2_…" và "doc_…" (bố cục dọc, đề lớp 2) nằm chung một file js/play/l2.js – nạp 1 lần cho cả đề */
  function fileOf(kind) { return FILE[kind] || (/^(l2|l3|doc)_/.test(kind) ? "l2" : kind); }
  var FILES = {};
  function load(kind) {
    if (KINDS[kind]) return Promise.resolve(KINDS[kind]);
    if (!/^[a-z0-9_]+$/.test(kind)) return Promise.reject(new Error("kind lạ"));
    var file = fileOf(kind);
    if (!FILES[file]) FILES[file] = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = BASE + file + ".js" + VQ; s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { delete FILES[file]; rej(new Error("không nạp được " + file)); };
      document.head.appendChild(s);
    });
    if (!LOADING[kind]) LOADING[kind] = FILES[file].then(function () {
      if (KINDS[kind]) return KINDS[kind];
      delete LOADING[kind]; throw new Error("file không đăng ký kind " + kind);
    }, function (e) { delete LOADING[kind]; throw e; });
    return LOADING[kind];
  }
  /* nạp sẵn mọi kind của đề (lúc vào phòng) để câu game hiện ngay, không chờ */
  function preload(test) {
    ((test && test.questions) || []).forEach(function (q) {
      var k = q && q.play && q.play.kind ? q.play.kind : q && q.layout === "doc" ? "doc_chung" : null;
      if (k) load(k).catch(function () { FAILED[k] = true; });
    });
  }
  function style(id, css) {
    if (STYLED[id]) return; STYLED[id] = 1;
    var st = document.createElement("style"); st.setAttribute("data-play", id); st.textContent = css; document.head.appendChild(st);
  }
  var reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- bộ công cụ cho một cảnh ---------- */
  function makeKit(q, W, H, B, off) {
    var svg = B.svg, sel = null, selNode = null, placeFn = null, frames = [], raf = 0, last = 0, alive = true;
    function on(t, ev, fn, o) { t.addEventListener(ev, fn, o); off.push(function () { t.removeEventListener(ev, fn, o); }); }
    function setA(n, k, v) {
      if (v == null || v === false) return;
      if ((k === "fill" || k === "stroke") && typeof v === "string" && v.indexOf("--") === 0) { n.style[k] = "var(" + v + ")"; return; }
      if (k === "class") { n.setAttribute("class", v); return; }
      n.setAttribute(k, v);
    }
    var K = {
      q: q, play: q.play || {}, svg: svg, box: B.box, W: W, H: H, reduced: reduced,
      el: function (tag, attrs, parent) {
        var n = document.createElementNS(NS, tag);
        if (attrs) Object.keys(attrs).forEach(function (k) { setA(n, k, attrs[k]); });
        if (parent) parent.appendChild(n);
        return n;
      },
      text: function (parent, x, y, s, attrs) {
        var a = Object.assign({ x: x, y: y, "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: "--p-ink", "class": "pl-txt" }, attrs || {});
        var t = K.el("text", a, parent); t.textContent = s; return t;
      },
      pt: function (e) {
        var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
        var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m.inverse());
        return { x: p.x, y: p.y };
      },
      top: function (node) { if (node.parentNode && node.parentNode.lastChild !== node) node.parentNode.appendChild(node); },
      uid: function (pre) { return (pre || "pl") + (++seq); },
      /* kéo: chạm–giữ–kéo quá 6 px màn hình → start/move/drop; không quá → tap. Pointer bắt ở window (theo được ngón tay ra ngoài vật). */
      drag: function (node, h) {
        node.classList.add("pl-drag");
        on(node, "touchstart", function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });   // iOS: chạm vật không cuộn trang
        on(node, "pointerdown", function (e) {
          if (e.button > 0 || !alive) return;
          e.preventDefault(); e.stopPropagation();
          var x0 = e.clientX, y0 = e.clientY, p0 = K.pt(e), moved = false, id = e.pointerId;
          function mv(ev) {
            if (ev.pointerId !== id) return;
            if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) { moved = true; node.classList.add("pl-dragging"); if (h.start) h.start(p0); }
            if (moved && h.move) h.move(K.pt(ev), p0);
          }
          function up(ev) {
            if (ev.pointerId !== id) return;
            window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
            node.classList.remove("pl-dragging");
            if (!alive) return;
            var p = K.pt(ev);
            if (moved) { if (h.drop) h.drop(p, p0); }
            else if (canCarry(h)) carryStart(node, h, p0, ev);   // #77: lớp 1 BẤM–BẤM – chạm (không kéo) → nhấc vật lên
            else if (h.tap) h.tap(p);
          }
          window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
          off.push(function () { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
        });
      },
      /* chạm–chạm: chạm vật → K.select(id, node) (vật sáng viền); chạm chỗ trống trong cảnh → onPlace(id, toạ độ) rồi bỏ chọn */
      select: function (id, node) {
        if (selNode) selNode.classList.remove("pl-sel");
        sel = id == null ? null : id; selNode = id == null ? null : node || null;
        if (selNode) selNode.classList.add("pl-sel");
        K.sel = sel;
      },
      sel: null,
      onPlace: function (fn) { placeFn = fn; },
      later: function (fn, ms) { var t = setTimeout(function () { if (alive) fn(); }, ms); off.push(function () { clearTimeout(t); }); return t; },
      frame: function (fn) {
        frames.push(fn);
        if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
      },
      on: on,
      tool: null,          // gán ở dưới (cần chỗ đặt nút)
      style: style,
      answerHost: null,
      /* ---- #58A: gợi ý KHÔNG CHỮ dùng chung (DAC-TA-L1 luật 2) ----
         cue(nodes)   vật chạm được LOÉ VÀNG 3 lần khi mở câu; tắt hết ở cú chạm đầu tiên vào cảnh.
         wiggle(node) khối xoay được LẮC NHẸ ~3 giây; tắt khi chạm.     blink(node, on) ô sắp điền NHẤP NHÁY (SVG hoặc HTML).
         pop(node)    nảy 1 lần (vật/ô vừa được chạm, vừa có số). */
      cue: function (nodes) {
        if (reduced) return;
        (nodes || []).forEach(function (n) { if (n && n.classList) { n.classList.remove("pl-cue"); void n.getBoundingClientRect(); n.classList.add("pl-cue"); hinted.push(n); } });
      },
      wiggle: function (node) { if (!reduced && node && node.classList) { node.classList.add("pl-wig"); hinted.push(node); } },
      shake: function (node) { K.wiggle(node); },   // tên khác của wiggle (giao kèo #58B)
      /* #195 (Minh 27/12 luật L1: bỏ mọi dòng "Con chạm… / bấm vào…", thay bằng gợi ý hình): goiY(nodes) – vật bấm được RUNG NHẸ lặp lại
         (lắc ~0,5 s rồi nghỉ ~1,5 s) cho tới cú chạm đầu tiên vào cảnh. Máy giảm chuyển động: viền vàng thay cho rung. */
      goiY: function (nodes) { (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) { if (n && n.classList) { n.classList.add("pl-goiy"); hinted.push(n); } }); },
      blink: function (node, onOff) { if (node && node.classList) node.classList.toggle("pl-next", onOff !== false); },
      pop: function (node) {
        if (!node || !node.classList || reduced) return;
        node.classList.remove("pl-pop"); void node.getBoundingClientRect(); node.classList.add("pl-pop");
        clearTimeout(node._popT); node._popT = setTimeout(function () { node.classList.remove("pl-pop"); }, 420);
      },
      /* mover(node, x, y): vật trượt mượt tới đích theo VÒNG CUNG (luật 4). m.to(x, y, {s, arc}) · m.set(x, y) · m.x/m.y (vị trí hiện tại)
         m.extra = "rotate(…)" thêm vào sau translate/scale · m.drag = true → đứng yên theo tay (kind tự set). Mặc định cung = 30% quãng đường, tối đa 60. */
      mover: function (node, x, y, o) {
        o = o || {};
        var m = { node: node, x: x, y: y, tx: x, ty: y, s: o.s || 1, ts: o.s || 1, arc: o.arc == null ? 60 : o.arc, k: o.k || 0.2, extra: "", drag: false, d0: 0, lift: 0,
          to: function (x2, y2, oo) { oo = oo || {}; m.tx = x2; m.ty = y2; if (oo.s != null) m.ts = oo.s; if (oo.arc != null) m.arc = oo.arc; m.d0 = Math.max(1, Math.hypot(x2 - m.x, y2 - m.y)); return m; },
          set: function (x2, y2, s2) { m.x = m.tx = x2; m.y = m.ty = y2; if (s2 != null) m.s = m.ts = s2; m.d0 = 0; m.lift = 0; paint(m); return m; },
          moving: function () { return Math.hypot(m.tx - m.x, m.ty - m.y) > 0.6 || Math.abs(m.ts - m.s) > 0.01; }
        };
        movers.push(m); paint(m);
        if (!moverOn) { moverOn = true; K.frame(stepMovers); }
        return m;
      }
    };
    var hinted = [], movers = [], moverOn = false;
    function paint(m) { m.node.setAttribute("transform", "translate(" + m.x.toFixed(1) + " " + (m.y - m.lift).toFixed(1) + ")" + (m.s !== 1 ? " scale(" + m.s.toFixed(3) + ")" : "") + (m.extra ? " " + m.extra : "")); }
    function stepMovers(dt) {
      var f = 1 - Math.pow(1 - 0.2, dt / 16);
      movers.forEach(function (m) {
        if (m.drag) { m.lift = 0; paint(m); return; }
        if (!m.moving()) { if (m.lift || m.x !== m.tx || m.y !== m.ty) { m.x = m.tx; m.y = m.ty; m.s = m.ts; m.lift = 0; m.d0 = 0; paint(m); } return; }
        var k = reduced ? 1 : Math.min(1, f * (m.k / 0.2));
        m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.s += (m.ts - m.s) * k;
        var left = Math.hypot(m.tx - m.x, m.ty - m.y), t = m.d0 ? Math.min(1, left / m.d0) : 0;
        m.lift = m.d0 ? Math.min(m.arc, m.d0 * 0.3) * Math.sin(Math.PI * t) : 0;   // cung: cao nhất giữa đường, về 0 ở đích
        paint(m);
      });
    }
    function unhint() { if (!hinted.length) return; hinted.splice(0).forEach(function (n) { n.classList.remove("pl-cue", "pl-wig", "pl-goiy"); }); }
    on(B.box || svg, "pointerdown", unhint, true);
    function loop(t) {
      raf = 0; if (!alive) return;
      var dt = last ? Math.min(64, t - last) : 16; last = t;
      if (!svg.isConnected) { raf = requestAnimationFrame(loop); return; }
      frames.forEach(function (f) { try { f(dt); } catch (e) { if (window.console) console.warn(e); } });
      raf = requestAnimationFrame(loop);
    }
    /* ---- #77 (M28): lớp 1 "BẤM – BẤM" thay kéo (kind bật bằng K.drag(node, {carry: true | fn, start, move, drop, place?, cancel?})) ----
       bấm vật (không kéo) → vật NHẤC LÊN: chuột/bút → vật đi theo con trỏ (vật không nhận chuột, bấm trúng chỗ dưới nó);
       chạm màn hình → vật nổi lên + sáng, viền nhấp nháy (đứng tại chỗ). Bấm một chỗ trong cảnh → thả đúng như kéo thả ở đó
       (move(p) rồi drop(p); chạm màn hình + kind có place(p) → place(p)). Chạm lại chính vật / bấm ra ngoài cảnh / Esc / ↻ → HỦY:
       cancel(p0) hoặc move(p0) + drop(p0) = vật về chỗ cũ. Kéo vẫn như cũ. Chỉ lớp 1 (K.L1) – lớp 3 không đổi. */
    var carry = null, eatClick = 0;
    function canCarry(h) { var c = typeof h.carry === "function" ? h.carry() : h.carry; return !!(K.L1 && c && h.drop); }
    function carryCls(c, on) {
      [c.node, c.vis].forEach(function (n) { if (n && n.classList) { n.classList.toggle("pl-carry", on); n.classList.toggle(c.mouse ? "pl-carry-m" : "pl-carry-t", on); } });
      svg.classList.toggle("pl-carrying", on);
    }
    function carryStart(node, h, p0, ev) {
      carryEnd(null, true);
      var mouse = ev.pointerType === "mouse" || ev.pointerType === "pen" || !ev.pointerType;
      var c = carry = { node: node, h: h, p0: p0, mouse: mouse, vis: null };
      K.carrying = true;
      var v = h.start ? h.start(p0) : null; if (v && v.nodeType === 1) c.vis = v;
      if (h.move) h.move(mouse ? p0 : { x: p0.x, y: p0.y - 8 }, p0);   // chạm: nhích lên 8 (nổi lên)
      carryCls(c, true);
    }
    function carryEnd(p, cancel) {
      var c = carry; if (!c) return; carry = null; K.carrying = false;
      carryCls(c, false);
      if (!alive) return;
      var h = c.h;
      if (cancel) { if (h.cancel) h.cancel(c.p0); else { if (h.move) h.move(c.p0, c.p0); h.drop(c.p0, c.p0); } }
      else if (!c.mouse && h.place) h.place(p, c.p0);
      else { if (h.move) h.move(p, c.p0); h.drop(p, c.p0); }
    }
    K.carrying = false;
    K.uncarry = function () { carryEnd(null, true); };
    on(window, "pointermove", function (e) {
      if (!carry || !carry.mouse || e.pointerType === "touch") return;
      if (carry.h.move) carry.h.move(K.pt(e), carry.p0);
    }, true);
    on(window, "pointerdown", function (e) {
      eatClick = 0;   // cờ "nuốt click" chỉ sống tới lần chạm sau (chạm có khi không sinh click)
      if (!carry) return;
      var t = e.target, inScene = svg.contains(t) && !(t.closest && t.closest(".play-tools"));
      if (inScene) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); eatClick = Date.now(); }
      var mine = (carry.node && carry.node.contains(t)) || (carry.vis && carry.vis.contains(t));
      if (mine && inScene && carry.h.self) mine = !!carry.h.self(K.pt(e));   // vật to (thước): kind tự xét chạm có đúng "chạm lại chính vật" không
      if (inScene && !(mine && !carry.mouse)) carryEnd(K.pt(e), false); else carryEnd(null, true);
    }, true);
    on(window, "click", function (e) { if (eatClick && Date.now() - eatClick < 700 && svg.contains(e.target)) { eatClick = 0; e.preventDefault(); e.stopPropagation(); } }, true);
    on(window, "keydown", function (e) { if (carry && (e.key === "Escape" || e.key === "Esc")) carryEnd(null, true); }, true);
    off.push(function () { carry = null; });
    on(svg, "pointerdown", function (e) {
      if (sel == null || !placeFn || (e.target.closest && e.target.closest(".pl-drag"))) return;
      var id = sel; K.select(null); placeFn(id, K.pt(e));
    });
    off.push(function () { alive = false; if (raf) cancelAnimationFrame(raf); raf = 0; frames = []; });
    return K;
  }

  /* ---------- Play.mount (gọi từ Canh.mount) ---------- */
  /* #198: lớp độ dài lời đề cho đường lớp 1 / lớp 3 cũ (như .doc-short/mid/long của bố cục dọc) → play.css dùng chung một thang cỡ chữ đề */
  function dodai198(q) { var len = String(q.prompt || "").length; return len <= 48 ? ".p-short" : len <= 110 ? ".p-mid" : ".p-long"; }
  function mount(q, host, saved, opts, kit) {
    opts = opts || {};
    var kind = q.play.kind;
    if (FAILED[kind] || opts.noPlay) return null;   // kind đã biết là chưa có → Canh.mount vẽ bản cũ
    if (isL1(q)) return mountL1(q, host, saved, opts, kit);   // #58A: đề lớp 1 – đường riêng (lớp 3 bên dưới giữ nguyên)
    var ctx = { q: q, saved: saved, opts: opts, off: [], changed: function () { if (opts.onChange) opts.onChange(); } };
    function cleanup() { ctx.off.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); }
    var el = UI.el, n = parseInt(String(q.id).slice(-2), 10) || 0;
    var view = el("div.qview.c20.c20-play.qtype-" + q.type + ".c20-q" + n + ".play-" + kind.replace(/_/g, "-") + dodai198(q));
    view.appendChild(el("div.q-prompt", el("p.q-text", q.prompt || "")));
    /* D53: không dòng hướng dẫn (trường `hint` bỏ qua). Nút ↻ (+ nút công cụ nếu kind cần) nằm TRONG khung cảnh, góc trên trái. */
    var tools = el("div.play-tools");

    var hold = kit.holder("play-hold"), inst, scene, side;
    if (q.type === "number") {
      var A = kit.numberAns(ctx);
      inst = A.inst;
      scene = el("div.c20-stack.play-stack", hold, el("div.c20-ansline", A.blank));
      side = A.pad;
    } else if (q.type === "column") {   // cảnh trên · bảng đặt tính + bàn phím dưới (đt ngang: cả 3 một hàng)
      var ch = el("div.c20-colhost"); inst = kit.typeAns(ctx, ch);
      var con = el("div.c20-console.play-console", el("i.bolt.b1"), el("i.bolt.b2"), el("i.bolt.b3"), el("i.bolt.b4"), ch.querySelector(".ans-main"));
      scene = hold;
      side = el("div.play-colrow", con, ch.querySelector(".ans-pad"));
    } else {
      var ah = el("div.play-ans"); inst = kit.typeAns(ctx, ah);
      scene = el("div.play-row", hold, ah);
      side = null;
    }
    /* #174 (Minh 24/12 "Bàn phím để dưới cơ mà"): câu khuôn (q.pad === "duoi") – bàn phím / bảng đặt tính luôn ở DƯỚI cảnh, một hàng */
    if (q.pad === "duoi") view.classList.add("pad-duoi");
    view.appendChild(el("div.c20-body.play-body" + (q.type === "number" ? ".num" : q.type === "column" ? ".col" : ".row"), scene, side || null));

    var api = null, K = null, done = false, cur = inst, dead = false;
    function build(def) {
      if (done) return; done = true;
      var W = def.W || 600, H = def.H || 400;
      hold.style.aspectRatio = W + " / " + H;   // dùng khi khung không ép chiều cao (điện thoại dọc)
      var B = kit.Box(ctx, "", W, H, "play-box");
      B.svg.setAttribute("class", "c20-svg play-svg");
      K = makeKit(q, W, H, B, ctx.off);
      K.answerHost = view.querySelector(".play-ans");
      K.changed = ctx.changed; if (K.saved === undefined) K.saved = saved;   /* #174: máy dùng chung các đường (chon_so…) gọi K.changed – đường lớp 3 trước đây thiếu → rơi về bản cũ */
      var redo = el("button.c20-tool.play-redo", { type: "button", "aria-label": "Làm lại" }); redo.innerHTML = REDO;
      redo.addEventListener("click", function () { K.select(null); if (api && api.reset) api.reset(); });
      tools.appendChild(redo);
      hold.appendChild(tools); B.tools = tools;   // #215 D122b: NGOÀI khung cảnh, sát mép trái (hoặc trên) – canh.js Box.fit đặt vị trí
      K.tool = function (markup, label, onClick) {
        var b = el("button.c20-tool.play-tool", { type: "button", "aria-label": label, "aria-pressed": "false" }); b.innerHTML = markup;
        b.addEventListener("click", function () { onClick(b); });
        tools.appendChild(b); return b;
      };
      kit.fitInto(ctx, hold, B);
      api = def.build(K) || {};
      if (api.destroy) ctx.off.push(function () { try { api.destroy(); } catch (e) {} });
      /* #187 (duyệt 26/12 K12-L4 "số hiện hai lần"): kind TỰ GIỮ câu trả lời (def.answer, vd chon_so) ở đường lớp 3 cũ –
         trước vẫn vẽ thêm thẻ trả lời cũ bên phải (trùng số trên dây). Nay bỏ thẻ cũ, lấy câu trả lời từ cảnh như đường lớp 1 / bố cục dọc. */
      if (def.answer && api.getValue) {
        var ahn = view.querySelector(".play-ans"); if (ahn && ahn.parentNode) ahn.parentNode.removeChild(ahn);
        view.classList.add("play-own");
        cur = { getValue: function () { try { return api.getValue(); } catch (e) { return saved; } }, isComplete: function () { try { return !!(api.isComplete && api.isComplete()); } catch (e) { return false; } } };
      }
      if (api.reset) api.reset(!!(def.answer && api.getValue));   /* #187: kind tự giữ trả lời → reset(true) dựng lại câu đã làm (K.saved); kind khác như cũ */
      chuToiThieu(ctx, view);   // #198
      view.classList.add("play-ready");
    }
    /* kind chưa có (file chưa làm / nạp lỗi) hoặc vẽ lỗi → câu này về BẢN CŨ (cảnh 20-cau / thành phần thường) ngay tại chỗ,
       giữ số con đã gõ. Lần sau gặp kind này thì Canh.mount đi thẳng bản cũ (FAILED). */
    function toLegacy(why) {
      if (dead || done === "legacy") return;
      FAILED[kind] = true; done = "legacy";
      if (window.console) console.warn("Play: câu " + q.id + " dùng bản cũ – " + why);
      var keep; try { keep = cur.getValue(); } catch (e) {}
      cleanup();
      if (!view.parentNode || view.parentNode !== host) return;
      var o2 = Object.assign({}, opts, { noPlay: true });
      cur = (window.Canh && Canh.mount(q, host, keep, o2)) || QTypes.mount(q, host, keep, opts);
      view = cur.view || host.firstChild;
      if (opts.onChange) opts.onChange();
    }
    if (KINDS[kind]) { try { build(KINDS[kind]); } catch (e) { done = false; UI.clear(host); host.appendChild(view); toLegacy(e.message); return wrap(); } }
    else load(kind).then(function (def) { try { build(def); } catch (e) { toLegacy(e.message); } }, function (e) { toLegacy(e.message); });

    UI.clear(host); host.appendChild(view);
    function wrap() {
      var w = { getValue: function () { return cur.getValue(); }, isComplete: function () { return cur.isComplete(); },
        destroy: function () { dead = true; done = true; cleanup(); if (cur !== inst && cur.destroy) try { cur.destroy(); } catch (e) {} },
        play: function () { return done === "legacy" ? null : api; } };
      Object.defineProperty(w, "view", { get: function () { return view; } });
      return w;
    }
    return wrap();
  }

  /* =====================================================================================================
     #58A · LÕI LỚP 1 (thiet-ke/tro-choi/DAC-TA-L1.md ✅ chốt 13/12; mẫu thiet-ke/tro-choi/mau-L1/mau-L1-game.html)
     Câu lớp 1 = id bắt đầu "L1" (hoặc có `audio`). Lớp 3 đi đường cũ ở trên, không đổi gì.
     Kind lớp 1 khai thêm trong Play.register(kind, def):
       def.size(q) → {W, H}  (cỡ cảnh theo câu; không có thì W/H như cũ)
       def.html = true      → không có cảnh SVG: kind vẽ HTML vào K.host (tinh_doc, chuoi, hinh_so…). Mặc định không có ↻ (def.redo = true để có).
       def.answer = true    → kind TỰ GIỮ câu trả lời (chạm thẻ trong cảnh = trả lời): trả {getValue(), isComplete()} trong api;
                              gọi K.changed() mỗi khi câu trả lời đổi; câu đã làm (quay lại câu) ở K.saved. K.panel = chỗ HTML dưới cảnh (vd ô ☐ ☐ ☐ = ☐ + 12 thẻ).
       (không khai)         → ô trả lời là thành phần cũ: number → 1 ô dưới cảnh + bàn phím; choice/tap/… → thẻ cũ ở K.answerHost.
       def.num = true (#71, cảnh SVG) + multi_number/number → K.num như dưới + K.panel (chỗ dòng phép tính) + K.numPad (bàn phím, kind tự gắn vào K.panel)
       html + loại câu multi_number/number → K.num: cell(blankId) → ô số (span) để kind đặt vào đâu tuỳ ý · value(id) · on(fn) (gõ số → fn())
                              bàn phím số do lõi gắn; GÕ SỐ LỚP 1: 1 chữ số → tự sang ô sau; "1" thì chờ ("0" → 10, số khác → ô sau).
     api.reset(initial): initial = true lần đầu (dựng lại câu đã làm từ K.saved); false = bấm ↻ (cảnh về đầu).
     api.played(): sau Xong (~1,2 s, giống nhau đúng/sai) – hoạt hình riêng của cảnh. Sao bay + chùm sao do Canh.reward lo.
     Gợi ý không chữ: K.cue(nodes) loé vàng 3 lần · K.wiggle(node) lắc ~3 s · K.blink(node) nhấp nháy · K.pop(node) nảy · K.mover(node,x,y) bay vòng cung.
     ===================================================================================================== */
  /* #180 (RA-HOC-SINH-179 #32): câu lớp 1 nhận ra cả theo KIND – các kind chỉ có bản lớp 1 (vẽ bằng K.h / cảnh HTML của đường L1).
     Trước chỉ xét id "L1…" / có audio → đề lớp 2 dùng lại câu TTH bị quietTest xoá audio thì cảnh hỏng ("K.h is not a function"), lùi về câu thường. */
  var L1_KIND = /^(fa_[a-z_]+|chuoi|cua_hang|do_qua|duong_ngan|hinh_so|phep_tinh|story|quai_vat|tinh_doc|xe_buyt)$/;
  function isL1(q) { return !!q && (/^L1/i.test(String(q.id || "")) || !!q.audio || !!(q.play && L1_KIND.test(String(q.play.kind || "")))); }

  /* gõ số lớp 1 (DAC-TA-L1 "Gõ số"): số ≤ 10 → gõ 1 chữ số là tự nhảy sang ô sau; gõ "1" thì chờ: "0" → 10, số khác → sang ô sau.
     Chạm lại một ô đã có số → gõ là THAY số đó (không nối thành 2 chữ số). Xoá ở ô trống → lùi về ô trước. */
  function l1Keys(d) {
    var orig = d.key.bind(d), set0 = d.setActive.bind(d), fresh = false;
    function go(i) { set0(i); fresh = !!(d.cells[i] && d.cells[i].value); }
    d.setActive = function (i) { go(i); };
    function changed() { if (d.opts.onChange) d.opts.onChange(); }
    d.key = function (k) {
      if (d.opts.readOnly) return;
      if (!/^[0-9]$/.test(k)) {
        var c0 = d.cells[d.active];
        if (k === "del" && c0 && !c0.value && d.active > 0) { set0(d.active - 1); fresh = false; return; }
        fresh = false; orig(k); return;
      }
      if (d.active < 0 || !d.cells[d.active]) set0(0);
      var i = d.active, c = d.cells[i], last = i >= d.cells.length - 1;
      if (!c) return;
      if (fresh) { c.value = ""; fresh = false; }
      if (d.teens && c.value === "1" && c.value.length < c.width) { c.value += k; d.paint(c); if (!last) go(i + 1); changed(); return; }   // #71 (def.teens): số 11–19 – "1" chờ chữ số thứ hai bất kỳ
      if (c.value === "1" && k !== "0" && !last) {   // "1" rồi số khác 0: "1" ở lại ô này, số mới sang ô sau
        var c2 = d.cells[i + 1]; set0(i + 1); c2.value = k; d.paint(c2); fresh = false;
        if (k !== "1" && i + 1 < d.cells.length - 1) go(i + 2);
        changed(); return;
      }
      if (c.value.length >= c.width) { c.el.classList.remove("bump"); void c.el.offsetWidth; c.el.classList.add("bump"); return; }
      c.value += k; d.paint(c);
      if (!last && (c.value.length >= c.width || (c.value.length === 1 && c.value !== "1"))) go(i + 1);
      changed();
    };
  }
  /* ô số + bàn phím cho kind HTML (K.num) */
  function numKit(ctx) {
    var q = ctx.q, saved = ctx.saved, single = q.type === "number", subs = [];
    var d = new QTypes._Digits({ onChange: function () { subs.forEach(function (f) { try { f(); } catch (e) {} }); ctx.changed(); } });
    var widths = {}; (q.blanks || []).forEach(function (b) { widths[b.id] = b.width || 2; });
    var pad = UI.el("div.ans-pad");
    ctx.off.push(QTypes._attachPad(d, pad, ctx.opts));
    l1Keys(d);
    var byId = {};
    function val0(id) { if (single) return typeof saved === "string" ? saved : ""; return saved && saved[id] != null ? String(saved[id]) : ""; }
    var api = {
      cell: function (id) {
        var node = UI.el("span.blank-box.l1-cell", { "data-b": id });
        byId[id] = d.add(node, { id: id, width: widths[id] || 2, value: val0(id) });
        return node;
      },
      value: function (id) { return byId[id] ? byId[id].value : ""; },
      on: function (fn) { subs.push(fn); },
      digits: d
    };
    return {
      api: api, pad: pad,
      start: function () { var f = 0; d.cells.some(function (c, i) { if (!c.value) { f = i; return true; } return false; }); d.setActive(f); },
      inst: {
        getValue: function () {
          if (single) return d.cells[0] ? d.cells[0].value : "";
          var o = {}; (q.blanks || []).forEach(function (b) { o[b.id] = byId[b.id] ? byId[b.id].value : ""; }); return o;
        },
        isComplete: function () { return d.cells.length > 0 && d.cells.every(function (c) { return c.value !== ""; }); }
      }
    };
  }

  function mountL1(q, host, saved, opts, kit) {
    var kind = q.play.kind, el = UI.el, n = parseInt(String(q.id).slice(-2), 10) || 0;
    var ctx = { q: q, saved: saved, opts: opts, off: [], changed: function () { if (opts.onChange) opts.onChange(); } };
    function cleanup() { ctx.off.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); }
    var view = el("div.qview.c20.c20-play.play-l1.qtype-" + q.type + ".c20-q" + n + ".play-" + kind.replace(/_/g, "-") + dodai198(q));
    view.appendChild(el("div.q-prompt", el("p.q-text", q.prompt || "")));
    if (String(q.prompt || "").length > 100) view.classList.add("q-long");   /* #73: lời đề rất dài của cô (đề chính câu 1, 4, 5, 6) → chữ gọn hơn trên đt dọc (play.css) */
    var body = el("div.c20-body.play-body.l1-body");
    view.appendChild(body);
    var api = null, K = null, done = false, dead = false;
    var inst = { getValue: function () { return saved; }, isComplete: function () { return false; } }, cur = inst;

    function build(def) {
      if (done) return; done = true;
      var html = !!def.html, own = !!def.answer, sz = def.size ? def.size(q) || {} : {};
      var W = sz.W || def.W || 600, H = sz.H || def.H || 400;
      var hold = kit.holder("play-hold"), B, ans = null, pad = null, N = null;
      if (html) {
        var hb = el("div.play-html"), gh = document.createElementNS(NS, "svg");
        gh.setAttribute("class", "play-ghost"); gh.setAttribute("width", "0"); gh.setAttribute("height", "0"); gh.setAttribute("aria-hidden", "true");
        hb.appendChild(gh); hold.appendChild(hb);
        B = { svg: gh, box: hb };
      } else {
        hold.style.aspectRatio = W + " / " + H;
        B = kit.Box(ctx, "", W, H, "play-box");
        B.svg.setAttribute("class", "c20-svg play-svg");
      }
      K = makeKit(q, W, H, B, ctx.off);
      K.saved = saved; K.changed = ctx.changed; K.h = el; K.view = view; K.L1 = true; K.host = html ? B.box : null;
      /* #63 (M26 "to hơn, dùng hết chỗ"): K.fit(node, {max, min}) – kind HTML vẽ ở cỡ gốc (cỡ đt), lõi PHÓNG/CO cả khối (CSS zoom) cho vừa
         chỗ lõi chia cho cảnh (K.host): to nhất có thể nhưng không quá `max` lần, không nhỏ hơn `min` lần; tự tính lại khi khung đổi cỡ.
         node nên rộng theo nội dung (width: max-content) để đo đúng bề ngang. Không bao giờ tràn khung → không đè, không cuộn (D53). */
      K.fit = function (node, o) {
        o = o || {}; var max = o.max || 2, min = o.min || 0.6, raf = 0;
        function run() {
          raf = 0; if (!node.isConnected || !K.host) return;
          node.style.zoom = "";
          var csH = getComputedStyle(K.host), hh = K.host.clientHeight, ww = K.host.clientWidth - (parseFloat(csH.paddingLeft) || 0) - (parseFloat(csH.paddingRight) || 0),   /* #215: trừ dải chừa cho nút ↻ */ ch = Math.max(node.offsetHeight, node.scrollHeight), cw = Math.max(node.offsetWidth, node.scrollWidth);   /* #174: đo cả phần lòi ra (K39 biểu đồ ở đt 390: thẻ bị co, hình bị cắt) */
          if (hh < 40 || ww < 40 || !ch || !cw) return;
          var z0 = Math.min(max, (hh - 6) / ch, (ww - 8) / cw); var z = z0 >= min ? z0 : Math.max(0.35, z0);   /* #174: không đè lời đề – thiếu chỗ thì thu dưới `min` (sàn 0,35) */
          if (Math.abs(z - 1) > 0.01) node.style.zoom = z.toFixed(3);
          node._fitZ = z;
        }
        function later() { if (!raf) raf = requestAnimationFrame(run); }
        if (window.ResizeObserver) { var ro = new ResizeObserver(later); ro.observe(K.host); ctx.off.push(function () { ro.disconnect(); }); }
        /* #174 (Minh 24/12 K19 "trên iPad hình bị đè lên câu hỏi"): máy LỚN LÊN khi con chơi (cam vào túi, que lên xe…) mà khung không đổi cỡ →
           trước đây không thu lại nên hình trồi lên đè lời đề. Nay theo dõi cả nội dung máy: đổi gì bên trong cũng tính lại cỡ. */
        if (window.MutationObserver) { var mo = new MutationObserver(later); mo.observe(node, { childList: true, subtree: true, characterData: true }); ctx.off.push(function () { mo.disconnect(); }); }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
        ctx.off.push(function () { if (raf) cancelAnimationFrame(raf); });
        run();
        return run;
      };
      if (own) {
        ans = el("div.play-panel"); K.panel = ans;
        inst = { getValue: function () { try { return api && api.getValue ? api.getValue() : saved; } catch (e) { return saved; } },
          isComplete: function () { try { return !!(api && api.isComplete && api.isComplete()); } catch (e) { return false; } } };
      } else if (def.num && !html && (q.type === "multi_number" || q.type === "number")) {   // #71: cảnh SVG + ô số kind tự đặt (K.panel) + bàn phím lõi (K.numPad – kind gắn vào đâu tuỳ ý)
        N = numKit(ctx); K.num = N.api; K.numPad = N.pad; inst = N.inst; ans = el("div.play-panel.l1-snp"); K.panel = ans;
        N.api.digits.teens = !!def.teens;   // #71: tổng tới 18 (cửa hàng), 12 (xe buýt), 14 (cherry) – "1" chờ chữ số thứ hai
      } else if (html && (q.type === "multi_number" || q.type === "number")) {
        N = numKit(ctx); K.num = N.api; pad = N.pad; inst = N.inst;
        if (q.play && q.play.teens === true) N.api.digits.teens = true;   /* #180: câu có play.teens (K14 tinh_doc) – "1" chờ chữ số thứ hai → 11–19 gõ được (trước chỉ trang duyệt vá) */
      } else if (q.type === "number") {
        var A = kit.numberAns(ctx); l1Keys(A.d); inst = A.inst; ans = el("div.c20-ansline", A.blank); pad = A.pad;
      } else {
        ans = el("div.play-ans"); var card = kit.typeAns(ctx, ans); K.answerHost = ans;
        /* giao kèo #58B: K.answer = {get(), set(v)} – kind đặt câu trả lời từ cảnh (thẻ cũ ẩn bằng CSS của kind). Chưa set lần nào → thẻ cũ quyết. */
        var hv = { touched: false, v: saved };
        K.answer = {
          get: function () { return hv.touched ? hv.v : (saved != null ? saved : card.getValue()); },
          set: function (v) { hv.touched = true; hv.v = v == null ? null : Array.isArray(v) ? v.slice() : v; ctx.changed(); }
        };
        inst = {
          getValue: function () { return hv.touched ? (Array.isArray(hv.v) && q.type !== "order" ? hv.v.slice().sort() : hv.v) : card.getValue(); },
          isComplete: function () {
            if (!hv.touched) return card.isComplete();
            var v = hv.v;
            if (q.type === "order") return Array.isArray(v) && v.length === (q.items || []).length && v.every(function (x) { return x; });
            return Array.isArray(v) ? v.length > 0 : v != null && v !== "";
          }
        };
      }
      cur = inst;
      body.classList.add(html ? "l1-html" : "l1-svg", own ? "l1-own" : pad ? "l1-num" : "l1-cards");
      if (def.num && K.numPad) body.classList.add("l1-sn");   // #71: bố cục cảnh | (dòng phép tính + bàn phím) – CSS ở file kind
      body.appendChild(el("div.l1-main", hold, ans));
      if (q.pad === "duoi") view.classList.add("pad-duoi");   /* #174 (Minh 24/12): câu khuôn – bàn phím một hàng DƯỚI cùng, không đặt cạnh hình */
      if (pad) body.appendChild(el("div.l1-side", pad));
      if (!html || def.redo) {
        var tools = el("div.play-tools"), redo = el("button.c20-tool.play-redo", { type: "button", "aria-label": "Làm lại" }); redo.innerHTML = REDO;
        redo.addEventListener("click", function () { K.select(null); if (K.uncarry) K.uncarry(); if (api && api.reset) api.reset(false); });
        tools.appendChild(redo); if (!html) { hold.appendChild(tools); B.tools = tools; } else B.box.appendChild(tools);   // #215 D122b: cảnh SVG → nút NGOÀI khung
        K.tool = function (markup, label, onClick) {
          var b = el("button.c20-tool.play-tool", { type: "button", "aria-label": label, "aria-pressed": "false" }); b.innerHTML = markup;
          b.addEventListener("click", function () { onClick(b); }); tools.appendChild(b); return b;
        };
      } else K.tool = function () { return el("button"); };
      if (!html) kit.fitInto(ctx, hold, B);
      api = def.build(K) || {};
      if (q.pad === "duoi" && !pad && ans) {   /* #174: máy tự gắn bàn phím cạnh dòng phép tính (xe buýt, cửa hàng, quãng đường…) → chuyển xuống dưới cùng */
        var kp1 = K.numPad && K.numPad.parentNode ? K.numPad : ans.querySelector(".ans-pad") || ans.querySelector(".keypad");
        if (kp1) body.appendChild(el("div.l1-side", kp1));
      }
      if (api.destroy) ctx.off.push(function () { try { api.destroy(); } catch (e) {} });
      if (api.reset) api.reset(true);
      if (N) N.start();
      chuToiThieu(ctx, view);   // #198
      view._onPlayed = function () { var f = api && (api.played || api.celebrate); if (f) try { return f.call(api); } catch (e) {} };   // #77: played() trả số ms (vd xe chạy ~3,5 s) → Canh.reward chờ đủ rồi mới sang câu
      view.classList.add("play-ready");
    }
    function toLegacy(why) {
      if (dead || done === "legacy") return;
      FAILED[kind] = true; done = "legacy";
      if (window.console) console.warn("Play: câu " + q.id + " dùng bản cũ – " + why);
      var keep; try { keep = cur.getValue(); } catch (e) {}
      cleanup();
      if (!view.parentNode || view.parentNode !== host) return;
      var o2 = Object.assign({}, opts, { noPlay: true });
      cur = (window.Canh && Canh.mount(q, host, keep, o2)) || QTypes.mount(q, host, keep, opts);
      view = cur.view || host.firstChild;
      if (opts.onChange) opts.onChange();
    }
    UI.clear(host); host.appendChild(view);
    if (KINDS[kind]) { try { build(KINDS[kind]); } catch (e) { toLegacy(e.message); } }
    else load(kind).then(function (def) { try { build(def); if (opts.onChange) opts.onChange(); } catch (e) { toLegacy(e.message); } }, function (e) { toLegacy(e.message); });
    var w = { getValue: function () { return cur.getValue(); }, isComplete: function () { return cur.isComplete(); },
      destroy: function () { dead = true; done = true; cleanup(); if (cur && cur.destroy && cur !== inst) try { cur.destroy(); } catch (e) {} },
      play: function () { return done === "legacy" ? null : api; } };
    Object.defineProperty(w, "view", { get: function () { return view; } });
    return w;
  }

  /* =====================================================================================================
     #150 · BỐ CỤC DỌC (M68 – thiet-ke/LUAT-TUONG-TAC.md luật 3–5). Câu có q.layout === "doc" (đề lớp 2 L2-ON23 và đề mới từ nay):
     ĐỀ → HÌNH (cảnh) → CHỖ TRẢ LỜI → bàn phím số / khay thẻ DƯỚI CÙNG. Đề đã duyệt trước #150 (không có trường layout) đi đường cũ – không đổi.
     Kind = q.play.kind, không có → "doc_chung" (cả hai ở js/play/l2.js). def như kind lớp 1:
       def.html → cảnh HTML vẽ vào K.host · def.scene(q) === false → câu không có cảnh (chỉ đề + chỗ trả lời) · def.answer → kind TỰ GIỮ câu trả lời
       (api.getValue / api.isComplete, gọi K.changed() khi đổi) · không answer → lõi lo: number / multi_number = ô số dưới cảnh (mỗi ô một dòng)
       + bàn phím dưới cùng; loại khác = thành phần cũ vào K.ans, khay thẻ (drag_place / order) chuyển xuống dưới cùng.
     Thêm cho kind: K.ans (chỗ trả lời ngay dưới cảnh) · K.bottom (dải dưới cùng) · K.digits() → bộ ô số chung + bàn phím ở K.bottom
       ({cell(id, width, cls) → ô; value(id); on(fn); start()}) · K.fit(node, {max, min}) phóng/co khối HTML cho vừa K.host (như lớp 1).
     ===================================================================================================== */
  function docDigits(ctx, bottom) {
    var subs = [], el = UI.el, byId = {};
    var d = new QTypes._Digits({ readOnly: ctx.opts.readOnly, onChange: function () { subs.forEach(function (f) { try { f(); } catch (e) {} }); ctx.changed(); } });
    var pad = el("div.ans-pad.doc-pad"); bottom.appendChild(pad);
    ctx.off.push(QTypes._attachPad(d, pad, ctx.opts));
    var orig = d.key.bind(d);
    d.key = function (k) {   // gõ đủ chữ số của một ô → tự sang ô sau (như multi_number)
      orig(k);
      var c = d.cells[d.active];
      if (/^[0-9]$/.test(k) && c && c.value.length >= c.width && d.active < d.cells.length - 1) d.setActive(d.active + 1);
    };
    function val0(id) { var s = ctx.saved; if (ctx.q.type === "number") return typeof s === "string" || typeof s === "number" ? String(s) : ""; return s && s[id] != null ? String(s[id]) : ""; }
    return {
      d: d, pad: pad,
      cell: function (id, width, cls) {
        var node = el("span.blank-box.doc-cell" + (cls ? "." + cls.split(" ").join(".") : ""), { "data-b": id, "aria-label": "Ô điền số" });
        node.style.minWidth = (Math.max(1, width || 2) * 0.72 + 0.9) + "em";
        byId[id] = d.add(node, { id: id, width: width || 2, value: val0(id) });
        return node;
      },
      value: function (id) { return byId[id] ? byId[id].value : ""; },
      set: function (id, v) { var c = byId[id]; if (c) { c.value = v == null ? "" : String(v); d.paint(c); } },
      on: function (fn) { subs.push(fn); },
      start: function () { var f = 0; d.cells.some(function (c, i) { if (!c.value) { f = i; return true; } return false; }); d.setActive(f); }
    };
  }
  /* #180 (RA-HOC-SINH-179 #1 KẸT): khối trả lời rộng hơn màn (K22 l2_o_ten "(□+□)×□−□ = 29" ở đt dọc 390) → mất ô đầu và "= 29".
     Trước chỉ trang duyệt vá (.dk-vua). Nay app tự làm cho MỌI kind bố cục dọc: khối nào trong K.ans / K.bottom rộng hơn chỗ → thêm .doc-vua
     (dòng biểu thức được xuống dòng, chữ nhỏ lại một chút – play.css); vẫn tràn → thu cả khối bằng zoom (≥ 0,6). Vừa sẵn thì không đụng. */
  /* #180 (RA-HOC-SINH-179 #27): không ngắt dòng giữa số và đơn vị ("21" cuối dòng, "°C" sang dòng sau) – chỉ đổi dấu cách lúc hiện, lời đề giữ nguyên */
  function nbspDonVi(t) { return String(t).replace(/(\d) (°C|°|cm|mm|dm|km|kg|ml|m|g|l|giờ|phút|giây|đồng)(?=$|[\s.,;:!?)»”])/g, "$1\u00a0$2"); }
  function vuaNgang(ctx, K) {
    var raf = 0;
    function beRong(b) {   // bề rộng thật của khối – tính cả phần lòi ra HAI bên (dòng căn giữa tràn sang trái không vào scrollWidth)
      var r = b.getBoundingClientRect(), lo = r.left, hi = r.right;
      Array.prototype.forEach.call(b.querySelectorAll(".l2-pt > *, .l2-pt, svg, img"), function (c) { var q = c.getBoundingClientRect(); if (q.width) { lo = Math.min(lo, q.left); hi = Math.max(hi, q.right); } });
      return Math.max(hi - lo, b.scrollWidth * (r.width / (b.offsetWidth || r.width || 1)));
    }
    function run() {
      raf = 0;
      [K.ans, K.bottom].forEach(function (hop) {
        if (!hop || !hop.isConnected) return;
        Array.prototype.forEach.call(hop.children, function (b) {
          if (!b.getBoundingClientRect) return;
          b.classList.remove("doc-vua"); b.style.zoom = "";
          var w = hop.getBoundingClientRect().width - 2; if (w < 40) return;   // đo cùng đơn vị màn hình với beRong (trang duyệt có thu cả khung bằng zoom)
          var bw = beRong(b); if (bw <= w + 1) return;
          var zz = function () { for (var k = 0; k < 3; k++) { var z = parseFloat(b.style.zoom) || 1, bw2 = beRong(b); if (bw2 <= w + 1) return; b.style.zoom = String(Math.max(0.6, Math.floor(z * (w - 4) / bw2 * 1000) / 1000)); } };
          if (w / bw >= 0.8) { zz(); return; }   // thiếu ít → chỉ thu nhỏ, giữ dòng liền
          b.classList.add("doc-vua");   // thiếu nhiều → cho xuống dòng
          zz();
        });
      });
      /* tràn DỌC (K22 câu 3 ở đt dọc: bảng + 2 dòng ô + 8 thẻ → khung phải cuộn 47 px): thu khối trả lời to nhất cho vừa (≥ 0,6) */
      var vw = K.view, st = vw && vw.parentNode && vw.parentNode.parentNode;
      if (!vw || !st || !st.clientHeight) return;
      var du = st.scrollHeight - st.clientHeight; if (du <= 4) return;
      var to = null, th = 0; Array.prototype.forEach.call(K.ans.children, function (b) { var h = b.getBoundingClientRect().height; if (h > th) { th = h; to = b; } });
      if (!to || th < 40) return;
      var z0 = parseFloat(to.style.zoom) || 1, z1 = Math.max(0.6, Math.floor(z0 * (th - du - 2) / th * 1000) / 1000);
      if (z1 < z0) to.style.zoom = String(z1);
    }
    function later() { if (!raf) raf = requestAnimationFrame(run); }
    if (window.ResizeObserver) { var ro = new ResizeObserver(later); ro.observe(K.ans); ctx.off.push(function () { ro.disconnect(); }); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    ctx.off.push(function () { if (raf) cancelAnimationFrame(raf); });
    later();
  }
  function mountDoc(q, host, saved, opts, kit) {
    opts = opts || {};
    var kind = (q.play && q.play.kind) || "doc_chung", el = UI.el;
    if (FAILED[kind] || opts.noPlay) return null;
    var ctx = { q: q, saved: saved, opts: opts, off: [], changed: function () { if (opts.onChange) opts.onChange(); } };
    function cleanup() { ctx.off.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); }
    var n = parseInt(String(q.id).slice(-2), 10) || 0, len = String(q.prompt || "").length;
    var view = el("div.qview.c20.c20-play.play-doc.qtype-" + q.type + ".c20-q" + n + ".play-" + kind.replace(/_/g, "-") + (len <= 48 ? ".doc-short" : len <= 110 ? ".doc-mid" : ".doc-long"));
    view.appendChild(el("div.q-prompt", el("p.q-text", nbspDonVi(q.prompt || ""))));
    var body = el("div.doc-body"); view.appendChild(body);
    var api = null, K = null, done = false, dead = false, tools0 = null;
    var inst = { getValue: function () { return saved; }, isComplete: function () { return false; } }, cur = inst;
    function build(def) {
      if (done) return; done = true;
      var html = !!def.html, sz = def.size ? def.size(q) || {} : {}, W = sz.W || def.W || 600, H = sz.H || def.H || 400;
      var noScene = def.scene === false || (typeof def.scene === "function" && !def.scene(q));
      var hold = kit.holder("play-hold"), B;
      hold.classList.add("doc-hold");
      if (html || noScene) {
        var hb = el("div.play-html.doc-html"), gh = document.createElementNS(NS, "svg");
        gh.setAttribute("class", "play-ghost"); gh.setAttribute("width", "0"); gh.setAttribute("height", "0"); gh.setAttribute("aria-hidden", "true");
        hb.appendChild(gh); hold.appendChild(hb);
        B = { svg: gh, box: hb };
      } else {   // khung cảnh SVG: chiều cao do bố cục dọc chia (doc-hold co giãn), cảnh giữ tỉ lệ W:H bên trong
        B = kit.Box(ctx, "", W, H, "play-box");
        B.svg.setAttribute("class", "c20-svg play-svg");
      }
      K = makeKit(q, W, H, B, ctx.off);
      K.saved = saved; K.changed = ctx.changed; K.h = el; K.view = view; K.doc = true; K.host = html || noScene ? B.box : null;
      K.ans = el("div.doc-ans"); K.bottom = el("div.doc-bottom");
      var dig = null;
      K.digits = function () { if (!dig) dig = docDigits(ctx, K.bottom); return dig; };
      K.fit = function (node, o) {   // như lớp 1 (#63): phóng/co cả khối HTML cho vừa K.host, không tràn
        o = o || {}; var max = o.max || 2, min = o.min || 0.55, raf = 0;
        function run() {
          raf = 0; if (!node.isConnected || !K.host) return;
          node.style.zoom = "";
          var csH = getComputedStyle(K.host), hh = K.host.clientHeight, ww = K.host.clientWidth - (parseFloat(csH.paddingLeft) || 0) - (parseFloat(csH.paddingRight) || 0),   /* #215: trừ dải chừa cho nút ↻ */ ch = Math.max(node.offsetHeight, node.scrollHeight), cw = Math.max(node.offsetWidth, node.scrollWidth);   /* #174: đo cả phần lòi ra (K39 biểu đồ ở đt 390: thẻ bị co, hình bị cắt) */
          if (hh < 30 || ww < 40 || !ch || !cw) return;
          var z0 = Math.min(max, (hh - 4) / ch, (ww - 6) / cw); var z = z0 >= min ? z0 : Math.max(0.35, z0);   /* #174: không đè lời đề – thiếu chỗ thì thu dưới `min` (sàn 0,35) */
          if (Math.abs(z - 1) > 0.01) node.style.zoom = z.toFixed(3);
          node._fitZ = z;
        }
        function later() { if (!raf) raf = requestAnimationFrame(run); }
        if (window.ResizeObserver) { var ro = new ResizeObserver(later); ro.observe(K.host); ctx.off.push(function () { ro.disconnect(); }); }
        /* #174 (Minh 24/12 K19 "trên iPad hình bị đè lên câu hỏi"): máy LỚN LÊN khi con chơi (cam vào túi, que lên xe…) mà khung không đổi cỡ →
           trước đây không thu lại nên hình trồi lên đè lời đề. Nay theo dõi cả nội dung máy: đổi gì bên trong cũng tính lại cỡ. */
        if (window.MutationObserver) { var mo = new MutationObserver(later); mo.observe(node, { childList: true, subtree: true, characterData: true }); ctx.off.push(function () { mo.disconnect(); }); }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
        ctx.off.push(function () { if (raf) cancelAnimationFrame(raf); });
        run();
        return run;
      };
      if (def.answer) {
        inst = { getValue: function () { try { return api && api.getValue ? api.getValue() : saved; } catch (e) { return saved; } },
          isComplete: function () { try { return !!(api && api.isComplete && api.isComplete()); } catch (e) { return false; } } };
      } else if ((q.type === "number" || q.type === "multi_number") && !def.cells) {   // lõi: mỗi ô một dòng (luật 4), bàn phím dưới cùng
        var D = K.digits(), bl = q.blanks && q.blanks.length ? q.blanks : [{ id: "b1", width: 4 }];
        if (q.type === "number") bl = [bl[0]];
        var dongOf = {};   // #154 luật 17: các ô cùng b.dong nằm chung một dòng ngang ("… giờ … phút", "… tấn … kg")
        bl.forEach(function (b) {
          var line = b.dong != null ? dongOf[b.dong] : null;
          if (!line) { line = el("div.doc-line"); K.ans.appendChild(line); if (b.dong != null) dongOf[b.dong] = line; }
          /* #218 (Minh duyệt lô 215, K05C "ô của A sát chữ B"): b.gian → mỗi "chữ + ô" là một cụm, các cụm cách xa nhau (mọi cỡ màn) */
          var cum = line; if (b.gian) { line.classList.add("doc-gian"); cum = el("span.doc-cum"); line.appendChild(cum); }
          if (b.before) cum.appendChild(el("span.doc-txt", b.before)); cum.appendChild(D.cell(b.id, b.width || 3, b.cls)); if (b.label) cum.appendChild(el("span.doc-txt", b.label));
        });
        inst = { getValue: function () { if (q.type === "number") return D.value(bl[0].id); var o = {}; bl.forEach(function (b) { o[b.id] = D.value(b.id); }); return o; },
          isComplete: function () { return bl.every(function (b) { return D.value(b.id) !== ""; }); } };
      } else if (def.cells) {   // kind đặt ô số vào cảnh (K.digits().cell) – lõi chỉ đọc giá trị
        var D2 = K.digits(), bl2 = q.blanks && q.blanks.length ? q.blanks : [{ id: "b1" }];
        inst = { getValue: function () { if (q.type === "number") return D2.value(bl2[0].id); var o = {}; bl2.forEach(function (b) { o[b.id] = D2.value(b.id); }); return o; },
          isComplete: function () { return bl2.every(function (b) { return D2.value(b.id) !== ""; }); } };
      } else {
        var card = kit.typeAns(ctx, K.ans); inst = card;
        var pw = K.ans.querySelector(".pp-poolwrap"); if (pw) K.bottom.appendChild(pw);   // khay thẻ xuống dưới cùng (luật 3)
        var kp = K.ans.querySelector(".ans-pad"); if (kp) K.bottom.appendChild(kp);   // #174: bàn phím của số thập phân / phân số / giờ cũng xuống dưới cùng (một hàng, phím phẩy cạnh 0)
      }
      cur = inst;
      if (!noScene) body.appendChild(hold); else view.classList.add("doc-noscene");
      /* #195 (Minh 27/12 luật L1): KHÔNG còn dòng cách bấm play.hd dưới hình (trước: #156 luật 25) – vật bấm được rung nhẹ (K.goiY) thay chữ. play.hd trong dữ liệu cũ bị bỏ qua. */
      body.appendChild(K.ans); body.appendChild(K.bottom);
      if ((!html && !noScene) || def.redo) {
        var tools = el("div.play-tools"), redo = el("button.c20-tool.play-redo", { type: "button", "aria-label": "Làm lại" }); redo.innerHTML = REDO; tools0 = tools;
        redo.addEventListener("click", function () {
          K.select(null);
          if (api && api.reset) api.reset(false);
          else if (def.redo === "lai") {   /* #156 redo lai (luật 26): kind không có reset → dựng lại cảnh từ đầu (giữ số con đã gõ ở ô lõi) */
            if (api && api.destroy) try { api.destroy(); } catch (e) {}
            Array.prototype.slice.call(K.host.children).forEach(function (n) { if (n.classList && n.classList.contains("l2-card")) n.remove(); });
            api = def.build(K) || {};
            if (K.datTools) K.datTools();
          }
        });
        tools.appendChild(redo); if (!html && !noScene) { hold.appendChild(tools); B.tools = tools; } else B.box.appendChild(tools);   // #215 D122b: cảnh SVG → nút NGOÀI khung
        K.tool = function (markup, label, onClick) {
          var b = el("button.c20-tool.play-tool", { type: "button", "aria-label": label, "aria-pressed": "false" }); b.innerHTML = markup;
          b.addEventListener("click", function () { onClick(b); }); tools.appendChild(b); return b;
        };
      } else K.tool = function () { return el("button"); };
      if (!html && !noScene) kit.fitInto(ctx, hold, B);
      api = def.build(K) || {};
      if (html && tools0) {   /* #156 luật 26: cảnh HTML – nút ↻ đặt đúng GÓC TRÊN TRÁI của khung trắng (thẻ cảnh), tính lại khi khung đổi cỡ / dựng lại */
        var datT = function () { var c = B.box.querySelector(".l2-card, .l2-th, .l2-lb"); if (!c || !c.isConnected) return; var a = c.getBoundingClientRect(), bb = B.box.getBoundingClientRect();
          var tw = tools0.offsetWidth || 44, x = a.left - bb.left - tw - 6, y = a.top - bb.top;   /* sát NGOÀI góc trên trái thẻ – không che vật */
          if (x < 0) { x = Math.max(0, a.left - bb.left); y = a.top - bb.top - tw - 6;
            /* #215 D122b: không chỗ bên trái, không chỗ bên trên thẻ → chừa một dải trái cho nút (thẻ co lại một chút), đặt lại ở khung hình sau */
            if (y < 0 && !B.box.dataset.chua215) { B.box.dataset.chua215 = "1"; B.box.style.paddingLeft = (tw + 10) + "px"; B.box.style.boxSizing = "border-box"; requestAnimationFrame(datT); setTimeout(datT, 250); return; }
            y = Math.max(0, y); }
          tools0.style.left = x + "px"; tools0.style.top = y + "px"; };
        var lapT = function () { requestAnimationFrame(datT); };
        if (window.ResizeObserver) { var ro2 = new ResizeObserver(lapT); ro2.observe(K.host); ctx.off.push(function () { ro2.disconnect(); }); }
        lapT(); setTimeout(lapT, 300); K.datTools = lapT;
      }
      if (api.destroy) ctx.off.push(function () { try { api.destroy(); } catch (e) {} });
      if (api.reset) api.reset(true);
      goiY195(K, q);
      if (dig) dig.start();
      vuaNgang(ctx, K);
      if (!K.bottom.firstChild) K.bottom.classList.add("doc-empty");
      if (!K.ans.firstChild) K.ans.classList.add("doc-empty");
      chuToiThieu(ctx, view);   // #198
      view._onPlayed = function () { var f = api && (api.played || api.celebrate); if (f) try { return f.call(api); } catch (e) {} };
      view.classList.add("play-ready");
    }
    /* #195 (Minh 27/12 luật L1): bỏ dòng chữ cách bấm → vật bấm được của máy rung nhẹ (K.goiY) tới cú chạm đầu tiên.
       [bộ chọn, "mot" = chỉ vật đầu tiên | "tat" = mọi vật]; K03 (l2_fa_ghep): 1 quả hàng trên + 1 quả hàng dưới (Minh duyệt K03-L1). */
    function goiY195(K, q) {
      var M = { l2_fa_ghep: [['.l2-fa-gc[data-r="0"]', "mot"], ['.l2-fa-gc[data-r="1"]', "mot"]], l2_xe: [[".l2-xe-nut", "tat"]], l2_gap_khay: [[".l2-gk-tru, .l2-gk-cong", "tat"]],
        l3_to_o: [[".l3-to-o", "mot"]], l3_dong: [[".l3-dong-d", "tat"]], l3_tien: [[".l3-tien-to", "mot"]], l3_nhiet: [[".l3-nh-tay", "tat"]], l3_nhiet_keo: [[".l3-nh-keo .l3-nh-do", "mot"]],
        l3_cot: [[".l3-cot-tay", "tat"]], l2_mang: [[".l2-tui-to.kin", "mot"]], l3_bong_tha: [[".l3-bong-b.tha, .l3-t2-b0", "mot"]], l2_tia: [[".l2-tia-c.co .l2-tia-ech, .l2-t2-ech .l2-tia-ech", "mot"]], l2_chia: [[".l2-chia-kho .l2-chia-v", "mot"]],
        l2_tranh_roi: [[".l2-roi-hop:not(.day) .l2-ghep", "mot"]], l2_tranh: [[".l2-sw203 .l2-sw-svg", "mot"]] };   /* #203: hộp bút chưa có bút rung nhẹ (gợi ý chạm) */
      var m = M[(q.play || {}).kind]; if (!m || !K.goiY) return;
      setTimeout(function () { var host = K.host; if (!host || !host.isConnected) return;
        m.forEach(function (x) { var ns = Array.prototype.slice.call(host.querySelectorAll(x[0])); K.goiY(x[1] === "mot" ? ns.slice(0, 1) : ns); }); }, 60);
    }
    function toLegacy(why) {
      if (dead || done === "legacy") return;
      FAILED[kind] = true; done = "legacy";
      if (window.console) console.warn("Play: câu " + q.id + " (bố cục dọc) dùng bản thường – " + why);
      var keep; try { keep = cur.getValue(); } catch (e) {}
      cleanup();
      if (!view.parentNode || view.parentNode !== host) return;
      cur = QTypes.mount(q, host, keep, opts);
      view = host.firstChild;
      if (opts.onChange) opts.onChange();
    }
    UI.clear(host); host.appendChild(view);
    if (KINDS[kind]) { try { build(KINDS[kind]); } catch (e) { toLegacy(e.message); } }
    else load(kind).then(function (def) { try { build(def); if (opts.onChange) opts.onChange(); } catch (e) { toLegacy(e.message); } }, function (e) { toLegacy(e.message); });
    var w = { getValue: function () { return cur.getValue(); }, isComplete: function () { return cur.isComplete(); },
      destroy: function () { dead = true; done = true; cleanup(); if (cur && cur.destroy && cur !== inst) try { cur.destroy(); } catch (e) {} },
      play: function () { return done === "legacy" ? null : api; } };
    Object.defineProperty(w, "view", { get: function () { return view; } });
    return w;
  }

  /* #198 (D114 – Minh 28/12 "trên iPad chữ to nhỏ, lệch, xấu; máy tính ok"): GỐC = cỡ màn, không phải Safari. Chữ trong hình đi theo hình
     (SVG co theo viewBox, khung HTML co bằng zoom của K.fit) còn lời đề / chỗ trả lời đi theo vw–vh → ở cỡ iPad (1024–1180 ngang, hình co < 1)
     số trục, nhãn, chữ trong bảng xuống 8–13 px cạnh lời đề 27–46 px; máy tính (≥ 1440) hình phóng ≥ 1 nên không lộ.
     Sửa chung cho MỌI kind: sau khi vẽ (và mỗi lần khung đổi cỡ / cảnh đổi chữ) nâng chữ đang THẤY nhỏ hơn MIN px lên MIN (tối đa ×1,6):
     – chữ SVG: đổi font-size của chính <text> (không đổi bố cục); hai nhãn nâng lên mà chồng nhau thì lùi dần về cỡ cũ (trục dày giữ đọc được);
     – chữ HTML không nằm trong khối đang zoom (dòng a) b) c), thẻ, nhãn khay…): đổi font-size phần tử chứa chữ.
     Chữ trong khối HTML đang được K.fit thu (zoom < 1) cũng nâng (tính cả zoom) rồi báo K.fit đo lại – hình chiếm phần lớn khối nên chữ vẫn to lên rõ. Lời đề, bàn phím không đụng. */
  function chuToiThieu(ctx, view) {
    var raf = 0, MIN = view.classList.contains("play-l1") ? 16 : 15, CAP = 1.6, lastW = 0, lastH = 0;
    /* #215 (thẻ "Mẫu" màn Tạo đề trên điện thoại: nhãn a), b) trong hình còn 6–9 px): cả câu nằm trong khung ảo đã thu (zoom của .stage-inner, #213) →
       tính cả zoom đó; ngưỡng trong thẻ Mẫu 12 px, nâng tối đa ×2 */
    var mau215 = !!(view.closest && view.closest(".td-stage")); if (mau215) { MIN = 12.3; CAP = 2; }
    function hop(a, b) { return a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; }
    function zoomTren(e) { var z = 1; for (var a = e; a && (mau215 || a !== view.parentNode) && a.nodeType === 1; a = a.parentElement) if (a.style && a.style.zoom) z *= parseFloat(a.style.zoom) || 1; return z; }
    function traLai(n) { if (n.getAttribute("data-fs0") !== null) { n.style.fontSize = n.getAttribute("data-fs0"); n.removeAttribute("data-fs0"); } }
    function dat(n, px) { if (n.getAttribute("data-fs0") === null) n.setAttribute("data-fs0", n.style.fontSize || ""); n.style.fontSize = px.toFixed(2) + "px"; }
    function run() {
      raf = 0; if (!view.isConnected || !view.offsetWidth) return;
      Array.prototype.forEach.call(view.querySelectorAll("[data-fs0]"), traLai);
      /* 1. chữ SVG */
      var ds = [];
      Array.prototype.forEach.call(view.querySelectorAll("svg text"), function (t) {
        if (t.closest(".play-ghost, .q-prompt") || t.hasAttribute("data-codinh") || !t.getScreenCTM) return;   /* #215: chữ trong nhãn cỡ cố định (K34B số đo trong túi) – phóng là tràn nhãn */
        var m = t.getScreenCTM(); if (!m) return; var sc = Math.sqrt(m.a * m.a + m.b * m.b), fs = parseFloat(getComputedStyle(t).fontSize) || 0;
        if (!sc || !fs || !(t.textContent || "").trim()) return;
        var r0 = t.getBoundingClientRect(); if (!r0.width) return;
        var eff = fs * sc; ds.push({ t: t, fs: fs, f: eff < MIN - 0.3 ? Math.min(CAP, MIN / eff) : 1, r0: r0 });
      });
      var can = ds.filter(function (d) { return d.f > 1; });
      if (can.length) {
        can.forEach(function (d) { dat(d.t, d.fs * d.f); });
        for (var vong = 0; vong < 5; vong++) {   // chồng nhau (mà trước không chồng) → lùi 15 % về cỡ cũ
          var xau = new Set();
          ds.forEach(function (d) { d.r1 = d.t.getBoundingClientRect(); });
          for (var i = 0; i < ds.length; i++) for (var j = i + 1; j < ds.length; j++) {
            var a = ds[i], b = ds[j]; if (a.f <= 1 && b.f <= 1) continue;
            if (hop(a.r1, b.r1) && !hop(a.r0, b.r0)) { if (a.f > 1) xau.add(a); if (b.f > 1) xau.add(b); }
          }
          if (!xau.size) break;
          xau.forEach(function (d) { d.f = vong === 4 ? 1 : Math.max(1, 1 + (d.f - 1) * 0.6); if (d.f <= 1.02) { d.f = 1; traLai(d.t); } else dat(d.t, d.fs * d.f); });
        }
      }
      /* 2. chữ HTML ngoài khối zoom (không đụng lời đề, bàn phím, nút) */
      var tw = document.createTreeWalker(view, NodeFilter.SHOW_TEXT), n, els = [];
      while ((n = tw.nextNode())) {
        var e = n.parentElement; if (!e || !n.textContent.trim() || els.indexOf(e) >= 0) continue;
        if (e.closest("svg, .q-prompt, .keypad, .key, .play-tools, .play-ghost, .speak-l1")) continue;
        els.push(e);
      }
      var khoiZoom = [], hops = [];
      els.forEach(function (e) {
        if (!e.offsetWidth) return;
        var cs = getComputedStyle(e), z = zoomTren(e), fs = parseFloat(cs.fontSize) || 0; if (!fs || fs * z >= MIN - 0.3 || z < 0.3) return;
        if (cs.position === "fixed" || /em/.test((e.style.left || "") + (e.style.top || "") + (e.style.right || "") + (e.style.bottom || ""))) return;   // nhãn đặt chỗ theo em của chính nó (số nhiệt kế…) – đổi cỡ là lệch chỗ
        var hop = e.closest(".doc-ans, .doc-bottom"), k = null;
        if (z < 0.97) { k = e; while (k && !(k.style && k.style.zoom)) k = k.parentElement; if (hop && k && hop.contains(k) && !mau215) return; }   // khối trả lời do vuaNgang thu → để vuaNgang lo (#215: thẻ Mẫu vẫn nâng; tràn thì trả lại – xem dưới)
        dat(e, Math.min(fs * CAP, MIN / z));
        if (k && khoiZoom.indexOf(k) < 0) khoiZoom.push(k);
        if (hop && hops.indexOf(hop) < 0) hops.push(hop);
      });
      /* chỗ trả lời (.doc-ans / .doc-bottom): nâng chữ mà làm tràn ngang (hoặc khung câu phải cuộn) → trả cỡ cũ, giữ dòng như trước */
      var st = view.parentNode && view.parentNode.parentNode;
      hops.forEach(function (hop) {
        var w = hop.getBoundingClientRect().width + 1, tran = Array.prototype.some.call(hop.children, function (b) { return b.scrollWidth * (b.getBoundingClientRect().width / (b.offsetWidth || 1)) > w || b.getBoundingClientRect().width > w; });
        if (!tran && st && st.clientHeight && st.scrollHeight - st.clientHeight > 4) tran = true;
        if (tran) Array.prototype.forEach.call(hop.querySelectorAll("[data-fs0]"), traLai);
      });
      /* khối đang zoom (K.fit): chữ to hơn so với hình → báo K.fit đo lại (nó chỉ nghe childList) bằng một ghi chú thêm-rồi-bớt */
      khoiZoom.forEach(function (k) { var c = document.createComment("c198"); k.appendChild(c); k.removeChild(c); });
    }
    function later() { if (!raf) raf = requestAnimationFrame(run); }
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { var w = view.offsetWidth, h = view.offsetHeight; if (Math.abs(w - lastW) < 2 && Math.abs(h - lastH) < 2) return; lastW = w; lastH = h; later(); }); ro.observe(view); ctx.off.push(function () { ro.disconnect(); }); }
    if (window.MutationObserver) { var mo = new MutationObserver(function (ms) { for (var k = 0; k < ms.length; k++) { var m = ms[k], nn = [].concat(Array.prototype.slice.call(m.addedNodes), Array.prototype.slice.call(m.removedNodes)); if (nn.length && nn.every(function (x) { return x.nodeType === 8 && x.data === "c198"; })) continue; later(); return; } }); mo.observe(view, { childList: true, subtree: true, characterData: true }); ctx.off.push(function () { mo.disconnect(); }); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    var t1 = setTimeout(later, 400), t2 = setTimeout(later, 1200);   // sau K.fit / vuaNgang / máy tự xếp hình
    ctx.off.push(function () { clearTimeout(t1); clearTimeout(t2); if (raf) cancelAnimationFrame(raf); });
    later();
  }
  /* #180 (RA-HOC-SINH-179 #14, #15, #23): hình tĩnh kèm câu (lịch K36, bảng K22, sơ đồ… – thẻ .l2-fig) nhỏ ở đt → CHẠM HÌNH là mở to
     gần kín màn (hình vẽ lại bằng SVG nên nét, chữ to theo), chạm lần nữa / nút ✕ là đóng. Chỉ hình tĩnh, không đụng cảnh chơi. */
  var hinhXuong = null;
  document.addEventListener("pointerdown", function (e) { var f = e.target && e.target.closest && e.target.closest(".stage .l2-card.l2-fig"); hinhXuong = f ? { f: f, x: e.clientX, y: e.clientY } : null; }, true);
  document.addEventListener("pointerup", function (e) {
    var d = hinhXuong; hinhXuong = null;
    if (!d || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 12 || document.querySelector(".hinh-to")) return;
    var svg = d.f.querySelector("svg"); if (!svg) return;
    var el = UI.el, o = el("div.hinh-to", { role: "dialog", "aria-modal": "true", "aria-label": "Hình phóng to" }), luc = Date.now();
    var c = svg.cloneNode(true); c.removeAttribute("width"); c.removeAttribute("height"); c.removeAttribute("style"); c.setAttribute("class", "hinh-to-svg");
    o.appendChild(el("div.hinh-to-the", c)); o.appendChild(el("button.hinh-to-dong", { type: "button", "aria-label": "Đóng" }, "✕"));
    o.addEventListener("click", function () { if (Date.now() - luc > 350) o.remove(); });   // bỏ cú "click" đi liền sau lần chạm vừa mở
    document.body.appendChild(o);
  }, true);
  window.Play = { register: register, load: load, preload: preload, mount: mount, mountDoc: mountDoc, isL1: isL1, has: function (kind) { return !!KINDS[kind]; }, failed: FAILED, kinds: KINDS, style: style };
})();
