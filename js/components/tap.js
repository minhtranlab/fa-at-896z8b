/* Loại câu "tap": chạm vào hình đúng (hình to, có thể chọn nhiều nếu multiple:true). value: "c" hoặc ["a","c"] */
(function () {
  QTypes.tap = {
    render: function (q, host, saved, opts) { return QTypes._cards(q, host, saved, opts || {}, "tap"); },
    format: function (q, v) {
      var ids = Array.isArray(v) ? v : [v];
      return ids.map(function (id) {
        var i = -1; (q.choices || []).forEach(function (c, k) { if (c.id === id) i = k; });
        return i < 0 ? "—" : "Hình " + QTypes._letter(i);
      }).join(", ");
    }
  };
})();
