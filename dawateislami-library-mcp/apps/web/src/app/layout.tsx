import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { Container, ExternalLink } from "@/components/ui";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} (unofficial)`,
    template: `%s | ${site.name}`,
  },
  description: "Search and read Dawateislami's online books from Claude or ChatGPT, with page references. Unofficial.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-border bg-surface">
          <Container className="flex flex-wrap items-center justify-between gap-x-6 py-2">
            <Link href="/" className="flex items-center gap-2.5 py-2 text-lg font-bold">
              {site.name}
              <span className="rounded-full border border-warning/40 px-2 py-0.5 text-xs font-normal text-warning">
                Unofficial
              </span>
            </Link>
            <SiteNav />
          </Container>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-12 border-t border-border bg-surface py-8 text-sm text-muted">
          <Container className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
            <p className="max-w-xl">
              Not affiliated with Dawateislami. Books belong to their authors and publishers and come from the{" "}
              <ExternalLink href={site.libraryUrl}>Dawateislami library</ExternalLink>.
            </p>
            <ul className="flex shrink-0 gap-x-5">
              <li>
                <Link href="/privacy" className="inline-block py-1 hover:text-foreground sm:py-0">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-block py-1 hover:text-foreground sm:py-0">
                  Terms
                </Link>
              </li>
            </ul>
          </Container>
        </footer>
      </body>
    </html>
  );
}
