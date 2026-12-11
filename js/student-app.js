/* App Test – màn học sinh · LUỒNG BẢN 2 (🎨 #15; LUONG.md C1–C9, D39, D41; hợp đồng app/API-CONTRACT.md bản 3.1).
   Chỉ nói chuyện với window.Store. Clean kiểu Apple: không dòng giải thích; gọi "bạn".
   Luồng (trên lớp, link ?p=<linkKey>): [C1 nhắc mở trình duyệt nếu trong Zalo/Messenger] → C2 chọn tên → C3 "Bạn là … phải không?"
     (chạm "Đúng rồi" = bật toàn màn hình) → "Đang vào phòng…" (chờ tới 30 s) → C4 chờ cô (không trò) → C5 3-2-1 theo giờ máy chủ
     → C6 làm bài (đồng hồ quỹ đạo không số, Xong / Để sau / chạm trạm) → C7 về đích + Nộp → C8 đã nộp + bong bóng → C9 lời khen + sao + thời gian.
   Bài về nhà (link ?h=<key>): chọn tên → xác nhận → nút Bắt đầu (startMine, đồng hồ riêng) → làm bài → Nộp → C9 ngay.
   Tình huống: vào muộn (làm luôn) · máy khác vào cùng tên (KICKED → "Tên này đang có bạn dùng – báo cô nhé" → chọn lại tên)
     · lỡ thoát toàn màn hình ("Tiếp tục làm bài") · mất mạng (dải cam, store tự gửi lại) · Kết thúc = hết buổi (về C9 ngay;
     câu đã bấm Xong trước giờ kết thúc vẫn tính – doneAt) · link phòng đã đóng ("Phòng đã đóng"). */
