/* 🎨 #43B · kind "copy_tray" – câu 1 SƯ TỬ BỐ ĂN GẤP 3 (DAC-TA "Câu 1"; mẫu mau-tro-choi.html Q1, Minh OK 12/12 14:49).
   play: {kind:"copy_tray", label:"8 kg", max:6}
   · hình sư tử y bản 20-cau (canh.js ART.lion). Sư tử con có 1 khay thịt "8 kg"; sư tử bố có MỘT đĩa to (không vẽ chỗ trống).
   · kéo khay của sư tử con sang bên sư tử bố → đĩa bố thêm 1 khay (khay của con VẪN CÒN – kéo ra bản sao); tối đa `max` khay,
     xếp chồng kim tự tháp (dưới 3, giữa 2, trên 1). Kéo khay trên đĩa ra ngoài (về bên trái) = bỏ.
   · chạm–chạm: chạm khay của con → chạm bên sư tử bố = thêm; chạm khay trên đĩa → chạm bên trái = bỏ.
   · có khay trên đĩa → sư tử bố thè lưỡi (không theo số khay). Không hiện số, không tổng. ↻ = đĩa trống. */
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function lion(x, y, s, cls, tongue) {   // y hệt ART.lion (canh.js, bản 20-cau đã duyệt) + lưỡi
    return '<g data-ov="' + cls + '" class="lion ' + cls + '" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="lion-in">' +
      '<ellipse class="k-yeld" cx="0" cy="78" rx="58" ry="42"/><rect class="k-yeld" x="-44" y="92" width="22" height="40" rx="10"/><rect class="k-yeld" x="22" y="92" width="22" height="40" rx="10"/>' +
      '<path class="s-yeld" fill="none" stroke-width="9" stroke-linecap="round" d="M52 70 q34 -6 30 -40"/><circle class="k-corald" cx="82" cy="28" r="10"/>' +
      '<circle class="k-corald" cx="0" cy="0" r="60"/><circle class="k-coral" cx="0" cy="0" r="52"/>' +
      '<circle class="k-yel" cx="-36" cy="-34" r="14"/><circle class="k-yel" cx="36" cy="-34" r="14"/><circle class="k-yel" cx="0" cy="4" r="40"/>' +
      '<ellipse class="k-night" cx="-14" cy="-6" rx="5" ry="7"/><ellipse class="k-night" cx="14" cy="-6" rx="5" ry="7"/>' +
      '<ellipse class="k-paper" cx="0" cy="18" rx="17" ry="12"/><path class="k-night" d="M-7 9 h14 l-7 8z"/>' +
      (tongue ? '<path class="k-corald ct-tongue" d="M1 25 q9 20 17 1 z"/>' : "") +
      '<path class="s-night lion-mouth" fill="none" stroke-width="3" stroke-linecap="round" d="M-8 23 q8 7 16 0"/></g></g>';
  }
  function trayMk(label) {
    return '<rect class="pl-hit" x="-52" y="-28" width="104" height="56" rx="12" fill="transparent"/>' +
      '<rect class="ct-tray" x="-46" y="-17" width="92" height="34" rx="11"/>' +
      '<ellipse class="k-corald" cx="-21" cy="-1" rx="20" ry="11"/><ellipse class="k-coral" cx="-21" cy="-4" rx="17" ry="8"/><ellipse class="k-paper" cx="-25" cy="-6" rx="6" ry="2.5" opacity=".7"/>' +
      '<rect class="ct-tag" x="2" y="-12" width="40" height="24" rx="7"/>' +
      '<text class="pl-txt ct-lab" x="22" y="6" font-size="14" font-weight="800" text-anchor="middle">' + esc(label) + "</text>";
  }
  var CSS =
    ".play-copy-tray .ct-tray{fill:var(--p-pan);stroke:var(--p-pan-d);stroke-width:2}" +
    ".play-copy-tray .ct-tag{fill:var(--c-white);stroke:var(--p-pan-d);stroke-width:1.5}" +
    ".play-copy-tray .ct-lab{fill:var(--p-ink)}" +
    ".play-copy-tray .ct-tongue{opacity:0;transition:opacity .25s}" +
    ".play-copy-tray .ct-yum .ct-tongue{opacity:1}" +
    ".play-copy-tray .ct-ghost{opacity:.9;pointer-events:none}";

  Play.register("copy_tray", {
    W: 640, H: 380,
    build: function (K) {
      K.style("copy_tray", CSS);
      var P = K.play, svg = K.svg, el = K.el, label = String(P.label || "8 kg"), MAX = Math.max(1, Math.min(6, +P.max || 6));
      var bg = el("g", {}, svg);
      /* bản 7 (#45B): góc trên TRÁI để trống cho nút ↻; sư tử bố cao hơn chồng khay; đĩa nằm trọn trong khung; data-bg = nền (máy kiểm "đè hình" bỏ qua), data-ovok = chồng có chủ ý (khay trên đĩa) */
      bg.innerHTML = '<rect data-bg="1" class="k-sky" x="0" y="0" width="640" height="380"/>' +
        '<g data-bg="1"><ellipse class="k-panel2" cx="320" cy="560" rx="560" ry="250"/><ellipse class="s-line2" fill="none" stroke-width="3" cx="320" cy="560" rx="560" ry="250"/></g>' +
        '<g data-ov="sun"><circle class="k-line" cx="586" cy="50" r="20"/><ellipse class="s-line3" fill="none" stroke-width="3" cx="586" cy="50" rx="34" ry="10"/></g>' +
        lion(130, 168, 0.62, "lion-con", false) + lion(440, 106, 0.95, "lion-bo", true) +
        '<ellipse data-ov="dia-con" data-ovok="con" class="k-line2" cx="130" cy="346" rx="64" ry="14"/>' +
        '<g data-ov="dia-bo" data-ovok="bo"><ellipse cx="440" cy="352" rx="168" ry="24" style="fill:var(--p-shelf)"/><ellipse class="k-paper" cx="440" cy="346" rx="156" ry="18"/></g>';
      var bo = bg.querySelector(".lion-bo");
      var src = el("g", { "class": "ct-src", "data-ovok": "con", transform: "translate(130 330)" }, svg); src.innerHTML = trayMk(label);
      var layer = el("g", { "data-ovok": "bo" }, svg), n = 0, ghost = null;
      var spots = [[350, 336], [440, 336], [530, 336], [395, 302], [485, 302], [440, 268]];
      function dad(p) { return p.x > 268; }   // bên sư tử bố (đĩa + sư tử)
      function at(g, x, y) { g.setAttribute("transform", "translate(" + x + " " + y + ")"); }
      function draw() {
        layer.innerHTML = "";
        for (var i = 0; i < n; i++) (function (i) {
          var g = el("g", {}, layer); g.innerHTML = trayMk(label); at(g, spots[i][0], spots[i][1]);
          K.drag(g, {
            start: function () { K.select(null); K.top(layer); K.top(g); },
            move: function (p) { at(g, p.x, p.y); },
            drop: function (p) { if (!dad(p)) n--; draw(); },
            tap: function () {
              if (K.sel === "src") { K.select(null); if (n < MAX) { n++; draw(); } return; }   // đang cầm khay của con → chạm vào đống khay cũng là đặt lên đĩa
              if (K.sel === "on" + i) K.select(null); else K.select("on" + i, g);
            }
          });
        })(i);
        bo.classList.toggle("ct-yum", n > 0);
      }
      K.drag(src, {
        start: function () { K.select(null); ghost = el("g", { "class": "ct-ghost" }, svg); ghost.innerHTML = trayMk(label); },
        move: function (p) { at(ghost, p.x, p.y); },
        drop: function (p) { if (ghost) ghost.remove(); ghost = null; if (n < MAX && dad(p)) { n++; draw(); } },
        tap: function () { if (K.sel === "src") K.select(null); else K.select("src", src); }
      });
      K.onPlace(function (id, p) {
        if (id === "src") { if (n < MAX && dad(p)) { n++; draw(); } }
        else if (!dad(p)) { n--; draw(); }
      });
      return {
        reset: function () { if (ghost) ghost.remove(); ghost = null; n = 0; draw(); },
        count: function () { return n; }   // chỉ cho máy kiểm (kiem-play), không hiện ra màn
      };
    }
  });
})();
