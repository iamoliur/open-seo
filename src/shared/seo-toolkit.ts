/**
 * Pure helpers behind the SEO Toolkit page. No network, no DataForSEO credits:
 * everything here runs in the browser and is unit tested.
 */

// ---------- SERP snippet ----------

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

export type SnippetStatus = "empty" | "short" | "good" | "long";

export function snippetStatus(
  text: string,
  min: number,
  max: number,
): SnippetStatus {
  const length = text.trim().length;
  if (length === 0) return "empty";
  if (length < min) return "short";
  if (length > max) return "long";
  return "good";
}

export function truncateSnippet(text: string, max: number): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function displayUrl(input: string): string {
  const raw = input.trim();
  if (!raw) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const path = url.pathname.replace(/\/$/, "");
    const parts = path.split("/").filter(Boolean);
    return [url.host, ...parts].join(" › ");
  } catch {
    return raw;
  }
}

// ---------- UTM ----------

export type UtmInput = {
  url: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
};

const cleanUtm = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, "_");

export function buildUtmUrl(input: UtmInput): string | null {
  const raw = input.url.trim();
  if (!raw || !input.source.trim() || !input.medium.trim()) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const params: [string, string | undefined][] = [
    ["utm_source", input.source],
    ["utm_medium", input.medium],
    ["utm_campaign", input.campaign],
    ["utm_term", input.term],
    ["utm_content", input.content],
  ];
  for (const [key, value] of params) {
    if (value && value.trim()) url.searchParams.set(key, cleanUtm(value));
  }
  return url.toString();
}

// ---------- JSON-LD ----------

export type SchemaKind =
  | "Organization"
  | "LocalBusiness"
  | "FAQPage"
  | "Article";

export type SchemaFields = Record<string, string>;

const drop = (obj: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== undefined && v !== "" && v !== null,
    ),
  );

export function buildJsonLd(
  kind: SchemaKind,
  f: SchemaFields,
): Record<string, unknown> {
  const sameAs = (f.sameAs ?? "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  switch (kind) {
    case "Organization":
      return drop({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: f.name,
        url: f.url,
        logo: f.logo,
        sameAs: sameAs.length ? sameAs : undefined,
      });
    case "LocalBusiness":
      return drop({
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: f.name,
        url: f.url,
        telephone: f.telephone,
        priceRange: f.priceRange,
        address: drop({
          "@type": "PostalAddress",
          streetAddress: f.street,
          addressLocality: f.city,
          addressRegion: f.region,
          postalCode: f.postcode,
          addressCountry: f.country,
        }),
      });
    case "FAQPage":
      return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: parseFaq(f.faq ?? "").map((qa) => ({
          "@type": "Question",
          name: qa.question,
          acceptedAnswer: { "@type": "Answer", text: qa.answer },
        })),
      };
    case "Article":
      return drop({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: f.headline,
        author: f.author ? { "@type": "Person", name: f.author } : undefined,
        datePublished: f.datePublished,
        image: f.image,
        publisher: f.publisher
          ? { "@type": "Organization", name: f.publisher }
          : undefined,
      });
  }
}

/** "Q: ...\nA: ..." blocks, separated by blank lines. */
export function parseFaq(text: string): { question: string; answer: string }[] {
  const out: { question: string; answer: string }[] = [];
  for (const block of text.split(/\n\s*\n/)) {
    const q = /^\s*Q:\s*(.+)$/im.exec(block)?.[1]?.trim();
    const a = /^\s*A:\s*([\s\S]+)$/im.exec(block)?.[1]?.trim();
    if (q && a) out.push({ question: q, answer: a.replace(/\s*\n\s*/g, " ") });
  }
  return out;
}

