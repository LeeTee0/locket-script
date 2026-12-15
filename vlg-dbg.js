var h = $response ? ($response.headers || {}) : ($request.headers || {});
var host = ($request.url || "").split("/")[2] || "";
var ct = h["Content-Type"] || h["content-type"] || "-";
var body = $response ? ($response.body || "") : "";
var head = body.slice(0, 120).replace(/\n/g, " ");
$notification.post(
  (($response ? "RES" + $response.status : "REQ") + " ct=" + ct + " " + host).slice(0, 90),
  ($request.url || "").slice(0, 100),
  "len=" + body.length + " | " + head
);
$done({});
