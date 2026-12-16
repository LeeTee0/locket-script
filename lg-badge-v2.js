// lg-badge-v2.js - Fixed IIFE, camelCase endpoint matching & null-safe JSON patching
(function () {
  var u = (typeof $request !== "undefined" && $request && $request.url) ? $request.url : "";
  if (!/\/(fetch|get|update)?(users?|profile|me|account)(v\d+)?(\/|$|\?)/i.test(u)) {
    return $done({});
  }

  var raw = (typeof $response !== "undefined" && $response && $response.body) ? $response.body : "";
  if (!raw) return $done({});

  var o = null;
  try {
    o = JSON.parse(raw);
  } catch (e) {
    return $done({});
  }

  if (!o || typeof o !== "object") return $done({});

  var hit = 0;
  var GOLD  = /^(is_?)?(gold|premium|vip|pro|paid)(_?user|_?member|_?enabled)?$/i;
  var GOLD2 = /^is_?(gold|premium|vip|pro)/i;
  var VER   = /^(is_?)?(verified|verification)(_?badge|_?user)?$/i;
  var BADGE = /^(profile_?|user_?)?badge(_?type|_?id|_?name)?$/i;
  var PLAN  = /^(subscription|membership|plan|tier)(_?type|_?name|_?level)?$/i;
  var LOCK  = /^(requires?_?gold|gold_?required|is_?locked)$/i;
  var BLUR  = /^(is_?)?(blur|blurred)$/i;
  var FREE  = /^(none|free|basic|standard|default)$/i;

  function walk(n) {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) {
      for (var i = 0; i < n.length; i++) walk(n[i]);
      return;
    }
    var keys = Object.keys(n);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      var v = n[k];
      if (v !== null && typeof v === "object") {
        walk(v);
        continue;
      }
      // Chỉ đổi các khóa boolean thực sự, giữ nguyên null để tránh lỗi decode trên iOS
      if (typeof v === "boolean") {
        if (GOLD.test(k) || GOLD2.test(k) || VER.test(k)) {
          if (v !== true) { n[k] = true; hit++; }
        } else if (LOCK.test(k) || BLUR.test(k)) {
          if (v !== false) { n[k] = false; hit++; }
        }
      } else if (typeof v === "string") {
        if ((BADGE.test(k) || PLAN.test(k)) && v !== "" && FREE.test(v)) {
          n[k] = "gold"; hit++;
        }
      }
    }
  }

  walk(o);
  if (hit > 0) {
    $done({ body: JSON.stringify(o) });
  } else {
    $done({});
  }
})();
