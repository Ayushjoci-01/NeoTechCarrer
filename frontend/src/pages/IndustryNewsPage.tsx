import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import {
  Bookmark,
  ExternalLink,
  Heart,
  Newspaper,
  RefreshCw,
  RotateCcw,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { normalizeExternalUrl } from "../lib/url";

type NewsCategory = "Tech" | "AI" | "Business" | "Industry" | "Stock Market";

interface NewsCardItem {
  id: string;
  category: NewsCategory;
  title: string;
  description: string;
  articleUrl: string;
}

interface DailyNewsCache {
  date: string;
  fetchedAt: number;
  source: "google" | "curated";
  items: NewsCardItem[];
}

const STORAGE_KEY = "neotech_daily_industry_news_v2";
const AUTO_REFRESH_MS = 15 * 60 * 1000; // Continuously refresh AI news every 15 minutes
const CATEGORIES: ("All" | NewsCategory)[] = ["All", "Tech", "AI", "Business", "Industry", "Stock Market"];

function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildArticleUrl(rawUrl: string | undefined, title: string): string {
  const safe = normalizeExternalUrl(rawUrl);
  if (safe) return safe;
  return `https://news.google.com/search?q=${encodeURIComponent(title)}`;
}

const FALLBACK_NEWS: NewsCardItem[] = [
  {
    id: "fb-1",
    category: "AI",
    title: "Next-Gen Multimodal AI Models Accelerate Enterprise Automation",
    description:
      "Leading technology companies rolled out faster, lower-cost reasoning models capable of processing real-time voice, vision, and structured data across cloud platforms.",
    articleUrl: "https://news.google.com/search?q=multimodal+AI+models+enterprise+automation",
  },
  {
    id: "fb-2",
    category: "Tech",
    title: "Semiconductor & Data Center Investments Surge Across Asia",
    description:
      "Chipmakers and hyperscale cloud providers announced multi-billion-dollar fabrication and AI data center expansions to meet rising global compute demand.",
    articleUrl: "https://news.google.com/search?q=semiconductor+data+center+investments+Asia",
  },
  {
    id: "fb-3",
    category: "Stock Market",
    title: "Tech & Banking Indices Rally on Strong Quarterly Revenue Growth",
    description:
      "Major equity benchmarks climbed steadily as large-cap IT, telecom, and financial stocks beat street revenue and margin estimates.",
    articleUrl: "https://news.google.com/search?q=tech+banking+stock+market+quarterly+growth",
  },
  {
    id: "fb-4",
    category: "Business",
    title: "Global SaaS & Fintech Firms Report Record Cross-Border Volume",
    description:
      "Enterprise software and digital payment leaders posted double-digit annual recurring revenue growth driven by B2B automation and API adoption.",
    articleUrl: "https://news.google.com/search?q=global+SaaS+fintech+revenue+growth",
  },
  {
    id: "fb-5",
    category: "Industry",
    title: "EV Battery & Clean Energy Manufacturing Hits New Output Milestones",
    description:
      "Industrial manufacturers expanded domestic lithium-ion cell production and solar grid storage capacity to support next-year clean energy targets.",
    articleUrl: "https://news.google.com/search?q=EV+battery+clean+energy+manufacturing",
  },
  {
    id: "fb-6",
    category: "AI",
    title: "Open-Weight AI Infrastructure Cuts Cloud Inference Latency",
    description:
      "New hardware-accelerated quantization techniques are helping software platforms cut AI inference costs by nearly half while improving response speed.",
    articleUrl: "https://news.google.com/search?q=open+weight+AI+inference+latency",
  },
];

function extractJsonArray(raw: string, groundingUrls: string[]): NewsCardItem[] {
  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) return [];

  const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Array<{
    title?: string;
    description?: string;
    category?: string;
    url?: string;
  }>;

  if (!Array.isArray(parsed)) return [];

  const validCats: NewsCategory[] = ["Tech", "AI", "Business", "Industry", "Stock Market"];
  return parsed
    .filter((item) => item?.title && item?.description)
    .slice(0, 12)
    .map((item, idx) => {
      const matchedCat =
        validCats.find((c) => c.toLowerCase() === (item.category || "").trim().toLowerCase()) ||
        "Tech";
      const title = String(item.title).trim();
      const candidateUrl = item.url || groundingUrls[idx];
      return {
        id: `news-${Date.now()}-${idx}`,
        category: matchedCat,
        title,
        description: String(item.description).trim(),
        articleUrl: buildArticleUrl(candidateUrl, title),
      };
    });
}

