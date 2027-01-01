/**
 * Declarative registry of every SociaVault API endpoint exposed as an MCP tool.
 * Derived from the official OpenAPI spec. Adding a tool = adding one entry here.
 */

export interface ParamDef {
  type: "string" | "number" | "boolean";
  description: string;
  required?: boolean;
  default?: string | number | boolean;
}

export interface EndpointDef {
  /** MCP tool name, snake_case, `{platform}_{action}`. */
  name: string;
  /** Short human-readable title. */
  title: string;
  /** Rich description to help an AI agent pick the right tool. */
  description: string;
  /** Full API path including the version prefix. */
  path: string;
  /** Query parameters. */
  params: Record<string, ParamDef>;
}

// --- param builders ---------------------------------------------------------
const str = (description: string, required = false): ParamDef => ({ type: "string", description, required });
const num = (description: string, required = false): ParamDef => ({ type: "number", description, required });
const boolean = (description: string, def?: boolean): ParamDef => ({
  type: "boolean",
  description,
  ...(def !== undefined ? { default: def } : {}),
});

const trim = (): ParamDef =>
  boolean("Return a smaller, AI-friendly response by stripping verbose/raw fields. Recommended to save tokens.", true);
const cursor = (note = "Pagination cursor from a previous response's output. Omit for the first page."): ParamDef =>
  str(note);

