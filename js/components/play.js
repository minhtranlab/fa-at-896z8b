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
      drag(node, {start(p0), move(p, p0), drop(p, p0), tap(p)}) · top(node) · select(id, node) / sel · onPlace(fn(id, p))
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
  function load(kind) {
    if (KINDS[kind]) return Promise.resolve(KINDS[kind]);
    if (!/^[a-z0-9_]+$/.test(kind)) return Promise.reject(new Error("kind lạ"));
    if (!LOADING[kind]) LOADING[kind] = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = BASE + kind + ".js" + VQ; s.async = true;
      s.onload = function () { if (KINDS[kind]) res(KINDS[kind]); else rej(new Error("file không đăng ký kind " + kind)); };
      s.onerror = function () { delete LOADING[kind]; rej(new Error("không nạp được " + kind)); };
      document.head.appendChild(s);
    });
    return LOADING[kind];
  }
  /* nạp sẵn mọi kind của đề (lúc vào phòng) để câu game hiện ngay, không chờ */
  function preload(test) {
    ((test && test.questions) || []).forEach(function (q) { if (q && q.play && q.play.kind) load(q.play.kind).catch(function () { FAILED[q.play.kind] = true; }); });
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
            if (moved) { if (h.drop) h.drop(p, p0); } else if (h.tap) h.tap(p);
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
      answerHost: null
    };
    function loop(t) {
      raf = 0; if (!alive) return;
      var dt = last ? Math.min(64, t - last) : 16; last = t;
      if (!svg.isConnected) { raf = requestAnimationFrame(loop); return; }
      frames.forEach(function (f) { try { f(dt); } catch (e) { if (window.console) console.warn(e); } });
      raf = requestAnimationFrame(loop);
    }
    on(svg, "pointerdown", function (e) {
      if (sel == null || !placeFn || (e.target.closest && e.target.closest(".pl-drag"))) return;
      var id = sel; K.select(null); placeFn(id, K.pt(e));
    });
    off.push(function () { alive = false; if (raf) cancelAnimationFrame(raf); raf = 0; frames = []; });
    return K;
  }

  /* ---------- Play.mount (gọi từ Canh.mount) ---------- */
  function mount(q, host, saved, opts, kit) {
    opts = opts || {};
    var kind = q.play.kind;
    if (FAILED[kind] || opts.noPlay) return null;   // kind đã biết là chưa có → Canh.mount vẽ bản cũ
    var ctx = { q: q, saved: saved, opts: opts, off: [], changed: function () { if (opts.onChange) opts.onChange(); } };
    function cleanup() { ctx.off.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); }
    var el = UI.el, n = parseInt(String(q.id).slice(-2), 10) || 0;
    var view = el("div.qview.c20.c20-play.qtype-" + q.type + ".c20-q" + n + ".play-" + kind.replace(/_/g, "-"));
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
      var redo = el("button.c20-tool.play-redo", { type: "button", "aria-label": "Làm lại" }); redo.innerHTML = REDO;
      redo.addEventListener("click", function () { K.select(null); if (api && api.reset) api.reset(); });
      tools.appendChild(redo);
      B.box.appendChild(tools);   // trong khung cảnh, góc trên trái (css/play.css .play-tools)
      K.tool = function (markup, label, onClick) {
        var b = el("button.c20-tool.play-tool", { type: "button", "aria-label": label, "aria-pressed": "false" }); b.innerHTML = markup;
        b.addEventListener("click", function () { onClick(b); });
        tools.appendChild(b); return b;
      };
      kit.fitInto(ctx, hold, B);
      api = def.build(K) || {};
      if (api.destroy) ctx.off.push(function () { try { api.destroy(); } catch (e) {} });
      if (api.reset) api.reset();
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

  window.Play = { register: register, load: load, preload: preload, mount: mount, has: function (kind) { return !!KINDS[kind]; }, failed: FAILED, kinds: KINDS, style: style };
})();
