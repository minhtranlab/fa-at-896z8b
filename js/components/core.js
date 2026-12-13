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
      if (it.text) chip.appendChild(el("span.chip-text", it.text));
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
  PickPlace.prototype.select = function (id) {
    if (this.sel && this.chips[this.sel]) this.chips[this.sel].classList.remove("picked");
    this.sel = id;
    if (id) this.chips[id].classList.add("picked");
    this.cfg.root && this.cfg.root.classList.toggle("has-pick", !!id);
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
        st.ghost = chip.cloneNode(true); st.ghost.classList.add("ghost");
        st.ghost.style.width = r.width + "px"; st.ghost.style.height = r.height + "px";
        document.body.appendChild(st.ghost); chip.classList.add("lifted");
      }
      if (st.drag) {
        st.ghost.style.transform = "translate(" + (e.clientX - st.ox) + "px," + (e.clientY - st.oy) + "px) rotate(-3deg)";
        var over = dropAt(e.clientX, e.clientY);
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
        s.ghost.remove(); chip.classList.remove("lifted");
        var target = cancel ? null : dropAt(e.clientX, e.clientY);
        if (target && target.dataset.slot) self.place(id, target.dataset.slot);
        else if (target && target.classList.contains("pp-pool")) self.place(id, null);
        else self.select(null);
      } else if (!cancel) self.tap(id);
    }
    chip.addEventListener("pointerup", function (e) { end(e, false); });
    /* bị huỷ (máy giành cử chỉ / mất bắt pointer): thẻ đứng yên chỗ cũ, bỏ bóng, không đặt, không coi là chạm */
    chip.addEventListener("pointercancel", function (e) { end(e, true); });
    chip.addEventListener("lostpointercapture", function (e) { if (st && e.pointerId === st.pid) end(e, true); });
    chip.addEventListener("click", function (e) { if (e.detail === 0) self.tap(id); }); // bàn phím (Enter/Space)
    function dropAt(x, y) {
      var n = document.elementFromPoint(x, y);
      if (!n) return null;
      var d = n.closest(".pp-drop, .pp-pool");
      return d && self.cfg.root.contains(d) ? d : null;
    }
  };
  PickPlace.prototype.tap = function (id) {
    var w = this.where[id], self = this;
    if (this.cfg.tapFill) {   // #48 (D54): chạm là đi – không chọn, không chạm–chạm
      this.select(null);
      var to = w ? null : this.nextEmpty();
      if (!w && !to) return;
      this.fly(id, function () { self.move(id, to); });
      this.refresh();
      if (this.cfg.onChange) this.cfg.onChange();
      return;
    }
    if (this.sel && this.sel !== id) {
      if (w) { this.place(this.sel, w); return; }          // chạm thẻ trong ô → đặt thẻ đang cầm vào ô đó
    }
    this.select(this.sel === id ? null : id);
  };
  QTypes._PickPlace = PickPlace;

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
