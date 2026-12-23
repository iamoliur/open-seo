import { describe, expect, it } from "vitest";
import {
  analyseContent,
  buildHreflangTags,
  buildJsonLd,
  buildUtmUrl,
  displayUrl,
  isPathAllowed,
  jsonLdScript,
  parseFaq,
  snippetStatus,
  truncateSnippet,
  validateHreflang,
} from "./seo-toolkit";

describe("snippet helpers", () => {
  it("grades length", () => {
    expect(snippetStatus("", 30, 60)).toBe("empty");
    expect(snippetStatus("short", 30, 60)).toBe("short");
    expect(snippetStatus("x".repeat(45), 30, 60)).toBe("good");
    expect(snippetStatus("x".repeat(61), 30, 60)).toBe("long");
  });
  it("truncates with an ellipsis and collapses whitespace", () => {
    expect(truncateSnippet("a  b", 10)).toBe("a b");
    expect(truncateSnippet("abcdefghij", 5)).toBe("abcd…");
  });
  it("formats the breadcrumb url", () => {
    expect(displayUrl("example.com/blog/post/")).toBe(
      "example.com › blog › post",
    );
    expect(displayUrl("")).toBe("");
  });
});

describe("buildUtmUrl", () => {
  it("adds normalised params and keeps existing ones", () => {
    const url = buildUtmUrl({
      url: "example.com/p?x=1",
      source: "News Letter",
      medium: "email",
      campaign: "Spring Sale",
    });
    expect(url).toBe(
      "https://example.com/p?x=1&utm_source=news_letter&utm_medium=email&utm_campaign=spring_sale",
    );
  });
  it("returns null when required fields are missing", () => {
    expect(
      buildUtmUrl({ url: "", source: "a", medium: "b", campaign: "c" }),
    ).toBeNull();
    expect(
      buildUtmUrl({ url: "a.com", source: "", medium: "b", campaign: "c" }),
    ).toBeNull();
  });
});

describe("json-ld", () => {
  it("drops empty fields", () => {
    const data = buildJsonLd("Organization", { name: "Acme", url: "" });
    expect(data).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Acme",
    });
  });
  it("builds FAQPage from Q/A blocks", () => {
    const faq = parseFaq("Q: One?\nA: Yes.\n\nQ: Two?\nA: No\nreally.");
    expect(faq).toEqual([
      { question: "One?", answer: "Yes." },
      { question: "Two?", answer: "No really." },
    ]);
    const data = buildJsonLd("FAQPage", { faq: "Q: One?\nA: Yes." });
    expect(JSON.stringify(data)).toContain('"@type":"Question"');
  });
  it("escapes < so values cannot close the script tag", () => {
    const out = jsonLdScript({ name: "</script><b>" });
    expect(out.match(/<\/script>/g)).toHaveLength(1);
  });
});

describe("isPathAllowed", () => {
  const robots = `User-agent: *\nDisallow: /private/\nAllow: /private/public\n\nUser-agent: Googlebot\nDisallow: /nogoogle$\n`;
  it("applies the longest matching rule", () => {
    expect(isPathAllowed(robots, "*", "/private/x").allowed).toBe(false);
    expect(isPathAllowed(robots, "*", "/private/public/a").allowed).toBe(true);
    expect(isPathAllowed(robots, "*", "/open").allowed).toBe(true);
  });
  it("prefers the specific agent group and honours $", () => {
    expect(isPathAllowed(robots, "Googlebot", "/nogoogle").allowed).toBe(false);
    expect(isPathAllowed(robots, "Googlebot", "/nogoogle/x").allowed).toBe(
      true,
    );
    expect(isPathAllowed(robots, "Googlebot", "/private/x").allowed).toBe(true);
  });
  it("allows everything with an empty file", () => {
    expect(isPathAllowed("", "*", "/a").allowed).toBe(true);
  });
});

describe("hreflang", () => {
  it("flags bad codes, duplicates and missing x-default", () => {
    const problems = validateHreflang([
      { lang: "en-au", url: "https://a.com/au" },
      { lang: "en-au", url: "nope" },
      { lang: "123", url: "https://a.com" },
    ]);
    expect(problems.some((p) => p.includes("more than once"))).toBe(true);
    expect(problems.some((p) => p.includes("x-default"))).toBe(true);
    expect(problems.some((p) => p.includes("not a valid"))).toBe(true);
    expect(problems.some((p) => p.includes("full URL"))).toBe(true);
  });
  it("is clean for a valid set", () => {
    const rows = [
      { lang: "en-AU", url: "https://a.com/au" },
      { lang: "x-default", url: "https://a.com" },
    ];
    expect(validateHreflang(rows)).toEqual([]);
    expect(buildHreflangTags(rows)).toContain('hreflang="x-default"');
  });
});

describe("analyseContent", () => {
  it("counts words and finds top terms", () => {
    const stats = analyseContent(
      "Granny flats add value. Granny flats are popular in Perth. Build a granny flat today.",
    );
    expect(stats.words).toBe(15);
    expect(stats.topTerms[0]?.term).toBe("granny");
    expect(stats.fleschScore).not.toBeNull();
  });
  it("handles empty text", () => {
    const stats = analyseContent("");
    expect(stats.words).toBe(0);
    expect(stats.fleschScore).toBeNull();
    expect(stats.readingMinutes).toBe(0);
  });
});
