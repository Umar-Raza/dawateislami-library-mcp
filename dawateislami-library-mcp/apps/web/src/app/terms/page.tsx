import type { Metadata } from "next";
import { Container, Ltr, Note, PageHeader, Section } from "@/components/ui";
import { limits, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "شرائط",
  description: "دعوتِ اسلامی لائبریری MCP سرور کے استعمال کی شرائط۔",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader title="استعمال کی شرائط" intro={<>آخری تبدیلی: {site.lastUpdated}</>} />
      <Container className="max-w-3xl">
        <Section>
          <Note tone="warning">
            یہ <strong>غیر سرکاری</strong> سروس ہے۔ دعوتِ اسلامی نے اسے نہ بنایا ہے نہ اس کی تصدیق کی ہے۔ سروس استعمال
            کرنے کا مطلب ہے کہ آپ نیچے دی گئی شرائط مانتے ہیں۔
          </Note>
        </Section>

        <Section title="1۔ مواد کی ملکیت">
          <p>
            تمام کتب اور ان کا متن ان کے مصنفین اور ناشرین کی ملکیت ہے اور{" "}
            <a href={site.libraryUrl} className="underline" target="_blank" rel="noopener noreferrer">
              دعوتِ اسلامی کی آن لائن لائبریری
            </a>{" "}
            سے براہِ راست لیا جاتا ہے۔ یہ سروس کوئی کتاب اپنے پاس جمع نہیں کرتی۔ مواد کو ذاتی مطالعے اور تحقیق کے لیے
            استعمال کریں اور نقل کرتے وقت اصل کتاب کا حوالہ دیں۔
          </p>
        </Section>

        <Section title="2۔ فتویٰ نہیں">
          <p>
            یہ سروس اور آپ کا AI اسسٹنٹ <strong>فتویٰ نہیں دیتے</strong>۔ اسسٹنٹ صرف کتابوں کی عبارت حوالے کے ساتھ دکھاتا
            ہے، اور AI غلطی کر سکتا ہے۔ کسی شرعی مسئلے پر عمل سے پہلے دیے گئے لنک پر اصل صفحہ دیکھیں اور مستند مفتی سے
            رجوع کریں۔
          </p>
        </Section>

        <Section title="3۔ درست استعمال">
          <ul className="list-disc space-y-1 ps-5">
            <li>
              ہر صارف ایک منٹ میں <Ltr>{limits.perMinute}</Ltr> اور ایک دن میں <Ltr>{limits.perDay}</Ltr> ٹول کالز کر سکتا
              ہے۔
            </li>
            <li>سروس کو پوری لائبریری ڈاؤن لوڈ کرنے، خودکار اسکریپٹس سے بار بار چلانے یا حد سے بچنے کے لیے استعمال نہ کریں۔</li>
            <li>غلط استعمال پر کسی اکاؤنٹ کی رسائی بغیر اطلاع بند کی جا سکتی ہے۔</li>
          </ul>
        </Section>

        <Section title="4۔ ضمانت نہیں">
          <p>
            سروس مفت اور «جیسی ہے» کی بنیاد پر دی جاتی ہے۔ یہ دعوتِ اسلامی کی ویب سائٹ پر منحصر ہے، اس لیے وہاں تبدیلی یا
            خرابی سے یہ کچھ وقت کے لیے یا ہمیشہ کے لیے بند ہو سکتی ہے۔ سروس کی خرابی یا غلط نتیجے سے ہونے والے کسی نقصان
            کی ذمہ داری نہیں لی جاتی۔
          </p>
        </Section>

        <Section title="5۔ تبدیلیاں">
          <p>
            یہ شرائط اور استعمال کی حد وقت کے ساتھ بدل سکتی ہیں۔ نئی شرائط اسی صفحے پر لکھی جائیں گی۔
            {site.contactEmail ? (
              <>
                {" "}
                سوال یا شکایت کے لیے{" "}
                <a href={`mailto:${site.contactEmail}`} className="underline">
                  <Ltr>{site.contactEmail}</Ltr>
                </a>{" "}
                پر لکھیں۔
              </>
            ) : null}
          </p>
        </Section>
      </Container>
    </>
  );
}
