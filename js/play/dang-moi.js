/* App Test – 7 DẠNG CÂU MỚI (💻 #111, 17/12/2026 · D93–D96 · danh mục ban-do-ky-nang/DANG-CAU-V1.md)
   Viết theo kiểu app: CHẠM – CHẠM (kéo cũng được ở kéo vào ô), không cuộn, không dòng hướng dẫn, Xem lại / sửa được, màn cô chữa bài
   + "Hiện đáp án" vẽ lại câu với value = answer (readOnly). Tham khảo cách làm (CHỈ ĐỌC): Project Test xep chang/03-app/src/Parent.src.html.

   Loại câu (q.type) · value = answer (DINH-DANG-TRA-LOI.md mục "7 dạng mới (#111)") · chấm: Code.gs 4.15 gradeNew_ = store-mock gradeNew
     fraction     {n:"3", d:"4"} (q.mixed: + w)  ô TRÊN / ô DƯỚI + nút phân số ⇅ trên bàn phím; phân số bằng nhau là đúng (q.strict: đúng từng ô)
     decimal      "4,25"                         bàn phím có dấu phẩy; so GIÁ TRỊ (4,2 = 4,20), bỏ dấu cách nghìn
     time         {h:"7", m:"30"}                ô giờ + ô phút (gõ đủ 2 số giờ → tự sang phút); phút 0–59
                  {h:"7", m:"45", kem:{h:"8", m:"15"}}   #166: con bấm "giờ kém", gõ "8 giờ kém 15" → máy đổi sang h, m; máy chấm chỉ nhìn h, m, kem chỉ để vẽ lại
     wordbuild    ["i3","i1","i2"]               chạm thẻ chữ → vào cuối hàng; chạm thẻ trong hàng → về chỗ cũ; thẻ cùng chữ là một
     sortbaskets  {g1:["i1"], g2:["i2","i3"]}    giỏ có nhãn; chạm thẻ rồi chạm giỏ (hoặc kéo); chấm phần theo giỏ được (parts)
     shade        [0, 3, 5]                      chạm ô để tô / bỏ tô (lưới rows × cols, hoặc hình tròn parts phần); đủ số ô là đúng
     buildexpr    {open:0, close:3}              #166 (mẫu 7, thiet-ke/tuong-tac-M47): biểu thức trơn, chữ to; kéo hoặc chạm dấu ngoặc rồi chạm chỗ đặt,
                                                 vạch mảnh ở các khe chỉ hiện khi đang cầm dấu; chạm dấu đã đặt → về khay; đúng khi = q.target
   Nạp: student-app.js / teacher-app.js tự nạp file này (không sửa HTML). Trước khi nạp xong, QTypes[type] là bản chờ (vẽ khi có).
   Phân số trong lời đề ("3/4") hiện kiểu LaTeX (tử trên, mẫu dưới) ở câu fraction, hoặc câu bất kỳ có q.fracText = true. */
