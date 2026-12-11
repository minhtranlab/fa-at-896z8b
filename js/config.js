/* App Test – cấu hình (🎨 #1). Đổi chỗ lưu = đổi 1 dòng "store". */
window.APP_CONFIG = Object.assign({
  store: "mock",            // "mock" (thử trong trình duyệt) | "sheet" (Google Apps Script, 💻 #3)
  sheetUrl: "",             // URL web app Apps Script khi store = "sheet"
  pollStudentMs: 5000,      // màn con hỏi trạng thái phòng khi đang làm (hợp đồng: 5 giây)
  pollWaitMs: 4000,         // màn con lúc chờ cô / 3-2-1 (hợp đồng bản 3: ≤ 4 giây để kịp đếm)
  studentUrl: "",           // link của buổi = studentUrl + "?p=<linkKey>" (trống = student.html cùng thư mục)
  pollTeacherMs: 10000,     // màn cô làm mới lưới (hợp đồng: 10–15 giây)
  onlineWindowMs: 20000,    // quá thời gian này không thấy con → chấm xám
  brand: "Fun Academy"
}, window.APP_CONFIG || {});

/* ?fast=1 trên URL: hỏi nhanh 1 giây/lần – chỉ để thử/kiểm tra tự động. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get("fast") === "1") {
    APP_CONFIG.pollStudentMs = 1000; APP_CONFIG.pollWaitMs = 500; APP_CONFIG.pollTeacherMs = 1000; APP_CONFIG.onlineWindowMs = 5000;
  }
  if (q.get("store")) APP_CONFIG.store = q.get("store");
})();

/* ---- build-web.js (💻 #20): bản GitHub Pages. Đổi Sheet: node app/tools/build-web.js --api <URL /exec> ---- */
APP_CONFIG.store = "sheet";
APP_CONFIG.apiUrl = "https://script.google.com/macros/s/AKfycbzZbZKFSmEJaJjx9m6OsSHu9cv2QCkkX4KuigvNI_WRJLjRyApwV-U-Uiz29lJsE77d/exec";
APP_CONFIG.sheetUrl = /^https:\/\//.test(APP_CONFIG.apiUrl) ? APP_CONFIG.apiUrl : "";
APP_CONFIG.studentUrl = new URL("student.html", location.href).href.split(/[?#]/)[0];
