import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { BrandMark } from "@/client/components/Wordmark";
import { PageLoading } from "@/client/components/Spinner";
import { getLastProjectId } from "@/client/lib/active-project";
import { useSession } from "@/lib/auth-client";
import { usesBetterAuthClient } from "@/lib/auth-mode";
import { LandingHero } from "./LandingHero";
import {
  Agencies,
  Closer,
  Faq,
  LandingFooter,
  ToolkitStrip,
  Workbench,
} from "./LandingSections";

/**
 * The public front door at "/". It renders for everyone on the server, so
 * search engines get the page. In the browser, a signed-in visitor is sent on
 * to the app, as "/" always did. Installs without accounts (local, behind
 * Cloudflare Access) have no front door to show and go straight in.
 */
export function LandingPage() {
  const navigate = useNavigate();
  const hasAccounts = usesBetterAuthClient();
  const { data: session, isPending } = useSession();
  const signedIn = Boolean(session?.user?.id);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!hasAccounts || signedIn) {
      void navigate({ to: "/app", replace: true });
    }
  }, [hasAccounts, signedIn, navigate]);

  // A browser that has opened a project before is most likely signed in:
  // hold a spinner rather than flash the page at them.
  const returning = mounted && isPending && Boolean(getLastProjectId());
  if (!hasAccounts || signedIn || returning) return <PageLoading />;

  return (
    <div className="lp">
      <a href="#main" className="lp-skip">
        Skip to content
      </a>
      <header className="lp-nav">
        <div className="lp-wrap lp-nav-row">
          <Link to="/" className="lp-brand" aria-label="Ranksmith home">
            <BrandMark />
            <span>Ranksmith</span>
          </Link>
          <nav className="lp-nav-links" aria-label="Page">
            <a href="#workbench">Workbench</a>
            <a href="#faq">Questions</a>
          </nav>
          <div className="lp-nav-cta">
            <Link to="/sign-in" className="lp-btn lp-btn-quiet">
              Sign in
            </Link>
            <Link to="/sign-up" className="lp-btn lp-btn-primary">
              Get started
            </Link>
          </div>
        </div>
      </header>
      <main id="main">
        <LandingHero signedIn={false} />
        <Workbench />
        <Agencies />
        <ToolkitStrip signedIn={false} />
        <Faq />
        <Closer signedIn={false} />
      </main>
      <LandingFooter />
    </div>
  );
}
