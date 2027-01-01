/* #213 (D120, Minh 30/12): MỌI KHUÔN IN RA GIẤY VẪN LÀM ĐƯỢC – bản in vẽ sẵn trạng thái cần thiết, đủ gợi ý, không cần kéo thả / bấm.
   Chỉ dùng ở màn cô (tu-tao-de.js – chupHinh / inHtml). Màn chơi của con không đổi.
   · play.__in = true khi dựng cảnh ẩn để chụp in → cảnh tự vẽ trạng thái in (balance: quả cân đã đặt lên đĩa, cân thăng bằng; ruler_drag: thước nằm sẵn
     dưới vật, vạch 0 thẳng đầu vật; duong_ngan: ghi số đo từng đoạn; l2_dien_bien: hiện đủ câu chuyện; máy số băng chuyền: thẻ đứng yên; fa_rem: rèm buông
     thấy cả đầu bạn cao lẫn giày; split_bar: thỏi vàng chia sẵn n phần theo lời đề).
   · giuNen(kind, node): cảnh mới #211 dùng data-bg cho cả trục số / thước đo góc / khung hộp – chỉ bỏ hình nền phủ cả khung, giữ phần có thông tin.
   · boNut(node): nút thao tác (mũi tên ▲▼◀▶, data-ov="nut-…") không in.
   · sua(q, hold): sửa trên bản dựng ẩn ngay trước khi chụp (kim phút đồng hồ quay kim, con trỏ trong ô, chữ thao tác…).
   · traLoi(q, coHinh, h) → chuỗi HTML phần trả lời thay cho mặc định (hoặc null = giữ mặc định). h = { e_, O, the_, uniq_ } từ tu-tao-de.js.
   · huongDan(q) → dòng nghiêng riêng (hoặc null) · loiDe(q) → lời đề cho giấy (bỏ câu chỉ đúng trên máy: "Tìm một túi để xem bên trong."). */
