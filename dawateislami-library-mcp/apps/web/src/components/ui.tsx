import Link from "next/link";
import type { ReactNode } from "react";
import { CopyButton } from "./copy-button";
import { site } from "@/lib/site";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-4xl px-5 ${className}`}>{children}</div>;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline";
}) {
  return (
    <Link href={href} className={`btn btn-${variant}`}>
      {children}
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M3 10h13M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="link" target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <header className="border-b border-border bg-surface py-10">
      <Container>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        {intro ? <p className="mt-3 max-w-2xl text-muted">{intro}</p> : null}
      </Container>
    </header>
  );
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="py-7">
      {title ? <h2 className="mb-4 text-xl font-bold md:text-2xl">{title}</h2> : null}
      {children}
    </section>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-code px-1.5 py-0.5 font-mono text-[0.875em]">{children}</code>;
}

export function McpUrlBox() {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="mb-2 text-sm text-muted">Server URL</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <code className="block min-w-0 flex-1 break-all rounded-lg bg-code px-3 py-3 font-mono text-sm">
          {site.mcpUrl}
        </code>
        <CopyButton text={site.mcpUrl} />
      </div>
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold"
          >
            {i + 1}
          </span>
          <div className="min-w-0 pt-0.5">{item}</div>
        </li>
      ))}
    </ol>
  );
}

export function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warning" }) {
  const styles = tone === "warning" ? "border-warning/30 bg-warning/10" : "border-primary/50 bg-mint";
  return <div className={`rounded-xl border p-4 ${styles}`}>{children}</div>;
}
