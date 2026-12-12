/* 🎨 #43B → #45B · kind "picture" – tranh minh họa đứng yên (không kéo thả). DAC-TA "Câu 20" (Minh 14:28, 14:49, 15:39; mẫu mau-tro-choi.html Q20 bản 7).
   play: {kind:"picture", scene:"hai-dong-bi"}
   · "hai-dong-bi" (câu 20): 2 bạn nhỏ, KHÔNG ghi tên, nét TRANH TRUYỆN IN PHẲNG THẬP NIÊN 60 (Minh 15:39: bản trước "generic" → đổi hẳn):
     mảng màu phẳng không viền, đầu to, mắt chấm nhỏ đặt thấp, má hồng, chân que đen, áo kẻ sọc / váy chấm bi, dáng hơi nghiêng.
     Bạn thứ nhất một đống bi to, bạn thứ hai đống nhỏ hơn một chút. Bi tròn chồng thành đống, viền SẪM cùng màu (không viền trắng);
     không đếm được từng viên, không ghi số.
   · góc trên TRÁI để trống cho nút ↻; 2 bạn và 2 đống bi không đè lên nhau (đống bi = vật chồng có chủ ý, data-ovok).
   (Ticket #43 gọi câu 20 là "jar_take" – bản lấy bớt bi trong hũ đã bị Minh bỏ 14:28 → dùng kind "picture" theo DAC-TA.) */
