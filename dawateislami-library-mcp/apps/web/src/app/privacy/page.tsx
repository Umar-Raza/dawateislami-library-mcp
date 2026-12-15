import type { Metadata } from "next";
import { Container, Ltr, PageHeader, Section } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "پرائیویسی",
  description: "دعوتِ اسلامی لائبریری MCP سرور کون سی معلومات لیتا ہے، کہاں رکھتا ہے اور کیوں۔",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="پرائیویسی پالیسی" intro={<>آخری تبدیلی: {site.lastUpdated}</>} />
      <Container className="max-w-3xl">
        <Section title="خلاصہ">
          <p>
            ہم صرف وہی معلومات لیتے ہیں جو سائن ان اور استعمال کی حد کے لیے ضروری ہیں۔ آپ کے سوالات محفوظ نہیں کیے جاتے،
            کوئی اشتہار نہیں، اور کوئی معلومات بیچی نہیں جاتی۔
          </p>
        </Section>

        <Section title="ہم کیا لیتے ہیں">
          <ul className="list-disc space-y-2 ps-5">
            <li>
              <strong>Google اکاؤنٹ:</strong> سائن ان کے وقت آپ کا نام، ای میل اور <Ltr>Google</Ltr> اکاؤنٹ نمبر۔ آپ کا{" "}
              <Ltr>Google</Ltr> پاس ورڈ ہم تک کبھی نہیں پہنچتا، اور ہم آپ کی ای میل، ڈرائیو یا کوئی اور ڈیٹا نہیں دیکھ
              سکتے۔
            </li>
            <li>
              <strong>استعمال کی گنتی:</strong> ہر صارف کی ایک منٹ اور ایک دن کی ٹول کالز کی تعداد، تاکہ استعمال کی حد
              لاگو ہو سکے۔
            </li>
            <li>
              <strong>تکنیکی لاگ:</strong> کون سا ٹول چلا، کامیاب ہوا یا نہیں، کتنا وقت لگا۔ لاگ میں صارف کی جگہ ایک
              ناقابلِ واپسی کوڈ (ہیش) ہوتا ہے، ای میل یا سوال کا متن نہیں۔
            </li>
            <li>
              <strong>کوکیز:</strong> صرف سائن ان کے دوران حفاظتی کوکیز (چند منٹ کے لیے)، اور یہ یاد رکھنے کے لیے کہ آپ نے
              کس ایپ کو اجازت دی ہے (30 دن)۔ اس ویب سائٹ پر کوئی ٹریکنگ یا اینالیٹکس کوکی نہیں۔
            </li>
          </ul>
        </Section>

        <Section title="آپ کے سوالات">
          <p>
            آپ کا AI اسسٹنٹ جو الفاظ تلاش کے لیے بھیجتا ہے، وہ تلاش کے لیے{" "}
            <a href={site.libraryUrl} className="underline" target="_blank" rel="noopener noreferrer">
              دعوتِ اسلامی کی لائبریری
            </a>{" "}
            کو بھیجے جاتے ہیں۔ ان کے ساتھ آپ کا نام یا ای میل نہیں جاتا۔ ایک جیسی تلاش دوبارہ تیز کرنے کے لیے نتائج کچھ
            وقت (تلاش ایک دن، صفحات سات دن) کیش میں رہ سکتے ہیں، کسی صارف کے نام کے بغیر۔
          </p>
          <p className="mt-3">
            آپ کی پوری گفتگو آپ کے AI اسسٹنٹ (<Ltr>Claude</Ltr>، <Ltr>ChatGPT</Ltr> وغیرہ) کے پاس رہتی ہے، ہمارے پاس
            نہیں۔ اس پر اُن کی اپنی پرائیویسی پالیسی لاگو ہوتی ہے۔
          </p>
        </Section>

        <Section title="معلومات کہاں رکھی جاتی ہیں">
          <p>
            سرور <Ltr>Cloudflare Workers</Ltr> پر چلتا ہے۔ سائن ان کے ٹوکن <Ltr>Cloudflare</Ltr> کے محفوظ اسٹوریج میں
            رکھے جاتے ہیں اور ٹوکن ختم ہونے یا کنیکٹر ہٹانے پر بے کار ہو جاتے ہیں۔ تکنیکی لاگ <Ltr>Cloudflare</Ltr> کی
            مقررہ مدت کے بعد خود مٹ جاتے ہیں۔
          </p>
        </Section>

        <Section title="آپ کے اختیارات">
          <ul className="list-disc space-y-2 ps-5">
            <li>اپنے AI اسسٹنٹ کی سیٹنگز سے کنیکٹر کسی بھی وقت ہٹا سکتے ہیں۔</li>
            <li>
              اپنے <Ltr>Google</Ltr> اکاؤنٹ کی{" "}
              <a
                href="https://myaccount.google.com/connections"
                className="underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                تھرڈ پارٹی رسائی
              </a>{" "}
              سے اس سروس کی اجازت واپس لے سکتے ہیں۔
            </li>
            <li>
              اپنی معلومات مٹانے کی درخواست
              {site.contactEmail ? (
                <>
                  {" "}
                  <a href={`mailto:${site.contactEmail}`} className="underline">
                    <Ltr>{site.contactEmail}</Ltr>
                  </a>{" "}
                  پر بھیجیں۔
                </>
              ) : (
                " سروس چلانے والے سے رابطہ کر کے کر سکتے ہیں۔"
              )}
            </li>
          </ul>
        </Section>
      </Container>
    </>
  );
}
