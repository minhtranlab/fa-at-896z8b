/* #171 · Màn "Giáo viên tự tạo đề" – bản THÔ theo thiet-ke/co-tu-tao-de/CHOT.md (#168, bố cục A "Hai cột").
   Máy chủ: Code.gs 4.17 khối D (+ SinhCau.gs). Trình duyệt chỉ nhận tên kỹ năng, chủ đề, Mức 1–4 và câu ĐÃ SINH (D106) – không có luật mức / code sinh ở đây.
   Máy chủ chưa có 4.17 → mọi màn báo "Tạo đề chưa bật", không lỗi.
   Dùng: TuTaoDe.deCuaToi(host, ctx) · TuTaoDe.trinhTao(host, ctx, id|null, goiY?) · TuTaoDe.deGv(host, ctx)   ctx = {token, user, go(hash)} */
(function () {
  "use strict";
  var el = UI.el, MAX_CAU = 30, LOP = [["TTH", "Tiền tiểu học"], ["1", "Lớp 1"], ["2", "Lớp 2"], ["3", "Lớp 3"], ["4", "Lớp 4"], ["5", "Lớp 5"]];
  var HK = [["HK1", "Học kỳ 1"], ["HK2", "Học kỳ 2"], ["CN", "Cả năm"]];
  var KN = null;   // danh sách kỹ năng (nhớ trong phiên trang)
  /* #196 (D114): độ khó = Mức 1–4 (bỏ chữ A–D), thanh kéo Dễ → Rất khó; số câu mặc định 10, nút − / +; giới hạn 10 đề/tuần GIẤU – chạm mới báo */
  var MUC_TEN = ["Dễ", "Vừa", "Khó", "Rất khó"], SO_CAU_MD = 10, SO_CAU_MIN = 1, NHAP_MOI = "apptest.tutao.nhap.moi";
  function hkCua(lop, hk) { return lop === "TTH" ? "CN" : hk; }   // Tiền tiểu học chỉ có "Cả năm"
  function lopMd(g) { g = String(g || ""); if (LOP.some(function (p) { return p[0] === g; })) return g; if (g === "10") return "TTH"; return /^[1-5]\d$/.test(g) ? g.charAt(0) : "2"; }   // lớp theo chặng (mã 10…52) → lớp gần nhất; chặng tính sau (D114)
  function tuanMsg(n) { return "Bạn đã tạo đủ " + (n || 10) + " đề trong tuần này. Tuần sau tạo tiếp nhé."; }
  var CSS = ".td-wrap{max-width:1180px;margin:0 auto;padding:12px 14px 40px}.td-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 14px}.td-h h1{font-size:22px;margin:0}" +
    ".td-pill{background:#FFF4D6;border:2px solid #361D46;border-radius:999px;padding:3px 12px;font-weight:800;font-size:14px}.td-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}" +
    ".td-card{background:#fff;border:2px solid #DCD8F0;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px;cursor:pointer}.td-card:hover{border-color:#361D46}.td-card b{font-size:16px}" +
    ".td-new{border-style:dashed;align-items:center;justify-content:center;min-height:110px;font-weight:800;font-size:17px;color:#361D46}.td-muted{color:#6b6080;font-size:13px}" +
    ".td-two{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(280px,1fr);gap:14px}@media (max-width:860px){.td-two{grid-template-columns:1fr}}" +
    ".td-box{background:#fff;border:2px solid #DCD8F0;border-radius:16px;padding:12px}.td-box h2{font-size:16px;margin:0 0 8px}.td-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}" +
    ".td-chip{border:2px solid #361D46;border-radius:999px;background:#fff;padding:5px 12px;font:800 14px Nunito,Arial,sans-serif;color:#361D46;cursor:pointer}.td-chip[aria-pressed=true]{background:#361D46;color:#fff}.td-chip:disabled{opacity:.4;cursor:default}" +
    /* #211 (D119): chọn cách hỏi – thẻ có ảnh nhỏ */
    ".td-cach{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}.td-cach .td-chip{display:flex;flex-direction:column;align-items:center;gap:4px;border-radius:14px;padding:5px 8px;max-width:132px;text-align:center;line-height:1.15}.td-cach img{width:116px;height:72px;object-fit:cover;border-radius:8px;border:1px solid #DCD8F0;background:#F4F2FB;display:block}.td-cach .td-tron{justify-content:center;min-height:72px}" +
    ".td-cd{border-top:1px solid #eee;padding:6px 0}.td-cd>button{background:none;border:0;font:800 15px Nunito,Arial,sans-serif;color:#361D46;cursor:pointer;padding:4px 0;width:100%;text-align:left}" +
    ".td-kn{display:flex;justify-content:space-between;gap:8px;width:100%;text-align:left;background:#F7F5FC;border:2px solid transparent;border-radius:10px;padding:6px 10px;margin:4px 0;font:700 14px Nunito,Arial,sans-serif;cursor:pointer}.td-kn[aria-pressed=true]{border-color:#3B82C4;background:#E3F1FB}" +
    /* #176 (CON-MO #171B "câu mẫu cột trái chữ to – chỉnh theo mau-co-tu-tao-de.html"): thẻ câu mẫu nền xanh đêm như màn con, lời đề ≈ 19px, không bàn phím, "Đáp án" nằm trong thẻ */
    ".td-stage{border:0;border-radius:14px;padding:14px 16px 10px;min-height:96px;background:#0E0B2E;color:#fff;overflow:hidden;position:relative}.td-stage .stage-inner{zoom:.42}" +
    ".td-stage .q-prompt,.td-stage .doc-txt,.td-stage .c20-ansline,.td-stage .dm-row,.td-stage .dm-txt{color:#fff}.td-stage .keypad,.td-stage .ans-pad,.td-stage .play-tools,.td-stage .canh-tools{display:none!important}.td-stage .td-muted{color:#C9C3E6}" +
    ".td-da-in{border-top:1px solid rgba(255,255,255,.18);margin-top:10px;padding-top:8px;font:700 13px Nunito,Arial,sans-serif;color:#C9C3E6}.td-da-in b{color:#fff}" +
    ".td-da{font-weight:800;color:#2f7f5c;margin:6px 0}.td-btn{border:2px solid #361D46;border-radius:12px;background:#FCB515;padding:7px 14px;font:800 14px Nunito,Arial,sans-serif;color:#361D46;cursor:pointer}.td-btn.ph{background:#fff}.td-btn:disabled{opacity:.45;cursor:default}" +
    ".td-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:70vh;overflow:auto}.td-it{display:flex;align-items:center;gap:6px;border:2px solid #DCD8F0;border-radius:12px;padding:6px 8px;background:#fff}.td-it.on{border-color:#3B82C4;background:#E3F1FB}" +
    ".td-it .n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#361D46;color:#fff;font-weight:800;font-size:13px;flex:none}.td-it .t{flex:1;min-width:0;font-size:13px;line-height:1.3;cursor:pointer}.td-it .t b{display:block;font-size:14px}" +
    ".td-it button{border:0;background:#F3EEF6;border-radius:8px;width:28px;height:28px;cursor:pointer;font-weight:800}.td-it .keo{cursor:grab;background:none}.td-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#fff;border:2px solid #DCD8F0;border-radius:16px;padding:8px 10px;margin-bottom:12px}" +
    ".td-top input{font:800 18px Nunito,Arial,sans-serif;border:0;border-bottom:2px dashed #DCD8F0;min-width:180px;flex:1;padding:4px}.td-tu textarea{width:100%;min-height:64px;font:15px Nunito,Arial,sans-serif;border:2px solid #DCD8F0;border-radius:10px;padding:6px}" +
    ".td-tu input[type=text]{font:15px Nunito,Arial,sans-serif;border:2px solid #DCD8F0;border-radius:8px;padding:4px 8px}.td-veil{position:fixed;inset:0;background:rgba(30,16,40,.55);z-index:60;display:grid;place-items:center;padding:12px}" +
    ".td-modal{background:#fff;border-radius:18px;padding:16px;max-width:560px;width:100%;max-height:92vh;overflow:auto}.td-hs{background:#1d1530;color:#fff;border-radius:18px;max-width:900px;width:100%;height:88vh;display:flex;flex-direction:column}" +
    ".td-hs .stage{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;min-height:0}.td-hs .stage>.stage-inner{flex:1;height:100%;min-height:0;position:relative}.td-hs header,.td-hs footer{display:flex;justify-content:space-between;align-items:center;padding:8px 12px}.td-tbl{width:100%;border-collapse:collapse;font-size:14px}.td-tbl td,.td-tbl th{border-bottom:1px solid #eee;padding:6px;text-align:left}" +
    ".td-off{padding:24px;text-align:center;font-weight:800;color:#6b6080}" +
    /* #196 (D114): ô chọn có nhãn, thanh kéo độ khó, nút − / +, kỹ năng con thụt vào có gạch đầu dòng, ô mức ngay dưới kỹ năng, Tự soạn câu thu gọn */
    ".td-f{display:flex;flex-direction:column;gap:5px;margin:0 0 12px}.td-f>span{font:800 14px Nunito,Arial,sans-serif;color:#361D46}.td-fs{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".td-sel{font:800 15px Nunito,Arial,sans-serif;border:2px solid #361D46;border-radius:12px;padding:8px 10px;background:#fff;color:#361D46;min-height:44px;width:100%}.td-sel:disabled{opacity:.6}" +
    ".td-step{display:inline-flex;align-items:center;border:2px solid #361D46;border-radius:12px;overflow:hidden;background:#fff;width:max-content}.td-step button{width:48px;height:44px;border:0;background:#FFF4D6;font:800 24px/1 Nunito,Arial,sans-serif;color:#361D46;cursor:pointer;touch-action:manipulation}.td-step button:disabled{opacity:.35;cursor:default}.td-step output{min-width:64px;text-align:center;font:800 18px Nunito,Arial,sans-serif;color:#361D46}" +
    ".td-dk input[type=range]{width:100%;accent-color:#361D46;height:32px;margin:0}.td-dk .td-dkn{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.td-dk .td-dkn button{border:0;background:none;font:700 13px Nunito,Arial,sans-serif;color:#6b6080;cursor:pointer;padding:4px 0}.td-dk .td-dkn button:first-child{text-align:left}.td-dk .td-dkn button:nth-child(2){text-align:center;padding-right:18%}.td-dk .td-dkn button:nth-child(3){text-align:center;padding-left:18%}.td-dk .td-dkn button:last-child{text-align:right}.td-dk .td-dkn button[aria-pressed=true]{color:#361D46;font-weight:800}" +
    ".td-dkv{font-weight:800;color:#361D46}.td-modal .td-goiy{display:flex;flex-direction:column;gap:2px;cursor:default}.td-modal .td-goiy>b{font-size:17px;margin-bottom:8px}.td-modal .td-goiy .td-btn{min-height:46px;font-size:16px;margin-top:4px}" +
    ".td-cd>button.td-cdh{font-size:15px;padding:8px 0}.td-kns{margin:0 0 4px 6px;padding-left:10px;border-left:2px solid #E4DFF2}" +
    ".td-kn{position:relative;padding-left:24px}.td-kn::before{content:\"\";position:absolute;left:10px;top:50%;width:7px;height:2px;margin-top:-1px;background:#9C91B8;border-radius:2px}.td-kn[aria-pressed=true]::before{background:#3B82C4}.td-kn[aria-pressed=true]{color:#1C4F80}" +
    ".td-pnl{margin:0 0 10px 8px;padding:10px;border-left:3px solid #3B82C4;background:#F4F9FD;border-radius:0 12px 12px 0}.td-pnl .td-row:first-child{margin-top:0}" +
    ".td-tuh{display:flex!important;align-items:center;gap:6px}.td-xoa{border-color:#B42318!important;color:#B42318!important}" +
    "@media (max-width:560px){.td-fs{grid-template-columns:1fr}}" +
    /* #179: nhãn nhỏ "Nâng cao" (cờ nangCao từ máy chủ, chỉ Mức 4) – CHỈ màn giáo viên (thẻ câu mẫu, danh sách câu, Xem như học sinh); không vào q, không in PDF */
    ".td-nc{display:inline-block;background:#FDE7F0;color:#9B1C4C;border:1.5px solid #9B1C4C;border-radius:999px;padding:0 7px;font:800 11px/1.5 Nunito,Arial,sans-serif;vertical-align:middle;margin-left:6px;white-space:nowrap}.td-stage .td-nc{display:block;width:max-content;margin:-4px 0 6px auto}";
  function css() { if (!document.getElementById("td-css")) document.head.appendChild(el("style#td-css", CSS)); }
  function chuaBat(e) { var c = UI.errCode(e); return c === "UNKNOWN_FN" || c === "TU_TAO_CHUA_BAT"; }
  function baoChuaBat(host) { UI.clear(host); host.appendChild(el("div.td-box.td-off", "Tạo đề chưa bật trên máy chủ (cần Code.gs 4.17 và SinhCau.gs).")); }
  function loi(e) { var c = UI.errCode(e); UI.toast(c === "LIMIT_TUAN" ? tuanMsg() : UI.ERR[c] || (e && e.message) || UI.errText(e), "warn"); }
  function tenLop(l) { var x = LOP.filter(function (p) { return p[0] === String(l); })[0]; return x ? x[1] : "Lớp " + l; }
  function kyNang(ctx) { return KN ? Promise.resolve(KN) : UI.call("kyNangGv", ctx.token).then(function (r) { KN = r.kyNang; return KN; }); }
  function knOf(id) { return (KN || []).filter(function (k) { return k.id === id; })[0] || null; }
  function veCau(q, host) {   // dựng câu như học sinh thấy (máy của app)
    UI.clear(host); var inner = el("div.stage-inner"); host.appendChild(inner);
    /* #213 (Minh 30/12 iPad: "đề to hình bé tí"): câu có hình dựng trong KHUNG ẢO cỡ màn con (860 × 600; hẹp thì 600 × 760) rồi thu cả khung
       cho vừa bề ngang thẻ – hình và chữ cùng tỉ lệ như con thấy. Trước: khung không có chiều cao → cảnh co còn 40–70 px. */
    var mau213 = host.classList && host.classList.contains("td-stage"), hinh213 = !!(q.play || q.figure || q.shade);
    if (mau213 && hinh213) {
      var cs213 = getComputedStyle(host), pw = host.clientWidth - (parseFloat(cs213.paddingLeft) || 0) - (parseFloat(cs213.paddingRight) || 0); if (!(pw > 120)) pw = 508;
      var VW = pw >= 440 ? 860 : pw >= 360 ? 600 : 480, VH = VW === 860 ? 600 : VW === 600 ? 760 : 700;
      inner.style.width = VW + "px"; inner.style.height = VH + "px"; inner.style.zoom = (pw / VW).toFixed(3); inner.style.position = "relative";
    }
    try { var x = JSON.parse(JSON.stringify(q)); delete x.audio; (window.Canh && Canh.mount(x, inner, null, {})) || QTypes.mount(x, inner, null, {}); } catch (e) { inner.appendChild(el("p", q.prompt || "")); }
    /* #176: cỡ theo mẫu – lời đề ≈ 19px (đo cỡ chữ gốc rồi đặt zoom, kẹp 0,32–0,7) · #213: chỉ câu không hình */
    if (mau213 && !hinh213) {
      var pr = inner.querySelector(".q-prompt .q-text") || inner.querySelector(".q-prompt"); if (pr) { inner.style.zoom = "1"; var fs = parseFloat(getComputedStyle(pr).fontSize) || 40; var coHinh = !!(q.play || q.figure || q.shade);   /* câu có hình: không nhỏ hơn 0,5 (hình còn đọc được) */
        inner.style.zoom = String(Math.max(coHinh ? 0.5 : 0.32, Math.min(0.7, 19 / fs)).toFixed(3)); }
    }
  }
  function daTxt(c) {
    var a = c.dapAn, P214 = (c.q && c.q.play) || {};
    /* #214: câu có bản in khác màn con – thêm đáp án bản in (K43B: ống A–D; K33B: thứ tự thẻ việc A, B, C…) */
    if (P214.kind === "xoay_goc" && Array.isArray(P214.lc) && P214.lc.indexOf(+a) >= 0) return a + "° (bản in: ống " + "ABCD".charAt(P214.lc.indexOf(+a)) + ")";
    if (P214.kind === "l2_dong_nuoc" && Array.isArray(P214.buoc) && P214.buoc.length) { var th = P214.buoc.map(function (b, j) { return [b.id, "ABCDEFGH".charAt(j)]; }).sort(function (x, y) { return +x[0].slice(1) - +y[0].slice(1); }).map(function (x) { return x[1]; }); return a + " l (bản in: " + th.join(" → ") + ")"; } if (c.q.type === "choice" || c.q.type === "tap") { var ids = [].concat(a); return ids.map(function (id) { var ch = (c.q.choices || []).filter(function (x) { return x.id === id; })[0]; return ch && ch.text ? ch.text : id; }).join(", "); }
    if (a && typeof a === "object" && !Array.isArray(a)) { return Object.keys(a).map(function (k) { var v = a[k]; if (Array.isArray(v)) v = v.map(function (id) { var it = (c.q.items || []).filter(function (x) { return x.id === id; })[0]; return it ? it.text : id; }).join(" "); return v; }).join(" · "); }
    if (Array.isArray(a)) return a.map(function (id) { var it = (c.q.items || []).filter(function (x) { return x.id === id; })[0]; return it ? it.text : id; }).join(" → ");
    return String(a);
  }
  function ncTag() { return el("span.td-nc", { title: "Nội dung nâng cao FA (Mức 4) – chỉ cô thấy, học sinh không thấy nhãn này" }, "Nâng cao"); }
  function veil(node) { var v = el("div.td-veil", node); v.addEventListener("click", function (e) { if (e.target === v) v.remove(); }); document.body.appendChild(v); return v; }

  /* ---------------- #199 (D115) · IN PDF ĐỀ CÔ TỰ TẠO – theo khuôn PDF đề thầy Đăng / cô Nhung (De_co/_soan/build_pdf_L3_HK1_DE4.py) ----------------
     Một cột, A4 dọc: đầu đề có logo Fun Academy màu + tên đề + ô Họ tên / Lớp / Ngày + ô ĐIỂM; câu đánh số trong vòng tròn, lời đề đậm,
     dòng hướng dẫn nghiêng, hình, ô trả lời viền đen; MỖI CÂU KHÔNG BỊ CẮT QUA TRANG (break-inside: avoid); chân trang "trang x/y"; "– Hết –".
     KHÔNG có đáp án, KHÔNG ghi Mức / Dễ / Khó (PDF cho học sinh).
     Hình của câu "ra game" (cảnh vẽ bằng js/play) không có SVG tĩnh → chupHinh(): dựng câu ẩn ở màn cô, chụp khung cảnh (SVG / HTML) kèm kiểu đã tính,
     bỏ nút ↻ / bàn phím → hình tĩnh trong bản in.
     inHtml(tieuDe, lop, [q…], hinh?) → chuỗi HTML · inDe(tieuDe, lop, [q…]) mở cửa sổ in (chụp hình xong mới ghi) · ghiIn(w, …) ghi vào cửa sổ đã mở. */
  function e_(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var O = '<span class="o"></span>', OR = function (w) { return '<span class="o" style="width:' + Math.max(62, Math.min(170, 30 + 15 * Math.max(1, w || 3))) + 'px"></span>'; };
  var CHU_CAI = "ABCDEFGH";
  function svgSach(s) { return String(s || "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son\w+="[^"]*"/gi, ""); }
  function hinhTinh(q) {   // hình SVG có sẵn trong câu (figure / play.svg)
    var P = q.play || {}, f = q.figure;
    if (f && f.svg && (!f.kind || f.kind === "svg")) return f.svg;
    if (P.svg) return P.svg;
    if (typeof P.nhom === "string" && /^<svg/.test(P.nhom)) return P.nhom;
    return "";
  }
  /* kind có phần in riêng (traLoiIn vẽ đủ) → không chụp cảnh */
  var KHONG_CHUP = { l2_dat_tinh: 1, l5_dat_tinh_gio: 1, l5_dat_tinh_tp: 1, l2_dau: 1, l2_o_ten: 1, tinh_doc: 1, chon_so: 1, sap_xep: 1 };
  /* cảnh đã có sẵn chỗ viết (ô nét đứt / vòng tròn) → bản in không thêm ô trả lời; CHI_THE: chỉ thêm dãy thẻ */
  var CANH_CO_O = { dien_o: 1, so_sanh_n: 1, l2_dong_quay: 1, l2_thap: 1 }, CHI_THE = { phep_tinh: 1 };
  function coHinhLuaChon(q) { return /^(choice|tap)$/.test(q.type) && (q.choices || []).some(function (c) { return c.svg || (c.ve && c.ve.hinh); }); }
  function hinhNho(v) {   // hình FA (fa_cham ve.hinh) vẽ tĩnh cho bản in
    var a = 'fill="#3B82C4" stroke="#27598A" stroke-width="4" stroke-linejoin="round"', r = 30, d = v.hinh === "tron" ? '<circle r="' + (r * .88) + '" ' + a + "/>" : v.hinh === "vuong" ? '<rect x="-23" y="-23" width="47" height="47" ' + a + "/>" :
      v.hinh === "chunhat" ? '<rect x="-30" y="-15" width="60" height="30" ' + a + "/>" : v.hinh === "tamgiac" ? '<path d="M0 -30L27.6 18.6L-27.6 18.6Z" ' + a + "/>" : "";
    return d ? '<svg viewBox="-36 -36 72 72" width="64" height="64"><g transform="rotate(' + (+v.xoay || 0) + ')">' + d + "</g></svg>" : "";
  }
  function uniq_(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function the_(arr) { return '<div class="cards"><span class="lab">Thẻ:</span>' + arr.map(function (t) { return '<span class="card">' + t + "</span>"; }).join("") + "</div>"; }
  function soO(a, op, b) {   // số ô kết quả = số chữ số của kết quả (như PDF mẫu: chỉ biết độ dài, không lộ đáp án)
    var x = +String(a).replace(/\s/g, ""), y = +String(b).replace(/\s/g, ""), o = String(op), r = null;
    if (/^\d+$/.test(String(a).replace(/\s/g, "")) && /^\d+$/.test(String(b).replace(/\s/g, ""))) r = o === "+" ? x + y : /[-−–]/.test(o) ? x - y : /[×x*]/.test(o) ? x * y : null;
    return r != null && r >= 0 ? String(r).length : Math.max(String(a).length, String(b).length) + (o === "+" ? 1 : 0);
  }
  function datTinh(a, op, b, nO) {   // đặt tính dọc trên lưới cột 40px (như PDF cô Nhung)
    a = String(a); b = String(b); var n = Math.max(a.length, b.length, nO || 0);
    var cell = function (s) { s = String(s); while (s.length < n) s = " " + s; return s.split("").map(function (ch) { return '<span class="cd">' + (ch === " " ? "" : e_(ch)) + "</span>"; }).join(""); };
    var k = Math.min(n, nO || n), bx = ""; for (var i = 0; i < n; i++) bx += i < n - k ? '<span class="cd"></span>' : '<span class="cd b"><i></i></span>';
    return '<div class="colw" style="grid-template-columns:repeat(' + (n + 1) + ',40px)"><span class="cop"></span>' + cell(a) + '<span class="cop">' + e_(String(op).replace("-", "−").replace("*", "×").replace("x", "×")) + "</span>" + cell(b) +
      '<span class="cline" style="grid-column:1 / span ' + (n + 1) + '"></span><span class="cop"></span>' + bx + "</div>";
  }
  function traLoiIn(q, coHinh) {
    var P = q.play || {}, t = q.type, h = "";
    var o213 = window.In213 && In213.traLoi(q, coHinh, { e_: e_, O: O, the_: the_, uniq_: uniq_ }); if (o213 != null) return o213;   /* #213 (D120) */
    if (coHinh && CANH_CO_O[P.kind]) return "";
    if (coHinh && CHI_THE[P.kind]) return (q.items || []).length ? the_(uniq_((q.items || []).map(function (i) { return e_(i.text); }))) : "";
    if (P.kind === "l2_dat_tinh" && P.phep) return '<div class="dtrow">' + P.phep.map(function (p) { var a = String(p[0]), b = String(p[2]), op = String(p[1]); return '<div class="dtw">' + datTinh(a, op, b, soO(a, op, b)) + "</div>"; }).join("") + "</div>";
    if (P.kind === "l3_to_o" && P.vien && !coHinh) { var g0 = "", V = P.vien; for (var r0 = 0; r0 < P.hang; r0++) { g0 += "<tr>"; for (var c0 = 0; c0 < P.cot; c0++) { var tr = r0 >= V.r && r0 < V.r + V.h && c0 >= V.c && c0 < V.c + V.w, st = tr ? ' style="' + (r0 === V.r ? "border-top:2.4px solid #111;" : "") + (r0 === V.r + V.h - 1 ? "border-bottom:2.4px solid #111;" : "") + (c0 === V.c ? "border-left:2.4px solid #111;" : "") + (c0 === V.c + V.w - 1 ? "border-right:2.4px solid #111;" : "") + '"' : ""; g0 += "<td" + st + "></td>"; } g0 += "</tr>"; } h += '<table class="luoi">' + g0 + "</table>"; }
    if (P.kind === "l5_dat_tinh_gio") { var a = P.a, b = P.b; return '<table class="dtg"><tr><td></td><td>' + a[0] + '</td><td>giờ</td><td>' + a[1] + '</td><td>phút</td></tr>' + (b ? '<tr><td class="op">' + e_(P.op) + '</td><td>' + b[0] + '</td><td>giờ</td><td>' + b[1] + '</td><td>phút</td></tr>' : '<tr><td class="op">' + e_(P.op) + '</td><td>' + P.k + '</td><td colspan="3"></td></tr>') + '<tr class="v"><td></td><td>' + O + '</td><td>giờ</td><td>' + O + '</td><td>phút</td></tr></table>'; }
    if (P.kind === "l5_dat_tinh_tp") return '<table class="dtg"><tr><td></td><td class="r">' + e_(P.a) + '</td></tr><tr><td class="op">' + e_(P.op) + '</td><td class="r">' + e_(P.b) + '</td></tr><tr class="v"><td></td><td class="r">' + OR(6) + "</td></tr></table>";
    if (P.kind === "l2_dau" || P.kind === "l2_o_ten") return (P.dong || []).map(function (r) { return '<div class="ansrow">' + r.map(function (x) { return typeof x === "string" ? e_(x) : O; }).join(" ") + "</div>"; }).join("") + ((q.items || []).length && P.kind === "l2_dau" && P.the_cls === "nd" ? the_(uniq_((q.items || []).map(function (i) { return e_(i.text); }))) : "") + (P.kind === "l2_o_ten" ? the_(uniq_((q.items || []).map(function (i) { return e_(i.text); }))) : "");
    if (P.kind === "l2_lap_so" && !coHinh) h += the_((P.dk || []).map(e_));
    if (P.kind === "machine" && !coHinh) h += '<div class="lab2">' + (P.card && P.card !== "?" ? "Thẻ vào: " + e_(P.card) + " · " : "") + "Máy: " + (P.ops || []).map(e_).join(" → ") + (P.out ? " · Thẻ ra: " + e_(P.out) : "") + "</div>";
    if (t === "number" || t === "multi_number") { var bl = q.blanks && q.blanks.length ? q.blanks : [{ id: "b1", width: 3 }]; if (t === "number") bl = [bl[0]]; return h + '<div class="ans">' + bl.map(function (b) { return '<div class="ansrow">' + (b.before ? e_(b.before) + " " : "") + OR(b.width) + (b.label ? " " + e_(b.label) : "") + "</div>"; }).join("") + "</div>"; }
    if (t === "decimal") return h + '<div class="ansrow">' + (q.before ? e_(q.before) + " " : "") + OR(q.width || 5) + (q.unit ? " " + e_(q.unit) : "") + "</div>";
    if (t === "fraction") return '<div class="ansrow">' + (q.before ? e_(q.before) + " " : "") + '<span class="ps">' + O + "<i></i>" + O + "</span></div>";
    if (t === "time") return '<div class="ansrow">' + (q.before ? e_(q.before) + " " : "") + O + " giờ " + O + " phút</div>";
    if (t === "column") { var c = q.column || {}, op = String(c.op || "+"); if (op === ":") return '<div class="divrow">' + e_(c.a) + " : " + e_(c.b) + " = " + OR(4) + (c.remainder ? ' <span class="du">dư</span> ' + OR(2) : "") + '</div><div class="scratch tall"><span>Nháp (đặt tính):</span></div>';
      return datTinh(c.a, op, c.b, soO(c.a, op, c.b)); }
    if (t === "choice" || t === "tap") {
      var hinhCh = (q.choices || []).some(function (c) { return c.svg || (c.ve && c.ve.hinh); });
      if (hinhCh) return '<div class="pics n' + Math.min(4, (q.choices || []).length) + '">' + (q.choices || []).map(function (c, i) { return '<div class="pic">' + (c.svg ? svgSach(c.svg) : c.ve && c.ve.hinh ? hinhNho(c.ve) : '<b class="pt">' + e_(c.text || "") + "</b>") + '<span class="pl">' + CHU_CAI[i] + "</span></div>"; }).join("") + "</div>";
      var dai = (q.choices || []).some(function (c) { return String(c.text || "").length > 22; });
      return '<div class="abcd' + (dai ? " one" : (q.choices || []).length > 2 && (q.choices || []).every(function (c) { return String(c.text || "").length <= 7; }) ? " four" : "") + '">' + (q.choices || []).map(function (c, i) { return '<span class="pill"><b>' + CHU_CAI[i] + "</b>" + e_(c.text || "Hình " + (i + 1)) + "</span>"; }).join("") + "</div>";
    }
    if (t === "drag_place") return (q.items || []).length ? the_(uniq_((q.items || []).map(function (i) { return e_(i.text); }))) + '<div class="ans">' + (q.slots || []).map(function (sl) { return '<div class="ansrow">' + (sl.label && sl.label !== "□" ? e_(sl.label) + " " : "") + O + "</div>"; }).join("") + "</div>" : "";
    if (t === "order") return the_((q.items || []).map(function (i) { return e_(i.text); })) + '<div class="orow">' + (q.items || []).map(function () { return O; }).join('<span class="lt">→</span>') + "</div>";
    if (t === "wordbuild") return the_((q.items || []).map(function (i) { return e_(i.text); })) + '<div class="ansrow"><span class="dots w"></span></div>';
    if (t === "sortbaskets") return '<div class="cards">' + (q.items || []).map(function (i) { return '<span class="card">' + (i.svg ? '<span class="cs">' + svgSach(i.svg) + "</span>" : e_(i.text)) + "</span>"; }).join("") + "</div>" + (q.baskets || []).map(function (b) { return '<div class="ansrow">' + e_(b.label) + ': <span class="dots w"></span></div>'; }).join("");
    if (t === "shade") { var sh = q.shade || {}, g = ""; for (var r = 0; r < (sh.rows || 1); r++) { g += "<tr>"; for (var k = 0; k < (sh.cols || 1); k++) g += "<td></td>"; g += "</tr>"; } return '<table class="luoi">' + g + "</table>"; }
    return h + '<div class="ansrow">Trả lời: <span class="dots"></span></div>';
  }
  function huongDan(q) {   // dòng nghiêng dưới lời đề (như PDF mẫu) – không lộ đáp án
    var t = q.type, P = q.play || {};
    var h213 = window.In213 && In213.huongDan(q); if (h213) return h213;   /* #213 */
    if (P.kind === "l2_dong_quay") return "Vẽ kim đồng hồ.";
    if (P.kind === "so_sanh_n") return "Viết dấu >, <, = vào chỗ trống.";
    if (P.kind === "dien_o") return "Viết số vào ô trống.";
    if (t === "choice" || t === "tap") return (q.choices || []).some(function (c) { return c.svg || (c.ve && c.ve.hinh); }) ? "Khoanh vào chữ dưới hình đúng." : (q.multiple ? "Khoanh vào các chữ đặt trước đáp án đúng." : "Khoanh vào chữ đặt trước đáp án đúng.");
    if (t === "column") return (q.column || {}).op === ":" ? "Đặt tính ở phần nháp, rồi viết kết quả vào ô." : "Viết từng chữ số của kết quả vào các ô dưới gạch ngang.";
    if (P.kind === "l2_dat_tinh") return "Đặt tính rồi tính.";
    if (t === "drag_place" && P.kind === "l2_dau") return "Viết vào ô trống.";
    if (t === "drag_place" || t === "order") return "Viết vào ô trống.";
    if (t === "shade") return "Tô màu vào hình.";
    if (t === "wordbuild" || t === "sortbaskets") return "Viết vào chỗ chấm.";
    return "Viết đáp án vào ô trống.";
  }
  function canNhap(q) {   // toán có lời văn → ô nháp
    var t = q.type, p = String(q.prompt || "");
    if (!/^(number|multi_number|decimal|fraction|time)$/.test(t)) return false;
    if ((q.play || {}).kind && /^(l5_dat_tinh|l2_dat_tinh)/.test(q.play.kind)) return false;
    return p.length > 70 && /\?\s*$|bao nhiêu|mấy/.test(p);
  }
  function tieuDeHs(t, lop) {   // tên đề trên giấy học sinh: bỏ "Mức N" / Dễ / Khó (D115); "Đề gợi ý · Lớp N" → "Ôn tập Toán lớp N"
    t = String(t || "").replace(/\s*[·•|,\-–—]?\s*\(?\s*Mức\s*\d\s*\)?(\s*[·:\-–]\s*(Dễ|Vừa|Khó|Rất khó))?/gi, "").replace(/\s*[·•\-–—]\s*(Rất khó|Dễ|Khó)\s*(?=$|[·•\-–—])/g, "").trim();
    var m = /^Đề gợi ý(?:\s*[·•\-–—]\s*(.*))?$/.exec(t);
    if (m) { var l = lop ? tenLop(lop) : (m[1] || ""); t = "Ôn tập Toán" + (l ? " " + (/^Lớp/.test(l) ? l.replace(/^Lớp/, "lớp") : l.toLowerCase()) : ""); }
    return t || "Đề Toán";
  }
  function inHtml(tieuDe, lop, qs, hinh) {
    hinh = hinh || {}; qs = qs || []; tieuDe = tieuDeHs(tieuDe, lop);
    var tong = qs.reduce(function (s, q) { return s + (+q.points || 1); }, 0), tongTxt = String(Math.round(tong * 100) / 100).replace(".", ",");
    var cau = qs.map(function (q, i) {
      var chup = hinh[i], tinh = chup ? "" : hinhTinh(q), fig = chup ? '<div class="fig chup">' + chup + "</div>" : tinh ? '<div class="fig">' + svgSach(tinh) + "</div>" : "";
      var de = e_(window.In213 ? In213.loiDe(q) : q.prompt || "").replace(/(\S+-\S+)/g, '<span class="nw">$1</span>');
      return '<section class="q"><div class="badge">' + (i + 1) + '</div><div class="body"><p class="prompt">' + de + '</p><p class="note">(' + huongDan(q) + ")</p>" + fig +
        traLoiIn(q, !!chup) + (canNhap(q) ? '<div class="scratch"><span>Nháp:</span></div>' : "") + "</div></section>";
    }).join("");
    var base = (typeof document !== "undefined" && document.baseURI) || "", fu = function (f) { try { return new URL("fonts/" + f, base).href; } catch (e) { return "fonts/" + f; } };
    var VI = "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB";
    var font = "@font-face{font-family:Nunito;font-weight:200 1000;src:url(" + fu("nunito-vietnamese-wght-normal.woff2") + ") format('woff2');unicode-range:" + VI + "}" +
      "@font-face{font-family:Nunito;font-weight:200 1000;src:url(" + fu("nunito-latin-wght-normal.woff2") + ") format('woff2')}" +
      "@font-face{font-family:'Baloo 2';font-weight:400 800;src:url(" + fu("baloo-2-vietnamese-wght-normal.woff2") + ") format('woff2');unicode-range:" + VI + "}" +
      "@font-face{font-family:'Baloo 2';font-weight:400 800;src:url(" + fu("baloo-2-latin-wght-normal.woff2") + ") format('woff2')}";
    var chan = ("Fun Academy · " + tieuDe).replace(/["\\]/g, "");
    var css = font + "@page{size:A4;margin:13mm 15mm 15mm 15mm;@bottom-center{content:\"" + chan + " · trang \" counter(page) \"/\" counter(pages);font-family:Nunito,Arial,sans-serif;font-size:8.5pt;color:#777}}" +
      "*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Nunito,Arial,sans-serif;color:#111;margin:0;font-size:15.5px;line-height:1.5;background:#fff}" +
      ".bar{position:sticky;top:0;z-index:5;background:#FFF4D6;border-bottom:2px solid #361D46;padding:8px 12px;display:flex;gap:10px;align-items:center;font-weight:800}.bar button{font:800 15px Nunito,Arial,sans-serif;border:2px solid #361D46;border-radius:10px;background:#FCB515;padding:6px 16px;cursor:pointer;color:#361D46}" +
      ".giay{max-width:180mm;margin:0 auto;padding:10mm 0}" +
      /* đầu đề: logo màu + tên đề + dải màu thương hiệu */
      ".top{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;padding-bottom:9px}.logo{height:30px;display:block}.logo-chu{font:800 22px Nunito,Arial,sans-serif;color:#361D46}.logo-chu i{font-style:normal;color:#22B88E}" +
      ".mon{border:2px solid #361D46;color:#361D46;border-radius:999px;padding:2px 14px;font-weight:800;font-size:13px;letter-spacing:.3px;white-space:nowrap}" +
      ".dai{height:5px;border-radius:3px;background:linear-gradient(90deg,#22B88E 0 33%,#FCB515 33% 66%,#361D46 66% 100%);margin:0 0 12px}" +
      "h1{font-weight:800;font-size:25px;line-height:1.2;margin:0 0 3px;color:#361D46}.meta{font-size:13px;color:#555;margin:0 0 14px}" +
      ".who{display:grid;grid-template-columns:1fr 138px;gap:14px;margin:0 0 22px;align-items:stretch}.who .ln{border:1.5px solid #CFC6DD;border-radius:10px;padding:6px 14px;font-size:15px;line-height:2.25}" +
      ".dots{display:inline-block;border-bottom:1.5px dotted #444;min-width:300px;height:1em}.dots.s{min-width:96px}.dots.w{min-width:340px}" +
      ".score{border:2px solid #361D46;border-radius:10px;text-align:center;overflow:hidden;display:flex;flex-direction:column}.score b{display:block;background:#361D46;color:#fff;font-size:12.5px;letter-spacing:1.5px;padding:3px 0}.score div{flex:1;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:21px;color:#222}" +
      /* câu */
      ".q{position:relative;padding-left:46px;margin:0 0 24px;break-inside:avoid;page-break-inside:avoid}" +
      ".badge{width:31px;height:31px;border-radius:50%;background:#361D46;color:#fff;font-weight:800;font-size:15.5px;display:flex;align-items:center;justify-content:center;position:absolute;left:0;top:0}" +
      ".prompt{font-size:16.5px;font-weight:700;margin:2px 0 0;white-space:pre-line}.note{font-style:italic;color:#555;font-size:13.5px;margin:0 0 8px}.nw{white-space:nowrap}" +
      ".goiy{display:flex;align-items:flex-end;gap:10px;margin:2px 0}.goiy .gv svg{display:block;height:42px;width:auto;max-width:110px}.goiy .gd{font-weight:800;font-size:22px;color:#555;line-height:1;padding-bottom:6px}" +
      ".fig{margin:4px 0 10px}.fig:not(.chup) svg{display:block;max-width:440px;max-height:200px;width:auto;height:auto}.fig.chup{display:flex}.fig.chup>div{flex:none}" +
      ".o{display:inline-block;width:86px;height:36px;border:2px solid #111;border-radius:6px;vertical-align:middle;background:#fff}" +
      ".ans{display:flex;flex-wrap:wrap;gap:4px 34px}.ansrow{font-size:16.5px;font-weight:700;margin:4px 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}" +
      ".ps{display:inline-flex;flex-direction:column;align-items:center;gap:3px;vertical-align:middle}.ps .o{width:58px;height:32px}.ps i{display:block;width:72px;border-top:2.5px solid #111}" +
      ".scratch{border:1.5px dashed #999;border-radius:6px;height:64px;margin-top:8px;max-width:520px;position:relative}.scratch.tall{height:110px;max-width:300px}.scratch span{position:absolute;left:8px;top:2px;font-size:11.5px;color:#777;font-style:italic}" +
      ".abcd{display:grid;grid-template-columns:repeat(2,minmax(0,250px));gap:8px 18px}.abcd.four{grid-template-columns:repeat(4,minmax(0,140px))}.abcd.one{grid-template-columns:minmax(0,520px)}" +
      ".pill{border:1.5px solid #999;border-radius:8px;padding:4px 12px;font-size:16.5px;font-weight:700}.pill b{display:inline-block;width:24px;font-weight:800;margin-right:6px}.pill b:after{content:\".\"}" +
      ".pics{display:grid;gap:10px 14px;grid-template-columns:repeat(2,minmax(0,200px))}.pics.n3{grid-template-columns:repeat(3,minmax(0,150px))}.pics.n4{grid-template-columns:repeat(4,minmax(0,140px))}" +
      ".pic{border:1.5px solid #999;border-radius:8px;padding:8px 6px 4px;display:flex;flex-direction:column;align-items:center;gap:4px}.pic svg{display:block;max-width:100%;max-height:96px;width:auto;height:auto}.pic .pl{font-weight:800;font-size:15px}.pic .pt{font-size:18px;padding:10px 0}" +
      ".cards{margin:2px 0 10px;display:flex;flex-wrap:wrap;align-items:center;gap:8px}.lab{font-size:13px;color:#555;font-weight:700}.card{border:2px solid #111;border-radius:8px;padding:2px 12px;font-weight:800;font-size:15.5px}.cs svg{max-width:80px;max-height:60px;display:block}" +
      ".lab2{font-size:13.5px;color:#444;font-weight:700;margin:0 0 6px}.orow{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.lt{font-weight:800}" +
      ".colw{display:inline-grid;grid-auto-rows:40px;font-weight:800;font-size:24px;margin:2px 0 0 30px;font-variant-numeric:tabular-nums}.colw>span{width:40px;height:40px;display:flex;align-items:center;justify-content:center}" +
      ".colw>.cline{width:auto;height:auto;border-top:2.5px solid #111;align-self:center}.colw>.cd.b>i{display:block;width:34px;height:34px;border:2px solid #111;border-radius:6px}" +
      ".dtrow{display:flex;flex-wrap:wrap;gap:6px 30px}.dtrow .colw{margin-left:0}.divrow{font-size:22px;font-weight:800;margin:4px 0 0 4px;display:flex;align-items:center;gap:6px}.du{font-size:17px;color:#444;font-weight:700}" +
      ".dtg{border-collapse:collapse;margin:2px 0 0 26px;font-size:20px;font-weight:800}.dtg td{padding:3px 8px;text-align:right}.dtg td.op{text-align:center}.dtg tr.v td{border-top:2.5px solid #111;padding-top:8px}" +
      ".luoi{border-collapse:collapse;margin:4px 0 6px}.luoi td{width:26px;height:26px;border:1px solid #666}" +
      ".end{text-align:center;font-weight:800;color:#361D46;margin-top:8px;letter-spacing:1px}" +
      "@media screen{body{background:#EEE}.giay{background:#fff;padding:13mm 15mm;margin:14px auto;max-width:210mm;box-shadow:0 2px 14px rgba(0,0,0,.18)}}" +
      "@media print{.bar{display:none}.giay{padding:0;max-width:none}}" + (typeof window !== "undefined" && window.In213 ? In213.CSS : "");   /* #213 */
    var logo = (typeof window !== "undefined" && window.FA_LOGO) ? '<img class="logo" alt="Fun Academy" src="' + window.FA_LOGO + '">' : '<span class="logo-chu"><i>Fun</i> Academy</span>';
    return "<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" + e_(tieuDe) + "</title><style>" + css + "</style></head><body>" +
      '<div class="bar"><button type="button" onclick="window.print()">In lại</button></div>' +
      '<div class="giay"><div class="top">' + logo + '<span class="mon">MÔN TOÁN' + (lop ? " · " + e_(tenLop(lop)).toUpperCase() : "") + '</span></div><div class="dai"></div>' +
      "<h1>" + e_(tieuDe) + '</h1><div class="meta">' + qs.length + " câu" + (tong ? " · " + tongTxt + " điểm" : "") + "</div>" +
      '<div class="who"><div class="ln">Họ và tên: <span class="dots"></span><br>Lớp: <span class="dots s"></span> &nbsp; Ngày: <span class="dots s"></span></div>' +
      '<div class="score"><b>ĐIỂM</b><div>…… / ' + tongTxt + "</div></div></div>" + cau + '<p class="end">– Hết –</p></div></body></html>';
  }

  /* chụp cảnh câu "ra game" thành hình tĩnh (chạy ở màn cô – nơi có đủ js/css của cảnh) */
  var KIEU_SVG = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin", "opacity", "font-family", "font-size", "font-weight", "font-style",
    "text-anchor", "dominant-baseline", "alignment-baseline", "letter-spacing", "visibility", "paint-order", "stop-color", "stop-opacity", "transform", "transform-origin", "transform-box", "display", "clip-path", "mask", "filter", "mix-blend-mode"];
  var KIEU_HTML = ["display", "position", "top", "left", "right", "bottom", "width", "height", "min-width", "min-height", "margin-top", "margin-right", "margin-bottom", "margin-left", "padding-top", "padding-right", "padding-bottom", "padding-left",
    "border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-top-style", "border-right-style", "border-bottom-style", "border-left-style", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
    "border-top-left-radius", "border-top-right-radius", "border-bottom-left-radius", "border-bottom-right-radius", "background-color", "background-image", "background-size", "background-position", "background-repeat", "color", "font-family", "font-size",
    "font-weight", "font-style", "line-height", "text-align", "white-space", "letter-spacing", "text-decoration-line", "vertical-align", "box-sizing", "flex-direction", "flex-wrap", "justify-content", "align-items", "align-content", "align-self", "justify-items",
    "justify-self", "flex-grow", "flex-shrink", "flex-basis", "order", "row-gap", "column-gap", "grid-template-columns", "grid-template-rows", "grid-column-start", "grid-column-end", "grid-row-start", "grid-row-end", "grid-auto-flow", "grid-auto-rows",
    "grid-auto-columns", "transform", "transform-origin", "zoom", "overflow-x", "overflow-y", "opacity", "box-shadow", "z-index", "visibility", "object-fit", "text-transform", "filter", "border-collapse", "font-variant-numeric", "text-shadow", "outline-style", "outline-width", "outline-color"];
  var DEM_NEN = false;   // true: tính cả nền trang trí (chỉ để giữ cỡ hình như cảnh gốc)
  function boQua(n) {
    if (n.nodeType !== 1) return false;
    var c = n.getAttribute("class") || "";
    if (/(^|\s)(play-tools|c20-tool|play-redo|play-ghost|ans-pad|keypad|doc-pad|play-hint|hint-hand)(\s|$)/.test(c) || n.tagName === "SCRIPT" || n.tagName === "BUTTON" && /Làm lại/.test(n.getAttribute("aria-label") || "")) return true;
    /* #200 (D116): bản in nền trắng, không chi tiết thao tác – bỏ nền trang trí (data-bg: trời, cỏ, sân khấu, nền xanh đêm…), tay kéo cột ⇅, khay kéo thả, dãy dấu > < = để kéo, xe chở */
    if (window.In213 && In213.boNut(n)) return true;   /* #213: nút ▲▼◀▶ của cảnh không in */
    if (n.hasAttribute("data-bg") && !DEM_NEN && !(window.In213 && In213.giuNen(KIND_IN, n)) || /(^|\s)(l3-cot-tay|pl-croc|l3-tien-khay|l2-xe-bed)(\s|$)/.test(c)) return true;
    if (n.firstElementChild && /^khay-/.test(n.firstElementChild.getAttribute("data-ov") || "")) return true;   // quy_luat: vật trong khay để kéo
    if (/(^|\s)l2-xe-hd(\s|$)/.test(c) && /Xe tải/.test(n.textContent || "")) return true;
    var la = n.tagName === "BUTTON" || n.tagName.toLowerCase() === "text" || !n.children.length;
    var tx = !la || n instanceof SVGElement && n.tagName.toLowerCase() !== "text" ? "" : (n.textContent || "").trim();   // lời thao tác của máy (Kéo…, bấm…, Lấy thử…) không in
    return tx.length > 0 && tx.length < 70 && /^(Kéo|Chạm|Bấm)\s|\(hoặc bấm|Lấy thử|^[−+–-]?\s*(Bớt|Thêm) khay|Con đã lấy thử|Con đưa cô/.test(tx);
  }
  var KIND_IN = "";   // #213: kind của cảnh đang chụp (In213.giuNen)
  var GIA = [], giaN = 0;   // luật CSS cho ::before / ::after (bản sao không có phần tử giả)
  function sang(c) { var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c || ""); if (!m) return null; return { l: (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) / 255, a: m[4] == null ? 1 : +m[4] }; }
  function chepKieu(src, dst, toi) {
    if (src.nodeType !== 1) return;
    var cs = getComputedStyle(src), svg = src instanceof SVGElement && src.tagName.toLowerCase() !== "svg", ds = [];
    (svg ? KIEU_SVG : KIEU_HTML.concat(src.tagName.toLowerCase() === "svg" ? ["fill", "stroke", "font-family"] : [])).forEach(function (p) { var v = cs.getPropertyValue(p); if (v !== "" && v != null) ds.push(p + ":" + v); });
    if (!svg) {
      var bg = sang(cs.backgroundColor); if (bg && bg.a > 0.5) toi = bg.l < 0.45;
      var cl = sang(cs.color); if (cl && cl.l > 0.86 && !toi) ds.push("color:#2b2140");   // chữ trắng (màn con nền tối) trên giấy trắng → chữ tối
      ["::before", "::after"].forEach(function (ps) {
        var c2 = getComputedStyle(src, ps), ct = c2.getPropertyValue("content");
        if (!ct || ct === "none" || ct === "normal") return;
        var k = "pz" + (++giaN), r = ["content:" + ct];
        KIEU_HTML.forEach(function (p) { var v = c2.getPropertyValue(p); if (v !== "" && v != null) r.push(p + ":" + v); });
        dst.classList.add(k); GIA.push("." + k + ps + "{" + r.join(";") + "}");
      });
    }
    dst.setAttribute("style", ds.join(";"));
    if (svg) dst.removeAttribute("class");
    else Array.prototype.slice.call(dst.classList).forEach(function (c) { if (!/^pz\d+$/.test(c)) dst.classList.remove(c); });
    var a = src.children, b = dst.children, j = 0;
    for (var i = 0; i < a.length; i++) { if (boQua(a[i])) continue; chepKieu(a[i], b[j++], toi); }
  }
  function nhanBan(node) {   // bản sao sâu, bỏ nút ↻ / bàn phím, kiểu đã tính chép vào style
    var c = node.cloneNode(true);
    (function bo(s, d) { var a = s.children, b = d.children; for (var i = a.length - 1; i >= 0; i--) { if (boQua(a[i])) d.removeChild(b[i]); else bo(a[i], b[i]); } })(node, c);
    chepKieu(node, c);
    Array.prototype.forEach.call(c.querySelectorAll("img"), function (im) { if (im.src) im.setAttribute("src", im.src); });
    Array.prototype.forEach.call(c.querySelectorAll("input,textarea,select"), function (x) { x.setAttribute("disabled", "disabled"); });
    return c;
  }
  var KHUNG_W = 600, KHUNG_H = 230;   // hình trong bản in: rộng ≤ 600 px, cao ≤ 250 px (cỡ hình PDF mẫu)
  function coVe(e, cs, r, A0) {   // phần tử có nét / nền / chữ thật (không phải khung rỗng, không phải thẻ cảnh lớn)
    var t = e.tagName.toLowerCase();
    if (e instanceof SVGElement) {
      if (!/^(path|rect|circle|ellipse|line|polyline|polygon|text|tspan|image|use|foreignobject)$/.test(t)) return false;
      if (/^(text|tspan|image|use|foreignobject)$/.test(t)) return true;
      var vF = cs.fill && cs.fill !== "none" && !/rgba\(\d+, \d+, \d+, 0\)/.test(cs.fill) && +cs.fillOpacity !== 0, vS = cs.stroke && cs.stroke !== "none" && !/rgba\(\d+, \d+, \d+, 0\)/.test(cs.stroke) && parseFloat(cs.strokeWidth) > 0 && +cs.strokeOpacity !== 0;
      return vF || vS;
    }
    if (t === "img" || t === "canvas") return true;
    for (var i = 0; i < e.childNodes.length; i++) if (e.childNodes[i].nodeType === 3 && /\S/.test(e.childNodes[i].nodeValue)) return true;
    if (e.children.length && r.width * r.height >= 0.2 * A0) return false;   // thẻ cảnh lớn không tính – chỉ tính phần vẽ bên trong
    var bg = cs.backgroundColor; if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) return true;
    if (cs.backgroundImage && cs.backgroundImage !== "none") return true;
    return parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0;
  }
  function vung(root) {   // khung bao phần đã vẽ trong root (cắt theo root, phần trong SVG cắt theo khung SVG)
    var R0 = root.getBoundingClientRect(), u = null, A0 = R0.width * R0.height;
    (function di(e, K) {
      for (var i = 0; i < e.children.length; i++) {
        var c = e.children[i]; if (boQua(c)) continue;
        var cs = getComputedStyle(c); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
        if (/^(defs|clippath|mask|lineargradient|radialgradient|pattern|symbol|marker|style|title)$/i.test(c.tagName)) continue;
        var r = c.getBoundingClientRect(), K2 = K;
        if (c.tagName.toLowerCase() === "svg") K2 = { left: Math.max(K.left, r.left), top: Math.max(K.top, r.top), right: Math.min(K.right, r.right), bottom: Math.min(K.bottom, r.bottom) };
        if (r.width > 0.5 && r.height > 0.5 && coVe(c, cs, r, A0)) {
          var x0 = Math.max(K.left, r.left), y0 = Math.max(K.top, r.top), x1 = Math.min(K.right, r.right), y1 = Math.min(K.bottom, r.bottom);
          if (x1 > x0 && y1 > y0) u = u ? { l: Math.min(u.l, x0), t: Math.min(u.t, y0), r: Math.max(u.r, x1), b: Math.max(u.b, y1) } : { l: x0, t: y0, r: x1, b: y1 };
        }
        if (!/^(text|image|foreignobject)$/i.test(c.tagName)) di(c, K2);
      }
    })(root, { left: R0.left, top: R0.top, right: R0.right, bottom: R0.bottom });
    return u ? { x: u.l - R0.left, y: u.t - R0.top, w: u.r - u.l, h: u.b - u.t, W: R0.width, H: R0.height } : null;
  }
  function chupMot(hold) {
    DEM_NEN = true; var v0 = vung(hold); DEM_NEN = false;   // cỡ hình theo cả cảnh (như #199) – cắt theo phần vẽ, không lấy nền
    var v = vung(hold); if (!v || v.w < 16 || v.h < 12) return "";
    var pad = 4; v.x = Math.max(0, v.x - pad); v.y = Math.max(0, v.y - pad); v.w = Math.min(v.W - v.x, v.w + 2 * pad); v.h = Math.min(v.H - v.y, v.h + 2 * pad);
    var node = nhanBan(hold), A0 = v.W * v.H;
    /* bỏ nền / viền / bóng của các khung lớn (thẻ cảnh màn con) – bản in chỉ giữ phần vẽ */
    (function lot(s, d) {
      var r = s.getBoundingClientRect();
      if (!(s instanceof SVGElement) && s.children.length && (r.width * r.height >= 0.2 * A0 || r.width * r.height >= 0.5 * v.w * v.h)) { d.style.background = "none"; d.style.border = "0"; d.style.boxShadow = "none"; d.style.outline = "0"; }
      /* #200: mảng tô đậm rất lớn (rèm sân khấu…) → tô nhạt cho đỡ tốn mực, giữ nét viền */
      if (s instanceof SVGElement && /^(path|rect|polygon|ellipse|circle)$/i.test(s.tagName) && r.width * r.height >= 0.3 * v.w * v.h) { var f = sang(getComputedStyle(s).fill); if (f && f.a > 0.5 && f.l < 0.6) { var m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(s).fill); d.style.fill = "rgb(" + [1, 2, 3].map(function (j) { return Math.round(+m[j] + (255 - m[j]) * 0.72); }).join(",") + ")"; } }
      var a = s.children, b = d.children, j = 0;
      for (var i = 0; i < a.length; i++) { if (boQua(a[i])) continue; lot(a[i], b[j++]); }
    })(hold, node);
    node.style.position = "absolute"; node.style.left = (-v.x).toFixed(1) + "px"; node.style.top = (-v.y).toFixed(1) + "px"; node.style.margin = "0"; node.style.zoom = "1";
    node.style.width = v.W.toFixed(1) + "px"; node.style.height = v.H.toFixed(1) + "px"; node.style.maxWidth = "none"; node.style.maxHeight = "none"; node.style.flex = "none";
    var kz0 = v0 ? Math.min(1.3, KHUNG_W / v0.w, KHUNG_H / v0.h) : 1.3, kz = Math.min(1.3, KHUNG_W / v.w, KHUNG_H / v.h, kz0 * 1.35);
    if (window.In213 && In213.TO[KIND_IN]) kz = Math.min(1.6, KHUNG_W / v.w, In213.TO[KIND_IN] / v.h);   /* #213: hình phải đọc được số (thước đo góc) → cho cao hơn */   // bỏ nền rồi phóng tối đa 1,35 lần cỡ cũ
    var st = GIA.length ? "<style>" + GIA.join("") + "</style>" : ""; GIA = [];
    return st + '<div style="width:' + Math.round(v.w * kz) + "px;height:" + Math.round(v.h * kz) + 'px;overflow:hidden;position:relative;contain:paint"><div style="zoom:' + kz.toFixed(3) + ";width:" + Math.round(v.w) + "px;height:" + Math.round(v.h) + 'px;overflow:hidden;position:relative;contain:paint">' + node.outerHTML + "</div></div>";
  }
  /* #200 (D116, Minh 28/12): câu đã ghi số lượng trong lời đề → bản in không vẽ đủ vật, chỉ 1 hàng gợi ý (2–4 vật + "…");
     hình chỉ trang trí / trùng nội dung → bỏ. Câu mà hình LÀ dữ kiện (đếm hình, biểu đồ, nhiệt kế, thước, đồng hồ, tia số, lịch, hình học…) giữ đủ hình.
     GOI_Y[kind] = chỗ lấy hình vật trong cảnh · BO_HINH: cảnh chỉ trang trí (copy_tray luôn vẽ sư tử dù lời đề là voi/hổ… → bỏ hẳn). */
  var GOI_Y = { l2_chia: ".l2-chia-ico", l2_gap_khay: ".l2-gk-ico", l2_hop_bi: ".l2-hb-bi", l2_mang: ".l2-mang-ico", l2_tranh_roi: ".l2-roi", l2_tranh: ".l2-nhom .l2-ico", l3_to_o: ".l3-to-ico", l2_fa_ghep: ".l2-fa-ico" };
  var BO_HINH = { copy_tray: 1, l2_doc_so: 1, l3_tien: 1 };   // l3_tien: các tờ tiền đã liệt kê ở A, B, C… – bỏ hình ví cho đỡ mực
  function loiDe(q) { return String(q.prompt || "").replace(/^\[[^\]]*\]\s*/, ""); }   // (bỏ nhãn [kind|type] của danh mục thử)
  function coSo(q) { return /\d/.test(loiDe(q)); }
  var DON_VI = /^(g|kg|yến|tạ|tấn|l|ml|km|m|cm|mm|dm|ha|(k|c|d|m)?m[²³]|đồng|giờ|phút|giây|ngày|tuần|tháng|năm|thế|°C|%|lần)$/;
  function nhieuVat(q) {   // lời đề có "N vật" (N ≥ 2, không phải đơn vị đo) → vẽ lặp vài vật
    var re = /(\d[\d ]*)\s+([^\s,.?:;]+)/g, m, t = loiDe(q);
    while ((m = re.exec(t))) if (+m[1].replace(/\s/g, "") >= 2 && !DON_VI.test(m[2])) return true;
    return false;
  }
  function goiY(hold, sel, lap) {   // → '<div class="goiy">' + vài hình vật + "…" (lap: chỉ có 1 hình → vẽ lặp 3 lần)
    var ds = Array.prototype.slice.call(hold.querySelectorAll(sel)).map(function (e) { return e.tagName.toLowerCase() === "svg" ? e : e.querySelector("svg"); }).filter(Boolean);
    if (!ds.length) return "";
    var ma = ds.map(function (x) { var c = x.cloneNode(true); c.removeAttribute("class"); c.removeAttribute("style"); c.removeAttribute("width"); c.removeAttribute("height"); return svgSach(c.outerHTML); });
    var khac = uniq_(ma), chon = khac.length >= 2 ? khac.slice(0, 4) : ma.slice(0, Math.min(3, ma.length));
    if (lap && chon.length === 1) { chon = [ma[0], ma[0], ma[0]]; ma = ma.concat(ma[0], ma[0], ma[0]); }
    return '<div class="goiy">' + chon.map(function (m) { return '<span class="gv">' + m + "</span>"; }).join("") + (ma.length > chon.length ? '<span class="gd">…</span>' : "") + "</div>";
  }
  function suaCanh(q, hd) {   // #200: cảnh vẽ lệch lời đề → sửa trên bản dựng ẩn (chỉ bản in)
    var P = q.play || {}, NS = "http://www.w3.org/2000/svg";
    if (window.In213) In213.sua(q, hd);   /* #213 (D120) */
    if (P.kind === "balance") {   // balance chỉ có hình quả bí / dưa hấu: "bắp cải", "đu đủ"… → thẻ tên thay hình quả bí
      var it = P.item || {}, pk = hd.querySelector('[data-ov="qua-bi"]');
      if (!pk || !it.name || /^(quả\s+)?bí/i.test(it.name)) return;
      var b = pk.getBBox(), w = Math.max(b.width, 40 + 17 * it.name.length), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      while (pk.firstChild) pk.removeChild(pk.firstChild);
      var r = document.createElementNS(NS, "rect"), t = document.createElementNS(NS, "text");
      [["x", cx - w / 2], ["y", cy - 30], ["width", w], ["height", 60], ["rx", 14], ["fill", "#fff"], ["stroke", "#361D46"], ["stroke-width", 3]].forEach(function (a) { r.setAttribute(a[0], a[1]); });
      [["x", cx], ["y", cy + 10], ["text-anchor", "middle"], ["font-size", 30], ["font-weight", 800], ["fill", "#361D46"], ["font-family", "Nunito, Arial, sans-serif"]].forEach(function (a) { t.setAttribute(a[0], a[1]); });
      t.textContent = it.name; pk.appendChild(r); pk.appendChild(t);
    }
  }
  function chupHinh(qs) {   // → Promise({chỉ số câu: html hình})
    var can = []; (qs || []).forEach(function (q, i) { var k = (q.play || {}).kind; if (k && !KHONG_CHUP[k] && !(BO_HINH[k] && coSo(q)) && (!hinhTinh(q) || window.In213 && In213.CHUP_LAI[k]) && !coHinhLuaChon(q)) can.push(i);   /* #213: CHUP_LAI – có hình tĩnh nhưng bản in cần cảnh (thước đo góc đặt sẵn) */ });
    if (!can.length || !window.Canh) return Promise.resolve({});
    var kho = document.createElement("div");
    kho.setAttribute("aria-hidden", "true");
    kho.style.cssText = "position:fixed;left:-12000px;top:0;width:860px;pointer-events:none;background:#fff;color:#1d1d1f";
    document.body.appendChild(kho);
    var o = {};
    var khung = can.map(function (i) {
      var h = document.createElement("div"); h.className = "td-chup"; h.style.cssText = "width:860px;height:1000px;position:relative;overflow:hidden;background:#fff";
      var inner = document.createElement("div"); inner.className = "stage-inner"; inner.style.cssText = "width:100%;height:100%"; h.appendChild(inner); kho.appendChild(h);
      try { var x = JSON.parse(JSON.stringify(qs[i])); delete x.audio; if (x.play) x.play.__in = true; /* #213 (D120): cảnh vẽ trạng thái in */ Canh.mount(x, inner, null, {}) || QTypes.mount(x, inner, null, {}); } catch (e) {}
      return { i: i, h: h };
    });
    return new Promise(function (res) {
      var t0 = Date.now();
      (function cho() {
        var xong = khung.every(function (k) { var hd = k.h.querySelector(".play-hold"); return !hd || hd.querySelector("svg.play-svg, .play-html > :not(.play-ghost)"); });
        if (!xong && Date.now() - t0 < 4000) return setTimeout(cho, 120);
        setTimeout(function () {
          khung.forEach(function (k) { try { var hd = k.h.querySelector(".play-hold"), q = qs[k.i], g = GOI_Y[(q.play || {}).kind]; KIND_IN = (q.play || {}).kind || ""; if (hd) suaCanh(q, hd); var s = !hd ? "" : (g && coSo(q) ? goiY(hd, g, nhieuVat(q)) : "") || chupMot(hd); if (s) o[k.i] = s; } catch (e) {} });
          kho.remove(); res(o);
        }, 900);
      })();
    });
  }
  /* #216 (góp ý Nguyên): "In" = MỞ BẢNG IN CỦA MÁY – cửa sổ in tự gọi print() khi phông + hình đã nạp (nút "In lại" ở thanh trên nếu cô lỡ đóng bảng in) */
  var TU_IN = "<script>(function(){var da=0;function inNgay(){if(da)return;da=1;setTimeout(function(){try{window.focus();window.print();}catch(e){}},250);}" +
    "var f=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();var im=[].slice.call(document.images).map(function(i){return i.complete?0:new Promise(function(o){i.onload=i.onerror=o;});});" +
    "Promise.all([f].concat(im)).then(inNgay,inNgay);setTimeout(inNgay,4000);})();<\/script>";
  function ghiIn(w, tieuDe, lop, qs) {
    return chupHinh(qs).catch(function () { return {}; }).then(function (hinh) {
      if (w.closed) return; w.document.open(); w.document.write(inHtml(tieuDe, lop, qs, hinh).replace("</body>", TU_IN + "</body>")); w.document.close();
      if (window.NhatKy) NhatKy.ghi("in_de", { ten: tieuDe, lop: lop, nCau: (qs || []).length });
    });
  }
  /* ---------------- #216 (góp ý Nguyên, Minh chốt 30/12): "TẢI PDF" = FILE .pdf THẬT (bố cục D115) ----------------
     Dựng bản in (inHtml – y như bản In) trong khung ẩn 794 px (A4 96 dpi) → chia trang: đầu đề + từng câu, KHÔNG cắt câu qua trang (câu cao quá một trang thì thu
     nhỏ cho vừa) → mỗi trang vẽ bằng html2canvas (vendor/, tải khi bấm) → jsPDF A4 → tải file "<tên đề không dấu>.pdf". Chân trang "Fun Academy · tên · trang x/y".
     Không có đáp án, không ghi Mức (tieuDeHs như bản In). Dùng: taiPdf(tieuDe, lop, [q…], onTrang?) → Promise({fileName, blob, nPages, bytes}). */
  var NUNITO = null;
  function nunitoCha() {   // html2canvas vẽ chữ bằng phông của TRANG MẸ → trang giáo viên phải có Nunito (cùng tệp woff2 của bản in)
    if (NUNITO) return NUNITO;
    if (typeof FontFace === "undefined" || !document.fonts) return (NUNITO = Promise.resolve());
    var goc = new URL(".", document.baseURI).href, VI = "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB";
    var ff = [["nunito-vietnamese", VI], ["nunito-latin", null]].map(function (x) { var o = { weight: "200 1000" }; if (x[1]) o.unicodeRange = x[1]; return new FontFace("Nunito", "url(" + goc + "fonts/" + x[0] + "-wght-normal.woff2) format(\"woff2\")", o); });
    ff.forEach(function (f) { document.fonts.add(f); });
    NUNITO = Promise.all(ff.map(function (f) { return f.load().catch(function () { return null; }); }));
    return NUNITO;
  }
  function tenTep(t) { return (String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "De-toan") + ".pdf"; }
  var A4W = 794, A4H = 1123, LE_T = 49, LE_D = 57, LE_N = 57, CHAN = 26;   // 13 mm trên, 15 mm dưới / hai bên (như @page của bản in)
  var PDF_CSS = "html,body{background:#fff!important;margin:0!important}.bar{display:none!important}.giay{padding:0!important;margin:0!important;box-shadow:none!important;max-width:none!important;width:" + (A4W - 2 * LE_N) + "px;background:#fff}" +
    ".a4{width:" + A4W + "px;height:" + A4H + "px;box-sizing:border-box;padding:" + LE_T + "px " + LE_N + "px " + LE_D + "px;position:relative;overflow:hidden;background:#fff}" +
    ".a4 .giay{width:" + (A4W - 2 * LE_N) + "px}.a4-chan{position:absolute;left:0;right:0;bottom:22px;text-align:center;font:400 11.3px Nunito,Arial,sans-serif;color:#777}.pdf-thu{transform-origin:0 0}";
  function chiaTrang(d, tieuDe) {
    var giay = d.querySelector(".giay"); if (!giay) throw new Error("PDF_KHUNG");
    var dau = d.createElement("div"); dau.className = "pdf-dau";
    var con = Array.prototype.slice.call(giay.children), khoi = [dau];
    con.forEach(function (n) { if (n.matches("section.q, .end")) khoi.push(n); else dau.appendChild(n); });
    giay.insertBefore(dau, giay.firstChild);
    var H = A4H - LE_T - LE_D - CHAN;
    function cao(n) { var r = n.getBoundingClientRect(), cs = d.defaultView.getComputedStyle(n); return r.height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0); }
    var trang = [[]], dang = 0;
    khoi.forEach(function (n) {
      var h = cao(n);
      if (h > H) { var k = (H - 4) / h, b = d.createElement("div"); b.style.height = Math.floor(n.getBoundingClientRect().height * k) + "px"; n.classList.add("pdf-thu"); n.style.transform = "scale(" + k.toFixed(4) + ")"; n.style.width = (100 / k).toFixed(2) + "%"; n.parentNode.insertBefore(b, n); b.appendChild(n); n = b; h = H; }
      if (dang + h > H && trang[trang.length - 1].length) { trang.push([]); dang = 0; }
      if (n.classList && n.classList.contains("end") && !trang[trang.length - 1].length && trang.length > 1) { trang[trang.length - 2].push(n); return; }   // "– Hết –" không đứng một mình
      trang[trang.length - 1].push(n); dang += h;
    });
    trang = trang.filter(function (t) { return t.length; });
    var chan = ("Fun Academy · " + tieuDeHs(tieuDe)).replace(/\s+/g, " ");
    var body = d.body, ds = [];
    trang.forEach(function (ks, i) {
      var a4 = d.createElement("section"); a4.className = "a4";
      var g = d.createElement("div"); g.className = "giay"; ks.forEach(function (k) { g.appendChild(k); }); a4.appendChild(g);
      var f = d.createElement("div"); f.className = "a4-chan"; f.textContent = chan + " · trang " + (i + 1) + "/" + trang.length; a4.appendChild(f);
      ds.push(a4);
    });
    while (body.firstChild) body.removeChild(body.firstChild);
    ds.forEach(function (a) { body.appendChild(a); });
    return ds;
  }
  /* phông nhúng thẳng (data:) – trang PDF được vẽ bằng chính trình duyệt (html2canvas foreignObject) nên chữ, hình SVG, zoom ra y như bản In;
     ảnh SVG-trong-canvas không tự tải phông ngoài → nhúng 4 tệp woff2 (≈ 150 KB, tải một lần) */
  var PHONG64 = null;
  function phongNhung() {
    if (PHONG64) return PHONG64;
    var goc = new URL(".", document.baseURI).href, ds = ["nunito-vietnamese-wght-normal.woff2", "nunito-latin-wght-normal.woff2", "baloo-2-vietnamese-wght-normal.woff2", "baloo-2-latin-wght-normal.woff2"];
    PHONG64 = Promise.all(ds.map(function (f) {
      return fetch(goc + "fonts/" + f).then(function (r) { if (!r.ok) throw new Error("FONT"); return r.blob(); }).then(function (b) {
        return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok([goc + "fonts/" + f, fr.result]); }; fr.onerror = function () { ok(null); }; fr.readAsDataURL(b); });
      }).catch(function () { return null; });
    })).then(function (xs) { var o = {}; xs.forEach(function (x) { if (x) o[x[0]] = x[1].replace(/^data:[^;,]*/, "data:font/woff2"); }); return o; });
    PHONG64.then(function (o) { if (!Object.keys(o).length) PHONG64 = null; });
    return PHONG64;
  }
  /* vẽ MỘT trang A4 thành ảnh JPEG bằng chính trình duyệt: trang (XHTML) + CSS bản in (phông nhúng) bọc trong <svg><foreignObject> → <img> → canvas.
     Chữ, hình SVG, zoom… ra y như bản In (html2canvas tự vẽ lại thì lệch chữ khi có zoom). Trình duyệt không cho đọc canvas (bị "bẩn") → lùi về html2canvas. */
  function veTrang(d, a4, sc) {
    if (!CHROME) return veTrangH2c(d, a4, sc);
    var css = Array.prototype.map.call(d.querySelectorAll("style"), function (x) { return x.textContent; }).join("\n")
      .replace(/(^|[},\s])(html,body|html|body)\s*\{/g, "$1.pdf-body{");
    var x = new XMLSerializer().serializeToString(a4);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + A4W * sc + '" height="' + A4H * sc + '" viewBox="0 0 ' + A4W + " " + A4H + '"><foreignObject x="0" y="0" width="' + A4W + '" height="' + A4H + '">' +
      '<div xmlns="http://www.w3.org/1999/xhtml" class="pdf-body" style="width:' + A4W + 'px;height:' + A4H + 'px;font-family:Nunito,Arial,sans-serif;color:#111;font-size:15.5px;line-height:1.5;background:#fff"><style><![CDATA[' + css.replace(/\]\]>/g, "] ]>") + ']]></style>' + x + "</div></foreignObject></svg>";
    return new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () {
        setTimeout(function () {   // phông nhúng trong ảnh SVG: cho trình duyệt một nhịp để dùng phông trước khi vẽ
          try {
            var c = document.createElement("canvas"); c.width = A4W * sc; c.height = A4H * sc;
            var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
            ok(c.toDataURL("image/jpeg", 0.9));
          } catch (e) { no(e); }
        }, 60);
      };
      im.onerror = function () { no(new Error("SVG_IMG")); };
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }).catch(function () { return veTrangH2c(d, a4, sc); });
  }
  function veTrangH2c(d, a4, sc) {
    if (!a4.__boZoom) { boZoom(d, a4); a4.__boZoom = 1; }
    return window.html2canvas(a4, { scale: sc, backgroundColor: "#ffffff", logging: false, useCORS: true, windowWidth: A4W }).then(function (c) { return c.toDataURL("image/jpeg", 0.9); });
  }
  /* Safari / WebKit: ảnh SVG foreignObject vẽ thiếu hình → dùng html2canvas. html2canvas không hiểu CSS zoom (chữ vẽ lệch cỡ) → trước khi vẽ, đổi mọi zoom
     thành transform: scale (giữ nguyên chỗ và cỡ nhìn thấy): vị trí / lề nhân z, bù lề phải / dưới cho phần lớn thêm. */
  var CHROME = typeof navigator !== "undefined" && /Chrome\/|Chromium\//.test(navigator.userAgent || "") && !/Edg\/|OPR\//.test("");
  function boZoom(d, goc) {
    var w = d.defaultView, ds = [goc].concat(Array.prototype.slice.call(goc.querySelectorAll("*")));
    ds.forEach(function (e) {
      if (!(e instanceof w.HTMLElement)) return;
      var cs = w.getComputedStyle(e), z = parseFloat(e.style.zoom || cs.zoom || "1");
      if (!(z > 0) || Math.abs(z - 1) < 0.002) return;
      var tr = cs.transform && cs.transform !== "none" ? " " + cs.transform : "", px = function (v) { return /px$/.test(v) ? parseFloat(v) : null; };
      var v = {}; ["left", "top", "right", "bottom", "marginLeft", "marginTop", "marginRight", "marginBottom"].forEach(function (k) { v[k] = px(cs[k]); });
      e.style.zoom = "1";
      ["left", "top", "right", "bottom", "marginLeft", "marginTop"].forEach(function (k) { if (v[k] != null && v[k] !== 0) e.style[k] = (v[k] * z) + "px"; });
      e.style.transformOrigin = "0 0"; e.style.transform = "scale(" + z + ")" + tr;
      if (cs.position !== "absolute" && cs.position !== "fixed") {
        var bw = e.offsetWidth, bh = e.offsetHeight;
        e.style.marginRight = ((v.marginRight || 0) * z + bw * (z - 1)) + "px"; e.style.marginBottom = ((v.marginBottom || 0) * z + bh * (z - 1)) + "px";
      }
    });
  }
  function taiPdf(tieuDe, lop, qs, onTrang) {
    var f = null, ten = tenTep(tieuDeHs(tieuDe, lop));
    var napTV = window.BaoCao && BaoCao.napThuVien ? BaoCao.napThuVien() : Promise.reject(Object.assign(new Error("VENDOR"), { code: "VENDOR" }));
    return Promise.all([napTV, nunitoCha(), chupHinh(qs).catch(function () { return {}; }), phongNhung()]).then(function (v) {
      var html = inHtml(tieuDe, lop, qs, v[2]).replace("</head>", "<style>" + PDF_CSS + "</style></head>");
      Object.keys(v[3] || {}).forEach(function (u) { html = html.split("url(" + u + ")").join("url(" + v[3][u] + ")"); });
      f = document.createElement("iframe"); f.setAttribute("aria-hidden", "true"); f.setAttribute("title", "PDF");
      f.style.cssText = "position:fixed;left:-12000px;top:0;width:" + A4W + "px;height:" + A4H + "px;border:0";
      var cho = new Promise(function (ok) { f.onload = ok; });
      f.srcdoc = html; document.body.appendChild(f);
      return cho;
    }).then(function () {
      var d = f.contentDocument, fs = d.fonts;
      var napP = fs && fs.load ? Promise.all(["400 16px Nunito", "700 16px Nunito", "800 16px Nunito"].map(function (x) { return fs.load(x, "Đề Toán Họ và tên ĐIỂM 0123456789 ếọữ").catch(function () { return null; }); })).then(function () { return fs.ready; }) : Promise.resolve();
      var anh = Array.prototype.slice.call(d.images).map(function (i) { return i.complete ? null : new Promise(function (o) { i.onload = i.onerror = o; }); });
      return Promise.all([napP].concat(anh)).then(function () { return new Promise(function (o) { setTimeout(o, 120); }); }).then(function () { return chiaTrang(d, tieuDe); });
    }).then(function (ds) {
      var pdf = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true }), p = Promise.resolve();
      ds.forEach(function (a4, i) {
        p = p.then(function () { if (onTrang) onTrang(i + 1, ds.length); return veTrang(f.contentDocument, a4, 2); })
          .then(function (url) { if (i) pdf.addPage("a4", "portrait"); pdf.addImage(url, "JPEG", 0, 0, 210, 297, undefined, "FAST"); });
      });
      return p.then(function () {
        pdf.setProperties({ title: tieuDeHs(tieuDe, lop), creator: "Fun Academy · TestHub" });
        var blob = pdf.output("blob");
        if (!(window.APP_CONFIG && APP_CONFIG.pdfKhongTai)) luuTep(blob, ten);   // pdfKhongTai: bộ kiểm lấy blob, không mở hộp tải
        if (window.NhatKy) NhatKy.ghi("tai_pdf", { ten: tieuDe, lop: lop, nCau: qs.length, trang: ds.length });
        return { fileName: ten, blob: blob, nPages: ds.length, bytes: blob.size };
      });
    }).then(function (r) { if (f) f.remove(); return r; }, function (e) { if (f) f.remove(); throw e; });
  }
  function luuTep(blob, ten) {
    var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = ten; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  /* nút "Tải PDF": chữ trên nút báo tiến độ; lỗi → bảng báo nói rõ + Làm lại */
  function nutTaiPdf(lay) {   // lay() → Promise({tieuDe, lop, qs})
    var b = el("button.td-btn.ph.td-pdf", { type: "button", title: "Tải về máy file PDF đề cho học sinh (khổ A4, không có đáp án)" }, "Tải PDF");
    b.addEventListener("click", function chay(e) {
      if (e && e.stopPropagation) e.stopPropagation();
      if (b.disabled) return; b.disabled = true; b.textContent = "Đang tạo PDF…";
      Promise.resolve().then(lay).then(function (x) {
        if (!x || !x.qs || !x.qs.length) throw Object.assign(new Error("Đề chưa có câu."), { code: "TRONG" });
        return taiPdf(x.tieuDe, x.lop, x.qs, function (i, n) { b.textContent = "Đang tạo PDF " + i + "/" + n + "…"; });
      }).then(function (r) {
        b.disabled = false; b.textContent = "Tải PDF";
        UI.bao({ loai: "ok", tieuDe: "Đã tải PDF", chu: r.fileName + " · " + r.nPages + " trang" });
      }, function (er) {
        b.disabled = false; b.textContent = "Tải PDF";
        UI.bao({ loai: "loi", tieuDe: "Chưa tạo được PDF", chu: UI.errCode(er) === "TRONG" ? "Đề chưa có câu." : UI.errCode(er) === "VENDOR" ? "Không tải được bộ tạo PDF – kiểm tra mạng rồi bấm Làm lại." : UI.loiLuu(er),
          nut: UI.errCode(er) === "TRONG" ? [] : [{ ten: "Làm lại", chinh: true, fn: function () { chay(); } }] });
      });
    });
    return b;
  }
  function choIn(w) { try { w.document.open(); w.document.write('<!DOCTYPE html><meta charset="utf-8"><title>Đang chuẩn bị bản in…</title><p style="font:700 18px Nunito,Arial,sans-serif;color:#361D46;padding:40px;text-align:center">Đang chuẩn bị bản in…</p>'); w.document.close(); } catch (e) {} }
  function inDe(tieuDe, lop, qs) {
    var w = window.open("", "_blank");
    if (!w) { UI.toast("Trình duyệt chặn cửa sổ in – cho phép cửa sổ bật lên rồi bấm lại", "warn"); return null; }
    choIn(w); if (qs && qs.length) ghiIn(w, tieuDe, lop, qs); return w;
  }

  /* ---------------- Đề của tôi ---------------- */
  function deCuaToi(host, ctx) {
    css(); UI.clear(host); var w = el("div.td-wrap"); host.appendChild(w);
    w.appendChild(el("div.td-off", "Đang tải…"));
    UI.call("deCuaToi", ctx.token).then(function (r) {
      UI.clear(w);
      w.appendChild(el("div.td-h", el("h1", "Đề của tôi")));   /* #196 (D114): giới hạn 10 đề/tuần không hiện – chạm mới báo */
      var boss = ctx.user && ctx.user.role && ctx.user.role !== "teacher", han = (r.gioiHan && r.gioiHan.tuan) || 10;
      var g = el("div.td-grid"); w.appendChild(g);
      var moi = el("button.td-card.td-new", { type: "button" }, "+ Tạo đề mới");
      if (!r.quyen.tuTao) { moi.disabled = true; moi.title = "Thầy phụ trách đang tắt quyền tạo đề"; }
      moi.addEventListener("click", function () { if (!boss && r.tuanNay >= han) return UI.toast(tuanMsg(han), "warn"); chonCachTao(ctx); }); g.appendChild(moi);
      r.de.forEach(function (d) {
        var c = el("div.td-card", el("b", d.title), el("span.td-muted", tenLop(d.lop) + " · " + d.nCau + " câu" + (d.daGiao ? " · đã giao" : "") + (d.shared ? " · đã chia sẻ" : "")), el("span.td-muted", new Date(d.updatedAt).toLocaleDateString("vi-VN")));
        var sua = el("button.td-btn.td-sua", { type: "button" }, "Sửa");   /* #208 (M207): nút Sửa → mở lại trình tạo đề với đề này */
        sua.addEventListener("click", function (e) { e.stopPropagation(); ctx.go("#/tao-de/" + encodeURIComponent(d.id)); });
        var xoa = el("button.td-btn.ph", { type: "button" }, "Xoá"), inB = el("button.td-btn.ph.td-in", { type: "button" }, "In");
        if (!r.quyen.inPdf) { inB.disabled = true; inB.title = "Thầy phụ trách đang tắt quyền in PDF"; }
        inB.addEventListener("click", function (e) { e.stopPropagation(); var w0 = inDe(d.title, d.lop, []); if (!w0) return; UI.call("moDe", ctx.token, d.id).then(function (x) { ghiIn(w0, x.de.title, x.de.lop, x.de.cau.map(function (c) { return c.q; })); }, function (er) { w0.close(); loi(er); }); });
        xoa.addEventListener("click", function (e) { e.stopPropagation(); if (!confirm("Xoá đề \"" + d.title + "\" khỏi Đề của tôi?")) return; UI.call("xoaDe", ctx.token, d.id).then(function () { if (window.NhatKy) NhatKy.ghi("xoa_de", { de: d.id, ten: d.title }); UI.bao({ loai: "ok", tieuDe: "Đã xoá đề", chu: "«" + d.title + "»" }); deCuaToi(host, ctx); }, function (er) { UI.bao({ loai: "loi", tieuDe: "Chưa xoá được đề", chu: UI.loiLuu(er) }); });   /* #216 */ });
        var pdfB = nutTaiPdf(function () { return UI.call("moDe", ctx.token, d.id).then(function (x) { return { tieuDe: x.de.title, lop: x.de.lop, qs: x.de.cau.map(function (c) { return c.q; }) }; }); });   /* #216 */
        if (!r.quyen.inPdf) { pdfB.disabled = true; pdfB.title = "Thầy phụ trách đang tắt quyền in PDF"; }
        c.appendChild(el("div.td-row", sua, inB, pdfB, xoa)); c.addEventListener("click", function () { ctx.go("#/tao-de/" + encodeURIComponent(d.id)); }); g.appendChild(c);
      });
    }, function (e) { if (chuaBat(e)) baoChuaBat(w); else { UI.clear(w); w.appendChild(el("div.td-off", UI.errText(e))); } });
  }
  function chonCachTao(ctx) {
    var m = el("div.td-modal"), v = veil(m);
    var lop = lopMd(ctx.lop), hk = hkCua(lop, "HK1"), muc = 2, n = SO_CAU_MD;
    var trong = el("button.td-card.td-new", { type: "button" }, "Đề trống");
    trong.addEventListener("click", function () { try { localStorage.removeItem(NHAP_MOI); } catch (e) {} v.remove(); ctx.go("#/tao-de/moi"); });   /* #196: đề trống = trống thật (bỏ bản nháp lượt trước) */
    /* #196 (D114): Lớp, Học kỳ = ô thả xuống · Độ khó = thanh kéo 4 nấc · Số câu − / + (mặc định 10) */
    var sLop = el("select.td-sel", { "aria-label": "Lớp" }); LOP.forEach(function (x) { sLop.appendChild(el("option", { value: x[0], selected: x[0] === lop ? "selected" : null }, x[1])); });
    var sHk = el("select.td-sel", { "aria-label": "Học kỳ" });
    function veHk() { UI.clear(sHk); hk = hkCua(lop, hk); (lop === "TTH" ? HK.filter(function (x) { return x[0] === "CN"; }) : HK).forEach(function (x) { sHk.appendChild(el("option", { value: x[0], selected: x[0] === hk ? "selected" : null }, x[1])); }); sHk.disabled = lop === "TTH"; }
    sLop.addEventListener("change", function () { lop = sLop.value; if (lop !== "TTH" && hk === "CN") hk = "HK1"; veHk(); });
    sHk.addEventListener("change", function () { hk = sHk.value; }); veHk();
    var dkV = el("span.td-dkv"), thanh = el("input", { type: "range", min: "1", max: "4", step: "1", value: String(muc), "aria-label": "Độ khó" }), nac = el("div.td-dkn");
    MUC_TEN.forEach(function (t, i) { var b = el("button", { type: "button" }, t); b.addEventListener("click", function () { muc = i + 1; thanh.value = String(muc); veDk(); }); nac.appendChild(b); });
    function veDk() { dkV.textContent = "Mức " + muc + " · " + MUC_TEN[muc - 1]; Array.prototype.forEach.call(nac.children, function (b, i) { b.setAttribute("aria-pressed", String(i + 1 === muc)); }); }
    thanh.addEventListener("input", function () { muc = +thanh.value; veDk(); }); veDk();
    var out = el("output", String(n)), bt = el("button", { type: "button", "aria-label": "Bớt một câu" }, "−"), bc = el("button", { type: "button", "aria-label": "Thêm một câu" }, "+");
    function veN() { out.textContent = String(n); bt.disabled = n <= SO_CAU_MIN; bc.disabled = n >= MAX_CAU; }
    bt.addEventListener("click", function () { n = Math.max(SO_CAU_MIN, n - 1); veN(); }); bc.addEventListener("click", function () { n = Math.min(MAX_CAU, n + 1); veN(); }); veN();
    var ok = el("button.td-btn", { type: "button" }, "Ráp đề");
    ok.addEventListener("click", function () { v.remove(); ctx.go("#/tao-de/moi?goi-y=" + encodeURIComponent([lop, hk, muc, n].join("|"))); });
    var form = el("div.td-card.td-goiy", el("b", "Đề gợi ý"),
      el("div.td-fs", el("label.td-f", el("span", "Lớp"), sLop), el("label.td-f", el("span", "Học kỳ"), sHk)),
      el("div.td-f.td-dk", el("span", "Độ khó: ", dkV), thanh, nac),
      el("div.td-f", el("span", "Số câu"), el("div.td-step", bt, out, bc)), ok);
    m.appendChild(el("div.td-h", el("h1", "Tạo đề mới"))); m.appendChild(el("div.td-grid", trong, form));
  }

  /* ---------------- Trình tạo đề – A Hai cột ---------------- */
  function trinhTao(host, ctx, id, goiY) {
    css(); UI.clear(host); var w = el("div.td-wrap"); host.appendChild(w); w.appendChild(el("div.td-off", "Đang tải…"));
    var S = { id: id || null, title: "Đề mới", lop: ctx.lop || "2", hk: "HK1", cau: [], sua: -1, kn: null, muc: 1, mau: null, mo: {} };
    var nhap = "apptest.tutao.nhap." + (id || "moi");
    var dich = ctx.tuKn && ctx.tuKn.classId && /^(nha|kt)$/.test(ctx.tuKn.dich || "") ? ctx.tuKn.dich : "";   // #208: đích sau khi soạn (nha = bài về nhà, kt = test trên lớp)
    function duoi() { return dich ? "?lop-id=" + encodeURIComponent(ctx.tuKn.classId) + "&dich=" + dich : ""; }
    kyNang(ctx).then(function () {
      if (id) return UI.call("moDe", ctx.token, id).then(function (r) { S.title = r.de.title; S.lop = r.de.lop || S.lop; S.cau = r.de.cau; S.daGiao = +r.de.daGiao || 0; });
      if (goiY) { var g = goiY.split("|"), mg = /^[A-D]$/i.test(g[2]) ? "ABCD".indexOf(g[2].toUpperCase()) + 1 : Math.max(1, Math.min(4, +g[2] || 2)), ng = Math.max(SO_CAU_MIN, Math.min(MAX_CAU, +g[3] || SO_CAU_MD));
        S.lop = g[0]; S.hk = hkCua(g[0], g[1]); S.muc = mg;
        return UI.call("deGoiY", ctx.token, { lop: S.lop, hk: S.hk, muc: mg, doKho: "ABCD".charAt(mg - 1), n: ng }).then(function (r) { S.cau = (r.cau || []).slice(0, ng); S.title = "Đề gợi ý · " + tenLop(S.lop) + " · Mức " + mg; }); }
      if (ctx.tuKn && ctx.tuKn.kn && ctx.tuKn.kn.length) {   // #205: từ "Ưu tiên dạy gì cho lớp này" – mỗi kỹ năng đã tick 1 câu, cô sửa tiếp được
        var dn = new Date();
        return UI.call("deTuKyNang", ctx.token, { classId: ctx.tuKn.classId || "", lop: S.lop, skills: ctx.tuKn.kn }).then(function (r) {
          S.cau = (r.cau || []).slice(0, MAX_CAU); S.title = "Ôn tập " + dn.getDate() + "/" + (dn.getMonth() + 1);
          if (r.muc) S.muc = r.muc;
          if ((r.boQua || []).length) UI.toast(r.boQua.length + " kỹ năng chưa tạo được câu", "warn");
        });
      }
      try { var d = JSON.parse(localStorage.getItem(nhap) || "null"); if (d && d.cau) { S.title = d.title; S.lop = d.lop; S.cau = d.cau; S.chuaLuu = d.cau.length > 0; } } catch (e) {}
    }).then(function () { ve(); }, function (e) { if (chuaBat(e)) baoChuaBat(w); else { UI.clear(w); w.appendChild(el("div.td-off", UI.errText(e))); } });

    var L, R, mauHost, daHost, btnThem, list, nCau, ten;
    function luuNhap() { S.chuaLuu = true; try { localStorage.setItem(nhap, JSON.stringify({ title: S.title, lop: S.lop, cau: S.cau })); } catch (e) {} }
    /* #216 D123: nhật ký – mở trình tạo đề; rời đi khi đề có câu mà chưa lưu → "tao_de_khong_luu" */
    function nk(viec, ct) { if (window.NhatKy) NhatKy.ghi(viec, ct); }
    function knDe() { var o = []; S.cau.forEach(function (c) { if (c.ref && c.ref.kn && o.indexOf(c.ref.kn) < 0) o.push(c.ref.kn); }); return o.slice(0, 12); }
    function nkRoi(e) {
      if (!S.chuaLuu || !S.cau.length || S.nkRoi) return;
      S.nkRoi = true; nk("tao_de_khong_luu", { de: S.id || "", ten: S.title, lop: S.lop, nCau: S.cau.length, kn: knDe() });
      if (e && e.type === "pagehide" && window.NhatKy) NhatKy.guiNgay();
    }
    window.addEventListener("hashchange", function roi() { window.removeEventListener("hashchange", roi); window.removeEventListener("pagehide", nkRoi); nkRoi(); });
    window.addEventListener("pagehide", nkRoi);
    nk("mo_tao_de", { de: id || "", lop: ctx.lop, goiY: goiY || "", tuKyNang: !!(ctx.tuKn && ctx.tuKn.kn && ctx.tuKn.kn.length) });
    function ve() {
      UI.clear(w);
      ten = el("input", { type: "text", value: S.title, "aria-label": "Tên đề", maxlength: "120" }); ten.addEventListener("input", function () { S.title = ten.value; luuNhap(); });
      nCau = el("span.td-pill"); var xem = el("button.td-btn.ph", { type: "button" }, "Xem như học sinh"), inPdf = el("button.td-btn.ph.td-in", { type: "button", title: "In đề cho học sinh – mở bảng in của máy (khổ A4, không có đáp án)" }, "In"), taiB = nutTaiPdf(function () { return { tieuDe: (S.title || "").trim() || "Đề giáo viên tạo", lop: S.lop, qs: S.cau.map(function (c) { return c.q; }) }; }), luu = el("button.td-btn.td-luu" + (dich ? ".ph" : ""), { type: "button" }, S.daGiao ? "Lưu thành đề mới" : "Lưu đề");
      var ve1 = el("a", { href: "#/de-cua-toi" }, "‹ Đề của tôi");
      /* #208 (M207): mở từ "Ưu tiên dạy gì" → cô xem, sửa đề ở đây rồi mới giao bài về nhà / làm test trên lớp (lưu trước rồi sang màn giao) */
      var diB = dich ? el("button.td-btn.td-dich", { type: "button" }, dich === "nha" ? "Giao bài về nhà" : "Làm test trên lớp") : null;
      if (diB) diB.addEventListener("click", function () {
        if (!S.cau.length) return UI.toast("Đề chưa có câu", "warn");
        diB.disabled = true; luuDe(true).then(function (r) {
          ctx.go("#/lop/" + encodeURIComponent(ctx.tuKn.classId) + (dich === "nha" ? "/nha?de=" + encodeURIComponent(r.testId) + "&ca-lop=1" : "/de?de=" + encodeURIComponent(r.testId)));
        }, function () { diB.disabled = false; });
      });
      xem.addEventListener("click", xemHs); inPdf.addEventListener("click", function () { if (!S.cau.length) return UI.toast("Đề chưa có câu", "warn"); inDe((S.title || "").trim() || "Đề giáo viên tạo", S.lop, S.cau.map(function (c) { return c.q; })); }); luu.addEventListener("click", function () { luuDe(false).catch(function () {}); });
      S.diB = diB; w.appendChild(el("div.td-top", ve1, ten, nCau, xem, inPdf, taiB, luu, diB));
      L = el("div.td-box"); R = el("div.td-box"); w.appendChild(el("div.td-two", L, R));
      veTrai(); vePhai();
    }
    function veTrai() {
      UI.clear(L); mauHost = null;
      /* #196 (D114): Lớp + Học kỳ = ô thả xuống; Tiền tiểu học chỉ "Cả năm" */
      S.hk = hkCua(S.lop, S.hk);
      var sl = el("select.td-sel", { "aria-label": "Lớp" }); LOP.forEach(function (x) { var co = KN.some(function (k) { return k.lop === x[0]; }); sl.appendChild(el("option", { value: x[0], selected: S.lop === x[0] ? "selected" : null, disabled: co ? null : "disabled" }, x[1] + (co ? "" : " (chưa có)"))); });
      sl.addEventListener("change", function () { S.lop = sl.value; if (S.lop !== "TTH" && S.hk === "CN") S.hk = "HK1"; veTrai(); });
      var sh = el("select.td-sel", { "aria-label": "Học kỳ" }); (S.lop === "TTH" ? HK.filter(function (x) { return x[0] === "CN"; }) : HK).forEach(function (x) { sh.appendChild(el("option", { value: x[0], selected: S.hk === x[0] ? "selected" : null }, x[1])); });
      sh.disabled = S.lop === "TTH"; sh.addEventListener("change", function () { S.hk = sh.value; veTrai(); });
      L.appendChild(el("h2", S.sua >= 0 ? "Đang sửa câu " + (S.sua + 1) : "Chọn câu"));
      L.appendChild(el("div.td-fs", el("label.td-f", el("span", "Lớp"), sl), el("label.td-f", el("span", "Học kỳ"), sh)));
      var ds = KN.filter(function (k) { return k.lop === S.lop && (S.hk === "CN" || k.hk === S.hk || k.hk === "CN"); }), cds = {};
      ds.forEach(function (k) { (cds[k.chuDe] = cds[k.chuDe] || []).push(k); });
      var dung = {}; S.cau.forEach(function (c) { if (c.ref) dung[c.ref.kn] = (dung[c.ref.kn] || 0) + 1; });
      Object.keys(cds).forEach(function (cd) {
        var box = el("div.td-cd"), mo = !!S.mo[cd] || cds[cd].some(function (k) { return S.kn === k.id; });
        var h = el("button.td-cdh", { type: "button", "aria-expanded": String(mo) }, (mo ? "▾ " : "▸ ") + cd); h.addEventListener("click", function () { S.mo[cd] = !mo; if (mo && cds[cd].some(function (k) { return S.kn === k.id; })) { S.kn = null; S.mau = null; } veTrai(); });
        box.appendChild(h);
        if (mo) { var kns = el("div.td-kns"); box.appendChild(kns); cds[cd].forEach(function (k) {
          var b = el("button.td-kn", { type: "button", "aria-pressed": String(S.kn === k.id) }, el("span", k.ten), el("span.td-muted", dung[k.id] ? dung[k.id] + " câu" : ""));
          b.addEventListener("click", function () { if (S.kn === k.id && S.sua < 0) { S.kn = null; S.mau = null; veTrai(); return; } S.kn = k.id; S.mau = null; S.phep = ""; S.cach = ""; S.soCau = 1; veTrai(); layMau(); });
          kns.appendChild(b); if (S.kn === k.id) kns.appendChild(pnlKn());   /* ô chọn mức hiện NGAY DƯỚI tên kỹ năng */
        }); }
        L.appendChild(box);
      });
      if (!ds.length) L.appendChild(el("p.td-muted", "Lớp này chưa có kỹ năng."));
      L.appendChild(tuSoan());
    }
    function pnlKn() {
      var p = el("div.td-pnl");
      /* #218 (Minh duyệt lô 215, K12C): khuôn có 5 mức → thêm chip "Mức 5" (máy chủ gửi soMuc theo kỹ năng / theo cách hỏi); cách hỏi đang chọn chỉ 4 mức → Mức 5 lùi về 4 */
      var kk = knOf(S.kn) || {}, soMuc = Math.max(4, +kk.soMuc || 4), dsMuc = [];
      if (S.cach) { var cc = (kk.cach || []).filter(function (x) { return x.id === S.cach; })[0]; if (cc) soMuc = Math.max(4, +cc.soMuc || 4); }
      if (S.muc > soMuc) { S.muc = soMuc; S.mau = null; }
      for (var mm = 1; mm <= soMuc; mm++) dsMuc.push(mm);
      var rm = el("div.td-row"); dsMuc.forEach(function (m) { var b = el("button.td-chip", { type: "button", "aria-pressed": String(S.muc === m) }, "Mức " + m); b.addEventListener("click", function () { S.muc = m; S.mau = null; veTrai(); layMau(); }); rm.appendChild(b); });
      /* #174 (Minh 24/12 K16): MENU CON của khuôn đặt tính – chọn phép (kỹ năng gộp cộng, trừ) + số câu thêm một lần */
      var kMenu = (knOf(S.kn) || {}).menu, rp = null, rs = null;
      if (kMenu && kMenu.phep) { rp = el("div.td-row", el("span.td-muted", "Phép:")); [["", "Cả hai"]].concat(kMenu.phep.map(function (x) { return [x.id, x.ten]; })).forEach(function (x) { var b = el("button.td-chip", { type: "button", "aria-pressed": String((S.phep || "") === x[0]) }, x[1]); b.addEventListener("click", function () { S.phep = x[0]; S.mau = null; veTrai(); layMau(); }); rp.appendChild(b); }); }
      if (kMenu && kMenu.soCau) { rs = el("div.td-row", el("span.td-muted", "Số câu:")); kMenu.soCau.forEach(function (n) { var b = el("button.td-chip", { type: "button", "aria-pressed": String((S.soCau || 1) === n) }, String(n)); b.addEventListener("click", function () { S.soCau = n; veTrai(); }); rs.appendChild(b); }); }
      /* #211 (D119): kỹ năng có ≥ 2 cách hỏi → chọn cách hỏi (mặc định "Trộn": mỗi câu máy chọn một cách) */
      var kCach = (knOf(S.kn) || {}).cach, rc = null;
      if (kCach && kCach.length > 1) { rc = el("div.td-row", el("span.td-muted", "Cách hỏi:")); var cw = el("div.td-cach"); rc.appendChild(cw);
        [{ id: "", ten: "Trộn" }].concat(kCach).forEach(function (x) { var b = el("button.td-chip" + (x.id ? "" : ".td-tron"), { type: "button", "aria-pressed": String((S.cach || "") === x.id), "data-cach": x.id || "tron" });
          if (x.anh) { var im = el("img", { src: x.anh, alt: "", loading: "lazy" }); im.addEventListener("error", function () { im.remove(); }); b.appendChild(im); }
          b.appendChild(el("span", x.ten)); b.addEventListener("click", function () { S.cach = x.id; S.mau = null; veTrai(); layMau(); }); cw.appendChild(b); }); }
      mauHost = el("div.td-stage.hs"); daHost = el("div.td-da");   /* #196: .hs = bộ màu màn con (chữ số đặt tính, hình… không còn chìm trên nền đêm) */
      var doi = el("button.td-btn.ph", { type: "button" }, "Đổi câu hỏi"); doi.addEventListener("click", function () { nk("doi_cau_hoi", { kn: S.kn, muc: S.muc, lop: S.lop, cach: S.cach || "" }); layMau(); });
      var nThem = kMenu && S.sua < 0 ? (S.soCau || 1) : 1;
      btnThem = el("button.td-btn", { type: "button" }, S.sua >= 0 ? "Thay câu " + (S.sua + 1) : nThem > 1 ? "Thêm " + nThem + " câu vào đề" : "Thêm vào đề"); btnThem.addEventListener("click", themMau);
      p.appendChild(rm); if (rc) p.appendChild(rc); if (rp) p.appendChild(rp); if (rs) p.appendChild(rs); p.appendChild(mauHost); p.appendChild(daHost); p.appendChild(el("div.td-row", doi, btnThem));
      if (S.mau) setTimeout(hienMau, 0); else mauHost.appendChild(el("div.td-muted", "Đang tạo câu hỏi…"));
      return p;
    }
    function layMau() {
      if (!S.kn) return; if (mauHost) { UI.clear(mauHost); mauHost.appendChild(el("div.td-muted", "Đang tạo câu hỏi…")); }
      UI.call("cauMau", ctx.token, { kn: S.kn, muc: S.muc, phep: S.phep || "", cach: S.cach || "tron", trong: S.cau.filter(function (c) { return c.ref; }).map(function (c) { return c.ref; }) }).then(function (r) { S.mau = r; hienMau(); }, loi);
    }
    function hienMau() { if (!mauHost || !S.mau) return; veCau(S.mau.q, mauHost); if (S.mau.nangCao) mauHost.insertBefore(ncTag(), mauHost.firstChild);   /* #179: dòng riêng trên câu (không đè lời đề ở 390 px) */ mauHost.appendChild(el("div.td-da-in", "Đáp án: ", el("b", daTxt(S.mau)))); daHost.textContent = ""; }   /* #176: đáp án trong thẻ (mẫu) */
    function themMau() {
      if (!S.mau) return; var c = { ref: S.mau.ref, q: S.mau.q, dapAn: S.mau.dapAn }; if (S.mau.nangCao) c.nangCao = true;
      if (S.sua >= 0) { S.cau[S.sua] = c; S.sua = -1; } else { if (S.cau.length >= MAX_CAU) return UI.toast("Mỗi đề tối đa " + MAX_CAU + " câu", "warn"); S.cau.push(c); }
      nk("them_cau", { kn: c.ref && c.ref.kn, muc: c.ref && c.ref.muc, lop: S.lop, soCau: (knOf(S.kn) || {}).menu ? (S.soCau || 1) : 1 });
      var con = (knOf(S.kn) || {}).menu ? Math.min((S.soCau || 1) - 1, MAX_CAU - S.cau.length) : 0;   /* #174 menu con: thêm N câu cùng kỹ năng, mức, phép (mỗi câu số khác) */
      S.mau = null; luuNhap(); veTrai(); vePhai();
      (function them(k) {
        if (k <= 0) { layMau(); return; }
        UI.call("cauMau", ctx.token, { kn: S.kn, muc: S.muc, phep: S.phep || "", cach: S.cach || "tron", trong: S.cau.filter(function (x) { return x.ref; }).map(function (x) { return x.ref; }) })
          .then(function (r) { var c2 = { ref: r.ref, q: r.q, dapAn: r.dapAn }; if (r.nangCao) c2.nangCao = true; S.cau.push(c2); luuNhap(); vePhai(); them(k - 1); }, loi);
      })(con);
    }
    function tuSoan() {
      var box = el("div.td-cd.td-tu"), loai = "so", pa = ["", ""], dung = 0;
      var txt = el("textarea", { placeholder: "Chữ của câu hỏi (không hình)" }), da = el("input", { type: "text", placeholder: "Đáp số" }), paBox = el("div");
      var rl = el("div.td-row"); [["so", "Điền số"], ["tn", "Trắc nghiệm"]].forEach(function (x) { var b = el("button.td-chip", { type: "button", "aria-pressed": String(loai === x[0]) }, x[1]); b.addEventListener("click", function () { loai = x[0]; Array.prototype.forEach.call(rl.children, function (c) { c.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); veLoai(); }); rl.appendChild(b); });
      function veLoai() {
        UI.clear(paBox);
        if (loai === "so") { paBox.appendChild(el("div.td-row", da)); return; }
        pa.forEach(function (v, i) { var r = el("input", { type: "radio", name: "td-dung", checked: i === dung ? "checked" : null }), t = el("input", { type: "text", value: v, placeholder: "Phương án " + "ABCDEF"[i] }); r.addEventListener("change", function () { dung = i; }); t.addEventListener("input", function () { pa[i] = t.value; }); paBox.appendChild(el("div.td-row", r, t)); });
        var them = el("button.td-btn.ph", { type: "button" }, "Thêm phương án"); them.disabled = pa.length >= 6; them.addEventListener("click", function () { pa.push(""); veLoai(); }); paBox.appendChild(them);
      }
      var add = el("button.td-btn", { type: "button" }, "Thêm vào đề");
      add.addEventListener("click", function () {
        var chu = txt.value.trim(); if (!chu) return UI.toast("Gõ chữ của câu hỏi trước", "warn");
        if (S.cau.length >= MAX_CAU && S.sua < 0) return UI.toast("Mỗi đề tối đa " + MAX_CAU + " câu", "warn");
        var tu, q, dap;
        if (loai === "so") { var d = da.value.replace(/\s+/g, ""); if (!d) return UI.toast("Gõ đáp số", "warn"); tu = { loai: "so", chu: chu, dapAn: d }; q = { type: "number", prompt: chu, blanks: [{ id: "b1", label: "", width: Math.min(6, Math.max(2, d.length)) }] }; dap = d; }
        else { var p2 = pa.map(function (x) { return x.trim(); }), ok = p2.filter(Boolean); if (ok.length < 2 || !p2[dung]) return UI.toast("Cần ít nhất 2 phương án và chấm phương án đúng", "warn"); tu = { loai: "tn", chu: chu, phuongAn: ok, dung: ok.indexOf(p2[dung]) }; q = { type: "choice", prompt: chu, choices: ok.map(function (x, i) { return { id: "abcdef"[i], text: x }; }) }; dap = "abcdef"[tu.dung]; }
        var c = { tu: tu, q: q, dapAn: dap };
        if (S.sua >= 0) { S.cau[S.sua] = c; S.sua = -1; } else S.cau.push(c);
        nk("them_cau", { lop: S.lop, tuSoan: tu.loai });
        luuNhap(); veTrai(); vePhai();
      });
      /* #196 (D114): thu gọn – cần mới bấm mở */
      var mo = !!S.tuMo, hd = el("button.td-cdh.td-tuh", { type: "button", "aria-expanded": String(mo) }, (mo ? "▾ " : "▸ ") + "Tự soạn câu");
      hd.addEventListener("click", function () { S.tuMo = !S.tuMo; veTrai(); });
      box.appendChild(hd); if (mo) { box.appendChild(txt); box.appendChild(rl); box.appendChild(paBox); box.appendChild(el("div.td-row", add)); veLoai(); }
      return box;
    }
    function nhan(c) { if (c.tu) return ["Tự soạn · " + (c.tu.loai === "tn" ? "Trắc nghiệm" : "Điền số"), c.tu.chu]; var k = knOf(c.ref.kn) || { ten: c.ref.kn, lop: "" }; return [(k.lop !== S.lop ? tenLop(k.lop) + " · " : "") + k.ten, "Mức " + c.ref.muc + " · " + String(c.q.prompt || "").slice(0, 70)]; }
    function vePhai() {
      UI.clear(R); nCau.textContent = S.cau.length + " câu";
      var xep = el("button.td-btn.ph", { type: "button" }, "Xếp: Dễ → khó"), xepKn = el("button.td-btn.ph", { type: "button" }, "Xếp theo kỹ năng"), goi = el("button.td-btn.ph", { type: "button" }, "Đề gợi ý");
      xep.addEventListener("click", function () { S.cau.sort(function (a, b) { return (a.ref ? a.ref.muc : 2.5) - (b.ref ? b.ref.muc : 2.5); }); S.sua = -1; luuNhap(); vePhai(); });
      xepKn.addEventListener("click", function () { S.cau.sort(function (a, b) { return String(a.ref ? a.ref.kn : "~").localeCompare(String(b.ref ? b.ref.kn : "~")); }); S.sua = -1; luuNhap(); vePhai(); });
      goi.addEventListener("click", function () { chonCachTao(Object.assign({}, ctx, { lop: S.lop })); });
      /* #196 (D114): "Xoá hết" để làm lại từ đầu */
      var xoaHet = el("button.td-btn.ph.td-xoa", { type: "button" }, "Xoá hết"); xoaHet.disabled = !S.cau.length;
      xoaHet.addEventListener("click", function () { if (!S.cau.length || !confirm("Xoá hết " + S.cau.length + " câu trong đề?")) return; S.cau = []; S.sua = -1; S.mau = null; try { localStorage.removeItem(nhap); } catch (e) {} veTrai(); vePhai(); });
      R.appendChild(el("h2", "Câu trong đề")); R.appendChild(el("div.td-row", xep, xepKn, goi, xoaHet));
      list = el("ol.td-list"); R.appendChild(list);
      if (!S.cau.length) list.appendChild(el("li.td-muted", "Chưa có câu."));
      S.cau.forEach(function (c, i) {
        var nh = nhan(c), t = el("div.t", el("b", nh[0], c.nangCao ? ncTag() : null), el("span.td-muted", nh[1]));
        var len = el("button", { type: "button", "aria-label": "Lên" }, "↑"), xuong = el("button", { type: "button", "aria-label": "Xuống" }, "↓"), xoa = el("button", { type: "button", "aria-label": "Xoá câu" }, "✕"), keo = el("span.keo", { title: "Kéo để đổi chỗ" }, "⋮⋮");
        var li = el("li.td-it" + (S.sua === i ? ".on" : ""), { draggable: "true" }, keo, el("span.n", String(i + 1)), t, len, xuong, xoa);
        t.addEventListener("click", function () { S.sua = i; if (c.ref) { S.kn = c.ref.kn; S.muc = c.ref.muc; var k = knOf(c.ref.kn); if (k) { S.lop = k.lop; S.hk = k.hk === "CN" ? S.hk : k.hk; } S.mau = { ref: c.ref, q: c.q, dapAn: c.dapAn, nangCao: !!c.nangCao }; } veTrai(); vePhai(); });
        len.addEventListener("click", function () { doi(i, i - 1); }); xuong.addEventListener("click", function () { doi(i, i + 1); });
        xoa.addEventListener("click", function () { S.cau.splice(i, 1); S.sua = -1; luuNhap(); veTrai(); vePhai(); });
        li.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", String(i)); });
        li.addEventListener("dragover", function (e) { e.preventDefault(); });
        li.addEventListener("drop", function (e) { e.preventDefault(); var a = +e.dataTransfer.getData("text/plain"); if (a !== i) { var x = S.cau.splice(a, 1)[0]; S.cau.splice(i, 0, x); S.sua = -1; luuNhap(); vePhai(); } });
        list.appendChild(li);
      });
    }
    function doi(a, b) { if (b < 0 || b >= S.cau.length) return; var x = S.cau[a]; S.cau[a] = S.cau[b]; S.cau[b] = x; S.sua = -1; luuNhap(); vePhai(); }
    function xemHs() {
      if (!S.cau.length) return UI.toast("Đề chưa có câu", "warn");
      nk("xem_nhu_hs", { de: S.id || "", nCau: S.cau.length });
      var i = 0, st = el("div.stage"), so = el("b"), truoc = el("button.td-btn.ph", { type: "button" }, "‹ Câu trước"), sau = el("button.td-btn", { type: "button" }, "Câu sau ›"), dong = el("button.td-btn.ph", { type: "button" }, "Đóng");
      var hs = el("div.td-hs.hs", el("header", so, dong), st, el("footer", truoc, sau)), v = veil(hs);
      function show() { so.textContent = "Câu " + (i + 1) + "/" + S.cau.length; if (S.cau[i].nangCao) so.appendChild(ncTag()); veCau(S.cau[i].q, st); truoc.disabled = i === 0; sau.disabled = i === S.cau.length - 1; }
      truoc.addEventListener("click", function () { i--; show(); }); sau.addEventListener("click", function () { i++; show(); }); dong.addEventListener("click", function () { v.remove(); }); show();
    }
    function luuDe(diTiep) {   // → Promise(r). #208: đề đã giao → máy chủ lưu thành đề mới (r.banMoi), đề cũ giữ nguyên cho bài đã làm
      if (!S.cau.length) { UI.toast("Đề chưa có câu", "warn"); return Promise.reject(new Error("TRONG")); }
      var de = { id: S.id, title: (S.title || "").trim() || "Đề giáo viên tạo", lop: S.lop, cau: S.cau.map(function (c) { return c.ref ? c.ref : { tu: c.tu }; }) };
      if (dich) de.classId = ctx.tuKn.classId;
      /* #216 (góp ý Nguyên): lưu xong LUÔN có bảng báo rõ – "Đã lưu đề" + nút đi tới "Đề của tôi"; lỗi: nói lỗi gì + nút "Làm lại" */
      var bLuu = document.querySelector(".td-luu"); if (bLuu) { bLuu.disabled = true; bLuu.dataset.chu = bLuu.dataset.chu || bLuu.textContent; bLuu.textContent = "Đang lưu…"; }
      function traNut() { var b = document.querySelector(".td-luu"); if (b) { b.disabled = false; if (b.dataset.chu) b.textContent = b.dataset.chu; } }
      return UI.call("luuDe", ctx.token, de).then(function (r) {
        traNut();
        try { localStorage.removeItem(nhap); } catch (e) {}
        S.chuaLuu = false;
        if (window.NhatKy) NhatKy.ghi("luu_de", { de: r.id, ten: de.title, lop: de.lop, nCau: r.nCau, banMoi: !!r.banMoi });
        if (!diTiep) UI.bao({ loai: "ok", tieuDe: "Đã lưu đề", chu: "«" + de.title + "» · " + r.nCau + " câu" + (r.banMoi ? " · đề cũ đã giao nên lưu thành đề mới" : ""),
          nut: [{ ten: "Đi tới Đề của tôi", chinh: true, fn: function () { ctx.go("#/de-cua-toi"); } }] });
        var moi = !S.id || r.banMoi; S.id = r.id;
        if (r.banMoi) S.daGiao = 0;
        if (moi && !diTiep) ctx.go("#/tao-de/" + encodeURIComponent(r.id) + duoi());
        return r;
      }, function (e) {
        traNut();
        var c = UI.errCode(e), lap = c !== "LIMIT_TUAN" && c !== "NOT_ALLOWED" && !chuaBat(e);
        UI.bao({ loai: "loi", tieuDe: "Chưa lưu được đề", chu: chuaBat(e) ? "Máy chủ chưa bật Tạo đề." : c === "LIMIT_TUAN" ? tuanMsg() : UI.loiLuu(e),
          nut: lap ? [{ ten: "Làm lại", chinh: true, fn: function () { if (diTiep && S.diB) S.diB.click(); else luuDe(false).catch(function () {}); } }] : [] });
        throw e;
      });
    }
  }

  /* ---------------- Đề giáo viên tạo (thầy phụ trách / admin) ---------------- */
  function deGv(host, ctx) {
    css(); UI.clear(host); var w = el("div.td-wrap"); host.appendChild(w); w.appendChild(el("div.td-off", "Đang tải…"));
    UI.call("deGvTatCa", ctx.token).then(function (r) {
      UI.clear(w); w.appendChild(el("div.td-h", el("h1", "Đề giáo viên tạo"), el("span.td-pill", r.de.length + " đề")));
      var tb = el("table.td-tbl"); tb.appendChild(el("tr", el("th", "Đề"), el("th", "Người tạo"), el("th", "Lớp"), el("th", "Số câu"), el("th", "Ngày"), el("th", "Đã giao"), el("th", "Cho giáo viên khác dùng")));
      r.de.forEach(function (d) {
        var sw = el("input", { type: "checkbox" }); sw.checked = !!d.shared; sw.addEventListener("change", function () { UI.call("datChiaSe", ctx.token, d.id, sw.checked).then(function () { UI.toast("Đã lưu", "ok"); }, function (e) { sw.checked = !sw.checked; loi(e); }); });
        tb.appendChild(el("tr", el("td", el("a", { href: "#/tao-de/" + encodeURIComponent(d.id) }, d.title), d.deleted ? el("span.td-muted", " · Đã xoá · vẫn giữ") : null), el("td", d.ownerName), el("td", tenLop(d.lop)), el("td", String(d.nCau)), el("td", new Date(d.createdAt).toLocaleDateString("vi-VN")), el("td", String(d.daGiao)), el("td", sw)));
      });
      w.appendChild(el("div.td-box", tb));
      var tq = el("table.td-tbl"); tq.appendChild(el("tr", el("th", "Giáo viên"), el("th", "Được tạo đề"), el("th", "Được in PDF")));
      r.quyen.forEach(function (g) {
        function o(k) { var c = el("input", { type: "checkbox" }); c.checked = !!g.quyen[k]; c.addEventListener("change", function () { var p = {}; p[k] = c.checked; UI.call("datQuyenGv", ctx.token, g.id, p).then(function () { UI.toast("Đã lưu", "ok"); }, function (e) { c.checked = !c.checked; loi(e); }); }); return c; }
        tq.appendChild(el("tr", el("td", g.name), el("td", o("tuTao")), el("td", o("inPdf"))));
      });
      w.appendChild(el("div.td-h", el("h1", "Quyền từng giáo viên"))); w.appendChild(el("div.td-box", tq));
    }, function (e) { if (chuaBat(e)) baoChuaBat(w); else { UI.clear(w); w.appendChild(el("div.td-off", UI.errText(e))); } });
  }
  window.TuTaoDe = { veCau: veCau, _css: css, deCuaToi: deCuaToi, trinhTao: trinhTao, deGv: deGv, inHtml: inHtml, inDe: inDe, ghiIn: ghiIn, chupHinh: chupHinh, taiPdf: taiPdf, tenTep: tenTep };   /* #216: taiPdf */
})();
