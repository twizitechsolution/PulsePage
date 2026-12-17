import { PlanTier } from "@prisma/client";
import { renderStudioIconSvg } from "./studio-icons";

export type EditorBlockKind =
  | "eyebrow"
  | "heading"
  | "text"
  | "bullets"
  | "content-box"
  | "image"
  | "video"
  | "audio"
  | "icon"
  | "carousel"
  | "columns"
  | "row"
  | "section"
  | "form"
  | "form-input"
  | "button"
  | "join-button"
  | "checkbox"
  | "social-links"
  | "survey"
  | "questions"
  | "countdown"
  | "menu"
  | "divider"
  | "raw-html"
  | "faq"
  | "spacer";

export interface EditorBlock {
  id: string;
  kind: EditorBlockKind;
  props: Record<string, unknown>;
}

export interface PageSettings {
  fontFamily: string;
  headingFamily: string;
  fontSize: number;
  lineHeight: number;
  textColor: string;
  headingColor: string;
  linkColor: string;
  backgroundColor: string;
  backgroundMode: "color" | "gradient" | "image";
  bgGradColor1: string;
  bgGradColor2: string;
  bgGradAngle: number;
  backgroundImage: string;
  language: string;
  seoTitle: string;
  seoDescription: string;
  htmlPageMode?: boolean;
  customHtml?: string;
  smartTrackingKey?: string;
  smartTrackingCode?: string;
  cardStyle?: "default" | "glass" | "dark-card";
  bgPattern?: "none" | "dots" | "grid";
}

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  fontFamily: "DM Sans",
  headingFamily: "Manrope",
  fontSize: 16,
  lineHeight: 26,
  textColor: "#18181b",
  headingColor: "#18181b",
  linkColor: "#ea580c",
  backgroundColor: "#faf8f5",
  backgroundMode: "color",
  bgGradColor1: "#fff7ed",
  bgGradColor2: "#e2e8f0",
  bgGradAngle: 135,
  backgroundImage: "",
  language: "en",
  seoTitle: "",
  seoDescription: "",
  cardStyle: "default",
  bgPattern: "none",
};

interface TopicSeed {
  key: string;
  cat: string;
  name: string;
  icon: string;
  eyebrow: string;
  title: string;
  desc: string;
  button: string;
  bullets: string[];
  disclaimer?: boolean;
}