const CAT_GRADIENTS: Record<NewsCategory, string> = {
  Tech: "from-[#3B82F6]/30 via-[#101C36]/95 to-[#081022]/98",
  AI: "from-[#8B5CF6]/35 via-[#171535]/95 to-[#0B1124]/98",
  Business: "from-[#22D3EE]/28 via-[#0E1E32]/95 to-[#081222]/98",
  Industry: "from-[#EC4899]/28 via-[#24132F]/95 to-[#0B1124]/98",
  "Stock Market": "from-emerald-500/28 via-[#0D2124]/95 to-[#08121A]/98",
};

interface DraggableNewsCardProps {
  news: NewsCardItem;
  isTop: boolean;
  depth: number;
  isSaved: boolean;
  sourceLabel: string;
  todayKey: string;
  onSwipe: (dir: "left" | "right") => void;
  onToggleSave: () => void;
  onShare: () => void;
  onReadArticle: () => void;
}

function DraggableNewsCard({
  news,
  isTop,
  depth,
  isSaved,
  sourceLabel,
  todayKey,
  onSwipe,
  onToggleSave,
  onShare,
  onReadArticle,
}: DraggableNewsCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-260, 0, 260], [-15, 0, 15]);
  const rotateY = useTransform(x, [-260, 0, 260], [-12, 0, 12]);
  const likeOpacity = useTransform(x, [24, 110], [0, 1]);
  const passOpacity = useTransform(x, [-110, -24], [1, 0]);
  const upOpacity = useTransform(y, [-100, -26], [1, 0]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -105 && Math.abs(info.offset.x) < 90) {
      onReadArticle();
      return;
    }
    if (info.offset.x > 100 || info.velocity.x > 500) {
      onSwipe("right");
    } else if (info.offset.x < -100 || info.velocity.x < -500) {
      onSwipe("left");
    }
  };

  return (
    <motion.article
      style={
        isTop
          ? { x, y, rotate, rotateY, transformPerspective: 1100, zIndex: 20 }
          : { zIndex: 20 - depth, pointerEvents: "none" }
      }
      initial={{ scale: 0.92, opacity: 0, y: 20 }}
      animate={{
        scale: isTop ? 1 : 1 - depth * 0.05,
        y: isTop ? 0 : depth * 14,
        opacity: isTop ? 1 : Math.max(0.35, 1 - depth * 0.3),
      }}
      exit={{
        x: x.get() >= 0 ? 400 : -400,
        opacity: 0,
        rotate: x.get() >= 0 ? 20 : -20,
        transition: { duration: 0.26 },
      }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      drag={isTop}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.85}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileDrag={{ cursor: "grabbing" }}
      className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-br ${CAT_GRADIENTS[news.category]} p-6 sm:p-7 shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl select-none touch-none ${
        isTop ? "cursor-grab" : ""
      }`}
    >
      {isTop && (
        <>
          <motion.div
            style={{ opacity: likeOpacity }}
            className="pointer-events-none absolute top-7 left-5 z-30 -rotate-12 rounded-xl border-2 border-[#22D3EE] bg-[#082433]/85 px-4 py-1.5 text-base font-extrabold tracking-widest uppercase text-[#22D3EE]"
          >
            Save &amp; Like
          </motion.div>
          <motion.div
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute top-7 right-5 z-30 rotate-12 rounded-xl border-2 border-rose-400 bg-rose-950/85 px-4 py-1.5 text-base font-extrabold tracking-widest uppercase text-rose-300"
          >
            Skip
          </motion.div>
          <motion.div
            style={{ opacity: upOpacity }}
            className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 z-30 rounded-full border border-[#8B5CF6] bg-[#1D123D]/90 px-4 py-1 text-xs font-bold tracking-wider uppercase text-purple-200"
          >
            ↑ Read Full Article
          </motion.div>
        </>
      )}

      {/* Top Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-200">
          {news.category}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onToggleSave}
            aria-label={isSaved ? "Remove bookmark" : "Bookmark news"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
              isSaved
                ? "border-[#EC4899]/60 bg-[#EC4899]/25 text-pink-200"
                : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onShare}
            aria-label="Share news"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:border-[#22D3EE]/50 hover:text-[#22D3EE] transition"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="my-auto py-4">
        <h2 className="text-2xl sm:text-[1.6rem] font-extrabold leading-snug tracking-tight text-white">
          {news.title}
        </h2>
        <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-slate-200 line-clamp-4">
          {news.description}
        </p>
      </div>

      {/* Card Footer with Read Full Article redirect */}
      <div className="pt-3.5 border-t border-white/10 text-xs flex items-center justify-between gap-2">
        <span className="text-slate-400">
          {sourceLabel} · {todayKey}
        </span>
        <a
          href={news.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
          onPointerDown={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 font-semibold text-[#22D3EE] hover:underline"
        >
          Read Full Article <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </motion.article>
  );
}

async function fetchLiveFallbackNews(category: "All" | NewsCategory): Promise<NewsCardItem[]> {
  // Fetch live Google News RSS via rss2json for real, continuously updated daily headlines
  const topicMap: Record<NewsCategory, string> = {
    Tech: "TECHNOLOGY",
    AI: "TECHNOLOGY",
    Business: "BUSINESS",
    Industry: "BUSINESS",
    "Stock Market": "BUSINESS",
  };
  const topic = category === "All" ? "TECHNOLOGY" : topicMap[category];
  const rssUrl = `https://news.google.com/rss/headlines/section/topic/${topic}?hl=en-IN&gl=IN&ceid=IN:en`;
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

  const res = await fetch(endpoint);
  if (!res.ok) throw new Error("RSS fetch failed");
  const data = (await res.json()) as {
    status?: string;
    items?: Array<{ title?: string; description?: string; link?: string }>;
  };
  if (data.status !== "ok" || !Array.isArray(data.items) || data.items.length === 0) {
    throw new Error("No RSS items");
  }

  const cats: NewsCategory[] = ["Tech", "AI", "Business", "Industry", "Stock Market"];
  return data.items.slice(0, 12).map((item, idx) => {
    const cleanTitle = (item.title || "Industry Update").replace(/\s*-\s*[^-]+$/, "").trim();
    const rawDesc = (item.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const cleanDesc =
      rawDesc && rawDesc.length > 20
        ? rawDesc.slice(0, 180)
        : `Latest ${topic.toLowerCase()} coverage: ${cleanTitle}. Tap Read Full Article to open the complete story.`;
    const assignedCat =
      category !== "All"
        ? category
        : /ai|artificial intelligence|openai|gemini|llm/i.test(cleanTitle)
          ? "AI"
          : /stock|nifty|sensex|nasdaq|market|shares/i.test(cleanTitle)
            ? "Stock Market"
            : cats[idx % cats.length];

    return {
      id: `live-${Date.now()}-${idx}`,
      category: assignedCat,
      title: cleanTitle,
      description: cleanDesc,
      articleUrl: buildArticleUrl(item.link, cleanTitle),
    };
  });
}

export function IndustryNewsPage() {
  const todayKey = getTodayDateKey();
  const [items, setItems] = useState<NewsCardItem[]>([]);
  const [source, setSource] = useState<"google" | "curated">("google");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeCat, setActiveCat] = useState<"All" | NewsCategory>("All");
  const [statusNote, setStatusNote] = useState("");
  const [swipedIds, setSwipedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<Array<{ id: string; dir: "left" | "right" }>>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState("");

  const fetchDailyNews = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      setStatusNote("");

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const cached = JSON.parse(raw) as DailyNewsCache;
          const isExpired = cached.date !== todayKey || Date.now() - (cached.fetchedAt || 0) > AUTO_REFRESH_MS;
          if (isExpired) {
            localStorage.removeItem(STORAGE_KEY);
          } else if (!forceRefresh && Array.isArray(cached.items) && cached.items.length > 0) {
            setItems(cached.items);
            setSource(cached.source || "google");
            setLoading(false);
            return;
          }
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }

      const apiKey = (import.meta.env.VITE_GOOGLE_NEWS_API_KEY || "").trim();
      if (!apiKey) {
        setItems(FALLBACK_NEWS);
        setSource("curated");
        setStatusNote("Showing curated daily highlights (add VITE_GOOGLE_NEWS_API_KEY to enable live Google AI news).");
        setLoading(false);
        return;
      }

      try {
        const prompt = `Search today's latest breaking news (${todayKey}) strictly covering Technology, AI, Business, Industry, and Stock Market updates (no jobs or recruitment). Return ONLY a valid JSON array of 10 items where each object has: "category" ("Tech" | "AI" | "Business" | "Industry" | "Stock Market"), "title" (concise headline), "description" (1-2 sentence summary), and "url" (direct news article URL). No markdown or extra text.`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              tools: [{ google_search: {} }],
              generationConfig: { temperature: 0.5 },
            }),
          }
        );

        if (!res.ok) {
          throw new Error(`Google API responded with ${res.status}`);
        }

        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
            groundingMetadata?: {
              groundingChunks?: Array<{ web?: { uri?: string } }>;
            };
          }>;
        };

        const rawText =
          data.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("\n") || "";

        const groundingUrls =
          data.candidates?.[0]?.groundingMetadata?.groundingChunks
            ?.map((c) => c.web?.uri || "")
            .filter(Boolean) || [];

        const parsed = extractJsonArray(rawText, groundingUrls);
        if (parsed.length === 0) {
          throw new Error("Could not parse news cards from AI response");
        }

        const cache: DailyNewsCache = {
          date: todayKey,
          fetchedAt: Date.now(),
          source: "google",
          items: parsed,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
        setItems(parsed);
        setSource("google");
        setSwipedIds([]);
        setHistory([]);
      } catch {
        try {
          const liveRss = await fetchLiveFallbackNews(activeCat);
          const cache: DailyNewsCache = {
            date: todayKey,
            fetchedAt: Date.now(),
            source: "google",
            items: liveRss,
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
          setItems(liveRss);
          setSource("google");
        } catch {
          const cache: DailyNewsCache = {
            date: todayKey,
            fetchedAt: Date.now(),
            source: "curated",
            items: FALLBACK_NEWS,
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
          setItems(FALLBACK_NEWS);
          setSource("curated");
          setStatusNote("Showing today's curated tech, AI, business & market highlights.");
        }
      } finally {
        setLoading(false);
      }
    },
    [todayKey]
  );

  // Automatically fetch more fresh AI news so the swipe deck is infinite
  const fetchMoreNews = useCallback(async () => {
    if (loading || loadingMore) return;
    setLoadingMore(true);

    const apiKey = (import.meta.env.VITE_GOOGLE_NEWS_API_KEY || "").trim();
    const existingTitles = new Set(items.map((i) => i.title.toLowerCase()));

    try {
      if (!apiKey) throw new Error("No API key");

      const excludeList = items
        .slice(0, 15)
        .map((i) => i.title)
        .join(" | ");
      const focusCat = activeCat === "All" ? "Technology, AI, Business, Industry, and Stock Market" : activeCat;
      const prompt = `Search today's latest news (${todayKey}) strictly about ${focusCat} (no jobs or recruitment). Provide 8 NEW stories NOT in this list: [${excludeList}]. Return ONLY a valid JSON array where each object has: "category" ("Tech" | "AI" | "Business" | "Industry" | "Stock Market"), "title" (concise headline), "description" (1-2 sentence summary), and "url" (article URL).`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0.7 },
          }),
        }
      );

      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
          groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string } }> };
        }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("\n") || "";
      const groundingUrls =
        data.candidates?.[0]?.groundingMetadata?.groundingChunks
          ?.map((c) => c.web?.uri || "")
          .filter(Boolean) || [];

      const parsed = extractJsonArray(rawText, groundingUrls).filter(
        (n) => !existingTitles.has(n.title.toLowerCase())
      );

      if (parsed.length > 0) {
        setItems((prev) => {
          const next = [...prev, ...parsed];
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ date: todayKey, fetchedAt: Date.now(), source: "google", items: next })
          );
          return next;
        });
        setSource("google");
        setLoadingMore(false);
        return;
      }
      throw new Error("Empty batch");
    } catch {
      // Infinite fallback: re-queue day-rotated fallback cards with fresh unique IDs so deck never ends
      const daySeed = Number(todayKey.replace(/-/g, "")) % FALLBACK_NEWS.length;
      const rotated = [...FALLBACK_NEWS.slice(daySeed), ...FALLBACK_NEWS.slice(0, daySeed)].map(
        (f, idx) => ({
          ...f,
          id: `inf-${Date.now()}-${idx}`,
        })
      );
      setItems((prev) => [...prev, ...rotated]);
    } finally {
      setLoadingMore(false);
    }
  }, [loading, loadingMore, items, activeCat, todayKey]);

  // Initial fetch + continuous AI auto-refresh every 15 minutes + midnight daily reset
  useEffect(() => {
    fetchDailyNews(false);
    const intervalId = window.setInterval(() => {
      fetchDailyNews(true);
    }, AUTO_REFRESH_MS);
    return () => window.clearInterval(intervalId);
  }, [fetchDailyNews]);

  const filtered = useMemo(() => {
    return items
      .filter((item) => (activeCat === "All" ? true : item.category === activeCat))
      .filter((item) => (showSavedOnly ? savedIds.includes(item.id) : !swipedIds.includes(item.id)));
  }, [items, activeCat, showSavedOnly, savedIds, swipedIds]);

  // Trigger infinite loading automatically when 2 or fewer cards remain
  useEffect(() => {
    if (!loading && !showSavedOnly && filtered.length <= 2) {
      fetchMoreNews();
    }
  }, [loading, showSavedOnly, filtered.length, fetchMoreNews]);

  const topNews = filtered[0] ?? null;

  // Generate 1 brand-new AI news card on every swipe
  const generateOneAiNews = useCallback(
    async (currentItems: NewsCardItem[]) => {
      const apiKey = (import.meta.env.VITE_GOOGLE_NEWS_API_KEY || "").trim();
      if (!apiKey) return;

      try {
        const existingTitles = new Set(currentItems.map((i) => i.title.toLowerCase()));
        const excludeList = currentItems
          .slice(-12)
          .map((i) => i.title)
          .join(" | ");
        const focusCat =
          activeCat === "All"
            ? "Technology, AI, Business, Industry, or Stock Market"
            : activeCat;
        const prompt = `Search today's latest breaking news (${todayKey}) about ${focusCat} (no jobs or recruitment). Return ONLY a valid JSON array with 1 brand-new story NOT in [${excludeList}]: [{"category":"Tech"|"AI"|"Business"|"Industry"|"Stock Market","title":"...","description":"...","url":"..."}]`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              tools: [{ google_search: {} }],
              generationConfig: { temperature: 0.8 },
            }),
          }
        );

        if (!res.ok) return;
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
            groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string } }> };
          }>;
        };
        const rawText = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("\n") || "";
        const groundingUrls =
          data.candidates?.[0]?.groundingMetadata?.groundingChunks
            ?.map((c) => c.web?.uri || "")
            .filter(Boolean) || [];

        const parsed = extractJsonArray(rawText, groundingUrls).filter(
          (n) => !existingTitles.has(n.title.toLowerCase())
        );

        if (parsed.length > 0) {
          setItems((prev) => {
            const next = [...prev, parsed[0]];
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({ date: todayKey, fetchedAt: Date.now(), source: "google", items: next })
            );
            return next;
          });
          setSource("google");
        }
      } catch {
        // silent fallback; batch loader keeps deck populated
      }
    },
    [activeCat, todayKey]
  );

  const handleSwipe = useCallback(
    (news: NewsCardItem, dir: "left" | "right") => {
      setSwipedIds((prev) => (prev.includes(news.id) ? prev : [...prev, news.id]));
      if (dir === "right") {
        setSavedIds((prev) => (prev.includes(news.id) ? prev : [news.id, ...prev]));
      }
      setHistory((prev) => [{ id: news.id, dir }, ...prev].slice(0, 30));
      generateOneAiNews(items);
    },
    [generateOneAiNews, items]
  );

  const handleUndo = () => {
    if (history.length === 0) return;
    const [last, ...rest] = history;
    setHistory(rest);
    setSwipedIds((prev) => prev.filter((id) => id !== last.id));
    if (last.dir === "right") {
      setSavedIds((prev) => prev.filter((id) => id !== last.id));
    }
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [id, ...prev]));
  };

  const openFullArticle = (news: NewsCardItem) => {
    window.open(news.articleUrl, "_blank", "noopener,noreferrer");
  };

  const handleShare = async (news: NewsCardItem) => {
    const text = `[${news.category}] ${news.title}\n${news.description}\n${news.articleUrl}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: news.title, text, url: news.articleUrl });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBanner("News link copied to clipboard!");
      window.setTimeout(() => setCopiedBanner(""), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showSavedOnly || !topNews) return;
      if (e.key === "ArrowRight") handleSwipe(topNews, "right");
      if (e.key === "ArrowLeft") handleSwipe(topNews, "left");
      if (e.key === "ArrowUp") openFullArticle(topNews);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topNews, showSavedOnly, handleSwipe]);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/35 px-3 py-1 text-xs font-semibold text-cyan-200 mb-2">
            <Newspaper className="h-3.5 w-3.5" /> Live AI Updates · {todayKey}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Industry News</h1>
          <p className="text-sm text-slate-400 mt-1">
            Continuously updated AI feed on Tech, AI, Business, Industry &amp; Stock Market.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSavedOnly((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
              showSavedOnly
                ? "border-[#EC4899]/60 bg-[#EC4899]/20 text-pink-200"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved ({savedIds.length})
          </button>

          <button
            type="button"
            onClick={() => fetchDailyNews(true)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-60 transition shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#22D3EE] ${loading ? "animate-spin" : ""}`} />
            {loading ? "Fetching AI News…" : "Fetch Fresh AI News"}
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCat(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
              activeCat === cat
                ? "gradient-bg border-transparent text-white shadow-lg"
                : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {statusNote && (
        <div className="mb-5 flex items-center gap-2 rounded-2xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-4 py-2.5 text-xs text-purple-200">
          <Sparkles className="h-4 w-4 text-[#22D3EE] shrink-0" />
          <span>{statusNote}</span>
        </div>
      )}

      {copiedBanner && (
        <div className="mb-5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 text-center">
          {copiedBanner}
        </div>
      )}

      {loading ? (
        <div className="mx-auto h-[420px] max-w-[440px] glass rounded-[28px] p-7 animate-pulse flex flex-col justify-between">
          <div className="h-6 w-24 rounded-full bg-white/10" />
          <div className="space-y-3">
            <div className="h-7 w-4/5 rounded bg-white/10" />
            <div className="h-20 w-full rounded bg-white/5" />
          </div>
          <div className="h-4 w-full rounded bg-white/5" />
        </div>
      ) : showSavedOnly ? (
        filtered.length === 0 ? (
          <div className="glass rounded-3xl p-10 text-center text-slate-400">
            <Bookmark className="h-9 w-9 mx-auto mb-3 text-[#EC4899]" />
            <p className="text-sm">No saved news yet. Swipe right on any card to save it!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((news) => (
              <article
                key={news.id}
                className="glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                      {news.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSave(news.id)}
                      className="text-pink-300 hover:text-rose-300 text-xs font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                  <h2 className="mt-3 text-lg font-bold leading-snug text-white">{news.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{news.description}</p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <a
                    href={news.articleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#22D3EE] hover:underline"
                  >
                    Read Full Article <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleShare(news)}
                    className="text-slate-400 hover:text-white"
                    aria-label="Share news"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-3 mb-4 text-xs">
            <span className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/12 px-3 py-1 font-semibold text-pink-200">
              {savedIds.length} Saved
            </span>
            <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-slate-300">
              {loadingMore ? "Loading fresh AI news…" : `${filtered.length} Queued · Infinite`}
            </span>
          </div>

          <div
            className="relative w-full max-w-[440px] shrink-0"
            style={{ height: "450px", minHeight: "450px" }}
          >
            {filtered.length === 0 ? (
              <div className="glass flex h-full flex-col items-center justify-center rounded-[28px] p-8 text-center">
                <Sparkles className="h-10 w-10 text-[#22D3EE] mb-3" />
                <h2 className="text-xl font-bold text-white">You’re all caught up!</h2>
                <p className="mt-2 text-sm text-slate-400 max-w-xs">
                  Fetch fresh AI news now or replay today’s cards.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUndo}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium hover:bg-white/10"
                    >
                      <RotateCcw className="h-4 w-4" /> Undo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => fetchDailyNews(true)}
                    className="gradient-bg rounded-full px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Load Fresh AI News
                  </button>
                </div>
              </div>
            ) : (
              <AnimatePresence>
                {filtered
                  .slice(0, 3)
                  .reverse()
                  .map((news, idx, arr) => {
                    const isTop = idx === arr.length - 1;
                    const depth = arr.length - 1 - idx;
                    return (
                      <DraggableNewsCard
                        key={news.id}
                        news={news}
                        isTop={isTop}
                        depth={depth}
                        isSaved={savedIds.includes(news.id)}
                        sourceLabel={source === "google" ? "Live Google AI" : "Daily Digest"}
                        todayKey={todayKey}
                        onSwipe={(dir) => handleSwipe(news, dir)}
                        onToggleSave={() => toggleSave(news.id)}
                        onShare={() => handleShare(news)}
                        onReadArticle={() => openFullArticle(news)}
                      />
                    );
                  })}
              </AnimatePresence>
            )}
          </div>

          {/* Left / Right Swipe Action Buttons */}
          <div className="mt-8 flex items-center justify-center gap-4 sm:gap-5">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleUndo}
              aria-label="Undo last swipe"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/35 bg-amber-400/10 text-amber-200 hover:scale-105 disabled:opacity-35 transition"
            >
              <RotateCcw className="h-5 w-5" />
            </button>

            <button
              type="button"
              disabled={!topNews}
              onClick={() => topNews && handleSwipe(topNews, "left")}
              aria-label="Skip news"
              className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-rose-400/50 bg-rose-500/12 text-rose-300 hover:scale-108 hover:bg-rose-500/20 disabled:opacity-35 transition"
            >
              <X className="h-8 w-8" />
            </button>

            <button
              type="button"
              disabled={!topNews}
              onClick={() => topNews && handleSwipe(topNews, "right")}
              aria-label="Like and save news"
              className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#22D3EE]/75 bg-[#22D3EE]/18 text-[#22D3EE] neon-glow-cyan hover:scale-108 hover:bg-[#22D3EE]/28 disabled:opacity-35 transition"
            >
              <Heart className="h-8 w-8 fill-[#22D3EE]/30" />
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-400 text-center">
            Drag or use keys: <strong className="text-slate-200">← Skip</strong> ·{" "}
            <strong className="text-slate-200">→ Save &amp; Like</strong> ·{" "}
            <strong className="text-slate-200">↑ Read Full Article</strong>
          </p>
        </div>
      )}
    </div>
  );
}
