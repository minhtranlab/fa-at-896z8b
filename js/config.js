/* App Test – cấu hình (🎨 #1). Đổi chỗ lưu = đổi 1 dòng "store". */
window.APP_CONFIG = Object.assign({
  store: "mock",            // "mock" (thử trong trình duyệt) | "sheet" (Google Apps Script, 💻 #3)
  sheetUrl: "",             // URL web app Apps Script khi store = "sheet"
  pollStudentMs: 5000,      // màn con hỏi trạng thái phòng khi đang làm (hợp đồng: 5 giây)
  pollWaitMs: 2500,         // màn con lúc chờ cô / 3-2-1 – 4.2 (#38): 2,5 giây (trước 4) vì Start nay +7 giây; poll lúc chờ không đọc Sheet
  studentUrl: "",           // link của buổi = studentUrl + "?p=<linkKey>" (trống = student.html cùng thư mục)
  pollTeacherMs: 10000,     // màn cô làm mới lưới (hợp đồng: 10–15 giây)
  pollProgressMs: 4000,     // 4.2 (#38): màn cô – bảng tiến độ lúc đang làm bài gọi roomProgress (nhẹ, {v}) mỗi 4 giây
  onlineWindowMs: 20000,    // quá thời gian này không thấy con → chấm xám
  brand: "Fun Academy",
  appName: "Trạm Kiểm Tra Không Gian",  // #23 (D44a): tên app trên màn con (thay "App Test")
  // loginUrl: "student.html",          // #28 (D45): trang đăng nhập chung = student.html (index.html chuyển sang đây). 🖍️ bật khi muốn teacher.html chưa đăng nhập → trang chung
  teacherUrl: "teacher.html",           // #28: thầy cô đăng nhập ở trang chung → chuyển sang đây
  baoCao: true                          // #88: báo cáo từng bạn (PDF gửi phụ huynh) – false = ẩn mọi nút Báo cáo / Xuất cả lớp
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
APP_CONFIG.loginUrl = "student.html";   /* #31 (D45, 🖍️ #29 + 🎨 #28): teacher.html chưa đăng nhập → trang đăng nhập chung */