const TOPICS: TopicSeed[] = [
  {
    key: "forex",
    cat: "Trading",
    name: "Forex Learning",
    icon: "chart",
    eyebrow: "CHARTS. CONTEXT. COMMUNITY.",
    title: "Understand the move. Learn the market.",
    desc: "Daily forex chart discussions, market structure lessons and risk awareness in one free community.",
    button: "Join free Telegram",
    bullets: ["Daily chart breakdowns", "Beginner-friendly lessons", "Risk management first"],
    disclaimer: true,
  },
  {
    key: "fitness",
    cat: "Health",
    name: "Fitness Club",
    icon: "dumbbell",
    eyebrow: "TRAIN. EAT. REPEAT.",
    title: "Get stronger every week.",
    desc: "Free workout plans, simple diet tips and daily motivation from a community that shows up.",
    button: "Join the fitness group",
    bullets: ["Home & gym workouts", "Simple Indian diet tips", "Daily check-ins"],
  },
  {
    key: "study",
    cat: "Education",
    name: "Exam Prep",
    icon: "book",
    eyebrow: "STUDY SMARTER, TOGETHER",
    title: "Crack your exam with a plan.",
    desc: "Daily notes, practice questions and study plans for competitive exams. Learn with thousands of aspirants.",
    button: "Join study group",
    bullets: ["Daily practice questions", "Short revision notes", "Doubt discussions"],
  },
  {
    key: "business",
    cat: "Business",
    name: "Startup Circle",
    icon: "rocket",
    eyebrow: "BUILD SOMETHING THAT LASTS",
    title: "Ideas, tools and people to grow.",
    desc: "A community of founders and small business owners sharing what works: marketing, sales and growth.",
    button: "Join the circle",
    bullets: ["Weekly growth ideas", "Founder stories", "Tools that save time"],
  },
  {
    key: "gold",
    cat: "Trading",
    name: "Gold & Commodities",
    icon: "coins",
    eyebrow: "GOLD. SILVER. CRUDE.",
    title: "Follow the metals with clarity.",
    desc: "Learn how gold, silver and crude oil move. Daily levels to study, news context and calm discussion.",
    button: "Join free channel",
    bullets: ["Daily market context", "Key levels explained", "News made simple"],
    disclaimer: true,
  },
  {
    key: "stocks",
    cat: "Trading",
    name: "Stock Market",
    icon: "trending",
    eyebrow: "LEARN THE INDIAN MARKET",
    title: "Smarter about stocks, every day.",
    desc: "Nifty, Bank Nifty and stock market learning: chart reading, sector news and investing basics.",
    button: "Join stock community",
    bullets: ["Market open & close notes", "Chart reading basics", "Long-term investing ideas"],
    disclaimer: true,
  },
  {
    key: "crypto",
    cat: "Trading",
    name: "Crypto Learning",
    icon: "cpu",
    eyebrow: "WEB3, EXPLAINED SIMPLY",
    title: "Crypto without the confusion.",
    desc: "Understand Bitcoin, Ethereum and new projects. Safety tips, market news and honest discussion.",
    button: "Join crypto group",
    bullets: ["Beginner guides", "Scam & safety alerts", "Market news daily"],
    disclaimer: true,
  },
  {
    key: "options",
    cat: "Trading",
    name: "Options Academy",
    icon: "target",
    eyebrow: "OPTIONS, STEP BY STEP",
    title: "Learn options the right way.",
    desc: "Option chain basics, strategy lessons and risk control explained in simple Hindi and English.",
    button: "Start learning free",
    bullets: ["Option chain basics", "Strategy examples", "Strict risk rules"],
    disclaimer: true,
  },
  {
    key: "english",
    cat: "Education",
    name: "English Speaking",
    icon: "mic",
    eyebrow: "SPEAK WITH CONFIDENCE",
    title: "Speak English without fear.",
    desc: "Daily words, speaking practice and grammar tips. Small steps every day, big confidence soon.",
    button: "Join English club",
    bullets: ["Daily vocabulary", "Speaking practice", "Interview English"],
  },
  {
    key: "coding",
    cat: "Education",
    name: "Code Together",
    icon: "code",
    eyebrow: "LEARN TO BUILD",
    title: "From zero to your first project.",
    desc: "Free coding resources, project ideas and help from developers. Web, apps and AI basics.",
    button: "Join coders group",
    bullets: ["Project-based learning", "Free resources daily", "Code review help"],
  },
  {
    key: "jobs",
    cat: "Career",
    name: "Job Alerts",
    icon: "briefcase",
    eyebrow: "YOUR NEXT JOB STARTS HERE",
    title: "Fresh jobs, every single day.",
    desc: "Government and private job updates, resume tips and interview preparation in one place.",
    button: "Get job alerts",
    bullets: ["Daily verified openings", "Resume & interview tips", "Fresher friendly"],
  },
  {
    key: "yoga",
    cat: "Health",
    name: "Yoga & Calm",
    icon: "heart",
    eyebrow: "BREATHE. STRETCH. RELAX.",
    title: "Find your calm in 15 minutes.",
    desc: "Morning yoga routines, breathing exercises and mindful living tips for busy people.",
    button: "Join yoga circle",
    bullets: ["15-minute routines", "Breathing exercises", "Stress relief tips"],
  },
  {
    key: "realestate",
    cat: "Business",
    name: "Property Deals",
    icon: "building",
    eyebrow: "FIND THE RIGHT PROPERTY",
    title: "Homes and plots worth a look.",
    desc: "New listings, price updates and buying tips for your city. Ask questions before you invest.",
    button: "See new listings",
    bullets: ["Verified new listings", "Price trend updates", "Buying checklists"],
  },
  {
    key: "food",
    cat: "Lifestyle",
    name: "Recipe Corner",
    icon: "utensils",
    eyebrow: "COOK SOMETHING GOOD TODAY",
    title: "Easy recipes for every day.",
    desc: "Quick Indian recipes, healthy swaps and cooking tricks that make everyday meals special.",
    button: "Get daily recipes",
    bullets: ["15-minute recipes", "Healthy swaps", "Festival specials"],
  },
  {
    key: "travel",
    cat: "Lifestyle",
    name: "Travel Club",
    icon: "compass",
    eyebrow: "PLAN LESS. TRAVEL MORE.",
    title: "Trips worth taking next.",
    desc: "Budget trip plans, hidden places and travel deals from a community of explorers.",
    button: "Join travel club",
    bullets: ["Budget itineraries", "Hidden gems", "Deal alerts"],
  },
  {
    key: "gaming",
    cat: "Entertainment",
    name: "Gamers Hub",
    icon: "gamepad",
    eyebrow: "PLAY. SHARE. WIN.",
    title: "Your squad is waiting.",
    desc: "Game updates, tips, tournaments and teammates. The community for players who love to play.",
    button: "Join the squad",
    bullets: ["Tournament updates", "Pro tips & guides", "Find teammates"],
  },
  {
    key: "movies",
    cat: "Entertainment",
    name: "Movie Updates",
    icon: "film",
    eyebrow: "WHAT TO WATCH NEXT",
    title: "Never miss a great release.",
    desc: "New releases, honest reviews and OTT updates. Know what is worth your weekend.",
    button: "Get movie updates",
    bullets: ["Weekly release list", "Short honest reviews", "OTT updates"],
  },
  {
    key: "motivation",
    cat: "Lifestyle",
    name: "Daily Motivation",
    icon: "sun",
    eyebrow: "ONE GOOD THOUGHT A DAY",
    title: "Start every morning strong.",
    desc: "Short daily thoughts, habits and stories that help you stay focused on what matters.",
    button: "Join for daily boost",
    bullets: ["Morning thought", "Habit challenges", "Real stories"],
  },
  {
    key: "deals",
    cat: "Shopping",
    name: "Deals & Offers",
    icon: "tag",
    eyebrow: "SAVE ON WHAT YOU BUY",
    title: "The best deals, before they end.",
    desc: "Hand-picked offers, coupon codes and price drops from top online stores, every day.",
    button: "Get deal alerts",
    bullets: ["Verified coupon codes", "Price-drop alerts", "Festival sale picks"],
  },
  {
    key: "music",
    cat: "Entertainment",
    name: "Music Lovers",
    icon: "headphones",
    eyebrow: "NEW SOUNDS EVERY DAY",
    title: "Music that moves you.",
    desc: "New songs, playlists and artist updates. Share what you love with people who love it too.",
    button: "Join music group",
    bullets: ["Fresh playlists", "Artist updates", "Song requests"],
  },
];

const PALETTES = [
  { bg: "#eef0e5", ink: "#294e3a", accent: "#2f5a40", btnText: "#ffffff", card: "#ffffff" },
  { bg: "#18241e", ink: "#f3f1df", accent: "#d9ec94", btnText: "#1b2a1f", card: "#223229" },
  { bg: "#fff5ec", ink: "#442b21", accent: "#ee774a", btnText: "#ffffff", card: "#ffffff" },
  { bg: "#f4f6fa", ink: "#172d4b", accent: "#2757db", btnText: "#ffffff", card: "#ffffff" },
  { bg: "#0f172a", ink: "#e2e8f0", accent: "#38bdf8", btnText: "#0f172a", card: "#1e293b" },
  { bg: "#fdf2f8", ink: "#4a1d3a", accent: "#db2777", btnText: "#ffffff", card: "#ffffff" },
  { bg: "#111111", ink: "#f5f5f5", accent: "#f5c542", btnText: "#111111", card: "#1c1c1c" },
  { bg: "#ecfdf5", ink: "#064e3b", accent: "#059669", btnText: "#ffffff", card: "#ffffff" },
  { bg: "#f5f3ff", ink: "#2e1065", accent: "#7c3aed", btnText: "#ffffff", card: "#ffffff" },
  { bg: "#1a1325", ink: "#f3e8ff", accent: "#fb923c", btnText: "#1a1325", card: "#271c36" },
];

const LAYOUTS = [
  { key: "classic", name: "Classic" },
  { key: "split", name: "Split" },
  { key: "card", name: "Card" },
  { key: "bold", name: "Bold" },
  { key: "story", name: "Story" },
] as const;

export interface GeneratedTemplate {
  slug: string;
  name: string;
  category: string;
  topic: string;
  layout: string;
  minPlan: PlanTier;
  orderIndex: number;
  previewIcon: string;
  palette: (typeof PALETTES)[number];
  blocks: EditorBlock[];
  pageSettings: PageSettings;
  html: string;
  css: string;
}