(function () {
  "use strict";
  var NEN_MOI = { nhay_lo_xo: 1, xoay_goc: 1, xep_khoi: 1, san_cot: 1, bd_cham: 1, luoi_di: 1 };
  var CHU = "ABCDEFGHIJ";
  function giuNen(kind, n) {
    if (!NEN_MOI[kind]) return false;
    var tg = (n.tagName || "").toLowerCase();
    if (tg !== "rect") return true;                       // trục số, vạch, số, thước đo góc, khung hộp nét đứt… → giữ
    var svg = n.ownerSVGElement, vb = svg && svg.viewBox && svg.viewBox.baseVal, W = vb && vb.width ? vb.width : 600;
    return !((+n.getAttribute("width") || 0) >= 0.85 * W);   // nền trời / cỏ / giấy phủ cả bề ngang → bỏ
  }
  function boNut(n) {
    var ov = n.getAttribute && n.getAttribute("data-ov") || "";
    return /^nut-/.test(ov) || n.hasAttribute && n.hasAttribute("data-nut");
  }
  function q$(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function sua(q, hd) {
    var P = q.play || {};
    if (P.kind === "l2_dong_quay") q$(hd, ".l2-dh-kim, .l2-dh-dau").forEach(function (e) { e.remove(); });   // giấy: con tự vẽ kim phút
    q$(hd, ".dcell.active").forEach(function (e) { e.classList.remove("active"); });   // ô đang chọn (viền vàng + con trỏ nhấp nháy) – giấy không có
  }
  function dai(items) { return (items || []).some(function (i) { return String(i.text || "").length > 12; }); }
  function traLoi(q, coHinh, h) {
    var P = q.play || {}, t = q.type, e_ = h.e_, O = h.O;
    /* #219: tam giác tổng (viết số vào vòng tròn trống trên hình), robot (viết mũi tên vào hàng ô vẽ sẵn), tangram (ghi số mảnh / tô màu trên hình) – không cần ô trả lời riêng */
    if (P.kind === "tam_giac_tong" || P.kind === "robot_lenh" || P.kind === "tangram") return "";
    /* K05B (truc_so_the có "tags", không nhãn ô): giấy → nối thẻ với vạch, không cần ô số (đáp án ô = chính số trên thẻ) */
    if (P.kind === "truc_so_the" && P.tags && (q.blanks || []).every(function (b) { return !b.label && !b.before; })) return "";
    /* K28B (l2_dau có hình đồ vật trong dòng): mỗi dòng = hình nhỏ + tên đồ vật + ô; thẻ = tên các khối (không phải chắc chắn / có thể) */
    if (P.kind === "l2_dau" && (P.dong || []).some(function (r) { return r.some(function (x) { return x && typeof x === "object" && x.svg; }); })) {
      var sl = q.slots || [], k = 0;
      var rows = (P.dong || []).map(function (r) {
        var hinh = "", o = 0;
        r.forEach(function (x) { if (x && typeof x === "object" && x.svg) hinh += '<span class="vh213">' + String(x.svg).replace(/<script[\s\S]*?<\/script>/gi, "") + "</span>"; else if (x && typeof x === "object") o++; });
        var ten = sl[k] ? e_(sl[k].label) : ""; k += Math.max(1, o);
        return '<div class="ansrow r213">' + hinh + '<span class="tn213">' + ten + ":</span> " + O + "</div>";
      }).join("");
      return '<div class="ans">' + rows + "</div>" + h.the_(h.uniq_((q.items || []).map(function (i) { return e_(i.text); })));
    }
    /* #214 K43B: bản in = chọn đáp án – hình vẽ 4 ống A–D (xoay_goc play.lc), con khoanh chữ */
    if (P.kind === "xoay_goc" && Array.isArray(P.lc) && P.lc.length) return '<div class="abcd four">' + P.lc.map(function (_, i) { return '<span class="pill"><b>' + CHU[i] + "</b>Ống " + CHU[i] + "</span>"; }).join("") + "</div>";
    /* #214 K33B: trên app rót thật; bản in = thẻ việc (play.buoc) đánh chữ A, B, C… – con viết chữ vào ô theo thứ tự */
    if (P.kind === "l2_dong_nuoc" && Array.isArray(P.buoc) && P.buoc.length) {
      return '<div class="cards c213">' + P.buoc.map(function (i, j) { return '<span class="card"><b>' + CHU[j] + ".</b> " + e_(i.text) + "</span>"; }).join("") + "</div>" +
        '<div class="orow">' + P.buoc.map(function () { return O; }).join('<span class="lt">→</span>') + "</div>";
    }
    /* #214 K34B: thẻ có hình vật (túi / bình / dây màu) + số đo – in hình + số đo + chữ A, B, C… */
    if (t === "order" && (q.items || []).some(function (i) { return i.svg; })) {
      return '<div class="cards">' + (q.items || []).map(function (i, j) { return '<span class="card cv214"><b>' + CHU[j] + ".</b>" + (i.svg ? '<span class="cs">' + String(i.svg).replace(/<script[\s\S]*?<\/script>/gi, "") + "</span>" : "") + (i.trong ? "" : e_(i.text)) + "</span>"; }).join("") + "</div>" +   /* #215: số đo đã nằm trong hình túi / bình */
        '<div class="orow">' + (q.items || []).map(function () { return O; }).join('<span class="lt">→</span>') + "</div>";
    }
    /* thứ tự / xếp việc có thẻ dài (K33B đong nước, K34B xếp số đo): thẻ đánh chữ A, B, C… – con viết chữ vào ô */
    if (t === "order" && dai(q.items)) {
      return '<div class="cards c213">' + (q.items || []).map(function (i, j) { return '<span class="card"><b>' + CHU[j] + ".</b> " + e_(i.text) + "</span>"; }).join("") + "</div>" +
        '<div class="orow">' + (q.items || []).map(function () { return O; }).join('<span class="lt">→</span>') + "</div>";
    }
    /* xếp hình vào giỏ (K43 góc): mỗi hình có chữ A, B, C… để viết vào giỏ */
    if (t === "sortbaskets" && (q.items || []).some(function (i) { return i.svg; })) {
      return '<div class="cards">' + (q.items || []).map(function (i, j) { return '<span class="card cs213">' + (i.svg ? '<span class="cs">' + String(i.svg).replace(/<script[\s\S]*?<\/script>/gi, "") + "</span>" : e_(i.text)) + "<b>" + CHU[j] + "</b></span>"; }).join("") + "</div>" +
        (q.baskets || []).map(function (b) { return '<div class="ansrow">' + e_(b.label) + ': <span class="dots w"></span></div>'; }).join("");
    }
    return null;
  }
  function huongDan(q) {
    var P = q.play || {}, t = q.type;
    if (P.kind === "truc_so_the" && P.tags) return "Nối mỗi thẻ số với đúng vạch trên trục số.";
    if (P.kind === "tam_giac_tong") return "Viết số vào các vòng tròn trống (chọn trong các thẻ số bên cạnh).";   /* #219 */
    if (P.kind === "robot_lenh") return "Viết các mũi tên ↑ ↓ ← → vào hàng ô dưới lưới: mỗi mũi tên robot đi một ô.";
    if (P.kind === "tangram") return "Ghi số của mảnh ghép (hoặc tô cùng màu) vào đúng chỗ trong hình.";
    if (P.kind === "xoay_goc" && Array.isArray(P.lc) && P.lc.length) return "Ống phóng nào đặt đúng? Khoanh vào chữ của ống đó.";   /* #214: bản in chọn đáp án */
    if (P.kind === "xoay_goc") return "Vẽ ống phóng theo đúng góc trên thước đo góc, rồi viết số đo góc vào ô trống.";
    if (P.kind === "ruler_drag") return "Đọc số đo trên thước, rồi viết vào ô trống.";
    if (P.kind === "balance") return "Cân đang thăng bằng. Viết đáp án vào ô trống.";
    if (P.kind === "l2_dong_nuoc" && Array.isArray(P.buoc) && P.buoc.length) return "Xếp các việc theo thứ tự: viết chữ của các thẻ vào ô.";   /* #214 */
    if (t === "order" && (q.items || []).some(function (i) { return i.svg; })) return "Viết chữ của các thẻ vào ô theo đúng thứ tự.";   /* #214 */
    if (t === "order" && dai(q.items)) return "Viết chữ của các thẻ vào ô theo đúng thứ tự.";
    if (t === "sortbaskets" && (q.items || []).some(function (i) { return i.svg; })) return "Viết chữ dưới mỗi hình vào đúng chỗ chấm.";
    return null;
  }
  function loiDe(q) {
    return String(q.prompt || "").replace(/\s*Tìm một túi để xem bên trong\.?/g, "").replace(/\s*Mở (một )?túi để xem( bên trong)?\.?/g, "");
  }
  var CSS = ".r213{display:flex;align-items:center;gap:8px}.vh213 svg{width:46px;height:46px;display:block}.tn213{font-weight:700;min-width:130px}" +
    ".c213{flex-direction:column;align-items:flex-start}.c213 .card{max-width:560px;text-align:left}.c213 .card b{margin-right:4px}" +
    ".cv214{display:inline-flex;align-items:center;gap:6px}.cv214 .cs svg{width:46px;height:46px;display:block}.cv214 .cs svg[data-trong215]{width:78px;height:78px}" +   /* #214 · #215 số đo trong hình: in to hơn */
    ".cs213{display:inline-flex;flex-direction:column;align-items:center;gap:2px}.cs213 b{font-size:15px}";
  var CHUP_LAI = { l4_thuoc_goc: 1 }, TO = { l4_thuoc_goc: 340, xoay_goc: 300 };
  window.In213 = { CHUP_LAI: CHUP_LAI, TO: TO, giuNen: giuNen, boNut: boNut, sua: sua, traLoi: traLoi, huongDan: huongDan, loiDe: loiDe, CSS: CSS };
})();
