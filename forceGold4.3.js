/***********************************************
> Locket Gold Video & Remote Config Unlocker
> Quay video 15s, tải video từ thư viện, cắt ghép 15s
> Mở khóa Gold, AI Filter, Custom Captions & Khung viền VIP
> Tác giả: Lee Quang Thang (Thawngs)
> Fix v4.4: vá RevenueCat (giữ Gold không bị tắt), entitlement gold, ETag
***********************************************/

(function () {
  var reqUrl = (typeof $request !== "undefined" && $request && $request.url) ? $request.url : "";

  // ============================================================
  // HTTP-REQUEST mode: xóa toàn bộ header cache/304
  // ============================================================
  if (typeof $response === "undefined" || $response === null) {
    var reqHeaders = (typeof $request !== "undefined" && $request && $request.headers) ? Object.assign({}, $request.headers) : {};
    var kill = [
      "If-None-Match", "if-none-match", "If-Modified-Since", "if-modified-since",
      "x-goog-if-none-match", "X-Goog-If-None-Match",
      "x-revenuecat-etag", "X-RevenueCat-ETag",
      "If-Range", "if-range"
    ];
    for (var ki = 0; ki < kill.length; ki++) delete reqHeaders[kill[ki]];
    var reqResult = { headers: reqHeaders };
    if (typeof $request !== "undefined" && $request && $request.body) {
      reqResult.body = $request.body;
    }
    $done(reqResult);
    return;
  }

  // ============================================================
  // HTTP-RESPONSE mode
  // ============================================================
  var rawBody = ($response && $response.body) || "";

  var isRevenueCat = /api\.revenuecat\.com|\/v1\/subscribers|\/v1\/receipts|\/v1\/offerings/.test(reqUrl);
  var isRemoteConfig = /firebaseremoteconfig|locket-4252a/.test(reqUrl);

  if (!isRevenueCat && !isRemoteConfig) {
    $done({});
    return;
  }

  var obj = null;
  try {
    obj = JSON.parse(rawBody);
  } catch (e) {
    obj = null;
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    obj = {};
  }

  // ============================================================
  // HẰNG SỐ GOLD (dùng chung cho cả 2 nhánh)
  // ============================================================
  var EXP = "2026-12-31T10:10:14Z";
  var PUR = "2026-12-14T10:10:14Z";
  var MGMT = "https://apps.apple.com/account/subscriptions";
  var RDMS = Date.now();
  var TXID = "2100001108724193";

  var platform = "";
  if (typeof $request !== "undefined" && $request && $request.headers) {
    platform = String($request.headers["X-Platform"] || $request.headers["x-platform"] || "");
  }
  var STORE = (platform.toLowerCase().indexOf("android") >= 0) ? "play_store" : "app_store";
  if (STORE === "play_store") MGMT = "https://play.google.com/store/account/subscriptions";

  // ============================================================
  // BƠM GOLD + AI VÀO SUBSCRIBER (chạy cho cả Remote Config & RevenueCat)
  // ============================================================
  var S = (obj.subscriber && typeof obj.subscriber === "object" && !Array.isArray(obj.subscriber))
    ? obj.subscriber
    : (obj.subscriber = {});

  function makeSub(prodId) {
    return {
      auto_resume_date: null,
      is_sandbox: false,
      ownership_type: "PURCHASED",
      billing_issues_detected_at: null,
      management_url: MGMT,
      period_type: "normal",
      expires_date: EXP,
      grace_period_expires_date: null,
      refunded_at: null,
      unsubscribe_detected_at: null,
      original_purchase_date: PUR,
      purchase_date: PUR,
      store: STORE,
      store_transaction_id: TXID,
      display_name: prodId,
      product_identifier: prodId,
      product_plan_identifier: prodId
    };
  }

  // Product Gold — phủ các biến thể đặt tên phổ biến
  var goldProds = [
    "com.locket.Locket.Gold.Yearly",
    "com.locket.Locket.Gold.Annual",
    "com.locket.Locket.Gold.Monthly",
    "com.locket.Locket.Gold.Weekly",
    "com.locket.Locket.Gold.Lifetime",
    "com.locket.Locket.Premium.Yearly",
    "com.locket.Locket.Premium.Monthly",
    "com.locket.Locket.Premium",
    "com.locket.Locket.Gold",
    "com.locket.Locket.Subscription",
    "locket_gold",
    "gold"
  ];

  // Product AI Filter
  var aiProds = [
    "com.locket.Locket.AILooks",
    "com.locket.Locket.AIFilters",
    "com.locket.Locket.CustomFilterPack",
    "com.locket.Locket.FilterCredits",
    "com.locket.Locket.FilterCredits_100",
    "com.locket.Locket.FilterPack_Unlimited"
  ];

  S.subscriptions = S.subscriptions || {};
  S.non_subscriptions = S.non_subscriptions || {};

  function injectProds(list) {
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      S.subscriptions[id] = Object.assign({}, S.subscriptions[id] || {}, makeSub(id));
      S.non_subscriptions[id] = [{
        id: TXID,
        is_sandbox: false,
        original_purchase_date: PUR,
        purchase_date: PUR,
        store: STORE,
        store_transaction_id: TXID
      }];
    }
  }
  injectProds(goldProds);
  injectProds(aiProds);

  // Entitlement — đây là thứ app dùng để bật/tắt Gold, badge, 15s, AI Filter
  var entKeys = [
    "gold", "Gold", "GOLD", "premium", "Premium", "pro", "Pro",
    "locket_gold", "LocketGold", "all_access", "allAccess", "gold_entitlement",
    "unlimited", "vip", "VIP",
    "ai_looks", "ai_look", "custom_filters", "custom_filter", "allows_custom_filters",
    "ai_filters", "ai_filter", "generative_filters", "filter_generation",
    "unlimited_custom_filters", "ai_credits", "credits", "filter_credits"
  ];
  var entBase = {
    expires_date: EXP,
    grace_period_expires_date: null,
    original_purchase_date: PUR,
    purchase_date: PUR,
    product_identifier: goldProds[0],
    product_plan_identifier: goldProds[0],
    ownership_type: "PURCHASED",
    store: STORE,
    store_transaction_id: TXID
  };
  S.entitlements = S.entitlements || {};
  for (var e = 0; e < entKeys.length; e++) {
    S.entitlements[entKeys[e]] = Object.assign({}, S.entitlements[entKeys[e]] || {}, entBase);
  }

  // Attribute — vài bản app đọc cờ Gold từ đây
  var _A = S.subscriber_attributes = S.subscriber_attributes || {};
  var attrs = {
    gold: "true",
    is_gold: "true",
    isGold: "true",
    premium: "true",
    subscription_active: "true",
    gold_badge: "true",
    gold_badge_enabled: "true",
    profile_badge: "true",
    profile_badge_visible: "true",
    video_max_duration: "15.0",
    longer_video: "true",
    ai_filter_enabled: "true",
    custom_filter_enabled: "true",
    ai_filters: "true",
    custom_filters: "true",
    custom_filter_credits: "9999",
    ai_filter_credits: "9999",
    filter_generation_credits: "9999",
    filter_pack_unlimited: "true",
    ai_looks_unlocked: "true",
    custom_filters_unlocked: "true",
    unlimited_generation: "true"
  };
  for (var a in attrs) _A[a] = { value: attrs[a], updated_at_ms: RDMS };

  if (isRevenueCat) {
    obj.request_date = new Date().toISOString();
  }

  // ============================================================
  // CHỈ REMOTE CONFIG: phần cấu hình giao diện/tính năng
  // ============================================================
  if (isRemoteConfig) {

    obj.state = "UPDATE";
    obj.templateVersion = Date.now().toString();
    obj.entries = obj.entries || {};
    obj.entries.cache_ttl_seconds = "0";
    obj.entries.client_cache_ttl_sec = "0";

    obj.Attention = "Bản quyền cấu hình Locket Gold 15s thuộc về Lee Quang Thắng";

    // ---------- 1. FEATURE GATES / PAYWALL ----------
    var gates = {
      gold: "enabled",
      premium: "enabled",
      gold_badge: "enabled",
      profile_gold_badge: "enabled",
      gold_features: "enabled",
      unlimited_video: "enabled",
      ai_filter_free: "enabled",
      app_icon_picker: "enabled",
      appIconPicker: "enabled",
      camera_roll: "enabled",
      cameraRoll: "enabled",
      camera_theme: "enabled",
      cameraTheme: "enabled",
      camera_filter_sheet: "enabled",
      cameraFilterSheet: "enabled",
      camera_filters: "enabled",
      cameraFilters: "enabled",
      custom_filters: "enabled",
      customFilters: "enabled",
      allows_custom_filters: "enabled",
      allowsCustomFilters: "enabled",
      custom_filter_generation: "enabled",
      customFilterGeneration: "enabled",
      ai_looks: "enabled",
      aiLooks: "enabled",
      ai_filters: "enabled",
      aiFilters: "enabled",
      ai_generation: "enabled",
      aiGeneration: "enabled",
      create_look: "enabled",
      createLook: "enabled",
      create_looks: "enabled",
      createLooks: "enabled",
      generative_filters: "enabled",
      generativeFilters: "enabled",
      generative_ai: "enabled",
      generativeAi: "enabled",
      prompt_filters: "enabled",
      promptFilters: "enabled",
      custom_appearance: "enabled",
      customAppearance: "enabled",
      makeover: "enabled",
      makeoverEnabled: "enabled",
      verified_badge: "enabled",
      verifiedBadge: "enabled",
      locket_views: "enabled",
      locketViews: "enabled",
      long_captions: "enabled",
      longCaptions: "enabled",
      longer_video: "enabled",
      longerVideo: "enabled",
      longer_videos: "enabled",
      longerVideos: "enabled",
      video_recording: "enabled",
      videoRecording: "enabled",
      video_upload: "enabled",
      videoUpload: "enabled",
      camera_roll_video: "enabled",
      cameraRollVideo: "enabled",
      unlimited_friends: "enabled",
      unlimitedFriends: "enabled",
      priority_support: "enabled",
      prioritySupport: "enabled",
      profile_badge: "enabled",
      profileBadge: "enabled",
      remove_ads: "enabled",
      removeAds: "enabled",
      video: "enabled",
      custom_widget_frames: "enabled",
      customWidgetFrames: "enabled",
      streak_recovery: "enabled",
      streakRecovery: "enabled",
      holiday_effects: "enabled",
      holidayEffects: "enabled",
      holiday_filters: "enabled",
      holidayFilters: "enabled",
      holiday_moments: "enabled",
      holidayMoments: "enabled",
      view_holiday_moments: "enabled",
      viewHolidayMoments: "enabled",
      can_view_holiday_effects: "enabled",
      canViewHolidayEffects: "enabled",
      seasonal_effects: "enabled",
      seasonalEffects: "enabled",
      seasonal_frames: "enabled",
      seasonalFrames: "enabled",
      view_all_history: "enabled",
      viewAllHistory: "enabled",
      past_moments: "enabled",
      pastMoments: "enabled",
      all_access: "enabled",
      allAccess: "enabled",
      gold_entitlement: "enabled",
      goldEntitlement: "enabled",
      camera_filter_holidays: "enabled",
      cameraFilterHolidays: "enabled",
      effects: "enabled",
      filter_packs: "enabled",
      filterPacks: "enabled",
      moment_effects: "enabled",
      momentEffects: "enabled",
      moment_reactions_effects: "enabled",
      momentReactionsEffects: "enabled",
      calendar_rewind: "enabled",
      calendarRewind: "enabled",
      locket_yearbook: "enabled",
      locketYearbook: "enabled",
      yearbook: "enabled",
      year_in_review: "enabled",
      yearInReview: "enabled",
      streak_freeze: "enabled",
      streakFreeze: "enabled",
      streak_shields: "enabled",
      streakShields: "enabled",
      unlimited_streak_restores: "enabled",
      unlimitedStreakRestores: "enabled",
      ghost_mode: "enabled",
      ghostMode: "enabled",
      stealth_views: "enabled",
      stealthViews: "enabled",
      incognito_views: "enabled",
      incognitoViews: "enabled",
      music_caption_full_preview: "enabled",
      musicCaptionFullPreview: "enabled",
      music_caption_lyrics: "enabled",
      musicCaptionLyrics: "enabled",
      camera_hdr: "enabled",
      cameraHdr: "enabled",
      camera_stabilization: "enabled",
      cameraStabilization: "enabled",
      fps_60: "enabled",
      fps60: "enabled",
      debug_menu: "enabled",
      debugMenu: "enabled",
      developer_mode: "enabled",
      developerMode: "enabled",
      celebrity_inbox: "enabled",
      celebrityInbox: "enabled",
      conversation_drafts: "enabled",
      conversationDrafts: "enabled",
      user_data_export: "enabled",
      userDataExport: "enabled",
      username_suggestions: "enabled",
      usernameSuggestions: "enabled"
    };
    obj.entries.feature_gates = JSON.stringify(gates);
    obj.entries.feature_gates_override = JSON.stringify(gates);

    obj.entries.upsell_features = JSON.stringify({
      app_icon_picker: true,
      camera_roll: true,
      camera_theme: true,
      locket_views: true,
      remove_ads: true,
      custom_widget_frames: true,
      holiday_effects: false,
      holiday_filters: false,
      filters: false,
      camera_filters: false
    });

    // Paywall: đẩy ra xa + tắt banner để không nhảy Gold/không tự tắt toggle
    obj.entries.paywall_presentation_config = JSON.stringify({
      uid: "paywall_testflight",
      onboarding: false,
      after_sent_moment: false,
      on_foreground: false,
      interval: 999999999,
      profile_banner: false
    });
    obj.entries.history_gold_upsell_slot_config = JSON.stringify({
      appearance_probability: 0,
      uid: "disabled",
      show_first_probability: 0,
      first_slot_position: 999999,
      interval: 999999
    });

    Object.assign(obj.entries, {
      gold_enabled: "true",
      is_gold: "true",
      isGold: "true",
      premium_enabled: "true",
      subscription_active: "true",
      is_subscribed: "true",
      gold_badge_enabled: "true",
      gold_badge_visible: "true",
      gold_badge_toggle_enabled: "true",
      show_gold_badge: "true",
      profile_badge_visible: "true",
      profile_badge_enabled: "true",
      gold_badge_requires_gold: "false",
      upsell_enabled: "false",
      show_paywall: "false",
      paywall_enabled: "false",

      holiday_effects_enabled: "true",
      holiday_filters_enabled: "true",
      holiday_moments_enabled: "true",
      camera_filter_holidays_enabled: "true",
      can_view_holiday_effects: "true",
      view_holiday_moments: "true",
      camera_filters_enabled: "true",
      camera_filter_sheet_enabled: "true",
      allows_custom_filters: "true",
      show_filter_button: "true",
      custom_filters_enabled: "true",
      custom_filters_unlocked: "true",
      custom_filter_quota: "9999",
      custom_filters_max_per_day: "9999",
      unlimited_custom_filters: "true",
      ai_filters_enabled: "true",
      ai_looks_enabled: "true",
      create_look_enabled: "true",
      create_looks_enabled: "true",
      generative_filters_enabled: "true",
      makeover_enabled: "true",
      custom_appearance_enabled: "true",
      share_history_prompt_enabled: "false",
      ai_filter_requires_gold: "false",
      filter_generation_requires_gold: "false",
      longer_video_requires_gold: "false",
      camera_roll_video_requires_gold: "false",

      custom_filter_generation_enabled: "true",
      allows_custom_prompts: "true",
      custom_filter_credits: "9999",
      ai_filter_credits: "9999",
      filter_generation_credits: "9999",
      ai_credits: "9999",
      ai_filter_daily_limit: "9999",
      ai_filter_monthly_limit: "9999",
      filter_generation_daily_limit: "9999",
      unlimited_generation: "true",
      filter_generation_enabled: "true",

      feature_discovery_popup_config: JSON.stringify({
        tag: "LOCKET GOLD",
        tag_gradient: true,
        tag_style: "gold_gradient",
        title: "LOCKET GOLD 15S MAX VIP",
        feature_set: [{
          title: "👑 Locket Gold 15s Max VIP",
          body: "Đã kích hoạt Video 15s, AI Filter, Custom Captions & Khung viền VIP | by Nguyễn Ngọc Anh Tú",
          imageURL: "https://i.ibb.co/tPkjxLkt/1792636721373-274634644232052516-3575467034759724149-468456e99a1faab6b5ee65a7a369b8bb.jpg"
        }],
        primary_button_title: "done",
        campaign: "locket_gold_welcome_v5_" + (function () { try { return Date.now().toString(); } catch (e) { return "v5_active"; } })(),
        start_at: "2020-01-01T00:00:00",
        end_at: "2099-12-31T23:59:59",
        use_local_time_zone: true
      }),

      android_subscribe_gold_button_enabled: "false",
      lunar_new_year_app_icon_enabled: "true",
      settings_instagram_url: "https://www.instagram.com/ekaz.nyra",
      settings_tiktok_url: "https://www.tiktok.com/@K4Z3X0R",
      celebrity_inbox_enabled: "true",
      celebrity_vip_qr_redemption_enabled: "true",
      chat_hyperlink_enabled_mode: "always_enabled",
      conversation_drafts_enabled: "true",
      group_contact_invites_enabled: "true",
      groups_onboarding_accept_invite_preview_enabled: "true",
      signup_custom_profile_picture: "true",
      user_data_export_enabled: "true",
      username_suggestions_enabled: "true",
      material_blur: "regular",
      mh_mic_enabled_v16: "true",
      cameraRollSecondaryFlashButtonEnabled: "true",
      qrCodeScanningEnabled: "true",
      longerVideosEnabled: "true",
      livePhotoCaptureEnabled: "true",
      LocketConfigBeta: "true"
    });

    // ---------- 2. CHẶN ADS & TRACKING ----------
    Object.assign(obj.entries, {
      android_photo_quality_balance: "balanced",
      android_upload_use_webp_thumbnail: "true",
      photo_quality_balance: "balanced",
      upload_use_webp_thumbnail: "true",
      year_of_the_horse_icon_enabled: "true",
      history_ads_mode: "off",
      history_ads_prefetch_count: "0",
      history_ads_prefetch_immediate: "false",
      history_ads_prefetch_reroute: "false",
      history_ads_dynamic_insertion: "false",
      history_ads_refresh_prefetch_on_foreground: "false",
      history_ads_floor_price: "0",
      history_ads_floor_price_att: "0",
      history_ad_log_displayed_on_background: "false",
      history_ads_debug_menu: "true",
      sentry_sample_rate: "0",
      sentry_network_tracing: "false",
      sentry_performance_tracking: "false",
      sentry_trace_sample_rate: "0",
      sentry_profiles_sample_rate: "0"
    });

    // ---------- 3. CAMERA / VIDEO / FILTER 15s ----------
    var DUR = 15.0;
    var DURS = "15.0";

    obj.entries.camera = JSON.stringify({
      gold_max_duration: DUR, goldMaxDuration: DUR, max_duration: DUR, maxDuration: DUR,
      video_max_duration: DUR, videoMaxDuration: DUR, video_duration: DUR, videoDuration: DUR,
      max_video_duration: DUR, max_video_length: DUR, video_length_limit: DUR,
      recording_time_limit: DUR, video_recording_limit: DUR,
      ultra_wide: true, ultraWide: true, volume_button: true, volumeButton: true,
      flash_button: true, telephoto: true, srgb: true, lanczos: true,
      hdr: true, hdr_video: true, stabilization: true, fps_60: true,
      filters: true, effects: true, microphone: true, microphone_enabled: true,
      sound_enabled: true, quality_mbps: 0.6, qualityMbps: 0.6,
      requires_gold: false, gold_required: false
    });

    obj.entries.camera_roll = JSON.stringify({
      gold_max_duration: DUR, goldMaxDuration: DUR, video_max_duration: DUR, videoMaxDuration: DUR,
      max_duration: DUR, maxDuration: DUR, trim_max_duration: DUR, trimMaxDuration: DUR,
      camera_roll_max_duration: DUR, camera_roll_video_max_duration: DUR,
      maximum_duration: DUR, maximumDuration: DUR, video_length_limit: DUR,
      max_file_size: 52428800, max_upload_bytes: 52428800, max_size_bytes: 52428800,
      quality_mbps: 0.6, qualityMbps: 0.6, flash_button: true,
      requires_gold: false, gold_required: false
    });

    obj.entries.video_config = JSON.stringify({
      enabled: true, max_duration: 15.0, recording_duration: 15.0,
      longer_videos_duration: 15.0, camera_roll_enabled: true, max_length: 15.0
    });

    obj.entries.android_camera_video_recording = JSON.stringify({
      free: { maximum_duration: 15000, size: 720, file_type: "mp4", video_codec: "h265" },
      gold: { maximum_duration: 15000, size: 1080, file_type: "mp4", video_codec: "h265" }
    });

    Object.assign(obj.entries, {
      live_photos: JSON.stringify({ capture: true, viewing: true, catch_up: true, widget_looping_mode: "never" }),
      camera_filter_config: JSON.stringify({
        allows_custom_filters: true,
        show_filter_button: true,
        sheet_enabled: true,
        open_sheet_immediately: false,
        custom_filters_enabled: true,
        custom_filters_unlocked: true,
        custom_filter_generation_enabled: true,
        allows_custom_prompts: true,
        unlimited_custom_filters: true,
        max_custom_filters: 9999,
        custom_filter_quota: 9999,
        custom_filter_credits: 9999,
        filter_generation_credits: 9999,
        ai_credits: 9999,
        daily_generation_limit: 9999,
        monthly_generation_limit: 9999,
        generation_limit: 9999,
        unlimited_generation: true,
        ai_looks_enabled: true,
        ai_filters_enabled: true,
        generative_filters_enabled: true,
        is_gold_required: false,
        gold_required: false,
        requires_gold: false,
        is_free: true,
        sheet_filters: [
          { title: { en: "Goofy" }, filter_ids: ["okay_wig", "influencer", "looks_maxxing", "toothless", "bye_brows"] },
          { title: { en: "Looks" }, filter_ids: ["bowling_ball", "blonde_bleached", "beard", "bob_cut", "buns", "tatted", "mohawk", "braces"] },
          { title: { en: "Celebrate" }, filter_ids: ["slimed", "princess", "disco_lights", "cash_money", "happy_birthday", "party_hat", "graduation_cap"] },
          { title: { en: "Cute" }, filter_ids: ["cutesy", "sticker_face", "flower_crown", "love_bug", "hearts_eyes", "star_eyes"] },
          { title: { en: "Costumes" }, filter_ids: ["wedding", "cowboy_cowgirl", "giraffe", "clown", "vampire", "zombie", "skull"] },
          { title: { en: "Holidays" }, filter_ids: ["easter_bunney_cutout", "easter_chick_cutout", "bearded", "leprechaun", "lucky_face", "sweet_hearts", "elf_cutout", "santa_cutout", "frosty", "santa_hat", "reindeer_antlers", "pumpkin", "witch_hat", "ghost"] },
          { title: { en: "Accessories" }, filter_ids: ["sunglasses", "mustache", "freckles", "glitter", "cat_ears", "dog_ears", "halo", "devil_horns", "crown", "tiara"] },
          { title: { en: "Styles" }, filter_ids: ["rainbow", "neon_glow", "vintage_film", "sepia", "bw_noir", "dreamy_blur", "soft_focus", "vhs", "polaroid", "y2k", "cyber", "sketch", "cartoon", "anime", "watercolor", "pixel"] }
        ],
        picker_filters: [
          "okay_wig", "influencer", "looks_maxxing", "toothless", "bye_brows",
          "bowling_ball", "blonde_bleached", "beard", "bob_cut", "buns",
          "tatted", "mohawk", "braces", "slimed", "princess",
          "disco_lights", "cash_money", "happy_birthday", "party_hat", "graduation_cap",
          "cutesy", "sticker_face", "flower_crown", "love_bug", "hearts_eyes", "star_eyes",
          "wedding", "cowboy_cowgirl", "giraffe", "clown", "vampire", "zombie", "skull",
          "easter_bunney_cutout", "easter_chick_cutout", "bearded", "leprechaun", "lucky_face",
          "sweet_hearts", "elf_cutout", "santa_cutout", "frosty", "santa_hat",
          "reindeer_antlers", "pumpkin", "witch_hat", "ghost",
          "sunglasses", "mustache", "freckles", "glitter", "cat_ears", "dog_ears",
          "halo", "devil_horns", "crown", "tiara",
          "rainbow", "neon_glow", "vintage_film", "sepia", "bw_noir", "dreamy_blur",
          "soft_focus", "vhs", "polaroid", "y2k", "cyber", "sketch", "cartoon",
          "anime", "watercolor", "pixel"
        ]
      }),
      camera_roll_preview_enabled: "true",
      camera_roll_video_enabled: "true",
      camera_roll_video_upload_enabled: "true",
      internal_camera_roll_video_upload_enabled: "true",
      longer_camera_roll_videos_enabled: "true",
      camera_roll_video_max_duration: DURS,
      camera_roll_max_duration: DURS,
      camera_roll_duration: DURS,
      max_video_duration: DURS,
      video_max_duration: DURS,
      video_max_duration_seconds: "15",
      max_video_length_seconds: "15",
      video_trim_max_duration: DURS,
      trim_max_duration: DURS,
      gold_max_duration: DURS,
      goldMaxDuration: DURS,
      gold_video_duration: DURS,
      longer_video_duration: DURS,
      longer_videos_duration: DURS,
      longer_video_max_duration: DURS,
      longer_videos_max_duration: DURS,
      video_duration: DURS,
      video_record_max_duration: DURS,
      video_record_duration: DURS,
      max_recorded_duration: DURS,
      recording_max_duration: DURS,
      recording_duration: DURS,
      recording_time_limit: DURS,
      maximum_duration: DURS,
      video_maximum_duration: DURS,
      camera_video_maximum_duration: DURS,
      video_recording_maximum_duration: DURS,
      max_file_size: "52428800",
      max_upload_bytes: "52428800",
      video_quality_mbps: "0.9",
      video_sound_enabled: "true",
      microphone_enabled: "true",
      camera_microphone_enabled: "true",
      audio_session_deactivation_enabled: "true",
      zoom_enabled: "true",
      upload_main: "false",
      upload_main_image_quality: "1.0",
      upload_main_image_size: "2160",
      upload_thumbnail_image_quality: "1.0",
      upload_thumbnail_image_size: "1080",
      camera_hdr_enabled: "true",
      camera_stabilization_enabled: "true",
      video_stabilization_enabled: "true",
      high_quality_video_playback: "true"
    });

    // ---------- 4. BẠN BÈ ----------
    Object.assign(obj.entries, {
      max_friends_count: "999999",
      friend_limit_mode: "0",
      soft_friend_limit_threshold_count: "999999",
      show_friend_limit_on_cam: "false",
      signup_max_friends_count: "999999",
      celebrity_inbox_limit: "999999",
      friend_limit_geo_override: JSON.stringify({ experiments: {}, area_code_overrides: {} }),
      new_friends_monitoring_enabled: "true",
      improved_friend_suggestions: "true",
      show_friend_suggestions_by_default: "true",
      emoji_friend_suggestions: "true",
      prompt_contact_permissions_on_search: "true",
      populate_phone_numbers_from_suggest_friends: "true",
      hide_friends_enabled: "true",
      hide_invite_links: "false",
      hide_skip_contacts: "true",
      show_all_contacts: "true",
      show_invite_suggestions: "true",
      show_no_friends_bottom_sheet: "false",
      signup_allow_skip_add_friends: "true",
      allow_any_country_code: "true",
      enable_friend_suggestions: "true",
      enable_mutual_friends: "true",
      allow_friend_requests_from_explore: "true"
    });

    // ---------- 5. MOMENTS / STREAK / CHAT ----------
    try {
      var streak = JSON.parse(obj.entries.streak_config || "{}");
      streak.minimum_recovery_count = 0;
      streak.minimum_display_count = 0;
      streak.streak_freeze_enabled = true;
      streak.unlimited_streak_restores = true;
      streak.grace_period_days = 365;
      streak.recovery_window_days = 365;
      obj.entries.streak_config = JSON.stringify(streak);
    } catch (e) {}

    Object.assign(obj.entries, {
      moment_views_enabled: "true",
      moment_views_v2: "true",
      record_moment_views: "true",
      notify_moment_views: "true",
      get_moment_views_as_cloud_function: "true",
      moment_reactions_v2: "true",
      chat_reactions_enabled: "true",
      conversation_reactions: "true",
      typing_indicators_enabled: "true",
      unsend_message_enabled: "true",
      reply_prototype_enabled: "true",
      messages_integration: "true",
      conversations_enabled: "true",
      fetch_moments_in_conversation: "true",
      hide_chat_button: "false",
      groups_enabled: "true",
      send_to_self_only_mode: "always_enabled",
      time_travel_rewind_v2_enabled: "true",
      calendar_delete_moment_enabled: "true",
      calendar_rewind_enabled: "true",
      locket_yearbook_enabled: "true",
      yearbook_enabled: "true",
      year_in_review_enabled: "true",
      streak_freeze_enabled: "true",
      unlimited_streak_restores: "true",
      streak_grace_period_days: "365",
      streak_restore_without_gold: "true",
      anonymous_views_enabled: "true",
      stealth_views: "true",
      incognito_views_enabled: "true",
      hide_view_receipt: "true",
      music_caption_full_song_preview: "true",
      music_caption_lyrics_enabled: "true",
      audio_messages_enabled: "true",
      voice_messages_enabled: "true",
      voice_caption_enabled: "true",
      longer_audio_captions: "true",
      burst_reactions_enabled: "true",
      reaction_sound_effects: "true",
      custom_reactions_enabled: "true",
      ghost_mode_viewing: "true",
      read_receipts_disabled: "true",
      save_moment_without_watermark: "true",
      export_moment_raw_quality: "true",
      bypass_screenshot_detection: "true",
      stealth_screenshot_capture: "true",
      anti_screenshot_notify: "false",
      allow_screenshot_saving: "true",
      locket_yearbook_story_sharing_encouraged: "true",
      rollcall_enabled: "true",
      rollcall_comment_actions: "true",
      rollcall_profile_button: "true",
      rollcall_prompt_export_after_share: "true",
      rollcall_confirm_skip_tagging: "false",
      rollcall_tap_to_tag_enabled: "false"
    });

    // ---------- 6. WIDGET / UI / KHUNG VIP ----------
    Object.assign(obj.entries, {
      widget_frame_event_max_images: "10",
      android_widget_frame_event_enabled: "true",
      widget_badge_enabled: "true",
      widget_badge_v2: "true",
      widget_stale_state_enabled: "false",
      widget_last_sent_indicator: "false",
      widget_sync_token_reload_mode: "clearTokenNever",
      custom_widget_frames: "enabled",
      custom_widget_frames_enabled: "true",
      widget_frame_event: JSON.stringify({
        uid: "vietnam_women_day_20_10",
        url: "https://raw.githubusercontent.com/K4Z3X0R/NguyenNgocAnhTu/master/Module/assets/frame_20_10.png",
        use_local_time_zone: true,
        placement: "below",
        start_at: "2020-01-01T00:00:00",
        end_at: "2099-12-31T23:59:59"
      }),
      widget_frames_config: JSON.stringify({
        enabled: true,
        allow_custom_frames: true,
        unlock_all_styles: true,
        default_style: "vietnam_women_day_20_10",
        styles: [
          { id: "vietnam_women_day_20_10", name: "🌸 20-10 Ngày Phụ Nữ Việt Nam", border_style: "pink_floral_ribbon", crown_badge: false, badge_text: "20-10", corner_radius: 28.0, glow_effect: true, glow_color: "#FFB6C1", overlay_asset: "vietnam_women_day_20_10", url: "https://raw.githubusercontent.com/K4Z3X0R/NguyenNgocAnhTu/master/Module/assets/frame_20_10.png" },
          { id: "royal_gold_vip", name: "👑 VIP Royal Gold", border_style: "ornate_gold", crown_badge: true, badge_text: "VIP", corner_radius: 28.0, glow_effect: true, glow_color: "#FFD700", overlay_asset: "royal_crown_frame" },
          { id: "halloween_spooky", name: "🎃 Halloween Spooky Night", border_style: "spooky_pumpkin_bat", crown_badge: false, badge_text: "Halloween", corner_radius: 28.0, glow_effect: true, glow_color: "#FF7518", overlay_asset: "halloween_frame" },
          { id: "merry_christmas", name: "🎄 Giáng Sinh Tuyết Rơi", border_style: "christmas_snow_pine", crown_badge: false, badge_text: "Noel", corner_radius: 28.0, glow_effect: true, glow_color: "#00FF7F", overlay_asset: "christmas_frame" },
          { id: "sweet_valentine", name: "💖 Sweet Valentine Trái Tim", border_style: "sweet_love_heart", crown_badge: false, badge_text: "Valentine", corner_radius: 28.0, glow_effect: true, glow_color: "#FF69B4", overlay_asset: "valentine_frame" },
          { id: "cyberpunk_neon", name: "⚡ Cyberpunk Neon Dark", border_style: "cyber_neon_glow", crown_badge: false, badge_text: "Cyber", corner_radius: 28.0, glow_effect: true, glow_color: "#00FFFF", overlay_asset: "cyberpunk_frame" },
          { id: "midautumn_festival", name: "🥮 Tết Trung Thu Đoàn Viên", border_style: "lantern_moon", crown_badge: false, badge_text: "Trung Thu", corner_radius: 28.0, glow_effect: true, glow_color: "#FFA500", overlay_asset: "midautumn_frame", url: "https://hosting.photobucket.com/884f09fa-d52e-40c7-b848-0dc5b19d4288/0cb2a814-22fe-4037-9a0a-25c0fe2476f5.png" }
        ]
      }),
      widget_frame_styles: JSON.stringify([
        "vietnam_women_day_20_10", "royal_gold_vip", "halloween_spooky", "merry_christmas",
        "sweet_valentine", "cyberpunk_neon", "midautumn_festival", "gold_luxury", "classic"
      ]),
      seasonal_frames_config: JSON.stringify({
        enabled: true, auto_rotate: false, override_default: true,
        current_season_theme: "vietnam_women_day_20_10"
      }),
      live_activity_onboarding: "true",
      live_activity_onboarding_variant: "friending",
      register_live_activity_push_to_start_token: "true",
      live_activity_remove_stale_start_token: "true",
      notification_preferences_live_activities: "true",
      notification_preferences: "true",
      notification_reply_body_visible: "true",
      prompt_notification_permissions_after_friending: "true",
      activity_bar_enabled: "true",
      journal_activity_bar_enabled: "true",
      journal_settings: JSON.stringify({
        debug_menu_enabled: true, focus_animation: true, compact_header: true, friends_button: true,
        reverse_scroll_direction: false, streak_visualization: true, streak_visualization_style: "gradient",
        streak_header_minimum_count: 0, streak_visualization_minimum_count: 2,
        overlay_indicators: { location: true, music: true, static_content: true, weather: true }
      }),
      qr_code_config: JSON.stringify({ profile_enabled: true, scanning_enabled: true }),
      custom_profile_pics: "true",
      profile_menu_v2_enabled: "true"
    });

    // ---------- 7. CACHE / STORAGE ----------
    Object.assign(obj.entries, {
      cdn_domain_replacements: JSON.stringify({ "firebasestorage.googleapis.com": "cdn.locketcamera.com" }),
      cdn_domain_replacements_video: "true",
      storage_bucket: "gs://locket-img",
      storage_bucket_video: "gs://locket-video",
      image_cache_max_age_sec: "157680000",
      image_cache_max_size: "500000000",
      history_cache_age_days: "1000",
      user_cache_max_age_sec: "691200",
      friends_cache_max_age_sec: "2592000",
      image_fetch_cache: "true",
      image_cache_use_shared: "true",
      use_doc_dir_for_image_cache: "true",
      efficient_history_cache_invalidation: "true",
      timestamp_based_history_fetches: "true",
      get_latest_moment_v2: "true",
      fetch_users_from_cloud_function: "true",
      refresh_interval: "30",
      widget_auto_refresh_sec: "15",
      widget_background_fetch_interval: "15",
      fast_widget_update: "true",
      firestore_refresh_v2: "true",
      firestore_refresh_v3: "true",
      keychain_access_retries: "true",
      blocked_users_cached_sync_enabled: "true",
      beta_features_enabled: "true",
      join_testflight_enabled: "true",
      safety_center: "true",
      help_center: "true",
      support_v2: "true",
      privacy_choices_setting: "true",
      request_att_permission: "true",
      invite_link_preview_variant: "4",
      share_history_config: JSON.stringify({ prompt_enabled: false, fetching_enabled: true }),
      share_history_prompt_enabled: "false",
      use_thumbnails_for_sharing: "true",
      use_thumbnails_in_timeline: "true",
      persist_onboarding_step: "true",
      onboarding_contact_permission_step: "true",
      android_gold_subscription_override: "true",
      android_subscribe_gold_button_enabled: "true"
    });

    // ---------- 8. OVERLAY / CAPTIONS ----------
    Object.assign(obj.entries, {
      overlay_navigator_enabled: "true",
      overlays_v2_config: JSON.stringify({ suggestions_enabled: true }),
      captions_enabled: "true",
      music_caption_enabled: "true",
      music_caption_song_preview_enabled: "true",
      link_caption_link_enabled: "true",
      overlay_dynamic_captions: JSON.stringify([
        "standard", "poll", "color_palette", "review", "music", "location",
        "weather", "time", "streak", "star_sign", "party_time", "locket_count",
        "good_morning", "goodnight", "ootd", "miss_you", "custom"
      ]),
      overlay_items: JSON.stringify([
        {
          section: "🎨 General",
          items: [
            { overlay_id: "caption:standard", source: "local", caption: { type: "standard" } },
            { overlay_id: "caption:review", source: "local", caption: { type: "review" } },
            { overlay_id: "caption:music", source: "local", caption: { type: "music" } },
            { overlay_id: "caption:location", source: "local", caption: { type: "location" } },
            { overlay_id: "caption:weather", source: "local", caption: { type: "weather" } },
            { overlay_id: "caption:time", source: "local", caption: { type: "time" } },
            { overlay_id: "caption:streak", source: "local", caption: { type: "streak" } },
            { overlay_id: "caption:star_sign", source: "local", caption: { type: "star_sign" } },
            { overlay_id: "caption:poll", source: "local", caption: { type: "poll" } },
            { overlay_id: "caption:color_palette", source: "local", caption: { type: "color_palette" } },
            { overlay_id: "caption:locket_count", source: "local", caption: { type: "locket_count" } }
          ]
        },
        {
          section: "🎨 Decorative by Locket",
          items: [
            { overlay_id: "caption:party_time", source: "remote", caption: { background: { colors: ["#5EFFF5", "#FCFF57"] }, icon: { data: "🪩", type: "emoji" }, max_lines: 1, text: "Party Time!", text_color: "#000000E6", type: "static_content" } },
            { overlay_id: "caption:good_morning", source: "remote", daily_start_hour: 5, daily_end_hour: 10, caption: { background: { colors: ["#EF7402", "#EABF0F"] }, icon: { data: "☀️", type: "emoji" }, max_lines: 1, text: "Good morning", text_color: "#FFFFFFE5", type: "static_content" } },
            { overlay_id: "caption:goodnight", source: "remote", daily_start_hour: 19.5, daily_end_hour: 24, caption: { background: { colors: ["#370C6F", "#575CD4"] }, icon: { data: "🌙", type: "emoji" }, max_lines: 1, text: "Goodnight", text_color: "#FFFFFFE6", type: "static_content" } },
            { overlay_id: "caption:ootd", source: "remote", caption: { background: { colors: ["#FFFFFF", "#DBDBDB"] }, icon: { data: "🕶", type: "emoji" }, max_lines: 1, text: "OOTD", text_color: "#101010E6", type: "static_content" } },
            { overlay_id: "caption:miss_you", source: "remote", caption: { background: { colors: ["#EC0C00", "#FF493F"] }, icon: { data: "🥰", type: "emoji" }, max_lines: 1, text: "Miss you", text_color: "#FFFFFFDB", type: "static_content" } }
          ]
        },
        {
          section: "🎨 Lee Quang Thắng",
          items: [
            { overlay_id: "caption:Thawngs", source: "remote", caption: { background: { colors: ["#00F0FF", "#7000FF", "#FF007A"] }, icon: { data: "👑", type: "emoji" }, max_lines: 1, text: "Lee Quang Thắng", text_color: "#FFFFFF", type: "static_content" } },
            { overlay_id: "caption:cu", source: "remote", caption: { background: { colors: ["#FFD6A5", "#FFF1A8", "#FFC4D6"] }, max_lines: 1, text: "Cu 🐎", text_color: "#633B24", type: "static_content" } },
            { overlay_id: "caption:wedding_time", source: "remote", caption: { background: { colors: ["#FFE4E1", "#E73C7E"] }, icon: { data: "💍", type: "emoji" }, max_lines: 1, text: "Wedding Time!", text_color: "#FFFFFFE6", type: "static_content" } }
          ]
        }
      ])
    });
  }

  // ============================================================
  // OUTPUT
  // ============================================================
  var out = { body: JSON.stringify(obj) };
  if (typeof $task !== "undefined") {
    out.status = "HTTP/1.1 200 OK";
  } else {
    out.status = 200;
  }

  try {
    var res = (typeof $response !== "undefined" && $response) ? $response : null;
    var h = (res && res.headers) ? Object.assign({}, res.headers) : {};
    h["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0";
    h["Pragma"] = "no-cache";
    var del = ["ETag", "etag", "If-None-Match", "if-none-match", "Last-Modified", "last-modified", "Content-Length", "content-length"];
    for (var d = 0; d < del.length; d++) delete h[del[d]];
    // ETag mới để Firebase/RevenueCat ghi đè cache ngay (đã fix dấu nháy thừa)
    h["etag"] = '"anhtu-v440-' + out.body.length.toString(16) + '"';
    out.headers = h;
  } catch (e) {}

  $done(out);
})();
