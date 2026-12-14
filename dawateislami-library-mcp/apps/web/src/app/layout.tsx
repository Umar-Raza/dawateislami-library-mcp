import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Noto_Nastaliq_Urdu } from "next/font/google";
import { Container } from "@/components/ui";
import { nav, site } from "@/lib/site";
import "./globals.css";

const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${site.nameUr} — غیر سرکاری`,
    template: `%s | ${site.nameUr}`,
  },
  description:
    "دعوتِ اسلامی کی آن لائن لائبریری کی کتب کو Claude، ChatGPT اور دوسرے AI اسسٹنٹس سے جوڑنے والا غیر سرکاری MCP سرور۔ ہر جواب کتاب، صفحہ اور لنک کے حوالے کے ساتھ۔",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ur" dir="rtl" className={`${nastaliq.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-border bg-surface/80 backdrop-blur">
          <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
            <Link href="/" className="text-lg font-bold no-underline">
              {site.nameUr}
              <span className="ms-2 rounded bg-warning/15 px-2 text-xs font-normal text-warning">غیر سرکاری</span>
            </Link>
            <nav aria-label="مرکزی مینو">
              <ul className="flex flex-wrap gap-x-5 text-sm">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-muted hover:text-foreground">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Container>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-12 border-t border-border bg-surface py-8 text-sm text-muted">
          <Container className="space-y-3">
            <p>
              یہ ایک <strong>غیر سرکاری</strong> سروس ہے، دعوتِ اسلامی سے اس کا کوئی تعلق نہیں۔ تمام کتب اور ان کا مواد
              ان کے مصنفین اور ناشرین کی ملکیت ہے اور{" "}
              <a href={site.libraryUrl} className="underline" target="_blank" rel="noopener noreferrer">
                دعوتِ اسلامی کی آن لائن لائبریری
              </a>{" "}
              سے براہِ راست لیا جاتا ہے۔
            </p>
            <ul className="flex flex-wrap gap-x-5">
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  پرائیویسی
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  شرائط
                </Link>
              </li>
              <li>
                <Link href="/tools" className="hover:text-foreground">
                  ٹولز
                </Link>
              </li>
            </ul>
          </Container>
        </footer>
      </body>
    </html>
  );
}
