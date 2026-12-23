/* 🎨 #172 B · kind "l5_dat_tinh_tp" – ĐẶT TÍNH SỐ THẬP PHÂN CÓ DẤU PHẨY (khuôn K49, "Claude đề xuất", bản thô).
   JSON: type decimal + layout "doc" + play {kind:"l5_dat_tinh_tp", a:"37,5", op:"+"|"−"|"×"|":", b:"8,26"}
   Cảnh (HTML): + và − : hai số đặt cột, DẤU PHẨY THẲNG CỘT; × : hai số căn phải (như SGK); vạch dọc–ngang LIỀN NHAU kiểu bảng đặt tính
   (chia: số bị chia | số chia, vạch dọc liền vạch ngang dưới số chia, thương dưới vạch).
   Ô kết quả: [phần nguyên] , [phần thập phân] – dấu phẩy in sẵn giữa hai ô (con chỉ gõ chữ số, bàn phím số dưới cùng).
   Kind tự giữ câu trả lời: getValue → "45,76" (phần thập phân trống → "45"); máy chủ chấm dạng decimal như cũ (so giá trị). */
(function () {
  "use strict";
  var el = UI.el;
  var CSS = ".play-l5-dat-tinh-tp .tp-bang{display:inline-block;font-size:1.6em;font-weight:800;color:var(--p-ink);background:#fff;border:3px solid var(--p-shelf);border-radius:16px;padding:.5em .9em;font-variant-numeric:tabular-nums}" +
    ".play-l5-dat-tinh-tp .tp-d{display:flex;justify-content:flex-end;align-items:center;white-space:pre;font-family:'Nunito',monospace;letter-spacing:.06em}" +
    ".play-l5-dat-tinh-tp .tp-op{width:1.2em;text-align:left;margin-right:auto} .play-l5-dat-tinh-tp .tp-vach{border-top:4px solid var(--p-ink);margin:.12em 0 .2em}" +
    ".play-l5-dat-tinh-tp .tp-phay{padding:0 .1em} .play-l5-dat-tinh-tp .tp-chia{display:grid;grid-template-columns:auto auto;align-items:start}" +
    ".play-l5-dat-tinh-tp .tp-chia .tp-bi{padding-right:.5em;border-right:4px solid var(--p-ink)} .play-l5-dat-tinh-tp .tp-chia .tp-so{padding:0 .3em .1em .5em;border-bottom:4px solid var(--p-ink)}" +
    ".play-l5-dat-tinh-tp .tp-chia .tp-thuong{grid-column:2;padding:.2em 0 0 .4em;display:flex;align-items:center}";
  function tach(s) { var p = String(s).split(","); return { n: p[0].replace(/\s/g, ""), t: p[1] || "" }; }
  Play.register("l5_dat_tinh_tp", {
    html: true, answer: true,
    build: function (K) {
      K.style("l5_dat_tinh_tp", CSS);
      var P = K.play, D = K.digits(), A = tach(P.a), B = tach(P.b), card = el("div.l2-card.tp-card"), bang = el("div.tp-bang");
      var tMax = Math.max(A.t.length, B.t.length), wN, wT;
      function so(x, canPhay) {   // chuỗi hiển thị; canPhay: thêm khoảng trống sau để phẩy thẳng cột
        var s = x.n + (x.t ? "," + x.t : ""); if (canPhay) { var thieu = tMax - x.t.length; s += (x.t ? "" : (tMax ? " " : "")) + new Array(thieu + 1).join(" "); } return s;
      }
      var ketQua = el("span.tp-kq");
      if (P.op === ":") {
        var g = el("div.tp-chia"); g.appendChild(el("div.tp-bi", so(A))); g.appendChild(el("div.tp-so", so(B))); g.appendChild(el("div")); var th = el("div.tp-thuong"); g.appendChild(th); bang.appendChild(g);
        wN = Math.max(1, A.n.length); wT = 3; ketQua = th;
      } else {
        var canPhay = P.op !== "×";
        var d1 = el("div.tp-d"); d1.appendChild(el("span.tp-op", "")); d1.appendChild(el("span", so(A, canPhay)));
        var d2 = el("div.tp-d"); d2.appendChild(el("span.tp-op", P.op === "−" ? "−" : P.op)); d2.appendChild(el("span", so(B, canPhay)));
        bang.appendChild(d1); bang.appendChild(d2); bang.appendChild(el("div.tp-vach"));
        var d3 = el("div.tp-d"); bang.appendChild(d3); ketQua = d3;
        wN = P.op === "×" ? A.n.length + B.n.length : Math.max(A.n.length, B.n.length) + (P.op === "+" ? 1 : 0); wT = P.op === "×" ? A.t.length + B.t.length : tMax;
      }
      ketQua.appendChild(D.cell("n", Math.max(1, wN))); ketQua.appendChild(el("span.tp-phay", ",")); ketQua.appendChild(D.cell("t", Math.max(1, wT)));
      if (typeof K.saved === "string" && K.saved !== "") { var sv = tach(K.saved); D.set("n", sv.n); D.set("t", sv.t); }   // quay lại câu / chữa bài: hiện câu trả lời đã có
      card.appendChild(bang); K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.5 });
      D.on(K.changed);
      return {
        getValue: function () { var n = D.value("n"), t = D.value("t"); if (n === "" && t === "") return ""; return (n || "0") + (t ? "," + t : ""); },
        isComplete: function () { return D.value("n") !== ""; }
      };
    }
  });
})();
