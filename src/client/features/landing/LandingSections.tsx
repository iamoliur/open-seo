import { Link } from "@tanstack/react-router";
import { BrandMark } from "@/client/components/Wordmark";

const WORKBENCH = [
  {
    name: "Keyword research",
    body: "Volume, difficulty, intent and SERP features for any seed term, with the questions people ask around it. Save the good ones into lists.",
  },
  {
    name: "Rank tracking",
    body: "Track the terms that matter in Google and on Google Maps, by location and device, and see movement over time instead of a single snapshot.",
  },
  {
    name: "Site audits",
    body: "Crawl a site and get a ranked list of what is broken: dead links, missing tags, redirect chains, indexability problems.",
  },
  {
    name: "Backlinks and domains",
    body: "Look at any domain: who links to it, what it ranks for and which pages carry it. Use it on competitors and on your own clients.",
  },
  {
    name: "AI search visibility",
    body: "Check whether AI assistants name your brand and cite your pages for the prompts your customers actually use.",
  },
  {
    name: "Search Console",
    body: "Connect Google Search Console to see real queries, clicks and pages next to the research data, in the same project.",
  },
  {
    name: "Reports",
    body: "Turn a project into a shareable report you can send to a client with a link, without exporting screenshots.",
  },
  {
    name: "Agent and MCP",
    body: "Ask questions in plain English, or connect Ranksmith to Claude and other agents so they can work with your projects.",
  },
] as const;

const TOOLS = [
  [
    "SERP preview",
    "See the Google snippet, desktop and mobile, with length checks.",
  ],
  ["Schema generator", "Organization, LocalBusiness, FAQ and Article JSON-LD."],
  ["UTM builder", "Clean, consistent campaign links."],
  [
    "Robots.txt tester",
    "Can this crawler fetch this path? Longest-match rules.",
  ],
  ["Hreflang builder", "Generate tags and catch a missing x-default."],
  ["Content analyser", "Word count, reading time, readability, top terms."],
] as const;

const FAQ = [
  [
    "Who is Ranksmith for?",
    "Freelancers, in-house teams and agencies that look after several sites. Every site is its own project, so keywords, audits and reports never get mixed up.",
  ],
  [
    "Where does the data come from?",
    "Keyword, ranking and backlink data comes from DataForSEO. Search performance comes from your own Google Search Console. Ranksmith does not invent numbers.",
  ],
  [
    "Does the SEO Toolkit cost credits?",
    "No. The toolkit runs in your browser and sends nothing to a server. Only live data lookups use credits.",
  ],
  [
    "Can I self-host it?",
    "Yes. Ranksmith is open source and deploys to your own Cloudflare account, so your projects and keys stay with you.",
  ],
] as const;

export function Workbench() {
  return (
    <section id="workbench" className="lp-section" aria-labelledby="lp-wb">
      <div className="lp-wrap lp-split">
        <div className="lp-split-head">
          <p className="lp-eyebrow">The workbench</p>
          <h2 id="lp-wb" className="lp-h2">
            Everything one site needs, in one place.
          </h2>
          <p className="lp-muted">
            No stack of tabs and exports. Research, tracking and fixing share a
            project, so what you learn in one place shows up in the next.
          </p>
        </div>
        <ol className="lp-ledger">
          {WORKBENCH.map((item, i) => (
            <li key={item.name} className="lp-row">
              <span className="lp-mono lp-dim">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="lp-h3">{item.name}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Agencies() {
  return (
    <section className="lp-section lp-inverse" aria-labelledby="lp-ag">
      <div className="lp-wrap">
        <p className="lp-eyebrow">Run more than one site</p>
        <h2 id="lp-ag" className="lp-h2 lp-h2-wide">
          One login. A project for every client.
        </h2>
        <div className="lp-trio">
          <div>
            <h3 className="lp-h3">Separate by default</h3>
            <p>
              Each project keeps its own domains, keywords, audits and reports.
              Switch between them from the sidebar.
            </p>
          </div>
          <div>
            <h3 className="lp-h3">Bring the team</h3>
            <p>
              Invite teammates to the workspace and share reports with clients
              by link. No seat maths per site.
            </p>
          </div>
          <div>
            <h3 className="lp-h3">Pay for data, not for access</h3>
            <p>
              Ranksmith has no per-seat price. You bring your own data account
              and pay it only for the lookups you run.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ToolkitStrip({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="lp-section" aria-labelledby="lp-tk">
      <div className="lp-wrap">
        <div className="lp-tk-head">
          <div>
            <p className="lp-eyebrow">Free, in the browser</p>
            <h2 id="lp-tk" className="lp-h2">
              The small tools you open ten times a day.
            </h2>
          </div>
          <Link
            to={signedIn ? "/app" : "/sign-in"}
            className="lp-btn lp-btn-ghost"
          >
            Open the toolkit
          </Link>
        </div>
        <ul className="lp-tools">
          {TOOLS.map(([name, body]) => (
            <li key={name}>
              <h3 className="lp-h3">{name}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="lp-section" aria-labelledby="lp-faq">
      <div className="lp-wrap lp-split">
        <div className="lp-split-head">
          <p className="lp-eyebrow">Questions</p>
          <h2 id="lp-faq" className="lp-h2">
            Straight answers.
          </h2>
        </div>
        <div className="lp-faq">
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closer({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="lp-closer" aria-labelledby="lp-close">
      <div className="lp-wrap">
        <h2 id="lp-close" className="lp-h1 lp-h1-sm">
          Start with one domain.
        </h2>
        <Link
          to={signedIn ? "/app" : "/sign-in"}
          className="lp-btn lp-btn-primary lp-btn-lg"
        >
          {signedIn ? "Open your workspace" : "Sign in to Ranksmith"}
        </Link>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap lp-footer-row">
        <span className="lp-footer-brand">
          <BrandMark />
          Ranksmith <span className="lp-dim">by Unify</span>
        </span>
        <p className="lp-dim">
          Open source under the MIT licence, built on the OpenSEO project.{" "}
          <a href="https://github.com/iamoliur/open-seo" rel="noreferrer">
            Source
          </a>
        </p>
      </div>
    </footer>
  );
}
