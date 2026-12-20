/* 🖍️ #88 · Báo cáo từng bạn (PDF gửi phụ huynh) – plan thiet-ke/bao-cao/DESIGN-BUILD-PLAN-BAO-CAO.md (CHỐT 15/12 11:36).
   1. soan(o)     bộ soạn nhận xét theo mẫu câu (không AI ngoài) – nguyên văn thiet-ke/bao-cao/soan-nhan-xet.js (#84, đã mô phỏng 8.991 bạn 0 lỗi);
                  chỉ thêm: thống kê lớp có nTaken từng câu (getReport.questionStats).
   2. lamTrang(o) 1 trang A4 (HTML) – nguyên văn thiet-ke/bao-cao/mau/trang-bao-cao.js; thêm o.dongTrong (Xuất cả lớp để in: ô trống có dòng chấm).
   3. dung / taiLieu / khung / vuaTrang / tenFile / xuatPdf – phần của màn giáo viên (teacher-app.js gọi).
   Ngân hàng câu: data/mau-cau.js (window.MAU_CAU, bản Minh duyệt) · logo: data/fa-logo.js · PDF: vendor/html2canvas 1.4.1 + jsPDF 2.5.2 (tải khi bấm Xuất).
   Chạy cả trong node (kiểm thử: require('app/js/bao-cao.js')).
   💻 #147 (CHOT thiet-ke/bao-cao-mau/CHOT.md, Minh 19/12 20:05 – bản mẫu #148): hai ô Làm tốt / Cần ôn ghi TÊN KỸ NĂNG (khung v3.2) nhóm theo mạch,
   mỗi kỹ năng một dòng, Cần ôn ghi số câu; bảng từng câu chỉ ghi mạch; luôn 1 trang (vuaTrang ép gon1–gon3, trang 2 chỉ dự phòng).
   Tên kỹ năng: data/ten-ky-nang.js (window.TEN_KY_NANG, sinh bằng tools/lam-ten-ky-nang.js) theo mã đề; o.kyNang = false → báo cáo cũ. Đề chưa gắn → như cũ. */
