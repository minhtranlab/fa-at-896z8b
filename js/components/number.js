/* Loại câu "number": 1 ô gõ số (có chữ trước/sau ô). value: "42" */
(function () {
  var el = UI.el;
  function blankRow(q, saved, opts, Digits, multi) {
    var row = el("div.blank-row");
    var d = new Digits({ readOnly: opts.readOnly, onChange: function () { if (opts.onChange) opts.onChange(); } });
    var blanks = q.blanks && q.blanks.length ? q.blanks : [{ id: "b1", width: 4 }];
    if (!multi) blanks = [blanks[0]];
    blanks.forEach(function (b) {
      var grp = el("span.blank");
      if (b.before) grp.appendChild(el("span.blank-txt", b.before));
      var box = el("span.blank-box", { "aria-label": "Ô điền số" + (b.label ? " " + b.label : "") });
      box.style.minWidth = (Math.max(2, b.width || 3) * 0.75 + 0.9) + "em";
      grp.appendChild(box);
      if (b.label) grp.appendChild(el("span.blank-txt", b.label));
      row.appendChild(grp);
      var v = multi ? (saved && saved[b.id]) : saved;
      d.add(box, { id: b.id, width: b.width || 4, value: v == null ? "" : String(v) });
    });
    return { row: row, d: d, blanks: blanks };
  }
  QTypes._blankRow = blankRow;

  QTypes.number = {
    render: function (q, host, saved, opts) {
      opts = opts || {};
      var r = blankRow(q, saved, opts, QTypes._Digits, false);
      var left = el("div.ans-main", r.row), pad = el("div.ans-pad");
      host.appendChild(left); host.appendChild(pad);
      r.d.setActive(0);
      var off = QTypes._attachPad(r.d, pad, opts);
      return {
        getValue: function () { return r.d.cells[0].value; },
        isComplete: function () { return r.d.cells[0].value !== ""; },
        destroy: off
      };
    },
    format: function (q, v) {
      var b = (q.blanks && q.blanks[0]) || {};
      return [b.before, "[" + (v === "" ? "  " : v) + "]", b.label].filter(Boolean).join(" ");
    }
  };
})();
