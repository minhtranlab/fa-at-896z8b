/* 💻 #150 (M68 – thiet-ke/LUAT-TUONG-TAC.md) · CẢNH cho đề chơi lớp 2 trong BỐ CỤC DỌC (js/components/play.js mountDoc).
   Đề → hình → chỗ trả lời → bàn phím số / khay thẻ DƯỚI CÙNG. Kiểu trình bày theo Công cụ FA: thẻ trắng bo góc, chữ Nunito đậm, mực #361D46,
   cột nhãn vàng nhạt, hình 40×40 của asset-kit (thiet-ke/asset-kit/svg – nhiều hình chép từ Công cụ FA).
   Mọi câu trả lời giữ đúng 7 dạng máy chủ FA 4.14 chấm được (number · multi_number · choice · tap · drag_place · order) – KHÔNG cần Code.gs mới.
   Kind trong file này (nạp chung một lần – play.js fileOf):
     doc_chung     câu không cảnh riêng: hình q.figure (nếu có) + chỗ trả lời của lõi (ô số mỗi dòng một ô / thẻ chọn / thẻ kéo)
     l2_tranh      tranh minh hoạ toán có lời văn (luật 6: không cần đúng số lượng) · play.nhom = [{nhan, hinh:[[tên, số], …]}]
     l2_bieu_do    biểu đồ tranh kiểu Công cụ FA · play.mode "chon" (choice: bấm vào HÀNG) · "ve" (number: bấm hàng để VẼ thêm hình) · "xem"
     l2_kiem_dem   bảng kiểm đếm mặt chó / mèo / thỏ (FA m2_tallySVG: 4 vạch đứng + 1 vạch chéo = 5) + ô số lõi bên dưới
     l2_thap       tháp số (FA v58zd_th: viên gạch 92×56) – bấm thẳng vào viên trống để điền, không nhãn A/B/C
     l2_dat_tinh   đặt tính nhiều phép (multi_number): mỗi phép đặt tính DỌC, các phép tách xa; ô từng chữ số, gõ từ hàng đơn vị
     l2_doc_so     kéo chữ đọc số (drag_place): thẻ chữ vào dải đọc (như Công cụ FA / M47), thẻ nhiễu theo luật SOB.py (linh / không / mươi…)
     l2_lap_so     lập số bằng thẻ chữ số vào 3 ô trống không nhãn hàng (number, như DE4 C19 – khuôn "Lập số – mỗi thẻ một lần") · #152: chỉ chữ số bay lên lấp ô
     l2_dau        kéo dấu (> < = hoặc + −) vào ô trong phép tính (drag_place) – thẻ dấu VẪN CÒN ở khay (luật 8); mỗi phép một dòng
     l2_vo         trang vở có vết mực che chữ số – bấm thẳng vào vết mực để điền (multi_number)
     l2_hinh_so    hình thay số (tam giác / ô vuông kiểu công cụ FA): dữ kiện vẽ hình đẹp, con điền thẳng vào ô vuông trong phép tính */
