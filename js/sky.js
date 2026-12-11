/* Trạm Kiểm Tra Không Gian – nền trời bay (🎨 #33A, D47 · Minh duyệt mẫu M19 11/12 21:40).
   Sky.mount(hộp, "full" | "calm" | "off") → lớp trời; lớp.set(chế độ) để đổi.
     full = đăng nhập, nhập mã, phòng chờ, 3-2-1, màn khen: sao lấp lánh + sao băng + sao chổi + tàu nhỏ bay ngang.
     calm = lúc làm 20 câu: chỉ vài sao lấp lánh RẤT chậm, không gì bay.
   Nhẹ máy: chỉ đổi transform/opacity (GPU), ≤ 3 vật bay, không canvas, không vòng lặp khung hình; tab ẩn → dừng hẳn.
   "Giảm chuyển động" (sao đứng yên, không gì bay) khi: máy bật prefers-reduced-motion, HOẶC máy yếu (≤2 GB / ≤2 nhân, không tính iOS – Minh chốt M19),
   HOẶC APP_CONFIG.skyStill = true, HOẶC link có ?tinh=1 (để thử). ?bay=1 ép bay (kiểm thử). Sky.still cho biết đang ở chế độ này.
   Hình tàu là màu vẽ của hình (như bộ icon), không phải màu giao diện. */
