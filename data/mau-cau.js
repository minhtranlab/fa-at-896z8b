/* #88 · Ngân hàng mẫu câu nhận xét – báo cáo từng bạn. Bản 0.3 Minh DUYỆT 15/12/2026 11:25 (bản đọc: thiet-ke/bao-cao/MAU-CAU-NHAN-XET.md).
   Chép nguyên văn từ thiet-ke/bao-cao/mau-cau.json – KHÔNG sửa câu chữ ở đây bằng tay. Đổi câu: sửa mau-cau.json (qua duyệt) rồi chạy lại:
   node -e "…" (xem app/js/bao-cao.js đầu file). Chỉ đổi file này, không đụng code (plan mục H). */
window.MAU_CAU = {
  "_ghiChu": "Ngân hàng mẫu câu nhận xét – báo cáo từng bạn (#84). Bản 0.3 (15/12/2026) – đã qua ChatGPT + humanizer, CHỜ MINH DUYỆT. Chỗ thay: {Ten} tên gọi của bạn · {co}/{Co} = cô/thầy (giáo viên chọn) · {diem} vd 9/10 · {cau} tên câu viết thường · {n} số câu. Máy chọn biến thể theo mã bạn + mã phòng nên các bạn cùng lớp ít khi trùng câu.",
  "version": "0.4",
  "muc": {
    "_ghiChu": "Mức theo % điểm: M5 ≥ 90% · M4 75–89% · M3 50–74% · M2 30–49% · M1 dưới 30%.",
    "M5": 0.9,
    "M4": 0.75,
    "M3": 0.5,
    "M2": 0.3
  },
  "mo": {
    "tron": [
      "{Ten} được {diem}, con làm đúng tất cả các câu."
    ],
    "M5": [
      "{Ten} được {diem}, bài làm rất tốt.",
      "Bài kiểm tra hôm nay {Ten} làm rất tốt, được {diem}."
    ],
    "M4": [
      "{Ten} làm bài tốt, được {diem}.",
      "Hôm nay {Ten} được {diem}, con làm đúng phần lớn các câu.",
      "Bài hôm nay {Ten} làm khá tốt, được {diem}."
    ],
    "M3": [
      "{Ten} được {diem}, có phần con làm chắc, có phần cần luyện thêm.",
      "Hôm nay {Ten} được {diem}, có những câu con làm rất tốt.",
      "{Ten} được {diem} trong bài kiểm tra hôm nay."
    ],
    "M2": [
      "{Ten} được {diem}, một số phần trong bài còn khó với con.",
      "Hôm nay {Ten} được {diem}, con đã làm đúng một số câu."
    ],
    "M1": [
      "Bài hôm nay còn khó với {Ten}, con được {diem}.",
      "{Ten} được {diem}, các dạng bài này con còn đang làm quen."
    ]
  },
  "tot": {
    "_ghiChu": "Mảng con làm tốt nhất (đúng ≥ 75% số điểm, có ≥ 2 câu đã làm và có câu đúng hẳn; chọn mảng được nhiều điểm nhất). Không có thì: câu khó với lớp mà con đúng (kho) → nhieuCau (≥ 2 câu đúng) → motCau (1 câu đúng) → chuaCau. {cau} = 'số câu (tên câu)', vd 8 (viết phép tính).",
    "so": [
      "Phần số con làm tốt, như câu {cau}.",
      "Con làm tốt phần số, câu {cau} con làm đúng."
    ],
    "tinh": [
      "Phần tính toán con làm tốt, câu {cau} con làm đúng.",
      "Các câu tính toán con làm tốt, trong đó có câu {cau}."
    ],
    "dailuong": [
      "Phần đo lường con làm tốt, câu {cau} con làm đúng.",
      "Con làm tốt các câu đo lường, như câu {cau}."
    ],
    "hinh": [
      "Phần hình con làm tốt, như câu {cau}.",
      "Con quan sát hình tốt, câu {cau} con làm đúng."
    ],
    "loivan": [
      "Con làm tốt phần toán có lời văn, câu {cau} con làm đúng.",
      "Ở câu {cau}, con hiểu đề và làm đúng."
    ],
    "logic": [
      "Câu {cau} cần nghĩ qua nhiều bước, con vẫn làm đúng.",
      "Con làm tốt các câu cần suy luận, như câu {cau}."
    ],
    "thongke": [
      "Con làm tốt phần đọc số liệu, câu {cau} con làm đúng."
    ],
    "khac": [
      "Con làm tốt câu {cau}."
    ],
    "kho": [
      "Câu {cau} khá khó, con vẫn làm đúng."
    ],
    "motCau": [
      "Con đã làm đúng câu {cau}."
    ],
    "chuaCau": [
      "{Co} ghi nhận sự cố gắng của con trong bài hôm nay."
    ],
    "nhieuCau": [
      "Con đã làm đúng câu {cau} và một vài câu khác."
    ]
  },
  "on": {
    "_ghiChu": "Mảng con cần ôn nhất (đúng dưới 60%, không tính câu chưa làm). 1 câu nêu câu cần ôn + 1 gợi ý ôn ở nhà. Gợi ý chọn theo KỸ NĂNG của câu đó trước (goiYKyNang, dò theo chữ trong tên kỹ năng), không khớp mới dùng gợi ý theo mảng. 'nho' = lớp 1–2, 'lon' = lớp 3–5. Câu 'cô sẽ ôn trên lớp' chỉ nằm ở câu kết để không lặp.",
    "mo": [
      "Câu {cau} con chưa làm đúng.",
      "Ở câu {cau}, con cần luyện thêm một chút."
    ],
    "moMotPhan": [
      "Câu {cau} con đã làm đúng một phần.",
      "Ở câu {cau}, con làm đúng được một phần, phần còn lại cần xem lại."
    ],
    "goiYKyNang": [
      {
        "ten": "Đo độ dài",
        "doTheo": "độ dài|thước|\\bcm\\b|\\bmm\\b|\\bdm\\b|\\bkm\\b",
        "nho": [
          "Bố mẹ có thể cùng con dùng thước đo vài đồ vật trong nhà, như cái bút hay quyển vở."
        ],
        "lon": [
          "Bố mẹ có thể cho con đo vài đồ vật bằng thước rồi đổi số đo sang đơn vị khác."
        ]
      },
      {
        "ten": "Cân nặng",
        "doTheo": "cân|\\bkg\\b|nặng|khối lượng",
        "nho": [
          "Bố mẹ có thể cho con cầm hai món đồ, đoán món nào nặng hơn rồi kiểm tra bằng cân."
        ],
        "lon": [
          "Khi đi chợ, bố mẹ có thể cho con đọc số trên cân và đổi giữa ki-lô-gam và gam."
        ]
      },
      {
        "ten": "Dung tích",
        "doTheo": "dung tích|lít|\\bml\\b",
        "nho": [
          "Bố mẹ có thể cho con đong nước bằng ca, chai có vạch rồi đọc số lít."
        ],
        "lon": [
          "Bố mẹ có thể cho con đong nước bằng ca, chai có vạch rồi đọc số lít, mi-li-lít."
        ]
      },
      {
        "ten": "Xem giờ, lịch",
        "doTheo": "giờ|đồng hồ|lịch|ngày trong tuần",
        "nho": [
          "Bố mẹ có thể hỏi con xem giờ trên đồng hồ vài lần trong ngày."
        ],
        "lon": [
          "Bố mẹ có thể hỏi con xem giờ trên đồng hồ vài lần trong ngày."
        ]
      },
      {
        "ten": "Khối, nhìn từ các phía",
        "doTheo": "khối|lập phương|nhìn từ",
        "nho": [
          "Bố mẹ có thể cùng con xếp vài khối đồ chơi rồi nhìn từ phía trước, bên cạnh và phía trên."
        ],
        "lon": [
          "Bố mẹ có thể cùng con xếp vài khối đồ chơi rồi nhìn từ phía trước, bên cạnh và phía trên."
        ]
      },
      {
        "ten": "Quy luật hình",
        "doTheo": "quy luật hình|lặp lại",
        "nho": [
          "Bố mẹ có thể xếp đồ vật theo một quy luật, ví dụ đỏ – xanh – đỏ – xanh, rồi để con đoán món tiếp theo."
        ],
        "lon": [
          "Bố mẹ có thể xếp đồ vật theo một quy luật, ví dụ đỏ – xanh – đỏ – xanh, rồi để con đoán món tiếp theo."
        ]
      },
      {
        "ten": "Đếm hình",
        "doTheo": "đếm hình|đếm số hình|tam giác|tứ giác",
        "nho": [
          "Bố mẹ có thể vẽ một hình ghép đơn giản rồi cùng con đếm xem có mấy hình."
        ],
        "lon": [
          "Bố mẹ có thể vẽ một hình ghép đơn giản rồi cùng con đếm xem có mấy hình."
        ]
      },
      {
        "ten": "Trục số, thứ tự",
        "doTheo": "trục số|thứ tự|bé → lớn|dãy số",
        "nho": [
          "Bố mẹ có thể cùng con xếp các thẻ số từ bé đến lớn, hoặc đếm tiếp số trang sách."
        ],
        "lon": [
          "Bố mẹ có thể cùng con xếp các số từ bé đến lớn và tìm số còn thiếu trong dãy."
        ]
      },
      {
        "ten": "Đặt tính",
        "doTheo": "đặt tính",
        "nho": [
          "Mỗi tối con làm vài phép tính, làm xong thì cùng bố mẹ thử lại."
        ],
        "lon": [
          "Mỗi tối con làm vài phép tính đặt tính, làm xong thì cùng bố mẹ thử lại."
        ]
      },
      {
        "ten": "Tiền",
        "doTheo": "tiền|mua",
        "nho": [
          "Khi đi mua sắm, bố mẹ có thể cùng con tính nhẩm hai món hết bao nhiêu tiền."
        ],
        "lon": [
          "Khi đi mua sắm, bố mẹ có thể cùng con tính tổng tiền và tiền thừa."
        ]
      }
    ],
    "goiY": {
      "so": {
        "nho": [
          "Ở nhà, bố mẹ có thể cùng con đếm và xếp các số từ bé đến lớn, ví dụ với thẻ số hoặc số trang sách."
        ],
        "lon": [
          "Ở nhà, bố mẹ có thể cùng con đọc, viết và so sánh các số có nhiều chữ số."
        ]
      },
      "tinh": {
        "nho": [
          "Khi đi mua sắm, bố mẹ có thể cùng con tính nhẩm hai món hết bao nhiêu tiền."
        ],
        "lon": [
          "Mỗi tối con làm vài phép tính, làm xong thì cùng bố mẹ thử lại kết quả."
        ]
      },
      "dailuong": {
        "nho": [
          "Bố mẹ có thể cùng con dùng thước đo vài đồ vật trong nhà."
        ],
        "lon": [
          "Bố mẹ có thể cùng con đọc số đo trên thước, cân hoặc ca đong, rồi đổi sang đơn vị khác."
        ]
      },
      "hinh": {
        "nho": [
          "Bố mẹ có thể cùng con xếp khối, ghép hình rồi nhìn từ nhiều phía."
        ],
        "lon": [
          "Bố mẹ có thể cùng con tìm góc vuông, hình tròn quanh nhà và đếm hình trong các hình ghép."
        ]
      },
      "loivan": {
        "nho": [
          "Khi đọc đề, bố mẹ có thể hỏi con: đề cho biết gì, hỏi gì, rồi mới chọn phép tính."
        ],
        "lon": [
          "Khi đọc đề, bố mẹ có thể hỏi con: đề cho biết gì, hỏi gì, rồi mới chọn phép tính."
        ]
      },
      "logic": {
        "nho": [
          "Bố mẹ có thể cùng con chơi đố vui, tìm quy luật hoặc xếp hình để luyện cách suy luận."
        ],
        "lon": [
          "Bố mẹ có thể cùng con chơi đố vui, tìm quy luật hoặc xếp hình để luyện cách suy luận."
        ]
      },
      "thongke": {
        "nho": [
          "Bố mẹ có thể cho con đếm đồ vật theo nhóm rồi ghi lại, ví dụ đếm đồ chơi theo màu."
        ],
        "lon": [
          "Bố mẹ có thể cho con đếm đồ vật theo nhóm rồi ghi lại, ví dụ đếm đồ chơi theo màu."
        ]
      },
      "khac": {
        "nho": [
          "Bố mẹ có thể hỏi con về câu này để con kể lại cách làm."
        ],
        "lon": [
          "Bố mẹ có thể hỏi con về câu này để con kể lại cách làm."
        ]
      }
    },
    "hetSai": [
      "Bài sau {co} sẽ cho con thử sức thêm với vài câu mới."
    ]
  },
  "cach": {
    "_ghiChu": "Tối đa 1 câu, theo thứ tự: boTrong (nộp khi còn câu trống, trước giờ) → chuaToi (hết giờ còn câu chưa làm) → voi (câu sai trả lời dưới 20 giây, không trùng câu đã nêu ở phần cần ôn) → som (điểm 75–99%, nộp trước 60% thời gian). Không có thì bỏ.",
    "boTrong": [
      "Khi nộp bài, con còn {n} câu chưa làm; lần sau con xem lại một lượt trước khi nộp nhé.",
      "Con nộp bài khi còn {n} câu bỏ trống, lần sau con nhớ kiểm tra lại nhé."
    ],
    "chuaToi": [
      "Hết giờ, con còn {n} câu chưa làm.",
      "Hết giờ con còn {n} câu chưa làm; lần sau con có thể làm câu dễ trước rồi quay lại câu khó."
    ],
    "voi": [
      "Có câu con trả lời khá nhanh, lần sau con dành thêm chút thời gian đọc đề nhé.",
      "Ở câu {cau}, lần sau con đọc kỹ đề thêm một lượt rồi mới làm nhé."
    ],
    "som": [
      "Con làm xong khá sớm mà vẫn đúng phần lớn các câu."
    ]
  },
  "tb": {
    "_ghiChu": "MẶC ĐỊNH TẮT (dùngTrongNhanXet:false): so sánh với lớp chỉ hiện bằng con số trong ô điểm, không đưa vào lời nhận xét (theo góp ý ChatGPT). Minh muốn bật thì đổi true.",
    "dungTrongNhanXet": false,
    "tren": [
      "Điểm của con cao hơn điểm trung bình của lớp hôm nay."
    ],
    "ngang": [
      "Điểm của con ở quanh mức trung bình của lớp."
    ],
    "duoi": []
  },
  "ket": {
    "M5": [
      "{Co} rất vui với bài làm của con.",
      "Con cứ giữ phong độ này ở các bài sau nhé."
    ],
    "M4": [
      "{Co} tin con sẽ ngày càng tự tin hơn khi làm bài.",
      "Con cứ tiếp tục luyện tập đều, bài sau sẽ còn tốt hơn."
    ],
    "M3": [
      "{Co} sẽ cùng con ôn lại những phần còn chưa chắc trên lớp.",
      "{Co} sẽ cùng con luyện thêm trên lớp, bố mẹ động viên con ở nhà nhé."
    ],
    "M2": [
      "{Co} sẽ cùng con ôn lại từng phần trên lớp, bố mẹ động viên con ở nhà nhé.",
      "Con luyện đều từng chút, {co} tin con sẽ ngày càng tự tin hơn."
    ],
    "M1": [
      "Con cứ luyện từng chút một, trên lớp {co} sẽ kèm con thêm.",
      "{Co} sẽ cùng con làm quen lại từng dạng bài, bố mẹ khích lệ con ở nhà nhé."
    ]
  },
  "giaoDien": {
    "baoCao": {
      "tieuDe": "Kết quả bài kiểm tra",
      "app": "Trạm Kiểm Tra Không Gian",
      "hocSinh": "Học sinh",
      "lop": "Lớp",
      "bai": "Bài kiểm tra",
      "ngay": "Ngày làm bài",
      "diem": "Điểm",
      "tbLop": "Trung bình lớp ({n} bạn)",
      "thoiGian": "Thời gian làm bài",
      "tungCau": "Kết quả từng câu",
      "cotCau": "Câu",
      "cotNoiDung": "Nội dung",
      "cotKetQua": "Kết quả",
      "cotThoiGian": "Thời gian",
      "cotLop": "Số bạn làm đúng",
      "dung": "Đúng",
      "motPhan": "Đúng một phần",
      "chuaDung": "Chưa đúng",
      "chuaToi": "Chưa làm",
      "lamTot": "Con làm tốt",
      "canOn": "Con cần ôn",
      "hetSai": "Con làm đúng tất cả các câu trong bài.",
      "chuaCoTot": "Cô sẽ cùng con luyện thêm để có nhiều phần làm tốt hơn.",
      "nhanXet": "Nhận xét của giáo viên",
      "giaoVien": "Giáo viên",
      "chanTrang": "Điểm trung bình lớp chỉ để bố mẹ tham khảo, không dùng để so sánh hay xếp hạng.",
      "cotThoiGianNgan": "Phút:giây",
      "cotLopNgan": "Số bạn đúng",
      "chuaLamSo": "Con chưa làm {x}/{y} câu.",
      "xemCauSai": "Bố mẹ xem lại câu {cau} (chưa đúng) ở bảng dưới.",
      "_ghiChu_150": "#150 (M68 8a): chuaLamSo – dòng đầu ô Cần ôn khi có câu bỏ trống ({x} câu bỏ trống / {y} câu); xemCauSai – ô Cần ôn khi không có kỹ năng cần ôn mà vẫn còn câu sai ({cau} = số câu). Chuyển nguyên văn từ code (#149), chưa đổi chữ."
    },
    "manGiaoVien": {
      "nutBaoCao": "Báo cáo",
      "nutXuatPdf": "Xuất PDF",
      "nutXuatLop": "Xuất cả lớp",
      "ghiChuXuatLop": "Để in, không gửi phụ huynh",
      "goiYMay": "Gợi ý của máy",
      "chepGoiY": "Chép gợi ý vào ô dưới",
      "nhanXetGui": "Nhận xét gửi phụ huynh",
      "goiYNhap": "Sửa lại theo lời của cô…",
      "nutLuu": "Lưu",
      "daLuu": "Đã lưu lúc {gio} – PDF sẽ dùng bản này",
      "chuaLuu": "Chưa lưu",
      "dangLuu": "Đang lưu…",
      "loiLuu": "Chưa lưu được – thử lại",
      "xungHo": "Xưng",
      "co": "Cô",
      "thay": "Thầy",
      "chipDaLuu": "Đã lưu nhận xét",
      "chipChuaLuu": "Chưa có nhận xét",
      "hoiXuatLop": "Còn {n} bạn chưa lưu nhận xét. Các bạn này sẽ dùng gợi ý của máy. Vẫn xuất?"
    }
  }
};
