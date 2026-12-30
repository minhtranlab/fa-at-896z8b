/* App Test – lõi các loại câu (🎨 #1).
   Mỗi loại câu: QTypes[type] = { render(question, container, savedValue, opts) → { getValue(), isComplete(), destroy() }, format(question, value) → chữ }
   opts: { readOnly, onChange(value), keyboard (bàn phím thật, mặc định có khi không readOnly) }
   Định dạng value: app/DINH-DANG-TRA-LOI.md */
(function () {
  "use strict";
  var el = UI.el;
  window.QTypes = window.QTypes || {};

  /* ---------- Ô số + bàn phím (number, multi_number, column) ---------- */
  function Digits(opts) {
    this.cells = []; this.active = -1; this.opts = opts || {};
  }
  Digits.prototype.add = function (node, cfg) {
    var self = this, c = { el: node, width: cfg.width || 1, value: cfg.value || "", single: !!cfg.single, id: cfg.id };
    var i = this.cells.push(c) - 1;
    node.classList.add("dcell");
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", this.opts.readOnly ? "-1" : "0");
    if (!this.opts.readOnly) node.addEventListener("click", function () { self.setActive(i); });
    this.paint(c);
    return c;
  };
  Digits.prototype.paint = function (c) {
    c.el.textContent = c.value;
    c.el.classList.toggle("empty", !c.value);
  };
  Digits.prototype.setActive = function (i) {
    if (this.opts.readOnly) return;
    if (this.active >= 0 && this.cells[this.active]) this.cells[this.active].el.classList.remove("active");
    this.active = i;
    if (this.cells[i]) this.cells[i].el.classList.add("active");
  };
  Digits.prototype.key = function (k) {
    if (this.opts.readOnly) return;
    var c = this.cells[this.active];
    if (k === "ArrowLeft" || k === "ArrowRight") {
      var step = (k === "ArrowRight") === !this.opts.rtl ? 1 : -1;
      var j = this.active + step; if (j >= 0 && j < this.cells.length) this.setActive(j);
      return;
    }
    if (!c) { this.setActive(0); c = this.cells[0]; if (!c) return; }
    if (k === "del") {
      if (c.value) { c.value = c.single ? "" : c.value.slice(0, -1); }
      else if (c.single && this.opts.advance && this.active > 0) {
        this.setActive(this.active - 1); var p = this.cells[this.active]; p.value = ""; this.paint(p);
      }
      this.paint(c);
    } else if (/^[0-9]$/.test(k)) {
      if (c.single) {
        c.value = k; this.paint(c);
        if (this.opts.advance && this.active < this.cells.length - 1 && !(this.cells[this.active + 1].el.dataset.group !== c.el.dataset.group)) this.setActive(this.active + 1);
      } else if (c.value.length < c.width) { c.value += k; this.paint(c); }
      else { c.el.classList.remove("bump"); void c.el.offsetWidth; c.el.classList.add("bump"); }
    }
    if (this.opts.onChange) this.opts.onChange();
  };
  QTypes._Digits = Digits;

  /* Gắn bàn phím màn hình + bàn phím thật cho một Digits. Trả hàm gỡ. */
  QTypes._attachPad = function (digits, padHost, opts) {
    if (opts.readOnly) return function () {};
    padHost.appendChild(UI.keypad(function (k) { digits.key(k); }));
    return opts.keyboard === false ? function () {} : UI.bindKeys(function (k) { digits.key(k); });
  };

  /* ---------- Chọn – đặt (kéo thả hoặc chạm–chạm) cho drag_place, order ---------- */
  var REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  /* #215 D122a (Minh): thẻ / chữ kéo vào ô KHÔNG BAO GIỜ tràn ra ngoài ô – mọi khuôn kéo thả (drag_place, order, cảnh l2…).
     Thẻ rộng hơn ô → cho xuống dòng (tối đa 2 dòng) → vẫn rộng thì thu chữ dần (tới 60 %). Thẻ về khay → bỏ cỡ thu. Gọi lại khi ô đổi cỡ. */
  function vuaO(slot) {
    if (!slot || !slot.isConnected) return;
    Array.prototype.forEach.call(slot.querySelectorAll(".chip, .l2-chip"), function (c) {
      if (c.closest(".l2-ls-o")) return;   // ô lập số: chữ số cỡ riêng
      c.classList.remove("vua-o"); c.style.fontSize = "";
      var sw = slot.clientWidth, sh = slot.clientHeight; if (!sw) return;
      /* #218 (K34B "cỡ chữ không đều"): đo bằng cỡ BỐ CỤC (offsetWidth), không dùng getBoundingClientRect – thẻ vừa đặt còn đang bay (transform) bị đo là tràn → thu nhỏ oan */
      function tran() { var cs = getComputedStyle(slot), wO = slot.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0); return c.offsetWidth > wO + 1 || c.scrollWidth > c.clientWidth + 1; }
      if (!tran()) return;
      c.classList.add("vua-o");
      var fs = parseFloat(getComputedStyle(c).fontSize) || 16, f = 1;
      while (tran() && f > 0.6) { f -= 0.06; c.style.fontSize = (fs * f).toFixed(2) + "px"; }
      void sh;
    });
  }
  function vuaKhay(pool) { if (pool) Array.prototype.forEach.call(pool.querySelectorAll(".chip.vua-o, .l2-chip.vua-o"), function (c) { c.classList.remove("vua-o"); c.style.fontSize = ""; }); }
  window.VuaO215 = { o: vuaO, khay: vuaKhay };
  function PickPlace(root, cfg) {
    // cfg: { items:[{id,text,svg}], slots:[{id, node(drop zone), capacity}], pool(node), value:{slotId:[ids]}, readOnly, onChange,
    //        tapFill (#48, D54 – chỉ "order"): CHẠM thẻ ở dưới → bay vào ô trống KẾ TIẾP; chạm thẻ trong ô → về chỗ cũ ở dưới (thẻ khác không dồn);
    //                 ô trống kế tiếp có lớp .next (viền sáng nhẹ). Kéo–thả giữ như cũ. }
    var self = this;
    this.cfg = cfg; this.sel = null; this.chips = {}; this.where = {};
    this.rank = {}; cfg.items.forEach(function (it, i) { self.rank[it.id] = i; });
    cfg.items.forEach(function (it) {
      var chip = el("button.chip", { type: "button", "data-id": it.id, "aria-label": it.text || it.id });
      if (it.svg) chip.appendChild(UI.svg(it.svg, "chip-pic"));
      if (it.text && !(it.trong && it.svg)) chip.appendChild(el("span.chip-text", it.text));   // #215 K34B: số đo nằm TRONG hình túi / bình → thẻ chỉ là hình (aria-label giữ số đo)
      self.chips[it.id] = chip; self.where[it.id] = null;
      if (!cfg.readOnly) self.bindChip(chip, it.id);
      cfg.pool.appendChild(chip);
    });
    this.slotMap = {};
    cfg.slots.forEach(function (s) {
      self.slotMap[s.id] = s;
      s.node.classList.add("pp-drop"); s.node.dataset.slot = s.id;
      if (!cfg.readOnly) s.node.addEventListener("click", function (e) {
        if (e.target.closest(".chip")) return;
        var vu = self.vuaDat();   /* #180: vừa chạm thẻ (thẻ tự bay vào ô kế tiếp) rồi chạm ô trống khác → thẻ chuyển sang ô đó */
        if (vu && self.where[vu] && self.inSlot(s.id).length < self.cap(s.id)) { self.vua = null; self.fly(vu, function () { self.move(vu, s.id); }); self.refresh(); if (self.cfg.onChange) self.cfg.onChange(); return; }
        if (self.sel) self.place(self.sel, s.id);
      });
    });
    cfg.pool.classList.add("pp-pool");
    if (!cfg.readOnly) cfg.pool.addEventListener("click", function (e) {
      if (e.target.closest(".chip")) return;
      if (self.sel && self.where[self.sel]) self.place(self.sel, null);
    });
    var v = cfg.value || {};
    Object.keys(v).forEach(function (sid) { (v[sid] || []).forEach(function (id) { if (self.chips[id] && self.slotMap[sid]) self.move(id, sid); }); });
    this.refresh();
  }
  PickPlace.prototype.cap = function (sid) { return this.slotMap[sid].capacity || 1; };
  PickPlace.prototype.inSlot = function (sid) { var w = this.where; return Object.keys(w).filter(function (id) { return w[id] === sid; }); };
  PickPlace.prototype.move = function (id, sid) {
    this.where[id] = sid;
    if (!sid && this.cfg.tapFill) {   // về đúng chỗ cũ ở dưới (theo thứ tự thẻ ban đầu), không xếp cuối hàng
      var self = this, r = this.rank[id], after = null;
      Array.prototype.some.call(this.cfg.pool.querySelectorAll(".chip"), function (c) { if (self.rank[c.dataset.id] > r) { after = c; return true; } return false; });
      this.cfg.pool.insertBefore(this.chips[id], after);
      return;
    }
    (sid ? this.slotMap[sid].node : this.cfg.pool).appendChild(this.chips[id]);
    if (sid) vuaO(this.slotMap[sid].node); else vuaKhay(this.cfg.pool);   // #215 D122a
  };
  /* ô trống kế tiếp (theo thứ tự ô 1 → n) */
  PickPlace.prototype.nextEmpty = function () {
    var self = this, s = this.cfg.slots.filter(function (s) { return self.inSlot(s.id).length < self.cap(s.id); })[0];
    return s ? s.id : null;
  };
  /* bay ngắn (≤ 220 ms, kiểu FLIP): đo chỗ cũ → đổi DOM → trượt từ chỗ cũ về chỗ mới. Máy bật giảm chuyển động → không bay. */
  PickPlace.prototype.fly = function (id, fn) {
    var c = this.chips[id], ok = !REDUCED && c && typeof c.animate === "function", b = ok && c.getBoundingClientRect();
    fn();
    if (!ok) return;
    var a = c.getBoundingClientRect(), dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    try { c.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "translate(0,0)" }], { duration: 220, easing: "cubic-bezier(.2,.8,.3,1)" }); } catch (e) {}
  };
  PickPlace.prototype.select = function (id, ev) {
    if (this.sel && this.chips[this.sel]) this.chips[this.sel].classList.remove("picked");
    this.uncarry();
    this.sel = id;
    if (id) this.chips[id].classList.add("picked");
    this.cfg.root && this.cfg.root.classList.toggle("has-pick", !!id);
    if (id && ev && this.cfg.carry && !this.cfg.tapFill) this.carryStart(id, ev);
  };
  /* #156 luật 22 (CHỈ TTH + lớp 1): bấm thẻ → bản sao thẻ NỔI lên có bóng, DÍNH theo con trỏ (chuột) / nổi tại chỗ (cảm ứng);
     bấm ô (vùng thả rộng – luật 28) = đặt · bấm lại thẻ / ra ngoài vùng thả / Esc = bỏ, thẻ về chỗ cũ. Kéo kiểu cũ vẫn chạy. */
  /* #203 (Minh 29/12 K17 "khi kéo, số không đi theo tay, bị mờ, xấu"): bản sao thẻ gắn vào <body> nên mất cỡ chữ / màu của khung câu (chữ bé tí, mờ).
     Chép đúng kiểu đang thấy của thẻ gốc sang bản sao → thẻ kéo trông y như thẻ thật, rõ nét, đi theo tay. */
  function ghost203(src, g) {
    try { var cs = getComputedStyle(src);
      ["fontSize", "fontWeight", "fontFamily", "lineHeight", "letterSpacing", "color", "backgroundColor", "backgroundImage", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
       "borderTopStyle", "borderRightStyle", "borderBottomStyle", "borderLeftStyle", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor",
       "borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
       "display", "alignItems", "justifyContent", "textAlign", "boxSizing", "minWidth", "minHeight"].forEach(function (k) { g.style[k] = cs[k]; });
      g.style.opacity = "1"; g.style.filter = "none"; g.style.boxShadow = "0 12px 24px rgba(54,29,70,.3), 0 3px 8px rgba(54,29,70,.2)"; g.style.transition = "none";
    } catch (e) {}
  }
  QTypes._ghost203 = ghost203;
  PickPlace.prototype.carryStart = function (id, ev) {
    var self = this, chip = this.chips[id], r = chip.getBoundingClientRect(), mouse = !ev.pointerType || ev.pointerType === "mouse" || ev.pointerType === "pen";
    var g = chip.cloneNode(true); g.classList.remove("picked"); g.classList.add("ghost", "carry"); g.removeAttribute("id"); ghost203(chip, g);
    g.style.width = r.width + "px"; g.style.height = r.height + "px";
    var ox = ev.clientX != null && mouse ? ev.clientX - r.left : r.width / 2, oy = ev.clientY != null && mouse ? ev.clientY - r.top : r.height / 2;
    function at(x, y) { g.style.transform = "translate(" + (x - ox) + "px," + (y - oy) + "px) rotate(-3deg) scale(1.06)"; }
    at(r.left + ox, r.top + oy - (mouse ? 0 : 8));
    document.body.appendChild(g); chip.classList.add("lifted");
    var c = this.carry = { id: id, g: g, off: [] };
    function on(t, n, f, o) { t.addEventListener(n, f, o); c.off.push(function () { t.removeEventListener(n, f, o); }); }
    if (mouse) on(window, "pointermove", function (e) { if (e.pointerType === "mouse" || e.pointerType === "pen") at(e.clientX, e.clientY); }, true);
    on(window, "keydown", function (e) { if (e.key === "Escape" || e.key === "Esc") self.select(null); }, true);
    on(window, "scroll", function () { self.select(null); }, true);
    on(document, "pointerdown", function (e) {
      if (!self.carry || e.button > 0) return;
      var t = e.target, ch = t.closest && t.closest(".chip");
      if (ch === chip) { e.preventDefault(); e.stopPropagation(); self.select(null); return; }   // bấm lại thẻ đang dính = bỏ
      if (ch && self.cfg.root.contains(ch)) return;                                         // thẻ khác: tap() của thẻ đó lo (đổi chỗ / nhấc thẻ khác)
      var z = self.dropAt(e.clientX, e.clientY, null);
      if (z && z.dataset.slot) { e.preventDefault(); e.stopPropagation(); self.place(id, z.dataset.slot); }
      else if (z && z.classList.contains("pp-pool")) { e.preventDefault(); e.stopPropagation(); if (self.where[id]) self.place(id, null); else self.select(null); }
      else self.select(null);                                                               // ngoài vùng thả: bỏ, thẻ ở nguyên chỗ cũ
    }, true);
  };
  PickPlace.prototype.uncarry = function () {
    var c = this.carry; if (!c) return; this.carry = null;
    c.off.forEach(function (f) { f(); }); c.g.remove();
    if (this.chips[c.id]) this.chips[c.id].classList.remove("lifted");
  };
  /* #156 luật 28 – vùng thả RỘNG (mọi lớp): trúng thẳng ô → ô đó; không thì ô GIAO NHIỀU NHẤT với thẻ đang kéo (rect);
     không giao thì ô gần nhất trong 40 px quanh điểm thả. */
  PickPlace.prototype.dropAt = function (x, y, rect) {
    var root = this.cfg.root, n = document.elementFromPoint(x, y), d = n && n.closest ? n.closest(".pp-drop, .pp-pool") : null;
    if (d && root.contains(d)) return d;
    var best = null, bv = 0, zs = root.querySelectorAll(".pp-drop");
    Array.prototype.forEach.call(zs, function (z) {
      var b = z.getBoundingClientRect(); if (!b.width) return;
      var v = 0;
      if (rect) { var w = Math.min(b.right, rect.right) - Math.max(b.left, rect.left), h = Math.min(b.bottom, rect.bottom) - Math.max(b.top, rect.top); if (w > 0 && h > 0) v = 1e6 + w * h; }
      if (!v) { var dx = Math.max(b.left - x, 0, x - b.right), dy = Math.max(b.top - y, 0, y - b.bottom), dd = Math.hypot(dx, dy); if (dd <= 40) v = 40 - dd + 1; }
      if (v > bv) { bv = v; best = z; }
    });
    if (best) return best;
    var p = this.cfg.pool, pb = p && p.getBoundingClientRect();
    return pb && x >= pb.left && x <= pb.right && y >= pb.top && y <= pb.bottom ? p : null;
  };
  PickPlace.prototype.place = function (id, sid) {
    var from = this.where[id];
    if (sid && from !== sid) {
      var occ = this.inSlot(sid);
      if (occ.length >= this.cap(sid)) {
        if (this.cap(sid) === 1) this.move(occ[0], from); // đổi chỗ
        else { var n = this.slotMap[sid].node; n.classList.remove("shake"); void n.offsetWidth; n.classList.add("shake"); this.select(null); return; }
      }
    }
    this.move(id, sid);
    this.select(null);
    this.refresh();
    if (this.cfg.onChange) this.cfg.onChange();
  };
  PickPlace.prototype.refresh = function () {
    var self = this;
    if (!this._ro215 && window.ResizeObserver) {   /* #215 D122a: ô đổi cỡ (xoay máy, khung co) → đo lại thẻ trong ô */
      var hen = 0, ro = this._ro215 = new ResizeObserver(function () { if (hen) return; hen = requestAnimationFrame(function () { hen = 0; Object.keys(self.slotMap).forEach(function (sid) { if (self.inSlot(sid).length) vuaO(self.slotMap[sid].node); }); }); });   // đo ở khung hình sau – tránh vòng lặp ResizeObserver
      Object.keys(this.slotMap).forEach(function (sid) { ro.observe(self.slotMap[sid].node); });
    }
    var nx = this.cfg.tapFill && !this.cfg.readOnly ? this.nextEmpty() : null;
    Object.keys(this.slotMap).forEach(function (sid) {
      self.slotMap[sid].node.classList.toggle("filled", self.inSlot(sid).length > 0);
      self.slotMap[sid].node.classList.toggle("next", sid === nx);   // ô thẻ sẽ vào khi chạm
    });
    this.cfg.pool.classList.toggle("empty", Object.keys(this.where).every(function (id) { return self.where[id]; }));
  };
  PickPlace.prototype.value = function () {
    var self = this, out = {};
    Object.keys(this.slotMap).forEach(function (sid) {
      // giữ thứ tự hiển thị trong ô
      out[sid] = Array.prototype.map.call(self.slotMap[sid].node.querySelectorAll(".chip"), function (c) { return c.dataset.id; });
    });
    return out;
  };
  PickPlace.prototype.bindChip = function (chip, id) {
    var self = this, st = null;
    /* #48: iPhone Safari / trình duyệt trong Zalo (WebKit) – chạm thẻ rồi kéo hay bị hiểu thành CUỘN TRANG → pointercancel giữa chừng, thẻ "nhảy".
       Chặn cuộn ngay từ touchstart trên thẻ (như K.drag của play.js); touch-action:none (css) vẫn giữ. Thẻ là <button> → bàn phím vẫn bấm được. */
    chip.addEventListener("touchstart", function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    chip.addEventListener("touchmove", function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    chip.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      st = { x: e.clientX, y: e.clientY, drag: false, ghost: null, pid: e.pointerId };
      try { chip.setPointerCapture(e.pointerId); } catch (x) {}
    });
    chip.addEventListener("pointermove", function (e) {
      if (!st || e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.drag && dx * dx + dy * dy > 64) {
        st.drag = true; self.select(id);
        var r = chip.getBoundingClientRect();
        st.ox = st.x - r.left; st.oy = st.y - r.top;
        st.ghost = chip.cloneNode(true); st.ghost.classList.remove("picked"); st.ghost.classList.add("ghost"); ghost203(chip, st.ghost);
        st.ghost.style.width = r.width + "px"; st.ghost.style.height = r.height + "px";
        document.body.appendChild(st.ghost); chip.classList.add("lifted");
      }
      if (st.drag) {
        st.ghost.style.transform = "translate(" + (e.clientX - st.ox) + "px," + (e.clientY - st.oy) + "px) rotate(-3deg) scale(1.06)";
        var over = dropAt(e.clientX, e.clientY, st.ghost.getBoundingClientRect());
        document.querySelectorAll(".pp-drop.over,.pp-pool.over").forEach(function (n) { if (n !== over) n.classList.remove("over"); });
        if (over) over.classList.add("over");
      }
      e.preventDefault();
    });
    function end(e, cancel) {
      if (!st || e.pointerId !== st.pid) return;
      var s = st; st = null;
      document.querySelectorAll(".over").forEach(function (n) { n.classList.remove("over"); });
      if (s.drag) {
        var gr = s.ghost.getBoundingClientRect(); s.ghost.remove(); chip.classList.remove("lifted");
        var target = cancel ? null : dropAt(e.clientX, e.clientY, gr);
        if (target && target.dataset.slot) self.place(id, target.dataset.slot);
        else if (target && target.classList.contains("pp-pool")) self.place(id, null);
        else if (!cancel && self.where[id]) self.place(id, null);   /* #203 luật L3 (Minh 29/12 "mọi dạng kéo vào ô đều phải kéo ra lại được"): kéo thẻ trong ô ra chỗ trống bất kỳ → thẻ về khay */
        else self.select(null);
      } else if (!cancel) self.tap(id, e);
    }
    chip.addEventListener("pointerup", function (e) { end(e, false); });
    /* bị huỷ (máy giành cử chỉ / mất bắt pointer): thẻ đứng yên chỗ cũ, bỏ bóng, không đặt, không coi là chạm */
    chip.addEventListener("pointercancel", function (e) { end(e, true); });
    chip.addEventListener("lostpointercapture", function (e) { if (st && e.pointerId === st.pid) end(e, true); });
    chip.addEventListener("click", function (e) { if (e.detail === 0) self.tap(id); }); // bàn phím (Enter/Space)
    function dropAt(x, y, rect) { return self.dropAt(x, y, rect); }
  };
  /* #180 (RA-HOC-SINH-179 #3): bé hay "chạm thẻ rồi chạm ô muốn đặt". Chạm thẻ → thẻ bay vào ô kế tiếp (như cũ) và được nhớ 3 giây là "vừa đặt":
     chạm tiếp đúng ô đó → GIỮ (không gỡ) · chạm ô khác (trống hoặc có thẻ) → thẻ vừa đặt sang ô đó (thẻ ở ô kia đổi chỗ). Quá 3 giây / thao tác khác → như cũ. */
  PickPlace.VUA_MS = 3000;
  PickPlace.prototype.vuaDat = function () { var v = this.vua; return v && Date.now() - v.t < PickPlace.VUA_MS ? v.id : null; };
  PickPlace.prototype.tap = function (id, ev) {
    var w = this.where[id], self = this;
    if (this.cfg.tapFill) {   // #48 (D54): chạm là đi – không chọn, không chạm–chạm
      this.select(null);
      var vu = this.vuaDat(); this.vua = null;
      if (w && vu === id) return;   // #180: chạm lại đúng ô thẻ vừa bay vào → giữ
      if (w && vu && this.where[vu] && vu !== id) {   // #180: chạm ô có thẻ khác → thẻ vừa đặt vào ô này, thẻ kia sang ô cũ của nó
        var a = this.where[vu]; this.fly(vu, function () { self.move(id, a); self.move(vu, w); });
        this.refresh(); if (this.cfg.onChange) this.cfg.onChange(); return;
      }
      var to = w ? null : this.nextEmpty();
      if (!w && !to) return;
      if (!w) this.vua = { id: id, t: Date.now() };
      this.fly(id, function () { self.move(id, to); });
      this.refresh();
      if (this.cfg.onChange) this.cfg.onChange();
      return;
    }
    if (this.sel && this.sel !== id) {
      if (w) { this.place(this.sel, w); return; }          // chạm thẻ trong ô → đặt thẻ đang cầm vào ô đó
    }
    this.select(this.sel === id ? null : id, ev);
  };
  QTypes._PickPlace = PickPlace;
  /* #156 luật 22: câu tiền tiểu học / lớp 1 → bấm để nhấc (lớp 2 trở lên giữ kéo thả thường) */
  QTypes._isL1 = function (q) {
    if (!q) return false;
    if (q.bamNhac != null) return !!q.bamNhac;
    return /^(L1|FATTH|FA-TTH|DK1|DKT)/i.test(String(q.id || "")) || !!q.audio;
  };

  /* ---------- tiện ích ---------- */
  QTypes._letter = function (i) { return "ABCDEFGH"[i] || String(i + 1); };
  QTypes.get = function (type) { return QTypes[type]; };
  /* Vẽ một câu đầy đủ (đề + hình + phần trả lời) – dùng cho màn con, màn cô chiếu lại, trình chiếu. */
  QTypes.mount = function (q, host, saved, opts) {
    opts = opts || {};
    var T = QTypes[q.type];
    UI.clear(host);
    var view = el("div.qview.qtype-" + q.type + (q.figure ? ".has-fig" : "") + (opts.readOnly ? ".readonly" : ""));
    host.appendChild(view); host = view;
    var head = el("div.q-prompt", el("p.q-text", q.prompt || ""));
    var work = el("div.q-work");
    if (q.figure && q.figure.svg) work.appendChild(UI.svg(q.figure.svg, "q-fig"));
    var ans = el("div.q-answer");
    work.appendChild(ans);
    host.appendChild(head); host.appendChild(work);
    if (!T) { ans.appendChild(el("p.q-missing", "Loại câu chưa hỗ trợ: " + q.type)); return { getValue: function () { return null; }, isComplete: function () { return false; }, destroy: function () {} }; }
    return T.render(q, ans, saved, opts);
  };
  QTypes.format = function (q, value) {
    if (value == null) return "—";
    var T = QTypes[q.type];
    try { return T ? T.format(q, value) : JSON.stringify(value); } catch (e) { return JSON.stringify(value); }
  };
})();
