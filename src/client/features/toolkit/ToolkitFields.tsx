import { useId } from "react";
import { CopyButton } from "@/client/components/optic";

export function Field({
  label,
  value,
  onChange,
  placeholder,
  count,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  count?: { text: string; status: string };
}) {
  const id = useId();
  return (
    <div>
      <label className="o-tk-label" htmlFor={id}>
        <span>{label}</span>
        {count && (
          <span className="o-tk-count" data-status={count.status}>
            {count.text}
          </span>
        )}
      </label>
      <span className="o-field">
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
    </div>
  );
}

export function Area({
  label,
  value,
  onChange,
  placeholder,
  rows = 5,
  count,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  count?: { text: string; status: string };
}) {
  const id = useId();
  return (
    <div>
      <label className="o-tk-label" htmlFor={id}>
        <span>{label}</span>
        {count && (
          <span className="o-tk-count" data-status={count.status}>
            {count.text}
          </span>
        )}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export function Output({ text, label }: { text: string; label: string }) {
  return (
    <>
      <pre className="o-tk-code" aria-label={label} tabIndex={0}>
        {text}
      </pre>
      <div>
        <CopyButton value={text} successMessage="Copied" label="Copy" />
      </div>
    </>
  );
}

export function Stat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="o-tk-stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}
