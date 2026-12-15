// lg-ai-mock.js - mock tai cho, khong phu thuoc backend
var u = $request.url, body = $request.body || "";
function j(o) {
  $done({ status: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
}

if (/generateFilteredImage|applyFilter|aiFilter/.test(u)) {
  var d = {};
  try { d = JSON.parse(body); } catch (e) {}
  d = d.data || d;
  var img = d.image_url || d.imageUrl || "";
  if (!img) { $done({}); }
  else j({ result: { status: 200, image_url: img, filtered_image_url: img,
    transformed_image_url: img, url: img,
    data: { image_url: img, filtered_image_url: img, transformed_image_url: img, url: img } } });
} else {
  $done({});   // getFilters / createFilter / generateFilter / changeProfileInfo: cho di tiep
}
