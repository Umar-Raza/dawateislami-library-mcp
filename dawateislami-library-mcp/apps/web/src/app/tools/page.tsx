import type { Metadata } from "next";
import { Code, Container, Ltr, Note, PageHeader, Section } from "@/components/ui";
import { limits } from "@/lib/site";

export const metadata: Metadata = {
  title: "ٹولز",
  description: "دعوتِ اسلامی لائبریری MCP سرور کے پانچ ٹولز: کتب کی تلاش، کتاب کے اندر تلاش، کئی کتابوں میں تلاش، صفحہ پڑھنا اور کتاب کی معلومات۔",
};

type Tool = {
  name: string;
  title: string;
  body: string;
  params: { name: string; desc: string }[];
  example: string;
};

const tools: Tool[] = [
  {
    name: "search_books",
    title: "کتب کی تلاش (عنوان سے)",
    body: "کتاب کے نام سے تلاش کرتا ہے اور ہر کتاب کا نمبر، نام، زمرہ، صفحات اور لنک دیتا ہے۔ یہ بھی بتاتا ہے کہ کتاب کا متن آن لائن ہے یا صرف PDF۔",
    params: [
      { name: "query", desc: "کتاب کا نام یا اس کا حصہ" },
      { name: "language", desc: "ur یا en (طے شدہ: ur)" },
      { name: "page", desc: "نتائج کا صفحہ، ہر صفحے پر 10 کتابیں" },
    ],
    example: "دعوتِ اسلامی کی لائبریری میں رمضان پر کون سی کتابیں ہیں؟",
  },
  {
    name: "search_in_book",
    title: "ایک کتاب کے اندر تلاش",
    body: "کسی ایک کتاب کے متن میں لفظ تلاش کرتا ہے اور ملنے والے صفحات، عنوان اور عبارت کا ٹکڑا دیتا ہے۔ دعوتِ اسلامی کا سرور ایک بار میں زیادہ سے زیادہ 10 بہترین صفحات واپس کرتا ہے۔",
    params: [
      { name: "book_id", desc: "کتاب کا نمبر (search_books سے ملتا ہے)" },
      { name: "query", desc: "تلاش کا لفظ یا جملہ" },
    ],
    example: "بہارِ شریعت حصہ 3 میں «سجدۂ سہو» کن صفحات پر ہے؟",
  },
  {
    name: "search_content",
    title: "کئی کتابوں کے متن میں ایک ساتھ تلاش",
    body: "پہلے عنوان سے ملتی جلتی کتابیں اور چند بنیادی کتب (فیضانِ نماز، بہارِ شریعت وغیرہ) چنتا ہے، پھر ان سب کے اندر ایک ساتھ تلاش کر کے بہترین نتائج ترتیب سے دیتا ہے۔ یہ پوری لائبریری نہیں دیکھتا۔",
    params: [
      { name: "query", desc: "تلاش کا لفظ یا جملہ" },
      { name: "language", desc: "ur یا en" },
      { name: "book_ids", desc: "(اختیاری) صرف ان کتابوں میں تلاش، زیادہ سے زیادہ 25" },
      { name: "max_books", desc: "کتنی کتابیں دیکھنی ہیں، 1 سے 20 (طے شدہ 12)" },
      { name: "max_results", desc: "کتنے صفحات واپس کرنے ہیں، 1 سے 30 (طے شدہ 15)" },
    ],
    example: "وتر کی نماز کا طریقہ کتابوں میں کہاں لکھا ہے؟",
  },
  {
    name: "read_page",
    title: "صفحہ پڑھنا",
    body: "کتاب کے کسی صفحے کا مکمل متن، پچھلے اور اگلے صفحے کا نمبر اور کل صفحات دیتا ہے۔ بہت لمبا صفحہ 12,000 حروف پر کاٹ دیا جاتا ہے۔",
    params: [
      { name: "language", desc: "ur یا en" },
      { name: "slug", desc: "کتاب کا انگریزی شناختی نام، مثلاً faizan-namaz" },
      { name: "page", desc: "صفحہ نمبر" },
    ],
    example: "فیضانِ نماز کا صفحہ 10 پڑھ کر خلاصہ بتائیں۔",
  },
  {
    name: "get_book_info",
    title: "کتاب کی معلومات",
    body: "کتاب کا نام، مصنف، ناشر، سنِ اشاعت، فہرستِ مضامین (صفحہ نمبر کے ساتھ) اور PDF ڈاؤن لوڈ لنک۔",
    params: [
      { name: "language", desc: "ur یا en" },
      { name: "slug", desc: "کتاب کا انگریزی شناختی نام" },
    ],
    example: "فیضانِ نماز کی فہرستِ مضامین دکھائیں۔",
  },
];

export default function ToolsPage() {
  return (
    <>
      <PageHeader
        title="ٹولز"
        intro={
          <>
            سرور آپ کے AI اسسٹنٹ کو یہ پانچ ٹولز دیتا ہے۔ آپ کو انہیں خود نہیں چلانا پڑتا، اسسٹنٹ سوال کے مطابق خود
            چنتا ہے۔ سب ٹولز صرف پڑھتے ہیں، کچھ بدلتے نہیں۔
          </>
        }
      />
      <Container>
        <div className="space-y-6 py-8">
          {tools.map((t) => (
            <article key={t.name} className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-xl font-bold leading-[1.9]">
                {t.title} <Code>{t.name}</Code>
              </h2>
              <p className="mt-2">{t.body}</p>
              <dl className="mt-3 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                {t.params.map((p) => (
                  <div key={p.name} className="contents">
                    <dt>
                      <Code>{p.name}</Code>
                    </dt>
                    <dd className="text-muted">{p.desc}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 rounded-lg bg-code px-4 py-2 text-sm">
                <span className="text-muted">مثال: </span>
                {t.example}
              </p>
            </article>
          ))}
        </div>

        <Section title="استعمال کی حد">
          <Note>
            ہر صارف ایک منٹ میں <Ltr>{limits.perMinute}</Ltr> اور ایک دن میں <Ltr>{limits.perDay}</Ltr> ٹول کالز کر سکتا
            ہے۔ حد پوری ہونے پر اسسٹنٹ کو بتا دیا جاتا ہے کہ کتنی دیر بعد دوبارہ کوشش کریں۔ یہ حد اس لیے ہے کہ دعوتِ
            اسلامی کے سرور پر بوجھ نہ پڑے۔
          </Note>
        </Section>

        <Section title="تلاش کے بارے میں">
          <ul className="list-disc space-y-1 ps-5">
            <li>اعراب (زبر، زیر، پیش) اور عربی «ي»، «ك» خود بخود ہٹا یا بدل دیے جاتے ہیں، تاکہ نتائج ملیں۔</li>
            <li>تلاش لفظ کی بنیاد پر ہوتی ہے، معنی کی بنیاد پر نہیں۔ نتیجہ نہ ملے تو ہم معنی لفظ سے پوچھیں۔</li>
            <li>صرف PDF والی کتابوں کے اندر تلاش ممکن نہیں، ان کا صرف لنک ملتا ہے۔</li>
          </ul>
        </Section>
      </Container>
    </>
  );
}
