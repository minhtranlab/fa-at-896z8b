/* Loại câu "column" (đặt tính): con điền từng chữ số kết quả.
   + − ×: điền từ phải sang trái, có hàng nhớ nhỏ (không bắt buộc, không chấm).
   :     : điền thương từ trái sang phải; column.remainder:true thì có ô "dư".
   value: {digits:"148", carry:" 2 "} hoặc {digits:"18", rest:"3"} */
(function () {
  var el = UI.el;
  function joinCells(cells) { // cells theo thứ tự trái → phải
    var s = cells.map(function (c) { return c.value || " "; }).join("");
    return s.replace(/^ +| +$/g, "").replace(/ /g, "?");
  }
  QTypes.column = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; saved = saved || {};
      var col = q.column || {}, a = String(col.a || ""), b = String(col.b || ""), op = col.op || "+";
      var signTxt = op === "-" ? "−" : op === "*" ? "×" : op;
      var main = el("div.ans-main"), pad = el("div.ans-pad");
      host.appendChild(main); host.appendChild(pad);
      var change = function () { if (opts.onChange) opts.onChange(); };
      var d, res = [], carry = [], rest = null;

      if (op === ":") {
        d = new QTypes._Digits({ readOnly: opts.readOnly, onChange: change, advance: true });
        var nq = Math.max(1, a.length);
        var qrow = el("div.div-q");
        for (var i = 0; i < nq; i++) { var c = el("span.dcell.res", { "data-group": "q" }); qrow.appendChild(c); res.push(d.add(c, { single: true, value: (saved.digits || "")[i] || "" })); }
        var layout = el("div.div-layout",
          el("div.div-a", a.split("").map(function (x) { return el("span.dg", x); })),
          el("div.div-right", el("div.div-b", b.split("").map(function (x) { return el("span.dg", x); })), qrow));
        main.appendChild(layout);
        if (col.remainder) {
          var rbox = el("span.dcell.res.rest", { "data-group": "r" });
          main.appendChild(el("div.div-rest", el("span.blank-txt", "Số dư:"), rbox));
          rest = d.add(rbox, { single: true, value: saved.rest || "" });
        }
        var firstEmpty = 0; res.some(function (c, i) { if (!c.value) { firstEmpty = i; return true; } return false; });
        d.setActive(firstEmpty);
      } else {
        var resLen = op === "+" ? Math.max(a.length, b.length) + 1 : op === "×" || op === "*" ? a.length + b.length : Math.max(a.length, b.length);
        var W = Math.max(a.length, b.length, resLen) + 1; // +1 cột cho dấu
        var grid = el("div.col-grid"); grid.style.gridTemplateColumns = "repeat(" + W + ", var(--cw))";
        var useCarry = col.carry !== false && op !== "-";
        d = new QTypes._Digits({ readOnly: opts.readOnly, onChange: change, advance: true, rtl: true });
        var put = function (node, r, c) { node.style.gridRow = r; node.style.gridColumn = c; grid.appendChild(node); return node; };
        // kết quả (thêm từ phải sang trái để gõ đi sang trái)
        var resNodes = [];
        for (var k = 0; k < resLen; k++) {
          var cc = put(el("span.dcell.res", { "data-group": "res" }), 5, W - k);
          resNodes.push(cc);
        }
        var sd = String(saved.digits || "");
        resNodes.forEach(function (n, k) { res.push(d.add(n, { single: true, value: sd.charAt(sd.length - 1 - k) === "?" ? "" : sd.charAt(sd.length - 1 - k) })); });
        if (useCarry) {
          var sc = String(saved.carry || "");
          for (var j = W - 1; j >= 2; j--) {
            var cn = put(el("span.dcell.carry", { "data-group": "carry", "aria-label": "Ô nhớ" }), 1, j);
            carry.push({ col: j, cell: d.add(cn, { single: true, value: (sc.charAt(j - 2) || "").trim() }) });
          }
        }
        a.split("").forEach(function (x, i) { put(el("span.dg", x), 2, W - a.length + 1 + i); });
        put(el("span.dg.sign", signTxt), 3, 1);
        b.split("").forEach(function (x, i) { put(el("span.dg", x), 3, W - b.length + 1 + i); });
        var line = put(el("span.col-line"), 4, 1); line.style.gridColumn = "1 / span " + W;
        main.appendChild(grid);
        // #10 (D30): giữ ô số nhớ, bỏ dòng hướng dẫn – càng ít chữ trên màn con càng tốt
        /* #180 (RA-HOC-SINH-179 #4): gõ kết quả TỪ TRÁI SANG PHẢI đúng thứ tự như viết – gõ 7, 1, 4 ra 714 (trước: ô tự đi từ hàng đơn vị
           sang trái nên thành 417). Số gõ dồn về phải như máy tính bỏ túi: 7 → "7"; 1 → "71"; 4 → "714" – chữ số luôn thẳng cột với hàng đơn vị.
           Xoá = bỏ chữ số gõ sau cùng. Chạm chọn một ô bất kỳ → chữ số vào ĐÚNG ô đó (rồi sang ô bên phải) – cách làm từng cột vẫn được.
           Ô đầu tiên bên trái (chỗ dành cho số nhớ cuối, có khi để trống) viền mờ hơn để con khỏi tưởng phải điền đủ mọi ô. */
        if (resNodes.length > 1) resNodes[resNodes.length - 1].classList.add("res-them");
        var tayChon = false, resIdx = res.map(function (c) { return d.cells.indexOf(c); });
        resNodes.forEach(function (n) { n.addEventListener("click", function () { tayChon = true; }); });
        if (carry.length) carry.forEach(function (x) { x.cell.el.addEventListener("click", function () { tayChon = false; }); });
        var keyGoc = d.key.bind(d);
        d.key = function (k) {
          if (opts.readOnly) return;
          var ai = res.indexOf(d.cells[d.active]);
          if ((d.active >= 0 && ai < 0) || k === "ArrowLeft" || k === "ArrowRight") return keyGoc(k);   // ô nhớ / phím mũi tên: như cũ
          if (ai < 0) ai = 0;
          if (tayChon) {   // con đã chạm chọn ô: điền đúng ô đó, rồi sang ô bên phải
            var c = res[ai];
            if (/^[0-9]$/.test(k)) { c.value = k; d.paint(c); if (ai > 0) d.setActive(resIdx[ai - 1]); }
            else if (k === "del") { if (c.value) { c.value = ""; d.paint(c); } else if (ai < res.length - 1) { d.setActive(resIdx[ai + 1]); var p0 = res[ai + 1]; p0.value = ""; d.paint(p0); } }
            change(); return;
          }
          var so = res.slice().reverse().map(function (c) { return c.value; }).filter(function (v) { return v !== ""; });
          if (/^[0-9]$/.test(k)) {
            if (so.length >= res.length) { var u = res[0].el; u.classList.remove("bump"); void u.offsetWidth; u.classList.add("bump"); return; }
            so.push(k);
          } else if (k === "del") so.pop();
          else return;
          res.forEach(function (c, i) { c.value = so[so.length - 1 - i] || ""; d.paint(c); });
          d.setActive(resIdx[0]);
          change();
        };
        d.setActive(resIdx[0]);
      }
      var off = QTypes._attachPad(d, pad, opts);
      var isDiv = op === ":";
      return {
        getValue: function () {
          var v = { digits: joinCells(isDiv ? res : res.slice().reverse()) };
          if (carry.length) {
            var s = carry.slice().sort(function (x, y) { return x.col - y.col; }).map(function (x) { return x.cell.value || " "; }).join("");
            if (s.trim()) v.carry = s;
          }
          if (rest) v.rest = rest.value;
          return v;
        },
        isComplete: function () { return res.some(function (c) { return c.value !== ""; }) && (!rest || rest.value !== ""); },
        destroy: off
      };
    },
    format: function (q, v) {
      var c = q.column || {};
      return c.a + " " + (c.op === "*" ? "×" : c.op) + " " + c.b + " = " + ((v && v.digits) || "…") + (v && v.rest != null && v.rest !== "" ? " (dư " + v.rest + ")" : "");
    }
  };
})();
