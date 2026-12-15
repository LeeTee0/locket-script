var u = $request.url || "";
var p = u.split("/").slice(3).join("/");

if (!$response) {
  $notification.post("REQ", p.slice(0, 110), u.split("/")[2]);
  $done({});
} else {
  var o = {};
  try { o = JSON.parse($response.body || ""); } catch (e) {}
  var keys = Object.keys(o).join(",");
  var sub = JSON.stringify(
    o.subscription || o.subscriptions || o.is_gold || o.gold ||
    o.subscription_status || o.is_premium || "-"
  );
  $notification.post(
    ("RES" + $response.status + " " + p).slice(0, 60),
    keys.slice(0, 120),
    sub.slice(0, 220)
  );
  $done({});
}
