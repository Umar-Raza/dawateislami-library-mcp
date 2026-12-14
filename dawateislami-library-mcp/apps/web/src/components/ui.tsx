import type { ReactNode } from "react";
import { CopyButton } from "./copy-button";
import { isMcpUrlConfigured, site } from "@/lib/site";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-4xl px-5 ${className}`}>{children}</div>;
}

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <header className="border-b border-border bg-surface py-10">
      <Container>
        <h1 className="text-3xl font-bold leading-[1.9] md:text-4xl">{title}</h1>
        {intro ? <p className="mt-3 max-w-2xl text-muted">{intro}</p> : null}
      </Container>
    </header>
  );
}

export function Section({ title, children, id }: { title?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="py-8">
      {title ? <h2 className="mb-4 text-2xl font-bold leading-[1.9]">{title}</h2> : null}
      {children}
    </section>
  );
}

/** Left-to-right text (URLs, code, English names) inside the RTL page. */
export function Ltr({ children }: { children: ReactNode }) {
  return (
    <span dir="ltr" className="font-latin">
      {children}
    </span>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code dir="ltr" className="rounded bg-code px-1.5 py-0.5 font-mono text-[0.85em]">
      {children}
    </code>
  );
}

export function McpUrlBox() {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <p className="mb-2 text-sm text-muted">MCP سرور کا پتا (URL)</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <code
          dir="ltr"
          className="block flex-1 overflow-x-auto whitespace-nowrap rounded-md bg-code px-3 py-2 text-left font-mono text-sm"
        >
          {site.mcpUrl}
        </code>
        <CopyButton text={site.mcpUrl} />
      </div>
      {!isMcpUrlConfigured ? (
        <p className="mt-3 text-sm text-warning">
          یہ عارضی پتا ہے۔ سرور ڈیپلائے ہونے کے بعد یہاں اصل پتا آئے گا۔
        </p>
      ) : null}
    </div>
  );
}

export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={i} className="flex gap-4">
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-latin text-sm font-bold text-primary-foreground"
          >
            {i + 1}
          </span>
          <div className="pt-0.5 leading-[2.1]">{item}</div>
        </li>
      ))}
    </ol>
  );
}

export function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warning" }) {
  const styles =
    tone === "warning" ? "border-warning/40 bg-warning/10" : "border-primary/30 bg-primary/5";
  return <div className={`rounded-lg border p-4 leading-[2.1] ${styles}`}>{children}</div>;
}