export function buildAllTemplates(): GeneratedTemplate[] {
  const list: GeneratedTemplate[] = [];
  let idx = 0;

  for (let r = 0; r < LAYOUTS.length; r++) {
    for (let i = 0; i < TOPICS.length; i++) {
      const t = TOPICS[i];
      const layout = LAYOUTS[(i + r) % LAYOUTS.length];
      const palette = PALETTES[(i * 3 + r * 7) % PALETTES.length];
      const orderIndex = idx + 1;
      const minPlan: PlanTier =
        orderIndex <= 5 ? "FREE" : orderIndex <= 20 ? "STARTER" : orderIndex <= 50 ? "GROWTH" : "PRO";

      const isBold = layout.key === "bold";
      const bg = isBold ? palette.accent : palette.bg;
      const ink = isBold ? palette.btnText : palette.ink;
      const btnBg = isBold ? palette.btnText : palette.accent;
      const btnText = isBold ? palette.accent : palette.btnText;

      const blocks: EditorBlock[] = [
        { id: `b-${idx}-1`, kind: "eyebrow", props: { text: t.eyebrow, align: layout.key === "split" ? "left" : "center" } },
        { id: `b-${idx}-2`, kind: "heading", props: { text: t.title, align: layout.key === "split" ? "left" : "center" } },
        { id: `b-${idx}-3`, kind: "text", props: { text: t.desc, align: layout.key === "split" ? "left" : "center" } },
        { id: `b-${idx}-4`, kind: "bullets", props: { items: t.bullets } },
        {
          id: `b-${idx}-5`,
          kind: "join-button",
          props: {
            label: t.button,
            sublabel: "Request to join · Opens in Telegram",
            bgColor: btnBg,
            textColor: btnText,
          },
        },
      ];

      if (layout.key === "story") {
        blocks.push({
          id: `b-${idx}-steps`,
          kind: "columns",
          props: {
            cols: 3,
            items: [
              { title: "1. Tap the button", body: "Generate your unique invite link." },
              { title: "2. Send join request", body: "Request access inside Telegram." },
              { title: "3. Get approved", body: "Start learning with the community." },
            ],
          },
        });
      }

      if (t.disclaimer) {
        blocks.push({
          id: `b-${idx}-6`,
          kind: "text",
          props: {
            text: "Educational content only. Trading and investing involve risk; no returns are guaranteed. This is not financial advice.",
            align: "center",
            muted: true,
          },
        });
      }

      const pageSettings: PageSettings = {
        ...DEFAULT_PAGE_SETTINGS,
        backgroundColor: bg,
        textColor: ink,
        headingColor: ink,
        linkColor: palette.accent,
        seoTitle: `${t.name} · Official Telegram Community`,
        seoDescription: t.desc,
      };

      const { html, css } = renderBlocksToHtml(blocks, pageSettings, palette.card, layout.key);

      list.push({
        slug: `t-${t.key}-${layout.key}`,
        name: `${t.name} · ${layout.name}`,
        category: t.cat,
        topic: t.key,
        layout: layout.key,
        minPlan,
        orderIndex,
        previewIcon: t.icon,
        palette,
        blocks,
        pageSettings,
        html,
        css,
      });

      idx++;
    }
  }

  // 10 Pro Gaming & Community Templates (including exact Reference Designs 1 & 2)
  const avatarTealSvg =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#0d4657"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#g1)"/><circle cx="60" cy="60" r="54" fill="none" stroke="#38bdf8" stroke-width="4"/><path d="M38 66c0-14 10-24 22-24s22 10 22 24" fill="none" stroke="#67e8f9" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="62" r="4" fill="#fde047"/><circle cx="72" cy="62" r="4" fill="#fde047"/><path d="M46 78h28" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/></svg>`,
    );
  const avatarCrimsonSvg =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1f070d"/><stop offset="100%" stop-color="#450a18"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#g2)"/><circle cx="60" cy="60" r="54" fill="none" stroke="#fb7185" stroke-width="4"/><polygon points="60,26 70,50 96,52 76,70 82,95 60,82 38,95 44,70 24,52 50,50" fill="#f43f5e" opacity="0.9"/></svg>`,
    );

  const gamingSpecs: {
    slug: string;
    name: string;
    layout: string;
    minPlan: PlanTier;
    previewIcon: string;
    palette: { bg: string; ink: string; accent: string; btnText: string; card: string };
    pageSettings: PageSettings;
    blocks: EditorBlock[];
  }[] = [
    {
      slug: "t-gaming-teal-glass",
      name: "Deep Teal Glass · Gaming VIP",
      layout: "card",
      minPlan: "FREE",
      previewIcon: "gamepad",
      palette: { bg: "#082f3c", ink: "#ffffff", accent: "#22d3ee", btnText: "#ffffff", card: "rgba(255,255,255,0.06)" },
      pageSettings: {
        ...DEFAULT_PAGE_SETTINGS,
        fontFamily: "Inter",
        headingFamily: "Playfair Display",
        backgroundColor: "#082f3c",
        backgroundMode: "gradient",
        bgGradColor1: "#072a36",
        bgGradColor2: "#0e4d60",
        bgGradAngle: 180,
        textColor: "#e2e8f0",
        headingColor: "#ffffff",
        linkColor: "#38bdf8",
        cardStyle: "glass",
        bgPattern: "dots",
        seoTitle: "Official Gaming VIP · Join Telegram",
        seoDescription: "Instant access to daily gaming drops, tournaments, and community alerts.",
      },
      blocks: [
        {
          id: "g1-img",
          kind: "image",
          props: {
            src: avatarTealSvg,
            alt: "Channel Logo",
            borderRadius: 9999,
            maxWidth: 112,
            ringColor: "#22d3ee",
            align: "center",
          },
        },
        {
          id: "g1-h",
          kind: "heading",
          props: {
            text: "ARENA LOOTERS",
            headingLevel: "h1",
            fontFamily: "Playfair Display",
            fontSize: 32,
            fontWeight: "800",
            textColor: "#ffffff",
            align: "center",
          },
        },
        {
          id: "g1-btn",
          kind: "join-button",
          props: {
            label: "Join Now",
            sublabel: "",
            href: "",
            trackedTelegram: true,
            buttonWidth: "fill",
            borderRadius: 14,
            iconBefore: "Send",
            iconAfter: "",
            bgColor: "#22d3ee",
            bgGradient: "linear-gradient(90deg, #22d3ee 0%, #67e8f9 100%)",
            glowColor: "rgba(34, 211, 238, 0.45)",
            textColor: "#ffffff",
            align: "center",
          },
        },
        {
          id: "g1-foot",
          kind: "text",
          props: {
            text: "Official Gaming Community · Daily VIP Drops & Match Alerts",
            muted: true,
            textColor: "#94a3b8",
            align: "center",
          },
        },
      ],
    },
    {
      slug: "t-gaming-crimson-live",
      name: "Crimson Grid Live · Gaming",
      layout: "classic",
      minPlan: "FREE",
      previewIcon: "gamepad",
      palette: { bg: "#090507", ink: "#ffffff", accent: "#e11d48", btnText: "#ffffff", card: "#12070b" },
      pageSettings: {
        ...DEFAULT_PAGE_SETTINGS,
        fontFamily: "Inter",
        headingFamily: "Manrope",
        backgroundColor: "#090507",
        backgroundMode: "color",
        textColor: "#e4e4e7",
        headingColor: "#ffffff",
        linkColor: "#fb7185",
        cardStyle: "default",
        bgPattern: "grid",
        seoTitle: "Live Gaming Channel · Join Telegram",
        seoDescription: "Daily updates & alerts. 100% free to join.",
      },
      blocks: [
        {
          id: "g2-bar",
          kind: "eyebrow",
          props: {
            text: "Win With Arena",
            subtext: "Telegram channel",
            pillStyle: "live-bar",
            align: "center",
          },
        },
        {
          id: "g2-img",
          kind: "image",
          props: {
            src: avatarCrimsonSvg,
            alt: "Channel Avatar",
            borderRadius: 9999,
            maxWidth: 124,
            ringColor: "#f43f5e",
            align: "center",
          },
        },
        {
          id: "g2-h",
          kind: "heading",
          props: {
            text: "Win With Arena",
            headingLevel: "h1",
            fontSize: 38,
            fontWeight: "800",
            textColor: "#ffffff",
            align: "center",
          },
        },
        {
          id: "g2-sub",
          kind: "text",
          props: {
            text: "Daily updates & alerts. 100% free to join.",
            textColor: "#d4d4d8",
            align: "center",
          },
        },
        {
          id: "g2-btn",
          kind: "join-button",
          props: {
            label: "JOIN NOW",
            sublabel: "",
            href: "",
            trackedTelegram: true,
            buttonWidth: "fill",
            borderRadius: 14,
            iconBefore: "Send",
            iconAfter: "",
            bgColor: "#e11d48",
            bgGradient: "linear-gradient(90deg, #e11d48 0%, #f43f5e 100%)",
            glowColor: "rgba(244, 63, 94, 0.5)",
            textColor: "#ffffff",
            align: "center",
          },
        },
        {
          id: "g2-foot",
          kind: "text",
          props: {
            text: "Opens in Telegram · Free forever",
            muted: true,
            textColor: "#a1a1aa",
            align: "center",
          },
        },
      ],
    },
    ...(
      [
        {
          slug: "t-gaming-emerald-esports",
          name: "Emerald Cyber · Esports",
          minPlan: "STARTER" as PlanTier,
          bg1: "#041812",
          bg2: "#0a2e22",
          accent: "#10b981",
          glow: "rgba(16, 185, 129, 0.45)",
          btnText: "#042f2e",
          title: "PRO ESPORTS SCRIMS",
          sub: "Daily custom rooms, prize pools & verified squad slots.",
          bullets: ["Daily ₹10,000+ prize scrims", "Instant slot confirmation", "Anti-cheat verified lobbies"],
          cta: "Join Esports Room",
          pattern: "grid" as const,
          cardStyle: "glass" as const,
        },
        {
          slug: "t-gaming-royal-gold",
          name: "Royal Gold VIP · Gaming Club",
          minPlan: "STARTER" as PlanTier,
          bg1: "#0c0a09",
          bg2: "#1c1610",
          accent: "#eab308",
          glow: "rgba(234, 179, 8, 0.4)",
          btnText: "#1c1917",
          title: "ROYAL VIP CLUB",
          sub: "Exclusive member drops, bonus codes & private tournaments.",
          bullets: ["Verified daily bonus drops", "VIP private community", "24/7 admin support"],
          cta: "Claim VIP Access",
          pattern: "dots" as const,
          cardStyle: "glass" as const,
        },
        {
          slug: "t-gaming-violet-squad",
          name: "Violet Neon · Squad Hub",
          minPlan: "STARTER" as PlanTier,
          bg1: "#120a24",
          bg2: "#241147",
          accent: "#8b5cf6",
          glow: "rgba(139, 92, 246, 0.48)",
          btnText: "#ffffff",
          title: "NEON SQUAD ARENA",
          sub: "Find ranked teammates, strategy guides & live match streams.",
          bullets: ["Ranked LFG matchmaking", "Weekly creator giveaways", "Pro loadout breakdowns"],
          cta: "Join Neon Squad",
          pattern: "grid" as const,
          cardStyle: "dark-card" as const,
        },
        {
          slug: "t-gaming-cobalt-scrims",
          name: "Cobalt Arena · Pro Scrims",
          minPlan: "GROWTH" as PlanTier,
          bg1: "#071326",
          bg2: "#0f274a",
          accent: "#0ea5e9",
          glow: "rgba(14, 165, 233, 0.45)",
          btnText: "#ffffff",
          title: "COBALT PRO LEAGUE",
          sub: "Register your 4-man roster for tonight's live bracket.",
          bullets: ["Live points table updates", "Fast prize payouts", "Streamed finals"],
          cta: "Register Squad Free",
          pattern: "dots" as const,
          cardStyle: "glass" as const,
        },
        {
          slug: "t-gaming-inferno-mobile",
          name: "Inferno Orange · Battle Royale",
          minPlan: "GROWTH" as PlanTier,
          bg1: "#170e0b",
          bg2: "#2b160c",
          accent: "#ea580c",
          glow: "rgba(234, 88, 12, 0.48)",
          btnText: "#ffffff",
          title: "INFERNO ROYALE",
          sub: "BGMI & Free Fire daily custom rooms with instant entry.",
          bullets: ["Hourly custom lobbies", "Zero entry fee rooms", "Verified winners list"],
          cta: "Enter Custom Room",
          pattern: "grid" as const,
          cardStyle: "dark-card" as const,
        },
        {
          slug: "t-gaming-arctic-fantasy",
          name: "Arctic Frost · Fantasy League",
          minPlan: "GROWTH" as PlanTier,
          bg1: "#f1f5f9",
          bg2: "#e2e8f0",
          accent: "#0f766e",
          glow: "rgba(15, 118, 110, 0.25)",
          btnText: "#ffffff",
          title: "FANTASY PRO PICKS",
          sub: "Pre-match pitch reports, team combinations & live toss updates.",
          bullets: ["Toss & playing XI alerts", "Small & grand league combos", "100% free Telegram updates"],
          cta: "Get Match Updates",
          pattern: "none" as const,
          cardStyle: "default" as const,
        },
        {
          slug: "t-gaming-rose-stream",
          name: "Rose Velvet · Creator Stream",
          minPlan: "PRO" as PlanTier,
          bg1: "#1a0914",
          bg2: "#330f26",
          accent: "#f43f5e",
          glow: "rgba(244, 63, 94, 0.45)",
          btnText: "#ffffff",
          title: "STREAMER LOUNGE",
          sub: "Live stream notifications, subscriber games & giveaway drops.",
          bullets: ["Play live with creators", "Subscriber-only giveaways", "Discord & Telegram sync"],
          cta: "Join Creator Lounge",
          pattern: "dots" as const,
          cardStyle: "glass" as const,
        },
        {
          slug: "t-gaming-lime-loot",
          name: "Midnight Lime · Speedrun & Loot",
          minPlan: "PRO" as PlanTier,
          bg1: "#09110d",
          bg2: "#122119",
          accent: "#84cc16",
          glow: "rgba(132, 204, 22, 0.4)",
          btnText: "#0f172a",
          title: "LOOT & DROP ALERTS",
          sub: "Instant alerts for free game keys, skins & limited-time bundles.",
          bullets: ["Verified free game keys", "Skin & bundle tracker", "Zero spam, instant ping"],
          cta: "Get Instant Drops",
          pattern: "grid" as const,
          cardStyle: "dark-card" as const,
        },
      ] as const
    ).map((g) => {
      const isLight = g.bg1.startsWith("#f");
      const ink = isLight ? "#0f172a" : "#ffffff";
      const subInk = isLight ? "#475569" : "#cbd5e1";
      const ps: PageSettings = {
        ...DEFAULT_PAGE_SETTINGS,
        fontFamily: "Inter",
        headingFamily: "Manrope",
        backgroundColor: g.bg1,
        backgroundMode: "gradient",
        bgGradColor1: g.bg1,
        bgGradColor2: g.bg2,
        bgGradAngle: 165,
        textColor: subInk,
        headingColor: ink,
        linkColor: g.accent,
        cardStyle: g.cardStyle,
        bgPattern: g.pattern,
        seoTitle: `${g.title} · Official Telegram Community`,
        seoDescription: g.sub,
      };
      const blocks: EditorBlock[] = [
        { id: `${g.slug}-bar`, kind: "eyebrow", props: { text: `${g.title} · Telegram channel`, pillStyle: "live-bar", align: "center" } },
        { id: `${g.slug}-h`, kind: "heading", props: { text: g.title, headingLevel: "h1", fontSize: 36, fontWeight: "800", textColor: ink, align: "center" } },
        { id: `${g.slug}-txt`, kind: "text", props: { text: g.sub, textColor: subInk, align: "center" } },
        { id: `${g.slug}-bul`, kind: "bullets", props: { items: [...g.bullets] } },
        {
          id: `${g.slug}-btn`,
          kind: "join-button",
          props: {
            label: g.cta,
            sublabel: "Opens in Telegram · Free to join",
            href: "",
            trackedTelegram: true,
            buttonWidth: "fill",
            borderRadius: 14,
            iconBefore: "Send",
            iconAfter: "ArrowRight",
            bgColor: g.accent,
            glowColor: g.glow,
            textColor: g.btnText,
            align: "center",
          },
        },
      ];
      return {
        slug: g.slug,
        name: g.name,
        layout: g.cardStyle === "glass" ? "card" : "classic",
        minPlan: g.minPlan,
        previewIcon: "gamepad",
        palette: { bg: g.bg1, ink, accent: g.accent, btnText: g.btnText, card: isLight ? "#ffffff" : "rgba(255,255,255,0.05)" },
        pageSettings: ps,
        blocks,
      };
    }),
  ];

  for (const g of gamingSpecs) {
    const orderIndex = idx + 1;
    const { html, css } = renderBlocksToHtml(g.blocks, g.pageSettings, g.palette.card, g.layout);
    list.push({
      slug: g.slug,
      name: g.name,
      category: "Gaming",
      topic: "gaming",
      layout: g.layout,
      minPlan: g.minPlan,
      orderIndex,
      previewIcon: g.previewIcon,
      palette: g.palette,
      blocks: g.blocks,
      pageSettings: g.pageSettings,
      html,
      css,
    });
    idx++;
  }

  return list;
}

