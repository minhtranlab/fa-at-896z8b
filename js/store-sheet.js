/* App Test – store-sheet.js (💻 #3, bản 2 #5, bản 3 #14, bản 3.1 #18 – app/API-CONTRACT.md bản 3.1)
   Bản "chỗ lưu" gọi Google Apps Script web app (app/apps-script/Code.gs); dữ liệu nằm trong Google Sheet.
   Cùng các hàm với store-mock.js / app/API-CONTRACT.md. Chọn bằng APP_CONFIG.store = "sheet" + APP_CONFIG.sheetUrl.

   Gửi: POST, thân JSON dạng chữ, Content-Type text/plain (khỏi CORS preflight). Máy chủ trả {ok, data} hoặc {ok:false, error:{code,message}}.
   Lỗi: login trả {ok:false, error:"MÃ", message}; hàm khác reject Error có .code (mã như store-mock + NETWORK, TIMEOUT, BUSY, NO_SHEET_URL, SERVER).
   Thử lại: lỗi mạng / máy chủ bận → thử lại, chờ tăng dần (0,6 s → 1,2 s → 2,4 s …, có ngẫu nhiên).
   Hàng đợi: saveAnswer ghi câu trả lời vào localStorage TRƯỚC rồi mới gửi. Mất mạng → reject Error code "NETWORK"/"TIMEOUT"
     (giống store-mock, để màn hiện huy hiệu mất mạng) với e.queued = true: câu vẫn nằm an toàn trong hàng đợi của store và
     tự gửi lại khi có mạng (sự kiện online, 8 giây/lần, mỗi lần poll). Màn gọi lại saveAnswer cùng câu cũng không sao. Mỗi câu chỉ giữ bản mới nhất;
     mỗi bản có clientAt (giờ máy, luôn tăng) để máy chủ lấy đúng bản mới nhất dù đến muộn. Tải lại trang vẫn còn hàng đợi.
     Đăng nhập lại (token mới, cùng username + phòng) → hàng đợi cũ chuyển sang token mới.
   Lỗi hẳn từ máy chủ (SUBMITTED, ROOM_ENDED, BAD_QUESTION…) → câu bỏ khỏi hàng đợi và saveAnswer reject đúng mã đó.
   Bản 2: endAll(token, code, {force}); mọi trả lời có `now` (giờ máy chủ) → Store.serverNow() = giờ máy chủ ước tính (để vẽ đồng hồ).
   Bản 3: listRoster(linkKey) + joinByName(linkKey, studentId) (tự gửi deviceId), KICKED (máy khác vừa vào tên này → bỏ hàng đợi
     của token đó, saveAnswer/finish/poll reject KICKED), saveAnswer(…, {current, timeMs}), poll(…, {current, fullscreen}), reportEvent,
     listMyClasses, listTeachers, listRooms, rejoin, reviewStats, studentResult; lỗi có e.detail (vd ROOM_OPEN).
   Thêm (không phá hợp đồng): Store.pending() → số câu chưa gửi; sự kiện window "apptest-queue" {detail:{pending}};
     Store.flush(); Store.serverNow(); Store.clockOffset(); Store.deviceId(); Store.linkFor(linkKey).
   Bản 3.1 (D41): mỗi câu tự kèm doneAt = giờ máy chủ lúc bấm Xong (Kết thúc = hết buổi: câu bấm trước giờ kết thúc vẫn tính dù tới muộn;
     bấm sau → máy chủ trả ROOM_CLOSED → câu bỏ khỏi hàng đợi, saveAnswer reject ROOM_CLOSED). startRoom(token, code, {minutes});
     resolveKick; createAssignment / listAssignments / closeAssignment; startMine (bài về nhà); Store.homeLinkFor(key) → student.html?h=key.
   Bản 3.2 (#22, D41e – kiểu MSB saveTry): hàng đợi của 1 token gửi trong 1 lượt saveAnswers (máy chủ 3.1 chưa có → tự gửi từng câu);
     gửi lại theo lịch SAVE_WAIT 1,5 s → 4 s → 8 s → 15 s → rồi 30 s/lần chừng nào trang còn mở (có mạng lại / poll thành công → gửi ngay);
     clientAt của từng bản = số thứ tự để máy chủ bỏ bản gửi trùng; lỗi của app (BAD_TOKEN, KICKED, ROOM_CLOSED, SUBMITTED…) → dừng.
     Store.warmUp(opt?) – làm nóng máy chủ (tự gọi 1 lần khi trang mở; gọi thêm {linkKey}/{code} khi biết phòng).
   Bản 3.3 (#26, D44c – Hồ sơ một bạn): listStudentAttempts(token, studentId, {all}?), studentProfile(token, studentId, {classId}?);
     importSkills (admin, dùng trong tools/nap-de.js qua Store._call). Chỉ đọc → thử lại an toàn.
   Bản 4 (#27, D45 – đăng nhập chung + mã phòng 6 số): login({username, password}) không role → máy chủ trả home "staff"|"student";
     thành công → NHỚ trên máy (localStorage "apptest.login.v4", chung mọi trang cùng địa chỉ: trang đăng nhập, student.html, teacher.html).
     Store.savedLogin() · Store.forgetLogin() · Store.logout(token?) · me · myHome · joinByCode(token, code) · joinHomework(token, key)
     (tự gửi deviceId; token phòng trả về dùng cho getSession/saveAnswer/poll/finish/startMine như bản 3 – hàng đợi giữ theo bạn + phòng).
   Bản 4.2 (#38, D50): roomProgress (tiến độ nhẹ, {v} → {same:true}) · answerKey / answerKeyUrl (PDF đáp án chỉ cho cô/thầy/admin) · praise.nCorrect.
   Bản 4.3 (#49, D55): manageOverview · manageClass (mật khẩu học sinh) · saveStudent · saveTeacher · saveClass – admin + thầy phụ trách.
   Bản 4.9 (#81): cancelRoom (huỷ phòng chưa Start – xoá sạch; token phòng cũ → ROOM_CANCELLED) · reviewAnswers (đáp án các bạn cho 1 câu).
   Bản 4.10 (#87): getReport / saveReport / markExported / getClassReport (báo cáo từng bạn, nhận xét lưu ở tab `reports`).
   Bản 4.11 (#89): saveStudents (nhiều học sinh MỘT lượt, ≤ 30 bạn; máy chủ cũ → UNKNOWN_FN, màn tự lưu từng bạn).
   Bản 4.16 (#166): moLaiBai (cô mở lại bài cho một bạn) · finish gửi kèm at.
   Bản 4.16 (#169 4b): quetDrive (đề thả vào Google Drive – admin).
   Bản 4.16 (#160): congCu (tải Công cụ dạy học theo khúc) · demCongCu (đệm trên máy, tự xoá khi quên phiên).
   Bản 4.5 (#60, D64): deleteStudent – admin + thầy phụ trách xoá hẳn 1 học sinh ({check:true} = chỉ xem số bài + có đang trong phòng).
   Bản 4.1 (#32B + #33B, D46b + D47): trường mới tự có trong trả lời (avatar, classmates, nJoined, openRoom.autoCloseAt…) – store không cần đổi;
     thêm setAvatar(token, studentId, avatar) (admin / thầy phụ trách) + Store.AVATARS (16 id icon). */
