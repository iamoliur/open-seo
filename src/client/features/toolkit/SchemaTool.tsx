import { useId, useMemo, useState } from "react";
import { Panel } from "@/client/components/optic";
import {
  buildJsonLd,
  jsonLdScript,
  type SchemaKind,
} from "@/shared/seo-toolkit";
import { Area, Field, Output } from "./ToolkitFields";

const SCHEMA_FIELDS: Record<
  SchemaKind,
  { key: string; label: string; area?: boolean }[]
> = {
  Organization: [
    { key: "name", label: "Name" },
    { key: "url", label: "Website URL" },
    { key: "logo", label: "Logo URL" },
    { key: "sameAs", label: "Social profile URLs (one per line)", area: true },
  ],
  LocalBusiness: [
    { key: "name", label: "Business name" },
    { key: "url", label: "Website URL" },
    { key: "telephone", label: "Phone" },
    { key: "priceRange", label: "Price range (e.g. $$)" },
    { key: "street", label: "Street address" },
    { key: "city", label: "City" },
    { key: "region", label: "State / region" },
    { key: "postcode", label: "Postcode" },
    { key: "country", label: "Country code (e.g. AU)" },
  ],
  FAQPage: [
    {
      key: "faq",
      label: "Questions: start lines with Q: and A:, blank line between pairs",
      area: true,
    },
  ],
  Article: [
    { key: "headline", label: "Headline" },
    { key: "author", label: "Author" },
    { key: "publisher", label: "Publisher" },
    { key: "datePublished", label: "Date published (YYYY-MM-DD)" },
    { key: "image", label: "Image URL" },
  ],
};

const SCHEMA_KINDS: SchemaKind[] = [
  "Organization",
  "LocalBusiness",
  "FAQPage",
  "Article",
];

export function SchemaTool() {
  const [kind, setKind] = useState<SchemaKind>("Organization");
  const [fields, setFields] = useState<Record<string, string>>({});
  const output = useMemo(
    () => jsonLdScript(buildJsonLd(kind, fields)),
    [kind, fields],
  );
  const kindId = useId();
  return (
    <Panel>
      <div className="o-tk-grid">
        <div className="o-tk-col">
          <div>
            <label className="o-tk-label" htmlFor={kindId}>
              Schema type
            </label>
            <select
              id={kindId}
              value={kind}
              onChange={(event) => {
                const next = SCHEMA_KINDS.find((k) => k === event.target.value);
                if (next) setKind(next);
              }}
            >
              {SCHEMA_KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
          {SCHEMA_FIELDS[kind].map((f) =>
            f.area ? (
              <Area
                key={`${kind}-${f.key}`}
                label={f.label}
                value={fields[f.key] ?? ""}
                onChange={(v) => setFields((p) => ({ ...p, [f.key]: v }))}
                rows={f.key === "faq" ? 9 : 3}
              />
            ) : (
              <Field
                key={`${kind}-${f.key}`}
                label={f.label}
                value={fields[f.key] ?? ""}
                onChange={(v) => setFields((p) => ({ ...p, [f.key]: v }))}
              />
            ),
          )}
        </div>
        <div className="o-tk-col">
          <Output text={output} label="Generated JSON-LD" />
          <p className="o-tk-ok">
            Paste into the page head, then check it with Google's Rich Results
            Test.
          </p>
        </div>
      </div>
    </Panel>
  );
}
