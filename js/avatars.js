/* Trạm Kiểm Tra Không Gian – bộ icon vũ trụ cho mỗi bạn (🎨 #33A, D47 · Minh duyệt mẫu M19 11/12 21:40). Tự vẽ, SVG 64×64, theme C.
   Mỗi icon = huy hiệu tròn nền đêm + viền trắng (kiểu sticker như nút app) + một nhân vật màu tươi, nét mực đêm.
   ID (D49): máy chủ lưu users.avatar = "av01"…"av16" (hợp đồng 4.1, Store.AVATARS). Bảng ID_KEY dưới ánh xạ av01 → tên hình (sao-tho…).
   Thêm icon sau này = thêm id MỚI ở cuối (av17…), KHÔNG đổi nghĩa id cũ. Nhận cả chữ hoa ("AV03") và tên hình cũ ("ten-lua").
   Dùng: AVATARS.svg(id, title?) → chuỗi <svg> · AVATARS.list → [{id:"av01", key:"sao-tho", name:"Hành tinh vành"}] · AVATARS.has(id)
         AVATARS.norm(id) → "av01"… hoặc null · AVATARS.random() → "avNN".
   id trống / null (chưa bốc) / lạ → huy hiệu trung tính có dấu "?" (không vỡ màn). Màn con + màn cô dùng chung file này.
   Màu trong hình là màu vẽ của bộ icon (như hình đề của 📝) – không phải màu giao diện. */
