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
(function () {   /* #156 va_l2 (M75, luật 22–32) + #156 phần B + #156 phần C + #156 phần D · #154 phần 2 (M74): l2_tach, l2_mang, l2_chia, l2_tia (tia), l2_hop_bi_xem, l2_boc, l2_vali, l2_xe, l2_dau (nd) + 5 cơ chế mới */
  "use strict";
  /* #177: điện thoại dọc (màn hẹp, cao hơn rộng) – vài máy đổi bố cục lúc dựng cho khỏi thu nhỏ < 0,55 */
  function l2Doc177() { return innerWidth <= 700 && innerHeight > innerWidth; }
  /* #201 (D117, Minh 28/12 "chấm vàng phải có vạch đen ở giữa để thấy tương đương bao nhiêu độ"): kim chỉ = đường mảnh màu đậm đúng TÂM núm vàng, nối thẳng lên vạch chia + mũi tam giác nhỏ trên cùng chỉ xuống vạch. Núm vẫn nhỏ (#195). Phần tử thật (không ::after) để bản in chép được. */
  function l2KimTay(tay) { var m = el("div.l3-nh-mui"); m.innerHTML = '<svg viewBox="0 0 12 9" aria-hidden="true"><path d="M0.5 0.5H11.5L6 8.5Z" fill="#1F1030" stroke="#1F1030" stroke-width="1" stroke-linejoin="round"/></svg>'; tay.appendChild(el("div.l3-nh-kim")); tay.appendChild(m); return tay; }
  var el = UI.el;
  /* hình asset-kit chép nguyên (thiet-ke/de-tu-khung/L2-ONLINE-T23/ghep_hinh_l2.py ghi lại khối này từ thiet-ke/asset-kit/svg) */
  var ICO = /*ICO-BAT-DAU*/{"bi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"15.5\" fill=\"#8CC8F0\"/><path d=\"M10.5 25C14 16 23 26 29 14\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".8\"/><path d=\"M11 16C12 12.5 14.5 10 18 9\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "buoi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -.9 40 40.9\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6.5C29.5 6.5 36.5 14 36.5 23C36.5 31.5 29.5 37.5 20 37.5C10.5 37.5 3.5 31.5 3.5 23C3.5 14 10.5 6.5 20 6.5Z\" fill=\"#C9E36A\"/><path d=\"M20 6.5V3\" fill=\"none\"/><path d=\"M20 4C23 0 29 0 31 2C29 6 24 6 20 4Z\" fill=\"#58B592\"/><path d=\"M10 19C11 15 14 12 17 11\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "cam": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"13.5\" fill=\"#FCB515\"/><path d=\"M20 9C22 4 28 3 30 5C28 9 24 10 20 9Z\" fill=\"#58B592\"/><circle cx=\"16\" cy=\"20\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"23\" cy=\"25\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"18\" r=\".9\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M12 20C12 17 14 15 16 14\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "gio": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 17C10 5 30 5 30 17\" fill=\"none\" stroke-width=\"4.2\"/><path d=\"M4 17H36L32 35H8Z\" fill=\"#F3D9A4\"/><path d=\"M5.8 23H34.2M7.2 29H32.8M13 17L14 35M20 17V35M27 17L26 35\" fill=\"none\"/><rect x=\"3\" y=\"14.5\" width=\"34\" height=\"4.5\" rx=\"2\" fill=\"#C99566\"/></g></svg>", "ro_trung": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 17C10 5 30 5 30 17\" fill=\"none\" stroke-width=\"4.2\"/><ellipse cx=\"15.5\" cy=\"12.5\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"24.5\" cy=\"12.5\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"11\" cy=\"15\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"20\" cy=\"14.5\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><ellipse cx=\"29\" cy=\"15\" rx=\"4.6\" ry=\"6\" fill=\"#FFF3DE\"/><path d=\"M4 17H36L32 35H8Z\" fill=\"#F3D9A4\"/><path d=\"M5.8 23H34.2M7.2 29H32.8M13 17L14 35M20 17V35M27 17L26 35\" fill=\"none\"/><rect x=\"3\" y=\"14.5\" width=\"34\" height=\"4.5\" rx=\"2\" fill=\"#C99566\"/></g></svg>", "trung": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5C28 5 33 16 33 23C33 31 27 36 20 36C13 36 7 31 7 23C7 16 12 5 20 5Z\" fill=\"#FFF3DE\"/><path d=\"M13 20C13 15 15 12 17 11\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "hoa": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 24V37\" fill=\"none\"/><path d=\"M20 33C16 28 11 30 11 31C14 34 18 34 20 33Z\" fill=\"#58B592\"/><g fill=\"#361D46\" stroke-width=\"4.8\"><circle cx=\"20\" cy=\"8.5\" r=\"6.5\"/><circle cx=\"28.1\" cy=\"14.4\" r=\"6.5\"/><circle cx=\"25\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"15\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"11.9\" cy=\"14.4\" r=\"6.5\"/></g><g fill=\"#FCB515\" stroke=\"none\"><circle cx=\"20\" cy=\"8.5\" r=\"6.5\"/><circle cx=\"28.1\" cy=\"14.4\" r=\"6.5\"/><circle cx=\"25\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"15\" cy=\"23.9\" r=\"6.5\"/><circle cx=\"11.9\" cy=\"14.4\" r=\"6.5\"/></g><circle cx=\"20\" cy=\"17\" r=\"4.5\" fill=\"#FFF\"/></g></svg>", "lo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"3.5\" width=\"18\" height=\"6.5\" rx=\"2\" fill=\"#FCB515\"/><path d=\"M12 10H28Q34 13 34 20V31Q34 36 29 36H11Q6 36 6 31V20Q6 13 12 10Z\" fill=\"#FFF\"/><path d=\"M7.4 21H32.6V31Q32.6 34.6 29 34.6H11Q7.4 34.6 7.4 31Z\" fill=\"#E2BC74\" stroke=\"none\"/><path d=\"M10.5 17C11.5 15 13 14 15 13.5\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "banh": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 21H31L28 35H12Z\" fill=\"#8CC8F0\"/><path d=\"M15 21L16 35M20 21V35M25 21L24 35\" fill=\"none\"/><path d=\"M7 22C6 16 10 13 13 13C14 8 26 8 27 13C30 13 34 16 33 22Z\" fill=\"#FFF\"/><circle cx=\"20\" cy=\"8\" r=\"3.5\" fill=\"#58B592\"/></g></svg>", "hop_mo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 42\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 18L12 10H36L40 18Z\" fill=\"#C9965E\"/><path d=\"M8 18L2.5 12L9.5 8.5L12 10Z\" fill=\"#E2BC74\"/><path d=\"M40 18L45.5 12L38.5 8.5L36 10Z\" fill=\"#E2BC74\"/><rect x=\"8\" y=\"18\" width=\"32\" height=\"22\" rx=\"2\" fill=\"#F3D9A4\"/><rect x=\"15\" y=\"21.5\" width=\"18\" height=\"15\" rx=\"3\" fill=\"#fff\" stroke-width=\"1.8\"/></g></svg>", "but_chi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 27L26 10L31 15L14 32Z\" fill=\"#FCB515\"/><path d=\"M9 27L14 32L6 35Z\" fill=\"#F3D9A4\"/><path d=\"M6.5 32.5L8.5 34.5L5.5 35.5Z\" fill=\"#361D46\"/><path d=\"M26 10L29 7L34 12L31 15Z\" fill=\"#58B592\"/></g></svg>", "cay": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40.1\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"16.5\" y=\"22\" width=\"7\" height=\"16.5\" rx=\"2\" fill=\"#B07A4E\"/><circle cx=\"20\" cy=\"15\" r=\"13\" fill=\"#58B592\"/><path d=\"M12 13C12 10 14 7.5 17 6.5\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "bi_do": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 11C9 9 4 16 4 23C4 31 10 35 20 35C30 35 36 31 36 23C36 16 31 9 20 11Z\" fill=\"#FCB515\"/><path d=\"M14 12C9.5 17 9.5 30 14 34.5M26 12C30.5 17 30.5 30 26 34.5M20 11V35\" fill=\"none\"/><path d=\"M18.6 11.5C18.6 8 19.6 5 23 3.5L24.4 6C22 7.2 21.4 9 21.4 11.5Z\" fill=\"#58B592\"/></g></svg>", "dua_hau": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"21\" rx=\"16.5\" ry=\"13.5\" fill=\"#58B592\"/><path d=\"M9 13Q14 21 9 29M16 8.5Q21 21 16 33.5M25 8.5Q20 21 25 33.5M32 13Q27 21 32 29\" fill=\"none\" stroke=\"#2F7F5C\" stroke-width=\"2.6\"/><ellipse cx=\"20\" cy=\"21\" rx=\"16.5\" ry=\"13.5\" fill=\"none\"/></g></svg>", "cho_mat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-.9 0 41.8 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><circle cx=\"20\" cy=\"22\" r=\"12.5\"/><ellipse cx=\"8\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(18 8 18)\"/><ellipse cx=\"32\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(-18 32 18)\"/></g><g fill=\"#F6C76B\" stroke=\"none\"><circle cx=\"20\" cy=\"22\" r=\"12.5\"/><ellipse cx=\"8\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(18 8 18)\"/><ellipse cx=\"32\" cy=\"18\" rx=\"4.6\" ry=\"9.5\" transform=\"rotate(-18 32 18)\"/></g><ellipse cx=\"8\" cy=\"18.5\" rx=\"2.6\" ry=\"7\" transform=\"rotate(18 8 18.5)\" fill=\"#C98A2E\" stroke=\"none\"/><ellipse cx=\"32\" cy=\"18.5\" rx=\"2.6\" ry=\"7\" transform=\"rotate(-18 32 18.5)\" fill=\"#C98A2E\" stroke=\"none\"/><ellipse cx=\"20\" cy=\"27.5\" rx=\"6.5\" ry=\"5\" fill=\"#FFF\"/><ellipse cx=\"20\" cy=\"24.6\" rx=\"2.6\" ry=\"1.9\" fill=\"#361D46\"/><path d=\"M17.5 29Q20 31 22.5 29\" fill=\"none\" stroke-width=\"2.2\"/><circle cx=\"15\" cy=\"19.5\" r=\"1.8\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"19.5\" r=\"1.8\" fill=\"#361D46\" stroke=\"none\"/></g></svg>", "meo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"20\" cy=\"23.5\" rx=\"13.5\" ry=\"11.5\"/><path d=\"M8 17L9 4.5L18 12.5Z\"/><path d=\"M32 17L31 4.5L22 12.5Z\"/></g><g fill=\"#E9E1F1\" stroke=\"none\"><ellipse cx=\"20\" cy=\"23.5\" rx=\"13.5\" ry=\"11.5\"/><path d=\"M8 17L9 4.5L18 12.5Z\"/><path d=\"M32 17L31 4.5L22 12.5Z\"/></g><path d=\"M10.3 13.5L11 8L14.8 11.4ZM29.7 13.5L29 8L25.2 11.4Z\" fill=\"#F7B9B0\" stroke=\"none\"/><circle cx=\"15\" cy=\"22\" r=\"1.9\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"25\" cy=\"22\" r=\"1.9\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M18.3 26H21.7L20 28Z\" fill=\"#F7B9B0\" stroke=\"none\"/><path d=\"M20 28Q18.5 30.5 16.5 29.5M20 28Q21.5 30.5 23.5 29.5\" fill=\"none\" stroke-width=\"1.6\"/><path d=\"M4 25L12.5 26.5M4.5 29.5L12.5 28.5M36 25L27.5 26.5M35.5 29.5L27.5 28.5\" fill=\"none\" stroke-width=\"1.4\" opacity=\".7\"/></g></svg>", "tho": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -.6 40 40.7\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"15\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(-10 15 10)\"/><ellipse cx=\"25\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(10 25 10)\"/><circle cx=\"20\" cy=\"21\" r=\"8.5\"/><ellipse cx=\"20\" cy=\"31\" rx=\"11\" ry=\"7.5\"/></g><g fill=\"#F7F2FB\" stroke=\"none\"><ellipse cx=\"15\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(-10 15 10)\"/><ellipse cx=\"25\" cy=\"10\" rx=\"3.6\" ry=\"8.5\" transform=\"rotate(10 25 10)\"/><circle cx=\"20\" cy=\"21\" r=\"8.5\"/><ellipse cx=\"20\" cy=\"31\" rx=\"11\" ry=\"7.5\"/></g><path d=\"M15 4.5Q13 10 14.6 15M25 4.5Q27 10 25.4 15\" fill=\"none\" stroke=\"#F3A7B5\" stroke-width=\"2.6\"/><circle cx=\"16.6\" cy=\"20\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"23.4\" cy=\"20\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M18.6 23.6H21.4L20 25Z\" fill=\"#F38C9C\" stroke=\"none\"/><path d=\"M18 26.2Q19 27.4 20 25.8Q21 27.4 22 26.2\" fill=\"none\" stroke-width=\"1.4\"/><circle cx=\"14\" cy=\"24\" r=\"1.8\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".7\"/><circle cx=\"26\" cy=\"24\" r=\"1.8\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".7\"/><path d=\"M15 38Q17 35 19 38M21 38Q23 35 25 38\" fill=\"none\" stroke-width=\"1.6\"/></g></svg>", "ban_trai": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40.6\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 39Q7 29 20 29Q33 29 33 39Z\" fill=\"#58B592\"/><circle cx=\"20\" cy=\"18\" r=\"11\" fill=\"#FFDCBF\"/><path d=\"M9 18C8 8 15 5 20 5.5C26 5.5 32 9 31 18C28 13 24 11 21 11C17 14 13 15 9 18Z\" fill=\"#4A2A5E\"/><circle cx=\"16\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"24\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M17.5 24.5Q20 26.5 22.5 24.5\" fill=\"none\" stroke-width=\"2.2\"/></g></svg>", "ban_gai": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40.6\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"8\" cy=\"16\" r=\"4.6\" fill=\"#4A2A5E\"/><circle cx=\"32\" cy=\"16\" r=\"4.6\" fill=\"#4A2A5E\"/><path d=\"M7 39Q7 29 20 29Q33 29 33 39Z\" fill=\"#FCB515\"/><circle cx=\"20\" cy=\"18\" r=\"11\" fill=\"#FFDCBF\"/><path d=\"M9 18C8 8 15 5 20 5.5C26 5.5 32 9 31 18C27 15 23 13 20 10C17 13 13 15 9 18Z\" fill=\"#4A2A5E\"/><circle cx=\"16\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"24\" cy=\"19.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M17.5 24.5Q20 26.5 22.5 24.5\" fill=\"none\" stroke-width=\"2.2\"/><path d=\"M24 6.5L30 3.5L30.5 9.5Z\" fill=\"#58B592\"/></g></svg>", "qua_bong_da": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"15.5\" fill=\"#FFF\"/><path d=\"M20 14V4.5M25.7 18.1L35 15.5M23.5 24.8L29 33M16.5 24.8L11 33M14.3 18.1L5 15.5\" fill=\"none\"/><path d=\"M20 14L25.7 18.1L23.5 24.8H16.5L14.3 18.1Z\" fill=\"#361D46\"/></g></svg>", "tao": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12C14 8 6 10 6 20C6 29 13 35 17 34C18.5 33.5 21.5 33.5 23 34C27 35 34 29 34 20C34 10 26 8 20 12Z\" fill=\"#58B592\"/><path d=\"M20 12C20 9 21 6 23 4\" fill=\"none\"/><path d=\"M22 8C25 3 31 3 33 5C30 9 26 10 22 8Z\" fill=\"#58B592\"/><path d=\"M11 18C11 15 13 13 15 13\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "le": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 9C24 9 25 14 25.5 17C30 20 32 25 31 29C30 34 25 36.5 20 36.5C15 36.5 10 34 9 29C8 25 10 20 14.5 17C15 14 16 9 20 9Z\" fill=\"#D5DE5C\"/><path d=\"M20 9Q21 6 23 3.5\" fill=\"none\"/><path d=\"M21.5 6.5C24.5 2.5 29.5 3.5 30.5 5.5C27.5 8.5 24.5 8.5 21.5 6.5Z\" fill=\"#58B592\"/><path d=\"M13 26C13 23 14 21 16 20\" fill=\"none\" stroke=\"#FFF\" stroke-width=\"2.6\" opacity=\".9\"/></g></svg>", "xoai": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 27C5 17 13 7 23 8.5C32 10 35.5 20 31.5 27.5C27.5 35 13.5 36 9 27Z\" fill=\"#FCB515\"/><path d=\"M22 8.5Q22.5 5.5 24.5 3.5\" fill=\"none\"/><path d=\"M23.5 6Q28 1.5 33 4Q29 8.5 23.5 6Z\" fill=\"#58B592\"/><path d=\"M12 22C11.5 17 14 13.5 17 12.5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.6\" opacity=\".9\"/><path d=\"M26 28Q29 25 29.5 21\" fill=\"none\" stroke=\"#E39A0C\" stroke-width=\"1.8\"/></g></svg>", "tam_tram": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 104 104\"><g stroke=\"#361D46\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2\" width=\"100\" height=\"100\" rx=\"1.5\" fill=\"#6FD3FF\"/><path d=\"M2 12H102M12 2V102M2 22H102M22 2V102M2 32H102M32 2V102M2 42H102M42 2V102M2 52H102M52 2V102M2 62H102M62 2V102M2 72H102M72 2V102M2 82H102M82 2V102M2 92H102M92 2V102\" fill=\"none\" stroke-width=\"1\"/></g></svg>", "thanh_chuc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 14 104\"><g stroke=\"#361D46\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2\" width=\"10\" height=\"100\" rx=\"1.5\" fill=\"#58B592\"/><path d=\"M2 12H12M2 22H12M2 32H12M2 42H12M2 52H12M2 62H12M2 72H12M2 82H12M2 92H12\" fill=\"none\" stroke-width=\"1\"/></g></svg>", "o_don_vi": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 14 14\"><g stroke=\"#361D46\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2\" width=\"10\" height=\"10\" rx=\"1.5\" fill=\"#FCB515\"/></g></svg>", "vuong": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"6\" width=\"28\" height=\"28\" rx=\"1.5\" fill=\"#58B592\" class=\"to\"/></g></svg>", "tim": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 20 18\"><g stroke=\"#361D46\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 15C1 9 4 2.5 10 6.5C16 2.5 19 9 10 15Z\" fill=\"#FF7A59\" class=\"to\"/></g></svg>", "ngoi_sao": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5L24.4 14.6L34.8 15.6L27 22.6L29.2 33L20 27.6L10.8 33L13 22.6L5.2 15.6L15.6 14.6Z\" fill=\"#FCB515\"/></g></svg>", "tui": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 13V9Q14 4 20 4Q26 4 26 9V13\" fill=\"none\"/><path d=\"M7 13H33L35 37H5Z\" fill=\"#FCB515\"/><path d=\"M12 18V14M28 18V14\" fill=\"none\"/></g></svg>", "ech": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"8\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"32\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"20\" cy=\"27\" rx=\"11\" ry=\"10\"/><ellipse cx=\"20\" cy=\"16.5\" rx=\"12.5\" ry=\"8\"/><circle cx=\"12.5\" cy=\"10.5\" r=\"5.2\"/><circle cx=\"27.5\" cy=\"10.5\" r=\"5.2\"/><ellipse cx=\"5.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"34.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"15\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/><ellipse cx=\"25\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/></g><g fill=\"#7FBF5A\" stroke=\"none\"><ellipse cx=\"8\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"32\" cy=\"31\" rx=\"6.5\" ry=\"5.5\"/><ellipse cx=\"20\" cy=\"27\" rx=\"11\" ry=\"10\"/><ellipse cx=\"20\" cy=\"16.5\" rx=\"12.5\" ry=\"8\"/><circle cx=\"12.5\" cy=\"10.5\" r=\"5.2\"/><circle cx=\"27.5\" cy=\"10.5\" r=\"5.2\"/><ellipse cx=\"5.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"34.5\" cy=\"37\" rx=\"4.5\" ry=\"1.9\"/><ellipse cx=\"15\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/><ellipse cx=\"25\" cy=\"37\" rx=\"3.6\" ry=\"1.9\"/></g><ellipse cx=\"20\" cy=\"29.5\" rx=\"6.5\" ry=\"6\" fill=\"#D9F0C8\" stroke=\"none\"/><path d=\"M13 33Q15 30 17 33M23 33Q25 30 27 33\" fill=\"none\" stroke-width=\"1.8\"/><path d=\"M3.5 31Q7 27 11 30M36.5 31Q33 27 29 30\" fill=\"none\" stroke-width=\"1.8\"/><circle cx=\"12.5\" cy=\"10\" r=\"3.2\" fill=\"#fff\"/><circle cx=\"27.5\" cy=\"10\" r=\"3.2\" fill=\"#fff\"/><circle cx=\"13\" cy=\"10.5\" r=\"1.6\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"27\" cy=\"10.5\" r=\"1.6\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M14 18.5Q20 22.5 26 18.5\" fill=\"none\" stroke-width=\"2\"/><circle cx=\"10\" cy=\"19\" r=\"1.6\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".8\"/><circle cx=\"30\" cy=\"19\" r=\"1.6\" fill=\"#F7A9A0\" stroke=\"none\" opacity=\".8\"/><circle cx=\"8\" cy=\"30\" r=\"1.2\" fill=\"#4E8A35\" stroke=\"none\"/><circle cx=\"32\" cy=\"30.5\" r=\"1.2\" fill=\"#4E8A35\" stroke=\"none\"/></g></svg>", "hop_dong": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 42\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"17\" width=\"32\" height=\"23\" rx=\"2\" fill=\"#F3D9A4\"/><rect x=\"5\" y=\"10\" width=\"38\" height=\"9\" rx=\"2\" fill=\"#E2BC74\"/><path d=\"M24 10V40\" fill=\"none\" stroke=\"#FF7A59\" stroke-width=\"3.4\"/><path d=\"M24 10C19 3 13 5 16 9.5Q19 10.5 24 10C29 3 35 5 32 9.5Q29 10.5 24 10Z\" fill=\"#FF7A59\" stroke-width=\"2\"/></g></svg>", "xe_dap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-.1 0 40.2 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g><circle cx=\"9\" cy=\"27\" r=\"7.5\" fill=\"none\" stroke=\"#3A1B49\" stroke-width=\"3\"/><circle cx=\"31\" cy=\"27\" r=\"7.5\" fill=\"none\" stroke=\"#3A1B49\" stroke-width=\"3\"/><path d=\"M9 27L16 15H28L31 27M16 15L21 27L28 15M21 27H9M14 11H19M28 15L26 9H31\" fill=\"none\" stroke=\"#3A1B49\" stroke-width=\"3.4\"/></g></g></svg>", "xe_ba_banh": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 44 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"8\" cy=\"31\" r=\"5.2\" fill=\"#fff\" stroke-width=\"2.6\"/><path d=\"M11 31L20 22H28L33 29M20 22L18.5 15M15 15H22M28 22L29.5 12.5H34\" fill=\"none\" stroke-width=\"4.6\"/><path d=\"M11 31L20 22H28L33 29M20 22L18.5 15M28 22L29.5 12.5H34\" fill=\"none\" stroke=\"#FF7A59\" stroke-width=\"2\"/><path d=\"M15 15H22\" fill=\"none\" stroke=\"#3B82C4\" stroke-width=\"2\"/><circle cx=\"15\" cy=\"33\" r=\"5.2\" fill=\"#fff\" stroke-width=\"2.6\"/><circle cx=\"15\" cy=\"33\" r=\"1.4\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"33\" cy=\"29\" r=\"8.5\" fill=\"#fff\" stroke-width=\"2.6\"/><circle cx=\"33\" cy=\"29\" r=\"1.8\" fill=\"#361D46\" stroke=\"none\"/></g></svg>", "bac_nong_dan": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 42\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 41Q7 31 20 31Q33 31 33 41Z\" fill=\"#8B5A2B\"/><path d=\"M17 31.5L20 35L23 31.5\" fill=\"none\" stroke-width=\"2\"/><circle cx=\"20\" cy=\"21.5\" r=\"10\" fill=\"#FFDCBF\"/><circle cx=\"16.5\" cy=\"22.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"23.5\" cy=\"22.5\" r=\"1.5\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M17.5 26.5Q20 28.5 22.5 26.5\" fill=\"none\" stroke-width=\"2\"/><path d=\"M2.5 15.5L20 3L37.5 15.5Q20 19.5 2.5 15.5Z\" fill=\"#F3D9A4\"/><path d=\"M10.5 13.5L20 7M29.5 13.5L20 7\" fill=\"none\" stroke=\"#C99566\" stroke-width=\"1.4\"/></g></svg>", "ga": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 31V37.5M22 31V37.5M13 37.5H18.5M19.5 37.5H25\" fill=\"none\" stroke=\"#E08A1E\" stroke-width=\"2.6\"/><path d=\"M9 23C4 19 3.5 12 5.5 9.5C8.5 12 11 14.5 14 17Z\" fill=\"#E2BC74\"/><path d=\"M7 22C7 15.5 13 13.5 19 16C19 10 22.5 6 27 6C31 6 33 9 33 13C33 16 31.5 18 30.5 20.5C31.5 28 26 32.5 19 32.5C11.5 32.5 7 28.5 7 22Z\" fill=\"#FFF3DE\"/><path d=\"M12.5 21.5Q18 28 25 22.5\" fill=\"none\"/><path d=\"M23.5 7.5Q23 3 26.5 4.5Q28.5 1.5 31 5Q34.5 4.5 33 8.5Z\" fill=\"#F07C6C\" stroke-width=\"2\"/><path d=\"M33 10.5L38.5 13L33 15.5Z\" fill=\"#FCB515\" stroke-width=\"2\"/><path d=\"M32 15.5Q33.5 19.5 31.2 19.6Q29.6 18 31 15.8Z\" fill=\"#F07C6C\" stroke-width=\"1.6\"/><circle cx=\"28.4\" cy=\"10.6\" r=\"1.7\" fill=\"#361D46\" stroke=\"none\"/></g></svg>", "vit": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40.6 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><path d=\"M5 25C5 19 11 17 18 19L21 19C20 15 21 8 27 8C32 8 34 12 33 16C32 19 30 20 29 22C34 24 34 33 22 34L14 34C8 34 5 30 5 25Z\"/></g><g fill=\"#FFF\" stroke=\"none\"><path d=\"M5 25C5 19 11 17 18 19L21 19C20 15 21 8 27 8C32 8 34 12 33 16C32 19 30 20 29 22C34 24 34 33 22 34L14 34C8 34 5 30 5 25Z\"/></g><path d=\"M32 13L39 14.5Q39 17.5 32 17Z\" fill=\"#FCB515\"/><circle cx=\"27.5\" cy=\"13\" r=\"1.7\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M11 25Q17 30 24 25\" fill=\"none\"/></g></svg>", "que_tinh": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -.1 40 40.2\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"16.5\" y=\"1.5\" width=\"7\" height=\"37\" rx=\"3.5\" fill=\"#FCB515\"/></g></svg>", "bo_chuc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 44 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2.2\" y=\"5.2\" width=\"3.6\" height=\"29.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"6.2\" y=\"4.8\" width=\"3.6\" height=\"30.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"10.2\" y=\"4.2\" width=\"3.6\" height=\"31.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"14.2\" y=\"3.8\" width=\"3.6\" height=\"32.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"18.2\" y=\"3.2\" width=\"3.6\" height=\"33.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"22.2\" y=\"3.2\" width=\"3.6\" height=\"33.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"26.2\" y=\"3.8\" width=\"3.6\" height=\"32.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"30.2\" y=\"4.2\" width=\"3.6\" height=\"31.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"34.2\" y=\"4.8\" width=\"3.6\" height=\"30.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"38.2\" y=\"5.2\" width=\"3.6\" height=\"29.5\" rx=\"1.8\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"1\" y=\"16.5\" width=\"42\" height=\"7\" rx=\"2.5\" fill=\"#FF7A59\" stroke-width=\"2\"/></g></svg>", "thung": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 14L11.5 7H35L28.5 14Z\" fill=\"#E2BC74\"/><path d=\"M28.5 14L35 7V31L28.5 37Z\" fill=\"#E2BC74\"/><rect x=\"5\" y=\"14\" width=\"23.5\" height=\"23\" rx=\"2\" fill=\"#F3D9A4\"/><path d=\"M16.8 14V21M15.5 7L22 14\" fill=\"none\" stroke=\"#B5651D\" stroke-width=\"2\"/></g></svg>", "bao_gao": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-62 -124 124 134\"><g stroke=\"#9C7A45\" stroke-width=\"3\" stroke-linejoin=\"round\"><path d=\"M-46-96Q-60-40-52 0Q0 12 52 0Q60-40 46-96Q0-86-46-96Z\" fill=\"#E9D8B4\"/><path d=\"M-46-96Q-36-118-24-104Q-10-122 0-104Q12-122 24-104Q36-118 46-96\" fill=\"#E9D8B4\"/><path d=\"M-42-94Q0-82 42-94\" fill=\"none\" stroke=\"#C25B3D\" stroke-width=\"5\"/><rect x=\"-34\" y=\"-70\" width=\"68\" height=\"44\" rx=\"8\" fill=\"#fff\" stroke=\"#C25B3D\"/><text x=\"0\" y=\"-41\" text-anchor=\"middle\" font-size=\"20\" font-weight=\"800\" fill=\"#C25B3D\" stroke=\"none\">Gạo</text></g></svg>", "lon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#361D46\" stroke-width=\"4.8\"><ellipse cx=\"18.5\" cy=\"23\" rx=\"13\" ry=\"9\"/><rect x=\"8.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><rect x=\"14\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"21\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"26.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><circle cx=\"30\" cy=\"18\" r=\"7.5\"/></g><g fill=\"#F8B8C4\" stroke=\"none\"><ellipse cx=\"18.5\" cy=\"23\" rx=\"13\" ry=\"9\"/><rect x=\"8.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><rect x=\"14\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"21\" y=\"28\" width=\"4.4\" height=\"8.5\" rx=\"2\"/><rect x=\"26.5\" y=\"27\" width=\"4.4\" height=\"9.5\" rx=\"2\"/><circle cx=\"30\" cy=\"18\" r=\"7.5\"/></g><path d=\"M26 12L27.5 5.5L32 10.5Z\" fill=\"#F38C9C\"/><ellipse cx=\"36\" cy=\"19.5\" rx=\"3\" ry=\"3.6\" fill=\"#F38C9C\"/><circle cx=\"35.5\" cy=\"18.4\" r=\".8\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"35.5\" cy=\"20.8\" r=\".8\" fill=\"#361D46\" stroke=\"none\"/><circle cx=\"30\" cy=\"15.8\" r=\"1.6\" fill=\"#361D46\" stroke=\"none\"/><path d=\"M6 20.5Q2.5 20 3 17Q4 14.5 6.5 16.5\" fill=\"none\" stroke-width=\"1.8\"/></g></svg>", "qua_can_1kg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-40 -77.6 80 79.6\"><path d=\"M-37 0L-31-63.6H31L37 0Z\" fill=\"#5B4A7A\" stroke=\"#2E2245\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M-9-63.6Q0-79.6 9-63.6\" fill=\"none\" stroke=\"#2E2245\" stroke-width=\"4\"/><text x=\"0\" y=\"-25.8\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"800\" fill=\"#fff\">1 kg</text></svg>", "binh_nuoc": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M23 9Q23 2 29 2Q34 2 34 9\" fill=\"none\" stroke-width=\"3.2\"/><path d=\"M5 13Q5 9 9 9H31Q35 9 35 13V35Q35 38 32 38H8Q5 38 5 35Z\" fill=\"#FCB515\"/><rect x=\"8\" y=\"4.5\" width=\"8\" height=\"5\" rx=\"1.5\" fill=\"#361D46\"/><rect x=\"7.5\" y=\"17\" width=\"25\" height=\"15\" rx=\"3\" fill=\"#FFF\"/></g></svg>", "hop_sua": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.5 15L13.5 6H26.5L30.5 15V37.5H9.5Z\" fill=\"#FFF\"/><path d=\"M13.5 6L17.5 15H30.5L26.5 6Z\" fill=\"#8CC8F0\"/><path d=\"M9.5 15H30.5\" fill=\"none\"/><rect x=\"13\" y=\"21\" width=\"14\" height=\"11\" rx=\"2\" fill=\"#8CC8F0\"/></g></svg>", "xe_tai": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"8\" width=\"23\" height=\"19\" rx=\"2\" fill=\"#FCB515\"/><path d=\"M25 13H32L37.5 20.5V27H25Z\" fill=\"#58B592\"/><path d=\"M27.5 15.5H31.3L35 20.5H27.5Z\" fill=\"#FFF\"/><circle cx=\"9\" cy=\"29\" r=\"4.6\" fill=\"#361D46\"/><circle cx=\"31\" cy=\"29\" r=\"4.6\" fill=\"#361D46\"/><circle cx=\"9\" cy=\"29\" r=\"1.6\" fill=\"#FFF\" stroke=\"none\"/><circle cx=\"31\" cy=\"29\" r=\"1.6\" fill=\"#FFF\" stroke=\"none\"/></g></svg>", "tien_1000": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-2 -2 136 68\"><rect x=\"1.5\" y=\"2\" width=\"130\" height=\"62\" rx=\"6\" fill=\"#1B0D26\" fill-opacity=\".2\"/><rect x=\"0\" y=\"0\" width=\"130\" height=\"62\" rx=\"6\" fill=\"#E8DEE7\" stroke=\"#6E476E\" stroke-width=\"1.8\"/><rect x=\"4.5\" y=\"4.5\" width=\"121\" height=\"53\" rx=\"3.5\" fill=\"none\" stroke=\"#8A5A86\" stroke-width=\"1.1\" opacity=\".7\"/><path d=\"M48.5 51.5q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0\" fill=\"none\" stroke=\"#8A5A86\" stroke-width=\"1.3\" opacity=\".6\"/><path d=\"M48.5 10.5H120\" stroke=\"#8A5A86\" stroke-width=\"2.4\" opacity=\".3\"/><circle cx=\"27.8\" cy=\"31\" r=\"16.7\" fill=\"#C7B0C5\" stroke=\"#8A5A86\" stroke-width=\"1.3\"/><ellipse cx=\"27.8\" cy=\"23.1\" rx=\"3.3\" ry=\"7\" fill=\"#E8DEE7\" stroke=\"#8A5A86\" stroke-width=\"1\"/><ellipse cx=\"27.8\" cy=\"23.1\" rx=\"3.3\" ry=\"7\" fill=\"#E8DEE7\" stroke=\"#8A5A86\" stroke-width=\"1\" transform=\"rotate(60 27.8 31)\"/><ellipse cx=\"27.8\" cy=\"23.1\" rx=\"3.3\" ry=\"7\" fill=\"#E8DEE7\" stroke=\"#8A5A86\" stroke-width=\"1\" transform=\"rotate(120 27.8 31)\"/><ellipse cx=\"27.8\" cy=\"23.1\" rx=\"3.3\" ry=\"7\" fill=\"#E8DEE7\" stroke=\"#8A5A86\" stroke-width=\"1\" transform=\"rotate(180 27.8 31)\"/><ellipse cx=\"27.8\" cy=\"23.1\" rx=\"3.3\" ry=\"7\" fill=\"#E8DEE7\" stroke=\"#8A5A86\" stroke-width=\"1\" transform=\"rotate(240 27.8 31)\"/><ellipse cx=\"27.8\" cy=\"23.1\" rx=\"3.3\" ry=\"7\" fill=\"#E8DEE7\" stroke=\"#8A5A86\" stroke-width=\"1\" transform=\"rotate(300 27.8 31)\"/><circle cx=\"27.8\" cy=\"31\" r=\"3.3\" fill=\"#8A5A86\"/><text x=\"121\" y=\"32.2\" text-anchor=\"end\" fill=\"#533456\" font-size=\"21.1\" font-weight=\"900\">1 000</text><text x=\"121\" y=\"47.9\" text-anchor=\"end\" fill=\"#533456\" font-size=\"8.5\" font-weight=\"800\" letter-spacing=\"1.6\">ĐỒNG</text><text x=\"7\" y=\"56.5\" fill=\"#533456\" font-size=\"8\" font-weight=\"800\">1 000</text></svg>", "tien_2000": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-2 -2 140 69\"><rect x=\"1.5\" y=\"2\" width=\"134\" height=\"63\" rx=\"6\" fill=\"#1B0D26\" fill-opacity=\".2\"/><rect x=\"0\" y=\"0\" width=\"134\" height=\"63\" rx=\"6\" fill=\"#E7E4E2\" stroke=\"#6B5F5B\" stroke-width=\"1.8\"/><rect x=\"4.5\" y=\"4.5\" width=\"125\" height=\"54\" rx=\"3.5\" fill=\"none\" stroke=\"#857A6C\" stroke-width=\"1.1\" opacity=\".7\"/><path d=\"M49.2 52.5q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0\" fill=\"none\" stroke=\"#857A6C\" stroke-width=\"1.3\" opacity=\".6\"/><path d=\"M49.2 10.5H124\" stroke=\"#857A6C\" stroke-width=\"2.4\" opacity=\".3\"/><circle cx=\"28.2\" cy=\"31.5\" r=\"17\" fill=\"#C4BFB8\" stroke=\"#857A6C\" stroke-width=\"1.3\"/><ellipse cx=\"28.2\" cy=\"23.5\" rx=\"3.4\" ry=\"7.1\" fill=\"#E7E4E2\" stroke=\"#857A6C\" stroke-width=\"1\"/><ellipse cx=\"28.2\" cy=\"23.5\" rx=\"3.4\" ry=\"7.1\" fill=\"#E7E4E2\" stroke=\"#857A6C\" stroke-width=\"1\" transform=\"rotate(60 28.2 31.5)\"/><ellipse cx=\"28.2\" cy=\"23.5\" rx=\"3.4\" ry=\"7.1\" fill=\"#E7E4E2\" stroke=\"#857A6C\" stroke-width=\"1\" transform=\"rotate(120 28.2 31.5)\"/><ellipse cx=\"28.2\" cy=\"23.5\" rx=\"3.4\" ry=\"7.1\" fill=\"#E7E4E2\" stroke=\"#857A6C\" stroke-width=\"1\" transform=\"rotate(180 28.2 31.5)\"/><ellipse cx=\"28.2\" cy=\"23.5\" rx=\"3.4\" ry=\"7.1\" fill=\"#E7E4E2\" stroke=\"#857A6C\" stroke-width=\"1\" transform=\"rotate(240 28.2 31.5)\"/><ellipse cx=\"28.2\" cy=\"23.5\" rx=\"3.4\" ry=\"7.1\" fill=\"#E7E4E2\" stroke=\"#857A6C\" stroke-width=\"1\" transform=\"rotate(300 28.2 31.5)\"/><circle cx=\"28.2\" cy=\"31.5\" r=\"3.4\" fill=\"#857A6C\"/><text x=\"125\" y=\"32.8\" text-anchor=\"end\" fill=\"#504449\" font-size=\"21.4\" font-weight=\"900\">2 000</text><text x=\"125\" y=\"48.6\" text-anchor=\"end\" fill=\"#504449\" font-size=\"8.5\" font-weight=\"800\" letter-spacing=\"1.6\">ĐỒNG</text><text x=\"7\" y=\"57.5\" fill=\"#504449\" font-size=\"8\" font-weight=\"800\">2 000</text></svg>", "tien_5000": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-2 -2 142 70\"><rect x=\"1.5\" y=\"2\" width=\"136\" height=\"64\" rx=\"6\" fill=\"#1B0D26\" fill-opacity=\".2\"/><rect x=\"0\" y=\"0\" width=\"136\" height=\"64\" rx=\"6\" fill=\"#DADEEE\" stroke=\"#3B4588\" stroke-width=\"1.8\"/><rect x=\"4.5\" y=\"4.5\" width=\"127\" height=\"55\" rx=\"3.5\" fill=\"none\" stroke=\"#4558A8\" stroke-width=\"1.1\" opacity=\".7\"/><path d=\"M49.9 53.5q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0\" fill=\"none\" stroke=\"#4558A8\" stroke-width=\"1.3\" opacity=\".6\"/><path d=\"M49.9 10.5H126\" stroke=\"#4558A8\" stroke-width=\"2.4\" opacity=\".3\"/><circle cx=\"28.6\" cy=\"32\" r=\"17.3\" fill=\"#A6AFD5\" stroke=\"#4558A8\" stroke-width=\"1.3\"/><ellipse cx=\"28.6\" cy=\"23.9\" rx=\"3.5\" ry=\"7.3\" fill=\"#DADEEE\" stroke=\"#4558A8\" stroke-width=\"1\"/><ellipse cx=\"28.6\" cy=\"23.9\" rx=\"3.5\" ry=\"7.3\" fill=\"#DADEEE\" stroke=\"#4558A8\" stroke-width=\"1\" transform=\"rotate(60 28.6 32)\"/><ellipse cx=\"28.6\" cy=\"23.9\" rx=\"3.5\" ry=\"7.3\" fill=\"#DADEEE\" stroke=\"#4558A8\" stroke-width=\"1\" transform=\"rotate(120 28.6 32)\"/><ellipse cx=\"28.6\" cy=\"23.9\" rx=\"3.5\" ry=\"7.3\" fill=\"#DADEEE\" stroke=\"#4558A8\" stroke-width=\"1\" transform=\"rotate(180 28.6 32)\"/><ellipse cx=\"28.6\" cy=\"23.9\" rx=\"3.5\" ry=\"7.3\" fill=\"#DADEEE\" stroke=\"#4558A8\" stroke-width=\"1\" transform=\"rotate(240 28.6 32)\"/><ellipse cx=\"28.6\" cy=\"23.9\" rx=\"3.5\" ry=\"7.3\" fill=\"#DADEEE\" stroke=\"#4558A8\" stroke-width=\"1\" transform=\"rotate(300 28.6 32)\"/><circle cx=\"28.6\" cy=\"32\" r=\"3.5\" fill=\"#4558A8\"/><text x=\"127\" y=\"33.3\" text-anchor=\"end\" fill=\"#303367\" font-size=\"21.8\" font-weight=\"900\">5 000</text><text x=\"127\" y=\"49.3\" text-anchor=\"end\" fill=\"#303367\" font-size=\"8.5\" font-weight=\"800\" letter-spacing=\"1.6\">ĐỒNG</text><text x=\"7\" y=\"58.5\" fill=\"#303367\" font-size=\"8\" font-weight=\"800\">5 000</text></svg>", "tien_10000": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-2 -2 138 66\"><rect x=\"1.5\" y=\"2\" width=\"132\" height=\"60\" rx=\"6\" fill=\"#1B0D26\" fill-opacity=\".2\"/><rect x=\"0\" y=\"0\" width=\"132\" height=\"60\" rx=\"6\" fill=\"#F2EAD5\" stroke=\"#97732D\" stroke-width=\"1.8\"/><rect x=\"4.5\" y=\"4.5\" width=\"123\" height=\"51\" rx=\"3.5\" fill=\"none\" stroke=\"#C0952F\" stroke-width=\"1.1\" opacity=\".7\"/><path d=\"M47.2 49.5q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0q2-3 4 0t4 0\" fill=\"none\" stroke=\"#C0952F\" stroke-width=\"1.3\" opacity=\".6\"/><path d=\"M47.2 10.5H122\" stroke=\"#C0952F\" stroke-width=\"2.4\" opacity=\".3\"/><circle cx=\"27\" cy=\"30\" r=\"16.2\" fill=\"#E1CC9B\" stroke=\"#C0952F\" stroke-width=\"1.3\"/><ellipse cx=\"27\" cy=\"22.4\" rx=\"3.2\" ry=\"6.8\" fill=\"#F2EAD5\" stroke=\"#C0952F\" stroke-width=\"1\"/><ellipse cx=\"27\" cy=\"22.4\" rx=\"3.2\" ry=\"6.8\" fill=\"#F2EAD5\" stroke=\"#C0952F\" stroke-width=\"1\" transform=\"rotate(60 27 30)\"/><ellipse cx=\"27\" cy=\"22.4\" rx=\"3.2\" ry=\"6.8\" fill=\"#F2EAD5\" stroke=\"#C0952F\" stroke-width=\"1\" transform=\"rotate(120 27 30)\"/><ellipse cx=\"27\" cy=\"22.4\" rx=\"3.2\" ry=\"6.8\" fill=\"#F2EAD5\" stroke=\"#C0952F\" stroke-width=\"1\" transform=\"rotate(180 27 30)\"/><ellipse cx=\"27\" cy=\"22.4\" rx=\"3.2\" ry=\"6.8\" fill=\"#F2EAD5\" stroke=\"#C0952F\" stroke-width=\"1\" transform=\"rotate(240 27 30)\"/><ellipse cx=\"27\" cy=\"22.4\" rx=\"3.2\" ry=\"6.8\" fill=\"#F2EAD5\" stroke=\"#C0952F\" stroke-width=\"1\" transform=\"rotate(300 27 30)\"/><circle cx=\"27\" cy=\"30\" r=\"3.2\" fill=\"#C0952F\"/><text x=\"123\" y=\"31.2\" text-anchor=\"end\" fill=\"#6E512B\" font-size=\"18.6\" font-weight=\"900\">10 000</text><text x=\"123\" y=\"45.4\" text-anchor=\"end\" fill=\"#6E512B\" font-size=\"8.5\" font-weight=\"800\" letter-spacing=\"1.6\">ĐỒNG</text><text x=\"7\" y=\"54.5\" fill=\"#6E512B\" font-size=\"8\" font-weight=\"800\">10 000</text></svg>", "to_lich": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"8\" width=\"28\" height=\"28\" rx=\"4\" fill=\"#FFF\"/><path d=\"M6 12Q6 8 10 8H30Q34 8 34 12V17H6Z\" fill=\"#58B592\"/><path d=\"M13 5V11M27 5V11\" fill=\"none\"/><path d=\"M11 23H29M11 29H29M17 20V33M23 20V33\" fill=\"none\" stroke-width=\"1.6\" opacity=\".6\"/></g></svg>", "thuyen": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 22L21 5L29 22Z\" fill=\"#FFF\"/><path d=\"M3 22H37L30 33H10Z\" fill=\"#FCB515\"/><path d=\"M21 5V22\" fill=\"none\"/></g></svg>", "sach": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"27\" width=\"30\" height=\"8.5\" rx=\"2\" fill=\"#8CC8F0\"/><rect x=\"29\" y=\"29\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#FFF\" stroke=\"none\"/><rect x=\"8\" y=\"18\" width=\"26\" height=\"8.5\" rx=\"2\" fill=\"#58B592\"/><rect x=\"28\" y=\"20\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#FFF\" stroke=\"none\"/><rect x=\"6\" y=\"9\" width=\"26\" height=\"8.5\" rx=\"2\" fill=\"#FCB515\"/><rect x=\"26\" y=\"11\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#FFF\" stroke=\"none\"/><path d=\"M11 27V35.5M13 18V26.5M11 9V17.5\" fill=\"none\"/></g></svg>", "khung_10": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 112 52\"><g stroke=\"#361D46\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"6\" width=\"100\" height=\"40\" rx=\"4\" fill=\"#fff\"/><path d=\"M26 6V46M46 6V46M66 6V46M86 6V46M6 26H106\" fill=\"none\" stroke-width=\"2\"/></g></svg>", "hop_tram": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 20L11.5 13H43L36.5 20Z\" fill=\"#C9965E\"/><rect x=\"9\" y=\"5\" width=\"4.4\" height=\"18\" rx=\"2\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"14.2\" y=\"7\" width=\"4.4\" height=\"18\" rx=\"2\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"19.4\" y=\"5\" width=\"4.4\" height=\"18\" rx=\"2\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"24.6\" y=\"7\" width=\"4.4\" height=\"18\" rx=\"2\" fill=\"#FCB515\" stroke-width=\"1.3\"/><rect x=\"29.8\" y=\"5\" width=\"4.4\" height=\"18\" rx=\"2\" fill=\"#FCB515\" stroke-width=\"1.3\"/><path d=\"M7 12H35\" fill=\"none\" stroke=\"#FF7A59\" stroke-width=\"3\"/><path d=\"M36.5 20L43 13V38L36.5 44Z\" fill=\"#E2BC74\"/><rect x=\"5\" y=\"20\" width=\"31.5\" height=\"24\" rx=\"2\" fill=\"#F3D9A4\"/><rect x=\"10\" y=\"25.5\" width=\"21.5\" height=\"13\" rx=\"3\" fill=\"#fff\" stroke-width=\"1.8\"/><text x=\"20.8\" y=\"36\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#361D46\" stroke=\"none\">100</text></g></svg>", "hop_vuong": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 42\"><g stroke=\"#361D46\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 18L12 10H36L40 18Z\" fill=\"#C9965E\"/><path d=\"M8 18L2.5 12L9.5 8.5L12 10Z\" fill=\"#E2BC74\"/><path d=\"M40 18L45.5 12L38.5 8.5L36 10Z\" fill=\"#E2BC74\"/><rect x=\"8\" y=\"18\" width=\"32\" height=\"22\" rx=\"2\" fill=\"#F3D9A4\"/><rect x=\"15\" y=\"21.5\" width=\"18\" height=\"15\" rx=\"3\" fill=\"#fff\" stroke-width=\"1.8\"/><rect x=\"19.5\" y=\"24.5\" width=\"9\" height=\"9\" rx=\"1\" fill=\"#58B592\" stroke-width=\"2\"/></g></svg>"}/*ICO-HET*/;
  var S = 'stroke="#361D46" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  /* hình tự vẽ cùng kiểu asset-kit (40×40, viền mực 2,4) – thứ kit chưa có */
  var VE = {
    giay_vun: '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M5 30L9 14H31L35 30Z" fill="#FFF"/><path d="M8 26L11 17H29L32 26Z" fill="#F3EEF6" stroke-width="1.6"/><path d="M5 30H35V34Q35 36 33 36H7Q5 36 5 34Z" fill="#E6E2EE"/><path d="M20 14V36M5 32H35" fill="none" stroke="#C25B3D" stroke-width="2.6"/><path d="M12 10Q9 6 13 4Q17 3 17 7Q21 5 22 9Q19 12 16 10Q14 13 12 10Z" fill="#FFF"/><path d="M24 11Q23 6 28 6Q32 7 30 11Z" fill="#8CC8F0"/></g></svg>',
    vet_muc: '<svg viewBox="0 0 40 40"><path d="M20 4Q27 3 29 9Q36 8 36 16Q40 22 34 27Q35 35 27 34Q22 39 16 35Q8 37 7 30Q1 26 5 19Q2 11 10 9Q13 3 20 4Z" fill="#2B3A8C"/><circle cx="36" cy="33" r="2.2" fill="#2B3A8C"/><circle cx="5" cy="35" r="1.6" fill="#2B3A8C"/></svg>',
    boi: '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M3 27Q8 23 13 27T23 27T33 27T40 27" fill="none" stroke="#3B82C4" stroke-width="2.8"/><path d="M3 33Q8 29 13 33T23 33T33 33T40 33" fill="none" stroke="#3B82C4" stroke-width="2.8"/><circle cx="14" cy="19" r="5.5" fill="#F6C99B"/><path d="M8.5 18Q9 12 14 12.5Q19 12.5 19.5 17Z" fill="#FCB515"/><path d="M19 21Q25 13 34 17" fill="none" stroke-width="3.4"/></g></svg>',
    cau_long: '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M14 22L8 6H32L26 22Z" fill="#FFF"/><path d="M14 6L17 22M20 6V22M26 6L23 22" fill="none" stroke-width="1.6"/><path d="M13 22H27V26Q27 34 20 34Q13 34 13 26Z" fill="#E2504C"/></g></svg>',
    ban: '<svg viewBox="0 0 40 40"><g ' + S + '><circle cx="20" cy="14" r="8" fill="#F6C99B"/><path d="M12 13Q12 5 20 5Q28 5 28 13Q25 9 20 9.5Q15 9 12 13Z" fill="#5a3a22"/><circle cx="17" cy="14.5" r="1.1" fill="#361D46" stroke="none"/><circle cx="23" cy="14.5" r="1.1" fill="#361D46" stroke="none"/><path d="M17.5 18Q20 20 22.5 18" fill="none" stroke-width="1.6"/><path d="M8 37Q8 24 20 24Q32 24 32 37Z" fill="#58B592"/></g></svg>'
  };
  VE.nha_nho = '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M6 20L20 7L34 20" fill="#E5484D"/><path d="M10 18V35H30V18" fill="#FFF3DE"/><path d="M17 35V26H23V35" fill="#B07A4E"/><circle cx="25" cy="22" r="0" /></g></svg>';   // #156 nhà sóc
  VE.keo = '<svg viewBox="0 0 40 40"><g ' + S + '><path d="M12 20L3 12V28Z" fill="#FF7A59"/><path d="M28 20L37 12V28Z" fill="#FF7A59"/><ellipse cx="20" cy="20" rx="10" ry="8" fill="#FCB515"/><path d="M15 17Q17 14.5 20.5 14.5" fill="none" stroke="#FFF" stroke-width="2.4" opacity=".9"/></g></svg>';
  VE.banh_quy = '<svg viewBox="0 0 40 40"><g ' + S + '><circle cx="20" cy="20" r="15" fill="#E2BC74"/><g fill="#6B4226" stroke="none"><circle cx="14" cy="15" r="2.2"/><circle cx="24.5" cy="13" r="2"/><circle cx="26" cy="24.5" r="2.2"/><circle cx="15" cy="26" r="2"/><circle cx="20.5" cy="20" r="1.7"/></g></g></svg>';
  VE.dia = '<svg viewBox="0 0 40 40"><g ' + S + '><ellipse cx="20" cy="25" rx="18" ry="9" fill="#FFF"/><ellipse cx="20" cy="24" rx="11" ry="5" fill="#E3F1FB" stroke-width="1.6"/></g></svg>';
  VE.vo = '<svg viewBox="0 0 40 40"><g ' + S + '><rect x="9" y="5" width="23" height="30" rx="2.5" fill="#8CC8F0"/><path d="M13.5 5V35" fill="none"/><rect x="17" y="11" width="11" height="6" rx="1.2" fill="#FFF" stroke-width="1.8"/></g></svg>';   // #161 L2-DANG-01: kẹo, bánh quy, đĩa, quyển vở (cùng kiểu kit)
  VE.canh_chay = '<svg viewBox="0 0 160 84"><g stroke="#361D46" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="54" width="154" height="26" rx="13" fill="#F2A27E"/><path d="M10 67H150" fill="none" stroke="#FFF" stroke-width="2" stroke-dasharray="7 6"/><path d="M134 14V56" fill="none"/><path d="M134 14H154L148 21L154 28H134" fill="#E5484D"/><g class="l2-canh-ban"><path d="M22 34H8M24 41H12M22 48H10" fill="none" stroke="#B9AFC8" stroke-width="2"/><path d="M56 40L48 52L38 50M56 40L64 52L74 58" fill="none" stroke-width="4"/><path d="M48 22L56 40" fill="none" stroke="#3B82C4" stroke-width="9"/><path d="M51 27L40 34L35 29M52 28L62 32L68 24" fill="none" stroke-width="3.4"/><circle cx="46" cy="14" r="8" fill="#FFD9B3"/><path d="M38 12Q46 2 54 11" fill="#5B3A29"/></g><g transform="translate(96 8)"><circle cx="12" cy="16" r="11" fill="#FFF"/><path d="M12 16V9M12 16L17 19" fill="none"/><path d="M9 3H15M12 3V5" fill="none"/></g></g></svg>';   /* #195 (Minh duyệt 27/12 K34-L4 "vẽ thêm cảnh bạn chạy cho vui mắt"): đường chạy, bạn đang chạy (nhún nhẹ), cờ đích, đồng hồ bấm giờ (không ghi số) */
  VE.bi_do = biSvg("#E5484D"); VE.bi_xanh = biSvg("#3B82C4"); VE.bi_vang = biSvg("#FCB515");   // #151: bi màu cho hộp bi
  function hinh(id) { return VE[id] || ICO[id] || ""; }
  function ico(id, cls) { return UI.svg(hinh(id), "l2-ico" + (cls ? " " + cls : "")); }
  /* hình ghép: cây có quả, hộp bút chì, lọ có hoa, sọt bưởi… (vẫn là hình kit, chỉ đặt chồng lên nhau) */
  function ghep(id, n) {
    var box = el("span.l2-ghep.l2-" + id);
    function add(h, x, y, w, rot) { var s = ico(h); s.style.left = x + "%"; s.style.top = y + "%"; s.style.width = w + "%"; if (rot) s.style.transform = "rotate(" + rot + "deg)"; box.appendChild(s); }
    if (id === "cay_cam" || id === "cay_buoi") { add("cay", 0, 0, 100); var f = id === "cay_cam" ? "cam" : "buoi"; add(f, 18, 14, 24); add(f, 52, 8, 24); add(f, 38, 36, 24); }
    else if (id === "hop_but" && n > 0) {   /* #174 (Minh 24/12 K24): hộp có ĐÚNG n bút đứng thẳng, cách đều – đếm được */
      for (var k = 0; k < n; k++) add("but_chi", n > 1 ? 10 + k * (48 / (n - 1)) : 33, 16, 34, -45 + (k - (n - 1) / 2) * 4);   // hình bút gốc nằm chéo 45° → xoay −45° cho đứng thẳng, ngòi cắm trong hộp
      add("hop_mo", 10, 34, 80);
    }
    else if (id === "hop_but" && n === -1) add("hop_mo", 10, 34, 80);   /* #195 (Minh duyệt 27/12 K24-L2-a "chỉ vẽ bút cho hộp đầu tiên"): hộp không vẽ bút */
    else if (id === "hop_but") { add("but_chi", 14, 0, 40, -60); add("but_chi", 30, -4, 40, -90); add("but_chi", 46, 0, 40, -120); add("hop_mo", 10, 34, 80); }
    else if (id === "lo_hoa") { add("hoa", 8, -4, 50, -18); add("hoa", 40, -4, 50, 16); add("lo", 20, 40, 60); }
    else if (id === "sot_buoi") { add("buoi", 16, 4, 34); add("buoi", 48, 6, 34); add("gio", 8, 30, 84); }
    else if (id === "hop_banh") { add("banh", 20, 4, 30); add("banh", 48, 6, 30); add("hop_mo", 10, 34, 80); }
    else return ico(id);
    return box;
  }
  function veHinh(id, n) { return /^(cay_cam|cay_buoi|hop_but|lo_hoa|sot_buoi|hop_banh)$/.test(id) ? ghep(id, n) : /^canh_/.test(id) ? ico(id, "l2-canh") : ico(id); }

  var CSS = [
    ".play-doc .l2-card{background:#fff;color:#361D46;border-radius:20px;box-shadow:0 2px 6px rgba(54,29,70,.10),0 1px 2px rgba(54,29,70,.08);font-family:Nunito,'Baloo 2',system-ui,sans-serif;font-weight:800}",
    ".play-doc .l2-ico{display:inline-flex;width:1.6em;height:1.6em;flex:none}",
    ".play-doc .l2-ico svg{width:100%;height:100%}",
    ".play-doc .l2-ghep{position:relative;display:inline-block;width:2.2em;height:2.2em;flex:none}",
    ".play-doc .l2-ghep>.l2-ico{position:absolute;height:auto;aspect-ratio:1}",
    ".play-doc .l2-ghep>.l2-ico svg{position:absolute;inset:0}",   // #169: Safari kéo giãn hình ghép (hộp bút lòi khỏi khung)
    /* tranh toán lời văn */
    ".l2-tranh{display:flex;align-items:flex-end;justify-content:center;gap:1.4em;padding:.55em 1.1em .45em;width:max-content;max-width:none}",
    ".l2-nhom{display:flex;flex-direction:column;align-items:center;gap:.2em}",
    ".l2-nhom .l2-dong{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:.1em;max-width:9.5em}",
    ".l2-nhom .l2-ico,.l2-nhom .l2-ghep{width:2.1em;height:2.1em}",
    ".l2-lich{padding:.6em .7em}.l2-lich-luoi{display:grid;grid-template-columns:repeat(7,2.5em);gap:.22em}.l2-lich-th{height:1.6em;border-radius:.4em;background:#58B592;color:#fff;border:2px solid #361D46;display:flex;align-items:center;justify-content:center;font-size:.72em;font-weight:900;width:auto}.l2-lich-th.cn{background:#E5484D}",
    ".l2-lich-o{height:2.05em;border-radius:.35em;border:2px dashed #B9AFC8;background:#fff;color:#361D46;font:900 1em Nunito,sans-serif;padding:0;cursor:pointer;touch-action:manipulation}.l2-lich-o.co{border:2px solid #DCD8F0}.l2-lich-o.moi{background:#FFF8E1;border-color:#FCB515}.l2-lich-o.ngoai{border:0;background:none;cursor:default}.l2-lich-o.rung{animation:l2rung .3s}",
    ".l2-nhom .l2-ico.l2-canh{width:7.6em;height:4em}.l2-canh .l2-canh-ban{animation:l2chay .5s ease-in-out infinite alternate}@keyframes l2chay{to{transform:translateY(-2.5px)}}@media (prefers-reduced-motion: reduce){.l2-canh .l2-canh-ban{animation:none}}",   /* #195 K34 cảnh chạy */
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
    ".l2-hang.l2-ve .l2-o{background:#fff;min-height:2.1em}",
    ".l2-hang.l2-ve.l2-trong .l2-o::after{content:'';flex:1;align-self:stretch;min-width:1.6em;background:radial-gradient(circle,#A99CCB 0 .13em,transparent .15em) left center/1.57em 1.57em repeat-x}",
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
    ".l2-gach .doc-cell{min-width:0!important;width:100%;height:100%;border-radius:.45em;border:0;background:transparent;font-size:1em;color:#361D46;font-family:Nunito,'Baloo 2',sans-serif;font-weight:800}",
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
    /* #174 rà lỗi lặp K33 "nét / chữ tràn ra ngoài": thẻ số tròn mà số có 3 chữ số trở lên (K15, K22 L3) → chữ lòi khỏi vòng tròn. Nay thẻ dài ra (viên thuốc) cho vừa số */
    ".l2-chip.so{min-width:56px;width:auto;border-radius:999px;padding:0 .42em;box-sizing:border-box;white-space:nowrap}",
    ".l2-chip.dau{background:#FCB515;border-radius:16px;width:60px;height:56px;padding:0 0 .14em;line-height:1;font-size:1.5em}"   /* #161 (Minh): dấu > < = nằm giữa thẻ */,
    ".l2-chip.used{opacity:.22;box-shadow:none;cursor:default}",
    ".l2-chip.lift{opacity:.35}",
    ".l2-chip:active{transform:translateY(3px);box-shadow:0 1px 0 0 #361D46}",
    ".l2-ghost{position:fixed;left:0;top:0;z-index:999;pointer-events:none;opacity:.92;transform-origin:center}",
    ".l2-bay,.l2-chip.l2-bay{display:flex;align-items:center;justify-content:center;background:transparent;border:0;box-shadow:none;font-family:Nunito,'Baloo 2',sans-serif;font-weight:900;color:#361D46;opacity:1;text-shadow:0 0 3px #fff,0 0 8px #fff,0 0 14px rgba(255,255,255,.85)}",   // #152: chỉ chữ số bay (không vòng tròn)
    ".l2-khay{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;padding:10px 14px;background:rgba(243,238,246,.96);border-radius:22px;max-width:100%}",
    "@media (max-width:600px){.l2-card.l2-oten-dongs{font-size:.92em;padding-left:.5em;padding-right:.5em}.play-doc .doc-ans .l2-card.l2-oten-dongs{font-size:1.4em;padding-left:.3em;padding-right:.3em}}",   /* #174: đt 390 – dòng biểu thức (K22 L3) không tràn */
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
    ".l2-ls.nhieu{gap:.35em;padding:.5em .6em;flex-wrap:nowrap;max-width:100%;box-sizing:border-box}.l2-ls.nhieu .l2-ls-o .l2-drop{width:min(64px,calc((100vw - 70px) / 6.2));height:min(72px,calc((100vw - 70px) / 5.6));border-radius:14px}",
    ".l2-ls-o .l2-drop.full{border:3px solid #361D46;background:#fff}",
    ".l2-ls-o .l2-drop .l2-chip.so,.l2-ls-o .l2-drop .l2-chip.so:active{width:100%;height:100%;min-width:0;min-height:0;background:transparent;border:0;border-radius:14px;box-shadow:none;transform:none;font-size:1.9em;font-weight:900}",   // #152: ô chỉ có CHỮ SỐ
    ".l2-drop.l2-cho>*{visibility:hidden}",   // #152: chữ số đang bay tới ô
    ".l2-dk{display:flex;flex-direction:column;gap:.25em;padding:.5em 1em;font-size:.9em}",
    ".l2-dk>span::before{content:'• ';color:#9B8FC7}"   /* #180 (RA-HOC-SINH-179 #26): bỏ dấu ✓ xanh trước điều kiện (trông như đã làm đúng) */,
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
      function at(x, y) { return dropGan(K, x, y, ghost && ghost.getBoundingClientRect()); }
      function mv(ev) {
        if (ev.pointerId !== id) return;
        if (!drag && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8 && !(o.khi && !o.khi())) {
          drag = true; var src = o.ghostTu && o.ghostTu() || chip, r = src.getBoundingClientRect(); ox = x0 - r.left; oy = y0 - r.top;
          if (src !== chip) { ox = r.width / 2; oy = r.height / 2; }   /* #209 (Minh 29/12 tối K22 "lúc kéo số ra, animation y như lúc đưa vào – số phải xuất hiện"): kéo thẻ ra khỏi ô → bản sao là THẺ SỐ ở khay (y như lúc kéo vào), tâm thẻ dưới ngón tay */
          ghost = src.cloneNode(true); ghost.classList.remove("used"); ghost.disabled = false; ghost.classList.add("l2-ghost"); ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px"; if (o.ghost203 && QTypes._ghost203) QTypes._ghost203(src, ghost); ghost.removeAttribute("data-drop");   /* #203: bản sao ô (kéo thẻ ra khỏi ô) không được là chỗ thả */
          if (src !== chip) { ghost.style.opacity = "1"; ghost.style.filter = "none"; ghost.style.position = "fixed"; ghost.style.left = "0"; ghost.style.top = "0"; ghost.style.margin = "0"; ghost.style.color = getComputedStyle(src).color; }
          if (o.batDau) o.batDau();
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
        if (drag) { var t = ev.type === "pointercancel" ? null : at(ev.clientX, ev.clientY); ghost.remove(); chip.classList.remove("lift"); if (o.xong) o.xong(); if (t && o.drop) o.drop(t); else if (!t && ev.type !== "pointercancel" && o.ra) o.ra(); }   /* #203: o.ra = thả ra ngoài mọi ô */
        else if (ev.type !== "pointercancel" && o.tap) o.tap();
      }
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
    K.on(chip, "click", function (e) { if (e.detail === 0 && o.tap) o.tap(); });   // bàn phím (Enter / Space)
  }
  /* #156 luật 28 – vùng thả RỘNG: trúng thẳng ô → ô đó; không thì ô giao nhiều nhất với thẻ đang kéo; không giao thì ô gần nhất trong 40 px */
  function dropGan(K, x, y, rect) {
    var n = document.elementFromPoint(x, y); n = n && n.closest ? n.closest("[data-drop]") : null;
    if (n && K.view.contains(n)) return n;
    var best = null, bv = 0;
    Array.prototype.forEach.call(K.view.querySelectorAll("[data-drop]"), function (z) {
      if (/^__/.test(z.dataset.drop)) return;   // khay / dải: chỉ khi trúng thẳng
      var b = z.getBoundingClientRect(); if (!b.width) return;
      var v = 0;
      if (rect) { var w = Math.min(b.right, rect.right) - Math.max(b.left, rect.left), h = Math.min(b.bottom, rect.bottom) - Math.max(b.top, rect.top); if (w > 0 && h > 0) v = 1e6 + w * h; }
      if (!v) { var dd = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)); if (dd <= 40) v = 41 - dd; }
      if (v > bv) { bv = v; best = z; }
    });
    return best;
  }
  function chip(text, cls, data) { return el("button.l2-chip" + (cls ? "." + cls : ""), Object.assign({ type: "button" }, data || {}), text); }
  function fill(K, slot, text, cls, onTap) {   // vẽ thẻ trong ô
    UI.clear(slot); slot.classList.toggle("full", text != null);
    if (text == null) return null;
    var c = chip(text, cls); slot.appendChild(c);
    if (window.VuaO215) { VuaO215.o(slot); requestAnimationFrame(function () { VuaO215.o(slot); }); }   // #215 D122a: thẻ không tràn ô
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
  var TRANH = {
    html: true,
    build: function (K) {
      var card = el("div.l2-card.l2-tranh"), dau = null, de201 = String((K.q && K.q.prompt) || "").toLowerCase();
      /* #201 (báo cáo #200): lời đề "quyển vở" mà dữ liệu cũ ghi hình "sach" (SinhCau K44 SK-4A-06, đề đã lưu) → vẽ quyển vở (VE.vo); lời đề có "sách" thì giữ quyển sách */
      function hinh201(id) { return id === "sach" && /vở/.test(de201) && !/sách/.test(de201) ? "vo" : id; }
      (K.play.nhom || []).forEach(function (g) {
        var row = el("div.l2-dong");
        (g.hinh || []).forEach(function (h) { for (var i = 0; i < (h[1] || 1); i++) { var v = veHinh(hinh201(h[0]), dau && K.play.roi && h[0] === "hop_but" ? -1 : K.play.moi); if (!dau && K.play.moi && h[0] === "hop_but") dau = v; if (h[2]) v.classList.add(h[2] === "nho" ? "l2-nho" : "l2-to"); if (h[3] != null) v = el("span.l2-so-vat" + (h[2] ? ".to" : ""), v, el("span.l2-so-tren", String(h[3]))); row.appendChild(v); } });   // #156 luật 24
        card.appendChild(el("div.l2-nhom", row, g.nhan ? el("span.l2-nhan", g.nhan) : null));
      });
      K.host.appendChild(card); K.fit(card, { max: 2.2 });
      /* #174 (Minh 24/12 K24 "bút rơi vào nhanh con sẽ ko đếm đc rõ"): play.moi = số bút MỖI hộp (vẽ đúng số, đứng thẳng) · play.roi – bút rơi CHẬM từng cái vào hộp đầu (1 cái / 0,9 giây), số đếm hiện trên hộp; ↻ xem lại */
      var tms = [], dem = null;
      function roi() {
        tms.forEach(clearTimeout); tms = []; if (!dau || !K.play.roi) return;
        var buts = Array.prototype.filter.call(dau.children, function (c) { return c.getAttribute && /l2-ico/.test(c.getAttribute("class") || "") && c !== dau.lastChild; });
        if (!dem) { dem = el("span.l2-roi-dem"); dau.appendChild(dem); }
        dem.textContent = ""; dem.hidden = true;
        buts.forEach(function (b) { b.classList.add("l2-roi-cho"); b.classList.remove("l2-roi"); });
        buts.forEach(function (b, k) { tms.push(setTimeout(function () { b.classList.remove("l2-roi-cho"); b.classList.add("l2-roi"); dem.hidden = false; dem.textContent = String(k + 1); }, 500 + k * 900)); });
      }
      if (dau && K.play.roi) card.classList.add("co-roi");   // bút rơi không lòi ra ngoài thẻ (không đè lời đề)
      roi();
      /* #203 (Minh 29/12 K34 "bạn Nam chạy 2 phút 15 giây – thêm đồng hồ bấm giờ cho vui: bấm vào, kim chạy 2 vòng rồi thêm 1/4 vòng"):
         cảnh đường chạy có lời "… phút … giây" → thêm đồng hồ bấm giờ TO (mặt 60 vạch, KHÔNG ghi số, không hiện đáp số). Chạm → kim giây chạy đủ số vòng
         (mỗi vòng = 1 phút, 1,1 giây) rồi thêm phần lẻ (15 giây = 1/4 vòng); mỗi vòng xong hiện một chấm dưới đồng hồ. Chạm lại → chạy lại từ đầu. */
      var mt203 = /(\d+) phút (\d+) giây/.exec(String((K.q && K.q.prompt) || "")), coChay = (K.play.nhom || []).some(function (g) { return (g.hinh || []).some(function (h) { return h[0] === "canh_chay"; }); });
      var dh203 = null;
      if (mt203 && coChay && +mt203[1] <= 5 && +mt203[2] < 60) {
        var NS2 = "http://www.w3.org/2000/svg", sw = el("button.l2-sw203", { type: "button", "aria-label": "đồng hồ bấm giờ – chạm để bấm giờ" }), vach = "";
        for (var v6 = 0; v6 < 60; v6++) { var dai6 = v6 % 5 === 0, a6 = v6 * 6 * Math.PI / 180, r1 = dai6 ? 33 : 36; vach += '<path d="M' + (50 + r1 * Math.sin(a6)).toFixed(1) + " " + (56 - r1 * Math.cos(a6)).toFixed(1) + "L" + (50 + 40 * Math.sin(a6)).toFixed(1) + " " + (56 - 40 * Math.cos(a6)).toFixed(1) + '" stroke="#361D46" stroke-width="' + (dai6 ? 2.6 : 1.3) + '" stroke-linecap="round"/>'; }
        sw.appendChild(UI.svg('<svg viewBox="0 0 100 104"><g stroke="#361D46" stroke-width="3.4" stroke-linejoin="round"><rect x="42" y="2" width="16" height="9" rx="3" fill="#FCB515"/><path d="M50 11V15" fill="none"/><path d="M80 20L86 14" fill="none" stroke-linecap="round"/>' +
          '<circle cx="50" cy="56" r="45" fill="#FFFFFF"/><circle cx="50" cy="56" r="45" fill="none" stroke="#F28C1B" stroke-width="5"/></g>' + vach +
          '<g class="l2-sw-kim"><path d="M50 60V22" stroke="#E5484D" stroke-width="3.4" stroke-linecap="round"/><path d="M50 60V68" stroke="#E5484D" stroke-width="3.4" stroke-linecap="round"/></g><circle cx="50" cy="56" r="4.6" fill="#361D46"/></svg>', "l2-sw-svg"));
        var vong = el("div.l2-sw-vong"), kim = sw.querySelector(".l2-sw-kim"), chay = 0, raf203 = 0;
        var V = +mt203[1], G = +mt203[2], TONG = V * 360 + G * 6, MS = 1100;
        function datKim(g) { kim.setAttribute("transform", "rotate(" + g.toFixed(1) + " 50 56)"); }
        function veVong(n) { vong.innerHTML = ""; for (var i = 0; i < n; i++) vong.appendChild(el("span.l2-sw-cham")); }
        sw.addEventListener("click", function () {
          var me = ++chay; cancelAnimationFrame(raf203); veVong(0); datKim(0);
          if (K.reduced) { datKim(TONG % 360); veVong(V); return; }
          var t0 = performance.now(), D = TONG / 360 * MS;
          (function st(now) { if (me !== chay) return; var g = Math.min(TONG, (now - t0) / D * TONG); datKim(g % 360 === 0 && g > 0 && g >= TONG ? 360 : g % 360); veVong(Math.floor(g / 360 + 1e-6)); if (g < TONG) raf203 = requestAnimationFrame(st); })(t0);
        });
        datKim(0);
        dh203 = el("div.l2-sw-hop", sw, vong); card.appendChild(dh203); card.classList.add("co-sw203");
      }
      return { reset: function (i) { if (!i) roi(); }, destroy: function () { tms.forEach(clearTimeout); } };
    }
  };
  Play.style("l2sw203", px([
    ".l2-tranh.co-sw203{flex-direction:row;align-items:center;gap:1.2em}.l2-sw-hop{display:flex;flex-direction:column;align-items:center;gap:.3em}",
    ".l2-sw203{background:none;border:0;padding:0;cursor:pointer;width:6.5em;height:6.8em;touch-action:manipulation}.l2-sw-svg{display:block;width:100%;height:100%}",
    ".l2-sw-vong{display:flex;gap:.3em;min-height:.8em}.l2-sw-cham{width:.7em;height:.7em;border-radius:50%;background:#F28C1B;border:2px solid #361D46}"
  ].join("")));
  Play.register("l2_tranh", TRANH);
  /* #203 (Minh 29/12 K24 "bỏ số 5, bỏ số 6, chỉ vẽ 5 bút chì trong hộp; refresh thì hộp biến mất; bay chậm quá; đếm 6 sai nghĩa.
     Bấm vào từng hộp thì bút chì từ dưới bay lên vào hộp đó – như bài bình hoa"): l2_tranh_roi mới – các hộp đều rỗng lúc đầu, KHÔNG có số nào;
     hộp đầu vẽ sẵn đủ bút; chạm hộp nào → đúng play.moi cây bút bay NHANH từ dưới lên vào hộp đó (so le 70 ms, mỗi cây 0,32 s); chạm lại → bay lại. ↻ → về như lúc đầu (hộp vẫn còn). */
  Play.register("l2_tranh_roi", {
    html: true, redo: true,
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-tranh.l2-roi203"), hops = [], M = Math.max(1, +P.moi || 5);
      (P.nhom || []).forEach(function (g) {
        var row = el("div.l2-dong");
        (g.hinh || []).forEach(function (h) {
          for (var i = 0; i < (h[1] || 1); i++) {
            if (h[0] !== "hop_but") { row.appendChild(veHinh(h[0], P.moi)); continue; }
            var o = { b: el("button.l2-roi-hop", { type: "button", "aria-label": "hộp bút" }), day: false };
            o.v = ghep("hop_but", M); o.b.appendChild(o.v); hops.push(o); row.appendChild(o.b);
            o.buts = Array.prototype.filter.call(o.v.children, function (c) { return c !== o.v.lastChild; });
            (function (o) { K.on(o.b, "click", function () { bay203(o); }); })(o);
          }
        });
        card.appendChild(el("div.l2-nhom", row, g.nhan ? el("span.l2-nhan", g.nhan) : null));
      });
      function ve(o) { o.buts.forEach(function (c) { c.style.visibility = o.day ? "" : "hidden"; }); o.b.classList.toggle("day", o.day); }
      function bay203(o) {
        hops.forEach(function (x) { if (x !== o && x.day) { x.day = false; ve(x); } });   /* #209 (Minh 29/12 tối "bấm hộp khác thì số bút hộp trước phải biến mất, đề phòng con đếm"): mỗi lúc chỉ MỘT hộp có bút */
        o.day = true; ve(o);
        if (K.reduced) return;
        o.buts.forEach(function (c, k) { if (!c.animate) return; c.animate([{ translate: "0 2.2em", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 320, delay: k * 70, easing: "cubic-bezier(.2,.8,.3,1.1)", fill: "backwards" }); });
      }
      function dau() { hops.forEach(function (o, k) { o.day = k === 0; ve(o); }); }   /* hộp đầu có sẵn đủ bút (con thấy "mỗi hộp 5 cái"), các hộp kia chạm vào mới có */
      dau();
      K.host.appendChild(card); K.fit(card, { max: 2.2 });
      return { reset: function (i) { if (!i) dau(); } };
    }
  });
  Play.style("l2roi203", px([
    ".l2-roi203{overflow:hidden}.l2-roi-hop{background:none;border:0;padding:0;cursor:pointer;font:inherit;touch-action:manipulation;border-radius:.4em}",
    ".l2-roi-hop:focus-visible{outline:3px solid #FCB515}.l2-roi-hop .l2-ghep{pointer-events:none}"
  ].join("")));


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
        if (K.play.phep.length > 1) box.appendChild(el("span.l2-ab", "abcdefgh"[k] + ")"));   // #161: một phép → không nhãn a)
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
    var val = {}, sel = null, byId = {}, trayChip = {}, vua = null;
    /* #180 (RA-HOC-SINH-179 #3): "chạm thẻ rồi chạm ô" – thẻ vừa bay vào ô (chạm ở khay) được nhớ 3 giây: chạm lại ô đó → GIỮ;
       chạm ô khác → thẻ sang ô đó (ô có thẻ thì đổi chỗ). */
    function vuaDat() { return vua && Date.now() - vua.t < 3000 && val[vua.sid] === vua.id ? vua : null; }
    cfg.items.forEach(function (it) { byId[it.id] = it; });
    cfg.slots.forEach(function (s) {
      val[s.id] = null; s.node.classList.add("l2-drop"); s.node.dataset.drop = s.id;
      K.on(s.node, "click", function (e) {
        if (e.target.closest(".l2-chip")) return;
        var v = vuaDat(); vua = null;
        if (v && !cfg.lane && v.sid !== s.id) { put(v.id, s.id, v.sid); return; }
        sel = sel === s.id ? null : s.id; paint(); });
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
        tap: function () { if (!cfg.reuse && used(it.id)) return; var to = sel || firstEmpty(); vua = null; put(it.id, to, null, c); if (to && val[to] === it.id) vua = { id: it.id, sid: to, t: Date.now() }; },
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
          tap: function () { var v2 = vuaDat(); vua = null; if (v2 && v2.sid === s.id) return; if (v2 && !cfg.lane) { put(v2.id, s.id, v2.sid); return; } take(s.id); },   /* #180: chạm lại thẻ vừa đặt → giữ; thẻ khác → đổi chỗ với thẻ vừa đặt */
          drop: function (t) { var sid = t.dataset.drop; if (sid === "__khay") take(s.id); else if (sid === "__lane") { } else if (sid && sid !== s.id) put(v, sid, s.id); },
          ra: function () { take(s.id); }   /* #203 luật L3: kéo thẻ trong ô ra chỗ trống bất kỳ → thẻ về khay */
        });
      });
      if (!cfg.reuse) Object.keys(trayChip).forEach(function (id) { var u = used(id); trayChip[id].classList.toggle("used", u); trayChip[id].disabled = u; });
    }
    cfg.khay.dataset.drop = "__khay";
    if (cfg.lane) cfg.lane.dataset.drop = "__lane";
    pack(); paint();
    return { val: val, reset: function () { Object.keys(val).forEach(function (k) { val[k] = null; }); sel = null; paint(); K.changed(); } };
  }

  /* ---------- #174 (Minh 24/12 K45 "Ghép thẻ bài hay hơn box only"): l2_ghep_the – GHÉP THẺ BÀI thành cặp có tổng tròn trăm / tròn nghìn.
     type drag_place: q.slots [{id, label:"25"}] = thẻ bài đã lật sẵn trên bàn · q.items = thẻ trong tay (dưới cùng).
     Con kéo (hoặc chạm) thẻ trong tay đặt CẠNH thẻ trên bàn để thành một cặp; chạm thẻ đã đặt → về tay. play.tong: "100" (hiện "= tròn trăm" mờ cạnh cặp). */
  Play.register("l2_ghep_the", {
    html: true, answer: true,
    build: function (K) {
      var q = K.q, P = K.play, ban = el("div.l2-card.l2-gt-ban"), khay = el("div.l2-khay.l2-gt-tay"), saved = K.saved || {}, v0 = {};
      var slots = (q.slots || []).map(function (s) {
        var o = el("span.l2-gt-o"), cap = el("div.l2-gt-cap", el("span.l2-gt-the.lat", el("i", s.label), el("b", s.label)), el("span.l2-gt-cong", "+"), o);
        ban.appendChild(cap); if (saved[s.id] && saved[s.id][0]) v0[s.id] = saved[s.id][0];
        return { id: s.id, node: o };
      });
      ban.style.gridTemplateColumns = "repeat(" + (slots.length <= 3 ? slots.length : 2) + ",auto)";
      K.host.appendChild(ban); K.fit(ban, { max: 1.6 });
      K.bottom.appendChild(khay);
      var Dr = Drops(K, { slots: slots, items: (q.items || []).map(function (it) { return { id: it.id, text: it.text, cls: "gt" }; }), khay: khay, val: v0 });
      return {
        reset: function (initial) { if (!initial) Dr.reset(); },
        getValue: function () { var o = {}; slots.forEach(function (s) { o[s.id] = Dr.val[s.id] ? [Dr.val[s.id]] : []; }); return o; },
        isComplete: function () { return slots.every(function (s) { return !!Dr.val[s.id]; }); }
      };
    }
  });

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
  /* ---------- #195 l2_lich: tờ lịch bấm được (Minh duyệt 27/12 K36-L2 "Bấm vào ngày tiếp thì nó hiện ra ngày. Không nhảy cóc. Lịch đang hiện ngày 4,
     thì bấm ngày 5 sẽ ra số 5, rồi cứ thế. Ai muốn tính nhanh phải làm toán"). play: { nam, thang, den } – den = số ngày hiện sẵn.
     Chỉ ô NGAY SAU ngày cuối đang hiện mới mở được (hiện số); bấm ô khác → ô rung, không hiện gì. ↻ về như lúc đầu. Không chấm (D108: chấm thẻ thứ). ---------- */
  Play.register("l2_lich", {
    html: true, redo: true,
    build: function (K) {
      var P = K.play, n = new Date(Date.UTC(P.nam, P.thang, 0)).getUTCDate(), dau = (new Date(Date.UTC(P.nam, P.thang - 1, 1)).getUTCDay() + 6) % 7;
      var den0 = Math.min(n, P.den != null ? P.den : n), cur = den0, hang = Math.ceil((dau + n) / 7), card = el("div.l2-card.l2-lich"), g = el("div.l2-lich-luoi"), o = [];
      ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach(function (t, i) { g.appendChild(el("div.l2-lich-th" + (i === 6 ? ".cn" : ""), t)); });
      for (var k = 0; k < hang * 7; k++) {
        var d = k - dau + 1;
        if (d < 1 || d > n) { g.appendChild(el("div.l2-lich-o.ngoai")); continue; }
        (function (d) {
          var c = el("button.l2-lich-o", { type: "button", "data-d": d, "aria-label": "ô ngày" });
          c.addEventListener("click", function () {
            if (d === cur + 1) { cur = d; paint(); K.pop && K.pop(c); }
            else if (d > cur) { c.classList.remove("rung"); void c.offsetWidth; c.classList.add("rung"); }
          });
          o[d] = c; g.appendChild(c);
        })(d);
      }
      function paint() { for (var d = 1; d <= n; d++) { var c = o[d], hien = d <= cur; c.textContent = hien ? String(d) : ""; c.classList.toggle("co", hien); c.classList.toggle("moi", hien && d > den0); c.setAttribute("aria-label", hien ? "ngày " + d : "ô ngày"); } }
      paint(); card.appendChild(g); K.host.appendChild(card); K.fit(card, { max: 1.7, min: 0.4 });
      if (K.goiY && cur < n) setTimeout(function () { K.goiY([o[cur + 1]]); }, 80);   // luật L1: ô kế tiếp rung nhẹ thay lời "bấm…"
      return { reset: function (init) { if (init) return; cur = den0; paint(); } };
    }
  });

  Play.register("l2_lap_so", {
    html: true, answer: true,
    build: function (K) {
      var P = K.play, n = P.o || 3, TEN = ["trăm triệu", "chục triệu", "triệu", "trăm nghìn", "chục nghìn", "nghìn", "trăm", "chục", "đơn vị"].slice(9 - Math.min(9, n))   /* #174: L4–L5 lập số 4–9 chữ số (trước chỉ tới 3 → câu L4 rơi về bản thường, bàn phím cạnh hình) */, row = el("div.l2-card.l2-ls"), khay = el("div.l2-khay");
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
      var dk = (P.dk || []).filter(function (t) { return !(P.the && /^Các thẻ số\s*:/.test(String(t))); });   /* #187 (duyệt 26/12 K10 "số hiện hai lần"): dòng "Các thẻ số: …" trùng khay thẻ ngay dưới → bỏ */
      if (dk.length) top.appendChild(el("div.l2-card.l2-dk", dk.map(function (t) { return el("span", t); })));
      if (top.firstChild) K.host.appendChild(top);
      if (n >= 4) row.classList.add("nhieu");   /* #174: 4–9 ô (L4–L5) → ô nhỏ lại cho vừa điện thoại 390 px */
      K.ans.appendChild(row); K.bottom.appendChild(khay);
      var items = (P.the || "1234567890".split("")).map(function (d) { return { id: "d" + d, text: d, cls: "so" }; });   // #151: P.the = chỉ các thẻ đề cho
      var Dr = Drops(K, { slots: slots, items: items, khay: khay, reuse: !P.mot_lan, val: v0, chu: true });   // #152: chỉ chữ số bay lên lấp ô
      if (top.firstChild) K.fit(top, { max: 1.6 });
      return {
        reset: function (initial) { if (!initial) Dr.reset(); },
        getValue: function () { return slots.map(function (s) { return Dr.val[s.id] ? Dr.val[s.id].slice(1) : ""; }).join(""); },
        isComplete: function () { return slots.every(function (s) { return !!Dr.val[s.id]; }); }
      };
    },
    scene: function (q) { var P = q.play || {}; return !!(P.khoi || (P.dk || []).some(function (t) { return !(P.the && /^Các thẻ số\s*:/.test(String(t))); })); }   /* #187 */
  });

  /* ---------- l2_dau: kéo dấu vào ô trong phép tính ---------- */
  Play.register("l2_dau", {
    html: true, answer: true, scene: function (q) { return !!(q.play && q.play.nhom); },
    build: function (K) {
      /* #176: hàng so sánh dài (K04 L3 "5 000 + 997 … 5 997", K53 số đo) → chữ nhỏ hơn ở đt dọc (trước tràn ngang tới 55 px ở 390) */
      var dai = 0; (K.play.dong || []).forEach(function (d) { var n = d.reduce(function (a, t) { return a + (typeof t === "string" ? t.length : t && t.t ? String(t.t).length : 3); }, 0); if (n > dai) dai = n; });
      var q = K.q, P = K.play, box = el("div.l2-card.l2-dongs" + ((P.dong || []).length > 1 ? "" : ".giua") + (P.the_cls ? "." + P.the_cls : "") + (P.vua ? ".vua" : "") + (P.thu && (P.dong || []).length >= 4 ? ".hai" : "") + (!P.the_cls && (P.nho || dai >= 15) ? (dai >= 19 ? ".nho2" : ".nho") : "")), khay = el("div.l2-khay"), slots = [], saved = K.saved || {}, v0 = {};
      var MA = {};   // dấu → mã thẻ theo ô: ô s1 + dấu ">" → id "s1g" (đáp án không phụ thuộc thứ tự đặt – máy chủ 4.14 chấm như drag_place thường)
      (q.items || []).forEach(function (it) { MA[it.id] = it.text; });
      (P.dong || []).forEach(function (d, k) {
        var line = el("div.l2-pt", P.dong.length > 1 ? el("span.l2-ab", "abcdefghij"[k] + ")") : null);
        d.forEach(function (t) {
          if (t && typeof t === "object" && t.svg) line.appendChild(el("span.l2-dau-vat", UI.svg(t.svg, "l2-dau-ico"), el("span", t.t || "")));   // #161: đồ vật có hình cạnh tên
          else if (t && typeof t === "object") { var n = el("span"); line.appendChild(n); slots.push({ id: t.o, node: n }); if (saved[t.o] && saved[t.o][0]) v0[t.o] = MA[saved[t.o][0]]; }
          else line.appendChild(el("span", String(t)));
        });
        box.appendChild(line);
      });
      var thuD = null;
      if (P.thu) {   /* #174 K40: hộp bi vẽ từ play.thu [{mau, n}] + nút Lấy thử (thay hình tĩnh play.nhom) */
        var hc = el("div.l2-card.l2-hb.l2-thu-card" + (innerWidth <= 600 && innerHeight > innerWidth ? ".dt181" : "")), hr = el("div.l2-hb-hop.l2-thu-hop"), ds = [];   /* #181: đt dọc – hộp bi cảnh dọc riêng (play.css .dt181) */
        P.thu.forEach(function (g) { lap(g.n, function () { ds.push(g.mau); }); });
        for (var di = ds.length - 1; di > 0; di--) { var dj = (di * 7 + 3) % (di + 1), dt = ds[di]; ds[di] = ds[dj]; ds[dj] = dt; }   // trộn cố định (không ngẫu nhiên mỗi lần mở)
        ds.forEach(function (m) { var bb = UI.svg(biSvg(m), "l2-hb-bi"); bb.setAttribute("data-mau", m); hr.appendChild(bb); });
        hc.appendChild(el("div.l2-thu-nhan", "Hộp bi")); hc.appendChild(el("div.l2-hb-vo", hr)); thuD = layThu(K, hr, hc);
        K.host.appendChild(hc); K.fit(hc, { max: 1.4 });
      } else if (P.nhom) { var hn = el("div.l2-card", { style: { padding: ".4em 1em" } }, UI.svg(P.nhom, "")); K.host.appendChild(hn); if (P.the_cls) K.fit(hn, { max: 1.2 }); }   // #154: hình nhóm vừa khung (câu thẻ chữ)
      K.ans.appendChild(box); K.bottom.appendChild(khay);
      var signs = (P.dau || [">", "<", "="]).map(function (s) { return { id: s, text: s, cls: P.the_cls || "dau" }; });   // #154: P.the_cls "nd" = thẻ chữ rộng
      var Dr = Drops(K, { slots: slots, items: signs, khay: khay, reuse: true, val: v0 });
      function idOf(sid, sign) { var hit = (q.items || []).filter(function (it) { return it.text === sign && it.id.indexOf(sid) === 0; })[0]; return hit ? hit.id : null; }
      return {
        reset: function (initial) { if (!initial) { Dr.reset(); if (thuD) thuD.xoa(); } },
        getValue: function () { var o = {}; slots.forEach(function (s) { var g = Dr.val[s.id]; o[s.id] = g ? [idOf(s.id, g)] : []; }); return o; },
        isComplete: function () { return slots.every(function (s) { return !!Dr.val[s.id]; }); }
      };
    }
  });

  /* ---------- dòng phép tính có ô số (vở mực, hình số) ---------- */
  function dongs(K, cls, extra) {
    var q = K.q, D = K.digits(), box = el("div.l2-card.l2-dongs." + cls);
    (q.blanks || []).forEach(function (b, k) {
      var line = el("div.l2-pt", q.blanks.length > 1 ? el("span.l2-ab", "abcdefghij"[k] + ")") : null);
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

  /* =====================================================================================================================
     💻 #151 · CẢNH cho bài chơi "Duyệt khuôn lớp 2" (thiet-ke/khuon-cau/duyet-choi-L2). Cùng luật #150: câu trả lời giữ đúng dạng 4.14 (number · multi_number · choice).
       l2_xe       xếp hộp trăm / bó chục / que lẻ lên xe: bấm kho → lên xe, bấm hình trên xe → gỡ (multi_number b1 b2 b3 – tự giữ giá trị)
       l2_tach     hộp trăm / bó chục / que lẻ: nút Tách (hộp → 10 bó, bó → 10 que), bấm hình để lấy ra · chỉ phụ trợ, đáp số gõ ở ô lõi
       l2_mang     mode "hop" (chạm mở một hộp xem bên trong) · "nhom" (n nhóm, mỗi nhóm a vật) · "che" (bảng hình bị tấm bìa che một góc) – phụ trợ
       l2_chia     mode "chia" (bấm phần để thêm 1 vật vào phần đó, bấm vật trong phần để trả lại) · "tui" (xếp mỗi túi m vật, túi đủ thì đóng, túi mới hiện ra) – phụ trợ
       l2_tia      dãy ô số: mode "nhay" (ếch chỉ nhảy đúng b ô, số bị che) · "the" (bấm ô đặt ếch, thẻ +1 / −1) – phụ trợ
       l2_dong_ho  mode "xem" (đồng hồ chỉ giờ, đáp số gõ ở ô lõi) · "quay" (kéo kim phút hoặc bấm số trên mặt; value = số phút, number)
       l2_hop_bi   mode "chon" (bấm thẳng nhóm bi / ô vòng quay – choice) · "them" (bấm khay thêm bi vào hộp; value = số bi thêm, number)
       l2_boc      hộp kín nhiều màu: chọn số rồi bấm Bốc – máy bốc theo cách xui nhất (phụ trợ, đáp số gõ ở ô lõi) */
  function lap(n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f(i)); return a; }
  function nut(text, cls, on) { var b = el("button.l2-nut" + (cls ? "." + cls : ""), { type: "button" }, text); if (on) b.addEventListener("click", on); return b; }
  function biSvg(mau) { return '<svg viewBox="0 0 40 40"><g ' + S + '><circle cx="20" cy="20" r="15.5" fill="' + mau + '"/><path d="M11 15C12 12 14.5 10 18 9" fill="none" stroke="#FFF" stroke-width="2.6" opacity=".9"/></g></svg>'; }

  /* #203 (Minh 29/12 K08 "xe tải vẽ to, hộp / bó / que bỏ VÀO THÙNG xe, không để trước đầu xe; thêm nút lùi và làm lại"):
     xe tải TO vẽ bằng HTML + SVG: thùng xe (chỗ chở) bên trái, đầu xe bên phải, bánh xe dưới. Bấm hộp trăm / bó chục / que lẻ ở kho → bay vào THÙNG
     (mỗi loại một ngăn trong thùng); bấm vật trong thùng → gỡ ra. Nút ↶ lùi 1 lần (bỏ vật vừa đưa lên), ↻ (thanh công cụ) đổ hết thùng.
     Không hiện "xe đang chở …" (luật 14, không lộ đáp án). value = {b1,b2,b3} như cũ (multi_number, chấm như cũ). */
  var XE203 = '<svg viewBox="0 26 120 58" preserveAspectRatio="xMinYMax meet"><g stroke="#361D46" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M6 82V40Q6 30 16 30H58Q66 30 72 38L96 70Q100 75 100 82Z" fill="#58B592"/><path d="M20 40H56Q61 40 64 44L80 66H20Z" fill="#DFF4FB"/>' +
    '<path d="M6 82H112" fill="none"/><rect x="100" y="72" width="12" height="10" rx="2" fill="#FCB515"/><path d="M40 52H48" fill="none" stroke-width="2.6"/></g></svg>';
  Play.register("l2_xe", {
    html: true, answer: true, redo: true,
    build: function (K) {
      var ST = [{ id: "b1", ico: "hop_tram", ten: "hộp trăm", v: 100 }, { id: "b2", ico: "bo_chuc", ten: "bó chục", v: 10 }, { id: "b3", ico: "que_tinh", ten: "que lẻ", v: 1 }];
      var KHO = Array.isArray(K.play && K.play.kho) ? K.play.kho : null;   /* #173 bản B: play.kho ["bo_chuc","que_tinh"] → ẩn hộp trăm (TTH/L1); loại ẩn luôn = "0" */
      var cnt = [0, 0, 0], touched = false, sv = K.saved || {}, card = el("div.l2-card.l2-xe.xe203"), kho = el("div.l2-xe-kho"), xe = el("div.l2-xe-xe"), cols = [], lich = [];
      ST.forEach(function (s, i) { if (sv[s.id] != null && sv[s.id] !== "") { cnt[i] = +sv[s.id] || 0; touched = true; for (var j = 0; j < cnt[i]; j++) lich.push(i); } });
      var moi = -1;
      ST.forEach(function (s, i) {
        if (KHO && KHO.indexOf(s.ico) < 0) { cols.push(null); return; }
        var b = el("button.l2-xe-nut", { type: "button", "data-k": s.id, "aria-label": "lấy " + s.ten }, ico(s.ico, "l2-xe-ico"), el("span.l2-nhan", s.ten));
        b.addEventListener("click", function () { if (cnt[i] < 9) { cnt[i]++; lich.push(i); moi = i; touched = true; paint(); K.changed(); } });
        kho.appendChild(b);
        var c = el("div.l2-xe-col", { "data-k": s.id }); cols.push(c); xe.appendChild(c);
      });
      card.appendChild(kho);
      var truck = el("div.l2-xe-truck"), thung = el("div.l2-xe-thung"), dau = el("div.l2-xe-dau"), banh = el("div.l2-xe-banh");
      thung.appendChild(xe); dau.appendChild(UI.svg(XE203, "l2-xe-daui"));
      banh.innerHTML = '<span class="l2-xe-b"></span><span class="l2-xe-b"></span><span class="l2-xe-b sau"></span>';
      truck.appendChild(thung); truck.appendChild(dau); truck.appendChild(banh); card.appendChild(truck);
      var lui = nut("↶", "l2-xe-lui", function () { if (!lich.length) return; var i = lich.pop(); if (cnt[i] > 0) cnt[i]--; moi = -1; paint(); K.changed(); });
      lui.setAttribute("aria-label", "lùi lại 1 lần"); var bar = el("div.l2-xe-bar"); bar.appendChild(lui);
      if (!(K.host.closest && K.host.closest(".td-chup"))) card.appendChild(bar);   /* bản in: không vẽ nút ↶ */
      function paint() {
        cols.forEach(function (c, i) {
          if (!c) return; c.innerHTML = "";
          for (var j = 0; j < cnt[i]; j++) {
            var h = el("button.l2-xe-hang", { type: "button", "aria-label": "gỡ " + ST[i].ten, "data-k": ST[i].id }, ico(ST[i].ico));
            if (i === moi && j === cnt[i] - 1 && !K.reduced) h.classList.add("vao");
            h.addEventListener("click", (function (k) { return function () { if (cnt[k] > 0) { cnt[k]--; var at = lich.lastIndexOf(k); if (at >= 0) lich.splice(at, 1); moi = -1; paint(); K.changed(); } }; })(i)); c.appendChild(h);
          }
        });
        lui.disabled = !lich.length; moi = -1;
        /* #154 luật 14: không hiện "xe đang chở …" (lộ đáp án) */
      }
      paint(); K.host.appendChild(card); K.fit(card, { max: 1.6 });
      return {
        reset: function (initial) { if (!initial) { cnt = [0, 0, 0]; lich = []; touched = false; paint(); K.changed(); } },
        getValue: function () { return { b1: String(cnt[0]), b2: String(cnt[1]), b3: String(cnt[2]) }; },
        isComplete: function () { return touched; }
      };
    }
  });
  Play.style("l2xe203", px([
    ".xe203{gap:.55em}.xe203 .l2-xe-kho{gap:.8em}",
    ".l2-xe-truck{position:relative;display:flex;align-items:flex-end;padding-bottom:1.75em}",
    ".l2-xe-thung{background:#FFE7B0;border:.19em solid #361D46;border-radius:.45em .45em .2em .2em;padding:.35em .5em .3em;min-width:26em;min-height:6.6em;display:flex;align-items:flex-end;box-shadow:inset 0 -.35em 0 #F2C35E}",
    ".xe203 .l2-xe-xe{display:flex;gap:.7em;align-items:flex-end;width:100%;justify-content:space-around}",
    ".xe203 .l2-xe-hang .l2-ico{width:2.5em;height:2.5em}.xe203 .l2-xe-col{width:8.2em;min-height:5.4em;align-content:flex-end;border-right:2px dashed rgba(54,29,70,.25)}.xe203 .l2-xe-col:last-child{border-right:0}",
    ".l2-xe-dau{width:8.6em;height:4.2em;margin-left:-.19em;flex:none}.l2-xe-daui{display:block;width:100%;height:100%}",
    ".l2-xe-banh{position:absolute;left:0;right:0;bottom:0;height:2.6em;pointer-events:none}",
    ".l2-xe-b{position:absolute;bottom:0;width:2.5em;height:2.5em;border-radius:50%;background:#361D46;box-shadow:inset 0 0 0 .62em #361D46,inset 0 0 0 .95em #fff}",
    ".l2-xe-b:nth-child(1){left:2.6em}.l2-xe-b:nth-child(2){left:7.6em}.l2-xe-b.sau{right:2.6em}",
    ".xe203 .l2-xe-hang.vao{animation:l2xevao .42s cubic-bezier(.2,.9,.3,1.2)}",
    ".l2-xe-bar{align-self:flex-start;min-height:2em}",
    "button.l2-nut.l2-xe-lui{width:1.9em!important;height:1.9em!important;min-width:0!important;min-height:0!important;padding:0!important;border-radius:50%!important;background:#fff!important;color:#361D46!important;border:3px solid #361D46!important;box-shadow:0 2px 0 #361D46!important;font:900 1.05em/1 Nunito,sans-serif;display:flex;align-items:center;justify-content:center}",
    "button.l2-nut.l2-xe-lui:disabled{opacity:.35;cursor:default}"
  ].join("")) + "@media (orientation: portrait) and (max-width: 600px){.stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-thung{min-width:0;width:13.5em;min-height:7.4em;padding:.3em .4em}" +
    ".stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-col{width:auto;border-right:0;min-height:2.3em}.stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-hang .l2-ico{width:1.7em;height:2em}" +
    ".stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-dau{width:5.6em;height:2.75em}.stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-b{width:1.9em;height:1.9em;box-shadow:inset 0 0 0 .48em #361D46,inset 0 0 0 .72em #fff}" +
    ".stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-truck{padding-bottom:1.3em}.stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-b:nth-child(1){left:1.4em}.stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-b:nth-child(2){left:5em}.stage div.play-doc .l2-card.l2-xe.xe203 .l2-xe-b.sau{right:1.6em}}" +
    "@keyframes l2xevao{0%{transform:translateY(-3.2em) scale(.7);opacity:.2}100%{transform:none;opacity:1}}");

  Play.register("l2_tach", {   /* #154 phần 2 (M74 C1-6): tấm 100 / thanh 10 / viên lẻ (khớp hình); nút Tách ở đầu hàng tách MỘT tấm → 10 thanh, MỘT thanh → 10 viên,
                                  các mảnh mới bay ra lần lượt (thấy rõ 10 thanh / 10 viên); khung và từng hàng CỐ ĐỊNH cỡ (luật 13) */
    html: true,
    build: function (K) {
      var P = K.play, DON = P.don || "viên", CAP = { 10: P.max_thanh || 20, 1: P.max_vien || 30 }, ICO_T = { 100: "tam_tram", 10: "thanh_chuc", 1: "o_don_vi" };
      var items = lap(P.tram || 0, function () { return { t: 100 }; }).concat(lap(P.chuc || 0, function () { return { t: 10 }; }), lap(P.le || 0, function () { return { t: 1 }; }));
      var card = el("div.l2-card.l2-tach"), kho = el("div.l2-tach-kho"), out = el("div.l2-tach-lay");
      function dem(t, conLai) { return items.filter(function (x) { return x.t === t && (!conLai || !x.lay); }).length; }
      function tach(t) {
        var nt = t === 100 ? 10 : 1, x = items.filter(function (y) { return y.t === t && !y.lay; })[0];
        if (!x || dem(nt) + 10 > CAP[nt]) return;
        items.splice(items.indexOf(x), 1); lap(10, function () { items.push({ t: nt, moi: 1 }); }); paint();
      }
      function paint() {
        kho.innerHTML = ""; var lay = 0, k = 0;
        [100, 10, 1].forEach(function (t) {
          var row = el("div.l2-tach-hang", { "data-t": t }), ds = el("div.l2-tach-ds");
          if (t > 1) { var nt = t === 100 ? 10 : 1, b0 = nut("Tách", "l2-tach-nut", function () { tach(t); }); b0.setAttribute("data-t", t); b0.disabled = !dem(t, true) || dem(nt) + 10 > CAP[nt]; row.appendChild(b0); }
          else row.appendChild(el("span.l2-tach-nut.rong"));
          items.filter(function (x) { return x.t === t; }).forEach(function (x) {
            var w = el("button.l2-tach-hinh" + (x.lay ? ".lay" : ""), { type: "button", "data-t": t, "aria-label": (x.lay ? "trả lại " : "lấy ra ") + (t === 100 ? "tấm" : t === 10 ? "thanh" : DON) }, ico(ICO_T[t], "l2-tach-ico" + t));
            w.addEventListener("click", function () { x.lay = !x.lay; paint(); });
            if (x.moi) { w.classList.add("moi"); w.style.animationDelay = (k++ % 10) * 70 + "ms"; }
            if (x.lay) lay += t;
            ds.appendChild(w);
          });
          row.appendChild(ds); kho.appendChild(row);
        });
        items.forEach(function (x) { x.moi = 0; });
        out.textContent = "Đã lấy ra: " + lay + " " + DON;
      }
      paint(); card.appendChild(kho); card.appendChild(out); K.host.appendChild(card); K.fit(card, { max: 1.6 });
      return {};
    }
  });

  Play.register("l2_mang", {   /* #154 phần 2: "hop" – mở 1 túi thì túi mờ đi, thấy vật bên trong; mở túi khác thì túi trước ĐÓNG lại; ô cố định (luật 13)
                                 "che" – tấm bìa là MỘT hình chữ nhật to che hẳn một góc (không vẽ từng ô bị che, M74 C2-1) */
    html: true,
    build: function (K) {
      var P = K.play, mode = P.mode || "nhom", card = el("div.l2-card.l2-mang");
      function cell(h) { return ico(P.vat || "vuong", "l2-mang-ico"); }
      if (mode === "hop") {   /* #156 luật 32: túi TO, vật nhỏ nằm bên trong túi (luôn thấy), các túi xếp lưới P.cot cột (mặc định 4) */
        var rowH = el("div.l2-mang-hop.l2-tui-luoi");
        rowH.style.gridTemplateColumns = "repeat(" + Math.min(P.n, P.cot || 4) + ",auto)";
        lap(P.n, function () {
          var g = el("span.l2-tui-trong"); g.style.gridTemplateColumns = "repeat(" + (P.a > 4 ? 3 : 2) + ",1fr)";
          lap(P.a, function () { g.appendChild(cell()); });
          if (P.kin) {   /* #174 (Minh 24/12 K18 "Mỗi túi ko hiện hoa. Bấm túi nào hiện túi đó (còn lại ko hiện)"): túi KÍN, chạm túi → mở túi đó, các túi khác đóng lại */
            var tb = el("button.l2-tui-to.kin", { type: "button", "aria-label": "túi – chạm để mở" }, el("span.l2-tui-nut"), g, el("span.l2-tui-dong", "?"));
            K.on(tb, "click", function () { var mo = !tb.classList.contains("mo"); Array.prototype.forEach.call(rowH.children, function (x) { x.classList.remove("mo"); x.setAttribute("aria-label", "túi – chạm để mở"); }); if (mo) { tb.classList.add("mo"); tb.setAttribute("aria-label", "túi đang mở: " + P.a + " vật"); } });
            rowH.appendChild(tb);
          } else rowH.appendChild(el("div.l2-tui-to", { "aria-label": "túi có " + P.a + " vật" }, el("span.l2-tui-nut"), g));
        });
        card.appendChild(rowH);
      } else if (mode === "nhom") {
        var rowN = el("div.l2-mang-nhom");
        lap(P.n, function () { var g = el("div.l2-mang-vong"); lap(P.a, function () { g.appendChild(cell()); }); rowN.appendChild(g); });
        card.appendChild(rowN);
      } else {   // che: P.hang × P.cot, tấm bìa che P.che = [số hàng, số cột] ở góc phải dưới
        var g2 = el("div.l2-mang-luoi"), ch = P.che || [2, 2];
        g2.style.gridTemplateColumns = "repeat(" + P.cot + ",1.7em)"; g2.style.gridTemplateRows = "repeat(" + P.hang + ",1.7em)";
        lap(P.hang, function (r) { lap(P.cot, function (c) {
          if (r >= P.hang - ch[0] && c >= P.cot - ch[1]) return;
          var x = cell(); x.style.gridRow = r + 1; x.style.gridColumn = c + 1; g2.appendChild(x);
        }); });
        var bia = el("span.l2-mang-bia", { "aria-label": "tấm bìa che" });
        bia.style.gridRow = (P.hang - ch[0] + 1) + " / span " + ch[0]; bia.style.gridColumn = (P.cot - ch[1] + 1) + " / span " + ch[1];
        g2.appendChild(bia); card.appendChild(g2);
      }
      K.host.appendChild(card); K.fit(card, { max: P.to ? 3 : 1.8 });   // #156 M75 B2-C1: bảng to hơn
      return {};
    }
  });

  /* #154 phần 2: vật bay từ chỗ bấm tới chỗ đích (Web Animations; máy giảm chuyển động thì hiện ngay) */
  function bayHinh(K, src, a, to) {
    if (!a || !to || !to.animate || !a.width || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var b = to.getBoundingClientRect(); if (!b.width) return;
    var g = src.cloneNode(true), done = false; g.classList.add("l2-ghost"); g.style.width = a.width + "px"; g.style.height = a.height + "px";
    K.view.appendChild(g); to.style.visibility = "hidden";
    function end() { if (done) return; done = true; g.remove(); to.style.visibility = ""; }
    var an = g.animate([{ transform: "translate(" + a.left + "px," + a.top + "px)" }, { transform: "translate(" + (b.left + (b.width - a.width) / 2) + "px," + (b.top + (b.height - a.height) / 2) + "px)" }],
      { duration: 420, easing: "cubic-bezier(.3,.7,.4,1)", fill: "forwards" });
    an.onfinish = end; setTimeout(end, 800);
  }
  /* #156 (M75 B2-C4, luật 27, 32): bấm 1 vật → vật bay vào túi đang mở (túi đầu chưa đầy); túi đủ P.moi vật thì đầy; bấm một túi có vật → vật về kho.
     Kho là lưới cố định đủ chỗ cho mọi vật; túi là lưới cố định ceil(tong / moi) + 2 túi (không lộ đáp án); vật nằm BÊN TRONG túi. */
  function chiaMoi(K) {
    var P = K.play, M = P.moi, NT = Math.ceil(P.tong / M) + (P.du_tui != null ? P.du_tui : 2), card = el("div.l2-card.l2-chia.moi.codinh" + (P.tong > 30 && innerWidth > innerHeight ? ".ngang" : "")), pool = el("div.l2-chia-kho"), tuis = el("div.l2-chia-tuis"), bag = lap(NT, function () { return 0; }), nPool = P.tong, last = null, tgt = 0;   /* #195 (Minh duyệt 27/12 K19-L3 "lộ đáp án vì túi có 5 thì ô vàng nhảy sang ô kế tiếp"): túi đang chọn KHÔNG tự nhảy – cam chỉ vào túi đang chọn (đầy thì túi rung, cam đứng yên); con bấm túi khác để chọn túi đó, hoặc kéo cam thả vào túi nào cũng được */
    var hep = innerWidth < 700 && innerHeight > innerWidth;   /* #176: đt dọc – kho 7 cột, túi 3 cột (trước 10 / 5 cột → rộng 720 px, thu còn 0,48) */
    var KC = Math.min(P.tong, P.kho_cot || (hep ? 7 : 10)), TC = Math.min(NT, P.tui_cot || (hep ? 3 : 5)), OK = 1.8;
    if (hep && !P.tui_cot && NT > 6) { KC = Math.min(P.tong, P.kho_cot || 9); var T7 = M <= 4 ? 7 : 6; TC = Math.ceil(NT / Math.ceil(NT / T7)); OK = 1.6; card.classList.add("nho177"); if (T7 === 7) card.classList.add("t7"); }   /* #177: đt dọc, nhiều túi (≥ 7) → túi nhỏ ≤ 6 / hàng, kho 9 cột (bộ sinh K19 thu 0,34–0,44 → ≥ 0,55) */
    /* #181 (Minh chốt 25/12, 180-9 ⭐): CẢNH DỌC RIÊNG cho đt (≤ 600 px, dọc) – kho 7 cột ô 1,95em (~46 px), túi một hàng ≤ 7 túi (~46 × 64 px), vật trong túi nhỏ (chỉ để nhìn).
       Trước: kho 9 cột + túi 7 cột → khối rộng 620 px, thu 0,56 → vật 19–27 px. Số vật, số túi, cách chơi giữ nguyên. */
    var DT181 = innerWidth <= 600 && innerHeight > innerWidth && !P.tui_cot;
    var GOC = 0;   /* #181: ô trống đầu kho chừa chỗ nút ↻ (góc trên trái) khi không thêm hàng; thêm hàng thì đệm trên (lớp .dem) */
    if (DT181) { card.classList.remove("nho177", "t7"); card.classList.add("dt181"); KC = Math.min(P.tong, 7); OK = 1.95; TC = Math.ceil(NT / Math.ceil(NT / 7)); if (P.tong > KC && P.tong % KC) GOC = 1; else card.classList.add("dem"); }
    pool.style.gridTemplateColumns = "repeat(" + KC + "," + OK + "em)"; pool.style.gridTemplateRows = "repeat(" + Math.ceil((P.tong + GOC) / KC) + "," + OK + "em)";
    tuis.style.gridTemplateColumns = "repeat(" + TC + ",auto)";
    function vat() { return ico(P.vat || "cam", "l2-chia-ico"); }
    function rungT(i) { var t = tuis.children[i]; if (!t) return; t.classList.remove("rung"); void t.offsetWidth; t.classList.add("rung"); }
    function vao(i, b) { if (nPool <= 0 || i < 0 || i >= NT) return; if (bag[i] >= M) { rungT(i); return; } last = b ? { a: b.getBoundingClientRect(), src: b.firstChild, i: i } : null; bag[i]++; nPool--; paint(); }
    function paint() {
      pool.innerHTML = ""; tuis.innerHTML = ""; var dich = null, m = tgt;
      if (GOC) pool.appendChild(el("span.l2-chia-v.rong.goc", { "aria-hidden": "true" }));
      lap(P.tong, function (k) {
        if (k >= nPool) { pool.appendChild(el("span.l2-chia-v.rong")); return; }
        var b = el("button.l2-chia-v", { type: "button", "aria-label": "cho vào túi" }, vat());
        b.addEventListener("click", function () { if (b._daKeo) return; vao(tgt, b); });
        keoTha(b, ".l2-chia-t", function (t) { vao(+t.dataset.i, null); });
        pool.appendChild(b);
      });
      lap(NT, function (i) {
        var tr = el("span.l2-tui-trong"); tr.style.gridTemplateColumns = "repeat(" + (M > 4 ? 3 : 2) + ",1fr)";
        lap(bag[i], function (k) { var v = vat(); v.classList.add("l2-chia-ra"); v.setAttribute("data-ra", "1"); tr.appendChild(v); if (last && last.i === i && k === bag[i] - 1) dich = v; });
        var t = el("div.l2-tui-to.l2-chia-t" + (/^hop/.test(P.dung || "") ? ".hop" : "") + (bag[i] >= M ? ".day" : "") + (i === m ? ".mo" : ""), { role: "button", tabindex: 0, "data-i": i, "aria-label": "túi " + (i + 1) }, el("span.l2-tui-nut"), tr);
        t.addEventListener("click", function (e) {   /* #195: bấm túi → chọn túi đó; bấm một quả trong túi → quả về kho (túi đó thành túi đang chọn) */
          tgt = i;
          if (e.target.closest && e.target.closest("[data-ra]") && bag[i]) { bag[i]--; nPool++; }
          paint(); });
        tuis.appendChild(t);
      });
      if (last && dich) bayHinh(K, last.src, last.a, dich);
      last = null;
    }
    paint(); card.appendChild(pool); card.appendChild(tuis);
    K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.3 });
    return { reset: function (init) { if (init) return; bag = bag.map(function () { return 0; }); nPool = P.tong; tgt = 0; paint(); } };
  }
  Play.register("l2_chia", {   /* #156: P.moi → kiểu "mỗi túi m vật" (chiaMoi), khung cố định; ↻ */   /* #154 phần 2 (M74 C2-3): bấm 1 quả → quả bay vào túi đang chọn (túi đầu, hoặc túi con vừa bấm); bấm túi → thêm 1 quả vào túi đó;
                                  bấm quả trong túi → quả ra lại kho. Kho giữ chỗ trống (không co lại), túi cố định cỡ (luật 13). */
    html: true, redo: true,
    build: function (K) {
      if (K.play.moi) return chiaMoi(K);
      var P = K.play, card = el("div.l2-card.l2-chia" + (P.moi ? ".moi" : "")), pool = el("div.l2-chia-kho"), parts = el("div.l2-chia-phan"), nPool = P.tong, bag = [], closed = 0, tgt = 0, last = null;
      function vat() { return ico(P.vat || "cam", "l2-chia-ico"); }
      function vao(i, from) {   // một vật từ kho vào túi i (from: nút vừa bấm → bay)
        if (nPool <= 0) return; var a = from ? from.getBoundingClientRect() : null;
        (bag[i] = bag[i] || []).push(1); nPool--; last = { i: i, a: a, src: from ? from.firstChild : null }; paint();
      }
      function paint() {
        pool.innerHTML = "";
        lap(P.tong, function (k) {
          if (k >= nPool) { pool.appendChild(el("span.l2-chia-v.rong")); return; }
          var b = el("button.l2-chia-v", { type: "button", "aria-label": "lấy một vật" }, vat());
          b.addEventListener("click", function () { if (b._daKeo) return; if (P.moi) take(b); else if (P.khong_chon) { b.classList.remove("rung"); void b.offsetWidth; b.classList.add("rung"); } else vao(tgt, b); });   // #161: khong_chon – không có đĩa "đang chọn": kéo bánh vào đĩa hoặc bấm đĩa
          if (!P.moi) keoTha(b, ".l2-chia-p", function (t) { vao(+t.dataset.i, null); });
          pool.appendChild(b);
        });
        parts.innerHTML = ""; var dich = null;
        if (P.moi) {
          lap(closed, function () { parts.appendChild(el("div.l2-chia-p.dong", ico(P.dung || "tui", "l2-chia-tui"), el("span.l2-nhan", "đã đóng"))); });
          if (nPool > 0 || (bag[0] || []).length) { var cur = el("div.l2-chia-p.mo", { "data-i": "cur" }); (bag[0] || []).forEach(function () { cur.appendChild(dich = vat()); }); parts.appendChild(cur); }
        } else {
          lap(P.phan, function (i) {
            var p = el("div.l2-chia-p" + (i === tgt && !P.khong_chon ? ".chon" : ""), { "data-i": i, role: "button", tabindex: 0, "aria-label": "túi " + (i + 1) }, ico(P.dung || "tui", "l2-chia-tui")), body = el("span.l2-chia-trong");
            (bag[i] || []).forEach(function () {
              var v = el("button.l2-chia-v.trong", { type: "button", "aria-label": "trả lại" }, vat());
              v.addEventListener("click", function (e) { e.stopPropagation(); bag[i].pop(); nPool++; last = null; paint(); });
              body.appendChild(v); if (last && last.i === i) dich = v;
            });
            p.appendChild(body); p.addEventListener("click", function () { tgt = i; if (nPool > 0) vao(i, null); else paint(); }); parts.appendChild(p);
          });
        }
        if (last && last.a && last.src && dich) bayHinh(K, last.src, last.a, dich);
        last = null;
      }
      function take(from) { if (!P.moi || nPool <= 0) return; var a = from ? from.getBoundingClientRect() : null, b = (bag[0] = bag[0] || []); b.push(1); nPool--; if (b.length >= P.moi) { closed++; bag[0] = []; } else last = { i: 0, a: a, src: from ? from.firstChild : null }; paint(); }
      /* #177: đt dọc, 5–7 túi mà mỗi túi ≤ 4 vật → mọi túi một hàng, túi hẹp (bộ sinh K19 L3 "17 quả, 7 túi" thu 0,49); túi cao theo số vật bỏ vào (không giấu vật) */
      if (!P.moi && l2Doc177() && P.phan >= 5 && P.phan <= 7 && Math.ceil(P.tong / P.phan) <= 4) { var tw = (21.5 - (P.phan - 1) * 0.3) / P.phan; card.classList.add("mot177"); card.style.setProperty("--tw177", tw.toFixed(2) + "em"); }
      /* #187 (duyệt 26/12 K19-L2-a "hình cam và túi nhỏ khi iPad nằm ngang"): màn ngang rộng (iPad ngang, máy tính) → kho (2 hàng) BÊN TRÁI túi,
         hai ô trả lời chung một hàng – khung thấp hơn nên cam, túi to hơn (khung bị giới hạn theo chiều cao). Điện thoại / iPad dọc giữ như cũ. */
      if (!P.moi && !card.classList.contains("mot177") && innerWidth > innerHeight && innerWidth >= 900 && innerHeight >= 560) {
        K.style("l2_chia187", ".l2-chia.ngang187{display:grid!important;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:1.4em;align-items:center;justify-content:center}.l2-chia.ngang187 .l2-chia-hd{grid-column:1;grid-row:1;align-self:end}.l2-chia.ngang187 .l2-chia-kho{grid-column:1;grid-row:2;display:grid;gap:.3em;align-self:start}.l2-chia.ngang187 .l2-chia-phan{grid-column:2;grid-row:1/3;flex-wrap:nowrap}.doc-ans.ngang187{display:flex!important;flex-direction:row!important;flex-wrap:wrap;justify-content:center;column-gap:2.2em}");
        card.classList.add("ngang187"); pool.style.gridTemplateColumns = "repeat(" + (P.tong > 16 ? 7 : P.tong > 8 ? Math.ceil(P.tong / 2) : P.tong) + ", 1.8em)";   /* #195: > 16 vật (K24 28 bánh) → 7 cột, vật to hơn */
        if (K.ans && (K.q.blanks || []).length === 2) K.ans.classList.add("ngang187");
      }
      if (!P.moi && P.tong > 16 && !card.classList.contains("ngang187")) { pool.style.display = "grid"; pool.style.gridTemplateColumns = "repeat(7, auto)"; pool.style.justifyContent = "center"; }   /* #195 K24: nhiều vật → lưới 7 cột (không dàn một hàng dài ở màn ngang thấp) */
      paint(); card.appendChild(el("div.l2-chia-hd", P.moi ? "Kho" : "Còn lại")); card.appendChild(pool); card.appendChild(parts);
      K.host.appendChild(card); K.fit(card, { max: 1.5 });
      return { reset: function (init) { if (init) return; bag = []; nPool = P.tong; closed = 0; tgt = 0; last = null; paint(); } };   // #161: ↻ đưa mọi vật về kho
    }
  });

  /* #202 (Minh 28/12 23:28 "Bài con ếch thay hết thành number line, nhảy đúng thì ếch mới nhảy, vẽ thêm vòng cung thể hiện sự nhảy, cho nhảy vô hạn lần tránh lộ đáp án"):
     l2_tia mode "nhay" = TIA SỐ (không còn dãy ô). Vạch mỗi 1 đơn vị, vạch 5 dài hơn, vạch 10 dài nhất; chỉ ghi số 0 và số ếch đứng lúc đầu (số khác giấu như cũ).
     Con chạm vạch: đúng vạch cách ếch P.buoc → ếch nhảy theo VÒNG CUNG (cung vẽ dần, ghi "+b", giữ lại mọi cung đã nhảy); chạm sai → vạch đỏ rung, ếch không nhảy.
     Nhảy bao nhiêu lần cũng được: tia tự dài thêm, khung tự trượt theo ếch (kéo / vuốt sang trái, phải để xem). Nút ↶ lùi 1 lần nhảy; ↻ về chỗ cũ.
     Không dừng / không nháy ở đáp số (L2); chấm theo đáp số gõ ở ô lõi (D108). Bản in (khung ẩn .td-chup): vẽ đủ tia tới P.den, không cuộn. */
  function tiaNhay202(K) {
    var P = K.play, B = Math.max(1, +P.buoc || 1), T0 = +P.tu || 0, IN = !!(K.host.closest && K.host.closest(".td-chup"));
    var L0 = T0 <= 10 ? 0 : T0 - (T0 % 10), UE = B >= 10 ? 0.72 : B >= 5 ? 0.92 : B >= 3 ? 1.2 : B === 2 ? 1.5 : 2.1, PAD = 1.6, EM = 20;
    var pos = T0, nhay = [], N = 0, VIEW = l2Doc177() ? 15 : 24;   /* đt dọc: khung hẹp hơn → hình to, vạch dễ chạm (tia cuộn theo ếch) */
    var card = el("div.l2-card.l2-tia202"), vp = el("div.l2-t2-vp"), wrap = el("div.l2-t2-wrap"), NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg"), gTruc = document.createElementNS(NS, "g"), gCung = document.createElementNS(NS, "g"), gSai = document.createElementNS(NS, "g");
    svg.setAttribute("class", "l2-t2-svg"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "tia số, chú ếch đứng ở số " + T0);
    svg.appendChild(gCung); svg.appendChild(gTruc); svg.appendChild(gSai);
    var frog = el("div.l2-t2-ech"); frog.appendChild(ico(P.vat || "ech", "l2-tia-ech")); frog.setAttribute("aria-hidden", "true");
    wrap.appendChild(svg); wrap.appendChild(frog); vp.appendChild(wrap);
    var Y = 4.3, H = 6.4;   // Y: đường tia (em) – chỗ trống phía trên cho cung và ếch
    function xOf(v) { return PAD + (v - L0) * UE; }
    function mk(tag, at) { var n = document.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); return n; }
    function ve(den) {   // vẽ (lại) trục tới số den
      N = den; var W = xOf(N) + 1.4; gTruc.innerHTML = "";
      svg.setAttribute("viewBox", "0 0 " + (W * EM).toFixed(1) + " " + (H * EM)); svg.style.width = W + "em"; svg.style.height = H + "em"; wrap.style.width = W + "em"; wrap.style.height = H + "em";
      gTruc.appendChild(mk("path", { d: "M" + (0.5 * EM) + " " + (Y * EM) + "H" + ((W - 0.35) * EM).toFixed(1), stroke: NHAT, "stroke-width": 4, "stroke-linecap": "round" }));
      gTruc.appendChild(mk("path", { d: "M" + ((W - 0.85) * EM).toFixed(1) + " " + (Y * EM - 8) + "L" + ((W - 0.3) * EM).toFixed(1) + " " + (Y * EM) + "L" + ((W - 0.85) * EM).toFixed(1) + " " + (Y * EM + 8), fill: "none", stroke: NHAT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      for (var v = L0; v <= N; v++) {
        var x = xOf(v) * EM, h = v % 10 === 0 ? 13 : v % 5 === 0 ? 10 : 7;
        gTruc.appendChild(mk("path", { d: "M" + x.toFixed(1) + " " + (Y * EM - h) + "V" + (Y * EM + h), stroke: NHAT, "stroke-width": v % 5 === 0 ? 3.4 : 2.4, "stroke-linecap": "round", "class": "l2-t2-g", "data-v": v }));
        if (v === L0 || v === T0) {
          var t = mk("text", { x: x.toFixed(1), y: (Y * EM + 38), "text-anchor": "middle", "font-size": 22, "font-weight": 900, fill: NHAT, "font-family": "Nunito, Arial, sans-serif", "class": "l2-t2-so" }); t.textContent = String(v); gTruc.appendChild(t);
        }
      }
    }
    function can(den) { var c = Math.ceil(den / 5) * 5; if (c > N) ve(c); }
    function cuon() { if (!IN) vp.classList.toggle("cuon", vp.scrollWidth > vp.clientWidth + 2); }
    function cung(a, b, nhanh) {   // cung từ a tới b (đã vẽ hoặc vẽ dần)
      var x0 = xOf(a) * EM, x1 = xOf(b) * EM, dx = x1 - x0, h = Math.min(2.7 * EM, 1.1 * EM + Math.abs(dx) * 0.3), y = Y * EM - 3, cx = (x0 + x1) / 2, cy = y - h * 2;
      var g = mk("g", { "class": "l2-t2-cung" }), p = mk("path", { d: "M" + x0.toFixed(1) + " " + y + "Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + x1.toFixed(1) + " " + y, fill: "none", stroke: "#F28C1B", "stroke-width": 3.6, "stroke-linecap": "round" });
      var mui = mk("path", { d: "M" + (x1 - 7).toFixed(1) + " " + (y - 9) + "L" + x1.toFixed(1) + " " + y + "L" + (x1 + 2).toFixed(1) + " " + (y - 11), fill: "none", stroke: "#F28C1B", "stroke-width": 3.6, "stroke-linecap": "round", "stroke-linejoin": "round" });
      var ty = y - h - 15, pw = B >= 10 ? 40 : 32, nh = mk("g", { "class": "l2-t2-nh" }), r = mk("rect", { x: (cx - pw / 2).toFixed(1), y: (ty - 12).toFixed(1), width: pw, height: 22, rx: 11, fill: "#FFF1DC", stroke: "#F28C1B", "stroke-width": 2.4 }), t = mk("text", { x: cx.toFixed(1), y: (ty + 5).toFixed(1), "text-anchor": "middle", "font-size": 16, "font-weight": 900, fill: "#8A4B00", "font-family": "Nunito, Arial, sans-serif" });
      t.textContent = "+" + B; nh.appendChild(r); nh.appendChild(t); g.appendChild(p); g.appendChild(mui); g.appendChild(nh); gCung.appendChild(g);
      if (nhanh || K.reduced || !p.getTotalLength) return g;
      var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; mui.style.opacity = 0; nh.style.opacity = 0;
      var t0 = performance.now(); (function st(now) { var k = Math.min(1, (now - t0) / 520); p.style.strokeDashoffset = (L * (1 - k)).toFixed(1); if (k < 1) requestAnimationFrame(st); else { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; mui.style.opacity = ""; nh.style.opacity = ""; } })(t0);
      return g;
    }
    function datEch(v) { frog.style.left = xOf(v) + "em"; frog.style.top = Y + "em"; frog.style.transform = ""; }
    var dang = false, luot = 0;
    function bay(a, b, xong) {   // ếch nhảy theo cung a → b (chạm tiếp khi ếch đang bay: lượt cũ dừng, ếch nhảy tiếp từ a – không bỏ cú chạm)
      var me = ++luot; if (K.reduced) { datEch(b); xong(); return; }
      dang = true; var x0 = xOf(a), x1 = xOf(b), h = Math.min(2.7, 1.1 + Math.abs(x1 - x0) * 0.3), t0 = performance.now(), D = 540;
      (function st(now) { if (me !== luot) return; var k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        frog.style.left = (x0 + (x1 - x0) * e) + "em"; frog.style.top = (Y - h * 4 * e * (1 - e)) + "em"; frog.style.transform = "rotate(" + ((x1 > x0 ? 1 : -1) * (14 - 28 * e)).toFixed(1) + "deg)";
        if (k < 1) requestAnimationFrame(st); else { datEch(b); dang = false; K.pop(frog); xong(); } })(t0);
    }
    function theo(muot) {   // khung trượt cho ếch nằm trong tầm nhìn
      if (IN) return; var r = vp.getBoundingClientRect(), f = frog.getBoundingClientRect(), z = vp.offsetWidth ? r.width / vp.offsetWidth : 1;
      var mid = f.left + f.width / 2, lo = r.left + r.width * 0.25, hi = r.left + r.width * 0.62, d = 0;
      if (mid > hi) d = mid - (r.left + r.width * 0.38); else if (mid < lo) d = mid - (r.left + r.width * 0.5);
      if (d) { var to = Math.max(0, vp.scrollLeft + d / (z || 1)); if (muot && vp.scrollTo) vp.scrollTo({ left: to, behavior: "smooth" }); else vp.scrollLeft = to; }
    }
    var msg = el("div.l2-tia-msg"), lui = nut("↶", "l2-t2-lui", function () {
      if (!nhay.length) return; var a = nhay.pop(); a.g.remove(); var tu = pos; pos = a.tu; msg.textContent = ""; sua(); bay(tu, pos, function () { theo(true); });
    });
    lui.setAttribute("aria-label", "lùi lại 1 lần nhảy");
    function sua() { lui.disabled = !nhay.length; svg.setAttribute("aria-label", "tia số, chú ếch đã nhảy " + nhay.length + " lần"); }
    function sai(v) {
      var x = xOf(v) * EM, s = mk("path", { d: "M" + x.toFixed(1) + " " + (Y * EM - 16) + "V" + (Y * EM + 16), stroke: "#E5484D", "stroke-width": 5, "stroke-linecap": "round", "class": "l2-t2-sai" });
      gSai.appendChild(s); setTimeout(function () { s.remove(); }, 650);
      var fi = frog.firstChild; fi.classList.remove("lac"); void fi.getBoundingClientRect(); fi.classList.add("lac"); setTimeout(function () { fi.classList.remove("lac"); }, 500);
      msg.textContent = "Mỗi lần chú ếch nhảy " + B + " ô.";
    }
    var keo = null;
    function cham(e) {
      if (keo && keo.moved) return;
      var r = svg.getBoundingClientRect(); if (!r.width) return;
      var xem = (e.clientX - r.left) / r.width * (parseFloat(svg.style.width) || 1), v = L0 + (xem - PAD) / UE, gan = Math.round(v), dich = pos + B;
      if (gan < L0) return;
      if (Math.abs(v - dich) <= Math.max(0.5, 0.45 / UE)) {
        var tu = pos; pos = dich; can(pos + 2 * B); var g = cung(tu, pos); nhay.push({ tu: tu, g: g }); msg.textContent = ""; sua();
        cuon(); bay(tu, pos, function () { theo(true); });
      } else sai(gan);
    }
    wrap.addEventListener("click", cham);
    /* kéo bằng chuột để trượt tia (màn cảm ứng: vuốt cuộn sẵn) */
    vp.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; keo = { x: e.clientX, s: vp.scrollLeft, moved: false, id: e.pointerId }; });
    K.on(window, "pointermove", function (e) { if (!keo || e.pointerId !== keo.id) return; var r = vp.getBoundingClientRect(), z = vp.offsetWidth ? r.width / vp.offsetWidth : 1, d = e.clientX - keo.x; if (Math.abs(d) > 6) keo.moved = true; if (keo.moved) vp.scrollLeft = keo.s - d / (z || 1); });
    K.on(window, "pointerup", function () { if (keo) setTimeout(function () { keo = null; }, 0); });
    ve(Math.ceil(Math.max(IN ? +P.den || T0 + 10 : Math.max(+P.den || 0, T0 + 3 * B), T0 + 2 * B) / 5) * 5);
    datEch(T0);
    var bar = el("div.l2-t2-bar"); if (!IN) { bar.appendChild(lui); bar.appendChild(msg); }
    card.appendChild(vp); card.appendChild(bar);
    if (IN) card.classList.add("in202"); else vp.style.maxWidth = VIEW + "em";
    sua(); K.host.appendChild(card); var fit202 = K.fit(card, { max: 1.6, min: 0.45 });
    /* #203 (Minh 29/12 "để cho màn hình của ếch dài ngang cái phần chữ ở trên… các con đỡ phải kéo nhiều"): khung tia rộng hết bề ngang vùng hình
       (cỡ chữ / vạch giữ như cũ – thường do chiều cao quyết định), tia vẽ dài thêm cho kín khung. Đt dọc (bề ngang quyết định cỡ) giữ như #202. */
    function rong203() {
      if (IN || !card.isConnected || !K.host) return;
      var hw = K.host.clientWidth, rc = card.getBoundingClientRect(); if (!rc.width || hw < 40) return;
      var k = rc.width / (card.offsetWidth || rc.width), du = (hw - 10 - rc.width) / (k || 1);   // phần còn trống (đơn vị px của thẻ, trước phóng)
      if (Math.abs(du) < 4) return;
      var fs = parseFloat(getComputedStyle(card).fontSize) || 16, moi = Math.max(VIEW, (vp.offsetWidth + du) / fs);
      var can203 = Math.ceil(((moi - 1.4 - PAD) / UE + L0) / 5) * 5; if (can203 > N) ve(can203);
      vp.style.maxWidth = moi.toFixed(2) + "em"; if (fit202) fit202(); cuon();
    }
    setTimeout(function () { rong203(); setTimeout(rong203, 60); cuon(); theo(false); }, 30);
    K.on(window, "resize", function () { setTimeout(rong203, 80); });
    return {
      reset: function (init) { if (init) return; nhay.forEach(function (a) { a.g.remove(); }); nhay = []; pos = T0; msg.textContent = ""; datEch(T0); sua(); vp.scrollLeft = 0; theo(false); }
    };
  }

  Play.style("l2t202", px([
    ".l2-tia202{padding:.7em .9em .45em;display:flex;flex-direction:column;align-items:stretch;gap:.15em;width:max-content;max-width:none}",
    ".l2-t2-vp{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:thin;overscroll-behavior-x:contain;cursor:grab}",
    ".l2-t2-vp.cuon{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 .9em,#000 calc(100% - 1.4em),transparent);mask-image:linear-gradient(90deg,transparent 0,#000 .9em,#000 calc(100% - 1.4em),transparent)}",
    ".l2-t2-wrap{position:relative}.l2-t2-svg{display:block;overflow:visible}.l2-t2-svg .l2-t2-cung path{vector-effect:non-scaling-stroke}",
    ".l2-t2-ech{position:absolute;width:2.2em;height:2.2em;margin-left:-1.1em;margin-top:-2.05em;pointer-events:none;transform-origin:50% 100%;z-index:2}",
    ".l2-t2-ech .l2-tia-ech{display:block;width:100%;height:100%;transform-origin:50% 90%}",
    ".l2-t2-ech .l2-tia-ech.lac{animation:l2t2lac .45s ease-in-out}",
    ".l2-t2-bar{display:flex;align-items:center;gap:.6em;min-height:2.1em;padding-left:.2em}",
    "button.l2-nut.l2-t2-lui{width:1.9em!important;height:1.9em!important;min-width:0!important;min-height:0!important;padding:0!important;border-radius:50%!important;background:#fff!important;color:#361D46!important;border:3px solid #361D46!important;box-shadow:0 2px 0 #361D46!important;font:900 1.05em/1 Nunito,sans-serif;display:flex;align-items:center;justify-content:center;flex:none}",
    "button.l2-nut.l2-t2-lui:disabled{opacity:.35;cursor:default}",
    ".l2-tia202 .l2-tia-msg{font-size:.8em;min-height:0}.l2-tia202.in202 .l2-t2-bar{display:none}"
  ].join("")) + "@keyframes l2t2lac{0%,100%{transform:translateX(0)}20%{transform:translateX(-.18em) rotate(-6deg)}45%{transform:translateX(.18em) rotate(6deg)}70%{transform:translateX(-.1em)}}");
  Play.register("l2_tia", {
    html: true, redo: true,   /* #202: ↻ đưa ếch về chỗ cũ (tia số) */
    build: function (K) {
      var P = K.play, mode = P.mode || "nhay", card = el("div.l2-card.l2-tia"), strip = el("div.l2-tia-day"), cells = [], pos = P.start != null ? P.start : P.tu;
      if (mode === "tia") {   /* #154 phần 2 (M74 C2-6): TRỤC SỐ giấu số – chỉ ghi số đầu; ếch đứng trên một vạch; bấm vạch để đánh dấu khi đếm (không hiện số) */
        var n = P.den - P.tu + 1, tia = el("div.l2-tia2"); tia.style.width = (n * 2.6 + 1.6) + "em"; tia.appendChild(el("div.l2-tia2-truc"));
        lap(n, function (i) {
          var v = el("button.l2-tia2-v", { type: "button", "data-i": i, "aria-label": i ? "vạch" : "vạch số " + P.tu, "aria-pressed": "false" }, el("span.l2-tia2-gach"));
          v.style.left = (0.9 + i * 2.6) + "em";
          if (!i) v.appendChild(el("span.l2-tia2-so", String(P.tu)));
          if (P.tu + i === P.ech) v.appendChild(ico(P.vat || "ech", "l2-tia2-ech"));
          v.addEventListener("click", function () { var on = !v.classList.contains("dau"); v.classList.toggle("dau", on); v.setAttribute("aria-pressed", on ? "true" : "false"); });
          tia.appendChild(v);
        });
        card.appendChild(tia); K.host.appendChild(card); K.fit(card, { max: 1.6, min: 0.4 });
        return {};
      }
      if (mode === "nhay") return tiaNhay202(K);   /* #202: ếch nhảy = tia số, nhảy theo cung */
      var frog = ico(P.vat || "ech", "l2-tia-ech"), msg = el("div.l2-tia-msg");
      function paint() {
        cells.forEach(function (c, i) {
          var v = P.tu + i; c.classList.toggle("co", v === pos); c.classList.toggle("qua", mode === "nhay" && v < pos && (v - P.tu) % P.buoc === 0);
          c.innerHTML = ""; if (v === pos) c.appendChild(frog);
          var show = mode === "the" || v === P.tu; c.appendChild(el("span.l2-tia-so", show ? String(v) : "?"));
        });
      }
      lap(P.den - P.tu + 1, function (i) {
        var c = el("button.l2-tia-c", { type: "button", "data-i": i, "data-v": P.tu + i }); cells.push(c);
        c.addEventListener("click", function () {
          var v = P.tu + i;
          if (mode === "the") { pos = v; paint(); return; }
          if (v === pos + P.buoc) { pos = v; msg.textContent = ""; paint(); } else { c.classList.add("rung"); setTimeout(function () { c.classList.remove("rung"); }, 300); msg.textContent = "Mỗi lần chú ếch nhảy " + P.buoc + " ô."; }
        });
        strip.appendChild(c);
      });
      if (P.cot) { strip.classList.add("bang"); strip.style.gridTemplateColumns = l2Doc177() && P.cot > 10 ? "repeat(10,1.95em)" : "repeat(" + P.cot + ",2.2em)"; }   /* #177: đt dọc bảng tối đa 10 cột như bảng số 1–100 (bộ sinh K07 L1 20 cột thu 0,35) */   /* #173: dãy dài (K07 L1 đếm cách quãng 5, 10: tới 100 ô) → bảng P.cot cột như bảng số 1–100, không tràn ngang */
      else if (mode === "nhay" && window.matchMedia && matchMedia("(max-width: 600px)").matches) {
        strip.classList.add("hai-hang");   // #154: màn hẹp (điện thoại) dãy dài xuống 2 hàng, không tràn
        var nT = P.den - P.tu + 1; strip.style.gridTemplateColumns = "repeat(" + (l2Doc177() ? (nT <= 7 ? nT : Math.ceil(nT / Math.ceil(nT / 7))) : Math.min(nT, 11)) + ",2.2em)";   /* #177: đt dọc ≤ 7 ô / hàng, chia đều (21 ô → 3 × 7, 8 ô → 2 × 4) – trước luôn 11 cột (cả khi chỉ 8 ô), thu 0,53 */
      }
      card.appendChild(strip); paint();
      if (mode === "the") { var bar = el("div.l2-tia-the"); (P.the || ["+1", "−1"]).forEach(function (t) { bar.appendChild(nut(t, "l2-tia-nut", function () { var d = t.charAt(0) === "+" ? 1 : -1; pos = Math.max(P.tu, Math.min(P.den, pos + d)); paint(); })); }); card.appendChild(bar); }
      card.appendChild(msg); K.host.appendChild(card); K.fit(card, { max: 1.6 });
      return {};
    }
  });

  function dongHo(K, quay) {
    {
      var P = K.play, m = quay ? (K.saved != null && K.saved !== "" ? (+K.saved || 0) : 0) : P.phut || 0, touched = quay && K.saved != null && K.saved !== "";
      /* #218 (Minh duyệt lô 215, K35): (a) giờ ban đầu KHÁC giờ cần chỉ (play.phut0 / play.gio0 do bộ sinh chọn); (b) như đồng hồ THẬT – con chỉ quay
         kim phút, kim giờ đi LIỀN theo: play.khop = "lop1" → kim giờ chỉ chạy trong khoảng của giờ cần chỉ (4 giờ 30: từ mốc 4 tới mốc 5; kim phút
         quá vòng thì kim giờ quay lại mốc 4); play.khop = "tudo" (lớp trên) → kim giờ theo tự do (qua vòng là sang giờ khác).
         tm = tổng số phút tính từ 0 giờ của giờ gio0 (tudo) / số phút 0–59 (lop1). Giá trị: số phút (như cũ); tudo mà kim giờ KHÔNG ở giờ cần chỉ → "X giờ Y phút" (chấm sai, cô đọc được).
         Bản in (play.__in): kim giờ đứng đúng chỗ của giờ cần chỉ, không kim phút (con tự vẽ) – như #215. Đề cũ không có khop → như #215. */
      var KHOP = quay && !P.__in && (P.khop === "lop1" || P.khop === "tudo") ? P.khop : "", G0 = (+P.gio0 || +P.gio || 12), tm = 0;
      if (KHOP) {
        var sv = K.saved != null && K.saved !== "" ? String(K.saved) : "", mg = /^(\d+) giờ (\d+) phút$/.exec(sv);
        if (mg) tm = (((+mg[1] - G0) % 12 + 12) % 12) * 60 + (+mg[2]);
        else if (sv !== "") tm = KHOP === "lop1" ? (+sv || 0) : (((+P.gio - G0) % 12 + 12) % 12) * 60 + (+sv || 0);
        else tm = KHOP === "lop1" ? (+P.phut0 || 0) : (+P.phut0 || 0);
        m = ((tm % 60) + 60) % 60;
      }
      function gioKim() { if (KHOP === "lop1") return ((+P.gio || 12) % 12) + m / 60; return (G0 % 12) + tm / 60; }   // vị trí kim giờ (đơn vị giờ)
      function gioNay() { var h = Math.floor(G0 + tm / 60 + 1e-9) % 12; return h === 0 ? 12 : h; }
      var NS = "http://www.w3.org/2000/svg", card = el("div.l2-card.l2-dh"), box = el("div.l2-dh-box"); card.appendChild(box);
      /* #215 (K35 "1 giờ rưỡi" kim giờ đứng đúng số 1 – sai): số phút của giờ cần chỉ đọc từ lời đề (đã ghi rõ trong đề: "7 giờ rưỡi", "10 giờ 45 phút", "5 giờ.") */
      var phutDich = (function () { var t = String(K.q.prompt || ""), x;
        if ((x = /\d+ giờ rưỡi/.exec(t))) return 30; if ((x = /\d+ giờ (\d+) phút/.exec(t))) return +x[1]; if (/\d+ giờ[.?!]?\s*$/.test(t)) return 0; return null; })();
      function pt(a, r) { var t = (a - 90) * Math.PI / 180; return [(110 + r * Math.cos(t)).toFixed(1), (110 + r * Math.sin(t)).toFixed(1)]; }
      function draw() {
        var s = '<svg viewBox="0 0 220 220" class="l2-dh-svg" role="img" aria-label="đồng hồ"><circle cx="110" cy="110" r="104" fill="#fff" stroke="#361D46" stroke-width="5"/>';
        for (var i = 0; i < 60; i++) { var a = pt(i * 6, 98), b = pt(i * 6, i % 5 ? 93 : 88); s += '<path d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" stroke="#361D46" stroke-width="' + (i % 5 ? 1.2 : 2.6) + '" stroke-linecap="round"/>'; }
        for (var n = 1; n <= 12; n++) { var p = pt(n * 30, 73); s += '<g class="l2-dh-num" data-n="' + n + '" style="cursor:pointer"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="#fff" opacity="0"/><text x="' + p[0] + '" y="' + (+p[1] + 8) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#361D46" font-family="Nunito,Arial,sans-serif">' + n + '</text></g>'; }
        var h = KHOP ? gioKim() * 30 : (((P.gio || 0) % 12) + (quay && phutDich != null ? phutDich : m) / 60) * 30, hp = pt(h, 46), mp = pt(m * 6, 80);   /* #215: quay kim phút → kim giờ đứng sẵn ĐÚNG chỗ của giờ cần chỉ (1 giờ rưỡi: giữa 1 và 2), không nhảy theo kim phút; cả bản in */
        s += '<path d="M110 110L' + hp[0] + ' ' + hp[1] + '" stroke="#361D46" stroke-width="9" stroke-linecap="round"/><path class="l2-dh-kim" d="M110 110L' + mp[0] + ' ' + mp[1] + '" stroke="#E5484D" stroke-width="5.5" stroke-linecap="round"/><circle cx="110" cy="110" r="7" fill="#361D46"/>';
        if (quay) { s += '<circle class="l2-dh-dau" cx="' + mp[0] + '" cy="' + mp[1] + '" r="13" fill="#E5484D" opacity=".18"/>'; }
        box.innerHTML = s + "</svg>";
        if (quay) {
          var svg = box.firstChild; svg.style.touchAction = "none";
          box.querySelectorAll(".l2-dh-num").forEach(function (g) { g.addEventListener("click", function (e) { e.stopPropagation(); set((+g.dataset.n * 5) % 60); }); });
        }
      }
      function set(v) {
        v = ((v % 60) + 60) % 60;
        if (KHOP === "tudo") { var d = v - m; if (d > 30) d -= 60; if (d < -30) d += 60; tm += d; tm = ((tm % 720) + 720) % 720; }   // kim phút đi đường ngắn nhất; qua số 12 thì sang giờ kế / giờ trước
        else if (KHOP === "lop1") tm = v;
        m = v; touched = true; draw(); K.changed();
      }
      function ang(e) { var svg = box.firstChild, r = svg.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); return (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360; }
      var down = false;
      if (quay) {
        K.on(box, "pointerdown", function (e) { if (e.target.closest && e.target.closest(".l2-dh-num")) return; down = true; set(Math.round(ang(e) / 6)); });
        K.on(window, "pointermove", function (e) { if (down) set(Math.round(ang(e) / 6)); });
        K.on(window, "pointerup", function () { down = false; });
        card.appendChild(el("div.l2-dh-goi", "Kéo kim đỏ (hoặc bấm số trên mặt đồng hồ)"));
      }
      draw(); K.host.appendChild(card); K.fit(card, { max: 1.5 });
      return quay ? {
        reset: function (initial) { if (!initial) { m = 0; if (KHOP) { tm = +P.phut0 || 0; m = tm % 60; } touched = false; draw(); K.changed(); } },
        getValue: function () { if (KHOP === "tudo" && gioNay() !== ((+P.gio || 12) % 12 || 12)) return gioNay() + " giờ " + m + " phút"; return String(m); }, isComplete: function () { return touched; }
      } : {};
    }
  }
  Play.register("l2_dong_ho", { html: true, build: function (K) { return dongHo(K, false); } });                 // xem: đáp số gõ ở ô lõi
  Play.register("l2_dong_quay", { html: true, answer: true, build: function (K) { return dongHo(K, true); } });   // quay kim: value = số phút

  /* #174 (Minh 24/12 K40 "Cho con nút lấy bi để con lấy thử, nhớ có animation bi bay ra"): nút LẤY THỬ dưới hộp bi.
     Bấm → một viên NGẪU NHIÊN trong hộp nảy lên, bay ra khỏi hộp xuống dải "Con đã lấy thử" (chấm màu), rồi bi trong hộp hiện lại (lấy xong bỏ lại vào hộp).
     Chỉ để con thử – không chấm, không đổi câu trả lời. bi: [{mau, n}] · hopNode: phần tử chứa các viên bi (mỗi viên có data-mau). */
  function layThu(K, hopNode, card) {
    var bar = el("div.l2-thu"), ra = el("div.l2-thu-ra", { "aria-live": "polite" }), dem = 0;
    var bt = nut("Lấy thử 1 viên", "l2-thu-nut", function () {
      var bis = Array.prototype.filter.call(hopNode.querySelectorAll("[data-mau]"), function (b) { return b.style.visibility !== "hidden"; });
      if (!bis.length) return;
      var b = bis[Math.floor(Math.random() * bis.length)], mau = b.getAttribute("data-mau");
      var dot = UI.svg(biSvg(mau), "l2-thu-bi"); dot.setAttribute("data-mau", mau);
      if (++dem > 10) { ra.removeChild(ra.firstChild); dem = 10; }
      ra.appendChild(dot);
      var a = b.getBoundingClientRect(), z = dot.getBoundingClientRect();
      if (!a.width || !z.width || !dot.animate || K.reduced) { pop(K, dot); return; }
      var g = b.cloneNode(true), vw = K.view || document.body; g.classList.add("l2-ghost"); g.style.width = a.width + "px"; g.style.height = a.height + "px"; g.style.position = "fixed"; g.style.left = "0"; g.style.top = "0"; g.style.zIndex = "60"; g.style.pointerEvents = "none";
      document.body.appendChild(g); b.style.visibility = "hidden"; dot.style.visibility = "hidden";
      var tx = z.left + (z.width - a.width) / 2, ty = z.top + (z.height - a.height) / 2, up = Math.min(a.top, z.top) - 70;
      var an = g.animate([{ transform: "translate(" + a.left + "px," + a.top + "px) scale(1)" }, { transform: "translate(" + a.left + "px," + up + "px) scale(1.45)", offset: .45 }, { transform: "translate(" + tx + "px," + ty + "px) scale(1)" }], { duration: 1100, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" });
      var xong = false; function end() { if (xong) return; xong = true; g.remove(); dot.style.visibility = ""; pop(K, dot); setTimeout(function () { b.style.visibility = ""; pop(K, b); }, 250); }
      an.onfinish = end; setTimeout(end, 1600);
    });
    bar.appendChild(bt); bar.appendChild(el("span.l2-thu-nh", "Con đã lấy thử:")); bar.appendChild(ra);
    card.appendChild(bar);
    return { xoa: function () { ra.innerHTML = ""; dem = 0; } };
  }
  function hopBi(K) {
    {
      var P = K.play, q = K.q, mode = P.mode || "chon", card = el("div.l2-card.l2-hb"), sel = K.saved != null && K.saved !== "" ? K.saved : null, them = mode === "them" ? (+K.saved || 0) : 0, touched = K.saved != null && K.saved !== "";
      var choiceOf = {}; (q.choices || []).forEach(function (c) { choiceOf[c.text] = c.id; });
      function biTo(mau, cls) { var s = UI.svg(biSvg(mau), "l2-hb-bi" + (cls ? " " + cls : "")); return s; }
      var groups = [], veF = null;   // #156: ve() của nhánh «thêm» nằm trong khối – giữ tham chiếu cho ↻
      function paint() {
        groups.forEach(function (g) { g.n.classList.toggle("chon", sel === g.id); g.n.setAttribute("aria-pressed", sel === g.id ? "true" : "false"); });
      }
      if (mode === "chon" && P.shape === "wheel") {   // vòng quay: các ô bằng nhau, ô trắng không tính
        var N = P.o.length, R = 96, s = '<svg viewBox="0 0 220 220" class="l2-hb-wheel" role="img" aria-label="vòng quay">';
        P.o.forEach(function (o, i) {
          var a0 = (i * 360 / N - 90) * Math.PI / 180, a1 = ((i + 1) * 360 / N - 90) * Math.PI / 180, x0 = 110 + R * Math.cos(a0), y0 = 110 + R * Math.sin(a0), x1 = 110 + R * Math.cos(a1), y1 = 110 + R * Math.sin(a1);
          s += '<path class="l2-hb-o" data-id="' + (o.id || "") + '" d="M110 110L' + x0.toFixed(1) + " " + y0.toFixed(1) + "A" + R + " " + R + " 0 0 1 " + x1.toFixed(1) + " " + y1.toFixed(1) + 'Z" fill="' + o.mau + '" stroke="#361D46" stroke-width="3" stroke-linejoin="round" style="cursor:pointer"/>';
        });
        s += '<path d="M110 106L110 20" stroke="#361D46" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="110" r="9" fill="#361D46"/></svg>';
        var w = el("div.l2-hb-wrap"); w.innerHTML = s; card.appendChild(w);
        var svg = w.firstChild, ids = {};
        svg.querySelectorAll(".l2-hb-o").forEach(function (pth) { var id = pth.getAttribute("data-id"); if (!id) return; (ids[id] = ids[id] || []).push(pth); pth.addEventListener("click", function () { pick(id); }); });
        Object.keys(ids).forEach(function (id) { groups.push({ id: id, n: { classList: { toggle: function (c, on) { ids[id].forEach(function (p) { p.setAttribute("stroke-width", on ? "8" : "3"); p.style.filter = on ? "drop-shadow(0 0 4px #361D46)" : ""; }); } }, setAttribute: function () {} } }); });
        card.appendChild(el("div.l2-hb-leg", (P.chu || []).map(function (c) { return el("span.l2-hb-ghi", biTo(c.mau), c.ten); })));
      } else if (mode === "chon") {
        var row = el("div.l2-hb-hop");
        P.nhom.forEach(function (g) {
          var n = el("button.l2-hb-g", { type: "button", "data-id": g.id, "aria-label": "nhóm bi " + g.ten, "aria-pressed": "false" });
          lap(g.n, function () { var bb = biTo(g.mau); bb.setAttribute("data-mau", g.mau); n.appendChild(bb); }); n.addEventListener("click", function () { pick(g.id); }); row.appendChild(n); groups.push({ id: g.id, n: n });
        });
        card.appendChild(el("div.l2-hb-vo", row));
        if (P.thu) var thuA = layThu(K, row, card);   /* #174 K40 */
      } else {   // them
        var hop = el("div.l2-hb-vo.hop"), cur = P.hop, mau = P.them.mau;
        function ve() {
          hop.innerHTML = ""; var inner = el("div.l2-hb-trong.codinh"), TOI = cur.reduce(function (a, g) { return a + g.n; }, 0) + (P.them.max || 12);   // #156 luật 27
          inner.style.gridTemplateColumns = "repeat(8,1.7em)"; inner.style.gridTemplateRows = "repeat(" + Math.ceil(TOI / 8) + ",1.7em)";
          cur.forEach(function (g) { lap(g.n, function () { inner.appendChild(biTo(g.mau)); }); });
          lap(them, function () { var b = el("button.l2-hb-them", { type: "button", "aria-label": "lấy bi vừa thêm ra" }, biTo(mau, "them")); b.addEventListener("click", function () { if (them > 0) { them--; ve(); K.changed(); } }); inner.appendChild(b); });
          hop.appendChild(inner);
        }
        ve(); veF = ve; card.appendChild(hop);
        var add = el("button.l2-hb-add", { type: "button", "aria-label": "thêm một bi " + P.them.ten }, biTo(mau), el("span", "Thêm bi " + P.them.ten));
        add.addEventListener("click", function () { if (them < (P.them.max || 12)) { them++; touched = true; ve(); K.changed(); } });
        card.appendChild(el("div.l2-hb-khay", add));
      }
      function pick(id) { sel = id; touched = true; paint(); K.changed(); }
      paint(); K.host.appendChild(card); K.fit(card, { max: 1.6 });
      return {
        reset: function (initial) { if (!initial) { sel = null; them = 0; touched = false; if (veF) veF(); if (thuA) thuA.xoa(); paint(); K.changed(); } },
        getValue: function () { return mode === "them" ? String(them) : sel; },
        isComplete: function () { return mode === "them" ? touched : sel != null; }
      };
    }
  }
  Play.register("l2_hop_bi", { html: true, answer: true, build: hopBi });
  Play.register("l2_hop_bi_xem", { html: true, redo: true, build: function (K) { var K2 = Object.create(K); K2.saved = null; K2.changed = function () {}; var a = hopBi(K2); return { reset: a.reset }; } });   // #156 luật 26: ↻   // #154: thêm / bớt bi chỉ để thử – đáp số gõ ở ô lõi ("Cần ít nhất … bi đỏ")

  Play.register("l2_boc", {   /* #154 phần 2 (M74 C4-6): chỉ vẽ hộp; con chọn số rồi bấm Bốc → từng vật bay ra (bốc ngẫu nhiên – thí nghiệm),
                                 KHÔNG có chữ "chắc chắn / chưa chắc chắn" (luật 14). Đáp số gõ ở ô lõi. */
    html: true, redo: "lai",   /* #156 luật 26 */
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-boc"), all = [], n = 1, res = el("div.l2-boc-ra"), cnt = el("span.l2-boc-so", "1");
      P.mau.forEach(function (c, i) { lap(c.n, function () { all.push(i); }); });
      var tot = all.length;
      function bocra() {
        res.innerHTML = ""; var a = all.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
        a.slice(0, n).forEach(function (m, k) { var p = ico(P.vat || "but_chi", "l2-boc-ico bay"); p.style.background = P.mau[m].mau; p.style.animationDelay = k * 220 + "ms"; res.appendChild(p); });
      }
      var bar = el("div.l2-boc-bar", nut("−", "l2-boc-tru", function () { n = Math.max(1, n - 1); cnt.textContent = n; res.innerHTML = ""; }), cnt, nut("+", "l2-boc-cong", function () { n = Math.min(tot, n + 1); cnt.textContent = n; res.innerHTML = ""; }), nut("Bốc", "l2-boc-go", bocra));
      card.appendChild(el("div.l2-boc-hop", ico(P.hop || "hop_dong", "l2-boc-hopico"))); card.appendChild(bar); card.appendChild(res); K.host.appendChild(card); K.fit(card, { max: 1.5 });
      return {};
    }
  });

  function px(css) { return css.replace(/(^|\})\s*([^{}@][^{}]*)\{/g, function (m, a, sel) { return a + sel.split(",").map(function (s) { s = s.trim(); return s.indexOf(".play-doc") === 0 ? s : "div.play-doc " + s; }).join(",") + "{"; }); }
  Play.style("l2b0", "@keyframes l2rung{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}");
  /* ---- #151 (M71) kéo thả khám phá · vali số · thẻ hình ---- */
  function keoTha(node, targetSel, onDrop) {   // kéo bằng chuột / chạm; không kéo (di < 8px) thì để sự kiện click chạy như thường
    node.style.touchAction = "none";
    node.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      var x0 = e.clientX, y0 = e.clientY, ghost = null, moved = false;
      function mv(ev) {
        if (!moved && Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 8) return;
        if (!moved) { moved = true; ghost = node.cloneNode(true); ghost.style.cssText = "position:fixed;pointer-events:none;z-index:9999;opacity:.85;width:" + node.offsetWidth + "px;height:" + node.offsetHeight + "px"; document.body.appendChild(ghost); node.classList.add("keo"); }
        ghost.style.left = ev.clientX - node.offsetWidth / 2 + "px"; ghost.style.top = ev.clientY - node.offsetHeight / 2 + "px";
      }
      function up(ev) {
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        if (!moved) return;
        if (ghost) ghost.remove(); node.classList.remove("keo"); node._daKeo = true; setTimeout(function () { node._daKeo = false; }, 50);
        var t = document.elementFromPoint(ev.clientX, ev.clientY); t = t && t.closest(targetSel); if (t) onDrop(t);
      }
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
  }

  Play.register("l2_xep", {   /* #156 luật 27: kho là lưới CỐ ĐỊNH đủ chỗ cho mọi vật (chỗ trống giữ nguyên), mỗi hàng có số chỗ cố định
                                 (= số vật chia đều + 2); hàng đầy thì không nhận thêm (rung). Khung không co / giãn khi kéo. */
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-xep.codinh" + (innerWidth > innerHeight ? ".ngang" : "")), pool = el("div.l2-xep-kho"), rows = el("div.l2-xep-hangs"), cnt = lap(P.hang, function () { return 0; }), left = P.tong;
      var CAP = Math.ceil(P.tong / P.hang) + 2, KC = Math.min(P.tong, P.kho_cot || 12);
      pool.style.gridTemplateColumns = "repeat(" + KC + ",1.7em)"; pool.style.gridTemplateRows = "repeat(" + Math.ceil(P.tong / KC) + ",1.7em)";
      function vat(c) { return ico(P.vat || "cay", "l2-xep-ico" + (c ? " " + c : "")); }
      function paint() {
        pool.innerHTML = ""; rows.innerHTML = "";
        lap(P.tong, function (k) {
          if (k >= left) { pool.appendChild(el("span.l2-xep-v.rong")); return; }
          var b = el("button.l2-xep-v", { type: "button", "aria-label": "kéo vào một hàng" }, vat());
          keoTha(b, ".l2-xep-h", function (t) { put(+t.dataset.i, t); });
          b.addEventListener("click", function () { if (!b._daKeo) { var i = cnt.indexOf(Math.min.apply(null, cnt)); put(i, null); } });
          pool.appendChild(b);
        });
        lap(P.hang, function (i) {
          var h = el("div.l2-xep-h", { "data-i": i, "aria-label": "hàng " + (i + 1) }); h.style.gridTemplateColumns = "repeat(" + CAP + ",1.7em)";
          lap(cnt[i], function () { var v = el("button.l2-xep-v.da", { type: "button", "aria-label": "trả về kho" }, vat()); v.addEventListener("click", function () { cnt[i]--; left++; paint(); }); h.appendChild(v); });
          rows.appendChild(h);
        });
      }
      function put(i, t) { if (left <= 0) return; if (cnt[i] >= CAP) { if (t) { t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake"); } return; } cnt[i]++; left--; paint(); }
      paint(); card.appendChild(pool); card.appendChild(rows);
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.3 });
      return {};
    }
  });

  Play.register("l2_vali", {   /* vali có 3 bánh xe số: bấm ▲ ▼ từng bánh để thử. #154 (M74 C4-8): bánh xe CHỈ có các chữ số đề cho (play.so); không dòng "mật mã đang thử" */
    html: true, redo: "lai",   /* #156 luật 26 */
    build: function (K) {
      var SO = (K.play.so || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).map(String), d = [0, 0, 0], card = el("div.l2-card.l2-vali"), wheels = el("div.l2-vali-the");
      function paint() { wheels.innerHTML = ""; d.forEach(function (v, i) { wheels.appendChild(el("div.l2-vali-b", nut("▲", "l2-vali-len", function () { d[i] = (d[i] + 1) % SO.length; paint(); }), el("div.l2-vali-so", { "data-i": i }, SO[v]), nut("▼", "l2-vali-xuong", function () { d[i] = (d[i] + SO.length - 1) % SO.length; paint(); }))); }); }
      var vo = el("div.l2-vali-vo", el("div.l2-vali-quai"), el("div.l2-vali-than", wheels, el("div.l2-vali-khoa")));
      paint(); card.appendChild(vo);
      K.host.appendChild(card); K.fit(card, { max: 1.5 });
      return {};
    }
  });

  Play.register("l2_the_hinh", {   /* chọn thẳng một trong vài hình (thẻ hình xếp ngang, không A/B/C) – value = id lựa chọn */
    html: true, answer: true,
    build: function (K) {
      var q = K.q, sel = K.saved != null && K.saved !== "" ? K.saved : null, row = el("div.l2-th" + (K.play.ngang ? ".ngang" : "")), bt = {};   // #156 M75 B4-C2: ngang = một hàng
      (q.choices || []).forEach(function (c) {
        var b = el("button.l2-th-c", { type: "button", "data-id": c.id, "aria-pressed": "false" }); b.innerHTML = c.svg || ""; bt[c.id] = b;
        b.addEventListener("click", function () { sel = c.id; paint(); K.changed(); }); row.appendChild(b);
      });
      function paint() { Object.keys(bt).forEach(function (k) { bt[k].classList.toggle("chon", sel === k); bt[k].setAttribute("aria-pressed", sel === k ? "true" : "false"); }); }
      paint(); K.host.appendChild(row); K.fit(row, { max: 1.3, min: 0.4 });
      return { reset: function (i) { if (!i) { sel = null; paint(); K.changed(); } }, getValue: function () { return sel; }, isComplete: function () { return sel != null; } };
    }
  });
  /* ===== 💻 #154 phần 2 · cơ chế mới theo M74 (Duyệt khuôn lớp 2) =====
       l2_la_bai    thẻ dạng LÁ BÀI chữ nhật đứng (như Matific), chạm chọn một / nhiều lá – value như tap / choice (M74 C1-7)
       l2_gap_khay  khay mẫu a vật; bấm + để thêm khay GIỐNG HỆT, − để bớt; ô khay trống giữ chỗ (khung cố định) – phụ trợ (M74 C2-2)
       l2_may1      MỘT máy số chạy: thẻ đi trên băng chuyền vào máy, máy rung, thẻ ra mang "?" (không lộ số) – phụ trợ (M74 C2-10)
       l2_dien_bien diễn biến toán đố bằng ANIMATION (vd 7 con gà, bác đến, 3 con theo bác đi mất) + nút ↻ Xem lại – phụ trợ (luật 18)
       l2_o_ten     ô có TÊN (○1, ○2) xuất hiện ở nhiều phép tính; kéo thẻ vào một ô → mọi ô cùng tên hiện số đó (drag_place, M74 C4-5) */
  Play.register("l2_la_bai", {
    html: true, answer: true,
    build: function (K) {
      var q = K.q, multi = !!q.multiple, sv = K.saved, sel = multi ? (Array.isArray(sv) ? sv.slice() : []) : (sv != null && sv !== "" ? sv : null), row = el("div.l2-lb"), bt = {};
      function on(id) { return multi ? sel.indexOf(id) >= 0 : sel === id; }
      (q.choices || []).forEach(function (c) {
        var b = el("button.l2-lb-c", { type: "button", "data-id": c.id, "aria-pressed": "false", "aria-label": "lá bài " + c.text }, el("span.l2-lb-so", c.text));
        b.addEventListener("click", function () { if (multi) { var i = sel.indexOf(c.id); if (i >= 0) sel.splice(i, 1); else sel.push(c.id); } else sel = c.id; paint(); K.changed(); });
        bt[c.id] = b; row.appendChild(b);
      });
      function paint() { Object.keys(bt).forEach(function (k) { bt[k].classList.toggle("chon", on(k)); bt[k].setAttribute("aria-pressed", on(k) ? "true" : "false"); }); }
      paint(); K.host.appendChild(row); K.fit(row, { max: 1.7, min: 0.4 });
      return {
        reset: function (i) { if (!i) { sel = multi ? [] : null; paint(); K.changed(); } },
        getValue: function () { return multi ? sel.slice().sort() : sel; },
        isComplete: function () { return multi ? sel.length > 0 : sel != null; }
      };
    }
  });

  /* #209 (Minh 29/12 tối K20): "Animation thêm khay hay thêm táo? → gấp lên là THÊM TÁO, không cần thêm khay" · giảm: "không cần ý khay, chỉ để táo và cho táo move away".
     · gấp (play.dau ≤ 1): Khay thứ nhất có a quả; Khay thứ hai (khung cố định, MAX chỗ) – bấm "+ Thêm táo" → a quả táo bay từ khay thứ nhất xuống khay thứ hai
       (mỗi lần một nhóm a quả, xếp gọn từng nhóm), "− Bớt táo" bỏ nhóm cuối. Không số đếm.
     · giảm (play.dau > 1): KHÔNG khay – dau nhóm, mỗi nhóm a quả, đứng sẵn; bấm "Bán bớt" → nhóm cuối đi khỏi tranh (trượt sang phải, mờ dần), chỗ trống giữ nguyên;
       còn một nhóm thì thôi. ↻ (luật 26, dựng lại cảnh) → đủ táo như lúc đầu. */
  Play.register("l2_gap_khay", {
    html: true, redo: "lai",   /* #156 luật 26 */
    build: function (K) {
      var P = K.play, A = Math.max(1, +P.a || 1), DAU = Math.max(1, P.dau || 1), MAX = Math.max(P.max || 5, DAU), VAT = P.vat || "ngoi_sao", card = el("div.l2-card.l2-gk.gk209" + (innerWidth < 600 ? ".doc" : ""));
      var C = A <= 3 ? A : Math.ceil(Math.sqrt(A));   // nhóm a quả xếp gọn: ≤ 3 quả một hàng, nhiều hơn thì gần vuông
      function nhom(cls) { var g = el("div.l2-gk-nh" + (cls || "")); g.style.gridTemplateColumns = "repeat(" + C + ",1.35em)"; lap(A, function () { g.appendChild(ico(VAT, "l2-gk-ico")); }); return g; }
      if (DAU <= 1) {
        var n = 0, k1 = el("div.l2-gk-k.dau"), k2 = el("div.l2-gk-k2"), cho = [];
        k1.appendChild(nhom());
        k2.style.gridTemplateColumns = "repeat(" + (innerWidth < 600 ? 3 : Math.min(MAX, 5)) + ",auto)";   // đt dọc: 3 chỗ một hàng, tên khay ở trên → táo to hơn
        lap(MAX, function () { var o = el("div.l2-gk-cho"); o.style.minWidth = (C * 1.45) + "em"; o.style.minHeight = (Math.ceil(A / C) * 1.45) + "em"; k2.appendChild(o); cho.push(o); });
        var paint = function (moi) { cho.forEach(function (o, i) { if (i < n && !o.firstChild) { var g = nhom(moi ? ".bay" : ""); o.appendChild(g); } if (i >= n && o.firstChild) o.innerHTML = ""; o.classList.toggle("co", i < n); }); tru.disabled = n <= 0; cong.disabled = n >= MAX; };
        card.appendChild(el("div.l2-gk-hang", el("span.l2-gk-ten", "Khay thứ nhất"), k1));
        card.appendChild(el("div.l2-gk-hang", el("span.l2-gk-ten", "Khay thứ hai"), k2));
        var tru = nut("− Bớt táo", "l2-gk-tru", function () { if (n > 0) { n--; paint(); } }), cong = nut("+ Thêm táo", "l2-gk-cong", function () { if (n < MAX) { n++; paint(true); } });
        card.appendChild(el("div.l2-gk-bar", tru, cong)); paint();
      } else {
        var con = DAU, dong = el("div.l2-gk-giam"), gs = [];
        lap(DAU, function () { var g = nhom(); dong.appendChild(g); gs.push(g); });
        card.appendChild(dong);
        var ban = nut("Bán bớt", "l2-gk-tru", function () { if (con <= 1) return; con--; gs[con].classList.add("di"); ban.disabled = con <= 1; });
        card.appendChild(el("div.l2-gk-bar", ban));
      }
      K.host.appendChild(card); K.fit(card, { max: 1.6 });
      return {};
    }
  });
  Play.style("l2gk209", px([
    ".gk209 .l2-gk-hang{display:flex;align-items:center;gap:.6em;align-self:stretch}.gk209 .l2-gk-ten{font-weight:800;color:#361D46;min-width:5.6em;font-size:.85em}",
    ".gk209.doc{padding-top:1.5em}.gk209.doc .l2-gk-hang{flex-direction:column;align-items:flex-start;gap:.2em}.gk209.doc .l2-gk-giam{flex-wrap:wrap;justify-content:center;max-width:12em}",
    ".gk209 .l2-gk-k.dau{width:auto;height:auto;min-height:2.4em;padding:.3em .6em}",
    ".gk209 .l2-gk-k2{display:grid;gap:.35em;padding:.35em .5em;border:3px solid #B07A4E;background:#F6E3C8;border-radius:12px;min-height:2.4em}",
    ".gk209 .l2-gk-cho{display:flex;align-items:center;justify-content:center;border:2px dashed rgba(176,122,78,.35);border-radius:8px}.gk209 .l2-gk-cho.co{border-color:transparent}",
    ".gk209 .l2-gk-nh{display:grid;gap:.1em;justify-content:center}.gk209 .l2-gk-nh.bay{animation:l2bocra .45s cubic-bezier(.3,.7,.4,1) both}",
    ".gk209 .l2-gk-giam{display:flex;gap:1.1em;align-items:center;padding:.4em .6em}",
    ".gk209 .l2-gk-giam .l2-gk-nh{transition:transform .9s ease-in,opacity .9s ease-in}.gk209 .l2-gk-giam .l2-gk-nh.di{transform:translateX(4em);opacity:0;pointer-events:none}",
    ".gk209 .l2-nut:disabled{opacity:.4;cursor:default}"
  ].join("")));

  /* #156 luật 30 – máy số dùng chung: băng chuyền ngang tầm thân máy chạy xuyên qua các máy; thẻ số chạy trên băng ĐI VÀO máy (khuất trong máy)
     rồi CHUI RA phía bên kia với số mới; nhiều máy thì vào–ra từng máy; cuối băng là ô kết quả (?). Vẻ ngoài: thân máy bo tròn, đèn, ống kính, bảng tên phép.
     cfg: { vao, ra, may:[{phep, nguoc}], giua:[số sau từng máy] (mặc định "?"), lat (máy tính ngược: bấm máy → lật mặt sau, mũi tên đổi chiều, thẻ đứng yên) } */
  function mayBang(K, cfg) {
    var M = cfg.may, N = M.length, EM = { pad: 4.2, w: 6.2, gap: 3.6 }, W = EM.pad * 2 + N * EM.w + (N - 1) * EM.gap, lat = M.map(function () { return false; }), t = [], alive = true;
    var card = el("div.l2-card.l2-mb"), san = el("div.l2-mb-san"); san.style.width = W + "em";
    san.appendChild(el("div.l2-mb-bang"));
    function xMay(i) { return EM.pad + i * (EM.w + EM.gap); }
    var muis = [];   // mũi tên trên băng: trước máy 1, giữa các máy, sau máy cuối (cạnh ô kết quả)
    lap(N + 1, function (k) { var x = k === 0 ? EM.pad / 2 : k === N ? xMay(N - 1) + EM.w + EM.pad / 2 : xMay(k - 1) + EM.w + EM.gap / 2; var m = el("span.l2-mb-mui", "➜"); m.style.left = x + "em"; san.appendChild(m); muis.push(m); });
    var the = el("div.l2-mb-the", String(cfg.vao)); san.appendChild(the);
    var dau = el("div.l2-mb-o.dau", String(cfg.vao)), cuoi = el("div.l2-mb-o.cuoi", String(cfg.ra != null ? cfg.ra : "?"));
    dau.style.left = "0em"; cuoi.style.left = (W - EM.pad + 0.4) + "em"; san.appendChild(dau); san.appendChild(cuoi);
    var mays = M.map(function (m, i) {
      var b = el(cfg.lat ? "button.l2-mb-may" : "div.l2-mb-may", cfg.lat ? { type: "button", "data-i": i, "aria-label": "lật máy" } : {},
        el("span.l2-mb-den"), el("span.l2-mb-kinh"), el("span.l2-mb-phep", m.phep), el("span.l2-mb-cua.trai"), el("span.l2-mb-cua.phai"), el("span.l2-mb-chan.trai"), el("span.l2-mb-chan.phai"));
      b.style.left = xMay(i) + "em";
      if (cfg.lat) b.addEventListener("click", function () { lat[i] = !lat[i]; ve(); chay(); });
      san.appendChild(b); return b;
    });
    function ve() {
      mays.forEach(function (b, i) { b.classList.toggle("lat", lat[i]); b.querySelector(".l2-mb-phep").textContent = lat[i] ? M[i].nguoc : M[i].phep; b.setAttribute("aria-pressed", lat[i] ? "true" : "false"); });
      muis.forEach(function (m, k) { m.classList.toggle("nguoc", lat[Math.min(k, N - 1)]); });   // mũi tên trái máy k và mũi tên cạnh ô kết quả đổi chiều theo máy lật
    }
    function dat(x, chu, ms) { the.style.transition = ms ? "transform " + ms + "ms linear" : "none"; the.style.transform = "translateX(" + x + "em)"; if (chu != null) the.textContent = chu; }
    function sau(ms, f) { t.push(setTimeout(function () { if (alive) f(); }, ms)); }
    var V = 0.13;   // giây / em
    function chay() {
      t.forEach(clearTimeout); t = [];
      var dung = cfg.lat && lat.some(Boolean);
      dat(0, String(cfg.vao), 0); the.classList.toggle("an", false);
      if (dung || K.play.__in || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { the.classList.add("an"); return; }   // #213: bản in – thẻ không chạy, ô đầu / ô cuối hiện sẵn   // đã lật: thẻ đứng yên (ô đầu vẫn hiện)
      var tm = 500, x = 0;
      M.forEach(function (m, i) {
        var vao = xMay(i) + EM.w / 2 - 1.2, ra = xMay(i) + EM.w + 0.2;
        (function (x0, vao, ra, i) {
          sau(tm, function () { dat(vao, null, (vao - x0) * V * 1000); });
          tm += (vao - x0) * V * 1000;
          sau(tm, function () { the.textContent = i === N - 1 ? String(cfg.ra != null ? cfg.ra : "?") : String((cfg.giua || [])[i] != null ? cfg.giua[i] : "?"); mays[i].classList.add("nhay"); });
          sau(tm + 450, function () { mays[i].classList.remove("nhay"); });
          sau(tm + 150, function () { dat(ra, null, (ra - vao) * V * 1000); });
          tm += 150 + (ra - vao) * V * 1000;
        })(x, vao, ra, i);
        x = ra;
      });
      var het = W - EM.pad + 0.4;
      sau(tm, function () { dat(het, null, (het - x) * V * 1000); });
      tm += (het - x) * V * 1000;
      sau(tm, function () { the.classList.add("an"); if (K.pop) K.pop(cuoi); });
      if (cfg.lat) sau(tm + 1600, chay);   // máy tính ngược: chưa lật thì thẻ chạy lại liên tục
    }
    card.appendChild(san); K.host.appendChild(card); K.fit(card, { max: 1.7, min: 0.4 }); ve();
    sau(0, chay);
    return { reset: function (init) { if (init) return; lat = lat.map(function () { return false; }); ve(); chay(); }, destroy: function () { alive = false; t.forEach(clearTimeout); } };
  }
  Play.register("l2_may1", {   /* #156: một máy (gấp / giảm, cộng / trừ) – mẫu chung mayBang */
    html: true, redo: true,
    build: function (K) { var P = K.play; return mayBang(K, { vao: P.vao, ra: P.ra != null ? P.ra : "?", may: [{ phep: P.phep }] }); }
  });
  Play.register("l2_may", {   /* #156: nhiều máy nối nhau trên một băng chuyền – mẫu chung mayBang */
    html: true, redo: true,
    build: function (K) { var P = K.play; return mayBang(K, { vao: P.vao, ra: P.ra, giua: P.giua, may: (P.ops || []).map(function (o) { return { phep: o }; }) }); }
  });

  Play.register("l2_dien_bien", {   /* #156 (M75 B4-C1): mở câu / bấm ↻ → bác và 7 gà HIỆN NGAY tại chỗ (không mờ dần, không đi vào),
                                       dừng một chút rồi bác dắt 3 gà đi khỏi tranh. ↻ là nút chung góc trên trái (luật 26). */
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-db.tuc"), san = el("div.l2-db-san"), t = [];
      /* #174 rà lỗi lặp K24 "nhanh quá con không đếm được": gà đi khỏi tranh TỪNG CON một (cách nhau 0,6 s) thay vì gần như cùng lúc */
      lap(P.n, function (i) { var v = ico(P.vat || "ga", "l2-db-vat" + (i >= P.n - (P.di || 0) ? " l2-db-di" : "")); v.style.left = (4 + i * (64 / Math.max(1, P.n - 1))) + "%"; v.style.transitionDelay = (P.n - 1 - i) * 600 + "ms"; san.appendChild(v); });
      san.appendChild(ico(P.nguoi || "bac_nong_dan", "l2-db-nguoi"));
      card.appendChild(san);
      /* #174 (Minh 24/12 K25 "Phép tính hợp câu chuyện, rồi kể chuyện ra"): tranh động KỂ CHUYỆN – dưới tranh hiện lần lượt từng câu (play.ke),
         câu 1 lúc mở tranh, câu 2 khi bác dắt gà đi. Không có play.ke → tự kể theo số (P.n, P.di, vật). */
      var TEN = { ga: "con gà", vit: "con vịt", de: "con dê", bo: "con bò", lon: "con lợn", cuu: "con cừu" }, tv = TEN[P.vat || "ga"] || "con vật";
      var ke = P.ke || ["Trong sân có " + P.n + " " + tv + ".", "Bác nông dân dắt " + (P.di || 0) + " " + tv + " đi."];
      var truyen = el("div.l2-db-ke", { "aria-live": "polite" }), c1 = el("p.l2-db-cau", ke[0]), c2 = el("p.l2-db-cau.cho", ke[1] || "");
      truyen.appendChild(c1); if (ke[1]) truyen.appendChild(c2); card.appendChild(truyen);
      K.host.appendChild(card); K.fit(card, { max: 1.6 });
      void card.offsetWidth; card.classList.remove("tuc");
      if (P.__in) {   /* #213 (D120): bản in – không có hoạt hình: hiện đủ hai câu chuyện; con vật sắp đi theo bác vẽ mờ, có mũi tên về phía bác */
        c2.classList.remove("cho"); Array.prototype.forEach.call(san.querySelectorAll(".l2-db-di"), function (v) { v.style.opacity = ".45"; v.style.transition = "none"; });
        var mt = el("span.l2-db-mui213", "➜"); mt.style.cssText = "position:absolute;left:74%;bottom:28%;font-size:2.2em;color:#361D46;font-weight:800"; san.appendChild(mt);
      }
      else if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { card.classList.add("b2"); c2.classList.remove("cho"); }
      else { t.push(setTimeout(function () { card.classList.add("b2"); }, 1600)); t.push(setTimeout(function () { c2.classList.remove("cho"); }, 1900 + (P.di || 1) * 600)); }
      return { destroy: function () { t.forEach(clearTimeout); } };
    }
  });

  var OTEN = { vuong: '<svg class="l2-oten-k" viewBox="0 0 60 60" aria-hidden="true"><rect x="4" y="4" width="52" height="52" rx="6" fill="#fff" stroke="#361D46" stroke-width="4"/></svg>',
    tam_giac: '<svg class="l2-oten-k" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4L57 55H3Z" fill="#fff" stroke="#361D46" stroke-width="4" stroke-linejoin="round"/></svg>' };
  Play.register("l2_o_ten", {
    html: true, answer: true,
    build: function (K) {
      if (K.q.figure && K.q.figure.svg) { var fg = el("div.l2-card.l2-fig", UI.svg(K.q.figure.svg, "l2-figsvg")); fg.style.padding = ".5em .8em"; K.host.appendChild(fg); K.fit(fg, { max: 1.8 }); }   /* #157: hình bảng / dữ liệu phía trên */
      var q = K.q, P = K.play, box = el("div.l2-card.l2-dongs.l2-oten-dongs"), khay = el("div.l2-khay"), nodes = {}, val = {}, ten = {}, sel = null, saved = K.saved || {}, items = q.items || [], chips = {};
      var hinhO = {}, vua = null;   // #156 luật 29: s.hinh = "vuong" | "tam_giac" · #180 vua: thẻ vừa chạm-đặt {id, sid, t}
      (q.slots || []).forEach(function (s) { nodes[s.id] = []; ten[s.id] = s.label || ""; hinhO[s.id] = s.hinh || (s.label === "△" ? "tam_giac" : "vuong"); val[s.id] = saved[s.id] && saved[s.id][0] || null; });
      /* #203 (Minh 29/12 "Với a bằng mấy thì 8 × a = 48": viết số ở dòng dưới, ô trả lời đặt sát chữ a cho rõ ô đó là của a): câu "Với a = □ thì …"
         hiện thành 2 dòng: "Với a bằng mấy thì 8 × a − 12 = 44?" rồi dòng dưới "a = □" (ô sát chữ a). Chỉ đổi cách hiện, dữ liệu / chấm / bản in giữ nguyên. */
      var DONG = (P.dong || []).reduce(function (acc, d) {
        var m = d.length === 3 && typeof d[0] === "string" && /^Với ([a-z]) = $/.exec(d[0]) && d[1] && typeof d[1] === "object" && typeof d[2] === "string" && /^( và ([a-z]) = (\d+))? thì (.+)$/.exec(d[2]);
        if (!m) { acc.push(d); return acc; }
        var bien = /^Với ([a-z])/.exec(d[0])[1]; acc.push(["Với " + (m[2] ? m[2] + " = " + m[3] + ", " : "") + bien + " bằng mấy thì " + m[4] + "?"]); acc.push([{ chu203: bien + " =" }, d[1]]); return acc;
      }, []);
      DONG.forEach(function (d) {
        var line = el("div.l2-pt"); if (d[0] && d[0].chu203) { line.classList.add("sat203"); line.appendChild(el("span", d[0].chu203)); d = d.slice(1); }
        d.forEach(function (tk) {
          if (tk && typeof tk === "object") {
            var n = el("span.l2-oten.h-" + (hinhO[tk.o] || "vuong"), { "data-drop": tk.o, role: "button", "aria-label": "ô " + ten[tk.o] }); nodes[tk.o].push(n); line.appendChild(n);
            /* #203 luật L3: ô đã có thẻ → kéo thẻ ra khỏi ô (thả ra ngoài / về khay → ô trống, thẻ về khay; thả vào ô khác → đổi chỗ). Chạm ô như cũ. */
            var bam = function () {
              var v = vua && Date.now() - vua.t < 3000 && val[vua.sid] === vua.id ? vua : null; vua = null;   /* #180: chạm thẻ rồi chạm ô → đặt vào ô đó (không gỡ) */
              if (v && v.sid === tk.o) return;
              if (v) { var cu = val[tk.o]; val[tk.o] = v.id; val[v.sid] = cu || null; sel = null; paint(); K.changed(); nodes[tk.o].forEach(function (m) { pop(K, m); }); return; }
              if (val[tk.o]) { val[tk.o] = null; paint(); K.changed(); } else { sel = sel === tk.o ? null : tk.o; paint(); } };
            dragChip(K, n, { ghost203: true, tap: bam, khi: function () { return !!val[tk.o]; },
              ghostTu: function () { return chips[val[tk.o]] || null; },   /* #209: kéo ra → thẻ số tròn (như ở khay) đi theo tay, ô trống ngay lúc nhấc */
              batDau: function () { nodes[tk.o].forEach(function (m) { m.classList.add("keo-ra"); }); },
              xong: function () { nodes[tk.o].forEach(function (m) { m.classList.remove("keo-ra"); }); },
              drop: function (tg) { var a = val[tk.o]; if (!a) return; var to = tg.dataset.drop; if (to === tk.o) return;
                if (to && nodes[to]) { var cu2 = val[to]; val[to] = a; val[tk.o] = cu2 || null; nodes[to].forEach(function (m) { pop(K, m); }); } else val[tk.o] = null; vua = null; sel = null; paint(); K.changed(); },
              ra: function () { var a = val[tk.o]; if (a) { val[tk.o] = null; vua = null; sel = null; paint(); K.changed(); if (chips[a]) pop(K, chips[a]); } } });
          } else line.appendChild(el("span", String(tk)));
        });
        box.appendChild(line);
      });
      function used(id) { return Object.keys(val).some(function (k) { return val[k] === id; }); }
      function firstEmpty() { var ks = Object.keys(val); for (var i = 0; i < ks.length; i++) if (!val[ks[i]]) return ks[i]; return null; }
      function put(id, sid) { if (!sid || !nodes[sid]) return; val[sid] = id; sel = null; paint(); K.changed(); nodes[sid].forEach(function (n) { pop(K, n); }); }
      items.forEach(function (it) {
        var c = chip(it.text, "so", { "data-id": it.id, "aria-label": "thẻ " + it.text }); chips[it.id] = c; khay.appendChild(c);
        dragChip(K, c, { tap: function () { if (!used(it.id)) { var to = sel || firstEmpty(); put(it.id, to); vua = to ? { id: it.id, sid: to, t: Date.now() } : null; } }, drop: function (tg) { vua = null; if (!used(it.id)) put(it.id, tg.dataset.drop); } });
      });
      function paint() {
        Object.keys(nodes).forEach(function (sid) {
          var it = items.filter(function (x) { return x.id === val[sid]; })[0];
          nodes[sid].forEach(function (n) { n.innerHTML = OTEN[hinhO[sid]] || OTEN.vuong; n.classList.toggle("co", !!it); n.classList.toggle("chon", sel === sid); n.appendChild(el("span.l2-oten-so", it ? it.text : "")); });
        });
        Object.keys(chips).forEach(function (id) { var u = used(id); chips[id].classList.toggle("used", u); chips[id].disabled = u; });
      }
      khay.dataset.drop = "__khay"; K.ans.appendChild(box); K.bottom.appendChild(khay); paint();
      return {
        reset: function (i) { if (!i) { Object.keys(val).forEach(function (k) { val[k] = null; }); sel = null; paint(); K.changed(); } },
        getValue: function () { var o = {}; Object.keys(val).forEach(function (k) { o[k] = val[k] ? [val[k]] : []; }); return o; },
        isComplete: function () { return Object.keys(val).every(function (k) { return !!val[k]; }); }
      };
    }
  });

  /* ===== 💻 #153 · cơ chế lấy từ Công cụ FA (thiet-ke/khuon-cau/tu-cong-cu-fa/KIEM-KE.csv) =====
     Trong đề KHÔNG có "Bước tiếp": đồ vật có sẵn, con tự kéo / bấm để hiểu tình huống (nháp, không đếm hộ, không hiện số đếm),
     đáp số gõ ở ô lõi – trừ 3 cảnh bấm thẳng vào chỗ trả lời (l2_fa_gach, l2_fa_nha, l2_fa_hang: value = id).
       l2_fa_canh  vật chuyển giữa các vùng (bờ ↔ ao, cành ↔ bay đi…) – FA L1.18, L1.26, L2.27, L2.28
       l2_fa_ghep  hai hàng đồ vật, con ghép đôi từng cặp; cặp xếp thẳng cột, phần thừa lộ ra – FA L1.10, L2.3, L2.27 Hơn kém
       l2_fa_thang cầu thang, con bấm cho con vật leo từng bậc – FA L2.27 Cần thêm (sóc leo cầu thang)
       l2_fa_gach  bảng gạch ô ✗ / ✓ + câu gợi ý tô được – FA L2.30 Bảng gạch ô
       l2_fa_nha   ngôi nhà bí mật: gạch nhà không đúng, chạm nhà đúng – FA L2.30 Ngôi nhà bí mật (hỏi – đáp)
       l2_fa_lat   máy tính ngược: bấm từng máy để lật phép tính ngược – FA L2.30 Máy tính ngược (đế máy sát băng chuyền, M71-1)
       l2_fa_hang  hàng con vật, cờ ở bạn đầu hàng, chạm bạn thứ n – FA L1.28 Số thứ tự
       l2_fa_bang  băng chấm hai số hạng, kéo thêm chấm vào số hạng – FA L2.34 Tổng, hiệu thay đổi thế nào
       l2_fa_day   dãy hình lớn dần: con tự xây hình tiếp theo từng ô – FA L4.2 Nhìn hình */
  function faIco(P, id, cls) { return P.ve && P.ve[id] ? UI.svg(P.ve[id], "l2-ico " + cls) : ico(id, cls); }

  Play.register("l2_fa_canh", {
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-fa-canh.codinh"), obj = [], row = el("div.l2-fa-vungs" + (innerWidth < 600 ? ".doc" : ""));
      P.vung.forEach(function (v, z) { lap(v.n, function () { obj.push({ z: z, vat: v.vat || P.vat }); }); });
      var TOT = obj.length, VC = P.vung_cot || Math.max(3, Math.ceil(Math.sqrt(TOT * 1.3))), VR = Math.ceil(TOT / VC);   // #156 luật 27: mỗi vùng đủ chỗ cho MỌI vật, cỡ không đổi
      var boxes = P.vung.map(function (v, z) { var b = el("div.l2-fa-vung" + (v.nen ? ".nen-" + v.nen : ""), { "data-z": z }); row.appendChild(b); return b; });
      function paint() {
        boxes.forEach(function (b, z) {
          b.innerHTML = ""; b.appendChild(el("div.l2-fa-vten", P.vung[z].ten)); var tr = el("div.l2-fa-vtrong.luoi"); tr.style.gridTemplateColumns = "repeat(" + VC + ",1.8em)"; tr.style.gridTemplateRows = "repeat(" + VR + ",1.8em)";
          obj.forEach(function (o) {
            if (o.z !== z) return;
            var bt = el("button.l2-fa-v", { type: "button", "aria-label": "chuyển sang chỗ khác" }, faIco(P, o.vat, "l2-fa-ico"));
            bt.addEventListener("click", function () { if (bt._daKeo) return; o.z = (o.z + 1) % P.vung.length; paint(); });
            keoTha(bt, ".l2-fa-vung", function (t) { o.z = +t.dataset.z; paint(); });
            tr.appendChild(bt);
          });
          b.appendChild(tr);
        });
      }
      paint(); card.appendChild(row);   // #156 luật 25: dòng chỉ cách bấm (nếu có) là play.hd dưới hình
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return {};
    }
  });

  Play.register("l2_fa_ghep", {
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, H = P.hang, card = el("div.l2-card.l2-fa-ghep"), grid = el("div.l2-fa-gg"), cap = [], sel = null;
      function capOf(r, i) { for (var k = 0; k < cap.length; k++) if (cap[k][r] === i) return k; return -1; }
      function tap(r, i) {
        var k = capOf(r, i);
        if (k >= 0) { cap.splice(k, 1); sel = null; }
        else if (sel && sel.r !== r) { var c = []; c[sel.r] = sel.i; c[r] = i; cap.push(c); sel = null; }
        else sel = sel && sel.r === r && sel.i === i ? null : { r: r, i: i };
        paint();
        /* #202: quả vừa chạm lắc một cái; vừa thành cặp → cả hai quả cùng nảy */
        var moi = cap.length && capOf(r, i) === cap.length - 1 ? cap[cap.length - 1] : null, lac = moi ? [[0, moi[0]], [1, moi[1]]] : [[r, i]];
        lac.forEach(function (x) { var b = grid.querySelector('.l2-fa-gc[data-r="' + x[0] + '"][data-i="' + x[1] + '"]'); if (b) { b.classList.add("lac202"); setTimeout(function () { b.classList.remove("lac202"); }, 520); } });
      }
      function cell(r, i) {
        var b = el("button.l2-fa-gc" + (capOf(r, i) >= 0 ? ".cap" : "") + (sel && sel.r === r && sel.i === i ? ".chon" : ""), { type: "button", "data-r": r, "data-i": i, "aria-label": "ghép đôi" }, faIco(P, H[r].vat, "l2-fa-ico"));
        b.addEventListener("click", function () { if (!b._daKeo) tap(r, i); });
        if (r === 0) keoTha(b, '.l2-fa-gc[data-r="1"]', function (t) { var j = +t.dataset.i; if (capOf(0, i) < 0 && capOf(1, j) < 0) { sel = { r: 0, i: i }; tap(1, j); } });
        return b;
      }
      /* #180 (RA-HOC-SINH-179 #8): đt dọc (< 600 px) – mỗi bạn MỘT KHUNG riêng (khung của bạn trên ở trên, bạn dưới ở dưới; tối đa 8 vật một dòng,
         xếp lưới cố định nên không "vỡ hàng" lộn xộn) và KHÔNG DỒN CHỖ khi ghép: vật đứng yên tại chỗ, cặp vừa ghép đổi màu xanh + cùng số nhỏ
         (1, 2, 3…) trên hai vật → ngón tay không bị vật "chạy" mất. Vật ≥ 44 px. Máy rộng giữ cách cũ (cặp thẳng cột, phần thừa lộ ra). */
      var HEP = innerWidth < 600;
      if (HEP) card.classList.add("hep1");
      /* #181 (Minh chốt 25/12, 180-9 ⭐): đt DỌC – tên bạn đứng bên trái khung, mỗi khung tối đa 6 vật / dòng (vật ~44 px, khít khung) →
         câu 12 quả: 4 dòng vừa khung cảnh ~180 px (trước 8 / dòng + tên ở trên → thu còn 33 px). */
      var DT181 = HEP && innerHeight > innerWidth;
      if (DT181) card.classList.add("dt181");
      function paintHep() {
        grid.innerHTML = ""; grid.style.gridTemplateColumns = DT181 ? "auto auto" : "auto";
        [0, 1].forEach(function (r) {
          var le = el("div.l2-fa-gle.h" + r + ".mot"); le.style.gridTemplateColumns = DT181 ? "repeat(" + Math.min(6, Math.max(H[0].n, H[1].n)) + ",1.88em)" : "repeat(" + Math.min(8, Math.max(H[0].n, H[1].n)) + ",2.3em)";
          grid.appendChild(el("div.l2-fa-gten", H[r].ten));
          lap(H[r].n, function (i) { var b = cell(r, i), k = capOf(r, i); if (k >= 0) b.appendChild(el("span.l2-fa-gso", String(k + 1))); le.appendChild(b); });
          grid.appendChild(le);
        });
      }
      function paint() {   // cặp đã ghép: thẳng cột (lưới) · chưa ghép: mỗi hàng một khoảng cách khác nhau, không thẳng cột (không lộ phần hơn)
        /* #187 (duyệt 26/12 K03-L1 "8 quả trông dài gần bằng 12 quả"): hàng dưới cách .5em (trước 1,1em) – vẫn lệch cột, nhưng hàng ít vật trông ngắn hơn */
        if (HEP) return paintHep();
        grid.innerHTML = ""; grid.style.gridTemplateColumns = "auto" + (cap.length ? " repeat(" + cap.length + ",1.9em)" : "") + " auto";
        [0, 1].forEach(function (r) {
          grid.appendChild(el("div.l2-fa-gten", H[r].ten));
          cap.forEach(function (c) { grid.appendChild(cell(r, c[r])); });
          var le = el("div.l2-fa-gle.h" + r + (innerWidth < 600 ? ".hep" : "")); lap(H[r].n, function (i) { if (capOf(r, i) < 0) le.appendChild(cell(r, i)); }); grid.appendChild(le);
          if (r === 0) { grid.appendChild(el("span")); cap.forEach(function () { grid.appendChild(el("span.l2-fa-gnoi.co")); }); grid.appendChild(el("span")); }
        });
      }
      paint(); card.appendChild(grid);
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return {};
    }
  });
  /* #202 (Minh 28/12 23:32 "Bài quả cam hơn bao nhiêu, phải cho cam rung lắc chứ"): gợi ý goiY195 (1 quả hàng trên + 1 quả hàng dưới, như Minh dặn 27/12)
     lắc MẠNH, rõ hơn (nghiêng ±14°, nảy lên) thay cho rung 8° khó thấy; mỗi lần chạm một quả → quả đó lắc một cái, ghép xong một cặp → cả hai quả nảy. */
  Play.style("l2fa202", px([
    ".l2-fa-ghep .l2-fa-gc.pl-goiy{animation:none}.l2-fa-ghep .l2-fa-gc.pl-goiy .l2-fa-ico{animation:l2fa202 1.5s ease-in-out infinite;transform-origin:50% 85%}",
    ".l2-fa-ghep .l2-fa-gc[data-r=\"1\"].pl-goiy .l2-fa-ico{animation-delay:.75s}",
    ".l2-fa-ghep .l2-fa-gc.lac202 .l2-fa-ico{animation:l2fa202b .5s ease-in-out;transform-origin:50% 85%}"
  ].join("")) + "@keyframes l2fa202{0%,52%,100%{transform:rotate(0) translateY(0)}8%{transform:rotate(-14deg) translateY(-.12em)}18%{transform:rotate(13deg) translateY(-.2em)}28%{transform:rotate(-9deg) translateY(-.06em)}38%{transform:rotate(6deg)}46%{transform:rotate(-2deg)}}"
    + "@keyframes l2fa202b{0%,100%{transform:rotate(0) scale(1)}20%{transform:rotate(-15deg) scale(1.12)}45%{transform:rotate(13deg) scale(1.12)}70%{transform:rotate(-7deg) scale(1.05)}}"
    + "@media (prefers-reduced-motion: reduce){.l2-fa-ghep .l2-fa-gc .l2-fa-ico{animation:none!important}}");

  Play.register("l2_fa_thang", {
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, cur = P.da, card = el("div.l2-card.l2-fa-thang"), st = el("div.l2-fa-tbac");
      function paint() {
        st.innerHTML = "";
        lap(P.bac, function (k) {
          var n = k + 1, b = el("div.l2-fa-tb" + (n <= P.da ? ".da" : ""), { "data-n": n }); b.style.height = (0.5 + n * 0.42) + "em";
          if (n === cur) b.appendChild(faIco(P, P.vat || "soc", "l2-fa-tcon"));
          if (n === P.bac) b.appendChild(el("span.l2-fa-tnha", { "aria-label": P.dich || "nhà" }, ico("nha_nho", "l2-fa-tnhaico")));   // #156 M75 FA-C3
          st.appendChild(b);
        });
      }
      paint(); card.appendChild(st);
      card.appendChild(el("div.l2-fa-tnut", nut("▼ Xuống 1 bậc", "l2-fa-xuong", function () { if (cur > 1) { cur--; paint(); } }), nut("▲ Leo lên 1 bậc", "l2-fa-len", function () { if (cur < P.bac) { cur++; paint(); } })));
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return {};
    }
  });

  Play.register("l2_fa_gach", {
    html: true, answer: true,
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-fa-gach"), tb = el("div.l2-fa-gb"), st = {}, VAO = ["", "x", "v"];
      if (K.saved) st[P.hoi + ":" + K.saved] = "v";
      var goi = el("div.l2-fa-goi"); (P.goi || []).forEach(function (g) { var b = el("button.l2-fa-goic", { type: "button" }, g); b.addEventListener("click", function () { b.classList.toggle("to"); }); goi.appendChild(b); });
      function value() { var v = P.cot.filter(function (c) { return st[P.hoi + ":" + c.id] === "v"; }); return v.length === 1 ? v[0].id : null; }
      function paint() {
        tb.innerHTML = ""; tb.style.gridTemplateColumns = "auto repeat(" + P.cot.length + ",3.2em)"; tb.appendChild(el("span"));
        P.cot.forEach(function (c) { tb.appendChild(el("div.l2-fa-gh", faIco(P, c.vat, "l2-fa-ghico"), el("span", c.ten))); });
        P.hang.forEach(function (h, r) {
          tb.appendChild(el("div.l2-fa-gten" + (r === P.hoi ? ".hoi" : ""), h));
          P.cot.forEach(function (c) {
            var k = r + ":" + c.id, s = st[k] || "", b = el("button.l2-fa-go" + (s ? "." + s : ""), { type: "button", "data-k": k, "aria-label": "ô " + h + " – " + c.ten }, s === "x" ? "✗" : s === "v" ? "✓" : "");
            b.addEventListener("click", function () { st[k] = VAO[(VAO.indexOf(st[k] || "") + 1) % 3]; paint(); K.changed(); });
            tb.appendChild(b);
          });
        });
      }
      paint(); card.appendChild(el("div.l2-fa-2c" + (innerWidth > innerHeight ? ".ngang" : ""), goi, tb)); card.appendChild(el("div.l2-fa-hd", "Bấm một ô: lần 1 gạch ✗, lần 2 đánh ✓, lần 3 xoá"));
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return { reset: function (i) { if (!i) { st = {}; paint(); K.changed(); } }, getValue: value, isComplete: function () { return value() != null; } };
    }
  });

  function nhaSvg(n) {
    var s = '<svg viewBox="0 0 90 92"><g ' + S + '>';
    if (n.khoi) s += '<rect x="58" y="10" width="11" height="22" fill="#B07A4E"/>';
    s += '<path d="M6 44L45 10L84 44Z" fill="' + n.mai + '"/><rect x="14" y="44" width="62" height="42" fill="#FFF3DE"/><rect x="38" y="60" width="15" height="26" fill="#B07A4E"/>';
    s += n.cua === "tron" ? '<circle cx="26" cy="60" r="7" fill="#8CC8F0"/>' : '<rect x="19" y="53" width="14" height="14" fill="#8CC8F0"/>';
    return s + '</g></svg>';
  }
  Play.register("l2_fa_nha", {
    html: true, answer: true,
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-fa-nha"), row = el("div.l2-fa-nhs"), sel = K.saved || null, gach = {}, bt = {};
      var goi = el("div.l2-fa-goi"); (P.goi || []).forEach(function (g) { var b = el("button.l2-fa-goic", { type: "button" }, g); b.addEventListener("click", function () { b.classList.toggle("to"); }); goi.appendChild(b); });
      P.nha.forEach(function (n) {
        var w = el("div.l2-fa-nh"), b = el("button.l2-fa-nhb", { type: "button", "data-id": n.id, "aria-label": "chọn nhà này" }); b.innerHTML = nhaSvg(n); bt[n.id] = { b: b, w: w };
        b.addEventListener("click", function () { sel = n.id; paint(); K.changed(); });
        var x = nut("✗", "l2-fa-nhx", function () { gach[n.id] = !gach[n.id]; paint(); }); x.setAttribute("aria-label", "gạch nhà này");
        w.appendChild(b); w.appendChild(x); row.appendChild(w);
      });
      function paint() { Object.keys(bt).forEach(function (k) { bt[k].b.classList.toggle("chon", sel === k); bt[k].w.classList.toggle("gach", !!gach[k]); }); }
      paint(); card.appendChild(el("div.l2-fa-2c" + (innerWidth > innerHeight ? ".ngang" : ""), goi, row)); card.appendChild(el("div.l2-fa-hd", "Bấm ✗ để gạch nhà không phải · chạm vào ngôi nhà đúng"));
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return { reset: function (i) { if (!i) { sel = null; gach = {}; paint(); K.changed(); } }, getValue: function () { return sel; }, isComplete: function () { return sel != null; } };
    }
  });

  Play.register("l2_fa_lat", {   /* #156 (M75 FA-C6): mẫu máy chung (luật 30) – chưa lật: thẻ ? chạy xuyên các máy ra 17; bấm máy → máy lật (phép ngược),
                                    mũi tên cạnh máy đó đổi chiều, thẻ đứng yên; ↻ góc trên trái (luật 26) */
    html: true, redo: true,
    build: function (K) { var P = K.play; return mayBang(K, { vao: P.vao, ra: P.ra, may: P.may, lat: true }); }
  });
  Play.register("l2_fa_lat_cu", {
    html: true,
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-fa-lat"), row = el("div.l2-fa-lrow"), lat = P.may.map(function () { return false; });
      function paint() {
        row.innerHTML = ""; row.appendChild(el("div.l2-fa-lthe.vao", P.vao));
        P.may.forEach(function (m, i) {
          row.appendChild(el("span.l2-fa-lmui", lat[i] ? "←" : "→"));
          var b = el("button.l2-fa-lmay" + (lat[i] ? ".lat" : ""), { type: "button", "data-i": i, "aria-label": "lật máy" }, el("span.l2-fa-lden"), el("span.l2-fa-lten", "Máy"), el("span.l2-fa-lphep", lat[i] ? m.nguoc : m.phep));
          b.addEventListener("click", function () { lat[i] = !lat[i]; paint(); });
          row.appendChild(b);
        });
        row.appendChild(el("span.l2-fa-lmui", "→")); row.appendChild(el("div.l2-fa-lthe.ra", P.ra));
      }
      paint(); card.appendChild(row); card.appendChild(el("div.l2-fa-lbang")); card.appendChild(el("div.l2-fa-hd", "Bấm vào một máy để lật máy"   /* #154 luật 14: không nói sẵn cách giải */));
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return {};
    }
  });

  Play.register("l2_fa_hang", {
    html: true, answer: true,
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-fa-hang"), row = el("div.l2-fa-hrow"), sel = K.saved || null, bt = {};
      /* #203 (Minh 29/12 "vẽ cái cửa cho đẹp, không chỉ chữ cửa lớp + mũi tên hướng các bạn đi về phía cửa"): vẽ cửa lớp (khung, cánh cửa, ô kính, tay nắm, biển "Lớp học")
         + mũi tên dài dưới hàng chỉ về phía cửa. */
      var cua = el("div.l2-fa-hcua"); cua.setAttribute("aria-label", "cửa lớp");
      cua.appendChild(UI.svg('<svg viewBox="0 0 64 112"><g ' + S + '><rect x="4" y="22" width="56" height="88" rx="3" fill="#8A5A3B"/><rect x="11" y="28" width="42" height="82" rx="2" fill="#C98B5B"/>' +
        '<rect x="17" y="35" width="30" height="22" rx="2" fill="#BFE6F5"/><path d="M32 35V57M17 46H47" fill="none" stroke-width="2.2"/><rect x="17" y="64" width="30" height="36" rx="2" fill="#B97B4D" stroke-width="2.2"/>' +
        '<circle cx="45" cy="84" r="3.2" fill="#FCB515"/><rect x="8" y="3" width="48" height="16" rx="4" fill="#FFF7E6"/></g>' +
        '<text x="32" y="15.5" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-size="11" font-weight="900" fill="#361D46">Lớp học</text></svg>', "l2-fa-hcuai"));
      cua.appendChild(el("span.l2-fa-hcuat", "Cửa lớp"));
      row.appendChild(cua);
      P.vat.forEach(function (v, i) {
        var id = String(i + 1), b = el("button.l2-fa-hb", { type: "button", "data-id": id, "aria-label": "chọn bạn này" });
        if (i === 0) b.appendChild(el("span.l2-fa-hco", UI.svg('<svg viewBox="0 0 30 34"><g ' + S + '><path d="M6 32V3" fill="none"/><path d="M6 4H26L21 10L26 16H6Z" fill="#E5484D"/></g></svg>', "l2-fa-hcoi")));
        b.appendChild(faIco(P, v, "l2-fa-hico")); bt[id] = b;
        b.addEventListener("click", function () { sel = id; paint(); K.changed(); });
        row.appendChild(b);
      });
      function paint() { Object.keys(bt).forEach(function (k) { bt[k].classList.toggle("chon", sel === k); }); }
      var mui = el("div.l2-fa-hmui"); mui.setAttribute("aria-hidden", "true");
      mui.appendChild(UI.svg('<svg viewBox="0 0 400 28" preserveAspectRatio="none"><path d="M392 14H22" fill="none" stroke="#F28C1B" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 0"/><path d="M30 3L10 14L30 25" fill="none" stroke="#F28C1B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>', "l2-fa-hmuii"));
      paint(); card.appendChild(row); card.appendChild(mui); card.appendChild(el("div.l2-fa-hd", "Các bạn đi về phía cửa lớp, bạn cầm cờ đi đầu"));
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return { reset: function (i) { if (!i) { sel = null; paint(); K.changed(); } }, getValue: function () { return sel; }, isComplete: function () { return sel != null; } };
    }
  });

  Play.register("l2_fa_bang", {   /* #156 (M75 FA-C8): hàng trên là phép tính (ô số hạng 1 + ô số hạng 2 = ô tổng); băng chấm của MỖI số hạng nằm ngay DƯỚI ô số đó;
                                     khay "thêm 3" dưới băng thứ nhất; bấm (hoặc kéo) chấm ở khay → vào băng thứ nhất, bấm chấm thêm trên băng → về khay. Khung cố định. */
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-fa-bang.codinh"), g = el("div.l2-fa-bg"), bA = el("div.l2-fa-bbang.a", { "data-bang": 1 }), bB = el("div.l2-fa-bbang.b"), khay = el("div.l2-fa-bkhay"), m = 0;
      function cham(cls, on) { var b = el("button.l2-fa-bc." + cls, { type: "button", "aria-label": "chấm" }); if (on) b.addEventListener("click", function () { if (!b._daKeo) on(); }); else b.disabled = true; return b; }
      function rows(n) { return Math.ceil(n / 10); }
      bA.style.height = (rows(P.a + P.them) * 1.32 + 0.1) + "em"; bB.style.height = (rows(P.b) * 1.32 + 0.1) + "em";
      function paint() {
        bA.innerHTML = ""; bB.innerHTML = "";
        lap(P.a, function () { bA.appendChild(cham("a")); });
        lap(m, function () { bA.appendChild(cham("t", function () { m--; paint(); })); });
        lap(P.b, function () { bB.appendChild(cham("b")); });
        khay.innerHTML = ""; khay.appendChild(el("span.l2-fa-bnhan", P.nhan_khay || ("thêm " + P.them)));
        var o = el("div.l2-fa-bkhayo");
        lap(P.them, function (k) { if (k < P.them - m) { var c = cham("t", function () { m++; paint(); }); keoTha(c, ".l2-fa-bbang.a", function () { m++; paint(); }); o.appendChild(c); } else o.appendChild(el("span.l2-fa-bc.rong")); });
        khay.appendChild(o);
      }
      g.appendChild(el("div.l2-fa-bso", String(P.a))); g.appendChild(el("div.l2-fa-bdau", "+")); g.appendChild(el("div.l2-fa-bso", String(P.b))); g.appendChild(el("div.l2-fa-bdau", "=")); g.appendChild(el("div.l2-fa-bso.tong", String(P.tong != null ? P.tong : P.a + P.b)));
      g.appendChild(bA); g.appendChild(el("span")); g.appendChild(bB); g.appendChild(el("span")); g.appendChild(el("span"));
      g.appendChild(khay);
      paint(); card.appendChild(g);
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return {};
    }
  });

  Play.register("l2_fa_day", {   /* #156 (M75 FA-C9): lưới cố định: hàng 1 = các hình (đáy thẳng hàng, cao đủ cho P.max ô), hàng 2 = "Hình n" thẳng hàng,
                                    hàng 3 = nút + ô dưới hình con xây; ô con thêm cùng cỡ, cùng cột như ô có sẵn; không khung nét đứt; ↻ */
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, card = el("div.l2-card.l2-fa-day.codinh"), g = el("div.l2-fa-dg"), xay = lap(P.them, function () { return 0; }), NC = P.dau.length + P.them;
      g.style.gridTemplateColumns = "repeat(" + NC + ",auto)";
      function cot(n, on) { var c = el("div.l2-fa-dcot"); c.style.height = (P.max * 1.05 + 0.2) + "em"; lap(n, function () { var o = el(on ? "button.l2-fa-do.moi" : "span.l2-fa-do", on ? { type: "button", "aria-label": "bỏ ô" } : {}); if (on) o.addEventListener("click", on); c.appendChild(o); }); return c; }
      function paint() {
        g.innerHTML = "";
        P.dau.forEach(function (n) { g.appendChild(cot(n)); });
        xay.forEach(function (n, j) { g.appendChild(cot(n, function () { xay[j]--; paint(); })); });
        lap(NC, function (i) { g.appendChild(el("span.l2-fa-dten", "Hình " + (i + 1))); });
        P.dau.forEach(function () { g.appendChild(el("span")); });
        xay.forEach(function (n, j) { g.appendChild(nut("+ ô", "l2-fa-dthem", function () { if (xay[j] < P.max) { xay[j]++; paint(); } })); });
      }
      paint(); card.appendChild(g);
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return {};
    }
  });

  Play.style("l2s156", px([
    ".l2-tui-luoi{display:grid;gap:.6em .8em;justify-content:center}",
    ".l2-gt-ban{display:grid;grid-template-columns:repeat(2,auto);gap:.8em 1.6em;padding:.8em 1.2em;background:#2E7D5B;border-color:#1F5A41}",
    ".l2-gt-cap{display:flex;align-items:center;gap:.4em}.l2-gt-cong{font:900 1.5em Nunito,sans-serif;color:#fff}",
    ".l2-gt-the,.l2-gt-o .l2-chip.gt,.l2-gt-tay .l2-chip.gt{position:relative;display:inline-flex;align-items:center;justify-content:center;width:3.4em;height:4.6em;border-radius:.45em;background:#fff;border:3px solid #361D46;box-shadow:0 3px 0 #361D46;font:900 1.35em Nunito,sans-serif;color:#361D46;padding:0;box-sizing:border-box}",
    ".l2-gt-the i{position:absolute;left:.25em;top:.15em;font:900 .5em Nunito,sans-serif;font-style:normal;color:#E5484D}.l2-gt-the b{font-weight:900}",
    ".l2-gt-o{display:inline-flex;align-items:center;justify-content:center;width:3.4em;height:4.6em;font-size:1.35em;border-radius:.45em;border:3px dashed rgba(255,255,255,.75);box-sizing:border-box;background:rgba(255,255,255,.12)}",
    ".l2-gt-o.next{border-color:#FCB515;box-shadow:0 0 0 4px rgba(252,181,21,.35)}.l2-gt-o.full{border:0;background:none}.l2-gt-o .l2-chip.gt{font-size:1em}",
    ".l2-gt-tay{gap:.6em}.l2-gt-tay .l2-chip.gt{font-size:1.15em;background:#FFF8E6}.l2-gt-tay .l2-chip.gt.used{opacity:.2}",
    "@media (max-width:600px){.l2-gt-ban{grid-template-columns:auto!important}.l2-gt-tay .l2-chip.gt{width:2.9em;height:3.9em;font-size:1em}}",   /* đt: mỗi cặp một hàng, thẻ trong tay nhỏ lại */
    ".l2-thu{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:.4em .6em;margin-top:.5em;max-width:24em}.l2-thu-nut{background:#FCB515;color:#361D46;border:3px solid #361D46;border-radius:2em;font:900 .95em Nunito,sans-serif;padding:.35em 1em;box-shadow:0 3px 0 #361D46;cursor:pointer;touch-action:manipulation}",
    ".l2-thu-nut:active{transform:translateY(2px);box-shadow:0 1px 0 #361D46}.l2-thu-nh{font:800 .8em Nunito,sans-serif;color:#361D46;opacity:.75}.l2-thu-ra{display:flex;gap:.2em;min-height:1.4em;min-width:6em;flex-wrap:wrap}.l2-thu-bi{width:1.3em;height:1.3em}",
    ".l2-thu-card{padding:.5em 1em}.l2-thu-nhan{font:900 .95em Nunito,sans-serif;color:#361D46;text-align:center}.l2-thu-hop{display:grid!important;grid-template-columns:repeat(6,auto);gap:.25em;justify-content:center;padding:.3em .5em}",
    ".l2-roi-cho{visibility:hidden}.l2-roi{animation:l2roi .75s cubic-bezier(.3,.6,.4,1) both}@keyframes l2roi{0%{translate:0 -1.1em;opacity:0}60%{opacity:1}100%{translate:0 0;opacity:1}}.l2-card.l2-tranh.co-roi{overflow:hidden}",
    ".l2-roi-dem{position:absolute;right:-.5em;top:-.6em;min-width:1.3em;height:1.3em;border-radius:.65em;background:#FCB515;color:#361D46;font:900 .75em/1.3em Nunito,sans-serif;text-align:center;border:2px solid #361D46}",
    "@media (prefers-reduced-motion:reduce){.l2-roi{animation:none}}",
    ".l2-tui-to.kin{cursor:pointer;touch-action:manipulation}.l2-tui-to.kin .l2-tui-trong{visibility:hidden}.l2-tui-to.kin.mo .l2-tui-trong{visibility:visible}.l2-tui-to.kin.mo{background:#FFF8EC;box-shadow:0 0 0 4px #FCB515}",
    ".l2-tui-dong{position:absolute;inset:1.2em 0 0;display:flex;align-items:center;justify-content:center;font:900 1.7em Nunito,sans-serif;color:#B98A4E}.l2-tui-to.kin.mo .l2-tui-dong{display:none}",
    ".l2-tranh .l2-nho{width:1.1em;height:1.1em}.l2-mang-hop.l2-tui-luoi{display:grid;flex-wrap:nowrap}",
    ".l2-hb-trong.codinh{display:grid;gap:0;max-width:none;justify-content:center;align-content:start}",
    ".l2-card.l2-oten-dongs{font-size:1.2em;align-items:center;padding:.4em 1em}.l2-oten-dongs .l2-oten{border:0;border-radius:0;background:none;width:2.2em;height:2.2em}",
    "@media (min-width:601px){div.play-doc .l2-fa-ghep .l2-fa-gle{flex-wrap:nowrap;max-width:none}}",
    ".l2-xep.codinh.ngang,.l2-chia.moi.codinh.ngang{flex-direction:row;align-items:flex-start;gap:1.2em}",
    "@media (min-width:601px){div.play-doc .l2-th.ngang{flex-wrap:nowrap;width:36em}.l2-th.ngang .l2-th-c{flex:0 0 11.5em}}",
    ".l2-tui-to.hop{border-radius:.45em;background:#FFF3DE;padding-top:.45em;height:4.6em}.l2-tui-to.hop .l2-tui-nut{display:none}",
    ".l2-tui-to{position:relative;display:flex;align-items:center;justify-content:center;width:5.2em;height:5.4em;padding:1.3em .45em .45em;background:#F6E3C6;border:3px solid #361D46;border-radius:1.1em 1.1em 1.6em 1.6em;box-sizing:border-box;font:inherit;color:inherit}",
    ".l2-tui-nut{position:absolute;top:-.55em;left:50%;width:1.6em;height:1.1em;margin-left:-.8em;background:#E9C99A;border:3px solid #361D46;border-radius:.5em .5em .2em .2em}",
    ".l2-tui-trong{display:grid;gap:.08em;justify-items:center;align-content:center;width:100%}.l2-tui-trong .l2-ico{width:1.25em;height:1.25em}",
    ".l2-chia.moi.codinh{display:flex;flex-direction:column;align-items:center;gap:.8em}.l2-chia.moi .l2-chia-kho{display:grid;gap:.1em;justify-content:center}",
    ".l2-chia-tuis{display:grid;gap:.9em .7em;justify-content:center}.l2-chia-t{cursor:pointer}.l2-chia-t.mo{border-color:#FCB515;box-shadow:0 0 0 3px #FFE29A}.l2-chia-t.day{background:#E2F4EC}.l2-chia-t.rung{animation:l2rung .3s}",
    ".l2-xep.codinh{display:flex;flex-direction:column;align-items:center;gap:.7em}.l2-xep.codinh .l2-xep-kho{display:grid;gap:.08em;justify-content:center}",
    ".l2-xep.codinh .l2-xep-hangs{display:flex;flex-direction:column;gap:.25em}.l2-xep.codinh .l2-xep-h{display:grid;grid-auto-rows:1.7em;height:1.9em;min-height:0;border:2.5px dashed #B9A9C7;border-radius:12px;padding:.1em .3em;gap:0;box-sizing:content-box}",
    ".l2-xep.codinh .l2-xep-v,.l2-chia.moi .l2-chia-v{width:1.7em;height:1.7em;min-width:0;min-height:0;padding:0;margin:0;display:flex;align-items:center;justify-content:center;background:none;border:0}.l2-xep-v.rong,.l2-chia-v.rong{visibility:hidden}",
    ".l2-xep.codinh .l2-xep-ico,.l2-chia.moi .l2-chia-kho .l2-chia-ico{width:1.5em;height:1.5em}",
    ".l2-fa-vtrong.luoi{display:grid;gap:0}.l2-fa-canh.codinh .l2-fa-vung{min-width:0;max-width:none;min-height:0}",
    ".l2-fa-tnha{position:absolute;bottom:100%;left:50%;width:2.6em;height:2.6em;margin-left:-1.3em}.l2-fa-tnhaico{width:100%;height:100%}",
    ".l2-fa-bg{display:grid;grid-template-columns:auto auto auto auto auto;gap:.35em .5em;align-items:start;justify-items:center}",
    ".l2-fa-bso{min-width:2.6em;height:2.1em;padding:0 .3em;border:3px solid #361D46;border-radius:10px;background:#fff;font-weight:900;font-size:1.3em;display:flex;align-items:center;justify-content:center}.l2-fa-bso.tong{background:#FFF3DE}",
    ".l2-fa-bdau{font-weight:900;font-size:1.5em;line-height:1.75em}",
    ".l2-fa-bg .l2-fa-bbang{display:flex;flex-wrap:wrap;align-content:flex-start;gap:.17em;width:13.2em;max-width:none;min-height:0;padding:.3em .35em;border:3px dashed #B9A9C7;border-radius:14px;box-sizing:content-box}",
    ".l2-fa-bkhay{grid-column:1;display:flex;align-items:center;gap:.4em;font-weight:900;font-size:.9em}.l2-fa-bkhayo{display:flex;gap:.15em;padding:.2em .35em;border:2.5px solid #8CC8F0;border-radius:12px;background:#EEF7FD}",
    ".l2-fa-bc.rong{visibility:hidden;border-color:transparent}.l2-fa-bc[disabled]{cursor:default;opacity:1}",
    ".l2-fa-dg{display:grid;gap:.3em 1.4em;align-items:end;justify-items:center}.l2-fa-dg .l2-fa-dcot{display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;gap:.05em}",
    ".l2-fa-dg .l2-fa-dten{font-weight:900;font-size:.8em;white-space:nowrap}.l2-fa-dg .l2-fa-do{display:block;width:1em;height:1em;box-sizing:border-box}",
    ".l2-mb{padding:.6em .8em}.l2-mb-san{position:relative;height:7.4em}",
    ".l2-mb-bang{position:absolute;left:0;right:0;top:4.6em;height:1em;border-radius:.5em;background:repeating-linear-gradient(90deg,#4A3A57 0 .9em,#5E4C6B .9em 1.8em);border:2.5px solid #361D46;box-sizing:border-box}",
    ".l2-mb-mui{position:absolute;top:5.75em;margin-left:-.5em;width:1em;text-align:center;font-weight:900;color:#6A5877;transition:transform .3s}.l2-mb-mui.nguoc{transform:scaleX(-1);color:#3B82C4}",
    ".l2-mb-the{position:absolute;left:0;top:2.35em;z-index:2;min-width:2.3em;height:2.2em;padding:0 .25em;border:3px solid #361D46;border-radius:.55em;background:#FCB515;font-weight:900;font-size:1.05em;display:flex;align-items:center;justify-content:center;box-sizing:border-box;margin-left:.4em}.l2-mb-the.an{visibility:hidden}",
    ".l2-mb-o{position:absolute;top:2.35em;min-width:2.3em;height:2.2em;padding:0 .25em;border:3px dashed #361D46;border-radius:.55em;background:#fff;font-weight:900;font-size:1.05em;display:flex;align-items:center;justify-content:center;box-sizing:border-box;margin-left:.4em}",
    ".l2-mb-o.dau{border-style:solid;background:#FCB515}.l2-mb-o.cuoi{border-style:solid;background:#fff;color:#C25B3D}",
    ".l2-mb-may{position:absolute;top:.2em;z-index:3;width:6.2em;height:5.6em;padding:0;border:3px solid #361D46;border-radius:1.2em 1.2em .6em .6em;background:linear-gradient(#F7A253,#E9792C);box-sizing:border-box;font:inherit;color:#fff;box-shadow:inset 0 -.5em 0 rgba(0,0,0,.12)}",
    "button.l2-mb-may{cursor:pointer}.l2-mb-may.lat{background:linear-gradient(#69A8E0,#3B82C4);animation:l2mblat .45s}.l2-mb-may.nhay .l2-mb-den{background:#FFF7C2;box-shadow:0 0 .6em #FFE29A}",
    ".l2-mb-den{position:absolute;top:.35em;left:.45em;width:.8em;height:.8em;border-radius:50%;background:#FFE29A;border:2px solid #361D46}",
    ".l2-mb-kinh{position:absolute;top:.3em;right:.4em;width:1.3em;height:1.3em;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff 0 18%,#8CC8F0 22% 60%,#3B82C4 64%);border:2.5px solid #361D46}",
    ".l2-mb-phep{position:absolute;top:1.85em;left:.45em;right:.45em;height:1.45em;border-radius:.4em;background:#fff;color:#361D46;border:2.5px solid #361D46;font-weight:900;font-size:.95em;display:flex;align-items:center;justify-content:center;white-space:nowrap;line-height:1}",
    ".l2-mb-cua{position:absolute;top:3.85em;width:.5em;height:1.6em;background:#361D46;border-radius:.2em}.l2-mb-cua.trai{left:-.25em}.l2-mb-cua.phai{right:-.25em}.l2-mb-chan{display:none}",
    "@keyframes l2mblat{0%{transform:rotateY(0)}50%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}",
    ".l2-so-vat{position:relative;display:inline-flex;align-items:center;justify-content:center}.l2-so-tren{position:absolute;left:6%;right:34%;top:24%;text-align:center;font-weight:900;font-size:.55em;color:#361D46;background:#fff;border:2px solid #361D46;border-radius:.4em;padding:0 .2em;white-space:nowrap}",
    ".l2-oten-dongs{align-items:center;text-align:center;font-size:1.6em}.l2-oten-dongs .l2-pt{justify-content:center}",
    ".l2-oten{position:relative;display:inline-flex;align-items:center;justify-content:center;width:2.2em;height:2.2em;margin:0 .15em;vertical-align:middle;cursor:pointer;background:none;border:0;padding:0}",
    ".l2-oten .l2-oten-k{position:absolute;inset:0;width:100%;height:100%}.l2-oten.chon .l2-oten-k *{stroke:#FCB515}.l2-oten.over .l2-oten-k *{stroke:#58B592;fill:#E2F4EC}",
    ".l2-pt.sat203{gap:.12em;margin-top:.25em}.l2-pt.sat203 .l2-oten{margin-left:.08em}.l2-oten .l2-oten-so{position:relative;font-weight:900;font-size:.8em}.l2-oten.keo-ra .l2-oten-so{visibility:hidden}.l2-oten.h-tam_giac .l2-oten-so{top:.25em}",
    ".l2-db.tuc,.l2-db.tuc *{transition:none!important}.l2-db .l2-db-nguoi{left:auto;right:1.2em;transform:none}.l2-db.b2 .l2-db-nguoi{transform:translateX(9em);transition:transform 1.6s ease-in}"
  ].join("")));
  Play.style("l2fa", px([
    ".l2-fa-canh,.l2-fa-ghep,.l2-fa-thang,.l2-fa-gach,.l2-fa-nha,.l2-fa-lat,.l2-fa-hang,.l2-fa-bang,.l2-fa-day{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.5em;width:max-content;max-width:none}",
    ".l2-fa-hd{font-size:.72em;color:#6A5877;text-align:center;max-width:30em}.l2-fa-ico{width:1.7em;height:1.7em;display:block}",
    ".l2-fa-vungs{display:flex;gap:.7em;align-items:stretch}.l2-fa-vung{border:3px dashed #B9A9C7;border-radius:18px;padding:.3em .5em .5em;min-width:11em;max-width:15em;min-height:7em;display:flex;flex-direction:column;gap:.2em}",
    ".l2-fa-vung.nen-ao{background:#D7EEFB;border-color:#3B82C4;border-style:solid}.l2-fa-vung.nen-co{background:#E2F4EC;border-color:#58B592;border-style:solid}.l2-fa-vung.nen-troi{background:#F3EEF6}",
    ".l2-fa-vten{font-weight:900;font-size:.8em}.l2-fa-vtrong{display:flex;flex-wrap:wrap;gap:.05em;align-content:flex-start}",
    ".l2-fa-v,.l2-fa-gc,.l2-fa-go,.l2-fa-nhb,.l2-fa-hb,.l2-fa-bc,.l2-fa-lmay,.l2-fa-goic,.l2-fa-do{font:inherit;color:inherit;cursor:pointer}.l2-fa-v{background:none;border:0;padding:0;min-width:1.8em;min-height:1.8em}",
    ".l2-fa-ghep.hep1 .l2-fa-gle.mot{display:grid;max-width:none;gap:.15em;padding:.25em;background:#F7F3FA;border:2px solid #E6DDEE;border-radius:14px;justify-content:start}.l2-fa-ghep.hep1 .l2-fa-gle.mot.h1{gap:.15em;padding-left:.25em}.l2-fa-ghep.hep1 .l2-fa-gc{width:2.3em;height:2.3em;position:relative}.l2-fa-ghep.hep1 .l2-fa-gc .l2-fa-ico{width:1.7em;height:1.7em}.l2-fa-ghep.hep1 .l2-fa-gg{row-gap:.2em}.l2-fa-ghep.hep1 .l2-fa-gten{font-size:.9em;padding:0 0 0 .2em}.l2-fa-gso{position:absolute;top:-.1em;right:-.05em;font-size:.6em;font-weight:900;background:#58B592;color:#fff;border-radius:999px;min-width:1.3em;line-height:1.3em;text-align:center}",   /* #180 K03 đt dọc */
    ".l2-fa-gg{display:grid;gap:.15em .1em;align-items:center}.l2-fa-gten{font-weight:900;font-size:.8em;padding-right:.4em;white-space:nowrap}.l2-fa-gten.hoi{color:#C25B3D}",
    ".l2-fa-gc{background:#fff;border:2.5px solid transparent;border-radius:10px;padding:0;width:1.9em;height:1.9em;display:flex;align-items:center;justify-content:center}",
    ".l2-fa-gc.chon{border-color:#FCB515;background:#FFF3DE}.l2-fa-gc.cap{border-color:#58B592;background:#E2F4EC}.l2-fa-gnoi{height:1em}.l2-fa-gnoi.co{width:3px;margin:0 auto;background:#58B592}.l2-fa-gle{display:flex;flex-wrap:wrap;align-items:center;max-width:38em}.l2-fa-gle.hep{max-width:13em}.l2-fa-vungs.doc{flex-direction:column;align-items:stretch}.l2-fa-vungs.doc .l2-fa-vung{max-width:17em}.l2-fa-gle.h0{gap:.15em}.l2-fa-gle.h1{gap:.15em .5em;padding-left:.6em}",
    ".l2-fa-tbac{display:flex;align-items:flex-end;gap:2px;padding-top:2.2em}.l2-fa-tb{position:relative;width:1.35em;background:#F3EEF6;border:2px solid #361D46;border-radius:4px 4px 0 0}.l2-fa-tb.da{background:#E2F4EC}",
    ".l2-fa-tcon{position:absolute;bottom:100%;left:50%;width:2.5em;height:2.5em;margin-left:-1.25em}.l2-fa-tdich{position:absolute;bottom:100%;right:-.3em;font-size:.6em;font-weight:900;background:#FCB515;border-radius:8px;padding:0 .3em;white-space:nowrap;margin-bottom:2.6em}",
    ".l2-fa-tnut{display:flex;gap:.6em}.l2-fa-2c{display:flex;flex-direction:column;align-items:center;gap:.6em}.l2-fa-2c.ngang{flex-direction:row;gap:1.2em}",
    ".l2-fa-goi{display:flex;flex-direction:column;gap:.25em;align-items:stretch;max-width:24em}.l2-fa-goic{background:#fff;border:2px solid #E6E2EE;border-radius:12px;padding:.2em .6em;text-align:left;font-weight:700;font-size:.85em}.l2-fa-goic.to{background:#FFF3DE;border-color:#FCB515}",
    ".l2-fa-gb{display:grid;gap:.2em;align-items:center}.l2-fa-gh{display:flex;flex-direction:column;align-items:center;font-size:.7em;font-weight:900}.l2-fa-ghico{width:2.2em;height:2.2em}",
    ".l2-fa-go{width:3.2em;height:2.4em;background:#fff;border:2.5px solid #361D46;border-radius:10px;font-weight:900;font-size:1em}.l2-fa-go.x{color:#E5484D;background:#FDECEC}.l2-fa-go.v{color:#2F7F5C;background:#E2F4EC}",
    ".l2-fa-nhs{display:grid;grid-template-columns:repeat(3,auto);gap:.4em .8em}.l2-fa-nh{display:flex;flex-direction:column;align-items:center;gap:.15em;position:relative}",
    ".l2-fa-nhb{background:#fff;border:4px solid transparent;border-radius:16px;padding:.1em;width:5.4em}.l2-fa-nhb svg{width:100%;height:auto;display:block}.l2-fa-nhb.chon{border-color:#FCB515;box-shadow:0 0 0 3px #361D46}",
    ".l2-fa-nh.gach .l2-fa-nhb{opacity:.35}.l2-fa-nh.gach .l2-fa-nhx{background:#E5484D;color:#fff;box-shadow:0 3px 0 #9E2F33}.play-doc .l2-fa-nhx{min-height:1.9em;min-width:2.6em;padding:0 .5em;font-size:.8em}",
    ".l2-fa-lrow{display:flex;align-items:flex-end;gap:.3em}.l2-fa-lthe{min-width:2.4em;height:2.4em;padding:0 .3em;border:3px solid #361D46;border-radius:12px;background:#FCB515;font-weight:900;font-size:1.3em;display:flex;align-items:center;justify-content:center}",
    ".l2-fa-lthe.ra{background:#fff}.l2-fa-lmui{font-weight:900;font-size:1.3em;padding-bottom:.6em}",
    ".l2-fa-lmay{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;width:5.4em;height:5em;background:#F28C38;border:3px solid #361D46;border-radius:14px 14px 4px 4px;color:#fff;padding:.2em;transition:transform .35s}",
    ".l2-fa-lmay.lat{background:#3B82C4;animation:l2falat .4s}.l2-fa-lden{position:absolute;top:.35em;width:.9em;height:.9em;border-radius:50%;background:#FFE29A;border:2px solid #361D46}",
    ".l2-fa-lten{font-size:.65em;font-weight:900}.l2-fa-lphep{font-weight:900;font-size:1.15em}@keyframes l2falat{0%{transform:rotateY(0)}50%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}",
    ".l2-fa-lbang{align-self:stretch;height:.8em;margin-top:-.5em;background:#361D46;border-radius:8px}",
    ".l2-fa-hrow{display:flex;align-items:flex-end;gap:.15em}.l2-fa-hcua{display:flex;flex-direction:column;align-items:center;margin-right:.35em}.l2-fa-hcuai{display:block;width:2.6em;height:4.55em}.l2-fa-hcuat{font-size:.55em;font-weight:900;color:#6B4A2E;margin-top:.1em}" +
    ".l2-fa-hmui{align-self:stretch;margin:-.35em 0 -.2em 3.1em;height:.75em}.l2-fa-hmuii{display:block;width:100%;height:100%}",
    ".l2-fa-hb{position:relative;background:#fff;border:3px solid transparent;border-radius:14px;padding:1.2em .1em .1em;display:flex;flex-direction:column;align-items:center}.l2-fa-hb.chon{border-color:#FCB515;box-shadow:0 0 0 3px #361D46}",
    ".l2-fa-hico{width:2.4em;height:2.4em}.l2-fa-hco{position:absolute;top:0;right:.1em}.l2-fa-hcoi{width:1.2em;height:1.4em}",
    ".l2-fa-bbang{display:flex;flex-wrap:wrap;align-items:center;gap:.12em;max-width:28em;min-height:2em;padding:.35em .5em;border:3px dashed #B9A9C7;border-radius:999px}",
    ".l2-fa-bc{display:inline-block;width:1.15em;height:1.15em;border-radius:50%;border:2px solid #361D46;padding:0}.l2-fa-bc.a{background:#58B592}.l2-fa-bc.b{background:#FCB515}.l2-fa-bc.t{background:#8CC8F0}",
    ".l2-fa-bgap{width:.35em}.l2-fa-bkhay{display:flex;align-items:center;gap:.3em}.l2-fa-bnhan{font-size:.75em;font-weight:900}.l2-fa-bleg{display:flex;align-items:center;gap:.3em;font-size:.75em}",
    ".l2-fa-drow{display:flex;align-items:flex-end;gap:.9em}.l2-fa-dh{display:flex;flex-direction:column;align-items:center;gap:.2em}.l2-fa-dh.xay{border:2.5px dashed #B9A9C7;border-radius:14px;padding:.3em}",
    ".l2-fa-dcot{display:flex;flex-direction:column-reverse;gap:2px;min-height:1.2em}.l2-fa-do{display:block;width:1.15em;height:1.15em;background:#8CC8F0;border:2px solid #361D46;border-radius:3px;padding:0}.l2-fa-do.moi{background:#FCB515}",
    ".l2-fa-dten{font-size:.7em;font-weight:900;white-space:nowrap}.play-doc .l2-fa-dthem{min-height:1.9em;padding:0 .5em;font-size:.8em}"
  ].join("")));

  Play.style("l2c", px([
    ".l2-xep{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.5em;width:max-content;max-width:none}.l2-xep-hd{font-size:.75em;color:#6A5877;align-self:flex-start}",
    ".l2-xep-kho{display:flex;flex-wrap:wrap;gap:.1em;max-width:30em;justify-content:center;min-height:2em}.l2-xep-hangs{display:flex;flex-direction:column;gap:.25em;width:100%}",
    ".l2-xep-h{display:flex;flex-wrap:wrap;gap:.05em;min-height:1.7em;border:2.5px dashed #B9A9C7;border-radius:12px;padding:.1em .3em;align-items:center}",
    ".l2-xep-v{background:none;border:0;padding:0;cursor:grab;min-width:1.5em;min-height:1.5em}.l2-xep-v.keo{opacity:.3}.l2-xep-ico{width:1.05em;height:1.05em}.l2-xep-v{min-width:1.1em;min-height:1.1em}",
    ".l2-vali{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.4em;width:max-content;max-width:none}.l2-vali-vo{display:flex;flex-direction:column;align-items:center}",
    ".l2-vali-quai{width:3.6em;height:1.3em;border:4px solid #361D46;border-bottom:0;border-radius:14px 14px 0 0;margin-bottom:-2px}",
    ".l2-vali-than{background:#B07A4E;border:4px solid #361D46;border-radius:18px;padding:.6em .9em .5em;position:relative;box-shadow:inset 0 -8px 0 rgba(0,0,0,.12)}",
    ".l2-vali-the{display:flex;gap:.5em}.l2-vali-b{display:flex;flex-direction:column;align-items:center;gap:.15em;background:#8B5E3A;border-radius:12px;padding:.25em .35em}",
    ".l2-vali-so{width:1.5em;text-align:center;font-weight:900;font-size:1.8em;background:#fff;border:3px solid #361D46;border-radius:10px;color:#361D46;line-height:1.3}",
    ".l2-vali-b .l2-nut{min-height:1.8em;min-width:2.4em;padding:0 .4em;font-size:.8em}.l2-vali-khoa{width:1.6em;height:.5em;background:#FCB515;border:3px solid #361D46;border-radius:6px;margin:.4em auto 0}",
    ".l2-vali-ghi{font-weight:900}.l2-vali-dk{display:flex;gap:.4em;flex-wrap:wrap;justify-content:center}",
    ".l2-th{display:flex;gap:.6em;flex-wrap:wrap;justify-content:center;width:27em;max-width:none}.l2-th-c{background:transparent;border:4px solid transparent;border-radius:18px;padding:0;cursor:pointer;flex:0 0 13em}",   /* #154 luật 13: không ô trắng bao ngoài – chỉ khung của hình tóm tắt */
    ".l2-th-c.chon{border-color:#FCB515;box-shadow:0 0 0 3px #361D46}.l2-th-c svg{width:100%;height:auto;display:block}"
  ].join("")));

  Play.style("l2b", px([
    ".play-doc .l2-nut{font:inherit;font-weight:900;background:#FCB515;color:#361D46;border:0;border-radius:14px;padding:.35em .9em;box-shadow:0 3px 0 #C58A00;cursor:pointer;min-height:2.4em;min-width:2.4em}",
    ".play-doc .l2-nut:active{transform:translateY(2px);box-shadow:0 1px 0 #C58A00}",
    ".l2-xe,.l2-tach,.l2-mang,.l2-chia,.l2-tia,.l2-dh,.l2-hb,.l2-boc{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.5em;width:max-content;max-width:none}",
    ".l2-xe-hd,.l2-chia-hd{font-size:.75em;color:#6A5877;align-self:flex-start}",
    ".l2-xe-kho,.l2-xe-xe,.l2-xe-bed{display:flex;gap:.8em;align-items:flex-end}",
    ".l2-xe-nut,.l2-xe-hang,.l2-tach-hinh,.l2-chia-v,.l2-hb-g,.l2-hb-them,.l2-mang-b{background:none;border:0;padding:0;cursor:pointer;font:inherit;color:inherit}",
    ".l2-xe-nut{display:flex;flex-direction:column;align-items:center;gap:.15em;background:#F3EEF6;border-radius:16px;padding:.35em .7em;min-width:5em}",
    ".l2-xe-ico{width:3em;height:3em}.l2-xe-tai{width:5em;height:5em}",
    ".l2-xe-bed{border:3px dashed #B9A9C7;border-radius:16px;padding:.4em .6em;min-height:5em;min-width:20em}",
    ".l2-xe-col{display:flex;flex-direction:row;flex-wrap:wrap;align-content:flex-end;align-items:center;justify-content:center;width:6.6em;min-height:4.4em;gap:.1em}.l2-xe-hang .l2-ico{width:1.8em;height:1.8em}",
    ".l2-xe-tong{font-weight:900;font-size:1.05em}",
    ".l2-tach{width:25em}.l2-tach-kho{display:flex;flex-direction:column;gap:.3em;width:100%}.l2-tach-hang{display:flex;gap:.4em;align-items:center;padding:.2em .3em;border-radius:12px;background:#F8F4FB;overflow:hidden}.l2-tach-hang[data-t=\"100\"]{height:4.1em}.l2-tach-hang[data-t=\"10\"]{height:4.1em}.l2-tach-hang[data-t=\"1\"]{height:3.3em}",   /* #154 luật 13: hàng cố định cao */
    ".l2-tach-ds{display:flex;flex-wrap:wrap;gap:.25em .2em;align-items:flex-end;align-content:center;flex:1}.l2-tach-hinh.lay{opacity:.25}.l2-tach-hinh.moi{animation:l2tachra .45s cubic-bezier(.3,.7,.4,1) both}",
    ".l2-tach-ico100{width:3.6em;height:3.6em}.l2-tach-ico10{width:.9em;height:3.6em}.l2-tach-ico1{width:1.1em;height:1.1em}",
    ".l2-tach-nut{font-size:.7em;padding:.1em .5em;min-height:1.8em;width:4.2em;flex:none}.l2-tach-nut:disabled{opacity:.35}.l2-tach-nut.rong{visibility:hidden;display:inline-block}.l2-tach-lay{font-weight:900}",
    ".l2-mang-hop,.l2-mang-nhom{display:flex;gap:.8em;flex-wrap:wrap;justify-content:center}",
    ".l2-mang-b{position:relative;background:#F3EEF6;border-radius:16px;padding:0;width:5.2em;height:5.2em;display:flex;align-items:center;justify-content:center}.l2-mang-b.mo{background:#FFF3DE}.l2-mang-b .l2-mang-box{transition:opacity .35s}.l2-mang-b.mo .l2-mang-box{opacity:.15}",   /* #154: túi mở mờ đi, cố định cỡ */
    ".l2-mang-b .l2-mang-trong{position:absolute;inset:.35em;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;opacity:0;transition:opacity .35s;pointer-events:none}.l2-mang-b.mo .l2-mang-trong{opacity:1}.l2-mang-b .l2-mang-ico{width:1.45em;height:1.45em}",
    ".l2-mang-box{width:3.6em;height:3.6em}.l2-mang-ico{width:1.7em;height:1.7em}",
    ".l2-mang-trong,.l2-mang-vong{display:flex;flex-wrap:wrap;justify-content:center;max-width:7em;gap:.1em}.l2-mang-vong{border:3px dashed #B9A9C7;border-radius:999px;padding:.5em .6em}",
    ".l2-mang-luoi{display:grid;gap:.15em}.l2-mang-bia{display:block;background:#D9B47A;border:3px solid #361D46;border-radius:.45em;margin:-.1em -.2em -.2em -.1em;transform:rotate(-2deg);box-shadow:.18em .22em 0 rgba(54,29,70,.25);z-index:1}",   /* #154: MỘT tấm bìa to */
    ".l2-chia-kho,.l2-chia-phan{display:flex;flex-wrap:wrap;gap:.3em;justify-content:center}.l2-chia-ico{width:1.8em;height:1.8em}",
    ".l2-chia-kho>.l2-chia-v{display:inline-flex;align-items:center;justify-content:center;width:1.8em;height:1.8em;flex:none}.l2-chia-v.rong{display:inline-block;width:1.8em;height:1.8em;visibility:hidden}.l2-chia:not(.moi) .l2-chia-p{width:7.6em;height:7.4em;overflow:hidden}.l2-chia-p.chon{border-color:#FCB515;border-style:solid}.l2-chia:not(.moi) .l2-chia-trong .l2-chia-ico{width:1.3em;height:1.3em}",   /* #154 luật 13 */
    ".l2-chia-p{position:relative;border:3px dashed #B9A9C7;border-radius:18px;min-width:6em;min-height:5em;padding:.4em;display:flex;flex-direction:column;align-items:center;cursor:pointer}.l2-chia-p.dong{border-style:solid;background:#E2F4EC}",
    ".l2-chia-tui{width:2.6em;height:2.6em;opacity:.55}.l2-chia-trong{display:flex;flex-wrap:wrap;justify-content:center;max-width:8em}.l2-chia-p.mo{flex-direction:row;flex-wrap:wrap;align-content:flex-start;min-width:9em;border-color:#FCB515}",
    ".l2-tia-day.hai-hang{display:grid;grid-template-columns:repeat(11,2.2em);max-width:none}.l2-tia-day.bang{display:grid;gap:.2em;justify-content:center;max-width:none}.l2-tia-day.bang .l2-tia-c{height:2.7em}.l2-tia-day{display:flex;flex-wrap:nowrap;gap:.2em;justify-content:center;max-width:none}.l2-tia-c{width:2.2em;height:3.3em;border:2.5px solid #361D46;border-radius:10px;background:#fff;font:inherit;color:#361D46;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;cursor:pointer;padding:0}",
    ".l2-tia-c.co{background:#FFF3DE}.l2-tia-c.qua{background:#E2F4EC}.l2-tia-c.rung{animation:l2rung .3s}",
    ".l2-tia-ech{width:1.8em;height:1.8em}.l2-tia-so{font-weight:900;font-size:.85em}.l2-tia-the{display:flex;gap:.6em}.l2-tia-msg{min-height:1.2em;font-size:.8em;color:#C25B3D}",
    ".l2-dh-box{width:min(17em,60vw)}.l2-dh-svg{width:100%;height:auto;display:block;touch-action:none}.l2-dh-goi{font-size:.75em;color:#6A5877}",
    ".l2-hb-vo{display:flex;justify-content:center;border:3px solid #361D46;border-radius:20px;background:#FFF3DE;padding:.5em;min-width:12em}.l2-hb-hop{display:flex;gap:.7em;flex-wrap:wrap;justify-content:center}",
    ".l2-hb-g{display:flex;flex-wrap:wrap;max-width:6.5em;justify-content:center;gap:.05em;border:3px solid transparent;border-radius:16px;padding:.3em}.l2-hb-g.chon{border-color:#361D46;background:#fff}",
    ".l2-hb-bi{width:1.7em;height:1.7em;display:inline-block}.l2-hb-trong{display:flex;flex-wrap:wrap;gap:.05em;max-width:14em;justify-content:center}",
    ".l2-hb-add{display:flex;align-items:center;gap:.4em;font:inherit;font-weight:900;background:#F3EEF6;border:2px dashed #B9A9C7;border-radius:16px;padding:.4em .9em;cursor:pointer;color:#361D46;min-height:2.6em}",
    ".l2-hb-wrap{width:min(14em,50vw)}.l2-hb-leg{display:flex;gap:1em}.l2-hb-ghi{display:inline-flex;align-items:center;gap:.2em;font-size:.8em}",
    ".l2-boc-hop{display:flex;align-items:center;gap:.6em}.l2-boc-hopico{width:3.4em;height:3.4em}.l2-boc-bar{display:flex;gap:.6em;align-items:center}.l2-boc-so{font-weight:900;min-width:1.6em;text-align:center;font-size:1.3em}",
    ".l2-boc-ra{display:flex;flex-wrap:wrap;gap:.15em;justify-content:center;align-content:flex-start;height:4em;width:16em}.l2-boc-ico.bay{animation:l2bocra .45s cubic-bezier(.3,.7,.4,1) both}.l2-boc-ico{width:1.8em;height:1.8em;border-radius:8px}.l2-boc-kq{font-weight:900;min-height:1.2em;color:#6A5877}.l2-boc-kq.ok{color:#2F7F5C}"
  ].join("")));

  Play.style("l2k154", "@keyframes l2tachra{0%{transform:translate(-1.5em,-1.2em) scale(.3);opacity:0}100%{transform:none;opacity:1}}@keyframes l2bocra{0%{transform:translateY(-3em) scale(.3);opacity:0}100%{transform:none;opacity:1}}");   /* ngoài px(): px() không hiểu @keyframes */
  Play.style("l2m154", px([   /* #154 phần 2 – cơ chế mới (M74) */
    "@media (min-height:600px){.l2-dongs.nd.vua .l2-dau-ico{width:3.8em;height:3.8em}.l2-dongs.nd.vua .l2-pt{margin:.2em 0}}.l2-dongs.nd.vua .l2-pt{grid-template-columns:auto 1fr 10.6em}.l2-dongs.nd.vua .l2-drop{width:10.6em;height:auto;min-height:48px}.l2-dongs.nd.vua .l2-drop .l2-chip.nd{white-space:normal;line-height:1.05;text-align:center;max-width:100%;box-sizing:border-box;padding:.15em .3em}",   /* #214 K28B: "Khối hộp chữ nhật" vừa ô (trước tràn ra ngoài ô vàng ở iPad nhỏ) */
    ".l2-chip.nd{border-radius:16px;padding:0 .45em;min-height:44px;background:#FCB515;font-size:.72em;white-space:nowrap}",
    ".l2-dongs.nd .l2-pt{grid-template-columns:auto 1fr 8.4em}.l2-dongs.nd .l2-drop{width:8.4em}.l2-dongs.nd .l2-drop .l2-chip.nd{font-size:1.06em;padding:0 .25em}.l2-dongs.nd .l2-pt .l2-ab{font-size:.95em;width:1.7em}"   /* #180 (RA-HOC-SINH-179 #12): thẻ đã thả vào ô giữ chữ đọc được (≥ 14 px, trước ~7–11 px), nhãn a) b) to hơn */,
    ".l2-dongs.nd{font-size:.66em;padding:.3em .9em;width:100%;max-width:30em;box-sizing:border-box;gap:.35em}.l2-dongs.nd .l2-pt{display:grid;grid-template-columns:auto 1fr 7.6em;align-items:center;gap:.5em;margin:.12em 0;align-self:stretch;white-space:normal}.l2-dongs.nd .l2-pt>span{white-space:normal}.l2-dongs.nd .l2-drop{width:7.6em;height:44px}",   /* #154: chữ dài tự xuống dòng, ô thả cố định – vừa cả điện thoại */
    ".l2-lb{display:flex;gap:.7em;justify-content:center;padding:.4em .3em .6em;width:max-content;max-width:none}",
    ".l2-lb-c{position:relative;width:4.3em;height:6.1em;border-radius:.65em;background:#fff;border:3px solid #361D46;box-shadow:0 .25em 0 #361D46,inset 0 0 0 .28em #fff,inset 0 0 0 .36em #E9E2F0;font:inherit;font-weight:900;color:#361D46;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:transform .15s}",
    ".l2-lb-so{font-size:1.4em}.l2-lb-goc{position:absolute;top:.35em;left:.45em;font-size:.5em;color:#E5484D}.l2-lb-goc.duoi{top:auto;left:auto;bottom:.35em;right:.45em;transform:rotate(180deg)}",
    ".l2-lb-c.chon{background:#FFF3DE;border-color:#361D46;transform:translateY(-.4em);box-shadow:0 .25em 0 #C58A00,0 0 0 4px #FCB515,inset 0 0 0 .28em #FFF3DE,inset 0 0 0 .36em #FCB515}",
    ".l2-gk{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.6em;width:max-content;max-width:none}",
    ".l2-gk-ks{display:grid;grid-template-columns:repeat(3,auto);gap:.5em}.l2-gk-k{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:.1em;width:6.4em;height:3.6em;border:3px solid #B07A4E;background:#F6E3C8;border-radius:12px;padding:.15em}",
    ".l2-gk-k.dau{border-color:#361D46}.l2-gk-k.rong{background:transparent;border:3px dashed #D8CFE2}.l2-gk-k.moi{animation:l2pop .35s ease-out}.l2-gk-ico{width:1.35em;height:1.35em}.l2-gk-bar{display:flex;gap:.8em}",
    ".l2-may{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.5em;width:max-content;max-width:none}",
    ".l2-may-san{position:relative;width:24em;height:9.4em}.l2-may-bang{position:absolute;left:0;right:0;bottom:.4em;height:.9em;border-radius:.45em;background:repeating-linear-gradient(90deg,#361D46 0 1.2em,#55406a 1.2em 2.4em)}",
    ".l2-may-than{position:absolute;left:8.6em;bottom:1.3em;width:7em;height:7em;border-radius:16px;background:#F28C38;border:3.5px solid #361D46;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:900;gap:.1em;z-index:2}",
    ".l2-may-den{width:1.1em;height:1.1em;border-radius:50%;background:#FFE29A;border:3px solid #361D46}.l2-may-ten{font-size:.85em}.l2-may-phep{font-size:.75em;text-align:center;line-height:1.1;padding:0 .3em}",
    ".l2-may-the{position:absolute;left:.6em;bottom:1.3em;width:3.6em;height:3em;border-radius:12px;background:#FCB515;border:3px solid #361D46;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.3em;color:#361D46;z-index:1;transition:left 1.3s ease-in-out}",
    ".l2-may-ra{position:absolute;right:.4em;bottom:1.2em;width:3.9em;height:3.4em;border:3px dashed #9b8fc7;border-radius:12px}",
    ".l2-may.s1 .l2-may-the{left:9.6em}.l2-may.s1 .l2-may-than{animation:l2rung .25s 4}.l2-may.s1 .l2-may-den{background:#58B592}.l2-may.s2 .l2-may-the{left:19.3em}.l2-may-bar{display:flex;gap:.6em}",
    ".l2-db{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.5em;width:max-content;max-width:none}",
    ".l2-db-san{position:relative;width:24em;height:7.4em;border-radius:14px;overflow:hidden;background:linear-gradient(#EAF6FD 0 68%,#CFEBD9 68%)}",
    ".l2-db-ke{width:24em;display:flex;flex-direction:column;gap:.2em}.l2-db-cau{margin:0;font:800 1.3em/1.3 Nunito,sans-serif;color:#361D46;transition:opacity .5s}.l2-db-cau.cho{opacity:0}",
    ".l2-db-cau::before{content:'';display:inline-block;width:.5em;height:.5em;border-radius:50%;background:#FCB515;margin-right:.4em;vertical-align:.1em}",
    ".l2-db-vat{position:absolute;bottom:.5em;width:2.3em;height:2.3em;transition:transform 1.4s ease-in,opacity 1.4s ease-in}",
    ".l2-db-nguoi{position:absolute;bottom:.35em;left:100%;width:3.6em;height:3.6em;transition:transform 1.2s ease-out}",
    ".l2-db.b1 .l2-db-nguoi{transform:translateX(-4.4em)}.l2-db.b2 .l2-db-nguoi{transform:translateX(3em);transition:transform 1.4s ease-in}",
    ".l2-db.b2 .l2-db-di{transform:translate(12em,-1.6em) rotate(8deg);opacity:0}.l2-db-bar{display:flex}",
    ".l2-tia2{position:relative;height:6.6em;margin:0 auto}.l2-tia2-truc{position:absolute;left:0;right:-.4em;top:3.7em;height:4px;background:#361D46;border-radius:2px}",
    ".l2-tia2-truc::after{content:'';position:absolute;right:-.2em;top:-7px;border:9px solid transparent;border-left:14px solid #361D46;border-right:0}",
    ".l2-tia2-v{position:absolute;top:2.5em;width:2.3em;height:3.9em;margin-left:-1.15em;background:none;border:0;padding:0;cursor:pointer}",
    ".l2-tia2-gach{position:absolute;left:50%;top:.75em;width:4px;height:1.1em;margin-left:-2px;background:#361D46;border-radius:2px}",
    ".l2-tia2-v.dau .l2-tia2-gach::after{content:'';position:absolute;left:-6px;top:-16px;width:12px;height:12px;border-radius:50%;background:#FCB515;border:2px solid #361D46}",
    ".l2-tia2-so{position:absolute;top:2.1em;left:50%;transform:translateX(-50%);font-weight:900;font-size:.95em}.l2-tia2-ech{position:absolute;left:50%;top:-2.3em;width:2.2em;height:2.2em;margin-left:-1.1em}",
    ".l2-oten-dongs{font-size:.8em;padding:.3em 1em}.l2-oten-dongs .l2-pt{margin:.1em 0 .7em}.l2-oten{display:inline-flex;align-items:center;justify-content:center;width:2.1em;height:2.1em;border-radius:50%;border:3px dashed #9b8fc7;background:#f3f0ff;margin:0 .25em;position:relative;cursor:pointer;vertical-align:middle;flex:none}",
    ".l2-oten.co{border-style:solid;border-color:#361D46;background:#FFF3DE}.l2-oten.chon{box-shadow:0 0 0 4px rgba(252,181,21,.6)}.l2-oten-so{font-weight:900;font-size:1em;line-height:1}",
    ".l2-oten-ten{position:absolute;bottom:-1.35em;left:50%;transform:translateX(-50%);font-size:.55em;color:#6A5877;white-space:nowrap;font-weight:800}"
  ].join("")));


  /* ===== 💻 #157 · cơ chế mới cho bài chơi "Duyệt khuôn lớp 3 / lớp 1 / tiền tiểu học" (theo luật 1–32, thiet-ke/LUAT-TUONG-TAC.md)
       l3_banh     bánh / băng giấy: bấm + − để chia thành n phần bằng nhau, bấm phần để phủ kem; hiện phân số đang phủ – phụ trợ (SO-19-M1-K2)
       l3_to_o     lưới ô (khay bánh, lưới 1 cm²): bấm hoặc rê để tô / bỏ tô; số ô đã tô hiện ở góc – phụ trợ (SO-46-M1-K2, LV-05-M2-K1, HH-13-M1-K1)
       l3_cot      biểu đồ cột (vạch chia cố định); mode "xem" chỉ đọc, "keo": kéo đỉnh cột còn thiếu – phụ trợ (TK-03-M2-K1/K2)
       l3_bong     quả bóng trên tia số giữa hai vạch tròn: chạm vạch → bóng lăn về vạch đó (không nói đúng sai) – chọn (SO-24-M1-K2)
       l3_dong     ca 1 l / cốc 100 ml rót vào đồ đựng có vạch đỏ mức đích (không số) – phụ trợ (DL-04-M3-K3)
       l3_tien     ví nhiều tờ tiền, bấm tờ → xuống khay (không hiện tổng); value = các tờ đã chọn – chọn nhiều (DL-11-M1-K1)
       l3_nhiet    nhiệt kế đứng 0–50 °C: mode "doc" chỉ đọc, "keo": kéo cột đỏ – phụ trợ (DL-12-M1-K1, M2-K3)
       l3_bam_svg  hình SVG có vùng bấm (data-id): chạm đúng chỗ trong hình (đường ngắn nhất, đỉnh góc vuông, hình đủ k cạnh…) – chọn một / nhiều */
  var NHAT = "#361D46", KEM = "#F7A8C6", BANH = "#F3D9A4", XANH = "#3B82C4", VANG = "#FCB515", DO = "#E5484D", LA = "#58B592";
  function svgIn(w, h, inner, cls) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="100%" class="' + (cls || "") + '" style="font-family:Nunito,Arial,sans-serif">' + inner + "</svg>"; }
  function bTron(i, n, cx, cy, r) {   // lát bánh tròn thứ i trong n lát
    if (n === 1) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
    var a0 = -Math.PI / 2 + 2 * Math.PI * i / n, a1 = -Math.PI / 2 + 2 * Math.PI * (i + 1) / n, f = function (x) { return Math.round(x * 100) / 100; };
    return '<path d="M' + cx + " " + cy + "L" + f(cx + r * Math.cos(a0)) + " " + f(cy + r * Math.sin(a0)) + "A" + r + " " + r + " 0 " + (n === 2 ? 1 : 0) + " 1 " + f(cx + r * Math.cos(a1)) + " " + f(cy + r * Math.sin(a1)) + 'Z"/>';
  }
  Play.register("l3_banh", {
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, MAX = P.max || 8, n = 1, kem = {}, card = el("div.l2-card.l3-banh"), st = el("div.l3-banh-st"), bar = el("div.l3-banh-bar"), cnt = el("span.l3-banh-n"), fr = el("div.l3-banh-fr");
      var bt = P.vat === "tron";
      var minus = el("button.l3-nut", { type: "button", "aria-label": "bớt một phần" }, "−"), plus = el("button.l3-nut", { type: "button", "aria-label": "thêm một phần" }, "+");
      function ve() {
        var s = "", k = 0, i;
        if (bt) {
          for (i = 0; i < n; i++) s += '<g class="l3-lat" data-i="' + i + '" fill="' + (kem[i] ? KEM : BANH) + '" stroke="' + NHAT + '" stroke-width="3" stroke-linejoin="round">' + bTron(i, n, 100, 100, 90) + "</g>";
          s += '<circle cx="100" cy="100" r="90" fill="none" stroke="' + NHAT + '" stroke-width="3.4"/>';
          st.innerHTML = svgIn(200, 200, s, "l3-banh-svg");
        } else {
          var W = 300, w = W / n;
          for (i = 0; i < n; i++) s += '<g class="l3-lat" data-i="' + i + '"><rect x="' + (10 + i * w) + '" y="10" width="' + w + '" height="90" fill="' + (kem[i] ? KEM : (P.vat === "so_co_la" ? "#9C6B4A" : "#FFF3DE")) + '" stroke="' + NHAT + '" stroke-width="3" stroke-linejoin="round"/></g>';
          s += '<rect x="10" y="10" width="' + W + '" height="90" rx="6" fill="none" stroke="' + NHAT + '" stroke-width="3.4"/>';
          st.innerHTML = svgIn(320, 110, s, "l3-banh-svg");
        }
        Object.keys(kem).forEach(function (x) { if (kem[x]) k++; });
        cnt.textContent = n; fr.textContent = k ? k + "/" + n : "";
        Array.prototype.forEach.call(st.querySelectorAll(".l3-lat"), function (g) { g.addEventListener("click", function () { var i = +g.getAttribute("data-i"); kem[i] = !kem[i]; ve(); K.changed(); }); });
        minus.disabled = n <= 1; plus.disabled = n >= MAX;
      }
      K.on(minus, "click", function () { if (n > 1) { n--; kem = {}; ve(); K.changed(); } });
      K.on(plus, "click", function () { if (n < MAX) { n++; kem = {}; ve(); K.changed(); } });
      bar.appendChild(minus); bar.appendChild(el("span.l3-banh-t", "Số phần ")); bar.appendChild(cnt); bar.appendChild(plus);
      card.appendChild(st); card.appendChild(el("div.l3-banh-ct", fr, bar)); ve();
      K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return {};
    }
  });

  Play.register("l3_to_o", {
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, H = P.hang, C = P.cot, on = {}, card = el("div.l2-card.l3-to"), grid = el("div.l3-to-luoi"), bad = el("div.l3-to-dem"), V = P.vien;   // V = {r, c, h, w}: viền hình cần tô (diện tích)
      var oT = l2Doc177() && H >= 8 ? 1.5 : 1.7;   /* #177: đt dọc, lưới 10 × 10 (K51) → ô 1,5em cho khỏi thu < 0,55 */
      grid.style.gridTemplateColumns = "repeat(" + C + "," + oT + "em)"; grid.style.gridTemplateRows = "repeat(" + H + "," + oT + "em)";
      var cells = [];
      for (var r = 0; r < H; r++) for (var c = 0; c < C; c++) {
        var d = el("div.l3-to-o", { "data-i": r * C + c, role: "button", "aria-label": "ô " + (r + 1) + "," + (c + 1) });
        if (P.vat) d.appendChild(ico(P.vat, "l3-to-ico"));
        if (P.so) d.appendChild(el("span.l3-to-so", String(P.so + r * C + c)));
        if (V && r >= V.r && r < V.r + V.h && c >= V.c && c < V.c + V.w) { d.classList.add("vien"); if (r === V.r) d.classList.add("vt"); if (r === V.r + V.h - 1) d.classList.add("vd"); if (c === V.c) d.classList.add("vl"); if (c === V.c + V.w - 1) d.classList.add("vr"); }
        grid.appendChild(d); cells.push(d);
      }
      function dem() { var k = 0; cells.forEach(function (x, i) { if (on[i]) k++; }); bad.textContent = k ? "Đã tô: " + k : ""; }
      function set(i, v) { on[i] = v; cells[i].classList.toggle("to", !!v); }
      var mode = null;
      K.on(grid, "pointerdown", function (e) { var t = e.target.closest && e.target.closest(".l3-to-o"); if (!t) return; e.preventDefault(); var i = +t.dataset.i; mode = !on[i]; set(i, mode); dem(); K.changed(); try { grid.setPointerCapture(e.pointerId); } catch (x) {} });
      K.on(grid, "pointermove", function (e) { if (mode === null) return; var t = document.elementFromPoint(e.clientX, e.clientY); t = t && t.closest && t.closest(".l3-to-o"); if (t && grid.contains(t)) { var i = +t.dataset.i; if (!!on[i] !== mode) { set(i, mode); dem(); } } });
      var fin = function () { mode = null; };
      K.on(grid, "pointerup", fin); K.on(grid, "pointercancel", fin);
      grid.style.touchAction = "none";
      card.appendChild(grid); card.appendChild(bad); dem();
      K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return {};
    }
  });

  /* biểu đồ cột: P.cot [{ten, v}] (v = null → cột còn thiếu), P.max (đỉnh trục), P.buoc (vạch chia), P.don_vi, P.keo (kéo cột còn thiếu: giá trị = vạch gần nhất) */
  Play.register("l3_cot", {
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, MAX = P.max, B = P.buoc || 1, card = el("div.l2-card.l3-cot"), plot = el("div.l3-cot-lu"), cur = {}, i;
      var HH = 9;   // em, cố định
      if (P.don_vi) card.appendChild(el("div.l3-cot-dv", P.don_vi));
      plot.style.height = HH + "em";
      var nhan = P.nhan_moi || (MAX / B > 10 || (P.__in && MAX / B >= 10) ? 2 : 1);   /* #216: bản in (PDF / In) ≥ 10 vạch → ghi số cách một vạch (chữ số in to hơn, không chồng nhau); vạch kẻ vẫn đủ */   // số ghi trên trục mỗi `nhan` vạch · #187 (duyệt 26/12 K39-L3 "các số trên trục đứng dính nhau"): hơn 10 vạch → ghi số cách một vạch
      for (i = 0; i <= MAX; i += B) {
        var ln = el("div.l3-cot-ln"); ln.style.bottom = (i / MAX * HH) + "em"; plot.appendChild(ln);
        if ((i / B) % nhan === 0) { var nb = el("div.l3-cot-so", String(i)), nw = el("div.l3-cot-sow"); nw.style.cssText = "position:absolute;left:0;width:0;height:0;bottom:" + (i / MAX * HH) + "em"; nb.style.bottom = "0"; nw.appendChild(nb); plot.appendChild(nw); /* #198: khung 0 px đặt chỗ theo em của KHUNG (như vạch) – số đúng vạch dù cỡ số đổi */ }   /* #187 (rà lỗi lặp K38 → K39): số trục có font-size .75em → em của số nhỏ hơn em vạch; chia .75 để số đứng ĐÚNG vạch (trước số 10 nằm ở vạch ~7,5) */
      }
      var cols = el("div.l3-cot-cols"); plot.appendChild(cols);
      var thieu = null;
      (P.cot || []).forEach(function (c, k) {
        var col = el("div.l3-cot-c"), bar = el("div.l3-cot-b"), lb = el("div.l3-cot-t", c.ten);
        bar.style.background = c.mau || XANH;
        if (c.v == null) { bar.classList.add("thieu"); thieu = { bar: bar, col: col, k: k }; cur[k] = 0; bar.style.height = "0em"; }
        else bar.style.height = (c.v / MAX * HH) + "em";
        col.appendChild(bar); col.appendChild(lb); cols.appendChild(col);
      });
      if (thieu && P.keo) {
        var cl = el("div.l3-cot-tay", { role: "slider", "aria-label": "đỉnh cột " + P.cot[thieu.k].ten }); thieu.bar.appendChild(cl);
        var drag = false;
        var move = function (e) { var r = plot.getBoundingClientRect(), f = (r.bottom - e.clientY) / r.height * MAX; f = Math.max(0, Math.min(MAX, Math.round(f / B) * B)); cur[thieu.k] = f; thieu.bar.style.height = (f / MAX * HH) + "em"; K.changed(); };
        K.on(cl, "pointerdown", function (e) { e.preventDefault(); drag = true; try { cl.setPointerCapture(e.pointerId); } catch (x) {} });
        K.on(cl, "pointermove", function (e) { if (drag) move(e); }); K.on(cl, "pointerup", function () { drag = false; }); K.on(cl, "pointercancel", function () { drag = false; });
        cl.style.touchAction = "none";
        plot.addEventListener("click", function (e) { if (e.target === cl) return; move(e); });
        thieu.bar.parentNode.classList.add("keo");
      }
      card.appendChild(plot); K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return {};
    }
  });

  Play.register("l3_bong", {
    html: true, answer: true, redo: true,
    build: function (K) {
      var P = K.play, q = K.q, sel = K.saved != null && K.saved !== "" ? K.saved : null, card = el("div.l2-card.l3-bong"), tia = el("div.l3-bong-tia"), bong = el("div.l3-bong-b"), idOf = {};
      (q.choices || []).forEach(function (c) { idOf[c.text] = c.id; });
      var pos = function (v) { return 8 + (v - P.lo) / (P.hi - P.lo) * 84; };
      tia.appendChild(el("div.l3-bong-truc"));
      for (var t = 0; t <= 10; t++) { var g = el("div.l3-bong-g" + (t % 5 === 0 ? ".dai" : "")); g.style.left = (8 + t * 8.4) + "%"; tia.appendChild(g); }
      var vach = {};
      [P.lo, P.hi].forEach(function (v) {
        var b = el("button.l3-bong-v", { type: "button", "data-id": idOf[String(v)], "aria-pressed": "false", "aria-label": "vạch " + v }, el("span.l3-bong-vd"), el("span.l3-bong-vs", String(v)));
        b.style.left = pos(v) + "%"; vach[v] = b; tia.appendChild(b);
        K.on(b, "click", function () { sel = idOf[String(v)]; paint(true); K.changed(); });
      });
      bong.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#E5484D" stroke="' + NHAT + '" stroke-width="2.6"/><path d="M6 20Q20 12 34 20M6 20Q20 28 34 20" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/><circle cx="14" cy="13" r="3.2" fill="#fff" opacity=".7"/></svg>';
      tia.appendChild(bong);
      function selVal() { return sel === idOf[String(P.lo)] ? P.lo : sel === idOf[String(P.hi)] ? P.hi : null; }
      function paint(anim) {
        var v = selVal(); bong.style.transition = anim ? "left .9s cubic-bezier(.4,.1,.3,1)" : "none"; bong.style.left = pos(v == null ? P.n : v) + "%";
        [P.lo, P.hi].forEach(function (x) { vach[x].classList.toggle("chon", v === x); vach[x].setAttribute("aria-pressed", v === x ? "true" : "false"); });
      }
      card.appendChild(tia); paint(false); K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return { reset: function (i) { if (!i) { sel = null; paint(false); K.changed(); } }, getValue: function () { return sel; }, isComplete: function () { return sel != null; } };
    }
  });

  /* #174 (Minh 24/12 K11 "Nên cho con thả bóng 463 rồi điền số được làm tròn. Level khó hơn chỉ điền đáp án ko cần kéo thả"):
     l3_bong_tha – tia số lo…hi (10 khoảng), quả bóng nằm trong rổ phía trên. Con KÉO bóng thả xuống tia (hoặc CHẠM một vạch) → bóng đậu đúng vạch gần nhất,
     số của vạch hiện dưới bóng. Không chấm chỗ thả – chỉ để con tự đặt số lên tia; đáp số (số đã làm tròn) gõ ở ô lõi (type number). ↻: bóng về rổ. */
  /* #202 (Minh 28/12 23:30 "Bài làm tròn hiện number line dài hơn và cho kéo qua trái qua phải để tránh lộ đáp án"): l3_bong_tha mới.
     Tia số DÀI 5 chục (5 trăm…): mọi số tròn chục đều ghi, vạch 5 dài hơn; đoạn chứa số cần làm tròn KHÔNG nằm giữa (lệch trái hoặc phải tuỳ số), không đánh dấu sẵn mốc nào.
     Khung chỉ thấy một phần tia: vuốt / kéo tia sang trái, phải để xem. Quả bóng nằm trong rổ (luôn ở góc khung): con KÉO bóng thả xuống tia (hoặc chạm một vạch)
     → bóng đậu vạch gần nhất, số của vạch hiện trên bóng; kéo bóng sát mép khung thì tia tự trượt. Không chấm chỗ thả; đáp số gõ ở ô lõi (D108). ↻: bóng về rổ.
     Bản in (khung ẩn .td-chup): vẽ đủ cả tia, không cuộn. */
  Play.register("l3_bong_tha", {
    html: true, redo: true,
    build: function (K) {
      var P = K.play, IN = !!(K.host.closest && K.host.closest(".td-chup")), HG = (P.hi - P.lo) || 10, ST = HG / 10, NS = "http://www.w3.org/2000/svg";
      var a = [0, 2, 3][(Math.round(P.n / ST) * 7 + Math.round(P.lo / HG) * 3) % 3];   // đoạn [lo, hi] sát mép trái (a = 0) hoặc khuất bên phải (a = 2, 3) – không bao giờ giữa khung lúc mở
      var A = P.lo - a * HG; if (A < 0) A = 0; var Z = A + 5 * HG, UE = 1.05, PAD = 1.6, EM = 20, Y = 3.5, H = 5.6, W = PAD * 2 + 50 * UE, VIEW = l2Doc177() ? 15.5 : 23;
      var card = el("div.l2-card.l3-bong.l3-bong-tha.l3-t202"), top = el("div.l3-t2-top"), ro = el("div.l3-t2-ro"), vp = el("div.l3-t2-vp"), wrap = el("div.l3-t2-wrap"), at = null;
      function xOf(v) { return PAD + (v - A) / ST * UE; }
      function mk(tag, o) { var n = document.createElementNS(NS, tag); for (var k in o) n.setAttribute(k, o[k]); return n; }
      var svg = mk("svg", { "class": "l3-t2-svg", viewBox: "0 0 " + (W * EM).toFixed(1) + " " + (H * EM), role: "img", "aria-label": "tia số từ " + A + " đến " + Z });
      svg.style.width = W + "em"; svg.style.height = H + "em"; wrap.style.width = W + "em"; wrap.style.height = H + "em";
      svg.appendChild(mk("path", { d: "M" + (0.5 * EM) + " " + (Y * EM) + "H" + ((W - 0.35) * EM).toFixed(1), stroke: NHAT, "stroke-width": 4.5, "stroke-linecap": "round" }));
      svg.appendChild(mk("path", { d: "M" + ((W - 0.85) * EM).toFixed(1) + " " + (Y * EM - 8) + "L" + ((W - 0.3) * EM).toFixed(1) + " " + (Y * EM) + "L" + ((W - 0.85) * EM).toFixed(1) + " " + (Y * EM + 8), fill: "none", stroke: NHAT, "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      for (var k = 0; k <= 50; k++) {
        var v = A + k * ST, x = xOf(v) * EM, h = k % 10 === 0 ? 14 : k % 5 === 0 ? 10 : 6.5;
        svg.appendChild(mk("path", { d: "M" + x.toFixed(1) + " " + (Y * EM - h) + "V" + (Y * EM + h), stroke: NHAT, "stroke-width": k % 10 === 0 ? 3.6 : k % 5 === 0 ? 3 : 2.2, "stroke-linecap": "round" }));
        if (k % 10 === 0) { var t = mk("text", { x: x.toFixed(1), y: (Y * EM + 40), "text-anchor": "middle", "font-size": 22, "font-weight": 900, fill: NHAT, "font-family": "Nunito, Arial, sans-serif" }); t.textContent = String(v); svg.appendChild(t); }
      }
      var BONG = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#E5484D" stroke="' + NHAT + '" stroke-width="2.6"/><path d="M6 20Q20 12 34 20M6 20Q20 28 34 20" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/><circle cx="14" cy="13" r="3.2" fill="#fff" opacity=".7"/></svg>';
      var bong = el("div.l3-t2-b0", { role: "button", "aria-label": "quả bóng – kéo thả xuống tia số", tabindex: "0" }); bong.innerHTML = BONG;   // bóng trong rổ
      var dau = el("div.l3-t2-b1", { role: "button", "aria-label": "quả bóng trên tia số" }); dau.innerHTML = BONG; dau.hidden = true;   // bóng đã đậu trên tia
      var so = el("div.l3-t2-so"); so.hidden = true;
      ro.appendChild(bong); top.appendChild(ro); wrap.appendChild(svg); wrap.appendChild(dau); wrap.appendChild(so); vp.appendChild(wrap);
      function zz(n) { var r = n.getBoundingClientRect(); return n.offsetWidth ? r.width / n.offsetWidth : 1; }
      function vAt(cx) { var r = svg.getBoundingClientRect(); if (!r.width) return null; var xe = (cx - r.left) / r.width * W, k = Math.round((xe - PAD) / UE); return k < 0 || k > 50 ? null : A + k * ST; }
      function dat(v, anim) {
        at = v; bong.style.visibility = "hidden"; dau.hidden = false; so.hidden = false; so.textContent = String(v);
        dau.style.transition = anim ? "left .3s ease" : "none"; so.style.transition = dau.style.transition; dau.style.left = xOf(v) + "em"; so.style.left = (xOf(v) / 0.85) + "em"; K.pop(dau);   /* nhãn số cỡ chữ .85em → đổi em cho đúng chỗ */ K.changed && K.changed();
      }
      function veRo() { at = null; bong.style.visibility = ""; dau.hidden = true; so.hidden = true; }
      function keoBong(src, e) {   // kéo bóng (từ rổ hoặc trên tia): bóng ma theo ngón tay ở body (không bị zoom/cuộn cắt)
        e.preventDefault(); var r0 = src.getBoundingClientRect(), id = e.pointerId, moved = false, x0 = e.clientX, y0 = e.clientY, g = null, loop = 0, lastX = x0;
        try { src.setPointerCapture(id); } catch (er) {}
        function mv(ev) { if (ev.pointerId !== id) return; if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 5) { moved = true; g = src.cloneNode(true); g.className = "l3-t2-ma"; g.hidden = false; g.style.cssText = "position:fixed;left:0;top:0;width:" + r0.width + "px;height:" + r0.height + "px;z-index:80;pointer-events:none;"; document.body.appendChild(g); src.style.visibility = "hidden"; if (src === dau) so.hidden = true; }
          if (!moved) return; lastX = ev.clientX; g.style.transform = "translate(" + (ev.clientX - r0.width / 2) + "px," + (ev.clientY - r0.height / 2) + "px)";
          var rv = vp.getBoundingClientRect(), m = rv.width * 0.12; if (!IN && !loop && (ev.clientX < rv.left + m || ev.clientX > rv.right - m)) loop = setInterval(function () { var r2 = vp.getBoundingClientRect(), mm = r2.width * 0.12, d = lastX < r2.left + mm ? -1 : lastX > r2.right - mm ? 1 : 0; if (!d) { clearInterval(loop); loop = 0; return; } vp.scrollLeft += d * 9 / zz(vp); }, 30); }
        function up(ev) { if (ev.pointerId !== id) return; src.removeEventListener("pointermove", mv); src.removeEventListener("pointerup", up); src.removeEventListener("pointercancel", up); if (loop) clearInterval(loop); loop = 0;
          if (!moved) { if (src === dau) so.hidden = false; return; }
          if (g) g.remove(); src.style.visibility = "";
          var rv = vp.getBoundingClientRect(), v = vAt(ev.clientX);
          if (ev.clientY < rv.top - 30 || ev.clientY > rv.bottom + 40 || ev.clientX < rv.left - 10 || ev.clientX > rv.right + 10 || v == null) { veRo(); return; }
          dat(v, false); }
        src.addEventListener("pointermove", mv); src.addEventListener("pointerup", up); src.addEventListener("pointercancel", up);
      }
      bong.addEventListener("pointerdown", function (e) { keoBong(bong, e); });
      dau.addEventListener("pointerdown", function (e) { e.stopPropagation(); keoBong(dau, e); });
      /* chạm một vạch → bóng tới vạch đó · kéo chuột trên tia → trượt tia (màn cảm ứng: vuốt cuộn sẵn) */
      var pan = null;
      vp.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && e.target !== dau && !dau.contains(e.target)) pan = { x: e.clientX, s: vp.scrollLeft, id: e.pointerId, moved: false }; });
      K.on(window, "pointermove", function (e) { if (!pan || e.pointerId !== pan.id) return; var d = e.clientX - pan.x; if (Math.abs(d) > 6) pan.moved = true; if (pan.moved) vp.scrollLeft = pan.s - d / zz(vp); });
      K.on(window, "pointerup", function () { if (pan) setTimeout(function () { pan = null; }, 0); });
      wrap.addEventListener("click", function (e) { if ((pan && pan.moved) || e.target === dau || dau.contains(e.target)) return; var r = svg.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * H; if (y < Y - 1.6 || y > Y + 1.4) return; var v = vAt(e.clientX); if (v != null) dat(v, true); });
      /* #218 (Minh duyệt lô 215, K11-L3 "người dùng chuột, không có touchpad"): nút ◀ ▶ hai bên tia số – bấm là tia trượt nửa khung; tới đầu / cuối tia thì nút mờ */
      var CHEV = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M15 4 7 12l8 8" : "M9 4l8 8-8 8") + '" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
      var hang = el("div.l3-t2-hang"), nutT = el("button.l3-t2-nut", { type: "button", "data-cuon": "-1", "aria-label": "cuộn tia số sang trái" }), nutP = el("button.l3-t2-nut", { type: "button", "data-cuon": "1", "aria-label": "cuộn tia số sang phải" });
      nutT.innerHTML = CHEV(-1); nutP.innerHTML = CHEV(1);
      function veNut() { var mx = vp.scrollWidth - vp.clientWidth; nutT.disabled = vp.scrollLeft <= 3; nutP.disabled = vp.scrollLeft >= mx - 3; }
      function cuon(d) { var to = Math.max(0, Math.min(vp.scrollWidth - vp.clientWidth, vp.scrollLeft + d * vp.clientWidth * 0.5)); if (vp.scrollTo && !K.reduced) vp.scrollTo({ left: to, behavior: "smooth" }); else vp.scrollLeft = to; K.later ? K.later(veNut, 450) : setTimeout(veNut, 450); }
      K.on(nutT, "click", function (e) { e.stopPropagation(); cuon(-1); }); K.on(nutP, "click", function (e) { e.stopPropagation(); cuon(1); });
      vp.addEventListener("scroll", veNut, { passive: true });
      hang.appendChild(nutT); hang.appendChild(vp); hang.appendChild(nutP);
      card.appendChild(top); card.appendChild(IN ? vp : hang);
      if (IN) card.classList.add("in202"); else { vp.style.width = VIEW + "em"; requestAnimationFrame(veNut); }
      veRo(); K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return { reset: function (i) { if (!i) { veRo(); vp.scrollLeft = 0; veNut(); } }, state: function () { return { at: at, cuon: vp.scrollLeft }; } };
    }
  });
  Play.style("l3t202", px([
    ".l3-t202 .l3-t2-hang{display:flex;align-items:center;gap:.35em}",
    ".l3-t202 .l3-t2-nut{flex:none;width:2.3em;height:2.3em;margin-top:1.4em;border-radius:50%;border:3px solid #361D46;background:#FCB515;color:#361D46;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;box-shadow:0 3px 0 #361D46;touch-action:manipulation}",
    ".l3-t202 .l3-t2-nut svg{width:1.25em;height:1.25em}.l3-t202 .l3-t2-nut:active{transform:translateY(2px);box-shadow:0 1px 0 #361D46}",
    ".l3-t202 .l3-t2-nut:disabled{opacity:.35;cursor:default;box-shadow:none}",
    ".l3-t202{display:flex;flex-direction:column;align-items:flex-start;gap:.1em;padding:.5em .9em .6em}",
    ".l3-t202 .l3-t2-top{height:3.4em;width:100%;position:relative}",
    ".l3-t202 .l3-t2-ro{position:absolute;left:.5em;top:1.9em;width:3.6em;height:1.2em;border:3px solid #361D46;border-top:0;border-radius:0 0 1.3em 1.3em;background:#FFF4D6}",
    ".l3-t202 .l3-t2-b0{position:absolute;left:50%;top:-1.75em;width:2.5em;height:2.5em;margin-left:-1.25em;cursor:grab;touch-action:none;z-index:2}",
    ".l3-t202 .l3-t2-b0 svg,.l3-t202 .l3-t2-b1 svg{width:100%;height:100%;display:block}",
    ".l3-t202 .l3-t2-vp{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:thin;overscroll-behavior-x:contain;cursor:grab;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 1em,#000 calc(100% - 1em),transparent);mask-image:linear-gradient(90deg,transparent 0,#000 1em,#000 calc(100% - 1em),transparent)}",
    ".l3-t202.in202 .l3-t2-vp{overflow:visible;-webkit-mask-image:none;mask-image:none}",
    ".l3-t202 .l3-t2-wrap{position:relative}.l3-t202 .l3-t2-svg{display:block}",
    ".l3-t202 .l3-t2-b1{position:absolute;top:1.05em;width:2.4em;height:2.4em;margin-left:-1.2em;cursor:grab;touch-action:none;z-index:2}",
    ".l3-t202 .l3-t2-so{position:absolute;top:.05em;transform:translateX(-50%);background:#FCB515;color:#361D46;font:900 .85em Nunito,sans-serif;padding:.05em .45em;border-radius:.6em;z-index:3;white-space:nowrap}"
  ].join("")));

  Play.register("l3_dong", {
    html: true, redo: "lai",
    build: function (K) {
      /* #174 (Minh 24/12 K33 "Hình xấu. Nét vẽ tràn cả ra ngoài"): BÌNH vẽ lại bằng SVG – miệng, cổ, thân bo tròn; nước và vạch đỏ nằm GỌN trong thân bình
         (cắt theo thân), vạch chia mỗi 1 l bên trái (không ghi số), cờ "đổ tới đây" ngoài thân bên phải. Đổ quá vạch thân bình thì nước tràn qua miệng. */
      var P = K.play, MAX = P.max, muc = P.muc, lv = 0, card = el("div.l2-card.l3-dong"), cont = el("div.l3-dong-bh2"), tool = el("div.l3-dong-tool");
      var uid = "l3b" + Math.random().toString(36).slice(2, 8), Y0 = 186, Y1 = 40, HH = Y0 - Y1, yOf = function (v) { return Y0 - HH * Math.min(1, v / MAX); };
      var vs = "";
      for (var lit = 1000; lit < MAX; lit += 1000) vs += '<path d="M24 ' + yOf(lit).toFixed(1) + 'H40" stroke="#361D46" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>';
      cont.innerHTML = '<svg viewBox="0 0 196 200" class="l3-binh" aria-hidden="true"><defs><clipPath id="' + uid + '"><path d="M22 52Q22 40 34 40H126Q138 40 138 52V170Q138 188 120 188H40Q22 188 22 170Z"/></clipPath></defs>' +
        '<path d="M22 52Q22 40 34 40H126Q138 40 138 52V170Q138 188 120 188H40Q22 188 22 170Z" fill="#fff"/>' +
        '<g clip-path="url(#' + uid + ')"><rect class="l3-nuoc" x="20" width="122" y="' + Y0 + '" height="0" fill="#8CC8F0"/><rect class="l3-nuoc-m" x="20" width="122" y="' + Y0 + '" height="3" fill="#5FA9DC"/>' + vs +
        '<path d="M22 ' + yOf(muc).toFixed(1) + 'H138" stroke="#E5484D" stroke-width="3.5" stroke-dasharray="9 5"/></g>' +
        '<path d="M22 52Q22 40 34 40H126Q138 40 138 52V170Q138 188 120 188H40Q22 188 22 170Z" fill="none" stroke="#361D46" stroke-width="4" stroke-linejoin="round"/>' +
        '<rect x="52" y="22" width="56" height="20" rx="4" fill="#fff" stroke="#361D46" stroke-width="4"/><rect x="46" y="14" width="68" height="10" rx="5" fill="#E9F4FC" stroke="#361D46" stroke-width="4"/>' +
        '<path d="M142 ' + yOf(muc).toFixed(1) + 'H150" stroke="#E5484D" stroke-width="3" stroke-linecap="round"/><path d="M150 ' + (yOf(muc) - 11).toFixed(1) + 'H188V' + (yOf(muc) + 11).toFixed(1) + 'H150L156 ' + yOf(muc).toFixed(1) + 'Z" fill="#FDE7E6" stroke="#E5484D" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<text x="172" y="' + (yOf(muc) + 5).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#B5302C" font-family="Nunito,Arial,sans-serif">tới</text>' +
        '<path class="l3-tran" d="M106 14Q128 18 138 44Q146 70 142 110" fill="none" stroke="#8CC8F0" stroke-width="7" stroke-linecap="round" opacity="0"/></svg>';
      var nuoc = cont.querySelector(".l3-nuoc"), mat = cont.querySelector(".l3-nuoc-m"), tranN = cont.querySelector(".l3-tran");
      function paint() { var y = yOf(lv); nuoc.setAttribute("y", y.toFixed(1)); nuoc.setAttribute("height", (Y0 + 4 - y).toFixed(1)); mat.setAttribute("y", y.toFixed(1)); mat.setAttribute("opacity", lv > 0 ? 1 : 0); tranN.setAttribute("opacity", lv > MAX ? 1 : 0); cont.classList.toggle("tran", lv > MAX); }
      function ca(ten, ml, svg, lab) {
        var b = el("button.l3-dong-d", { type: "button", "aria-label": lab }); b.innerHTML = svg; b.appendChild(el("span.l3-dong-n", ten));
        K.on(b, "click", function () { lv += ml; b.classList.remove("rot"); void b.offsetWidth; b.classList.add("rot"); paint(); K.changed(); });
        return b;
      }
      var caSvg = '<svg viewBox="0 0 60 70"><path d="M10 12H44L40 62Q40 66 36 66H18Q14 66 14 62Z" fill="#CFEBFA" stroke="' + NHAT + '" stroke-width="3" stroke-linejoin="round"/><path d="M44 20Q58 20 56 34Q54 44 42 44" fill="none" stroke="' + NHAT + '" stroke-width="3.4"/><path d="M13 34H41" stroke="' + XANH + '" stroke-width="3"/><path d="M12 12L8 8" stroke="' + NHAT + '" stroke-width="3" stroke-linecap="round"/></svg>';
      var cocSvg = '<svg viewBox="0 0 40 50"><path d="M7 8H33L30 44Q30 47 27 47H13Q10 47 10 44Z" fill="#CFEBFA" stroke="' + NHAT + '" stroke-width="3" stroke-linejoin="round"/><path d="M9 22H31" stroke="' + XANH + '" stroke-width="3"/></svg>';
      tool.appendChild(ca("1 l", 1000, caSvg, "ca một lít")); tool.appendChild(ca("100 ml", 100, cocSvg, "cốc một trăm mi-li-lít"));
      card.appendChild(tool); card.appendChild(cont); paint();
      K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return {};
    }
  });

  /* tờ tiền Việt Nam vẽ đơn giản: màu theo mệnh giá, số to, chữ ĐỒNG */
  var MAU_TIEN = { 1000: "#D9C4A0", 2000: "#BFD9C8", 5000: "#9DC3E6", 10000: "#C9D98A", 20000: "#8CC8D9", 50000: "#F4B6C6", 100000: "#9ED9A8", 200000: "#E8A58E", 500000: "#8FB4E0" };
  function tienSvg(v, so) {   /* #187 (#185 RA lượt 1 dòng 34): số trên tờ tiền "50 000" (cách nghìn bằng khoảng trắng hẹp, như cả bộ) – trước "50.000" */
    var s = '<svg viewBox="0 0 120 64" class="l3-tien-svg" style="font-family:Nunito,Arial,sans-serif"><rect x="2" y="2" width="116" height="60" rx="8" fill="' + (MAU_TIEN[v] || "#EEE") + '" stroke="' + NHAT + '" stroke-width="3"/><rect x="9" y="9" width="102" height="46" rx="5" fill="none" stroke="' + NHAT + '" stroke-width="1.6" stroke-dasharray="4 3" opacity=".6"/>';
    s += '<circle cx="98" cy="22" r="9" fill="#fff" opacity=".55" stroke="' + NHAT + '" stroke-width="1.6"/>';
    s += '<text x="52" y="38" text-anchor="middle" font-size="' + (String(v).length > 5 ? 20 : 24) + '" font-weight="900" fill="' + NHAT + '">' + String(v).replace(/(\d)(?=(\d{3})+$)/g, "$1\u2009") + '</text><text x="52" y="52" text-anchor="middle" font-size="9" font-weight="800" fill="' + NHAT + '">ĐỒNG</text></svg>';
    return s;
  }
  Play.register("l3_tien", {
    html: true, answer: true, redo: true,
    build: function (K) {
      var q = K.q, P = K.play, sel = Array.isArray(K.saved) ? K.saved.slice() : [], card = el("div.l2-card.l3-tien"), vi = el("div.l3-tien-vi"), khay = el("div.l3-tien-khay"), nodes = {}, slots = [];
      var n = (q.choices || []).length;
      (q.choices || []).forEach(function (c) {
        var v = +String(c.text).replace(/\D/g, ""), b = el("button.l3-tien-to", { type: "button", "data-id": c.id, "aria-label": "tờ " + c.text }); b.innerHTML = tienSvg(v);
        nodes[c.id] = b; vi.appendChild(b); K.on(b, "click", function () { var i = sel.indexOf(c.id); if (i >= 0) sel.splice(i, 1); else sel.push(c.id); paint(); K.changed(); });
        var sl = el("div.l3-tien-o"); slots.push(sl); khay.appendChild(sl);
      });
      function paint() {
        (q.choices || []).forEach(function (c) { nodes[c.id].classList.toggle("di", sel.indexOf(c.id) >= 0); nodes[c.id].setAttribute("aria-pressed", sel.indexOf(c.id) >= 0 ? "true" : "false"); });
        slots.forEach(function (s, i) { UI.clear(s); var id = sel[i]; if (id) { var c = q.choices.filter(function (x) { return x.id === id; })[0], b = el("button.l3-tien-to.tren", { type: "button", "aria-label": "bỏ tờ " + c.text }); b.innerHTML = tienSvg(+String(c.text).replace(/\D/g, "")); K.on(b, "click", function () { sel.splice(sel.indexOf(id), 1); paint(); K.changed(); }); s.appendChild(b); } });
      }
      /* #174 (Minh 24/12 K37 "Khay liên qan gì câu hỏi?"): bỏ chữ "Khay" – hai chỗ mang tên theo câu chuyện (play.nhan_vi / play.nhan_khay; không có thì tự đặt):
         trả tiền → "Ví của con" / "Con đưa cô bán hàng"; trả lại tiền thừa → "Ngăn tiền của cô bán hàng" / "Cô trả lại". */
      var traLai = /trả lại/i.test(q.prompt || "");
      card.appendChild(el("div.l3-tien-nh", P.nhan_vi || (traLai ? "Ngăn tiền của cô bán hàng" : "Ví của con"))); card.appendChild(vi);
      card.appendChild(el("div.l3-tien-nh", P.nhan_khay || (traLai ? "Cô trả lại:" : "Con đưa cô bán hàng:"))); card.appendChild(khay); paint();
      K.host.appendChild(card); K.fit(card, { max: 1.4, min: 0.4 });
      return { reset: function (i) { if (!i) { sel = []; paint(); K.changed(); } }, getValue: function () { return sel.slice().sort(); }, isComplete: function () { return sel.length > 0; } };
    }
  });

  Play.register("l3_nhiet", {
    html: true, redo: "lai",
    build: function (K) {
      var P = K.play, MIN = P.min == null ? 0 : P.min, MAX = P.max || 50, card = el("div.l2-card.l3-nhiet" + (P.gon ? ".gon" : "")), WW = P.gon ? 15 : 24;
      if (l2Doc177()) WW = P.gon ? 11 : 13;   /* #177 (CON-MO #176 "K38 còn thu ~0,5 ở đt dọc"): đt dọc → ống ngắn (vạch từng độ ≈ như cũ trên màn, số to gần gấp đôi) */   /* #173 bản B: play.gon → nhiều nhiệt kế xếp dọc, tên đứng trái cùng hàng */   /* nhiệt kế nằm NGANG cho đủ chỗ đọc từng độ (khung cố định) */
      (P.ds || []).forEach(function (d) {
        var box = el("div.l3-nh-hop"), tube = el("div.l3-nh-ong"), fill = el("div.l3-nh-do"), bulb = el("div.l3-nh-bau"), t = d.t, row = el("div.l3-nh-hang");
        tube.style.width = WW + "em";
        for (var v = MIN; v <= MAX; v++) { var g = el("div.l3-nh-g" + (v % 10 === 0 ? ".l" : v % 5 === 0 ? ".m" : "")); g.style.left = ((v - MIN) / (MAX - MIN) * WW) + "em"; tube.appendChild(g); if (v % 10 === 0) { var so = el("div.l3-nh-so", String(v)), sw = el("div.l3-nh-sow"); sw.style.cssText = "position:absolute;top:0;height:100%;width:0;left:" + ((v - MIN) / (MAX - MIN) * WW) + "em"; so.style.left = "0"; sw.appendChild(so); /* #198: số nằm trong khung 0 px đặt chỗ theo em của ỐNG (như vạch) – số đứng đúng dưới vạch dù cỡ chữ số đổi (trước #187: em ÷ .72 của chính số → nâng chữ là lệch) */ tube.appendChild(sw); } }
        tube.appendChild(fill);
        function paint() { fill.style.width = ((t - MIN) / (MAX - MIN) * WW) + "em"; }
        paint();
        if (d.keo) {
          var tay = l2KimTay(el("div.l3-nh-tay", { role: "slider", "aria-label": "cột đỏ " + (d.ten || "") })); fill.appendChild(tay); box.classList.add("keo");
          var drag = false, move = function (e) { var r = tube.getBoundingClientRect(), f = (e.clientX - r.left) / r.width * (MAX - MIN) + MIN; t = Math.max(MIN, Math.min(MAX, Math.round(f))); paint(); K.changed(); };
          K.on(tay, "pointerdown", function (e) { e.preventDefault(); drag = true; try { tay.setPointerCapture(e.pointerId); } catch (x) {} });
          K.on(tay, "pointermove", function (e) { if (drag) move(e); }); K.on(tay, "pointerup", function () { drag = false; }); K.on(tay, "pointercancel", function () { drag = false; });
          tay.style.touchAction = "none";
        }
        row.appendChild(bulb); row.appendChild(tube); box.appendChild(row); if (d.ten) box.appendChild(el("div.l3-nh-ten", d.ten)); card.appendChild(box);
        if (!d.keo && (P.ds || []).length > 1) { box.classList.add("bam"); box.setAttribute("role", "button"); box.setAttribute("aria-pressed", "false"); K.on(box, "click", function () { var on = !box.classList.contains("noi"); box.classList.toggle("noi", on); box.setAttribute("aria-pressed", on ? "true" : "false"); }); }   /* #195 K38-L3-c: bấm nhiệt kế → viền vàng */
      });
      K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return {};
    }
  });

  /* #174 (Minh 24/12 K38 "Có bài kéo nhiệt kế level khó hơn chưa?"): l3_nhiet_keo – KÉO cột đỏ tới nhiệt độ đúng, CÓ CHẤM (type number, giá trị = số °C cột đỏ chỉ).
     play {min, max, dau (cột đỏ lúc đầu), ten?}. Kéo núm hoặc chạm thẳng lên ống; phím ← → (±1 °C). Nhiệt độ đang chỉ KHÔNG hiện bằng số (con phải đọc vạch). ↻: về dau. */
  Play.register("l3_nhiet_keo", {
    html: true, answer: true, redo: true,
    build: function (K) {
      var P = K.play, MIN = P.min == null ? 0 : P.min, MAX = P.max || 50, WW = l2Doc177() ? 13 : 24, dau = P.dau == null ? MIN : P.dau,   /* #177: đt dọc ống ngắn như l3_nhiet */ touched = K.saved != null && K.saved !== "", t = touched ? +K.saved : dau;
      var card = el("div.l2-card.l3-nhiet.l3-nh-keo"), box = el("div.l3-nh-hop.keo"), tube = el("div.l3-nh-ong"), fill = el("div.l3-nh-do"), bulb = el("div.l3-nh-bau"), row = el("div.l3-nh-hang");
      tube.style.width = WW + "em";
      for (var v = MIN; v <= MAX; v++) { var g = el("div.l3-nh-g" + (v % 10 === 0 ? ".l" : v % 5 === 0 ? ".m" : "")); g.style.left = ((v - MIN) / (MAX - MIN) * WW) + "em"; tube.appendChild(g); if (v % 10 === 0) { var so = el("div.l3-nh-so", String(v)), sw = el("div.l3-nh-sow"); sw.style.cssText = "position:absolute;top:0;height:100%;width:0;left:" + ((v - MIN) / (MAX - MIN) * WW) + "em"; so.style.left = "0"; sw.appendChild(so); /* #198: số nằm trong khung 0 px đặt chỗ theo em của ỐNG (như vạch) – số đứng đúng dưới vạch dù cỡ chữ số đổi (trước #187: em ÷ .72 của chính số → nâng chữ là lệch) */ tube.appendChild(sw); } }
      tube.appendChild(fill);
      var tay = el("div.l3-nh-tay", { role: "slider", tabindex: "0", "aria-label": "cột đỏ – kéo tới nhiệt độ đúng", "aria-valuemin": String(MIN), "aria-valuemax": String(MAX) }); l2KimTay(tay); fill.appendChild(tay); tay.style.touchAction = "none"; tube.style.touchAction = "none";
      function paint() { fill.style.width = ((t - MIN) / (MAX - MIN) * WW) + "em"; tay.setAttribute("aria-valuenow", String(t)); }
      function dat(x) { var n = Math.max(MIN, Math.min(MAX, Math.round(x))); if (n !== t || !touched) { t = n; touched = true; paint(); K.changed(); } }
      function theoTay(e) { var r = tube.getBoundingClientRect(); dat((e.clientX - r.left) / r.width * (MAX - MIN) + MIN); }
      var keo = false;
      K.on(tube, "pointerdown", function (e) { e.preventDefault(); keo = true; try { tube.setPointerCapture(e.pointerId); } catch (x) {} theoTay(e); });
      K.on(tube, "pointermove", function (e) { if (keo) theoTay(e); }); K.on(tube, "pointerup", function () { keo = false; }); K.on(tube, "pointercancel", function () { keo = false; });
      K.on(tay, "keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowUp") { dat(t + 1); e.preventDefault(); } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { dat(t - 1); e.preventDefault(); } });
      paint(); row.appendChild(bulb); row.appendChild(tube); box.appendChild(row); if (P.ten) box.appendChild(el("div.l3-nh-ten", P.ten)); card.appendChild(box);
      K.host.appendChild(card); K.fit(card, { max: 1.5, min: 0.4 });
      return {
        reset: function (i) { if (!i) { t = dau; touched = false; paint(); K.changed(); } },
        getValue: function () { return touched ? String(t) : ""; },
        isComplete: function () { return touched; }
      };
    }
  });

  Play.register("l3_bam_svg", {
    html: true, answer: true, redo: true,
    build: function (K) {
      var q = K.q, P = K.play, multi = !!q.multiple, sv = K.saved, sel = multi ? (Array.isArray(sv) ? sv.slice() : []) : (sv != null && sv !== "" ? sv : null), card = el("div.l2-card.l3-bs"), nodes = {};
      card.innerHTML = P.svg;
      Array.prototype.forEach.call(card.querySelectorAll("[data-id]"), function (n) {
        var id = n.getAttribute("data-id"); (nodes[id] = nodes[id] || []).push(n); n.classList.add("l3-hit"); n.setAttribute("role", "button");
        K.on(n, "click", function () { if (multi) { var i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else sel.push(id); } else sel = id; paint(); K.changed(); });
      });
      function on(id) { return multi ? sel.indexOf(id) >= 0 : sel === id; }
      function paint() { Object.keys(nodes).forEach(function (id) { nodes[id].forEach(function (n) { n.classList.toggle("chon", on(id)); n.setAttribute("aria-pressed", on(id) ? "true" : "false"); }); }); }
      paint(); K.host.appendChild(card); K.fit(card, { max: 1.6, min: 0.4 });
      return { reset: function (i) { if (!i) { sel = multi ? [] : null; paint(); K.changed(); } }, getValue: function () { return multi ? sel.slice().sort() : sel; }, isComplete: function () { return multi ? sel.length > 0 : sel != null; } };
    }
  });

  Play.style("l3k157", "@media (max-width:700px){div.play-doc .l2-card.l3-to,div.play-doc .l2-card.l3-banh,div.play-doc .l2-card.l3-cot,div.play-doc .l2-card.l3-dong,div.play-doc .l2-card.l3-nhiet,div.play-doc .l2-card.l3-bong,div.play-doc .l2-card.l3-tien,div.play-doc .l2-card.l3-bs{padding-top:3em}}\n" + px([
    ".l3-banh,.l3-to,.l3-cot,.l3-bong,.l3-dong,.l3-tien,.l3-nhiet,.l3-bs{padding:.6em 1em;display:flex;flex-direction:column;align-items:center;gap:.5em;width:max-content;max-width:none}",
    ".l3-banh{flex-direction:row}.l3-banh-ct{display:flex;flex-direction:column;align-items:center;gap:.6em}.l3-banh-st{width:9.5em}.l3-banh-svg{display:block}.l3-lat{cursor:pointer}.l3-lat:hover{opacity:.85}",
    ".l3-banh-bar{display:flex;align-items:center;gap:.6em;font-size:.95em}.l3-banh-n{min-width:1.2em;text-align:center;font-weight:900}",
    ".l3-banh-fr{height:1.5em;font-weight:900;color:#B03060;font-size:1.1em}",
    ".l3-nut{width:2.2em;height:2.2em;border-radius:50%;border:3px solid #361D46;background:#FCB515;color:#361D46;font:900 1.1em Nunito,sans-serif;box-shadow:0 3px 0 #361D46;cursor:pointer;touch-action:manipulation}.l3-nut:disabled{opacity:.35;box-shadow:none}",
    ".l3-to-luoi{display:grid;gap:3px;padding:.3em;user-select:none;-webkit-user-select:none}",
    ".l3-to-o{border:2.5px solid #B9AECB;border-radius:.3em;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}",
    ".l3-to-o.to{background:#FCB515;border-color:#361D46}.l3-to-ico{width:1.35em;height:1.35em;pointer-events:none}",
    ".l3-to-o.vien{border-color:#8E5BD0}.l3-to-o.vt{border-top-width:5px}.l3-to-o.vd{border-bottom-width:5px}.l3-to-o.vl{border-left-width:5px}.l3-to-o.vr{border-right-width:5px}",
    ".l3-to-so{font-size:.62em;font-weight:900;pointer-events:none}",
    ".l3-to-dem{height:1.4em;font-weight:900;font-size:.9em;color:#6A5877}",
    ".l3-cot-dv{font-size:.8em;color:#6A5877}.l3-cot-lu{position:relative;width:20em;margin:.4em 0 1.8em 2em;border-left:3px solid #361D46;border-bottom:3px solid #361D46}",
    ".l3-cot-ln{position:absolute;left:0;right:0;height:0;border-top:1.5px solid #E3DCEC}.l3-cot-so{position:absolute;left:-2.2em;width:1.8em;text-align:right;font-size:.75em;font-weight:800;transform:translateY(50%)}",
    ".l3-cot-cols{position:absolute;inset:0;display:flex;justify-content:space-around;align-items:flex-end}.l3-cot-c{position:relative;width:3.4em;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}",
    ".l3-cot-b{width:100%;border:2.5px solid #361D46;border-bottom:0;border-radius:.3em .3em 0 0;position:relative}.l3-cot-b.thieu{border-style:dashed;background:transparent!important;min-height:0}",
    ".l3-cot-t{position:absolute;top:100%;margin-top:.3em;font-size:.78em;font-weight:800;white-space:nowrap}",
    ".l3-cot-tay{position:absolute;left:-.3em;right:-.3em;top:-1.7em;height:1.6em;border-radius:.8em;background:#FCB515;border:3px solid #361D46;cursor:ns-resize;z-index:2;box-shadow:0 3px 0 #361D46}.l3-cot-tay::after{content:'⇅';position:absolute;inset:0;text-align:center;font-weight:900;line-height:1.2em}",
    ".l3-bong-tia{position:relative;width:24em;height:7em}.l3-bong-truc{position:absolute;left:3%;right:3%;top:4.4em;height:5px;background:#361D46;border-radius:3px}",
    ".l3-bong-g{position:absolute;top:4.1em;width:3px;height:.9em;background:#361D46;margin-left:-1.5px}.l3-bong-g.dai{height:1.3em;top:3.9em}",
    ".l3-bong-v{position:absolute;top:2.9em;width:4.2em;height:4.2em;margin-left:-2.1em;border:0;background:none;cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center}",
    ".l3-bong-vd{width:1.3em;height:1.3em;border-radius:50%;background:#fff;border:4px solid #361D46;margin-top:.5em}.l3-bong-vs{font:900 1em Nunito,sans-serif;margin-top:.15em;color:#361D46}",
    ".l3-bong-v.chon .l3-bong-vd{background:#FCB515;box-shadow:0 0 0 5px rgba(252,181,21,.45)}",
    ".l3-bong-b{position:absolute;top:1.7em;width:2.4em;height:2.4em;margin-left:-1.2em;pointer-events:none}.l3-bong-b svg{width:100%;height:100%}",
    /* #174 K11 thả bóng */
    ".l3-bong-tha .l3-bong-tia{height:8.6em}.l3-bong-tha .l3-bong-truc{top:6em}.l3-bong-tha .l3-bong-g{top:5.7em}.l3-bong-tha .l3-bong-g.dai{top:5.5em}",
    ".l3-bong-g.nut{border:0;padding:0;cursor:pointer;touch-action:manipulation}.l3-bong-g.nut::after{content:'';position:absolute;left:-.7em;right:-.7em;top:-.9em;bottom:-.6em}",
    ".l3-bong-moc{position:absolute;top:7.1em;transform:translateX(-50%);font:900 1em Nunito,sans-serif;color:#361D46}",
    ".l3-bong-tha .l3-bong-b{top:3.4em;pointer-events:auto;cursor:grab;touch-action:none;z-index:2}.l3-bong-tha .l3-bong-b.o-ro{left:8%;top:.2em}",
    ".l3-bong-ro{position:absolute;left:8%;top:1.9em;width:3.4em;height:1.1em;margin-left:-1.7em;border:3px solid #361D46;border-top:0;border-radius:0 0 1.2em 1.2em;background:#FFF4D6}",
    ".l3-bong-so{position:absolute;top:1.3em;transform:translateX(-50%);background:#FCB515;color:#361D46;font:900 .85em Nunito,sans-serif;padding:.05em .45em;border-radius:.6em}",
    ".l3-dong{flex-direction:row;gap:1.6em}.l3-dong-tool{display:flex;flex-direction:column;gap:.8em}.l3-dong-d{display:flex;flex-direction:column;align-items:center;border:3px solid #361D46;border-radius:16px;background:#FFF3DE;padding:.3em .8em;cursor:pointer;box-shadow:0 3px 0 #361D46;touch-action:manipulation;font:800 .9em Nunito,sans-serif;color:#361D46}",
    ".l3-dong-d svg{width:3em;height:3.4em}.l3-dong-d.rot svg{animation:l3rot .45s}",
    ".l3-dong-bh{position:relative;width:8em;height:9em;border:4px solid #361D46;border-top:0;border-radius:0 0 1.2em 1.2em;background:#fff;overflow:visible}",
    ".l3-dong-nuoc{position:absolute;left:0;right:0;bottom:0;background:#8CC8F0;border-radius:0 0 1em 1em;transition:height .5s}.l3-dong-muc{position:absolute;left:-.6em;right:-.6em;height:0;border-top:4px solid #E5484D}",
    ".l3-dong-bh.tran{box-shadow:0 0 0 4px rgba(229,72,77,.3)}",
    ".l3-dong-bh2{width:9.8em;height:10em}.l3-dong-bh2 svg{width:100%;height:100%;display:block}.l3-dong-bh2 .l3-nuoc,.l3-dong-bh2 .l3-nuoc-m{transition:y .5s,height .5s}",
    ".l3-tien-vi,.l3-tien-khay{display:flex;flex-wrap:wrap;gap:.5em;justify-content:center;width:34em;max-width:none}.l3-tien-nh{font-size:1em;font-weight:800;color:#361D46;align-self:flex-start}",
    ".l3-tien-o{width:6.4em;height:3.6em;border:3px dashed #C9BEDA;border-radius:.5em;display:flex;align-items:center;justify-content:center}",
    ".l3-tien-to{width:6.4em;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}.l3-tien-to.di{opacity:.18}.l3-tien-to.tren{width:100%}.l3-tien-svg{width:100%;display:block}",
    ".l3-nhiet{gap:1.6em}.l3-nh-hop{display:flex;flex-direction:column;align-items:flex-start;gap:.1em}.l3-nh-hang{display:flex;align-items:center;padding:1.4em 1em 1.6em 0}",
    ".l3-nh-ong{position:relative;height:1.3em;background:#fff;border:3px solid #361D46;border-left:0;border-radius:0 .25em .25em 0}",
    ".l3-nh-do{position:absolute;left:0;top:.18em;bottom:.18em;background:#E5484D;border-radius:0}",   /* #202 (Minh 28/12 K38-L3-a "Ô nhiệt độ bo tròn khó nhìn"): đầu cột đỏ VUÔNG + vạch đậm đúng đầu cột → đọc thẳng lên vạch chia */
    ".l3-nh-do::after{content:'';position:absolute;right:-1.5px;top:-.18em;bottom:-.18em;width:3px;background:#1F1030;border-radius:1px}",
    ".l3-nh-bau{width:2.4em;height:2.4em;border-radius:50%;background:#E5484D;border:3px solid #361D46;margin-right:-.6em;z-index:1}",
    ".l3-nh-g{position:absolute;bottom:100%;width:2px;height:.4em;background:#361D46;margin-bottom:.1em}.l3-nh-g.m{height:.65em}.l3-nh-g.l{height:.95em;width:3px}",
    ".l3-nh-so{position:absolute;top:100%;margin-top:.25em;font-size:.72em;font-weight:900;transform:translateX(-50%)}",
    ".l3-nh-ten{font-size:.85em;font-weight:900;padding-left:3.2em}",
    ".l3-nhiet.gon{display:grid;grid-auto-flow:column;grid-template-rows:repeat(4,auto);gap:.1em 1.4em;align-items:center}.l3-nhiet.gon .l3-nh-hop{flex-direction:row;align-items:center}.l3-nhiet.gon .l3-nh-ten{order:-1;width:5em;padding:0 .4em 0 0;text-align:right}.l3-nhiet.gon .l3-nh-hang{padding:.75em .6em 1.15em 0}.l3-nhiet.gon .l3-nh-bau{width:1.9em;height:1.9em}.l3-nhiet.gon .l3-nh-ong{height:1.05em}",
    /* #195 (Minh duyệt 27/12 K38-L3-a, K38-L3-d "nút vàng to, khó nhìn độ bên trên – làm bé lại"): núm nhỏ, chỉ cao bằng ống (không che vạch, số); vùng chạm vẫn rộng (::before trong suốt) */
    ".l3-nh-tay{position:absolute;right:-.42em;top:-.18em;width:.84em;height:1.36em;border-radius:.42em;background:#FCB515;border:3px solid #1F1030;box-shadow:0 0 0 1.5px #fff;cursor:ew-resize;z-index:2;box-sizing:border-box}.l3-nh-tay::before{content:'';position:absolute;left:-.55em;right:-.55em;top:-.35em;bottom:-.35em}",
    /* #201 (D117): kim chỉ giữa núm – đường đậm 3 px từ đáy núm thẳng lên trên vạch chia dài nhất, mũi tam giác trên cùng chỉ xuống; vạch chia đặt giữa (translateX -50%) để kim, vạch, số cùng một tâm */
    ".l3-nh-kim{position:absolute;left:50%;width:3px;transform:translateX(-50%);top:-1.2em;bottom:.1em;background:#1F1030;border-radius:1.5px;pointer-events:none}",
    ".l3-nh-mui{position:absolute;left:50%;top:-1.66em;width:.72em;height:.54em;transform:translateX(-50%);pointer-events:none}.l3-nh-mui svg{display:block;width:100%;height:100%}",
    ".l3-nh-g{transform:translateX(-50%)}.l3-nh-hop.keo .l3-nh-hang{padding-top:1.8em}",
    /* #195 (Minh duyệt 27/12 K38-L3-c): bấm một nhiệt kế → viền vàng quanh nhiệt kế đó (bật nhiều cái cũng được), bấm lại → tắt. Chỉ để con dễ nhìn – không chấm */
    ".l3-nh-hop.bam{cursor:pointer;border-radius:.6em;outline:3px solid transparent;outline-offset:.1em;transition:outline-color .15s}.l3-nh-hop.bam.noi{outline-color:#FCB515;background:#FFF8E1}",
    ".l3-bs svg{max-width:26em;display:block}.l3-hit{cursor:pointer}.l3-hit:hover{filter:brightness(1.08)}",
    ".l3-hit.chon,.l3-hit.chon .sh{stroke:#FCB515!important;stroke-width:6!important}.l3-hit.chon{filter:drop-shadow(0 0 4px rgba(252,181,21,.9))}",
    /* #203 (Minh 29/12 K12-L2-b "khi chọn chỉ tô Ô, đừng tô chữ số – tô số lên thì không thấy số"): chữ trong vật được chọn không bị viền vàng; ô có số thì tô nền vàng nhạt */
    ".l3-hit.chon text,.l3-hit.chon tspan{stroke:none!important;stroke-width:0!important}.l3-hit.chon:has(text) > rect{fill:#FFE38A!important}"
  ].join("")));
  Play.style("l3a157", "@keyframes l3rot{0%{transform:rotate(0)}50%{transform:rotate(-35deg)}100%{transform:rotate(0)}}");

  /* ===== 📝 #161 (Minh duyệt đề thầy Đăng 21/12 12:14) · cơ chế mới lớp 2 – khung trắng CỐ ĐỊNH, nút ↻ góc trên trái =====
       l2_khung10   khung 10 ô có sẵn chấm đỏ; bấm chấm xanh ở ngoài → bay vào ô trống của khung; bấm chấm xanh trong khung → bay ra lại (đủ 10 thì không vào nữa)
       l2_gio       giỏ đầy (vài quả lấp ló, không đếm được); bấm giỏ → 1 quả bay ra đống bên ngoài; đống lớn tới P.max_dong quả rồi giữ nguyên, bấm vẫn bay ra
       l2_keo_tu_do N vật xếp gọn bên trái khung, bên phải là chỗ trống; con kéo từng vật tới đâu cũng được (trong khung) – chỉ để nháp
       l2_dong_nuoc (answer, order) trên: vòi nước · bình đong · vườn rau – kéo bình vào vòi = đầy, kéo bình sang bình = rót, kéo bình ra vườn = đổ;
                    dưới: 4 thẻ việc xếp dọc cạnh số 1–4 – kéo (hoặc chạm thẻ này rồi thẻ kia) để đổi chỗ, thành câu chuyện. value = mảng id theo thứ tự. */
  function hopCo(el0, w, h) { el0.style.width = w + "em"; el0.style.height = h + "em"; return el0; }
  function rectOf(n) { return n && n.getBoundingClientRect ? n.getBoundingClientRect() : null; }

  Play.register("l2_khung10", {
    html: true, redo: true,
    build: function (K) {
      var P = K.play, DO = P.do || 8, XANH = P.xanh || 7, card = el("div.l2-card.l2-k10"), khung = el("div.l2-k10-khung"), ngoai = el("div.l2-k10-ngoai");
      var cells = lap(10, function () { var c = el("span.l2-k10-o"); khung.appendChild(c); return c; });
      var homes = lap(XANH, function () { var c = el("span.l2-k10-cho"); ngoai.appendChild(c); return c; });
      var vao = lap(XANH, function () { return -1; });   // ô khung mà chấm xanh i đang ở (−1 = ở ngoài)
      var last = null;
      function cham(cls) { return el("span.l2-k10-ch." + cls); }
      function paint() {
        var dich = null;
        cells.forEach(function (c, k) { UI.clear(c); if (k < DO) c.appendChild(cham("do")); });
        homes.forEach(function (c) { UI.clear(c); });
        vao.forEach(function (o, i) {
          var b = el("button.l2-k10-b", { type: "button", "aria-label": o < 0 ? "chấm xanh ở ngoài" : "chấm xanh trong khung" }, cham("xanh"));
          K.on(b, "click", function () {
            var a = rectOf(b);
            if (vao[i] < 0) { var tr = -1; for (var k = DO; k < 10; k++) if (vao.indexOf(k) < 0) { tr = k; break; } if (tr < 0) { b.classList.remove("rung"); void b.offsetWidth; b.classList.add("rung"); return; } vao[i] = tr; }
            else vao[i] = -1;
            last = { i: i, a: a, src: b.firstChild }; paint(); K.changed();
          });
          (o < 0 ? homes[i] : cells[o]).appendChild(b);
          if (last && last.i === i) dich = b.firstChild;
        });
        if (last && dich) bayHinh(K, last.src, last.a, dich);
        last = null;
      }
      card.appendChild(khung); card.appendChild(ngoai); paint();
      K.host.appendChild(card); K.fit(card, { max: 2, min: 0.4 });
      return { reset: function (init) { if (init) return; vao = vao.map(function () { return -1; }); paint(); } };
    }
  });

  Play.register("l2_gio", {
    html: true, redo: true,
    build: function (K) {
      var P = K.play, VAT = P.vat || "tao", MAXD = P.max_dong || 7, n = 0, card = el("div.l2-card.l2-gio");
      var gio = el("button.l2-gio-b", { type: "button", "aria-label": "bấm giỏ để lấy quả ra" }), dong = el("div.l2-gio-dong");
      [[17, 4, -12], [34, -2, 8], [51, 4, -6], [25, 12, 10], [43, 12, -4]].forEach(function (p) { var s = ico(VAT, "l2-gio-lo"); s.style.left = p[0] + "%"; s.style.top = p[1] + "%"; s.style.transform = "rotate(" + p[2] + "deg)"; gio.appendChild(s); });
      gio.appendChild(ico(P.dung || "gio", "l2-gio-gio"));
      var CHO = [[2, 64], [26, 66], [50, 64], [74, 66], [14, 38], [40, 36], [62, 40], [28, 12], [52, 14], [40, -10]];   // đống: đáy 4, giữa 3, trên 2, đỉnh 1 (%)
      var cho = CHO.slice(0, MAXD).map(function (p) { var s = el("span.l2-gio-cho"); s.style.left = p[0] + "%"; s.style.top = p[1] + "%"; dong.appendChild(s); return s; });
      function paint(anim) {
        cho.forEach(function (c, k) { UI.clear(c); if (k < Math.min(n, MAXD)) c.appendChild(ico(VAT, "l2-gio-qua")); });
        if (anim && n > 0) { var t = cho[Math.min(n, MAXD) - 1].firstChild, src = gio.querySelector(".l2-gio-lo"); bayHinh(K, ico(VAT), rectOf(src), t); }   // quả bay từ giỏ vào đống (quả thứ 8 trở đi chui vào quả thứ 7)
      }
      K.on(gio, "click", function () { n++; gio.classList.remove("rung"); void gio.offsetWidth; gio.classList.add("rung"); paint(true); K.changed(); });
      card.appendChild(gio); card.appendChild(dong); paint(false);
      K.host.appendChild(card); K.fit(card, { max: 2, min: 0.4 });
      return { reset: function (init) { if (init) return; n = 0; paint(false); } };
    }
  });

  Play.register("l2_keo_tu_do", {
    html: true, redo: true,
    build: function (K) {
      var P = K.play, N = P.n || 10, COT = P.cot || 7, W = P.rong || 25, H = P.cao || 11.5, S = 1.75, card = hopCo(el("div.l2-card.l2-ktd"), W, H), vats = [];
      function cho0(i) { return [0.5 + (i % COT) * (S + 0.05), 0.5 + Math.floor(i / COT) * (S + 0.2)]; }   // xếp gọn bên trái (em)
      function dat(v, x, y) { v.style.left = (x / W * 100) + "%"; v.style.top = (y / H * 100) + "%"; v._x = x; v._y = y; }
      lap(N, function (i) {
        var v = el("span.l2-ktd-v", { role: "img", "aria-label": "vật kéo được" }, ico(P.vat || "vo")); v.style.width = v.style.height = (S / W * 100) + "%";
        v.style.height = (S / H * 100) + "%"; var p = cho0(i); dat(v, p[0], p[1]); card.appendChild(v); vats.push(v);
        K.on(v, "pointerdown", function (e) {
          if (e.button > 0) return; e.preventDefault();
          var r = card.getBoundingClientRect(), ex = W / r.width, ey = H / r.height, dx = (e.clientX - r.left) * ex - v._x, dy = (e.clientY - r.top) * ey - v._y, id = e.pointerId;
          v.classList.add("keo"); card.appendChild(v);   // lên trên cùng
          function mv(ev) { if (ev.pointerId !== id) return; var x = (ev.clientX - r.left) * ex - dx, y = (ev.clientY - r.top) * ey - dy; dat(v, Math.max(0, Math.min(W - S, x)), Math.max(0, Math.min(H - S, y))); }
          function up(ev) { if (ev.pointerId !== id) return; v.classList.remove("keo"); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); K.changed(); }
          window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
        });
      });
      K.host.appendChild(card); K.fit(card, { max: 2, min: 0.3 });
      return { reset: function (init) { if (init) return; vats.forEach(function (v, i) { var p = cho0(i); dat(v, p[0], p[1]); card.appendChild(v); }); } };
    }
  });

  /* #215 (Minh duyệt lô 214, K33B): vòi nước ở CAO hẳn lên (gắn tường, miệng vòi chúc xuống, cao hơn bình cao nhất) – bên dưới có chỗ đặt bình hứng nước; hứng → tia nước chảy. */
  var VOI2_SVG = '<svg class="l2-dn-voisvg" viewBox="0 0 70 40"><g stroke="#361D46" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><rect x="2" y="4" width="9" height="26" rx="2" fill="#D9CDB8"/><path d="M11 12H48Q56 12 56 20V30H44V24H11Z" fill="#B9C2CF"/><rect x="42" y="30" width="16" height="6" rx="2" fill="#8E99AA"/><path d="M26 12V6M20 6H32" fill="none" stroke-width="3.4"/><circle cx="26" cy="5" r="3.4" fill="#E5484D"/></g></svg>';
  var VOI_SVG = '<svg viewBox="0 0 60 60"><g stroke="#361D46" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M4 16H44V30H34V40H22V30H4Z" fill="#B9C2CF"/><rect x="18" y="4" width="14" height="12" rx="3" fill="#E5484D"/></g><path d="M28 46q-4 7 0 9q4-2 0-9Z" fill="#3B82C4"/></svg>';
  var VUON_SVG = '<svg viewBox="0 0 80 60"><g stroke="#361D46" stroke-width="2.6" stroke-linejoin="round"><path d="M4 40H76L70 56H10Z" fill="#B07A4E"/><g fill="#58B592"><ellipse cx="18" cy="32" rx="9" ry="10"/><ellipse cx="40" cy="28" rx="10" ry="13"/><ellipse cx="62" cy="32" rx="9" ry="10"/></g></g></svg>';
  Play.register("l2_dong_nuoc", {
    html: true, answer: true, redo: true,
    build: function (K) {
      var P = K.play, q = K.q, BINH = P.binh || [3, 5, 6], muc = BINH.map(function () { return 0; }), sel = null;
      /* #214 (Minh 30/12, K33B): play.dich → câu number "rót thật": KHÔNG có thẻ việc; con hứng / rót / đổ tới khi một bình còn đúng dich lít.
         Giá trị = số lít lấy được (dich nếu có bình đúng dich lít, không thì số lít của bình vừa đổi) – chấm theo trạng thái cuối (D108). */
      var ROT = P.dich != null && q.type === "number", rot = false, cuoi = 0;
      var card = el("div.l2-card.l2-dn"), voi = el("button.l2-dn-voi", { type: "button", "data-dn": "voi", "aria-label": "vòi nước" }), vuon = el("button.l2-dn-vuon", { type: "button", "data-dn": "vuon", "aria-label": "vườn rau" });
      var cao = Math.max.apply(null, BINH) * 1.05;   /* #215: vòi cao hơn bình cao nhất – cột vòi = miệng vòi · tia nước · chỗ đặt bình · tên */
      voi.innerHTML = VOI2_SVG; voi.appendChild(el("span.l2-dn-tia")); voi.appendChild(el("span.l2-dn-cho")); voi.style.height = (cao + 6.6) + "em"; voi.classList.add("cao");   /* #215 kiểm: khoảng dưới miệng vòi ≥ bình cao nhất + nắp (đặt lọt bình) */
      vuon.innerHTML = VUON_SVG; voi.appendChild(el("span.l2-dn-ten", "Vòi nước")); vuon.appendChild(el("span.l2-dn-ten", "Vườn rau"));
      var hang = el("div.l2-dn-binhs"), nodes = BINH.map(function (c, i) {
        var b = el("button.l2-dn-binh", { type: "button", "data-dn": "b" + i, "aria-label": "bình " + c + " lít" }), than = el("span.l2-dn-than"), nuoc = el("span.l2-dn-nuoc");
        than.style.height = (c * 1.05) + "em"; than.appendChild(nuoc);
        for (var k = 1; k < c; k++) { var g = el("span.l2-dn-vach"); g.style.bottom = (k / c * 100) + "%"; than.appendChild(g); }
        b.appendChild(el("span.l2-dn-nap")); b.appendChild(than); b.appendChild(el("span.l2-dn-cap", c + " l")); hang.appendChild(b);
        return { b: b, nuoc: nuoc };
      });
      function paint() { nodes.forEach(function (n, i) { n.nuoc.style.height = (muc[i] / BINH[i] * 100) + "%"; n.b.classList.toggle("chon", sel === i); }); }
      /* #218 (Minh duyệt lô 215, K33B "chuyển động phải như thật"): mọi thao tác là một đoạn phim ngắn, xong mới nhận thao tác tiếp:
         HỨNG: bình bay tới đặt lên đế dưới vòi → vòi chảy, nước DÂNG DẦN tới đầy → tắt vòi → bình bay về chỗ cũ.
         RÓT: bình rót bay tới cạnh miệng bình nhận, DỐC NGHIÊNG (miệng chúc xuống miệng bình kia) → tia nước, mực bình rót GIẢM dần ĐỒNG THỜI mực bình nhận TĂNG dần → dựng lại → bay về.
         ĐỔ: bình bay tới trên vườn rau, dốc nghiêng, nước chảy từ từ xuống vườn, mực giảm dần → dựng lại → bay về.
         Số lít (giá trị chấm) đổi NGAY khi con ra lệnh (D108: chấm theo trạng thái cuối); hình chỉ chạy theo. Máy giảm chuyển động → đổi ngay, không phim. */
      var dnGen = 0, dnBan = false, dnTia = el("span.l2-dn-rot");   // tia nước khi rót / đổ: nằm sẵn trong khung (ẩn) – không thêm / bớt nút lúc chạy (K.fit không tính lại cỡ giữa phim)
      function dnCho(ms) { var g = dnGen; return new Promise(function (ok) { K.later(function () { if (g === dnGen) ok(); }, ms); }); }
      function dnTat() {   // dừng mọi phim (↻ / mở lại): bình về chỗ, nước theo số lít
        dnGen++; dnBan = false; card.removeAttribute("data-ban"); dnTia.classList.remove("on"); voi.classList.remove("mo");
        nodes.forEach(function (n) { n.b.style.transition = n.b.style.transform = n.b.style.transformOrigin = n.b.style.zIndex = ""; n.b.classList.remove("bay"); n.nuoc.style.transition = n.nuoc.style.top = n.nuoc.style.bottom = ""; });
      }
      function dnTi() { var r = card.getBoundingClientRect(), s = r.width && card.offsetWidth ? r.width / card.offsetWidth : 1; return { r: r, s: s || 1, w: card.offsetWidth }; }   // tỉ lệ zoom của khung (K.fit) → toạ độ trong khung
      function dnTd(T, n) { var a = n.getBoundingClientRect(); return { x: (a.left - T.r.left) / T.s, y: (a.top - T.r.top) / T.s, w: a.width / T.s, h: a.height / T.s }; }
      function dnLit(i, v, ms) { var n = nodes[i].nuoc; n.style.transition = "height " + ms + "ms linear"; n.style.height = (v / BINH[i] * 100) + "%"; }
      function dnMs(l) { return Math.max(900, Math.min(2400, 360 * l)); }   // nước chảy ~0,36 giây / lít
      function phim(i, t, truoc, sau) {
        var g = ++dnGen, n = nodes[i], b = n.b, T = dnTi(), B = dnTd(T, b), mi = dnTd(T, b.querySelector(".l2-dn-nap")), th = dnTd(T, b.querySelector(".l2-dn-than"));
        var ox = mi.x - B.x + mi.w / 2, oy = mi.y - B.y, hB = th.y + th.h - mi.y;   // gốc quay = MIỆNG bình; hB = miệng → đáy
        dnBan = true; card.setAttribute("data-ban", "1"); b.classList.add("bay"); b.style.zIndex = "6"; b.style.transformOrigin = ox + "px " + oy + "px";
        var goc = 0;
        function dat(x, y, ms) { b.style.transition = "transform " + ms + "ms cubic-bezier(.45,.05,.35,1)"; b.style.transform = "translate(" + (x - B.x - ox) + "px," + (y - B.y - oy) + "px) rotate(" + goc + "deg)"; return dnCho(ms + 30); }   // MIỆNG bình tới (x, y) trong khung
        function nghieng(x, y, gc, ms) { goc = gc; b.style.transition = "transform " + ms + "ms ease-in-out"; b.style.transform = "translate(" + (x - B.x - ox) + "px," + (y - B.y - oy) + "px) rotate(" + goc + "deg)"; }
        function tia(x, y1, y2) { dnTia.style.left = (x - 4) + "px"; dnTia.style.top = y1 + "px"; dnTia.style.height = Math.max(4, y2 - y1) + "px"; dnTia.classList.add("on"); }
        function doc(x, y, huong, yDich, j) {   // miệng bình tới (x, y) → DỐC NGHIÊNG (huong +1: thân sang trái, miệng chúc sang phải) → nước chảy tới yDich → dựng lại
          return dat(x, y, 700).then(function () {
            nghieng(x, y, huong * 108, 560);
            return dnCho(330).then(function () { n.nuoc.style.transition = "none"; n.nuoc.style.bottom = "auto"; n.nuoc.style.top = "0"; return dnCho(260); });   // bình chúc xuống: nước dồn về phía miệng
          }).then(function () {
            var ms = dnMs(Math.abs(truoc[i] - sau[i])); tia(x + huong * 3, y + 2, yDich); dnLit(i, sau[i], ms); if (j != null) dnLit(j, sau[j], ms);   // bình rót GIẢM, bình nhận TĂNG – cùng lúc
            return dnCho(ms + 90);
          }).then(function () {
            dnTia.classList.remove("on"); nghieng(x, y, 0, 480);
            return dnCho(250).then(function () { n.nuoc.style.transition = "none"; n.nuoc.style.top = ""; n.nuoc.style.bottom = ""; return dnCho(260); });
          });
        }
        var p;
        if (t === "voi") {   // đáy bình đứng trên đế dưới vòi → mở vòi, nước dâng dần tới đầy → tắt vòi
          var C = dnTd(T, voi.querySelector(".l2-dn-cho"));
          p = dat(C.x + C.w / 2, C.y - hB, 720).then(function () {
            voi.classList.add("mo"); var ms = dnMs(sau[i] - truoc[i]); dnLit(i, sau[i], ms); return dnCho(ms + 150);
          }).then(function () { voi.classList.remove("mo"); return dnCho(280); });
        } else if (t === "vuon") {   // tới trên vườn rau, dốc nghiêng, nước chảy từ từ xuống luống rau
          var V = dnTd(T, vuon.querySelector("svg")), hv = V.x + V.w / 2 > B.x + ox ? 1 : -1;
          p = doc(V.x + V.w / 2 - hv * V.w * 0.12, V.y - 34, hv, V.y + V.h * 0.42, null);
        } else {   // tới cạnh miệng bình nhận, dốc vào miệng bình kia
          var j = +t.slice(1), Bj = dnTd(T, nodes[j].b), mj = dnTd(T, nodes[j].b.querySelector(".l2-dn-nap")), hj = Bj.x > B.x ? 1 : -1;
          var cho = hj > 0 ? mj.x : T.w - (mj.x + mj.w);   // chỗ trống phía thân bình nghiêng
          if (cho < hB * 0.95) hj = -hj;   // không đủ chỗ → dốc từ phía bên kia
          nodes[j].b.style.zIndex = "5";
          p = doc(mj.x + mj.w / 2 - hj * 7, mj.y - 30, hj, mj.y + mj.h, j).then(function () { nodes[j].b.style.zIndex = ""; });
        }
        p.then(function () {   // bay về chỗ cũ
          b.style.transition = "transform 700ms cubic-bezier(.45,.05,.35,1)"; b.style.transform = "translate(0px,0px) rotate(0deg)";
          return dnCho(730);
        }).then(function () { b.style.transition = b.style.transform = b.style.transformOrigin = b.style.zIndex = ""; b.classList.remove("bay"); nodes.forEach(function (x) { x.nuoc.style.transition = ""; }); dnBan = false; card.removeAttribute("data-ban"); paint(); });
      }
      function lam(i, t) {   // bình i → đích t
        if (dnBan) return;
        var truoc = muc.slice();
        if (t === "voi") muc[i] = BINH[i];
        else if (t === "vuon") muc[i] = 0;
        else { var j = +t.slice(1); if (j === i) return; var r = Math.min(muc[i], BINH[j] - muc[j]); muc[i] -= r; muc[j] += r; cuoi = j; }
        if (t === "voi" || t === "vuon") cuoi = i;
        sel = null; nodes.forEach(function (n) { n.b.classList.remove("chon"); });
        if (ROT) { rot = true; K.changed(); }
        var dongY = truoc.every(function (v, k) { return v === muc[k]; });
        if (dongY) { paint(); var rb = nodes[i].b; rb.classList.remove("rung"); void rb.offsetWidth; rb.classList.add("rung"); return; }   // không đổi gì (bình đã đầy / đã rỗng / bình nhận đầy) → bình rung nhẹ
        if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { paint(); return; }
        phim(i, t, truoc, muc.slice());
      }
      function dich(x, y) { var n = document.elementFromPoint(x, y); n = n && n.closest ? n.closest("[data-dn]") : null; return n && card.contains(n) ? n.dataset.dn : null; }
      nodes.forEach(function (n, i) {
        n.b.style.touchAction = "none";
        K.on(n.b, "pointerdown", function (e) {
          if (e.button > 0) return; e.preventDefault(); if (dnBan) return;   // #218: đang chạy phim → chờ xong
          var x0 = e.clientX, y0 = e.clientY, id = e.pointerId, ghost = null;
          function mv(ev) {
            if (ev.pointerId !== id) return;
            if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { var r = n.b.getBoundingClientRect(); ghost = n.b.cloneNode(true); ghost.classList.add("l2-ghost"); ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px"; K.view.appendChild(ghost); n.b.classList.add("lift"); ghost._ox = x0 - r.left; ghost._oy = y0 - r.top; }
            if (ghost) ghost.style.transform = "translate(" + (ev.clientX - ghost._ox) + "px," + (ev.clientY - ghost._oy) + "px) rotate(-12deg)";
          }
          function up(ev) {
            if (ev.pointerId !== id) return;
            window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
            if (ghost) { ghost.remove(); n.b.classList.remove("lift"); var t = ev.type === "pointercancel" ? null : dich(ev.clientX, ev.clientY); if (t) lam(i, t); return; }
            if (sel === null) { sel = i; paint(); } else if (sel === i) { sel = null; paint(); } else lam(sel, "b" + i);   // chạm – chạm
          }
          window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
        });
      });
      K.on(voi, "click", function () { if (sel !== null && !dnBan) lam(sel, "voi"); });
      K.on(vuon, "click", function () { if (sel !== null) lam(sel, "vuon"); });
      card.appendChild(voi); card.appendChild(hang); card.appendChild(vuon); card.appendChild(dnTia); paint();
      K.host.appendChild(card); K.fit(card, { max: ROT ? 2.6 : 1.8, min: 0.4 });
      if (ROT) {
        var sv = K.saved != null && K.saved !== "" && !isNaN(+K.saved) ? +K.saved : null;
        if (sv != null) { var bi = BINH.findIndex(function (c) { return c >= sv; }); if (bi >= 0) { muc[bi] = sv; cuoi = bi; rot = true; paint(); } }   // mở lại câu: dựng lại bình có số lít đã lấy
        if (K.goiY) K.goiY(nodes.map(function (n) { return n.b; }));   // L1: bình rung nhẹ tới cú chạm đầu
        return {
          reset: function (init) { if (init) return; dnTat(); muc = muc.map(function () { return 0; }); sel = null; rot = false; paint(); K.changed(); },
          getValue: function () { if (!rot) return ""; return String(muc.indexOf(+P.dich) >= 0 ? +P.dich : muc[cuoi]); },
          isComplete: function () { return rot; },
          state: function () { return { muc: muc.slice(), sel: sel }; }
        };
      }

      /* thẻ việc xếp dọc: số 1–4 cố định bên trái, thẻ đổi chỗ cho nhau */
      var items = q.items || [], byId = {}, ord = items.map(function (it) { byId[it.id] = it; return it.id; }), cham = false, chon = null;
      if (Array.isArray(K.saved) && K.saved.length === ord.length && K.saved.every(function (x) { return byId[x]; })) { ord = K.saved.slice(); cham = true; }
      var list = el("div.l2-card.l2-xd"), rows = ord.map(function (_, k) { var r = el("div.l2-xd-hang", { "data-drop": "x" + k }, el("span.l2-xd-so", String(k + 1))); list.appendChild(r); return r; });
      function ve() {
        rows.forEach(function (r, k) {
          var old = r.querySelector(".l2-xd-the"); if (old) old.remove();
          var id = ord[k], t = el("button.l2-xd-the" + (chon === k ? ".chon" : ""), { type: "button", "data-id": id }, byId[id].text); r.appendChild(t);
          dragChip(K, t, { tap: function () { if (chon === null) { chon = k; ve(); } else if (chon === k) { chon = null; ve(); } else doi(chon, k); },
                           drop: function (tg) { var j = +String(tg.dataset.drop).slice(1); if (j !== k) doi(k, j); } });
        });
      }
      function doi(a, b) { var x = ord[a]; ord[a] = ord[b]; ord[b] = x; chon = null; cham = true; ve(); pop(K, rows[b]); K.changed(); }
      K.ans.appendChild(list); ve();
      return {
        reset: function (init) { if (init) return; dnTat(); muc = muc.map(function () { return 0; }); sel = null; paint(); },
        getValue: function () { return ord.slice(); },
        isComplete: function () { return cham; }
      };
    }
  });
  Play.style("l2b161", [
    ".l2-k10{display:flex;align-items:center;gap:1.4em;padding:.7em 1.1em}",
    ".l2-k10-khung{display:grid;grid-template-columns:repeat(5,2.6em);grid-template-rows:repeat(2,2.6em);border:3px solid #361D46;border-radius:.4em;background:#fff}",
    ".l2-k10-o{display:flex;align-items:center;justify-content:center;border-right:2px solid #361D46;border-bottom:2px solid #361D46}.l2-k10-o:nth-child(5n){border-right:0}.l2-k10-o:nth-child(n+6){border-bottom:0}",
    ".l2-k10-ngoai{display:grid;grid-template-columns:repeat(4,2.4em);grid-template-rows:repeat(2,2.6em)}.l2-k10-cho{display:flex;align-items:center;justify-content:center}",
    ".l2-k10-ch{display:block;width:1.8em;height:1.8em;border-radius:50%;border:2.5px solid #361D46;box-sizing:border-box}.l2-k10-ch.do{background:#E5484D}.l2-k10-ch.xanh{background:#3B82C4}",
    ".l2-chia-v.rung{animation:l2rung .3s}.l2-k10-b{border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation;display:flex}.l2-k10-b.rung{animation:l2rung .35s}",
    "@keyframes l2rung{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}",
    ".l2-gio{display:flex;align-items:flex-end;gap:1.2em;padding:.6em 1.2em .8em}",
    ".l2-gio-b{position:relative;width:9em;height:8em;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}.l2-gio-b.rung{animation:l2rung .3s}",
    ".play-doc .l2-gio .l2-gio-gio{position:absolute;left:0;bottom:0;width:9em;height:9em;z-index:1}.play-doc .l2-gio .l2-gio-lo{position:absolute;width:2.6em;height:2.6em;z-index:2}",
    ".l2-gio-dong{position:relative;width:9em;height:6em}.l2-gio-cho{position:absolute;width:2.4em;height:2.4em}.play-doc .l2-gio-cho>.l2-ico{width:100%;height:100%}",
    ".play-doc .l2-card.l2-ktd{position:relative;padding:0;box-sizing:content-box;background:#fff;max-width:none;flex:none}.l2-ktd-v{position:absolute;display:flex;touch-action:none;cursor:grab}.play-doc .l2-ktd-v>.l2-ico{width:100%;height:100%}",
    ".l2-ktd-v.keo{cursor:grabbing;filter:drop-shadow(0 4px 4px rgba(54,29,70,.35));z-index:5}",
    ".l2-dau-vat{display:flex;align-items:center;gap:.5em}.l2-dau-ico{display:inline-flex;width:2.8em;height:2.8em;flex:none}.l2-dau-ico svg{width:100%;height:100%}",
    ".l2-dn{display:flex;align-items:flex-end;gap:1em;padding:.6em 1em .5em;position:relative}",
    /* #218 K33B: vòi mở (tia chảy suốt lúc hứng) · bình đang bay (trên mọi thứ, có bóng) · tia nước rót / đổ · bình rung khi không đổi gì */
    ".l2-dn-voi.mo .l2-dn-tia{opacity:1;transform:scaleY(1);transition:transform .25s ease-out;animation:none}",
    ".l2-dn-binh.bay .l2-dn-cap{opacity:0;transition:opacity .2s}.l2-dn-binh.bay{position:relative;filter:drop-shadow(0 6px 5px rgba(54,29,70,.28));cursor:default}.l2-dn[data-ban] .l2-dn-binh,.l2-dn[data-ban] .l2-dn-voi,.l2-dn[data-ban] .l2-dn-vuon{cursor:default}",
    ".l2-dn-rot{position:absolute;z-index:4;width:8px;border-radius:4px;background:linear-gradient(90deg,#6FB6E8,#BFE2F8 60%,#8CC8F0);opacity:0;transform-origin:top;transform:scaleY(0);transition:transform .3s ease-out,opacity .15s;pointer-events:none}",
    ".l2-dn-rot.on{opacity:1;transform:scaleY(1)}.l2-dn-binh.rung{animation:l2rung .35s}",
    ".l2-dn-voi,.l2-dn-vuon{display:flex;flex-direction:column;align-items:center;border:3px dashed transparent;border-radius:.8em;background:none;padding:.2em;cursor:pointer;font:inherit;color:#361D46}",
    ".l2-dn-voi svg{width:3.4em;height:3.4em}.l2-dn-vuon svg{width:4.6em;height:3.4em}.l2-dn-ten{font-size:.62em;font-weight:900}",
    ".l2-dn-voi.cao{justify-content:flex-start;padding-top:0}.l2-dn-voi.cao svg.l2-dn-voisvg{width:5em;height:2.86em;flex:none}",
    ".l2-dn-tia{flex:1 1 auto;width:.5em;position:relative;left:1.07em;background:linear-gradient(#8CC8F0,#BFE2F8);border-radius:.25em;opacity:0;transform-origin:top;transform:scaleY(0)}",
    ".l2-dn-voi.chay .l2-dn-tia{animation:l2tia .9s ease-out}@keyframes l2tia{0%{opacity:1;transform:scaleY(0)}30%{opacity:1;transform:scaleY(1)}80%{opacity:1;transform:scaleY(1)}100%{opacity:0;transform:scaleY(1)}}",
    ".l2-dn-cho{flex:none;width:3.6em;height:.55em;position:relative;left:1.07em;margin-bottom:.25em;background:#E6E1F0;border:2.5px solid #361D46;border-radius:.3em;box-sizing:border-box}",
    ".l2-dn-binhs{display:flex;align-items:flex-end;gap:.9em}",
    ".l2-dn-binh{display:flex;flex-direction:column;align-items:center;border:0;background:none;padding:.15em;border-radius:.6em;cursor:grab;font:inherit;color:#361D46;touch-action:none}",
    ".l2-dn-binh.chon{box-shadow:0 0 0 4px #FCB515}.l2-dn-binh.lift{opacity:.35}",
    ".l2-dn-nap{width:1.2em;height:.5em;background:#3B82C4;border:2.5px solid #361D46;border-radius:.2em .2em 0 0;border-bottom:0}",
    ".l2-dn-than{position:relative;display:block;width:3.2em;background:#F3FAFF;border:3px solid #361D46;border-radius:.5em .5em .7em .7em;overflow:hidden}",
    ".l2-dn-nuoc{position:absolute;left:0;right:0;bottom:0;height:0;background:#8CC8F0;transition:height .5s}",
    ".l2-dn-vach{position:absolute;left:0;width:.8em;height:0;border-top:2px solid #361D46;opacity:.55}",
    ".l2-dn-cap{font-size:.8em;font-weight:900;margin-top:.15em}",
    ".l2-xd{display:flex;flex-direction:column;gap:.35em;padding:.5em .7em;width:30em;max-width:100%;box-sizing:border-box;font-size:.8em}",
    ".l2-xd-hang{display:flex;align-items:center;gap:.5em;border-radius:.8em}.l2-xd-hang.over{background:#E6F2EC}",
    ".l2-xd-so{flex:none;width:1.8em;height:1.8em;border-radius:50%;background:#361D46;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900}",
    ".l2-xd-the{flex:1;text-align:left;font:inherit;font-weight:800;color:#361D46;background:#FFF3DE;border:2.5px solid #361D46;border-radius:.7em;padding:.35em .6em;box-shadow:0 3px 0 #361D46;cursor:grab;touch-action:none;min-height:2.6em}",
    ".l2-xd-the.chon{background:#FCB515}.l2-xd-the.lift{opacity:.35}"
  ].join(""));

  /* #176 (CON-MO #173 "tràn dọc trong app"): bố cục lại máy cao cho vừa màn – không qua px() (px không hiểu @media), chọn bộ chọn đủ mạnh.
     K37 ví tiền: bỏ max-width:90vw (trong khung đã thu → chỉ 2 cột, máy cao gấp đôi, thu tới 0,47 ở đt 390); đt dọc: ví / chỗ đưa tiền 3 cột (21em).
     K38 bản B (7 nhiệt kế): đt dọc → một cột. K19 kho cam: đt dọc → kho xuống dòng (~7 quả / hàng). K40 hộp bi + 4 ý: màn ngang → 4 ý xếp 2 cột. */
  Play.style("l2s176", "@media (orientation:portrait) and (max-width:700px){div.play-doc .l2-card.l3-tien .l3-tien-vi,div.play-doc .l2-card.l3-tien .l3-tien-khay{width:21em}div.play-doc .l2-card.l3-nhiet.gon{grid-auto-flow:row;grid-template-rows:none;grid-template-columns:auto;row-gap:0}div.play-doc .l2-card.l3-nhiet.gon .l3-nh-hang{padding-top:.25em;padding-bottom:.9em}"
    + "div.play-doc .l2-card.l2-chia:not(.moi){min-width:25em}div.play-doc .l2-chia:not(.moi) .l2-chia-kho{max-width:15.5em}div.play-doc .l2-chia:not(.moi) .l2-chia-phan{max-width:24.5em}}"
    + "@media (orientation:portrait) and (max-width:700px){div.play-doc .l2-card.l2-chia:not(.moi){min-width:23.5em}div.play-doc .l2-chia:not(.moi) .l2-chia-p{width:5.6em;height:5.6em;min-width:0;min-height:0}div.play-doc .l2-chia:not(.moi) .l2-chia-kho .l2-chia-ico,div.play-doc .l2-chia:not(.moi) .l2-chia-kho>.l2-chia-v,div.play-doc .l2-chia:not(.moi) .l2-chia-v.rong{width:1.5em;height:1.5em}div.play-doc .l2-chia:not(.moi) .l2-chia-tui{width:2em;height:2em}"   /* #177: K19 túi gọn (thu 0,46 → ≥ 0,6) */
    + "div.play-doc .l2-card.l2-thu-card .l2-thu-hop{grid-template-columns:repeat(10,auto)!important;gap:.2em}div.play-doc .l2-card.l2-thu-card .l2-hb-bi{width:1.3em;height:1.3em}div.play-doc .l2-card.l2-thu-card{padding-top:.3em;padding-bottom:.3em}"   /* #177: K40 hộp bi ≤ 10 viên một hàng, bi nhỏ chút */
    + "div.play-doc .l2-chia:not(.moi) .l2-chia-kho{max-width:21.5em}"   /* #177: K19 kho nhiều vật (45) ít hàng hơn */
    + "div.l2-card.l2-mang .l2-mang-nhom{width:19.5em;max-width:none}"   /* #177: K18 nhóm bằng nhau: 2 nhóm / hàng (3 nhóm / hàng thu 0,53) */
    + "div.play-doc .l2-chia.mot177 .l2-chia-phan{max-width:none;flex-wrap:nowrap;gap:.3em}div.play-doc .l2-chia.mot177 .l2-chia-p{width:var(--tw177);height:auto;min-height:4.2em;overflow:visible;padding:.25em .15em}div.play-doc .l2-chia.mot177 .l2-chia-tui{width:1.4em;height:1.4em}div.play-doc .l2-chia.mot177 .l2-chia-trong{max-width:none}div.play-doc .l2-chia.mot177 .l2-chia-trong .l2-chia-ico{width:1.1em;height:1.1em}"   /* #177: K19 5–7 túi một hàng */
    + "div.play-doc .l2-tia-day.bang .l2-tia-c{height:2.1em;width:auto}div.play-doc .l2-tia-day.bang .l2-tia-ech{width:1.2em;height:1.2em}div.play-doc .l2-chia.moi.codinh.nho177.t7 .l2-chia-t{width:3.1em;height:3.5em}"   /* #177: K07 L1 bảng 10 cột × 9 hàng – ô thấp hơn */
    + "div.play-doc .l2-chia.moi.codinh.nho177 .l2-chia-t{width:3.5em;height:3.8em;padding:1em .25em .25em}div.play-doc .l2-chia.moi.codinh.nho177 .l2-chia-t .l2-chia-ico{width:1.05em;height:1.05em}div.play-doc .l2-chia.moi.codinh.nho177 .l2-chia-tuis{gap:.5em .45em}div.play-doc .l2-chia.moi.codinh.nho177 .l2-chia-kho .l2-chia-ico,div.play-doc .l2-chia.moi.codinh.nho177 .l2-chia-v{width:1.45em;height:1.45em}"   /* #177: K19 nhiều túi */
    + "div.play-doc .l2-card.l3-nhiet.gon .l3-nh-hang{padding:.62em .5em 1.02em 0}div.play-doc .l2-card.l3-nhiet.gon .l3-nh-bau{width:1.5em;height:1.5em}div.play-doc .l2-card.l3-nhiet.gon .l3-nh-ong{height:.9em}div.play-doc .l2-card.l3-nhiet.gon .l3-nh-ten{width:5.6em;font-size:.75em;white-space:nowrap}"   /* #177: K38 bản B 7 nhiệt kế gọn */
    + "div.play-doc .l2-card.l2-fig{padding:.3em .4em!important}}"   /* #177: hình kèm câu (K22 bảng) bớt lề */
    + "@media (orientation:portrait) and (max-width:700px){div.play-doc .l2-card.l2-dongs.nho{font-size:.86em}div.play-doc .l2-card.l2-dongs.nho2{font-size:.74em}}"
    + "@media (orientation:landscape) and (min-width:900px){div.play-doc .l2-dongs.nd{font-size:.78em;max-width:36em}div.play-doc .l2-dongs.nd.hai{display:grid;grid-template-columns:1fr 1fr;max-width:58em;column-gap:1.4em;font-size:.78em}div.play-doc .l2-dongs.nd.hai .l2-pt{margin:.05em 0}}");
  Play.style("l2", CSS);
})();
