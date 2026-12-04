import type { ReactNode } from "react";
import { CopyButton } from "@/components/atoms/copy-button";

/** Building blocks for the /documentation page — plain server components. */

export function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-hairline pt-8 first:border-0 first:pt-0">
      <h2 className="mb-2 text-2xl font-semibold text-ink">{title}</h2>
      {lead && <p className="mb-4 text-ink-48">{lead}</p>}
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="pt-2 text-lg font-semibold text-ink">{children}</h3>;
}

export function C({ children }: { children: ReactNode }) {
  return <code className="rounded bg-parchment px-1.5 py-0.5 font-mono text-[13px] text-ink">{children}</code>;
}

export { Kbd } from "@/components/atoms/kbd";

export function Code({ lang, children }: { lang?: string; children: string }) {
  const code = children.replace(/^\n/, "").trimEnd();
  return (
    <div className="relative">
      <div className="absolute top-2 right-2 flex items-center gap-2">
        {lang && <span className="text-[11px] tracking-wide text-white/70 uppercase">{lang}</span>}
        <CopyButton text={code} />
      </div>
      <pre tabIndex={0} aria-label={lang ? `${lang} code` : "Code"} className="overflow-x-auto rounded-lg bg-tile p-4 pr-24 font-mono text-[13px] leading-relaxed text-white">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-hairline">
      <table className="w-full text-left text-sm">
        <thead className="bg-parchment text-ink">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 font-semibold whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-hairline align-top">
              {row.map((cell, j) => (
                <td key={j} className={`px-3 py-2 ${j === 0 ? "whitespace-nowrap" : ""}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Callout({ tone = "note", title, children }: { tone?: "note" | "warn"; title: string; children: ReactNode }) {
  const color = tone === "warn" ? "border-warning bg-warning/10" : "border-action bg-selected";
  return (
    <div className={`rounded-r-lg border-l-4 px-4 py-3 text-sm ${color}`}>
      <b>{title}</b> {children}
    </div>
  );
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="list-decimal space-y-1.5 pl-6">{children}</ol>;
}

export function Bullets({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-6">{children}</ul>;
}
