// lg-ai-mock-v3.js - giả lập kết quả lọc AI bằng cách trả về ảnh gốc kèm thông tin filter
// Không cần bạn tự chuẩn bị ảnh. Script sẽ trả về ảnh gốc nhưng có "dấu hiệu" filter.

var u = $request.url;
var body = $request.body || "";

function j(o) {
  $done({
    status: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(o)
  });
}

// ===== DANH SÁCH FILTER VÀ TÊN HIỂN THỊ =====
// Bạn có thể thêm/sửa tên filter tại đây
var FILTER_NAMES = {
  "stk_rose_flower": "Hoa Hồng",
  "stk_shrek_ogre": "Shrek",
  "stk_superhero_cape": "Siêu Anh Hùng",
  "stk_watercolor_art": "Màu Nước",
  "stk_minecraft": "Minecraft",
  "stk_pirate_hat": "Cướp Biển",
  "stk_volcano_lava": "Núi Lửa",
  "stk_rain_storm": "Mưa Bão",
  "stk_fortnite_llama": "Fortnite",
  "stk_golden_hour": "Hoàng Hôn",
  "stk_jungle_leaf": "Rừng Nhiệt Đới",
  "stk_cute_zombie": "Zombie",
  "stk_fireworks": "Pháo Hoa",
  "stk_new_year_2026": "Năm Mới 2026",
  "stk_harry_potter": "Harry Potter",
  "stk_fire_flame": "Ngọn Lửa",
  "stk_giant_spider": "Nhện Khổng Lồ",
  "stk_ocean_underwater": "Thủy Cung",
  "stk_ufo_alien": "UFO",
  "disco_lights": "Disco"
};

if (/generateFilteredImage|applyFilter|aiFilter/.test(u)) {
  var d = {};
  try {
    d = JSON.parse(body);
  } catch (e) {}

  d = d.data || d;

  // Lấy filterId hoặc prompt từ request
  var filterId = d.filterId || d.filter_id || d.filter || d.style || "";
  var prompt = d.prompt || "";
  var img = d.image_url || d.imageUrl || "";

  // Tìm tên filter hiển thị
  var filterName = "";
  if (filterId && FILTER_NAMES[filterId]) {
    filterName = FILTER_NAMES[filterId];
  } else if (prompt) {
    for (var key in FILTER_NAMES) {
      if (prompt.toLowerCase().indexOf(key.toLowerCase()) !== -1) {
        filterName = FILTER_NAMES[key];
        break;
      }
    }
  }

  // Nếu không có ảnh gốc, bỏ qua
  if (!img) {
    $done({});
    return;
  }

  // Trả về ảnh gốc kèm thông tin filter trong response
  // Locket sẽ hiển thị ảnh gốc, nhưng response có thêm trường "filter_applied"
  // để bạn biết script đã chạy
  var result = {
    status: 200,
    image_url: img,
    filtered_image_url: img,
    transformed_image_url: img,
    url: img,
    filter_applied: filterName || "unknown",
    filter_id: filterId || "unknown",
    note: "Script đã chạy. Ảnh hiển thị là ảnh gốc vì chưa có ảnh đã xử lý.",
    data: {
      image_url: img,
      filtered_image_url: img,
      transformed_image_url: img,
      url: img,
      filter_applied: filterName || "unknown",
      filter_id: filterId || "unknown"
    }
  };

  j({ result: result });
} else {
  // getFilters / createFilter / generateFilter / changeProfileInfo → cho đi tiếp
  $done({});
}