(function () {
  "use strict";
  if (!window.QTypes || !window.UI) return;
  var el = UI.el, NS = "http://www.w3.org/2000/svg";
  var TYPES = ["fraction", "decimal", "time", "wordbuild", "sortbaskets", "shade", "buildexpr"];

  /* ---------- CSS riêng (nạp 1 lần; chỉ dùng biến theme C) ---------- */
  var CSS = [
    ".dm-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 .12em;font-weight:800}",
    ".dm-frac>.dm-fn,.dm-frac>.dm-fd{padding:0 .18em}",
    ".dm-frac>.dm-fd{border-top:.09em solid currentColor}",
    ".q-text .dm-frac{font-size:.92em}",
    ".dm-row{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.35em .5em;font-weight:800;font-size:1.25em}",
    ".dm-txt{white-space:nowrap}",
    ".dm-stack{display:inline-flex;flex-direction:column;align-items:center;gap:.16em}",
    ".dm-stack .dm-bar{width:100%;min-width:2.4em;height:.16em;border-radius:.1em;background:var(--text)}",
    ".dm-stack .dcell{min-width:2.1em}",
    ".dm-xpad .keypad .key-del{grid-row:2}",
    ".dm-xpad .keypad .dm-xkey{grid-column:6;grid-row:1;background:var(--surface-2,var(--surface));color:var(--text)}",
    ".dm-xkey svg{width:calc(var(--key,56px)*.5);height:calc(var(--key,56px)*.5)}",
    ".dm-xpad .keypad .dm-xkey.dm-phay{background:var(--c-white,#fff);color:var(--c-night,#0b1035);border-color:var(--c-cyan,#6FD3FF);box-shadow:0 0 0 3px var(--c-cyan,#6FD3FF),0 4px 0 var(--shade)}",   /* #166: nút phẩy nổi rõ */
    ".dm-phay .dm-comma{display:block;font-size:2.6em;line-height:.4;height:.78em;font-weight:800}",
    ".dm-time{display:flex;flex-direction:column;align-items:center;gap:.55em}",
    ".dm-kieu{display:inline-flex;border:3px solid var(--line-2);border-radius:var(--r-pill);overflow:hidden;font-size:.8em}",
    ".dm-kieu button{border:0;background:transparent;color:var(--text);font:inherit;font-weight:800;padding:.4em .9em;min-height:44px;white-space:nowrap;cursor:pointer}",
    ".dm-kieu button[aria-pressed=true]{background:var(--accent);color:var(--on-accent)}",
    ".dcell.dm-bad{border-color:var(--warn)!important;box-shadow:0 0 0 6px var(--glow-yel)}",
    ".dm-wb{width:100%;display:flex;flex-direction:column;align-items:center;gap:.6em}",
    ".dm-lane{width:100%;max-width:30em;min-height:2.7em;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.4em;padding:.3em .5em;border:3px dashed var(--accent);border-radius:var(--r-lg)}",
    ".dm-lane.filled{border-style:solid;border-color:var(--line-2)}",
    ".dm-lane .chip{background:var(--accent);color:var(--on-accent)}",
    ".dm-pool{display:flex;flex-wrap:wrap;justify-content:center;gap:.45em;min-height:2.7em;max-width:32em}",
    ".dm-pool .chip.used{opacity:.18;box-shadow:none;pointer-events:none}",
    ".dm-sb{width:100%;display:flex;flex-direction:column;gap:.6em}",
    ".dm-baskets{display:grid;grid-template-columns:repeat(var(--nb,2),minmax(0,1fr));gap:.5em .7em}",
    ".dm-basket{display:flex;flex-direction:column;align-items:stretch;gap:.25em;background:var(--surface);border:2px solid var(--line);border-radius:var(--r-lg);padding:.3em .4em}",
    "@media (max-width:600px){.dm-baskets{gap:.4em .35em}.dm-basket{padding:.25em .2em;min-width:0}.dm-blabel{font-size:.78em;overflow-wrap:anywhere}}",   /* #174: đt 390 – 4 giỏ (K43) không tràn */
    ".dm-blabel{display:flex;align-items:center;justify-content:center;gap:.3em;font-weight:800;font-size:.85em;text-align:center;line-height:1.15}",
    ".dm-blabel svg{width:1.8em;height:1.8em}",
    /* #169: nhãn 1 dòng và 2 dòng cạnh nhau → khung thả vẫn thẳng hàng, cao bằng nhau (iPad cũ không có subgrid: giữ kiểu cũ) */
    "@supports (grid-template-rows:subgrid){.dm-baskets{grid-template-rows:auto 1fr;row-gap:.25em}.dm-basket{display:grid;grid-row:span 2;grid-template-rows:subgrid}}",
    ".dm-basket .drop{width:100%;min-height:2.8em;border-radius:var(--r);flex-wrap:wrap;padding:.25em}",
    ".dm-sb .chip-pic{width:2.6em;height:2.6em}",
    ".dm-sb .chip:has(.chip-pic){padding:.1em .3em}",
    /* #166: giỏ toàn thẻ HÌNH (góc nhọn / vuông / tù) → hình to hẳn */
    ".dm-sb.dm-hinh .pp-poolbox{justify-content:center;gap:.5em}",
    ".dm-sb.dm-hinh .pp-poolbox .chip-pic{width:var(--hp,5.6em);height:calc(var(--hp,5.6em)*.9)}",
    ".dm-sb.dm-hinh .drop .chip-pic{width:var(--hd,3.9em);height:calc(var(--hd,3.9em)*.9)}",
    ".dm-sb.dm-hinh .chip{border-radius:var(--r-lg);padding:.1em .2em;min-width:0}",
    ".dm-sb.dm-hinh .drop{min-height:4.2em}",
    "@media (max-width:600px){.dm-sb.dm-hinh{--hp:5em;--hd:3em}.dm-sb.dm-hinh .drop{min-height:3.4em;padding:.15em}}",
    "@media (max-height:520px){.dm-sb.dm-hinh{--hp:3.6em;--hd:2.6em}.dm-sb.dm-hinh .drop{min-height:2.8em}}",
    ".dm-shade{display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:0}",
    ".dm-shade svg{width:min(100%,var(--dmw,360px));max-height:min(44vh,360px);touch-action:manipulation}",
    ".dm-cell{fill:var(--well);stroke:var(--line-2);stroke-width:3;cursor:pointer;transition:fill .12s}",
    ".dm-cell.on{fill:var(--accent)}",
    ".dm-cell:focus{outline:none}",
    ".dm-cell:focus-visible{stroke:var(--focus,var(--accent));stroke-width:5}",
    ".readonly .dm-cell{cursor:default}",
    ".dm-ex{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(18px,5vh,56px);width:100%;min-width:0}",
    ".dm-expr{display:flex;align-items:center;justify-content:center;flex-wrap:nowrap;font-weight:800;font-size:var(--dmx,64px);line-height:1.25;max-width:100%;padding:.15em 0;touch-action:none;user-select:none;-webkit-user-select:none}",
    ".dm-tok{white-space:nowrap}",
    ".dm-gap{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:.42em;min-width:22px;align-self:stretch;color:var(--warn);font-weight:800;cursor:pointer}",
    ".dm-gap.dm-dead{cursor:default;width:.1em;min-width:0}",
    ".readonly .dm-gap{cursor:default}",
    ".dm-gap .dm-vach{display:none;position:absolute;left:50%;top:14%;bottom:14%;width:3px;margin-left:-1.5px;border-radius:2px;background:var(--line-3,var(--line-2))}",
    ".dm-gap.dm-nhan:not(.has) .dm-vach{display:block}",
    ".dm-gap.dm-hot .dm-vach{width:7px;margin-left:-3.5px;background:var(--accent)}",
    ".dm-gap.dm-hot.has{color:var(--accent)}",
    ".dm-target{white-space:nowrap;margin-left:.25em}",
    ".dm-tray{display:flex;gap:clamp(16px,2.6vw,30px);justify-content:center;padding:clamp(8px,1.4vh,14px) clamp(18px,3vw,32px);border:3px solid var(--line-2);border-radius:var(--r-lg);background:var(--surface)}",
    ".dm-tray .chip{font-size:clamp(34px,min(6vw,7vh),60px);width:1.5em;height:1.5em;min-width:0;min-height:0;padding:0;line-height:1;justify-content:center;color:var(--c-coral,var(--warn));touch-action:none;cursor:grab}",
    ".dm-tray .chip.used{opacity:.25;box-shadow:none}",
    ".dm-tray .chip.picked{outline:5px solid var(--accent);outline-offset:2px}",
    ".dm-bong{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;font-family:var(--f-kid,inherit);font-weight:800;line-height:1;color:var(--c-coral,#FF7A59)}",
    ".dm-wait{min-height:4em}"
  ].join("\n");
  if (!document.querySelector("style[data-dm]")) { var st = document.createElement("style"); st.setAttribute("data-dm", "111"); st.textContent = CSS; document.head.appendChild(st); }

  /* ---------- tiện ích ---------- */
  function frac(n, d) { return el("span.dm-frac", el("span.dm-fn", String(n)), el("span.dm-fd", String(d))); }
  /* chữ có "a/b" → phân số chồng (kiểu LaTeX); trả DocumentFragment */
  var FR = /(\d+)\s*\/\s*(\d+)/g;
  function rich(s) {
    var f = document.createDocumentFragment(), str = String(s == null ? "" : s), last = 0, m;
    FR.lastIndex = 0;
    while ((m = FR.exec(str))) {
      if (m.index > last) f.appendChild(document.createTextNode(str.slice(last, m.index)));
      f.appendChild(frac(m[1], m[2])); last = m.index + m[0].length;
    }
    if (last < str.length) f.appendChild(document.createTextNode(str.slice(last)));
    return f;
  }
  function richPrompt(host, q) {
    if (!(q.type === "fraction" || q.fracText)) return;
    var v = host.closest && host.closest(".qview"), p = v && v.querySelector(".q-text");
    if (p && !p.querySelector(".dm-frac") && FR.test(p.textContent)) { var t = p.textContent; FR.lastIndex = 0; p.textContent = ""; p.appendChild(rich(t)); }
    FR.lastIndex = 0;
  }
  function txt(s) { return el("span.dm-txt", rich(s)); }
  function keysOn(opts) { return !opts.readOnly && opts.keyboard !== false; }
  function onKey(fn) { document.addEventListener("keydown", fn); return function () { document.removeEventListener("keydown", fn); }; }
  var FRAC_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="7.5" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M4 12h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="7" y="14.5" width="10" height="7.5" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';

  /* ô số (dùng lõi QTypes._Digits như câu gõ số cũ) + bàn phím; extra = nút thêm ở góc phải trên bàn phím */
  function padFor(d, opts, extra) {
    var pad = el("div.ans-pad" + (extra ? ".dm-xpad" : ""));
    if (opts.readOnly) return { pad: pad, off: function () {} };
    var kp = UI.keypad(function (k) { d.key(k); });
    if (extra) { var b = el("button.key.dm-xkey", { type: "button", "aria-label": extra.label }); if (extra.cls) b.classList.add(extra.cls); b.innerHTML = extra.html; b.addEventListener("click", extra.press); kp.appendChild(b); }
    pad.appendChild(kp);
    var off = opts.keyboard === false ? function () {} : UI.bindKeys(function (k) { d.key(k); });
    return { pad: pad, off: off };
  }
  function cellBox(label) { return el("span.blank-box", { "aria-label": label }); }

  /* ================= 1. fraction – gõ phân số ================= */
  QTypes.fraction = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; richPrompt(host, q);
      var sv = saved && typeof saved === "object" ? saved : {}, offs = [];
      var d = new QTypes._Digits({ readOnly: opts.readOnly, onChange: function () { if (opts.onChange) opts.onChange(); } });
      var width = q.width || 3, row = el("div.dm-row");
      if (q.before) row.appendChild(txt(q.before));
      var cw = null;
      if (q.mixed) { var wb = cellBox("Ô phần nguyên"); row.appendChild(wb); cw = d.add(wb, { id: "w", width: width, value: sv.w == null ? "" : String(sv.w) }); }
      var nb = cellBox("Ô tử số (ô trên)"), db = cellBox("Ô mẫu số (ô dưới)");
      row.appendChild(el("span.dm-stack", nb, el("span.dm-bar"), db));
      var cn = d.add(nb, { id: "n", width: width, value: sv.n == null ? "" : String(sv.n) });
      var cd = d.add(db, { id: "d", width: width, value: sv.d == null ? "" : String(sv.d) });
      if (q.after) row.appendChild(txt(q.after));
      var iN = d.cells.indexOf(cn), iD = d.cells.indexOf(cd);
      function flip() { d.setActive(d.active === iN ? iD : iN); }
      var P = padFor(d, opts, { label: "Ô trên / ô dưới", html: FRAC_ICO, press: flip }); offs.push(P.off);
      host.appendChild(el("div.ans-main", row)); host.appendChild(P.pad);
      var first = d.cells.findIndex(function (c) { return !c.value; }); d.setActive(first < 0 ? iN : first);
      if (keysOn(opts)) offs.push(onKey(function (e) {
        if (e.key === "/" || e.key === "Enter" || e.key === "ArrowDown" || e.key === "ArrowUp") { flip(); e.preventDefault(); }
      }));
      return {
        getValue: function () { var o = { n: cn.value, d: cd.value }; if (cw) o.w = cw.value; return o; },
        isComplete: function () { return cn.value !== "" && cd.value !== ""; },
        destroy: function () { offs.forEach(function (f) { f(); }); }
      };
    },
    format: function (q, v) {
      v = v || {};
      var s = (v.n || "…") + "/" + (v.d || "…");
      return (q.mixed && v.w ? v.w + " " : "") + s;
    }
  };

  /* ================= 2. decimal – gõ số thập phân ================= */
  QTypes.decimal = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; richPrompt(host, q);
      var offs = [];
      var d = new QTypes._Digits({ readOnly: opts.readOnly, onChange: function () { if (opts.onChange) opts.onChange(); } });
      var row = el("div.dm-row");
      if (q.before) row.appendChild(txt(q.before));
      var box = cellBox("Ô điền số thập phân"); box.style.minWidth = (Math.max(3, q.width || 6) * 0.62 + 0.9) + "em"; row.appendChild(box);
      var c = d.add(box, { id: "x", width: q.width || 8, value: typeof saved === "string" ? saved : saved == null ? "" : String(saved) });
      if (q.unit) row.appendChild(txt(q.unit));
      function comma() {
        if (opts.readOnly) return;
        if (c.value.indexOf(",") >= 0 || c.value.length >= (q.width || 8)) { c.el.classList.remove("bump"); void c.el.offsetWidth; c.el.classList.add("bump"); return; }
        c.value = (c.value === "" ? "0" : c.value) + ","; d.paint(c); if (opts.onChange) opts.onChange();
      }
      var P = padFor(d, opts, { label: "Dấu phẩy", cls: "dm-phay", html: '<span class="dm-comma">,</span>', press: comma }); offs.push(P.off);
      host.appendChild(el("div.ans-main", row)); host.appendChild(P.pad);
      d.setActive(0);
      if (keysOn(opts)) offs.push(onKey(function (e) { if (e.key === "," || e.key === ".") { comma(); e.preventDefault(); } }));
      return {
        getValue: function () { return c.value; },
        isComplete: function () { return /\d/.test(c.value); },
        destroy: function () { offs.forEach(function (f) { f(); }); }
      };
    },
    format: function (q, v) { return [q.before, String(v == null || v === "" ? "…" : v), q.unit].filter(Boolean).join(" "); }
  };

  /* ================= 3. time – gõ giờ phút ================= */
  /* #166 "giờ kém": 8 giờ kém 15 = 7:45. Đổi ở máy con, máy chủ vẫn chấm {h, m} như cũ. 1 giờ kém … = 12 giờ …, 0 / 24 giờ kém … = 23 giờ … */
  function so(x) { x = String(x == null ? "" : x).trim(); return /^\d+$/.test(x) ? Number(x) : null; }
  function tuKem(h, m) {   // "8 kém 15" → {h:"7", m:"45"}; chưa gõ đủ → ô trống; phút kém phải từ 1 tới 59, không thì phút thành 60 để máy chấm sai
    var H = so(h), M = so(m); if (H == null || M == null) return { h: "", m: "" };
    if (M < 1 || M > 59) return { h: String(H), m: "60" };
    return { h: String(H === 1 ? 12 : H === 0 ? 23 : H - 1), m: String(60 - M) };
  }
  function sangKem(h, m) {   // 7:45 → 8 kém 15 (đổi kiểu giữa chừng thì giữ giờ đã gõ)
    var H = so(h), M = so(m); if (H == null || M == null || M < 1 || M > 59) return null;
    return { h: String(H === 12 ? 1 : H >= 23 ? 24 : H + 1), m: String(60 - M) };
  }
  QTypes.time = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; richPrompt(host, q);
      var sv = saved && typeof saved === "object" ? saved : {}, offs = [], kem = !!(sv.kem && typeof sv.kem === "object"), nho = null;   // nho: giờ gốc {h, m} của cặp giờ kém {kh, km} đang hiện, để 0:45 đổi qua đổi lại vẫn là 0:45
      if (kem) { if (so(sv.h) != null && so(sv.m) != null) nho = { h: sv.h, m: sv.m, kh: String(sv.kem.h), km: String(sv.kem.m) }; sv = sv.kem; }
      var d = new QTypes._Digits({ readOnly: opts.readOnly, onChange: function () { check(); if (opts.onChange) opts.onChange(); } });
      var row = el("div.dm-row"), hL = q.hLabel || "giờ", lab = el("span.dm-txt", hL);
      if (q.before) row.appendChild(txt(q.before));
      var hb = cellBox("Ô giờ"), mb = cellBox("Ô phút");
      [hb, mb].forEach(function (b) { b.style.minWidth = "2.4em"; });
      row.appendChild(hb); row.appendChild(lab); row.appendChild(mb); row.appendChild(el("span.dm-txt", q.mLabel || "phút"));
      if (q.after) row.appendChild(txt(q.after));
      var ch = d.add(hb, { id: "h", width: 2, value: sv.h == null ? "" : String(sv.h) });
      var cm = d.add(mb, { id: "m", width: 2, value: sv.m == null ? "" : String(sv.m) });
      var key0 = d.key.bind(d);
      d.key = function (k) { var was = d.active; key0(k); if (/^\d$/.test(k) && was === 0 && ch.value.length >= 2) d.setActive(1); };   // đủ 2 số giờ → sang phút
      function check() { mb.classList.toggle("dm-bad", cm.value !== "" && (Number(cm.value) > 59 || (kem && Number(cm.value) === 0 && cm.value.length > 1))); }
      function nhan() { lab.textContent = kem ? hL + " kém" : hL; kieu.children[0].setAttribute("aria-pressed", kem ? "false" : "true"); kieu.children[1].setAttribute("aria-pressed", kem ? "true" : "false"); }
      function gioTuKem() { return nho && nho.kh === ch.value && nho.km === cm.value ? { h: nho.h, m: nho.m } : tuKem(ch.value, cm.value); }
      function doi(k) {
        if (opts.readOnly || k === kem) return;
        var v = k ? sangKem(ch.value, cm.value) : gioTuKem(), du = ch.value !== "" && cm.value !== ""; kem = k;
        nho = k && du && v ? { h: ch.value, m: cm.value, kh: v.h, km: v.m } : null;
        if (du && v && v.m !== "60") { ch.value = v.h; cm.value = v.m; d.paint(ch); d.paint(cm); }
        nhan(); check(); d.setActive(ch.value && !cm.value ? 1 : 0); if (opts.onChange) opts.onChange();
      }
      var kieu = el("div.dm-kieu", { role: "group", "aria-label": "Cách nói giờ" },
        el("button", { type: "button", on: { click: function () { doi(false); } } }, hL + " " + (q.mLabel || "phút")), el("button.dm-kem", { type: "button", on: { click: function () { doi(true); } } }, hL + " kém"));
      nhan(); check();
      var P = padFor(d, opts, null); offs.push(P.off);
      host.appendChild(el("div.ans-main", el("div.dm-time", row, opts.readOnly || q.kem === false ? null : kieu))); host.appendChild(P.pad);
      d.setActive(ch.value && !cm.value ? 1 : 0);
      if (keysOn(opts)) offs.push(onKey(function (e) { if (e.key === ":" || e.key === "Enter" || e.key === "Tab") { if (e.target && e.target.closest && e.target.closest(".dm-kieu")) return; d.setActive(d.active === 0 ? 1 : 0); e.preventDefault(); } }));
      return {
        getValue: function () { if (!kem) return { h: ch.value, m: cm.value }; var v = gioTuKem(); return { h: v.h, m: v.m, kem: { h: ch.value, m: cm.value } }; },
        isComplete: function () { return ch.value !== "" && cm.value !== ""; },
        destroy: function () { offs.forEach(function (f) { f(); }); }
      };
    },
    format: function (q, v) {
      v = v || {}; var hL = q.hLabel || "giờ", mL = q.mLabel || "phút", k = v.kem && typeof v.kem === "object" ? v.kem : null;
      if (k) return (k.h || "…") + " " + hL + " kém " + (k.m || "…") + " " + mL;
      return (v.h || "…") + " " + hL + " " + (v.m || "…") + " " + mL;
    }
  };

  /* ---------- thẻ (chip) chung cho wordbuild / sortbaskets ---------- */
  function chipOf(it) {
    var b = el("button.chip", { type: "button", "data-id": it.id, "aria-label": it.text || it.id });
    if (it.svg) b.appendChild(UI.svg(it.svg, "chip-pic"));
    if (it.text != null && it.text !== "") b.appendChild(el("span.chip-text", rich(it.text)));
    return b;
  }
  var REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function fly(node, fn) {   // trượt ngắn kiểu FLIP (như thẻ xếp thứ tự)
    var ok = !REDUCED && node && typeof node.animate === "function", b = ok && node.getBoundingClientRect();
    fn(); if (!ok) return;
    var a = node.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    try { node.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "translate(0,0)" }], { duration: 200, easing: "cubic-bezier(.2,.8,.3,1)" }); } catch (e) {}
  }

  /* ================= 4. wordbuild – ghép thẻ chữ ================= */
  QTypes.wordbuild = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; richPrompt(host, q);
      var items = q.items || [], byId = {}, seq = [];
      items.forEach(function (it) { byId[it.id] = it; });
      (Array.isArray(saved) ? saved : []).forEach(function (id) { if (byId[id] && seq.indexOf(id) < 0) seq.push(id); });
      var root = el("div.dm-wb"), lane = el("div.dm-lane", { "aria-label": "Hàng ghép" }), pool = el("div.dm-pool");
      var inPool = {}, inLane = {};
      items.forEach(function (it) {
        var c = chipOf(it); inPool[it.id] = c; pool.appendChild(c);
        if (!opts.readOnly) c.addEventListener("click", function () { if (seq.indexOf(it.id) >= 0) return; seq.push(it.id); paint(it.id); changed(); });
      });
      function changed() { if (opts.onChange) opts.onChange(); }
      function paint(added) {
        UI.clear(lane);
        seq.forEach(function (id) {
          var c = inLane[id] || (inLane[id] = chipOf(byId[id]));
          if (!opts.readOnly && !c._dm) { c._dm = 1; c.addEventListener("click", function () { var k = seq.indexOf(id); if (k >= 0) { seq.splice(k, 1); paint(); changed(); } }); }
          lane.appendChild(c);
        });
        lane.classList.toggle("filled", seq.length > 0);
        items.forEach(function (it) { inPool[it.id].classList.toggle("used", seq.indexOf(it.id) >= 0); });
        if (added && inLane[added] && inPool[added]) {   // bay từ chỗ trong khay lên hàng
          var c = inLane[added], from = inPool[added].getBoundingClientRect();
          if (!REDUCED && typeof c.animate === "function") { var to = c.getBoundingClientRect(); try { c.animate([{ transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px)" }, { transform: "none" }], { duration: 200, easing: "cubic-bezier(.2,.8,.3,1)" }); } catch (e) {} }
        }
      }
      root.appendChild(lane); root.appendChild(pool); host.appendChild(root);
      paint();
      return {
        getValue: function () { return seq.slice(); },
        isComplete: function () { return seq.length > 0; },
        destroy: function () {}
      };
    },
    format: function (q, v) {
      var t = {}; (q.items || []).forEach(function (i) { t[i.id] = i.text || i.id; });
      return (v || []).map(function (id) { return t[id] || "…"; }).join(q.joiner != null ? q.joiner : " ") || "…";
    }
  };

  /* ================= 5. sortbaskets – kéo vào ô (giỏ) ================= */
  QTypes.sortbaskets = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; richPrompt(host, q);
      var items = q.items || [], bs = q.baskets || [];
      var hinh = items.length > 0 && items.length <= 6 && items.every(function (it) { return it.svg && !it.text; });   // #166 (M47): thẻ chỉ có hình → phóng to
      var root = el("div.pp.dm-sb" + (hinh ? ".dm-hinh" : "")), row = el("div.dm-baskets"), pool = el("div.pp-poolbox");
      row.style.setProperty("--nb", String(Math.min(bs.length, bs.length > 4 ? 3 : bs.length) || 1));
      var slots = bs.map(function (b) {
        var drop = el("span.drop", { "aria-label": "Giỏ " + (b.label || b.id) });
        var lab = el("div.dm-blabel", b.svg ? UI.svg(b.svg) : null, b.label ? el("span", rich(b.label)) : null);
        row.appendChild(el("div.dm-basket", lab, drop));
        return { id: b.id, node: drop, capacity: b.capacity || items.length || 1 };
      });
      root.appendChild(row);
      root.appendChild(el("div.pp-poolwrap", el("span.pp-pool-label", ""), pool));
      host.appendChild(root);
      var pp = new QTypes._PickPlace(root, { root: root, items: items, slots: slots, pool: pool, value: saved && typeof saved === "object" ? saved : {}, readOnly: opts.readOnly, onChange: opts.onChange });
      /* cả GIỎ là chỗ chạm: đang cầm thẻ mà chạm nhãn giỏ, chỗ trống, hay chạm lên thẻ đã nằm trong giỏ → thả vào giỏ đó
         (lõi chỉ nhận chạm vào khoảng trống của ô; Safari iPhone chạm trúng thẻ trong ô thì không thả) */
      if (!opts.readOnly) Array.prototype.forEach.call(row.children, function (card, i) {
        card.addEventListener("pointerdown", function (e) {
          var c = e.target.closest && e.target.closest(".chip");
          if (!pp.sel || (c && c.dataset.id === pp.sel) || (c && !card.contains(c))) return;
          e.preventDefault(); e.stopPropagation();
          pp.place(pp.sel, slots[i].id);
        }, true);
      });
      /* thẻ có chữ "a/b" → phân số chồng */
      Array.prototype.forEach.call(root.querySelectorAll(".chip-text"), function (s) { if (/\d\s*\/\s*\d/.test(s.textContent)) { var t = s.textContent; s.textContent = ""; s.appendChild(rich(t)); } });
      return {
        getValue: function () { return pp.value(); },
        isComplete: function () { var v = pp.value(), n = 0; Object.keys(v).forEach(function (k) { n += v[k].length; }); return n >= items.length && n > 0; },
        destroy: function () {}
      };
    },
    format: function (q, v) {
      var t = {}; (q.items || []).forEach(function (i) { t[i.id] = i.text || i.id; });
      return (q.baskets || []).map(function (b) { return (b.label || b.id) + ": " + ((((v || {})[b.id]) || []).map(function (id) { return t[id]; }).join(", ") || "…"); }).join(" · ");
    }
  };

  /* ================= 6. shade – tô ô ================= */
  function shadeShape(q) {
    var s = q.shade || {};
    if (s.shape === "circle") return { circle: true, n: Math.max(2, Number(s.parts) || 4) };
    var rows = Math.max(1, Number(s.rows) || 1), cols = Math.max(1, Number(s.cols) || 4);
    return { circle: false, rows: rows, cols: cols, n: rows * cols };
  }
  QTypes.shade = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; richPrompt(host, q);
      var S = shadeShape(q), on = {};
      (Array.isArray(saved) ? saved : []).forEach(function (i) { var k = Number(i); if (k >= 0 && k < S.n) on[k] = true; });
      var svg = document.createElementNS(NS, "svg"), cells = [];
      svg.setAttribute("role", "group"); svg.setAttribute("aria-label", "Hình để tô");
      function mk(tag, a) { var n = document.createElementNS(NS, tag); Object.keys(a).forEach(function (k) { n.setAttribute(k, a[k]); }); svg.appendChild(n); return n; }
      if (S.circle) {
        var R = 140, C = 150; svg.setAttribute("viewBox", "0 0 300 300");
        for (var i = 0; i < S.n; i++) {
          var a0 = -Math.PI / 2 + i * 2 * Math.PI / S.n, a1 = a0 + 2 * Math.PI / S.n;
          var p = "M" + C + " " + C + " L" + (C + R * Math.cos(a0)).toFixed(2) + " " + (C + R * Math.sin(a0)).toFixed(2) +
            " A" + R + " " + R + " 0 0 1 " + (C + R * Math.cos(a1)).toFixed(2) + " " + (C + R * Math.sin(a1)).toFixed(2) + " Z";
          cells.push(mk("path", { d: p, "class": "dm-cell", "data-i": i }));
        }
        host.style.setProperty("--dmw", "300px");
      } else {
        var cs = Math.min(70, Math.floor(520 / Math.max(S.cols, S.rows * 1.4))), W = S.cols * cs + 8, H = S.rows * cs + 8;
        svg.setAttribute("viewBox", "0 0 " + W + " " + H);
        for (var r = 0; r < S.rows; r++) for (var c = 0; c < S.cols; c++)
          cells.push(mk("rect", { x: 4 + c * cs, y: 4 + r * cs, width: cs, height: cs, rx: 6, "class": "dm-cell", "data-i": r * S.cols + c }));
        host.style.setProperty("--dmw", Math.min(520, W * 1.2) + "px");
      }
      function paint() { cells.forEach(function (n, i) { n.classList.toggle("on", !!on[i]); n.setAttribute("aria-pressed", on[i] ? "true" : "false"); }); }
      if (!opts.readOnly) cells.forEach(function (n, i) {
        n.setAttribute("role", "button"); n.setAttribute("tabindex", "0");
        n.addEventListener("click", function () { if (Date.now() - quet.t < 500) return; on[i] = !on[i]; paint(); if (opts.onChange) opts.onChange(); });   /* chạm từng ô (và bàn phím) như cũ; vừa quẹt xong thì bỏ click */
        n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); quet.t = 0; n.dispatchEvent(new MouseEvent("click")); } });
      });
      /* #209 (Minh 29/12 tối "tô 35% số ô bấm từng ô lâu quá – dí chuột / ngón tay quẹt một cái"): giữ chuột / ngón tay rồi QUẸT qua nhiều ô → tô liền
         (ô đầu đang trắng → quẹt để tô; ô đầu đã tô → quẹt để bỏ tô). Chạm một ô vẫn bật / tắt ô đó. */
      var quet = { mode: null, id: null, t: 0, doi: false };
      function oTai(x, y) { var t = document.elementFromPoint(x, y); return t && t.classList && t.classList.contains("dm-cell") && svg.contains(t) ? +t.getAttribute("data-i") : -1; }
      if (!opts.readOnly) {
        svg.style.touchAction = "none";
        svg.addEventListener("pointerdown", function (e) {
          if (e.button > 0) return; var i = oTai(e.clientX, e.clientY); if (i < 0) return;
          e.preventDefault(); quet.mode = !on[i]; quet.id = e.pointerId; quet.doi = false; on[i] = quet.mode; paint(); if (opts.onChange) opts.onChange(); quet.t = Date.now();
          try { svg.setPointerCapture(e.pointerId); } catch (x) {}
        });
        svg.addEventListener("pointermove", function (e) {
          if (quet.mode === null || e.pointerId !== quet.id) return; var i = oTai(e.clientX, e.clientY);
          if (i >= 0 && !!on[i] !== quet.mode) { on[i] = quet.mode; quet.doi = true; paint(); if (opts.onChange) opts.onChange(); }
        });
        var het = function (e) { if (e.pointerId !== quet.id) return; quet.mode = null; quet.id = null; quet.t = Date.now(); };
        svg.addEventListener("pointerup", het); svg.addEventListener("pointercancel", het);
      }
      paint();
      host.appendChild(el("div.dm-shade", svg));
      function val() { return Object.keys(on).filter(function (k) { return on[k]; }).map(Number).sort(function (a, b) { return a - b; }); }
      return { getValue: val, isComplete: function () { return val().length > 0; }, destroy: function () {} };
    },
    format: function (q, v) { var n = (v || []).length; return "tô " + n + "/" + shadeShape(q).n + " phần"; }
  };

  /* ================= 7. buildexpr – đặt dấu ngoặc ================= */
  var NUM = /\d/;
  QTypes.buildexpr = {
    render: function (q, host, saved, opts) {
      opts = opts || {}; richPrompt(host, q);
      var tk = (q.tokens || []).map(String), n = tk.length;
      var pos = { open: null, close: null }, sel = null;
      if (saved && typeof saved === "object") ["open", "close"].forEach(function (k) { var x = saved[k]; if (x !== null && x !== undefined && x !== "" && !isNaN(Number(x))) pos[k] = Number(x); });
      var root = el("div.dm-ex"), row = el("div.dm-expr"), gaps = [], offs = [];
      for (var i = 0; i <= n; i++) {
        /* khe i = ngay TRƯỚC token i (khe n = sau token cuối). "(" chỉ đặt được trước một số, ")" chỉ sau một số */
        var okO = i < n && NUM.test(tk[i]), okC = i > 0 && NUM.test(tk[i - 1]);
        var g = el("span.dm-gap" + (okO || okC ? ".dm-ok" : ".dm-dead"), { "data-gap": i }, el("i.dm-vach"), el("span.dm-dau"));
        g._o = okO; g._c = okC; gaps.push(g); row.appendChild(g);
        if (i < n) row.appendChild(el("span.dm-tok", tk[i]));
      }
      if (q.target != null && q.showTarget !== false) row.appendChild(el("span.dm-target", "= " + q.target));
      var tray = el("div.dm-tray"), chips = {}, KY = { open: "(", close: ")" }, keo = null;
      function fits(k, i) { return k === "open" ? gaps[i]._o : gaps[i]._c; }
      function changed() { if (opts.onChange) opts.onChange(); }
      function gan(x, k) {   // khe gần x nhất mà dấu k đặt được (k trống: khe nào đặt được dấu cũng tính)
        var best = null, bd = 1e9;
        gaps.forEach(function (g, i) { if (k ? !fits(k, i) : !(g._o || g._c)) return; var r = g.getBoundingClientRect(), t = Math.abs(r.left + r.width / 2 - x); if (t < bd) { bd = t; best = i; } });
        return best;
      }
      function dat(k, i) { var o = k === "open" ? "close" : "open"; if (pos[o] === i) pos[o] = null; pos[k] = i; sel = null; paint(); changed(); }
      function nong(i) { gaps.forEach(function (g, j) { g.classList.toggle("dm-hot", j === i); }); }
      function trong(e) { var r = row.getBoundingClientRect(), m = Math.max(40, r.height * .6); return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; }
      /* kéo dấu k bắt đầu từ node (thẻ trong khay hoặc dấu đang nằm trong biểu thức); không nhích thì là CHẠM */
      function cam(node, k0, cham) {
        node.addEventListener("touchstart", function (e) { if (k0() && e.cancelable) e.preventDefault(); }, { passive: false });   // iPhone: khỏi hiểu thành cuộn trang
        node.addEventListener("pointerdown", function (e) {
          var k = k0(e); if (!k || keo || e.button) return;
          keo = { k: k, x: e.clientX, y: e.clientY, id: e.pointerId, bong: null }; e.preventDefault(); e.stopPropagation(); vach();
          function mv(ev) {
            if (!keo || ev.pointerId !== keo.id) return;
            if (!keo.bong && Math.abs(ev.clientX - keo.x) + Math.abs(ev.clientY - keo.y) > 8) {
              keo.bong = el("div.dm-bong", KY[k]); keo.bong.style.fontSize = getComputedStyle(row).fontSize; document.body.appendChild(keo.bong); sel = null; paint(); chips[k].classList.add("used");
            }
            if (keo.bong) { keo.bong.style.transform = "translate(" + ev.clientX + "px," + (ev.clientY - (ev.pointerType === "touch" ? 34 : 0)) + "px) translate(-50%,-50%)"; nong(trong(ev) ? gan(ev.clientX, k) : null); }
          }
          function het(ev, huy) {
            if (!keo || ev.pointerId !== keo.id) return;
            var o = keo; go(); nong(null);
            if (huy) return paint();
            if (!o.bong) return cham(k, ev);
            var i = trong(ev) ? gan(ev.clientX, k) : null;
            if (i != null) dat(k, i); else if (pos[k] != null && node !== chips[k]) { pos[k] = null; paint(); changed(); } else paint();   // kéo dấu đã đặt ra ngoài → về khay
          }
          function up(ev) { het(ev, false); } function cc(ev) { het(ev, true); }
          function go() { if (keo && keo.bong) keo.bong.remove(); keo = null; window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cc); }
          keo.go = go; window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", cc);
        });
      }
      ["open", "close"].forEach(function (k) {
        var c = el("button.chip", { type: "button", "aria-label": k === "open" ? "Dấu ngoặc mở" : "Dấu ngoặc đóng" }, KY[k]);
        chips[k] = c; tray.appendChild(c);
        if (opts.readOnly) return;
        function chon() { sel = sel === k ? null : k; paint(); }
        cam(c, function () { return k; }, chon);
        c.addEventListener("click", function (e) { if (e.detail === 0) chon(); });   // bàn phím (Enter / cách)
      });
      if (!opts.readOnly) {
        /* chạm trên biểu thức: đang cầm dấu → đặt vào khe gần nhất; không cầm → chạm dấu đã đặt là cất về khay, chạm chỗ khác là đặt dấu còn thiếu */
        var chamHang = function (x) {
          if (sel) return dat(sel, gan(x, sel));
          var i = gan(x), h = pos.open === i ? "open" : pos.close === i ? "close" : null;
          if (h) { pos[h] = null; paint(); return changed(); }
          var k = pos.open == null && fits("open", i) ? "open" : pos.close == null && fits("close", i) ? "close" : null;
          if (k) dat(k, i);
        };
        cam(row, function (e) { if (!e || sel) return null; var i = gan(e.clientX), g = i == null ? null : gaps[i].getBoundingClientRect(); return !g || e.clientX < g.left - 6 || e.clientX > g.right + 6 ? null : pos.open === i ? "open" : pos.close === i ? "close" : null; }, function (k) { pos[k] = null; paint(); changed(); });
        var xuong = null;
        row.addEventListener("pointerdown", function (e) { xuong = keo ? null : e.clientX; });
        row.addEventListener("click", function (e) { if (xuong == null && e.detail !== 0) return; xuong = null; chamHang(e.clientX); });
      }
      function vach() { var k = keo ? keo.k : sel; gaps.forEach(function (g, i) { g.classList.toggle("dm-nhan", !!k && fits(k, i)); }); }
      function paint() {
        gaps.forEach(function (g, i) {
          var s = (pos.close === i ? ")" : "") + (pos.open === i ? "(" : "");
          g.lastChild.textContent = s; g.classList.toggle("has", !!s);
        });
        ["open", "close"].forEach(function (k) { chips[k].classList.toggle("used", pos[k] != null); chips[k].classList.toggle("picked", sel === k); });
        vach();
      }
      /* chữ to nhất mà cả biểu thức vẫn nằm gọn một dòng */
      function vua() {
        root.style.setProperty("--dmx", "12px"); var kv = !(q.figure && q.figure.svg) && root.closest && root.closest(".qview"), cs = kv && getComputedStyle(kv);   // khung câu (ô trả lời trên điện thoại co theo nội dung nên không đo được)
        var w = kv ? kv.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 8 : root.clientWidth; if (!(w > 0)) return;
        var c = Math.min(92, Math.max(40, window.innerHeight * .12));
        for (var lan = 0; lan < 5; lan++) {   // khe có bề ngang nhỏ nhất 22px nên co vài lần mới vừa
          root.style.setProperty("--dmx", c + "px");
          var r = 0; Array.prototype.forEach.call(row.children, function (x) { r += x.getBoundingClientRect().width; }); r /= (row.getBoundingClientRect().width / (row.offsetWidth || 1)) || 1;
          r += c * .3; if (r <= w || c <= 16) break; c = Math.max(16, Math.floor(c * w / r) - (lan ? 1 : 0));
        }
      }
      root.appendChild(row); if (!opts.readOnly) root.appendChild(tray);
      host.appendChild(root); paint(); vua(); var hen = setTimeout(vua, 60);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(vua);
      window.addEventListener("resize", vua); offs.push(function () { clearTimeout(hen); window.removeEventListener("resize", vua); if (keo) keo.go(); });
      return {
        getValue: function () { return { open: pos.open, close: pos.close }; },
        isComplete: function () { return pos.open != null && pos.close != null; },
        destroy: function () { offs.forEach(function (f) { f(); }); }
      };
    },
    format: function (q, v) {
      v = v || {}; var tk = (q.tokens || []).map(String), out = [];
      for (var i = 0; i <= tk.length; i++) {
        if (Number(v.close) === i && v.close != null) out.push(")");
        if (Number(v.open) === i && v.open != null) out.push("(");
        if (i < tk.length) out.push(tk[i]);
      }
      return out.join(" ").replace(/\( /g, "(").replace(/ \)/g, ")");
    }
  };

  /* báo cho bản chờ (student-app / teacher-app) là đã có */
  TYPES.forEach(function (t) { QTypes[t].dm111 = true; });
  var waits = QTypes.__dmWait || []; QTypes.__dmWait = null; QTypes.__dmReady = true;
  waits.forEach(function (f) { try { f(); } catch (e) { if (window.console) console.warn(e); } });
})();
