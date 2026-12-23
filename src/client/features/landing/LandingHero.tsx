import { useId, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  displayUrl,
  snippetStatus,
  truncateSnippet,
} from "@/shared/seo-toolkit";

// Twelve bars, climbing. Heights are fixed so the first paint never shifts.
const SKYLINE = [14, 22, 18, 30, 26, 38, 34, 48, 44, 62, 70, 92];

export function LandingHero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="lp-hero" aria-labelledby="lp-h1">
      <div className="lp-wrap">
        <p className="lp-eyebrow">
          SEO workbench for people who run many sites
        </p>
        <h1 id="lp-h1" className="lp-h1">
          Find the keywords.
          <br />
          Fix the site.
          <br />
          Watch it <span className="lp-ember">climb.</span>
        </h1>
        <div className="lp-hero-row">
          <div className="lp-hero-copy">
            <p className="lp-lede">
              Ranksmith puts keyword research, rank tracking, site audits and AI
              search visibility in one workspace, with a project for every site
              you look after.
            </p>
            <div className="lp-cta-row">
              <Link
                to={signedIn ? "/app" : "/sign-in"}
                className="lp-btn lp-btn-primary"
              >
                {signedIn ? "Open your workspace" : "Sign in to Ranksmith"}
              </Link>
              <a href="#workbench" className="lp-btn lp-btn-ghost">
                See what is inside
              </a>
            </div>
          </div>
          <SerpTry />
        </div>
      </div>
      <div className="lp-skyline" aria-hidden>
        {SKYLINE.map((h, i) => (
          <span
            key={h + String(i)}
            className="lp-bar"
            data-hot={i === SKYLINE.length - 1 || undefined}
            style={{ height: `${h}%`, animationDelay: `${i * 55}ms` }}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * A working tool, not a screenshot: type a title and description and see the
 * Google snippet. It is the same logic as the SEO Toolkit inside the app, and
 * it runs entirely in the browser.
 */
function SerpTry() {
  const id = useId();
  const [title, setTitle] = useState("Granny Flat Costs in Perth: 2026 Guide");
  const [desc, setDesc] = useState(
    "What a granny flat really costs in Perth, from design and approvals to build time, with ways to save.",
  );
  const tStatus = snippetStatus(title, 30, TITLE_MAX);
  const dStatus = snippetStatus(desc, 70, DESCRIPTION_MAX);
  return (
    <aside className="lp-try" aria-label="Try the SERP preview">
      <div className="lp-try-head">
        <span className="lp-mono">Try it · SERP preview</span>
        <span className="lp-mono lp-dim">runs in your browser</span>
      </div>
      <div className="lp-serp">
        <div className="lp-serp-url">
          {displayUrl("example.com/granny-flat-costs")}
        </div>
        <div className="lp-serp-title">
          {truncateSnippet(title, TITLE_MAX) || "Your page title"}
        </div>
        <div className="lp-serp-desc">
          {truncateSnippet(desc, DESCRIPTION_MAX) ||
            "Your meta description appears here."}
        </div>
      </div>
      <label className="lp-field" htmlFor={`${id}-t`}>
        <span>
          Title <Count n={title.trim().length} max={TITLE_MAX} s={tStatus} />
        </span>
        <input
          id={`${id}-t`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
      </label>
      <label className="lp-field" htmlFor={`${id}-d`}>
        <span>
          Description{" "}
          <Count n={desc.trim().length} max={DESCRIPTION_MAX} s={dStatus} />
        </span>
        <textarea
          id={`${id}-d`}
          rows={3}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
      </label>
    </aside>
  );
}

function Count({
  n,
  max,
  s,
}: {
  n: number;
  max: number;
  s: ReturnType<typeof snippetStatus>;
}) {
  return (
    <span className="lp-count" data-status={s}>
      {n} / {max}
    </span>
  );
}
