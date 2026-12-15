// lg-badge-v2.js - bat badge/gold tren response api.locketcamera.com
// Chi chay tren endpoint profile/user, tranh chay tren moi response
var u = $request.url || "";
if (!/\/(users?|profile|me|account)(\/|$|\?)/i.test(u)) {
  $done({});
  return;
}

var o = null;
try { o = JSON.parse($response.body || ""); } catch (e) {}
if (!o || typeof o !== "object") { $done({}); }
else {
  var hit = 0;
  var GOLD  = /^(is_?)?(gold|premium|vip|pro|paid)(_?user|_?member|_?enabled)?$/i;
  var GOLD2 = /^is_?(gold|premium|vip|pro)/i;
  var VER   = /^(is_?)?(verified|verification)(_?badge|_?user)?$/i;
  var BADGE = /^(profile_?|user_?)?badge(_?type|_?id|_?name)?$/i;
  var PLAN  = /^(subscription|membership|plan|tier)(_?type|_?name|_?level)?$/i;
  var LOCK  = /^(requires?_?gold|gold_?required|is_?locked)$/i;
  var BLUR  = /^(is_?)?(blur|blurred)$/i;
  // Bo chuoi rong: chi doi khi gia tri la none/free/basic/standard/default
  var FREE  = /^(none|free|basic|standard|default)$/i;

  function walk(n) {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { for (var i = 0; i < n.length; i++) walk(n[i]); return; }
    for (var k in n) {
      var v = n[k];
      if (v !== null && typeof v === "object") { walk(v); continue; }
      if (typeof v === "boolean" || v === null) {
        if (GOLD.test(k) || GOLD2.test(k) || VER.test(k)) {
          if (v !== true) { n[k] = true; hit++; }
        } else if (LOCK.test(k) || BLUR.test(k)) {
          if (v !== false) { n[k] = false; hit++; }
        }
      } else if (typeof v === "string") {
        // Chi doi khi field la badge/plan VA gia tri la free/none/basic/standard/default
        if ((BADGE.test(k) || PLAN.test(k)) && v !== "" && FREE.test(v)) {
          n[k] = "gold"; hit++;
        }
      }
    }
  }

  walk(o);
  if (hit) $done({ body: JSON.stringify(o) }); else $done({});
}