export function parseCustomHtmlForPublish(
  rawHtml: string,
  smartTrackingKey?: string,
  smartTrackingCode?: string,
): { html: string; css: string } {
  let doc = String(rawHtml || "");
  // Strip executable script tags for safe hosting; pp-track.js handles tracking
  doc = doc.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");

  // Rewrite Smart Tracking key/URL hrefs to data-pb-join="true"
  const candidates = new Set<string>();
  if (smartTrackingKey && smartTrackingKey.trim()) {
    candidates.add(smartTrackingKey.trim());
  }
  if (smartTrackingCode && smartTrackingCode.trim()) {
    const code = smartTrackingCode.trim();
    candidates.add(`/t/${code}`);
    const escapedCode = code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const urlRe = new RegExp(`href=(["'])https?://[^"']+/t/${escapedCode}\\1`, "gi");
    doc = doc.replace(urlRe, 'href="#join" data-pb-join="true"');
  }
  for (const val of candidates) {
    const escapedKey = val.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const attrRe = new RegExp(`href=(["'])${escapedKey}\\1`, "gi");
    doc = doc.replace(attrRe, 'href="#join" data-pb-join="true"');
  }

  // Extract <style> blocks into css
  const styles: string[] = [];
  doc = doc.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_m, inner) => {
    styles.push(String(inner || ""));
    return "";
  });

  // If full HTML document, extract <body> inner HTML
  const bodyMatch = doc.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = bodyMatch ? bodyMatch[1] : doc;

  return {
    html: bodyHtml.trim(),
    css: styles.join("\n").trim(),
  };
}