(function (root) {

  const PART = {
    'Số': 'so', 'Cộng, trừ': 'tinh', 'Bốn phép tính': 'tinh', 'Nhân, chia': 'tinh',
    'Đại lượng': 'dailuong', 'Đo lường': 'dailuong', 'Hình phẳng, hình khối': 'hinh', 'Hình': 'hinh',
    'Toán có lời văn': 'loivan', 'Lời văn': 'loivan', 'Tư duy logic': 'logic', 'Thống kê, xác suất': 'thongke'
  };
  const partKey = p => PART[p] || 'khac';
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // Chọn biến thể: có thứ tự bạn trong lớp (thuTu) thì xoay vòng để các bạn cùng lớp ít trùng câu; không có thì theo mã bạn.
  let THU_TU = null;
  function pick(arr, seed, salt) { if (!arr || !arr.length) return null; const k = THU_TU != null ? THU_TU + hash(salt) : hash(seed + '|' + salt); return arr[k % arr.length]; }
  const so = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
  // Nhãn câu: reportLabel (📝 thêm vào đề) → phần sau "·" trong skill, bỏ ngoặc → "câu N".
  function nhanCau(q, i) {
    if (q.reportLabel) return q.reportLabel;
    const s = (q.skill || '').split('·').slice(1).join('·').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Câu ' + (i + 1);
  }
  const thuong = s => s.charAt(0).toLowerCase() + s.slice(1);
  const goiCau = x => x.so + ' (' + thuong(x.nhan) + ')';   // "câu 8 (viết phép tính)" – có số để bố mẹ dò bảng, không lẫn 2 câu cùng tên
  function muc(p, M) { return p >= M.M5 ? 'M5' : p >= M.M4 ? 'M4' : p >= M.M3 ? 'M3' : p >= M.M2 ? 'M2' : 'M1'; }
  function sao(p) { return p >= 0.65 ? 3 : p >= 0.3 ? 2 : 1; }   // D51 P1 (0–5 ★ · 6–12 ★★ · 13–20 ★★★, theo tỉ lệ)

  function soan(o) {
    const B = o.bank, r = o.result, qs = o.test.questions, st = o.stats || null;
    const ten = o.tenGoi || (r.student.name || '').trim().split(/\s+/).pop();
    const co = o.xung || 'cô', Co = co.charAt(0).toUpperCase() + co.slice(1);
    const lop = Number(o.grade) || 1, band = (lop >= 10 ? lop <= 21 : lop <= 2) ? 'nho' : 'lon';   // #99: mã chặng FA 10 TTH, 11 1A, 12 1B, 21 2A → lời nhận xét bạn nhỏ
    const seed = r.student.id + '|' + r.room.code; THU_TU = o.thuTu != null ? o.thuTu : null;
    const max = r.maxScore || qs.length, p = max ? r.score / max : 0;
    const M = muc(p, B.muc), diem = so(r.score) + '/' + so(max);
    const lopDung = {}; if (st) st.questions.forEach(x => { lopDung[x.qid] = { d: x.nCorrect, n: x.nTaken != null ? x.nTaken : st.nTaken };   /* #88: nTaken từng câu */ });
    // từng câu
    const rows = r.answers.map((a, i) => {
      const q = qs.find(x => x.id === a.qid) || {}, mp = a.maxPoints || 1;
      const pts = a.correct === null && a.value == null ? null : (a.points != null ? a.points : (a.correct ? 1 : 0));
      const kq = pts === null ? 'chuaToi' : pts >= mp ? 'dung' : pts > 0 ? 'motPhan' : 'chuaDung';
      const ld = lopDung[a.qid];
      return { so: i + 1, qid: a.qid, nhan: nhanCau(q, i), kyNang: (q.skill || '') + ' ' + (q.skillIds || []).join(' ') + ' ' + (q.reportLabel || ''), kho: /vận dụng|nâng cao|khó/i.test(q.level || '') ? 1 : 0, part: q.part || '', pk: partKey(q.part), kq, pts, mp, timeMs: a.timeMs, lopTiLe: ld && ld.n ? ld.d / ld.n : null, lop: ld };
    });
    // #147 (#148): gom theo KỸ NĂNG (khung v3.2), mỗi kỹ năng một dòng (bỏ trùng); ≥ 75% điểm → Làm tốt, còn lại → Cần ôn (kèm số câu chưa đúng)
    let knTot = null, knOn = null;
    const KN = o.kyNang || null;
    if (KN) {
      const m = {};
      rows.forEach(x => {
        const sk = (KN[x.qid] && KN[x.qid].length) ? KN[x.qid] : [{ ma: 'cau-' + x.so, ten: x.nhan }];   // câu chưa gắn kỹ năng → giữ tên câu như cũ
        sk.forEach(sv => {
          const key = sv.ma;   // gộp theo kỹ năng (bỏ trùng); nhóm = mạch của kỹ năng trong khung
          const g = m[key] = m[key] || { part: sv.mach || x.part, ma: sv.ma, ten: sv.ten, d: 0, n: 0, dau: x.so, cau: [], sai: [], mot: [], chua: [] };
          g.d += x.pts || 0; g.n += x.mp; g.cau.push(x.so);   // #149: câu bỏ trống = 0 điểm, vẫn tính mẫu số
          if (x.kq === 'chuaDung') g.sai.push(x.so); if (x.kq === 'motPhan') g.mot.push(x.so); if (x.kq === 'chuaToi') g.chua.push(x.so);
        });
      });
      const all = Object.values(m).map(g => Object.assign(g, { f: g.n ? g.d / g.n : 0 })).sort((a, b) => a.dau - b.dau);
      knTot = all.filter(g => g.f >= 0.75); knOn = all.filter(g => g.f < 0.75);
    }
    // #150 (M68 mục 8b): lời nhận xét gợi ý KHÔNG khen kỹ năng / phần đang nằm ở ô Cần ôn (kể cả vì câu bỏ trống = 0 điểm).
    //   Câu được khen: đúng hẳn + không kỹ năng nào của câu ở Cần ôn. Phần được khen: tính cả câu bỏ trống vẫn ≥ 75% và không câu nào của phần mang kỹ năng Cần ôn.
    const onSet = new Set((knOn || []).map(g => g.ma));
    const skOf = x => (KN && KN[x.qid] && KN[x.qid].length) ? KN[x.qid].map(sv => sv.ma) : ['cau-' + x.so];
    const khenDuoc = x => x.kq === 'dung' && !(KN && skOf(x).some(ma => onSet.has(ma)));
    const phanDu = {}; rows.forEach(x => { const g = phanDu[x.part] = phanDu[x.part] || { d: 0, n: 0, on: false }; g.d += x.pts || 0; g.n += x.mp; if (KN && skOf(x).some(ma => onSet.has(ma))) g.on = true; });
    const phanKhenDuoc = part => { const g = phanDu[part]; return !!g && g.n > 0 && g.d / g.n >= 0.75 && !g.on; };
    // theo mảng (không tính câu chưa làm tới)
    const parts = {};
    rows.forEach(x => { if (x.kq === 'chuaToi') return; const g = parts[x.part] = parts[x.part] || { part: x.part, pk: x.pk, d: 0, n: 0, nc: 0, rows: [] }; g.d += x.pts; g.n += x.mp; g.nc++; g.rows.push(x); });
    const ds = Object.values(parts).map(g => Object.assign(g, { f: g.n ? g.d / g.n : 0 }));
    const tot = ds.filter(g => g.f >= 0.75 && g.nc >= 2 && g.rows.some(khenDuoc) && phanKhenDuoc(g.part)).sort((a, b) => b.d - a.d || b.f - a.f)[0] || null;   // chỉ khen cả 'phần' khi phần đó có ≥ 2 câu đã làm và có câu đúng hẳn (góp ý ChatGPT)   // mảng được nhiều điểm nhất (không lấy mảng chỉ 1 câu khi có mảng lớn hơn)
    const yeu = ds.filter(g => g.f < 0.6).sort((a, b) => a.f - b.f || b.nc - a.nc)[0] || null;
    const khoNhat = arr => arr.slice().sort((a, b) => (a.lopTiLe ?? 1) - (b.lopTiLe ?? 1) || b.kho - a.kho)[0];   // ít bạn đúng nhất → câu vận dụng trước
    const fill = (t, x) => t && t.replace(/\{Ten\}/g, ten).replace(/\{co\}/g, co).replace(/\{Co\}/g, Co).replace(/\{diem\}/g, diem)
      .replace(/\{cau\}/g, x && x.cau ? x.cau : '').replace(/\{n\}/g, x && x.n != null ? x.n : '');
    const cau = [];
    const nDungHan = rows.filter(x => x.kq === 'dung').length;
    const coManhTot = ds.some(g => g.f >= 0.75 && g.nc >= 2 && phanKhenDuoc(g.part));
    const moHop = (B.mo[M] || []).filter(t => !(/một số câu|phần lớn các câu/.test(t) && nDungHan === 0) && !(/phần lớn các câu/.test(t) && nDungHan <= rows.length / 2) && !(/làm chắc/.test(t) && !coManhTot));
    cau.push({ loai: 'mo', t: fill(pick(p >= 1 && B.mo.tron ? B.mo.tron : (moHop.length ? moHop : B.mo[M]), seed, 'mo')) });
    // làm tốt
    const dungRows = rows.filter(khenDuoc);   // #150: chỉ câu khen được
    const dungKho = dungRows.filter(x => x.lopTiLe != null && x.lopTiLe <= 0.5 && x.lop.n >= 3);
    if (tot) {
      const c = khoNhat(tot.rows.filter(khenDuoc));
      const bank = B.tot[tot.pk] || B.tot.khac;
      cau.push({ loai: 'tot', t: fill(pick(bank, seed, 'tot'), { cau: goiCau(c) }) });
    } else if (dungKho.length) cau.push({ loai: 'tot', t: fill(pick(B.tot.kho, seed, 'kho'), { cau: goiCau(khoNhat(dungKho)) }) });
    else if (dungRows.length) cau.push({ loai: 'tot', t: fill(pick(dungRows.length >= 2 && B.tot.nhieuCau ? B.tot.nhieuCau : B.tot.motCau, seed, 'mot'), { cau: goiCau(khoNhat(dungRows)) }) });
    else cau.push({ loai: 'tot', t: fill(pick(B.tot.chuaCau, seed, 'chua')) });
    // cần ôn
    var onQ = null;
    if (yeu) {
      const c = yeu.rows.filter(x => x.kq !== 'dung').sort((a, b) => (b.lopTiLe ?? 0) - (a.lopTiLe ?? 0))[0]; // câu sai mà lớp làm được nhiều nhất = đáng ôn nhất
      cau.push({ loai: 'on', t: fill(pick(c.kq === 'motPhan' ? B.on.moMotPhan : B.on.mo, seed, 'on'), { cau: goiCau(c) }) });
      onQ = c.qid;
      const kn = (B.on.goiYKyNang || []).find(k => new RegExp(k.doTheo, 'i').test(c.kyNang));   // gợi ý theo kỹ năng của đúng câu đó
      const g = kn ? kn[band] : (B.on.goiY[yeu.pk] || B.on.goiY.khac)[band];
      cau.push({ loai: 'goiY', t: fill(pick(g, seed, 'goiy')) });
    } else if (rows.some(x => x.kq === 'chuaDung' || x.kq === 'motPhan')) {
      // không mảng nào dưới 60% nhưng vẫn còn câu chưa đúng → nêu câu đó (câu lớp làm được nhiều nhất)
      const c = rows.filter(x => x.kq === 'chuaDung' || x.kq === 'motPhan').sort((a, b) => (b.lopTiLe ?? 0) - (a.lopTiLe ?? 0))[0];
      cau.push({ loai: 'on', t: fill(pick(c.kq === 'motPhan' ? B.on.moMotPhan : B.on.mo, seed, 'on'), { cau: goiCau(c) }) });
      onQ = c.qid;
      const kn = (B.on.goiYKyNang || []).find(k => new RegExp(k.doTheo, 'i').test(c.kyNang));
      cau.push({ loai: 'goiY', t: fill(pick(kn ? kn[band] : (B.on.goiY[c.pk] || B.on.goiY.khac)[band], seed, 'goiy')) });
    } else if (rows.every(x => x.kq === 'dung')) cau.push({ loai: 'on', t: fill(pick(B.on.hetSai, seed, 'het')) });
    // cách làm bài (≤ 1) hoặc so trung bình lớp
    const nChua = rows.filter(x => x.kq === 'chuaToi').length;
    const voi = rows.filter(x => (x.kq === 'chuaDung') && x.timeMs != null && x.timeMs < 20000);
    const roomMs = o.phut ? o.phut * 60000 : (r.room.endsAt && r.room.startsAt ? r.room.endsAt - r.room.startsAt : null);   // thời gian làm bài cô chọn (không phải lúc cô bấm Kết thúc)
    let cach = null;
    const nopSom = r.finishReason ? r.finishReason === 'self' : !!(roomMs && r.timeUsedMs && r.timeUsedMs < roomMs - 60000);   // bạn tự bấm Nộp (không phải hết giờ / cô kết thúc)
    if (nChua && nopSom) cach = fill(pick(B.cach.boTrong, seed, 'bt'), { n: nChua });
    else if (nChua) { const nhac = B.cach.chuaToi.filter(t => /lần sau/.test(t));   // #150 (8b): có câu bỏ trống → luôn 1 câu nhắc nhẹ (mẫu câu đã duyệt có "lần sau")
      cach = fill(pick(nhac.length ? nhac : B.cach.chuaToi, seed, 'ct'), { n: nChua }); }
    else if (voi.length) {
      const v = voi.find(x => x.qid !== onQ);   // không nhắc lại đúng câu vừa nêu ở phần cần ôn
      cach = v ? fill(pick(B.cach.voi, seed, 'voi'), { cau: goiCau(v) }) : fill(B.cach.voi[0]);
    }
    else if (p >= 0.75 && p < 1 && roomMs && r.timeUsedMs && r.timeUsedMs <= 0.6 * roomMs) cach = fill(pick(B.cach.som, seed, 'som'));
    let tb = null;
    if (o.lopDiem && o.lopDiem.length >= 1) {   // Minh 15/12 (3C): luôn hiện trung bình lớp, kể cả lớp ít bạn
      const avg = o.lopDiem.reduce((a, b) => a + b, 0) / o.lopDiem.length;
      const lech = (r.score - avg) / max;
      tb = { avg, n: o.lopDiem.length, max, loai: lech >= 0.05 ? 'tren' : lech > -0.05 ? 'ngang' : 'duoi' };
    }
    if (cach) cau.push({ loai: 'cach', t: cach });
    else if (tb && B.tb.dungTrongNhanXet && (B.tb[tb.loai] || []).length) cau.push({ loai: 'tb', t: fill(pick(B.tb[tb.loai], seed, 'tb')) });
    cau.push({ loai: 'ket', t: fill(pick(B.ket[M], seed, 'ket')) });
    // chỉ giữ chữ "nhé" ở câu đầu tiên có nó (tránh "nhé" liền hai câu)
    let coNhe = false;
    cau.forEach(x => { if (/ nhé\.$/.test(x.t)) { if (coNhe) x.t = x.t.replace(/ nhé\.$/, '.'); coNhe = true; } });
    // hộp Làm tốt / Cần ôn
    // #149 (Brain chốt 19/12): câu BỎ TRỐNG / CHƯA TỚI = 0 điểm cho mọi kỹ năng/phần của câu (tính cả vào mẫu số) – chỉ cho 2 ô Làm tốt / Cần ôn;
    //   đoạn nhận xét (ds ở trên) giữ như cũ. Kỹ năng chỉ có câu bỏ trống → Cần ôn. "Con làm đúng tất cả" chỉ khi mọi câu đều làm và đúng hết.
    const phan2 = {};
    rows.forEach(x => { const g = phan2[x.part] = phan2[x.part] || { part: x.part, d: 0, n: 0, nc: 0, dung: 0 }; g.d += x.pts || 0; g.n += x.mp; g.nc++; if (x.kq === 'dung') g.dung++; });
    const lamTot = Object.values(phan2).map(g => Object.assign(g, { f: g.n ? g.d / g.n : 0 })).filter(g => g.f >= 0.75).sort((a, b) => b.d - a.d || b.f - a.f).map(g => ({ part: g.part, d: g.dung, n: g.nc }));
    const canOn = rows.filter(x => x.kq !== 'dung').map(x => ({ so: x.so, nhan: x.nhan, motPhan: x.kq === 'motPhan', chuaLam: x.kq === 'chuaToi' }));
    const dungHet = rows.every(x => x.kq === 'dung');
    const demPhan = {}; ds.forEach(g => { demPhan[g.part] = { d: g.rows.filter(x => x.kq === 'dung').length, n: g.nc }; });
    if (KN) rows.forEach(x => { const ms = [...new Set((KN[x.qid] || []).map(sv => sv.mach).filter(Boolean))]; x.mach = ms.length ? ms.join(', ') : x.part; });
    return { ten, M, p, sao: sao(p), diem, rows, cau, text: cau.map(x => x.t).join(' '), lamTot, canOn, tb, nChua, roomMs, knTot, knOn, demPhan, dungHet };
  }
  /* ================= trang A4 ================= */

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function thoiGian(ms) {
    if (ms == null) return '';
    const s = Math.round(ms / 1000), m = Math.floor(s / 60), g = s % 60;
    return m ? (g ? m + ' phút ' + g + ' giây' : m + ' phút') : g + ' giây';
  }
  const ngay = ms => { const d = new Date(ms + 7 * 3600e3); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + d.getUTCFullYear(); };
  const SAO = n => '<span class="sao">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '">★</i>').join('') + '</span>';
  function lamTrang(o) {
    const G = o.bank.giaoDien.baoCao, k = o.ketQua, r = o.result;
    const KQ = { dung: '<span class="kq dung"><b>✓</b>' + G.dung + '</span>', motPhan: '<span class="kq mot"><b>½</b>' + G.motPhan + '</span>',
      chuaDung: '<span class="kq sai"><b>✕</b>' + G.chuaDung + '</span>', chuaToi: '<span class="kq toi"><b>…</b>' + G.chuaToi + '</span>' };
    const max = r.maxScore, pc = v => (v / max * 100).toFixed(1) + '%';
    const tb = k.tb;
    const nhieuCau = k.rows.length > 12;   // đề 20 câu (lớp 3): bảng 2 cột để vẫn 1 trang
    const ngan = ms => { if (ms == null) return ''; const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const chiMach = !!k.knTot;   // #147: có tên kỹ năng → cột Nội dung chỉ ghi mạch của câu (CHOT mục 2)
    const hang = rows => rows.map(x => '<tr class="' + x.kq + '"><td class="so">' + x.so + '</td><td class="nd">' + (chiMach ? esc(x.mach || x.part) : esc(x.nhan) +
      (nhieuCau ? '' : '<small>' + esc(x.part) + '</small>')) + '</td><td>' + KQ[x.kq] + '</td><td class="tg">' + (x.kq === 'chuaToi' ? '' : nhieuCau ? ngan(x.timeMs) : thoiGian(x.timeMs)) + '</td>' +
      (o.cotLop ? '<td class="lop">' + (x.lop && x.lop.n ? x.lop.d + '/' + x.lop.n : '') + '</td>' : '') + '</tr>').join('');
    const dau = nhieuCau
      ? '<thead><tr><th>' + G.cotCau + '</th><th>' + G.cotNoiDung + '</th><th></th><th>' + G.cotThoiGianNgan + '</th>' + (o.cotLop ? '<th>' + G.cotLopNgan + '</th>' : '') + '</tr></thead>'
      : '<thead><tr><th>' + G.cotCau + '</th><th>' + G.cotNoiDung + '</th><th>' + G.cotKetQua + '</th><th>' + G.cotThoiGian + '</th>' + (o.cotLop ? '<th>' + G.cotLop + '</th>' : '') + '</tr></thead>';
    const chuGiai = nhieuCau ? '<div class="chu-giai">' + ['dung', 'motPhan', 'chuaDung', 'chuaToi'].map(k => KQ[k]).join('') + '</div>' : '';
    const bang = nhieuCau
      ? '<div class="hai-cot"><table>' + dau + '<tbody>' + hang(k.rows.slice(0, Math.ceil(k.rows.length / 2))) + '</tbody></table><table>' + dau + '<tbody>' + hang(k.rows.slice(Math.ceil(k.rows.length / 2))) + '</tbody></table></div>'
      : '<table>' + dau + '<tbody>' + hang(k.rows) + '</tbody></table>';
    let tot = k.lamTot.length ? '<ul>' + k.lamTot.map(x => '<li>' + esc(x.part) + ' <span>' + x.d + '/' + x.n + ' câu</span></li>').join('') + '</ul>' : '<p class="trong">' + G.chuaCoTot + '</p>';
    let dai = k.canOn.length > 8;   // #142: bạn sai nhiều câu → "Con cần ôn" 2 cột (hộp rộng hơn) để trang không tràn
    // #150 (8a): hai câu mặc định G.chuaLamSo / G.xemCauSai nằm trong mau-cau.json (giaoDien.baoCao), không viết cứng trong code
    // #149: dòng đầu ô Cần ôn khi có câu bỏ trống; "đúng tất cả" (G.hetSai) chỉ khi mọi câu đều làm và đúng hết
    const nChuaLam = k.rows.filter(x => x.kq === 'chuaToi').length;
    const dauOn = nChuaLam ? '<p class="chua-lam">' + esc(G.chuaLamSo.replace('{x}', nChuaLam).replace('{y}', k.rows.length)) + '</p>' : '';
    const conSai = k.rows.filter(x => x.kq === 'chuaDung' || x.kq === 'motPhan').map(x => x.so);
    const onTrong = () => dauOn ? '' : k.dungHet ? '<p class="trong">' + G.hetSai + '</p>' : '<p class="trong">' + esc(G.xemCauSai.replace('{cau}', conSai.join(', '))) + '</p>';
    let on = dauOn + (k.canOn.length ? '<ul' + (dai ? ' class="hai"' : '') + '>' + k.canOn.map(x => '<li>Câu ' + x.so + ' · ' + esc(x.nhan) + (x.motPhan ? ' <span>(đúng một phần)</span>' : x.chuaLam ? ' <span>(chưa làm)</span>' : '') + '</li>').join('') + '</ul>' : onTrong());
    // #147 (#148 kiểu A): tên kỹ năng nhóm theo mạch khung, mỗi kỹ năng một dòng
    let totRong = false;
    if (k.knTot) {
      // #149: thứ tự trong 1 dòng: câu sai trước, câu một phần, câu chưa làm sau ("câu 8, 12 (chưa làm)"; có câu sai/một phần đứng trước thì ngăn bằng ";")
      const cauCua = g => { const tang = (a, b) => a - b, l = g.sai.slice().sort(tang).map(String).concat(g.mot.slice().sort(tang).map(x => x + ' (một phần)'));
        const c = g.chua.length ? g.chua.slice().sort(tang).join(', ') + ' (chưa làm)' : '';
        return l.length || c ? 'câu ' + l.join(', ') + (l.length && c ? '; ' : '') + c : ''; };
      const THU = ['Số và phép tính', 'Toán có lời văn', 'Đo lường', 'Hình học', 'Thống kê và xác suất', 'Tư duy'];
      const theoPhan = arr => { const nh = []; arr.forEach(g => { let h = nh.find(x => x.part === g.part); if (!h) nh.push(h = { part: g.part, dau: g.dau, ds: [] }); h.ds.push(g); }); return nh.sort((a, b) => ((THU.indexOf(a.part) + 1) || 99) - ((THU.indexOf(b.part) + 1) || 99) || a.dau - b.dau); };
      const mot = (h, laOn) => '<div class="nhom"><b>' + esc(h.part) + '</b>' +
        h.ds.map(g => '<div class="kn">' + esc(g.ten) + (laOn ? ' <span' + (g.chua.length ? ' class="xuong"' : '') + '>' + cauCua(g) + '</span>' : '') + '</div>').join('') + '</div>';
      const soDong = arr => theoPhan(arr).reduce((a, h) => a + 1 + h.ds.length, 0);   // > 9 dòng (cả đầu nhóm) → 2 cột trong ô
      dai = soDong(k.knOn) + (dauOn ? 1 : 0) > 9;
      const totDai = soDong(k.knTot) > 9;
      tot = k.knTot.length ? '<div class="ds' + (totDai && !dai ? ' cot2' : '') + '">' + theoPhan(k.knTot).map(h => mot(h, false)).join('') + '</div>' : '<p class="trong">' + G.chuaCoTot + '</p>';
      totRong = totDai && !dai;   // ô Làm tốt dài → rộng 3/5
      on = dauOn + (k.knOn.length ? '<div class="ds' + (dai ? ' cot2' : '') + '">' + theoPhan(k.knOn).map(h => mot(h, true)).join('') + '</div>' : onTrong());
    }
    const thanh = tb ? '<div class="thanh"><div class="ray"><i class="con" style="left:' + pc(r.score) + '"></i><i class="tb" style="left:' + pc(tb.avg) + '"></i></div>' +
      '<div class="nhan"><span class="c"><i></i>Con: <b>' + so(r.score) + '</b></span><span class="t"><i></i>' + G.tbLop.replace('{n}', tb.n) + ': <b>' + so(tb.avg) + '</b></span></div></div>' : '';
    return `<section class="a4${nhieuCau ? ' nhieu' : ''}">
  <header><img src="${o.logo}" alt="Fun Academy"><div class="app"><svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="6" fill="#FCB515"/><ellipse cx="12" cy="12" rx="11" ry="3.6" fill="none" stroke="#3B1C4A" stroke-width="1.6" transform="rotate(-20 12 12)"/></svg>${G.app}</div></header>
  <h1>${G.tieuDe}</h1>
  <dl class="tt"><div><dt>${G.hocSinh}</dt><dd>${esc(o.tenHienThi)}</dd></div><div><dt>${G.lop}</dt><dd>${esc(o.lop)}</dd></div><div><dt>${G.bai}</dt><dd>${esc(tenDe(r.room.testTitle))}</dd></div><div><dt>${G.ngay}</dt><dd>${ngay(r.room.startsAt)}</dd></div></dl>
  <div class="diem">
    <div class="o"><div class="k">${G.diem}</div><div class="v">${so(r.score)}<small>/${max}</small></div>${SAO(k.sao)}</div>
    <div class="phai">${thanh}<div class="tgb">${G.thoiGian}: <b>${thoiGian(r.timeUsedMs)}</b></div></div>
  </div>
  <div class="hop${dai ? ' rong' : totRong ? ' rong-tot' : ''}"><div class="tot"><h3>${G.lamTot}</h3>${tot}</div><div class="on"><h3>${G.canOn}</h3>${on}</div></div>
  <h2>${G.tungCau}${chuGiai}</h2>
  ${bang}
  ${o.nhanXet ? `<div class="nx"><h3>${G.nhanXet}</h3><p>${esc(o.nhanXet).replace(/\n/g, '<br>')}</p></div>` : o.dongTrong ? `<div class="nx gv"><h3>${G.nhanXet}</h3><div class="dong"></div><div class="dong"></div><div class="dong"></div></div>` : ''}
  <div style="flex:1"></div>
  <footer><div class="ky">${G.giaoVien}: <b>${esc(o.giaoVien)}</b></div><div class="note">${G.chanTrang}</div></footer>
</section>`;
  }
  const CSS_BAO_CAO = `
@font-face{font-family:"Baloo 2";src:url(fonts/baloo-2-vietnamese-wght-normal.woff2) format("woff2");font-weight:400 800;unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:"Baloo 2";src:url(fonts/baloo-2-latin-wght-normal.woff2) format("woff2");font-weight:400 800;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2122,U+2212,U+2605}
@font-face{font-family:"Noto Sans";src:url(fonts/noto-sans-vietnamese-wght-normal.woff2) format("woff2");font-weight:100 900;unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:"Noto Sans";src:url(fonts/noto-sans-latin-wght-normal.woff2) format("woff2");font-weight:100 900;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2122,U+2212}
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;background:#e9e6ef;font-family:"Noto Sans",system-ui,sans-serif;color:#2b1836}
.a4{width:210mm;height:297mm;margin:0 auto;background:#fff;padding:9mm 13mm 8mm;position:relative;overflow:hidden;display:flex;flex-direction:column;page-break-after:always}
.a4:last-child{page-break-after:auto}
@media screen{.a4{margin:8mm auto;box-shadow:0 2px 12px rgba(0,0,0,.12)}}
header{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #3B1C4A;padding-bottom:3mm}
header img{height:7.5mm}
.app{font-family:"Baloo 2";font-weight:700;font-size:12pt;color:#3B1C4A;display:flex;align-items:center;gap:6px}
h1{font-family:"Baloo 2";font-weight:800;font-size:19pt;color:#3B1C4A;margin:3mm 0 1.5mm;line-height:1.1}
.tt{display:grid;grid-template-columns:1.25fr 1.1fr 1.35fr .8fr;gap:0 5mm;margin:0 0 3mm}
.tt div{border-left:3px solid #22B88E;padding-left:2.5mm}
.tt dt{font-size:7.5pt;text-transform:uppercase;letter-spacing:.06em;color:#7a6c84}
.tt dd{margin:0;font-weight:700;font-size:10.5pt}
.diem{display:flex;gap:6mm;align-items:stretch;background:#faf7ef;border-radius:4mm;padding:2.5mm 5mm;margin-bottom:3mm}
.diem .o{min-width:34mm;text-align:center;border-right:1px solid #eadfc4;padding-right:5mm}
.diem .k{font-size:8pt;text-transform:uppercase;letter-spacing:.08em;color:#7a6c84}
.diem .v{font-family:"Baloo 2";font-weight:800;font-size:30pt;line-height:1;color:#3B1C4A}
.diem .v small{font-size:15pt;color:#7a6c84}
.sao i{font-style:normal;font-size:15pt;color:#e7dfcc;margin:0 1px}.sao i.on{color:#FCB515}
.phai{flex:1;display:flex;flex-direction:column;justify-content:center;gap:3mm}
.ray{position:relative;height:3mm;border-radius:2mm;background:#ece5d3;margin:3mm 2mm 0}
.ray i{position:absolute;top:50%;transform:translate(-50%,-50%);border-radius:50%}
.ray .con{width:5mm;height:5mm;background:#3B1C4A;border:2px solid #fff;z-index:2}
.ray .tb{width:2.6mm;height:2.6mm;background:#fff;border:2px solid #9b8ca6}
.nhan{display:flex;gap:6mm;font-size:9pt;color:#4a3a55}
.nhan i{display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;margin-right:1.5mm;vertical-align:middle}
.nhan .c i{background:#3B1C4A}.nhan .t i{border:2px solid #9b8ca6}
.tgb{font-size:9pt;color:#4a3a55}
.hop{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-bottom:3mm}
.hop>div{border-radius:3mm;padding:2.5mm 4mm}
.hop .tot{background:#e8f7f1}.hop .on{background:#fff1ec}
.hop h3{margin:0 0 1mm;font-family:"Baloo 2";font-size:11.5pt;font-weight:700}
.hop .tot h3{color:#16805f}.hop .on h3{color:#c2532f}
.hop ul{margin:0;padding-left:4.5mm;font-size:9pt;line-height:1.4}
.hop li span{color:#7a6c84;font-size:8.5pt}
.hop .trong{margin:0;font-size:9.5pt;color:#4a3a55}
.hop .chua-lam{margin:0 0 1mm;font-size:9pt;font-weight:600;color:#2b1836}.hop .nhom span.xuong{white-space:normal}
.hop .nhom{font-size:9pt;line-height:1.32;margin:0 0 1.2mm;break-inside:avoid}.hop .nhom .kn{padding-left:3mm;text-indent:-2mm}.hop .nhom .kn::before{content:'– ';color:#b9a9c2}.hop.rong-tot{grid-template-columns:3fr 2fr}.hop .nhom b{font-weight:700;color:#2b1836}.hop .nhom span{color:#7a6c84;font-size:8pt;white-space:nowrap}.hop li span{white-space:nowrap}.hop .nhom .kn i{font-style:normal;color:#b9a9c2}.hop .ds.cot2{columns:2;column-gap:5mm}
.nhieu .hop .nhom{font-size:8.5pt;line-height:1.3}
.hop.rong{grid-template-columns:1fr 2fr}
.a4.gon1 h1{font-size:16pt;margin:2mm 0 1mm}.a4.gon1 .tt{margin-bottom:2mm}.a4.gon1 .diem{padding:1.5mm 5mm;margin-bottom:2mm}.a4.gon1 .diem .v{font-size:24pt}.a4.gon1 .sao i{font-size:12pt}
.a4.gon1 .hop{margin-bottom:2mm;gap:3mm}.a4.gon1 .hop>div{padding:2mm 3.5mm}.a4.gon1 td{padding-top:.6mm;padding-bottom:.6mm}.a4.gon1 .nx{margin-top:2mm;padding:1.5mm 3.5mm}.a4.gon1 h2{margin:0}
.a4.gon2 table{font-size:8.3pt}.a4.gon2 td.so{font-size:9.5pt}.a4.gon2 .hop .nhom,.a4.gon2 .hop ul{font-size:8.4pt;line-height:1.25}.a4.gon2 .hop h3,.a4.gon2 .nx h3{font-size:10.5pt}
.a4.gon2 header{padding-bottom:2mm}.a4.gon2 header img{height:6.5mm}.a4.gon2 .ray{margin-top:2mm}.a4.gon2 .phai{gap:1.5mm}.a4.gon2 footer{margin-top:1.5mm}
.a4.gon3 table{font-size:7.8pt}.a4.gon3 td{padding-top:.35mm;padding-bottom:.35mm}.a4.gon3 th{padding:.6mm 1.2mm;font-size:7pt}.a4.gon3 .hop .nhom,.a4.gon3 .hop ul{font-size:8pt;line-height:1.2}.a4.gon3 .hop .nhom{margin-bottom:.8mm}
.a4.gon3 .tt dd{font-size:9.5pt}.a4.gon3 h1{font-size:14pt;margin:1.5mm 0 1mm}.a4.gon3 .kq b{width:4mm;height:4mm}.a4.gon3{padding-top:7mm;padding-bottom:6mm}.hop ul.hai{columns:2;column-gap:5mm}.hop ul.hai li{break-inside:avoid}
.tiep h1 small{font-size:11pt;font-weight:700;color:#7a6c84;margin-left:2mm}
.sang{margin:2mm 0 0;text-align:right;font-size:8.5pt;color:#7a6c84}
h2{font-family:"Baloo 2";font-size:12pt;font-weight:700;margin:1mm 0 1mm;color:#3B1C4A}
table{width:100%;border-collapse:collapse;font-size:9pt}
th{text-align:left;font-size:7.5pt;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:#7a6c84;border-bottom:1.5px solid #3B1C4A;padding:1.2mm 1.5mm}
td{border-bottom:1px solid #eee8f0;padding:1.05mm 1.5mm;vertical-align:middle}
td.so{font-family:"Baloo 2";font-weight:700;font-size:11pt;width:9mm;text-align:center;color:#3B1C4A}
td.nd{line-height:1.25}td.nd small{font-size:7.5pt;color:#9a8da3;margin-left:2mm}
td.tg,td.lop{color:#5d4e68;white-space:nowrap;font-size:8.5pt}
.kq{display:inline-flex;align-items:center;gap:1.5mm;font-size:8.5pt;white-space:nowrap}
.kq b{display:inline-grid;place-items:center;width:4.6mm;height:4.6mm;border-radius:50%;font-size:8pt;color:#fff}
.kq.dung b{background:#22B88E}.kq.mot b{background:#F2A900}.kq.sai b{background:#F08A6B}.kq.toi b{background:#c9c1cf}
.kq.toi{color:#8a7f92}
.hai-cot{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.nhieu td{padding:.8mm 1.2mm;font-size:8.5pt}.nhieu td.so{font-size:10pt;width:7mm}.nhieu td.nd{line-height:1.2}.nhieu .kq{font-size:0;gap:0}.nhieu .kq b{font-size:8pt}.nhieu th{padding:1mm 1.2mm}

.nhieu .hop ul{font-size:8.5pt;line-height:1.3}.nhieu .nx p{font-size:9pt;line-height:1.42}.nhieu .diem{padding:2mm 5mm}.nhieu .nx{padding:1.6mm 4mm}.nhieu .nx.gv{min-height:12mm}
h2 .chu-giai{display:inline-flex;gap:3mm;margin-left:4mm;vertical-align:middle;font-family:'Noto Sans'}h2 .chu-giai .kq{font-size:7.5pt;font-weight:400;color:#5d4e68}
.nx{margin-top:2.5mm;border:1.5px solid #e2dbe8;border-radius:3mm;padding:2mm 4mm}
.nx h3{margin:0 0 1mm;font-family:"Baloo 2";font-size:11.5pt;color:#3B1C4A}
.nx p{margin:0;font-size:10pt;line-height:1.55}.nx{border-color:#cfe9df;background:#fbfefd}
.nx.gv{border-style:dashed;flex:1;min-height:18mm}
.dong{border-bottom:1px dotted #cfc5d6;height:6.5mm}
footer{margin-top:2.5mm;display:flex;justify-content:space-between;align-items:flex-end;font-size:9pt}
footer .note{font-size:7.5pt;color:#8a7f92;max-width:95mm;text-align:right}
`;

  /* ================= #88 · phần thêm cho app (màn giáo viên) ================= */
  // Trang trong khung xem trước / khi in: không lề, không bóng (CSS mẫu có lề cho màn hình).
  const CSS_THEM = `
body.bc{background:transparent}
body.bc .a4{margin:0;box-shadow:none}
body.bc.lop .a4{margin:0 0 8mm}
@media print{body.bc .a4,body.bc.lop .a4{margin:0;box-shadow:none}}
@media screen{body.bc:not(.lop) .a4+.a4{margin-top:6mm}body.bc:not(.lop) .a4{box-shadow:0 2px 8px rgba(0,0,0,.16)}}
`;
  // Thứ tự bạn trong lớp (để xoay vòng biến thể câu): các bạn đã vào xếp theo tên – màn 1 bạn và Xuất cả lớp ra cùng một gợi ý.
  function thuTuOf(ds, id) {
    const l = (ds || []).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'vi') || String(a.id).localeCompare(String(b.id)));
    const i = l.findIndex(x => x.id === id); return i >= 0 ? i : null;
  }
  // thống kê lớp từ getReport.questionStats [{qid,nCorrect,nTaken}] → dạng bộ soạn dùng
  function statsOf(qs) {
    if (!qs || !qs.length) return null;
    return { nTaken: Math.max.apply(null, qs.map(x => x.nTaken || 0)), questions: qs.map(x => ({ qid: x.qid, nCorrect: x.nCorrect || 0, nTaken: x.nTaken })) };
  }
  // #147: tên kỹ năng của đề (data/ten-ky-nang.js) – {qid: [{ma, mach, ten}]}; đề chưa gắn kỹ năng → null (báo cáo như cũ)
  function kyNangCua(testId) {
    const T = root.TEN_KY_NANG, m = T && T.de && testId ? T.de[testId] : null;
    return m && Object.keys(m).length ? m : null;
  }
  /* Dựng 1 bạn: d = {student, class, room, result, classScores, questionStats} (getReport hoặc 1 phần tử getClassReport đã ghép lớp/phòng)
     o = {bank, test, xung, thuTu, text (bản cô – null = dùng gợi ý), dongTrong, logo, kyNang (bỏ trống = theo mã đề; false = không dùng)} → {ketQua, goiY, html} */
  function dung(d, o) {
    const bank = o.bank, room = d.room || {}, res = Object.assign({}, d.result);
    res.room = Object.assign({}, room, res.room || {});
    if (!res.student) res.student = d.student;
    const k = soan({ bank, result: res, test: o.test, stats: statsOf(d.questionStats), grade: (d.class && d.class.grade) || o.grade || 1,
      lopDiem: d.classScores, thuTu: o.thuTu, phut: room.minutes, xung: o.xung || 'cô', kyNang: o.kyNang === undefined ? kyNangCua((o.test && o.test.id) || room.testId) : o.kyNang || null });
    const text = o.text == null ? k.text : o.text;
    const html = lamTrang({ bank, ketQua: k, result: res, tenHienThi: (d.student && d.student.name) || res.student.name, lop: (d.class && d.class.name) || '',
      giaoVien: room.hostName || '', nhanXet: String(text || '').trim(), dongTrong: !!o.dongTrong, logo: o.logo || root.FA_LOGO || '', cotLop: !!(d.questionStats && d.questionStats.length) });
    return { ketQua: k, goiY: k.text, html };
  }
  const escT = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function taiLieu(pages, title, lop) {
    // tên phông "Baloo 2" → "Baloo FA": html2canvas bỏ ngoặc ở tên phông, tên có chữ số thì canvas bỏ qua (ra chữ có chân)
    // phông theo đường dẫn tuyệt đối: html2canvas chép trang vào khung mới (about:blank) – đường dẫn tương đối có thể không nạp được phông
    const goc = typeof document !== 'undefined' ? new URL('.', document.baseURI).href : '';
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>' + escT(title) + '</title><style>' + CSS_BAO_CAO.replace(/url\(fonts\//g, 'url(' + goc + 'fonts/').replace(/"Baloo 2"/g, '"Baloo FA"') + CSS_THEM +
      '</style></head><body class="bc' + (lop ? ' lop' : '') + '">' + pages.join('') + '</body></html>';
  }
  // Nhận xét dài + đề 20 câu: thu cỡ chữ ô nhận xét (không dưới 8,5 pt) tới khi vừa 1 trang (plan mục C).
  // #142: vẫn tràn (bạn sai nhiều câu → "Con cần ôn" dài; đề 20 câu…) → KHÔNG cắt: tự sang trang 2 (đầu trang + thông tin bạn,
  //   rồi Nhận xét + chữ ký). Trang 1 vẫn tràn → đưa thêm hộp "Làm tốt / Cần ôn" sang trang 2. PDF / in / xem trước đều theo (mỗi .a4 một trang).
  // #148 (Minh 19/12 20:05: "mỗi bạn gói gọn một trang"): trước khi sang trang 2, ép gọn dần trong 1 trang –
  //   thu chữ nhận xét → gon1 (bớt khoảng trắng) → gon2 (chữ bảng/hộp nhỏ hơn) → gon3 (nhỏ nhất, vẫn ≥ 8 pt). Vẫn tràn mới sang trang 2 (như #142).
  function vuaTrang(doc) {
    const qua = a4 => { const ft = a4.querySelector('footer'), b = a4.getBoundingClientRect().bottom;
      return a4.scrollHeight > a4.clientHeight + 1 || (ft && ft.getBoundingClientRect().bottom > b + 0.5) || Array.prototype.some.call(a4.children, c => c.getBoundingClientRect().bottom > b + 0.5); };
    Array.prototype.slice.call(doc.querySelectorAll('.a4')).forEach(a4 => {
      const p = a4.querySelector('.nx p');
      const thuChu = (min) => { if (!p) return; let fs = parseFloat(p.style.fontSize) || (a4.classList.contains('nhieu') ? 9 : 10); while (qua(a4) && fs > min) { fs -= 0.25; p.style.fontSize = fs + 'pt'; p.style.lineHeight = '1.4'; } };
      for (const lv of ['', 'gon1', 'gon2', 'gon3']) {
        if (lv) a4.classList.add(lv);
        if (!qua(a4)) break;
        thuChu(lv === 'gon3' ? 8 : 9);
        if (!qua(a4)) break;
      }
      a4.dataset.gon = ['gon3', 'gon2', 'gon1'].find(c => a4.classList.contains(c)) || '0';
    });
    return vuaTrang2(doc);
  }
  function vuaTrang2(doc) {
    let tran = 0;
    const qua = a4 => { const ft = a4.querySelector('footer'), b = a4.getBoundingClientRect().bottom;
      return a4.scrollHeight > a4.clientHeight + 1 || (ft && ft.getBoundingClientRect().bottom > b + 0.5) || Array.prototype.some.call(a4.children, c => c.getBoundingClientRect().bottom > b + 0.5); };
    Array.prototype.slice.call(doc.querySelectorAll('.a4')).forEach(a4 => {
      if (a4.classList.contains('tiep')) return;
      const p = a4.querySelector('.nx p');
      if (p) { let fs = a4.classList.contains('nhieu') ? 9 : 10; while (qua(a4) && fs > 8.5) { fs -= 0.25; p.style.fontSize = fs + 'pt'; p.style.lineHeight = '1.4'; } }
      if (qua(a4)) {
        if (p) { p.style.fontSize = ''; p.style.lineHeight = ''; }
        const p2 = doc.createElement('section'); p2.className = a4.className + ' tiep';
        const hd = a4.querySelector('header'), h1 = a4.querySelector('h1'), tt = a4.querySelector('.tt');
        if (hd) p2.appendChild(hd.cloneNode(true));
        if (h1) { const h = h1.cloneNode(true); h.appendChild(doc.createElement('small')).textContent = '(tiếp – trang 2)'; p2.appendChild(h); }
        if (tt) p2.appendChild(tt.cloneNode(true));
        const nx = a4.querySelector('.nx'), ft = a4.querySelector('footer');
        if (nx) p2.appendChild(nx);
        const dem = doc.createElement('div'); dem.style.flex = '1'; p2.appendChild(dem);
        if (ft) p2.appendChild(ft);
        const sang = doc.createElement('p'); sang.className = 'sang'; sang.textContent = (nx ? 'Nhận xét của giáo viên ở trang 2' : 'Xem tiếp trang 2') + ' →';
        a4.appendChild(sang);
        a4.parentNode.insertBefore(p2, a4.nextSibling);
        const hop = a4.querySelector('.hop');
        if (qua(a4) && hop) p2.insertBefore(hop, nx || dem);
        if (qua(p2)) tran++;
      }
      if (qua(a4)) tran++;
    });
    return tran;   // số trang vẫn tràn (kiểm thử đọc) – mong 0
  }
  // #142: chiều cao cả tài liệu (mọi trang A4 + khoảng cách) – khung xem trước dài theo, không cắt trang 2
  function caoTaiLieu(doc) {
    const ps = doc.querySelectorAll('.a4'); if (!ps.length) return 1123;
    const last = ps[ps.length - 1], st = doc.defaultView.getComputedStyle(last);
    return Math.ceil(last.getBoundingClientRect().bottom + (doc.defaultView.scrollY || 0) + (parseFloat(st.marginBottom) || 0));
  }
  // Tên file: chỉ chữ không dấu, số, gạch nối (luật đặt tên của Minh)
  function khongDau(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-');
  }
  function ngayFile(ms) { const d = new Date((ms || Date.now()) + 7 * 3600e3); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
  // #152 (Brain chốt #150 câu 5): báo cáo ghi tên đề NHƯ MÀN CON – bỏ phần ngoặc cuối "(tuần 1–23 · mức Khó)" của đề L2; mô tả đầy đủ chỉ ở chỗ cô chọn đề.
  //   Chỉ bỏ ngoặc có chữ "tuần" / "mức" – báo cáo L1 "Toán 1 – Đề 1 (dễ)" giữ như mẫu #148 đã duyệt.
  function tenDe(t) { return String(t || '').replace(/\s*\([^()]*(?:tuần|mức)[^()]*\)\s*$/, '').trim(); }
  const deNgan = t => khongDau(tenDe(t).replace(/^Toán lớp (\d+)\s*[–-]\s*/, 'Toán $1 '));
  function tenFile(ten, testTitle, ms) { return 'Bao-cao-' + (khongDau(ten) || 'hoc-sinh') + '-' + (deNgan(testTitle) || 'bai') + '-' + ngayFile(ms) + '.pdf'; }
  function tenFileLop(lop, testTitle, ms) { return 'Bao-cao-ca-lop-' + (khongDau(lop) || 'lop') + '-' + (deNgan(testTitle) || 'bai') + '-' + ngayFile(ms) + '.pdf'; }

  // Thư viện PDF – chỉ tải khi bấm Xuất (vendor/, không CDN)
  let NAP = null;
  function napThuVien() {
    if (root.html2canvas && root.jspdf) return Promise.resolve();
    if (NAP) return NAP;
    const ver = (document.querySelector('script[src*="bao-cao.js"]') || {}).src || '', v = (ver.match(/\?v=[\w]+/) || [''])[0];
    const nap = src => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src + v; s.onload = ok; s.onerror = () => bad(Object.assign(new Error('VENDOR'), { code: 'VENDOR' })); document.head.appendChild(s); });
    NAP = Promise.all([nap('vendor/html2canvas-1.4.1.min.js'), nap('vendor/jspdf-2.5.2.umd.min.js')]).then(null, e => { NAP = null; throw e; });
    return NAP;
  }
  // Khung ẩn (iframe) chứa trang A4 – cách ly CSS báo cáo khỏi màn giáo viên; xem trước, in và xuất đều dùng nó.
  function khung(html, opt) {
    opt = opt || {};
    const f = document.createElement('iframe');
    f.setAttribute('title', opt.title || 'Báo cáo');
    f.setAttribute('aria-hidden', opt.an ? 'true' : 'false');
    f.style.cssText = opt.an ? 'position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;visibility:hidden' : 'border:0;width:794px;height:1123px;display:block';
    const ready = new Promise(ok => { f.onload = () => { const d = f.contentDocument; napPhong(d).then(() => { vuaTrang(d); if (!opt.an) f.style.height = caoTaiLieu(d) + 'px'; ok(d); }); }; });
    f.srcdoc = html; (opt.parent || document.body).appendChild(f);
    return { iframe: f, ready };
  }
  // Nạp hẳn các phông của trang (cả chữ Việt) trước khi vẽ – fonts.ready không đợi phông chưa được dùng tới.
  const PHONG = ['400 10px "Noto Sans"', '600 10px "Noto Sans"', '700 10px "Noto Sans"', '700 10px "Baloo FA"', '800 10px "Baloo FA"'];
  function napPhong(doc) {
    if (!doc || !doc.fonts || !doc.fonts.load) return Promise.resolve();
    return Promise.all(PHONG.map(f => doc.fonts.load(f, 'Kết quả bài kiểm tra ĐẠỨỢ ★ 0123456789').catch(() => null))).then(() => doc.fonts.ready);
  }
  // html2canvas vẽ chữ lên canvas của TRANG MẸ (màn giáo viên) → trang mẹ cũng phải có phông "Baloo FA" (FontFace, cùng tệp woff2).
  let CHA = null;
  function phongCha() {
    if (CHA) return CHA;
    if (typeof FontFace === 'undefined' || !document.fonts) return (CHA = Promise.resolve());
    const goc = new URL('.', document.baseURI).href;
    const VI = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
    const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2122,U+2212,U+2605';
    const ff = [['baloo-2-vietnamese', VI], ['baloo-2-latin', LA]].map(x => new FontFace('Baloo FA', 'url(' + goc + 'fonts/' + x[0] + '-wght-normal.woff2) format("woff2")', { weight: '400 800', unicodeRange: x[1] }));
    ff.forEach(f => document.fonts.add(f));
    CHA = Promise.all(ff.map(f => f.load().catch(() => null))).then(() => napPhong(document));
    return CHA;
  }
  // Trang A4 → canvas (scale 2) → JPEG 0,92 → jsPDF A4, mỗi .a4 một trang. onTrang(i, n) báo tiến độ.
  function xuatPdf(doc, fileName, onTrang) {
    return napThuVien().then(() => Promise.all([napPhong(doc), phongCha()])).then(() => {
      const pages = Array.prototype.slice.call(doc.querySelectorAll('.a4'));
      const pdf = new root.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      let p = Promise.resolve();
      pages.forEach((pg, i) => {
        p = p.then(() => { if (onTrang) onTrang(i + 1, pages.length); return root.html2canvas(pg, { scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true, windowWidth: 794, onclone: d => napPhong(d) }); })
          .then(c => { if (i) pdf.addPage('a4', 'portrait'); pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297, undefined, 'FAST'); });
      });
      return p.then(() => {
        pdf.setProperties({ title: fileName.replace(/\.pdf$/, ''), creator: 'Trạm Kiểm Tra Không Gian' });
        const blob = pdf.output('blob');
        if (!(root.APP_CONFIG && root.APP_CONFIG.pdfKhongTai)) pdf.save(fileName);   // pdfKhongTai: bộ kiểm lấy blob, không mở hộp tải
        return { fileName, blob, nPages: pages.length, bytes: blob.size };
      });
    });
  }
  const api = { napPhong, soan, nhanCau, partKey, lamTrang, CSS_BAO_CAO, thoiGian, dung, taiLieu, khung, vuaTrang, tenFile, tenFileLop, khongDau, thuTuOf, xuatPdf, napThuVien, caoTaiLieu };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BaoCao = api;
})(typeof window !== 'undefined' ? window : this);