(function () {
  "use strict";
  var el = UI.el, $ = UI.$;
  var app = $("#app");
  var Q = new URLSearchParams(location.search);
  var KEY = (Q.get("h") || Q.get("p") || "").trim().toLowerCase();
  var HOME = !!Q.get("h");
  var LS = window.localStorage, SS = window.sessionStorage;
  var S = { token: null, user: null, test: null, answers: {}, times: {}, idx: 0, maxIdx: 0, inst: null, phase: null, startsAt: null, endsAt: null,
    endedAt: null, timing: null, skew: 0, finished: false, ended: false, praise: null, late: false, joinedAt: null, submittedAt: null, fsAsked: false };
  var pollTimer = null, tickTimer = null, cdTimer = null, game = null, qShownAt = null, curQid = null, warmTimer = null;

  /* ---------- lời khen (giọng Hành Trình Vũ Trụ; theo nỗ lực, không số câu đúng – D11). {t} = tên, {n} = số trạm đã làm ---------- */
  var PRAISE = {
    all: { title: "Tuyệt vời!", lines: ["Phi hành gia {t} đã bay qua đủ {n} trạm!", "Tàu của {t} đã cập bến đích.", "{t} đi hết hành trình rồi. Cả dải ngân hà vỗ tay!",
      "Không bỏ sót trạm nào – {t} thật kiên trì!", "{t} đã thắp sáng mọi hành tinh trên đường bay!", "Hành trình trọn vẹn! {t} là phi hành gia dũng cảm."] },
    most: { title: "Giỏi lắm!", lines: ["{t} đã bay qua {n} trạm – chặng bay thật dài!", "Tàu của {t} đã gần chạm đích.", "{t} chăm chỉ như một phi hành gia thật.",
      "Bao nhiêu hành tinh đã sáng lên nhờ {t}!", "{t} giữ vững tay lái suốt chặng bay!"] },
    some: { title: "Cố gắng lắm!", lines: ["{t} đã bay qua {n} trạm. Chặng sau sẽ còn xa hơn!", "Mỗi trạm {t} ghé là một ngôi sao mới!", "{t} đã cố gắng – tàu vẫn đang tăng tốc!", "Bước đầu vững vàng, {t} ơi!"] },
    few: { title: "Cất cánh rồi!", lines: ["{t} đã cất cánh – đó là bước khó nhất!", "Chuyến bay nào cũng bắt đầu từ một trạm. Cố lên {t}!", "Tàu của {t} đã rời bệ phóng. Lần sau bay xa hơn nhé!",
      "{t} dũng cảm thử sức!", "Hành trình mới chỉ bắt đầu, {t} ơi!"] }
  };

  /* ---------- lưu trên máy (theo link) ---------- */
  function sKey() { return "apptest.s3." + KEY; }
  function pKey() { return sKey() + "." + (S.user && S.user.id); }
  function readJSON(k) { try { return JSON.parse(LS.getItem(k) || "null"); } catch (e) { return null; } }
  /* Phiên (token) giữ theo TAB (sessionStorage): tải lại trang vẫn vào thẳng; mở tab mới thì chọn tên lại (cùng máy → máy chủ coi là vào lại, không đẩy).
     Bài đã làm (answers, times, câu đang làm) giữ theo máy (localStorage) để không mất khi đóng tab. */
  function saveSession() { SS.setItem(sKey(), JSON.stringify({ token: S.token, user: S.user })); }
  function dropSession() { SS.removeItem(sKey()); S.token = null; }
  function readSession() { try { return JSON.parse(SS.getItem(sKey()) || "null"); } catch (e) { return null; } }
  function saveLocal() { if (!S.user) return; LS.setItem(pKey(), JSON.stringify({ answers: S.answers, times: S.times, idx: S.idx, maxIdx: S.maxIdx, finished: S.finished, submittedAt: S.submittedAt })); }

  /* ---------- giờ máy chủ ---------- */
  function serverNow() { return Store.serverNow ? Store.serverNow() : Date.now() + S.skew; }
  function ms(v) { if (v == null || v === "") return null; var n = typeof v === "number" ? v : Date.parse(v); return isFinite(n) ? n : null; }
  function setTiming(o) {
    if (!o) return;
    if (o.now != null && !Store.serverNow) S.skew = ms(o.now) - Date.now();
    if (o.startsAt !== undefined) S.startsAt = ms(o.startsAt);
    if (o.endsAt !== undefined) S.endsAt = ms(o.endsAt);
    if (o.endedAt !== undefined) S.endedAt = ms(o.endedAt);
    var st = o.roomStatus || o.status;
    S.phase = o.phase || (st === "ended" ? "ended" : st === "waiting" ? "waiting" : (S.startsAt && serverNow() < S.startsAt ? "countdown" : "running"));
    if (st === "ended" || S.endedAt) S.phase = "ended";
    var start = ms(o.startedAt) || S.startsAt;
    S.timing = start && S.endsAt ? { startedAt: start, endsAt: S.endsAt, skew: serverNow() - Date.now() } : S.timing;
  }

  /* ---------- khung chung ---------- */
  function screen(cls, kids) {
    stopPoll(); stopTick(); stopGame(); stopCount(); leaveQuestion(); hideResume();
    document.body.className = cls;
    UI.clear(app); app.appendChild(kids);
  }
  function hills() {
    return UI.svg('<svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path class="h-body" d="M0 120 Q720 0 1440 120 V220 H0Z"/><path class="h-rim" d="M0 120 Q720 0 1440 120"/><ellipse class="h-crater" cx="420" cy="150" rx="70" ry="14"/><ellipse class="h-crater" cx="1040" cy="165" rx="44" ry="10"/><ellipse class="h-crater" cx="820" cy="120" rx="26" ry="6"/></svg>', "hills");
  }
  function land() {
    return UI.svg('<svg viewBox="0 0 1024 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><ellipse class="l-body" cx="512" cy="430" rx="760" ry="300"/><ellipse class="l-rim" cx="512" cy="430" rx="760" ry="300"/>' +
      '<ellipse class="l-crater" cx="300" cy="200" rx="46" ry="12"/><ellipse class="l-crater" cx="760" cy="215" rx="30" ry="8"/><ellipse class="l-crater" cx="610" cy="180" rx="18" ry="5"/>' +
      '<path class="l-pole" d="M548 150 V60"/><path class="l-flag" d="M550 62 h46 l-10 13 l10 13 h-46z"/><g transform="translate(450 70)">' + UI.mascotSVG("happy").replace("<svg ", '<svg width="96" height="96" ') + "</g></svg>", "land");
  }
  var ICO = {
    dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="3.3" fill="currentColor"/><circle cx="12" cy="12" r="3.3" fill="currentColor"/><circle cx="19" cy="12" r="3.3" fill="currentColor"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 5.5V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.2l2.9 6.4 7 .7-5.3 4.7 1.6 6.9L12 17.3l-6.2 3.6 1.6-6.9L2.1 9.3l7-.7z"/></svg>'
  };
  function netBadge(bad) { var b = $("#net"); if (b) b.classList.toggle("hidden", !bad); }
  function pendingN() { try { return Store.pending ? Store.pending() : 0; } catch (e) { return 0; } }
  window.addEventListener("apptest-queue", function (e) { var n = e && e.detail && e.detail.pending; if (n === 0) netBadge(false); });

  /* ---------- C1 · mở trong Zalo / Messenger / Facebook ---------- */
  function inApp() { return /Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\//i.test(navigator.userAgent || "") || Q.get("inapp") === "1"; }
  function copyLink() {
    var url = location.href.replace(/[?&]inapp=1/, "");
    function fallback() {
      var t = el("textarea", { readonly: true, style: { position: "fixed", left: "-9999px" } }); t.value = url; document.body.appendChild(t); t.select();
      var okc = false; try { okc = document.execCommand("copy"); } catch (e) {} t.remove(); return okc;
    }
    var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(url).then(function () { return true; }, fallback) : Promise.resolve(fallback());
    p.then(function (okc) { UI.toast(okc ? "Đã chép link" : url, okc ? "good" : ""); });
  }
  function showInApp() {
    screen("s-inapp", el("div.center-screen.s-inapp",
      /* #21: vẽ nút ⋯ (giống nút menu của Zalo ở góc trên phải) + nhãn ngắn + mũi tên chỉ vào nút */
      el("div.inapp-point",
        el("span.inapp-tip", "Bấm ⋯ → Mở bằng trình duyệt"),
        UI.svg('<svg viewBox="0 0 60 24"><path class="arw" d="M4 12 H42"/><path class="arw-head" d="M58 12 l-16 -9 v18z"/></svg>', "inapp-arw"),
        el("span.inapp-zalo", UI.svg(ICO.dots))),
      el("div.wait-card.inapp-card",
        el("h1", "Mở bằng trình duyệt nhé"),
        el("div.inapp-steps", UI.svg(ICO.dots, "inapp-dots"), UI.svg('<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', "inapp-then"),
          el("span.inapp-menu", UI.svg(ICO.globe, "ico"), "Mở bằng trình duyệt")),
        el("button.btn.yellow.big#copy-link", { type: "button", on: { click: copyLink } }, UI.svg(ICO.copy, "ico"), "Sao chép link"),
        el("button.text-btn#stay-here", { type: "button", on: { click: function () { SS.setItem("apptest.inapp.ok", "1"); start(); } } }, "Vẫn làm ở đây"))));
  }

  /* ---------- màn báo ngắn (link sai, phòng đóng, mất mạng, bị chiếm tên) ---------- */
  function showMsg(kind, retry) {
    var T = {
      nolink: ["Mở link thầy cô gửi nhé", "wait"],
      badlink: ["Link chưa đúng – báo thầy cô nhé", "wait"],
      closed: ["Phòng đã đóng", "happy"],
      net: ["Mạng đang chập chờn", "wait"],
      kicked: ["Tên này đang có bạn dùng – báo thầy cô nhé", "wow"]
    }[kind] || ["Có lỗi nhỏ", "wait"];
    var btn = null;
    if (kind === "net") btn = el("button.btn.yellow.big#retry", { type: "button", on: { click: retry } }, "Thử lại");
    if (kind === "kicked") btn = el("button.btn.primary.big#rechoose", { type: "button", on: { click: function () { dropSession(); showNames(); } } }, "Chọn lại tên");
    screen("s-msg s-" + kind, el("div.center-screen", hills(), el("div.wait-card.calm-card", UI.mascot(T[1], "bob big"), el("h1", T[0]), btn)));
  }
  function onKicked() { dropSession(); S.finished = false; S.ended = false; showMsg("kicked"); }
  /* Lỗi chung cho mọi lượt gọi sau khi vào: true = đã xử lý (màn đã đổi). */
  function handleErr(e, retry) {
    var c = UI.errCode(e);
    if (c === "KICKED") { onKicked(); return true; }
    if (c === "BAD_TOKEN") { dropSession(); showNames(); return true; }
    if (c === "ROOM_CLOSED" && !S.token) { showMsg("closed"); return true; }
    if (retry && (c === "NETWORK" || c === "TIMEOUT" || c === "BUSY" || c === "ERROR")) { showMsg("net", retry); return true; }
    return false;
  }

  /* ---------- C2 · chọn tên ---------- */
  function showLoading() { screen("s-loading", el("div.center-screen", el("div.joining", el("span.spin"), "…"))); }
  function showNames() {
    showLoading();
    UI.call("listRoster", KEY).then(function (r) {
      setTiming(r.room ? Object.assign({ now: r.now }, r.room) : null);
      var grid = el("div.name-grid");
      (r.students || []).forEach(function (s) {
        grid.appendChild(el("button.name-btn", { type: "button", "data-id": s.id, on: { click: function () { showConfirm(s); } } }, el("i"), el("span", s.name)));
      });
      screen("s-names", el("div.center-screen", el("div.names-card", el("p.kick", r.className || ""), el("h1", "Bạn là ai?"), grid)));
    }, function (e) {
      var c = UI.errCode(e);
      if (c === "LINK_NOT_FOUND") showMsg("badlink");
      else if (c === "ROOM_CLOSED") showMsg("closed");
      else showMsg("net", showNames);
    });
  }

  /* ---------- C3 · "Bạn là … phải không?" → vào phòng ---------- */
  function showConfirm(s) {
    var row = el("div.row-btns",
      el("button.btn.ghost.big#not-me", { type: "button", on: { click: showNames } }, "Không phải"),
      el("button.btn.primary.big#its-me", { type: "button", on: { click: join } }, "Đúng rồi! ", UI.icon("check")));
    var errP = el("p.err-line.hidden");
    screen("s-confirm", el("div.center-screen", el("div.wait-card.confirm-card", UI.mascot("happy", "bob big"), el("h1", "Bạn là ", el("b", s.name), " phải không?"), errP, row)));
    function join() {
      if (!HOME && UI.fullscreen.can()) UI.fullscreen.enter();      // cú chạm này mở toàn màn hình (trình duyệt bắt buộc có cú chạm)
      UI.clear(row); row.appendChild(el("div.joining", el("span.spin"), "Đang vào phòng…")); errP.classList.add("hidden");
      var done = false;
      var slow = setTimeout(function () { if (done) return; fail({ code: "TIMEOUT" }); }, 30000);   // máy chủ Google có thể chậm khi cả lớp vào cùng lúc
      UI.call("joinByName", KEY, s.id, Store.deviceId ? { deviceId: Store.deviceId() } : {}).then(function (r) {
        if (!row.isConnected && done) return;
        done = true; clearTimeout(slow);
        S.token = r.token; S.user = { id: r.user.id, name: r.user.name }; S.late = !!r.late;
        saveSession(); setTiming(Object.assign({ now: r.now }, r.room));
        enter();
      }, function (e) { if (done) return; done = true; clearTimeout(slow); fail(e); });
      function fail(e) {
        done = true;
        var c = UI.errCode(e);
        if (c === "ROOM_CLOSED") return showMsg("closed");
        if (c === "LINK_NOT_FOUND") return showMsg("badlink");
        if (c === "NOT_IN_CLASS") return showNames();
        errP.textContent = c === "TIMEOUT" ? "Mạng chậm quá" : UI.errText(e); errP.classList.remove("hidden");
        UI.clear(row); row.appendChild(el("button.btn.yellow.big#retry-join", { type: "button", on: { click: function () { showConfirm(s); } } }, "Thử lại"));
      }
    }
  }

  /* ---------- vào phòng: lấy đề + tiến độ ---------- */
  function enter() {
    UI.call("getSession", S.token).then(function (s) {
      S.test = s.test; S.user = { id: (s.user && s.user.id) || S.user.id, name: (s.user && s.user.name) || S.user.name };
      setTiming(Object.assign({ now: s.now }, s.room));
      var local = readJSON(pKey()) || {}, prog = s.progress || {};
      S.answers = Object.assign({}, local.answers || {}, prog.answers || {});
      S.times = Object.assign({}, local.times || {}, prog.times || {});
      Object.keys(local.times || {}).forEach(function (k) { S.times[k] = Math.max(S.times[k] || 0, local.times[k]); });
      S.finished = !!prog.finished || !!prog.submitted || !!local.finished;
      S.submittedAt = local.submittedAt || null;
      S.praise = prog.praise || null; S.late = !!prog.late || S.late;
      S.idx = typeof local.idx === "number" ? local.idx : (prog.current || 0);
      S.idx = Math.max(0, Math.min(S.idx, S.test.questions.length - 1));
      S.maxIdx = Math.max(local.maxIdx || 0, prog.current || 0, S.idx);
      S.test.questions.forEach(function (q, i) { if (S.answers[q.id] !== undefined) S.maxIdx = Math.max(S.maxIdx, Math.min(i + 1, S.test.questions.length - 1)); });
      saveLocal();
      route();
    }, function (e) { if (!handleErr(e, enter)) showMsg("net", enter); });
  }
  function route() {
    if (S.phase === "ended") return showEnd();
    if (S.finished) return HOME ? showEnd() : showSubmitted();
    if (S.phase === "waiting") return HOME ? showHomeStart() : showWaiting();
    if (S.phase === "countdown" || (S.startsAt && serverNow() < S.startsAt)) { showWaiting(); return schedule(); }
    return showQuestion();
  }

  /* ---------- poll ---------- */
  function startPoll(msEvery) {
    stopPoll();
    pollTimer = setInterval(pollOnce, msEvery || APP_CONFIG.pollStudentMs);
  }
  function pollOnce() {
    var info = { current: S.idx };
    if (UI.fullscreen.can() && document.body.classList.contains("in-test")) info.fullscreen = UI.fullscreen.is();
    return UI.call("poll", S.token, info).then(function (r) {
      if (!pendingN()) netBadge(false);
      setTiming(r);
      if (S.phase === "ended") return onEnded();
      if (r.submitted && !S.finished) { S.finished = true; saveLocal(); }
      if (!HOME && S.startsAt) schedule();
    }, function (e) {
      var c = UI.errCode(e);
      if (c === "KICKED" || c === "BAD_TOKEN") return handleErr(e);
      netBadge(true);
    });
  }
  function stopPoll() { if (pollTimer) clearInterval(pollTimer); pollTimer = null; }
  function waitPollMs() { return Math.min(APP_CONFIG.pollWaitMs || 4000, APP_CONFIG.pollStudentMs || 4000); }

  /* ---------- C4 · chờ cô (có sao, không trò chơi) ---------- */
  function showWaiting() {
    screen("s-wait", el("div.center-screen",
      hills(),
      el("div.wait-card",
        el("div.orbit-wait", UI.mascot("happy", "bob"), el("span.moon")),
        el("p.me", S.user.name),
        el("span.in-ok", UI.icon("check"), "Đã vào phòng"))));
    startPoll(waitPollMs());
  }

  /* ---------- C5 · đếm 3-2-1 theo giờ máy chủ, mọi máy cùng lúc ---------- */
  /* Gọi lại bao nhiêu lần cũng được (mỗi lượt poll, khi quay lại tab): luôn tính lại theo giờ máy chủ,
     nên máy bị ẩn/ngủ (hẹn giờ bị trình duyệt hoãn) quay lại vẫn vào đúng chỗ. */
  function schedule() {
    if (!S.startsAt || S.phase === "ended") return;
    var b = document.body.classList;
    if (!b.contains("s-wait") && !b.contains("s-count")) return;
    var left = S.startsAt - serverNow();
    if (left <= 0) { stopCount(); return showQuestion(); }     // vào muộn / nhận startsAt trễ / máy vừa thức → vào luôn
    if (b.contains("s-count")) return;                         // đang đếm – step() tự lo
    if (left <= 3000) { stopCount(); return showCount(); }
    if (cdTimer) clearTimeout(cdTimer);
    cdTimer = setTimeout(function () { cdTimer = null; schedule(); }, left - 3000);
  }
  function stopCount() { if (cdTimer) { clearTimeout(cdTimer); clearInterval(cdTimer); } cdTimer = null; }
  function showCount() {
    var C = 2 * Math.PI * 44;
    var arc = UI.svg('<svg viewBox="0 0 100 100"><circle class="c-track" cx="50" cy="50" r="44"/><circle class="c-arc" cx="50" cy="50" r="44" transform="rotate(-90 50 50)" stroke-dasharray="' + C.toFixed(1) + " " + C.toFixed(1) + '" style="--len:' + C.toFixed(1) + '"/></svg>', "c-svg");
    var numEl = el("span.count-num"), dots = el("div.count-dots", el("i"), el("i"), el("i"));
    screen("s-count", el("div.center-screen", el("p.kick", "Sẵn sàng"), el("div.count-wrap", arc, numEl), dots));
    var shown = 0, a = arc.querySelector(".c-arc");
    startPoll(waitPollMs());
    function step() {
      var left = S.startsAt - serverNow();
      if (left <= 0) { stopCount(); return showQuestion(); }
      var d = Math.max(1, Math.min(3, Math.ceil(left / 1000)));
      if (d !== shown) {
        shown = d; numEl.textContent = String(d); numEl.classList.remove("pop"); void numEl.offsetWidth; numEl.classList.add("pop");
        a.classList.remove("run"); void a.getBoundingClientRect(); a.style.animationDuration = Math.min(1000, left - (d - 1) * 1000) + "ms"; a.classList.add("run");
        Array.prototype.forEach.call(dots.children, function (n, i) { n.classList.toggle("on", i < 4 - d); });
      }
    }
    step(); cdTimer = setInterval(step, 50);
  }

  /* ---------- bài về nhà: nút Bắt đầu (đồng hồ riêng) ---------- */
  function showHomeStart() {
    var go = el("button.btn.primary.big.start-btn#home-start", { type: "button" }, UI.icon("play"), "Bắt đầu");
    go.addEventListener("click", function () {
      go.disabled = true;
      if (UI.fullscreen.can()) UI.fullscreen.enter();
      UI.call("startMine", S.token).then(function (r) { setTiming(r); S.phase = "running"; showQuestion(); }, function (e) {
        go.disabled = false;
        if (UI.errCode(e) === "ROOM_CLOSED") { S.phase = "ended"; return showMsg("closed"); }
        if (!handleErr(e)) UI.toast(UI.errText(e), "warn");
      });
    });
    screen("s-wait s-home", el("div.center-screen", hills(), el("div.wait-card", el("div.orbit-wait", UI.mascot("happy", "bob"), el("span.moon")), el("p.me", S.user.name), go)));
  }

  /* ---------- đồng hồ + hết giờ ---------- */
  function clockNode(cls) { return S.timing ? UI.ring(cls) : null; }
  function tick() {
    var t = UI.timeLeft(S.timing);
    if (!t) return;
    Array.prototype.forEach.call(document.querySelectorAll(".tclock:not(.static)"), function (n) { if (n._set) n._set(t.frac); });
    if (t.left <= 0 && !S.ended) confirmTimeUp(t.left);
  }
  var confirming = false;
  function confirmTimeUp(left) {
    if (confirming || S.ended) return;
    confirming = true;
    UI.call("poll", S.token, { current: S.idx }).then(function (r) {
      confirming = false; setTiming(r);
      if (S.phase === "ended") onEnded(); else if (S.timing && UI.timeLeft(S.timing).left <= 0 && left < -15000) onEnded();
    }, function (e) {
      confirming = false;
      if (UI.errCode(e) === "KICKED") return onKicked();
      netBadge(true);
      if (left < -15000) onEnded();                          // mất mạng lúc hết giờ: tự nộp sau 15 giây
    });
  }
  function startTick() { stopTick(); tick(); tickTimer = setInterval(tick, 1000); }
  function stopTick() { if (tickTimer) clearInterval(tickTimer); tickTimer = null; }

  /* Kết thúc (hết giờ / cô Kết thúc / bài về nhà hết giờ riêng) → màn cuối NGAY (D41d). */
  function onEnded() {
    if (S.ended) return; S.ended = true; S.phase = "ended";
    var byTime = S.endsAt && serverNow() >= S.endsAt - 1000;
    // Hết giờ khi câu đang mở đã trả lời đủ mà chưa bấm Xong → máy nộp thay (D26), giờ bấm = ngay trước giờ hết.
    if (byTime && S.inst && S.inst.isComplete && S.inst.isComplete() && S.test && !S.finished) {
      var q = S.test.questions[S.idx], v = S.inst.getValue();
      if (JSON.stringify(v) !== JSON.stringify(S.answers[q.id])) { leaveQuestion(); S.answers[q.id] = v; saveLocal(); send(q.id, v, Math.min(serverNow(), S.endsAt - 1)); }
    }
    if (!S.finished) {
      S.finished = true; S.submittedAt = Math.min(serverNow(), S.endedAt || S.endsAt || serverNow()); saveLocal();
      UI.call("finish", S.token, { reason: "time" }).then(function (r) { if (r && r.praise) { S.praise = r.praise; paintPraise(); } }, function () {});
    }
    showEnd();
  }

  /* ---------- C6 · làm bài ---------- */
  function journey() {
    var qs = S.test.questions, box = el("div.journey", { role: "navigation", "aria-label": "Các trạm" });
    box.appendChild(el("div.journey-line"));
    qs.forEach(function (q, i) {
      var done = S.answers[q.id] !== undefined, cur = i === S.idx, reach = i <= S.maxIdx;
      var b = el("button.station" + (done ? ".done" : "") + (cur ? ".cur" : ""), { type: "button", disabled: !reach || cur, "aria-label": "Trạm " + (i + 1) + (done ? " – đã làm" : ""),
        on: { click: function () { go(i); } } }, el("span.dot"));
      if (cur) b.appendChild(UI.mascot("happy", "rider"));
      box.appendChild(b);
    });
    box.appendChild(el("span.station.finish", { "aria-hidden": "true" }, UI.icon("star")));
    return box;
  }
  function go(i) { if (S.ended || S.finished) return; leaveQuestion(); S.idx = i; S.maxIdx = Math.max(S.maxIdx, i); saveLocal(); showQuestion(); }

  /* thời gian ở mỗi câu (cộng dồn, chỉ lúc câu đang hiện và trang đang mở) */
  function leaveQuestion() {
    if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); saveLocal(); }
    qShownAt = null; curQid = null;
    if (warmTimer) { clearTimeout(warmTimer); warmTimer = null; }
    if (S.inst && S.inst.destroy) { try { S.inst.destroy(); } catch (e) {} }
    S.inst = null;
  }
  document.addEventListener("visibilitychange", function () {
    var inTest = document.body.classList.contains("in-test") && !S.ended;
    if (document.hidden) { if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = null; saveLocal(); } }
    else if (curQid && qShownAt == null) qShownAt = Date.now();
    if (inTest && S.token) UI.call("reportEvent", S.token, document.hidden ? "hidden" : "visible").catch(function () {});
    if (!document.hidden && !HOME && S.token) schedule();       // quay lại tab lúc đang chờ / đếm → bắt kịp giờ máy chủ
  });

  /* Gửi một câu: store giữ hàng đợi (mất mạng → tự gửi lại). Không bao giờ chờ mạng mới cho đi tiếp. */
  function send(qid, v, doneAt) {
    var meta = { clientAt: Date.now(), doneAt: doneAt || serverNow(), current: S.idx, timeMs: Math.round(S.times[qid] || 0) };
    return UI.call("saveAnswer", S.token, qid, v, meta).then(function () { if (!pendingN()) netBadge(false); }, function (e) {
      var c = UI.errCode(e);
      if (e && e.queued) return netBadge(true);
      if (c === "KICKED") return onKicked();
      if (c === "ROOM_CLOSED" || c === "ROOM_ENDED") { if (!S.ended) pollOnce(); return; }   // đã hết buổi → poll xác nhận rồi về màn cuối
      if (c === "NETWORK" || c === "TIMEOUT") netBadge(true);
    });
  }

  function showQuestion() {
    if (S.ended) return showEnd();
    if (S.finished) return HOME ? showEnd() : showSubmitted();
    var qs = S.test.questions, q = qs[S.idx];
    var stageInner = el("div.stage-inner");
    var xong = el("button.btn.primary.big.xong", { type: "button" }, "Xong ", UI.icon("check"));
    var later = el("button.btn.ghost.later", { type: "button", on: { click: function () { next(); } } }, "Để sau ", UI.icon("next"));
    var back = el("button.btn.back", { type: "button", disabled: S.idx === 0, "aria-label": "Trạm trước", on: { click: function () { go(S.idx - 1); } } }, UI.icon("back"));
    var speakSlot = el("span.speak-slot");
    var top = el("header.topbar", el("div.journey-wrap", journey()), clockNode("top"), speakSlot);
    var foot = el("footer.footbar", back, el("div.foot-right", later, xong));
    screen("s-test in-test", el("div.test-screen", top, el("main.stage", stageInner), foot, el("div#net.net.hidden", "Đang chờ mạng…")));
    curQid = q.id; qShownAt = document.hidden ? null : Date.now();
    function fillSpeak() {
      if (!q.read || speakSlot.firstChild || !UI.hasViVoice() || !speakSlot.isConnected) return;
      speakSlot.appendChild(el("button.icon-btn.green.speak", { type: "button", "aria-label": "Đọc to", on: { click: function () { UI.speak(q.read); } } }, UI.icon("speaker")));
    }
    fillSpeak(); UI.onVoices(fillSpeak);
    var jw = top.querySelector(".journey-wrap"), cur = top.querySelector(".station.cur");
    if (jw && cur && jw.scrollWidth > jw.clientWidth) jw.scrollLeft = cur.offsetLeft - jw.clientWidth / 2;
    var inst = (window.Canh && Canh.mount(q, stageInner, S.answers[q.id], { onChange: refresh })) || QTypes.mount(q, stageInner, S.answers[q.id], { onChange: refresh });
    S.inst = inst;
    function refresh() { var okv = inst.isComplete(); xong.disabled = !okv; later.classList.toggle("hidden", okv); }
    refresh();
    xong.addEventListener("click", function () {
      if (!inst.isComplete() || xong.classList.contains("sent") || S.ended) return;
      var v = inst.getValue(), doneAt = serverNow();
      if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = null; }
      S.answers[q.id] = v; saveLocal(); send(q.id, v, doneAt);
      xong.classList.add("sent");
      var scr = app.querySelector(".test-screen");
      if (!window.Canh || !scr) return next();
      Canh.reward(scr, inst.view || stageInner.querySelector(".qview"), xong, function () {
        if (S.inst === inst && !S.finished && !S.ended && scr.isConnected) next();   // cô kết thúc giữa chừng → không đi tiếp
      });
    });
    if (pendingN()) netBadge(true);
    startPoll(APP_CONFIG.pollStudentMs); startTick();
    askFullscreen();
    prewarm(S.idx + 1);
  }
  function next() {
    var n = S.test.questions.length;
    if (S.idx < n - 1) go(S.idx + 1);
    else { leaveQuestion(); showFinishCheck(); }
  }
  /* Tải trước câu tiếp theo lúc máy rảnh (kiểu MSB): dựng thử ngoài màn hình rồi bỏ → lần mở thật nhanh, nút không khựng. */
  function prewarm(i) {
    var q = S.test && S.test.questions[i]; if (!q) return;
    warmTimer = setTimeout(function () {
      warmTimer = null;
      var run = function () {
        var host = el("div.stage-inner", { "aria-hidden": "true", style: { position: "fixed", left: "-10000px", top: "0", width: "900px", height: "560px", visibility: "hidden", pointerEvents: "none" } });
        document.body.appendChild(host);
        var w = null;
        try { w = (window.Canh && Canh.mount(q, host, S.answers[q.id], { keyboard: false })) || QTypes.mount(q, host, S.answers[q.id], { keyboard: false }); } catch (e) {}
        setTimeout(function () { try { if (w && w.destroy) w.destroy(); } catch (e) {} host.remove(); }, 400);
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 }); else run();
    }, 2600);
  }

  /* ---------- lỡ thoát toàn màn hình → "Tiếp tục làm bài" ---------- */
  function showResume() {
    if ($(".resume-wrap") || !UI.fullscreen.can()) return;
    document.body.appendChild(el("div.resume-wrap", el("button.btn.primary.big#resume", { type: "button", on: { click: function () { hideResume(); UI.fullscreen.enter(); } } }, UI.icon("play"), "Tiếp tục làm bài")));
  }
  function hideResume() { var w = $(".resume-wrap"); if (w) w.remove(); }
  function askFullscreen() { if (!S.fsAsked && UI.fullscreen.can() && !UI.fullscreen.is()) { S.fsAsked = true; showResume(); } }
  function onFsChange() {
    var inTest = document.body.classList.contains("in-test") && !S.ended && !S.finished;
    if (!inTest) return;
    S.fsAsked = true;
    if (UI.fullscreen.is()) { hideResume(); if (S.token) UI.call("reportEvent", S.token, "fullscreen_back").catch(function () {}); }
    else { showResume(); if (S.token) UI.call("reportEvent", S.token, "fullscreen_exit").catch(function () {}); }
  }
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);

  /* ---------- C7 · về đích ---------- */
  function showFinishCheck() {
    var qs = S.test.questions, missing = [];
    qs.forEach(function (q, i) { if (S.answers[q.id] === undefined) missing.push(i); });
    var many = missing.length > 6;   // nhiều trạm chưa làm → nút số tròn gọn, nút Nộp bài luôn trong màn hình
    var list = el("div.missing" + (many ? ".many" : ""));
    missing.forEach(function (i) { list.appendChild(el("button.btn.yellow", { type: "button", "aria-label": "Trạm " + (i + 1), on: { click: function () { go(i); } } }, many ? String(i + 1) : "Trạm " + (i + 1))); });
    screen("s-check in-test", el("div.center-screen",
      clockNode("corner"),
      el("div.wait-card.check-card",
        UI.mascot(missing.length ? "happy" : "wow", "bob big"),
        el("h1", missing.length ? "Gần tới đích rồi!" : "Về đích rồi!"),
        missing.length ? el("p.check-sub", "Các trạm chưa làm") : null,
        missing.length ? list : null,
        el("div.row-btns",
          el("button.btn", { type: "button", on: { click: function () { go(missing.length ? missing[0] : 0); } } }, UI.icon("back"), "Xem lại"),
          el("button.btn.coral.big.submit", { type: "button", on: { click: submit } }, UI.icon("flag"), "Nộp bài"))),
      el("div#net.net.hidden", "Đang chờ mạng…")));
    if (pendingN()) netBadge(true);
    startPoll(APP_CONFIG.pollStudentMs); startTick();
    function submit(e) {
      e.currentTarget.disabled = true;
      S.finished = true; S.submittedAt = serverNow(); saveLocal();
      UI.call("finish", S.token, { reason: "self" }).then(function (r) { if (r && r.praise) { S.praise = r.praise; paintPraise(); } }, function (er) { if (UI.errCode(er) === "KICKED") onKicked(); });
      if (S.phase === "ended" || HOME) showEnd(); else showSubmitted();
    }
  }

  /* ---------- C8 · đã nộp – chờ cô kết thúc, bong bóng (bấm mới chơi; không điểm, không lưu) ---------- */
  function showSubmitted() {
    var field = el("div.bubble-field", { "aria-hidden": "true" });
    var playBtn = el("button.btn.yellow.big.play-btn", { type: "button", on: { click: function () { startGame(); } } }, "Thổi bong bóng");
    var stopBtn = el("button.btn.stop-btn", { type: "button", on: { click: function () { stopGame(); paint(); } } }, UI.icon("close"), "Dừng");
    var card = el("div.wait-card.sub-card", UI.mascot("happy", "bob big"), el("h1", "Bạn đã nộp bài!"), playBtn);
    var bar = el("div.game-bar", stopBtn);
    screen("s-sub in-test", el("div.center-screen.sub-screen", hills(), field, card, bar, clockNode("corner")));
    function paint() { var on = !!game; card.classList.toggle("hidden", on); bar.classList.toggle("hidden", !on); document.body.classList.toggle("playing", on); }
    function startGame() { stopGame(); game = Bubbles(field); paint(); }
    paint();
    startPoll(APP_CONFIG.pollStudentMs); startTick();
  }
  function stopGame() { if (game) { game.stop(); game = null; } document.body.classList.remove("playing"); }
  function Bubbles(host) {
    var COLORS = ["var(--c-green)", "var(--c-yel)", "var(--c-coral)", "var(--c-cyan)"];
    var timer = setInterval(spawn, 750), alive = true;
    spawn(); spawn();
    function spawn() {
      if (!alive || host.querySelectorAll(".bubble:not(.pop)").length >= 12) return;
      var size = 54 + Math.round(Math.random() * 46), dur = 7 + Math.random() * 5;
      var b = el("span.bubble", { role: "presentation" });
      b.style.width = b.style.height = size + "px";
      b.style.left = (4 + Math.random() * 88) + "%";
      b.style.setProperty("--c", COLORS[Math.floor(Math.random() * COLORS.length)]);
      b.style.setProperty("--sway", (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 30) + "px");
      b.style.animationDuration = dur + "s, " + (2 + Math.random() * 2) + "s";
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); pop(b); });
      b.addEventListener("animationend", function (e) { if (e.animationName === "rise") b.remove(); });
      host.appendChild(b);
    }
    function pop(b) {
      if (b.classList.contains("pop")) return;
      var r = b.getBoundingClientRect(), hr = host.getBoundingClientRect();
      var cx = r.left - hr.left + r.width / 2, cy = r.top - hr.top + r.height / 2;
      b.classList.add("pop");
      for (var i = 0; i < 6; i++) {
        var s = el("span.spark", "★"), a = i * Math.PI / 3;
        s.style.left = cx + "px"; s.style.top = cy + "px"; s.style.color = b.style.getPropertyValue("--c");
        s.style.setProperty("--dx", Math.cos(a) * 46 + "px"); s.style.setProperty("--dy", Math.sin(a) * 46 + "px");
        host.appendChild(s);
        setTimeout(function (n) { n.remove(); }.bind(null, s), 650);
      }
      setTimeout(function () { b.remove(); }, 300);
    }
    return { stop: function () { alive = false; clearInterval(timer); UI.clear(host); } };
  }

  /* ---------- C9 · kết thúc: lời khen theo nỗ lực + sao + thời gian (không số câu đúng – D11) ---------- */
  function localPraise() {
    var qs = S.test ? S.test.questions : [], nq = qs.length, na = 0;
    qs.forEach(function (q) { var v = S.answers[q.id]; if (v != null && v !== "" && !(Array.isArray(v) && !v.length)) na++; });
    var f = nq ? na / nq : 0, effort = na >= nq && nq ? "all" : f >= 0.7 ? "most" : f >= 0.3 ? "some" : "few";
    var from = S.startsAt || (S.timing && S.timing.startedAt) || serverNow(), to = S.submittedAt || S.endedAt || serverNow();
    return { stars: effort === "all" || effort === "most" ? 3 : effort === "some" ? 2 : 1, effort: effort, nAnswered: na, nQuestions: nq,
      timeUsedMs: Math.max(0, Math.min(to - from, S.endsAt && from ? S.endsAt - from : Infinity)) };
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function paintPraise() {
    var card = $(".praise-card"); if (!card) return;
    var p = S.praise || localPraise(), set = PRAISE[p.effort] || PRAISE.some, name = S.user ? S.user.name : "";
    var line = set.lines[hash(KEY + "|" + name) % set.lines.length].replace("{n}", p.nAnswered).split("{t}");
    var stars = card.querySelector(".praise-stars");
    UI.clear(stars);
    for (var i = 0; i < 3; i++) stars.appendChild(UI.svg(ICO.star, "pstar" + (i < p.stars ? " on" : "")));
    card.querySelector("h1").textContent = set.title;
    var lp = card.querySelector(".praise-line"); UI.clear(lp);
    line.forEach(function (part, k) { if (k) lp.appendChild(el("b", name)); lp.appendChild(document.createTextNode(part)); });
    var mins = Math.max(1, Math.round((p.timeUsedMs || 0) / 60000));
    card.querySelector(".time-num").textContent = mins + " phút";
    card.dataset.effort = p.effort; card.dataset.stars = p.stars;
  }
  function showEnd() {
    S.ended = S.ended || S.phase === "ended";
    var ring = UI.ring("static"); ring._set(0.72);
    screen("s-done", el("div.center-screen.s-done-c", land(),
      el("div.wait-card.praise-card", el("div.praise-stars"), el("h1"), el("p.praise-line"), el("span.time-chip", ring, el("span.time-num")))));
    paintPraise();
    if (!S.praise && S.token) UI.call("getSession", S.token).then(function (s) { if (s && s.progress && s.progress.praise) { S.praise = s.progress.praise; paintPraise(); } }, function () {});
    if (S.token && pendingN() && Store.flush) Store.flush();
    if (UI.fullscreen.is()) setTimeout(function () { UI.fullscreen.exit(); }, 2500);
  }

  /* ---------- khởi động ---------- */
  function start() {
    if (!KEY) return showMsg("nolink");
    var saved = readSession();
    if (saved && saved.token) { S.token = saved.token; S.user = saved.user; enter(); }
    else showNames();
  }
  function boot() {
    if (!window.Store) { app.textContent = "Chưa nạp được chỗ lưu (Store)."; return; }
    if (inApp() && SS.getItem("apptest.inapp.ok") !== "1") return showInApp();
    start();
  }
  window.addEventListener("beforeunload", function () { if (curQid && qShownAt != null) { S.times[curQid] = (S.times[curQid] || 0) + Math.max(0, Date.now() - qShownAt); qShownAt = Date.now(); } if (S.token) saveLocal(); });
  window.StudentApp = { state: S, serverNow: serverNow };   // để kiểm thử đọc trạng thái
  boot();
})();
