import { useMemo, useState } from "react";
import { SchemaTool } from "./SchemaTool";
import { Area, Field, Output, Stat } from "./ToolkitFields";
import {
  PageFrame,
  PageHead,
  Panel,
  Seg,
  btnClass,
} from "@/client/components/optic";
import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  analyseContent,
  buildHreflangTags,
  buildUtmUrl,
  displayUrl,
  isPathAllowed,
  snippetStatus,
  truncateSnippet,
  validateHreflang,
  type HreflangRow,
} from "@/shared/seo-toolkit";

type ToolId = "serp" | "schema" | "utm" | "robots" | "hreflang" | "content";

const TOOLS: { value: ToolId; label: string }[] = [
  { value: "serp", label: "SERP preview" },
  { value: "schema", label: "Schema" },
  { value: "utm", label: "UTM" },
  { value: "robots", label: "Robots.txt" },
  { value: "hreflang", label: "Hreflang" },
  { value: "content", label: "Content" },
];

export function ToolkitPage() {
  const [tool, setTool] = useState<ToolId>("serp");
  return (
    <PageFrame
      head={
        <PageHead
          title="SEO Toolkit"
          description="Free tools that run in your browser. They use no credits and send nothing to a server."
        />
      }
    >
      <div className="o-tk">
        <Seg
          label="Toolkit tool"
          options={TOOLS}
          value={tool}
          onChange={setTool}
          size="sm"
        />
        {tool === "serp" && <SerpTool />}
        {tool === "schema" && <SchemaTool />}
        {tool === "utm" && <UtmTool />}
        {tool === "robots" && <RobotsTool />}
        {tool === "hreflang" && <HreflangTool />}
        {tool === "content" && <ContentTool />}
      </div>
    </PageFrame>
  );
}

