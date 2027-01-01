/* App Test – nhat-ky.js · #216 (D123): ghi nhật ký hoạt động của thầy cô / admin.
   NhatKy.ghi(viec, chiTiet) → xếp vào hàng đợi trên máy (localStorage "apptest.nhatky.hang"), gửi GỘP theo lô lên máy chủ
   (Code.gs API.ghiNhatKy, ≤ 50 việc / lần): mỗi 60 giây, khi đủ 20 việc, hoặc khi rời trang / ẩn trang (sendBeacon).
   Thời gian dùng: cộng số giây trang đang hiện, gửi "thoi_gian" khi ẩn / rời trang.
   Máy chủ tự lấy ai / vai từ phiên (không tin máy gửi) và tự ghi đăng nhập. Không có gì để đọc ở đây – chỉ chủ trung tâm đọc (trang xem #217).
   Máy chủ cũ (chưa có ghiNhatKy) → UNKNOWN_FN → tắt hẳn, bỏ hàng đợi. Không bao giờ làm phiền cô (không báo lỗi). */
(function (root) {
  "use strict";
  var KEY = "apptest.nhatky.hang", MAX_HANG = 300, LO = 50, DU = 20, CHU_KY = 60000;
  var layToken = function () { return null; }, tat = false, dangGui = false, hen = null;
  var phien = Math.random().toString(36).slice(2, 10);
  var LS = (function () { try { return root.localStorage; } catch (e) { return null; } })();

  function doc() { try { var v = JSON.parse((LS && LS.getItem(KEY)) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function ghiHang(v) { try { if (LS) { if (v.length) LS.setItem(KEY, JSON.stringify(v.slice(-MAX_HANG))); else LS.removeItem(KEY); } } catch (e) {} }
  function cat(v, n) { return v == null ? "" : String(v).slice(0, n || 80); }

  /* viec: mã việc (Code.gs NK_VIEC) · ct: {lop?, de?, kn?, …} – lop/de/kn tách cột riêng, phần còn lại vào chi tiết. */
  function ghi(viec, ct) {
    if (tat || !viec) return;
    var tk = layToken(); if (!tk) return;
    ct = ct && typeof ct === "object" ? Object.assign({}, ct) : (ct == null ? {} : { ghiChu: String(ct) });
    var it = { viec: String(viec), at: Date.now(), phien: phien, tk: tk };
    ["lop", "de", "kn"].forEach(function (k) { if (ct[k] != null && ct[k] !== "") { it[k] = cat(Array.isArray(ct[k]) ? ct[k].join(",") : ct[k]); delete ct[k]; } });
    if (Object.keys(ct).length) { try { it.ct = JSON.stringify(ct).slice(0, 500); } catch (e) {} }
    var h = doc(); h.push(it); ghiHang(h);
    if (h.length >= DU) gui(); else henGui();
  }
  function henGui() { if (!hen) hen = setTimeout(function () { hen = null; gui(); }, CHU_KY); }

  /* Gom hàng đợi theo token (đăng xuất / đổi người vẫn gửi đúng người) → lô đầu tiên ≤ 50 việc. */
  function loDau(h) {
    if (!h.length) return null;
    var tk = h[0].tk, ds = [];
    for (var i = 0; i < h.length && ds.length < LO; i++) if (h[i].tk === tk) ds.push(h[i]);
    return { tk: tk, ds: ds };
  }
  function bo(ds) { var h = doc().filter(function (x) { return ds.indexOf(x) < 0 && !ds.some(function (y) { return y.at === x.at && y.viec === x.viec && y.tk === x.tk && y.phien === x.phien; }); }); ghiHang(h); }
  function sach(ds) { return ds.map(function (x) { var o = { viec: x.viec, at: x.at, phien: x.phien }; ["lop", "de", "kn", "ct"].forEach(function (k) { if (x[k] != null) o[k] = x[k]; }); return o; }); }

  function goi(tk, items) {
    var S = root.Store;
    if (S && typeof S.ghiNhatKy === "function") return Promise.resolve(S.ghiNhatKy(tk, items));
    if (S && typeof S._call === "function") return S._call("ghiNhatKy", [tk, items], { tries: 1, timeout: 20000 });
    return Promise.reject(Object.assign(new Error("UNKNOWN_FN"), { code: "UNKNOWN_FN" }));
  }
  function gui() {
    if (tat || dangGui) return Promise.resolve();
    var l = loDau(doc()); if (!l) return Promise.resolve();
    dangGui = true;
    return goi(l.tk, sach(l.ds)).then(function () { bo(l.ds); }, function (e) {
      var c = (e && (e.code || e.error)) || "";
      if (c === "UNKNOWN_FN") { tat = true; ghiHang([]); return; }                  // máy chủ cũ: thôi hẳn
      if (c === "BAD_TOKEN" || c === "NOT_ALLOWED" || c === "BAD_REQUEST") { bo(l.ds); return; }   // token hết: bỏ lô đó
      throw e;                                                                         // mạng: giữ lại, lần sau gửi
    }).then(function () { dangGui = false; if (doc().length) henGui(); }, function () { dangGui = false; henGui(); });
  }
  /* Rời / ẩn trang: gửi bằng sendBeacon (trình duyệt gửi nốt kể cả khi tab đóng). Chỉ khi chạy với Google Sheet thật. */
  function guiNgay() {
    var C = root.APP_CONFIG || {}, url = C.store === "sheet" ? C.sheetUrl : "";
    if (tat) return;
    if (!url || !root.navigator || typeof root.navigator.sendBeacon !== "function") { gui(); return; }
    var h = doc(), daGui = [];
    for (var lan = 0; lan < 4; lan++) {
      var l = loDau(h.filter(function (x) { return daGui.indexOf(x) < 0; })); if (!l) break;
      var ok = false;
      try { ok = root.navigator.sendBeacon(url, new Blob([JSON.stringify({ fn: "ghiNhatKy", args: [l.tk, sach(l.ds)] })], { type: "text/plain;charset=utf-8" })); } catch (e) {}
      if (!ok) break;
      daGui = daGui.concat(l.ds);
    }
    if (daGui.length) bo(daGui);
  }

  /* Thời gian dùng: cộng giây trang đang hiện. */
  var batDau = document.visibilityState === "hidden" ? 0 : Date.now(), cong = 0;
  function chotGio() {
    if (batDau) { cong += Date.now() - batDau; batDau = 0; }
    var giay = Math.round(cong / 1000);
    if (giay >= 5) { cong = 0; ghi("thoi_gian", { giay: giay, trang: cat(location.hash || "#/", 60) }); }
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { chotGio(); guiNgay(); }
    else if (!batDau) batDau = Date.now();
  });
  root.addEventListener("pagehide", function () { chotGio(); guiNgay(); });
  setTimeout(function () { if (doc().length) gui(); }, 8000);   // còn việc của lần trước → gửi sau khi trang đã mở xong

  root.NhatKy = {
    ghi: ghi, gui: gui, guiNgay: guiNgay, chotGio: chotGio,
    dat: function (f) { if (typeof f === "function") layToken = f; },
    hang: function () { return doc().length; },
    _tat: function () { return tat; }, phien: phien
  };
})(window);