export const endpoints: EndpointDef[] = [
  // ===================== TikTok =====================
  {
    name: "tiktok_profile",
    title: "TikTok profile",
    description: "Get a TikTok user's profile: nickname, bio/signature, follower/following counts, total likes, video count, verification status, and avatar.",
    path: "/v1/scrape/tiktok/profile",
    params: { handle: str("TikTok username without the @ (e.g. 'charlidamelio').", true) },
  },
  {
    name: "tiktok_demographics",
    title: "TikTok audience demographics",
    description: "Get audience demographic insights (where available) for a TikTok creator: country, gender, and age distribution.",
    path: "/v1/scrape/tiktok/demographics",
    params: { handle: str("TikTok username without the @.", true) },
  },
  {
    name: "tiktok_videos",
    title: "TikTok user videos",
    description: "List a TikTok user's videos with view/like/comment/share counts and metadata. Supports pagination via max_cursor.",
    path: "/v1/scrape/tiktok/videos",
    params: {
      handle: str("TikTok username without the @.", true),
      user_id: str("Optional TikTok numeric user id, if known (faster)."),
      sort_by: str("Sort order, e.g. 'latest' or 'popular'."),
      max_cursor: str("Pagination cursor from a previous response."),
      trim: trim(),
    },
  },
  {
    name: "tiktok_video_info",
    title: "TikTok video info",
    description: "Get full metadata for a single TikTok video by URL: stats, author, music, and optionally the transcript.",
    path: "/v1/scrape/tiktok/video-info",
    params: {
      url: str("Full TikTok video URL.", true),
      get_transcript: boolean("Also fetch the video transcript/captions."),
      region: str("Two-letter region code to resolve region-locked content (e.g. 'US')."),
      trim: trim(),
    },
  },
  {
    name: "tiktok_transcript",
    title: "TikTok video transcript",
    description: "Get the spoken transcript/captions of a TikTok video by URL.",
    path: "/v1/scrape/tiktok/transcript",
    params: {
      url: str("Full TikTok video URL.", true),
      language: str("Preferred transcript language code (e.g. 'en')."),
      use_ai_as_fallback: boolean("If no captions exist, generate the transcript with AI."),
    },
  },
  {
    name: "tiktok_live",
    title: "TikTok live status",
    description: "Check whether a TikTok user is currently live and get live room details.",
    path: "/v1/scrape/tiktok/live",
    params: { handle: str("TikTok username without the @.", true) },
  },
  {
    name: "tiktok_comments",
    title: "TikTok video comments",
    description: "Get comments on a TikTok video by URL, with like counts and authors. Paginate with cursor.",
    path: "/v1/scrape/tiktok/comments",
    params: { url: str("Full TikTok video URL.", true), cursor: cursor(), trim: trim() },
  },
  {
    name: "tiktok_comment_replies",
    title: "TikTok comment replies",
    description: "Get replies to a specific TikTok comment.",
    path: "/v1/scrape/tiktok/comment-replies",
    params: {
      comment_id: str("The id of the parent comment.", true),
      url: str("Full TikTok video URL the comment belongs to.", true),
      cursor: cursor(),
    },
  },
  {
    name: "tiktok_following",
    title: "TikTok following list",
    description: "List the accounts a TikTok user follows.",
    path: "/v1/scrape/tiktok/following",
    params: {
      handle: str("TikTok username without the @.", true),
      min_time: str("Pagination timestamp from a previous response."),
      trim: trim(),
    },
  },
  {
    name: "tiktok_followers",
    title: "TikTok followers list",
    description: "List a TikTok user's followers. Provide handle or user_id.",
    path: "/v1/scrape/tiktok/followers",
    params: {
      handle: str("TikTok username without the @ (or use user_id)."),
      user_id: str("TikTok numeric user id (or use handle)."),
      min_time: str("Pagination timestamp from a previous response."),
      trim: trim(),
    },
  },
  {
    name: "tiktok_search_users",
    title: "TikTok user search",
    description: "Search TikTok for users/creators matching a query.",
    path: "/v1/scrape/tiktok/search/users",
    params: { query: str("Search text.", true), cursor: cursor(), trim: trim() },
  },
  {
    name: "tiktok_search_hashtag",
    title: "TikTok hashtag search",
    description: "Get videos for a TikTok hashtag/challenge.",
    path: "/v1/scrape/tiktok/search/hashtag",
    params: {
      hashtag: str("Hashtag without the # (e.g. 'fyp').", true),
      region: str("Two-letter region code (e.g. 'US')."),
      cursor: cursor(),
      trim: trim(),
    },
  },
  {
    name: "tiktok_search_keyword",
    title: "TikTok keyword video search",
    description: "Search TikTok videos by keyword with date/sort/region filters.",
    path: "/v1/scrape/tiktok/search/keyword",
    params: {
      query: str("Search text.", true),
      date_posted: str("Recency filter, e.g. '0' (all), '1' (24h), '7' (week), '30', '90', '180'."),
      sort_by: str("Sort order, e.g. '0' relevance or '1' most liked."),
      region: str("Two-letter region code (e.g. 'US')."),
      cursor: cursor(),
      trim: trim(),
    },
  },
  {
    name: "tiktok_search_music",
    title: "TikTok music search",
    description: "Search TikTok sounds/music by keyword.",
    path: "/v1/scrape/tiktok/search/music",
    params: {
      keyword: str("Music/sound search text.", true),
      region: str("Two-letter region code."),
      filter_by: str("Result filter (e.g. by title or creator)."),
      sort_type: str("Sort type for results."),
      offset: num("Pagination offset (number of results to skip)."),
    },
  },
  {
    name: "tiktok_search_top",
    title: "TikTok top/general search",
    description: "Run TikTok's general 'top' search across content types for a query.",
    path: "/v1/scrape/tiktok/search/top",
    params: {
      query: str("Search text.", true),
      publish_time: str("Recency filter for results."),
      sort_by: str("Sort order."),
      region: str("Two-letter region code."),
      cursor: cursor(),
    },
  },
  {
    name: "tiktok_music_details",
    title: "TikTok music details",
    description: "Get details for a specific TikTok sound by its clip id.",
    path: "/v1/scrape/tiktok/music/details",
    params: { clipId: str("TikTok music/clip id.", true) },
  },
  {
    name: "tiktok_music_videos",
    title: "TikTok videos using a sound",
    description: "List videos that use a specific TikTok sound.",
    path: "/v1/scrape/tiktok/music/videos",
    params: { clipId: str("TikTok music/clip id."), cursor: cursor() },
  },
  {
    name: "tiktok_trending",
    title: "TikTok trending videos",
    description: "Get currently trending TikTok videos for a region.",
    path: "/v1/scrape/tiktok/trending",
    params: { region: str("Two-letter region code (e.g. 'US').", true), trim: trim() },
  },

  {
    name: "tiktok_hashtag_videos",
    title: "TikTok hashtag videos by ID",
    description: "Gets the videos for a TikTok hashtag by its numeric hashtag ID. Paginate with cursor.",
    path: "/v1/scrape/tiktok/hashtag/videos",
    params: {
      hashtag_id: str("The hashtag's numeric ID. Any video that uses the hashtag has it in 'text_extra[].hashtag_id'.", true),
      cursor: cursor("Cursor to get more videos. Get 'cursor' from previous response."),
    },
  },
  // ===================== TikTok Shop =====================
  {
    name: "tiktok_shop_products",
    title: "TikTok Shop seller products",
    description: "List products from a TikTok Shop seller/store URL.",
    path: "/v1/scrape/tiktok-shop/products",
    params: { url: str("TikTok Shop store/seller URL.", true), cursor: cursor(), region: str("Two-letter region code.") },
  },
  {
    name: "tiktok_shop_product_details",
    title: "TikTok Shop product details",
    description: "Get full details for a single TikTok Shop product, optionally with related videos.",
    path: "/v1/scrape/tiktok-shop/product-details",
    params: {
      url: str("TikTok Shop product URL.", true),
      get_related_videos: boolean("Also fetch videos featuring this product."),
      region: str("Two-letter region code."),
    },
  },
  {
    name: "tiktok_shop_search",
    title: "TikTok Shop product search",
    description: "Search products on TikTok Shop by keyword.",
    path: "/v1/scrape/tiktok-shop/search",
    params: { query: str("Product search text.", true), page: num("Page number (starts at 1)."), region: str("Two-letter region code.") },
  },
  {
    name: "tiktok_shop_product_reviews",
    title: "TikTok Shop product reviews",
    description: "Get reviews for a TikTok Shop product. Provide the product url or product_id.",
    path: "/v1/scrape/tiktok-shop/product-reviews",
    params: {
      url: str("TikTok Shop product URL (or use product_id)."),
      product_id: str("TikTok Shop product id (or use url)."),
      page: num("Page number (starts at 1)."),
    },
  },

  // ===================== Instagram =====================
  {
    name: "instagram_profile",
    title: "Instagram profile",
    description: "Get an Instagram profile: full name, bio, follower/following counts, post count, verification, business status, and profile picture.",
    path: "/v1/scrape/instagram/profile",
    params: { handle: str("Instagram username without the @.", true), trim: trim() },
  },
  {
    name: "instagram_posts",
    title: "Instagram user posts",
    description: "List an Instagram user's recent posts with captions, like/comment counts, and media. Paginate with next_max_id.",
    path: "/v1/scrape/instagram/posts",
    params: { handle: str("Instagram username without the @.", true), next_max_id: str("Pagination id from a previous response."), trim: trim() },
  },
  {
    name: "instagram_post_info",
    title: "Instagram post details",
    description: "Get full details of a single Instagram post/reel by URL.",
    path: "/v1/scrape/instagram/post-info",
    params: { url: str("Full Instagram post/reel URL.", true), trim: trim() },
  },
  {
    name: "instagram_transcript",
    title: "Instagram reel transcript",
    description: "Get the transcript of an Instagram video/reel by URL.",
    path: "/v1/scrape/instagram/transcript",
    params: { url: str("Full Instagram reel/video URL.", true) },
  },
  {
    name: "instagram_comments",
    title: "Instagram post comments",
    description: "Get comments on an Instagram post by URL. Paginate with cursor.",
    path: "/v1/scrape/instagram/comments",
    params: { url: str("Full Instagram post URL.", true), cursor: cursor() },
  },
  {
    name: "instagram_reels",
    title: "Instagram user reels",
    description: "List an Instagram user's reels with play/like counts. Provide handle or user_id.",
    path: "/v1/scrape/instagram/reels",
    params: {
      user_id: str("Instagram numeric user id (or use handle)."),
      handle: str("Instagram username without the @ (or use user_id)."),
      max_id: str("Pagination id from a previous response."),
      trim: trim(),
    },
  },
  {
    name: "instagram_highlights",
    title: "Instagram highlights",
    description: "Get an Instagram account's story highlight trays. Provide handle or user_id.",
    path: "/v1/scrape/instagram/highlights",
    params: { user_id: str("Instagram numeric user id (or use handle)."), handle: str("Instagram username without the @ (or use user_id).") },
  },
  {
    name: "instagram_highlight_detail",
    title: "Instagram highlight detail",
    description: "Get the items inside a specific Instagram highlight tray by its id.",
    path: "/v1/scrape/instagram/highlight-detail",
    params: { id: str("Highlight tray id (e.g. 'highlight:123...').", true) },
  },
  {
    name: "instagram_reels_by_song",
    title: "Instagram reels by audio",
    description: "Find Instagram reels that use a specific audio/song id.",
    path: "/v1/scrape/instagram/reels-by-song",
    params: { audio_id: str("Instagram audio/song id.", true), max_id: str("Pagination id from a previous response.") },
  },

  {
    name: "instagram_basic_profile",
    title: "Instagram basic profile",
    description: "Get a basic public Instagram profile by numeric user ID. Useful as a fallback when a handle-based lookup fails (some valid accounts return \"account does not exist\" when queried by username).",
    path: "/v1/scrape/instagram/basic-profile",
    params: { userId: str("Instagram numeric user ID", true) },
  },
  {
    name: "instagram_search",
    title: "Instagram search",
    description: "Instagram native search: find users, hashtags, and places. Use this for account or entity lookup. It returns one page and does not return posts.",
    path: "/v1/scrape/instagram/search",
    params: { query: str("The username, hashtag, place, or keyword to search for", true) },
  },
  {
    name: "instagram_search_popular",
    title: "Instagram popular search",
    description: "Explore an Instagram topic and its curated posts. Use this when you want the Popular page's generated description, sources, suggested terms, media count, and paginated posts. Paginate with cursor.",
    path: "/v1/scrape/instagram/search/popular",
    params: {
      query: str("The Popular topic to search for", true),
      cursor: cursor("The opaque cursor returned by the previous response. Use it with the same query to fetch the next page of posts."),
    },
  },
  {
    name: "instagram_comment_replies",
    title: "Instagram comment replies",
    description: "Get replies to a specific Instagram comment. Provide the post or reel 'url' and the parent 'comment_id' (obtained from the Comments endpoint). Use the 'cursor' from each response to load more replies.",
    path: "/v1/scrape/instagram/comment/replies",
    params: {
      url: str("The Instagram post or reel URL", true),
      comment_id: str("The parent comment ID from the Comments endpoint", true),
      cursor: cursor("Cursor for pagination. Get 'cursor' from the previous response to fetch more replies."),
    },
  },
  {
    name: "instagram_search_hashtag",
    title: "Instagram search hashtag posts",
    description: "Find public Instagram posts and reels for a hashtag. Paginate with cursor.",
    path: "/v1/scrape/instagram/search/hashtag",
    params: {
      hashtag: str("The hashtag to search for. The # is optional.", true),
      date_posted: str("Only return posts Google indexed within this recent window. One of: last-hour, last-day, last-week, last-month, last-year."),
      media_type: str("Use 'all' to search public posts and reels, or 'reels' to return only reels. Defaults to 'all'."),
      cursor: cursor("Cursor from the previous response. Here it is the next Google results page number."),
    },
  },
  // ===================== YouTube =====================
  {
    name: "youtube_channel",
    title: "YouTube channel info",
    description: "Get a YouTube channel's stats: subscribers, video count, total views, description, and thumbnails. Provide channelId, handle, or url.",
    path: "/v1/scrape/youtube/channel",
    params: {
      channelId: str("YouTube channel id (starts with 'UC...')."),
      handle: str("YouTube @handle or username."),
      url: str("Full YouTube channel URL."),
    },
  },
  {
    name: "youtube_channel_videos",
    title: "YouTube channel videos",
    description: "List a channel's uploaded videos. Paginate with continuationToken.",
    path: "/v1/scrape/youtube/channel-videos",
    params: {
      channelId: str("YouTube channel id (or use handle)."),
      handle: str("YouTube @handle (or use channelId)."),
      sort: str("Sort order, e.g. 'newest', 'oldest', 'popular'."),
      continuationToken: str("Pagination token from a previous response."),
    },
  },
  {
    name: "youtube_channel_shorts",
    title: "YouTube channel shorts",
    description: "List a channel's Shorts. Paginate with continuationToken.",
    path: "/v1/scrape/youtube/channel/shorts",
    params: {
      handle: str("YouTube @handle (or use channelId)."),
      channelId: str("YouTube channel id (or use handle)."),
      sort: str("Sort order."),
      continuationToken: str("Pagination token from a previous response."),
    },
  },
  {
    name: "youtube_video",
    title: "YouTube video info",
    description: "Get metadata for a single YouTube video by URL: title, views, likes, channel, and description.",
    path: "/v1/scrape/youtube/video",
    params: { url: str("Full YouTube video URL.", true), language: str("Preferred metadata language code (e.g. 'en').") },
  },
  {
    name: "youtube_video_transcript",
    title: "YouTube video transcript",
    description: "Get the transcript/captions of a YouTube video by URL.",
    path: "/v1/scrape/youtube/video/transcript",
    params: { url: str("Full YouTube video URL.", true) },
  },
  {
    name: "youtube_search",
    title: "YouTube search",
    description: "Search YouTube for videos with upload-date, sort, and type filters.",
    path: "/v1/scrape/youtube/search",
    params: {
      query: str("Search text.", true),
      uploadDate: str("Upload-date filter, e.g. 'hour', 'today', 'week', 'month', 'year'."),
      sortBy: str("Sort order, e.g. 'relevance', 'date', 'viewCount', 'rating'."),
      filter: str("Result type filter, e.g. 'video', 'channel', 'playlist'."),
      continuationToken: str("Pagination token from a previous response."),
      region: str("Two-letter region code."),
    },
  },
  {
    name: "youtube_search_hashtag",
    title: "YouTube hashtag search",
    description: "Get videos/shorts for a YouTube hashtag.",
    path: "/v1/scrape/youtube/search/hashtag",
    params: {
      hashtag: str("Hashtag without the # symbol.", true),
      continuationToken: str("Pagination token from a previous response."),
      type: str("Content type, e.g. 'videos' or 'shorts'."),
    },
  },
  {
    name: "youtube_video_comments",
    title: "YouTube video comments",
    description: "Get comments on a YouTube video by URL. Paginate with continuationToken.",
    path: "/v1/scrape/youtube/video/comments",
    params: {
      url: str("Full YouTube video URL.", true),
      continuationToken: str("Pagination token from a previous response."),
      order: str("Comment order, e.g. 'top' or 'newest'."),
    },
  },
  {
    name: "youtube_video_comment_replies",
    title: "YouTube comment replies",
    description: "Get replies to a YouTube comment using the continuation token from a comments response.",
    path: "/v1/scrape/youtube/video/comment-replies",
    params: { continuationToken: str("Continuation token identifying the comment thread.", true) },
  },
  {
    name: "youtube_shorts_trending",
    title: "YouTube trending shorts",
    description: "Get currently trending YouTube Shorts.",
    path: "/v1/scrape/youtube/shorts/trending",
    params: {},
  },
  {
    name: "youtube_channel_playlists",
    title: "YouTube channel playlists",
    description: "List a channel's playlists. Paginate with continuationToken.",
    path: "/v1/scrape/youtube/channel/playlists",
    params: {
      channelId: str("YouTube channel id (or use handle)."),
      handle: str("YouTube @handle (or use channelId)."),
      continuationToken: str("Pagination token from a previous response."),
    },
  },
  {
    name: "youtube_channel_lives",
    title: "YouTube channel live streams",
    description: "List a channel's live/streamed videos. Paginate with continuationToken.",
    path: "/v1/scrape/youtube/channel/lives",
    params: {
      channelId: str("YouTube channel id (or use handle)."),
      handle: str("YouTube @handle (or use channelId)."),
      continuationToken: str("Pagination token from a previous response."),
    },
  },
  {
    name: "youtube_channel_community_posts",
    title: "YouTube community posts",
    description: "List a channel's community tab posts. Paginate with continuationToken.",
    path: "/v1/scrape/youtube/channel/community-posts",
    params: {
      channelId: str("YouTube channel id (or use handle)."),
      handle: str("YouTube @handle (or use channelId)."),
      continuationToken: str("Pagination token from a previous response."),
    },
  },

  // ===================== Twitch =====================
  {
    name: "twitch_profile",
    title: "Twitch profile",
    description: "Get a Twitch user's profile/channel info.",
    path: "/v1/scrape/twitch/profile",
    params: { handle: str("Twitch username/login.", true) },
  },
  {
    name: "twitch_user_videos",
    title: "Twitch user videos",
    description: "List up to 100 of a Twitch user's videos (past broadcasts, highlights, uploads) in one call. There is no pagination.",
    path: "/v1/scrape/twitch/user/videos",
    params: {
      handle: str("Twitch username/login.", true),
      filter_by: str("Video type filter, e.g. 'archive', 'highlight', 'upload'."),
      sort_by: str("Sort order, e.g. 'time' or 'views'."),
    },
  },
  {
    name: "twitch_user_schedule",
    title: "Twitch stream schedule",
    description: "Get a Twitch channel's upcoming stream schedule.",
    path: "/v1/scrape/twitch/user/schedule",
    params: { handle: str("Twitch username/login.", true) },
  },
  {
    name: "twitch_clip",
    title: "Twitch clip details",
    description: "Get details for a single Twitch clip by URL.",
    path: "/v1/scrape/twitch/clip",
    params: { url: str("Full Twitch clip URL.", true) },
  },
  {
    name: "twitch_clip_transcript",
    title: "Twitch clip transcript",
    description: "Get the transcript of a Twitch clip from its captions.",
    path: "/v1/scrape/twitch/clip/transcript",
    params: { url: str("Clip URL (https://www.twitch.tv/<channel>/clip/<id> or https://clips.twitch.tv/<id>).", true) },
  },

  // ===================== TikTok Ad Library =====================
  {
    name: "tiktok_ad_library_search",
    title: "TikTok Ad Library search",
    description: "Search TikTok's Commercial Content / Ad Library with rich filters (industry, objective, format, language, region, engagement).",
    path: "/v1/scrape/tiktok-ad-library/search",
    params: {
      region: str("Two-letter region code."),
      period: str("Time window in days, e.g. '7', '30', '180'."),
      query: str("Keyword or advertiser to search for."),
      order_by: str("Sort metric."),
      industry: str("Industry filter."),
      objective: str("Ad objective filter."),
      duration: str("Ad duration filter."),
      likes: str("Likes/engagement bucket filter."),
      ad_format: str("Ad format filter."),
      ad_language: str("Ad language code."),
      cursor: cursor(),
      limit: num("Max results to return."),
    },
  },
  {
    name: "tiktok_ad_library_ad",
    title: "TikTok Ad Library ad details",
    description: "Get details for a single TikTok ad by its ad id.",
    path: "/v1/scrape/tiktok-ad-library/ad",
    params: { ad_id: str("TikTok ad id.", true) },
  },

  // ===================== LinkedIn =====================
  {
    name: "linkedin_profile",
    title: "LinkedIn profile",
    description: "Get a LinkedIn personal profile by URL: name, headline, experience, education, and more.",
    path: "/v1/scrape/linkedin/profile",
    params: { url: str("Full LinkedIn profile URL.", true) },
  },
  {
    name: "linkedin_company",
    title: "LinkedIn company",
    description: "Get a LinkedIn company page by URL: industry, size, about, and stats.",
    path: "/v1/scrape/linkedin/company",
    params: { url: str("Full LinkedIn company URL.", true) },
  },
  {
    name: "linkedin_post",
    title: "LinkedIn post",
    description: "Get a LinkedIn post by URL with engagement metrics.",
    path: "/v1/scrape/linkedin/post",
    params: { url: str("Full LinkedIn post URL.", true) },
  },

  {
    name: "linkedin_search_posts",
    title: "LinkedIn search posts",
    description: "Search for public LinkedIn posts by keyword. Uses Google Search to find indexed posts, then scrapes the public LinkedIn pages. Use the 'cursor' from each response to page through more results.",
    path: "/v1/scrape/linkedin/search/posts",
    params: {
      query: str("Keyword or phrase to search for in public LinkedIn posts", true),
      date_posted: str("Filter results by how recently they were posted (based on Google-indexed results) One of: last-hour, last-day, last-week, last-month, last-year."),
      cursor: cursor("Pagination cursor from the previous response. Must be between 1 and 11; cursor 12 or greater returns a 400 response."),
    },
  },
  {
    name: "linkedin_post_transcript",
    title: "LinkedIn post transcript",
    description: "Get the transcript from a LinkedIn post video, when LinkedIn exposes one. Returns the transcript text for the video attached to the given post.",
    path: "/v1/scrape/linkedin/post/transcript",
    params: { url: str("The URL of the LinkedIn post to get the transcript from", true) },
  },
  {
    name: "linkedin_company_posts",
    title: "LinkedIn company posts",
    description: "Get a LinkedIn company's posts, page 1 to 7 (LinkedIn shows a company's first 7 pages to visitors who aren't logged in): each post's link, id, text and date.",
    path: "/v1/scrape/linkedin/company/posts",
    params: {
      url: str("Full LinkedIn company URL, like https://www.linkedin.com/company/shopify/.", true),
      page: num("Page 1 to 7 (1 by default)."),
    },
  },
  {
    name: "linkedin_search_jobs",
    title: "LinkedIn search jobs",
    description: "Search LinkedIn's public job listings: 10 jobs a page, each with its title, company, location and when it was posted. Use the 'cursor' from each response to get the next page.",
    path: "/v1/scrape/linkedin/search/jobs",
    params: {
      query: str("What to search for, like 'software engineer'.", true),
      location: str("Where the jobs are, like 'Texas' or 'London'."),
      date_posted: str("Only jobs posted recently. One of: last-24-hours, last-week."),
      company_id: str("Only one company's jobs: its numeric LinkedIn company id (the id from linkedin_company, like 1035 for Microsoft)."),
      cursor: cursor("The cursor from the previous response (the next offset: 10, 20 and so on, up to 990). Omit for the first page."),
    },
  },
  {
    name: "linkedin_job",
    title: "LinkedIn job",
    description: "Get one LinkedIn job by URL: title, company, location, description, employment type, seniority level, industries and whether it still takes applications.",
    path: "/v1/scrape/linkedin/job",
    params: { url: str("The job's URL, like https://www.linkedin.com/jobs/view/4497727067/, a URL from linkedin_search_jobs, or the job's number.", true) },
  },
  // ===================== Facebook =====================
  {
    name: "facebook_profile",
    title: "Facebook profile/page",
    description: "Get a Facebook profile or page by URL: name, about, follower/like counts, category, and contact info.",
    path: "/v1/scrape/facebook/profile",
    params: { url: str("Full Facebook profile/page URL.", true), get_business_hours: boolean("Also fetch business hours if it's a page.") },
  },
  {
    name: "facebook_profile_posts",
    title: "Facebook page posts",
    description: "List posts from a Facebook page/profile. Provide url or pageId. Paginate with cursor.",
    path: "/v1/scrape/facebook/profile/posts",
    params: { url: str("Full Facebook page/profile URL (or use pageId)."), pageId: str("Facebook page id (or use url)."), cursor: cursor() },
  },
  {
    name: "facebook_comment_replies",
    title: "Facebook comment replies",
    description: "Get replies to a Facebook comment using its feedback_id and expansion_token (from a comments response).",
    path: "/v1/scrape/facebook/comment/replies",
    params: {
      feedback_id: str("Comment feedback id.", true),
      expansion_token: str("Expansion token from the comments response.", true),
      cursor: cursor(),
    },
  },
  {
    name: "facebook_profile_reels",
    title: "Facebook page reels",
    description: "List reels from a Facebook page/profile. Paginate with next_page_id/cursor.",
    path: "/v1/scrape/facebook/profile/reels",
    params: { url: str("Full Facebook page/profile URL.", true), next_page_id: str("Pagination id from a previous response."), cursor: cursor() },
  },
  {
    name: "facebook_group_posts",
    title: "Facebook group posts",
    description: "List posts from a public Facebook group. Provide url or group_id.",
    path: "/v1/scrape/facebook/group/posts",
    params: {
      url: str("Full Facebook group URL (or use group_id)."),
      group_id: str("Facebook group id (or use url)."),
      sort_by: str("Sort order, e.g. 'recent' or 'top'."),
      cursor: cursor(),
    },
  },
  {
    name: "facebook_post",
    title: "Facebook post details",
    description: "Get a single Facebook post by URL with engagement metrics.",
    path: "/v1/scrape/facebook/post",
    params: { url: str("Full Facebook post URL.", true) },
  },
  {
    name: "facebook_post_transcript",
    title: "Facebook video transcript",
    description: "Get the transcript of a Facebook video/reel by URL.",
    path: "/v1/scrape/facebook/post/transcript",
    params: { url: str("Full Facebook video/reel URL.", true) },
  },
  {
    name: "facebook_post_comments",
    title: "Facebook post comments",
    description: "Get comments on a Facebook post by URL. Paginate with cursor.",
    path: "/v1/scrape/facebook/post/comments",
    params: { url: str("Full Facebook post URL.", true), cursor: cursor() },
  },

  // ===================== Facebook Ad Library =====================
  {
    name: "facebook_ad_library_ad_details",
    title: "Facebook Ad Library ad details",
    description: "Get details for a single Facebook/Instagram ad. Provide the ad id or url; optionally fetch the video transcript.",
    path: "/v1/scrape/facebook-ad-library/ad-details",
    params: {
      id: str("Ad archive id (or use url)."),
      url: str("Ad Library ad URL (or use id)."),
      get_transcript: boolean("Also fetch the ad video transcript."),
      trim: trim(),
    },
  },
  {
    name: "facebook_ad_library_search",
    title: "Facebook Ad Library keyword search",
    description: "Search the Facebook/Meta Ad Library by keyword with country, media-type, status, and date filters.",
    path: "/v1/scrape/facebook-ad-library/search",
    params: {
      query: str("Keyword to search for.", true),
      sort_by: str("Sort order."),
      search_type: str("Search type, e.g. 'keyword_unordered'."),
      ad_type: str("Ad category, e.g. 'all', 'political_and_issue_ads'."),
      country: str("Two-letter country code (e.g. 'US')."),
      language: str("Only ads in this language: a two-letter code, e.g. 'EN', 'ES', 'FR'."),
      status: str("Ad status, e.g. 'active', 'inactive', 'all'."),
      media_type: str("Media type, e.g. 'all', 'image', 'video'."),
      start_date: str("Start date filter (YYYY-MM-DD)."),
      end_date: str("End date filter (YYYY-MM-DD)."),
      cursor: cursor(),
      trim: trim(),
    },
  },
  {
    name: "facebook_ad_library_company_ads",
    title: "Facebook Ad Library advertiser ads",
    description: "Get all ads run by a specific advertiser/page in the Meta Ad Library. Provide pageId or companyName.",
    path: "/v1/scrape/facebook-ad-library/company-ads",
    params: {
      pageId: str("Facebook page id of the advertiser (or use companyName)."),
      companyName: str("Advertiser/company name (or use pageId)."),
      country: str("Two-letter country code."),
      status: str("Ad status, e.g. 'active', 'inactive', 'all'."),
      media_type: str("Media type filter."),
      language: str("Ad language code."),
      sort_by: str("Sort order: 'total_impressions' (default, most impressions first) or 'relevancy_monthly_grouped' (most recent first)."),
      start_date: str("Start date filter (YYYY-MM-DD)."),
      end_date: str("End date filter (YYYY-MM-DD)."),
      cursor: cursor(),
      trim: trim(),
    },
  },
  {
    name: "facebook_ad_library_search_companies",
    title: "Facebook Ad Library advertiser search",
    description: "Find advertisers/pages in the Meta Ad Library by name.",
    path: "/v1/scrape/facebook-ad-library/search-companies",
    params: { query: str("Advertiser/company name to search for.", true) },
  },

  {
    name: "facebook_ad_library_ad_transcript",
    title: "Facebook Ad Library ad transcript",
    description: "Get the transcript for a Facebook Ad Library video ad by ad ID or URL. Provide either 'id' or 'url'.",
    path: "/v1/scrape/facebook-ad-library/ad/transcript",
    params: {
      id: str("Facebook Ad ID (provide either id or url)"),
      url: str("Facebook Ad URL (provide either id or url)"),
    },
  },
  // ===================== Facebook Marketplace =====================
  {
    name: "facebook_marketplace_location_search",
    title: "Marketplace location lookup",
    description: "Find places (cities, neighborhoods, postal codes) on Facebook Marketplace with their coordinates, to use as lat/lng in a marketplace search.",
    path: "/v1/scrape/facebook-marketplace/location-search",
    params: { query: str("City, neighborhood or postal code.", true) },
  },
  {
    name: "facebook_marketplace_search",
    title: "Facebook Marketplace search",
    description: "Search Facebook Marketplace listings near coordinates, by keyword or by category, with price/condition/delivery filters. Send query, category_id, or both.",
    path: "/v1/scrape/facebook-marketplace/search",
    params: {
      query: str("Product search text. Optional when category_id is sent."),
      category_id: str("Marketplace category id: without a query it browses the category (Antiques 393860164117441, Appliances 678754142233400, Bicycles 1658310421102081, Boats 712638205822882, Electronics 1792291877663080, Furniture 1583634935226685, Garden 800089866739547, Household 1569171756675761, Tools 1670493229902393, Trailers 655837954899686, Vehicles 807311116002614); with one it searches within it."),
      lat: num("Latitude of the search center.", true),
      lng: num("Longitude of the search center.", true),
      radius_km: num("Search radius in kilometers."),
      min_price: num("Minimum price filter."),
      max_price: num("Maximum price filter."),
      count: num("Max number of listings to return."),
      sort_by: str("Sort order: suggested, distance_ascend, creation_time_descend, price_ascend or price_descend."),
      delivery_method: str("Delivery filter: all, local_pickup or shipping."),
      condition: str("Item condition filter, e.g. 'new', 'used_good'."),
      date_listed: str("Recency filter: all, 1, 7, 30 (days), last_24_hours, last_7_days or last_30_days."),
      availability: str("Availability filter: available, sold or all."),
      cursor: cursor(),
    },
  },
  {
    name: "facebook_marketplace_item",
    title: "Marketplace listing details",
    description: "Get details for a single Facebook Marketplace listing. Provide id or url.",
    path: "/v1/scrape/facebook-marketplace/item",
    params: { id: str("Marketplace listing id (or use url)."), url: str("Marketplace listing URL (or use id).") },
  },

  // ===================== Google Ad Library =====================
  {
    name: "google_ad_library_company_ads",
    title: "Google Ad Transparency advertiser ads",
    description: "Get ads from Google's Ad Transparency Center for an advertiser. Provide domain or advertiser_id.",
    path: "/v1/scrape/google-ad-library/company-ads",
    params: {
      domain: str("Advertiser domain (or use advertiser_id)."),
      advertiser_id: str("Google advertiser id (or use domain)."),
      topic: str("Topic filter."),
      region: str("Region code filter."),
      start_date: str("Start date filter (YYYY-MM-DD)."),
      end_date: str("End date filter (YYYY-MM-DD)."),
      platform: str("Only ads shown on one Google service: google_search, youtube, google_maps, google_play or google_shopping."),
      format: str("Only ads in one format: text, image or video."),
      cursor: cursor(),
    },
  },
  {
    name: "google_ad_library_ad_details",
    title: "Google Ad Transparency ad details",
    description: "Get details for a single Google ad by its Ad Transparency URL.",
    path: "/v1/scrape/google-ad-library/ad-details",
    params: { url: str("Google Ad Transparency ad URL.", true) },
  },
  {
    name: "google_ad_library_search_advertisers",
    title: "Google Ad Transparency advertiser search",
    description: "Find advertisers in Google's Ad Transparency Center by name.",
    path: "/v1/scrape/google-ad-library/search-advertisers",
    params: {
      query: str("Advertiser name to search for.", true),
      region: str("2-letter country code: only advertisers with ads there."),
    },
  },

  // ===================== LinkedIn Ad Library =====================
  {
    name: "linkedin_ad_library_search",
    title: "LinkedIn Ad Library search",
    description: "Search the LinkedIn Ad Library by company, company ID or keyword, with country and date filters.",
    path: "/v1/scrape/linkedin-ad-library/search",
    params: {
      company: str("Advertiser/company name (or use companyId or keyword)."),
      companyId: str("The advertiser's LinkedIn company ID, a number (or use company or keyword)."),
      keyword: str("Keyword to search for (or use company or companyId)."),
      countries: str("Comma-separated country codes."),
      startDate: str("Start date, YYYY-MM-DD. Send it with endDate; it can't be earlier than one year ago."),
      endDate: str("End date, YYYY-MM-DD. Send it with startDate; the latest is yesterday, in UTC."),
      paginationToken: str("Pagination token from a previous response."),
    },
  },
  {
    name: "linkedin_ad_library_ad_details",
    title: "LinkedIn Ad Library ad details",
    description: "Get details for a single LinkedIn ad by URL.",
    path: "/v1/scrape/linkedin-ad-library/ad-details",
    params: { url: str("LinkedIn Ad Library ad URL.", true) },
  },

  // ===================== Twitter / X =====================
  {
    name: "twitter_profile",
    title: "Twitter/X profile",
    description: "Get a Twitter/X profile: name, bio, follower/following counts, tweet count, and verification.",
    path: "/v1/scrape/twitter/profile",
    params: { handle: str("Twitter/X username without the @.", true) },
  },
  {
    name: "twitter_user_tweets",
    title: "Twitter/X user tweets",
    description: "Get a user's recent tweets by handle with engagement metrics.",
    path: "/v1/scrape/twitter/user-tweets",
    params: { handle: str("Twitter/X username without the @.", true), trim: trim() },
  },
  {
    name: "twitter_user_tweets_all",
    title: "Twitter/X user tweets (paginated)",
    description: "Get a user's tweets by numeric user_id with full cursor pagination for deep history.",
    path: "/v1/scrape/twitter/user-tweets-all",
    params: { user_id: str("Twitter/X numeric user id.", true), cursor: cursor() },
  },
  {
    name: "twitter_tweet",
    title: "Twitter/X tweet details",
    description: "Get a single tweet by URL with engagement metrics.",
    path: "/v1/scrape/twitter/tweet",
    params: { url: str("Full tweet URL.", true), trim: trim() },
  },
  {
    name: "twitter_tweet_transcript",
    title: "Twitter/X video transcript",
    description: "Get the transcript of a video attached to a tweet, by URL.",
    path: "/v1/scrape/twitter/tweet/transcript",
    params: { url: str("Full tweet URL containing a video.", true) },
  },
  {
    name: "twitter_comments",
    title: "Twitter/X tweet replies",
    description: "Get replies/comments on a tweet by its post id (pid). Paginate with cursor.",
    path: "/v1/scrape/twitter/comments",
    params: {
      pid: str("Tweet/post id.", true),
      rankingMode: str("Reply ranking, e.g. 'Relevance' or 'Recency'."),
      cursor: cursor(),
    },
  },
  {
    name: "twitter_quotes",
    title: "Twitter/X quote tweets",
    description: "Get quote tweets of a tweet by its post id (pid). Paginate with cursor.",
    path: "/v1/scrape/twitter/quotes",
    params: { pid: str("Tweet/post id.", true), cursor: cursor() },
  },
  {
    name: "twitter_retweets",
    title: "Twitter/X retweeters",
    description: "Get accounts that retweeted a tweet by its post id (pid). Paginate with cursor.",
    path: "/v1/scrape/twitter/retweets",
    params: { pid: str("Tweet/post id.", true), cursor: cursor() },
  },
  {
    name: "twitter_search",
    title: "Twitter/X search",
    description: "Search tweets/users on Twitter/X. Paginate with cursor.",
    path: "/v1/scrape/twitter/search",
    params: {
      query: str("Search text (supports X search operators).", true),
      type: str("Result type, e.g. 'Top', 'Latest', 'People', 'Media'."),
      cursor: cursor(),
    },
  },
  {
    name: "twitter_followers",
    title: "Twitter/X followers",
    description: "List a user's followers by numeric user_id. Paginate with cursor.",
    path: "/v1/scrape/twitter/followers",
    params: { user_id: str("Twitter/X numeric user id.", true), cursor: cursor() },
  },
  {
    name: "twitter_followings",
    title: "Twitter/X following",
    description: "List the accounts a user follows by numeric user_id. Paginate with cursor.",
    path: "/v1/scrape/twitter/followings",
    params: { user_id: str("Twitter/X numeric user id.", true), cursor: cursor() },
  },
  {
    name: "twitter_community",
    title: "Twitter/X community details",
    description: "Get details for a Twitter/X Community by URL.",
    path: "/v1/scrape/twitter/community",
    params: { url: str("Full Twitter/X community URL.", true) },
  },
  {
    name: "twitter_community_tweets",
    title: "Twitter/X community tweets",
    description: "Get tweets posted in a Twitter/X Community by URL.",
    path: "/v1/scrape/twitter/community/tweets",
    params: { url: str("Full Twitter/X community URL.", true) },
  },

  // ===================== Reddit =====================
  {
    name: "reddit_subreddit_details",
    title: "Subreddit details",
    description: "Get a subreddit's metadata: subscribers, active users, description, rules, and category. Provide subreddit or url.",
    path: "/v1/scrape/reddit/subreddit/details",
    params: { subreddit: str("Subreddit name without r/ (or use url)."), url: str("Full subreddit URL (or use subreddit).") },
  },
  {
    name: "reddit_subreddit",
    title: "Subreddit posts",
    description: "Get posts from a subreddit with timeframe and sort. Paginate with after.",
    path: "/v1/scrape/reddit/subreddit",
    params: {
      subreddit: str("Subreddit name without r/.", true),
      timeframe: str("Timeframe for 'top': hour, day, week, month, year or all."),
      sort: str("Sort order: best, hot, new, top or rising. Without one, hot."),
      after: str("Pagination token from a previous response."),
      trim: trim(),
    },
  },
  {
    name: "reddit_subreddit_search",
    title: "Search within a subreddit",
    description: "Search posts or comments within a specific subreddit. Paginate with cursor.",
    path: "/v1/scrape/reddit/subreddit/search",
    params: {
      subreddit: str("Subreddit name without r/.", true),
      query: str("Search text (needed for comments)."),
      filter: str("posts (the default) or comments."),
      sort: str("Sort order: relevance, hot, top, new or comments for posts; relevance, new or top for comments."),
      timeframe: str("Timeframe, e.g. 'day', 'week', 'month', 'year', 'all'."),
      cursor: cursor(),
    },
  },
  {
    name: "reddit_post_comments",
    title: "Reddit post comments",
    description: "Get comments on a Reddit post by URL, replies included. Paginate with cursor.",
    path: "/v1/scrape/reddit/post/comments",
    params: {
      url: str("Full Reddit post URL.", true),
      sort: str("Comment order: best, top, new, old, controversial or qa."),
      cursor: cursor(),
      trim: trim(),
    },
  },
  {
    name: "reddit_post",
    title: "Reddit post",
    description: "Get one Reddit post without its comments: title, text, author, score, comment count, flair and images.",
    path: "/v1/scrape/reddit/post",
    params: { url: str("Full Reddit post URL.", true) },
  },
  {
    name: "reddit_post_transcript",
    title: "Reddit video transcript",
    description: "Get the transcript of a Reddit-hosted video by post URL.",
    path: "/v1/scrape/reddit/post/transcript",
    params: { url: str("Full Reddit post URL containing a video.", true), language: str("Preferred transcript language code.") },
  },
  {
    name: "reddit_search",
    title: "Reddit search (site-wide)",
    description: "Search Reddit across all subreddits by keyword, posts or comments.",
    path: "/v1/scrape/reddit/search",
    params: {
      query: str("Search text.", true),
      filter: str("posts (the default) or comments."),
      sort: str("Sort order: relevance, new, top or comment_count (posts only)."),
      timeframe: str("Timeframe, e.g. 'day', 'week', 'month', 'year', 'all'."),
      after: str("Pagination token from a previous response."),
      trim: trim(),
    },
  },
  {
    name: "reddit_profile",
    title: "Reddit user profile",
    description: "Get a Reddit user's profile: id, display name, bio, avatar, banner, account creation time and total karma.",
    path: "/v1/scrape/reddit/profile",
    params: { url: str("Reddit profile URL (https://www.reddit.com/user/<name>), a /u/ link or a username.", true) },
  },

  // ===================== Threads =====================
  {
    name: "threads_profile",
    title: "Threads profile",
    description: "Get a Threads profile: name, bio, follower count, and verification.",
    path: "/v1/scrape/threads/profile",
    params: { handle: str("Threads username without the @.", true) },
  },
  {
    name: "threads_user_posts",
    title: "Threads user posts",
    description: "Get a Threads user's recent posts with engagement metrics.",
    path: "/v1/scrape/threads/user-posts",
    params: { handle: str("Threads username without the @.", true), trim: trim() },
  },
  {
    name: "threads_post",
    title: "Threads post details",
    description: "Get a single Threads post by URL.",
    path: "/v1/scrape/threads/post",
    params: { url: str("Full Threads post URL.", true), trim: trim() },
  },
  {
    name: "threads_search",
    title: "Threads post search",
    description: "Search Threads posts by keyword.",
    path: "/v1/scrape/threads/search",
    params: { query: str("Search text.", true), trim: trim() },
  },
  {
    name: "threads_search_users",
    title: "Threads user search",
    description: "Search Threads for users matching a query.",
    path: "/v1/scrape/threads/search-users",
    params: { query: str("Search text.", true) },
  },

  // ===================== Google Search =====================
  {
    name: "google_search",
    title: "Google search results",
    description: "Get Google web search results (SERP) for a query in a region.",
    path: "/v1/scrape/google/search",
    params: { query: str("Search text.", true), region: str("Two-letter region code (e.g. 'US').") },
  },

  // ===================== Pinterest =====================
  {
    name: "pinterest_search",
    title: "Pinterest pin search",
    description: "Search Pinterest pins by keyword. Paginate with cursor.",
    path: "/v1/scrape/pinterest/search",
    params: { query: str("Search text.", true), cursor: cursor(), trim: trim() },
  },
  {
    name: "pinterest_pin",
    title: "Pinterest pin details",
    description: "Get details for a single Pinterest pin by URL.",
    path: "/v1/scrape/pinterest/pin",
    params: { url: str("Full Pinterest pin URL.", true), trim: trim() },
  },
  {
    name: "pinterest_user_boards",
    title: "Pinterest user boards",
    description: "List a Pinterest user's boards.",
    path: "/v1/scrape/pinterest/user/boards",
    params: { handle: str("Pinterest username.", true), cursor: cursor("The cursor from the previous response, for the next 10 boards. Omit for the first page."), trim: trim() },
  },
  {
    name: "pinterest_user_pins",
    title: "Pinterest user pins",
    description: "List a Pinterest user's pins: the pins they saved and created (feed profile, the default, 25 a page) or only the ones they created (feed created, 15 a page). Paginate with cursor, keeping the same handle and feed.",
    path: "/v1/scrape/pinterest/user/pins",
    params: {
      handle: str("Pinterest username, or a profile URL.", true),
      feed: str("profile (saved and created pins, the default) or created (only the ones they created)."),
      cursor: cursor("The cursor from the previous response, with the same handle and feed. Omit for the first page."),
    },
  },
  {
    name: "pinterest_board",
    title: "Pinterest board pins",
    description: "Get the pins inside a Pinterest board by URL. Paginate with cursor.",
    path: "/v1/scrape/pinterest/board",
    params: { url: str("Full Pinterest board URL.", true), cursor: cursor(), trim: trim() },
  },
  {
    name: "pinterest_profile",
    title: "Pinterest profile",
    description: "Get a Pinterest profile by URL: id, username, name, about, picture, website, and its follower, following, pin and board counts.",
    path: "/v1/scrape/pinterest/profile",
    params: { url: str("Pinterest profile URL (any Pinterest country site), or the username.", true) },
  },
  {
    name: "pinterest_topic",
    title: "Pinterest topic",
    description: "Get a Pinterest ideas page (topic) by URL: its name, search count, related topics and when it was updated.",
    path: "/v1/scrape/pinterest/topic",
    params: { url: str("Pinterest ideas page URL (https://www.pinterest.com/ideas/<name>/<id>/).", true) },
  },

  // ===================== Amazon =====================
  {
    name: "amazon_shop",
    title: "Amazon shop",
    description: "Get a creator's Amazon storefront (amazon.com/shop/<handle>): their profile, idea lists, photos, shoppable videos, trending picks and curations. Send the response's pageToken back, unchanged, for the next items.",
    path: "/v1/scrape/amazon/shop",
    params: {
      url: str("Amazon storefront URL (https://www.amazon.com/shop/<handle>)", true),
      pageToken: str("The pageToken from the previous response, sent back unchanged for the next items. Leave it out for the first page."),
    },
  },
  // ===================== Link in bio =====================
  {
    name: "linktree_page",
    title: "Linktree page",
    description: "Get a Linktree page (linktr.ee/<username>): the profile, its links, and one field per social account.",
    path: "/v1/scrape/linktree",
    params: { url: str("Linktree page URL (https://linktr.ee/<username>)", true) },
  },
  {
    name: "komi_page",
    title: "Komi page",
    description: "Get a Komi page (<name>.komi.io): the profile, its social accounts, and every item on the page.",
    path: "/v1/scrape/komi",
    params: { url: str("Komi page URL (https://<name>.komi.io/)", true) },
  },
  {
    name: "pillar_page",
    title: "Pillar page",
    description: "Get a Pillar page (pillar.io/<page>): the creator, one field per social account, their links, and their products.",
    path: "/v1/scrape/pillar",
    params: { url: str("Pillar page URL (https://pillar.io/<page>)", true) },
  },
  {
    name: "linkbio_page",
    title: "Lnk.Bio page",
    description: "Get a Lnk.Bio page (lnk.bio/<handle>): the profile, its social accounts, and every link in page order.",
    path: "/v1/scrape/linkbio",
    params: { url: str("Lnk.Bio page URL (https://lnk.bio/<handle>)", true) },
  },
  {
    name: "linkme_page",
    title: "Link.me page",
    description: "Get a Link.me page (link.me/<username>): the full profile as the page has it, with its links and sections.",
    path: "/v1/scrape/linkme",
    params: { url: str("Link.me page URL (https://link.me/<username>)", true) },
  },
  // ===================== GitHub =====================
  {
    name: "github_user",
    title: "GitHub user",
    description: "Get a GitHub user's public profile: name, bio, company, location, links and counts.",
    path: "/v1/scrape/github/user",
    params: {
      handle: str("GitHub username, like 'torvalds'. Send 'handle' or 'url'."),
      url: str("GitHub profile URL (https://github.com/<username>). Send 'handle' or 'url'."),
    },
  },
  {
    name: "github_user_repositories",
    title: "GitHub user repositories",
    description: "List a GitHub user's public repositories, 30 a page, with stars, forks, language, topics and license. Paginate with cursor.",
    path: "/v1/scrape/github/user/repositories",
    params: {
      handle: str("GitHub username, like 'kentcdodds'. Send 'handle' or 'url'."),
      url: str("GitHub profile URL (https://github.com/<username>). Send 'handle' or 'url'."),
      type: str("Which repositories: 'owner' (the default), 'all' or 'member'."),
      sort: str("Order: 'updated' (the default), 'created', 'pushed' or 'full_name'."),
      direction: str("'asc' or 'desc'. Without it, 'full_name' sorts ascending and the others descending."),
      cursor: cursor("The page number from the previous response's 'cursor'. Leave it out for the first page."),
    },
  },
  {
    name: "github_user_pull_requests",
    title: "GitHub user pull requests",
    description: "List the pull requests a GitHub user opened, newest first, 30 a page. Paginate with cursor.",
    path: "/v1/scrape/github/user/pull-requests",
    params: {
      handle: str("GitHub username, like 'torvalds'.", true),
      since: str("Only pull requests opened on or after this date (YYYY-MM-DD)."),
      until: str("Only pull requests opened on or before this date (YYYY-MM-DD)."),
      cursor: cursor("The page number from the previous response's 'cursor'. Leave it out for the first page."),
    },
  },
  {
    name: "github_user_activity",
    title: "GitHub user activity",
    description: "Get a month of a GitHub user's contribution activity, as their profile shows it, newest month first. Paginate with cursor.",
    path: "/v1/scrape/github/user/activity",
    params: {
      handle: str("GitHub username, like 'kentcdodds'. Send 'handle' or 'url'."),
      url: str("GitHub profile URL (https://github.com/<username>). Send 'handle' or 'url'."),
      year: num("The year to read, like '2025'. This year by default."),
      cursor: cursor("From the previous response's 'cursor': each page goes one month back."),
    },
  },
  {
    name: "github_user_followers",
    title: "GitHub user followers",
    description: "List a GitHub user's followers, 30 a page. Paginate with cursor.",
    path: "/v1/scrape/github/user/followers",
    params: {
      handle: str("GitHub username, like 'torvalds'. Send 'handle' or 'url'."),
      url: str("GitHub profile URL (https://github.com/<username>). Send 'handle' or 'url'."),
      cursor: cursor("The page number from the previous response's 'cursor'. Leave it out for the first page."),
    },
  },
  {
    name: "github_user_following",
    title: "GitHub user following",
    description: "List the accounts a GitHub user follows, 30 a page. Paginate with cursor.",
    path: "/v1/scrape/github/user/following",
    params: {
      handle: str("GitHub username, like 'kentcdodds'. Send 'handle' or 'url'."),
      url: str("GitHub profile URL (https://github.com/<username>). Send 'handle' or 'url'."),
      cursor: cursor("The page number from the previous response's 'cursor'. Leave it out for the first page."),
    },
  },
  {
    name: "github_user_contributions",
    title: "GitHub user contributions",
    description: "Get a GitHub user's contribution calendar for a year: the total and each day's count.",
    path: "/v1/scrape/github/user/contributions",
    params: {
      handle: str("GitHub username, like 'torvalds'. Send 'handle' or 'url'."),
      url: str("GitHub profile URL (https://github.com/<username>). Send 'handle' or 'url'."),
      year: num("The year, like '2025'. This year by default."),
    },
  },
  {
    name: "github_repository",
    title: "GitHub repository",
    description: "Get a public GitHub repository: description, language, stars, forks, topics, license and dates.",
    path: "/v1/scrape/github/repository",
    params: { url: str("Repository URL (https://github.com/<owner>/<repo>).", true) },
  },
  {
    name: "github_trending_repositories",
    title: "GitHub trending repositories",
    description: "Get GitHub's trending repositories, for any or one programming language, spoken language and time range.",
    path: "/v1/scrape/github/trending/repositories",
    params: {
      language: str("A programming language, like 'javascript'. All languages by default."),
      since: str("'daily' (the default), 'weekly' or 'monthly'."),
      spoken_language_code: str("Only repositories in this spoken language, as a two-letter code like 'en'."),
    },
  },
  {
    name: "github_trending_developers",
    title: "GitHub trending developers",
    description: "Get GitHub's trending developers, for any or one programming language and time range.",
    path: "/v1/scrape/github/trending/developers",
    params: {
      language: str("A programming language, like 'python'. All languages by default."),
      since: str("'daily' (the default), 'weekly' or 'monthly'."),
    },
  },
  // ===================== Spotify =====================
  {
    name: "spotify_profile",
    title: "Spotify profile",
    description: "Get a Spotify user's public profile: name, picture, followers, public playlists and recently played artists.",
    path: "/v1/scrape/spotify/profile",
    params: { url: str("Profile URL (https://open.spotify.com/user/<id>).", true) },
  },
  {
    name: "spotify_artist",
    title: "Spotify artist",
    description: "Get a Spotify artist: profile, biography, followers, monthly listeners, top cities, discography and related artists.",
    path: "/v1/scrape/spotify/artist",
    params: {
      id: str("Spotify artist ID, like '0cGUm45nv7Z6M6qdXYQGTX'. Send 'id' or 'url'."),
      url: str("Spotify artist URL (https://open.spotify.com/artist/<id>). Send 'id' or 'url'."),
    },
  },
  {
    name: "spotify_track",
    title: "Spotify track",
    description: "Get a Spotify track: name, duration, play count, album, artists and content rating.",
    path: "/v1/scrape/spotify/track",
    params: {
      id: str("Spotify track ID, like '1ITJflybJsfarsUtiBvkfK'. Send 'id' or 'url'."),
      url: str("Spotify track URL (https://open.spotify.com/track/<id>). Send 'id' or 'url'."),
    },
  },
  {
    name: "spotify_album",
    title: "Spotify album",
    description: "Get a Spotify album: name, artists, release date, label, cover art, copyright and tracks.",
    path: "/v1/scrape/spotify/album",
    params: {
      id: str("Spotify album ID, like '0pgrg7phBbnwGJ2HBEl9EG'. Send 'id' or 'url'."),
      url: str("Spotify album URL (https://open.spotify.com/album/<id>). Send 'id' or 'url'."),
    },
  },
  {
    name: "spotify_playlist",
    title: "Spotify playlist",
    description: "Get a Spotify playlist and its tracks, 50 a page. Paginate with cursor.",
    path: "/v1/scrape/spotify/playlist",
    params: {
      id: str("Spotify playlist ID, like '37i9dQZF1DX4UtSsGT1Sbe'. Send 'id' or 'url'."),
      url: str("Spotify playlist URL (https://open.spotify.com/playlist/<id>). Send 'id' or 'url'."),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "spotify_search",
    title: "Spotify search",
    description: "Search Spotify for tracks, artists, albums, playlists, podcasts, episodes, audiobooks, genres and users at once.",
    path: "/v1/scrape/spotify/search",
    params: { query: str("What to search for.", true) },
  },
  {
    name: "spotify_podcast",
    title: "Spotify podcast",
    description: "Get a Spotify podcast: name, publisher, description, rating, topics, cover art and its latest episode.",
    path: "/v1/scrape/spotify/podcast",
    params: {
      id: str("Spotify podcast (show) ID, like '3mliji9352UAk3XnWElnDV'. Send 'id' or 'url'."),
      url: str("Spotify podcast (show) URL (https://open.spotify.com/show/<id>). Send 'id' or 'url'."),
    },
  },
  {
    name: "spotify_podcast_episodes",
    title: "Spotify podcast episodes",
    description: "List a Spotify podcast's episodes, newest first, 50 a page. Paginate with cursor.",
    path: "/v1/scrape/spotify/podcast/episodes",
    params: {
      id: str("Spotify podcast (show) ID, like '4rOoJ6Egrf8K2IrywzwOMk'. Send 'id' or 'url'."),
      url: str("Spotify podcast (show) URL (https://open.spotify.com/show/<id>). Send 'id' or 'url'."),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  // ===================== Cosmos =====================
  {
    name: "cosmos_profile",
    title: "Cosmos profile",
    description: "Get a Cosmos user's profile: name, bio, links and counts.",
    path: "/v1/scrape/cosmos/profile",
    params: { handle: str("Cosmos username, like 'design'.", true) },
  },
  {
    name: "cosmos_user_posts",
    title: "Cosmos user posts",
    description: "List a Cosmos user's posts. Paginate with cursor.",
    path: "/v1/scrape/cosmos/user/posts",
    params: {
      handle: str("Cosmos username, like 'design'.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "cosmos_user_clusters",
    title: "Cosmos user collections",
    description: "List a Cosmos user's collections. Paginate with cursor.",
    path: "/v1/scrape/cosmos/user/clusters",
    params: {
      handle: str("Cosmos username, like 'design'.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "cosmos_post",
    title: "Cosmos post",
    description: "Get a Cosmos post: caption, media, where it came from and who saved it.",
    path: "/v1/scrape/cosmos/post",
    params: { url: str("Post URL (https://www.cosmos.so/e/<id>).", true) },
  },
  {
    name: "cosmos_cluster",
    title: "Cosmos collection",
    description: "Get a Cosmos collection: name, description, cover, counts and owner.",
    path: "/v1/scrape/cosmos/cluster",
    params: { url: str("Collection URL (https://www.cosmos.so/<username>/<collection>).", true) },
  },
  {
    name: "cosmos_cluster_posts",
    title: "Cosmos collection posts",
    description: "List the posts in a Cosmos collection, 40 a page. Paginate with cursor.",
    path: "/v1/scrape/cosmos/cluster/posts",
    params: {
      url: str("Collection URL (https://www.cosmos.so/<username>/<collection>).", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "cosmos_search",
    title: "Cosmos search",
    description: "Search Cosmos posts by keyword, 40 a page. Paginate with cursor.",
    path: "/v1/scrape/cosmos/search",
    params: {
      query: str("What to search for.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  // ===================== Kick =====================
  {
    name: "kick_channel_follower_count",
    title: "Kick channel follower count",
    description: "Get a Kick channel's follower count.",
    path: "/v1/scrape/kick/channel/follower-count",
    params: { url: str("Channel URL (https://kick.com/<channel>).", true) },
  },
  {
    name: "kick_livestream",
    title: "Kick livestream",
    description: "Check whether a Kick channel is live, and get its stream when it is.",
    path: "/v1/scrape/kick/livestream",
    params: { url: str("Channel URL (https://kick.com/<channel>).", true) },
  },
  {
    name: "kick_video",
    title: "Kick video",
    description: "Get a Kick video (a past stream): title, category, duration, views and its video link.",
    path: "/v1/scrape/kick/video",
    params: { url: str("Video URL (https://kick.com/<channel>/videos/<id>).", true) },
  },
  {
    name: "kick_clip",
    title: "Kick clip",
    description: "Get a Kick clip: title, views, likes, duration, category, creator, channel and its video link.",
    path: "/v1/scrape/kick/clip",
    params: { url: str("Clip URL (https://kick.com/<channel>/clips/<id>).", true) },
  },
  {
    name: "kick_clip_transcript",
    title: "Kick clip transcript",
    description: "Get the transcript of a Kick clip from its captions.",
    path: "/v1/scrape/kick/clip/transcript",
    params: { url: str("Clip URL (https://kick.com/<channel>/clips/<id>).", true) },
  },
  // ===================== Apple Music =====================
  {
    name: "apple_music_artist",
    title: "Apple Music artist",
    description: "Get an Apple Music artist: top songs, albums, music videos, playlists and editorial notes.",
    path: "/v1/scrape/apple-music/artist",
    params: {
      id: str("Apple Music artist ID, like '159260351'. Send 'id' or 'url'."),
      url: str("Apple Music artist URL (https://music.apple.com/us/artist/<name>/<id>). Send 'id' or 'url'."),
    },
  },
  {
    name: "apple_music_album",
    title: "Apple Music album",
    description: "Get an Apple Music album: tracks, artist, artwork, release info and more by the artist.",
    path: "/v1/scrape/apple-music/album",
    params: {
      id: str("Apple Music album ID, like '1468058165'. Send 'id' or 'url'."),
      url: str("Apple Music album URL (https://music.apple.com/us/album/<name>/<id>). Send 'id' or 'url'."),
    },
  },
  {
    name: "apple_music_track",
    title: "Apple Music track",
    description: "Get an Apple Music track: title, album, artist, duration, track number and preview link.",
    path: "/v1/scrape/apple-music/track",
    params: {
      id: str("Apple Music track ID, like '1468058169'. Send 'id' or 'url'."),
      url: str("Apple Music track URL (the album link with '?i=<track id>'). Send 'id' or 'url'."),
    },
  },
  {
    name: "apple_music_search",
    title: "Apple Music search",
    description: "Search Apple Music for songs, albums, artists, playlists, stations, music videos or radio episodes.",
    path: "/v1/scrape/apple-music/search",
    params: {
      query: str("What to search for.", true),
      type: str("'all' (the default), 'song', 'album', 'artist', 'playlist', 'station', 'music_video' or 'radio_episode'."),
    },
  },
  // ===================== Bluesky =====================
  {
    name: "bluesky_profile",
    title: "Bluesky profile",
    description: "Get a Bluesky profile: display name, bio, avatar, counts and verification.",
    path: "/v1/scrape/bluesky/profile",
    params: { handle: str("Bluesky handle, like 'espn.com' or 'name.bsky.social'.", true) },
  },
  {
    name: "bluesky_user_posts",
    title: "Bluesky user posts",
    description: "List a Bluesky account's posts, newest first, 30 a page. A video's 'embed' has its stream ('playlist') and the video file the author uploaded, usually an MP4 ('downloadUrl'). Paginate with cursor.",
    path: "/v1/scrape/bluesky/user/posts",
    params: {
      handle: str("Bluesky handle, like 'espn.com'. Send 'handle' or 'user_id'."),
      user_id: str("The account's DID, like 'did:plc:x7d6j54pm22ufehkes6jo4jf'. Send 'handle' or 'user_id'."),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "bluesky_post",
    title: "Bluesky post",
    description: "Get a Bluesky post with its replies, up to 6 levels deep. A video's 'embed' has its stream ('playlist') and the video file the author uploaded, usually an MP4 ('downloadUrl'). A post that doesn't exist answers 404.",
    path: "/v1/scrape/bluesky/post",
    params: { url: str("Post URL (https://bsky.app/profile/<handle>/post/<id>).", true) },
  },
  // ===================== Kwai =====================
  {
    name: "kwai_profile",
    title: "Kwai profile",
    description: "Get a Kwai profile: name, bio, avatar, verification and counts.",
    path: "/v1/scrape/kwai/profile",
    params: {
      handle: str("Kwai username, like 'KwaiBrasilOficial'. Send 'handle' or 'url'."),
      url: str("Kwai profile URL (https://www.kwai.com/@<handle>). Send 'handle' or 'url'."),
    },
  },
  {
    name: "kwai_user_posts",
    title: "Kwai user posts",
    description: "List a Kwai account's videos, from the latest back. Paginate with cursor.",
    path: "/v1/scrape/kwai/user/posts",
    params: {
      handle: str("Kwai username, like 'KwaiBrasilOficial'. Send 'handle' or 'url'."),
      url: str("Kwai profile URL (https://www.kwai.com/@<handle>). Send 'handle' or 'url'."),
      count: num("Videos per page: 20 by default, 50 at most."),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "kwai_post",
    title: "Kwai post",
    description: "Get a Kwai video: caption, video and cover links, duration, counts, author, music and tags.",
    path: "/v1/scrape/kwai/post",
    params: { url: str("Video URL (https://www.kwai.com/@<handle>/photo/<id>).", true) },
  },
  // ===================== Snapchat =====================
  {
    name: "snapchat_profile",
    title: "Snapchat profile",
    description: "Get a public Snapchat profile: name, bio, links, subscriber count, story, highlights and Spotlight.",
    path: "/v1/scrape/snapchat/profile",
    params: { handle: str("Snapchat username, like 'zane'.", true) },
  },
  {
    name: "snapchat_spotlight",
    title: "Snapchat Spotlight",
    description: "Get a Snapchat Spotlight video: description, views, shares, comments, creator, length and video link.",
    path: "/v1/scrape/snapchat/spotlight",
    params: { url: str("Spotlight URL (https://www.snapchat.com/@<username>/spotlight/<id>).", true) },
  },
  {
    name: "snapchat_spotlight_comments",
    title: "Snapchat Spotlight comments",
    description: "List a Snapchat Spotlight video's comments, 25 a page. Paginate with cursor.",
    path: "/v1/scrape/snapchat/spotlight/comments",
    params: {
      url: str("Spotlight URL (https://www.snapchat.com/@<username>/spotlight/<id>).", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  // ===================== SoundCloud =====================
  {
    name: "soundcloud_artist",
    title: "SoundCloud artist",
    description: "Get a SoundCloud artist: name, bio, location, followers, track count and badges.",
    path: "/v1/scrape/soundcloud/artist",
    params: {
      handle: str("SoundCloud username, like 'kehlanimusic'. Send 'handle' or 'url'."),
      url: str("SoundCloud profile URL (https://soundcloud.com/<handle>). Send 'handle' or 'url'."),
    },
  },
  {
    name: "soundcloud_artist_tracks",
    title: "SoundCloud artist tracks",
    description: "List a SoundCloud artist's tracks, from the latest back, 20 a page. Paginate with cursor.",
    path: "/v1/scrape/soundcloud/artist/tracks",
    params: {
      handle: str("SoundCloud username, like 'kehlanimusic'. Send 'handle' or 'url'."),
      url: str("SoundCloud profile URL (https://soundcloud.com/<handle>). Send 'handle' or 'url'."),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "soundcloud_track",
    title: "SoundCloud track",
    description: "Get a SoundCloud track: title, description, genre, duration, plays, likes, comments, artwork and its artist.",
    path: "/v1/scrape/soundcloud/track",
    params: { url: str("Track URL (https://soundcloud.com/<artist>/<track>).", true) },
  },
  // ===================== Telegram =====================
  {
    name: "telegram_channel",
    title: "Telegram channel",
    description: "Get a public Telegram channel: name, description, avatar, subscribers and media counts.",
    path: "/v1/scrape/telegram/channel",
    params: { handle: str("Channel username, like 'telegram' for t.me/telegram.", true) },
  },
  {
    name: "telegram_channel_posts",
    title: "Telegram channel posts",
    description: "List a public Telegram channel's posts, 20 a page, from the latest back. Paginate with cursor.",
    path: "/v1/scrape/telegram/channel/posts",
    params: {
      handle: str("Channel username, like 'durov'.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "telegram_post",
    title: "Telegram post",
    description: "Get one post from a public Telegram channel: text, date, views, reactions and media.",
    path: "/v1/scrape/telegram/post",
    params: { url: str("Post URL (https://t.me/<channel>/<post id>).", true) },
  },
  // ===================== Flickr =====================
  {
    name: "flickr_post",
    title: "Flickr post",
    description: "Get one public Flickr photo or video: title, description, author, license, tags, dates, views, faves, comments and image links in 10 sizes.",
    path: "/v1/scrape/flickr/post",
    params: { url: str("Photo or video URL, like 'https://www.flickr.com/photos/library_of_congress/55703052260/'. A flic.kr short link or the photo's id works too.", true) },
  },
  {
    name: "flickr_profile",
    title: "Flickr profile",
    description: "Get a public Flickr account: names, photo, bio, location, website, join date, Pro status, photo, follower and following counts, total views and its other social links.",
    path: "/v1/scrape/flickr/profile",
    params: { url: str("Profile or photostream URL, like 'https://www.flickr.com/people/library_of_congress/', or the username in it.", true) },
  },
  {
    name: "flickr_search",
    title: "Flickr search",
    description: "Search Flickr's public photos and videos, 25 a page. Paginate with cursor.",
    path: "/v1/scrape/flickr/search",
    params: {
      query: str("Keyword or phrase to search for, like 'redwood'.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, with the same query, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "flickr_user_posts",
    title: "Flickr user posts",
    description: "List a Flickr account's public photos and videos, newest first, 25 a page. Paginate with cursor.",
    path: "/v1/scrape/flickr/user/posts",
    params: {
      url: str("Profile or photostream URL, like 'https://www.flickr.com/photos/nasahqphoto/', or the username in it.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, with the same url, for the next page. Leave it out for the first page."),
    },
  },
  // ===================== Gab =====================
  {
    name: "gab_post",
    title: "Gab post",
    description: "Get one public Gab post: its text (HTML), author, replies, reposts, likes, quotes and media links. For a repost, the original post comes in 'reblog'.",
    path: "/v1/scrape/gab/post",
    params: { url: str("Post URL, like 'https://gab.com/OrganicREV/posts/117869779357979248', or the post's id.", true) },
  },
  {
    name: "gab_profile",
    title: "Gab profile",
    description: "Get a public Gab account: id, username and display name, bio (HTML), avatar, header, join date, verified badge, and follower, following and post counts.",
    path: "/v1/scrape/gab/profile",
    params: { url: str("Profile URL, like 'https://gab.com/OrganicREV', or the username in it.", true) },
  },
  {
    name: "gab_search",
    title: "Gab search",
    description: "Search Gab's public posts by keyword, 25 a page. Paginate with cursor. An empty page still costs 1 credit.",
    path: "/v1/scrape/gab/search",
    params: {
      query: str("Keyword or phrase to search for, like 'gardening', up to 250 characters.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, with the same query, for the next page. Leave it out for the first page."),
    },
  },
  {
    name: "gab_user_posts",
    title: "Gab user posts",
    description: "List a Gab account's public posts and reposts, newest first, 20 a page. Paginate with cursor. Gab shows recent posts only, so a timeline can end early, and an empty page still costs 1 credit.",
    path: "/v1/scrape/gab/user/posts",
    params: {
      url: str("Profile URL, like 'https://gab.com/OrganicREV', or the username in it.", true),
      cursor: cursor("Send the 'cursor' from the previous response, unchanged, with the same url, for the next page. Leave it out for the first page."),
    },
  },
  // ===================== Truth Social =====================
  {
    name: "truthsocial_profile",
    title: "Truth Social profile",
    description: "Get a Truth Social profile: display name, bio, avatar, header, counts and verification.",
    path: "/v1/scrape/truthsocial/profile",
    params: { handle: str("Truth Social username, like 'realDonaldTrump'.", true) },
  },
  {
    name: "truthsocial_user_posts",
    title: "Truth Social user posts",
    description: "List a Truth Social account's posts, newest first, 20 a page. Paginate with next_max_id.",
    path: "/v1/scrape/truthsocial/user/posts",
    params: {
      handle: str("Truth Social username, like 'realDonaldTrump'. Send 'handle' or 'user_id'."),
      user_id: str("The account's ID, from Profile. Send 'handle' or 'user_id'."),
      trim: trim(),
      next_max_id: str("The 'next_max_id' from the previous response, for older posts. Leave it out for the first page."),
    },
  },
  {
    name: "truthsocial_post",
    title: "Truth Social post",
    description: "Get a Truth Social post: text, author, media, counts, and the post it quotes or replies to.",
    path: "/v1/scrape/truthsocial/post",
    params: { url: str("Post URL (https://truthsocial.com/@<username>/posts/<id>).", true) },
  },
  // ===================== Account =====================
  {
    name: "check_credits",
    title: "Check credit balance",
    description: "Check the remaining SociaVault credit balance for the configured API key. Use this to confirm you have credits before running paid scrape calls.",
    path: "/v1/credits",
    params: {},
  },
];
