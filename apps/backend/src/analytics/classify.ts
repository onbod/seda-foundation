/**
 * Turns a request's user agent and referrer into the coarse categories stored
 * for analytics. Only the category is kept, never the raw user agent.
 */

/** Crawlers, link previews, monitoring and scripted clients: not counted. */
const BOT_RE =
  /bot|crawl|spider|slurp|scrap|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|whatsapp\/|telegrambot|monitor|uptime|curl|wget|python|axios|node-fetch|undici|go-http|java\/|okhttp|httpclient|postman|insomnia/i;

export function isBot(ua: string): boolean {
  return !ua || BOT_RE.test(ua);
}

export function deviceOf(ua: string): "desktop" | "mobile" | "tablet" {
  if (/iPad|Tablet|PlayBook|Silk|Kindle|(Android(?!.*Mobile))/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|iPod|Android|Opera Mini|IEMobile|BlackBerry/i.test(ua)) return "mobile";
  return "desktop";
}

export function browserOf(ua: string): string {
  if (/Edg(e|A|iOS)?\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/SamsungBrowser\//.test(ua)) return "Samsung Internet";
  if (/UCBrowser\//.test(ua)) return "UC Browser";
  if (/Firefox\/|FxiOS\//.test(ua)) return "Firefox";
  if (/Chrome\/|CriOS\//.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "Other";
}

export function osOf(ua: string): string {
  if (/Windows/.test(ua)) return "Windows";
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Mac OS X|Macintosh/.test(ua)) return "macOS";
  if (/Linux/.test(ua)) return "Linux";
  return "Other";
}

export const SOURCES = ["direct", "organic", "social", "referral", "email", "other"] as const;
export type Source = (typeof SOURCES)[number];

const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|ecosia|baidu|brave|startpage|qwant|ask)\./i;
const SOCIAL =
  /(^|\.)(facebook\.com|fb\.com|fb\.me|instagram\.com|t\.co|twitter\.com|x\.com|linkedin\.com|lnkd\.in|whatsapp\.com|wa\.me|youtube\.com|youtu\.be|tiktok\.com|reddit\.com|pinterest\.com|telegram\.org|t\.me|threads\.net|snapchat\.com)$/i;
const MAIL = /(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|mail\.yahoo\.com|mail\.proton\.me)$/i;

/**
 * Where a visit came from. Campaign tags (utm_medium / utm_source) win over the
 * referrer, because email and many apps send no referrer.
 */
export function sourceOf(referrerHost: string | null, utmMedium?: string, utmSource?: string): Source {
  const medium = (utmMedium ?? "").toLowerCase();
  const src = (utmSource ?? "").toLowerCase();
  if (medium === "email" || medium === "e-mail" || medium === "newsletter" || src === "newsletter") return "email";
  if (["social", "social-media", "social_media", "sm"].includes(medium)) return "social";
  if (["cpc", "ppc", "paid", "display", "banner", "affiliate"].includes(medium)) return "other";
  if (!referrerHost) return medium || src ? "other" : "direct";
  if (MAIL.test(referrerHost)) return "email";
  if (SEARCH.test(referrerHost)) return "organic";
  if (SOCIAL.test(referrerHost)) return "social";
  return "referral";
}

/** Host name of a referrer URL, or null when it's missing, invalid or this site itself. */
export function referrerHostOf(referrer: string | undefined, ownHost: string | undefined): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || (ownHost && host === ownHost.toLowerCase().replace(/^www\./, ""))) return null;
    return host.slice(0, 200);
  } catch {
    return null;
  }
}
