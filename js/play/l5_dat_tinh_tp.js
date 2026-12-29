/* 🎨 #172 B · kind "l5_dat_tinh_tp" – ĐẶT TÍNH SỐ THẬP PHÂN CÓ DẤU PHẨY (khuôn K49, "Claude đề xuất", bản thô).
   JSON: type decimal + layout "doc" + play {kind:"l5_dat_tinh_tp", a:"37,5", op:"+"|"−"|"×"|":", b:"8,26"}
   Cảnh (HTML): + và − : hai số đặt cột, DẤU PHẨY THẲNG CỘT; × : hai số căn phải (như SGK); vạch dọc–ngang LIỀN NHAU kiểu bảng đặt tính
   (chia: số bị chia | số chia, vạch dọc liền vạch ngang dưới số chia, thương dưới vạch).
   Ô kết quả: [phần nguyên] , [phần thập phân] – dấu phẩy in sẵn giữa hai ô (con chỉ gõ chữ số, bàn phím số dưới cùng).
   Kind tự giữ câu trả lời: getValue → "45,76" (phần thập phân trống → "45"); máy chủ chấm dạng decimal như cũ (so giá trị).
   #174 (Minh 24/12 K49 "Dấu chưa thẳng hàng dấu"): + và −: bảng LƯỚI 4 cột [dấu phép | phần nguyên | phẩy | phần thập phân] – mọi chữ số cùng bề rộng (ch),
   phần nguyên căn phải, phần thập phân căn trái → dấu phẩy của hai số VÀ của dòng kết quả nằm trên cùng một cột; dấu + / − cùng một cột.
   ×: căn phải như SGK, ô thập phân của kết quả rộng đúng số chữ số → mép phải thẳng với hai thừa số. */