(function (root) {
  "use strict";

  function createSheetStore(opt) {
    opt = opt || {};
    var LS = opt.storage || (root.localStorage);
    var doFetch = opt.fetch || function (u, o) { return root.fetch(u, o); };
    var QKEY = "apptest.sheet.queue.v1";
    var lastClientAt = 0;
    var flushing = {};
    var listeners = [];
    var rejected = {};
    var finishRes = {};     // token → trả lời của finish (có praise, bản 3)      // "token|qid|clientAt" → Error: câu máy chủ từ chối hẳn (để saveAnswer báo đúng mã)
    var SAVE_WAIT = opt.saveWait || [1500, 4000, 8000, 15000, 30000];   // 3.2: lịch gửi lại (ms), lần cuối lặp mãi
    var waitIdx = 0, retryTimer = null;
    var batchOk = null;     // 3.2: máy chủ có saveAnswers? null = chưa biết, false = bản 3.1 (gửi từng câu)
    var stopped = {};       // token → mã lỗi app (BAD_TOKEN…): ngừng gửi lại token này (đăng nhập lại sẽ chuyển hàng đợi sang token mới)
    var warmed = {};        // 3.2: warmUp đã gửi (theo khoá)
    var clockOffset = 0, clockRtt = Infinity;   // giờ máy chủ − giờ máy này (lấy từ lượt gọi nhanh nhất gần đây)

    function url() { return opt.url || (root.APP_CONFIG && root.APP_CONFIG.sheetUrl) || ""; }
    function now() { return Date.now(); }
    /* Dấu thứ tự của câu trả lời: theo GIỜ MÁY CHỦ (#169, đổi iPad có đồng hồ lệch vẫn đúng thứ tự), luôn tăng, kể cả sau khi tải lại trang. */
    var ATKEY = "apptest.sheet.lastAt";
    function clientAt() {
      var t = now() + clockOffset;
      if (!lastClientAt) { var cu = 0; try { cu = Number(LS.getItem(ATKEY)) || 0; } catch (e) {} if (cu < t + 120000) lastClientAt = cu; }
      lastClientAt = t > lastClientAt ? t : lastClientAt + 1;
      try { LS.setItem(ATKEY, String(lastClientAt)); } catch (e) {}
      return lastClientAt;
    }
    function err(code, message) { var e = new Error(message || code); e.code = code; return e; }
    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    /* ---------- gọi máy chủ ---------- */
    var RETRYABLE = { NETWORK: 1, TIMEOUT: 1, BUSY: 1, SERVER_HTML: 1, HTTP: 1 };
    function once(fn, args, timeoutMs) {
      var u = url();
      if (!u) return Promise.reject(err("NO_SHEET_URL", "Chưa dán link Apps Script (APP_CONFIG.sheetUrl)."));
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = null;
      var p = doFetch(u, {
        method: "POST", redirect: "follow", cache: "no-store",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ fn: fn, args: args }),
        signal: ctrl ? ctrl.signal : undefined
      });
      var sent = now();
      p = p.then(function (res) {
        if (!res.ok) throw err(res.status === 429 ? "BUSY" : "HTTP", "Máy chủ trả lỗi " + res.status + ".");
        return res.text();
      }).then(function (txt) {
        var o;
        try { o = JSON.parse(txt); } catch (e) { throw err("SERVER_HTML", "Máy chủ trả trang lạ (có thể Google đang quá tải)."); }
        if (o && o.data && typeof o.data.now === "number") noteClock(o.data.now, sent, now());
        if (!o || o.ok !== true) {
          var e2 = (o && o.error) || {};
          var e3 = err(e2.code || "SERVER", e2.message || "Máy chủ báo lỗi.");
          if (e2.detail) e3.detail = e2.detail;
          throw e3;
        }
        return o.data;
      }, function (e) {
        if (e && e.code) throw e;
        if (e && e.name === "AbortError") throw err("TIMEOUT", "Mạng chậm quá, đang thử lại…");
        throw err("NETWORK", "Không kết nối được máy chủ.");
      });
      var t = new Promise(function (_, rej) { timer = setTimeout(function () { if (ctrl) ctrl.abort(); rej(err("TIMEOUT", "Mạng chậm quá, đang thử lại…")); }, timeoutMs || 20000); });
      return Promise.race([p, t]).then(function (v) { clearTimeout(timer); return v; }, function (e) { clearTimeout(timer); throw e; });
    }
    /* Lệch giờ: lấy theo lượt gọi có thời gian khứ hồi ngắn nhất (chính xác nhất); cũ dần thì nhận lượt mới. */
    function noteClock(serverNow, t0, t1) {
      var rtt = t1 - t0;
      clockRtt = Math.min(clockRtt * 1.05 + 50, 1e9);
      if (rtt <= clockRtt) { clockRtt = rtt; clockOffset = Math.round(serverNow - (t0 + t1) / 2); }
    }
    /* tries: số lần thử. onlyBusy: chỉ thử lại khi chắc máy chủ CHƯA làm (BUSY) – cho hàm không lặp lại được (openRoom, extend). */
    function call(fn, args, o) {
      o = o || {};
      var tries = o.tries || 4, n = 0;
      function attempt() {
        n++;
        return once(fn, args, o.timeout).catch(function (e) {
          var again = o.onlyBusy ? e.code === "BUSY" : !!RETRYABLE[e.code];
          if (!again || n >= tries) throw e;
          return sleep(Math.min(8000, 600 * Math.pow(2, n - 1)) * (0.7 + Math.random() * 0.6)).then(attempt);
        });
      }
      return attempt();
    }

    /* ---------- hàng đợi câu trả lời (localStorage) ---------- */
    // { token: { user, room, items: { qid: {value, clientAt, current} }, finish: bool } }
    function qRead() { try { return JSON.parse(LS.getItem(QKEY) || "{}") || {}; } catch (e) { return {}; } }
    function qWrite(q) { try { LS.setItem(QKEY, JSON.stringify(q)); } catch (e) {} notify(); }
    function pendingCount(q) {
      q = q || qRead(); var n = 0;
      Object.keys(q).forEach(function (t) { n += Object.keys(q[t].items || {}).length + (q[t].finish ? 1 : 0); });
      return n;
    }
    function activePending() {
      var q = qRead(), n = 0;
      Object.keys(q).forEach(function (t) { if (!stopped[t]) n += Object.keys(q[t].items || {}).length + (q[t].finish ? 1 : 0); });
      return n;
    }
    /* 3.2: hẹn gửi lại theo lịch SAVE_WAIT (mỗi lần hỏng chờ lâu hơn, tối đa 30 s, không bao giờ bỏ) */
    function scheduleRetry() {
      if (retryTimer || !activePending()) return;
      var ms = SAVE_WAIT[Math.min(waitIdx, SAVE_WAIT.length - 1)]; waitIdx++;
      retryTimer = setTimeout(function () { retryTimer = null; flushAll(); }, ms);
      if (retryTimer && retryTimer.unref) retryTimer.unref();
    }
    function sentOk() { if (!activePending()) { waitIdx = 0; if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; } } }
    function notify() {
      var n = pendingCount();
      listeners.forEach(function (f) { try { f(n); } catch (e) {} });
      try { if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new root.CustomEvent("apptest-queue", { detail: { pending: n } })); } catch (e) {}
    }
    function enqueue(token, qid, item) {
      var q = qRead();
      var b = q[token] || (q[token] = { items: {} });
      var o = ownerOf(token); if (o) { b.user = o.user; b.room = o.room; }
      b.items = b.items || {};
      b.items[qid] = item;
      qWrite(q);
    }
    function dequeue(token, qid, at) {
      var q = qRead();
      if (q[token] && q[token].items && q[token].items[qid] && q[token].items[qid].clientAt === at) {
        delete q[token].items[qid];
        if (!Object.keys(q[token].items).length && !q[token].finish) delete q[token];
        qWrite(q);
      }
    }
    /* #169: câu máy chủ KHÔNG nhận vì phòng đã đóng / đã nộp / máy khác vào thay. Giữ riêng trên máy theo bạn + phòng (8 ngày), không gửi.
       Chỉ khi cô mở lại bài (getSession có progress.moLai) mới xét gửi bù, với đúng giờ bấm Xong cũ – xem noiMoLai. */
    var BKEY = "apptest.sheet.cho-mo.v1", GIU = { ROOM_ENDED: 1, SUBMITTED: 1, KICKED: 1 }, vuaLuu = {};
    function bRead() { try { return JSON.parse(LS.getItem(BKEY) || "{}") || {}; } catch (e) { return {}; } }
    function bWrite(o) { try { if (Object.keys(o).length) LS.setItem(BKEY, JSON.stringify(o)); else LS.removeItem(BKEY); } catch (e) {} }
    function giuCau(token, items, e) {
      var o = ownerOf(token), ks = Object.keys(items || {}); if (!o || !e || !GIU[e.code] || !ks.length) return;
      var kho = bRead(), k = o.user + "|" + o.room, b = kho[k] || (kho[k] = { items: {} });
      Object.keys(kho).forEach(function (x) { if (x !== k && !(now() - kho[x].luc < 8 * 864e5)) delete kho[x]; });
      ks.forEach(function (q) { if (!b.items[q] || b.items[q].clientAt < items[q].clientAt) b.items[q] = items[q]; });
      b.luc = now(); bWrite(kho);
    }
    function daLuu(token, qid, it) { (vuaLuu[token] || (vuaLuu[token] = {}))[qid] = { value: it.value, clientAt: it.clientAt }; }
    function mot(qid, it) { var o = {}; o[qid] = it; return o; }
    /* Cô đã mở lại: bài con thấy phải đúng bằng bài máy chủ có hoặc sắp có. Câu trên máy (hàng đợi + câu bị trả về) chỉ gửi khi MỚI HƠN bản
       trên máy chủ và KHÔNG bấm Xong trong quãng bài đang khoá. Máy chủ tự xét lại y như vậy. */
    function noiMoLai(token, prog) {
      var m = prog.moLai, q = qRead(), b = q[token], items = (b && b.items) || {}, o = ownerOf(token), kho = bRead(), k = o ? o.user + "|" + o.room : "", cu = kho[k];
      if (cu) {
        Object.keys(cu.items || {}).forEach(function (x) { if (!items[x] || items[x].clientAt < cu.items[x].clientAt) { items[x] = cu.items[x]; items[x].current = null; } });
        delete kho[k]; bWrite(kho);
      }
      Object.keys(items).forEach(function (x) {
        var it = items[x], khoa = m.khoa.some(function (r) { return it.doneAt > r[0] && it.doneAt < r[1]; });
        if (khoa || it.clientAt <= (m.luc[x] || 0)) delete items[x];
      });
      if (Object.keys(items).length) {
        if (!b) b = q[token] = {};
        b.items = items; if (o) { b.user = o.user; b.room = o.room; }
      } else if (b) { b.items = {}; if (!b.finish) delete q[token]; }
      qWrite(q);
      Object.keys(vuaLuu[token] || {}).forEach(function (x) { var v = vuaLuu[token][x]; if (v.clientAt > (m.luc[x] || 0)) prog.answers[x] = v.value; });   // vừa gửi xong trong lúc chờ getSession
      if (Object.keys(items).length) flushToken(token).then(function () { return flushToken(token); }).catch(function () {});
    }
    /* Gửi hết hàng đợi của 1 token, lần lượt từng câu (mỗi token chỉ 1 lượt gửi một lúc). */
    function flushToken(token) {
      if (flushing[token]) return flushing[token];
      var p = (function loop() {
        var b = qRead()[token];
        if (!b) return Promise.resolve();
        var ids = Object.keys(b.items || {});
        if (!ids.length) {
          if (!b.finish) return Promise.resolve();
          return call("finish", [token, b.finishInfo || {}], { tries: 1 }).then(function (res) {
            finishRes[token] = res;
            var q = qRead(); if (q[token]) { q[token].finish = false; if (!Object.keys(q[token].items || {}).length) delete q[token]; qWrite(q); }
          }, function (e) { if (!RETRYABLE[e.code] && e.code !== "BAD_TOKEN") { var q = qRead(); delete q[token]; qWrite(q); } throw e; });
        }
        ids.sort(function (a, c) { return b.items[a].clientAt - b.items[c].clientAt; });
        if (batchOk !== false) return sendBatch(token, b, ids.slice(0, 40)).then(loop);
        var qid = ids[0], it = b.items[qid];
        var meta = { clientAt: it.clientAt, current: it.current };
        if (typeof it.timeMs === "number") meta.timeMs = it.timeMs;
        if (typeof it.doneAt === "number") meta.doneAt = it.doneAt;   // 3.1: giờ bấm Xong (giờ máy chủ)
        return call("saveAnswer", [token, qid, it.value, meta], { tries: 1 })
          .then(function () { daLuu(token, qid, it); dequeue(token, qid, it.clientAt); return loop(); }, function (e) {
            if (RETRYABLE[e.code]) throw e;                // mạng: giữ lại, lần sau gửi tiếp
            if (e.code === "BAD_TOKEN") throw e;           // giữ lại: đăng nhập lại sẽ chuyển sang token mới
            if (e.code === "KICKED") {                     // máy khác vừa vào tên này: token này hết dùng → bỏ cả hàng đợi của nó
              var qk = qRead(), bk = qk[token] || { items: {} };
              Object.keys(bk.items || {}).forEach(function (k) { rejected[token + "|" + k + "|" + bk.items[k].clientAt] = e; });
              giuCau(token, bk.items, e);
              delete qk[token]; qWrite(qk);
              throw e;
            }
            giuCau(token, mot(qid, it), e);
            rejected[token + "|" + qid + "|" + it.clientAt] = e;
            dequeue(token, qid, it.clientAt);              // lỗi hẳn (đã nộp, phòng đóng quá 3 phút, câu không có…): bỏ, gửi câu khác
            return loop();
          });
      })();
      flushing[token] = p.then(function () { delete flushing[token]; sentOk(); }, function (e) {
        delete flushing[token];
        if (RETRYABLE[e.code]) scheduleRetry();                    // mạng / máy chủ bận: hẹn gửi lại
        else if (e.code === "BAD_TOKEN") stopped[token] = e.code;  // lỗi app: dừng (không gửi lại mãi)
        throw e;
      });
      return flushing[token];
    }
    /* 3.2: gửi nhiều câu trong 1 lượt saveAnswers. Máy chủ trả kết quả TỪNG câu (ok / dup / lỗi). Máy chủ 3.1 (UNKNOWN_FN) → gửi từng câu. */
    function sendBatch(token, b, ids) {
      var list = ids.map(function (qid) {
        var it = b.items[qid], x = { qid: qid, value: it.value, clientAt: it.clientAt, current: it.current };
        if (typeof it.timeMs === "number") x.timeMs = it.timeMs;
        if (typeof it.doneAt === "number") x.doneAt = it.doneAt;
        return x;
      });
      return call("saveAnswers", [token, list], { tries: 1 }).then(function (res) {
        batchOk = true;
        var by = {}; ((res && res.results) || []).forEach(function (r) { by[r.qid] = r; });
        list.forEach(function (x) {
          var r = by[x.qid];
          if (!r) return;                                          // máy chủ cắt bớt → lần sau gửi tiếp
          if (!r.ok) { rejected[token + "|" + x.qid + "|" + x.clientAt] = Object.assign(err(r.error.code, r.error.message), { detail: r.error.detail }); giuCau(token, mot(x.qid, b.items[x.qid]), r.error); }
          else daLuu(token, x.qid, x);
          dequeue(token, x.qid, x.clientAt);
        });
      }, function (e) {
        if (e.code === "UNKNOWN_FN") { batchOk = false; return; }   // máy chủ 3.1: vòng sau gửi từng câu
        if (RETRYABLE[e.code] || e.code === "BAD_TOKEN") throw e;  // giữ lại
        if (e.code === "KICKED") {
          var qk = qRead(), bk = qk[token] || { items: {} };
          Object.keys(bk.items || {}).forEach(function (k) { rejected[token + "|" + k + "|" + bk.items[k].clientAt] = e; });
          giuCau(token, bk.items, e);
          delete qk[token]; qWrite(qk);
          throw e;
        }
        giuCau(token, b.items, e);
        list.forEach(function (x) { rejected[token + "|" + x.qid + "|" + x.clientAt] = e; dequeue(token, x.qid, x.clientAt); });   // lỗi cả lượt (NOT_STARTED, ROOM_ENDED…): bỏ
      });
    }
    function flushAll() {
      var q = qRead();
      return Promise.all(Object.keys(q).filter(function (t) { return !stopped[t]; }).map(function (t) { return flushToken(t).catch(function () {}); }))
        .then(function () { return pendingCount(); });
    }
    function rememberOwner(token, user, room) {
      var q = qRead();
      // chuyển hàng đợi của lần đăng nhập trước (cùng con, cùng phòng) sang token mới
      delete stopped[token];
      Object.keys(q).forEach(function (t) {
        if (t !== token && q[t].user === user && q[t].room === room) {
          delete stopped[t];
          var b = q[token] || (q[token] = { items: {} });
          Object.keys(q[t].items || {}).forEach(function (k) { if (!b.items[k] || b.items[k].clientAt < q[t].items[k].clientAt) b.items[k] = q[t].items[k]; });
          b.finish = b.finish || q[t].finish; b.finishInfo = b.finishInfo || q[t].finishInfo;
          delete q[t];
        }
      });
      if (q[token]) { q[token].user = user; q[token].room = room; }
      qWrite(q);
      OWNERS[token] = { user: user, room: room };
      try { LS.setItem("apptest.sheet.owner." + token, JSON.stringify(OWNERS[token])); } catch (e) {}
    }
    var OWNERS = {};
    function ownerOf(token) {
      if (OWNERS[token]) return OWNERS[token];
      try { return (OWNERS[token] = JSON.parse(LS.getItem("apptest.sheet.owner." + token) || "null")); } catch (e) { return null; }
    }

    if (root.addEventListener) root.addEventListener("online", function () { waitIdx = 0; flushAll(); });
    // lưới an toàn (câu của tab khác cùng máy, lịch bị trình duyệt hoãn): 30 s/lần khi còn câu chưa gửi
    var timer = setInterval(function () { if (activePending() > 0) flushAll(); }, opt.flushEveryMs || 30000);
    if (timer && timer.unref) timer.unref();

    /* ---------- máy này (deviceId) + link của buổi ---------- */
    var DKEY = "apptest.device.v1";
    function deviceId() {
      var d = null;
      try { d = LS.getItem(DKEY); } catch (e) {}
      if (!d) {
        d = "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        try { LS.setItem(DKEY, d); } catch (e) {}
      }
      return d;
    }
    function linkFor(linkKey, param) {
      var base = (root.APP_CONFIG && root.APP_CONFIG.studentUrl) || "";
      if (!base) { try { base = new URL("student.html", root.location.href).href; } catch (e) { base = "student.html"; } }
      return base + (base.indexOf("?") >= 0 ? "&" : "?") + (param || "p") + "=" + encodeURIComponent(String(linkKey || ""));
    }

    /* ---------- bản 4: phiên đăng nhập nhớ trên máy (chung mọi trang cùng địa chỉ) ---------- */
    var LKEY = "apptest.login.v4";
    function saveLogin(r) {
      var o = { token: r.token, user: r.user, home: r.home || (r.user && r.user.role === "student" ? "student" : "staff"), expiresAt: r.expiresAt || null, savedAt: now() };
      try { LS.setItem(LKEY, JSON.stringify(o)); } catch (e) {}
      return o;
    }
    function savedLogin() {
      var o = null;
      try { o = JSON.parse(LS.getItem(LKEY) || "null"); } catch (e) { o = null; }
      if (!o || !o.token) return null;
      if (o.expiresAt && now() + clockOffset >= o.expiresAt) { forgetLogin(); return null; }
      return o;
    }
    function forgetLogin() { try { LS.removeItem(LKEY); } catch (e) {} demXoa(); }

    /* ---------- bản 4.16 (#160): đệm Công cụ dạy học trên máy cô (IndexedDB "testhub-cong-cu") – chỉ bản NÉN + phiên bản, dùng lại khi máy chủ xác nhận.
       Quên phiên (đăng xuất, hết hạn, BAD_TOKEN) → xoá. Cờ DEM ở localStorage: trang chuyển đi trước khi xoá xong thì trang sau (đăng nhập) xoá nốt. ---------- */
    var DEM = "apptest.congcu.dem";
    function demDb() {
      return new Promise(function (ok, no) {
        var IDB = root.indexedDB; if (!IDB) return no(err("NO_IDB"));
        var r = IDB.open("testhub-cong-cu", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("ban"); };
        r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; r.onblocked = function () { no(err("NO_IDB")); };
      });
    }
    function demLam(mode, viec) {
      return demDb().then(function (db) {
        return new Promise(function (ok, no) {
          var t = db.transaction("ban", mode), q = viec(t.objectStore("ban"));
          t.oncomplete = function () { db.close(); ok(q && q.result); };
          t.onerror = t.onabort = function () { db.close(); no(t.error || err("NO_IDB")); };
        });
      });
    }
    function demCo() { try { return LS.getItem(DEM) === "1"; } catch (e) { return false; } }
    function demXoa() {
      if (!demCo()) return Promise.resolve();
      return demLam("readwrite", function (s) { return s.clear(); }).then(function () { if (!savedRaw()) LS.removeItem(DEM); }).catch(function () {});
    }
    function savedRaw() { try { return LS.getItem(LKEY); } catch (e) { return null; } }
    var dem = {
      doc: function () { return demCo() ? demLam("readonly", function (s) { return s.get("nay"); }).catch(function () { return null; }) : Promise.resolve(null); },
      ghi: function (o) { try { LS.setItem(DEM, "1"); } catch (e) { return Promise.resolve(); } return demLam("readwrite", function (s) { return s.put(o, "nay"); }).catch(function () {}).then(function () { if (!savedRaw()) return demXoa(); }); },
      xoa: demXoa
    };
    if (demCo() && !savedLogin()) demXoa();

    /* ---------- các hàm theo hợp đồng ---------- */
    var staff = function (fn) { return function () { return call(fn, Array.prototype.slice.call(arguments), { tries: 3 }); }; };

    var Store = {
      kind: "sheet",
      AVATARS: ["av01", "av02", "av03", "av04", "av05", "av06", "av07", "av08", "av09", "av10", "av11", "av12", "av13", "av14", "av15", "av16"],   // 4.1 (D47): id icon – 🎨 vẽ hình cho từng id

      login: function (p) {
        p = p || {};
        var v4 = !p.role || p.role === "any";
        var args = p;
        if (v4 && !p.deviceId) { args = Object.assign({}, p); args.deviceId = deviceId(); }
        return call("login", [args], { tries: 3 }).then(function (r) {
          if (r && r.ok && p.role === "student") rememberOwner(r.token, String(p.username || "").trim().toLowerCase(), String(p.roomCode || "").trim().toUpperCase());
          if (r && r.ok && v4) saveLogin(r);   // bản 4: máy nhớ đăng nhập (D45)
          return r;
        }, function (e) { return { ok: false, error: e.code || "NETWORK", message: e.message }; });
      },

      /* bản 4 (D45): phiên tài khoản, trang của con, mã phòng 6 số, bài về nhà theo tài khoản */
      me: function (token) {
        return call("me", [token || (savedLogin() || {}).token || ""], { tries: 2, timeout: 15000 }).then(function (r) {
          var o = savedLogin();
          if (o && r && r.user && o.token === (token || o.token)) { o.user = r.user; o.home = r.home; o.expiresAt = r.expiresAt; try { LS.setItem(LKEY, JSON.stringify(o)); } catch (e) {} }
          return r;
        }, function (e) { if (e.code === "BAD_TOKEN") { var o = savedLogin(); if (o && (!token || o.token === token)) forgetLogin(); } throw e; });
      },
      logout: function (token) {
        var t = token || (savedLogin() || {}).token || "";
        var o = savedLogin(); if (o && (!token || o.token === token)) forgetLogin();
        if (!t) return Promise.resolve({ ok: true });
        return call("logout", [t], { tries: 2, timeout: 15000 }).catch(function () { return { ok: true, offline: true }; });
      },
      savedLogin: savedLogin,
      forgetLogin: forgetLogin,
      myHome: function (token) {
        return call("myHome", [token], { tries: 3, timeout: 20000 }).catch(function (e) {
          if (e.code === "BAD_TOKEN") { var o = savedLogin(); if (o && o.token === token) forgetLogin(); }
          throw e;
        });
      },
      joinByCode: function (token, code, meta) {
        var m = Object.assign({}, meta || {}); if (!m.deviceId) m.deviceId = deviceId();
        var c = String(code == null ? "" : code).replace(/[\s.\-]/g, "");
        // gọi lại khi mạng lỗi không sao: cùng deviceId → máy chủ coi là "vào lại", không đẩy chính mình
        return call("joinByCode", [token, c, m], { tries: 4 }).then(function (r) {
          if (r && r.ok && r.room) rememberOwner(r.token, "id:" + r.user.id, String(r.room.code));
          return r;
        });
      },
      joinHomework: function (token, key, meta) {
        var m = Object.assign({}, meta || {}); if (!m.deviceId) m.deviceId = deviceId();
        return call("joinHomework", [token, key, m], { tries: 4 }).then(function (r) {
          if (r && r.ok && r.room) rememberOwner(r.token, "id:" + r.user.id, String(r.room.code));
          return r;
        });
      },

      /* bản 3: con vào bằng link của buổi + chọn tên */
      listRoster: function (linkKey) { return call("listRoster", [linkKey], { tries: 4 }); },
      joinByName: function (linkKey, studentId, meta) {
        var m = Object.assign({}, meta || {}); if (!m.deviceId) m.deviceId = deviceId();
        // gọi lại khi mạng lỗi không sao: cùng deviceId → máy chủ coi là "vào lại", không đẩy chính mình
        return call("joinByName", [linkKey, studentId, m], { tries: 4 }).then(function (r) {
          if (r && r.ok && r.room) rememberOwner(r.token, "id:" + r.user.id, String(r.room.code));
          return r;
        });
      },
      reportEvent: function (token, type, detail) { return call("reportEvent", [token, type, detail == null ? "" : detail], { tries: 2, timeout: 12000 }); },

      getSession: function (token) {
        flushToken(token).catch(function () {});
        return call("getSession", [token], { tries: 4 }).then(function (s) {
          if (s && s.progress && s.progress.moLai && s.progress.moLai.khoa && s.progress.moLai.luc) noiMoLai(token, s.progress);   // #169
          // câu chưa gửi được (đang nằm trong hàng đợi) mới hơn bản trên máy chủ → hiện bản trên máy
          var b = qRead()[token];
          if (b && b.items && s && s.progress) Object.keys(b.items).forEach(function (k) { s.progress.answers[k] = b.items[k].value; });
          if (b && b.finish && s && s.progress && s.progress.moLai && !(((b.finishInfo || {}).at || 0) > s.progress.moLai.at)) {   // #166: cô đã mở lại sau lần bấm nộp đó
            var q2 = qRead(); if (q2[token]) { q2[token].finish = false; if (!Object.keys(q2[token].items || {}).length) delete q2[token]; qWrite(q2); }
            b.finish = false;
          }
          if (b && b.finish && s && s.progress) { s.progress.submitted = true; s.progress.finished = true; }   // đã bấm Nộp, chưa gửi được
          return s;
        });
      },

      saveAnswer: function (token, qid, value, info) {
        var item = { value: value === undefined ? null : value, clientAt: clientAt(), current: info && typeof info.current === "number" ? info.current : null,
          doneAt: info && typeof info.doneAt === "number" ? info.doneAt : now() + clockOffset };   // 3.1: giờ máy chủ lúc bấm Xong
        if (info && typeof info.timeMs === "number" && isFinite(info.timeMs)) item.timeMs = Math.max(0, Math.round(info.timeMs));
        enqueue(token, String(qid), item);
        var still = function () { var b = qRead()[token]; return b && b.items && b.items[qid] && b.items[qid].clientAt === item.clientAt; };
        var rk = token + "|" + qid + "|" + item.clientAt;
        return flushToken(token).then(function () { if (still()) return flushToken(token); }).then(function () {
          if (rejected[rk]) { var e0 = rejected[rk]; delete rejected[rk]; throw e0; }
          if (still()) throw Object.assign(err("NETWORK", "Chưa gửi được, đã lưu trên máy, sẽ tự gửi lại."), { queued: true });
          return { ok: true };
        }, function (e) {
          if (RETRYABLE[e.code]) e.queued = true;   // đã nằm an toàn trong hàng đợi, sẽ tự gửi lại
          throw e;
        });
      },

      finish: function (token, info) {
        var q = qRead(); var b = q[token] || (q[token] = { items: {} }); b.finish = true;
        b.finishInfo = { reason: info && info.reason === "time" ? "time" : "self", at: now() + clockOffset };   // at (#166): lệnh nộp kẹt trong máy từ trước lúc cô mở lại bài → máy chủ bỏ qua
        var o = ownerOf(token); if (o) { b.user = o.user; b.room = o.room; }
        qWrite(q);
        return flushToken(token).then(function () {
          if (qRead()[token]) throw Object.assign(err("NETWORK", "Chưa gửi được, sẽ tự gửi lại."), { queued: true });
          return Object.assign({ ok: true, submitted: true }, finishRes[token] || {});
        }, function (e) {
          if (RETRYABLE[e.code]) e.queued = true;
          throw e;
        });
      },

      poll: function (token, info) {
        return call("poll", [token, info || {}], { tries: 1, timeout: 12000 }).then(function (r) {
          // 3.2: máy chủ trả lời được → còn câu chưa gửi thì gửi ngay (khỏi chờ hết lịch)
          if (activePending() > 0 && !flushing[token]) { waitIdx = 0; flushAll(); }
          return r;
        }, function (e) {
          if (e.code === "KICKED") { var q = qRead(); if (q[token]) { giuCau(token, q[token].items, e); delete q[token]; qWrite(q); } }
          throw e;
        });
      },

      listClasses: staff("listClasses"),
      listTests: staff("listTests"),
      // bản 3: mở lại cùng lớp + cùng đề → máy chủ trả phòng cũ (existing) → gọi lại khi mạng lỗi không sao
      openRoom: function (token, p) { return call("openRoom", [token, p], { tries: 3, timeout: 30000 }); },
      listMyClasses: staff("listMyClasses"),
      listTeachers: staff("listTeachers"),
      listRooms: staff("listRooms"),
      rejoin: function (token, code) { return call("rejoin", [token, code], { tries: 3, timeout: 15000 }); },
      reviewStats: staff("reviewStats"),
      studentResult: staff("studentResult"),
      /* 3.3: Hồ sơ một bạn – chỉ đọc, đọc nhiều phòng → cho 30 s */
      listStudentAttempts: function (token, studentId, o) { return call("listStudentAttempts", [token, studentId, o || {}], { tries: 3, timeout: 30000 }); },
      studentProfile: function (token, studentId, o) { return call("studentProfile", [token, studentId, o || {}], { tries: 3, timeout: 30000 }); },
      /* 4.1 (D47): đổi icon của 1 bạn – admin / thầy phụ trách */
      setAvatar: function (token, studentId, avatar) { return call("setAvatar", [token, studentId, avatar], { tries: 3 }); },
      startRoom: staff("startRoom"),                 // 3.1: startRoom(token, code, {minutes}) – bấm lại không sao
      /* 3.1: bị chiếm tên – cô xử lý ở Control */
      resolveKick: function (token, code, studentId, action) { return call("resolveKick", [token, code, studentId, action], { tries: 3 }); },
      /* 3.1: Giao bài về nhà. createAssignment chỉ thử lại khi chắc máy chủ chưa làm (BUSY) – khỏi tạo 2 bài. */
      createAssignment: function (token, p) {
        return call("createAssignment", [token, p || {}], { tries: 3, onlyBusy: true, timeout: 30000 }).then(function (r) {
          if (r && r.key) r.url = linkFor(r.key, "h");
          return r;
        });
      },
      listAssignments: function (token, classId) {
        return call("listAssignments", [token, classId], { tries: 3, timeout: 20000 }).then(function (list) {
          (list || []).forEach(function (a) { if (a && a.key) a.url = linkFor(a.key, "h"); });
          return list;
        });
      },
      closeAssignment: function (token, keyOrCode) { return call("closeAssignment", [token, keyOrCode], { tries: 3 }); },
      startMine: function (token) { return call("startMine", [token], { tries: 4 }); },
      endRoom: staff("endRoom"),
      endAll: function (token, code, o) { return call("endAll", [token, code, o || {}], { tries: 3 }); },
      extend: function (token, code, minutes) { return call("extend", [token, code, minutes], { tries: 3, onlyBusy: true }); },
      roomStatus: function (token, code) { return call("roomStatus", [token, code], { tries: 2, timeout: 15000 }); },
      /* 4.2 (#38): tiến độ nhẹ – màn cô hỏi mỗi APP_CONFIG.pollProgressMs (4 s), gửi lại {v} lần trước → {same:true} khi không gì đổi */
      roomProgress: function (token, code, o) { return call("roomProgress", [token, code, o || {}], { tries: 1, timeout: 12000 }); },
      /* 4.2 (#38): PDF đáp án – chỉ cô/thầy/admin đã đăng nhập (học sinh: NOT_ALLOWED; chưa nạp: NO_PDF). ref = testId | {testId} | {code} */
      answerKey: function (token, ref) { return call("answerKey", [token, ref], { tries: 2, timeout: 30000 }); },
      answerKeyUrl: function (token, ref) {
        return call("answerKey", [token, ref], { tries: 2, timeout: 30000 }).then(function (r) {
          if (r.url) return r.url;
          var bin = atob(r.base64), n = bin.length, u8 = new Uint8Array(n);
          for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
          return URL.createObjectURL(new Blob([u8], { type: r.mime || "application/pdf" }));
        });
      },
      questionStats: staff("questionStats"),
      getQuestion: staff("getQuestion"),
      studentAnswers: staff("studentAnswers"),
      exportRoom: function (token, code) { return call("exportRoom", [token, code], { tries: 3, timeout: 60000 }); },
      getTest: staff("getTest"),
      /* 4.16 (#160): Công cụ dạy học – chỉ cô / thầy / admin. congCu(token) → bản đang dùng; congCu(token, {khuc, sha256Gz}) → {b64}. Máy chủ cũ: UNKNOWN_FN. */
      congCu: function (token, p) { return call("congCu", p ? [token, p] : [token], { tries: 3, timeout: 60000 }); },
      demCongCu: dem,
      /* 4.17 (#171): giáo viên tự tạo đề (CHOT #168). Máy chủ cũ / chưa có SinhCau.gs → UNKNOWN_FN / TU_TAO_CHUA_BAT (màn báo "chưa bật").
         Đọc: thử lại an toàn. Ghi (luuDe, xoaDe, datChiaSe, datQuyenGv): chỉ thử lại khi BUSY. */
      tuTaoDeBat: function (token) { return call("tuTaoDeBat", [token], { tries: 2, timeout: 20000 }); },
      kyNangGv: function (token) { return call("kyNangGv", [token], { tries: 3, timeout: 20000 }); },
      cauMau: function (token, p) { return call("cauMau", [token, p], { tries: 3, timeout: 20000 }); },
      deGoiY: function (token, p) { return call("deGoiY", [token, p], { tries: 3, timeout: 30000 }); },
      luuDe: function (token, de) { return call("luuDe", [token, de], { onlyBusy: true, tries: 3, timeout: 40000 }); },
      deCuaToi: function (token) { return call("deCuaToi", [token], { tries: 3, timeout: 20000 }); },
      moDe: function (token, id) { return call("moDe", [token, id], { tries: 3, timeout: 30000 }); },
      xoaDe: function (token, id) { return call("xoaDe", [token, id], { onlyBusy: true, tries: 3, timeout: 20000 }); },
      deGvTatCa: function (token) { return call("deGvTatCa", [token], { tries: 3, timeout: 20000 }); },
      datChiaSe: function (token, id, bat) { return call("datChiaSe", [token, id, !!bat], { onlyBusy: true, tries: 3, timeout: 20000 }); },
      datQuyenGv: function (token, tid, q) { return call("datQuyenGv", [token, tid, q], { onlyBusy: true, tries: 3, timeout: 20000 }); },
      /* 4.16 khối C (#169 4b): đề thả vào Google Drive – CHỈ admin. {xem:true} → {bat, theoGio, luot, lichSu}; không có → quét ngay (có thể vài phút, không tự gửi lại). Máy chủ cũ: UNKNOWN_FN. */
      quetDrive: function (token, p) { return p && p.xem ? call("quetDrive", [token, { xem: true }], { tries: 2, timeout: 20000 }) : call("quetDrive", [token], { tries: 1, timeout: 330000 }); },

      /* 4.3 (#49, D55): admin + thầy phụ trách quản lý lớp, thầy cô, học sinh (cô: NOT_ALLOWED). Đọc: thử lại an toàn.
         Ghi: chỉ thử lại khi chắc máy chủ CHƯA làm (BUSY) – khỏi thêm 2 lần. Mật khẩu học sinh CHỈ có trong manageClass – store không lưu gì xuống máy. */
      manageOverview: function (token) { return call("manageOverview", [token], { tries: 3, timeout: 20000 }); },
      manageClass: function (token, classId) { return call("manageClass", [token, classId], { tries: 3, timeout: 20000 }); },
      saveStudent: function (token, p) { return call("saveStudent", [token, p || {}], { tries: 3, onlyBusy: true, timeout: 30000 }); },
      /* 4.11 (#89): nhiều học sinh 1 lượt – {classId, students:[{name, username, password}]} (≤ 30) → {ok, results:[{ok, student}|{ok:false, error, message}], created, now}.
         Chỉ thử lại khi BUSY (máy chủ chưa ghi gì) – khỏi lưu 2 lần. */
      saveStudents: function (token, p) { return call("saveStudents", [token, p || {}], { tries: 3, onlyBusy: true, timeout: 60000 }); },
      saveTeacher: function (token, p) { return call("saveTeacher", [token, p || {}], { tries: 3, onlyBusy: true, timeout: 30000 }); },
      saveClass: function (token, p) { return call("saveClass", [token, p || {}], { tries: 3, onlyBusy: true, timeout: 30000 }); },
      /* 4.5 (#60, D64): xoá hẳn 1 học sinh – {id, check:true} chỉ xem (thử lại an toàn); xoá thật chỉ thử lại khi BUSY. */
      deleteStudent: function (token, p) { p = typeof p === "string" ? { id: p } : (p || {}); return call("deleteStudent", [token, p], p.check ? { tries: 3, timeout: 30000 } : { tries: 3, onlyBusy: true, timeout: 45000 }); },
      /* 4.9 (#81): huỷ phòng chưa Start (xoá sạch) – gọi lại không sao (already) · câu trả lời của mọi bạn cho 1 câu (chữa bài, không đúng/sai) */
      cancelRoom: function (token, code) { return call("cancelRoom", [token, code], { tries: 3, timeout: 45000 }); },
      /* 4.16 khối B (#166): cô mở lại bài cho 1 bạn – {phut, luc}; luc = roomStatus.now lúc vẽ nút → gửi lại / bấm 2 lần chỉ mở 1 lần. Máy chủ cũ: UNKNOWN_FN. */
      moLaiBai: function (token, code, studentId, o) { return call("moLaiBai", [token, code, studentId, o || {}], { tries: 3, timeout: 30000 }); },
      reviewAnswers: function (token, code, qid) { return call("reviewAnswers", [token, code, qid], { tries: 3, timeout: 30000 }); },
      /* 4.10 (#87, plan Báo cáo mục C): báo cáo từng bạn. Đọc → thử lại an toàn; Lưu = ghi đè cả dòng (gửi lại không sao); markExported chỉ ghi giờ xuất. */
      getReport: function (token, code, studentId) { return call("getReport", [token, code, studentId], { tries: 3, timeout: 30000 }); },
      getClassReport: function (token, code) { return call("getClassReport", [token, code], { tries: 3, timeout: 45000 }); },
      saveReport: function (token, code, studentId, p) { return call("saveReport", [token, code, studentId, p || {}], { tries: 3, timeout: 30000 }); },
      markExported: function (token, code, studentId) { return call("markExported", [token, code, studentId], { tries: 3, timeout: 30000 }); },

      /* #205: Dành cho phụ huynh (tài khoản con) · Ưu tiên dạy gì (cô) · đề theo kỹ năng (mỗi kỹ năng 1 câu). Chỉ đọc / sinh câu → thử lại an toàn. Máy chủ cũ: UNKNOWN_FN. */
      listChildReports: function (token) { return call("listChildReports", [token], { tries: 3, timeout: 30000 }); },
      uuTienLop: function (token, classId, n) { return call("uuTienLop", [token, classId, n], { tries: 3, timeout: 45000 }); },
      deTuKyNang: function (token, p) { return call("deTuKyNang", [token, p || {}], { tries: 3, timeout: 30000 }); },
      danhDauDaGiao: function (token, classId, activityId) { return call("danhDauDaGiao", [token, classId, activityId], { tries: 3, onlyBusy: true, timeout: 30000 }); },   // #206: ghi 1 lần giao – chỉ thử lại khi BUSY (chưa ghi), tránh ghi 2 lần

      /* 3.2: làm nóng máy chủ – 1 lần mỗi khoá ({}, {linkKey}, {code}). Chạy nền, lỗi bỏ qua (máy chủ 3.1 chưa có warmUp). */
      warmUp: function (o) {
        var k = JSON.stringify(o || {});
        if (!warmed[k]) warmed[k] = call("warmUp", [o || {}], { tries: 1, timeout: 30000 }).catch(function (e) { return { ok: false, error: e.code }; });
        return warmed[k];
      },

      /* thêm */
      pending: function () { return pendingCount(); },
      deviceId: deviceId,
      linkFor: function (k) { return linkFor(k, "p"); },
      homeLinkFor: function (k) { return linkFor(k, "h"); },   // 3.1: link bài về nhà
      serverNow: function () { return now() + clockOffset; },
      clockOffset: function () { return clockOffset; },
      flush: flushAll,
      onQueue: function (f) { listeners.push(f); },
      _call: call
    };
    return Store;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = createSheetStore;
  if (root && root.document) {
    root.Store = createSheetStore();
    // 3.2: trang vừa mở → làm nóng máy chủ 1 lần (nạp người dùng, lớp, đề vào bộ nhớ đệm), không chờ
    setTimeout(function () { try { root.Store.warmUp(); } catch (e) {} }, 0);   // không có URL → lỗi NO_SHEET_URL, bỏ qua
  }
})(typeof window !== "undefined" ? window : globalThis);
