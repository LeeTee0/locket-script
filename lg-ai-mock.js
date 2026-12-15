// lg-ai-mock-v2.js - trả về ảnh đã xử lý tương ứng với filter
// Cách dùng: thay script-path của lg_ai thành file này
// Cần: bạn tự chuẩn bị ảnh đã xử lý và URL tương ứng

var u = $request.url;
var body = $request.body || "";

function j(o) {
  $done({
    status: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(o)
  });
}

// ===== BẢNG ÁNH XẠ FILTER → URL ẢNH ĐÃ XỬ LÝ =====
// Bạn sửa bảng này: key là filterId/prompt, value là URL ảnh đã xử lý
var FILTER_MAP = {
  "stk_rose_flower": "https://example.com/anh-hoa-hong.jpg",
  "stk_shrek_ogre": "https://example.com/anh-shrek.jpg",
  "stk_superhero_cape": "https://example.com/anh-sieu-anh-hung.jpg",
  "stk_watercolor_art": "https://example.com/anh-mau-nuoc.jpg",
  "stk_minecraft": "https://example.com/anh-minecraft.jpg"
  // Thêm các filter khác tương tự
};

// ===== KHÔNG CẦN SỬA PHẦN DƯỚI =====

if (/generateFilteredImage|applyFilter|aiFilter/.test(u)) {
  var d = {};
  try {
    d = JSON.parse(body);
  } catch (e) {}

  d = d.data || d;

  // Lấy filterId hoặc prompt từ request
  var filterId = d.filterId || d.filter_id || d.filter || d.style || "";
  var prompt = d.prompt || "";

  // Tìm URL ảnh đã xử lý tương ứng
  var processedUrl = "";

  // Ưu tiên tìm theo filterId
  if (filterId && FILTER_MAP[filterId]) {
    processedUrl = FILTER_MAP[filterId];
  } else if (prompt) {
    // Nếu không có filterId, tìm theo prompt (so khớp tương đối)
    for (var key in FILTER_MAP) {
      if (prompt.toLowerCase().indexOf(key.toLowerCase()) !== -1) {
        processedUrl = FILTER_MAP[key];
        break;
      }
    }
  }

  // Nếu tìm thấy URL ảnh đã xử lý, trả về URL đó
  if (processedUrl) {
    j({
      result: {
        status: 200,
        image_url: processedUrl,
        filtered_image_url: processedUrl,
        transformed_image_url: processedUrl,
        url: processedUrl,
        data: {
          image_url: processedUrl,
          filtered_image_url: processedUrl,
          transformed_image_url: processedUrl,
          url: processedUrl
        }
      }
    });
  } else {
    // Không tìm thấy filter tương ứng → trả về ảnh gốc (hoặc bỏ qua)
    var img = d.image_url || d.imageUrl || "";
    if (!img) {
      $done({});
    } else {
      j({
        result: {
          status: 200,
          image_url: img,
          filtered_image_url: img,
          transformed_image_url: img,
          url: img,
          data: {
            image_url: img,
            filtered_image_url: img,
            transformed_image_url: img,
            url: img
          }
        }
      });
    }
  }
} else {
  // getFilters / createFilter / generateFilter / changeProfileInfo → cho đi tiếp
  $done({});
}
