/* 🎨 #172 B · kind "l5_dat_tinh_gio" – ĐẶT TÍNH SỐ ĐO THỜI GIAN (khuôn K46, "Claude đề xuất", bản thô).
   JSON: type time + layout "doc" + play {kind:"l5_dat_tinh_gio", a:[giờ, phút], op:"+"|"−"|"×"|":", b:[giờ, phút]|null, k:số|null}
   Cảnh (HTML): bảng đặt tính hai cột GIỜ | PHÚT, vạch ngang liền dưới số thứ hai (+ −) hoặc dưới thừa số (×); phép chia viết một dòng.
   Dòng kết quả: ô [giờ] giờ [phút] phút ngay dưới vạch, thẳng cột; bàn phím số dưới cùng (bộ ô số chung K.digits()).
   Kind tự giữ câu trả lời: getValue → {h, m} (đúng định dạng dạng time #111, máy chủ chấm như cũ); isComplete khi cả hai ô có số.
   Dòng nháp "nhớ / đổi 1 giờ = 60 phút" để con tự ghi: ô nháp nhỏ trên cột phút, không chấm.
   #174: play.don = ["phút", "giây"] → bảng PHÚT | GIÂY (nhớ 1 phút = 60 giây); mặc định ["giờ", "phút"]. Giá trị vẫn {h, m} (h = đơn vị lớn). */
(function () {
  "use strict";
  var el = UI.el;
  var CSS = ".play-l5-dat-tinh-gio .dg-bang{display:inline-grid;grid-template-columns:2.2em 3.2em 2.6em 3.2em 3em;align-items:center;row-gap:.25em;font-size:1.5em;font-weight:800;color:var(--p-ink);background:#fff;border:3px solid var(--p-shelf);border-radius:16px;padding:.5em .8em}" +
    ".play-l5-dat-tinh-gio .dg-so{text-align:right;font-variant-numeric:tabular-nums} .play-l5-dat-tinh-gio .dg-dv{font-size:.7em;color:var(--p-hint);padding-left:.25em}" +
    ".play-l5-dat-tinh-gio .dg-op{text-align:center} .play-l5-dat-tinh-gio .dg-vach{grid-column:1/6;height:0;border-top:4px solid var(--p-ink);margin:.1em 0}" +
    ".play-l5-dat-tinh-gio .dg-o{justify-self:end} .play-l5-dat-tinh-gio .dg-nhap{grid-column:4/5;justify-self:end;width:2.4em;font:inherit;font-size:.55em;text-align:center;border:2px dashed var(--p-hint);border-radius:8px;color:var(--p-hint)}" +
    ".play-l5-dat-tinh-gio .dg-dong{grid-column:1/6;font-size:.95em;text-align:center;padding:.1em 0 .2em}";
  Play.register("l5_dat_tinh_gio", {
    html: true, answer: true,
    build: function (K) {
      K.style("l5_dat_tinh_gio", CSS);
      var P = K.play, D = K.digits(), card = el("div.l2-card.dg-card"), bang = el("div.dg-bang"), DV = P.don || ["giờ", "phút"];
      function hang(op, h, m) { bang.appendChild(el("span.dg-op", op || "")); bang.appendChild(el("span.dg-so", String(h))); bang.appendChild(el("span.dg-dv", DV[0])); bang.appendChild(el("span.dg-so", String(m))); bang.appendChild(el("span.dg-dv", DV[1])); }
      var nhap = el("input.dg-nhap", { type: "text", inputmode: "numeric", "aria-label": "nháp (không chấm)", maxlength: "3", placeholder: "nhớ" });
      bang.appendChild(el("span")); bang.appendChild(el("span")); bang.appendChild(el("span")); bang.appendChild(nhap); bang.appendChild(el("span"));
      if (P.op === ":") bang.appendChild(el("div.dg-dong", P.a[0] + " " + DV[0] + " " + P.a[1] + " " + DV[1] + " : " + P.k));
      else { hang("", P.a[0], P.a[1]); if (P.op === "×") { bang.appendChild(el("span.dg-op", "×")); bang.appendChild(el("span.dg-so", String(P.k))); bang.appendChild(el("span")); bang.appendChild(el("span")); bang.appendChild(el("span")); } else hang(P.op, P.b[0], P.b[1]); }
      bang.appendChild(el("div.dg-vach"));
      bang.appendChild(el("span.dg-op", P.op === ":" ? "=" : ""));
      var oh = D.cell("h", 2, "dg-o"), om = D.cell("m", 2, "dg-o");
      bang.appendChild(oh); bang.appendChild(el("span.dg-dv", DV[0])); bang.appendChild(om); bang.appendChild(el("span.dg-dv", DV[1]));
      card.appendChild(bang); K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.5 });
      D.on(K.changed);
      return {
        getValue: function () { return { h: D.value("h"), m: D.value("m") }; },
        isComplete: function () { return D.value("h") !== "" && D.value("m") !== ""; }
      };
    }
  });
})();
