/* Loại câu "order": xếp thẻ theo thứ tự vào các ô 1..n. value: ["i3","i1","i2","i4"]
   #48 (D54, góp ý cô Nhung): CHẠM thẻ ở dưới → thẻ bay vào ô trống kế tiếp (ô đó sáng viền); chạm thẻ trong ô → về chỗ cũ ở dưới. Kéo–thả vẫn được. */
(function () {
  var el = UI.el;
  QTypes.order = {
    render: function (q, host, saved, opts) {
      opts = opts || {};
      var items = q.items || [], n = items.length;
      var root = el("div.pp.pp-order"), row = el("div.order-row"), pool = el("div.pp-poolbox");
      var slots = [], value = {};
      for (var i = 0; i < n; i++) {
        var drop = el("span.drop.order-drop", { "aria-label": "Chỗ đặt thẻ " + (i + 1) });
        var cell = el("div.order-cell", drop, el("span.order-num", String(i + 1)));
        if (i > 0 && !q.khongMuiTen) row.appendChild(el("span.order-arrow", "→"));   // #218 K34B: câu đã nói rõ thứ tự → không mũi tên
        row.appendChild(cell);
        slots.push({ id: "p" + (i + 1), node: drop, capacity: 1 });
        if (Array.isArray(saved) && saved[i]) value["p" + (i + 1)] = [saved[i]];
      }
      var hint = q.orderHint ? el("div.order-hint", el("span", "⬅ " + (q.orderHint.first || "")), el("span", (q.orderHint.last || "") + " ➡")) : null;
      root.appendChild(el("div.order-wrap", row, hint));
      root.appendChild(el("div.pp-poolwrap", el("span.pp-pool-label", opts.readOnly ? "" : "Thẻ:"), pool));
      host.appendChild(root);
      var pp = new QTypes._PickPlace(root, { root: root, items: items, slots: slots, pool: pool, value: value, readOnly: opts.readOnly, onChange: opts.onChange, tapFill: true });
      return {
        getValue: function () { var v = pp.value(); return slots.map(function (s) { return (v[s.id] || [])[0] || ""; }); },
        isComplete: function () { var v = pp.value(); return slots.every(function (s) { return (v[s.id] || []).length > 0; }); },
        destroy: function () {}
      };
    },
    format: function (q, v) {
      var txt = {}; (q.items || []).forEach(function (i) { txt[i.id] = i.text || i.id; });
      return (v || []).map(function (id) { return txt[id] || "…"; }).join(" → ");
    }
  };
})();