export function jsonLdScript(data: Record<string, unknown>): string {
  // "<" is escaped so a value can never close the script tag.
  const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${json}\n</script>`;
}

// ---------- robots.txt ----------

type RobotsRule = { allow: boolean; path: string };
type RobotsGroup = { agents: string[]; rules: RobotsRule[] };

export function parseRobots(text: string): {
  groups: RobotsGroup[];
  sitemaps: string[];
} {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  let current: RobotsGroup | null = null;
  let lastWasAgent = false;
  for (const line of text.split(/\r?\n/)) {
    const stripped = line.replace(/#.*$/, "").trim();
    const idx = stripped.indexOf(":");
    if (idx < 0) continue;
    const key = stripped.slice(0, idx).trim().toLowerCase();
    const value = stripped.slice(idx + 1).trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (key === "sitemap" && value) sitemaps.push(value);
    else if ((key === "allow" || key === "disallow") && current)
      current.rules.push({ allow: key === "allow", path: value });
  }
  return { groups, sitemaps };
}

function ruleMatches(rulePath: string, path: string): number {
  // Returns match length, or -1. Supports * and a trailing $.
  if (rulePath === "") return -1;
  const anchored = rulePath.endsWith("$");
  const body = anchored ? rulePath.slice(0, -1) : rulePath;
  const regex = new RegExp(
    `^${body.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}${
      anchored ? "$" : ""
    }`,
  );
  return regex.test(path) ? body.length : -1;
}

export function isPathAllowed(
  robotsTxt: string,
  userAgent: string,
  path: string,
): { allowed: boolean; matchedRule: string | null } {
  const { groups } = parseRobots(robotsTxt);
  const ua = userAgent.trim().toLowerCase() || "*";
  const specific = groups.filter((g) =>
    g.agents.some((a) => a !== "*" && ua.includes(a)),
  );
  const applicable = specific.length
    ? specific
    : groups.filter((g) => g.agents.includes("*"));
  const normalised = path.startsWith("/") ? path : `/${path}`;
  let best: { len: number; allow: boolean; rule: string } | null = null;
  for (const rule of applicable.flatMap((g) => g.rules)) {
    const len = ruleMatches(rule.path, normalised);
    if (len < 0) continue;
    if (
      !best ||
      len > best.len ||
      (len === best.len && rule.allow && !best.allow)
    )
      best = { len, allow: rule.allow, rule: rule.path };
  }
  if (!best) return { allowed: true, matchedRule: null };
  return {
    allowed: best.allow,
    matchedRule: `${best.allow ? "Allow" : "Disallow"}: ${best.rule}`,
  };
}

// ---------- hreflang ----------

export type HreflangRow = { lang: string; url: string };

const LANG_RE = /^(x-default|[a-z]{2,3}(-[A-Za-z]{2,4})?)$/;

export function validateHreflang(rows: HreflangRow[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    if (!row.lang && !row.url) continue;
    if (!LANG_RE.test(row.lang))
      problems.push(`"${row.lang}" is not a valid language-region code.`);
    if (!/^https?:\/\/\S+$/i.test(row.url))
      problems.push(`"${row.url}" must be a full URL starting with http(s).`);
    if (seen.has(row.lang))
      problems.push(`"${row.lang}" appears more than once.`);
    seen.add(row.lang);
  }
  if (rows.some((r) => r.lang) && !seen.has("x-default"))
    problems.push("Add an x-default entry for visitors in other locales.");
  return problems;
}

export function buildHreflangTags(rows: HreflangRow[]): string {
  return rows
    .filter((r) => r.lang && r.url)
    .map(
      (r) =>
        `<link rel="alternate" hreflang="${r.lang}" href="${r.url.replace(
          /"/g,
          "&quot;",
        )}" />`,
    )
    .join("\n");
}

// ---------- content analysis ----------

const STOP_WORDS = new Set(
  "a an the and or but if then of to in on at by for with from as is are was were be been it its this that these those you your we our they their i he she not no do does did can will just so than too very".split(
    " ",
  ),
);

export type ContentStats = {
  words: number;
  sentences: number;
  characters: number;
  readingMinutes: number;
  fleschScore: number | null;
  fleschLabel: string;
  topTerms: { term: string; count: number; density: number }[];
};

function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "")
    .match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function fleschLabel(score: number): string {
  if (score >= 90) return "Very easy";
  if (score >= 70) return "Easy";
  if (score >= 60) return "Plain English";
  if (score >= 50) return "Fairly difficult";
  if (score >= 30) return "Difficult";
  return "Very difficult";
}

export function analyseContent(text: string, topN = 10): ContentStats {
  const words = text.toLowerCase().match(/[\p{L}\p{N}'’-]+/gu) ?? [];
  const sentences = text.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim()).length;
  const wordCount = words.length;
  let fleschScore: number | null = null;
  if (wordCount >= 5 && sentences > 0) {
    const syl = words.reduce((n, w) => n + syllables(w), 0);
    fleschScore = Math.round(
      206.835 - 1.015 * (wordCount / sentences) - 84.6 * (syl / wordCount),
    );
  }
  const counts = new Map<string, number>();
  for (const w of words) {
    const t = w.replace(/^['’-]+|['’-]+$/g, "");
    if (t.length < 3 || STOP_WORDS.has(t) || /^\d+$/.test(t)) continue;
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const entries = [...counts.entries()];
  // The array is ours alone, so sorting in place is safe (lib lacks toSorted).
  entries.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const topTerms = entries.slice(0, topN).map(([term, count]) => ({
    term,
    count,
    density: wordCount ? Math.round((count / wordCount) * 1000) / 10 : 0,
  }));
  return {
    words: wordCount,
    sentences,
    characters: text.length,
    readingMinutes: Math.max(wordCount ? 1 : 0, Math.round(wordCount / 230)),
    fleschScore,
    fleschLabel:
      fleschScore === null ? "Add more text" : fleschLabel(fleschScore),
    topTerms,
  };
}
