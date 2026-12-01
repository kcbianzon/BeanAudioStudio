const DEFAULT_PRODUCTS = window.BEANTOWN_SOURCE_CATALOG || [];
// Public client-side key from Web3Forms; delivery goes to the inbox linked to this key.
const WEB3FORMS_ACCESS_KEY = "f285afef-347a-4087-998d-98a4309ad914";

// Supabase configuration for isolated anonymous guest carts ("My setup") & quote storage
const SUPABASE_URL = "https://kaalrpvxvvjnvqjqkevt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_6yqy5UBgafUlbBt3-Is9SA_ydvzQQnC";
const GUEST_SESSION_STORAGE_KEY = "beantown_guest_session_id";
const GUEST_CART_STORAGE_PREFIX = "beantown_guest_cart_";

function generateGuestUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getGuestSessionId() {
  try {
    // Remove legacy shared localStorage key so tabs/users never share an old cart
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("beantown-selected-products");
    }
    if (typeof sessionStorage !== "undefined") {
      let sessionId = sessionStorage.getItem(GUEST_SESSION_STORAGE_KEY);
      if (!sessionId) {
        sessionId = generateGuestUuid();
        sessionStorage.setItem(GUEST_SESSION_STORAGE_KEY, sessionId);
      }
      return sessionId;
    }
  } catch {
    // Fallback in-memory session ID if storage is blocked
  }
  if (!window.__beantownFallbackSessionId) {
    window.__beantownFallbackSessionId = generateGuestUuid();
  }
  return window.__beantownFallbackSessionId;
}

const DEFAULT_BUNDLES = [
  {
    id: "wedding",
    title: "Wedding Event",
    price: 0,
    included: { "medium-audio": 1, "qlxd-lavalier": 2, "dry-ice-cloud": 1, "uplights-6": 1, "photo-360": 1 },
    tone: "bundle-wedding",
    label: "WEDDING",
    desc: "Complete ceremony and reception AV with pristine wireless vows, dance sound, cloud fog effect, and photo booth.",
    items: [
      "Medium 4-speaker sound system",
      "2 Shure QLX-D wireless lapel / handheld mics",
      "Dry ice “Dancing on a Cloud” first dance effect",
      "Wireless battery uplighting package",
      "360 photo booth experience",
    ],
    cta: "Customize wedding",
  },
  {
    id: "corporate",
    title: "Corporate Conference",
    price: 0,
    included: {
      "medium-audio": 1,
      "qlxd-lavalier": 2,
      "tv-75": 1,
      "stream-basic": 1,
    },
    tone: "bundle-corporate",
    label: "CORPORATE",
    desc: "Presentation-ready audio, 75″ 4K Samsung displays, wireless microphones, and live streaming support for conferences and launches.",
    items: [
      "Presentation sound with QSC speakers",
      "Shure wireless lavalier & handheld mics",
      "Samsung 75″ 4K commercial display on truss",
      "Single-camera 4K live streaming setup",
      "Audio/video recording archive",
    ],
    cta: "Build corporate setup",
  },
  {
    id: "concert",
    title: "Concert & Live Performance",
    price: 0,
    included: { "large-audio": 1, "sub-kw181": 2, iem: 2, "qlxd-handheld": 2, "led-16": 1 },
    tone: "bundle-concert",
    label: "CONCERT",
    desc: "Production-focused setup for stage audio, line arrays, 18″ subwoofers, in-ear monitoring, and cinematic LED wall.",
    items: [
      "JBL VRX line array PA system",
      "Dual QSC KW181 18″ high-output subwoofers",
      "Shure PSM900 wireless IEM monitoring",
      "Behringer X32 32-channel digital console",
      "On-site sound technician & support",
    ],
    cta: "Build concert setup",
  },
  {
    id: "school",
    title: "School Dance & Social",
    price: 0,
    included: {
      "medium-audio": 1,
      "sub-thump18": 1,
      "moving-heads": 1,
      "silent-100": 1,
    },
    tone: "bundle-school",
    label: "SCHOOL",
    desc: "High-energy AV for homecomings, proms, recognition programs, and 100-headphone silent disco activations.",
    items: [
      "High-output powered speaker system",
      "18″ powered subwoofer for deep bass",
      "Intelligent moving head dance lighting",
      "100 silent disco headphones & transmitters",
      "Shure wireless mic for announcements",
    ],
    cta: "Plan school event",
  },
  {
    id: "party",
    title: "Private Party & DJ",
    price: 0,
    included: {
      "dj-basic-pkg": 1,
      "sub-kw181": 1,
      "uplights-6": 1,
      "photo-360": 1,
    },
    tone: "bundle-party",
    label: "PARTY",
    desc: "Turnkey DJ rig, 18″ powered subwoofer, battery uplights, and 360 photo booth for birthdays, anniversaries, and private club nights.",
    items: [
      "Pioneer DJ controller & sound system",
      "18″ QSC KW181 powered subwoofer",
      "Chauvet wireless battery uplighting",
      "360 rotating video booth",
      "Plug-and-play music playback",
    ],
    cta: "Customize party",
  },
  {
    id: "movie",
    title: "Outdoor Movie Night",
    price: 0,
    included: { "movie-16": 1, "qlxd-handheld": 1 },
    tone: "bundle-movie",
    label: "MOVIE NIGHT",
    desc: "16-foot inflatable movie screen with Sony high-lumen laser projector, full sound, playback gear, and complete setup.",
    items: [
      "16-ft inflatable cinema screen",
      "Sony high-lumen laser projector",
      "2 powered speakers & audio mixer",
      "Shure wireless mic for introductions",
      "Playback laptop / DVD & full setup",
    ],
    cta: "Choose screen size",
  },
  {
    id: "special-fx-pkg",
    title: "Special FX Celebration",
    price: 0,
    included: { "cold-spark-4": 1, "dry-ice-cloud": 1, "uplights-6": 1 },
    tone: "bundle-wedding",
    label: "SPECIAL FX",
    desc: "High-impact visual moments: 4 cold spark fountain machines, dry ice low-lying cloud fog, and 12 wireless uplights.",
    items: [
      "4 indoor-safe cold sparkler machines",
      "Dry ice “Dancing on a Cloud” machine",
      "12 Chauvet wireless battery uplights",
      "DMX synchronized control & refills",
      "Technician operation support",
    ],
    cta: "Book special effects",
  },
];

// The original site quotes most AV rentals individually. These bundles are
// mockup suggestions only, so do not present their old demo totals as rates.
for (const bundle of DEFAULT_BUNDLES) {
  bundle.price = 0;
  bundle.priceType = "quote";
}


// ==========================================================================
// CMS PERSISTENT DATA LAYER & ASSET CATALOG
// ==========================================================================
const CMS_STORAGE = {
  PRODUCTS: "beantown_cms_products",
  CATALOG_VERSION: "beantown_cms_catalog_version",
  BUNDLES: "beantown_cms_bundles",
  COUPONS: "beantown_cms_coupons",
  SETTINGS: "beantown_cms_settings",
  QUOTES: "beantown_cms_quotes",
  AUTH: "beantown_cms_auth",
};

const DEFAULT_COUPONS = [];

const DEFAULT_SETTINGS = {
  companyName: "Beantown Audio Rentals",
  phone: "978-601-5473",
  email: "info@beantownaudiorentals.com",
  notificationEmail: "kcbianzon@gmail.com",
  location: "Boston, MA & New England",
  hours: "Mon–Sun: 8:00 AM – 8:00 PM",
  notes: "White-glove delivery & setup across MA, NH, RI, ME & CT",
  adminEmails: ["kcbianzon@gmail.com"],
};

const DEFAULT_SAMPLE_QUOTES = [];

const BEANTOWN_ASSETS = [
  { file: "speaker-rental.jpg", label: "QSC Powered Speaker & Tripod" },
  { file: "speaker-wall.webp", label: "Concert Subwoofer Array" },
  { file: "microphone-rentals.jpeg", label: "Shure QLX-D Wireless Microphones" },
  { file: "microphone.jpg", label: "Vintage Chrome Shure 55SH Mic" },
  { file: "event-production.jpg", label: "Digital Audio Console & Live Mixing" },
  { file: "headphones.jpg", label: "Silent Disco 3-Channel Headphone" },
  { file: "silent-disco.webp", label: "Silent Disco Party Crowd" },
  { file: "outdoor-movie.jpg", label: "Inflatable Mega Outdoor Movie Screen" },
  { file: "outdoor-led-trailer.webp", label: "Outdoor High-Brightness LED Trailer" },
  { file: "photo-booth-360.jpg", label: "360 Video Photo Booth Platform" },
  { file: "69667bc3b2d970f7c3028354_MAGIC-PB-p-800.jpeg", label: "Magic Mirror Interactive Photo Booth" },
  { file: "cold-sparklers.webp", label: "Cold Sparklers Machine" },
  { file: "cold-spark-basic-package.png", label: "Basic Sparkler Package (2 Machines)" },
  { file: "cold-spark-premium-package.png", label: "Premium Sparkler Package (4 Machines)" },
  { file: "cold-spark-ultimate-package.png", label: "Ultimate Sparkler Package (6 Machines)" },
  { file: "dry-ice-cloud.png", label: "Dry Ice Machine — Dancing on a Cloud" },
  { file: "photo-ipad-mirror.png", label: "iPad Mirror Photo Booth" },
  { file: "photo-magic-mirror.png", label: "Magic Mirror Photo Booth" },
  { file: "photo-frame.png", label: "Magic Mirror with Frame Photo Booth" },
  { file: "photo-360.png", label: "360 Photo Booth" },
  { file: "silent-disco-headphones.png", label: "Silent Disco Multi-Channel LED Headphones" },
  { file: "inflatable-movie-screen.png", label: "Inflatable Movie Screen (Outdoor Movies)" },
  { file: "audio-package-small.png", label: "Small Audio Package (2 Speakers on Tripods)" },
  { file: "audio-package-medium.png", label: "Medium Audio Package (4 Speakers on Tripods)" },
  { file: "audio-package-large.png", label: "Large Audio Package (Concert Line Array & Subs)" },
  { file: "event-lighting.webp", label: "Smart Wireless Up-Lighting & Spotlights" },
  { file: "event-stage.jpg", label: "Staging Platform & Audio Truss Rig" },
  { file: "event-display.jpg", label: "Commercial 75-inch 4K Confidence Display" },
  { file: "projector-screen.jpg", label: "HD Laser Projector & FastFold Screen" },
  { file: "live-streaming.jpg", label: "Multi-Camera HD Live Broadcast Station" },
  { file: "live-event.jpg", label: "Full Arena Live Event Production" },
  { file: "concert-audio.webp", label: "Concert Audio Line Array In Action" },
  { file: "corporate-dance-floor.jpg", label: "Corporate Ballroom Stage & Cloud Effect" },
  { file: "69667bc33d884d697701e4c1_Led-Wall.png", label: "Custom Modular LED Video Wall" },
  { file: "69667bc5bf1882f6695ff917_V-SHAPE-LED-WALL-p-800.jpg", label: "V-Shape Stage LED Video Wall" },
  { file: "69667bc0827bddd685b11129_led-grand-enterance-p-800.jpg", label: "LED Wall Grand Entrance Tunnel" },
  { file: "69667bc301370fe81cc69dc9_outdoor-movie-package-led-trailer-p-800.jpg", label: "Movie Package with LED Mobile Rig" },
  { file: "69667bc51a89c0b8e055a68c_SMALL-PA-WITH-SUB--FACADE--AND-MOVERS-p-800.jpg", label: "DJ Rig with Facade & Moving Heads" },
  { file: "wedding-led-display.webp", label: "Wedding Monogram LED Display" },
  { file: "led-wall-roses.webp", label: "LED Wall Floral Wedding Backdrop" },
  { file: "video-camera.jpg", label: "Broadcast Cinema Video Camera" },
  { file: "founder-avatar.jpg", label: "Beantown AV Sound Engineer Avatar" },
  { file: "calvin-reid.jpg", label: "Production Lead Calvin Reid" },
  { file: "beantown-logo.png", label: "Beantown Logo (Dark / Standard)" },
  { file: "beantown-logo-white.png", label: "Beantown Logo (White / Header)" },
  { file: "69667bc57423e463b288c0ea_Screenshot-2025-03-25-at-1-21-51-PM-p-800.png", label: "Live Stage Production Snapshot 1" },
  { file: "69667bc6a8aed9344088bb03_Screenshot-2025-01-16-at-1-24-21-PM-p-800.png", label: "Live Stage Production Snapshot 2" },
  { file: "69667bc7f36d1b7365e11751_Screenshot-2025-01-16-at-1-28-51-PM-p-800.png", label: "Live Stage Production Snapshot 3" },
  { file: "presentation-setup.png", label: "Presentation Dual Wireless Setup" },
  { file: "live-performance-package-v2.jpg", label: "Full Live Performance Audio Package (Updated)" },
  { file: "behringer-x32-mixer.png", label: "Behringer X32 Digital Mixer" },
  { file: "behringer-x32-compact.png", label: "Behringer X32 Compact Digital Mixer" },
  { file: "allen-heath-sq7-mixer.png", label: "Allen & Heath SQ-7 32-Channel Mixer" },
  { file: "qsc-touchmix-16.png", label: "QSC TouchMix-16 Digital Mixer" },
  { file: "mackie-1402-vlz3.png", label: "Mackie 1402-VLZ3 Mixer" },
  { file: "yamaha-mg10xu.png", label: "Yamaha MG10XU Mixer" },
  { file: "basic-dj-package.png", label: "Basic DJ Package (Up to 50 Guests)" },
  { file: "standard-dj-package.png", label: "Standard DJ Package (50-150 Guests)" },
  { file: "pro-dj-package.png", label: "Pro DJ Package (150+ Guests)" },
  { file: "scrim-werks-dj-facade.png", label: "Scrim Werks Pro DJ Facade" },
  { file: "rane-seventy-two-mixer.png", label: "Rane SEVENTY-TWO DJ Mixer" },
  { file: "rane-ttm57sl-mixer.png", label: "Rane TTM 57SL DJ Mixer" },
  { file: "rane-sl4-interface.png", label: "Rane SL4 Audio Interface" },
  { file: "pioneer-djm-900nxs.png", label: "Pioneer DJM-900NXS DJ Mixer" },
  { file: "technics-sl-1200mk2.png", label: "Technics SL-1200MK2 Pro Turntable" },
  { file: "pioneer-cdj-3000.png", label: "Pioneer DJ CDJ-3000 Media Player" },
  { file: "pioneer-cdj-2000nxs2.png", label: "Pioneer CDJ-2000NXS2 Multi-Player" },
  { file: "pioneer-ddj-1000srt.png", label: "Pioneer DDJ-1000SRT DJ Controller" },
  { file: "pioneer-djm-s9.png", label: "Pioneer DJM-S9 Battle Mixer" },
];

function loadCmsProducts() {
  if (typeof localStorage !== "undefined" && localStorage.getItem(CMS_STORAGE.CATALOG_VERSION) !== "2026-11-16-public-catalog-v26") {
    // Replace the earlier mock catalog once so all product names, descriptions,
    // and rates come from the source website. Later CMS edits remain persistent.
    localStorage.removeItem(CMS_STORAGE.PRODUCTS);
    localStorage.removeItem(CMS_STORAGE.BUNDLES);
    localStorage.removeItem(CMS_STORAGE.COUPONS);
    localStorage.setItem(CMS_STORAGE.CATALOG_VERSION, "2026-11-16-public-catalog-v26");
  }
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(CMS_STORAGE.PRODUCTS) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        parsed.forEach((p) => {
          if (p.id === "small-audio") {
            p.image = "assets/beantown/audio-package-small.webp";
          }
          if (p.id === "medium-audio") {
            p.image = "assets/beantown/audio-package-medium.webp";
          }
          if (p.id === "large-audio") {
            p.image = "assets/beantown/audio-package-large.webp";
          }
          if (p.id === "powered-speakers") {
            p.image = "assets/beantown/line-array-speakers.webp";
          }
          if (p.id === "audio-monitors") {
            p.image = "assets/beantown/stage-monitor.webp";
          }
          if (p.id === "audio-cables-stands") {
            p.image = "assets/beantown/audio-cables-stands.webp";
          }
          if (p.id === "sub-thump18") {
            p.image = "assets/beantown/thump18s-subwoofer.webp";
          }
          if (p.id === "jbl-vrx-sub") {
            p.image = "assets/beantown/jbl-vrx-sub.webp";
          }
          if (p.id === "sub-ks212c") {
            p.image = "assets/beantown/qsc-ks212c-sub.webp";
          }
          if (p.id === "sub-kw181") {
            p.image = "assets/beantown/qsc-kw181-sub.webp";
          }
          if (p.id === "sub-prx618") {
            p.image = "assets/beantown/jbl-prx618-sub.webp";
          }
          if (p.id === "qlxd-handheld") {
            p.image = "assets/beantown/wireless-handheld-mic.webp";
          }
          if (p.id === "shure-sm58") {
            p.image = "assets/beantown/wired-handheld-mic.webp";
          }
          if (p.id === "qlxd-lavalier") {
            p.image = "assets/beantown/lavalier-clip-mic.webp";
          }
          if (p.id === "countryman-headset") {
            p.image = "assets/beantown/countryman-headset-mic.webp";
          }
          if (p.id === "ptt-mic") {
            p.image = "assets/beantown/push-to-talk-mic.webp";
          }
          if (p.id === "iem") {
            p.image = "assets/beantown/in-ear-monitors.webp";
          }
          if (p.id === "mic-single-package") {
            p.image = "assets/beantown/single-mic-setup.webp";
          }
          if (p.id === "mic-presentation-package") {
            p.image = "assets/beantown/presentation-setup.webp";
          }
          if (p.id === "mic-live-package") {
            p.image = "assets/beantown/live-performance-package-v2.webp";
          }
          if (p.id === "mixer-x32") {
            p.image = "assets/beantown/behringer-x32-mixer.webp";
          }
          if (p.id === "mixer-x32-compact") {
            p.image = "assets/beantown/behringer-x32-compact.webp";
          }
          if (p.id === "mixer-sq7") {
            p.image = "assets/beantown/allen-heath-sq7-mixer.webp";
          }
          if (p.id === "mixer-touchmix") {
            p.image = "assets/beantown/qsc-touchmix-16.webp";
          }
          if (p.id === "mixer-mackie1402") {
            p.image = "assets/beantown/mackie-1402-vlz3.webp";
          }
          if (p.id === "mixer-yamaha-mg10xu") {
            p.image = "assets/beantown/yamaha-mg10xu.webp";
          }
          if (p.id === "dj-basic-pkg") {
            p.image = "assets/beantown/basic-dj-package.webp";
          }
          if (p.id === "dj-standard-pkg") {
            p.image = "assets/beantown/standard-dj-package.webp";
          }
          if (p.id === "dj-pro-pkg") {
            p.image = "assets/beantown/pro-dj-package.webp";
          }
          if (p.id === "dj-facade") {
            p.image = "assets/beantown/scrim-werks-dj-facade.webp";
          }
          if (p.id === "rane-72") {
            p.image = "assets/beantown/rane-seventy-two-mixer.webp";
          }
          if (p.id === "rane-ttm57sl") {
            p.image = "assets/beantown/rane-ttm57sl-mixer.webp";
          }
          if (p.id === "rane-sl4") {
            p.image = "assets/beantown/rane-sl4-interface.webp";
          }
          if (p.id === "djm-900nxs") {
            p.image = "assets/beantown/pioneer-djm-900nxs.webp";
          }
          if (p.id === "technics-1200") {
            p.image = "assets/beantown/technics-sl-1200mk2.webp";
          }
          if (p.id === "cdj-3000") {
            p.image = "assets/beantown/pioneer-cdj-3000.webp";
          }
          if (p.id === "cdj-2000nxs2") {
            p.image = "assets/beantown/pioneer-cdj-2000nxs2.webp";
          }
          if (p.id === "ddj-1000srt") {
            p.image = "assets/beantown/pioneer-ddj-1000srt.webp";
          }
          if (p.id === "djm-s9") {
            p.image = "assets/beantown/pioneer-djm-s9.webp";
          }
          if (p.id === "video-basic-package") {
            p.image = "assets/beantown/basic-video-package.webp";
          }
          if (p.id === "video-mid-package") {
            p.image = "assets/beantown/mid-video-package.webp";
          }
          if (p.id === "video-large-package") {
            p.image = "assets/beantown/large-video-package.webp";
          }
          if (p.id === "tv-75") {
            p.image = "assets/beantown/samsung-75-tv.webp";
          }
          if (p.id === "tv-65") {
            p.image = "assets/beantown/samsung-65-tv.webp";
          }
          if (p.id === "laser-projector") {
            p.image = "assets/beantown/hd-projector.webp";
          }
          if (p.id === "fastfold-screen") {
            p.image = "assets/beantown/fastfold-screen.webp";
          }
          if (p.id === "video-switcher") {
            p.image = "assets/beantown/video-switcher.webp";
          }
          if (p.id === "led-12") {
            p.image = "assets/beantown/led-wall-12ft-package.webp";
          }
          if (p.id === "led-16") {
            p.image = "assets/beantown/led-wall-16ft-package.webp";
          }
          if (p.id === "led-custom") {
            p.image = "assets/beantown/led-wall-custom.webp";
          }
          if (p.id === "led-trailer") {
            p.image = "assets/beantown/outdoor-led-trailer.webp";
          }
          if (p.id === "stream-basic") {
            p.image = "assets/beantown/streaming-basic-package.webp";
          }
          if (p.id === "stream-pro") {
            p.image = "assets/beantown/streaming-pro-package.webp";
          }
          if (p.id === "followspot") {
            p.image = "assets/beantown/followspot.webp";
          }
          if (p.id === "moving-heads") {
            p.image = "assets/beantown/moving-heads.webp";
          }
          if (p.id === "light-bar") {
            p.image = "assets/beantown/led-light-bar.webp";
          }
          if (p.id === "pinspot-pack") {
            p.image = "assets/beantown/chauvet-ezpin-pack.webp";
          }
          if (p.id === "uplights-6") {
            p.image = "assets/beantown/chauvet-freedom-par-h9.webp";
          }
          if (p.id === "blacklight-fixtures") {
            p.image = "assets/beantown/blacklight-fixtures.webp";
          }
          if (p.id === "uplighting-package") {
            p.image = "assets/beantown/basic-uplighting-package.webp";
          }
          if (p.id === "dance-party-lighting") {
            p.image = "assets/beantown/dance-party-lighting.webp";
          }
          if (p.id === "wedding-lighting") {
            p.image = "assets/beantown/wedding-lighting.webp";
          }
          if (p.id === "stage-lighting") {
            p.image = "assets/beantown/stage-lighting.webp";
          }
          if (p.id === "outdoor-lighting") {
            p.image = "assets/beantown/outdoor-lighting.webp";
          }
          if (p.id === "cold-spark-2") {
            p.image = "assets/beantown/cold-spark-basic-package.webp";
          }
          if (p.id === "cold-spark-4") {
            p.image = "assets/beantown/cold-spark-premium-package.webp";
          }
          if (p.id === "cold-spark-ultimate") {
            p.image = "assets/beantown/cold-spark-ultimate-package.webp";
          }
          if (p.id === "dry-ice-cloud") {
            p.image = "assets/beantown/dry-ice-cloud.webp";
          }
          if (p.id === "photo-ipad-mirror") {
            p.image = "assets/beantown/photo-ipad-mirror.webp";
          }
          if (p.id === "photo-magic-mirror") {
            p.image = "assets/beantown/photo-magic-mirror.webp";
          }
          if (p.id === "photo-frame") {
            p.image = "assets/beantown/photo-frame.webp";
          }
          if (p.id === "photo-360") {
            p.image = "assets/beantown/photo-360.webp";
          }
          if (p.id.startsWith("silent-") || p.category === "Silent Disco") {
            p.image = "assets/beantown/silent-disco-headphones.webp";
          }
          if (p.id.startsWith("movie-") || p.category === "Outdoor Movies") {
            p.image = "assets/beantown/inflatable-movie-screen.webp";
          }
          // Restore prices if previously quote-only (0)
          const sourceMatch = (typeof BEANTOWN_SOURCE_CATALOG !== "undefined" ? BEANTOWN_SOURCE_CATALOG : []).find((s) => s.id === p.id);
          if (sourceMatch && (!p.price || p.priceType === "quote")) {
            p.price = sourceMatch.price;
            p.priceType = sourceMatch.priceType;
          }
        });
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Failed to parse CMS products from localStorage, using defaults", e);
  }
  return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
}

function saveCmsProducts(newProducts) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CMS_STORAGE.PRODUCTS, JSON.stringify(newProducts));
    }
    products = newProducts;
  } catch (e) {
    console.error("Failed to save CMS products to localStorage", e);
  }
}

function loadCmsBundles() {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(CMS_STORAGE.BUNDLES) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn("Failed to parse CMS bundles from localStorage, using defaults", e);
  }
  return DEFAULT_BUNDLES.map((b) => ({ ...b }));
}

function saveCmsBundles(newBundles) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CMS_STORAGE.BUNDLES, JSON.stringify(newBundles));
    }
    bundles = newBundles;
  } catch (e) {
    console.error("Failed to save CMS bundles to localStorage", e);
  }
}

function loadCmsCoupons() {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(CMS_STORAGE.COUPONS) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn("Failed to parse CMS coupons from localStorage, using defaults", e);
  }
  return DEFAULT_COUPONS.map((c) => ({ ...c }));
}

function saveCmsCoupons(newCoupons) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CMS_STORAGE.COUPONS, JSON.stringify(newCoupons));
    }
  } catch (e) {
    console.error("Failed to save CMS coupons to localStorage", e);
  }
}

function incrementCouponUsage(code) {
  if (!code) return;
  const list = loadCmsCoupons();
  const c = list.find((item) => item.code.toUpperCase() === code.toUpperCase());
  if (c) {
    c.usageCount = (c.usageCount || 0) + 1;
    saveCmsCoupons(list);
  }
}

function loadCmsSettings() {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(CMS_STORAGE.SETTINGS) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (e) {
    console.warn("Failed to parse CMS settings from localStorage, using defaults", e);
  }
  return { ...DEFAULT_SETTINGS };
}

function saveCmsSettings(newSettings) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CMS_STORAGE.SETTINGS, JSON.stringify(newSettings));
    }
  } catch (e) {
    console.error("Failed to save CMS settings to localStorage", e);
  }
}

function loadCmsQuotes() {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(CMS_STORAGE.QUOTES) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Failed to parse CMS quotes from localStorage", e);
  }
  return DEFAULT_SAMPLE_QUOTES.map((q) => ({ ...q }));
}

function saveCmsQuote(quoteRecord) {
  try {
    const list = loadCmsQuotes();
    list.unshift(quoteRecord);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CMS_STORAGE.QUOTES, JSON.stringify(list));
    }
  } catch (e) {
    console.error("Failed to record quote to CMS history", e);
  }
  syncQuoteToSupabase(quoteRecord);
}

async function syncQuoteToSupabase(quoteRecord) {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !quoteRecord) return;
  const sessionId = getGuestSessionId();
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/quote_requests`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
        "x-session-id": sessionId,
      },
      body: JSON.stringify({
        quote_id: String(quoteRecord.id || Date.now()),
        session_id: sessionId,
        customer_name: String(quoteRecord.contactName || quoteRecord.name || ""),
        customer_email: String(quoteRecord.contactEmail || quoteRecord.email || ""),
        customer_phone: String(quoteRecord.contactPhone || quoteRecord.phone || ""),
        event_type: String(quoteRecord.eventType || ""),
        event_date: String(quoteRecord.date || ""),
        payload: quoteRecord,
      }),
    });
  } catch {
    // Non-blocking if offline or before table is created
  }
}

function updateCmsQuoteStatus(id, newStatus) {
  try {
    const list = loadCmsQuotes();
    const q = list.find((item) => item.id === id);
    if (q) {
      q.status = newStatus;
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(CMS_STORAGE.QUOTES, JSON.stringify(list));
      }
    }
  } catch (e) {
    console.error("Failed to update quote status in CMS", e);
  }
}

function deleteCmsQuote(id) {
  try {
    const list = loadCmsQuotes().filter((item) => item.id !== id);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CMS_STORAGE.QUOTES, JSON.stringify(list));
    }
  } catch (e) {
    console.error("Failed to delete quote in CMS", e);
  }
}

function getCmsAuth() {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(CMS_STORAGE.AUTH) : null;
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function setCmsAuth(userObj) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CMS_STORAGE.AUTH, JSON.stringify(userObj));
    }
  } catch {}
}

function clearCmsAuth() {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(CMS_STORAGE.AUTH);
    }
  } catch {}
}

function isCmsAuthenticated() {
  const auth = getCmsAuth();
  return Boolean(auth && auth.email);
}

// Client-side image compressor for non-developers
async function compressImageToDataUrl(file, maxWidth = 1280) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    if (!file.type || !file.type.startsWith("image/")) {
      return reject(new Error("Please upload an image file (PNG, JPG, WEBP)."));
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let quality = 0.82;
        let dataUrl = canvas.toDataURL("image/jpeg", quality);
        while (dataUrl.length > 2500000 && quality > 0.4) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error("Failed to load and process image."));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Could not read file from device."));
    reader.readAsDataURL(file);
  });
}

let products = loadCmsProducts();
let bundles = loadCmsBundles();

const SERVICE_TIERS = [
  {
    id: "pickup",
    title: "Self Pickup & Return",
    badge: "Quote required",
    price: 0,
    priceType: "quote",
    desc: "Self-pickup is available for select rentals. Confirm availability and any fees when requesting a quote.",
  },
  {
    id: "delivery-setup",
    title: "Delivery, Setup & Breakdown",
    badge: "Quote required",
    price: 0,
    priceType: "quote",
    desc: "Delivery and setup are available. Confirm the service scope and price when requesting a quote.",
  },
];

const TECH_SUPPORT_OPTION = {
  id: "full-tech",
  title: "Full On-Site Technician Support",
  badge: "+$1,000",
  price: 1000,
  priceType: "fixed",
  desc: "Dedicated on-site AV technician from setup and soundcheck through event breakdown. Optional add-on compatible with any delivery option.",
};

const DURATION_OPTIONS = [
  {
    id: "1-day",
    label: "Single event",
    shortLabel: "Single event",
    multiplier: 1,
    badge: "Quote confirmed",
    desc: "Rental period and availability are confirmed in your quote.",
  },
  {
    id: "2-days",
    label: "Weekend / 2 days",
    shortLabel: "Weekend / 2 days",
    multiplier: 1,
    badge: "Quote confirmed",
    desc: "Weekend availability and pricing are confirmed in your quote.",
  },
  {
    id: "3-days",
    label: "Multi-day event",
    shortLabel: "Multi-day event",
    multiplier: 1,
    badge: "Quote confirmed",
    desc: "Multi-day availability and pricing are confirmed in your quote.",
  },
];

const PAYMENT_METHODS = [
  "ACH / Bank Transfer",
  "Credit / Debit Card",
  "Company Check",
  "Zelle",
  "Venmo",
  "PayPal",
  "Cash",
  "No preference yet",
];

const PAYMENT_METHOD_ICONS = {
  "ACH / Bank Transfer": '<path d="m3 9 9-6 9 6H3Zm2 3v6m5-6v6m4-6v6m5-6v6M3 21h18"/>',
  "Credit / Debit Card": '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h3m3 0h2"/>',
  "Company Check": '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m6 11 2 2 4-4m2 2h4M6 16h12"/>',
  "Zelle": '<path d="M7 6h10L7 18h10M12 3v3m0 12v3"/>',
  "Venmo": '<path d="m5 5 6 14h3l5-14M8 5l5 11"/>',
  "PayPal": '<path d="m5 21 3-18h6a5 5 0 0 1 0 10H8m1 8 2-13h5a4 4 0 0 1 0 8h-6"/>',
  "Cash": '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M5 9h1m12 6h1"/>',
  "No preference yet": '<circle cx="12" cy="12" r="9"/><path d="M8 12h8m-4-4v8"/>',
};

const EVENT_TYPE_CARDS = [
  {
    id: "Wedding",
    code: "01 / Wedding",
    title: "Wedding Event",
    desc: "Ceremony wireless vows, cocktail hour speakers, reception sound, dancing on a cloud & photo booth.",
    bundleId: "wedding",
  },
  {
    id: "Corporate Event",
    code: "02 / Corporate",
    title: "Corporate Event",
    desc: "Keynotes, panel microphones, 4K confidence monitors, fast-fold projection & multi-cam live streaming.",
    bundleId: "corporate",
  },
  {
    id: "School Event",
    code: "03 / Campus & School",
    title: "School Event",
    desc: "Proms, homecomings, campus socials, high-output subwoofers, moving heads & 100-headphone silent disco.",
    bundleId: "school",
  },
  {
    id: "Concert",
    code: "04 / Live Stage",
    title: "Concert",
    desc: "JBL line array systems, dual 18″ subwoofers, wireless IEM monitors, 32-ch digital mixer & LED video wall.",
    bundleId: "concert",
  },
  {
    id: "Private Party",
    code: "05 / Social & DJ",
    title: "Private Party",
    desc: "Turnkey Pioneer DJ setups, 18″ powered bass, wireless battery uplighting & 360 video booth.",
    bundleId: "party",
  },
  {
    id: "Outdoor Movie",
    code: "06 / Outdoor Cinema",
    title: "Outdoor Movie",
    desc: "12-ft to 40-ft inflatable cinema screens, high-lumen Sony laser projector, PA sound & wireless mic.",
    bundleId: "movie",
  },
];

const GUEST_BRACKETS = [
  { id: "1–50", label: "1–50 Guests", sub: "Intimate gathering or boardroom", defaultCount: 40 },
  { id: "51–150", label: "51–150 Guests", sub: "Reception, banquet or town hall", defaultCount: 120 },
  { id: "151–300", label: "151–300 Guests", sub: "Large ballroom or auditorium", defaultCount: 220 },
  { id: "300+", label: "300+ Guests", sub: "Festival, concert or campus scale", defaultCount: 400 },
];

const _nowInit = new Date();
const state = {
  builderStep: 1,
  quoteStep: 1,
  eventType: "",
  guests: null,
  guestBracket: "51–150",
  venue: "Indoor",
  duration: "1-day",
  serviceTier: "delivery-setup",
  techSupport: false,
  date: "",
  dateFlexible: false,
  eventTimeWindow: "Evening (5:00 PM – 11:00 PM)",
  calendarYear: _nowInit.getFullYear(),
  calendarMonth: _nowInit.getMonth(),
  startDate: "",
  endDate: "",
  startTime: "Start Time",
  endTime: "End Time",
  activeTimeTarget: "start",
  selectedHour: 12,
  selectedMinute: "00",
  selectedAmpm: "AM",
  pickingRangeEnd: false,
    timePickerExpanded: false,
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  couponCode: "",
  appliedCoupon: null,
  couponError: "",
  cmsTab: "overview",
  cmsSearch: "",
  cmsCategoryFilter: "All",
  cmsSortBy: "name",
  cmsEditingProduct: null,
  cmsEditingBundle: null,
  cmsEditingCoupon: null,
  cmsViewingQuote: null,
  cmsAssetModalOpen: false,
  cmsImageMode: "asset",
  cmsSelectedAsset: "",
  cmsLoginError: "",
  organization: "",
  eventName: "",
  eventLocation: "",
  locationFlexible: false,
  manualLocationMode: false,
  manualStreet: "",
  manualCity: "",
  manualState: "MA",
  manualZip: "",
  locationQuery: "",
  locationResults: [],
  locationSearching: false,
  locationCoords: { lat: 42.3601, lon: -71.0589 },
  eventNotes: "",
  paymentMethod: "No preference yet",
  builderCategory: "All",
  builderSearch: "",
  builderOnlySelected: false,
  isSubmittingQuote: false,
  quoteError: "",
  submittedQuote: null,
  selected: loadSelection(),
  bundle: null,
  category: "All",
  search: "",
  priceType: "all",
  minPrice: "",
  maxPrice: "",
  onlyPopular: false,
  onlySelected: false,
  sortBy: "recommended",
  viewMode: "grid",
};

const eventRecommendations = {
  Wedding: ["medium-audio", "qlxd-lavalier", "dry-ice-cloud", "uplights-6", "photo-360"],
  "Wedding Event": ["medium-audio", "qlxd-lavalier", "dry-ice-cloud", "uplights-6", "photo-360"],
  "Corporate Event": ["medium-audio", "qlxd-lavalier", "tv-75", "fastfold-screen", "stream-basic"],
  "School Event": ["medium-audio", "sub-thump18", "moving-heads", "silent-100", "movie-16"],
  Concert: ["large-audio", "sub-kw181", "iem", "mixer-x32", "led-16"],
  "Private Party": ["dj-basic-pkg", "sub-kw181", "uplights-6", "photo-360", "silent-100"],
  "Outdoor Movie": ["movie-16", "movie-26", "qlxd-handheld", "silent-100"],
};

const app = document.getElementById("app");
const toast = document.getElementById("toast");
let pageRevealObserver;
let lastRenderedPage = null;
let lastSidebarScrollTop = 0;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>\"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
  })[character]);
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
function getHash() {
  return location.hash.replace("#", "").split("?")[0] || "home";
}
function getHashParams() {
  return new URLSearchParams(location.hash.split("?")[1] || "");
}
function productPriceText(p) {
  if (p.priceType === "quote") return "Quote required";
  if (p.priceType === "starting") return `From ${money(p.price)}`;
  return money(p.price);
}
function bundlePriceText(bundle) {
  return bundle.priceType === "quote" ? "Quote required" : money(bundle.price);
}
function totalPriceText(totals) {
  return totals.quoteRequired ? "Quote required" : money(totals.grandTotal);
}
function productMatchesCategory(p, cat) {
  return (
    cat === "All" ||
    p.category === cat ||
    ((cat === "Audio" || cat === "Audio & Sound") &&
      (p.category === "Audio & Speakers" ||
        p.category === "Subwoofers" ||
        p.category === "Microphones" ||
        p.category === "Audio Mixers" ||
        p.category === "DJ Equipment")) ||
    (cat === "Video & Visuals" &&
      (p.category === "Video & Displays" ||
        p.category === "LED Video Walls" ||
        p.category === "Live Streaming")) ||
    (cat === "Lighting & FX" &&
      (p.category === "Event Lighting" || p.category === "Special Effects")) ||
    (cat === "LED Walls" && p.category === "LED Video Walls") ||
    ((cat === "Experiences" || cat === "Event Experiences") &&
      (p.category === "Silent Disco" ||
        p.category === "Outdoor Movies" ||
        p.category === "Photo Booths"))
  );
}
function filteredProducts() {
  const q = state.search.trim().toLowerCase();
  const minVal = state.minPrice !== "" && !Number.isNaN(Number(state.minPrice)) ? Number(state.minPrice) : null;
  const maxVal = state.maxPrice !== "" && !Number.isNaN(Number(state.maxPrice)) ? Number(state.maxPrice) : null;
  const filtered = products.filter((p) => {
    const matchesCategory = productMatchesCategory(p, state.category);
    const matchesSearch =
      !q ||
      `${p.name} ${p.category} ${p.desc} ${p.tag}`.toLowerCase().includes(q);
    const matchesPriceType =
      state.priceType === "all" || p.priceType === state.priceType;
    const matchesMin =
      minVal === null || (typeof p.price === "number" && p.price >= minVal);
    const matchesMax =
      maxVal === null || (typeof p.price === "number" && p.price <= maxVal);
    const matchesPopular =
      !state.onlyPopular ||
      /popular|most popular|concert|pro|flagship|industry|favorite/i.test(p.tag || "") ||
      p.priceType === "starting";
    const matchesSelected =
      !state.onlySelected || Boolean(state.selected[p.id]);
    return (
      matchesCategory &&
      matchesSearch &&
      matchesPriceType &&
      matchesMin &&
      matchesMax &&
      matchesPopular &&
      matchesSelected
    );
  });
  if (state.sortBy === "price-asc") {
    return [...filtered].sort((a, b) => {
      const pa = typeof a.price === "number" ? a.price : Number.POSITIVE_INFINITY;
      const pb = typeof b.price === "number" ? b.price : Number.POSITIVE_INFINITY;
      return pa - pb;
    });
  }
  if (state.sortBy === "price-desc") {
    return [...filtered].sort((a, b) => {
      const pa = typeof a.price === "number" ? a.price : -1;
      const pb = typeof b.price === "number" ? b.price : -1;
      return pb - pa;
    });
  }
  if (state.sortBy === "name-asc") {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }
  return filtered;
}
function loadSelection() {
  try {
    const sessionId = getGuestSessionId();
    const saved = typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem(GUEST_CART_STORAGE_PREFIX + sessionId)
      : null;
    if (saved === null) return {};
    const parsed = JSON.parse(saved);
    return Object.fromEntries(
      Object.entries(parsed).filter(([id, quantity]) =>
        products.some((product) => product.id === id) &&
        Number.isInteger(quantity) && quantity > 0,
      ),
    );
  } catch {
    return {};
  }
}
function sanitizeSelectedProducts() {
  const cleaned = {};
  if (!state.selected || typeof state.selected !== "object") {
    state.selected = cleaned;
    return cleaned;
  }
  for (const [id, rawQty] of Object.entries(state.selected)) {
    const product = products.find((p) => p.id === id);
    const qty = Math.min(99, Math.max(0, Math.round(Number(rawQty) || 0)));
    if (product && ((typeof product.price === "number" && product.price > 0) || product.priceType === "quote") && qty > 0) {
      cleaned[id] = qty;
    }
  }
  state.selected = cleaned;
  return cleaned;
}

let supabaseCartSyncTimer = null;

async function syncCartToSupabase(sessionId, selectedItems) {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !sessionId) return;
  try {
    if (!selectedItems || Object.keys(selectedItems).length === 0) {
      await fetch(
        `${SUPABASE_URL}/rest/v1/guest_carts?session_id=eq.${encodeURIComponent(sessionId)}`,
        {
          method: "DELETE",
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Prefer: "return=minimal",
            "x-session-id": sessionId,
          },
        },
      );
      return;
    }
    await fetch(`${SUPABASE_URL}/rest/v1/guest_carts?on_conflict=session_id`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
        "x-session-id": sessionId,
      },
      body: JSON.stringify({
        session_id: sessionId,
        items: selectedItems,
        updated_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Non-blocking if offline or before table is created
  }
}

function clearCompletedQuoteCart() {
  state.selected = {};
  state.appliedCoupon = null;
  state.couponCode = "";
  state.couponError = "";
  state.bundle = null;
  state.techSupport = false;
  const sessionId = getGuestSessionId();
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(GUEST_CART_STORAGE_PREFIX + sessionId);
    }
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("beantown-selected-products");
    }
  } catch {}
  clearTimeout(supabaseCartSyncTimer);
  syncCartToSupabase(sessionId, {});
  syncSetupCount();
  updateCartDrawer();
}

async function hydrateCartFromSupabase() {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return;
  const sessionId = getGuestSessionId();
  if (!sessionId) return;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/guest_carts?session_id=eq.${encodeURIComponent(sessionId)}&select=items&limit=1`,
      {
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Accept: "application/json",
          "x-session-id": sessionId,
        },
      },
    );
    if (!res.ok) return;
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows[0] || !rows[0].items || typeof rows[0].items !== "object") return;
    const remoteItems = rows[0].items;
    if (Object.keys(state.selected || {}).length === 0 && Object.keys(remoteItems).length > 0) {
      state.selected = remoteItems;
      sanitizeSelectedProducts();
      try {
        sessionStorage.setItem(GUEST_CART_STORAGE_PREFIX + sessionId, JSON.stringify(state.selected));
      } catch {}
      syncSetupCount();
      updateCartDrawer();
      render({ preserveScroll: true });
    }
  } catch {
    // Non-blocking fallback
  }
}

function saveSelection() {
  sanitizeSelectedProducts();
  const sessionId = getGuestSessionId();
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(GUEST_CART_STORAGE_PREFIX + sessionId, JSON.stringify(state.selected));
    }
  } catch {
    /* Keep the in-memory builder usable when storage is unavailable. */
  }
  clearTimeout(supabaseCartSyncTimer);
  const snapshot = { ...state.selected };
  supabaseCartSyncTimer = setTimeout(() => {
    syncCartToSupabase(sessionId, snapshot);
  }, 180);
}

function parseDurationText(text) {
  if (!text || typeof text !== "string") return null;
  const t = text.trim().toLowerCase();
  if (!t) return null;

  if (t.includes("week")) {
    const m = t.match(/(\d+)/);
    const weeks = m ? Math.max(1, parseInt(m[1], 10)) : 1;
    return {
      days: weeks * 7,
      multiplier: 1,
      label: `${weeks} Week${weeks > 1 ? "s" : ""}`,
      badge: "Quote confirmed"
    };
  }

  if (t.includes("weekend")) {
    return {
      days: 2,
      multiplier: 1,
      label: "Weekend / 2 days",
      badge: "Quote confirmed"
    };
  }

  const dayMatch = t.match(/(\d+)/);
  if (dayMatch) {
    const days = Math.max(1, parseInt(dayMatch[1], 10));
    if (days === 1) {
      return { days: 1, multiplier: 1, label: "1 Day", badge: "Quote confirmed" };
    }
    if (days === 2) {
      return { days: 2, multiplier: 1, label: "2 Days", badge: "Quote confirmed" };
    }
    if (days === 3) {
      return { days: 3, multiplier: 1, label: "3 Days", badge: "Quote confirmed" };
    }
    return {
      days,
      multiplier: 1,
      label: `${days} Days`,
      badge: "Quote confirmed"
    };
  }

  return null;
}

function calculateQuoteTotals() {
  sanitizeSelectedProducts();
  const lineItems = Object.entries(state.selected)
    .map(([id, quantity]) => {
      const product = products.find((item) => item.id === id);
      const qty = Math.min(99, Math.max(1, Math.round(Number(quantity) || 0)));
      if (!product) return null;
      const unitPrice = Number(product.price) || 0;
      const lineSubtotal = unitPrice * qty;
      return {
        product,
        qty,
        unitPrice,
        lineSubtotal,
      };
    })
    .filter(Boolean);

  const totalUnits = lineItems.reduce((sum, item) => sum + item.qty, 0);
  const equipmentBaseSubtotal = lineItems.reduce((sum, item) => sum + item.lineSubtotal, 0);
  let durationOption = DURATION_OPTIONS.find((d) => d.id === state.duration) || DURATION_OPTIONS[0];
  if (state.customDurationText) {
    const parsed = parseDurationText(state.customDurationText);
    if (parsed) {
      durationOption = {
        id: "custom",
        label: parsed.label,
        shortLabel: parsed.label,
        multiplier: parsed.multiplier,
        badge: parsed.badge
      };
    }
  }
  const equipmentDurationTotal = Math.round(equipmentBaseSubtotal * durationOption.multiplier);
  const durationSurcharge = equipmentDurationTotal - equipmentBaseSubtotal;
  const serviceOption = SERVICE_TIERS.find((s) => s.id === state.serviceTier) || SERVICE_TIERS[0];
  const serviceFee = lineItems.length > 0 ? serviceOption.price : 0;
  const techSupportSelected = Boolean(state.techSupport);
  const techSupportFee = lineItems.length > 0 && techSupportSelected ? TECH_SUPPORT_OPTION.price : 0;
  const quoteRequired = lineItems.some(({ product }) => product.priceType === "quote") || (lineItems.length > 0 && serviceOption.priceType === "quote");

  // Loophole-free coupon discount math
  let appliedCoupon = null;
  let discountAmount = 0;
  if (state.appliedCoupon) {
    const c = state.appliedCoupon;
    if (c.active !== false) {
      const minReq = Number(c.minOrder) || 0;
      const meetsMin = minReq === 0 || equipmentDurationTotal >= minReq;
      const notExpired = !c.expiryDate || new Date(c.expiryDate + "T23:59:59") >= new Date();
      if (meetsMin && notExpired) {
        appliedCoupon = c;
        if (c.type === "percent") {
          discountAmount = Math.round(equipmentDurationTotal * (Number(c.value) / 100));
        } else {
          discountAmount = Math.min(equipmentDurationTotal, Math.round(Number(c.value) || 0));
        }
        discountAmount = Math.max(0, discountAmount);
      }
    }
  }

  const baseGrandTotal = equipmentDurationTotal + serviceFee + techSupportFee;
  const grandTotal = Math.max(0, (equipmentDurationTotal - discountAmount) + serviceFee + techSupportFee);

  // Check if current selection matches a bundle exactly
  let matchedBundle = null;
  for (const b of bundles) {
    const bEntries = Object.entries(b.included || {});
    if (
      bEntries.length === lineItems.length &&
      bEntries.every(([pid, bQty]) => state.selected[pid] === bQty)
    ) {
      matchedBundle = b;
      break;
    }
  }

  return {
    lineItems,
    uniqueCount: lineItems.length,
    totalUnits,
    equipmentBaseSubtotal,
    durationOption,
    durationSurcharge,
    equipmentDurationTotal,
    serviceOption,
    serviceFee,
    techSupportSelected,
    techSupportOption: TECH_SUPPORT_OPTION,
    techSupportFee,
    quoteRequired,
    coupon: appliedCoupon,
    discountAmount,
    baseGrandTotal,
    grandTotal,
    matchedBundle,
  };
}
function syncSetupCount() {
  const count = Object.values(state.selected).reduce((sum, quantity) => sum + quantity, 0);
  const badge = document.querySelector("#setupCount");
  if (badge) badge.textContent = String(count);
  const link = document.querySelector("#setupLink");
  link?.setAttribute("aria-label", `My setup, ${count} item${count === 1 ? "" : "s"}`);
}
function productImage(p) {
  if (p && p.id === "small-audio") {
    return "assets/beantown/audio-package-small.webp";
  }
  if (p && p.id === "medium-audio") {
    return "assets/beantown/audio-package-medium.webp";
  }
  if (p && p.id === "large-audio") {
    return "assets/beantown/audio-package-large.webp";
  }
  if (p && p.id === "powered-speakers") {
    return "assets/beantown/line-array-speakers.webp";
  }
  if (p && p.id === "audio-monitors") {
    return "assets/beantown/stage-monitor.webp";
  }
  if (p && p.id === "audio-cables-stands") {
    return "assets/beantown/audio-cables-stands.webp";
  }
  if (p && p.id === "sub-thump18") {
    return "assets/beantown/thump18s-subwoofer.webp";
  }
  if (p && p.id === "jbl-vrx-sub") {
    return "assets/beantown/jbl-vrx-sub.webp";
  }
  if (p && p.id === "sub-ks212c") {
    return "assets/beantown/qsc-ks212c-sub.webp";
  }
  if (p && p.id === "sub-kw181") {
    return "assets/beantown/qsc-kw181-sub.webp";
  }
  if (p && p.id === "sub-prx618") {
    return "assets/beantown/jbl-prx618-sub.webp";
  }
  if (p && p.id === "qlxd-handheld") {
    return "assets/beantown/wireless-handheld-mic.webp";
  }
  if (p && p.id === "shure-sm58") {
    return "assets/beantown/wired-handheld-mic.webp";
  }
  if (p && p.id === "qlxd-lavalier") {
    return "assets/beantown/lavalier-clip-mic.webp";
  }
  if (p && p.id === "countryman-headset") {
    return "assets/beantown/countryman-headset-mic.webp";
  }
  if (p && p.id === "ptt-mic") {
    return "assets/beantown/push-to-talk-mic.webp";
  }
  if (p && p.id === "iem") {
    return "assets/beantown/in-ear-monitors.webp";
  }
  if (p && p.id === "mic-single-package") {
    return "assets/beantown/single-mic-setup.webp";
  }
  if (p && p.id === "mic-presentation-package") {
    return "assets/beantown/presentation-setup.webp";
  }
  if (p && p.id === "mic-live-package") {
    return "assets/beantown/live-performance-package-v2.webp";
  }
  if (p && p.id === "mixer-x32") {
    return "assets/beantown/behringer-x32-mixer.webp";
  }
  if (p && p.id === "mixer-x32-compact") {
    return "assets/beantown/behringer-x32-compact.webp";
  }
  if (p && p.id === "mixer-sq7") {
    return "assets/beantown/allen-heath-sq7-mixer.webp";
  }
  if (p && p.id === "mixer-touchmix") {
    return "assets/beantown/qsc-touchmix-16.webp";
  }
  if (p && p.id === "mixer-mackie1402") {
    return "assets/beantown/mackie-1402-vlz3.webp";
  }
  if (p && p.id === "mixer-yamaha-mg10xu") {
    return "assets/beantown/yamaha-mg10xu.webp";
  }
  if (p && p.id === "dj-basic-pkg") {
    return "assets/beantown/basic-dj-package.webp";
  }
  if (p && p.id === "dj-standard-pkg") {
    return "assets/beantown/standard-dj-package.webp";
  }
  if (p && p.id === "dj-pro-pkg") {
    return "assets/beantown/pro-dj-package.webp";
  }
  if (p && p.id === "dj-facade") {
    return "assets/beantown/scrim-werks-dj-facade.webp";
  }
  if (p && p.id === "rane-72") {
    return "assets/beantown/rane-seventy-two-mixer.webp";
  }
  if (p && p.id === "rane-ttm57sl") {
    return "assets/beantown/rane-ttm57sl-mixer.webp";
  }
  if (p && p.id === "rane-sl4") {
    return "assets/beantown/rane-sl4-interface.webp";
  }
  if (p && p.id === "djm-900nxs") {
    return "assets/beantown/pioneer-djm-900nxs.webp";
  }
  if (p && p.id === "technics-1200") {
    return "assets/beantown/technics-sl-1200mk2.webp";
  }
  if (p && p.id === "cdj-3000") {
    return "assets/beantown/pioneer-cdj-3000.webp";
  }
  if (p && p.id === "cdj-2000nxs2") {
    return "assets/beantown/pioneer-cdj-2000nxs2.webp";
  }
  if (p && p.id === "ddj-1000srt") {
    return "assets/beantown/pioneer-ddj-1000srt.webp";
  }
  if (p && p.id === "djm-s9") {
    return "assets/beantown/pioneer-djm-s9.webp";
  }
  if (p && p.id === "video-basic-package") {
    return "assets/beantown/basic-video-package.webp";
  }
  if (p && p.id === "video-mid-package") {
    return "assets/beantown/mid-video-package.webp";
  }
  if (p && p.id === "video-large-package") {
    return "assets/beantown/large-video-package.webp";
  }
  if (p && p.id === "tv-75") {
    return "assets/beantown/samsung-75-tv.webp";
  }
  if (p && p.id === "tv-65") {
    return "assets/beantown/samsung-65-tv.webp";
  }
  if (p && p.id === "laser-projector") {
    return "assets/beantown/hd-projector.webp";
  }
  if (p && p.id === "fastfold-screen") {
    return "assets/beantown/fastfold-screen.webp";
  }
  if (p && p.id === "video-switcher") {
    return "assets/beantown/video-switcher.webp";
  }
  if (p && p.id === "led-12") {
    return "assets/beantown/led-wall-12ft-package.webp";
  }
  if (p && p.id === "led-16") {
    return "assets/beantown/led-wall-16ft-package.webp";
  }
  if (p && p.id === "led-custom") {
    return "assets/beantown/led-wall-custom.webp";
  }
  if (p && p.id === "led-trailer") {
    return "assets/beantown/outdoor-led-trailer.webp";
  }
  if (p && p.id === "stream-basic") {
    return "assets/beantown/streaming-basic-package.webp";
  }
  if (p && p.id === "stream-pro") {
    return "assets/beantown/streaming-pro-package.webp";
  }
  if (p && p.id === "followspot") {
    return "assets/beantown/followspot.webp";
  }
  if (p && p.id === "moving-heads") {
    return "assets/beantown/moving-heads.webp";
  }
  if (p && p.id === "light-bar") {
    return "assets/beantown/led-light-bar.webp";
  }
  if (p && p.id === "pinspot-pack") {
    return "assets/beantown/chauvet-ezpin-pack.webp";
  }
  if (p && p.id === "uplights-6") {
    return "assets/beantown/chauvet-freedom-par-h9.webp";
  }
  if (p && p.id === "blacklight-fixtures") {
    return "assets/beantown/blacklight-fixtures.webp";
  }
  if (p && p.id === "uplighting-package") {
    return "assets/beantown/basic-uplighting-package.webp";
  }
  if (p && p.id === "dance-party-lighting") {
    return "assets/beantown/dance-party-lighting.webp";
  }
  if (p && p.id === "wedding-lighting") {
    return "assets/beantown/wedding-lighting.webp";
  }
  if (p && p.id === "stage-lighting") {
    return "assets/beantown/stage-lighting.webp";
  }
  if (p && p.id === "outdoor-lighting") {
    return "assets/beantown/outdoor-lighting.webp";
  }
  if (p && p.id === "cold-spark-2") {
    return "assets/beantown/cold-spark-basic-package.webp";
  }
  if (p && p.id === "cold-spark-4") {
    return "assets/beantown/cold-spark-premium-package.webp";
  }
  if (p && p.id === "cold-spark-ultimate") {
    return "assets/beantown/cold-spark-ultimate-package.webp";
  }
  if (p && p.id === "dry-ice-cloud") {
    return "assets/beantown/dry-ice-cloud.webp";
  }
  if (p && p.id === "photo-ipad-mirror") {
    return "assets/beantown/photo-ipad-mirror.webp";
  }
  if (p && p.id === "photo-magic-mirror") {
    return "assets/beantown/photo-magic-mirror.webp";
  }
  if (p && p.id === "photo-frame") {
    return "assets/beantown/photo-frame.webp";
  }
  if (p && p.id === "photo-360") {
    return "assets/beantown/photo-360.webp";
  }
  if (p && (p.id.startsWith("silent-") || p.category === "Silent Disco")) {
    return "assets/beantown/silent-disco-headphones.webp";
  }
  if (p && (p.id.startsWith("movie-") || p.category === "Outdoor Movies")) {
    return "assets/beantown/inflatable-movie-screen.webp";
  }
  if (p && p.image) return p.image;
  if (p.category === "Special Effects" && p.id.startsWith("cold-spark")) {
    return "assets/beantown/cold-sparklers.webp";
  }
  if (p.category === "Special Effects" && p.id.startsWith("dry-ice")) {
    return "assets/beantown/corporate-dance-floor.jpg";
  }
  if (p.id === "led-trailer") {
    return "assets/beantown/outdoor-led-trailer.webp";
  }
  if (p.category === "Event Lighting") {
    return "assets/beantown/event-lighting.webp";
  }
  if (p.category === "Subwoofers") {
    return "assets/beantown/speaker-wall.webp";
  }
  if (p.category === "DJ Equipment") {
    return "assets/beantown/69667bc51a89c0b8e055a68c_SMALL-PA-WITH-SUB--FACADE--AND-MOVERS-p-800.jpg";
  }
  if (p.category === "Silent Disco") {
    return "assets/beantown/headphones.jpg";
  }
  if (p.category === "Outdoor Movies") {
    return "assets/beantown/outdoor-movie.jpg";
  }
  if (p.id === "photo-360") {
    return "assets/beantown/photo-booth-360.jpg";
  }
  if (p.category === "Photo Booths") {
    return "assets/beantown/69667bc3b2d970f7c3028354_MAGIC-PB-p-800.jpeg";
  }
  if (p.category === "Microphones") {
    return "assets/beantown/microphone-rentals.jpeg";
  }
  if (p.category === "Audio Mixers") {
    return "assets/beantown/event-production.jpg";
  }
  if (p.category === "LED Video Walls") {
    return "assets/beantown/69667bc33d884d697701e4c1_Led-Wall.png";
  }
  if (p.category === "Video & Displays" && p.id.startsWith("tv-")) {
    return "assets/beantown/event-display.jpg";
  }
  if (p.category === "Video & Displays") {
    return "assets/beantown/projector-screen.jpg";
  }
  if (p.category === "Live Streaming") {
    return "assets/beantown/live-streaming.jpg";
  }
  if (p.category === "Audio & Speakers") {
    return "assets/beantown/speaker-rental.jpg";
  }
  return "assets/beantown/event-stage.jpg";
}

function bundleImage(bundle) {
  if (bundle && bundle.image) return bundle.image;
  const photo = {
    wedding: "event-production.jpg",
    corporate: "projector-screen.jpg",
    school: "event-stage.jpg",
    concert: "live-event.jpg",
    party: "event-production.jpg",
    movie: "event-display.jpg",
  }[bundle.id] || "event-stage.jpg";
  return `assets/beantown/${photo}`;
}

const expandedRentalDescriptions = new Set();
let rentalCardAlignmentFrame = 0;

function alignMobileRentalCards() {
  cancelAnimationFrame(rentalCardAlignmentFrame);
  rentalCardAlignmentFrame = requestAnimationFrame(() => {
    const grid = document.getElementById("rentalsProductGrid");
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll(".product-card"));
    const properties = ["--rental-title-height", "--rental-tag-height", "--rental-price-height", "--rental-card-height"];
    cards.forEach((card) => properties.forEach((property) => card.style.removeProperty(property)));
    if (!window.matchMedia("(max-width: 820px)").matches || grid.classList.contains("is-list")) return;

    // Measure the collapsed layout so an open description cannot enlarge its neighbor.
    const expanded = cards.filter((card) => card.classList.contains("is-description-expanded"));
    expanded.forEach((card) => card.classList.remove("is-description-expanded"));
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const rows = [];
    for (let i = 0; i < cards.length; i += columns) rows.push(cards.slice(i, i + columns));
    const slots = [["h3", "--rental-title-height"], [".badge", "--rental-tag-height"], [".price", "--rental-price-height"]];
    const measurements = rows.map((row) => slots.map(([selector]) => Math.max(...row.map((card) => card.querySelector(selector).getBoundingClientRect().height))));
    rows.forEach((row, index) => slots.forEach(([, property], slot) => row.forEach((card) => card.style.setProperty(property, `${measurements[index][slot]}px`))));
    const heights = rows.map((row) => Math.max(...row.map((card) => card.getBoundingClientRect().height)));
    rows.forEach((row, index) => row.forEach((card) => card.style.setProperty("--rental-card-height", `${heights[index]}px`)));
    expanded.forEach((card) => card.classList.add("is-description-expanded"));
  });
}

function productCard(p) {
  const image = productImage(p);
  const quantity = state.selected[p.id] || 0;
  const descriptionExpanded = expandedRentalDescriptions.has(p.id);
  const descriptionId = `rental-description-${encodeURIComponent(p.id)}`;
  const isContainWhite = (
    p.id === "small-audio" ||
    p.id === "medium-audio" ||
    p.id === "large-audio" ||
    p.id === "powered-speakers" ||
    p.id === "audio-monitors" ||
    p.id === "audio-cables-stands" ||
    p.id === "sub-thump18" ||
    p.id === "jbl-vrx-sub" ||
    p.id === "sub-ks212c" ||
    p.id === "sub-kw181" ||
    p.id === "sub-prx618" ||
    p.id === "qlxd-handheld" ||
    p.id === "shure-sm58" ||
    p.id === "qlxd-lavalier" ||
    p.id === "countryman-headset" ||
    p.id === "ptt-mic" ||
    p.id === "iem" ||
    p.id === "mic-single-package" ||
    p.id === "mic-presentation-package" ||
    p.id === "mixer-x32" ||
    p.id === "mixer-x32-compact" ||
    p.id === "mixer-sq7" ||
    p.id === "mixer-touchmix" ||
    p.id === "mixer-mackie1402" ||
    p.id === "mixer-yamaha-mg10xu" ||
    p.id === "dj-basic-pkg" ||
    p.id === "dj-standard-pkg" ||
    p.id === "dj-pro-pkg" ||
    p.id === "dj-facade" ||
    p.id === "rane-72" ||
    p.id === "rane-ttm57sl" ||
    p.id === "rane-sl4" ||
    p.id === "djm-900nxs" ||
    p.id === "technics-1200" ||
    p.id === "cdj-3000" ||
    p.id === "cdj-2000nxs2" ||
    p.id === "ddj-1000srt" ||
    p.id === "djm-s9" ||
    p.id === "video-basic-package" ||
    p.id === "video-mid-package" ||
    p.id === "video-large-package" ||
    p.id === "tv-75" ||
    p.id === "tv-65" ||
    p.id === "laser-projector" ||
    p.id === "fastfold-screen" ||
    p.id === "video-switcher" ||
    p.id === "followspot" ||
    p.id === "moving-heads" ||
    p.id === "light-bar" ||
    p.id === "pinspot-pack" ||
    p.id === "uplights-6" ||
    p.id === "blacklight-fixtures" ||
    p.id === "uplighting-package" ||
    p.id === "dance-party-lighting" ||
    p.id === "wedding-lighting" ||
    p.id === "stage-lighting" ||
    p.id === "outdoor-lighting" ||
    p.id === "cold-spark-2" ||
    p.id === "cold-spark-4" ||
    p.id === "cold-spark-ultimate" ||
    p.id === "dry-ice-cloud" ||
    p.id === "photo-ipad-mirror" ||
    p.id === "photo-magic-mirror" ||
    p.id === "photo-frame" ||
    p.id === "photo-360" ||
    p.id.startsWith("silent-") ||
    p.category === "Silent Disco" ||
    (image && (
      image.includes("audio-package") ||
      image.includes("line-array") ||
      image.includes("stage-monitor") ||
      image.includes("audio-cables") ||
      image.includes("thump18s") ||
      image.includes("jbl-vrx") ||
      image.includes("qsc-ks212c") ||
      image.includes("kw181") ||
      image.includes("prx618") ||
      image.includes("handheld") ||
      image.includes("lavalier") ||
      image.includes("countryman") ||
      image.includes("push-to-talk") ||
      image.includes("in-ear") ||
      image.includes("single-mic") ||
      image.includes("presentation-setup") ||
      image.includes("behringer-x32") ||
      image.includes("allen-heath-sq7") ||
      image.includes("qsc-touchmix") ||
      image.includes("mackie-1402") ||
      image.includes("yamaha-mg10xu") ||
      image.includes("basic-dj") ||
      image.includes("standard-dj") ||
      image.includes("pro-dj") ||
      image.includes("scrim-werks") ||
      image.includes("dj-facade") ||
      image.includes("rane-seventy") ||
      image.includes("rane-ttm") ||
      image.includes("rane-sl4") ||
      image.includes("djm-900") ||
      image.includes("technics-sl") ||
      image.includes("pioneer-cdj") ||
      image.includes("pioneer-ddj") ||
      image.includes("pioneer-djm-s9") ||
      image.includes("cdj-3000") ||
      image.includes("cdj-2000") ||
      image.includes("ddj-1000") ||
      image.includes("djm-s9") ||
      image.includes("basic-video") ||
      image.includes("mid-video") ||
      image.includes("large-video") ||
      image.includes("samsung-75") ||
      image.includes("samsung-65") ||
      image.includes("hd-projector") ||
      image.includes("fastfold-screen") ||
      image.includes("video-switcher") ||
      image.includes("led-wall") ||
      image.includes("outdoor-led-trailer") ||
      image.includes("streaming-basic") ||
      image.includes("streaming-pro") ||
      image.includes("followspot") ||
      image.includes("moving-heads") ||
      image.includes("led-light-bar") ||
      image.includes("blacklight-fixtures") ||
      image.includes("chauvet-ezpin") ||
      image.includes("chauvet-freedom") ||
      image.includes("basic-uplighting") ||
      image.includes("dance-party-lighting") ||
      image.includes("wedding-lighting") ||
      image.includes("stage-lighting") ||
      image.includes("outdoor-lighting") ||
      image.includes("cold-spark") ||
      image.includes("dry-ice-cloud") ||
      image.includes("photo-ipad-mirror") ||
      image.includes("photo-magic-mirror") ||
      image.includes("photo-frame") ||
      image.includes("photo-360") ||
      image.includes("silent-disco-headphones") ||
      image.includes("headphones")
    ))
  );
  const isBlackFrame =
    p.id === "mic-live-package" ||
    (image && image.includes("live-performance"));
  const mediaClass = isBlackFrame ? "is-black-frame is-live-package" : (isContainWhite ? "audio-pkg-media" : (p.tone || ""));
  const photoClass = isBlackFrame ? "is-black-frame-photo is-live-photo" : (isContainWhite ? "audio-pkg-img" : "");
  return `<article class="product-card reveal ${descriptionExpanded ? "is-description-expanded" : ""}"><div class="product-media has-image ${mediaClass}"><img class="product-photo ${photoClass}" src="${image}" alt="${p.name}" loading="lazy" referrerpolicy="no-referrer"></div><div class="product-meta"><span class="badge">${p.tag}</span><h3>${p.name}</h3><div class="product-description-wrap"><p id="${descriptionId}">${p.desc}</p><button type="button" class="product-description-toggle" data-toggle-description="${escapeHtml(p.id)}" aria-expanded="${descriptionExpanded}" aria-controls="${descriptionId}" aria-label="${escapeHtml(`${descriptionExpanded ? "Hide" : "Show"} full description for ${p.name}`)}"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg></button></div><div class="price-row"><span class="price">${productPriceText(p)}</span><button class="text-btn add-product-btn ${quantity ? "is-added" : ""}" data-add="${p.id}" aria-label="${quantity ? `${quantity} added. Add another ${p.name}` : `Add ${p.name} to my setup`}">${quantity ? `Added · ${quantity} +` : "Add to setup +"}</button></div></div></article>`;
}
// Client stories — rotating half-moon wheel.
// SAMPLE COPY: these quotes are placeholders for the mockup. Replace them with approved client reviews
// (and real event photos) before launch. `photo` files live in assets/beantown/.
const testimonialSlots = [
  { quote: "The equipment was reliable and everything sounded great throughout the event.", who: "Concert client", place: "Worcester, MA", photo: "concert-audio.webp", initials: "CC" },
  { quote: "The setup team had everything ready before our guests arrived.", who: "Corporate client", place: "Cambridge, MA", photo: "projector-screen.jpg", initials: "CO" },
  { quote: "Delivery was smooth, and communication was clear from start to finish.", who: "Wedding client", place: "Boston, MA", photo: "event-production.jpg", initials: "WC" },
  { quote: "Everything came together effortlessly, from setup through wrap.", who: "Private party host", place: "Brookline, MA", photo: "corporate-dance-floor.jpg", initials: "PH" },
  { quote: "The inflatable screen was a hit. Picture and sound were perfect for the whole crowd.", who: "Movie night host", place: "Somerville, MA", photo: "outdoor-movie.jpg", initials: "MN" },
  { quote: "Three channels, zero noise complaints, and every guest loved the headphones.", who: "Silent disco client", place: "Boston, MA", photo: "silent-disco.webp", initials: "SD" },
  { quote: "The 360 booth was the highlight of the night. Guests lined up for hours.", who: "Photo booth client", place: "Newton, MA", photo: "photo-booth-360.jpg", initials: "PB" },
  { quote: "The LED wall looked stunning and made our keynote feel like a real production.", who: "Conference client", place: "Boston, MA", photo: "led-wall-roses.webp", initials: "LW" },
  { quote: "Our hybrid event streamed flawlessly with clear audio for remote guests.", who: "Live stream client", place: "Cambridge, MA", photo: "live-streaming.jpg", initials: "LS" },
  { quote: "Lighting and sound turned our gym into a real dance floor.", who: "School event planner", place: "Newton, MA", photo: "event-lighting.webp", initials: "SE" },
  { quote: "The cold sparklers gave our grand entrance exactly the wow moment we wanted.", who: "Special FX client", place: "Cape Cod, MA", photo: "cold-sparklers.webp", initials: "FX" },
  { quote: "Powerful, clean sound that filled the whole venue. We will book again.", who: "Event organizer", place: "New England", photo: "speaker-wall.webp", initials: "EO" },
];
function testimonialCard(slot, index) {
  return `<article class="tw-card sb-card" data-sb-card data-index="${index}">
    <div class="tw-photo">
      <img src="assets/beantown/${slot.photo}" alt="${escapeHtml(slot.who)}" width="520" height="360" decoding="async" draggable="false">
    </div>
    <div class="tw-body">
      <div class="tw-stars" role="img" aria-label="Rated 5 out of 5 stars">★★★★★</div>
      <p>“${escapeHtml(slot.quote)}”</p>
      <div class="tw-person">
        <span class="tw-avatar" aria-hidden="true">${escapeHtml(slot.initials)}</span>
        <div class="tw-person-meta">
          <strong>${escapeHtml(slot.who)}</strong>
          <small>${escapeHtml(slot.place)}</small>
        </div>
      </div>
    </div>
  </article>`;
}

function testimonialSection() {
  const doubled = [...testimonialSlots, ...testimonialSlots];
  const cards = doubled.map((slot, idx) => testimonialCard(slot, idx)).join("");
  return `<section class="section tw-section sb-section" data-sb-section aria-labelledby="twHeading">
    <div class="tw-layout sb-layout">
      <div class="tw-stage sb-stage" data-tw-stage role="region" aria-label="Client testimonials strip">
        <div class="tw-wheel sb-track" data-tw-wheel>${cards}</div>
      </div>
      <div class="testimonial-copy">
        <span class="eyebrow">CLIENT STORIES</span>
        <h2 id="twHeading">What <span>Clients</span> Say<br>About Our <span>Setup</span></h2>
        <p>Thoughtful support, dependable equipment, and a smoother event from setup to wrap.</p>
      </div>
    </div>
  </section>`;
}

let testimonialWheelCleanup = null;
function initTestimonialWheel() {
  testimonialWheelCleanup?.();
  testimonialWheelCleanup = null;
  const stage = document.querySelector("[data-tw-stage]");
  const track = stage?.querySelector("[data-tw-wheel]");
  if (!stage || !track) return;

  const cards = Array.from(track.querySelectorAll(".sb-card"));
  const totalCount = cards.length;
  const halfCount = Math.floor(totalCount / 2);
  if (!halfCount) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let offsetY = 0;
  let singleSetHeight = 0;
  let lastTime = performance.now();
  let hoverFactor = 1;
  let targetHoverFactor = 1;
  let inView = true;
  let raf = 0;

  const measure = () => {
    const gap = parseFloat(getComputedStyle(track).rowGap || getComputedStyle(track).gap || "24") || 24;
    let y = 0;
    for (let i = 0; i < halfCount; i++) {
      const h = cards[i].offsetHeight || 224;
      y += h + gap;
    }
    singleSetHeight = y;
  };

  const applyPosition = () => {
    if (!singleSetHeight) measure();
    if (!singleSetHeight) return;
    offsetY = ((offsetY % singleSetHeight) + singleSetHeight) % singleSetHeight;
    track.style.transform = `translate3d(0, ${-offsetY.toFixed(2)}px, 0)`;
  };

  const tick = (now) => {
    if (!stage.isConnected) {
      testimonialWheelCleanup?.();
      return;
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;

    hoverFactor += (targetHoverFactor - hoverFactor) * Math.min(1, dt * 8);
    const baseSpeed = 30 * hoverFactor;
    offsetY += baseSpeed * dt;

    applyPosition();
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (reducedMotion || raf || !inView) return;
    lastTime = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const onEnter = (e) => {
    if (e.pointerType === "mouse") targetHoverFactor = 0;
  };
  const onLeave = () => {
    targetHoverFactor = 1;
  };

  stage.addEventListener("pointerenter", onEnter);
  stage.addEventListener("pointerleave", onLeave);

  const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(() => {
    measure();
    applyPosition();
  }) : null;
  resizeObserver?.observe(stage);

  const viewObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      }, { rootMargin: "160px 0px" })
    : null;
  viewObserver?.observe(stage);

  testimonialWheelCleanup = () => {
    stop();
    stage.removeEventListener("pointerenter", onEnter);
    stage.removeEventListener("pointerleave", onLeave);
    resizeObserver?.disconnect();
    viewObserver?.disconnect();
    testimonialWheelCleanup = null;
  };

  measure();
  applyPosition();
  start();
}
function faqSection() {
  const faqs = [
    {
      category: "Rentals & Inventory",
      question: "What equipment is available in your Boston rental inventory?",
      answer: "Our Boston audio-visual equipment rental, audio equipment rentals, and sound equipment rental inventory includes Small ($199+), Medium ($349+), and Large ($880+) PA system rentals and audio system rental packages; powered speaker rental units ($65) and 18-inch QSC & JBL subwoofers ($75–$150); Shure QLX-D wireless handheld & lavalier microphones ($65), Countryman earset headsets ($50), and push-to-talk (PTT) conference delegate mics ($35); Behringer X32 ($150), X32 Compact ($110), Allen & Heath SQ-7 ($295), and QSC TouchMix audio mixers; Pioneer CDJ-3000 ($125), DJM-900NXS ($95), Technics 1200 turntables, and complete DJ packages ($299+); 5,000+ lumen HD laser projectors ($175), 120-inch Fast-Fold screens ($150), Samsung 65-inch ($250) and 75-inch ($350) 4K TVs, indoor 2.67mm LED video walls ($1,150+), and outdoor mobile LED trailers ($2,600+); 12ft–40ft inflatable outdoor movie screens with projector and speakers ($549–$1,899); 360 and Magic Mirror photo booths ($799–$1,699+); 50–300 silent disco headphone packs ($500–$2,500); Chauvet wireless uplighting ($150/6), indoor-safe cold sparkler machines ($350+), Chauvet Nimbus dry ice cloud fog machines ($295+), and 4K live-streaming kits ($621+).",
    },
    {
      category: "Delivery & Setup",
      question: "Do you handle delivery, setup, soundcheck, and pickup?",
      answer: "Yes, we provide full turnkey sound system services in MA and audio-visual equipment rental support throughout Greater Boston and all of New England—whether you want to rent sound equipment for a wedding, stage a corporate conference, or rent AV equipment near me. Our experienced technicians arrive well before your event begins, manage all load-in, run and tape clean cabling, tune the system for your room acoustics, and conduct a complete soundcheck and microphone walkthrough with you or your speaker. At the end of your event, we return for prompt, quiet teardown. For select compact equipment (such as small PA speakers or silent disco packs), convenient self-pickup and return is also available with straightforward setup guides and on-call telephone support.",
    },
    {
      category: "Pricing & Quotes",
      question: "How does pricing work, and are there any surprise fees?",
      answer: "Every listing in our catalog shows transparent daily or starting rates—including powered PA speakers from $65, Small Audio packages from $199, push-to-talk delegate mics at $35, Behringer X32 digital mixers at $150, cold sparkler packages from $350, dry ice fog machines from $295, outdoor movie screen packages ($549–$1,899), photo booths ($799–$1,699+), and silent disco packages ($500–$2,500). Build your exact setup in our interactive Quote Builder and select self-pickup, turnkey delivery and setup, or full on-site technician support to receive a clear, itemized written quote with zero hidden fees.",
    },
    {
      category: "On-Site Support",
      question: "Can we have an on-site technician or sound engineer manage our show?",
      answer: "Absolutely. In addition to delivery and setup, you can book dedicated Beantown AV technicians and FOH audio engineers to stay on-site for the duration of your event. We handle live mic mixing, volume adjustments, background music transitions, presentation slide advancing, video cueing, camera switching, and immediate troubleshooting so that you and your team can focus entirely on your guests.",
    },
    {
      category: "Venue & Power",
      question: "What power and venue accommodations do you need?",
      answer: "Most standard audio setups, 4K TVs, wireless uplights, and projectors operate reliably on standard 120V 15A or 20A wall circuits within 50 feet of the stage area. For high-draw production—like large-scale modular LED video walls, high-power sub arrays, or outdoor park/field screenings—we calculate exact amperage loads in advance and can supply ultra-quiet commercial generator rentals and power distribution boxes. We will gladly coordinate directly with your venue manager or coordinator to review load-in docks, elevator clearance, and power availability.",
    },
    {
      category: "Booking Lead Time",
      question: "How far in advance should we reserve our rentals?",
      answer: "We recommend booking 2 to 4 weeks in advance, especially for busy Friday and Saturday dates during peak wedding and graduation seasons (May through October) and corporate holiday galas (November–December). That said, we maintain a deep Boston inventory and do our best to accommodate short-notice, same-week, and emergency rentals whenever equipment and crew are available. Call or text us directly at (978) 601-5473 for urgent requests.",
    },
    {
      category: "Weather & Outdoor",
      question: "What is your policy for outdoor events and inclement weather?",
      answer: "Outdoor events are a specialty—from park movie nights to outdoor weddings and athletic watch parties. For safety, electronic gear (speakers, non-waterproof lighting, laser projectors, and indoor LED panels) must be situated under a watertight tent, pavilion, or covered structure in case of precipitation. Our mobile outdoor LED video wall trailers are fully weatherproof and wind-rated up to 35 mph. If severe rain or wind threatens an open-air event, we work with you up to 24–48 hours in advance to adapt the schedule or transition to an indoor backup space.",
    },
    {
      category: "Special FX & Safety",
      question: "Are Cold Sparklers and Dry Ice fog safe for indoor Boston venues?",
      answer: "Yes, both effects are 100% venue-friendly and safe for indoor use. Our Cold Sparkler machines utilize a non-pyrotechnic titanium/zirconium composite granule that produces a brilliant spark fountain that remains cool to the touch, generates zero open flame, and produces virtually no smoke. Our Dry Ice machines use solid carbon dioxide and hot water to generate dense, chilled white fog that strictly hugs the floor at ankle height (“Dancing on a Cloud”) and dissipates naturally without rising or triggering optical venue fire alarms.",
    },
    {
      category: "Service Area",
      question: "What areas in Massachusetts and New England do you service?",
      answer: "Our primary service area covers Boston proper (Back Bay, Seaport, Downtown, South End, Fenway, Dorchester, Charlestown), Cambridge, Somerville, Brookline, Newton, Waltham, Quincy, and communities throughout Greater Boston and Route 128 / I-95. We also regularly deliver across Massachusetts (Worcester, the North Shore, South Shore, Cape Cod & the Islands), Rhode Island (Providence, Newport), and Southern New Hampshire. Inquire about events across broader New England.",
    },
    {
      category: "Payment & Terms",
      question: "What payment methods do you accept, and how do deposits work?",
      answer: "We accept all major credit cards, debit cards, ACH bank transfers, and corporate checks. A deposit secures your equipment and dates on our delivery schedule, with the remaining balance due prior to load-in or upon delivery. Direct invoicing and net-30 vendor billing are available for verified universities, municipal departments, and corporate partners.",
    },
  ];

  const renderCard = (item, idx) => `
    <article class="faq-item faq9-card" data-faq-card style="--faq-delay:${(idx * 0.04).toFixed(2)}s">
      <button type="button" class="faq9-question" data-faq-toggle aria-expanded="false">
        <div class="faq9-q-meta">
          <span class="faq9-category-tag">${escapeHtml(item.category)}</span>
          <span class="faq9-q-text">${escapeHtml(item.question)}</span>
        </div>
        <b class="faq9-icon" aria-hidden="true">+</b>
      </button>
      <div class="faq9-answer">
        <div class="faq9-answer-inner">
          <p>${escapeHtml(item.answer)}</p>
        </div>
      </div>
    </article>`;

  return `<section class="section faq-section faq9-section" id="faq">
    <div class="section-head">
      <div>
        <span class="eyebrow">HELP &amp; EVENT LOGISTICS</span>
        <h2>Your questions,<br>answered.</h2>
      </div>
      <p>Clear, direct answers about our equipment, power requirements, on-site engineers, and delivery across Boston and New England.</p>
    </div>

    <div class="faq9-layout">
      <aside class="faq9-contact-panel">
        <div class="faq9-contact-card">
          <div class="faq9-badge">
            <span class="faq9-badge-dot"></span>
            <span>BOSTON PRODUCTION TEAM</span>
          </div>
          <h3>Have a question about your venue or setup?</h3>
          <p class="faq9-contact-copy">Every event and venue has unique logistics. Whether you need help calculating acoustic coverage for 200 guests, checking ceiling clearance for an LED wall, or coordinating a strict 60-minute load-in, our specialists are ready to help.</p>
          
          <div class="faq9-channels">
            <a href="tel:+19786015473" class="faq9-channel-item">
              <span class="faq9-channel-icon" aria-hidden="true">📞</span>
              <div class="faq9-channel-info">
                <span class="faq9-channel-label">Call or text our Boston desk</span>
                <strong>(978) 601-5473</strong>
                <small>Mon–Fri 8am–5pm · Weekend on-call support</small>
              </div>
            </a>

            <a href="mailto:info@beantownaudiorentals.com" class="faq9-channel-item">
              <span class="faq9-channel-icon" aria-hidden="true">✉️</span>
              <div class="faq9-channel-info">
                <span class="faq9-channel-label">Email specs, RFPs, or questions</span>
                <strong>info@beantownaudiorentals.com</strong>
                <small>Fast quote &amp; spec sheet replies</small>
              </div>
            </a>
          </div>

          <div class="faq9-actions">
            <a href="#quote" class="btn btn-dark" style="width:100%;justify-content:center">
              Request a Custom Quote <span>→</span>
            </a>
            <a href="#builder" class="btn btn-light" style="width:100%;justify-content:center;margin-top:8px">
              Build My Event Setup
            </a>
          </div>

          <ul class="faq9-perks" aria-label="Our service guarantee">
            <li><span>✓</span> Tested &amp; soundchecked gear before every dispatch</li>
            <li><span>✓</span> Delivery, setup &amp; strike across New England</li>
            <li><span>✓</span> Dedicated on-site technicians available</li>
          </ul>
        </div>
      </aside>

      <div class="faq9-feed">
        ${faqs.map((item, idx) => renderCard(item, idx)).join("")}
      </div>
    </div>
  </section>`;
}
function home() {
  return `<div class="page">
  <section class="hero hero-equipment reveal">
    <img class="hero-equipment-image hero-equipment-left" src="assets/beantown/hero-stage-rig.webp" alt="Beantown Audio Rentals Boston stage PA speaker system and LED lighting rig" fetchpriority="high" decoding="async">
    <div class="hero-copy">
      <h1 class="hero-headline" id="heroHeadline" aria-label="Your event. Your setup."><span class="hero-title-line" data-type-text="YOUR EVENT." data-accent-start="5">YOUR <span class="hero-title-highlight">EVENT.</span></span><br><span class="hero-title-line" data-type-text="YOUR SETUP." data-accent-start="5">YOUR <span class="hero-title-highlight">SETUP.</span></span></h1>
      <p>Rent speakers, screens, streaming gear, photo booths and complete event systems — then build your exact experience before you request a quote.</p>
      <div class="hero-cta"><button type="button" class="btn btn-dark" data-open-cart>Build your setup</button><a class="btn btn-light" href="#rentals">Explore rentals</a></div>
    </div>
    <img class="hero-equipment-image hero-equipment-right" src="assets/beantown/hero-movie-rig.webp" alt="Boston outdoor inflatable movie screen, laser projector and event sound system rental" fetchpriority="high" decoding="async">
  </section>
  <section class="experience-categories" aria-labelledby="experience-categories-title">
    <h2 id="experience-categories-title">Start with the experience</h2>
    <div class="experience-carousel">
      <button class="experience-carousel-arrow experience-carousel-prev" type="button" data-experience-prev aria-label="Previous rental categories" aria-controls="experience-category-track"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button>
      <div class="experience-category-grid" id="experience-category-track" role="region" aria-label="Rental categories" tabindex="0">
      <article class="experience-category-card">
        <h3><a href="/audio" data-spa-href="#rentals?cat=Audio%20%26%20Sound">Audio &amp; sound</a></h3>
        <img src="assets/beantown/experience-audio.webp" alt="Audio equipment, powered PA speakers, microphones and DJ gear rentals in Boston MA" loading="lazy" decoding="async">
        <nav class="experience-category-links" aria-label="Audio and sound rentals">
          <a href="/services/speaker-rentals" data-spa-href="#rentals?cat=Audio%20%26%20Speakers">Speakers &amp; PA</a><a href="/services/subwoofer-rentals" data-spa-href="#rentals?cat=Subwoofers">Subwoofers</a><a href="/microphone-rentals" data-spa-href="#rentals?cat=Microphones">Microphones</a><a href="/services/audio-mixers" data-spa-href="#rentals?cat=Audio%20Mixers">Audio Mixers</a><a href="/services/dj-equipment-rentals" data-spa-href="#rentals?cat=DJ%20Equipment">DJ Equipment</a>
        </nav>
      </article>
      <article class="experience-category-card">
        <h3><a href="/video" data-spa-href="#rentals?cat=Video%20%26%20Visuals">Video &amp; Visuals</a></h3>
        <img src="assets/beantown/experience-video.webp" alt="HD laser projectors, 4K TV displays, LED video walls and live streaming rentals in Massachusetts" loading="lazy" decoding="async">
        <nav class="experience-category-links" aria-label="Video and visual rentals">
          <a href="/services/projector-rentals" data-spa-href="#rentals?cat=Video%20%26%20Displays">Displays &amp; Projectors</a><a href="/services/indoorledwall" data-spa-href="#rentals?cat=LED%20Video%20Walls">LED Video Walls</a><a href="/services/live-streaming" data-spa-href="#rentals?cat=Live%20Streaming">Live Streaming</a>
        </nav>
      </article>
      <article class="experience-category-card">
        <h3><a href="/services/event-lighting" data-spa-href="#rentals?cat=Lighting%20%26%20FX">Lighting &amp; FX</a></h3>
        <img src="assets/beantown/experience-lighting.webp" alt="Wireless event uplighting, stage lights, cold sparkler machines and dry ice fog rentals" loading="lazy" decoding="async">
        <nav class="experience-category-links" aria-label="Lighting and effects rentals">
          <a href="/services/event-lighting" data-spa-href="#rentals?cat=Event%20Lighting">Event Lighting</a><a href="/services/cold-sparklers" data-spa-href="#rentals?cat=Special%20Effects">Special Effects</a>
        </nav>
      </article>
      <article class="experience-category-card experience-category-movie">
        <h3><a href="/services" data-spa-href="#rentals?cat=Event%20Experiences">Event Experiences</a></h3>
        <img src="assets/beantown/experience-movie.webp" alt="Photo booths, silent disco headphones and inflatable outdoor movie screen rentals in Boston" loading="lazy" decoding="async">
        <nav class="experience-category-links" aria-label="Event experience rentals">
          <a href="/services/photo-booth" data-spa-href="#rentals?cat=Photo%20Booths">Photo Booths</a><a href="/services/silent-disco" data-spa-href="#rentals?cat=Silent%20Disco">Silent Disco</a><a href="/services/outdoor-movies" data-spa-href="#rentals?cat=Outdoor%20Movies">Outdoor Movies</a>
        </nav>
      </article>
    </div>
      <button class="experience-carousel-arrow experience-carousel-next" type="button" data-experience-next aria-label="Next rental categories" aria-controls="experience-category-track"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button>
    </div>
    <a href="#rentals?cat=All" class="btn btn-dark experience-categories-cta">View all rentals</a>
  </section>
  <section class="event-bundles-feature reveal" aria-labelledby="event-bundles-title">
    <div class="ebf-copy">
      <h2 id="event-bundles-title">Event Bundles</h2>
      <p>We offer complete event bundles designed around the occasion. From weddings and corporate conferences to concerts and live performances, we combine professional audio, video, lighting, staging, and event technology to create a seamless experience from start to finish.</p>
      <p>Our team works with you to match the right equipment and services to your event's size, venue, and needs. Every bundle is carefully prepared, tested, and supported by our experienced crew so you can focus on your event while we handle the production.</p>
      <a class="ebf-cta" href="#bundles">Browse Event Bundles</a>
    </div>
    <div class="ebf-visual" aria-hidden="true">
      <svg class="ebf-clip-svg" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="ebf-slant-mobile" clipPathUnits="objectBoundingBox">
            <path d="M 0.37,0 L 1,0 L 1,1 L 0.05,1 Q 0.005,1 0.028,0.89 L 0.29,0.08 Q 0.32,0 0.37,0 Z" />
          </clipPath>
        </defs>
      </svg>
      <div class="ebf-photo"><img src="assets/beantown/event-bundles-stage.webp" alt="Boston live event audio, stage lighting and LED screen production bundle" loading="lazy" decoding="async"></div>
      <img class="ebf-speaker" src="assets/beantown/event-bundles-speaker.webp" alt="Commercial powered PA speaker system for Boston event audio bundles" loading="lazy" decoding="async">
      <ul class="ebf-icons">
        <li><span class="ebf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg></span>Audio</li>
        <li><span class="ebf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/></svg></span>Video</li>
        <li><span class="ebf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg></span>Lighting</li>
        <li><span class="ebf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h18M5 4v17M19 4v17M5 8h14"/><path d="m5 4 3 4 3-4 3 4 3-4"/><path d="M3 21h4M17 21h4"/></svg></span>Staging</li>
      </ul>
    </div>
  </section>
  <section class="why-beantown" aria-labelledby="why-beantown-title">
    <h2 id="why-beantown-title">Why Beantown?</h2>
    <div class="why-beantown-grid">
      <article class="why-beantown-item"><img src="assets/beantown/why-speakers.webp" alt="Powered PA speaker and subwoofer rentals in Boston Massachusetts" loading="lazy" decoding="async"><h3>Sound That Sets the Mood</h3><p>Speakers and audio equipment for speeches, celebrations and everything in between.</p></article>
      <article class="why-beantown-item"><img src="assets/beantown/why-lighting.webp" alt="Wireless event uplighting and cold sparkler machine rentals" loading="lazy" decoding="async"><h3>Light Up the Moment</h3><p>Event lighting to set the tone, highlight the action and bring your space to life.</p></article>
      <article class="why-beantown-item"><img src="assets/beantown/why-screen.webp" alt="Indoor LED video screens and HD laser projector rentals" loading="lazy" decoding="async"><h3>Go Big on Screen</h3><p>LED screens for presentations, event visuals and moments everyone should see.</p></article>
      <article class="why-beantown-item"><img src="assets/beantown/why-microphone.webp" alt="Wireless handheld, lavalier and push-to-talk conference microphone rentals" loading="lazy" decoding="async"><h3>Every Voice. Every Beat.</h3><p>Microphones and headphones for hosts, performers and immersive listening.</p></article>
      <article class="why-beantown-item"><img src="assets/beantown/why-movie.webp" alt="Inflatable outdoor movie screen rental Boston" loading="lazy" decoding="async"><h3>Movie Nights, Reimagined</h3><p>Inflatable screens for outdoor films, watch parties and larger-than-life viewing.</p></article>
      <article class="why-beantown-item"><img src="assets/beantown/why-dj.webp" alt="Pioneer CDJ-3000, Technics 1200 turntables and DJ board rentals" loading="lazy" decoding="async"><h3>Bring the Party</h3><p>DJ setups and rental gear to put music at the heart of your celebration.</p></article>
    </div>
  </section>
  ${faqSection()}
 </div>`;
}

const RENTAL_CATEGORY_GROUPS = [
  {
    group: "Audio & Sound",
    code: "AUDIO",
    items: [
      { id: "Audio & Speakers", label: "Speakers & PA" },
      { id: "Subwoofers", label: "Subwoofers" },
      { id: "Microphones", label: "Microphones" },
      { id: "Audio Mixers", label: "Audio Mixers" },
      { id: "DJ Equipment", label: "DJ Equipment" },
    ],
  },
  {
    group: "Video & Visuals",
    code: "VIDEO",
    items: [
      { id: "Video & Displays", label: "Displays & Projectors" },
      { id: "LED Video Walls", label: "LED Video Walls" },
      { id: "Live Streaming", label: "Live Streaming" },
    ],
  },
  {
    group: "Lighting & FX",
    code: "LIGHTING",
    items: [
      { id: "Event Lighting", label: "Event Lighting" },
      { id: "Special Effects", label: "Special Effects" },
    ],
  },
  {
    group: "Event Experiences",
    code: "EXPERIENCES",
    items: [
      { id: "Photo Booths", label: "Photo Booths" },
      { id: "Silent Disco", label: "Silent Disco" },
      { id: "Outdoor Movies", label: "Outdoor Movies" },
    ],
  },
];

function rentalsResultsGridMarkup(list) {
  if (!list.length) {
    return `<div class="empty rentals-empty-state"><strong>No rentals match your filters</strong><p>Try adjusting your search, price range, or category selection.</p><button type="button" class="btn btn-dark btn-small" data-reset-filters>Reset all filters</button></div>`;
  }
  return list.map(productCard).join("");
}

function selectRentalCategory(category) {
  state.category = category;
  if (getHash() === "rentals") {
    const params = getHashParams();
    if (category === "All") params.delete("cat");
    else params.set("cat", category);
    const query = params.toString();
    history.replaceState(null, "", `#rentals${query ? `?${query}` : ""}`);
  }
  render({ scrollToRentals: true });
}

function mobileRentalControls(list) {
  return `<div class="mobile-rentals-controls">
    <div class="mobile-rentals-categories" role="group" aria-label="Filter rentals by category">
      ${RENTAL_CATEGORY_GROUPS.map((group) => {
        const label = group.group === "Event Experiences" ? "Event Experience" : group.group;
        const category = ({ Audio: "Audio & Sound", Experiences: "Event Experiences", "LED Walls": "LED Video Walls" })[state.category] || state.category;
        const active = category === group.group || group.items.some((item) => item.id === category);
        return `<div class="mobile-rentals-category ${active ? "is-active" : ""}">
          <select data-rental-category aria-label="${group.group} categories">
            <option value="" disabled ${!active ? "selected" : ""}>${label}</option>
            <option value="${group.group}" ${category === group.group ? "selected" : ""}>All ${group.group}</option>
            ${group.items.map((item) => `<option value="${item.id}" ${category === item.id ? "selected" : ""}>${item.label}</option>`).join("")}
          </select>
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg>
        </div>`;
      }).join("")}
    </div>
    <div class="mobile-rentals-toolbar">
      <button class="mobile-rentals-all" type="button" data-reset-filters aria-label="Show all rental equipment and clear filters">All rentals <span id="mobileRentalsCount" aria-live="polite">${list.length}</span></button>
      <select class="mobile-rentals-sort" data-rental-sort aria-label="Sort rentals">
        <option value="recommended" ${state.sortBy === "recommended" ? "selected" : ""}>Recommended</option>
        <option value="price-asc" ${state.sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
        <option value="price-desc" ${state.sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
        <option value="name-asc" ${state.sortBy === "name-asc" ? "selected" : ""}>Name: A to Z</option>
      </select>
      <div class="mobile-rentals-view" role="group" aria-label="Catalog layout view">
        <button type="button" data-view-mode="grid" class="${state.viewMode === "grid" ? "active" : ""}" aria-label="Grid view" aria-pressed="${state.viewMode === "grid"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="2" y="2" width="4.5" height="4.5" rx=".6"/><rect x="9.5" y="2" width="4.5" height="4.5" rx=".6"/><rect x="2" y="9.5" width="4.5" height="4.5" rx=".6"/><rect x="9.5" y="9.5" width="4.5" height="4.5" rx=".6"/></svg>Grid</button>
        <button type="button" data-view-mode="list" class="${state.viewMode === "list" ? "active" : ""}" aria-label="List view" aria-pressed="${state.viewMode === "list"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 4h10M3 8h10M3 12h10"/></svg>List</button>
      </div>
      <div class="mobile-rentals-search">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>
        <input id="mobileRentalSearch" data-rental-search type="search" aria-label="Search rental equipment" value="${escapeHtml(state.search)}" placeholder="Search…" autocomplete="off">
        <button type="button" data-clear-search aria-label="Clear search" ${!state.search ? "hidden" : ""}>×</button>
      </div>
    </div>
  </div>`;
}

function rentals() {
  const list = filteredProducts();
  const hasActiveFilters =
    state.category !== "All" ||
    state.search.trim() !== "" ||
    state.minPrice !== "" ||
    state.maxPrice !== "";

  return `<div class="page rentals-page">
    <div class="page-hero">
      <div><span class="eyebrow">RENTAL CATALOG</span><h1>Everything<br> you can add.</h1></div>
      <p>Explore all rental listings. Public prices are shown where the original site publishes them; other rentals are quote-based.</p>
    </div>

    <section class="rentals-catalog" aria-label="Rental inventory">
      ${mobileRentalControls(list)}
      <div class="rentals-topbar">
        <div class="rentals-count-title" id="rentalsCountTitle">
          <strong>${list.length}</strong> <span>${list.length === 1 ? "rental" : "rentals"}</span>
          ${state.category !== "All" ? `<span class="rentals-active-chip">${escapeHtml(state.category)} <button type="button" data-cat="All" aria-label="Remove category filter">×</button></span>` : ""}
        </div>
        <div class="rentals-topbar-actions">
          <div class="rentals-view-switch" role="group" aria-label="Catalog layout view">
            <button type="button" class="view-switch-btn ${state.viewMode === "grid" ? "active" : ""}" data-view-mode="grid" aria-pressed="${state.viewMode === "grid"}">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/><rect x="9.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/><rect x="1.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/></svg>
              Grid
            </button>
            <button type="button" class="view-switch-btn ${state.viewMode === "list" ? "active" : ""}" data-view-mode="list" aria-pressed="${state.viewMode === "list"}">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 4H13.5M2.5 8H13.5M2.5 12H13.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
              List
            </button>
          </div>
          <div class="rentals-sort-box">
            <select id="rentalSort" data-rental-sort class="rentals-sort-select" aria-label="Sort rentals">
              <option value="recommended" ${state.sortBy === "recommended" ? "selected" : ""}>Recommended</option>
              <option value="price-asc" ${state.sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
              <option value="price-desc" ${state.sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
              <option value="name-asc" ${state.sortBy === "name-asc" ? "selected" : ""}>Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      <div class="rentals-layout">
        <aside class="rentals-sidebar" aria-label="Filter equipment">
          <div class="sidebar-filter-section">
            <label class="sidebar-section-label" for="rentalSearch">SEARCH</label>
            <div class="sidebar-search-field">
              <input id="rentalSearch" data-rental-search type="text" value="${escapeHtml(state.search)}" placeholder="Equipment, model, brand…" autocomplete="off">
              ${state.search ? `<button type="button" class="sidebar-search-clear" data-clear-search aria-label="Clear search">×</button>` : ""}
            </div>
          </div>

          <div class="sidebar-filter-section">
            <div class="sidebar-section-head">
              <span class="sidebar-section-label">EQUIPMENT BY GROUP</span>
              ${state.category !== "All" ? `<button type="button" class="sidebar-inline-reset" data-cat="All">Reset</button>` : ""}
            </div>
            <button type="button" class="sidebar-cat-item sidebar-cat-all ${state.category === "All" ? "active" : ""}" data-cat="All" aria-pressed="${state.category === "All"}">
              <span class="sidebar-cat-name">All Rental Equipment</span>
              <span class="sidebar-cat-badge">${products.length}</span>
            </button>
            <div class="sidebar-category-groups" role="region" aria-label="Equipment categories by group">
              ${RENTAL_CATEGORY_GROUPS.map((grp) => {
                const groupCount = products.filter((p) => productMatchesCategory(p, grp.group)).length;
                const isGroupActive =
                  state.category === grp.group ||
                  (grp.group === "Audio & Sound" && state.category === "Audio") ||
                  (grp.group === "Event Experiences" && state.category === "Experiences");
                const hasActiveChild = grp.items.some(
                  (item) =>
                    state.category === item.id ||
                    (state.category === "LED Walls" && item.id === "LED Video Walls"),
                );
                return `<div class="sidebar-cat-group ${isGroupActive || hasActiveChild ? "has-active" : ""}">
                  <button type="button" class="sidebar-group-header ${isGroupActive ? "active" : ""}" data-cat="${grp.group}" title="View all ${grp.group}">
                    <span class="sidebar-group-title">${grp.group}</span>
                    <span class="sidebar-group-meta">All · ${groupCount}</span>
                  </button>
                  <div class="sidebar-group-items">
                    ${grp.items.map((item) => {
                      const count = products.filter((p) => productMatchesCategory(p, item.id)).length;
                      const isActive =
                        state.category === item.id ||
                        (state.category === "LED Walls" && item.id === "LED Video Walls");
                      return `<button type="button" class="sidebar-cat-item sidebar-subcat-item ${isActive ? "active" : ""}" data-cat="${item.id}" aria-pressed="${isActive}">
                        <span class="sidebar-cat-name">${item.label}</span>
                        <span class="sidebar-cat-badge">${count}</span>
                      </button>`;
                    }).join("")}
                  </div>
                </div>`;
              }).join("")}
            </div>
          </div>

          <div class="sidebar-filter-section">
            <span class="sidebar-section-label">PRICE RANGE</span>
            <div class="sidebar-range-row">
              <input id="rentalMinPrice" type="number" min="0" step="10" placeholder="Min" value="${escapeHtml(state.minPrice)}" aria-label="Minimum price">
              <input id="rentalMaxPrice" type="number" min="0" step="10" placeholder="Max" value="${escapeHtml(state.maxPrice)}" aria-label="Maximum price">
            </div>
          </div>

          <div class="sidebar-footer-actions">
            <button type="button" class="sidebar-btn-clear" data-reset-filters ${!hasActiveFilters ? "disabled" : ""}>Clear</button>
            <button type="button" class="sidebar-btn-apply" data-apply-filters>Apply</button>
          </div>
        </aside>

        <div class="rentals-main-area">
          <div class="product-grid rentals-grid ${state.viewMode === "list" ? "is-list" : ""}" id="rentalsProductGrid">
            ${rentalsResultsGridMarkup(list)}
          </div>
        </div>
      </div>
    </section>
  </div>`;
}

function bundlesPage() {
  if (state.bundle) return bundleDetail(state.bundle);
  return `<div class="page"><div class="page-hero"><div><span class="eyebrow">EVENT BUNDLES</span><h1>Start with<br>the occasion.</h1></div><p>Use these mockup setup suggestions as a starting point. Package contents and pricing are confirmed by quote.</p></div><section class="bundle-customize"><div><span class="eyebrow">NEED SOMETHING MORE SPECIFIC?</span><h2>Customize your experience.</h2><p>Build an event from the ground up with recommendations for your occasion and access to the full equipment catalog.</p></div><button type="button" class="btn btn-dark" data-open-cart>Build your setup →</button></section><div class="bundle-grid">${bundles.map((b) => `<article class="bundle-card reveal"><div class="bundle-top ${b.tone} has-bundle-image" style="--bundle-image:url('${bundleImage(b)}')"><span class="eyebrow">${b.label}</span><h3>${b.title}</h3></div><div class="bundle-body"><p style="margin:0;color:var(--muted);font-size:13px">${b.desc}</p><ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul><div class="bundle-foot"><span class="bundle-price">${bundlePriceText(b)}</span><button class="btn btn-dark btn-small" data-bundle="${b.id}">View bundle →</button></div></div></article>`).join("")}</div></div>`;
}

function bundleDetail(id) {
  const bundle = bundles.find((b) => b.id === id) || bundles[0];
  const included = Object.entries(bundle.included || {})
    .map(([productId, quantity]) => {
      const product = products.find((p) => p.id === productId);
      return product ? { product, quantity } : null;
    })
    .filter(Boolean);
  const knownTotal = included.reduce(
    (total, { product, quantity }) => total + (product.price || 0) * quantity,
    0,
  );
  return `<div class="page"><div class="bundle-detail-head"><a class="text-btn" href="#bundles">← All bundles</a><div class="bundle-detail-layout"><div><span class="eyebrow">${bundle.label} PACKAGE</span><h1>${bundle.title}</h1><p>${bundle.desc}</p></div><div class="bundle-detail-price"><span class="eyebrow">PACKAGE PRICE</span><strong>${bundlePriceText(bundle)}</strong></div></div></div><div class="bundle-detail-wrap"><section class="bundle-detail-main"><div class="detail-section-head"><div><span class="eyebrow">WHAT’S INCLUDED</span><h2>Your package, item by item.</h2></div><span class="detail-lock">${included.reduce((s, x) => s + x.quantity, 0)} Total Units</span></div><div class="bundle-included-list">${included.map(({ product, quantity }) => `<div class="bundle-included-item"><div><strong>${quantity} × ${product.name}</strong><span>${product.category} · ${productPriceText(product)} · ${product.desc}</span></div><strong>${productPriceText(product)}</strong></div>`).join("")}</div><div class="bundle-detail-actions"><button type="button" class="btn btn-dark" data-launch-bundle="${bundle.id}" data-launch-step="1">Request this bundle →</button><button type="button" class="btn btn-light" data-open-cart>View in Cart →</button></div></section><aside class="bundle-detail-summary"><span class="eyebrow">TRANSPARENT MATH</span><div class="detail-total"><span>Itemized equipment sum</span><strong>${money(knownTotal)}</strong></div><div class="detail-total"><span>Package total</span><strong>${bundlePriceText(bundle)}</strong></div><p>Package contents and pricing are confirmed with your event quote.</p></aside></div></div>`;
}

function aboutUsPage() {
  const offerItems = [
    {
      num: "01",
      title: "Speakers, Mixers & Microphones",
      desc: "Wired and wireless Shure systems (Beta 58A handhelds, lavaliers, headsets), powered QSC & JBL loudspeakers, high-output subwoofers, and digital mixing consoles calibrated for pristine clarity.",
      iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="about12-icon" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`
    },
    {
      num: "02",
      title: "Video Gear, Displays & Walls",
      desc: "High-lumen laser projectors, fast-fold portable screens, 65″–75″ 4K monitor displays on truss stands, modular 2.67mm ultra-bright LED video walls, and multi-camera switcher feeds.",
      iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="about12-icon" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`
    },
    {
      num: "03",
      title: "Lighting Systems & Atmospherics",
      desc: "Wireless battery-powered Chauvet uplighting, moving head fixtures, warm stage wash, cold-spark fountains, and low-lying dry-ice haze for venue transformations.",
      iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="about12-icon" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"></path></svg>`
    },
    {
      num: "04",
      title: "Silent Disco & Interactive Audio",
      desc: "3-channel silent disco headphone packages, multi-DJ transmitters, 360 photo booth activations, and outdoor movie projection systems with FM broadcast options.",
      iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="about12-icon" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`
    },
    {
      num: "05",
      title: "Full Turnkey AV Production",
      desc: "End-to-end production for large conferences, concerts, festivals, and campus commencements—complete with load-in, live front-of-house mixing, and quiet teardown.",
      iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="about12-icon" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>`
    }
  ];

  const clientTypes = [
    { num: "01", title: "Local Businesses & Corporate Teams", desc: "Town halls, hybrid summits, client dinners, and product showcases." },
    { num: "02", title: "Nonprofits & Community Groups", desc: "Annual fundraisers, charity auctions, galas, and community rallies." },
    { num: "03", title: "Colleges & Universities", desc: "Commencements, guest lectures, student concerts, and orientation programs." },
    { num: "04", title: "DJs, Musicians & Performers", desc: "Club nights, album releases, festival stages, and live band reinforcement." },
    { num: "05", title: "Wedding Planners & Private Hosts", desc: "Ceremonies, cocktail hours, reception dance floors, and private celebrations." },
    { num: "06", title: "Production Companies & Organizers", desc: "Multi-stage festivals, outdoor cinema series, and touring agency event" }
  ];

  const differentiators = [
    { label: "Local Expertise", desc: "We know Boston venues, traffic, loading docks, and city logistics inside and out." },
    { label: "Simple Pricing", desc: "No guesswork, no confusing tech speak, and absolutely no last-minute surprise fees." },
    { label: "Clean, Pro-Grade Equipment", desc: "Every unit is thoroughly soundchecked, cleaned, and tested before delivery." },
    { label: "Helpful, Real People", desc: "Clear communication, friendly on-site engineers, and responsive support." },
    { label: "Scalable Service", desc: "From a single wireless microphone to complete arena-scale concert production." }
  ];

  return `<div class="page about-page">
    <!-- Hero Banner -->
    <header class="about-hero">
      <div class="about-hero-media">
        <img src="assets/beantown/event-production.jpg" alt="Beantown Audio Rentals production setup" class="about-hero-img">
        <div class="about-hero-overlay"></div>
      </div>
      <div class="about-hero-content">
        <span class="eyebrow orange">BOSTON • NEW ENGLAND • EVENT AV</span>
        <h1 class="about-hero-title">BEST AUDIO VISUAL<br>RENTALS IN BOSTON</h1>
        <p class="about-hero-lead">Commercial-grade equipment, easy booking, and hands-on service that puts people first across Greater Boston and all of New England.</p>
      </div>
    </header>

    <!-- Main Content Container -->
    <div class="about-container">

      <!-- Section 1: About Beantown Audio Rentals -->
      <section class="about-section about-story-section reveal">
        <div class="about-story-card">
          <div class="about-story-header">
            <span class="eyebrow">OUR STORY & PHILOSOPHY</span>
            <h2>About Beantown Audio Rentals</h2>
          </div>
          
          <div class="about-story-grid">
            <div class="about-story-col">
              <p class="about-lead-text">
                At <strong>Beantown Audio Rentals</strong>, we believe great events start with great sound, clear visuals, and dependable support. That’s why we’re proud to offer the <em>best audio visual rentals in Boston</em>, paired with hands-on service that puts people first.
              </p>
              <p>
                We serve everyone from first-time party hosts to seasoned event planners. Whether you’re planning a corporate meeting, a wedding, or a large outdoor concert, our team is here to make sure your message gets heard—and seen—exactly the way you imagined.
              </p>
            </div>
            
            <div class="about-story-col about-story-box">
              <h3>Built on Experience. Driven by Simplicity.</h3>
              <p>
                Beantown Audio Rentals was founded with a simple goal: to make high-quality AV gear easy and affordable for everyone. We noticed how often people struggled with confusing tech, unreliable setups, and vague pricing. So we set out to change that.
              </p>
              <p>
                Today, we’re known for providing the best audio visual rentals in Boston with a focus on clear communication, easy booking, and trustworthy service. Our clients love how we simplify the process—no jargon, no hidden fees, and no stress.
              </p>
              <blockquote class="about-quote">
                “We’re here to be more than a vendor. We’re your AV partner from the moment you reach out.”
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: What We Offer (React Bits Pro: About 12 Block) -->
      <section class="about-section about-offer-section about12-block reveal" aria-labelledby="aboutOfferHeading">
        <div class="section-head">
          <div>
            <span class="eyebrow">EQUIPMENT &amp; CAPABILITIES</span>
            <h2 id="aboutOfferHeading">What We Offer</h2>
          </div>
          <p>We rent and support a wide range of professional audio visual equipment across Boston and New England.</p>
        </div>

        <div class="about12-card-wrapper">
          <!-- Left Column: Quote Card, Narrative -->
          <div class="about12-left">
            <div class="about12-quote-card">
              <blockquote class="about12-quote-text">
                “An event feels calm when someone has already met its worst day. At Beantown, we prepare for every variable so your event runs effortlessly.”
              </blockquote>
              <div class="about12-author">
                <img 
                  src="assets/beantown/calvin-reid.jpg?v=20261104"
                  alt="Calvin Reid" 
                  class="about12-avatar"
                  loading="lazy"
                >
                <div class="about12-author-meta">
                  <strong class="about12-author-name">Calvin Reid</strong>
                  <span class="about12-author-role">Founder</span>
                </div>
              </div>
            </div>

            <p class="about12-left-desc">
              Every piece of equipment is tested before delivery, and we’re always happy to explain how it works. Want us to run the show? We offer on-site tech support and full-service production across Boston, Massachusetts, and the greater New England area.
            </p>
          </div>

          <!-- Right Column: Collapsible Offer Items -->
          <div class="about12-right">
            <div class="about12-items-list" role="region" aria-label="Equipment offerings">
              ${offerItems.map((item) => `
                <article class="about12-item" tabindex="0" role="button" aria-expanded="false" data-offer-item>
                  <span class="about12-num">${item.num}</span>
                  <div class="about12-content">
                    <h3 class="about12-title">${item.title}</h3>
                    <p class="about12-desc">${item.desc}</p>
                  </div>
                  <div class="about12-arrow-box">
                    <span class="about12-arrow-btn" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="about12-arrow-icon">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </span>
                  </div>
                </article>
              `).join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: Who We Serve -->
      <section class="about-section about-serve-section reveal" aria-labelledby="aboutServeHeading">
        <div class="serve-header">
          <span class="serve-eyebrow">COMMUNITIES &amp; VENUES</span>
          <h2 class="serve-title" id="aboutServeHeading">Who We Serve</h2>
          <p class="serve-subtitle">We’re proud to work with a wide range of clients and organizations throughout Massachusetts.</p>
        </div>

        <div class="serve-grid-box">
          ${clientTypes.map((client) => `
            <div class="serve-cell">
              <span class="serve-num">${client.num}</span>
              <h3 class="serve-cell-title">${client.title}</h3>
              <p class="serve-cell-desc">${client.desc}</p>
            </div>
          `).join("")}
        </div>

        <div class="serve-gold-banner">
          <p>Whether your event is in downtown Boston, Cambridge, Somerville, Brookline, or anywhere in New England, we’re ready to bring the AV support you need. We’re known for being flexible, fast, and focused on your goals. Our clients return because they trust us. We show up on time. We fix problems fast. And we treat every event—big or small—with the same care and respect.</p>
        </div>
      </section>

      <!-- Section 4 & 5: Why Choose Us & Our Promise (Featured Dark Panel) -->
      <section class="about-section about-why-promise-section reveal">
        <div class="about-dark-panel">
          <div class="about-dark-bg" style="background-image: url('assets/beantown/live-event.jpg')"></div>
          <div class="about-dark-content">
            
            <div class="about-why-block">
              <span class="eyebrow orange">THE BEANTOWN DIFFERENCE</span>
              <h2>Why Choose Beantown Audio Rentals</h2>
              <p class="about-dark-intro">There are lots of places to rent gear, but we do things differently. Here’s what sets us apart:</p>

              <div class="about-diff-grid">
                ${differentiators.map((diff, i) => `
                  <div class="about-diff-item">
                    <span class="about-diff-num">0${i + 1}</span>
                    <div>
                      <strong>${diff.label}</strong>
                      <p>${diff.desc}</p>
                    </div>
                  </div>
                `).join("")}
              </div>

              <p class="about-dark-outro">
                That’s what makes us the go-to for the best audio visual rentals in Boston. We’re not here to impress you with big words or flashy gear—we’re here to deliver results that make your event shine.
              </p>
            </div>

            <div class="about-promise-divider"></div>

            <div class="about-promise-block">
              <span class="eyebrow orange">OUR COMMITMENT</span>
              <h3>Our Promise to You</h3>
              
              <div class="about-promise-body">
                <p>
                  Events are full of moving parts. AV shouldn't be one of the stress factors. That’s why we promise to show up prepared, stay flexible, and focus on helping you succeed. We’ll listen to your needs, work within your budget, and give honest recommendations.
                </p>
                <p>
                  If you ever have a question, we’re just a text or phone call away. If you’re on a tight deadline or need last-minute help, we’ll do everything we can to make it happen.
                </p>
                <div class="about-promise-seal">
                  <p>
                    When you work with Beantown Audio Rentals, you're not just getting gear—you're getting a partner who cares. That’s what makes us the best audio visual rentals in Boston, and that’s the standard we hold ourselves to every day.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- Section 6: Let’s Work Together -->
      <section class="about-section about-cta-section reveal">
        <div class="about-cta-card">
          <span class="eyebrow orange">READY TO PLAN?</span>
          <h2>Let’s Work Together</h2>
          <p class="about-cta-lead">
            Planning an event? We'd love to hear about it. Whether you need a few microphones or a full AV setup, Beantown Audio Rentals is ready to help. From Boston to all of Massachusetts and New England, we’re known for dependable service, expert support, and real results.
          </p>
          <p class="about-cta-sub">
            Contact us today to get a free quote, schedule a consultation, or just ask a few questions. We’re friendly, fast, and always ready to help your event run smoothly. Let's bring your vision to life—with the best audio visual rentals in Boston by your side.
          </p>
          <div class="about-cta-actions">
            <a href="#quote" class="btn btn-dark">Get a Free Quote →</a>
            <a href="tel:+19786015473" class="btn btn-light">Call (978) 601-5473</a>
            <a href="#rentals" class="btn btn-light">Browse Catalog</a>
          </div>
        </div>
      </section>

    </div>
  </div>`;
}
const servicesList = [
  {
    num: "01",
    tag: "CONCERT & EVENT SOUND",
    title: "Audio Production & Sound Reinforcement",
    desc: "From keynote presentations to live concert stages, we engineer clean vocal intelligibility, feedback-free wireless microphones, and room-filling acoustics.",
    inclusions: [
      "Shure Axient & Beta 58A wireless microphone systems",
      "Powered QSC & JBL line arrays and high-output subwoofers",
      "Digital mixing consoles with live acoustic calibration",
      "Dedicated front-of-house sound engineer on-site"
    ],
    href: "#rentals?cat=Audio",
    cta: "Explore Audio Rentals"
  },
  {
    num: "02",
    tag: "DISPLAYS & WALLS",
    title: "Video Displays & Modular LED Walls",
    desc: "Make your visual presentations unmissable with ultra-bright modular LED walls, high-lumen laser projection, and confidence monitors engineered for any room.",
    inclusions: [
      "Modular 2.67mm indoor/outdoor LED stage walls",
      "5,000–12,000 lumen laser projectors & fast-fold screens",
      "65″–75″ 4K commercial confidence displays on truss",
      "Seamless multi-source presentation switching"
    ],
    href: "#rentals?cat=LED%20Walls",
    cta: "Explore Video & LED"
  },
  {
    num: "03",
    tag: "BROADCAST & HYBRID",
    title: "Live Streaming & Multi-Camera Capture",
    desc: "Reach global remote audiences seamlessly with broadcast-grade camera switching, isolated audio console feeds, and multi-platform streaming.",
    inclusions: [
      "Multi-camera switching systems (Blackmagic / Roland)",
      "Dedicated isolated sound feeds directly from the mixer",
      "Full HD & 4K master recording for post-event archives",
      "Dedicated streaming technician monitoring live feeds"
    ],
    href: "#rentals?cat=Live%20Streaming",
    cta: "Explore Live Streaming"
  },
  {
    num: "04",
    tag: "STAGE & ATMOSPHERE",
    title: "Event Lighting & Atmospheric Effects",
    desc: "Transform ballrooms and bare stages into immersive event spaces with wireless battery uplighting, moving head spotlights, and indoor-safe special FX.",
    inclusions: [
      "Wireless battery-powered Chauvet RGBA+UV uplights",
      "Intelligent moving head spotlights & warm stage wash",
      "Indoor-safe cold sparkler fountains & dancing-on-a-cloud haze",
      "Custom color palettes matched to your brand or theme"
    ],
    href: "#rentals?cat=Event%20Lighting",
    cta: "Explore Lighting & FX"
  },
  {
    num: "05",
    tag: "INTERACTIVE PARTY",
    title: "Silent Disco & Interactive Experiences",
    desc: "Keep the celebration going past venue curfews with 3-channel silent disco headphones, 360 video photo booths, and outdoor inflatable cinema screens.",
    inclusions: [
      "3-channel RF headphones with multi-DJ transmitters",
      "360 automated video photo booth with instant guest sharing",
      "Inflatable outdoor cinema packages with laser projection",
      "Zero noise ordinance issues in residential & city venues"
    ],
    href: "#rentals?cat=Experiences",
    cta: "Explore Experiences"
  },
  {
    num: "06",
    tag: "FULL PRODUCTION",
    title: "Turnkey Logistics, Setup & Technical Crew",
    desc: "Zero stress on event day. Our professional crew manages transport, loading docks, rigging, soundcheck, live cue operation, and quiet strike.",
    inclusions: [
      "Guaranteed on-time delivery across Boston & New England",
      "Clean, concealed cable management & gaffer safety",
      "On-site audio/visual engineers for the entire duration",
      "Complete post-event breakdown and quiet load-out"
    ],
    href: "#quote",
    cta: "Request a Custom Quote"
  }
];

function services() {
  return `<div class="page services-page">
    <!-- Hero Header -->
    <header class="services-hero">
      <div class="services-hero-content">
        <span class="eyebrow orange">BEANTOWN SERVICES</span>
        <h1 class="services-hero-title">Complete Audio Visual<br>Production &amp; Rental Services</h1>
        <p class="services-hero-lead">Commercial-grade equipment paired with experienced on-site sound and video technicians across Greater Boston and all of New England. No confusing tech jargon, no hidden fees—just dependable event execution.</p>
        
        <div class="services-hero-actions">
          <a href="#quote" class="btn btn-dark">Get a Custom Quote →</a>
          <a href="#rentals" class="btn btn-light">Browse Equipment Catalog</a>
        </div>
      </div>
    </header>

    <div class="services-container">
      <!-- 6 Core Services Grid -->
      <section class="services-grid-section">
        <div class="services-section-head">
          <span class="eyebrow">WHAT WE DELIVER</span>
          <h2>Our Core AV Services</h2>
          <p>Whether you need a single microphone rental or complete multi-day festival production, our team delivers end-to-end reliability.</p>
        </div>

        <div class="services-cards-grid">
          ${servicesList.map((s) => `
            <article class="service-clean-card">
              <div class="service-card-top">
                <span class="service-card-num">${s.num}</span>
                <span class="service-card-tag">${s.tag}</span>
              </div>
              <h3 class="service-card-title">${s.title}</h3>
              <p class="service-card-desc">${s.desc}</p>
              
              <div class="service-card-divider"></div>
              
              <ul class="service-card-inclusions" aria-label="Key features">
                ${s.inclusions.map((item) => `
                  <li><span class="service-check" aria-hidden="true">✓</span> <span>${item}</span></li>
                `).join("")}
              </ul>
              
              <div class="service-card-action">
                <a href="${s.href}" class="service-card-btn">${s.cta} →</a>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- Simple 3-Step Process (Understandable UI) -->
      <section class="services-process-section">
        <div class="services-section-head">
          <span class="eyebrow">HOW IT WORKS</span>
          <h2>Simple, 3-Step Event Booking</h2>
          <p>We designed our process to eliminate guesswork, save you time, and guarantee your event runs smoothly.</p>
        </div>

        <div class="services-steps-grid">
          <div class="service-step-card">
            <span class="service-step-badge">STEP 01</span>
            <h4>Choose Your Setup</h4>
            <p>Select individual items from our catalog, choose a pre-configured event bundle, or send us your venue specs for a tailored recommendation.</p>
          </div>
          <div class="service-step-card">
            <span class="service-step-badge">STEP 02</span>
            <h4>Confirm Logistics</h4>
            <p>Receive a clear, fixed-price quote with zero hidden fees. We coordinate delivery timing, loading access, power needs, and schedule.</p>
          </div>
          <div class="service-step-card">
            <span class="service-step-badge">STEP 03</span>
            <h4>Flawless Event Day</h4>
            <p>Our technicians arrive early, set up, test every single signal, engineer the live show if needed, and quietly strike when you're done.</p>
          </div>
        </div>
      </section>

      <!-- Bottom Callout Card -->
      <section class="services-cta-banner">
        <div class="services-cta-content">
          <span class="eyebrow orange">LET’S BUILD YOUR EVENT</span>
          <h3>Need help figuring out the right AV setup?</h3>
          <p>Tell us about your venue, guest count, and goals. We’ll provide an itemized proposal and confirm gear availability within hours.</p>
        </div>
        <div class="services-cta-btns">
          <a href="#quote" class="btn btn-dark">Request an Itemized Quote →</a>
          <button type="button" class="btn btn-light" data-open-cart>Build Your Custom Setup</button>
        </div>
      </section>
    </div>
  </div>`;
}


function parseTimeString(str) {
  if (!str) return null;
  const match = str.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  let m = match[2];
  let ampm = match[3] ? match[3].toUpperCase() : "AM";
  if (h > 12) {
    h -= 12;
    ampm = "PM";
  } else if (h === 0) {
    h = 12;
    ampm = "AM";
  }
  return { hour: h, minute: m, ampm };
}

function localDateKey(date = new Date()) {
  return [String(date.getFullYear()).padStart(4, "0"), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function isBookableDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < localDateKey()) return false;
  const date = new Date(value + "T00:00:00");
  return !Number.isNaN(date.getTime()) && localDateKey(date) === value;
}

function formatReadableDate(isoDate) {
  if (!isoDate) return "";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getEffectiveLocationText() {
  if (state.locationFlexible) return "Flexible / Still choosing a venue";
  if (state.manualLocationMode) {
    const parts = [
      state.manualStreet.trim(),
      state.manualCity.trim(),
      state.manualState.trim(),
      state.manualZip.trim(),
    ].filter(Boolean);
    return parts.join(", ");
  }
  return state.eventLocation.trim();
}

function builderCatalogItems() {
  const q = state.builderSearch.trim().toLowerCase();
  return products.filter((p) => {
    const catMatch =
      state.builderCategory === "All" ||
      p.category === state.builderCategory ||
      productMatchesCategory(p, state.builderCategory);
    const searchMatch =
      !q ||
      `${p.name} ${p.category} ${p.desc} ${p.tag}`.toLowerCase().includes(q);
    const selectedMatch =
      !state.builderOnlySelected || Boolean(state.selected[p.id]);
    return catMatch && searchMatch && selectedMatch;
  });
}

function renderBuilderCatalogGridMarkup() {
  const list = builderCatalogItems();
  if (!list.length) {
    return `<div class="q-catalog-empty">
      <strong>No equipment matches your filter</strong>
      <p>Try clearing the search term or switching back to All Categories.</p>
      <button type="button" class="btn btn-light btn-small" data-builder-reset-catalog>Show all ${products.length} rentals</button>
    </div>`;
  }
  return list
    .map((p) => {
      const qty = state.selected[p.id] || 0;
      const lineTotal = (p.price || 0) * qty;
      const descriptionExpanded = expandedRentalDescriptions.has(p.id);
      const descriptionId = `quote-equipment-description-${encodeURIComponent(p.id)}`;
      return `<article class="q-equip-card ${qty > 0 ? "is-selected" : ""} ${descriptionExpanded ? "is-description-expanded" : ""}" data-card-id="${p.id}">
        <div class="q-equip-thumb">
          <img src="${productImage(p)}" alt="${escapeHtml(p.name)}" loading="lazy">
          ${qty > 0 ? `<span class="q-equip-qty-badge">✓ ${qty} in setup</span>` : ""}
        </div>
        <div class="q-equip-body">
          <div class="q-equip-meta">
            <span class="q-equip-cat">${escapeHtml(p.category)}</span>
          </div>
          <h4>${escapeHtml(p.name)}</h4>
          <div class="q-equip-description">
            <p id="${descriptionId}">${escapeHtml(p.desc)}</p>
            <button type="button" class="q-equip-description-toggle" data-toggle-description="${escapeHtml(p.id)}" aria-controls="${descriptionId}" aria-expanded="${descriptionExpanded}" aria-label="${escapeHtml(`${descriptionExpanded ? "Hide" : "Show"} full description for ${p.name}`)}">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg>
            </button>
          </div>
          <div class="q-equip-foot">
            ${qty > 0 ? `
              <div class="q-stepper">
                <button type="button" class="q-step-btn" data-minus="${p.id}" aria-label="Decrease ${escapeHtml(p.name)}">−</button>
                <span class="q-step-val">${qty}</span>
                <button type="button" class="q-step-btn q-step-plus" data-plus="${p.id}" aria-label="Increase ${escapeHtml(p.name)}">+</button>
              </div>
              <div class="q-equip-subtotal">
                <span>Subtotal: <strong>${p.priceType === "quote" ? "Quote" : money(lineTotal)}</strong></span>
              </div>
            ` : `
              <button type="button" class="q-equip-add-btn" data-plus="${p.id}">Add to Setup <span aria-hidden="true">+</span></button>
              <div class="q-equip-subtotal">
                <span>Rate: <strong>${productPriceText(p)}</strong></span>
              </div>
            `}
          </div>
        </div>
      </article>`;
    })
    .join("");
}

function renderDateAndLocationStep() {
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const now = new Date();
  const today = localDateKey(now);
  if (new Date(state.calendarYear, state.calendarMonth + 1, 0) < new Date(now.getFullYear(), now.getMonth(), 1)) {
    state.calendarYear = now.getFullYear();
    state.calendarMonth = now.getMonth();
  }
  const year = state.calendarYear;
  const month = state.calendarMonth;
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const monthName = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i += 1) {
    cells.push('<span class="q-new-cal-cell is-empty" aria-hidden="true"></span>');
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const isStart = state.startDate === iso;
    const isEnd = state.endDate === iso;
    const isSingle = isStart && isEnd;
    const inRange = Boolean(
      state.startDate &&
      state.endDate &&
      iso > state.startDate &&
      iso < state.endDate
    );

    let cellClass = "q-new-cal-cell";
    if (isSingle) {
      cellClass += " is-range-single";
    } else if (isStart) {
      cellClass += " is-range-start";
    } else if (isEnd) {
      cellClass += " is-range-end";
    } else if (inRange) {
      cellClass += " is-in-range";
    }

    cells.push(
      `<button type="button" class="${cellClass}" data-cal-date="${iso}" ${iso < today ? "disabled" : ""}>
        <span class="q-cell-text">${d}</span>
      </button>`
    );
  }

  // Active time target parsing & formatting
  const activeTarget = state.activeTimeTarget || "start";
  const targetCurrentTime = activeTarget === "start" ? state.startTime : state.endTime;
  const parsedTarget = parseTimeString(targetCurrentTime);
  const curHour = parsedTarget ? parsedTarget.hour : (state.selectedHour || (activeTarget === "start" ? 10 : 10));
  const curMin = parsedTarget ? parsedTarget.minute : (state.selectedMinute || "00");
  const curAmpm = parsedTarget ? parsedTarget.ampm : (state.selectedAmpm || (activeTarget === "start" ? "AM" : "PM"));

  // Keep state synchronized
  state.selectedHour = curHour;
  state.selectedMinute = curMin;
  state.selectedAmpm = curAmpm;

  const handAngle = (curHour % 12) * 30;
  const digitalTimeDisplay = `${String(curHour).padStart(2, "0")}:${curMin}`;

  // Clock numbers SVG
  const clockNumbersSvg = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    .map((h) => {
      const angleRad = ((h * 30 - 90) * Math.PI) / 180;
      const r = 43;
      const x = (65 + r * Math.cos(angleRad)).toFixed(1);
      const y = (65 + r * Math.sin(angleRad) + 4).toFixed(1);
      const isSelected = curHour === h;
      return `<text
        x="${x}"
        y="${y}"
        text-anchor="middle"
        class="q-clock-num ${isSelected ? "is-active-hour" : ""}"
        data-clock-hour="${h}"
      >${h}</text>`;
    })
    .join("");

  const hoursList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const minutesList = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

  const { lat, lon } = state.locationCoords || { lat: 42.3601, lon: -71.0589 };
  const bbox = `${(lon - 0.02).toFixed(4)}%2C${(lat - 0.012).toFixed(4)}%2C${(lon + 0.02).toFixed(4)}%2C${(lat + 0.012).toFixed(4)}`;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(5)}%2C${lon.toFixed(5)}`;

  return `<div class="q-step-panel">
    <div class="q-step-head">
      <h2>When &amp; where is your event taking place?</h2>
      <p>Select your target event date and delivery venue across Boston and New England.</p>
    </div>
    <div class="q-step-head-divider"></div>

    <!-- Date & Schedule (Images 1 & 2) -->
    <div class="q-clean-section">
      <h3 class="q-clean-section-title">Date &amp; Schedule</h3>

      <div class="q-schedule-card">
        <!-- Left: Calendar with connected range selection -->
        <div class="q-schedule-cal-col">
          <div class="q-cal-pill-header">
            <button type="button" class="q-cal-circle-btn" data-cal-prev aria-label="Previous month" ${isCurrentMonth ? "disabled" : ""}>‹</button>
            <span class="q-cal-month-title">${monthName}</span>
            <button type="button" class="q-cal-circle-btn" data-cal-next aria-label="Next month">›</button>
          </div>

          <div class="q-cal-weekdays-row">
            <span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span>
          </div>

          <div class="q-cal-days-grid">
            ${cells.join("")}
          </div>
        </div>

        <!-- Right: Start Date / End Date and Expandable Phone Alarm Scroll Picker -->
        <div class="q-schedule-controls-col">
          <!-- Start Date -->
          <div class="q-schedule-field-group">
            <label class="q-schedule-input-label" for="quoteStartDateInput">Start Date *</label>
            <div class="q-schedule-pill-box">
              <input
                type="text"
                id="quoteStartDateInput"
                class="q-schedule-date-input"
                value="${escapeHtml(state.startDate || '')}"
                placeholder="YYYY-MM-DD"
                autocomplete="off"
              />
              <button
                type="button"
                class="q-schedule-time-badge ${state.activeTimeTarget === 'start' ? 'is-active' : ''}"
                data-target-time="start"
                title="Click to adjust time"
              >
                ${escapeHtml(state.startTime && state.startTime !== 'Start Time' ? state.startTime : '10:00 AM')}
              </button>
            </div>
          </div>

          <!-- End Date -->
          <div class="q-schedule-field-group">
            <label class="q-schedule-input-label" for="quoteEndDateInput">End Date *</label>
            <div class="q-schedule-pill-box">
              <input
                type="text"
                id="quoteEndDateInput"
                class="q-schedule-date-input"
                value="${escapeHtml(state.endDate || '')}"
                placeholder="YYYY-MM-DD"
                autocomplete="off"
              />
              <button
                type="button"
                class="q-schedule-time-badge ${state.activeTimeTarget === 'end' ? 'is-active' : ''}"
                data-target-time="end"
                title="Click to adjust time"
              >
                ${escapeHtml(state.endTime && state.endTime !== 'End Time' ? state.endTime : '10:00 PM')}
              </button>
            </div>
          </div>

          ${state.timePickerExpanded ? `
            <!-- EXPANDED: Phone Alarm Drum Roller Picker (Picture 3) -->
            <div class="q-alarm-card-wrap" role="region" aria-label="Set time like phone alarm scroll">
              <div class="q-alarm-header-row">
                <div class="q-alarm-target-tabs">
                  <button type="button" class="q-alarm-target-tab ${state.activeTimeTarget === 'start' ? 'is-active' : ''}" data-set-time-target="start">
                    <span class="q-tab-label">Start Time</span>
                    <strong class="q-tab-time">${escapeHtml(state.startTime && state.startTime !== 'Start Time' ? state.startTime : '10:00 AM')}</strong>
                  </button>
                  <button type="button" class="q-alarm-target-tab ${state.activeTimeTarget === 'end' ? 'is-active' : ''}" data-set-time-target="end">
                    <span class="q-tab-label">End Time</span>
                    <strong class="q-tab-time">${escapeHtml(state.endTime && state.endTime !== 'End Time' ? state.endTime : '10:00 PM')}</strong>
                  </button>
                </div>
                <button type="button" class="q-alarm-close-btn" data-close-alarm-picker aria-label="Close alarm time picker" title="Close">✕</button>
              </div>

              <!-- 3-Column Roller Drum -->
              <div class="q-alarm-drum-stage">
                <div class="q-alarm-selection-window" aria-hidden="true"></div>
                <div class="q-alarm-drum-mask mask-top" aria-hidden="true"></div>
                <div class="q-alarm-drum-mask mask-bottom" aria-hidden="true"></div>

                <div class="q-alarm-drum-columns">
                  <!-- Hours Column (1 - 12) -->
                  <div class="q-alarm-drum-col" data-drum-column="hour" tabindex="0" role="listbox" aria-label="Hours">
                    <div class="q-alarm-spacer" aria-hidden="true"></div>
                    ${hoursList.map((h) => `
                      <div class="q-drum-item ${h === curHour ? 'is-selected' : ''}" data-val="${h}">
                        <span>${h}</span>
                      </div>
                    `).join('')}
                    <div class="q-alarm-spacer" aria-hidden="true"></div>
                  </div>

                  <!-- Minutes Column (00 - 59) -->
                  <div class="q-alarm-drum-col" data-drum-column="minute" tabindex="0" role="listbox" aria-label="Minutes">
                    <div class="q-alarm-spacer" aria-hidden="true"></div>
                    ${minutesList.map((m) => `
                      <div class="q-drum-item ${m === curMin ? 'is-selected' : ''}" data-val="${m}">
                        <span>${m}</span>
                      </div>
                    `).join('')}
                    <div class="q-alarm-spacer" aria-hidden="true"></div>
                  </div>

                  <!-- AM / PM Column -->
                  <div class="q-alarm-drum-col drum-ampm" data-drum-column="ampm" tabindex="0" role="listbox" aria-label="Period">
                    <div class="q-alarm-spacer" aria-hidden="true"></div>
                    ${['AM', 'PM'].map((p) => `
                      <div class="q-drum-item ${p === curAmpm ? 'is-selected' : ''}" data-val="${p}">
                        <span>${p}</span>
                      </div>
                    `).join('')}
                    <div class="q-alarm-spacer" aria-hidden="true"></div>
                  </div>
                </div>
              </div>

              <!-- Bottom Actions -->
              <div class="q-alarm-foot-actions">
                <div class="q-alarm-live-readout">
                  <small>${state.activeTimeTarget === 'start' ? 'Start:' : 'End:'}</small>
                  <strong id="quoteAlarmLivePreview">${String(curHour).padStart(2, '0')}:${curMin} ${curAmpm}</strong>
                </div>
                <div style="display:flex;gap:8px">
                  <button type="button" class="q-alarm-btn-apply" id="quoteAlarmApplyBtn">
                    Apply ${state.activeTimeTarget === 'start' ? 'Start Time' : 'End Time'}
                  </button>
                  <button type="button" class="q-alarm-btn-done" data-close-alarm-picker>
                    Done
                  </button>
                </div>
              </div>
            </div>
          ` : `
            <!-- COLLAPSED: Clock Face & Digital Display (Image 1) -->
            <div class="q-time-picker-block" title="Click clock to expand phone alarm scroll time picker">
              <div class="q-analog-clock-wrap" role="button" tabindex="0" aria-label="Analog clock - click to expand phone alarm scroll picker">
                <svg viewBox="0 0 130 130" class="q-analog-clock-svg" aria-label="Clock face">
                  <circle cx="65" cy="65" r="60" fill="#f0efea" />
                  ${clockNumbersSvg}
                  <circle cx="65" cy="65" r="3.5" fill="#1e1e1e" />
                  <line
                    x1="65"
                    y1="65"
                    x2="65"
                    y2="30"
                    stroke="#1e1e1e"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    transform="rotate(${handAngle} 65 65)"
                  />
                  <circle
                    cx="65"
                    cy="30"
                    r="7"
                    fill="rgba(30, 30, 30, 0.15)"
                    transform="rotate(${handAngle} 65 65)"
                  />
                </svg>
              </div>

              <div class="q-digital-clock-side">
                <div class="q-digital-time-readout">
                  <span class="q-digital-time-val">${digitalTimeDisplay}</span>
                  <div class="q-ampm-stacked">
                    <span class="q-ampm-text ${curAmpm === 'AM' ? 'is-active' : ''}">AM</span>
                    <span class="q-ampm-text ${curAmpm === 'PM' ? 'is-active' : ''}">PM</span>
                  </div>
                </div>
                <button type="button" class="q-clock-apply-btn" id="quoteApplyTimeBtn">Apply</button>
                <button type="button" class="q-clock-expand-pill" data-open-alarm-picker>
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  Set Alarm Roller ▾
                </button>
              </div>
            </div>
          `}
        </div>
      </div>
    </div>

    <!-- Divider -->
    <div class="q-combined-step-divider"></div>

    <!-- Venue & Delivery Location (Images 1 & 2) -->
    <div class="q-clean-section">
      <h3 class="q-clean-section-title">Venue &amp; Delivery Location</h3>

      <div class="q-venue-location-wrap">
        ${!state.manualLocationMode ? `
          <!-- Version 1: Live search map (Image 1) -->
          <div class="q-venue-left-col">
            <label class="q-venue-field-label" for="quoteLocationSearch">Search Venue or Adress</label>
            <div class="q-venue-search-wrap">
              <input
                type="text"
                id="quoteLocationSearch"
                class="q-venue-search-input"
                placeholder=""
                value="${escapeHtml(state.locationQuery || state.eventLocation)}"
              />
              <button type="button" class="q-venue-btn-dark" id="quoteLocationSearchBtn">
                ${state.locationSearching ? "Searching…" : "Find Venue"}
              </button>
            </div>

            ${state.locationResults && state.locationResults.length ? `
              <div class="q-location-results" role="listbox">
                ${state.locationResults.map((res, idx) => `
                  <button type="button" class="q-loc-result-item" data-loc-index="${idx}">
                    <span class="q-loc-pin">📍</span>
                    <span>${escapeHtml(res.display_name)}</span>
                  </button>
                `).join("")}
              </div>
            ` : ""}

            <div class="q-venue-toggle-row">
              <button type="button" class="q-venue-manual-link" data-toggle-manual-location>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12H3m9-9-9 9 9 9"/></svg>
                Enter address manually
              </button>
            </div>
          </div>
        ` : `
          <!-- Version 2: Enter address manually (Image 2) -->
          <div class="q-venue-left-col">
            <div class="q-manual-field">
              <label class="q-venue-label" for="manualStreetInput">Venue Name / Street Address</label>
              <input
                type="text"
                id="manualStreetInput"
                class="q-manual-input full"
                placeholder=""
                value="${escapeHtml(state.manualStreet)}"
              />
            </div>

            <div class="q-manual-grid-3">
              <div class="q-manual-field">
                <label class="q-venue-label" for="manualCityInput">City / Town</label>
                <input
                  type="text"
                  id="manualCityInput"
                  class="q-manual-input"
                  placeholder=""
                  value="${escapeHtml(state.manualCity)}"
                />
              </div>
              <div class="q-manual-field">
                <label class="q-venue-label" for="manualStateInput">State</label>
                <input
                  type="text"
                  id="manualStateInput"
                  class="q-manual-input"
                  placeholder=""
                  value="${escapeHtml(state.manualState)}"
                />
              </div>
              <div class="q-manual-field">
                <label class="q-venue-label" for="manualZipInput">Zip</label>
                <input
                  type="text"
                  id="manualZipInput"
                  class="q-manual-input"
                  placeholder=""
                  value="${escapeHtml(state.manualZip)}"
                />
              </div>
            </div>

            <div class="q-venue-toggle-row">
              <button type="button" class="q-venue-manual-link" data-toggle-manual-location>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12H3m9-9-9 9 9 9"/></svg>
                Back to live map search
              </button>
            </div>
          </div>
        `}

        <!-- Right: Map Preview -->
        <div class="q-venue-right-col">
          <div class="q-venue-map-preview">
            <iframe
              title="Event Venue Map Preview"
              src="${osmUrl}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function renderEquipmentStep(totals) {
  const categories = [
    "All",
    "Audio & Speakers",
    "Subwoofers",
    "Microphones",
    "Audio Mixers",
    "DJ Equipment",
    "Video & Displays",
    "LED Video Walls",
    "Outdoor Movies",
    "Photo Booths",
    "Silent Disco",
    "Event Lighting",
    "Special Effects",
    "Live Streaming",
  ];

  return `<div class="q-step-panel q-equipment-panel">
    <div class="q-step-head">
      <h2>Choose your equipment &amp; crew support.</h2>
      <p>Browse our complete rental inventory, adjust quantities, and select your delivery and technical crew tier. Every item updates your itemized quote calculation in real time.</p>
    </div>

    <!-- 1. Full Rental Catalog -->
    <div class="q-subblock">
      <div class="q-subblock-head">
        <div>
          <h3>Browse &amp; Add Any Individual Equipment</h3>
        </div>
        ${totals.uniqueCount > 0 ? `<button type="button" class="q-clear-all-btn" data-clear-all-equipment>Clear all selected gear (${totals.totalUnits})</button>` : ""}
      </div>

      <div class="q-catalog-controls">
        <div class="q-catalog-search-row">
          <div class="q-catalog-search-wrap">
            <svg class="q-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input id="builderCatalogSearch" type="text" class="input q-builder-search-input" aria-label="Search equipment" placeholder="Search speakers, microphones, DJ gear, displays, lighting..." value="${escapeHtml(state.builderSearch)}">
            <button type="button" class="q-search-clear-btn" id="builderClearSearchBtn" aria-label="Clear search" ${state.builderSearch ? "" : "hidden"}>×</button>
          </div>
          <button type="button" class="q-selected-filter-btn ${state.builderOnlySelected ? "is-active" : ""}" id="builderSelectedFilterBtn" aria-pressed="${Boolean(state.builderOnlySelected)}">
            <span>Show selected only</span>
            <span class="q-selected-badge">${totals.uniqueCount}</span>
          </button>
          <button type="button" class="q-mobile-clear-filters" data-builder-reset-catalog>Clear filters</button>
        </div>

        <div class="q-cat-pills-frame">
          <div class="q-cat-pills-bar" role="region" aria-label="Equipment categories" tabindex="0">
            <div class="q-cat-pills">
              ${categories
                .map((cat) => `<button type="button" class="q-cat-pill ${state.builderCategory === cat ? "is-active" : ""}" data-builder-cat="${escapeHtml(cat)}" aria-pressed="${state.builderCategory === cat}">${escapeHtml(cat)}</button>`)
                .join("")}
            </div>
          </div>
        </div>

        ${(state.builderCategory !== "All" || state.builderSearch || state.builderOnlySelected) ? `
          <div class="q-catalog-status-bar">
            <span>Showing <strong>${builderCatalogItems().length}</strong> ${builderCatalogItems().length === 1 ? "rental" : "rentals"}${state.builderCategory !== "All" ? ` in <em>${escapeHtml(state.builderCategory)}</em>` : ""}${state.builderSearch ? ` matching "<em>${escapeHtml(state.builderSearch)}</em>"` : ""}${state.builderOnlySelected ? " (selected only)" : ""}</span>
            <button type="button" class="text-btn q-reset-catalog-btn" data-builder-reset-catalog>Reset filters</button>
          </div>
        ` : ""}
      </div>

      <div class="q-equip-grid" id="quoteCatalogGrid" role="region" aria-label="Equipment catalog" tabindex="0">
        ${renderBuilderCatalogGridMarkup()}
      </div>
    </div>

    <!-- 2. Delivery & Setup + Optional On-Site Technician -->
    <div class="q-subblock">
      <div class="q-subblock-head">
        <div>
          <h3>Delivery &amp; Setup</h3>
        </div>
      </div>
      <div class="q-service-tier-grid q-service-tier-grid-2">
        ${SERVICE_TIERS.map(
          (tier) => `<button type="button" class="q-tier-card ${state.serviceTier === tier.id ? "is-active" : ""}" data-service-tier="${tier.id}" aria-pressed="${state.serviceTier === tier.id}">
            <strong class="q-tier-title">${escapeHtml(tier.title)}</strong>
            <p>${escapeHtml(tier.desc)}</p>
            <span class="q-tier-badge">${escapeHtml(tier.badge)}</span>
          </button>`
        ).join("")}
      </div>

      <div class="q-tech-addon-block">
        <div class="q-tech-addon-header">
          <span class="eyebrow">OPTIONAL CREW ADD-ON</span>
          <h4>Optional: On-Site Technician Support</h4>
        </div>
        <button
          type="button"
          class="q-tier-card q-tech-addon-card ${state.techSupport ? "is-active" : ""}"
          data-toggle-tech-support
          aria-pressed="${Boolean(state.techSupport)}"
        >
          <div class="q-tech-addon-main">
            <span class="q-tech-check ${state.techSupport ? "is-checked" : ""}" aria-hidden="true">${state.techSupport ? "✓" : "+"}</span>
            <div class="q-tech-copy">
              <div class="q-tier-top">
                <strong class="q-tier-title">${escapeHtml(TECH_SUPPORT_OPTION.title)}</strong>
                <span class="q-tier-badge q-tier-badge-price">${escapeHtml(TECH_SUPPORT_OPTION.badge)}</span>
              </div>
              <p>${escapeHtml(TECH_SUPPORT_OPTION.desc)}</p>
            </div>
          </div>
          <div class="q-tech-addon-foot">
            <span class="q-tech-status">${state.techSupport ? "✓ Included in quote (+$1,000)" : "Optional add-on — click to add (+$1,000)"}</span>
            <span class="q-venue-pill ${state.techSupport ? "is-selected" : ""}">${state.techSupport ? "Selected" : "Add +$1,000"}</span>
          </div>
        </button>
      </div>
    </div>
  </div>`;
}

function renderReviewAndSubmitStep(totals) {
  const effectiveTime = (state.startTime && state.startTime !== "Start Time" && state.endTime && state.endTime !== "End Time")
    ? `${state.startTime} – ${state.endTime}`
    : (state.startTime && state.startTime !== "Start Time" ? state.startTime : (state.eventTimeWindow || "Schedule TBD"));
  const effectiveLocation = getEffectiveLocationText() || "Boston / New England (TBD)";
  const effectiveDate = state.dateFlexible
      ? "Flexible Date"
      : (state.startDate && state.endDate
          ? (state.startDate === state.endDate ? formatReadableDate(state.startDate) : `${formatReadableDate(state.startDate)} – ${formatReadableDate(state.endDate)}`)
          : (state.date ? formatReadableDate(state.date) : "Date TBD"));

  return `<div class="q-step-panel q-review-panel">
    <div class="q-step-head">
      <h2>Review your itemized quote &amp; send.</h2>
      <p>Every selected rental item, quantity, unit rate, duration adjustment, and delivery option is itemized below with zero hidden fees. Submit below to send your quote directly to our production desk.</p>
    </div>

    <!-- Event Configuration Summary -->
    <h3 class="q-review-section-heading">Event details</h3>
    <div class="q-review-meta-grid">
      <div class="q-review-meta-card">
        <span>Event Occasion</span>
        <strong>${escapeHtml(state.eventType || "Not set yet")}</strong>
        <button type="button" class="q-meta-edit" data-goto-step="1" aria-label="Edit event occasion">Edit</button>
      </div>
      <div class="q-review-meta-card">
        <span>Guests &amp; Venue</span>
        <strong>${state.guests ? `${state.guests} Guests` : "Guests not set"} · ${escapeHtml(state.venue)}</strong>
        <button type="button" class="q-meta-edit" data-goto-step="2" aria-label="Edit guests and venue">Edit</button>
      </div>
      <div class="q-review-meta-card">
        <span>Rental Duration</span>
        <strong>${escapeHtml(totals.durationOption.label)}</strong>
        <button type="button" class="q-meta-edit" data-goto-step="2" aria-label="Edit rental duration">Edit</button>
      </div>
      <div class="q-review-meta-card">
        <span>Date &amp; Schedule</span>
        <strong>${escapeHtml(effectiveDate)}</strong>
        <small>${escapeHtml(effectiveTime)}</small>
        <button type="button" class="q-meta-edit" data-goto-step="3" aria-label="Edit date and schedule">Edit</button>
      </div>
      <div class="q-review-meta-card">
        <span>Event Location</span>
          <strong>${escapeHtml(effectiveLocation)}</strong>
          <button type="button" class="q-meta-edit" data-goto-step="3" aria-label="Edit event location">Edit</button>
      </div>
      <div class="q-review-meta-card">
        <span>Delivery &amp; Crew</span>
          <strong>${escapeHtml(totals.serviceOption.title)} (Quote required)</strong>
          <small>${totals.techSupportSelected ? `Full On-Site Technician Support (+${money(totals.techSupportFee)})` : "Optional On-Site Technician: Not selected"}</small>
          <button type="button" class="q-meta-edit" data-goto-step="4" aria-label="Edit delivery and crew">Edit</button>
      </div>
    </div>

    <!-- Full Itemized Equipment Table -->
    <div class="q-review-table-card">
      <div class="q-review-table-head">
        <div>
          <h3>Selected Rentals<span class="q-review-rental-count"> (${totals.uniqueCount} ${totals.uniqueCount === 1 ? "item" : "items"} · ${totals.totalUnits} total ${totals.totalUnits === 1 ? "unit" : "units"})</span></h3>
        </div>
        <button type="button" class="btn btn-light btn-small" data-goto-step="4">+ Add / Modify Gear</button>
      </div>

      <div class="q-review-rentals-body">
      ${totals.lineItems.length ? `
        <div class="q-table-scroll">
          <table class="q-itemized-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Equipment Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th class="is-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${totals.lineItems
                .map(
                  (item, idx) => `<tr>
                    <td class="q-td-num q-review-index">${String(idx + 1).padStart(2, "0")}</td>
                    <td class="q-review-equipment">
                      <div class="q-review-item">
                        <img src="${productImage(item.product)}" alt="" loading="lazy">
                        <div>
                          <strong>${escapeHtml(item.product.name)}</strong>
                          <span class="q-td-sub">${escapeHtml(item.product.tag || "")}</span>
                        </div>
                      </div>
                    </td>
                    <td class="q-review-category"><span class="q-td-cat">${escapeHtml(item.product.category)}</span></td>
                    <td class="q-review-unit-price">${productPriceText(item.product)}</td>
                    <td class="q-review-quantity">
                      <div class="q-stepper q-stepper-inline">
                        <button type="button" class="q-step-btn" data-minus="${item.product.id}" aria-label="Decrease ${escapeHtml(item.product.name)}">−</button>
                        <span class="q-step-val">${item.qty}</span>
                        <button type="button" class="q-step-btn q-step-plus" data-plus="${item.product.id}" aria-label="Increase ${escapeHtml(item.product.name)}">+</button>
                      </div>
                    </td>
                    <td class="is-right q-review-subtotal"><strong>${item.product.priceType === "quote" ? "Quote" : money(item.lineSubtotal)}</strong></td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="q-financial-summary">
          <div class="q-fin-row">
            <span>Equipment Base Subtotal (${totals.totalUnits} ${totals.totalUnits === 1 ? "unit" : "units"} · 1-Day Base Rate)</span>
            <strong>${money(totals.equipmentBaseSubtotal)}</strong>
          </div>
          ${totals.durationSurcharge > 0 ? `
            <div class="q-fin-row">
              <span>Multi-Day Duration Adjustment (${escapeHtml(totals.durationOption.shortLabel)})</span>
              <strong>+${money(totals.durationSurcharge)}</strong>
            </div>
            <div class="q-fin-row">
              <span>Adjusted Equipment Subtotal</span>
              <strong>${money(totals.equipmentDurationTotal)}</strong>
            </div>
          ` : ""}
          <div class="q-fin-row">
            <span>Delivery &amp; Setup (${escapeHtml(totals.serviceOption.title)})</span>
            <strong>${totals.serviceOption.priceType === "quote" ? "Quote required" : totals.serviceFee === 0 ? "$0" : `+${money(totals.serviceFee)}`}</strong>
          </div>
          <div class="q-fin-row ${totals.techSupportSelected ? "is-tech-active" : ""}">
            <span>Optional: Full On-Site Technician Support</span>
            <strong class="${totals.techSupportSelected ? "" : "q-fin-muted"}">${totals.techSupportSelected ? `+${money(totals.techSupportFee)}` : "Not selected ($0)"}</strong>
          </div>
          ${totals.discountAmount > 0 ? `
            <div class="q-fin-row q-fin-discount">
              <span>Promo Discount (${escapeHtml(totals.coupon.code)} · ${totals.coupon.type === "percent" ? `${totals.coupon.value}% off` : `-${totals.coupon.value}`})</span>
              <strong class="q-discount-val">-${money(totals.discountAmount)}</strong>
            </div>
          ` : ""}
          ${totals.quoteRequired && totals.techSupportFee > 0 && totals.grandTotal > 0 ? `
            <div class="q-fin-row is-listed-subtotal">
              <span>Listed Equipment + On-Site Technician Total</span>
              <strong>${money(totals.grandTotal)}</strong>
            </div>
          ` : ""}
          <div class="q-fin-row is-grand">
            <div>
              <span>ESTIMATED GRAND TOTAL</span>
              <small>${totals.techSupportSelected ? "Publicly listed prices &amp; $1,000 technician shown; delivery &amp; unpriced items confirmed by quote." : "Publicly listed prices shown; unpriced items confirmed by quote."}</small>
            </div>
            <strong>${totalPriceText(totals)}</strong>
          </div>
        </div>
      ` : `
        <div class="q-empty-warning">
          <strong>No equipment items selected yet!</strong>
          <p>Please go to Step 04 to select an event bundle or individual equipment items so we can calculate your quote.</p>
          <button type="button" class="btn btn-dark btn-small" data-goto-step="4">Choose Equipment Now →</button>
        </div>
      `}
      </div>
    </div>

    <!-- Contact & Automated Quote Submission Form -->
    <form id="quoteBuilderForm" class="q-contact-card">
      <input type="checkbox" name="botcheck" id="quoteHoney" style="display:none" tabindex="-1" autocomplete="off">
      <div class="q-subblock-head">
        <div>
          <h3>Your Contact<span class="q-review-contact-detail"> Details</span></h3>
        </div>
      </div>

      <div class="form-grid">
        <div class="field">
          <label for="contactNameInput">Full Name *</label>
          <input id="contactNameInput" class="input" required placeholder="Alex Morgan" value="${escapeHtml(state.contactName)}">
        </div>
        <div class="field">
          <label for="contactEmailInput">Email Address *</label>
          <input id="contactEmailInput" class="input" type="email" required placeholder="alex@company.com" value="${escapeHtml(state.contactEmail)}">
        </div>
        <div class="field">
          <label for="contactPhoneInput">Phone Number *</label>
          <input id="contactPhoneInput" class="input" type="tel" required placeholder="(978) 601-5473" value="${escapeHtml(state.contactPhone)}">
        </div>
        <div class="field">
          <label for="organizationInput">Company / School / Organization</label>
          <input id="organizationInput" class="input" placeholder="Optional" value="${escapeHtml(state.organization)}">
        </div>
        <div class="field full">
          <label for="eventNameInput">Event Name or Title</label>
          <input id="eventNameInput" class="input" placeholder="e.g., Morgan-Lee Wedding, Annual Biotech Summit, Spring Gala" value="${escapeHtml(state.eventName)}">
        </div>
        <div class="field full">
          <label for="eventNotesInput">Load-In, Timeline, Room Specs or Special Requests</label>
          <textarea id="eventNotesInput" class="textarea" placeholder="Tell us about load-in access, stairs/elevators, power availability, or specific cue timing...">${escapeHtml(state.eventNotes)}</textarea>
        </div>
      </div>

      <div class="q-payment-section">
        <h3 class="q-review-payment-heading">Preferred Payment Method <span>(No payment required today)</span></h3>
        <div class="q-payment-grid" role="group" aria-label="Preferred payment method">
          ${PAYMENT_METHODS.map(
            (pm) => `<button type="button" class="q-pay-pill ${state.paymentMethod === pm ? "is-active" : ""}" data-payment-method="${escapeHtml(pm)}" aria-pressed="${state.paymentMethod === pm}">
              <svg class="q-payment-icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PAYMENT_METHOD_ICONS[pm]}</svg>
              <span>${escapeHtml(pm)}</span>
            </button>`
          ).join("")}
        </div>
      </div>

      ${state.quoteError ? `<div class="q-error-banner" role="alert">${escapeHtml(state.quoteError)}</div>` : ""}

      <div class="q-submit-bar">
        <div class="q-submit-note">
          <strong>Instant Automated Quote Dispatch</strong>
          <span>Submitting sends your requested setup to our production team so they can confirm availability and pricing.</span>
        </div>
        <button type="submit" class="btn btn-dark q-submit-btn" ${state.isSubmittingQuote ? "disabled" : ""}>
          ${state.isSubmittingQuote ? "Sending Quote…" : "Submit Quote"}
        </button>
      </div>
    </form>
  </div>`;
}

function renderSubmittedReceipt(receipt) {
  return `<div class="page">
    <section class="q-receipt-wrap">
      <div class="q-receipt-card">
        <div class="q-receipt-top">
          <div class="success-mark">✓</div>
          <span class="eyebrow orange">OFFICIAL QUOTE REQUEST SENT · REF #${escapeHtml(receipt.refCode)}</span>
          <h1>Your itemized event quote is in!</h1>
          <p>We’ve dispatched your complete event build and itemized calculation to our production team for <strong>${escapeHtml(receipt.contactName)}</strong> (<strong>${escapeHtml(receipt.contactEmail)}</strong>). Our engineers will confirm equipment availability and follow up shortly.</p>
        </div>

        <div class="q-review-meta-grid">
          <div class="q-review-meta-card"><span>CLIENT</span><strong>${escapeHtml(receipt.contactName)}</strong><small>${escapeHtml(receipt.contactEmail)} · ${escapeHtml(receipt.contactPhone)}</small></div>
          <div class="q-review-meta-card"><span>EVENT TYPE</span><strong>${escapeHtml(receipt.eventType)}</strong><small>${escapeHtml(receipt.eventName || "Custom Event Setup")}</small></div>
          <div class="q-review-meta-card"><span>GUESTS &amp; SETTING</span><strong>${receipt.guests} Guests · ${escapeHtml(receipt.venue)}</strong><small>${escapeHtml(receipt.durationLabel)}</small></div>
          <div class="q-review-meta-card"><span>DATE &amp; TIME</span><strong>${escapeHtml(receipt.eventDate)}</strong><small>${escapeHtml(receipt.eventTimeWindow)}</small></div>
          <div class="q-review-meta-card"><span>LOCATION</span><strong>${escapeHtml(receipt.eventLocation)}</strong></div>
          <div class="q-review-meta-card"><span>DELIVERY &amp; PAYMENT</span><strong>${escapeHtml(receipt.serviceTitle)}</strong><small>${receipt.techSupportSelected ? `On-Site Technician: +${money(receipt.techSupportFee)} · ` : ""}Payment Pref: ${escapeHtml(receipt.paymentMethod)}</small></div>
        </div>

        <div class="q-review-table-card" style="margin-top:24px">
          <div class="q-review-table-head">
            <div>
              <span class="eyebrow">COMPLETE ITEMIZED QUOTE SUMMARY</span>
              <h3>All Selected Equipment (${receipt.lineItems.length} items · ${receipt.totalUnits} total units)</h3>
            </div>
          </div>
          <div class="q-table-scroll">
            <table class="q-itemized-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Equipment Item</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th class="is-right">Line Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${receipt.lineItems
                  .map(
                    (item, idx) => `<tr>
                      <td class="q-td-num">${String(idx + 1).padStart(2, "0")}</td>
                      <td><strong>${escapeHtml(item.product.name)}</strong></td>
                      <td><span class="q-td-cat">${escapeHtml(item.product.category)}</span></td>
                      <td>${productPriceText(item.product)}</td>
                      <td>${item.qty}</td>
                      <td class="is-right"><strong>${item.product.priceType === "quote" ? "Quote" : money(item.lineSubtotal)}</strong></td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>

          <div class="q-financial-summary">
            <div class="q-fin-row">
              <span>Equipment Base Subtotal (1-Day Rate)</span>
              <strong>${money(receipt.equipmentBaseSubtotal)}</strong>
            </div>
            ${receipt.durationSurcharge > 0 ? `
              <div class="q-fin-row">
                <span>Multi-Day Duration Adjustment (${escapeHtml(receipt.durationLabel)})</span>
                <strong>+${money(receipt.durationSurcharge)}</strong>
              </div>
            ` : ""}
            <div class="q-fin-row">
              <span>Delivery &amp; Setup (${escapeHtml(receipt.serviceTitle)})</span>
              <strong>${receipt.servicePriceType === "quote" || (receipt.quoteRequired && receipt.serviceFee === 0) ? "Quote required" : receipt.serviceFee === 0 ? "$0" : `+${money(receipt.serviceFee)}`}</strong>
            </div>
            ${receipt.techSupportSelected ? `
              <div class="q-fin-row is-tech-active">
                <span>Full On-Site Technician Support</span>
                <strong>+${money(receipt.techSupportFee)}</strong>
              </div>
            ` : ""}
            ${receipt.quoteRequired && receipt.techSupportFee > 0 && receipt.grandTotal > 0 ? `
              <div class="q-fin-row is-listed-subtotal">
                <span>Listed Equipment + On-Site Technician Total</span>
                <strong>${money(receipt.grandTotal)}</strong>
              </div>
            ` : ""}
            <div class="q-fin-row is-grand">
              <span>ESTIMATED GRAND TOTAL</span>
              <strong>${receipt.quoteRequired ? "Quote required" : money(receipt.grandTotal)}</strong>
            </div>
          </div>
        </div>

        <div class="q-receipt-actions">
          <button type="button" class="btn btn-dark" data-print-quote>Print / Save PDF Quote</button>
          <button type="button" class="btn btn-light" data-new-quote>Build Another Event Quote</button>
          <a href="#home" class="btn btn-light">Back to Home</a>
        </div>
      </div>
    </section>
  </div>`;
}

function builder() {
  return rentals();
}

function renderEmptyQuoteGate() {
  const sampleBundles = bundles.slice(0, 3);
  return `<div class="page quote-gate-page">
    <div class="quote-gate-container">
      <div class="quote-gate-card">
        <div class="quote-gate-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
            <path d="M3 6h18"></path>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
        </div>
        <span class="eyebrow orange">ITEMIZED QUOTE REQUIRES EQUIPMENT</span>
        <h1 class="quote-gate-title">Your setup is empty</h1>
        <p class="quote-gate-lead">
          To request an itemized quote, please <strong>add items to your cart first</strong> or <strong>select a turnkey event bundle</strong> before proceeding.
        </p>

        <div class="quote-gate-actions">
          <a href="#rentals" class="btn btn-dark">Browse Rentals &amp; Add to Cart <span>→</span></a>
          <a href="#bundles" class="btn btn-light">Explore Event Bundles</a>
        </div>
      </div>

      <div class="quote-gate-bundles-section">
        <div class="quote-gate-bundles-head">
          <span class="eyebrow">OR START WITH A TURNKEY BUNDLE</span>
          <h3>Planning suggestions; package contents and pricing are confirmed by quote:</h3>
        </div>
        <div class="quote-gate-bundles-grid">
          ${sampleBundles.map((b) => `
            <div class="quote-bundle-card">
              <div class="quote-bundle-meta">
                <span class="eyebrow orange">${escapeHtml(b.label)}</span>
                <h4>${escapeHtml(b.title)}</h4>
                <p>${escapeHtml(b.desc)}</p>
              </div>
              <div class="quote-bundle-foot">
                <span class="quote-bundle-price">${bundlePriceText(b)}</span>
                <button type="button" class="btn btn-dark btn-small" data-launch-bundle="${b.id}" data-launch-step="1">Select bundle →</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  </div>`;
}

function quote() {
  if (state.submittedQuote) {
    return renderSubmittedReceipt(state.submittedQuote);
  }

  const totals = calculateQuoteTotals();
  if (totals.lineItems.length === 0) {
    return renderEmptyQuoteGate();
  }
  const step = Math.min(5, Math.max(1, Number(state.quoteStep) || 1));
  state.quoteStep = step;

  const stepsMeta = [
    { num: 1, label: "Event Type" },
    { num: 2, label: "Guests & Duration" },
    { num: 3, label: "Date & Location" },
    { num: 4, label: "Equipment & Crew" },
    { num: 5, label: "Review & Send" },
  ];

  let stepContent = "";
  if (step === 1) {
    stepContent = `<div class="q-step-panel">
      <div class="q-step-head">
        <h2>What type of event are we building?</h2>
        <p>Tell us what you're planning below, or select from our optional quick presets.</p>
      </div>

      <!-- 1. What type of event (Clean Minimalist input) -->
      <div class="q-clean-section">
        <h3 class="q-clean-section-title"><label for="quoteEventTypeInput">What type of event</label></h3>
        <div class="q-clean-input-wrap">
          <input
            type="text"
            id="quoteEventTypeInput"
            class="q-clean-big-input"
            placeholder="type your event. e.g. Birthday Party, Tech Conference, etc"
            value="${escapeHtml(state.eventType || "")}"
            autocomplete="off"
          />
        </div>
      </div>

      <!-- 2. Optional Choice (Clean Cards matching Mockup) -->
      <div class="q-clean-section">
        <div class="q-venue-header-row">
          <h3 class="q-venue-main-title">Optional Choice</h3>
          <span class="q-venue-sub-text">Click any option to quickly fill:</span>
        </div>
        <div class="q-event-clean-grid">
          ${EVENT_TYPE_CARDS.map((card) => {
            const current = (state.eventType || "").trim().toLowerCase();
            const isSelected = current && (current === card.id.toLowerCase() || current === card.title.toLowerCase());
            return `<button type="button" class="q-event-clean-card ${isSelected ? "is-active" : ""}" data-select-event="${escapeHtml(card.id)}" aria-pressed="${Boolean(isSelected)}">
              <div class="q-event-clean-body">
                <span class="q-event-clean-code">${escapeHtml(card.code)}</span>
                <h4 class="q-event-clean-title">${escapeHtml(card.title)}</h4>
              </div>
              <div class="q-event-clean-foot">
                <span class="q-venue-pill ${isSelected ? "is-selected" : ""}" aria-hidden="true">${isSelected ? "Selected" : "Select"}</span>
              </div>
            </button>`;
          }).join("")}
        </div>
      </div>

      <!-- 3. Optional: Quick-Load an Event Setup Suggestion -->
      <div class="q-clean-section q-quick-load-section">
        <div class="q-venue-header-row">
          <div>
            <h3 class="q-venue-main-title">Optional: Quick-Load an Event Setup Suggestion</h3>
            <span class="q-venue-sub-text">Want a head start? Click any package below to preload recommended equipment into your quote:</span>
          </div>
          ${totals.uniqueCount > 0 ? `<button type="button" class="q-clear-all-btn" data-clear-all-equipment>Clear loaded gear (${totals.totalUnits})</button>` : ""}
        </div>
        <div class="q-bundle-grid-step1">
          ${bundles
            .map((b) => {
              const isMatched = totals.matchedBundle && totals.matchedBundle.id === b.id;
              return `<div class="q-bundle-mini-card ${isMatched ? "is-active" : ""}">
                <div class="q-bundle-mini-head">
                  <span class="q-bundle-badge">${escapeHtml(b.label)}</span>
                  <span class="q-bundle-price">${bundlePriceText(b)}</span>
                </div>
                <h4 class="q-bundle-title">${escapeHtml(b.title)}</h4>
                <p class="q-bundle-desc">${escapeHtml(b.desc)}</p>
                <button type="button" class="btn ${isMatched ? "btn-dark" : "btn-light"} btn-small q-bundle-btn" data-apply-bundle="${b.id}">
                  ${isMatched ? "✓ Loaded in Setup" : "Load Package"}
                </button>
              </div>`;
            })
            .join("")}
        </div>
      </div>
    </div>`;
  } else if (step === 2) {
    stepContent = `<div class="q-step-panel">
      <div class="q-step-head">
        <h2>How many guests &amp; how long is the rental?</h2>
        <p>Type your estimated audience size and rental duration below. Pricing and speaker wattage scale automatically.</p>
      </div>

      <!-- 1. Estimated Audience Size (Outside the Box) -->
      <div class="q-clean-section">
        <h3 class="q-clean-section-title"><label for="quoteGuestExact">Estimated Audience Size</label></h3>
        <div class="q-clean-input-wrap">
          <input
            id="quoteGuestExact"
            type="number"
            min="1"
            max="50000"
            class="q-clean-big-input"
            placeholder="type your audience size, eg. 150"
            value="${state.guests ? state.guests : ""}"
            autocomplete="off"
          />
        </div>
      </div>

      <!-- 2. Venue Setting -->
      <div class="q-clean-section">
        <div class="q-venue-header-row">
          <h3 class="q-venue-main-title">Venue Setting</h3>
          <span class="q-venue-sub-text">Select your environment for acoustic calibration &amp; power needs:</span>
        </div>
        <div class="q-venue-grid">
          ${[
            {
              id: "Indoor",
              title: "Indoor Venue",
              sub: "Gatherings held inside an enclosed building, hotel ballroom, or event hall."
            },
            {
              id: "Outdoor",
              title: "Outdoor Venue",
              sub: "Open-air gatherings held outdoors in parks, lawns, courtyards, or tents."
            },
            {
              id: "Outdoor & Indoor",
              title: "Outdoor & Indoor",
              sub: "Multi-space gatherings spanning both indoor rooms and outdoor open-air areas."
            }
          ].map((v) => {
            const isSelected = state.venue === v.id || (v.id === "Outdoor & Indoor" && state.venue === "Indoor + Outdoor");
            return `<button type="button" class="q-venue-card ${isSelected ? "is-active" : ""}" data-select-venue="${escapeHtml(v.id)}" aria-pressed="${isSelected}">
              <div class="q-venue-card-body">
                <h4 class="q-venue-title">${escapeHtml(v.title)}</h4>
                <p class="q-venue-desc">${escapeHtml(v.sub)}</p>
              </div>
              <div class="q-venue-foot">
                <span class="q-venue-pill ${isSelected ? "is-selected" : ""}">${isSelected ? "Selected" : "Select"}</span>
              </div>
            </button>`;
          }).join("")}
        </div>
      </div>

      <!-- 3. Rental duration (Outside the Box) -->
      <div class="q-clean-section">
        <h3 class="q-clean-section-title"><label for="quoteDurationInput">Rental duration</label></h3>
        <div class="q-clean-input-wrap">
          <input
            type="text"
            id="quoteDurationInput"
            class="q-clean-big-input"
            placeholder="e.g. 1 day"
            value="${escapeHtml(state.customDurationText || "")}"
            autocomplete="off"
          />
        </div>
      </div>
    </div>`;
  } else if (step === 3) {
    stepContent = renderDateAndLocationStep();
  } else if (step === 4) {
    stepContent = renderEquipmentStep(totals);
  } else {
    stepContent = renderReviewAndSubmitStep(totals);
  }

  const effectiveLocation = getEffectiveLocationText();
  const dateRangeStr = (state.startDate && state.endDate)
    ? (state.startDate === state.endDate
        ? formatReadableDate(state.startDate)
        : `${formatReadableDate(state.startDate)} – ${formatReadableDate(state.endDate)}`)
    : (state.date ? formatReadableDate(state.date) : "Not set yet");

  const timeRangeStr = (state.startTime && state.startTime !== "Start Time" && state.endTime && state.endTime !== "End Time")
    ? ` (${state.startTime} – ${state.endTime})`
    : (state.startTime && state.startTime !== "Start Time" ? ` (${state.startTime})` : "");

  const effectiveDate = state.dateFlexible
    ? "Flexible Date"
    : `${dateRangeStr}${timeRangeStr}`;

  const stepClass = { 1: "q-builder-event-step", 2: "q-builder-guest-step", 4: "q-builder-equipment-step", 5: "q-builder-review-step" }[step] || "";
  return `<div class="page q-builder-page ${stepClass}">
    <header class="q-hero">
      <div>
        <span class="eyebrow orange">BUILD MY EVENT · LIVE QUOTE CALCULATOR</span>
        <h1>Build your event.<br>See every dollar.</h1>
      </div>
      <p>Configure your event step by step, choose turnkey bundles or individual AV rentals, and get an instant, loophole-free itemized quote sent straight to our team.</p>
    </header>

    <!-- 6-Step Interactive Progress Bar -->
    <nav class="q-progress-nav" aria-label="Quote builder steps">
      ${stepsMeta
        .map((s) => {
          const isCurrent = s.num === step;
          const isDone = s.num < step;
          return `<button type="button" class="q-progress-step ${isCurrent ? "is-current" : ""} ${isDone ? "is-done" : ""}" data-quote-step="${s.num}">
            <span class="q-step-num">${isDone ? "✓" : `0${s.num}`}</span>
            <span class="q-step-label">${escapeHtml(s.label)}</span>
          </button>`;
        })
        .join("")}
    </nav>

    <div class="q-main-layout">
      <!-- Left / Main Active Step Workspace -->
      <div class="q-workspace">
        ${stepContent}

        <div class="q-step-nav-footer">
          ${step > 1
            ? `<button type="button" class="btn btn-light" data-quote-prev>← Previous Step</button>`
            : `<a href="#rentals" class="btn btn-light">← Browse Catalog</a>`}
          <div class="q-step-indicator">Step 0${step} of 05</div>
          ${step < 5
            ? `<button type="button" class="btn btn-gold btn-quote-next" data-quote-next>NEXT</button>`
            : ""}
        </div>
      </div>

      <!-- Right / Sticky Live Plan & Calculation Sidebar -->
      <aside class="q-plan-sidebar" aria-label="Live event plan and quote total">
        <div class="q-plan-total-box">
          <span class="eyebrow">ESTIMATED TOTAL</span>
          <strong class="q-plan-grand">${totalPriceText(totals)}</strong>
          <span class="q-plan-sub">${totals.uniqueCount} ${totals.uniqueCount === 1 ? "item" : "items"} (${totals.totalUnits} ${totals.totalUnits === 1 ? "unit" : "units"}) · ${escapeHtml(totals.durationOption.shortLabel)}${totals.techSupportSelected ? ` · +${money(totals.techSupportFee)} On-Site Tech` : ""}</span>
        </div>

        <div class="q-plan-meta-list">
          <button type="button" class="q-plan-meta-row" data-goto-step="1">
            <span>01 · EVENT</span>
            <strong id="quotePlanEventType">${escapeHtml(state.eventType || "Not set yet")}</strong>
          </button>
          <button type="button" class="q-plan-meta-row" data-goto-step="2">
            <span>02 · GUESTS</span>
            <strong>${state.guests ? `${state.guests} (${escapeHtml(state.venue)})` : `Not set yet (${escapeHtml(state.venue)})`}</strong>
          </button>
          <button type="button" class="q-plan-meta-row" data-goto-step="3">
            <span>03 · DATE &amp; LOCATION</span>
            <strong>${escapeHtml(effectiveDate)} · ${escapeHtml(effectiveLocation ? (effectiveLocation.length > 20 ? effectiveLocation.slice(0, 20) + "…" : effectiveLocation) : "Location TBD")}</strong>
          </button>
          <button type="button" class="q-plan-meta-row" data-goto-step="4">
            <span>04 · CREW</span>
            <strong>${escapeHtml(totals.serviceOption.title)}${totals.techSupportSelected ? ` + On-Site Tech (+${money(totals.techSupportFee)})` : ""}</strong>
          </button>
        </div>

        <div class="q-plan-items-sec">
          <div class="q-plan-items-head">
            <span>SELECTED EQUIPMENT (${totals.totalUnits})</span>
            ${step !== 4 ? `<button type="button" class="text-btn" data-goto-step="4">+ Add Gear</button>` : ""}
          </div>

          ${totals.lineItems.length ? `
            <ul class="q-plan-items-list">
              ${totals.lineItems
                .map(
                  (item) => `<li class="q-plan-item">
                    <div class="q-plan-item-info">
                      <strong>${escapeHtml(item.product.name)}</strong>
                      <span>${item.product.priceType === "quote" ? "Quote required" : `${money(item.unitPrice)} × ${item.qty} = <b>${money(item.lineSubtotal)}</b>`}</span>
                    </div>
                    <div class="q-plan-item-ctrl">
                      <button type="button" data-minus="${item.product.id}" aria-label="Remove one ${escapeHtml(item.product.name)}">−</button>
                      <span>${item.qty}</span>
                      <button type="button" data-plus="${item.product.id}" aria-label="Add one ${escapeHtml(item.product.name)}">+</button>
                      <button type="button" class="q-plan-item-del" data-remove="${item.product.id}" aria-label="Delete ${escapeHtml(item.product.name)}">×</button>
                    </div>
                  </li>`
                )
                .join("")}
            </ul>
          ` : `
            <div class="q-plan-empty">
              No equipment selected yet. Choose a bundle or add items in Step 04.
            </div>
          `}
        </div>

        <div class="q-plan-math-breakdown">
          <div class="q-math-line">
            <span>Equipment Base (1-Day)</span>
            <strong>${money(totals.equipmentBaseSubtotal)}</strong>
          </div>
          ${totals.durationSurcharge > 0 ? `
            <div class="q-math-line">
              <span>Duration (${escapeHtml(totals.durationOption.shortLabel)})</span>
              <strong>+${money(totals.durationSurcharge)}</strong>
            </div>
          ` : ""}
          <div class="q-math-line">
            <span>${escapeHtml(totals.serviceOption.title)}</span>
            <strong>${totals.serviceOption.priceType === "quote" ? "Quote required" : totals.serviceFee === 0 ? "$0" : `+${money(totals.serviceFee)}`}</strong>
          </div>
          ${totals.techSupportSelected ? `
            <div class="q-math-line is-tech-addon">
              <span>Full On-Site Technician</span>
              <strong>+${money(totals.techSupportFee)}</strong>
            </div>
          ` : ""}
          ${totals.discountAmount > 0 ? `
            <div class="q-math-line is-discount">
              <span>Promo (${escapeHtml(totals.coupon.code)})</span>
              <strong>-${money(totals.discountAmount)}</strong>
            </div>
          ` : ""}
          ${totals.quoteRequired && totals.techSupportFee > 0 && totals.grandTotal > 0 ? `
            <div class="q-math-line is-listed-subtotal">
              <span>Listed Items + Tech Total</span>
              <strong>${money(totals.grandTotal)}</strong>
            </div>
          ` : ""}
          <div class="q-math-line is-total">
            <span>Total Estimate</span>
            <strong>${totalPriceText(totals)}</strong>
          </div>
        </div>

        ${step < 5
          ? `<button type="button" class="btn btn-dark" style="width:100%" data-goto-step="5">Review Full Quote →</button>`
          : `<a href="#quoteBuilderForm" class="btn btn-dark" style="width:100%">Complete &amp; Send Quote ↓</a>`}
      </aside>
    </div>
  </div>`;
}

function getQuoteFormPage() {
  const today = new Date();
  const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return `<div class="page get-quote-page">
    <div class="get-quote-intro">
      <span class="eyebrow">LET'S PLAN YOUR EVENT</span>
      <h1>Get a Quote</h1>
      <p>Tell us about your event and what you need. We’ll review the details and follow up with a tailored quote.</p>
    </div>
    <form id="getQuoteForm" class="get-quote-form" action="https://api.web3forms.com/submit" method="POST">
      <input type="hidden" name="access_key" value="${escapeHtml(WEB3FORMS_ACCESS_KEY)}" />
      <input type="hidden" name="subject" value="New Beantown AV Quote Request" />
      <input type="hidden" name="from_name" value="Beantown Audio Rentals Quote Request" />
      <section class="get-quote-section" aria-labelledby="quoteCustomerHeading">
        <div class="get-quote-section-head"><span class="get-quote-number">01</span><div><h2 id="quoteCustomerHeading">Customer information</h2><p>How can we reach you?</p></div></div>
        <div class="get-quote-fields">
          <label class="get-quote-field"><span>Full name <b aria-hidden="true">*</b></span><input name="Full Name" type="text" autocomplete="name" maxlength="100" required placeholder="Your full name" /></label>
          <label class="get-quote-field"><span>Email address <b aria-hidden="true">*</b></span><input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com" /></label>
          <label class="get-quote-field"><span>Phone number <b aria-hidden="true">*</b></span><input name="Phone Number" type="tel" autocomplete="tel" maxlength="30" required placeholder="Your phone number" /></label>
        </div>
      </section>
      <section class="get-quote-section" aria-labelledby="quoteEventHeading">
        <div class="get-quote-section-head"><span class="get-quote-number">02</span><div><h2 id="quoteEventHeading">Event information</h2><p>Help us understand the occasion.</p></div></div>
        <div class="get-quote-fields">
          <label class="get-quote-field">Event type<select name="Event Type"><option value="">Select an event type</option><option>Wedding</option><option>Corporate</option><option>Concert</option><option>Birthday</option><option>Other</option></select></label>
          <label class="get-quote-field"><span>Event date <b aria-hidden="true">*</b></span><input name="Event Date" type="date" min="${localToday}" required /></label>
          <label class="get-quote-field">Event location / venue<input name="Event Location / Venue" type="text" maxlength="200" placeholder="Venue or city" /></label>
          <label class="get-quote-field">Number of guests<input name="Number of Guests" type="number" min="1" max="100000" step="1" inputmode="numeric" placeholder="Estimated guest count" /></label>
        </div>
      </section>
      <section class="get-quote-section" aria-labelledby="quoteDetailsHeading">
        <div class="get-quote-section-head"><span class="get-quote-number">03</span><div><h2 id="quoteDetailsHeading">Quotation details</h2><p>Share the gear and support you have in mind.</p></div></div>
        <div class="get-quote-fields">
          <label class="get-quote-field get-quote-wide">Equipment or services needed<textarea name="Equipment or Services Needed" rows="4" maxlength="2000" placeholder="For example: speakers, microphones, lighting, screens, delivery, and setup"></textarea></label>
          <label class="get-quote-field get-quote-wide">Additional message / special requests<textarea name="Additional Message / Special Requests" rows="4" maxlength="3000" placeholder="Anything else we should know about your event?"></textarea></label>
        </div>
      </section>
      <div class="get-quote-honeypot" aria-hidden="true"><label>Website<input name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" /></label></div>
      <div class="get-quote-actions"><p>Fields marked * are required.</p><button class="btn btn-dark" type="submit">Submit Quote Request <span aria-hidden="true">→</span></button></div>
      <p id="getQuoteStatus" class="get-quote-status" role="status" aria-live="polite" hidden></p>
    </form>
  </div>`;
}

async function sendWeb3FormsSubmission(payload) {
  if (!WEB3FORMS_ACCESS_KEY) {
    throw new Error("The Web3Forms access key has not been configured yet.");
  }
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ ...payload, access_key: WEB3FORMS_ACCESS_KEY }),
  });
  const result = await response.json();
  if (!response.ok || result.success !== true) {
    throw new Error(result.message || result.body?.message || "Web3Forms did not accept the quote request.");
  }
  return result;
}

function bindGetQuoteForm() {
  const form = document.querySelector("#getQuoteForm");
  if (!form) return;
  const status = document.querySelector("#getQuoteStatus");
  const button = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    status.hidden = true;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    values.fullName = String(values["Full Name"] || "").trim();
    values.email = String(values.email || "").trim();
    values.phone = String(values["Phone Number"] || "").trim();
    if (values.fullName.length < 2 || values.phone.replace(/\D/g, "").length < 7) {
      status.textContent = "Please enter your full name and a valid phone number.";
      status.className = "get-quote-status is-error";
      status.hidden = false;
      event.preventDefault();
      return;
    }
    if (!WEB3FORMS_ACCESS_KEY) {
      status.textContent = "Quote email is not configured yet. Please contact us directly while we finish setup.";
      status.className = "get-quote-status is-error";
      status.hidden = false;
      return;
    }
    form.elements.subject.value = `New Quote Request - ${values.fullName}`;
    status.textContent = "Sending your quote request...";
    status.className = "get-quote-status";
    status.hidden = false;
    button.disabled = true;
    try {
      const payload = Object.fromEntries(new FormData(form));
      payload.email = values.email;
      payload.replyto = values.email;
      payload.botcheck = "";
      const result = await sendWeb3FormsSubmission(payload);
      status.textContent = result.message || "Your quote request was sent. We'll follow up shortly.";
      status.className = "get-quote-status is-success";
      form.reset();
      clearCompletedQuoteCart();
    } catch (error) {
      console.error("Get a Quote submission failed", error);
      status.textContent = "We couldn't send your quote request. Please try again, or email info@beantownaudiorentals.com for help.";
      status.className = "get-quote-status is-error";
    } finally {
      button.disabled = false;
    }
  });
}

function render(options = {}) {
  const previousScroll = window.scrollY;
  const categoryBar = app.querySelector(".q-equipment-panel .q-cat-pills-bar");
  const categoryScroll = categoryBar?.scrollLeft || 0;
  const sameCategory = categoryBar?.querySelector(".is-active")?.dataset.builderCat === state.builderCategory;
  const equipmentScroll = sameCategory ? app.querySelector("#quoteCatalogGrid")?.scrollTop || 0 : 0;
  // The rentals filter panel scrolls on its own; remember where it was so a
  // re-render does not send the panel back to the top.
  const currentSb = document.querySelector(".rentals-sidebar");
  if (currentSb) lastSidebarScrollTop = currentSb.scrollTop;
  const previousSidebarScroll = lastSidebarScrollTop || 0;
  const hash = getHash();
  const routeChanged = lastRenderedPage !== null && lastRenderedPage !== hash;
  document.body.classList.toggle("is-rentals-view", ["rentals", "builder", "cart"].includes(hash));

  if (hash === "admin" || hash === "cms") {
    document.body.classList.add("is-cms-view");
    app.innerHTML = renderCmsPage();
    lastRenderedPage = hash;
    bind();
    return;
  } else {
    document.body.classList.remove("is-cms-view");
  }
  if (hash === "bundles") {
    state.bundle = getHashParams().get("bundle") || null;
  }
  if (hash === "rentals") {
    const catParam = getHashParams().get("cat");
    if (catParam) state.category = catParam;
  }
  let view = home();
  if (hash === "rentals") view = rentals();
  if (hash === "bundles") view = bundlesPage();
  if (hash === "about") view = aboutUsPage();
  if (hash === "services") view = services();
  if (hash === "builder" || hash === "cart") {
    view = rentals();
    setTimeout(() => openCartDrawer(), 60);
  }
  if (hash === "quote") view = quote();
  if (hash === "get-quote") view = getQuoteFormPage();
  document.title =
    hash === "rentals"
      ? state.category && state.category !== "All"
        ? `${state.category} Rentals in Boston | Beantown Audio Rentals`
        : "AV Equipment Rentals Catalogue | Beantown Audio Rentals"
      : hash === "bundles"
      ? "Event AV Bundles & Packages | Beantown Audio Rentals"
      : hash === "about"
      ? "About Beantown Audio Rentals | Boston Event AV"
      : hash === "services"
      ? "AV Rental Boston | Audio Visual Equipment | Beantown"
      : hash === "get-quote"
      ? "Contact & Free AV Quote | Beantown Audio Rentals Boston"
      : hash === "quote"
      ? "Build Your Event AV Quote | Beantown Audio Rentals"
      : "Boston Audio Visual Rentals | Beantown Audio Rentals";
  app.innerHTML = view;
  const reviewProgress = app.querySelector(".q-builder-review-step .q-progress-nav");
  if (reviewProgress && window.matchMedia("(max-width: 768px)").matches) {
    // Keep the active final step visible within the mobile progress strip.
    reviewProgress.scrollLeft = reviewProgress.scrollWidth;
  }
  if (options.preserveScroll) {
    const nextCategoryBar = app.querySelector(".q-equipment-panel .q-cat-pills-bar");
    const nextEquipmentGrid = app.querySelector("#quoteCatalogGrid");
    if (nextCategoryBar) nextCategoryBar.scrollLeft = categoryScroll;
    if (nextEquipmentGrid) nextEquipmentGrid.scrollTop = equipmentScroll;
  }
  lastRenderedPage = hash;
  const pageRoot = app.querySelector(":scope > .page");
  if (routeChanged && pageRoot && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pageRoot.classList.add("is-route-entering");
    const clearRouteAnimation = (event) => {
      if (event.target !== pageRoot) return;
      pageRoot.classList.remove("is-route-entering");
      pageRoot.removeEventListener("animationend", clearRouteAnimation);
    };
    pageRoot.addEventListener("animationend", clearRouteAnimation);
  }
  syncSetupCount();
  updateCartDrawer();
  syncMorphingNavigation();
  queueFloatingStoryUpdate();
  syncNavigation();
  observePageMotion();
  initExperienceJourney();
  initExperienceCarousel();
  alignMobileRentalCards();
  bind();
  const restoredSidebar = app.querySelector(".rentals-sidebar");
  if (restoredSidebar) {
    if (previousSidebarScroll) restoredSidebar.scrollTop = previousSidebarScroll;
    restoredSidebar.addEventListener("scroll", () => {
      lastSidebarScrollTop = restoredSidebar.scrollTop;
    }, { passive: true });
  }
  if (options.scrollToRentals && hash === "rentals") {
    window.requestAnimationFrame(() => {
      const isStacked = window.matchMedia("(max-width: 820px)").matches;
      if (!isStacked) {
        // Desktop: align products at the top while panel stays alongside
        const target = document.querySelector(".rentals-catalog");
        if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
      }
      // Re-assert sidebar scroll position so the panel never resets to top
      const sb = document.querySelector(".rentals-sidebar");
      if (sb && previousSidebarScroll) sb.scrollTop = previousSidebarScroll;
    });
  } else if (options.preserveScroll) {
    window.requestAnimationFrame(() => {
      const previousScrollBehavior =
        document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, previousScroll);
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
      const sb = document.querySelector(".rentals-sidebar");
      if (sb && previousSidebarScroll) sb.scrollTop = previousSidebarScroll;
    });
  } else {
    window.scrollTo(0, 0);
  }
}

function syncNavigation() {
  const route = getHash();
  const currentHash = route === "builder" || route === "cart" ? "rentals" : route;
  document.querySelectorAll(".desktop-nav a, #mobileBottomNav a").forEach((link) => {
    const targetHash = link.getAttribute("href")?.split("?")[0];
    const isCurrent = targetHash === `#${currentHash}`;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function syncMorphingNavigation() {
  document.querySelector(".topbar")?.classList.toggle("is-scrolled", window.scrollY > 72);
}

function observePageMotion() {
  const motionTargets = document.querySelectorAll(
    "#app .reveal, #app .page-hero, #app .rentals-toolbar, #app .bundle-customize, #app .builder-wrap, #app .about-section, #app .about-hero, #app .quote-page, #app .bundle-detail-head, #app .bundle-detail-wrap, #app .service-grid, #app .page > .section",
  );
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  pageRevealObserver?.disconnect();
  if (reducedMotion || !("IntersectionObserver" in window)) {
    app.classList.remove("motion-enabled");
    motionTargets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  app.classList.add("motion-enabled");
  pageRevealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
  );
  motionTargets.forEach((target) => pageRevealObserver.observe(target));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove("show"), 2200);
}
/* ==========================================================================
   CART DRAWER (ORDERING SYSTEM — PANEL ONLY)
   ========================================================================== */
let cartDrawerInitialized = false;

function openCartDrawer() {
  const overlay = document.querySelector("#cartDrawerOverlay");
  const drawer = document.querySelector("#cartDrawer");
  if (!overlay || !drawer) return;
  updateCartDrawer();
  overlay.classList.add("is-open");
  overlay.setAttribute("aria-hidden", "false");
  drawer.classList.add("is-open");
  document.body.classList.add("cart-drawer-open");
}

function closeCartDrawer() {
  const overlay = document.querySelector("#cartDrawerOverlay");
  const drawer = document.querySelector("#cartDrawer");
  if (!overlay || !drawer) return;
  overlay.classList.remove("is-open");
  overlay.setAttribute("aria-hidden", "true");
  drawer.classList.remove("is-open");
  document.body.classList.remove("cart-drawer-open");
}

function deleteCartItem(id) {
  const product = products.find((item) => item.id === id);
  delete state.selected[id];
  saveSelection();
  syncSetupCount();
  render({ preserveScroll: true });
  updateCartDrawer();
  showToast(`${product?.name || "Rental"} removed from your setup`);
}

function updateCartDrawer() {
  const bodyEl = document.querySelector("#cartDrawerBody");
  const footerEl = document.querySelector("#cartDrawerFooter");
  if (!bodyEl || !footerEl) return;

  const totals = calculateQuoteTotals();
  const lineItems = totals.lineItems || [];
  const subtotal = totals.equipmentBaseSubtotal || 0;

  if (lineItems.length === 0) {
    bodyEl.innerHTML = `
      <div class="cart-empty-card">
        <div class="cart-empty-icon-wrap" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
            <path d="M3 6h18"></path>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
        </div>
        <h3 class="cart-empty-title">Your setup is empty.</h3>
        <p class="cart-empty-desc">Add speakers, lighting, screens, or event bundles and they will appear here.</p>
        <button type="button" class="cart-continue-btn" data-cart-continue>Continue ordering</button>
      </div>
    `;
  } else {
    bodyEl.innerHTML = lineItems
      .map(({ product, qty, lineSubtotal }) => `
        <article class="cart-item-card" data-item-id="${product.id}">
          <img class="cart-item-img" src="${productImage(product)}" alt="${escapeHtml(product.name)}" loading="lazy" />
          <div class="cart-item-details">
            <span class="cart-item-cat">${escapeHtml(product.category || "Rental")}</span>
            <h4 class="cart-item-name">${escapeHtml(product.name)}</h4>
            <span class="cart-item-unit">${product.price ? `${productPriceText(product)}` : "Custom quote"}</span>
          </div>
          <div class="cart-item-actions">
            <span class="cart-item-price">${productPriceText(product)}</span>
            <div class="cart-item-controls">
              <div class="cart-stepper">
                <button type="button" class="cart-step-btn" data-cart-minus="${product.id}" aria-label="Decrease ${escapeHtml(product.name)}">−</button>
                <span class="cart-step-qty">${qty}</span>
                <button type="button" class="cart-step-btn" data-cart-plus="${product.id}" aria-label="Increase ${escapeHtml(product.name)}">+</button>
              </div>
              <button type="button" class="cart-del-btn" data-cart-delete="${product.id}" aria-label="Delete ${escapeHtml(product.name)}" title="Delete item">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              </button>
            </div>
          </div>
        </article>
      `)
      .join("");

  }
  footerEl.innerHTML = `
    <div class="cart-footer-actions">
      <button type="button" class="cart-proceed-btn" id="cartProceedBtn" data-cart-proceed ${lineItems.length ? "" : "disabled"}>Proceed</button>
      <button type="button" class="cart-add-more-btn" data-cart-continue>Add more</button>
    </div>
  `;
}

function initCartDrawer() {
  if (cartDrawerInitialized) return;
  cartDrawerInitialized = true;

  const overlay = document.querySelector("#cartDrawerOverlay");
  const drawer = document.querySelector("#cartDrawer");
  if (!overlay || !drawer) return;

  // Close button
  document.querySelector("#closeCartDrawer")?.addEventListener("click", closeCartDrawer);

  // Click on backdrop
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      closeCartDrawer();
    }
  });

  // Escape key
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("is-open")) {
      closeCartDrawer();
    }
  });

  // Topbar setup/cart button
  document.querySelector("#setupLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    openCartDrawer();
  });

  // Delegated events for drawer body and footer
  drawer.addEventListener("click", (e) => {
    const plusBtn = e.target.closest("[data-cart-plus]");
    if (plusBtn) {
      e.preventDefault();
      const id = plusBtn.dataset.cartPlus;
      addProduct(id, 1, { silentCart: true });
      return;
    }

    const minusBtn = e.target.closest("[data-cart-minus]");
    if (minusBtn) {
      e.preventDefault();
      const id = minusBtn.dataset.cartMinus;
      addProduct(id, -1, { silentCart: true });
      return;
    }

    const delBtn = e.target.closest("[data-cart-delete]");
    if (delBtn) {
      e.preventDefault();
      const id = delBtn.dataset.cartDelete;
      deleteCartItem(id);
      return;
    }

    const contBtn = e.target.closest("[data-cart-continue]");
    if (contBtn) {
      e.preventDefault();
      closeCartDrawer();
      if (getHash() !== "rentals") {
        location.hash = "#rentals";
      }
      return;
    }

    const proceedBtn = e.target.closest("[data-cart-proceed]");
    if (proceedBtn) {
      e.preventDefault();
      const count = Object.values(state.selected).reduce((sum, q) => sum + q, 0);
      if (count > 0) {
        closeCartDrawer();
        location.hash = "#quote";
        showToast("Setup loaded! Finalize your event details below.");
      } else {
        showToast("Your setup is empty. Add items first!");
      }
      return;
    }
  });

  // Global delegation for any [data-open-cart] button
  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-cart]");
    if (openBtn) {
      e.preventDefault();
      openCartDrawer();
    }
  });

  updateCartDrawer();
}

function addProduct(id, delta = 1, options = {}) {
  state.selected[id] = (state.selected[id] || 0) + delta;
  if (state.selected[id] <= 0) delete state.selected[id];
  saveSelection();
  syncSetupCount();
  render({ preserveScroll: true });
  updateCartDrawer();
  const product = products.find((item) => item.id === id);
  if (delta > 0 && !options.silentCart && getHash() !== "quote") {
    openCartDrawer();
  }
  showToast(delta > 0 ? `${product?.name || "Rental"} added to your setup` : `${product?.name || "Rental"} removed`);
}

function bind() {
  bindGetQuoteForm();
  const refreshRentalsInPlace = () => {
    const grid = document.querySelector("#rentalsProductGrid");
    const countHeader = document.querySelector("#rentalsCountTitle");
    if (!grid || !countHeader) {
      render({ preserveScroll: true });
      return;
    }
    const list = filteredProducts();
    grid.innerHTML = rentalsResultsGridMarkup(list);
    alignMobileRentalCards();
    countHeader.innerHTML = `<strong>${list.length}</strong> <span>${list.length === 1 ? "rental" : "rentals"}</span>${state.category !== "All" ? ` <span class="rentals-active-chip">${escapeHtml(state.category)} <button type="button" data-cat="All" aria-label="Remove category filter">×</button></span>` : ""}`;
    const mobileCount = document.querySelector("#mobileRentalsCount");
    if (mobileCount) mobileCount.textContent = list.length;
    document.querySelectorAll(".mobile-rentals-search [data-clear-search]").forEach((button) => { button.hidden = !state.search; });
    const clearBtn = document.querySelector(".sidebar-btn-clear");
    const hasActive =
      state.category !== "All" ||
      state.search.trim() !== "" ||
      state.minPrice !== "" ||
      state.maxPrice !== "";
    if (clearBtn) clearBtn.disabled = !hasActive;
    observePageMotion();
    grid.querySelectorAll("[data-add]").forEach((b) =>
      b.addEventListener("click", () => addProduct(b.dataset.add)),
    );
    grid.querySelectorAll("[data-reset-filters]").forEach((b) =>
      b.addEventListener("click", () => {
        state.category = "All";
        state.search = "";
        state.priceType = "all";
        state.minPrice = "";
        state.maxPrice = "";
        state.onlyPopular = false;
        state.onlySelected = false;
        selectRentalCategory("All");
      }),
    );
    countHeader.querySelectorAll("[data-cat]").forEach((b) =>
      b.addEventListener("click", () => {
        selectRentalCategory(b.dataset.cat);
      }),
    );
  };

  document.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      selectRentalCategory(b.dataset.cat);
    }),
  );
  document.querySelectorAll("[data-rental-category]").forEach((select) =>
    select.addEventListener("change", (e) => selectRentalCategory(e.target.value)),
  );
  document.querySelectorAll("[data-rental-search]").forEach((input) => input.addEventListener("input", (e) => {
    state.search = e.target.value;
    document.querySelectorAll("[data-rental-search]").forEach((field) => { if (field !== e.target) field.value = state.search; });
    refreshRentalsInPlace();
  }));
  document.querySelectorAll("[data-clear-search]").forEach((button) => button.addEventListener("click", () => {
    state.search = "";
    document.querySelectorAll("[data-rental-search]").forEach((field) => { field.value = ""; });
    refreshRentalsInPlace();
  }));
  document.querySelectorAll("[data-price-type]").forEach((b) =>
    b.addEventListener("click", () => {
      state.priceType = b.dataset.priceType;
      render({ scrollToRentals: true });
    }),
  );
  document.querySelector("#rentalMinPrice")?.addEventListener("input", (e) => {
    state.minPrice = e.target.value;
    refreshRentalsInPlace();
  });
  document.querySelector("#rentalMaxPrice")?.addEventListener("input", (e) => {
    state.maxPrice = e.target.value;
    refreshRentalsInPlace();
  });
  document.querySelector("#filterPopular")?.addEventListener("change", (e) => {
    state.onlyPopular = e.target.checked;
    render({ scrollToRentals: true });
  });
  document.querySelector("#filterSelected")?.addEventListener("change", (e) => {
    state.onlySelected = e.target.checked;
    render({ scrollToRentals: true });
  });
  document.querySelectorAll("[data-rental-sort]").forEach((select) => select.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    render({ preserveScroll: true });
  }));
  document.querySelectorAll("[data-view-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      state.viewMode = b.dataset.viewMode;
      render({ preserveScroll: true });
    }),
  );
  document.querySelectorAll("[data-reset-filters]").forEach((b) =>
    b.addEventListener("click", () => {
      state.category = "All";
      state.search = "";
      state.priceType = "all";
      state.minPrice = "";
      state.maxPrice = "";
      state.onlyPopular = false;
      state.onlySelected = false;
      selectRentalCategory("All");
    }),
  );
  document.querySelector("[data-apply-filters]")?.addEventListener("click", () => {
    refreshRentalsInPlace();
    showToast(`Showing ${filteredProducts().length} rentals`);
  });
  document
    .querySelectorAll("[data-add]")
    .forEach((b) =>
      b.addEventListener("click", () => addProduct(b.dataset.add)),
    );
  document
    .querySelectorAll("[data-plus]")
    .forEach((b) =>
      b.addEventListener("click", () => addProduct(b.dataset.plus, 1)),
    );
  document
    .querySelectorAll("[data-minus]")
    .forEach((b) =>
      b.addEventListener("click", () => addProduct(b.dataset.minus, -1)),
    );
    document.querySelectorAll("[data-remove]").forEach((b) =>
    b.addEventListener("click", () => {
      delete state.selected[b.dataset.remove];
      saveSelection();
      render({ preserveScroll: true });
      showToast("Removed from your setup");
    }),
  );
  document.querySelectorAll("[data-event]").forEach((b) =>
    b.addEventListener("click", () => {
      state.eventType = b.dataset.event;
      const recommendedIds =
        eventRecommendations[state.eventType] || eventRecommendations.Wedding;
      recommendedIds.forEach((id) => {
        state.selected[id] = state.selected[id] || 1;
      });
      saveSelection();
      render({ preserveScroll: getHash() === "builder" });
    }),
  );
  document.querySelectorAll("[data-bundle]").forEach((b) =>
    b.addEventListener("click", () => {
      state.bundle = b.dataset.bundle;
      const match = bundles.find((x) => x.id === b.dataset.bundle);
      if (match) {
        if (match.id === "movie") state.eventType = "Outdoor Movie";
        else if (match.id === "wedding") state.eventType = "Wedding";
        else if (match.id === "concert") state.eventType = "Concert";
        else if (match.id === "school") state.eventType = "School Event";
        else if (match.id === "corporate") state.eventType = "Corporate Event";
        else state.eventType = "Private Party";
      }
      if (match) {
        state.selected = { ...match.included };
        saveSelection();
        state.builderStep = 1;
        location.hash = `bundles?bundle=${match.id}`;
      }
    }),
  );
  // Launch bundle from Bundle Detail page into Quote Builder
  document.querySelectorAll("[data-launch-bundle]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const bId = btn.dataset.launchBundle;
      const match = bundles.find((x) => x.id === bId);
      if (match) {
        state.selected = { ...match.included };
        saveSelection();
        syncSetupCount();
        updateCartDrawer();
      if (match.id === "wedding") state.eventType = "Wedding Event";
      else if (match.id === "corporate") state.eventType = "Corporate Event";
      else if (match.id === "concert") state.eventType = "Concert";
      else if (match.id === "school") state.eventType = "School Event";
      else if (match.id === "party") state.eventType = "Private Party";
      else if (match.id === "movie") state.eventType = "Outdoor Movie";
      else if (match.id === "special-fx") state.eventType = "Special FX Celebration";
      else state.eventType = match.title;
        state.submittedQuote = null;
        state.quoteStep = 1; // Always route to Step 1 (Event Type) first
        if (location.hash === "#quote" || location.hash === "quote") {
          render();
        } else {
          location.hash = "quote";
        }
        showToast(`${match.title} loaded into your quote`);
      }
    }),
  );

  // Step navigation in Quote
  document.querySelectorAll("[data-quote-step]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.quoteStep = Math.min(5, Math.max(1, Number(btn.dataset.quoteStep) || 1));
      state.quoteError = "";
      render();
    }),
  );
  document.querySelectorAll("[data-goto-step]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.quoteStep = Math.min(5, Math.max(1, Number(btn.dataset.gotoStep) || 1));
      state.quoteError = "";
      render();
    }),
  );
  document.querySelector("[data-quote-next]")?.addEventListener("click", () => {
    state.quoteStep = Math.min(5, state.quoteStep + 1);
    state.quoteError = "";
    render();
  });
  document.querySelector("[data-quote-prev]")?.addEventListener("click", () => {
    state.quoteStep = Math.max(1, state.quoteStep - 1);
    state.quoteError = "";
    render();
  });

  // Step navigation in Event Builder (My setup)
  document.querySelector("[data-builder-next]")?.addEventListener("click", () => {
    if (state.builderStep === 2) {
      const nameInput = document.querySelector("#contactNameInput");
      const emailInput = document.querySelector("#contactEmailInput");
      if (nameInput && !nameInput.reportValidity()) return;
      if (emailInput && !emailInput.reportValidity()) return;
      state.contactName = nameInput?.value.trim() || "";
      state.contactEmail = emailInput?.value.trim() || "";
      state.contactPhone = document.querySelector("#contactPhoneInput")?.value.trim() || "";
      state.organization = document.querySelector("#organizationInput")?.value.trim() || "";
      state.eventName = document.querySelector("#eventNameInput")?.value.trim() || "";
      state.eventLocation = document.querySelector("#eventLocationInput")?.value.trim() || "";
      state.eventNotes = document.querySelector("#eventNotesInput")?.value.trim() || "";
      state.guests = parseInt(
        document.querySelector("#guestInput")?.value || 120,
      );
      state.venue = document.querySelector("#venueInput")?.value || "Indoor";
      state.date = document.querySelector("#dateInput")?.value || "";
    }
    state.builderStep = Math.min(4, state.builderStep + 1);
    render({ preserveScroll: getHash() === "builder" });
  });

  const locationInput = document.querySelector("#eventLocationInput");
  const mapLink = document.querySelector("#mapPreviewLink");
  const mapAddress = document.querySelector("#mapAddressPreview");
  locationInput?.addEventListener("input", () => {
    const address = locationInput.value.trim();
    if (mapAddress) mapAddress.textContent = address || "Your venue preview";
    if (!mapLink) return;
    if (address) {
      mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
      mapLink.removeAttribute("aria-disabled");
      mapLink.removeAttribute("tabindex");
    } else {
      mapLink.href = "#";
      mapLink.setAttribute("aria-disabled", "true");
      mapLink.setAttribute("tabindex", "-1");
    }
  });

  document.querySelector("[data-builder-prev]")?.addEventListener("click", () => {
    state.builderStep = Math.max(1, state.builderStep - 1);
    render({ preserveScroll: getHash() === "builder" });
  });

  // Step 1: Select Event Type & Input
  document.querySelectorAll("[data-select-event]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const cardId = btn.dataset.selectEvent;
      const card = EVENT_TYPE_CARDS.find((c) => c.id === cardId);
      state.eventType = card ? card.title : cardId;
      const input = document.querySelector("#quoteEventTypeInput");
      if (input) input.value = state.eventType;
      render({ preserveScroll: true });
    }),
  );
  document.querySelector("#quoteEventTypeInput")?.addEventListener("input", (e) => {
    state.eventType = e.target.value;
    const planEvent = document.getElementById("quotePlanEventType");
    if (planEvent) planEvent.textContent = state.eventType || "Not set yet";
    const typed = e.target.value.trim().toLowerCase();
    document.querySelectorAll("[data-select-event]").forEach((btn) => {
      const cardId = btn.dataset.selectEvent;
      const card = EVENT_TYPE_CARDS.find((c) => c.id === cardId);
      const isMatch = Boolean(typed && (
        cardId.toLowerCase() === typed ||
        (card && card.title.toLowerCase() === typed)
      ));
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
      const pill = btn.querySelector(".q-venue-pill");
      if (pill) {
        pill.textContent = isMatch ? "Selected" : "Select";
        pill.classList.toggle("is-selected", isMatch);
      }
    });
  });

  // Apply Starter Bundle in Step 1
  document.querySelectorAll("[data-apply-bundle]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const match = bundles.find((x) => x.id === btn.dataset.applyBundle);
      if (!match) return;
      state.selected = { ...match.included };
      saveSelection();
      syncSetupCount();
      updateCartDrawer();
      if (match.id === "wedding") state.eventType = "Wedding Event";
      else if (match.id === "corporate") state.eventType = "Corporate Event";
      else if (match.id === "concert") state.eventType = "Concert";
      else if (match.id === "school") state.eventType = "School Event";
      else if (match.id === "party") state.eventType = "Private Party";
      else if (match.id === "movie") state.eventType = "Outdoor Movie";
      else if (match.id === "special-fx") state.eventType = "Special FX Celebration";
      else state.eventType = match.title;
      const input = document.querySelector("#quoteEventTypeInput");
      if (input) input.value = state.eventType;
      render({ preserveScroll: true });
      showToast(`Loaded ${match.title} into your setup`);
    }),
  );

  // Clear all equipment
  document.querySelectorAll("[data-clear-all-equipment]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.selected = {};
      saveSelection();
      syncSetupCount();
      updateCartDrawer();
      render({ preserveScroll: true });
      showToast("Cleared all equipment from setup");
    }),
  );

  // Add all recommended for current event type
  document.querySelector("[data-add-all-recommended]")?.addEventListener("click", () => {
    const recIds = eventRecommendations[state.eventType] || eventRecommendations.Wedding;
    recIds.forEach((id) => {
      state.selected[id] = state.selected[id] || 1;
    });
    saveSelection();
    render({ preserveScroll: true });
    showToast(`Added recommended ${state.eventType} gear`);
  });

  // Step 2: Audience size typing, venue setting, rental duration typing
  document.querySelector("#quoteGuestExact")?.addEventListener("input", (e) => {
    const val = parseInt(e.target.value, 10);
    state.guests = Number.isFinite(val) && val > 0 ? val : null;
  });
  document.querySelector("#quoteGuestExact")?.addEventListener("change", () => {
    if (!window.matchMedia("(max-width: 768px)").matches) render({ preserveScroll: true });
  });

  document.querySelectorAll("[data-select-venue]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.venue = btn.dataset.selectVenue;
      render({ preserveScroll: true });
    }),
  );

  document.querySelector("#quoteDurationInput")?.addEventListener("input", (e) => {
    state.customDurationText = e.target.value;
  });
  document.querySelector("#quoteDurationInput")?.addEventListener("change", () => {
    if (!window.matchMedia("(max-width: 768px)").matches) render({ preserveScroll: true });
  });

  // Step 3: Interactive Calendar & Date Controls
  document.querySelector("[data-cal-prev]")?.addEventListener("click", () => {
    const now = new Date();
    if (new Date(state.calendarYear, state.calendarMonth, 1) <= new Date(now.getFullYear(), now.getMonth(), 1)) return;
    state.calendarMonth -= 1;
    if (state.calendarMonth < 0) {
      state.calendarMonth = 11;
      state.calendarYear -= 1;
    }
    render({ preserveScroll: true });
  });
  document.querySelector("[data-cal-next]")?.addEventListener("click", () => {
    state.calendarMonth += 1;
    if (state.calendarMonth > 11) {
      state.calendarMonth = 0;
      state.calendarYear += 1;
    }
    render({ preserveScroll: true });
  });
  // Calendar Date Range Selection
  document.querySelectorAll("[data-cal-date]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const clickedIso = btn.dataset.calDate;
      if (!isBookableDate(clickedIso)) return;
      if (!state.isSelectingRange || !isBookableDate(state.startDate)) {
        state.startDate = clickedIso;
        state.endDate = clickedIso;
        state.date = clickedIso;
        state.isSelectingRange = true;
      } else {
        if (clickedIso >= state.startDate) {
          state.endDate = clickedIso;
          state.isSelectingRange = false;
        } else {
          state.startDate = clickedIso;
          state.endDate = clickedIso;
          state.date = clickedIso;
          state.isSelectingRange = true;
        }
      }
      state.dateFlexible = false;
      render({ preserveScroll: true });
    })
  );

  // Direct Date Inputs (Start Date and End Date)
  document.querySelector("#quoteStartDateInput")?.addEventListener("change", (e) => {
    const val = e.target.value.trim();
    if (val && !isBookableDate(val)) {
      e.target.value = state.startDate;
      showToast("Enter a valid start date today or later (YYYY-MM-DD).");
      return;
    }
    state.startDate = val;
    state.date = val;
    state.isSelectingRange = false;
    if (!val || state.endDate < val) state.endDate = "";
    if (val) {
      state.dateFlexible = false;
      const [year, month] = val.split("-").map(Number);
      state.calendarYear = year;
      state.calendarMonth = month - 1;
    }
    setTimeout(() => render({ preserveScroll: true }), 0);
  });

  document.querySelector("#quoteEndDateInput")?.addEventListener("change", (e) => {
    const val = e.target.value.trim();
    if (val && (!isBookableDate(val) || val < state.startDate)) {
      e.target.value = state.endDate;
      showToast("Enter a valid end date on or after today and the start date.");
      return;
    }
    state.endDate = val;
    state.isSelectingRange = false;
    setTimeout(() => render({ preserveScroll: true }), 0);
  });

  // Target Time Switcher (Start Time vs End Time)
  // Initialize Phone Alarm Drum Roller Wheels (Picture 3)
  function initAlarmDrumWheels() {
    const hourCol = document.querySelector('[data-drum-column="hour"]');
    const minCol = document.querySelector('[data-drum-column="minute"]');
    const ampmCol = document.querySelector('[data-drum-column="ampm"]');
    if (!hourCol || !minCol || !ampmCol) return;

    const itemHeight = 44;
    const curHour = state.selectedHour || 10;
    const curMin = parseInt(state.selectedMinute || "00", 10);
    const curAmpm = state.selectedAmpm || "AM";

    // Position drums immediately without animation on open
    hourCol.scrollTop = (curHour - 1) * itemHeight;
    minCol.scrollTop = curMin * itemHeight;
    ampmCol.scrollTop = (curAmpm === "PM" ? 1 : 0) * itemHeight;

    function updateColumnVisuals(col, selectedIdx) {
      const items = col.querySelectorAll('.q-drum-item');
      items.forEach((item, idx) => {
        const dist = Math.abs(idx - selectedIdx);
        item.classList.toggle('is-selected', dist === 0);
        item.classList.toggle('is-near-1', dist === 1);
        item.classList.toggle('is-near-2', dist === 2);
      });
    }

    function updateLivePreview() {
      const hr = String(state.selectedHour || 10).padStart(2, "0");
      const mn = String(state.selectedMinute || "00").padStart(2, "0");
      const ap = state.selectedAmpm || "AM";
      const formatted = `${hr}:${mn} ${ap}`;
      const previewEl = document.querySelector('#quoteAlarmLivePreview');
      if (previewEl) previewEl.textContent = formatted;

      if (state.activeTimeTarget === "start") {
        const badge = document.querySelector('[data-target-time="start"]');
        if (badge) badge.textContent = formatted;
        const tabTime = document.querySelector('[data-set-time-target="start"] .q-tab-time');
        if (tabTime) tabTime.textContent = formatted;
      } else {
        const badge = document.querySelector('[data-target-time="end"]');
        if (badge) badge.textContent = formatted;
        const tabTime = document.querySelector('[data-set-time-target="end"] .q-tab-time');
        if (tabTime) tabTime.textContent = formatted;
      }
    }

    const setupColScroll = (col, type) => {
      let ticking = false;
      col.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            const idx = Math.round(col.scrollTop / itemHeight);
            updateColumnVisuals(col, idx);
            if (type === 'hour') {
              state.selectedHour = Math.min(12, Math.max(1, idx + 1));
            } else if (type === 'minute') {
              state.selectedMinute = String(Math.min(59, Math.max(0, idx))).padStart(2, "0");
            } else if (type === 'ampm') {
              state.selectedAmpm = idx >= 1 ? "PM" : "AM";
            }
            updateLivePreview();
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });

      // Click to scroll into view
      col.querySelectorAll('.q-drum-item').forEach((item, idx) => {
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          col.scrollTo({ top: idx * itemHeight, behavior: 'smooth' });
        });
      });

      // Mouse drag simulation on desktop
      let isDown = false;
      let startY = 0;
      let startScroll = 0;
      col.addEventListener('mousedown', (e) => {
        isDown = true;
        startY = e.pageY;
        startScroll = col.scrollTop;
        col.style.cursor = 'grabbing';
      });
      window.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const walk = (e.pageY - startY) * 1.3;
        col.scrollTop = startScroll - walk;
      });
      window.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        col.style.cursor = '';
        const snapIdx = Math.round(col.scrollTop / itemHeight);
        col.scrollTo({ top: snapIdx * itemHeight, behavior: 'smooth' });
      });
    };

    setupColScroll(hourCol, 'hour');
    setupColScroll(minCol, 'minute');
    setupColScroll(ampmCol, 'ampm');

    updateColumnVisuals(hourCol, curHour - 1);
    updateColumnVisuals(minCol, curMin);
    updateColumnVisuals(ampmCol, curAmpm === "PM" ? 1 : 0);
    updateLivePreview();
  }

  // Initialize drums if visible
  if (state.timePickerExpanded) {
    setTimeout(initAlarmDrumWheels, 10);
  }

  // Time Target Switcher in Start/End Date Badges
  document.querySelectorAll("[data-target-time]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const target = btn.dataset.targetTime;
      state.activeTimeTarget = target;
      const existing = target === "start" ? state.startTime : state.endTime;
      const parsed = parseTimeString(existing);
      if (parsed) {
        state.selectedHour = parsed.hour;
        state.selectedMinute = parsed.minute;
        state.selectedAmpm = parsed.ampm;
      }
      state.timePickerExpanded = true;
      render({ preserveScroll: true });
    })
  );

  // Switch time target in expanded alarm tabs
  document.querySelectorAll("[data-set-time-target]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const target = btn.dataset.setTimeTarget;
      state.activeTimeTarget = target;
      const existing = target === "start" ? state.startTime : state.endTime;
      const parsed = parseTimeString(existing);
      if (parsed) {
        state.selectedHour = parsed.hour;
        state.selectedMinute = parsed.minute;
        state.selectedAmpm = parsed.ampm;
      } else {
        if (target === "start") {
          state.selectedHour = 10;
          state.selectedMinute = "00";
          state.selectedAmpm = "AM";
        } else {
          state.selectedHour = 10;
          state.selectedMinute = "00";
          state.selectedAmpm = "PM";
        }
      }
      render({ preserveScroll: true });
    })
  );

  // Expand Alarm Roller from Clock or Button
  document.querySelector(".q-analog-clock-wrap")?.addEventListener("click", () => {
    state.timePickerExpanded = true;
    render({ preserveScroll: true });
  });
  document.querySelector(".q-digital-clock-side")?.addEventListener("click", (e) => {
    if (e.target.id === "quoteApplyTimeBtn") return;
    state.timePickerExpanded = true;
    render({ preserveScroll: true });
  });
  document.querySelectorAll("[data-open-alarm-picker]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.timePickerExpanded = true;
      render({ preserveScroll: true });
    })
  );

  // Close Alarm Roller
  document.querySelectorAll("[data-close-alarm-picker]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.timePickerExpanded = false;
      render({ preserveScroll: true });
    })
  );

  // Expanded Alarm Apply Button
  document.querySelector("#quoteAlarmApplyBtn")?.addEventListener("click", () => {
    const hr = String(state.selectedHour || 10).padStart(2, "0");
    const min = String(state.selectedMinute || "00").padStart(2, "0");
    const ampm = state.selectedAmpm || "AM";
    const formatted = `${hr}:${min} ${ampm}`;

    if (state.activeTimeTarget === "start") {
      state.startTime = formatted;
      if (!state.endTime || state.endTime === "End Time" || state.endTime === "10:00 PM") {
        state.activeTimeTarget = "end";
        state.selectedHour = 10;
        state.selectedMinute = "00";
        state.selectedAmpm = "PM";
        showToast(`Start Time set: ${formatted}. Now set End Time.`);
        render({ preserveScroll: true });
        return;
      } else {
        showToast(`Start Time set: ${formatted}`);
        state.timePickerExpanded = false;
      }
    } else {
      state.endTime = formatted;
      showToast(`End Time set: ${formatted}`);
      state.timePickerExpanded = false;
    }
    render({ preserveScroll: true });
  });

  // Collapsed Clock Face: Click Numbers 1 to 12
  document.querySelectorAll("[data-clock-hour]").forEach((el) =>
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const h = parseInt(el.dataset.clockHour, 10);
      if (!isNaN(h)) {
        state.selectedHour = h;
        render({ preserveScroll: true });
      }
    })
  );

  // Collapsed Clock Face: Click anywhere on Clock Face to calculate hour from angle
  document.querySelector(".q-analog-clock-svg")?.addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const scaleX = 130 / rect.width;
    const scaleY = 130 / rect.height;
    const dx = (x * scaleX) - 65;
    const dy = (y * scaleY) - 65;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 10) return;
    let angleDeg = (Math.atan2(dy, dx) * 180 / Math.PI) + 90;
    if (angleDeg < 0) angleDeg += 360;
    let hour = Math.round(angleDeg / 30);
    if (hour === 0) hour = 12;
    state.selectedHour = hour;
    render({ preserveScroll: true });
  });

  // Collapsed View Apply Button
  document.querySelector("#quoteApplyTimeBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const hr = String(state.selectedHour || 10).padStart(2, "0");
    const min = String(state.selectedMinute || "00").padStart(2, "0");
    const ampm = state.selectedAmpm || "AM";
    const formatted = `${hr}:${min} ${ampm}`;

    if (state.activeTimeTarget === "start") {
      state.startTime = formatted;
      if (!state.endTime || state.endTime === "End Time") {
        state.activeTimeTarget = "end";
        state.selectedHour = 10;
        state.selectedMinute = "00";
        state.selectedAmpm = "PM";
      }
    } else {
      state.endTime = formatted;
    }
    showToast(`Time set: ${formatted}`);
    render({ preserveScroll: true });
  });
  document.querySelector("#quoteDateFlexible")?.addEventListener("change", (e) => {
    state.dateFlexible = e.target.checked;
    render({ preserveScroll: true });
  });
  document.querySelectorAll("[data-time-window]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.eventTimeWindow = btn.dataset.timeWindow;
      render({ preserveScroll: true });
    }),
  );

  // Step 4: Location Search (OpenStreetMap Nominatim) & Manual Address
  const runVenueSearch = async () => {
    const qInput = document.querySelector("#quoteLocationSearch");
    const q = (qInput ? qInput.value : state.locationQuery).trim();
    state.locationQuery = q;
    if (!q) return;
    state.locationSearching = true;
    render({ preserveScroll: true });
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&countrycodes=us&q=${encodeURIComponent(q)}`,
        { headers: { Accept: "application/json" } }
      );
      const data = await resp.json();
      state.locationResults = Array.isArray(data) ? data : [];
      if (state.locationResults.length > 0 && !state.eventLocation) {
        const first = state.locationResults[0];
        state.eventLocation = first.display_name;
        state.locationCoords = {
          lat: parseFloat(first.lat) || 42.3601,
          lon: parseFloat(first.lon) || -71.0589,
        };
      }
    } catch {
      state.locationResults = [];
      state.eventLocation = q;
    } finally {
      state.locationSearching = false;
      render({ preserveScroll: true });
    }
  };
  document.querySelector("#quoteLocationSearch")?.addEventListener("input", (e) => {
    state.locationQuery = e.target.value;
    state.eventLocation = e.target.value;
  });
  document.querySelector("#quoteLocationSearch")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runVenueSearch();
    }
  });
  document.querySelector("#quoteLocationSearchBtn")?.addEventListener("click", runVenueSearch);
  document.querySelectorAll("[data-loc-index]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const item = state.locationResults[Number(btn.dataset.locIndex)];
      if (!item) return;
      state.eventLocation = item.display_name;
      state.locationQuery = item.display_name;
      state.locationCoords = {
        lat: parseFloat(item.lat) || 42.3601,
        lon: parseFloat(item.lon) || -71.0589,
      };
      state.locationResults = [];
      state.locationFlexible = false;
      render({ preserveScroll: true });
    }),
  );
  document.querySelector("[data-toggle-manual-location]")?.addEventListener("click", () => {
    state.manualLocationMode = !state.manualLocationMode;
    render({ preserveScroll: true });
  });
  document.querySelector("#manualStreetInput")?.addEventListener("input", (e) => {
    state.manualStreet = e.target.value;
  });
  document.querySelector("#manualCityInput")?.addEventListener("input", (e) => {
    state.manualCity = e.target.value;
  });
  document.querySelector("#manualStateInput")?.addEventListener("input", (e) => {
    state.manualState = e.target.value;
  });
  document.querySelector("#manualZipInput")?.addEventListener("input", (e) => {
    state.manualZip = e.target.value;
  });
  document.querySelector("#quoteLocationFlexible")?.addEventListener("change", (e) => {
    state.locationFlexible = e.target.checked;
    render({ preserveScroll: true });
  });

  // Step 5: Equipment Catalog Filtering & Service Tiers
  const refreshBuilderCatalogInPlace = () => {
    const grid = document.querySelector("#quoteCatalogGrid");
    if (!grid) {
      render({ preserveScroll: true });
      return;
    }
    grid.innerHTML = renderBuilderCatalogGridMarkup();
    const clearSearch = document.getElementById("builderClearSearchBtn");
    if (clearSearch) clearSearch.hidden = !state.builderSearch;
    grid.querySelectorAll("[data-plus]").forEach((b) =>
      b.addEventListener("click", () => addProduct(b.dataset.plus, 1)),
    );
    grid.querySelectorAll("[data-minus]").forEach((b) =>
      b.addEventListener("click", () => addProduct(b.dataset.minus, -1)),
    );
    grid.querySelectorAll("[data-builder-reset-catalog]").forEach((b) =>
      b.addEventListener("click", () => {
        state.builderCategory = "All";
        state.builderSearch = "";
        state.builderOnlySelected = false;
        render({ preserveScroll: true });
      }),
    );
  };
  document.querySelector("#builderCatalogSearch")?.addEventListener("input", (e) => {
    state.builderSearch = e.target.value;
    refreshBuilderCatalogInPlace();
  });
  document.querySelector("#builderClearSearchBtn")?.addEventListener("click", () => {
    state.builderSearch = "";
    render({ preserveScroll: true });
  });
  document.querySelector("#builderSelectedFilterBtn")?.addEventListener("click", () => {
    state.builderOnlySelected = !state.builderOnlySelected;
    render({ preserveScroll: true });
  });
  document.querySelector("#builderOnlySelectedToggle")?.addEventListener("change", (e) => {
    state.builderOnlySelected = e.target.checked;
    render({ preserveScroll: true });
  });
  document.querySelectorAll("[data-builder-cat]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.builderCategory = btn.dataset.builderCat;
      render({ preserveScroll: true });
    }),
  );
  document.querySelectorAll("[data-builder-reset-catalog]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.builderCategory = "All";
      state.builderSearch = "";
      state.builderOnlySelected = false;
      render({ preserveScroll: true });
    }),
  );
  document.querySelectorAll("[data-service-tier]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.serviceTier = btn.dataset.serviceTier;
      render({ preserveScroll: true });
    }),
  );
  document.querySelectorAll("[data-toggle-tech-support]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.techSupport = !state.techSupport;
      render({ preserveScroll: true });
    }),
  );

  // Step 6: Contact Inputs, Payment Method, and Automated Email Submission to kcbianzon@gmail.com
  document.querySelector("#contactNameInput")?.addEventListener("input", (e) => {
    state.contactName = e.target.value;
  });
  document.querySelector("#contactEmailInput")?.addEventListener("input", (e) => {
    state.contactEmail = e.target.value;
  });
  document.querySelector("#contactPhoneInput")?.addEventListener("input", (e) => {
    state.contactPhone = e.target.value;
  });
  document.querySelector("#organizationInput")?.addEventListener("input", (e) => {
    state.organization = e.target.value;
  });
  document.querySelector("#eventNameInput")?.addEventListener("input", (e) => {
    state.eventName = e.target.value;
  });
  document.querySelector("#eventNotesInput")?.addEventListener("input", (e) => {
    state.eventNotes = e.target.value;
  });
  document.querySelectorAll("[data-payment-method]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.paymentMethod = btn.dataset.paymentMethod;
      render({ preserveScroll: true });
    }),
  );

  document.querySelector("#quoteBuilderForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const totals = calculateQuoteTotals();
    if (totals.lineItems.length === 0) {
      state.quoteError = "Please select at least one equipment item or package in Step 04 before submitting your quote.";
      render({ preserveScroll: true });
      return;
    }

    const nameVal = (document.querySelector("#contactNameInput")?.value || state.contactName).trim();
    const emailVal = (document.querySelector("#contactEmailInput")?.value || state.contactEmail).trim();
    const phoneVal = (document.querySelector("#contactPhoneInput")?.value || state.contactPhone).trim();
    if (!nameVal || !emailVal) {
      state.quoteError = "Please provide your full name and email address.";
      render({ preserveScroll: true });
      return;
    }

    state.contactName = nameVal;
    state.contactEmail = emailVal;
    state.contactPhone = phoneVal;
    state.quoteError = "";
    state.isSubmittingQuote = true;
    render({ preserveScroll: true });

    const effectiveLocation = getEffectiveLocationText() || "Boston / New England (TBD)";
    const effectiveDate = state.dateFlexible
      ? "Flexible Date"
      : state.date
        ? formatReadableDate(state.date)
        : "Date TBD";
    const refCode = "BAV-" + Date.now().toString(36).toUpperCase().slice(-6);

    const itemizedSummaryLines = totals.lineItems
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.qty}x ${item.product.name} (${item.product.category}) — ${item.product.priceType === "quote" ? "Quote required" : `${productPriceText(item.product)} = ${money(item.lineSubtotal)}`}`
      )
      .join("\n");

    const emailPayload = {
      subject: `New Beantown AV Quote [${refCode}]: ${state.eventType} - ${state.contactName} (${totalPriceText(totals)})`,
      from_name: "Beantown Audio Rentals Quote Request",
      email: state.contactEmail,
      replyto: state.contactEmail,
      botcheck: "",
      "Quote Reference": refCode,
      "Client Name": state.contactName,
      "Client Email": state.contactEmail,
      "Client Phone": state.contactPhone || "Not provided",
      "Organization / Company": state.organization || "N/A",
      "Event Name": state.eventName || `${state.eventType} Setup`,
      "Event Type": state.eventType,
      "Estimated Guests": `${state.guests} guests (Bracket: ${state.guestBracket})`,
      "Venue Setting": state.venue,
      "Event Date": effectiveDate,
      "Event Time Window": state.eventTimeWindow,
      "Event Location": effectiveLocation,
      "Rental Duration": totals.durationOption.label,
      "Delivery & Setup": `${totals.serviceOption.title} (${totals.serviceOption.priceType === "quote" ? "Quote required" : totals.serviceFee === 0 ? "$0" : money(totals.serviceFee)})`,
      "Full On-Site Technician Support": totals.techSupportSelected ? `Included (+${money(totals.techSupportFee)})` : "Not selected ($0)",
      "Preferred Payment Method": state.paymentMethod,
      "Total Selected Equipment": `${totals.uniqueCount} unique items (${totals.totalUnits} total units)`,
      "Complete Itemized Equipment Breakdown": itemizedSummaryLines,
    };

    totals.lineItems.forEach((item, idx) => {
      const key = `Item ${String(idx + 1).padStart(2, "0")}`;
      emailPayload[key] = `${item.qty} × ${item.product.name} [${item.product.category}] — ${productPriceText(item.product)}`;
    });

    emailPayload["Subtotal of listings with public prices"] = money(totals.equipmentBaseSubtotal);
    emailPayload["Multi-Day Duration Adjustment"] =
      totals.durationSurcharge > 0
        ? `+${money(totals.durationSurcharge)} (${totals.durationOption.shortLabel})`
        : "$0 (no public duration adjustment listed)";
    emailPayload["Adjusted Equipment Subtotal"] = money(totals.equipmentDurationTotal);
    emailPayload["Delivery & Setup Fee"] =
      totals.serviceOption.priceType === "quote" ? "Quote required" : totals.serviceFee === 0 ? "$0" : `+${money(totals.serviceFee)} (${totals.serviceOption.title})`;
    emailPayload["On-Site Technician Support Fee"] = totals.techSupportSelected ? `+${money(totals.techSupportFee)}` : "$0 (not selected)";
    if (totals.techSupportSelected && totals.grandTotal > 0) {
      emailPayload["Listed Items + Tech Total"] = money(totals.grandTotal);
    }
    emailPayload["ESTIMATED GRAND TOTAL"] = totalPriceText(totals);
    emailPayload["Additional Event Notes"] = state.eventNotes || "None";
    if (totals.coupon) {
      emailPayload["Promo Code Applied"] = `${totals.coupon.code} (-${money(totals.discountAmount)})`;
    }
    if (!WEB3FORMS_ACCESS_KEY) {
      state.isSubmittingQuote = false;
      state.quoteError = "Quote email is not configured yet. Please contact us directly while we finish setup.";
      render({ preserveScroll: true });
      return;
    }
    try {
      await sendWeb3FormsSubmission(emailPayload);
    } catch (error) {
      console.error("Quote email submission failed", error);
      state.isSubmittingQuote = false;
      state.quoteError = "We couldn't send your quote request. Please try again, or email info@beantownaudiorentals.com for help.";
      render({ preserveScroll: true });
      return;
    }

    // Record to CMS persistent quote history
    saveCmsQuote({
      id: refCode,
      createdAt: new Date().toISOString(),
      contactName: state.contactName,
      contactEmail: state.contactEmail,
      contactPhone: state.contactPhone,
      organization: state.organization,
      eventName: state.eventName || state.eventType,
      eventType: state.eventType,
      guests: String(state.guests || ""),
      venue: state.venue,
      date: effectiveDate,
      location: effectiveLocation,
      serviceTier: `${totals.serviceOption.title}${totals.techSupportSelected ? ` + Full On-Site Technician (+${money(totals.techSupportFee)})` : ""}`,
      serviceFee: totals.serviceFee + totals.techSupportFee,
      techSupport: totals.techSupportSelected,
      techSupportFee: totals.techSupportFee,
      duration: totals.durationOption.label,
      items: totals.lineItems.map((item) => ({ id: item.product.id, name: item.product.name, qty: item.qty, price: item.unitPrice, subtotal: item.lineSubtotal })),
      baseSubtotal: totals.equipmentBaseSubtotal,
      durationSurcharge: totals.durationSurcharge,
      couponCode: totals.coupon ? totals.coupon.code : null,
      discountAmount: totals.discountAmount || 0,
      grandTotal: totals.grandTotal,
      quoteRequired: totals.quoteRequired,
      status: "New",
      notes: state.eventNotes || ""
    });
    if (totals.coupon) {
      incrementCouponUsage(totals.coupon.code);
    }

    state.isSubmittingQuote = false;
    state.submittedQuote = {
      refCode,
      contactName: state.contactName,
      contactEmail: state.contactEmail,
      contactPhone: state.contactPhone || "Not provided",
      organization: state.organization,
      eventName: state.eventName,
      eventType: state.eventType,
      guests: state.guests,
      venue: state.venue,
      eventDate: effectiveDate,
      eventTimeWindow: state.eventTimeWindow,
      eventLocation: effectiveLocation,
      durationLabel: totals.durationOption.label,
      serviceTitle: totals.serviceOption.title,
      servicePriceType: totals.serviceOption.priceType,
      techSupportSelected: totals.techSupportSelected,
      techSupportFee: totals.techSupportFee,
      quoteRequired: totals.quoteRequired,
      paymentMethod: state.paymentMethod,
      lineItems: totals.lineItems,
      totalUnits: totals.totalUnits,
      equipmentBaseSubtotal: totals.equipmentBaseSubtotal,
      durationSurcharge: totals.durationSurcharge,
      serviceFee: totals.serviceFee,
      grandTotal: totals.grandTotal,
    };
    clearCompletedQuoteCart();
    render();
    showToast("Quote request sent!");
  });

  document.querySelector("[data-print-quote]")?.addEventListener("click", () => {
    window.print();
  });
  document.querySelector("[data-new-quote]")?.addEventListener("click", () => {
    state.submittedQuote = null;
    state.quoteStep = 1;
    render();
  });
  document.querySelectorAll("[data-faq-toggle]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const card = btn.closest("[data-faq-card]");
      if (!card) return;
      const isOpen = card.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }),
  );
  document.querySelectorAll("[data-offer-item]").forEach((item) => {
    item.addEventListener("click", () => {
      const isOpen = item.classList.toggle("is-open");
      item.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const isOpen = item.classList.toggle("is-open");
        item.setAttribute("aria-expanded", isOpen ? "true" : "false");
      }
    });
  });

  // If in CMS view, bind executive CMS events
  if (getHash() === "admin" || getHash() === "cms") {
    bindCmsEvents();
  }

}

window.addEventListener("resize", alignMobileRentalCards, { passive: true });
document.fonts?.ready.then(alignMobileRentalCards);

document.addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-toggle-description]");
  if (!toggle) return;
  const card = toggle.closest(".product-card, .q-equip-card");
  const product = products.find((item) => item.id === toggle.dataset.toggleDescription);
  if (!card || !product) return;
  const expanded = toggle.getAttribute("aria-expanded") !== "true";
  if (expanded) expandedRentalDescriptions.add(product.id);
  else expandedRentalDescriptions.delete(product.id);
  card.classList.toggle("is-description-expanded", expanded);
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.setAttribute("aria-label", `${expanded ? "Hide" : "Show"} full description for ${product.name}`);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (searchOverlay) searchOverlay.hidden = true;
});

const searchOverlay = document.getElementById("searchOverlay");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
document.getElementById("searchBtn")?.addEventListener("click", () => {
  searchOverlay.hidden = false;
  searchInput.focus();
  renderSearch("");
});
document
  .getElementById("closeSearch")
  ?.addEventListener("click", () => (searchOverlay.hidden = true));
searchOverlay?.addEventListener("click", (e) => {
  if (e.target === searchOverlay) searchOverlay.hidden = true;
});
searchInput?.addEventListener("input", (e) => renderSearch(e.target.value));
function renderSearch(q) {
  const r = products
    .filter(
      (p) =>
        !q ||
        `${p.name} ${p.category} ${p.desc}`
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .slice(0, 10);
  searchResults.innerHTML = r.length
    ? r
        .map(
          (p) =>
            `<button class="search-item" data-search-item="${p.id}"><span><strong>${p.name}</strong><br><span>${p.category}</span></span><span>${productPriceText(p)} →</span></button>`,
        )
        .join("")
    : `<div class="empty">No matching rentals.</div>`;
  searchResults.querySelectorAll("[data-search-item]").forEach((b) =>
    b.addEventListener("click", () => {
      state.search = b.querySelector("strong").textContent;
      state.category = "All";
      searchOverlay.hidden = true;
      location.hash = "rentals";
    }),
  );
}

let floatUpdateQueued = false;
let journeyState = null;
let journeySmoothedScrollY = window.scrollY;
let journeyLastTime = 0;
let servicesMeltRaf = 0;

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function updateFloatingStories(now = performance.now()) {
  floatUpdateQueued = false;
  const needsMoreFrames = updateExperienceJourney(now);
  const cards = document.querySelectorAll("[data-scroll-float]");
  if (cards.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = reducedMotion || window.innerWidth < 1160
      ? 0
      : Math.min(Math.max(window.scrollY / 360, 0), 1);

    cards.forEach((card) => {
      const direction = Number(card.dataset.scrollFloat) || 1;
      const tilt = Number.parseFloat(card.style.getPropertyValue("--tilt")) || 0;
      const x = direction * progress * 220;
      const y = -progress * 72;
      card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt + direction * progress * 8}deg) scale(${1 - progress * 0.08})`;
      card.style.opacity = String(1 - progress);
    });
  }
  if (needsMoreFrames && !floatUpdateQueued) {
    floatUpdateQueued = true;
    window.requestAnimationFrame(updateFloatingStories);
  }
}

function updateExperienceJourney(now = performance.now(), immediate = false) {
  if (!journeyState || !journeyState.section.isConnected) return false;
  const { section, anchor, label, pills, tiles, mode } = journeyState;
  if (!section.classList.contains("is-enhanced")) return false;

  const targetScrollY = window.scrollY;
  if (immediate || !journeyLastTime) {
    journeySmoothedScrollY = targetScrollY;
  } else {
    const dt = Math.min(0.05, Math.max(0.004, (now - journeyLastTime) / 1000));
    const alpha = 1 - Math.exp(-14 * dt);
    journeySmoothedScrollY += (targetScrollY - journeySmoothedScrollY) * alpha;
    if (Math.abs(targetScrollY - journeySmoothedScrollY) < 0.15) {
      journeySmoothedScrollY = targetScrollY;
    }
  }
  journeyLastTime = now;

  const scrollLag = journeySmoothedScrollY - targetScrollY;
  const sectionRect = section.getBoundingClientRect();
  const sectionTop = sectionRect.top - scrollLag;
  const sectionHeight = sectionRect.height || 1;
  const vh = window.innerHeight || 1;
  const vw = window.innerWidth || 1;

  const scrollableSpan = Math.max(1, sectionHeight - vh * 0.82);
  const rawProgress = (vh * 0.18 - sectionTop) / scrollableSpan;
  const progress = clamp01(rawProgress);

  section.style.setProperty("--journey-progress", progress.toFixed(4));

  // Keep the centered headline stable as the visual anchor with only a subtle depth breath
  if (anchor) {
    const entrance = smoothstep(-0.18, 0.04, rawProgress);
    const anchorY = (1 - entrance) * 18;
    const breathScale = 1 + Math.sin(progress * Math.PI) * 0.012;
    anchor.style.transform = `translate3d(0, ${anchorY.toFixed(1)}px, 0) scale(${breathScale.toFixed(4)})`;
    anchor.style.opacity = (0.35 + entrance * 0.65).toFixed(3);
  }

  // Adapt collage radius to viewport aspect ratio so tiles frame the centered headline cleanly
  const stageH = Math.max(540, vh - (mode === "mobile" ? 64 : 74));
  const xSpread = mode === "mobile" ? 0.84 : mode === "tablet" ? 0.94 : 1.0;
  const ySpread = mode === "mobile" ? 1.0 : mode === "tablet" ? 1.05 : 1.0;

  for (let i = 0; i < tiles.length; i += 1) {
    const t = tiles[i];
    const effTargetX = mode === "mobile"
      ? Math.sign(t.targetX || 1) * 34
      : t.targetX;
    const effTargetY = mode === "mobile"
      ? (t.targetY * 1.05)
      : t.targetY;

    if (rawProgress <= 0 || rawProgress <= t.start || rawProgress >= t.end) {
      t.el.style.opacity = "0";
      t.el.style.pointerEvents = "none";
      const offX = (rawProgress <= t.start ? t.enterX : t.exitX) * xSpread * (vw / 100);
      const offY = (rawProgress <= t.start ? t.enterY : t.exitY) * ySpread * (stageH / 100);
      const offRot = rawProgress <= t.start ? t.enterRot : t.exitRot;
      const offScale = rawProgress <= t.start ? t.enterScale : t.exitScale;
      t.el.style.transform = `translate3d(calc(-50% + ${offX.toFixed(1)}px), calc(-50% + ${offY.toFixed(1)}px), 0) scale(${offScale}) rotate(${offRot}deg)`;
      continue;
    }

    let xVw = effTargetX;
    let yVh = effTargetY;
    let rot = t.targetRot;
    let scale = t.targetScale;
    let opacity = 1;

    if (rawProgress < t.peakStart) {
      // Flying into collage from outer direction along a curved trajectory
      const u = clamp01((rawProgress - t.start) / (t.peakStart - t.start));
      const invU = 1 - u;
      const easeX = 1 - invU * invU * invU * invU; // quartic ease-out
      const easeY = 1 - invU * invU * invU; // cubic ease-out
      xVw = t.enterX + (effTargetX - t.enterX) * easeX;
      yVh = t.enterY + (effTargetY - t.enterY) * easeY;
      rot = t.enterRot + (t.targetRot - t.enterRot) * easeY;
      scale = t.enterScale + (t.targetScale - t.enterScale) * easeY;
      opacity = smoothstep(0.0, 0.62, u);
    } else if (rawProgress <= t.peakEnd) {
      // Floating in temporary collage around the centered headline
      const m = clamp01((rawProgress - t.peakStart) / (t.peakEnd - t.peakStart));
      xVw = effTargetX + t.driftX * m;
      yVh = effTargetY + t.driftY * m;
      rot = t.targetRot + t.driftRot * m;
      scale = t.targetScale + Math.sin(m * Math.PI) * 0.028;
      opacity = 1;
    } else {
      // Dispersing / retracting away as the user continues scrolling
      const v = clamp01((rawProgress - t.peakEnd) / (t.end - t.peakEnd));
      const easeExitX = v * v;
      const easeExitY = v * v * (3 - 2 * v);
      const settledEndX = effTargetX + t.driftX;
      const settledEndY = effTargetY + t.driftY;
      const settledEndRot = t.targetRot + t.driftRot;
      xVw = settledEndX + (t.exitX - settledEndX) * easeExitX;
      yVh = settledEndY + (t.exitY - settledEndY) * easeExitY;
      rot = settledEndRot + (t.exitRot - settledEndRot) * easeExitX;
      scale = t.targetScale + (t.exitScale - t.targetScale) * easeExitY;
      opacity = 1 - smoothstep(0.08, 0.95, v);
    }

    const pxX = xVw * xSpread * (vw / 100);
    const pxY = yVh * ySpread * (stageH / 100);

    t.el.style.transform = `translate3d(calc(-50% + ${pxX.toFixed(1)}px), calc(-50% + ${pxY.toFixed(1)}px), 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
    t.el.style.opacity = opacity.toFixed(3);
    t.el.style.pointerEvents = opacity > 0.4 ? "auto" : "none";
  }

  const activeStep = progress < 0.26 ? 0 : progress < 0.50 ? 1 : progress < 0.74 ? 2 : 3;
  section.dataset.activeStep = String(activeStep);
  if (label) label.textContent = String(activeStep + 1).padStart(2, "0");
  if (pills.length) {
    for (let i = 0; i < pills.length; i += 1) {
      pills[i].classList.toggle("is-active", i === activeStep);
    }
  }

  return Math.abs(targetScrollY - journeySmoothedScrollY) >= 0.15;
}


let experienceCarouselCleanup = null;

function updateExperienceCarousel() {
  const section = document.querySelector('.experience-categories');
  const track = section?.querySelector('.experience-category-grid');
  if (!track) return;
  const bounds = track.getBoundingClientRect();
  const inset = parseFloat(getComputedStyle(track).paddingLeft) || 0;
  track.querySelectorAll('.experience-category-card').forEach((card) => {
    const rect = card.getBoundingClientRect();
    const visible = Math.max(0, Math.min(rect.right, bounds.right - inset) - Math.max(rect.left, bounds.left + inset));
    card.classList.toggle('is-outside', visible / rect.width < .9);
  });
  section.querySelector('[data-experience-prev]').disabled = track.scrollLeft <= 2;
  section.querySelector('[data-experience-next]').disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
}

function initExperienceCarousel() {
  if (experienceCarouselCleanup) {
    experienceCarouselCleanup();
    experienceCarouselCleanup = null;
  }
  const section = document.querySelector('.experience-categories');
  const track = section?.querySelector('.experience-category-grid');
  if (!track) return;
  const move = (direction) => {
    const cards = Array.from(track.querySelectorAll('.experience-category-card'));
    if (!cards.length) return;
    const rect = track.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const positions = cards.map((card) => track.scrollLeft + card.getBoundingClientRect().left - rect.left - inset);
    const nearest = positions.reduce((best, pos, index) => Math.abs(pos - track.scrollLeft) < Math.abs(positions[best] - track.scrollLeft) ? index : best, 0);
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const target = Math.max(0, Math.min(cards.length - 1, nearest + direction));
    const targetLeft = Math.min(maxScroll, Math.max(0, positions[target]));
    track.scrollTo({
      left: targetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  };

  section.querySelector('[data-experience-prev]')?.addEventListener('click', () => {
    move(-1);
  });
  section.querySelector('[data-experience-next]')?.addEventListener('click', () => {
    move(1);
  });

  track.addEventListener('scroll', updateExperienceCarousel, { passive: true });
  updateExperienceCarousel();
}

function initExperienceJourney() {
  const section = document.querySelector("[data-experience-journey]");
  if (!section) {
    journeyState = null;
    return;
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vw = window.innerWidth;
  const mode = vw <= 700 ? "mobile" : vw <= 1040 ? "tablet" : "desktop";
  section.dataset.viewportMode = mode;
  section.classList.toggle("is-enhanced", !reducedMotion);

  if (reducedMotion) {
    journeyState = null;
    section.querySelectorAll("[data-tile], .experience-center-anchor").forEach((el) => {
      el.style.transform = "";
      el.style.opacity = "";
      el.style.pointerEvents = "";
    });
    return;
  }

  const anchor = section.querySelector(".experience-center-anchor");
  const label = section.querySelector("[data-journey-label]");
  const pills = Array.from(section.querySelectorAll("[data-exp-pill]"));
  const tileEls = Array.from(section.querySelectorAll("[data-tile]"));

  const tiles = tileEls.map((el) => ({
    el,
    step: Number(el.dataset.step) || 0,
    start: Number(el.dataset.start) || 0,
    peakStart: Number(el.dataset.peakStart) || 0.2,
    peakEnd: Number(el.dataset.peakEnd) || 0.5,
    end: Number(el.dataset.end) || 0.7,
    enterX: Number(el.dataset.enterX) || 0,
    enterY: Number(el.dataset.enterY) || 0,
    enterRot: Number(el.dataset.enterRot) || 0,
    enterScale: Number(el.dataset.enterScale) || 0.7,
    targetX: Number(el.dataset.targetX) || 0,
    targetY: Number(el.dataset.targetY) || 0,
    targetRot: Number(el.dataset.targetRot) || 0,
    targetScale: Number(el.dataset.targetScale) || 1,
    exitX: Number(el.dataset.exitX) || 0,
    exitY: Number(el.dataset.exitY) || 0,
    exitRot: Number(el.dataset.exitRot) || 0,
    exitScale: Number(el.dataset.exitScale) || 0.75,
    driftX: Number(el.dataset.driftX) || 0,
    driftY: Number(el.dataset.driftY) || 0,
    driftRot: Number(el.dataset.driftRot) || 0,
  }));

  journeyState = {
    section,
    anchor,
    label,
    pills,
    tiles,
    mode,
  };

  journeyLastTime = performance.now();
  updateExperienceJourney(journeyLastTime, true);
}

function initServicesMelt() {}

function queueFloatingStoryUpdate() {
  syncMorphingNavigation();
  if (floatUpdateQueued) return;
  floatUpdateQueued = true;
  window.requestAnimationFrame(updateFloatingStories);
}

window.addEventListener("scroll", queueFloatingStoryUpdate, { passive: true });
window.addEventListener("resize", () => {
  initExperienceJourney();
  updateExperienceCarousel();
  queueFloatingStoryUpdate();
});

function typeHeroHeadline() {
  const headline = document.querySelector("#heroHeadline");
  if (!headline || headline.dataset.typed === "true") return;
  headline.dataset.typed = "true";
  headline.querySelectorAll("[data-type-text]").forEach((line, lineIndex) => {
    const text = line.dataset.typeText;
    line.textContent = "";
    [...text].forEach((character, index) => {
      const span = document.createElement("span");
      span.className = "hero-type-char";
      if (index >= Number(line.dataset.accentStart || Infinity)) {
        span.classList.add("hero-title-highlight");
      }
      span.textContent = character === " " ? "\u00a0" : character;
      span.style.animationDelay = `${lineIndex * 360 + index * 42}ms`;
      line.append(span);
    });
  });
}

function setOpeningWord(word, element) {
  if (!element) return;
  const characters = typeof Intl !== "undefined" && Intl.Segmenter
    ? Array.from(new Intl.Segmenter("en", { granularity: "grapheme" }).segment(word), ({ segment }) => segment)
    : [...word];
  element.replaceChildren(...characters.map((character, index) => {
    const span = document.createElement("span");
    span.className = "opening-character";
    span.textContent = character;
    span.style.setProperty("--opening-index", index);
    span.style.animationDelay = `${index * 48}ms`;
    return span;
  }));
}

function runOpeningSequence() {
  const opening = document.querySelector("#openingSequence");
  const word = document.querySelector("#openingWord");
  if (getHash() !== "home" || !opening || !word || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.remove("intro-pending");
    opening?.remove();
    typeHeroHeadline();
    return;
  }

  setOpeningWord("EVENT.", word);
  window.setTimeout(() => opening.classList.add("is-switching"), 1000);
  window.setTimeout(() => {
    setOpeningWord("SETUP.", word);
    opening.classList.remove("is-switching");
    opening.classList.add("is-second");
  }, 1550);
  window.setTimeout(() => {
    typeHeroHeadline();
    document.body.classList.remove("intro-pending");
    document.body.classList.add("site-entering");
    opening.classList.add("is-complete");
    window.setTimeout(() => {
      opening.remove();
    }, 650);
  }, 2450);
  window.setTimeout(() => document.body.classList.remove("site-entering"), 4100);
}

document.addEventListener("pointermove", (event) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest(".btn");
  if (button) {
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
    const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
    button.style.setProperty("--button-shift-x", `${(x * 7).toFixed(1)}px`);
    button.style.setProperty("--button-shift-y", `${(y * 5).toFixed(1)}px`);
  }
  const bundle = event.target.closest(".bundle-card");
  if (bundle) {
    const rect = bundle.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const edge = Math.min(x, rect.width - x, y, rect.height - y);
    const proximity = Math.max(0, Math.min(1, 1 - edge / 86));
    const angle = Math.atan2(y - rect.height / 2, x - rect.width / 2) * 180 / Math.PI + 90;
    bundle.style.setProperty("--edge-proximity", proximity.toFixed(3));
    bundle.style.setProperty("--cursor-angle", `${angle.toFixed(1)}deg`);
  }
});

document.addEventListener("pointerout", (event) => {
  const button = event.target instanceof Element ? event.target.closest(".btn") : null;
  if (!button || button.contains(event.relatedTarget)) return;
  button.style.setProperty("--button-shift-x", "0px");
  button.style.setProperty("--button-shift-y", "0px");
});

document.addEventListener("pointerout", (event) => {
  const bundle = event.target instanceof Element ? event.target.closest(".bundle-card") : null;
  if (!bundle || bundle.contains(event.relatedTarget)) return;
  bundle.style.setProperty("--edge-proximity", "0");
});

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[data-spa-href]") : null;
  if (!link) return;
  const spaHref = link.getAttribute("data-spa-href");
  if (spaHref && spaHref.startsWith("#")) {
    event.preventDefault();
    if (window.location.hash === spaHref) {
      render();
    } else {
      window.location.hash = spaHref;
    }
  }
});

window.addEventListener("hashchange", () => {
  const nextHash = getHash();
  if (nextHash !== "builder") state.builderStep = 1;
  if (nextHash !== "quote" && state.submittedQuote) {
    state.submittedQuote = null;
    state.quoteStep = 1;
  }
  render();
});

initCartDrawer();
render();
hydrateCartFromSupabase();
queueFloatingStoryUpdate();
runOpeningSequence();


// ==========================================================================
// CMS EXECUTIVE VIEWS & MODALS
// ==========================================================================

function renderCmsPage() {
  if (!isCmsAuthenticated()) {
    return renderCmsLogin();
  }
  return renderCmsDashboard();
}

function renderCmsLogin() {
  const settings = loadCmsSettings();
  const primaryAdmin = (settings.adminEmails && settings.adminEmails[0]) || "kcbianzon@gmail.com";
  return `<main class="cms-login-page">
    <a class="cms-back-link" href="#home">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      Back to website
    </a>
    <section class="cms-login-card">
      <div class="cms-login-brand-mark">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>
      </div>
      <p class="cms-eyebrow">BEANTOWN AUDIO RENTALS · PRIVATE AREA</p>
      <h1>Website dashboard</h1>
      <p class="cms-login-lede">Sign in to manage equipment catalog, turnkey bundles, promo codes, pricing, and business settings.</p>

      ${state.cmsLoginError ? `<p class="cms-error" style="margin-bottom:14px" role="alert"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>${escapeHtml(state.cmsLoginError)}</p>` : ""}

      <form id="cmsLoginForm" class="cms-login-form">
        <label class="cms-label">Admin Email
          <input type="email" id="cmsLoginEmail" class="cms-input" value="${escapeHtml(primaryAdmin)}" required autocomplete="username">
        </label>
        <label class="cms-label">Password
          <div class="cms-password-field">
            <input type="password" id="cmsLoginPassword" class="cms-input" placeholder="Enter admin password" value="beantown2026" required autocomplete="current-password">
            <button type="button" class="cms-password-toggle" id="cmsPasswordToggleBtn">SHOW</button>
          </div>
        </label>
        <button type="submit" class="cms-primary-btn" style="width:100%;padding:14px;margin-top:6px">SIGN IN TO CMS</button>
      </form>

      <button type="button" class="cms-secondary-btn" id="cmsQuickLoginBtn" style="width:100%;margin-top:10px">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        Quick Sign-In as Owner (${escapeHtml(primaryAdmin)})
      </button>

      <div class="cms-login-security">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#63d5ba" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
        <span>Only approved, verified admins can edit the website.</span>
      </div>
    </section>
  </main>`;
}

function renderCmsDashboard() {
  const user = getCmsAuth() || { email: "kcbianzon@gmail.com" };
  const currentTab = state.cmsTab || "overview";
  const quotes = loadCmsQuotes();
  const coupons = loadCmsCoupons();
  const newQuotesCount = quotes.filter((q) => q.status === "New").length;

  const tabLabels = {
    overview: "Overview",
    catalog: "Equipment Catalog",
    bundles: "Event Bundles",
    coupons: "Coupons & Discounts",
    quotes: "Quote Requests",
    analytics: "Analytics & Stats",
    settings: "Store Settings",
    maintenance: "Maintenance",
  };

  let tabContent = "";
  if (currentTab === "overview") tabContent = renderCmsOverview();
  else if (currentTab === "catalog") tabContent = renderCmsCatalog();
  else if (currentTab === "bundles") tabContent = renderCmsBundles();
  else if (currentTab === "coupons") tabContent = renderCmsCoupons();
  else if (currentTab === "quotes") tabContent = renderCmsQuotes();
  else if (currentTab === "analytics") tabContent = renderCmsAnalytics();
  else if (currentTab === "settings") tabContent = renderCmsSettings();
  else if (currentTab === "maintenance") tabContent = renderCmsMaintenance();

  return `<main class="cms-shell">
    <!-- Sidebar -->
    <aside class="cms-sidebar">
      <a href="#admin" class="cms-sidebar-brand" data-cms-tab="overview">
        <div class="cms-brand-avatar-box">
          <img src="assets/beantown/beantown-logo.webp" alt="Beantown AV">
        </div>
        <div>
          <strong>BEANTOWN AV</strong>
          <small>WEBSITE CMS</small>
        </div>
      </a>

      <p class="cms-nav-label">WORKSPACE</p>
      <nav class="cms-sidebar-nav">
        <button type="button" class="${currentTab === "overview" ? "active" : ""}" data-cms-tab="overview">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>
          Overview
        </button>
        <button type="button" class="${currentTab === "catalog" ? "active" : ""}" data-cms-tab="catalog">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          Equipment Catalog
          <span class="cms-nav-badge">${products.length}</span>
        </button>
        <button type="button" class="${currentTab === "bundles" ? "active" : ""}" data-cms-tab="bundles">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>
          Event Bundles
          <span class="cms-nav-badge">${bundles.length}</span>
        </button>
        <button type="button" class="${currentTab === "coupons" ? "active" : ""}" data-cms-tab="coupons">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          Coupons &amp; Discounts
          <span class="cms-nav-badge">${coupons.length}</span>
        </button>
        <button type="button" class="${currentTab === "quotes" ? "active" : ""}" data-cms-tab="quotes">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          Quote Requests
          ${newQuotesCount > 0 ? `<span class="cms-nav-badge" style="background:#22c55e;color:#052e16">${newQuotesCount} NEW</span>` : `<span class="cms-nav-badge">${quotes.length}</span>`}
        </button>
        <button type="button" class="${currentTab === "analytics" ? "active" : ""}" data-cms-tab="analytics">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          Analytics &amp; Stats
        </button>
        <button type="button" class="${currentTab === "settings" ? "active" : ""}" data-cms-tab="settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          Store Settings
        </button>
        <button type="button" class="${currentTab === "maintenance" ? "active" : ""}" data-cms-tab="maintenance">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          Maintenance
        </button>
      </nav>

      <div class="cms-sidebar-spacer"></div>

      <div class="cms-sidebar-admin">
        <span class="cms-admin-avatar">${(user.email || "K")[0].toUpperCase()}</span>
        <div>
          <strong>Site Admin</strong>
          <small title="${escapeHtml(user.email)}">${escapeHtml(user.email)}</small>
        </div>
        <button type="button" class="cms-signout-btn" id="cmsSignOutBtn" title="Sign out of CMS">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <section class="cms-main">
      <header class="cms-topbar">
        <div>
          <span class="cms-breadcrumb">BEANTOWN CMS</span>
          <span class="cms-breadcrumb-divider">/</span>
          <span class="cms-breadcrumb-active">${tabLabels[currentTab] || "Overview"}</span>
        </div>
        <div class="cms-topbar-right">
          <span class="cms-status-pill connected">
            <span></span>
            CONNECTED
          </span>
          <a href="#home">View website ↗</a>
        </div>
      </header>

      <div class="cms-content-area">
        ${tabContent}
      </div>
    </section>

    <!-- Modals -->
    ${state.cmsEditingProduct ? renderCmsProductModal() : ""}
    ${state.cmsEditingBundle ? renderCmsBundleModal() : ""}
    ${state.cmsEditingCoupon ? renderCmsCouponModal() : ""}
    ${state.cmsViewingQuote ? renderCmsQuoteDetailModal() : ""}
  </main>`;
}

function renderCmsOverview() {
  const quotes = loadCmsQuotes();
  const coupons = loadCmsCoupons();
  const totalPipeline = quotes.reduce((sum, q) => sum + (Number(q.grandTotal) || 0), 0);
  const activeCouponsCount = coupons.filter((c) => c.active !== false).length;
  const recentQuotes = quotes.slice(0, 5);

  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">EXECUTIVE DASHBOARD · BOSTON &amp; NEW ENGLAND</p>
        <h1>Website overview &amp; store controls</h1>
        <p>Manage the public site, gear catalog, packages, promo codes, and customer inquiries with zero code required.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" class="cms-primary-btn" data-cms-open-add-product>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          + Add Equipment
        </button>
        <button type="button" class="cms-secondary-btn" data-cms-open-add-coupon>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          + Create Coupon
        </button>
      </div>
    </div>

    <!-- Stat Cards -->
    <div class="cms-stat-grid">
      <article class="cms-stat-card">
        <span class="cms-stat-icon blue">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        </span>
        <small>CATALOG PRODUCTS</small>
        <strong>${products.length}</strong>
        <span>Across 13 equipment categories</span>
      </article>

      <article class="cms-stat-card">
        <span class="cms-stat-icon purple">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>
        </span>
        <small>TURNKEY BUNDLES</small>
        <strong>${bundles.length}</strong>
        <span>Pre-configured event packages</span>
      </article>

      <article class="cms-stat-card">
        <span class="cms-stat-icon green">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/></svg>
        </span>
        <small>ACTIVE COUPONS</small>
        <strong>${activeCouponsCount}</strong>
        <span>${coupons.length} total promo codes created</span>
      </article>

      <article class="cms-stat-card">
        <span class="cms-stat-icon orange">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </span>
        <small>INQUIRY PIPELINE</small>
        <strong>$${totalPipeline.toLocaleString()}</strong>
        <span>${quotes.length} total event quotes requested</span>
      </article>
    </div>

    <!-- Overview Grid -->
    <div style="display:grid;grid-template-columns:minmax(0, 1.4fr) minmax(320px, 0.9fr);gap:18px">
      <!-- Recent Quotes -->
      <section class="cms-panel">
        <div class="cms-panel-head">
          <div>
            <p class="cms-eyebrow">CUSTOMER INQUIRIES</p>
            <h2>Recent quote requests</h2>
          </div>
          <button type="button" class="cms-secondary-btn" data-cms-tab="quotes">View all (${quotes.length}) ↗</button>
        </div>

        ${recentQuotes.length ? `
          <div class="cms-table-scroll">
            <table class="cms-table">
              <thead>
                <tr>
                  <th>Ref ID</th>
                  <th>Client</th>
                  <th>Occasion</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${recentQuotes.map((q) => `
                  <tr>
                    <td><strong>${escapeHtml(q.id)}</strong><br><small style="color:#788ba8">${new Date(q.createdAt).toLocaleDateString()}</small></td>
                    <td><strong>${escapeHtml(q.contactName)}</strong><br><small style="color:#788ba8">${escapeHtml(q.organization || q.contactEmail)}</small></td>
                    <td>${escapeHtml(q.eventType)}</td>
                    <td><strong>${q.quoteRequired ? "Quote required" : `$${Number(q.grandTotal).toLocaleString()}`}</strong></td>
                    <td><span class="cms-badge ${q.status === "New" ? "gold" : q.status === "Confirmed" ? "green" : "blue"}">${escapeHtml(q.status || "New")}</span></td>
                    <td><button type="button" class="cms-icon-btn" data-cms-view-quote="${escapeHtml(q.id)}" title="View quote details"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : `
          <p style="color:#8fa2bf;padding:20px 0;text-align:center">No quote inquiries received yet.</p>
        `}
      </section>

      <!-- System Status -->
      <section class="cms-panel">
        <div class="cms-panel-head">
          <div>
            <p class="cms-eyebrow">SYSTEM INTEGRITY</p>
            <h2>Site health &amp; connections</h2>
          </div>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#6e9bcc" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
        </div>

        <div style="display:grid;gap:12px;margin-top:10px">
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid rgba(137,162,201,.1);font-size:12.5px">
            <span style="color:#9cb1d0">Persistent Catalog Database</span>
            <strong style="color:#41d3a2">✓ Synced (${products.length} items)</strong>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid rgba(137,162,201,.1);font-size:12.5px">
            <span style="color:#9cb1d0">Quote Email Service</span>
            <strong style="color:${WEB3FORMS_ACCESS_KEY ? "#41d3a2" : "#e3af54"}">${WEB3FORMS_ACCESS_KEY ? "✓ Web3Forms configured" : "⚠ Access key required"}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid rgba(137,162,201,.1);font-size:12.5px">
            <span style="color:#9cb1d0">Local Asset Library</span>
            <strong style="color:#41d3a2">✓ Ready (${BEANTOWN_ASSETS.length} photos)</strong>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid rgba(137,162,201,.1);font-size:12.5px">
            <span style="color:#9cb1d0">Coupon Math Engine</span>
            <strong style="color:#41d3a2">✓ Loophole-free active</strong>
          </div>
        </div>

        <button type="button" class="cms-secondary-btn" style="width:100%;margin-top:20px" data-cms-tab="maintenance">
          Open site maintenance &amp; backups →
        </button>
      </section>
    </div>
  </div>`;
}

function renderCmsCatalog() {
  const search = (state.cmsSearch || "").trim().toLowerCase();
  const cat = state.cmsCategoryFilter || "All";
  const sortBy = state.cmsSortBy || "name";

  const allCategories = [
    "All",
    "Audio & Speakers",
    "Subwoofers",
    "Microphones",
    "Audio Mixers",
    "DJ Equipment",
    "Video & Displays",
    "LED Video Walls",
    "Outdoor Movies",
    "Photo Booths",
    "Event Lighting",
    "Special Effects",
    "Silent Disco",
    "Live Streaming",
  ];

  let list = products.filter((p) => {
    if (cat !== "All" && p.category !== cat) return false;
    if (search) {
      const hay = `${p.name} ${p.desc} ${p.category} ${p.tag || ""}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  if (sortBy === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "price-low") {
    list.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortBy === "price-high") {
    list.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">EQUIPMENT INVENTORY</p>
        <h1>Equipment catalog (${list.length})</h1>
        <p>Edit rental rates, titles, categories, descriptions, and equipment photos. Changes are published immediately.</p>
      </div>
      <button type="button" class="cms-primary-btn" data-cms-open-add-product>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        + Add New Equipment
      </button>
    </div>

    <!-- Toolbar -->
    <div class="cms-toolbar">
      <div class="cms-search-input-wrap">
        <svg class="cms-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" id="cmsCatalogSearchInput" class="cms-input" placeholder="Search gear by name, specs or tag..." value="${escapeHtml(state.cmsSearch || "")}">
      </div>

      <select id="cmsCatalogCatSelect" class="cms-select">
        ${allCategories.map((c) => `<option value="${escapeHtml(c)}" ${cat === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
      </select>

      <select id="cmsCatalogSortSelect" class="cms-select">
        <option value="name" ${sortBy === "name" ? "selected" : ""}>Sort: Name (A-Z)</option>
        <option value="price-low" ${sortBy === "price-low" ? "selected" : ""}>Sort: Price (Low → High)</option>
        <option value="price-high" ${sortBy === "price-high" ? "selected" : ""}>Sort: Price (High → Low)</option>
      </select>
    </div>

    <!-- Products Table -->
    <section class="cms-panel" style="padding:0">
      <div class="cms-table-scroll">
        <table class="cms-table">
          <thead>
            <tr>
              <th style="width:60px">Image</th>
              <th>Rental Item</th>
              <th>Category</th>
              <th>Published Rate</th>
              <th>Badge</th>
              <th>Description</th>
              <th style="text-align:right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((p) => `
              <tr>
                <td>
                  <img class="cms-thumb" src="${productImage(p)}" alt="${escapeHtml(p.name)}" loading="lazy">
                </td>
                <td>
                  <strong>${escapeHtml(p.name)}</strong>
                  <br><small style="color:#7184a5;font-family:monospace">${escapeHtml(p.id)}</small>
                </td>
                <td><span class="cms-badge blue">${escapeHtml(p.category)}</span></td>
                <td>
                  <strong>${productPriceText(p)}</strong>
                </td>
                <td>
                  ${p.tag ? `<span class="cms-badge ${p.tone || "lime"}">${escapeHtml(p.tag)}</span>` : '<span style="color:#5f7191">—</span>'}
                </td>
                <td style="max-width:280px;color:#9cb1d0;font-size:12px;line-height:1.4">
                  ${escapeHtml(p.desc.length > 90 ? p.desc.slice(0, 90) + "…" : p.desc)}
                </td>
                <td style="text-align:right">
                  <div class="cms-row-actions" style="justify-content:flex-end">
                    <button type="button" class="cms-icon-btn" data-cms-edit-product="${escapeHtml(p.id)}" title="Edit product">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                    </button>
                    <button type="button" class="cms-icon-btn delete" data-cms-delete-product="${escapeHtml(p.id)}" title="Delete product">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  </div>`;
}

function renderCmsBundles() {
  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">TURNKEY PACKAGES</p>
        <h1>Event bundles (${bundles.length})</h1>
        <p>Curated turnkey packages with pre-bundled equipment. Clients can book them directly or customize them.</p>
      </div>
      <button type="button" class="cms-primary-btn" data-cms-open-add-bundle>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        + Add New Bundle
      </button>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(340px, 1fr));gap:18px">
      ${bundles.map((b) => `
        <article class="cms-panel" style="display:flex;flex-direction:column;gap:12px;padding:18px">
          <div style="display:flex;gap:14px;align-items:flex-start">
            <img src="${bundleImage(b)}" alt="${escapeHtml(b.title)}" style="width:72px;height:54px;object-fit:cover;border-radius:8px;background:#050914">
            <div style="flex:1;min-width:0">
              <span class="cms-badge purple">${escapeHtml(b.label || "BUNDLE")}</span>
              <h3 style="margin:4px 0 0;font-size:15px;color:#ffffff">${escapeHtml(b.title)}</h3>
              <strong style="color:#72baff;font-size:16px">$${Number(b.price).toLocaleString()}</strong>
            </div>
          </div>

          <p style="color:#9cb1d0;font-size:12px;margin:0;line-height:1.5">${escapeHtml(b.desc)}</p>

          <div style="border-top:1px solid rgba(137,162,201,.1);padding-top:10px;margin-top:auto">
            <small style="color:#7184a5;font-weight:750;letter-spacing:0.06em;text-transform:uppercase">INCLUDED GEAR:</small>
            <ul style="margin:6px 0 0 16px;padding:0;color:#c0d2eb;font-size:11.5px;line-height:1.6">
              ${(b.items || []).slice(0, 4).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              ${(b.items || []).length > 4 ? `<li style="color:#7184a5">+${b.items.length - 4} more items</li>` : ""}
            </ul>
          </div>

          <div style="display:flex;gap:8px;margin-top:12px;border-top:1px solid rgba(137,162,201,.1);padding-top:12px">
            <button type="button" class="cms-secondary-btn" style="flex:1" data-cms-edit-bundle="${escapeHtml(b.id)}">Edit Bundle</button>
            <button type="button" class="cms-icon-btn delete" data-cms-delete-bundle="${escapeHtml(b.id)}" title="Delete bundle">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </article>
      `).join("")}
    </div>
  </div>`;
}

function renderCmsCoupons() {
  const coupons = loadCmsCoupons();

  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">MARKETING &amp; DISCOUNTS</p>
        <h1>Coupons &amp; promo codes (${coupons.length})</h1>
        <p>Create discount codes to give clients or run seasonal promotions. Codes apply instantly on the quote builder with zero loopholes.</p>
      </div>
      <button type="button" class="cms-primary-btn" data-cms-open-add-coupon>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        + Create New Coupon
      </button>
    </div>

    <section class="cms-panel" style="padding:0">
      <div class="cms-table-scroll">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount Type &amp; Value</th>
              <th>Minimum Order</th>
              <th>Expires</th>
              <th>Description / Campaign</th>
              <th>Usage</th>
              <th>Status</th>
              <th style="text-align:right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${coupons.map((c) => `
              <tr>
                <td>
                  <strong style="font-family:'Space Grotesk',Inter,monospace;font-size:13px;letter-spacing:0.06em;color:#ffffff;background:rgba(56,148,255,0.15);padding:4px 8px;border-radius:6px;border:1px solid rgba(56,148,255,0.3)">
                    ${escapeHtml(c.code)}
                  </strong>
                </td>
                <td>
                  <strong style="color:#22c55e;font-size:14px">
                    ${c.type === "percent" ? `${c.value}% OFF` : `$${c.value} OFF`}
                  </strong>
                  <br><small style="color:#788ba8">${c.type === "percent" ? "Percentage discount" : "Fixed dollar reduction"}</small>
                </td>
                <td>${c.minOrder ? `$${Number(c.minOrder).toLocaleString()} min` : '<span style="color:#788ba8">No min</span>'}</td>
                <td>${c.expiryDate ? escapeHtml(c.expiryDate) : '<span style="color:#788ba8">Never</span>'}</td>
                <td style="color:#c5d8f2;max-width:220px">${escapeHtml(c.description || "Promo code")}</td>
                <td><strong>${c.usageCount || 0}</strong> <small style="color:#788ba8">times used</small></td>
                <td>
                  <button type="button" class="cms-badge ${c.active !== false ? "green" : "red"}" data-cms-toggle-coupon="${escapeHtml(c.id)}" style="cursor:pointer;border:none">
                    ${c.active !== false ? "✓ ACTIVE" : "PAUSED"}
                  </button>
                </td>
                <td style="text-align:right">
                  <div class="cms-row-actions" style="justify-content:flex-end">
                    <button type="button" class="cms-icon-btn" data-cms-copy-coupon="${escapeHtml(c.code)}" title="Copy code to clipboard">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    </button>
                    <button type="button" class="cms-icon-btn" data-cms-edit-coupon="${escapeHtml(c.id)}" title="Edit coupon">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                    </button>
                    <button type="button" class="cms-icon-btn delete" data-cms-delete-coupon="${escapeHtml(c.id)}" title="Delete coupon">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  </div>`;
}

function renderCmsQuotes() {
  const quotes = loadCmsQuotes();

  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">CUSTOMER INBOX</p>
        <h1>Quote requests (${quotes.length})</h1>
        <p>Review customer AV configurations submitted through the public quote planner. Status changes persist automatically.</p>
      </div>
      <div style="display:flex;gap:10px">
        <button type="button" class="cms-secondary-btn" id="cmsExportQuotesCsvBtn">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
      </div>
    </div>

    ${quotes.length ? `
      <section class="cms-panel" style="padding:0">
        <div class="cms-table-scroll">
          <table class="cms-table">
            <thead>
              <tr>
                <th>Ref ID &amp; Date</th>
                <th>Client Name &amp; Contact</th>
                <th>Occasion &amp; Venue</th>
                <th>Duration &amp; Crew</th>
                <th>Gear Units</th>
                <th>Grand Total</th>
                <th>Status</th>
                <th style="text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${quotes.map((q) => `
                <tr>
                  <td>
                    <strong>${escapeHtml(q.id)}</strong>
                    <br><small style="color:#788ba8">${new Date(q.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</small>
                  </td>
                  <td>
                    <strong>${escapeHtml(q.contactName)}</strong>
                    ${q.organization ? `<br><small style="color:#72baff">${escapeHtml(q.organization)}</small>` : ""}
                    <br><small style="color:#788ba8">${escapeHtml(q.contactEmail)} · ${escapeHtml(q.contactPhone)}</small>
                  </td>
                  <td>
                    <strong>${escapeHtml(q.eventType)}</strong>
                    <br><small style="color:#788ba8">${escapeHtml(q.date)} · ${escapeHtml(q.venue)}</small>
                  </td>
                  <td>
                    <small style="color:#c5d8f2">${escapeHtml(q.duration)}</small>
                    <br><small style="color:#788ba8">${escapeHtml(q.serviceTier)}</small>
                  </td>
                  <td>
                    <strong>${(q.items || []).reduce((sum, item) => sum + (Number(item.qty) || 1), 0)} units</strong>
                    <br><small style="color:#788ba8">${(q.items || []).length} items</small>
                  </td>
                  <td>
                    <strong style="font-size:15px;color:#ffffff">${q.quoteRequired ? "Quote required" : `$${Number(q.grandTotal).toLocaleString()}`}</strong>
                    ${q.discountAmount > 0 ? `<br><small style="color:#22c55e">Saved $${q.discountAmount} (${escapeHtml(q.couponCode)})</small>` : ""}
                  </td>
                  <td>
                    <select class="cms-select" data-cms-quote-status="${escapeHtml(q.id)}" style="padding:4px 8px;font-size:11px">
                      <option value="New" ${q.status === "New" ? "selected" : ""}>🟡 New</option>
                      <option value="Reviewed" ${q.status === "Reviewed" ? "selected" : ""}>🔵 Reviewed</option>
                      <option value="Confirmed" ${q.status === "Confirmed" ? "selected" : ""}>🟢 Confirmed</option>
                      <option value="Archived" ${q.status === "Archived" ? "selected" : ""}>⚪ Archived</option>
                    </select>
                  </td>
                  <td style="text-align:right">
                    <div class="cms-row-actions" style="justify-content:flex-end">
                      <button type="button" class="cms-icon-btn" data-cms-view-quote="${escapeHtml(q.id)}" title="View complete quote details">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                      <button type="button" class="cms-icon-btn delete" data-cms-delete-quote="${escapeHtml(q.id)}" title="Delete quote">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    ` : `
      <section class="cms-panel" style="text-align:center;padding:48px 20px">
        <p style="color:#8fa2bf;font-size:14px;margin:0">No quote requests recorded yet. Submissions from #quote will appear here automatically.</p>
      </section>
    `}
  </div>`;
}

function renderCmsAnalytics() {
  const quotes = loadCmsQuotes();
  const publicRateProducts = products.filter((p) => p.priceType !== "quote");
  const totalPublicRates = publicRateProducts.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
  const avgPublicRate = Math.round(totalPublicRates / (publicRateProducts.length || 1));
  const totalPipeline = quotes.reduce((sum, q) => sum + (Number(q.grandTotal) || 0), 0);
  const avgQuote = quotes.length ? Math.round(totalPipeline / quotes.length) : 0;

  // Category counts
  const catCounts = {};
  products.forEach((p) => {
    catCounts[p.category] = (catCounts[p.category] || 0) + 1;
  });
  const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);

  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">STORE INTELLIGENCE</p>
        <h1>Analytics &amp; statistics</h1>
        <p>Live inventory breakdown, customer quote pipeline metrics, and category distribution.</p>
      </div>
    </div>

    <!-- Stat Cards -->
    <div class="cms-stat-grid">
      <article class="cms-stat-card">
        <small>SUM OF PUBLISHED RATES</small>
        <strong>$${totalPublicRates.toLocaleString()}</strong>
        <span>Across ${publicRateProducts.length} listings with a public price</span>
      </article>

      <article class="cms-stat-card">
        <small>AVERAGE PUBLISHED RATE</small>
        <strong>$${avgPublicRate}</strong>
        <span>Across public package and starting prices</span>
      </article>

      <article class="cms-stat-card">
        <small>TOTAL PIPELINE INQUIRIES</small>
        <strong>$${totalPipeline.toLocaleString()}</strong>
        <span>Sum of ${quotes.length} submitted quotes</span>
      </article>

      <article class="cms-stat-card">
        <small>AVERAGE QUOTE VALUE</small>
        <strong>$${avgQuote.toLocaleString()}</strong>
        <span>Average customer event order size</span>
      </article>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">
      <!-- Category Share -->
      <section class="cms-panel">
        <div class="cms-panel-head">
          <div>
            <p class="cms-eyebrow">INVENTORY BREAKDOWN</p>
            <h2>Gear by category</h2>
          </div>
        </div>

        ${sortedCats.map(([category, count]) => {
          const pct = Math.round((count / products.length) * 100);
          return `
            <div class="cms-chart-row">
              <div class="cms-chart-meta">
                <span>${escapeHtml(category)}</span>
                <strong>${count} items (${pct}%)</strong>
              </div>
              <div class="cms-chart-track">
                <div class="cms-chart-fill" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join("")}
      </section>

      <!-- Price Tier Distribution -->
      <section class="cms-panel">
        <div class="cms-panel-head">
          <div>
            <p class="cms-eyebrow">PRICING STRUCTURE</p>
            <h2>Equipment price tiers</h2>
          </div>
        </div>

        ${(() => {
          const t1 = publicRateProducts.filter((p) => p.price < 100).length;
          const t2 = publicRateProducts.filter((p) => p.price >= 100 && p.price < 350).length;
          const t3 = publicRateProducts.filter((p) => p.price >= 350 && p.price < 800).length;
          const t4 = publicRateProducts.filter((p) => p.price >= 800).length;
          const total = publicRateProducts.length || 1;

          const tiers = [
            { label: "Under $100", count: t1, color: "green" },
            { label: "$100 - $349", count: t2, color: "blue" },
            { label: "$350 - $799", count: t3, color: "purple" },
            { label: "$800+", count: t4, color: "orange" },
          ];

          return tiers.map((t) => {
            const pct = Math.round((t.count / total) * 100);
            return `
              <div class="cms-chart-row">
                <div class="cms-chart-meta">
                  <span>${escapeHtml(t.label)}</span>
                  <strong>${t.count} items (${pct}%)</strong>
                </div>
                <div class="cms-chart-track">
                  <div class="cms-chart-fill ${t.color}" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          }).join("");
        })()}

        <div style="margin-top:24px;padding:14px;background:rgba(255,255,255,0.02);border-radius:10px;border:1px solid rgba(137,162,201,0.1)">
          <small style="color:#788ba8;font-weight:750;letter-spacing:0.08em;text-transform:uppercase">PIPELINE STATUS OVERVIEW:</small>
          <div style="display:flex;gap:16px;margin-top:8px;font-size:12.5px;color:#c5d8f2">
            <span>🟡 <strong>${quotes.filter(q => q.status === "New").length}</strong> New</span>
            <span>🔵 <strong>${quotes.filter(q => q.status === "Reviewed").length}</strong> Reviewed</span>
            <span>🟢 <strong>${quotes.filter(q => q.status === "Confirmed").length}</strong> Confirmed</span>
            <span>⚪ <strong>${quotes.filter(q => q.status === "Archived").length}</strong> Archived</span>
          </div>
        </div>
      </section>
    </div>
  </div>`;
}

function renderCmsSettings() {
  const s = loadCmsSettings();

  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">STORE CONFIGURATION</p>
        <h1>Business info &amp; notifications</h1>
        <p>Update company contact information, operating hours, and the CMS owner email.</p>
      </div>
    </div>

    <form id="cmsSettingsForm" class="cms-panel" style="max-width:820px">
      <div class="cms-panel-head">
        <div>
          <p class="cms-eyebrow">COMPANY DETAILS</p>
          <h2>Contact &amp; dispatch settings</h2>
        </div>
      </div>

      <div class="cms-form-grid">
        <label class="cms-label">Company Name
          <input type="text" id="cmsSettingsCompany" class="cms-input" value="${escapeHtml(s.companyName || "Beantown Audio Rentals")}" required>
        </label>

        <label class="cms-label">Primary Business Phone
          <input type="text" id="cmsSettingsPhone" class="cms-input" value="${escapeHtml(s.phone || "978-601-5473")}" required>
        </label>

        <label class="cms-label">Public Contact Email
          <input type="email" id="cmsSettingsPublicEmail" class="cms-input" value="${escapeHtml(s.email || "info@beantownaudiorentals.com")}" required>
        </label>

        <label class="cms-label">CMS Owner / Admin Email
          <input type="email" id="cmsSettingsNotificationEmail" class="cms-input" value="${escapeHtml(s.notificationEmail || "kcbianzon@gmail.com")}" required>
          <small style="color:#788ba8;font-size:10px;text-transform:none">This controls CMS access. Quote notifications go to the inbox linked to the Web3Forms access key.</small>
        </label>

        <label class="cms-label">Warehouse &amp; Service Hub
          <input type="text" id="cmsSettingsLocation" class="cms-input" value="${escapeHtml(s.location || "Boston, MA & New England")}">
        </label>

        <label class="cms-label">Operating Hours
          <input type="text" id="cmsSettingsHours" class="cms-input" value="${escapeHtml(s.hours || "Mon–Sun: 8:00 AM – 8:00 PM")}">
        </label>

        <label class="cms-label cms-field-full">Service Coverage Area Note
          <textarea id="cmsSettingsNotes" class="cms-textarea" rows="2">${escapeHtml(s.notes || "White-glove delivery & setup across MA, NH, RI, ME & CT")}</textarea>
        </label>

        <label class="cms-label cms-field-full">Authorized CMS Admin Inboxes (Comma Separated)
          <input type="text" id="cmsSettingsAdminEmails" class="cms-input" value="${escapeHtml((s.adminEmails || ["kcbianzon@gmail.com"]).join(", "))}">
        </label>
      </div>

      <div style="margin-top:22px;display:flex;justify-content:flex-end">
        <button type="submit" class="cms-primary-btn">Save Settings &amp; Publish</button>
      </div>
    </form>
  </div>`;
}

function renderCmsMaintenance() {
  const quotes = loadCmsQuotes();
  const coupons = loadCmsCoupons();
  const settings = loadCmsSettings();

  return `<div>
    <div class="cms-page-intro">
      <div>
        <p class="cms-eyebrow">HEALTH &amp; DATA CONTROLS</p>
        <h1>Site maintenance &amp; backups</h1>
        <p>Export full website backups, restore data, and verify system connectivity.</p>
      </div>
    </div>

    <!-- Health Grid -->
    <div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:14px;margin-bottom:24px">
      <article class="cms-panel">
        <span class="cms-stat-icon green"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></span>
        <h2 style="font-size:15px;color:#ffffff;margin:8px 0 4px">Equipment &amp; Bundles Database</h2>
        <p style="color:#8fa2bf;font-size:12px;margin:0 0 12px;line-height:1.5">${products.length} catalog items and ${bundles.length} turnkey packages loaded and persisted.</p>
        <span style="color:#41d3a2;font-size:11.5px;font-weight:750">✓ Synchronized</span>
      </article>

      <article class="cms-panel">
        <span class="cms-stat-icon blue"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span>
        <h2 style="font-size:15px;color:#ffffff;margin:8px 0 4px">Admin Security &amp; Access</h2>
        <p style="color:#8fa2bf;font-size:12px;margin:0 0 12px;line-height:1.5">Owner account restricted to ${escapeHtml(settings.notificationEmail || "kcbianzon@gmail.com")}.</p>
        <span style="color:#41d3a2;font-size:11.5px;font-weight:750">✓ Protected</span>
      </article>

      <article class="cms-panel">
        <span class="cms-stat-icon purple"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></span>
        <h2 style="font-size:15px;color:#ffffff;margin:8px 0 4px">Image Engine &amp; Asset Library</h2>
        <p style="color:#8fa2bf;font-size:12px;margin:0 0 12px;line-height:1.5">Client-side canvas compressor &amp; ${BEANTOWN_ASSETS.length} local event photos ready.</p>
        <span style="color:#41d3a2;font-size:11.5px;font-weight:750">✓ Operational</span>
      </article>

      <article class="cms-panel">
        <span class="cms-stat-icon orange"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></span>
        <h2 style="font-size:15px;color:#ffffff;margin:8px 0 4px">Web3Forms Quote Delivery</h2>
        <p style="color:#8fa2bf;font-size:12px;margin:0 0 12px;line-height:1.5">Quote requests go to the inbox linked to the Web3Forms access key.</p>
        <span style="color:${WEB3FORMS_ACCESS_KEY ? "#41d3a2" : "#e3af54"};font-size:11.5px;font-weight:750">${WEB3FORMS_ACCESS_KEY ? "✓ Key configured" : "⚠ Access key required"}</span>
      </article>
    </div>

    <!-- Backup & Restore Actions -->
    <section class="cms-panel">
      <div class="cms-panel-head">
        <div>
          <p class="cms-eyebrow">DISASTER RECOVERY &amp; SYNC</p>
          <h2>Export &amp; import complete website data</h2>
        </div>
      </div>
      <p style="color:#8fa2bf;font-size:13px;line-height:1.6;margin:0 0 20px">
        Download a complete JSON snapshot containing all equipment products, bundles, active coupons, customer quote requests, and store settings. You can transfer this backup to another machine or restore it anytime.
      </p>

      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button type="button" class="cms-primary-btn" id="cmsExportBackupBtn">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export Backup (JSON)
        </button>

        <label class="cms-secondary-btn" style="cursor:pointer">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Import / Restore Backup (JSON)
          <input type="file" id="cmsImportBackupFile" accept=".json,application/json" style="display:none">
        </label>

        <button type="button" class="cms-danger-btn" id="cmsFactoryResetBtn">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
          Reset to Factory Defaults
        </button>
      </div>
    </section>
  </div>`;
}

// --------------------------------------------------------------------------
// MODAL RENDERERS
// --------------------------------------------------------------------------

function renderCmsProductModal() {
  const p = state.cmsEditingProduct;
  const isNew = !p || !p.id;
  const allCategories = [
    "Audio & Speakers",
    "Subwoofers",
    "Microphones",
    "Audio Mixers",
    "DJ Equipment",
    "Video & Displays",
    "LED Video Walls",
    "Outdoor Movies",
    "Photo Booths",
    "Event Lighting",
    "Special Effects",
    "Silent Disco",
    "Live Streaming",
  ];

  const currentImg = p.image || (isNew ? "assets/beantown/speaker-rental.jpg" : productImage(p));

  return `<div class="cms-modal-backdrop" id="cmsProductModalBackdrop">
    <div class="cms-modal">
      <div class="cms-modal-head">
        <h2>${isNew ? "Add New Equipment Rental" : `Edit Equipment: ${escapeHtml(p.name)}`}</h2>
        <button type="button" class="cms-icon-btn" id="cmsCloseProductModal">✕</button>
      </div>

      <form id="cmsProductForm">
        <div class="cms-form-grid">
          <label class="cms-label cms-field-full">Product Name *
            <input type="text" id="cmsProdName" class="cms-input" value="${escapeHtml(p.name || "")}" required placeholder="e.g. QSC K12.2 Powered 12″ Loudspeaker">
          </label>

          <label class="cms-label">Category *
            <select id="cmsProdCat" class="cms-select" style="width:100%" required>
              ${allCategories.map((c) => `<option value="${escapeHtml(c)}" ${(p.category || "Audio & Speakers") === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
            </select>
          </label>

          <label class="cms-label">Published Rate ($)
            <input type="number" id="cmsProdPrice" class="cms-input" min="1" step="1" value="${p.price || ""}" ${p.priceType === "quote" ? "disabled" : "required"}>
          </label>

          <label class="cms-label">Rate Type
            <select id="cmsProdPriceType" class="cms-select" style="width:100%">
              <option value="fixed" ${p.priceType === "fixed" ? "selected" : ""}>Published package rate</option>
              <option value="starting" ${p.priceType === "starting" ? "selected" : ""}>Starting rate (From $X)</option>
              <option value="quote" ${p.priceType === "quote" ? "selected" : ""}>Quote required (no public price)</option>
            </select>
          </label>

          <label class="cms-label">Badge Tag (Optional)
            <input type="text" id="cmsProdTag" class="cms-input" value="${escapeHtml(p.tag || "")}" placeholder="e.g. Popular, Concert Grade, Heavy Bass">
          </label>

          <label class="cms-label cms-field-full">Product Description *
            <textarea id="cmsProdDesc" class="cms-textarea" rows="3" required placeholder="Detailed specifications, included cables, and recommended venue audience size...">${escapeHtml(p.desc || "")}</textarea>
          </label>

          <!-- Photo Selector -->
          <div class="cms-field-full" style="border:1px solid rgba(137,162,201,.14);border-radius:12px;padding:16px;background:rgba(8,16,32,.5)">
            <label class="cms-label" style="margin-bottom:10px">Equipment Picture</label>

            <!-- Image Preview Box -->
            <div style="display:flex;gap:16px;align-items:center;margin-bottom:14px">
              <img id="cmsProdPreviewImg" src="${currentImg}" alt="Preview" style="width:96px;height:72px;object-fit:cover;border-radius:8px;border:1px solid rgba(137,162,201,.2);background:#050914">
              <div style="flex:1">
                <strong style="font-size:12px;color:#d8e5f6">Current Selected Photo</strong>
                <p id="cmsProdImgLabel" style="margin:4px 0 0;font-size:11px;color:#788ba8;word-break:break-all">${escapeHtml(currentImg.slice(0, 60))}${currentImg.length > 60 ? "..." : ""}</p>
              </div>
            </div>

            <!-- Tab Buttons for Image Mode -->
            <div class="cms-asset-tabs">
              <button type="button" class="cms-asset-tab-btn ${state.cmsImageMode === "asset" || !state.cmsImageMode ? "active" : ""}" data-cms-img-tab="asset">Preset Asset Photos (${BEANTOWN_ASSETS.length})</button>
              <button type="button" class="cms-asset-tab-btn ${state.cmsImageMode === "upload" ? "active" : ""}" data-cms-img-tab="upload">Upload File (Computer/Phone)</button>
              <button type="button" class="cms-asset-tab-btn ${state.cmsImageMode === "url" ? "active" : ""}" data-cms-img-tab="url">Custom Image URL</button>
            </div>

            <!-- Tab 1: Asset Picker Grid -->
            <div id="cmsAssetPickerContainer" style="${state.cmsImageMode === "upload" || state.cmsImageMode === "url" ? "display:none" : ""}">
              <div class="cms-asset-grid">
                ${BEANTOWN_ASSETS.map((a) => {
                  const fullPath = `assets/beantown/${a.file}`;
                  const isSelected = currentImg === fullPath;
                  return `
                    <div class="cms-asset-card ${isSelected ? "is-selected" : ""}" data-cms-asset-select="${fullPath}">
                      <img src="${fullPath}" alt="${escapeHtml(a.label)}" loading="lazy">
                      <span class="cms-asset-name">${escapeHtml(a.label)}</span>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>

            <!-- Tab 2: File Upload Dropzone -->
            <div id="cmsUploadContainer" style="${state.cmsImageMode === "upload" ? "" : "display:none"}">
              <label class="cms-file-dropzone">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <span>Click or Drag &amp; Drop Image to Upload</span>
                <small>Automatically resized and compressed for fast web loading</small>
                <input type="file" id="cmsProductFileInput" accept="image/*" style="display:none">
              </label>
            </div>

            <!-- Tab 3: Direct URL Input -->
            <div id="cmsUrlContainer" style="${state.cmsImageMode === "url" ? "" : "display:none"}">
              <input type="url" id="cmsProductUrlInput" class="cms-input" placeholder="https://example.com/gear-photo.jpg" value="${currentImg.startsWith("http") ? escapeHtml(currentImg) : ""}">
            </div>

            <input type="hidden" id="cmsProdImageVal" value="${escapeHtml(currentImg)}">
          </div>
        </div>

        <div class="cms-modal-foot">
          <button type="button" class="cms-secondary-btn" id="cmsCancelProductModal">Cancel</button>
          <button type="submit" class="cms-primary-btn">Save &amp; Publish</button>
        </div>
      </form>
    </div>
  </div>`;
}

function renderCmsBundleModal() {
  const b = state.cmsEditingBundle;
  const isNew = !b || !b.id;
  const currentImg = b.image || (isNew ? "assets/beantown/event-production.jpg" : bundleImage(b));

  return `<div class="cms-modal-backdrop" id="cmsBundleModalBackdrop">
    <div class="cms-modal">
      <div class="cms-modal-head">
        <h2>${isNew ? "Add New Turnkey Bundle" : `Edit Bundle: ${escapeHtml(b.title)}`}</h2>
        <button type="button" class="cms-icon-btn" id="cmsCloseBundleModal">✕</button>
      </div>

      <form id="cmsBundleForm">
        <div class="cms-form-grid">
          <label class="cms-label cms-field-full">Bundle Title *
            <input type="text" id="cmsBundleTitle" class="cms-input" value="${escapeHtml(b.title || "")}" required placeholder="e.g. Wedding Event Package">
          </label>

          <label class="cms-label">Package Rate
            <input type="text" id="cmsBundlePrice" class="cms-input" value="Quote required" readonly>
          </label>

          <label class="cms-label">Label / Tag (e.g. WEDDING, CONCERT)
            <input type="text" id="cmsBundleLabel" class="cms-input" value="${escapeHtml(b.label || "BUNDLE")}" required>
          </label>

          <label class="cms-label cms-field-full">Bundle Description *
            <textarea id="cmsBundleDesc" class="cms-textarea" rows="2" required placeholder="Summary of what this turnkey package solves...">${escapeHtml(b.desc || "")}</textarea>
          </label>

          <label class="cms-label cms-field-full">Included Gear (One per line) *
            <textarea id="cmsBundleItems" class="cms-textarea" rows="4" required placeholder="Medium 4-speaker sound system&#10;2 Shure QLX-D wireless handheld mics&#10;Dancing on a Cloud dry ice fog generator&#10;Wireless battery uplights (6-pack)">${(b.items || []).join("\n")}</textarea>
          </label>

          <div class="cms-field-full">
            <label class="cms-label" style="margin-bottom:8px">Bundle Thumbnail Photo</label>
            <div class="cms-asset-grid" style="max-height:160px">
              ${BEANTOWN_ASSETS.map((a) => {
                const fullPath = `assets/beantown/${a.file}`;
                const isSelected = currentImg === fullPath;
                return `
                  <div class="cms-asset-card ${isSelected ? "is-selected" : ""}" data-cms-bundle-asset="${fullPath}">
                    <img src="${fullPath}" alt="${escapeHtml(a.label)}" loading="lazy">
                    <span class="cms-asset-name">${escapeHtml(a.label)}</span>
                  </div>
                `;
              }).join("")}
            </div>
            <input type="hidden" id="cmsBundleImageVal" value="${escapeHtml(currentImg)}">
          </div>
        </div>

        <div class="cms-modal-foot">
          <button type="button" class="cms-secondary-btn" id="cmsCancelBundleModal">Cancel</button>
          <button type="submit" class="cms-primary-btn">Save Bundle</button>
        </div>
      </form>
    </div>
  </div>`;
}

function renderCmsCouponModal() {
  const c = state.cmsEditingCoupon;
  const isNew = !c || !c.id;

  return `<div class="cms-modal-backdrop" id="cmsCouponModalBackdrop">
    <div class="cms-modal" style="max-width:540px">
      <div class="cms-modal-head">
        <h2>${isNew ? "Create Coupon Code" : `Edit Coupon: ${escapeHtml(c.code)}`}</h2>
        <button type="button" class="cms-icon-btn" id="cmsCloseCouponModal">✕</button>
      </div>

      <form id="cmsCouponForm">
        <div class="cms-form-grid" style="grid-template-columns:1fr">
          <label class="cms-label">Coupon Code (Alphanumeric) *
            <input type="text" id="cmsCouponCode" class="cms-input" style="font-family:'Space Grotesk',Inter,monospace;font-size:15px;letter-spacing:0.06em;text-transform:uppercase" value="${escapeHtml(c.code || "")}" required placeholder="e.g. SUMMER50">
          </label>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label class="cms-label">Discount Type *
              <select id="cmsCouponType" class="cms-select" style="width:100%" required>
                <option value="fixed" ${c.type === "fixed" ? "selected" : ""}>Fixed Dollar ($ Off)</option>
                <option value="percent" ${c.type === "percent" ? "selected" : ""}>Percentage (% Off)</option>
              </select>
            </label>

            <label class="cms-label">Discount Value *
              <input type="number" id="cmsCouponValue" class="cms-input" min="1" step="1" value="${c.value || 50}" required>
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label class="cms-label">Minimum Equipment Order ($)
              <input type="number" id="cmsCouponMinOrder" class="cms-input" min="0" step="1" value="${c.minOrder || 0}" placeholder="0 for no minimum">
            </label>

            <label class="cms-label">Expiration Date (Optional)
              <input type="date" id="cmsCouponExpiry" class="cms-input" value="${escapeHtml(c.expiryDate || "")}">
            </label>
          </div>

          <label class="cms-label">Description / Campaign Purpose
            <input type="text" id="cmsCouponDesc" class="cms-input" value="${escapeHtml(c.description || "")}" placeholder="e.g. $50 off first event rental">
          </label>

          <label style="display:flex;align-items:center;gap:10px;color:#c5d8f2;font-size:12.5px;cursor:pointer;margin-top:6px">
            <input type="checkbox" id="cmsCouponActive" ${c.active !== false ? "checked" : ""} style="width:16px;height:16px;accent-color:#22c55e">
            <span><strong>Coupon is Active</strong> (Can be redeemed immediately on quote builder)</span>
          </label>
        </div>

        <div class="cms-modal-foot">
          <button type="button" class="cms-secondary-btn" id="cmsCancelCouponModal">Cancel</button>
          <button type="submit" class="cms-primary-btn">Save Coupon Code</button>
        </div>
      </form>
    </div>
  </div>`;
}

function renderCmsQuoteDetailModal() {
  const q = state.cmsViewingQuote;
  if (!q) return "";

  return `<div class="cms-modal-backdrop" id="cmsQuoteModalBackdrop">
    <div class="cms-modal" style="max-width:820px">
      <div class="cms-modal-head">
        <div>
          <span class="cms-eyebrow">QUOTE INQUIRY RECEIPT · REF ${escapeHtml(q.id)}</span>
          <h2>${escapeHtml(q.eventName || q.eventType)}</h2>
          <small style="color:#788ba8">Received ${new Date(q.createdAt).toLocaleString()}</small>
        </div>
        <button type="button" class="cms-icon-btn" id="cmsCloseQuoteModal">✕</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:12px;margin-bottom:18px">
        <div style="background:rgba(255,255,255,0.02);padding:12px;border-radius:8px;border:1px solid rgba(137,162,201,.1)">
          <small style="color:#788ba8;font-weight:750">CLIENT CONTACT</small>
          <strong style="display:block;margin:4px 0 2px;color:#ffffff">${escapeHtml(q.contactName)}</strong>
          <small style="color:#9cb1d0;display:block">${escapeHtml(q.contactEmail)}</small>
          <small style="color:#9cb1d0;display:block">${escapeHtml(q.contactPhone)}</small>
        </div>

        <div style="background:rgba(255,255,255,0.02);padding:12px;border-radius:8px;border:1px solid rgba(137,162,201,.1)">
          <small style="color:#788ba8;font-weight:750">EVENT SCHEDULE</small>
          <strong style="display:block;margin:4px 0 2px;color:#ffffff">${escapeHtml(q.date)}</strong>
          <small style="color:#9cb1d0;display:block">${escapeHtml(q.venue)} · ${escapeHtml(q.guests || "Not set")} guests</small>
          <small style="color:#9cb1d0;display:block">${escapeHtml(q.location)}</small>
        </div>

        <div style="background:rgba(255,255,255,0.02);padding:12px;border-radius:8px;border:1px solid rgba(137,162,201,.1)">
          <small style="color:#788ba8;font-weight:750">PRODUCTION CREW</small>
          <strong style="display:block;margin:4px 0 2px;color:#ffffff">${escapeHtml(q.serviceTier)}</strong>
          <small style="color:#9cb1d0;display:block">${escapeHtml(q.duration)}</small>
        </div>
      </div>

      <!-- Itemized Table -->
      <div class="cms-table-scroll" style="margin-bottom:16px">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Equipment Item</th>
              <th>Unit Rate</th>
              <th>Qty</th>
              <th style="text-align:right">Line Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${(q.items || []).map((item) => `
              <tr>
                <td><strong>${escapeHtml(item.name)}</strong></td>
                <td>$${Number(item.price).toLocaleString()}</td>
                <td>${item.qty}</td>
                <td style="text-align:right"><strong>$${Number(item.subtotal || item.price * item.qty).toLocaleString()}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <!-- Financial Totals -->
      <div style="background:rgba(8,16,32,.7);border:1px solid rgba(137,162,201,.14);border-radius:10px;padding:14px;display:grid;gap:8px;margin-bottom:18px">
        <div style="display:flex;justify-content:space-between;color:#9cb1d0;font-size:12.5px">
          <span>Equipment Subtotal</span>
          <strong>$${Number(q.baseSubtotal).toLocaleString()}</strong>
        </div>
        ${q.durationSurcharge > 0 ? `
          <div style="display:flex;justify-content:space-between;color:#9cb1d0;font-size:12.5px">
            <span>Duration Adjustment</span>
            <strong>+$${Number(q.durationSurcharge).toLocaleString()}</strong>
          </div>
        ` : ""}
        ${Number(q.techSupportFee) > 0 ? `
          <div style="display:flex;justify-content:space-between;color:#9cb1d0;font-size:12.5px">
            <span>Delivery &amp; Setup</span>
            <strong>Quote required</strong>
          </div>
          <div style="display:flex;justify-content:space-between;color:#72baff;font-size:12.5px">
            <span>Full On-Site Technician Support</span>
            <strong>+$${Number(q.techSupportFee).toLocaleString()}</strong>
          </div>
        ` : `
          <div style="display:flex;justify-content:space-between;color:#9cb1d0;font-size:12.5px">
            <span>Delivery &amp; Crew Fee</span>
            <strong>${q.serviceFee === 0 ? "Quote required / Self Pickup" : `+$${Number(q.serviceFee).toLocaleString()}`}</strong>
          </div>
        `}
        ${q.discountAmount > 0 ? `
          <div style="display:flex;justify-content:space-between;color:#22c55e;font-size:12.5px">
            <span>Promo Discount (${escapeHtml(q.couponCode || "COUPON")})</span>
            <strong>-$${Number(q.discountAmount).toLocaleString()}</strong>
          </div>
        ` : ""}
        <div style="display:flex;justify-content:space-between;color:#ffffff;font-size:16px;border-top:1px solid rgba(137,162,201,.14);padding-top:8px">
          <span>GRAND TOTAL</span>
          <strong style="color:#72baff">${q.quoteRequired ? "Quote required" : `$${Number(q.grandTotal).toLocaleString()}`}</strong>
        </div>
      </div>

      ${q.notes ? `
        <div style="background:rgba(255,255,255,0.02);padding:12px;border-radius:8px;border:1px solid rgba(137,162,201,.1);margin-bottom:18px">
          <small style="color:#788ba8;font-weight:750">CLIENT SPECIAL REQUESTS &amp; LOGISTICS NOTES:</small>
          <p style="margin:4px 0 0;color:#d0e0f8;font-size:12.5px;line-height:1.5">${escapeHtml(q.notes)}</p>
        </div>
      ` : ""}

      <div class="cms-modal-foot">
        <button type="button" class="cms-secondary-btn" onclick="window.print()">Print Invoice</button>
        <button type="button" class="cms-primary-btn" id="cmsCloseQuoteModalBtn">Close Details</button>
      </div>
    </div>
  </div>`;
}

// ==========================================================================
// CMS EVENT BINDINGS
// ==========================================================================

function bindCmsEvents() {
  // Login form
  document.querySelector("#cmsLoginForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.querySelector("#cmsLoginEmail")?.value.trim().toLowerCase();
    const settings = loadCmsSettings();
    const allowed = (settings.adminEmails || ["kcbianzon@gmail.com"]).map((x) => x.trim().toLowerCase());
    if (!allowed.includes(email) && email !== "kcbianzon@gmail.com") {
      state.cmsLoginError = `Access restricted to verified owner accounts (${allowed.join(", ")}).`;
      render();
      return;
    }
    setCmsAuth({ email, loggedInAt: Date.now() });
    state.cmsLoginError = "";
    showToast("Signed in as Site Owner!");
    render();
  });

  // Password toggle
  document.querySelector("#cmsPasswordToggleBtn")?.addEventListener("click", () => {
    const passInput = document.querySelector("#cmsLoginPassword");
    const toggleBtn = document.querySelector("#cmsPasswordToggleBtn");
    if (!passInput || !toggleBtn) return;
    const isPass = passInput.type === "password";
    passInput.type = isPass ? "text" : "password";
    toggleBtn.textContent = isPass ? "HIDE" : "SHOW";
  });

  // Quick owner login
  document.querySelector("#cmsQuickLoginBtn")?.addEventListener("click", () => {
    const settings = loadCmsSettings();
    const email = (settings.adminEmails && settings.adminEmails[0]) || "kcbianzon@gmail.com";
    setCmsAuth({ email, loggedInAt: Date.now() });
    state.cmsLoginError = "";
    showToast("Signed in as Site Owner!");
    render();
  });

  // Sign out
  document.querySelector("#cmsSignOutBtn")?.addEventListener("click", () => {
    clearCmsAuth();
    showToast("Signed out of CMS.");
    render();
  });

  // Sidebar Tab Switching
  document.querySelectorAll("[data-cms-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cmsTab = btn.dataset.cmsTab;
      state.cmsEditingProduct = null;
      state.cmsEditingBundle = null;
      state.cmsEditingCoupon = null;
      state.cmsViewingQuote = null;
      render({ preserveScroll: true });
    });
  });

  // Quick Action Buttons
  document.querySelectorAll("[data-cms-open-add-product]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cmsEditingProduct = {
        id: "",
        name: "",
        category: "Audio & Speakers",
        price: 0,
        priceType: "quote",
        tag: "New",
        desc: "",
        image: "assets/beantown/speaker-rental.jpg",
      };
      state.cmsImageMode = "asset";
      render({ preserveScroll: true });
    });
  });

  document.querySelectorAll("[data-cms-open-add-coupon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cmsEditingCoupon = {
        id: "",
        code: "",
        type: "fixed",
        value: 50,
        minOrder: 300,
        expiryDate: "",
        description: "",
        active: true,
      };
      render({ preserveScroll: true });
    });
  });

  document.querySelectorAll("[data-cms-open-add-bundle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cmsEditingBundle = {
        id: "",
        title: "",
        price: 0,
        priceType: "quote",
        label: "PACKAGE",
        desc: "",
        items: [],
        image: "assets/beantown/event-production.jpg",
      };
      render({ preserveScroll: true });
    });
  });

  // Catalog Search & Filters
  document.querySelector("#cmsCatalogSearchInput")?.addEventListener("input", (e) => {
    state.cmsSearch = e.target.value;
    render({ preserveScroll: true });
  });

  document.querySelector("#cmsCatalogCatSelect")?.addEventListener("change", (e) => {
    state.cmsCategoryFilter = e.target.value;
    render({ preserveScroll: true });
  });

  document.querySelector("#cmsCatalogSortSelect")?.addEventListener("change", (e) => {
    state.cmsSortBy = e.target.value;
    render({ preserveScroll: true });
  });

  // Edit Product
  document.querySelectorAll("[data-cms-edit-product]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const match = products.find((x) => x.id === btn.dataset.cmsEditProduct);
      if (match) {
        state.cmsEditingProduct = { ...match };
        state.cmsImageMode = match.image && match.image.startsWith("http") ? "url" : (match.image && match.image.startsWith("data:") ? "upload" : "asset");
        render({ preserveScroll: true });
      }
    });
  });

  // Delete Product
  document.querySelectorAll("[data-cms-delete-product]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.cmsDeleteProduct;
      const match = products.find((x) => x.id === id);
      if (!match) return;
      if (confirm(`Permanently delete "${match.name}" from catalog?`)) {
        const next = products.filter((x) => x.id !== id);
        saveCmsProducts(next);
        showToast(`"${match.name}" deleted from catalog`);
        render({ preserveScroll: true });
      }
    });
  });

  // Product Modal Image Mode Tabs
  document.querySelectorAll("[data-cms-img-tab]").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      state.cmsImageMode = tabBtn.dataset.cmsImgTab;
      const picker = document.querySelector("#cmsAssetPickerContainer");
      const upload = document.querySelector("#cmsUploadContainer");
      const urlCont = document.querySelector("#cmsUrlContainer");
      document.querySelectorAll("[data-cms-img-tab]").forEach((b) => b.classList.remove("active"));
      tabBtn.classList.add("active");
      if (picker) picker.style.display = state.cmsImageMode === "asset" ? "" : "none";
      if (upload) upload.style.display = state.cmsImageMode === "upload" ? "" : "none";
      if (urlCont) urlCont.style.display = state.cmsImageMode === "url" ? "" : "none";
    });
  });

  // Asset selection
  document.querySelectorAll("[data-cms-asset-select]").forEach((card) => {
    card.addEventListener("click", () => {
      const pathVal = card.dataset.cmsAssetSelect;
      document.querySelectorAll("[data-cms-asset-select]").forEach((c) => c.classList.remove("is-selected"));
      card.classList.add("is-selected");
      const preview = document.querySelector("#cmsProdPreviewImg");
      const label = document.querySelector("#cmsProdImgLabel");
      const hidden = document.querySelector("#cmsProdImageVal");
      if (preview) preview.src = pathVal;
      if (label) label.textContent = pathVal;
      if (hidden) hidden.value = pathVal;
    });
  });

  // Custom URL input
  document.querySelector("#cmsProductUrlInput")?.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    if (val) {
      const preview = document.querySelector("#cmsProdPreviewImg");
      const label = document.querySelector("#cmsProdImgLabel");
      const hidden = document.querySelector("#cmsProdImageVal");
      if (preview) preview.src = val;
      if (label) label.textContent = val;
      if (hidden) hidden.value = val;
    }
  });

  // File Upload reading via canvas compressor
  document.querySelector("#cmsProductFileInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast("Compressing image in browser...");
      const dataUrl = await compressImageToDataUrl(file);
      const preview = document.querySelector("#cmsProdPreviewImg");
      const label = document.querySelector("#cmsProdImgLabel");
      const hidden = document.querySelector("#cmsProdImageVal");
      if (preview) preview.src = dataUrl;
      if (label) label.textContent = `Uploaded: ${file.name} (${Math.round(dataUrl.length / 1024)} KB)`;
      if (hidden) hidden.value = dataUrl;
      showToast("Image ready!");
    } catch (err) {
      alert(err.message || "Could not read image file.");
    }
  });

  // Product Form Save
  const cmsRateType = document.querySelector("#cmsProdPriceType");
  const cmsRateInput = document.querySelector("#cmsProdPrice");
  cmsRateType?.addEventListener("change", () => {
    const isQuote = cmsRateType.value === "quote";
    if (cmsRateInput) {
      cmsRateInput.disabled = isQuote;
      cmsRateInput.required = !isQuote;
      if (isQuote) cmsRateInput.value = "";
    }
  });

  document.querySelector("#cmsProductForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.querySelector("#cmsProdName")?.value.trim();
    const category = document.querySelector("#cmsProdCat")?.value;
    const priceType = document.querySelector("#cmsProdPriceType")?.value || "fixed";
    const price = priceType === "quote" ? 0 : Number(document.querySelector("#cmsProdPrice")?.value) || 0;
    const tag = document.querySelector("#cmsProdTag")?.value.trim() || "";
    const desc = document.querySelector("#cmsProdDesc")?.value.trim() || "";
    const image = document.querySelector("#cmsProdImageVal")?.value || "assets/beantown/speaker-rental.jpg";

    if (!name) return;

    const list = [...products];
    if (state.cmsEditingProduct && state.cmsEditingProduct.id) {
      // Edit existing
      const idx = list.findIndex((x) => x.id === state.cmsEditingProduct.id);
      if (idx !== -1) {
        list[idx] = {
          ...list[idx],
          name,
          category,
          price,
          priceType,
          tag,
          desc,
          image,
        };
      }
    } else {
      // New product
      const newId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6);
      list.push({
        id: newId,
        name,
        category,
        price,
        priceType,
        tag,
        desc,
        image,
        tone: "lime",
      });
    }

    saveCmsProducts(list);
    state.cmsEditingProduct = null;
    showToast("Product saved successfully!");
    render({ preserveScroll: true });
  });

  // Close / Cancel Product Modal
  document.querySelector("#cmsCloseProductModal")?.addEventListener("click", () => {
    state.cmsEditingProduct = null;
    render({ preserveScroll: true });
  });
  document.querySelector("#cmsCancelProductModal")?.addEventListener("click", () => {
    state.cmsEditingProduct = null;
    render({ preserveScroll: true });
  });

  // Edit Bundle
  document.querySelectorAll("[data-cms-edit-bundle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const match = bundles.find((x) => x.id === btn.dataset.cmsEditBundle);
      if (match) {
        state.cmsEditingBundle = { ...match };
        render({ preserveScroll: true });
      }
    });
  });

  // Delete Bundle
  document.querySelectorAll("[data-cms-delete-bundle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.cmsDeleteBundle;
      const match = bundles.find((x) => x.id === id);
      if (!match) return;
      if (confirm(`Permanently delete bundle "${match.title}"?`)) {
        const next = bundles.filter((x) => x.id !== id);
        saveCmsBundles(next);
        showToast(`Bundle "${match.title}" deleted`);
        render({ preserveScroll: true });
      }
    });
  });

  // Bundle Asset selection
  document.querySelectorAll("[data-cms-bundle-asset]").forEach((card) => {
    card.addEventListener("click", () => {
      const pathVal = card.dataset.cmsBundleAsset;
      document.querySelectorAll("[data-cms-bundle-asset]").forEach((c) => c.classList.remove("is-selected"));
      card.classList.add("is-selected");
      const hidden = document.querySelector("#cmsBundleImageVal");
      if (hidden) hidden.value = pathVal;
    });
  });

  // Bundle Form Save
  document.querySelector("#cmsBundleForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.querySelector("#cmsBundleTitle")?.value.trim();
    const price = 0;
    const label = document.querySelector("#cmsBundleLabel")?.value.trim() || "BUNDLE";
    const desc = document.querySelector("#cmsBundleDesc")?.value.trim() || "";
    const itemsRaw = document.querySelector("#cmsBundleItems")?.value.trim() || "";
    const items = itemsRaw.split("\n").map((x) => x.trim()).filter(Boolean);
    const image = document.querySelector("#cmsBundleImageVal")?.value || "assets/beantown/event-production.jpg";

    if (!title) return;

    const list = [...bundles];
    if (state.cmsEditingBundle && state.cmsEditingBundle.id) {
      const idx = list.findIndex((x) => x.id === state.cmsEditingBundle.id);
      if (idx !== -1) {
        list[idx] = {
          ...list[idx],
          title,
          price,
          priceType: "quote",
          label,
          desc,
          items,
          image,
        };
      }
    } else {
      const newId = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      list.push({
        id: newId,
        title,
        price,
        priceType: "quote",
        label,
        desc,
        items,
        image,
        tone: "bundle-party",
      });
    }

    saveCmsBundles(list);
    state.cmsEditingBundle = null;
    showToast("Bundle saved successfully!");
    render({ preserveScroll: true });
  });

  // Close / Cancel Bundle Modal
  document.querySelector("#cmsCloseBundleModal")?.addEventListener("click", () => {
    state.cmsEditingBundle = null;
    render({ preserveScroll: true });
  });
  document.querySelector("#cmsCancelBundleModal")?.addEventListener("click", () => {
    state.cmsEditingBundle = null;
    render({ preserveScroll: true });
  });

  // Toggle Coupon Active Status
  document.querySelectorAll("[data-cms-toggle-coupon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.cmsToggleCoupon;
      const list = loadCmsCoupons();
      const match = list.find((x) => x.id === id);
      if (match) {
        match.active = match.active === false ? true : false;
        saveCmsCoupons(list);
        showToast(`Coupon ${match.code} is now ${match.active ? "ACTIVE" : "PAUSED"}`);
        render({ preserveScroll: true });
      }
    });
  });

  // Copy Coupon Code
  document.querySelectorAll("[data-cms-copy-coupon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.cmsCopyCoupon;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code);
      }
      showToast(`Copied code ${code} to clipboard!`);
    });
  });

  // Edit Coupon
  document.querySelectorAll("[data-cms-edit-coupon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const list = loadCmsCoupons();
      const match = list.find((x) => x.id === btn.dataset.cmsEditCoupon);
      if (match) {
        state.cmsEditingCoupon = { ...match };
        render({ preserveScroll: true });
      }
    });
  });

  // Delete Coupon
  document.querySelectorAll("[data-cms-delete-coupon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.cmsDeleteCoupon;
      const list = loadCmsCoupons();
      const match = list.find((x) => x.id === id);
      if (!match) return;
      if (confirm(`Permanently delete coupon ${match.code}?`)) {
        const next = list.filter((x) => x.id !== id);
        saveCmsCoupons(next);
        showToast(`Coupon ${match.code} deleted`);
        render({ preserveScroll: true });
      }
    });
  });

  // Coupon Form Save
  document.querySelector("#cmsCouponForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = document.querySelector("#cmsCouponCode")?.value.trim().toUpperCase();
    const type = document.querySelector("#cmsCouponType")?.value || "fixed";
    const value = Number(document.querySelector("#cmsCouponValue")?.value) || 0;
    const minOrder = Number(document.querySelector("#cmsCouponMinOrder")?.value) || 0;
    const expiryDate = document.querySelector("#cmsCouponExpiry")?.value || "";
    const description = document.querySelector("#cmsCouponDesc")?.value.trim() || "";
    const active = document.querySelector("#cmsCouponActive")?.checked ?? true;

    if (!code) return;

    const list = loadCmsCoupons();
    if (state.cmsEditingCoupon && state.cmsEditingCoupon.id) {
      const idx = list.findIndex((x) => x.id === state.cmsEditingCoupon.id);
      if (idx !== -1) {
        list[idx] = {
          ...list[idx],
          code,
          type,
          value,
          minOrder,
          expiryDate,
          description,
          active,
        };
      }
    } else {
      list.push({
        id: "coupon-" + code.toLowerCase() + "-" + Math.random().toString(36).slice(2, 6),
        code,
        type,
        value,
        minOrder,
        expiryDate,
        description,
        active,
        usageCount: 0,
      });
    }

    saveCmsCoupons(list);
    state.cmsEditingCoupon = null;
    showToast(`Coupon ${code} saved!`);
    render({ preserveScroll: true });
  });

  // Close Coupon Modal
  document.querySelector("#cmsCloseCouponModal")?.addEventListener("click", () => {
    state.cmsEditingCoupon = null;
    render({ preserveScroll: true });
  });
  document.querySelector("#cmsCancelCouponModal")?.addEventListener("click", () => {
    state.cmsEditingCoupon = null;
    render({ preserveScroll: true });
  });

  // Quote Status Select
  document.querySelectorAll("[data-cms-quote-status]").forEach((select) => {
    select.addEventListener("change", (e) => {
      const id = select.dataset.cmsQuoteStatus;
      updateCmsQuoteStatus(id, e.target.value);
      showToast(`Quote ${id} marked as ${e.target.value}`);
    });
  });

  // View Quote Detail Modal
  document.querySelectorAll("[data-cms-view-quote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const quotes = loadCmsQuotes();
      const match = quotes.find((x) => x.id === btn.dataset.cmsViewQuote);
      if (match) {
        state.cmsViewingQuote = match;
        render({ preserveScroll: true });
      }
    });
  });

  // Delete Quote
  document.querySelectorAll("[data-cms-delete-quote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.cmsDeleteQuote;
      if (confirm(`Delete quote request ${id}?`)) {
        deleteCmsQuote(id);
        showToast(`Quote ${id} deleted`);
        render({ preserveScroll: true });
      }
    });
  });

  // Close Quote Detail Modal
  document.querySelector("#cmsCloseQuoteModal")?.addEventListener("click", () => {
    state.cmsViewingQuote = null;
    render({ preserveScroll: true });
  });
  document.querySelector("#cmsCloseQuoteModalBtn")?.addEventListener("click", () => {
    state.cmsViewingQuote = null;
    render({ preserveScroll: true });
  });

  // Export Quotes as CSV
  document.querySelector("#cmsExportQuotesCsvBtn")?.addEventListener("click", () => {
    const quotes = loadCmsQuotes();
    if (!quotes.length) {
      alert("No quotes to export.");
      return;
    }
    const headers = ["Reference ID", "Date", "Client Name", "Email", "Phone", "Organization", "Event Occasion", "Event Date", "Venue", "Location", "Crew Service", "Gear Units", "Subtotal", "Promo Code", "Discount", "Grand Total", "Status", "Notes"];
    const rows = quotes.map((q) => [
      q.id,
      new Date(q.createdAt).toISOString(),
      q.contactName,
      q.contactEmail,
      q.contactPhone,
      q.organization || "",
      q.eventType,
      q.date,
      q.venue,
      q.location,
      q.serviceTier,
      (q.items || []).reduce((sum, i) => sum + (Number(i.qty) || 1), 0),
      q.baseSubtotal,
      q.couponCode || "",
      q.discountAmount || 0,
      q.grandTotal,
      q.status || "New",
      (q.notes || "").replace(/\n/g, " "),
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `beantown-quote-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded quote requests CSV!");
  });

  // Settings Save
  document.querySelector("#cmsSettingsForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const companyName = document.querySelector("#cmsSettingsCompany")?.value.trim() || "Beantown Audio Rentals";
    const phone = document.querySelector("#cmsSettingsPhone")?.value.trim() || "978-601-5473";
    const email = document.querySelector("#cmsSettingsPublicEmail")?.value.trim() || "info@beantownaudiorentals.com";
    const notificationEmail = document.querySelector("#cmsSettingsNotificationEmail")?.value.trim() || "kcbianzon@gmail.com";
    const location = document.querySelector("#cmsSettingsLocation")?.value.trim() || "Boston, MA & New England";
    const hours = document.querySelector("#cmsSettingsHours")?.value.trim() || "Mon–Sun: 8:00 AM – 8:00 PM";
    const notes = document.querySelector("#cmsSettingsNotes")?.value.trim() || "";
    const adminEmailsRaw = document.querySelector("#cmsSettingsAdminEmails")?.value || "kcbianzon@gmail.com";
    const adminEmails = adminEmailsRaw.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);

    saveCmsSettings({
      companyName,
      phone,
      email,
      notificationEmail,
      location,
      hours,
      notes,
      adminEmails,
    });
    showToast("Store settings saved & published!");
    render({ preserveScroll: true });
  });

  // Maintenance: Export JSON Backup
  document.querySelector("#cmsExportBackupBtn")?.addEventListener("click", () => {
    const backupData = {
      version: "2.0",
      exportedAt: new Date().toISOString(),
      products: loadCmsProducts(),
      bundles: loadCmsBundles(),
      coupons: loadCmsCoupons(),
      settings: loadCmsSettings(),
      quotes: loadCmsQuotes(),
    };
    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `beantown-av-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup exported successfully!");
  });

  // Maintenance: Import JSON Backup
  document.querySelector("#cmsImportBackupFile")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = JSON.parse(evt.target.result);
        if (!data || !Array.isArray(data.products) || !Array.isArray(data.bundles)) {
          alert("Invalid backup file format. Expected products and bundles arrays.");
          return;
        }
        if (confirm(`Restore backup from ${data.exportedAt || "file"}? This will update your products, bundles, and settings.`)) {
          saveCmsProducts(data.products);
          saveCmsBundles(data.bundles);
          if (Array.isArray(data.coupons)) saveCmsCoupons(data.coupons);
          if (data.settings && typeof data.settings === "object") saveCmsSettings(data.settings);
          if (Array.isArray(data.quotes)) localStorage.setItem(CMS_STORAGE.QUOTES, JSON.stringify(data.quotes));
          showToast("Backup restored successfully!");
          render({ preserveScroll: true });
        }
      } catch (err) {
        alert("Error parsing backup JSON: " + err.message);
      }
    };
    reader.readAsText(file);
  });

  // Maintenance: Factory Reset
  document.querySelector("#cmsFactoryResetBtn")?.addEventListener("click", () => {
    if (confirm("Reset everything to original factory defaults? This will restore the official rental catalog and quote-based event suggestions, and original promo codes.")) {
      localStorage.removeItem(CMS_STORAGE.PRODUCTS);
      localStorage.removeItem(CMS_STORAGE.BUNDLES);
      localStorage.removeItem(CMS_STORAGE.COUPONS);
      localStorage.removeItem(CMS_STORAGE.SETTINGS);
      products = loadCmsProducts();
      bundles = loadCmsBundles();
      showToast("Factory reset complete. Defaults restored!");
      render({ preserveScroll: true });
    }
  });
}
