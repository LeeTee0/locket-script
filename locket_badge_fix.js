// locket_badge_fix.js - Fix nut gat Gold Badge tu tat
(function () {
  var url = ($request && $request.url) ? $request.url : "";
  var status = ($response && $response.status) ? $response.status : 200;

  // Loc header tranh loi cat cut body
  var srcH = ($response && $response.headers) ? $response.headers : {};
  var headers = {};
  var dropH = ["etag", "cache-control", "content-length", "content-encoding", "alt-svc"];
  var keys = Object.keys(srcH);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (dropH.indexOf(k.toLowerCase()) === -1) headers[k] = srcH[k];
  }
  headers["Cache-Control"] = "no-cache, no-store, max-age=0";

  var o = {};
  try {
    o = JSON.parse(($response && $response.body) ? $response.body : "{}") || {};
  } catch (e) {
    o = {};
  }

  // Mac dinh giu ON, chi doi sang OFF neu ban chu dong tat
  var wantBadge = $persistentStore.read("locket_gold_badge_on") !== "false";

  if (url.indexOf("changeProfileInfo") !== -1) {
    try {
      var reqBody = ($request && $request.body) ? JSON.parse($request.body) : null;
      if (reqBody && reqBody.data && typeof reqBody.data.badge !== "undefined") {
        wantBadge = !!reqBody.data.badge;
        $persistentStore.write(wantBadge ? "true" : "false", "locket_gold_badge_on");
      }
    } catch (e) {}

    // Ep trang thai 200 neu server tra ve loi tu choi quyen Gold
    if (status === 400 || status === 403) status = 200;
    if (!o.result || typeof o.result !== "object") o.result = {};
    o.result.status = 200;
    if (o.result.errors) delete o.result.errors;
    if (!o.result.data || typeof o.result.data !== "object") o.result.data = {};
    o.result.data.badge = wantBadge ? "locket_gold" : null;
  }

  // Khi app tai lai ho so -> giu nguyen badge thay vi bi server ghi de thanh null
  if (url.indexOf("fetchUser") !== -1 || url.indexOf("getAccountInfo") !== -1) {
    if (o.result && o.result.data && typeof o.result.data === "object") {
      o.result.data.badge = wantBadge ? "locket_gold" : null;
    } else if (o.data && typeof o.data === "object") {
      o.data.badge = wantBadge ? "locket_gold" : null;
    }
  }

  $done({ status: status, headers: headers, body: JSON.stringify(o) });
})();