(function () {
  "use strict";
  var el = UI.el;
  /* hình asset-kit chép nguyên (thiet-ke/de-tu-khung/L2-ONLINE-T23/ghep_hinh_l2.py ghi lại khối này từ thiet-ke/asset-kit/svg) */
  var ICO = /*ICO-BAT-DAU*/{"bi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"15.5\" fill=\"#8CC8F0\"/><path d=\"M10.5 25C14 16 23 26 29 14\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".8\"/><path d=\"M11 16C12 12.5 14.5 10 18 9\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "buoi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -.9 40 40.9\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6.5C29.5 6.5 36.5 14 36.5 23C36.5 31.5 29.5 37.5 20 37.5C10.5 37.5 3.5 31.5 3.5 23C3.5 14 10.5 6.5 20 6.5Z\" fill=\"#C9E36A\"/><path d=\"M20 6.5V3\" fill=\"none\"/><path d=\"M20 4C23 0 29 0 31 2C29 6 24 6 20 4Z\" fill=\"#58B592\"/><path d=\"M10 19C11 15 14 12 17 11\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "cam": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"13.5\" fill=\"#FCB515\"/><path d=\"M20 9C22 4 28 3 30 5C28 9 24 10 20 9Z\" fill=\"#58B592\"/><circle cx=\"16\" cy=\"20\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"23\" cy=\"25\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"18\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M12 20C12 17 14 15 16 14\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "gio": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 17C10 5 30 5 30 17\" fill=\"none\" stroke-width=\"4.2\"/><path d=\"M4 17H36L32 35H8Z\" fill=\"#F3D9A4\"/><path d=\"M5.8 23H34.2M7.2 29H32.8M13 17L14 35M20 17V35M27 17L26 35\" fill=\"none\"/><rect x=\"3\" y=\"14.5\" width=\"34\" height=\"4.5\" rx=\"2\" fill=\"#C99566\"/></g></svg>", "ro_trung": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 17C10 5 30 5 30 17\" fill=\"none\" stroke-width=\"4.2\"/><ellipse cx=\"15.5\" cy=\"12.5\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"24.5\" cy=\"12.5\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"11\" cy=\"15\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"20\" cy=\"14.5\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"29\" cy=\"15\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><path d=\"M4 17H36L32 35H8Z\" fill=\"#F3D9A4\"/><path d=\"M5.8 23H34.2M7.2 29H32.8M13 17L14 35M20 17V35M27 17L26 35\" fill=\"none\"/><rect x=\"3\" y=\"14.5\" width=\"34\" height=\"4.5\" rx=\"2\" fill=\"#C99566\"/></g></svg>", "trung": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5C28 5 33 16 33 23C33 31 27 36 20 36C13 36 7 31 7 23C7 16 12 5 20 5Z\" fill=\"#FFF3DE\"/><path d=\"M13 20C13 15 15 12 17 11\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "hoa": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 24V37\" fill=\"none\"/><path d=\"M20 33C16 28 11 30 11 31C14 34 18 34 20 33Z\" fill=\"#58B592\"/><g fill=\"#361D46\" stroke-width=\"4.8\"><circle cx=\"20\" cy=\"8.5\" r=\"6.5\"/><circle cx=\"28.1\" cy=\"14.4\" r=\"6.5\"/><circle cx=\"25\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"15\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"11.9\" cy=\"14.4\" r=\"6.5\"/></g><g fill=\"#FCB515\" stroke=\"none\"><circle cx=\"20\" cy=\"8.5\" r=\"6.5\"/><circle cx=\"28.1\" cy=\"14.4\" r=\"6.5\"/><circle cx=\"25\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"15\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"11.9\" cy=\"14.4\" r=\"6.5\"/></g><circle cx=\"20\" cy=\"17\" r=\"4.5\" fill=\"#FFF\"/></g></svg>", "lo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"3.5\" width=\"18\" height=\"6.5\" rx=\"2\" fill=\"#FCB515\"/><path d=\"M12 10H28Q34 13 34 20V31Q34 36 29 36H11Q6 36 6 31V20Q6 13 12 10Z\" fill=\"#FFF\"/><path d=\"M7.4 21H32.6V31Q32.6 34.6 29 34.6H11Q7.4 34.6 7.4 31Z\" fill=\"#E2BC74\" stroke=\"none\"/><path d=\"M10.5 17C11.5 15 13 14 15 13.5\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "banh": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 21H31L28 35H12Z\" fill=\"#8CC8F0\"/><path d=\"M15 21L16 35M20 21V35M25 21L24 35\" fill=\"none\"/><path d=\"M7 22C6 16 10 13 13 13C14 8 26 8 27 13C30 13 34 16 33 22Z\" fill=\"#FFF\"/><circle cx=\"20\" cy=\"8\" r=\"3.5\" fill=\"#58B592\"/></g></svg>", "hop_mo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 42\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 18L12 10H36L40 18Z\" fill=\"#C9965E\"/><path d=\"M8 18L2.5 12L9.5 8.5L12 10Z\" fill=\"#E2BC74\"/><path d=\"M40 18L45.5 12L38.5 8.5L36 10Z\" fill=\"#E2BC74\"/><rect x=\"8\" y=\"18\" width=\"32\" height=\"22\" rx=\"2\" fill=\"#F3D9A4\"/><rect x=\"15\" y=\"21.5\" width=\"18\" height=\"15\" rx=\"3\" fill=\"#fff\" stroke-width=\"1.8\"/></g></svg>", "but_chi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 27L26 10L31 15L14 32Z\" fill=\"#FCB515\"/><path d=\"M9 27L14 32L6 35Z\" fill=\"#F3D9A4\"/><path d=\"M6.5 32.5L8.5 34.5L5.5 35.5Z\" fill=\"#361D46\"/><path d=\"M26 10L29 7L34 12L31 15Z\" fill=\"#58B592\"/></g></svg>", "cay": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40.1\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"16.5\" y=\"22\" width=\"7\" height=\"16.5\" rx=\"2\" fill=\"#B07A4E\"/><circle cx=\"20\" cy=\"15\" r=\"13\" fill=\"#58B592\"/><path d=\"M12 13C12 10 14 7.5 17 6.5\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "bi_do": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 11C9 9 4 16 4 23C4 31 10 35 20 35C30 35 36 31 36 23C36 16 31 9 20 11Z\" fill=\"#FCB515\"/><path d=\"M14 12C9.5 17 9.5 30 14 34.5M26 12C30.5 17 30.5 30 26 34.5M20 11V35\" fill=\"none\"/><path d=\"M18.6 11.5C18.6 8 19.6 5 23 3.5L24.4 6C22 7.2 21.4 9 21.4 11.5Z\" fill=\"#58B592\"/></g></svg>", "dua_hau": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"21\" rx=\"16.5\" ry=\"13.5\" fill=\"#58B592\"/><path d=\"M9 13Q14 21 9 29M16 8.5Q21 21 16 33.5M25 8.5Q20 21 25 33.5M32 13Q27 21 32 29\" fill=\"none\" stroke=\"#2F7F5C\" stroke-width=\"2.6\"/><ellipse cx=\"20\" cy=\"21\" rx=\"16.5\" ry=\"13.5\" fill=\"none\"/></g></svg>", "cho_mat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-.9 0 41.8 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><circle cx=\"20\" cy=\"22\" r=\"12.5\"/><ellipse cx=\"8\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(18 8 18)\"/><ellipse cx=\"32\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(-18 32 18)\"/></g><g fill=\"#F6C76B\" stroke=\"none\"><circle cx=\"20\" cy=\"22\" r=\"12.5\"/><ellipse cx=\"8\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(18 8 18)\"/><ellipse cx=\"32\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(-18 32 18)\"/></g><ellipse cx=\"8\" cy=\"18.5\" rx=\"2.6\" ry=\"7\" transform=\"rotate(18 8 18.5)\" fill=\"#C98A2E\" stroke=\"none\"/><ellipse cx=\"32\" cy=\"18.5\" rx=\"2.6\" ry=\"7\" transform=\"rotate(-18 32 18.5)\" fill=\"#C98A2E\" stroke=\"none\"/><ellipse cx=\"20\" cy=\"27.5\" rx=\"6.5\" ry=\"5\" fill=\"#FFF\"/><ellipse cx=\"20\" cy=\"24.6\" rx=\"2.6\" ry=\"1.9\" fill=\"#361D46\"/><path d=\"M17.5 29Q20 31 22.5 29\" fill=\"none\" stroke-width=\"2.2\"/><circle cx=\"15\" cy=\"19.5\" r=\"1.8\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"19.5\" r=\"1.8\" fill=\"#361D46\" stroke=\"none\"/></g></svg>", "meo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"20\" cy=\"23.5\" rx=\"13.5\" ry=\"11.5\"/><path d=\"M8 17L9 4.5L18 12.5Z\"/><path d=\"M32 17L31 4.5L22 12.5Z\"/></g><g fill=\"#E9E1F1\" stroke=\"none\"><ellipse cx=\"20\" cy=\"23.5\" rx=\"13.5\" ry=\"11.5\"/><path d=\"M8 17L9 4.5L18 12.5Z\"/><path d=\"M32 17L31 4.5L22 12.5Z\"/></g><path d=\"M10.3 13.5L11 8L14.8 11.4ZM29.7 13.5L29 8L25.2 11.4Z\" fill=\"#F7B9B0\" stroke=\"none\"/><circle cx=\"15\" cy=\"22\" r=\"1.9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"22\" r=\"1.9\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M18.3 26H21.7L20 28Z\" fill=\"#F7B9B0\" stroke=\"none\"/><path d=\"M20 28Q18.5 30.5 16.5 29.5M20 28Q21.5 30.5 23.5 29.5\" fill=\"none\" stroke-width=\"1.6\"/><path d=\"M4 25L12.5 26.5M4.5 29.5L12.5 28.5M36 25L27.5 26.5M35.5 29.5L27.5 28.5\" fill=\"none\" stroke-width=\"1.4\" opacity=\".7\"/></g></svg>", "tho": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -.6 40 40.7\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"15\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(-10 15 10)\"/><ellipse cx=\"25\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(10 25 10)\"/><circle cx=\"20\" cy=\"21\" r=\"8.5\"/><ellipse cx=\"20\" cy=\"31\" rx=\"11\" ry=\"7.5\"/></g><g fill=\"#F7F2FB\" stroke=\"none\"><ellipse cx=\"15\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(-10 15 10)\"/><ellipse cx=\"25\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(10 25 10)\"/><circle cx=\"20\" cy=\"21\" r=\"8.5\"/><ellipse cx=\"20\" cy=\"31\" rx=\"11\" ry=\"7.5\"/></g><path d=\"M15 4.5Q13 10 14.6 15M25 4.5Q27 10 25.4 15\" fill=\"none\" stroke=\"#F3A7B5\" stroke-width=\"2.6\"/><circle cx=\"16.6\" cy=\"20\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"23.4\" cy=\"20\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M18.6 23.6H21.4L20 25Z\" fill=\"#F38C9C\" stroke=\"none\"/><path d=\"M18 26.2Q19 27.4 20 25.8Q21 27.4 22 26.2\" fill=\"none\" stroke-width=\"1.4\"/><circle cx=\"14\" cy=\"24\" r=\"1.8\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".7\"/><circle cx=\"26\" cy=\"24\" r=\"1.8\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".7\"/><path d=\"M15 38Q17 35 19 38M21 38Q23 35 25 38\" fill=\"none\" stroke-width=\"1.6\"/></g></svg>", "ban_trai": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40.6\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 39Q7 29 20 29Q33 29 33 39Z\" fill=\"#58B592\"/><circle cx=\"20\" cy=\"18\" r=\"11\" fill=\"#FFDCBF\"/><path d=\"M9 18C8 8 15 5 20 5.5C26 5.5 32 9 31 18C28 13 24 11 21 11C17 14 13 15 9 18Z\" fill=\"#4A2A5E\"/><circle cx=\"16\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"24\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M17.5 24.5Q20 26.5 22.5 24.5\" fill=\"none\" stroke-width=\"2.2\"/></g></svg>", "ban_gai": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40.6\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"8\" cy=\"16\" r=\"4.6\" fill=\"#4A2A5E\"/><circle cx=\"32\" cy=\"16\" r=\"4.6\" fill=\"#4A2A5E\"/><path d=\"M7 39Q7 29 20 29Q33 29 33 39Z\" fill=\"#FCB515\"/><circle cx=\"20\" cy=\"18\" r=\"11\" fill=\"#FFDCBF\"/><path d=\"M9 18C8 8 15 5 20 5.5C26 5.5 32 9 31 18C27 15 23 13 20 10C17 13 13 15 9 18Z\" fill=\"#4A2A5E\"/><circle cx=\"16\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"24\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M17.5 24.5Q20 26.5 22.5 24.5\" fill=\"none\" stroke-width=\"2.2\"/><path d=\"M24 6.5L30 3.5L30.5 9.5Z\" fill=\"#58B592\"/></g></svg>", "qua_bong_da": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"15.5\" fill=\"#FFF\"/><path d=\"M20 14V4.5M25.7 18.1L35 15.5M23.5 24.8L29 33M16.5 24.8L11 33M14.3 18.1L5 15.5\" fill=\"none\"/><path d=\"M20 14L25.7 18.1L23.5 24.8H16.5L14.3 18.1Z\" fill=\"#361D46\"/></g></svg>", "tao": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12C14 8 6 10 6 20C6 29 13 35 17 34C18.5 33.5 21.5 33.5 23 34C27 35 34 29 34 20C34 10 26 8 20 12Z\" fill=\"#58B592\"/><path d=\"M20 12C20 9 21 6 23 4\" fill=\"none\"/><path d=\"M22 8C25 3 31 3 33 5C30 9 26 10 22 8Z\" fill=\"#58B592\"/><path d=\"M11 18C11 15 13 13 15 13\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "le": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 9C24 9 25 14 25.5 17C30 20 32 25 31 29C30 34 25 36.5 20 36.5C15 36.5 10 34 9 29C8 25 10 20 14.5 17C15 14 16 9 20 9Z\" fill=\"#D5DE5C\"/><path d=\"M20 9Q21 6 23 3.5\" fill=\"none\"/><path d=\"M21.5 6.5C24.5 2.5 29.5 3.5 30.5 5.5C27.5 8.5 24.5 8.5 21.5 6.5Z\" fill=\"#58B592\"/><path d=\"M13 26C13 23 14 21 16 20\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "xoai": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 27C5 17 13 7 23 8.5C32 10 35.5 20 31.5 27.5C27.5 35 13.5 36 9 27Z\" fill=\"#FCB515\"/><path d=\"M22 8.5Q22.5 5.5 24.5 3.5\" fill=\"none\"/><path d=\"M23.5 6Q28 1.5 33 4Q29 8.5 23.5 6Z\" fill=\"#58B592\"/><path d=\"M12 22C11.5 17 14 13.5 17 12.5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.6\" opacity=\".9\"/><path d=\"M26 28Q29 25 29.5 21\" fill=\"none\" stroke=\"#E39A0C\" stroke-width=\"1.8\"/></g></svg>", "tam_tram": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 104 104\"><g stroke=\"#361D46\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2\" width=\"100\" height=\"100\" rx=\"1.5\" fill=\"#6FD3FF\"/><path d=\"M2 12H102M12 2V102M2 22H102M22 2V102M2 32H102M32 2V102M2 42H102M42 2V102M2 52H102M52 2V102M2 62H102M62 2V102M2 72H102M72 2V102M2 82H102M82 2V102M2 92H102M92 2V102\" fill=\"none\" stroke-width=\"1\"/></g></svg>", "thanh_chuc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 14 104\"><g stroke=\"#361D46\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2\" width=\"10\" height=\"100\" rx=\"1.5\" fill=\"#58B592\"/><path d=\"M2 12H12M2 22H12M2 32H12M2 42H12M2 52H12M2 62H12M2 72H12M2 82H12M2 92H12\" fill=\"none\" stroke-width=\"1\"/></g></svg>", "o_don_vi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 14 14\"><g stroke=\"#361D46\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2\" width=\"10\" height=\"10\" rx=\"1.5\" fill=\"#FCB515\"/></g></svg>"}/*ICO-HET*/;
  var S = 'stroke="#361D46" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  /* hình tự vẽ cùng kiểu asset-kit (40×40, viền mực 2,4) – thứ kit chưa có */
  var VE = {
    giay_vun: '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M5 30L9 14H31L35 30Z" fill="#FFF"/><path d="M8 26L11 17H29L32 26Z" fill="#F3EEF6" stroke-width="1.6"/><path d="M5 30H35V34Q35 36 33 36H7Q5 36 5 34Z" fill="#E6E2EE"/><path d="M20 14V36M5 32H35" fill="none" stroke="#C25B3D" stroke-width="2.6"/><path d="M12 10Q9 6 13 4Q17 3 17 7Q21 5 22 9Q19 12 16 10Q14 13 12 10Z" fill="#FFF"/><path d="M24 11Q23 6 28 6Q32 7 30 11Z" fill="#8CC8F0"/></g></svg>',
    vet_muc: '<svg viewBox="0 0 40 40"><path d="M20 4Q27 3 29 9Q36 8 36 16Q40 22 34 27Q35 35 27 34Q22 39 16 35Q8 37 7 30Q1 26 5 19Q2 11 10 9Q13 3 20 4Z" fill="#2B3A8C"/><circle cx="36" cy="33" r="2.2" fill="#2B3A8C"/><circle cx="5" cy="35" r="1.6" fill="#2B3A8C"/></svg>',
    boi: '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M3 27Q8 23 13 27T23 27T33 27T40 27" fill="none" stroke="#3B82C4" stroke-width="2.8"/><path d="M3 33Q8 29 13 33T23 33T33 33T40 33" fill="none" stroke="#3B82C4" stroke-width="2.8"/><circle cx="14" cy="19" r="5.5" fill="#F6C99B"/><path d="M8.5 18Q9 12 14 12.5Q19 12.5 19.5 17Z" fill="#FCB515"/><path d="M19 21Q25 13 34 17" fill="none" stroke-width="3.4"/></g></svg>',
    cau_long: '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M14 22L8 6H32L26 22Z" fill="#FFF"/><path d="M14 6L17 22M20 6V22M26 6L23 22" fill="none" stroke-width="1.6"/><path d="M13 22H27V26Q27 34 20 34Q13 34 13 26Z" fill="#E2504C"/></g></svg>',
    ban: '<svg viewBox="0 0 40 40"><g ' + S + '><circle cx="20" cy="14" r="8" fill="#F6C99B"/><path d="M12 13Q12 5 20 5Q28 5 28 13Q25 9 20 9.5Q15 9 12 13Z" fill="#5a3a22"/><circle cx="17" cy="14.5" r="1.1" fill="#361D46" stroke="none"/><circle cx="23" cy="14.5" r="1.1" fill="#361D46" stroke="none"/><path d="M17.5 18Q20 20 22.5 18" fill="none" stroke-width="1.6"/><path d="M8 37Q8 24 20 24Q32 24 32 37Z" fill="#58B592"/></g></svg>'
  };
  function hinh(id) { return VE[id] || ICO[id] || ""; }
  function ico(id, cls) { return UI.svg(hinh(id), "l2-ico" + (cls ? " " + cls : "")); }
  /* hình ghép: cây có quả, hộp bút chì, lọ có hoa, sọt bưởi… (vẫn là hình kit, chỉ đặt chồng lên nhau) */
  function ghep(id) {
    var box = el("span.l2-ghep.l2-" + id);
    function add(h, x, y, w, rot) { var s = ico(h); s.style.left = x + "%"; s.style.top = y + "%"; s.style.width = w + "%"; if (rot) s.style.transform = "rotate(" + rot + "deg)"; box.appendChild(s); }
    if (id === "cay_cam" || id === "cay_buoi") { add("cay", 0, 0, 100); var f = id === "cay_cam" ? "cam" : "buoi"; add(f, 18, 14, 24); add(f, 52, 8, 24); add(f, 38, 36, 24); }
    else if (id === "hop_but") { add("but_chi", 14, 0, 40, -60); add("but_chi", 30, -4, 40, -90); add("but_chi", 46, 0, 40, -120); add("hop_mo", 10, 34, 80); }
    else if (id === "lo_hoa") { add("hoa", 8, -4, 50, -18); add("hoa", 40, -4, 50, 16); add("lo", 20, 40, 60); }
    else if (id === "sot_buoi") { add("buoi", 16, 4, 34); add("buoi", 48, 6, 34); add("gio", 8, 30, 84); }
    else if (id === "hop_banh") { add("banh", 20, 4, 30); add("banh", 48, 6, 30); add("hop_mo", 10, 34, 80); }
    else return ico(id);
    return box;
  }
  function veHinh(id) { return /^(cay_cam|cay_buoi|hop_but|lo_hoa|sot_buoi|hop_banh)$/.test(id) ? ghep(id) : ico(id); }

  var CSS = [
    ".play-doc .l2-card{background:#fff;color:#361D46;border-radius:20px;box-shadow:0 2px 6px rgba(54,29,70,.10),0 1px 2px rgba(54,29,70,.08);font-family:Nunito,'Baloo 2',system-ui,sans-serif;font-weight:800}",
    ".play-doc .l2-ico{display:inline-flex;width:1.6em;height:1.6em;flex:none}",
    ".play-doc .l2-ico svg{width:100%;height:100%}",
    ".play-doc .l2-ghep{position:relative;display:inline-block;width:2.2em;height:2.2em;flex:none}",
    ".play-doc .l2-ghep>.l2-ico{position:absolute;height:auto;aspect-ratio:1}",
    /* tranh toán lời văn */
    ".l2-tranh{display:flex;align-items:flex-end;justify-content:center;gap:1.4em;padding:.55em 1.1em .45em;width:max-content;max-width:none}",
    ".l2-nhom{display:flex;flex-direction:column;align-items:center;gap:.2em}",
    ".l2-nhom .l2-dong{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:.1em;max-width:9.5em}",
    ".l2-nhom .l2-ico,.l2-nhom .l2-ghep{width:2.1em;height:2.1em}",
    ".l2-nhom .l2-ghep.l2-cay_cam,.l2-nhom .l2-ghep.l2-cay_buoi{width:3em;height:3em}",
    ".l2-nhom .l2-to{width:3.2em;height:3.2em}",
    ".l2-nhan{font-size:.78em;color:#6A5877;background:#F3EEF6;border-radius:999px;padding:.05em .7em;white-space:nowrap}",
    /* bảng kiểu Công cụ FA (biểu đồ tranh, kiểm đếm) */
    ".l2-bang{border-collapse:separate;border-spacing:0;overflow:hidden;width:max-content}",
    ".l2-bang .l2-tieu{font-size:.8em;text-align:center;padding:.35em .6em .1em;color:#361D46}",
    ".l2-hang{display:flex;align-items:stretch;border-top:2px solid #ECE6F1;min-height:2.3em}",
    ".l2-hang:first-of-type{border-top:0}",
    ".l2-nh{flex:none;width:6.6em;display:flex;align-items:center;gap:.35em;padding:.2em .55em;background:#FFF4D6;font-size:.86em}",
    ".l2-nh .l2-ico{width:1.5em;height:1.5em}",
    ".l2-o{flex:1;display:flex;align-items:center;gap:.12em;padding:.2em .6em;min-width:12em}",
    ".l2-o .l2-ico{width:1.45em;height:1.45em}",
    ".l2-dv{font-size:.7em;color:#6A5877;text-align:right;padding:.2em .8em .4em}",
    ".l2-hang.l2-bam{cursor:pointer;-webkit-user-select:none;user-select:none;touch-action:manipulation;transition:background .15s}",
    ".l2-hang.l2-bam:hover{background:#FAF7FB}",
    ".l2-hang.on{background:#FFF0C2;box-shadow:inset 0 0 0 4px #FCB515}",
    ".l2-hang.l2-ve .l2-o{background:repeating-linear-gradient(90deg,#fff 0 1.6em,#F3EEF6 1.6em 1.65em);min-height:2.1em}",
    ".l2-hang.l2-ve.l2-trong .l2-o::after{content:'';display:inline-block;width:1.45em;height:1.45em;border:3px dashed #9b8fc7;border-radius:50%;opacity:.7}",
    ".l2-ve-ico{animation:l2pop .25s ease-out}",
    "@keyframes l2pop{0%{transform:scale(.3)}70%{transform:scale(1.15)}100%{transform:scale(1)}}",
    ".l2-kd-hd{display:flex;background:#F3EEF6;font-size:.72em;color:#6A5877}.l2-kd-hd>span{padding:.25em .6em}.l2-kd-hd>span:first-child{width:7.8em}",
    ".l2-kiem .l2-nh{width:6.8em}",
    ".l2-tally{height:1.6em;width:auto}",
    /* tháp số */
    ".l2-thap{display:flex;flex-direction:column;align-items:center;gap:.32em;padding:.7em 1.2em}",
    ".l2-tang{display:flex;gap:.32em}",
    ".l2-gach{width:3.6em;height:2.2em;border-radius:.45em;display:flex;align-items:center;justify-content:center;font-size:1.15em;background:#FCB515;color:#361D46;box-shadow:inset 0 -.18em 0 rgba(54,29,70,.18)}",
    ".l2-gach.trong{background:#fff;box-shadow:inset 0 0 0 3px #9b8fc7}",
    ".l2-gach .doc-cell{min-width:0!important;width:100%;height:100%;border-radius:.45em;border:0;background:transparent;font-size:1em}",
    /* đặt tính dọc */
    ".l2-dt{display:flex;flex-wrap:wrap;justify-content:center;gap:.8em clamp(14px,3vw,40px);padding:.2em .4em}",
    ".l2-phep{display:grid;grid-template-columns:auto repeat(var(--c),1.35em);align-items:center;justify-items:center;padding:.4em .7em .45em .45em;font-size:clamp(22px,4.6vmin,38px);line-height:1.12;position:relative}",
    ".l2-phep .l2-ab{position:absolute;left:.4em;top:.2em;font-size:.5em;color:#6A5877}",
    ".l2-phep .l2-dau{grid-row:1/span 2;align-self:center;padding-right:.25em}",
    ".l2-phep .l2-gach-ngang{grid-column:1/-1;height:3px;background:#361D46;width:100%;margin:.12em 0 .18em;border-radius:2px}",
    ".l2-phep .doc-cell{min-width:0!important;width:1.15em;height:1.35em;padding:0;font-size:.92em;border-radius:.25em}",
    /* thẻ + ô thả (đọc số, lập số, dấu) */
    ".l2-chip{font-family:Nunito,'Baloo 2',sans-serif;font-weight:800;font-size:1.05em;color:#361D46;background:#fff;border:3px solid #361D46;border-radius:999px;padding:.12em .75em;min-height:48px;min-width:48px;box-shadow:0 4px 0 0 #361D46;touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab;display:inline-flex;align-items:center;justify-content:center}",
    ".l2-chip.so{background:#FCB515;border-radius:50%;width:56px;height:56px;padding:0;font-size:1.25em}",
    ".l2-chip.dau{background:#FCB515;border-radius:16px;width:60px;height:56px;padding:0;font-size:1.5em}",
    ".l2-chip.used{opacity:.22;box-shadow:none;cursor:default}",
    ".l2-chip.lift{opacity:.35}",
    ".l2-chip:active{transform:translateY(3px);box-shadow:0 1px 0 0 #361D46}",
    ".l2-ghost{position:fixed;left:0;top:0;z-index:999;pointer-events:none;opacity:.92;transform-origin:center}",
    ".l2-bay,.l2-chip.l2-bay{display:flex;align-items:center;justify-content:center;background:transparent;border:0;box-shadow:none;font-family:Nunito,'Baloo 2',sans-serif;font-weight:900;color:#361D46;opacity:1;text-shadow:0 0 3px #fff,0 0 8px #fff,0 0 14px rgba(255,255,255,.85)}",   // #152: chỉ chữ số bay (không vòng tròn)
    ".l2-khay{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;padding:10px 14px;background:rgba(243,238,246,.96);border-radius:22px;max-width:100%}",
    ".l2-drop{display:inline-flex;align-items:center;justify-content:center;border:3px dashed #9b8fc7;background:#f3f0ff;border-radius:16px;min-width:64px;min-height:56px;vertical-align:middle}",
    ".l2-drop.next{border-color:#FCB515;box-shadow:0 0 0 4px rgba(252,181,21,.35)}",
    ".l2-drop.over{border-style:solid;border-color:#58B592;background:#E6F2EC}",
    ".l2-drop.full{border-style:solid;border-color:transparent;background:transparent}",
    ".l2-drop .l2-chip{box-shadow:0 3px 0 0 #361D46}",
    ".l2-lane{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;min-height:76px;min-width:min(78vw,640px);padding:10px 14px;border:3px dashed #9b8fc7;background:#f3f0ff;border-radius:22px}",
    ".l2-lane.over{border-color:#58B592;background:#E6F2EC}",
    ".l2-lane .l2-drop{min-width:30px;border:0;background:transparent}",
    ".l2-lane .l2-drop.full{min-width:0}",
    ".l2-so-to{display:inline-block;background:#FCB515;color:#361D46;border:5px solid #fff;border-radius:22px;padding:.05em .55em;font-size:2.2em;font-family:Nunito,'Baloo 2',sans-serif;font-weight:900;box-shadow:0 4px 0 rgba(0,0,0,.25)}",
    ".l2-docso{display:flex;flex-direction:column;align-items:center;gap:.6em}",
    ".l2-ls{display:flex;align-items:center;justify-content:center;gap:.6em;padding:.7em 1em}",   // #152 (luật 10): 3 ô trống KHÔNG nhãn hàng
    ".l2-ls-o{display:flex;flex-direction:column;align-items:center;font-size:.8em;color:#6A5877}",
    ".l2-ls-o .l2-drop{width:88px;height:96px;font-size:1.6em;border-radius:18px;background:#fff}",
    ".l2-ls-o .l2-drop.full{border:3px solid #361D46;background:#fff}",
    ".l2-ls-o .l2-drop .l2-chip.so,.l2-ls-o .l2-drop .l2-chip.so:active{width:100%;height:100%;min-width:0;min-height:0;background:transparent;border:0;border-radius:14px;box-shadow:none;transform:none;font-size:1.9em;font-weight:900}",   // #152: ô chỉ có CHỮ SỐ
    ".l2-drop.l2-cho>*{visibility:hidden}",   // #152: chữ số đang bay tới ô
    ".l2-dk{display:flex;flex-direction:column;gap:.25em;padding:.5em 1em;font-size:.9em}",
    ".l2-dk>span::before{content:'✓ ';color:#58B592}",
    ".l2-khoi{display:flex;gap:.8em;align-items:flex-end;padding:.5em 1em;flex-wrap:wrap;justify-content:center}",
    ".l2-khoi .l2-ico{width:2.6em;height:2.6em}",
    ".l2-khoi .l2-dv-ico{width:1.1em;height:1.1em}",
    ".l2-khoi-nhom{display:flex;flex-direction:column;align-items:center;gap:.2em}",
    ".l2-khoi-nhom .l2-dong{display:flex;gap:.15em;flex-wrap:wrap;max-width:9em;justify-content:center}",
    /* dòng phép tính có ô (dấu, vở, hình số) */
    ".l2-dongs{display:flex;flex-direction:column;align-items:flex-start;gap:.75em;padding:.6em 1.2em;font-size:1.35em}",
    ".l2-dongs.giua{align-items:center}",
    ".l2-pt{display:flex;align-items:center;gap:.35em;white-space:nowrap}",
    ".l2-pt>span{white-space:pre}",
    ".l2-vo .l2-pt,.l2-hinh-so .l2-pt{gap:.06em}",
    ".l2-pt .l2-ab{font-size:.7em;color:#6A5877;width:1.4em}",
    ".l2-vo{background:#fff repeating-linear-gradient(180deg,transparent 0 2.05em,#CFE3F6 2.05em 2.15em);border-left:4px solid #F3A7B5;padding-left:1.6em}",
    ".l2-vo .doc-cell.muc{background:#2B3A8C;color:#fff;border:0;border-radius:46% 54% 42% 58%/55% 45% 55% 45%;box-shadow:.15em .1em 0 .05em #2B3A8C;min-width:1.5em!important;margin:0 .14em}",
    ".l2-vo .doc-cell.muc.empty{background:#2B3A8C}",
    ".l2-vo .doc-cell.muc.active{outline:4px solid #FCB515;outline-offset:3px}",
    ".l2-hs{display:inline-flex;width:1.55em;height:1.55em}",
    ".l2-hs svg{width:100%;height:100%}",
    ".l2-hinh-so .doc-cell.vuong{border-radius:.15em;background:#E3F1FB;border:4px solid #3B82C4;min-width:1.9em!important;height:1.9em;color:#1d4f80}",
    ".l2-hinh-so .doc-cell.vuong.active{box-shadow:0 0 0 5px rgba(252,181,21,.6)}"
  ].join("\n");

  /* ---------- kéo / chạm thẻ HTML (chạm được trên iPad: chặn cuộn từ touchstart; ngưỡng 8 px phân biệt chạm với kéo) ---------- */
  function dragChip(K, chip, o) {
    K.on(chip, "touchstart", function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    K.on(chip, "pointerdown", function (e) {
      if (e.button > 0 || chip.disabled) return;
      e.preventDefault();
      var x0 = e.clientX, y0 = e.clientY, id = e.pointerId, drag = false, ghost = null, over = null, ox = 0, oy = 0;
      function at(x, y) { var n = document.elementFromPoint(x, y); n = n && n.closest ? n.closest("[data-drop]") : null; return n && K.view.contains(n) ? n : null; }
      function mv(ev) {
        if (ev.pointerId !== id) return;
        if (!drag && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) {
          drag = true; var r = chip.getBoundingClientRect(); ox = x0 - r.left; oy = y0 - r.top;
          ghost = chip.cloneNode(true); ghost.classList.add("l2-ghost"); ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px";
          if (o.chu) ghost.classList.add("l2-bay");   // #152: kéo thẻ chữ số → chỉ chữ số đi theo tay, thẻ tròn đứng yên ở khay
          K.view.appendChild(ghost); if (!o.chu) chip.classList.add("lift");
        }
        if (drag) {
          ghost.style.transform = "translate(" + (ev.clientX - ox) + "px," + (ev.clientY - oy) + "px) rotate(-3deg)";
          var t = at(ev.clientX, ev.clientY);
          if (t !== over) { if (over) over.classList.remove("over"); over = t; if (over) over.classList.add("over"); }
        }
      }
      function up(ev) {
        if (ev.pointerId !== id) return;
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        if (over) over.classList.remove("over");
        if (drag) { ghost.remove(); chip.classList.remove("lift"); var t = ev.type === "pointercancel" ? null : at(ev.clientX, ev.clientY); if (t && o.drop) o.drop(t); }
        else if (ev.type !== "pointercancel" && o.tap) o.tap();
      }
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
    K.on(chip, "click", function (e) { if (e.detail === 0 && o.tap) o.tap(); });   // bàn phím (Enter / Space)
  }
  function chip(text, cls, data) { return el("button.l2-chip" + (cls ? "." + cls : ""), Object.assign({ type: "button" }, data || {}), text); }
  function fill(K, slot, text, cls, onTap) {   // vẽ thẻ trong ô
    UI.clear(slot); slot.classList.toggle("full", text != null);
    if (text == null) return null;
    var c = chip(text, cls); slot.appendChild(c);
    return c;
  }
  function pop(K, n) { if (K.pop) K.pop(n); }
  /* #152 (luật 10): bấm thẻ chữ số → CHỈ CHỮ SỐ bay từ thẻ ở khay lên ô (thẻ tròn đứng yên); ô hiện chữ số khi bay tới */
  function bay(K, text, from, to) {
    var c = to.firstChild, a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!c || !a.width || !b.width || !to.animate || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { pop(K, to); return; }
    var g = el("span.l2-ghost.l2-bay", text), done = false;
    g.style.width = b.width + "px"; g.style.height = b.height + "px"; g.style.fontSize = getComputedStyle(c).fontSize;
    K.view.appendChild(g); to.classList.add("l2-cho");
    var x0 = a.left + a.width / 2 - b.width / 2, y0 = a.top + a.height / 2 - b.height / 2;
    function end() { if (done) return; done = true; g.remove(); to.classList.remove("l2-cho"); pop(K, to); }
    var an = g.animate([{ transform: "translate(" + x0 + "px," + y0 + "px) scale(.55)" }, { transform: "translate(" + b.left + "px," + b.top + "px) scale(1)" }], { duration: 380, easing: "cubic-bezier(.3,.7,.4,1)", fill: "forwards" });
    an.onfinish = end; setTimeout(end, 600);
  }

  /* ---------- doc_chung ---------- */
  Play.register("doc_chung", {
    html: true,
    scene: function (q) { return !!(q.figure && q.figure.svg); },
    build: function (K) {
      var q = K.q;
      if (q.figure && q.figure.svg) { var f = el("div.l2-card.l2-fig", UI.svg(q.figure.svg, "l2-figsvg")); f.style.padding = ".5em .8em"; K.host.appendChild(f); K.fit(f, { max: 1.8 }); }
      return {};
    }
  });

  /* ---------- l2_tranh: tranh minh hoạ toán có lời văn ---------- */
  Play.register("l2_tranh", {
    html: true,
    build: function (K) {
      var card = el("div.l2-card.l2-tranh");
      (K.play.nhom || []).forEach(function (g) {
        var row = el("div.l2-dong");
        (g.hinh || []).forEach(function (h) { for (var i = 0; i < (h[1] || 1); i++) { var v = veHinh(h[0]); if (h[2]) v.classList.add("l2-to"); row.appendChild(v); } });
        card.appendChild(el("div.l2-nhom", row, g.nhan ? el("span.l2-nhan", g.nhan) : null));
      });
      K.host.appendChild(card); K.fit(card, { max: 2.2 });
      return {};
    }
  });

  /* ---------- l2_bieu_do: biểu đồ tranh ---------- */
  function bieuDo(K) {
      var P = K.play, q = K.q, mode = P.mode || "xem", rows = P.hang || [], card = el("div.l2-card.l2-bang");
      if (P.tieu_de) card.appendChild(el("div.l2-tieu", P.tieu_de));
      var sel = mode === "chon" ? (K.saved || null) : null, ve = 0, veRow = null, veBox = null, nodes = {};
      var choiceOf = {}; (q.choices || []).forEach(function (c) { choiceOf[c.text] = c.id; });
      rows.forEach(function (r) {
        var o = el("div.l2-o"), h = el("div.l2-hang", el("div.l2-nh", r.ico ? ico(r.ico) : null, el("span", r.ten)), o);
        if (r.n == null && mode === "ve") { h.classList.add("l2-ve", "l2-bam", "l2-trong"); h.setAttribute("role", "button"); h.setAttribute("aria-label", "Bấm để vẽ thêm vào hàng " + r.ten); veRow = h; veBox = o; }
        else for (var i = 0; i < r.n; i++) o.appendChild(ico(P.don ? P.don : r.ico));
        if (mode === "chon") {
          var id = choiceOf[r.ten]; h.classList.add("l2-bam"); h.setAttribute("role", "button"); h.dataset.id = id; nodes[id] = h;
          K.on(h, "click", function () { sel = id; paint(); pop(K, h); K.changed(); });
        }
        card.appendChild(h);
      });
      if (P.don_vi) card.appendChild(el("div.l2-dv", P.don_vi));
      function paint() { Object.keys(nodes).forEach(function (k) { nodes[k].classList.toggle("on", k === sel); nodes[k].setAttribute("aria-pressed", k === sel ? "true" : "false"); }); }
      function drawVe(anim) {
        UI.clear(veBox);
        for (var i = 0; i < ve; i++) {
          var s = ico(P.don || "ban", "l2-ve-ico"); if (!anim || i < ve - 1) s.classList.remove("l2-ve-ico");
          s.dataset.k = i; veBox.appendChild(s);
        }
        veRow.classList.toggle("l2-trong", ve < 15);
      }
      if (veRow) {
        var s0 = parseInt(K.saved, 10); ve = s0 > 0 ? Math.min(15, s0) : 0;
        K.on(veRow, "click", function (e) {
          var hit = e.target.closest && e.target.closest(".l2-ico");
          if (hit && veBox.contains(hit)) { ve = Math.max(0, ve - 1); drawVe(false); }   // bấm vào hình đã vẽ → bớt 1 hình
          else if (ve < 15) { ve++; drawVe(true); }
          K.changed();
        });
        drawVe(false);
      }
      K.host.appendChild(card); K.fit(card, { max: 2 });
      paint();
      return {
        reset: function () {},
        getValue: function () { return mode === "ve" ? (ve ? String(ve) : "") : sel; },
        isComplete: function () { return mode === "ve" ? ve > 0 : !!sel; }
      };
  }
  Play.register("l2_bieu_do", { html: true, answer: true, build: bieuDo });          // bấm hàng (chọn) / bấm hàng để vẽ (số)
  Play.register("l2_bieu_do_xem", { html: true, build: function (K) { bieuDo(K); return {}; } });   // chỉ xem – thẻ trả lời của lõi bên dưới

  /* ---------- l2_kiem_dem: bảng kiểm đếm (mặt chó / mèo / thỏ) ---------- */
  function tally(n) {   // FA m2_tallySVG: mỗi bó 4 vạch đứng + 1 vạch chéo; vạch lẻ đứng
    var bo = Math.floor(n / 5), le = n % 5, x = 4, out = [];
    for (var b = 0; b < bo; b++) { for (var i = 0; i < 4; i++) out.push('<line x1="' + (x + i * 8) + '" y1="6" x2="' + (x + i * 8) + '" y2="30"/>'); out.push('<line x1="' + (x - 3) + '" y1="26" x2="' + (x + 29) + '" y2="9"/>'); x += 44; }
    for (var j = 0; j < le; j++) { out.push('<line x1="' + x + '" y1="6" x2="' + x + '" y2="30"/>'); x += 8; }
    return '<svg viewBox="0 0 ' + Math.max(40, x + 4) + ' 36" style="width:' + Math.max(40, x + 4) / 22 + 'em"><g stroke="#361D46" stroke-width="3.2" stroke-linecap="round">' + out.join("") + "</g></svg>";
  }
  Play.register("l2_kiem_dem", {
    html: true,
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-bang.l2-kiem");
      if (P.tieu_de) card.appendChild(el("div.l2-tieu", P.tieu_de));
      card.appendChild(el("div.l2-kd-hd", el("span", P.cot1 || "Con vật"), el("span", P.cot2 || "Kiểm đếm")));
      (P.hang || []).forEach(function (r) {
        card.appendChild(el("div.l2-hang", el("div.l2-nh", ico(r.ico), el("span", r.ten)), el("div.l2-o", UI.svg(tally(r.n), "l2-tally"))));
      });
      K.host.appendChild(card); K.fit(card, { max: 1.7 });
      return {};
    }
  });

  /* ---------- l2_thap: tháp số ---------- */
  Play.register("l2_thap", {
    html: true, cells: true,
    build: function (K) {
      var P = K.play, D = K.digits(), card = el("div.l2-card.l2-thap");
      (P.tang || []).forEach(function (t, i) {
        var row = el("div.l2-tang");
        t.forEach(function (v, j) {
          if (v != null && typeof v !== "object") row.appendChild(el("div.l2-gach", String(v)));
          else { var b = el("div.l2-gach.trong"); b.appendChild(D.cell(v.o, 2)); row.appendChild(b); }
        });
        card.appendChild(row);
      });
      K.host.appendChild(card); K.fit(card, { max: 1.9 });
      return {};
    }
  });

  /* ---------- l2_dat_tinh: nhiều phép đặt tính dọc ---------- */
  Play.register("l2_dat_tinh", {
    html: true, answer: true, scene: false,
    build: function (K) {
      var q = K.q, D = K.digits(), wrap = el("div.l2-dt"), ops = [];
      (K.play.phep || []).forEach(function (p, k) {
        var a = String(p[0]), dau = p[1], b = String(p[2]), id = q.blanks[k].id;
        var c = Math.max(a.length, b.length) + (dau === "+" ? 1 : 0), box = el("div.l2-card.l2-phep"); box.style.setProperty("--c", c);
        box.appendChild(el("span.l2-ab", "abcdefgh"[k] + ")"));
        function rowOf(s, r) { for (var i = 0; i < c; i++) { var ch = s[s.length - c + i]; var cell = el("span", ch || ""); cell.style.gridRow = r; cell.style.gridColumn = i + 2; box.appendChild(cell); } }
        var dn = el("span.l2-dau", dau === "-" ? "−" : dau); dn.style.gridColumn = 1; box.appendChild(dn);
        rowOf(a, 1); rowOf(b, 2);
        var line = el("span.l2-gach-ngang"); line.style.gridRow = 3; box.appendChild(line);
        var cells = [], saved = String((K.saved && K.saved[id]) || "");
        for (var i = c - 1; i >= 0; i--) {   // ô hàng đơn vị tạo trước → gõ xong tự sang ô bên TRÁI (như viết đặt tính)
          var cid = id + "_" + (c - 1 - i), node = D.cell(cid, 1); node.style.gridRow = 4; node.style.gridColumn = i + 2; box.appendChild(node);
          var ch = saved[saved.length - 1 - (c - 1 - i)]; if (ch) D.set(cid, ch);
          cells.push(cid);
        }
        ops.push({ id: id, cells: cells });
        wrap.appendChild(box);
      });
      K.ans.appendChild(wrap);
      function val(o) {   // ô đơn vị → trái; chuỗi số = các ô từ ô trái nhất có số tới ô đơn vị
        var ds = o.cells.map(function (c) { return D.value(c); }), out = "", gap = false, seen = false;
        for (var i = ds.length - 1; i >= 0; i--) { if (ds[i] !== "") { if (gap) return null; seen = true; out += ds[i]; } else if (seen) gap = true; else continue; }
        return out;
      }
      return {
        getValue: function () { var v = {}; ops.forEach(function (o) { var s = val(o); v[o.id] = s == null ? "" : s; }); return v; },
        isComplete: function () { return ops.every(function (o) { var s = val(o); return !!s && D.value(o.cells[0]) !== ""; }); }
      };
    }
  });

  /* ---------- ô thả + khay (đọc số, lập số, dấu) ---------- */
  function Drops(K, cfg) {
    /* cfg: {slots:[{id, node}], items:[{id, text, cls}], khay, reuse (thẻ còn ở khay), one (mỗi thẻ một lần), lane (dải đọc: dồn trái, thả vào dải = thêm cuối),
             chu (#152: chỉ CHỮ SỐ bay vào ô / đi theo tay khi kéo, ô hiện chữ số không vòng tròn, thẻ tròn ở khay đứng yên),
             val:{slotId:itemId}, store(slotId, itemId) → id lưu, onChange} */
    var val = {}, sel = null, byId = {}, trayChip = {};
    cfg.items.forEach(function (it) { byId[it.id] = it; });
    cfg.slots.forEach(function (s) {
      val[s.id] = null; s.node.classList.add("l2-drop"); s.node.dataset.drop = s.id;
      K.on(s.node, "click", function (e) { if (e.target.closest(".l2-chip")) return; sel = sel === s.id ? null : s.id; paint(); });
    });
    Object.keys(cfg.val || {}).forEach(function (k) { if (k in val) val[k] = cfg.val[k]; });
    if (cfg.lane) K.on(cfg.lane, "click", function (e) { if (e.target === cfg.lane) { sel = null; paint(); } });
    function order() { return cfg.slots.map(function (s) { return s.id; }); }
    function pack() { if (!cfg.lane) return; var ids = order(), vs = ids.map(function (k) { return val[k]; }).filter(function (v) { return v; }); ids.forEach(function (k, i) { val[k] = vs[i] || null; }); }
    function firstEmpty() { var ids = order(); for (var i = 0; i < ids.length; i++) if (!val[ids[i]]) return ids[i]; return null; }
    function put(itemId, sid, fromSid, from) {   // from: thẻ ở khay vừa bấm (#152: chữ số bay từ đó)
      if (!sid) return;
      if (cfg.lane && fromSid == null && val[sid]) {   // dải đọc: thả lên chữ đã có → chèn trước chữ đó
        var ids = order(), i = ids.indexOf(sid), last = ids[ids.length - 1];
        if (val[last]) return;
        for (var j = ids.length - 1; j > i; j--) val[ids[j]] = val[ids[j - 1]];
      } else if (val[sid] && fromSid) val[fromSid] = val[sid];   // đổi chỗ hai ô
      else if (fromSid) val[fromSid] = null;
      val[sid] = itemId; sel = null; pack(); paint(); K.changed();
      var n = cfg.slots.filter(function (s) { return s.id === sid; })[0];
      if (n && cfg.chu && from) bay(K, byId[itemId].text, from, n.node); else if (n) pop(K, n.node);
    }
    function take(sid) { val[sid] = null; pack(); paint(); K.changed(); }
    function used(itemId) { return Object.keys(val).some(function (k) { return val[k] === itemId; }); }
    cfg.items.forEach(function (it) {
      var c = chip(it.text, it.cls, { "data-id": it.id, "aria-label": "thẻ " + it.text });
      trayChip[it.id] = c; cfg.khay.appendChild(c);
      dragChip(K, c, {
        chu: cfg.chu,
        tap: function () { if (!cfg.reuse && used(it.id)) return; put(it.id, sel || firstEmpty(), null, c); },
        drop: function (t) {
          if (!cfg.reuse && used(it.id)) return;
          var sid = t.dataset.drop; if (sid === "__lane") sid = firstEmpty();
          if (sid && sid !== "__khay") put(it.id, sid, null);
        }
      });
    });
    function paint() {
      var nx = sel || firstEmpty();
      cfg.slots.forEach(function (s) {
        var v = val[s.id], it = v ? byId[v] : null, c = fill(K, s.node, it ? it.text : null, it ? it.cls : null);
        s.node.classList.toggle("next", !v && s.id === nx);
        if (cfg.lane) s.node.style.display = v || s.id === firstEmpty() ? "" : "none";
        if (c) dragChip(K, c, {
          chu: cfg.chu,
          tap: function () { take(s.id); },
          drop: function (t) { var sid = t.dataset.drop; if (sid === "__khay") take(s.id); else if (sid === "__lane") { } else if (sid && sid !== s.id) put(v, sid, s.id); }
        });
      });
      if (!cfg.reuse) Object.keys(trayChip).forEach(function (id) { var u = used(id); trayChip[id].classList.toggle("used", u); trayChip[id].disabled = u; });
    }
    cfg.khay.dataset.drop = "__khay";
    if (cfg.lane) cfg.lane.dataset.drop = "__lane";
    pack(); paint();
    return { val: val, reset: function () { Object.keys(val).forEach(function (k) { val[k] = null; }); sel = null; paint(); K.changed(); } };
  }

  /* ---------- l2_doc_so: kéo chữ đọc số ---------- */
  Play.register("l2_doc_so", {
    html: true, answer: true,
    build: function (K) {
      var q = K.q, P = K.play, lane = el("div.l2-lane"), khay = el("div.l2-khay"), saved = K.saved || {}, v0 = {};
      var slots = (q.slots || []).map(function (s) { var n = el("span"); lane.appendChild(n); if (saved[s.id] && saved[s.id][0]) v0[s.id] = saved[s.id][0]; return { id: s.id, node: n }; });
      K.host.appendChild(el("div.l2-docso", el("span.l2-so-to", P.so || "")));
      K.ans.appendChild(lane); K.bottom.appendChild(khay);
      var Dr = Drops(K, { slots: slots, items: q.items || [], khay: khay, lane: lane, val: v0 });
      return {
        reset: function (initial) { if (!initial) Dr.reset(); },
        getValue: function () { var o = {}; slots.forEach(function (s) { o[s.id] = Dr.val[s.id] ? [Dr.val[s.id]] : []; }); return o; },
        isComplete: function () { return !!Dr.val[slots[0].id]; }
      };
    }
  });

  /* ---------- l2_lap_so: lập số bằng thẻ chữ số ---------- */
  Play.register("l2_lap_so", {
    html: true, answer: true,
    build: function (K) {
      var P = K.play, n = P.o || 3, TEN = { 1: ["đơn vị"], 2: ["chục", "đơn vị"], 3: ["trăm", "chục", "đơn vị"] }[n], row = el("div.l2-card.l2-ls"), khay = el("div.l2-khay");
      var slots = [], v0 = {}, sv = String(K.saved == null ? "" : K.saved).replace(/\D/g, "");
      for (var i = 0; i < n; i++) { var d = el("span", { "aria-label": "ô số " + (i + 1) + " – " + TEN[i] }); row.appendChild(el("div.l2-ls-o", d)); slots.push({ id: "o" + i, node: d }); if (sv.length === n && sv[i]) v0["o" + i] = "d" + sv[i]; }   // #152 (Minh duyệt #150): 3 ô trống, KHÔNG nhãn trăm/chục/đơn vị
      var top = el("div.l2-docso");
      if (P.khoi) {   // cấu tạo số bằng hình khối (tấm trăm, thanh chục, ô đơn vị) – như Công cụ FA "Viết số"
        var kb = el("div.l2-card.l2-khoi");
        [["tam_tram", P.khoi[0], "trăm"], ["thanh_chuc", P.khoi[1], "chục"], ["o_don_vi", P.khoi[2], "đơn vị"]].forEach(function (k) {
          if (!k[1]) return; var dg = el("div.l2-dong"); for (var j = 0; j < k[1]; j++) dg.appendChild(ico(k[0], k[0] === "o_don_vi" ? "l2-dv-ico" : ""));
          kb.appendChild(el("div.l2-khoi-nhom", dg, el("span.l2-nhan", k[1] + " " + k[2])));
        });
        top.appendChild(kb);
      }
      if (P.dk) top.appendChild(el("div.l2-card.l2-dk", P.dk.map(function (t) { return el("span", t); })));
      if (top.firstChild) K.host.appendChild(top);
      K.ans.appendChild(row); K.bottom.appendChild(khay);
      var items = "1234567890".split("").map(function (d) { return { id: "d" + d, text: d, cls: "so" }; });
      var Dr = Drops(K, { slots: slots, items: items, khay: khay, reuse: !P.mot_lan, val: v0, chu: true });   // #152: chỉ chữ số bay lên lấp ô
      if (top.firstChild) K.fit(top, { max: 1.6 });
      return {
        reset: function (initial) { if (!initial) Dr.reset(); },
        getValue: function () { return slots.map(function (s) { return Dr.val[s.id] ? Dr.val[s.id].slice(1) : ""; }).join(""); },
        isComplete: function () { return slots.every(function (s) { return !!Dr.val[s.id]; }); }
      };
    },
    scene: function (q) { return !!(q.play && (q.play.khoi || q.play.dk)); }
  });

  /* ---------- l2_dau: kéo dấu vào ô trong phép tính ---------- */
  Play.register("l2_dau", {
    html: true, answer: true, scene: function (q) { return !!(q.play && q.play.nhom); },
    build: function (K) {
      var q = K.q, P = K.play, box = el("div.l2-card.l2-dongs" + ((P.dong || []).length > 1 ? "" : ".giua")), khay = el("div.l2-khay"), slots = [], saved = K.saved || {}, v0 = {};
      var MA = {};   // dấu → mã thẻ theo ô: ô s1 + dấu ">" → id "s1g" (đáp án không phụ thuộc thứ tự đặt – máy chủ 4.14 chấm như drag_place thường)
      (q.items || []).forEach(function (it) { MA[it.id] = it.text; });
      (P.dong || []).forEach(function (d, k) {
        var line = el("div.l2-pt", P.dong.length > 1 ? el("span.l2-ab", "abcd"[k] + ")") : null);
        d.forEach(function (t) {
          if (t && typeof t === "object") { var n = el("span"); line.appendChild(n); slots.push({ id: t.o, node: n }); if (saved[t.o] && saved[t.o][0]) v0[t.o] = MA[saved[t.o][0]]; }
          else line.appendChild(el("span", String(t)));
        });
        box.appendChild(line);
      });
      if (P.nhom) K.host.appendChild(el("div.l2-card", { style: { padding: ".4em 1em" } }, UI.svg(P.nhom, "")));
      K.ans.appendChild(box); K.bottom.appendChild(khay);
      var signs = (P.dau || [">", "<", "="]).map(function (s) { return { id: s, text: s, cls: "dau" }; });
      var Dr = Drops(K, { slots: slots, items: signs, khay: khay, reuse: true, val: v0 });
      function idOf(sid, sign) { var hit = (q.items || []).filter(function (it) { return it.text === sign && it.id.indexOf(sid) === 0; })[0]; return hit ? hit.id : null; }
      return {
        reset: function (initial) { if (!initial) Dr.reset(); },
        getValue: function () { var o = {}; slots.forEach(function (s) { var g = Dr.val[s.id]; o[s.id] = g ? [idOf(s.id, g)] : []; }); return o; },
        isComplete: function () { return slots.every(function (s) { return !!Dr.val[s.id]; }); }
      };
    }
  });

  /* ---------- dòng phép tính có ô số (vở mực, hình số) ---------- */
  function dongs(K, cls, extra) {
    var q = K.q, D = K.digits(), box = el("div.l2-card.l2-dongs." + cls);
    (q.blanks || []).forEach(function (b, k) {
      var line = el("div.l2-pt", q.blanks.length > 1 ? el("span.l2-ab", "abcd"[k] + ")") : null);
      (b.tokens || [b.before || "", { o: b.id }, b.label || ""]).forEach(function (t) {
        if (t && typeof t === "object") line.appendChild(D.cell(t.o, b.width || 2, b.cls));
        else if (t) String(t).split(/(▲|■)/).forEach(function (p) { if (p === "▲") line.appendChild(UI.svg(HS.tg, "l2-hs")); else if (p === "■") line.appendChild(UI.svg(HS.vu, "l2-hs")); else if (p) line.appendChild(el("span", p)); });
      });
      box.appendChild(line);
    });
    return box;
  }
  var HS = {   // tam giác / ô vuông như cảnh hinh_so (app) – màu của công cụ FA
    tg: '<svg viewBox="0 0 40 40"><path d="M20 3 L38 36 H2Z" fill="#E2F4EC" stroke="#58B592" stroke-width="3.4" stroke-linejoin="round"/></svg>',
    vu: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="4" fill="#E3F1FB" stroke="#3B82C4" stroke-width="3.4"/></svg>'
  };
  Play.register("l2_vo", {
    html: true, cells: true, scene: false,
    build: function (K) { K.ans.appendChild(dongs(K, "l2-vo")); return {}; }
  });
  Play.register("l2_hinh_so", {
    html: true, cells: true,
    build: function (K) {
      var P = K.play, info = el("div.l2-card.l2-dongs.giua");
      (P.biet || []).forEach(function (s) {
        var line = el("div.l2-pt");
        String(s).split(/(▲|■)/).forEach(function (p) { if (p === "▲") line.appendChild(UI.svg(HS.tg, "l2-hs")); else if (p === "■") line.appendChild(UI.svg(HS.vu, "l2-hs")); else if (p) line.appendChild(el("span", p)); });
        info.appendChild(line);
      });
      K.host.appendChild(info); K.fit(info, { max: 1.6 });
      var box = dongs(K, "l2-hinh-so"); box.classList.add("giua");
      K.ans.appendChild(box);
      return {};
    }
  });

  Play.style("l2", CSS);
})();
