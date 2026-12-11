/* Loại câu "choice": trắc nghiệm, chạm 1 thẻ (chữ, có thể kèm hình). value: "b" */
(function () {
  var el = UI.el;
  function cards(q, host, saved, opts, kind) {
    var multiple = kind === "tap" && q.multiple;
    var sel = multiple ? (Array.isArray(saved) ? saved.slice() : []) : (saved || null);
    var grid = el("div.cards.cards-" + kind + ".n" + (q.choices || []).length);
    var btns = {};
    (q.choices || []).forEach(function (c, i) {
      var b = el("button.card-opt", { type: "button", "data-id": c.id, "aria-pressed": "false", disabled: !!opts.readOnly });
      if (kind === "choice" && !c.svg) b.appendChild(el("span.opt-letter", QTypes._letter(i)));
      if (c.svg) b.appendChild(UI.svg(c.svg, "opt-pic"));
      if (c.text) b.appendChild(el("span.opt-text", c.text));
      if (!opts.readOnly) b.addEventListener("click", function () {
        if (multiple) { var k = sel.indexOf(c.id); if (k >= 0) sel.splice(k, 1); else sel.push(c.id); }
        else sel = c.id;
        paint(); if (opts.onChange) opts.onChange();
      });
      btns[c.id] = b; grid.appendChild(b);
    });
    function paint() {
      Object.keys(btns).forEach(function (id) {
        var on = multiple ? sel.indexOf(id) >= 0 : sel === id;
        btns[id].classList.toggle("on", on); btns[id].setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    paint();
    host.appendChild(grid);
    return {
      getValue: function () { return multiple ? sel.slice().sort() : sel; },
      isComplete: function () { return multiple ? sel.length > 0 : !!sel; },
      destroy: function () {}
    };
  }
  QTypes._cards = cards;
  QTypes.choice = {
    render: function (q, host, saved, opts) { return cards(q, host, saved, opts || {}, "choice"); },
    format: function (q, v) {
      var i = -1; (q.choices || []).forEach(function (c, k) { if (c.id === v) i = k; });
      if (i < 0) return "—";
      var c = q.choices[i]; return QTypes._letter(i) + (c.text && c.text !== QTypes._letter(i) ? ". " + c.text : "");
    }
  };
})();