(function () {
  "use strict";
  var el = UI.el;
  var CSS = ".play-l5-dat-tinh-tp .tp-bang{display:inline-block;font-size:1.6em;font-weight:800;color:var(--p-ink);background:#fff;border:3px solid var(--p-shelf);border-radius:16px;padding:.5em .9em;font-variant-numeric:tabular-nums}" +
    ".play-l5-dat-tinh-tp .tp-d{display:flex;justify-content:flex-end;align-items:center;white-space:pre;font-family:'Nunito',monospace;letter-spacing:.06em}" +
    ".play-l5-dat-tinh-tp .tp-op{width:1.2em;text-align:left;margin-right:auto} .play-l5-dat-tinh-tp .tp-vach{border-top:4px solid var(--p-ink);margin:.12em 0 .2em}" +
    ".play-l5-dat-tinh-tp .tp-phay{padding:0 .1em} .play-l5-dat-tinh-tp .tp-chia{display:grid;grid-template-columns:auto auto;align-items:start}" +
    ".play-l5-dat-tinh-tp .tp-chia .tp-bi{padding-right:.5em;border-right:4px solid var(--p-ink)} .play-l5-dat-tinh-tp .tp-chia .tp-so{padding:0 .3em .1em .5em;border-bottom:4px solid var(--p-ink)}" +
    ".play-l5-dat-tinh-tp .tp-chia .tp-thuong{grid-column:2;padding:.2em 0 0 .4em;display:flex;align-items:center}" +
    /* #209 (Minh 29/12 tối K49 "phép chia vẽ chưa chuẩn"): đặt tính chia như SGK Toán VN – vạch DỌC dài từ trên xuống hết phần làm tính dưới số bị chia,
       vạch NGANG chỉ dưới số chia (ngắn, đúng bề rộng số chia / thương), thương ngay dưới vạch ngang; dưới số bị chia để trống chỗ làm tính. */
    ".play-l5-dat-tinh-tp .tp-chia.sgk209{grid-template-rows:auto auto}.play-l5-dat-tinh-tp .tp-chia.sgk209 .tp-bi{grid-row:1 / span 2;padding:0 .45em 2.6em 0;align-self:stretch}" +
    ".play-l5-dat-tinh-tp .tp-chia.sgk209 .tp-so{justify-self:stretch;padding:0 .25em .08em .45em}.play-l5-dat-tinh-tp .tp-chia.sgk209 .tp-thuong{grid-row:2;padding:.25em 0 0 .45em}" +
    ".play-l5-dat-tinh-tp .tp-luoi{display:grid;grid-template-columns:1.1em calc(var(--wn) + .3em + 6px) .3em calc(var(--wt) + .3em + 6px);align-items:center;column-gap:.08em;row-gap:.1em;font-family:'Nunito',monospace;font-variant-numeric:tabular-nums}" +
    ".play-l5-dat-tinh-tp .tp-luoi .tp-n{text-align:right;padding-right:calc(.15em + 3px)}.play-l5-dat-tinh-tp .tp-luoi .tp-t{text-align:left;padding-left:calc(.15em + 3px)}.play-l5-dat-tinh-tp .tp-luoi .tp-phay{padding:0;text-align:center}" +
    ".play-l5-dat-tinh-tp .tp-luoi .tp-vach2{grid-column:1 / -1;border-top:4px solid var(--p-ink);margin:.1em 0 .15em}" +
    ".play-l5-dat-tinh-tp .tp-cn,.play-l5-dat-tinh-tp .tp-ct{min-width:0!important;box-sizing:content-box;padding:0 .15em!important;border-width:3px!important;font-size:1em!important;font-variant-numeric:tabular-nums;letter-spacing:0;min-height:1.35em}" +
    ".play-l5-dat-tinh-tp .tp-luoi .tp-cn{width:var(--wn);justify-content:flex-end;justify-self:end}.play-l5-dat-tinh-tp .tp-luoi .tp-ct{width:var(--wt);justify-content:flex-start;justify-self:start}" +
    ".play-l5-dat-tinh-tp .tp-d>span:last-child:not(.tp-ct){padding-right:calc(.15em + 3px)}.play-l5-dat-tinh-tp .tp-d .tp-ct{justify-content:flex-start}.play-l5-dat-tinh-tp .tp-d .tp-cn{justify-content:flex-end}";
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
        var g = el("div.tp-chia.sgk209"); g.appendChild(el("div.tp-bi", so(A))); g.appendChild(el("div.tp-so", so(B))); var th = el("div.tp-thuong"); g.appendChild(th); bang.appendChild(g);
        wN = Math.max(1, A.n.length); wT = 3; ketQua = th;
      } else if (P.op !== "×") {   // + −: lưới thẳng cột theo dấu phẩy
        wN = Math.max(A.n.length, B.n.length) + (P.op === "+" ? 1 : 0); wT = tMax;
        var luoi = el("div.tp-luoi"); luoi.style.setProperty("--wn", wN + "ch"); luoi.style.setProperty("--wt", Math.max(1, wT) + "ch");
        [[A, ""], [B, P.op === "−" ? "−" : P.op]].forEach(function (r) {
          luoi.appendChild(el("span.tp-op", r[1])); luoi.appendChild(el("span.tp-n", r[0].n)); luoi.appendChild(el("span.tp-phay", r[0].t ? "," : "")); luoi.appendChild(el("span.tp-t", r[0].t));
        });
        luoi.appendChild(el("span.tp-vach2"));
        var cN = D.cell("n", Math.max(1, wN)), cT = D.cell("t", Math.max(1, wT)); cN.classList.add("tp-cn"); cT.classList.add("tp-ct");
        luoi.appendChild(el("span.tp-op", "")); luoi.appendChild(cN); luoi.appendChild(el("span.tp-phay", ",")); luoi.appendChild(cT);
        bang.appendChild(luoi); ketQua = null;
      } else {   // ×: căn phải như SGK
        var d1 = el("div.tp-d"); d1.appendChild(el("span.tp-op", "")); d1.appendChild(el("span", so(A, false)));
        var d2 = el("div.tp-d"); d2.appendChild(el("span.tp-op", "×")); d2.appendChild(el("span", so(B, false)));
        bang.appendChild(d1); bang.appendChild(d2); bang.appendChild(el("div.tp-vach"));
        var d3 = el("div.tp-d"); bang.appendChild(d3); ketQua = d3;
        wN = A.n.length + B.n.length; wT = A.t.length + B.t.length;
      }
      if (ketQua) {
        var kN = D.cell("n", Math.max(1, wN)), kT = D.cell("t", Math.max(1, wT)); kN.classList.add("tp-cn"); kT.classList.add("tp-ct");
        kN.style.width = Math.max(1, wN) + "ch"; kT.style.width = Math.max(1, wT) + "ch";
        ketQua.appendChild(kN); ketQua.appendChild(el("span.tp-phay", ",")); ketQua.appendChild(kT);
      }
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
