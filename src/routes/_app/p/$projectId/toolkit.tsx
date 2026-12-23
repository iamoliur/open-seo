import { createFileRoute } from "@tanstack/react-router";
import { ToolkitPage } from "@/client/features/toolkit/ToolkitPage";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/p/$projectId/toolkit")({
  head: () => pageHead("SEO Toolkit"),
  component: ToolkitPage,
});