(function (root) {
  "use strict";
  var INK = "#1a1446", W = "#f6f4ff", PINK = "#ff8fa3";
  function eyes(x1, x2, y, r) {
    r = r || 2.6;
    return ['<ellipse cx="' + x1 + '" cy="' + y + '" rx="' + (r * .82) + '" ry="' + r + '" fill="' + INK + '"/>',
      '<ellipse cx="' + x2 + '" cy="' + y + '" rx="' + (r * .82) + '" ry="' + r + '" fill="' + INK + '"/>',
      '<circle cx="' + (x1 - r * .3) + '" cy="' + (y - r * .4) + '" r="' + (r * .32) + '" fill="#fff"/>',
      '<circle cx="' + (x2 - r * .3) + '" cy="' + (y - r * .4) + '" r="' + (r * .32) + '" fill="#fff"/>'].join("");
  }
  function smile(cx, y, w, col) { return '<path d="M' + (cx - w) + ' ' + y + ' q' + w + ' ' + (w * .95) + ' ' + (2 * w) + ' 0" fill="none" stroke="' + (col || INK) + '" stroke-width="2.2" stroke-linecap="round"/>'; }
  function cheeks(x1, x2, y) { return '<circle cx="' + x1 + '" cy="' + y + '" r="2.4" fill="' + PINK + '" opacity=".6"/><circle cx="' + x2 + '" cy="' + y + '" r="2.4" fill="' + PINK + '" opacity=".6"/>'; }
  function face(cx, y, gap, opt) { opt = opt || {}; return eyes(cx - gap, cx + gap, y, opt.r) + cheeks(cx - gap - 3.4, cx + gap + 3.4, y + 4.6) + smile(cx, y + 5.2, opt.w || 3); }
  function st(fill, extra) { return ' fill="' + fill + '" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"' + (extra || ""); }
  function starPath(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r : R; p.push((cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2)); }
    return "M" + p.join(" L") + " Z";
  }
  function rays(cx, cy, r1, r2, n, half) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var a = (i * 360 / n - 90) * Math.PI / 180, b = half * Math.PI / 180;
      s += '<path d="M' + (cx + r1 * Math.cos(a - b)).toFixed(2) + " " + (cy + r1 * Math.sin(a - b)).toFixed(2) + " L" + (cx + r2 * Math.cos(a)).toFixed(2) + " " + (cy + r2 * Math.sin(a)).toFixed(2) +
        " L" + (cx + r1 * Math.cos(a + b)).toFixed(2) + " " + (cy + r1 * Math.sin(a + b)).toFixed(2) + ' Z"' + st("#FCB515") + "/>";
    }
    return s;
  }

  var ART = {
    "sao-tho": ["Hành tinh vành",
      '<ellipse cx="32" cy="39" rx="24" ry="7" transform="rotate(-14 32 39)" fill="none" stroke="' + INK + '" stroke-width="7"/>' +
      '<ellipse cx="32" cy="39" rx="24" ry="7" transform="rotate(-14 32 39)" fill="none" stroke="#FCB515" stroke-width="3.6"/>' +
      '<circle cx="32" cy="30" r="15.5"' + st("#3ccfb4") + "/>" +
      '<path d="M20.5 21.5 q11.5 -5 23 0" fill="none" stroke="#9af0de" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="rotate(-14 32 39)"><path d="M8 39 A24 7 0 0 0 56 39" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M8 39 A24 7 0 0 0 56 39" fill="none" stroke="#FCB515" stroke-width="3.6" stroke-linecap="round"/></g>' +
      face(32, 28.5, 5)],
    "ten-lua": ["Tên lửa",
      '<path d="M26.5 44 Q32 61 37.5 44 Z" fill="#FF7A59"/><path d="M29 44 Q32 54 35 44 Z" fill="#FCB515"/>' +
      '<path d="M22 31 L13.5 46 L22.5 43.5 Z"' + st("#FF7A59") + '/><path d="M42 31 L50.5 46 L41.5 43.5 Z"' + st("#FF7A59") + "/>" +
      '<path d="M22 21 H42 V43 Q32 47 22 43 Z"' + st(W) + "/>" +
      '<path d="M22 21.5 Q22 11 32 5.5 Q42 11 42 21.5 Z"' + st("#FF7A59") + "/>" +
      '<circle cx="32" cy="31" r="7.2"' + st("#6FD3FF") + "/>" + eyes(29.4, 34.6, 30.4, 1.7) + smile(32, 33.4, 1.9)],
    "ngoai-hanh-tinh": ["Bạn ngoài hành tinh",
      '<path d="M26 17 L21 9.5 M38 17 L43 9.5" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="21" cy="9.5" r="3.2"' + st("#FCB515") + '/><circle cx="43" cy="9.5" r="3.2"' + st("#FCB515") + "/>" +
      '<path d="M32 15 C46 15 50 26 48.5 35 C47 45 40 52 32 52 C24 52 17 45 15.5 35 C14 26 18 15 32 15 Z"' + st("#8be36a") + "/>" +
      '<ellipse cx="25" cy="32" rx="5" ry="6.6" transform="rotate(-20 25 32)" fill="' + INK + '"/><ellipse cx="39" cy="32" rx="5" ry="6.6" transform="rotate(20 39 32)" fill="' + INK + '"/>' +
      '<circle cx="23.6" cy="29.6" r="1.7" fill="#fff"/><circle cx="37.6" cy="29.6" r="1.7" fill="#fff"/>' +
      smile(32, 42.5, 3) + cheeks(19.5, 44.5, 40)],
    "phi-hanh-gia": ["Phi hành gia",
      '<path d="M19.5 57 Q19.5 46 32 46 Q44.5 46 44.5 57 Z"' + st(W) + '/><rect x="28" y="49" width="8" height="5" rx="1.5" fill="#FF7A59"/>' +
      '<rect x="10.5" y="25" width="5" height="11" rx="2"' + st("#FF7A59") + '/><rect x="48.5" y="25" width="5" height="11" rx="2"' + st("#FF7A59") + "/>" +
      '<circle cx="32" cy="30.5" r="18.5"' + st(W) + "/>" +
      '<rect x="18.5" y="21" width="27" height="20" rx="10"' + st("#1f2a78") + "/>" +
      '<path d="M22.5 26 q3 -3.4 7.5 -3.6" fill="none" stroke="#6FD3FF" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="27" cy="31" rx="2.1" ry="2.7" fill="#fff"/><ellipse cx="37" cy="31" rx="2.1" ry="2.7" fill="#fff"/>' + smile(32, 35.2, 2.6, "#fff")],
    "mat-trang": ["Mặt trăng ngủ",
      '<path d="' + starPath(47, 20, 5.2, 2.4) + '"' + st("#FCB515") + "/>" +
      '<path d="M32.25 12.08 A20 20 0 1 0 52.63 39.26 A17 17 0 1 1 32.25 12.08 Z"' + st("#ffe9a8") + "/>" +
      '<circle cx="23" cy="19.5" r="2.2" fill="#ecc96c"/><circle cx="25.5" cy="46.5" r="2.4" fill="#ecc96c"/><circle cx="36" cy="49.5" r="1.6" fill="#ecc96c"/>' +
      '<path d="M15.5 30 q2 2.2 4 0 M22 30 q2 2.2 4 0" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="15.2" cy="34.6" r="2" fill="' + PINK + '" opacity=".6"/>' + smile(20.5, 36, 2.2)],
    "ngoi-sao": ["Ngôi sao",
      '<path d="' + starPath(32, 33.5, 24, 12.5) + '"' + st("#FCB515", ' stroke-width="2.2"') + "/>" + face(32, 32, 5)],
    "sao-choi": ["Sao chổi",
      '<path d="M46.2 27 Q30 13 14.5 14 Q17 31 29.5 45.6 Z"' + st("#b8ecff") + "/>" +
      '<path d="M40 25 Q28 18 20 18.5 M33 40 Q23 31 19 22" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>' +
      '<circle cx="38" cy="36" r="13"' + st("#6FD3FF") + "/>" + face(38, 35, 4.4)],
    "dia-bay": ["Đĩa bay",
      '<path d="M24.5 44 L19 56 H45 L39.5 44 Z" fill="#FCB515" opacity=".35"/>' +
      '<ellipse cx="32" cy="38" rx="24" ry="8"' + st("#c3cbe8") + '/><ellipse cx="32" cy="41" rx="13" ry="3.6" fill="#8e9ac4"/>' +
      '<circle cx="15.5" cy="37.6" r="2" fill="#FCB515"/><circle cx="23.5" cy="40.6" r="2" fill="#FF7A59"/><circle cx="40.5" cy="40.6" r="2" fill="#FF7A59"/><circle cx="48.5" cy="37.6" r="2" fill="#FCB515"/>' +
      '<circle cx="32" cy="27.5" r="7"' + st("#ff8fc7") + "/>" + eyes(29.4, 34.6, 27, 1.7) + smile(32, 30, 1.8) +
      '<path d="M19 32.5 A13 13 0 0 1 45 32.5 Z" fill="#6FD3FF" fill-opacity=".28" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M23.5 27 q2.5 -5 7.5 -6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>'],
    "robot": ["Rô-bốt",
      '<path d="M32 18 V11" stroke="' + INK + '" stroke-width="2.6"/><circle cx="32" cy="9.5" r="3.6"' + st("#FF7A59") + "/>" +
      '<rect x="24" y="45" width="16" height="10.5" rx="3"' + st("#6f86b5") + '/><circle cx="32" cy="50.2" r="2.2" fill="#FCB515"/>' +
      '<rect x="10.5" y="26" width="6" height="12" rx="2.4"' + st("#6f86b5") + '/><rect x="47.5" y="26" width="6" height="12" rx="2.4"' + st("#6f86b5") + "/>" +
      '<rect x="15.5" y="17.5" width="33" height="29" rx="8"' + st("#9fb4d8") + "/>" +
      '<rect x="20.5" y="22.5" width="23" height="18" rx="5.5" fill="' + INK + '"/>' +
      '<circle cx="27" cy="30" r="3" fill="#6FD3FF"/><circle cx="37" cy="30" r="3" fill="#6FD3FF"/>' + smile(32, 34.6, 3, "#6FD3FF")],
    "mat-troi": ["Mặt trời",
      rays(32, 32, 16, 27, 8, 13) + '<circle cx="32" cy="32" r="16.5"' + st("#FF9F43") + "/>" + face(32, 30.5, 5.4, { w: 3.6 })],
    "bach-tuoc": ["Bạch tuộc",
      (function () {
        var t = ["M21 37 Q15.5 44 19 49 Q21 52 17.5 53", "M28 39 Q27.5 47 24.5 53", "M36 39 Q36.5 47 39.5 53", "M43 37 Q48.5 44 45 49 Q43 52 46.5 53"];
        return t.map(function (d) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="8.4" stroke-linecap="round"/>'; }).join("") +
          t.map(function (d) { return '<path d="' + d + '" fill="none" stroke="#ff8fc7" stroke-width="4.6" stroke-linecap="round"/>'; }).join("");
      })() +
      '<ellipse cx="32" cy="27.5" rx="17" ry="15.5"' + st("#ff8fc7") + "/>" +
      '<circle cx="23.5" cy="18.5" r="2.2" fill="#ffc4e3"/><circle cx="40.5" cy="17" r="1.6" fill="#ffc4e3"/><circle cx="44" cy="23" r="1.3" fill="#ffc4e3"/>' + face(32, 28, 5.6)],
    "ca-voi": ["Cá voi vũ trụ",
      '<path d="M36 21 V13.5 M36 15.5 q-3.5 -4 -7 -2.5 M36 15.5 q3.5 -4 7 -2.5" fill="none" stroke="#6FD3FF" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M18 39 Q12 35 11 27 Q7.5 26 7.5 30 Q9.5 32.5 10.5 34 Q7 35 7.5 39 Q11.5 40.5 14 38 Q16 42 20 44 Z"' + st("#7d8bff") + "/>" +
      '<path d="M16 36 C16 27 24 21 35 21 C46 21 53 28 53 36 C53 44 46 49 36 49 L26 49 C20 49 16 43 16 36 Z"' + st("#7d8bff") + "/>" +
      '<path d="M19.5 42 Q34 51.5 50 42 Q46 48 36 48 L26 48 Q21 47.5 19.5 42 Z" fill="#c3c9ff"/>' +
      '<circle cx="30" cy="26" r="1.5" fill="#c3c9ff"/><circle cx="25" cy="29" r="1.1" fill="#c3c9ff"/>' + face(40, 33, 4.6)],
    "ve-tinh": ["Vệ tinh",
      '<path d="M20 32 H44" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<rect x="6" y="25.5" width="14.5" height="13" rx="1.8"' + st("#4a6cf7") + '/><rect x="43.5" y="25.5" width="14.5" height="13" rx="1.8"' + st("#4a6cf7") + "/>" +
      '<path d="M13.2 26.5 V37.5 M7 32 H19.5 M50.8 26.5 V37.5 M44.5 32 H57" stroke="#9fb3ff" stroke-width="1.4"/>' +
      '<path d="M32 18 V11" stroke="' + INK + '" stroke-width="2.2"/><circle cx="32" cy="10" r="2.6" fill="#FF7A59"/>' +
      '<path d="M25 21 Q32 12.5 39 21 Z"' + st(W) + "/>" +
      '<rect x="22" y="21" width="20" height="21" rx="5.5"' + st("#ffcf4d") + "/>" + eyes(28, 36, 30, 2.2) + smile(32, 34.4, 2.4) +
      '<path d="M27 47 V44.5 M37 47 V44.5" stroke="' + INK + '" stroke-width="2"/>'],
    "trai-dat": ["Trái Đất",
      '<circle cx="32" cy="32" r="21"' + st("#4aa8ff") + "/>" +
      '<path d="M15.5 26 Q19 17.5 27 16.2 Q30 20 26 23.5 Q23.5 28 18.5 29.5 Q15.8 28.6 15.5 26 Z" fill="#58B592"/>' +
      '<path d="M38 15.5 Q45 16.5 49 22.5 Q44.5 24 40.5 20.5 Z" fill="#58B592"/>' +
      '<path d="M37.5 42 Q43.5 38 50.5 40.5 Q49 47.5 42.5 50.5 Q37 49 37.5 42 Z" fill="#58B592"/>' +
      '<path d="M17.5 41.5 Q20.5 40.5 22.5 43" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="32" cy="32" r="21" fill="none" stroke="' + INK + '" stroke-width="2"/>' + face(31, 32.5, 5)],
    "ba-mat": ["Bạn ba mắt",
      '<path d="M14.5 44 C12.5 30 20 16.5 32 16.5 C44 16.5 51.5 30 49.5 44 C48.5 50 44 52 40.5 50 C37.5 53.5 34.5 53.5 32 50.5 C29.5 53.5 26.5 53.5 23.5 50 C20 52 15.5 50 14.5 44 Z"' + st("#b07cff") + "/>" +
      ['<circle cx="23.5" cy="33" r="4.4"', '<circle cx="32" cy="26.5" r="5"', '<circle cx="40.5" cy="33" r="4.4"'].map(function (c) { return c + st("#fff", ' stroke-width="1.6"') + "/>"; }).join("") +
      '<circle cx="24.2" cy="33.6" r="2.2" fill="' + INK + '"/><circle cx="32.6" cy="27.2" r="2.5" fill="' + INK + '"/><circle cx="41.2" cy="33.6" r="2.2" fill="' + INK + '"/>' +
      '<path d="M26.5 40.5 q5.5 5.6 11 0" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/><path d="M30.6 42.7 h3.4 v2.2 h-3.4 z" fill="#fff"/>' +
      cheeks(18.5, 45.5, 40)],
    "thien-thach": ["Thiên thạch",
      '<path d="M14 34 L16 22.5 L26 14.5 L40 15 L49 23.5 L50.5 37.5 L43 49 L28.5 51 L17 45 Z"' + st("#b39b88", ' stroke-width="2.2"') + "/>" +
      '<circle cx="21.5" cy="25.5" r="3.2" fill="#8f7a69"/><circle cx="44" cy="40.5" r="3.6" fill="#8f7a69"/><circle cx="30" cy="46" r="2.1" fill="#8f7a69"/><circle cx="41" cy="21.5" r="1.6" fill="#8f7a69"/>' +
      face(31.5, 32, 5)]
  };
  var KEYS = Object.keys(ART);
  /* D49: id của máy chủ → hình. Thứ tự cố định – KHÔNG sắp xếp lại. */
  var ID_KEY = {
    av01: "sao-tho", av02: "ten-lua", av03: "ngoai-hanh-tinh", av04: "phi-hanh-gia", av05: "mat-trang", av06: "ngoi-sao", av07: "sao-choi", av08: "dia-bay",
    av09: "robot", av10: "mat-troi", av11: "bach-tuoc", av12: "ca-voi", av13: "ve-tinh", av14: "trai-dat", av15: "ba-mat", av16: "thien-thach"
  };
  var IDS = Object.keys(ID_KEY), KEY_ID = {};
  IDS.forEach(function (id) { KEY_ID[ID_KEY[id]] = id; });
  var BADGE = '<circle cx="32" cy="32" r="30" fill="#222b6e" stroke="#fff" stroke-width="3"/><circle cx="13.5" cy="21" r="1" fill="#fff" opacity=".7"/><circle cx="51" cy="48" r=".9" fill="#fff" opacity=".6"/>';
  var NONE = '<text x="32" y="41" text-anchor="middle" font-size="26" font-weight="800" fill="#aab2ea" font-family="Baloo 2, sans-serif">?</text>';
  function norm(id) {
    var k = String(id == null ? "" : id).trim().toLowerCase();
    if (!k) return null;
    if (ID_KEY[k]) return k;
    if (/^av\d$/.test(k) && ID_KEY["av0" + k.slice(2)]) return "av0" + k.slice(2);   // "av3" → "av03"
    return KEY_ID[k] || null;                                                           // tên hình cũ của bản mẫu
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, ""); }

  var A = {
    ids: IDS.slice(),
    list: IDS.map(function (id) { return { id: id, key: ID_KEY[id], name: ART[ID_KEY[id]][0] }; }),
    norm: norm,
    has: function (id) { return !!norm(id); },
    nameOf: function (id) { var n = norm(id); return n ? ART[ID_KEY[n]][0] : ""; },
    /* id lạ / chưa có → huy hiệu trống có dấu ? nhỏ (không vỡ màn) */
    svg: function (id, title) {
      var n = norm(id), body = n ? ART[ID_KEY[n]][1] : NONE;
      return '<svg class="av-svg" viewBox="0 0 64 64" ' + (title ? 'role="img" aria-label="' + esc(title) + '"' : 'aria-hidden="true"') + ">" + BADGE + body + "</svg>";
    },
    random: function () { return IDS[Math.floor(Math.random() * IDS.length)]; }
  };
  root.AVATARS = A;
})(typeof window !== "undefined" ? window : globalThis);
