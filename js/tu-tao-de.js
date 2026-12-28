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
    ".td-hs .stage{flex:1;overflow:auto;padding:10px}.td-hs header,.td-hs footer{display:flex;justify-content:space-between;align-items:center;padding:8px 12px}.td-tbl{width:100%;border-collapse:collapse;font-size:14px}.td-tbl td,.td-tbl th{border-bottom:1px solid #eee;padding:6px;text-align:left}" +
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
    try { var x = JSON.parse(JSON.stringify(q)); delete x.audio; (window.Canh && Canh.mount(x, inner, null, {})) || QTypes.mount(x, inner, null, {}); } catch (e) { inner.appendChild(el("p", q.prompt || "")); }
    /* #176: cỡ theo mẫu – lời đề ≈ 19px (đo cỡ chữ gốc rồi đặt zoom, kẹp 0,32–0,7) */
    if (host.classList && host.classList.contains("td-stage")) {
      var pr = inner.querySelector(".q-prompt .q-text") || inner.querySelector(".q-prompt"); if (pr) { inner.style.zoom = "1"; var fs = parseFloat(getComputedStyle(pr).fontSize) || 40; var coHinh = !!(q.play || q.figure || q.shade);   /* câu có hình: không nhỏ hơn 0,5 (hình còn đọc được) */
        inner.style.zoom = String(Math.max(coHinh ? 0.5 : 0.32, Math.min(0.7, 19 / fs)).toFixed(3)); }
    }
  }
  function daTxt(c) {
    var a = c.dapAn; if (c.q.type === "choice" || c.q.type === "tap") { var ids = [].concat(a); return ids.map(function (id) { var ch = (c.q.choices || []).filter(function (x) { return x.id === id; })[0]; return ch && ch.text ? ch.text : id; }).join(", "); }
    if (a && typeof a === "object" && !Array.isArray(a)) { return Object.keys(a).map(function (k) { var v = a[k]; if (Array.isArray(v)) v = v.map(function (id) { var it = (c.q.items || []).filter(function (x) { return x.id === id; })[0]; return it ? it.text : id; }).join(" "); return v; }).join(" · "); }
    if (Array.isArray(a)) return a.map(function (id) { var it = (c.q.items || []).filter(function (x) { return x.id === id; })[0]; return it ? it.text : id; }).join(" → ");
    return String(a);
  }
  function ncTag() { return el("span.td-nc", { title: "Nội dung nâng cao FA (Mức 4) – chỉ cô thấy, học sinh không thấy nhãn này" }, "Nâng cao"); }
  function veil(node) { var v = el("div.td-veil", node); v.addEventListener("click", function (e) { if (e.target === v) v.remove(); }); document.body.appendChild(v); return v; }

  /* ---------------- #172 C · IN PDF 2 CỘT (CHOT.md) – trang in mở ở cửa sổ mới, chỉ đề + ô trả lời, KHÔNG có đáp án, KHÔNG ghi Mức ----------------
     inHtml(tieuDe, lop, [q…]) → chuỗi HTML (A4 dọc, 2 cột, câu không bị cắt ngang cột); in(…) mở cửa sổ + nút "In / Lưu PDF" (trình duyệt lưu PDF). */
  function e_(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var O = '<span class="o"></span>', OR = function (w) { return '<span class="o" style="min-width:' + (1.2 + 0.62 * Math.max(1, w || 2)) + 'em"></span>'; };
  function hinhIn(q) {
    var P = q.play || {}, f = q.figure, s = "";
    if (f && f.kind === "svg" && f.svg) s = f.svg; else if (P.svg) s = P.svg; else if (typeof P.nhom === "string" && /^<svg/.test(P.nhom)) s = P.nhom;
    if (P.kind === "l5_quat" && !s) s = "";
    return s ? '<div class="h">' + s.replace(/<script[\s\S]*?<\/script>/gi, "") + "</div>" : "";
  }
  function hinhNho(v) {   // hình FA (fa_cham ve.hinh) vẽ tĩnh cho bản in
    var a = 'fill="#3B82C4" stroke="#27598A" stroke-width="4" stroke-linejoin="round"', r = 30, d = v.hinh === "tron" ? '<circle r="' + (r * .88) + '" ' + a + "/>" : v.hinh === "vuong" ? '<rect x="-23" y="-23" width="47" height="47" ' + a + "/>" :
      v.hinh === "chunhat" ? '<rect x="-30" y="-15" width="60" height="30" ' + a + "/>" : v.hinh === "tamgiac" ? '<path d="M0 -30L27.6 18.6L-27.6 18.6Z" ' + a + "/>" : "";
    return d ? '<svg viewBox="-36 -36 72 72" width="60" height="60"><g transform="rotate(' + (+v.xoay || 0) + ')">' + d + "</g></svg>" : "";
  }
  function uniq_(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function traLoiIn(q) {
    var P = q.play || {}, t = q.type, h = "";
    if (P.kind === "l2_dat_tinh" && P.phep) return '<div class="ch">' + P.phep.map(function (p, i) { var bl = (q.blanks || [])[i] || {}; return '<table class="dt"><tr><td></td><td class="r">' + p[0] + '</td></tr><tr><td>' + e_(p[1]) + '</td><td class="r">' + p[2] + '</td></tr><tr class="v"><td></td><td class="r nhap"></td></tr></table>'; }).join("") + "</div>";
    if (P.kind === "l3_to_o" && P.vien) { var g0 = "", V = P.vien; for (var r0 = 0; r0 < P.hang; r0++) { g0 += "<tr>"; for (var c0 = 0; c0 < P.cot; c0++) { var tr = r0 >= V.r && r0 < V.r + V.h && c0 >= V.c && c0 < V.c + V.w, st = tr ? ' style="' + (r0 === V.r ? "border-top:2.2pt solid #361D46;" : "") + (r0 === V.r + V.h - 1 ? "border-bottom:2.2pt solid #361D46;" : "") + (c0 === V.c ? "border-left:2.2pt solid #361D46;" : "") + (c0 === V.c + V.w - 1 ? "border-right:2.2pt solid #361D46;" : "") + '"' : ""; g0 += "<td" + st + "></td>"; } g0 += "</tr>"; } h += '<table class="luoi">' + g0 + "</table>"; }
    if (P.kind === "l5_dat_tinh_gio") { var a = P.a, b = P.b; return '<table class="dt"><tr><td></td><td>' + a[0] + '</td><td>giờ</td><td>' + a[1] + '</td><td>phút</td></tr>' + (b ? '<tr><td>' + e_(P.op) + '</td><td>' + b[0] + '</td><td>giờ</td><td>' + b[1] + '</td><td>phút</td></tr>' : '<tr><td>' + e_(P.op) + '</td><td>' + P.k + '</td><td colspan="3"></td></tr>') + '<tr class="v"><td></td><td>' + O + '</td><td>giờ</td><td>' + O + '</td><td>phút</td></tr></table>'; }
    if (P.kind === "l5_dat_tinh_tp") return '<table class="dt"><tr><td></td><td class="r">' + e_(P.a) + '</td></tr><tr><td>' + e_(P.op) + '</td><td class="r">' + e_(P.b) + '</td></tr><tr class="v"><td></td><td class="r">' + OR(6) + "</td></tr></table>";
    if (P.kind === "l2_dau" || P.kind === "l2_o_ten") return (P.dong || []).map(function (r) { return '<div class="d">' + r.map(function (x) { return typeof x === "string" ? e_(x) : O; }).join("") + "</div>"; }).join("") + ((q.items || []).length && P.kind === "l2_dau" && P.the_cls === "nd" ? '<div class="the">Chọn: chắc chắn · có thể · không thể</div>' : "") + (P.kind === "l2_o_ten" ? '<div class="the">Thẻ: ' + (q.items || []).map(function (i) { return e_(i.text); }).join(" · ") + "</div>" : "");
    if (P.kind === "l2_lap_so") h += '<div class="the">' + e_((P.dk || []).join(" ")) + "</div>";
    if (P.kind === "machine") h += '<div class="the">' + (P.card && P.card !== "?" ? "Thẻ vào: " + e_(P.card) + " · " : "") + "Máy: " + (P.ops || []).map(e_).join(" → ") + (P.out ? " · Thẻ ra: " + e_(P.out) : "") + "</div>";
    if (t === "number" || t === "multi_number") { var bl = q.blanks && q.blanks.length ? q.blanks : [{ id: "b1", width: 3 }]; if (t === "number") bl = [bl[0]]; return h + bl.map(function (b) { return '<div class="d">' + e_(b.before || "") + " " + OR(b.width) + " " + e_(b.label || "") + "</div>"; }).join(""); }
    if (t === "decimal") return h + '<div class="d">' + e_(q.before || "") + " " + OR(q.width || 5) + " " + e_(q.unit || "") + "</div>";
    if (t === "fraction") return '<div class="d">' + e_(q.before || "") + ' <span class="ps">' + O + "<i></i>" + O + "</span></div>";
    if (t === "time") return '<div class="d">' + e_(q.before || "") + " " + O + " giờ " + O + " phút</div>";
    if (t === "column") { var c = q.column || {}; return c.op === ":" ? '<table class="dt chia"><tr><td class="bi">' + e_(c.a) + '</td><td class="so">' + e_(c.b) + '</td></tr><tr><td class="nhap"></td><td></td></tr></table>' : '<table class="dt"><tr><td></td><td class="r">' + e_(c.a) + '</td></tr><tr><td>' + e_(c.op) + '</td><td class="r">' + e_(c.b) + '</td></tr><tr class="v"><td></td><td class="r nhap"></td></tr></table>'; }
    if (t === "choice" || t === "tap") return '<div class="ch">' + (q.choices || []).map(function (c, i) { return '<span class="c">' + '<span class="tron"></span>' + (c.svg ? '<span class="cs">' + c.svg + "</span>" : c.ve && c.ve.hinh ? hinhNho(c.ve) : e_(c.text || "ABCDEFGH"[i])) + "</span>"; }).join("") + "</div>";
    if (t === "drag_place") return '<div class="the">Thẻ: ' + uniq_((q.items || []).map(function (i) { return e_(i.text); })).join(" · ") + "</div>" + (q.slots || []).map(function (sl) { return '<div class="d">' + e_(sl.label && sl.label !== "□" ? sl.label : "") + " " + O + "</div>"; }).join("");
    if (t === "order") return '<div class="the">' + (q.items || []).map(function (i) { return e_(i.text); }).join(" · ") + '</div><div class="d">' + (q.items || []).map(function () { return O; }).join(" ") + "</div>";
    if (t === "wordbuild") return '<div class="the">Thẻ: ' + (q.items || []).map(function (i) { return e_(i.text); }).join(" · ") + '</div><div class="dong"></div>';
    if (t === "sortbaskets") return '<div class="the">' + (q.items || []).map(function (i) { return i.svg ? '<span class="cs">' + i.svg + "</span>" : e_(i.text); }).join(" · ") + "</div>" + (q.baskets || []).map(function (b) { return '<div class="d">' + e_(b.label) + ': <span class="dong ngan"></span></div>'; }).join("");
    if (t === "shade") { var sh = q.shade || {}, g = ""; for (var r = 0; r < (sh.rows || 1); r++) { g += "<tr>"; for (var k = 0; k < (sh.cols || 1); k++) g += "<td></td>"; g += "</tr>"; } return '<table class="luoi">' + g + "</table>"; }
    return h + '<div class="d">Trả lời: <span class="dong ngan"></span></div>';
  }
  function inHtml(tieuDe, lop, qs) {
    var cau = qs.map(function (q, i) {
      var de = q.prompt || "", Pk = (q.play || {}).kind;
      if (q.type === "time" && Pk !== "l5_dat_tinh_gio" && /^Tính:/.test(de) === false && q.before) de += "";
      return '<li class="cau"><div class="de"><b>Câu ' + (i + 1) + ".</b> " + e_(de) + "</div>" + hinhIn(q) + '<div class="tl">' + traLoiIn(q) + "</div></li>";
    }).join("");
    var css = "@page{size:A4;margin:12mm 11mm}*{box-sizing:border-box}body{margin:0;font:12.5pt/1.4 Nunito,'Segoe UI',Arial,sans-serif;color:#1d1d1f}" +
      ".bar{position:sticky;top:0;background:#FFF4D6;border-bottom:2px solid #361D46;padding:8px 12px;display:flex;gap:10px;align-items:center;font-weight:800}.bar button{font:800 15px Nunito,Arial,sans-serif;border:2px solid #361D46;border-radius:10px;background:#FCB515;padding:6px 14px;cursor:pointer}" +
      ".giay{max-width:190mm;margin:0 auto;padding:8mm 0}h1{font-size:17pt;margin:0 0 2mm;text-align:center}.tt{display:flex;justify-content:space-between;gap:8mm;border-bottom:1.5pt solid #361D46;padding-bottom:2mm;margin-bottom:4mm;font-size:11.5pt}.tt span{flex:1;border-bottom:1pt dotted #888;min-height:1.3em}" +
      "ol{list-style:none;margin:0;padding:0;column-count:2;column-gap:8mm;column-rule:.6pt solid #ccc}.cau{break-inside:avoid;page-break-inside:avoid;margin:0 0 5mm;padding:0 0 3mm;border-bottom:.6pt dashed #ddd}" +
      ".de{margin-bottom:1.5mm}.h{margin:1mm 0;text-align:center}.h svg{max-width:100%!important;height:auto;max-height:52mm}.tl{margin-top:1mm}.d{margin:1.5mm 0;display:flex;align-items:center;gap:1.5mm;flex-wrap:wrap}" +
      ".o{display:inline-block;min-width:2.4em;height:1.6em;border:1.2pt solid #361D46;border-radius:2mm;vertical-align:middle;background:#fff}.ps{display:inline-flex;flex-direction:column;align-items:center;gap:.6mm}.ps i{display:block;width:2.6em;border-top:1.2pt solid #361D46}" +
      ".the{font-size:11pt;color:#333;margin:1mm 0}.dong{display:inline-block;border-bottom:1pt dotted #555;min-width:60mm;height:1.4em}.dong.ngan{min-width:28mm}.ch{display:flex;flex-wrap:wrap;gap:2mm 5mm}.c{display:inline-flex;align-items:center;gap:1.5mm}" +
      ".tron{display:inline-block;width:1em;height:1em;border:1.2pt solid #361D46;border-radius:50%}.cs svg{max-width:26mm;max-height:26mm;height:auto}.dt{border-collapse:collapse;margin:1mm 0 1mm 4mm;font-size:13pt}.dt td{padding:.6mm 1.6mm;text-align:right}" +
      ".dt tr.v td{border-top:1.4pt solid #361D46;padding-top:1.4mm}.dt td.nhap{height:2.2em;min-width:24mm}.dt.chia td.bi{border-right:1.4pt solid #361D46;padding-right:3mm}.dt.chia td.so{border-bottom:1.4pt solid #361D46;text-align:left;padding-left:3mm}.dt.chia td.nhap{height:16mm}" +
      ".luoi{border-collapse:collapse;margin:1mm auto}.luoi td{width:4.2mm;height:4.2mm;border:.7pt solid #555}" +
      "@media print{.bar{display:none}.giay{padding:0;max-width:none}}";
    return "<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" + e_(tieuDe) + "</title><style>" + css + "</style></head><body>" +
      '<div class="bar"><button type="button" onclick="window.print()">In / Lưu PDF</button><span>Khổ A4 · 2 cột · không có đáp án</span></div>' +
      '<div class="giay"><h1>' + e_(tieuDe) + '</h1><div class="tt">Họ và tên: <span></span> Lớp: <span style="flex:.4"></span>' + (lop ? " " + e_(tenLop(lop)) : "") + "</div><ol>" + cau + "</ol></div></body></html>";
  }
  function inDe(tieuDe, lop, qs) {
    var w = window.open("", "_blank");
    if (!w) { UI.toast("Trình duyệt chặn cửa sổ in – cho phép cửa sổ bật lên rồi bấm lại", "warn"); return null; }
    w.document.open(); w.document.write(inHtml(tieuDe, lop, qs)); w.document.close(); return w;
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
        var c = el("div.td-card", el("b", d.title), el("span.td-muted", tenLop(d.lop) + " · " + d.nCau + " câu" + (d.shared ? " · đã chia sẻ" : "")), el("span.td-muted", new Date(d.updatedAt).toLocaleDateString("vi-VN")));
        var xoa = el("button.td-btn.ph", { type: "button" }, "Xoá"), inB = el("button.td-btn.ph.td-in", { type: "button" }, "In");
        if (!r.quyen.inPdf) { inB.disabled = true; inB.title = "Thầy phụ trách đang tắt quyền in PDF"; }
        inB.addEventListener("click", function (e) { e.stopPropagation(); var w0 = inDe(d.title, d.lop, []); if (!w0) return; UI.call("moDe", ctx.token, d.id).then(function (x) { w0.document.open(); w0.document.write(inHtml(x.de.title, x.de.lop, x.de.cau.map(function (c) { return c.q; }))); w0.document.close(); }, function (er) { w0.close(); loi(er); }); });
        xoa.addEventListener("click", function (e) { e.stopPropagation(); if (!confirm("Xoá đề \"" + d.title + "\" khỏi Đề của tôi?")) return; UI.call("xoaDe", ctx.token, d.id).then(function () { deCuaToi(host, ctx); }, loi); });
        c.appendChild(el("div.td-row", inB, xoa)); c.addEventListener("click", function () { ctx.go("#/tao-de/" + encodeURIComponent(d.id)); }); g.appendChild(c);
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
    kyNang(ctx).then(function () {
      if (id) return UI.call("moDe", ctx.token, id).then(function (r) { S.title = r.de.title; S.lop = r.de.lop || S.lop; S.cau = r.de.cau; });
      if (goiY) { var g = goiY.split("|"), mg = /^[A-D]$/i.test(g[2]) ? "ABCD".indexOf(g[2].toUpperCase()) + 1 : Math.max(1, Math.min(4, +g[2] || 2)), ng = Math.max(SO_CAU_MIN, Math.min(MAX_CAU, +g[3] || SO_CAU_MD));
        S.lop = g[0]; S.hk = hkCua(g[0], g[1]); S.muc = mg;
        return UI.call("deGoiY", ctx.token, { lop: S.lop, hk: S.hk, muc: mg, doKho: "ABCD".charAt(mg - 1), n: ng }).then(function (r) { S.cau = (r.cau || []).slice(0, ng); S.title = "Đề gợi ý · " + tenLop(S.lop) + " · Mức " + mg; }); }
      try { var d = JSON.parse(localStorage.getItem(nhap) || "null"); if (d && d.cau) { S.title = d.title; S.lop = d.lop; S.cau = d.cau; } } catch (e) {}
    }).then(function () { ve(); }, function (e) { if (chuaBat(e)) baoChuaBat(w); else { UI.clear(w); w.appendChild(el("div.td-off", UI.errText(e))); } });

    var L, R, mauHost, daHost, btnThem, list, nCau, ten;
    function luuNhap() { try { localStorage.setItem(nhap, JSON.stringify({ title: S.title, lop: S.lop, cau: S.cau })); } catch (e) {} }
    function ve() {
      UI.clear(w);
      ten = el("input", { type: "text", value: S.title, "aria-label": "Tên đề", maxlength: "120" }); ten.addEventListener("input", function () { S.title = ten.value; luuNhap(); });
      nCau = el("span.td-pill"); var xem = el("button.td-btn.ph", { type: "button" }, "Xem như học sinh"), inPdf = el("button.td-btn.ph", { type: "button", title: "In PDF 2 cột (không có đáp án)" }, "In PDF"), luu = el("button.td-btn", { type: "button" }, "Lưu đề");
      var ve1 = el("a", { href: "#/de-cua-toi" }, "‹ Đề của tôi");
      xem.addEventListener("click", xemHs); inPdf.addEventListener("click", function () { if (!S.cau.length) return UI.toast("Đề chưa có câu", "warn"); inDe((S.title || "").trim() || "Đề giáo viên tạo", S.lop, S.cau.map(function (c) { return c.q; })); }); luu.addEventListener("click", luuDe);
      w.appendChild(el("div.td-top", ve1, ten, nCau, xem, inPdf, luu));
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
          b.addEventListener("click", function () { if (S.kn === k.id && S.sua < 0) { S.kn = null; S.mau = null; veTrai(); return; } S.kn = k.id; S.mau = null; S.phep = ""; S.soCau = 1; veTrai(); layMau(); });
          kns.appendChild(b); if (S.kn === k.id) kns.appendChild(pnlKn());   /* ô chọn mức hiện NGAY DƯỚI tên kỹ năng */
        }); }
        L.appendChild(box);
      });
      if (!ds.length) L.appendChild(el("p.td-muted", "Lớp này chưa có kỹ năng."));
      L.appendChild(tuSoan());
    }
    function pnlKn() {
      var p = el("div.td-pnl");
      var rm = el("div.td-row"); [1, 2, 3, 4].forEach(function (m) { var b = el("button.td-chip", { type: "button", "aria-pressed": String(S.muc === m) }, "Mức " + m); b.addEventListener("click", function () { S.muc = m; S.mau = null; veTrai(); layMau(); }); rm.appendChild(b); });
      /* #174 (Minh 24/12 K16): MENU CON của khuôn đặt tính – chọn phép (kỹ năng gộp cộng, trừ) + số câu thêm một lần */
      var kMenu = (knOf(S.kn) || {}).menu, rp = null, rs = null;
      if (kMenu && kMenu.phep) { rp = el("div.td-row", el("span.td-muted", "Phép:")); [["", "Cả hai"]].concat(kMenu.phep.map(function (x) { return [x.id, x.ten]; })).forEach(function (x) { var b = el("button.td-chip", { type: "button", "aria-pressed": String((S.phep || "") === x[0]) }, x[1]); b.addEventListener("click", function () { S.phep = x[0]; S.mau = null; veTrai(); layMau(); }); rp.appendChild(b); }); }
      if (kMenu && kMenu.soCau) { rs = el("div.td-row", el("span.td-muted", "Số câu:")); kMenu.soCau.forEach(function (n) { var b = el("button.td-chip", { type: "button", "aria-pressed": String((S.soCau || 1) === n) }, String(n)); b.addEventListener("click", function () { S.soCau = n; veTrai(); }); rs.appendChild(b); }); }
      mauHost = el("div.td-stage.hs"); daHost = el("div.td-da");   /* #196: .hs = bộ màu màn con (chữ số đặt tính, hình… không còn chìm trên nền đêm) */
      var doi = el("button.td-btn.ph", { type: "button" }, "Đổi số"); doi.addEventListener("click", function () { layMau(); });
      var nThem = kMenu && S.sua < 0 ? (S.soCau || 1) : 1;
      btnThem = el("button.td-btn", { type: "button" }, S.sua >= 0 ? "Thay câu " + (S.sua + 1) : nThem > 1 ? "Thêm " + nThem + " câu vào đề" : "Thêm vào đề"); btnThem.addEventListener("click", themMau);
      p.appendChild(rm); if (rp) p.appendChild(rp); if (rs) p.appendChild(rs); p.appendChild(mauHost); p.appendChild(daHost); p.appendChild(el("div.td-row", doi, btnThem));
      if (S.mau) setTimeout(hienMau, 0); else mauHost.appendChild(el("div.td-muted", "Đang sinh câu…"));
      return p;
    }
    function layMau() {
      if (!S.kn) return; if (mauHost) { UI.clear(mauHost); mauHost.appendChild(el("div.td-muted", "Đang sinh câu…")); }
      UI.call("cauMau", ctx.token, { kn: S.kn, muc: S.muc, phep: S.phep || "", trong: S.cau.filter(function (c) { return c.ref; }).map(function (c) { return c.ref; }) }).then(function (r) { S.mau = r; hienMau(); }, loi);
    }
    function hienMau() { if (!mauHost || !S.mau) return; veCau(S.mau.q, mauHost); if (S.mau.nangCao) mauHost.insertBefore(ncTag(), mauHost.firstChild);   /* #179: dòng riêng trên câu (không đè lời đề ở 390 px) */ mauHost.appendChild(el("div.td-da-in", "Đáp án: ", el("b", daTxt(S.mau)))); daHost.textContent = ""; }   /* #176: đáp án trong thẻ (mẫu) */
    function themMau() {
      if (!S.mau) return; var c = { ref: S.mau.ref, q: S.mau.q, dapAn: S.mau.dapAn }; if (S.mau.nangCao) c.nangCao = true;
      if (S.sua >= 0) { S.cau[S.sua] = c; S.sua = -1; } else { if (S.cau.length >= MAX_CAU) return UI.toast("Mỗi đề tối đa " + MAX_CAU + " câu", "warn"); S.cau.push(c); }
      var con = (knOf(S.kn) || {}).menu ? Math.min((S.soCau || 1) - 1, MAX_CAU - S.cau.length) : 0;   /* #174 menu con: thêm N câu cùng kỹ năng, mức, phép (mỗi câu số khác) */
      S.mau = null; luuNhap(); veTrai(); vePhai();
      (function them(k) {
        if (k <= 0) { layMau(); return; }
        UI.call("cauMau", ctx.token, { kn: S.kn, muc: S.muc, phep: S.phep || "", trong: S.cau.filter(function (x) { return x.ref; }).map(function (x) { return x.ref; }) })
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
      var i = 0, st = el("div.stage"), so = el("b"), truoc = el("button.td-btn.ph", { type: "button" }, "‹ Câu trước"), sau = el("button.td-btn", { type: "button" }, "Câu sau ›"), dong = el("button.td-btn.ph", { type: "button" }, "Đóng");
      var hs = el("div.td-hs.hs", el("header", so, dong), st, el("footer", truoc, sau)), v = veil(hs);
      function show() { so.textContent = "Câu " + (i + 1) + "/" + S.cau.length; if (S.cau[i].nangCao) so.appendChild(ncTag()); veCau(S.cau[i].q, st); truoc.disabled = i === 0; sau.disabled = i === S.cau.length - 1; }
      truoc.addEventListener("click", function () { i--; show(); }); sau.addEventListener("click", function () { i++; show(); }); dong.addEventListener("click", function () { v.remove(); }); show();
    }
    function luuDe() {
      if (!S.cau.length) return UI.toast("Đề chưa có câu", "warn");
      var de = { id: S.id, title: (S.title || "").trim() || "Đề giáo viên tạo", lop: S.lop, cau: S.cau.map(function (c) { return c.ref ? c.ref : { tu: c.tu }; }) };
      UI.call("luuDe", ctx.token, de).then(function (r) { try { localStorage.removeItem(nhap); } catch (e) {} UI.toast("Đã lưu đề · " + r.nCau + " câu", "ok"); if (!S.id) { S.id = r.id; ctx.go("#/tao-de/" + encodeURIComponent(r.id)); } }, function (e) { if (chuaBat(e)) UI.toast("Tạo đề chưa bật trên máy chủ", "warn"); else loi(e); });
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
  window.TuTaoDe = { deCuaToi: deCuaToi, trinhTao: trinhTao, deGv: deGv, inHtml: inHtml, inDe: inDe };
})();