function escHtml(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]!);
}

export function renderBlocksToHtml(
  blocks: EditorBlock[],
  settings: Partial<PageSettings>,
  cardBg = "#ffffff",
  layout = "classic",
): { html: string; css: string } {
  const s = { ...DEFAULT_PAGE_SETTINGS, ...settings };
  const bg =
    s.backgroundMode === "gradient"
      ? `linear-gradient(${s.bgGradAngle}deg, ${s.bgGradColor1}, ${s.bgGradColor2})`
      : s.backgroundMode === "image" && s.backgroundImage
        ? `url("${escHtml(s.backgroundImage)}") center/cover no-repeat`
        : s.backgroundColor;

  const patternCss =
    s.bgPattern === "grid"
      ? `background-image: radial-gradient(circle at 50% 42%, rgba(225, 29, 72, 0.24) 0%, rgba(127, 29, 29, 0.08) 42%, transparent 72%), linear-gradient(rgba(225, 29, 72, 0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(225, 29, 72, 0.11) 1px, transparent 1px); background-size: 100% 100%, 34px 34px, 34px 34px;`
      : s.bgPattern === "dots"
        ? `background-image: radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.14) 0%, transparent 65%), radial-gradient(rgba(255, 255, 255, 0.35) 1px, transparent 1px); background-size: 100% 100%, 44px 44px;`
        : "";
  const isGlass = s.cardStyle === "glass";
  const isDarkCard = s.cardStyle === "dark-card";
  const cardBgCss = isGlass
    ? "rgba(255, 255, 255, 0.06)"
    : isDarkCard
      ? "rgba(15, 23, 42, 0.65)"
      : layout === "card"
        ? cardBg
        : "transparent";
  const cardBorderCss = isGlass
    ? "1px solid rgba(255, 255, 255, 0.14)"
    : isDarkCard
      ? "1px solid rgba(255, 255, 255, 0.1)"
      : "none";
  const cardBlurCss = isGlass || isDarkCard ? "backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);" : "";

  const css = `
    body { margin:0; font-family: "${escHtml(s.fontFamily)}", system-ui, sans-serif; font-size:${s.fontSize}px; line-height:${s.lineHeight}px; color:${s.textColor}; background:${bg}; }
    h1,h2,h3 { font-family: "${escHtml(s.headingFamily)}", system-ui, sans-serif; color:${s.headingColor}; margin:0 0 16px; line-height:1.15; }
    a { color:${s.linkColor}; }
    .pp-wrap { min-height:100vh; padding:40px 18px; display:flex; align-items:center; justify-content:center; box-sizing:border-box; color:${s.textColor}; background:${bg}; ${patternCss} }
    .pp-card { width:100%; max-width:${layout === "split" || layout === "story" ? "900px" : "480px"}; background:${cardBgCss}; border:${cardBorderCss}; ${cardBlurCss} border-radius:24px; padding:${layout === "card" || isGlass || isDarkCard ? "36px 26px" : "24px 12px"}; box-shadow:${layout === "card" || isGlass || isDarkCard ? "0 24px 60px -20px rgba(0,0,0,0.45)" : "none"}; text-align:center; }
    .pp-eyebrow { font-size:11px; font-weight:700; letter-spacing:2.4px; text-transform:uppercase; opacity:.8; margin-bottom:14px; }
    .pp-live-bar { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 14px; border-radius:16px; border:1px solid rgba(244,63,94,0.28); background:rgba(255,255,255,0.03); margin-bottom:26px; text-align:left; }
    .pp-live-left { display:flex; align-items:center; gap:10px; min-width:0; }
    .pp-live-badge { width:34px; height:34px; border-radius:10px; background:linear-gradient(135deg,#e11d48,#9f1239); display:flex; align-items:center; justify-content:center; color:#fff; flex-shrink:0; box-shadow:0 4px 14px rgba(225,29,72,0.4); }
    .pp-live-title { font-size:13px; font-weight:700; color:#fff; line-height:1.2; }
    .pp-live-sub { font-size:11px; color:rgba(255,255,255,0.58); display:flex; align-items:center; gap:4px; margin-top:2px; }
    .pp-live-dot { display:inline-flex; align-items:center; gap:6px; color:#4ade80; font-size:11px; font-weight:800; letter-spacing:0.8px; flex-shrink:0; }
    .pp-live-dot::before { content:""; width:8px; height:8px; border-radius:9999px; background:#4ade80; display:inline-block; box-shadow:0 0 8px #4ade80; }
    .pp-avatar-halo { display:inline-flex; padding:10px; border-radius:9999px; border:1px dashed rgba(244,63,94,0.45); box-shadow:0 0 42px rgba(225,29,72,0.22); }
    .pp-bullets { list-style:none; padding:0; margin:20px auto 28px; max-width:460px; text-align:left; }
    .pp-bullets li { padding:9px 14px; margin-bottom:8px; border-radius:10px; background:rgba(120,120,120,0.09); font-weight:600; }
    .pp-join-btn { display:inline-flex; flex-direction:column; align-items:center; justify-content:center; padding:16px 38px; border-radius:12px; font-weight:700; font-size:16px; text-decoration:none; cursor:pointer; transition:transform .15s ease, opacity .15s ease; border:none; }
    .pp-join-btn:hover { transform:translateY(-1px); opacity:.95; }
    .pp-join-sub { font-size:11px; font-weight:500; opacity:.8; margin-top:4px; }
    .pp-muted { font-size:11.5px; opacity:.6; margin-top:20px; }
    .pp-cols { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:14px; margin:22px 0; text-align:left; }
    .pp-col { padding:18px; border-radius:14px; background:rgba(120,120,120,0.07); border:1px solid rgba(120,120,120,0.16); }
    .pp-box { padding:24px; border-radius:14px; background:rgba(255,255,255,0.88); color:#18181b; border:1px solid rgba(0,0,0,0.08); margin:16px 0; text-align:left; }
    .pp-menu { display:flex; flex-wrap:wrap; justify-content:center; gap:20px; padding:12px 0; font-weight:600; font-size:14px; }
    .pp-countdown { display:inline-flex; gap:12px; margin:16px 0; }
    .pp-cd-box { padding:10px 14px; border-radius:12px; background:rgba(120,120,120,0.1); min-width:56px; }
    .pp-cd-num { font-size:22px; font-weight:800; }
    .pp-cd-lbl { font-size:10px; text-transform:uppercase; opacity:.7; }
    .pp-faq details { text-align:left; border-bottom:1px solid rgba(148,163,184,0.3); padding:12px 0; }
    .pp-faq summary { font-weight:600; cursor:pointer; }
    .pp-form { max-width:440px; margin:18px auto; text-align:left; padding:22px; border-radius:14px; background:#fff; color:#18181b; border:1px solid #e2e8f0; }
    .pp-form input { display:block; width:100%; box-sizing:border-box; padding:10px 12px; border:1px solid #cbd5e1; border-radius:8px; margin:6px 0 14px; }
    .pp-carousel { display:flex; overflow-x:auto; gap:14px; padding:10px 0; scroll-snap-type:x mandatory; }
    .pp-carousel figure { flex:0 0 82%; scroll-snap-align:center; margin:0; padding:16px; border-radius:14px; background:rgba(120,120,120,0.08); }
  `.trim();

  const inner = blocks
    .map((b) => {
      const p = b.props || {};
      switch (b.kind) {
        case "eyebrow":
          if (p.pillStyle === "live-bar") {
            const sub = String(p.subtext || "Telegram channel");
            const flameSvg = renderStudioIconSvg("Flame", 18, "#ffffff");
            const sendSvg = renderStudioIconSvg("Send", 11, "rgba(255,255,255,0.65)");
            return `<div class="pp-live-bar"><div class="pp-live-left"><div class="pp-live-badge">${flameSvg}</div><div><div class="pp-live-title">${escHtml(p.text)}</div><div class="pp-live-sub">${sendSvg}<span>${escHtml(sub)}</span></div></div></div><span class="pp-live-dot">LIVE</span></div>`;
          }
          return `<div class="pp-eyebrow" style="text-align:${escHtml(p.align || "center")}">${escHtml(p.text)}</div>`;
        case "heading": {
          const tag = ["h1", "h2", "h3", "h4", "h5", "h6"].includes(String(p.headingLevel || "h1"))
            ? String(p.headingLevel || "h1")
            : "h1";
          const fz = p.fontSize ? `${Number(p.fontSize)}px` : "clamp(30px,5vw,48px)";
          const fw = p.fontWeight ? `;font-weight:${escHtml(p.fontWeight)}` : "";
          const tc = p.textColor ? `;color:${escHtml(p.textColor)}` : "";
          const tt = p.textTransform ? `;text-transform:${escHtml(p.textTransform)}` : "";
          return `<${tag} style="font-size:${fz};text-align:${escHtml(p.align || "center")}${fw}${tc}${tt}">${escHtml(p.text)}</${tag}>`;
        }
        case "text": {
          const fz = p.fontSize ? `font-size:${Number(p.fontSize)}px;` : "";
          const fw = p.fontWeight ? `font-weight:${escHtml(p.fontWeight)};` : "";
          const tc = p.textColor ? `color:${escHtml(p.textColor)};` : "";
          const tt = p.textTransform ? `text-transform:${escHtml(p.textTransform)};` : "";
          return `<p class="${p.muted ? "pp-muted" : ""}" style="${fz}${fw}${tc}${tt}text-align:${escHtml(p.align || "center")};margin:0 0 18px;opacity:${p.muted ? "0.6" : "0.85"}">${escHtml(p.text)}</p>`;
        }
        case "bullets": {
          const items = Array.isArray(p.items) ? p.items : [];
          const listTag = p.listType === "ol" ? "ol" : "ul";
          return `<${listTag} class="pp-bullets">${items.map((it, idx) => `<li>${listTag === "ol" ? `${idx + 1}. ` : "✓ "}${escHtml(it)}</li>`).join("")}</${listTag}>`;
        }
        case "content-box":
          return `<div class="pp-box">${p.imageUrl ? `<img src="${escHtml(p.imageUrl)}" alt="" style="max-width:100%;border-radius:10px;margin-bottom:12px" />` : ""}<h3 style="margin:0 0 8px;color:#18181b">${escHtml(p.title || "Highlight")}</h3><p style="margin:0;opacity:.8">${escHtml(p.text || "")}</p></div>`;
        case "join-button":
        case "button": {
          const isTracked = b.kind === "join-button" ? p.trackedTelegram !== false : Boolean(p.trackedTelegram);
          const hrefVal = String(p.href || (isTracked ? "#join" : "#"));
          const targetAttr = p.newWindow ? ` target="_blank" rel="noopener noreferrer"` : "";
          const trackedAttr = isTracked ? ` data-pb-join="true"` : "";
          const iconBeforeSvg = p.iconBefore ? `${renderStudioIconSvg(String(p.iconBefore), 16, "currentColor")} ` : "";
          const iconAfterSvg = p.iconAfter !== "" ? ` ${renderStudioIconSvg(String(p.iconAfter ?? "ArrowRight"), 16, "currentColor")}` : "";
          const widthStyle = p.buttonWidth === "fill" ? "width:100%;box-sizing:border-box;" : "";
          const radStyle = p.borderRadius !== undefined ? `border-radius:${Number(p.borderRadius)}px;` : "";
          const bgStyle = p.bgGradient ? escHtml(p.bgGradient) : escHtml(p.bgColor || (b.kind === "join-button" ? "#ea580c" : "#18181b"));
          const glowStyle = p.glowColor ? `box-shadow:0 12px 32px -4px ${escHtml(p.glowColor)};` : "";
          return `<div style="margin:24px 0;text-align:${escHtml(p.align || "center")}"><a href="${escHtml(hrefVal)}"${targetAttr}${trackedAttr} class="pp-join-btn" style="${widthStyle}${radStyle}${glowStyle}background:${bgStyle};color:${escHtml(p.textColor || "#ffffff")}"><span style="display:inline-flex;align-items:center;gap:8px">${iconBeforeSvg}<span>${escHtml(p.label || (b.kind === "join-button" ? "Join Telegram Channel" : "Learn More"))}</span>${iconAfterSvg}</span>${p.sublabel ? `<span class="pp-join-sub">${escHtml(p.sublabel)}</span>` : ""}</a></div>`;
        }
        case "image": {
          if (!p.src) return "";
          const imgRad = p.borderRadius !== undefined ? `${Number(p.borderRadius)}px` : "16px";
          const imgMaxW = p.maxWidth ? `max-width:${Number(p.maxWidth)}px;width:100%;` : "max-width:100%;";
          const ringStyle = p.ringColor ? `border:3px solid ${escHtml(p.ringColor)};box-shadow:0 0 28px ${escHtml(p.ringColor)}55;` : "";
          const imgTag = `<img src="${escHtml(p.src)}" alt="${escHtml(p.alt || "")}" style="${imgMaxW}border-radius:${imgRad};height:auto;display:inline-block;${ringStyle}" />`;
          const wrapped = p.ringColor ? `<span class="pp-avatar-halo">${imgTag}</span>` : imgTag;
          return `<div style="margin:18px 0;text-align:${escHtml(p.align || "center")}">${wrapped}</div>`;
        }
        case "video":
          return p.src
            ? `<div style="margin:18px 0"><video controls src="${escHtml(p.src)}" style="width:100%;border-radius:14px"></video></div>`
            : "";
        case "audio":
          return p.src
            ? `<div style="margin:18px 0"><audio controls src="${escHtml(p.src)}" style="width:100%"></audio></div>`
            : "";
        case "icon":
          return `<div style="margin:14px 0;color:${escHtml(p.iconColor || "inherit")};text-align:${escHtml(p.align || "center")}">${renderStudioIconSvg(String(p.label || "Star"), Number(p.iconSize || 32), escHtml(p.iconColor || "currentColor"))}</div>`;
        case "carousel": {
          const slides = Array.isArray(p.slides) ? (p.slides as string[]) : ["Slide 1", "Slide 2", "Slide 3"];
          return `<div class="pp-carousel">${slides.map((sl) => `<figure><strong>${escHtml(sl)}</strong></figure>`).join("")}</div>`;
        }
        case "columns":
        case "row": {
          const cols = Array.isArray(p.items) ? (p.items as { title: string; body: string }[]) : [];
          return `<div class="pp-cols">${cols.map((c) => `<div class="pp-col"><strong style="display:block;margin-bottom:6px">${escHtml(c.title)}</strong><span style="font-size:13px;opacity:.8">${escHtml(c.body)}</span></div>`).join("")}</div>`;
        }
        case "section":
          return `<section class="pp-box"><h2 style="margin:0 0 8px;color:#18181b">${escHtml(p.title || "Section")}</h2><p style="margin:0;opacity:.8">${escHtml(p.text || "")}</p></section>`;
        case "form":
          return `<form class="pp-form" method="post" action="${escHtml(p.action || "#")}"><h3 style="margin:0 0 12px">${escHtml(p.title || "Stay in the loop")}</h3><label>Name<input type="text" name="name" placeholder="Your name" required></label><label>Email<input type="email" name="email" placeholder="you@example.com" required></label><button type="submit" class="pp-join-btn" style="width:100%;background:#ea580c;color:#fff">${escHtml(p.submitLabel || "Subscribe")}</button></form>`;
        case "form-input":
          return `<div style="max-width:440px;margin:10px auto;text-align:left"><label style="font-size:13px;font-weight:600">${escHtml(p.label || "Your answer")}<input type="text" placeholder="${escHtml(p.placeholder || "Enter answer")}" style="display:block;width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:8px;margin-top:6px"></label></div>`;
        case "checkbox":
          return `<label style="display:inline-flex;align-items:center;gap:8px;margin:10px 0;font-size:14px"><input type="checkbox"> <span>${escHtml(p.label || "I agree to receive updates.")}</span></label>`;
        case "social-links": {
          const links = Array.isArray(p.links) ? (p.links as { label: string; url: string }[]) : [{ label: "Telegram", url: "https://t.me" }];
          return `<div class="pp-menu">${links.map((l) => `<a href="${escHtml(l.url)}" target="_blank" rel="noopener">${escHtml(l.label)}</a>`).join("")}</div>`;
        }
        case "survey":
        case "questions": {
          const opts = Array.isArray(p.options) ? (p.options as string[]) : ["Beginner", "Intermediate", "Advanced"];
          return `<div class="pp-form"><strong style="display:block;margin-bottom:10px">${escHtml(p.question || "What best describes you?")}</strong>${opts.map((o) => `<label style="display:flex;align-items:center;gap:8px;margin:8px 0"><input type="radio" name="q_${escHtml(b.id)}" value="${escHtml(o)}"> <span>${escHtml(o)}</span></label>`).join("")}</div>`;
        }
        case "countdown":
          return `<div class="pp-countdown" data-pb-kind="countdown" data-pb-minutes="${Number(p.minutes || 15)}"><div class="pp-cd-box"><div class="pp-cd-num" data-cd-m>${String(Number(p.minutes || 15)).padStart(2, "0")}</div><div class="pp-cd-lbl">Min</div></div><div class="pp-cd-box"><div class="pp-cd-num" data-cd-s>00</div><div class="pp-cd-lbl">Sec</div></div></div>`;
        case "menu": {
          const items = Array.isArray(p.items) ? (p.items as { label: string; href: string }[]) : [{ label: "Home", href: "#home" }, { label: "About", href: "#about" }, { label: "Contact", href: "#contact" }];
          return `<nav class="pp-menu">${items.map((m) => `<a href="${escHtml(m.href)}">${escHtml(m.label)}</a>`).join("")}</nav>`;
        }
        case "faq": {
          const qs = Array.isArray(p.items) ? (p.items as { q: string; a: string }[]) : [];
          return `<div class="pp-faq">${qs.map((item) => `<details><summary>${escHtml(item.q)}</summary><p style="margin:8px 0 0;opacity:.8">${escHtml(item.a)}</p></details>`).join("")}</div>`;
        }
        case "divider":
          return `<hr style="width:${Number(p.lineWidth || 100)}%;border:0;border-top:${Number(p.lineThickness || 1)}px ${escHtml(p.lineStyle || "solid")} ${escHtml(p.lineColor || "rgba(148,163,184,0.3)")};margin:24px auto" />`;
        case "spacer":
          return `<div style="height:${Number(p.height || 24)}px"></div>`;
        case "raw-html":
          return `<div class="pp-raw">${String(p.html || "").replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")}</div>`;
        default:
          return "";
      }
    })
    .join("\n");

  const html = `<main class="pp-wrap"><section class="pp-card">${inner}</section></main>`;
  return { html, css };
}
