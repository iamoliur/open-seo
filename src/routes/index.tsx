import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/client/features/landing/LandingPage";
import { wordmarkPreloadLinks } from "@/client/components/Wordmark";

const TITLE =
  "Ranksmith by Unify: the SEO workbench for people who run many sites";
const DESCRIPTION =
  "Keyword research, rank tracking, site audits and AI search visibility in one workspace, with a project for every site you look after.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
    links: wordmarkPreloadLinks,
  }),
  component: LandingPage,
});
