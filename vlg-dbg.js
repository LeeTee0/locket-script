// Thawngs Locket Gold - debug key reader
var u = $request.url || "";
var b = $response.body || "";
$notification.post("Locket " + $response.status, u.slice(0, 90), b.slice(0, 380));
$done({});
