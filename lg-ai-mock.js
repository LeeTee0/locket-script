// lg-ai-mock.js - tra anh goc de flow filter khong fail
var req = {};
try { req = JSON.parse($request.body || "{}"); } catch (e) {}
var d = (req && req.data) || req || {};
var img = d.image_url || d.imageUrl || "";
if (!img) { $done({}); } else {
  var o = { result: { status: 200, image_url: img, filtered_image_url: img,
    transformed_image_url: img, url: img,
    data: { image_url: img, filtered_image_url: img, transformed_image_url: img, url: img } } };
  $done({ status: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
}