(function () {
  "use strict";
  var BC = ["green", "cyan", "coral", "yel", "lilac"];
  var CSS =
    ".play-picture{--pc-ink:#2b1d3a;--pc-skin:#F2C7A5}" +
    ".play-picture .pc-ink{fill:var(--pc-ink)} .play-picture .pc-skin{fill:var(--pc-skin)} .play-picture .pc-shadow{fill:#000;opacity:.08}" +
    ".play-picture .pc-leg{stroke:var(--pc-ink)} .play-picture .pc-arm{stroke:var(--pc-skin)} .play-picture .pc-sleeve{stroke:var(--c-coral)}" +
    ".play-picture .pc-shirt{fill:var(--c-coral)} .play-picture .pc-stripe{fill:var(--c-yel)} .play-picture .pc-dress{fill:var(--c-cyan)} .play-picture .pc-dot{fill:var(--c-white);opacity:.85}" +
    ".play-picture .pc-cheek{fill:var(--c-coral);opacity:.55} .play-picture .pc-mouth{stroke:var(--pc-ink)}" +
    ".play-picture .pc-grass{fill:color-mix(in srgb,var(--c-green) 20%,var(--c-white))}" +
    ".play-picture .pc-bi-green{fill:var(--c-green);stroke:var(--c-green-d)} .play-picture .pc-bi-cyan{fill:var(--c-cyan);stroke:color-mix(in srgb,var(--c-cyan) 55%,#1d5f80)}" +
    ".play-picture .pc-bi-coral{fill:var(--c-coral);stroke:var(--c-coral-d)} .play-picture .pc-bi-yel{fill:var(--c-yel);stroke:var(--c-yel-d)}" +
    ".play-picture .pc-bi-lilac{fill:var(--p-bag);stroke:var(--p-bag-d)} .play-picture .pc-shine{fill:var(--c-white);opacity:.6}";

  function L(x1, y1, x2, y2, cls, w) { return '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  /* một bạn nhỏ – mảng màu phẳng, không viền (mẫu bản 7) */
  function kid(x, y, girl, clipId) {
    var m = '<g data-ov="' + (girl ? "ban2" : "ban1") + '" transform="translate(' + x + " " + y + ") rotate(" + (girl ? 5 : -6) + ')">';
    m += '<ellipse class="pc-shadow" cx="0" cy="150" rx="34" ry="6"/>';
    m += L(-10, 100, -13, 146, "pc-leg", 5) + L(10, 100, 14, 146, "pc-leg", 5);
    m += '<ellipse class="pc-ink" cx="-17" cy="148" rx="9" ry="5"/><ellipse class="pc-ink" cx="19" cy="148" rx="9" ry="5"/>';
    if (girl) {
      m += L(-14, 52, -42, 22, "pc-arm", 6) + '<circle class="pc-skin" cx="-43" cy="19" r="6"/>' + L(14, 54, 36, 88, "pc-arm", 6);
      m += '<path class="pc-dress" d="M0 40 L40 108 Q0 116 -40 108Z"/>';
      [[-14, 82], [10, 70], [22, 96], [-24, 100], [0, 100], [-4, 62]].forEach(function (c) { m += '<circle class="pc-dot" cx="' + c[0] + '" cy="' + c[1] + '" r="4"/>'; });
      m += '<rect class="pc-skin" x="-6" y="30" width="12" height="12"/>';
      m += '<circle class="pc-ink" cx="-26" cy="-26" r="13"/><circle class="pc-ink" cx="26" cy="-26" r="13"/>';
      m += '<ellipse class="pc-skin" cx="0" cy="2" rx="33" ry="31"/>';
      m += '<path class="pc-ink" d="M-35 14 Q-38 -34 0 -32 Q38 -34 35 14 L28 14 L26 -6 L-26 -6 L-28 14Z"/>';
    } else {
      m += L(-18, 56, -30, 96, "pc-sleeve", 8) + '<circle class="pc-skin" cx="-31" cy="100" r="6"/>';
      m += L(18, 56, 40, 34, "pc-sleeve", 8) + '<circle class="pc-skin" cx="43" cy="31" r="6"/>';
      m += '<clipPath id="' + clipId + '"><path d="M-24 46 H24 L28 104 H-28Z"/></clipPath>';
      m += '<g clip-path="url(#' + clipId + ')"><rect class="pc-shirt" x="-30" y="40" width="60" height="70"/>';
      for (var i = 0; i < 4; i++) m += '<rect class="pc-stripe" x="-30" y="' + (54 + i * 14) + '" width="60" height="6"/>';
      m += "</g>";
      m += '<rect class="pc-skin" x="-6" y="34" width="12" height="14"/>';
      m += '<ellipse class="pc-skin" cx="0" cy="6" rx="34" ry="30"/>';
      m += '<path class="pc-ink" d="M-35 8 Q-36 -30 0 -28 Q36 -30 35 8 Q20 -6 6 -2 L0 -10 L-6 -2 Q-20 -6 -35 8Z"/>';
    }
    var ey = girl ? 12 : 14;
    m += '<circle class="pc-ink" cx="-9" cy="' + ey + '" r="3.2"/><circle class="pc-ink" cx="9" cy="' + ey + '" r="3.2"/>';
    m += '<circle class="pc-cheek" cx="-19" cy="' + (ey + 9) + '" r="6"/><circle class="pc-cheek" cx="19" cy="' + (ey + 9) + '" r="6"/>';
    m += '<path class="pc-mouth" fill="none" stroke-width="2.2" stroke-linecap="round" d="M-4 ' + (ey + 12) + " Q0 " + (ey + 16) + " 4 " + (ey + 12) + '"/>';
    return m + "</g>";
  }
  function heap(cx, base, n, name) {   // đống bi chồng lên nhau – hàng dưới dài, lên trên ngắn dần
    var B = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2), k = 0, m = '<g data-ov="' + name + '" data-ovok="' + name + '">';
    for (var row = 0; k < n; row++) {
      var per = B - row;
      for (var i = 0; i < per && k < n; i++, k++) {
        var x = cx - (per - 1) * 8.5 + i * 17 + Math.sin(k * 2.3) * 2, y = base - row * 14 + Math.cos(k * 1.7) * 2, c = BC[(k * 7) % 5];
        m += '<circle class="pc-bi-' + c + '" stroke-width="2.5" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11"/><circle class="pc-shine" cx="' + (x - 3.5).toFixed(1) + '" cy="' + (y - 3.5).toFixed(1) + '" r="3"/>';
      }
    }
    return m + "</g>";
  }
  var SCENES = {
    "hai-dong-bi": { W: 600, H: 380, mk: function (K) {
      return '<rect data-bg="1" x="0" y="0" width="600" height="380" style="fill:var(--p-paper)"/><rect data-bg="1" class="pc-grass" x="0" y="300" width="600" height="80"/>' +
        kid(70, 168, false, K.uid("pcclip")) + kid(386, 168, true) + heap(232, 322, 52, "bi1") + heap(512, 322, 37, "bi2");
    } }
  };
  Play.register("picture", {
    W: 600, H: 380,
    build: function (K) {
      var S = SCENES[K.play.scene || "hai-dong-bi"];
      if (!S) throw new Error("không có tranh " + K.play.scene);
      K.style("picture", CSS);
      var g = K.el("g", {}, K.svg); g.innerHTML = S.mk(K);
      return { reset: function () {} };   // tranh đứng yên: ↻ không có gì để đưa về
    }
  });
})();
