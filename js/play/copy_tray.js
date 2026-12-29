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
    return '<g data-ov="' + cls.split(" ")[0] + '" class="lion ' + cls + '" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="lion-in">' +
      '<ellipse class="k-yeld" cx="0" cy="78" rx="58" ry="42"/><rect class="k-yeld" x="-44" y="92" width="22" height="40" rx="10"/><rect class="k-yeld" x="22" y="92" width="22" height="40" rx="10"/>' +
      '<path class="s-yeld" fill="none" stroke-width="9" stroke-linecap="round" d="M52 70 q34 -6 30 -40"/><circle class="k-corald" cx="82" cy="28" r="10"/>' +
      '<circle class="k-corald" cx="0" cy="0" r="60"/><circle class="k-coral" cx="0" cy="0" r="52"/>' +
      '<circle class="k-yel" cx="-36" cy="-34" r="14"/><circle class="k-yel" cx="36" cy="-34" r="14"/><circle class="k-yel" cx="0" cy="4" r="40"/>' +
      '<ellipse class="k-night" cx="-14" cy="-6" rx="5" ry="7"/><ellipse class="k-night" cx="14" cy="-6" rx="5" ry="7"/>' +
      '<ellipse class="k-paper" cx="0" cy="18" rx="17" ry="12"/><path class="k-night" d="M-7 9 h14 l-7 8z"/>' +
      (tongue ? '<path class="k-corald ct-tongue" d="M1 25 q9 20 17 1 z"/>' : "") +
      '<path class="s-night lion-mouth" fill="none" stroke-width="3" stroke-linecap="round" d="M-8 23 q8 7 16 0"/></g></g>';
  }
  /* #201 (D117, báo cáo #200): SinhCau chọn sư tử / hươu cao cổ / voi theo số (dòng 717) mà cảnh luôn vẽ sư tử → vẽ ĐÚNG con vật theo dữ liệu câu.
     Con vật lấy từ play.con ("su_tu" | "huou" | "voi") nếu có, không thì đọc lời đề (voi / hươu …, còn lại sư tử). Hươu, voi vẽ cùng khung toạ độ + phong cách phẳng như sư tử (ART.lion);
     thức ăn trên khay theo con vật: thịt / lá cây / cỏ. Con vật chưa có hình → hình chung không sai nghĩa (khay + thẻ, không vẽ con vật cụ thể). */
  function conVat(P, q) {
    var c = String(P.con || ""), t = String((q && q.prompt) || "").toLowerCase();
    if (/^(su_tu|huou|voi|chung)$/.test(c)) return c;
    if (/(^|[^a-zà-ỹđ])voi([^a-zà-ỹđ]|$)/.test(t)) return "voi";
    if (/hươu/.test(t)) return "huou";
    if (/sư tử/.test(t) || !t) return "su_tu";
    return /(^|[^a-zà-ỹđ])(hổ|cọp|gấu|khỉ|ngựa|bò|hà mã|tê giác|báo|sói|cáo|nai|dê|cừu|lợn|heo|mèo|chó|thỏ|gà|vịt|chim|cá|rùa|cá sấu|đà điểu|chuột|sóc)([^a-zà-ỹđ]|$)/.test(t) ? "chung" : "su_tu";   // lời đề có con vật khác chưa có hình → hình chung
  }
  function thucAn(con, q) { var t = String((q && q.prompt) || "").toLowerCase(); return /cỏ/.test(t) ? "co" : /lá/.test(t) ? "la" : /thịt/.test(t) ? "thit" : con === "voi" ? "co" : con === "huou" ? "la" : "thit"; }
  function giraffe(x, y, s, cls, tongue) {   // hươu cao cổ: thân vàng đốm nâu, cổ dài, 2 sừng nhung – cùng khung ±60 / chân chạm y 132 như sư tử
    var D = "#B86A2B", Y = "#FCB515", L = "#FFD978";
    return '<g data-ov="' + cls.split(" ")[0] + '" class="huou ' + cls + '" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="huou-in">' +
      '<path fill="none" stroke="' + D + '" stroke-width="5" stroke-linecap="round" d="M40 56 q16 10 14 40"/><ellipse fill="' + D + '" cx="54" cy="100" rx="6" ry="9"/>' +
      '<rect fill="#E9A514" x="-36" y="66" width="12" height="66" rx="6"/><rect fill="#E9A514" x="22" y="66" width="12" height="66" rx="6"/>' +
      '<rect fill="' + Y + '" x="-20" y="68" width="12" height="64" rx="6"/><rect fill="' + Y + '" x="8" y="68" width="12" height="64" rx="6"/>' +
      '<g fill="#6B4A2B"><rect x="-36" y="124" width="12" height="9" rx="3"/><rect x="22" y="124" width="12" height="9" rx="3"/><rect x="-20" y="124" width="12" height="9" rx="3"/><rect x="8" y="124" width="12" height="9" rx="3"/></g>' +
      '<ellipse fill="' + Y + '" cx="2" cy="60" rx="46" ry="26"/>' +
      '<path fill="' + Y + '" d="M-44 58 L-20 42 L-12 -28 L-36 -34 Z"/>' +
      '<path fill="none" stroke="' + D + '" stroke-width="6" stroke-linecap="round" d="M-14 -26 L-20 38"/>' +
      '<g fill="' + D + '"><path d="M-14 50 q8 -10 18 -2 q2 12 -8 14 q-12 0 -10 -12z"/><path d="M14 46 q10 -6 16 4 q-2 10 -12 9 q-8 -3 -4 -13z"/><path d="M-4 66 q8 -4 12 4 q-2 8 -10 7 q-6 -3 -2 -11z"/><path d="M24 64 q8 0 9 8 q-5 6 -11 3 q-3 -6 2 -11z"/>' +
      '<path d="M-30 30 q7 -6 12 1 q-1 8 -8 8 q-6 -2 -4 -9z"/><path d="M-27 4 q6 -5 10 1 q0 7 -6 7 q-6 -2 -4 -8z"/><path d="M-30 -18 q5 -4 9 1 q0 6 -5 6 q-5 -2 -4 -7z"/></g>' +
      '<path fill="none" stroke="' + D + '" stroke-width="4" stroke-linecap="round" d="M-34 -66 L-36 -52 M-22 -66 L-22 -52"/><circle fill="' + D + '" cx="-34" cy="-68" r="5"/><circle fill="' + D + '" cx="-22" cy="-68" r="5"/>' +
      '<ellipse fill="' + Y + '" cx="-12" cy="-50" rx="11" ry="5" transform="rotate(-20 -12 -50)"/>' +
      '<ellipse fill="' + Y + '" cx="-30" cy="-42" rx="20" ry="16"/><ellipse fill="' + L + '" cx="-46" cy="-34" rx="15" ry="12"/>' +
      '<ellipse class="k-night" cx="-28" cy="-46" rx="4.5" ry="6"/><ellipse fill="#6B4A2B" cx="-52" cy="-37" rx="2.2" ry="1.6"/><ellipse fill="#6B4A2B" cx="-44" cy="-38" rx="2.2" ry="1.6"/>' +
      (tongue ? '<path class="k-corald ct-tongue" d="M-50 -26 q-14 10 -6 16 q6 -4 10 -14 z"/>' : "") +
      '<path class="s-night huou-mouth" fill="none" stroke-width="2.6" stroke-linecap="round" d="M-56 -28 q8 5 16 1"/></g></g>';
  }
  function elephant(x, y, s, cls, tongue) {   // voi: xám tím, tai to hồng, vòi cong, ngà trắng – cùng khung như sư tử
    var B = "#A9A5CF", Dk = "#8D88BC", P = "#F4B9C8";
    return '<g data-ov="' + cls.split(" ")[0] + '" class="voi ' + cls + '" transform="translate(' + x + " " + y + ") scale(" + s + ')"><g class="voi-in">' +
      '<path fill="none" stroke="' + Dk + '" stroke-width="6" stroke-linecap="round" d="M58 70 q20 4 18 30"/><path fill="' + Dk + '" d="M72 98 l10 8 l-12 2z"/>' +
      '<rect fill="' + Dk + '" x="-46" y="88" width="22" height="44" rx="9"/><rect fill="' + Dk + '" x="26" y="88" width="22" height="44" rx="9"/>' +
      '<ellipse fill="' + B + '" cx="4" cy="78" rx="60" ry="42"/>' +
      '<rect fill="' + B + '" x="-24" y="92" width="22" height="40" rx="9"/><rect fill="' + B + '" x="8" y="92" width="22" height="40" rx="9"/>' +
      '<g fill="#FBFAFF"><ellipse cx="-19" cy="129" rx="3" ry="2.4"/><ellipse cx="-11" cy="129" rx="3" ry="2.4"/><ellipse cx="13" cy="129" rx="3" ry="2.4"/><ellipse cx="21" cy="129" rx="3" ry="2.4"/></g>' +
      '<ellipse fill="' + Dk + '" cx="-42" cy="-2" rx="32" ry="38"/><ellipse fill="' + P + '" cx="-44" cy="0" rx="21" ry="27"/>' +
      '<ellipse fill="' + Dk + '" cx="42" cy="-2" rx="32" ry="38"/><ellipse fill="' + P + '" cx="44" cy="0" rx="21" ry="27"/>' +
      '<circle fill="' + B + '" cx="0" cy="0" r="38"/>' +
      '<path fill="none" stroke="#6E68A3" stroke-width="23" stroke-linecap="round" d="M0 20 Q-2 58 18 62 Q30 62 30 50"/><path fill="none" stroke="' + B + '" stroke-width="17" stroke-linecap="round" d="M0 20 Q-2 58 18 62 Q30 62 30 50"/>' +
      '<path fill="none" stroke="' + Dk + '" stroke-width="2.2" stroke-linecap="round" d="M-6 40 h10 M-5 48 h11 M0 56 h10"/>' +
      '<path fill="#FBFAFF" d="M-14 22 q-6 14 -14 12 q8 -4 8 -14z"/><path fill="#FBFAFF" d="M14 22 q6 14 14 12 q-8 -4 -8 -14z"/>' +
      '<ellipse class="k-night" cx="-14" cy="-6" rx="5" ry="7"/><ellipse class="k-night" cx="14" cy="-6" rx="5" ry="7"/>' +
      '<circle fill="' + P + '" cx="-24" cy="8" r="5" opacity=".8"/><circle fill="' + P + '" cx="24" cy="8" r="5" opacity=".8"/>' +
      (tongue ? '<path class="k-corald ct-tongue" d="M-18 34 q-4 12 6 10 q4 -2 2 -10 z"/>' : "") +
      '<path class="s-night voi-mouth" fill="none" stroke-width="2.6" stroke-linecap="round" d="M-22 30 q6 6 12 3"/></g></g>';
  }
  function chanThu(x, y, s, cls) {   // hình chung (con vật chưa có hình): bảng tròn + dấu chân thú – không sai nghĩa với con vật nào
    return '<g data-ov="' + cls.split(" ")[0] + '" class="' + cls + '" transform="translate(' + x + " " + y + ") scale(" + s + ')"><circle class="k-line2" r="70" opacity=".6"/><g class="k-paper"><ellipse cx="0" cy="16" rx="26" ry="22"/><ellipse cx="-30" cy="-14" rx="11" ry="14"/><ellipse cx="-11" cy="-30" rx="11" ry="14"/><ellipse cx="11" cy="-30" rx="11" ry="14"/><ellipse cx="30" cy="-14" rx="11" ry="14"/></g></g>';
  }
  function veCon(con, x, y, s, cls, tongue) { return con === "huou" ? giraffe(x, y, s, cls, tongue) : con === "voi" ? elephant(x, y, s, cls, tongue) : lion(x, y, s, cls, tongue); }
  function thucAnMk(food) {
    if (food === "la") return '<g transform="translate(-22 -2)"><path fill="#3E9474" d="M-16 4 Q-14 -12 2 -12 Q2 4 -16 4z"/><path fill="#58B592" d="M-4 6 Q4 -14 18 -8 Q12 8 -4 6z"/><path fill="none" stroke="#2F7F5C" stroke-width="1.6" stroke-linecap="round" d="M-15 3 L0 -10 M-3 5 L15 -7"/></g>';
    if (food === "co") return '<g transform="translate(-22 4)"><path fill="none" stroke="#3E9474" stroke-width="3.4" stroke-linecap="round" d="M-12 2 Q-16 -10 -20 -14 M-6 2 Q-6 -12 -10 -18 M0 2 Q2 -14 0 -20 M6 2 Q8 -12 14 -16 M12 2 Q16 -8 20 -10"/><path fill="none" stroke="#58B592" stroke-width="3.4" stroke-linecap="round" d="M-9 2 Q-12 -8 -15 -12 M3 2 Q6 -10 7 -16"/><rect x="-14" y="-3" width="28" height="6" rx="3" fill="#E2BC74"/></g>';
    return '<ellipse class="k-corald" cx="-21" cy="-1" rx="20" ry="11"/><ellipse class="k-coral" cx="-21" cy="-4" rx="17" ry="8"/><ellipse class="k-paper" cx="-25" cy="-6" rx="6" ry="2.5" opacity=".7"/>';
  }
  function trayMk(label, food) {
    return '<rect class="pl-hit" x="-52" y="-28" width="104" height="56" rx="12" fill="transparent"/>' +
      '<rect class="ct-tray" x="-46" y="-17" width="92" height="34" rx="11"/>' + thucAnMk(food) +
      '<rect class="ct-tag" x="2" y="-12" width="40" height="24" rx="7"/>' +
      '<text class="pl-txt ct-lab" x="22" y="6" font-size="17" font-weight="800" text-anchor="middle">' + esc(label) + "</text>";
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
      var con = conVat(P, K.q), food = thucAn(con, K.q);   /* #201: đúng con vật + thức ăn theo câu */
      var bg = el("g", {}, svg);
      /* bản 7 (#45B): góc trên TRÁI để trống cho nút ↻; sư tử bố cao hơn chồng khay; đĩa nằm trọn trong khung; data-bg = nền (máy kiểm "đè hình" bỏ qua), data-ovok = chồng có chủ ý (khay trên đĩa) */
      bg.innerHTML = '<rect data-bg="1" class="k-sky" x="0" y="0" width="640" height="380"/>' +
        '<g data-bg="1"><ellipse class="k-panel2" cx="320" cy="560" rx="560" ry="250"/><ellipse class="s-line2" fill="none" stroke-width="3" cx="320" cy="560" rx="560" ry="250"/></g>' +
        '<g data-ov="sun"><circle class="k-line" cx="586" cy="50" r="20"/><ellipse class="s-line3" fill="none" stroke-width="3" cx="586" cy="50" rx="34" ry="10"/></g>' +
        (con === "chung" ? chanThu(130, 262, 0.62, "ct-o-con ct-nho") + chanThu(440, 200, 1, "ct-o-lon ct-lon")
          : veCon(con, 130, 168, 0.62, (con === "su_tu" ? "lion" : con) + "-con ct-nho", false) + veCon(con, 440, 106, 0.95, (con === "su_tu" ? "lion-bo" : con + "-me") + " ct-lon", true)) +
        '<ellipse data-ov="dia-con" data-ovok="con" class="k-line2" cx="130" cy="346" rx="64" ry="14"/>' +
        '<g data-ov="dia-bo" data-ovok="bo"><ellipse cx="440" cy="352" rx="168" ry="24" style="fill:var(--p-shelf)"/><ellipse class="k-paper" cx="440" cy="346" rx="156" ry="18"/></g>';
      var bo = bg.querySelector(".ct-lon");
      var src = el("g", { "class": "ct-src", "data-ovok": "con", transform: "translate(130 330)" }, svg); src.innerHTML = trayMk(label, food);
      var layer = el("g", { "data-ovok": "bo" }, svg), n = 0, ghost = null;
      var spots = [[350, 336], [440, 336], [530, 336], [395, 302], [485, 302], [440, 268]];
      function dad(p) { return p.x > 268; }   // bên sư tử bố (đĩa + sư tử)
      function at(g, x, y) { g.setAttribute("transform", "translate(" + x + " " + y + ")"); }
      function draw() {
        layer.innerHTML = "";
        for (var i = 0; i < n; i++) (function (i) {
          var g = el("g", {}, layer); g.innerHTML = trayMk(label, food); at(g, spots[i][0], spots[i][1]);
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
        start: function () { K.select(null); ghost = el("g", { "class": "ct-ghost" }, svg); ghost.innerHTML = trayMk(label, food); },
        move: function (p) { at(ghost, p.x, p.y); },
        drop: function (p) { if (ghost) ghost.remove(); ghost = null; if (n < MAX && dad(p)) { n++; draw(); } },
        tap: function () { if (K.sel === "src") K.select(null); else K.select("src", src); }
      });
      K.onPlace(function (id, p) {
        if (id === "src") { if (n < MAX && dad(p)) { n++; draw(); } }
        else if (!dad(p)) { n--; draw(); }
      });
      /* #203 (Minh 29/12 K20 "trên iPad hình nhỏ, nút refresh che mất con sư tử con"): khung cảnh nhỏ (iPad, trang duyệt) thì nút ↻ (cỡ cố định) đè con nhỏ.
         Nay đưa nút ↻ ra NGOÀI khung: bên trái khung nếu đủ chỗ, không thì ngay trên góc trái khung. Khung to (máy tính) vẫn vậy – chỉ không còn đè hình. */
      function nutNgoai203() {
        var box = svg.closest && svg.closest(".play-box"), hold = box && box.parentNode; if (!box || !hold) return;
        var t = box.querySelector(":scope > .play-tools") || hold.querySelector(":scope > .play-tools.ct203"); if (!t) return;
        if (t.parentNode !== hold) { hold.appendChild(t); t.classList.add("ct203"); if (getComputedStyle(hold).position === "static") hold.style.position = "relative"; }
        var r = box.getBoundingClientRect(), h = hold.getBoundingClientRect(), tw = t.offsetWidth || 44, x = r.left - h.left - tw - 8, y = r.top - h.top;
        if (r.left < tw + 10) { x = r.left - h.left; y = r.top - h.top - tw - 6; if (r.top < tw + 70) { x = r.right - h.left - tw - 6; y = r.bottom - h.top + 6; } }
        t.style.position = "absolute"; t.style.left = Math.round(x) + "px"; t.style.top = Math.round(y) + "px"; t.style.zIndex = 5;
      }
      if (window.ResizeObserver) { var ro203 = new ResizeObserver(function () { requestAnimationFrame(nutNgoai203); }); setTimeout(function () { var bx = svg.closest && svg.closest(".play-box"); if (bx) ro203.observe(bx); nutNgoai203(); }, 0); }
      setTimeout(nutNgoai203, 300); K.on(window, "resize", function () { setTimeout(nutNgoai203, 120); });
      return {
        destroy: function () { if (ro203) ro203.disconnect(); },
        reset: function () { if (ghost) ghost.remove(); ghost = null; n = 0; draw(); },
        count: function () { return n; }   // chỉ cho máy kiểm (kiem-play), không hiện ra màn
      };
    }
  });
})();