(function (root) {
  "use strict";
  var doc = root.document;
  var mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  /* Máy yếu: bộ nhớ ≤ 2 GB (Chrome Android báo deviceMemory) hoặc ≤ 2 nhân – NHƯNG không tin số nhân trên iPhone/iPad:
     WebKit luôn báo 2 nhân trên iOS/iPadOS (chống dò máy), nên mọi iPad sẽ bị coi là yếu. iPad giả dạng Mac → nhận bằng maxTouchPoints. */
  var ua = navigator.userAgent || "", isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var weak = !!((navigator.deviceMemory && navigator.deviceMemory <= 2) || (!isIOS && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2));
  var forced = false, fly = false;
  try {
    forced = !!(root.APP_CONFIG && root.APP_CONFIG.skyStill) || /[?&]tinh=1\b/.test(root.location.search);   // ép đứng yên (thử)
    fly = /[?&]bay=1\b/.test(root.location.search);                                                          // ép bay dù máy "yếu" (kiểm thử trên máy 2 nhân)
  } catch (e) {}
  if (fly) weak = false;
  var SHIP = '<svg viewBox="0 0 60 30" aria-hidden="true"><path class="sk-flame" d="M14 15 L1 10.5 Q5 15 1 19.5 Z" fill="#FCB515"/>' +
    '<path d="M14 8 H38 Q52 9.5 58 15 Q52 20.5 38 22 H14 Q11 15 14 8 Z" fill="#f6f4ff" stroke="#1a1446" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M44 9.6 Q52 11 58 15 Q52 19 44 20.4 Q46.5 15 44 9.6 Z" fill="#FF7A59" stroke="#1a1446" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M20 8 L15 1.5 H22 L28 8 Z M20 22 L15 28.5 H22 L28 22 Z" fill="#FF7A59" stroke="#1a1446" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="33" cy="15" r="4.2" fill="#6FD3FF" stroke="#1a1446" stroke-width="2"/></svg>';
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mk(cls, html) { var e = doc.createElement("div"); e.className = cls; if (html) e.innerHTML = html; return e; }

  function Layer(host) {
    this.host = host; this.el = mk("sky"); this.el.setAttribute("aria-hidden", "true");
    host.insertBefore(this.el, host.firstChild); this.timers = []; this.mode = "off"; this.anims = [];
    var self = this;
    this._vis = function () { if (doc.hidden) self._stopFly(); else if (self.mode === "full") self._startFly(); };
    doc.addEventListener("visibilitychange", this._vis);
    this._mq = function () { self.set(self.mode, true); };
    if (mq.addEventListener) mq.addEventListener("change", this._mq);
  }
  Layer.prototype.set = function (mode, force) {
    if (mode === this.mode && !force) return this;
    this.mode = mode; this._stopFly(); this.el.innerHTML = "";
    this.el.className = "sky sky-" + mode + (this.still() ? " sky-still" : "");
    try { doc.documentElement.classList.toggle("motion-still", this.still()); } catch (e) {}   // màn dùng để tắt nảy/quay (CSS .motion-still)
    if (mode === "off") return this;
    var n = mode === "calm" ? (weak ? 8 : 12) : (weak ? 14 : 26);
    for (var i = 0; i < n; i++) {
      var s = mk("sk-star" + (i % 7 === 0 ? " sk-gold" : ""));
      var z = mode === "calm" ? rnd(1.4, 2.4) : rnd(1.4, 3.2);
      s.style.cssText = "left:" + rnd(2, 98).toFixed(1) + "%;top:" + rnd(2, 70).toFixed(1) + "%;width:" + z.toFixed(1) + "px;height:" + z.toFixed(1) + "px;" +
        "animation-duration:" + (mode === "calm" ? rnd(9, 15) : rnd(2.6, 5.5)).toFixed(1) + "s;animation-delay:-" + rnd(0, 12).toFixed(1) + "s";
      this.el.appendChild(s);
    }
    if (mode === "full") this._startFly();
    return this;
  };
  Layer.prototype.still = function () { return mq.matches || weak || forced || !!this.forceStill; };
  Layer.prototype._later = function (fn, ms) { var t = setTimeout(fn, ms); this.timers.push(t); };
  Layer.prototype._stopFly = function () {
    this.timers.forEach(clearTimeout); this.timers = [];
    this.anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); this.anims = [];
    [].slice.call(this.el.querySelectorAll(".sk-fly")).forEach(function (e) { e.remove(); });
  };
  Layer.prototype._startFly = function () {
    if (this.still() || doc.hidden || !this.el.animate) return;
    var self = this;
    this._stopFly();
    (function shoot() { self._later(function () { self._shoot(); shoot(); }, rnd(5000, 11000)); })();
    (function comet(first) { self._later(function () { self._comet(); comet(); }, first ? 2500 : rnd(24000, 36000)); })(true);
    if (!weak) (function ship(first) { self._later(function () { self._ship(); ship(); }, first ? 9000 : rnd(34000, 50000)); })(true);
  };
  Layer.prototype._fly = function (el, frames, ms, ease) {
    this.el.appendChild(el);
    var a = el.animate(frames, { duration: ms, easing: ease || "linear", fill: "both" }), self = this;
    this.anims.push(a);
    a.onfinish = function () { el.remove(); self.anims = self.anims.filter(function (x) { return x !== a; }); };
    return a;
  };
  /* sao băng: vệt mảnh, chéo xuống, 0,9 giây */
  Layer.prototype._shoot = function () {
    var W = this.el.clientWidth, H = this.el.clientHeight; if (!W) return;
    var x = rnd(.15, .95) * W, y = rnd(0, .35) * H, ang = rnd(140, 160), len = Math.min(W, H) * rnd(.25, .4);
    var r = ang * Math.PI / 180, dx = Math.cos(r) * len, dy = Math.sin(r) * len;
    var e = mk("sk-fly sk-shoot"); e.style.left = x + "px"; e.style.top = y + "px";
    var rot = "rotate(" + ang + "deg)";
    this._fly(e, [{ transform: "translate(0,0) " + rot + " scaleX(.2)", opacity: 0 }, { opacity: 1, offset: .25 },
      { transform: "translate(" + dx + "px," + dy + "px) " + rot + " scaleX(1)", opacity: 0 }], 950, "cubic-bezier(.3,.6,.4,1)");
  };
  /* sao chổi: đầu sáng + đuôi dài, đi chậm qua nửa trên màn (~14 giây) */
  Layer.prototype._comet = function () {
    var W = this.el.clientWidth, H = this.el.clientHeight; if (!W) return;
    var ltr = Math.random() < .5, y0 = rnd(.04, .2) * H, y1 = y0 + rnd(.12, .3) * H;
    var x0 = ltr ? -160 : W + 160, x1 = ltr ? W + 160 : -160;
    var ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    var e = mk("sk-fly sk-comet", "<i></i><b></b>");
    this._fly(e, [{ transform: "translate(" + x0 + "px," + y0 + "px) rotate(" + ang + "deg)" }, { transform: "translate(" + x1 + "px," + y1 + "px) rotate(" + ang + "deg)" }],
      rnd(12000, 16000));
  };
  /* tàu nhỏ: bay ngang thong thả ở dải trên, nhấp nhô nhẹ (~22 giây) */
  Layer.prototype._ship = function () {
    var W = this.el.clientWidth, H = this.el.clientHeight; if (!W) return;
    var ltr = Math.random() < .5, y = rnd(.08, .3) * H;
    var e = mk("sk-fly sk-ship" + (ltr ? "" : " sk-rtl"), "<div>" + SHIP + "</div>");
    var x0 = ltr ? -80 : W + 80, x1 = ltr ? W + 80 : -80;
    this._fly(e, [{ transform: "translate(" + x0 + "px," + y + "px)" }, { transform: "translate(" + x1 + "px," + (y + rnd(-30, 30)) + "px)" }], rnd(19000, 25000));
  };
  Layer.prototype.destroy = function () {
    this._stopFly(); doc.removeEventListener("visibilitychange", this._vis);
    if (mq.removeEventListener) mq.removeEventListener("change", this._mq);
    this.el.remove();
  };

  root.Sky = { mount: function (host, mode, opt) { var L = new Layer(host); L.forceStill = !!(opt && opt.still); return L.set(mode || "full"); },
    weak: weak, get still() { return mq.matches || weak || forced; } };
})(window);
