// Written sections and tables under the newer public tools.
import Link from "next/link";
import type { ReactNode } from "react";

export function ToolSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 space-y-3 first:mt-0">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-muted">{children}</p>;
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-accent underline underline-offset-2">
      {children}
    </Link>
  );
}

export function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-accent underline underline-offset-2" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function ToolTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="num w-full text-left text-sm">
        <caption className="pb-2 text-left text-sm text-muted">{caption}</caption>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={`py-2 pr-3 font-semibold ${i ? "text-right" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.join("|")} className="border-t border-line">
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-2 pr-3 font-normal text-muted">
                    {c}
                  </th>
                ) : (
                  <td key={i} className="py-2 pr-3 text-right">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
