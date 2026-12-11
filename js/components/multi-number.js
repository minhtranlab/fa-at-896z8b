/* Loại câu "multi_number": nhiều ô số có đơn vị (vd ☐ cm ☐ mm). value: {b1:"4", b2:"7"} */
(function () {
  var el = UI.el;
  QTypes.multi_number = {
    render: function (q, host, saved, opts) {
      opts = opts || {};
      var r = QTypes._blankRow(q, saved || {}, opts, QTypes._Digits, true);
      var left = el("div.ans-main", r.row), pad = el("div.ans-pad");
      host.appendChild(left); host.appendChild(pad);
      // ô đầu tiên còn trống được chọn sẵn
      var first = 0; r.d.cells.some(function (c, i) { if (!c.value) { first = i; return true; } return false; });
      r.d.setActive(first);
      // gõ đủ số chữ số của một ô → tự sang ô sau
      var origKey = r.d.key.bind(r.d);
      r.d.key = function (k) {
        origKey(k);
        var c = r.d.cells[r.d.active];
        if (/^[0-9]$/.test(k) && c && c.value.length >= c.width && r.d.active < r.d.cells.length - 1) r.d.setActive(r.d.active + 1);
      };
      var off = QTypes._attachPad(r.d, pad, opts);
      return {
        getValue: function () { var o = {}; r.d.cells.forEach(function (c) { o[c.id] = c.value; }); return o; },
        isComplete: function () { return r.d.cells.every(function (c) { return c.value !== ""; }); },
        destroy: off
      };
    },
    format: function (q, v) {
      return (q.blanks || []).map(function (b) { return [b.before, "[" + ((v && v[b.id]) || "  ") + "]", b.label].filter(Boolean).join(" "); }).join(" ");
    }
  };
})();
