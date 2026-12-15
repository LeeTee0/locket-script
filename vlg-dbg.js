// Thawngs probe - log moi host, ca request lan response
var h = $response ? ($response.headers || {}) : ($request.headers || {});
var host = ($request.url || "").split("/")[2] || "";
var ct = h["Content-Type"] || h["content-type"] || "-";
var body = $response ? ($response.body || "") : "";
var head = body.slice(0, 160).replace(/\n/g, " ");
$notification.post(
  ($response ? "RES " + $response.status : "REQ") + " " + host,
  ($request.url || "").slice(0, 100),
  "ct=" + ct + " len=" + body.length + " | " + head
);
$done({});
