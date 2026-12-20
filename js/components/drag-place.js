/* Loại câu "drag_place": kéo thẻ vào ô (hoặc chạm thẻ rồi chạm ô). value: {s1:["i2"], s2:["i1"]} */
(function () {
  var el = UI.el;
  QTypes.drag_place = {
    render: function (q, host, saved, opts) {
      opts = opts || {};
      var root = el("div.pp.pp-place");
      var slotsBox = el("div.pp-slots.n" + (q.slots || []).length + (q.figure ? ".with-fig" : "")), pool = el("div.pp-poolbox");
      var slots = (q.slots || []).map(function (s) {
        var drop = el("span.drop", { "aria-label": "Chỗ đặt thẻ" });
        // "…" trong câu → ô thả nằm ngay chỗ đó (vd "Điểm O là … của hình tròn.")
        var parts = String(s.label || "").split(/…|\.\.\./);
        var line = parts.length > 1
          ? [el("span.slot-label", parts[0].trim()), drop, el("span.slot-label", parts.slice(1).join("…").trim())]
          : [s.label ? el("span.slot-label", s.label) : null, drop, s.after ? el("span.slot-label", s.after) : null];
        var card = el("div.slot-card", s.svg ? UI.svg(s.svg, "slot-pic") : null, el("div.slot-line", line));
        slotsBox.appendChild(card);
        return { id: s.id, node: drop, capacity: s.capacity || 1 };
      });
      root.appendChild(slotsBox);
      root.appendChild(el("div.pp-poolwrap", el("span.pp-pool-label", opts.readOnly ? "" : "Thẻ:"), pool));
      host.appendChild(root);
      var pp = new QTypes._PickPlace(root, { root: root, items: q.items || [], slots: slots, pool: pool, value: saved, readOnly: opts.readOnly, onChange: opts.onChange, carry: QTypes._isL1(q) });
      return {
        getValue: function () { return pp.value(); },
        isComplete: function () {   // đủ khi mọi chỗ đã có thẻ, HOẶC mọi thẻ đã được đặt (đề bản 2: 1 thẻ – 3 chỗ)
          var v = pp.value(), ks = Object.keys(v), placed = 0, full = 0;
          ks.forEach(function (k) { placed += v[k].length; if (v[k].length) full++; });
          return full === ks.length || (placed > 0 && placed >= (q.items || []).length);
        },
        destroy: function () {}
      };
    },
    format: function (q, v) {
      var txt = {}; (q.items || []).forEach(function (i) { txt[i.id] = i.text || i.id; });
      return (q.slots || []).map(function (s) { return (s.label || s.id) + " " + (((v || {})[s.id] || []).map(function (id) { return txt[id]; }).join(", ") || "…"); }).join(" · ");
    }
  };
})();