function SerpTool() {
  const [url, setUrl] = useState("https://example.com/blog/granny-flat-costs");
  const [title, setTitle] = useState(
    "Granny Flat Costs in Perth: 2026 Price Guide",
  );
  const [desc, setDesc] = useState(
    "See what a granny flat really costs in Perth, from design and approvals to build time, with examples and tips to save money.",
  );
  const [mobile, setMobile] = useState(false);
  const tStatus = snippetStatus(title, 30, TITLE_MAX);
  const dStatus = snippetStatus(desc, 70, DESCRIPTION_MAX);
  return (
    <Panel>
      <div className="o-tk-grid">
        <div className="o-tk-col">
          <Field label="Page URL" value={url} onChange={setUrl} />
          <Field
            label="Title tag"
            value={title}
            onChange={setTitle}
            count={{
              text: `${title.trim().length} / ${TITLE_MAX}`,
              status: tStatus,
            }}
          />
          <Area
            label="Meta description"
            value={desc}
            onChange={setDesc}
            rows={4}
            count={{
              text: `${desc.trim().length} / ${DESCRIPTION_MAX}`,
              status: dStatus,
            }}
          />
          <p className="o-tk-ok">
            {tStatus === "long" || dStatus === "long"
              ? "Google will likely cut this off. Shorten the highlighted field."
              : tStatus === "short" || dStatus === "short"
                ? "This is short. There is room to add the keyword and a reason to click."
                : "Lengths look good."}
          </p>
        </div>
        <div className="o-tk-col">
          <Seg
            label="Preview device"
            size="sm"
            value={mobile ? "m" : "d"}
            onChange={(v) => setMobile(v === "m")}
            options={[
              { value: "d", label: "Desktop" },
              { value: "m", label: "Mobile" },
            ]}
          />
          <div className="o-tk-serp" data-mobile={mobile}>
            <div className="o-tk-serp-url">
              {displayUrl(url) || "example.com"}
            </div>
            <h3 className="o-tk-serp-title">
              {truncateSnippet(title, TITLE_MAX) || "Your page title"}
            </h3>
            <p className="o-tk-serp-desc">
              {truncateSnippet(desc, DESCRIPTION_MAX) ||
                "Your meta description appears here."}
            </p>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function UtmTool() {
  const [v, setV] = useState({
    url: "",
    source: "",
    medium: "",
    campaign: "",
    term: "",
    content: "",
  });
  const set = (k: keyof typeof v) => (value: string) =>
    setV((p) => ({ ...p, [k]: value }));
  const out = buildUtmUrl(v);
  return (
    <Panel>
      <div className="o-tk-grid">
        <div className="o-tk-col">
          <Field
            label="Destination URL"
            value={v.url}
            onChange={set("url")}
            placeholder="https://example.com/offer"
          />
          <Field
            label="Source (required)"
            value={v.source}
            onChange={set("source")}
            placeholder="newsletter"
          />
          <Field
            label="Medium (required)"
            value={v.medium}
            onChange={set("medium")}
            placeholder="email"
          />
          <Field
            label="Campaign"
            value={v.campaign}
            onChange={set("campaign")}
            placeholder="spring_sale"
          />
          <Field
            label="Term (optional)"
            value={v.term}
            onChange={set("term")}
          />
          <Field
            label="Content (optional)"
            value={v.content}
            onChange={set("content")}
          />
        </div>
        <div className="o-tk-col">
          {out ? (
            <Output text={out} label="Tagged URL" />
          ) : (
            <p className="o-tk-ok">
              Enter a destination URL, a source and a medium to build the link.
              Values are lower-cased with underscores so reports stay clean.
            </p>
          )}
        </div>
      </div>
    </Panel>
  );
}

function RobotsTool() {
  const [txt, setTxt] = useState(
    "User-agent: *\nDisallow: /admin/\nAllow: /admin/help\n\nSitemap: https://example.com/sitemap.xml",
  );
  const [ua, setUa] = useState("Googlebot");
  const [path, setPath] = useState("/admin/settings");
  const result = isPathAllowed(txt, ua, path);
  return (
    <Panel>
      <div className="o-tk-grid">
        <div className="o-tk-col">
          <Area
            label="robots.txt contents"
            value={txt}
            onChange={setTxt}
            rows={12}
          />
        </div>
        <div className="o-tk-col">
          <Field label="User-agent" value={ua} onChange={setUa} />
          <Field label="URL path to test" value={path} onChange={setPath} />
          <p className="o-tk-ok" role="status">
            <b>{result.allowed ? "Allowed" : "Blocked"}</b>
            {result.matchedRule
              ? ` by ${result.matchedRule}`
              : " (no rule matches, so crawling is permitted)"}
          </p>
        </div>
      </div>
    </Panel>
  );
}

function HreflangTool() {
  const [rows, setRows] = useState<HreflangRow[]>([
    { lang: "en-AU", url: "" },
    { lang: "x-default", url: "" },
  ]);
  const problems = validateHreflang(rows);
  const tags = buildHreflangTags(rows);
  const update = (i: number, patch: Partial<HreflangRow>) =>
    setRows((p) => p.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <Panel>
      <div className="o-tk-grid">
        <div className="o-tk-col">
          {rows.map((row, i) => (
            <div className="o-tk-row" key={i}>
              <Field
                label="Language"
                value={row.lang}
                onChange={(v) => update(i, { lang: v })}
              />
              <Field
                label="URL"
                value={row.url}
                onChange={(v) => update(i, { url: v })}
              />
            </div>
          ))}
          <div>
            <button
              type="button"
              className={btnClass("secondary", "sm")}
              onClick={() => setRows((p) => [...p, { lang: "", url: "" }])}
            >
              Add language
            </button>
          </div>
        </div>
        <div className="o-tk-col">
          {problems.length > 0 ? (
            <ul className="o-tk-problems">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : (
            <p className="o-tk-ok">No problems found.</p>
          )}
          {tags && <Output text={tags} label="Hreflang tags" />}
        </div>
      </div>
    </Panel>
  );
}

function ContentTool() {
  const [text, setText] = useState("");
  const stats = useMemo(() => analyseContent(text), [text]);
  return (
    <Panel>
      <div className="o-tk-grid">
        <div className="o-tk-col">
          <Area
            label="Paste your draft"
            value={text}
            onChange={setText}
            rows={14}
            placeholder="Paste page copy to check length, readability and keyword use."
          />
        </div>
        <div className="o-tk-col">
          <div className="o-tk-stats">
            <Stat label="Words" value={stats.words} />
            <Stat label="Sentences" value={stats.sentences} />
            <Stat label="Read time" value={`${stats.readingMinutes} min`} />
            <Stat label={stats.fleschLabel} value={stats.fleschScore ?? "–"} />
          </div>
          {stats.topTerms.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th scope="col">Term</th>
                  <th scope="col">Uses</th>
                  <th scope="col">Density</th>
                </tr>
              </thead>
              <tbody>
                {stats.topTerms.map((t) => (
                  <tr key={t.term}>
                    <td>{t.term}</td>
                    <td>{t.count}</td>
                    <td>{t.density}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="o-tk-ok">Top terms appear here once you add text.</p>
          )}
        </div>
      </div>
    </Panel>
  );
}
