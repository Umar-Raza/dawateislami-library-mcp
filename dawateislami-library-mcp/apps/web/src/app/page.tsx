import Link from "next/link";
import { Container, Ltr, McpUrlBox, Note, Section, Steps } from "@/components/ui";
import { site } from "@/lib/site";

const examples = [
  "فیضانِ نماز میں وتر کا بیان کس صفحے پر ہے؟",
  "بہارِ شریعت میں نمازِ جنازہ کے مسائل دکھائیں، صفحہ نمبر کے ساتھ۔",
  "Find what Faizan-e-Ramazan says about Itikaf and cite the page.",
  "اسلامی بہنوں کی نماز میں سجدے کا طریقہ کیا لکھا ہے؟",
];

const features = [
  { title: "کتابوں کے اندر تلاش", body: "کئی کتابوں کے متن میں ایک ساتھ تلاش، ہر نتیجے کے ساتھ صفحہ نمبر اور لنک۔" },
  { title: "پورا صفحہ پڑھنا", body: "AI اسسٹنٹ حوالہ دینے سے پہلے اصل صفحہ پڑھ سکتا ہے۔" },
  { title: "فہرست اور PDF", body: "کتاب کی فہرستِ مضامین، مصنف، ناشر اور PDF ڈاؤن لوڈ لنک۔" },
  { title: "اعراب کے ساتھ بھی", body: "زبر زیر والے یا عربی کی بورڈ سے لکھے الفاظ خود بخود درست ہو جاتے ہیں۔" },
];

export default function Home() {
  return (
    <>
      <section className="border-b border-border bg-surface py-14">
        <Container>
          <h1 className="text-3xl font-bold leading-[2] md:text-5xl md:leading-[1.9]">{site.tagline}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            یہ ایک <Ltr>MCP</Ltr> سرور ہے جو <Ltr>Claude</Ltr>، <Ltr>ChatGPT</Ltr> اور دوسرے AI اسسٹنٹس کو{" "}
            <a href={site.libraryUrl} className="underline" target="_blank" rel="noopener noreferrer">
              دعوتِ اسلامی کی آن لائن لائبریری
            </a>{" "}
            سے جوڑتا ہے۔ آپ سوال پوچھیں، اسسٹنٹ کتابوں میں تلاش کر کے <strong>کتاب، صفحہ اور لنک</strong> کے حوالے کے ساتھ
            جواب دے گا۔
          </p>
          <div className="mt-8 max-w-2xl">
            <McpUrlBox />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/guide/claude"
              className="rounded-md bg-primary px-5 py-2.5 font-medium text-primary-foreground no-underline hover:opacity-90"
            >
              Claude میں جوڑیں
            </Link>
            <Link
              href="/guide/chatgpt"
              className="rounded-md border border-border px-5 py-2.5 font-medium no-underline hover:bg-code"
            >
              ChatGPT میں جوڑیں
            </Link>
          </div>
        </Container>
      </section>

      <Container>
        <Section title="کیسے کام کرتا ہے؟">
          <Steps
            items={[
              <>اوپر دیا گیا پتا اپنے AI اسسٹنٹ میں «کسٹم کنیکٹر» کے طور پر شامل کریں۔</>,
              <>اپنے Google اکاؤنٹ سے سائن ان کریں (صرف نام اور ای میل لیا جاتا ہے)۔</>,
              <>اردو یا انگریزی میں سوال پوچھیں۔ اسسٹنٹ کتابیں تلاش کرے گا، صفحات پڑھے گا اور حوالہ دے گا۔</>,
            ]}
          />
        </Section>

        <Section title="خصوصیات">
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-border bg-surface p-5">
                <h3 className="text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="مثال کے سوالات">
          <ul className="space-y-2">
            {examples.map((q) => (
              <li key={q} className="rounded-lg bg-code px-4 py-2" dir="auto">
                {q}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="حدود — ضرور پڑھیں">
          <Note tone="warning">
            <ul className="list-disc space-y-1 ps-5">
              <li>
                تلاش صرف اُن کتابوں میں ہوتی ہے جن کا <strong>یونیکوڈ متن</strong> آن لائن موجود ہے۔ صرف PDF والی کتابوں کا
                لنک ملتا ہے، ان کے اندر تلاش نہیں ہو سکتی۔
              </li>
              <li>
                «کئی کتابوں میں تلاش» پوری لائبریری نہیں دیکھتی، بلکہ عنوان سے ملتی جلتی کتابیں اور چند بنیادی کتب (جیسے
                فیضانِ نماز، بہارِ شریعت) دیکھتی ہے۔ نتیجہ نہ ملے تو دوسرے الفاظ سے پوچھیں۔
              </li>
              <li>
                یہ سروس <strong>فتویٰ نہیں دیتی</strong>۔ اسسٹنٹ صرف کتاب کی عبارت حوالے کے ساتھ نقل کرتا ہے۔ شرعی مسئلے کے
                لیے کسی مستند مفتی سے رجوع کریں۔
              </li>
              <li>AI غلطی کر سکتا ہے۔ کسی بات پر عمل سے پہلے دیے گئے لنک پر اصل صفحہ خود دیکھ لیں۔</li>
            </ul>
          </Note>
        </Section>
      </Container>
    </>
  );
}
