import type { Metadata } from "next";
import Link from "next/link";
import { Code, Container, Ltr, McpUrlBox, Note, PageHeader, Section, Steps } from "@/components/ui";

export const metadata: Metadata = {
  title: "ChatGPT میں جوڑیں",
  description: "دعوتِ اسلامی لائبریری MCP سرور کو ChatGPT میں کسٹم ایپ (کنیکٹر) کے طور پر شامل کرنے کا طریقہ۔",
};

export default function ChatGptGuide() {
  return (
    <>
      <PageHeader
        title="ChatGPT میں جوڑیں"
        intro={
          <>
            <Ltr>ChatGPT</Ltr> میں کسٹم <Ltr>MCP</Ltr> سرور «ڈیولپر موڈ» کے ذریعے شامل ہوتا ہے۔ یہ سہولت ہر پلان پر نہیں،
            اس لیے پہلے نیچے دی گئی شرائط دیکھ لیں۔
          </>
        }
      />
      <Container>
        <Section title="پہلے یہ پتا کاپی کریں">
          <McpUrlBox />
        </Section>

        <Section title="مرحلہ وار طریقہ">
          <Steps
            items={[
              <>
                <Ltr>chatgpt.com</Ltr> کھولیں، <strong>Settings → Apps</strong> (یا <strong>Apps &amp; Connectors</strong>)
                میں جائیں، پھر <strong>Advanced settings</strong> میں <strong>Developer mode</strong> آن کریں۔
              </>,
              <>
                واپس <strong>Apps</strong> میں <strong>Create</strong> (یا <strong>Add → Create MCP app</strong>) پر کلک
                کریں۔
              </>,
              <>
                نام: <Code>Dawateislami Library</Code>۔ <strong>MCP Server URL</strong> میں اوپر والا پتا ڈالیں۔{" "}
                <strong>Authentication</strong> میں <strong>OAuth</strong> چنیں۔ <Ltr>Client ID</Ltr> اور{" "}
                <Ltr>Secret</Ltr> خالی چھوڑ دیں، سرور خود رجسٹریشن کرتا ہے۔
              </>,
              <>
                «<Ltr>I trust this application</Ltr>» والا خانہ چیک کریں اور <strong>Create</strong> دبائیں۔
              </>,
              <>
                اجازت والے صفحے پر <strong>Approve</strong> کریں اور اپنے <Ltr>Google</Ltr> اکاؤنٹ سے سائن ان کریں۔
              </>,
              <>
                نئی چیٹ میں <strong>+</strong> بٹن سے (یا <strong>More</strong> کے اندر){" "}
                <Ltr>Dawateislami Library</Ltr> چنیں اور سوال پوچھیں۔
              </>,
            ]}
          />
        </Section>

        <Section title="ضروری باتیں">
          <Note tone="warning">
            <ul className="list-disc space-y-1 ps-5">
              <li>
                ڈیولپر موڈ عموماً ادائیگی والے پلانز (<Ltr>Plus</Ltr>، <Ltr>Pro</Ltr>، <Ltr>Business</Ltr>،{" "}
                <Ltr>Enterprise</Ltr>، <Ltr>Edu</Ltr>) پر ملتا ہے۔ مفت اکاؤنٹ میں یہ آپشن نظر نہ آئے تو{" "}
                <Link href="/guide/claude" className="underline">
                  Claude
                </Link>{" "}
                استعمال کریں۔
              </li>
              <li>
                <Ltr>Business</Ltr> یا <Ltr>Enterprise</Ltr> ورک اسپیس میں پہلے ایڈمن کو ڈیولپر موڈ کی اجازت دینی ہوتی
                ہے۔
              </li>
              <li>
                <Ltr>OpenAI</Ltr> یہ مینو اکثر بدلتا ہے۔ اوپر کے نام نہ ملیں تو <Ltr>Settings</Ltr> میں{" "}
                <Ltr>Developer mode</Ltr> یا <Ltr>Apps</Ltr> تلاش کریں۔
              </li>
              <li>یہ سرور صرف پڑھتا ہے، کچھ لکھتا یا بدلتا نہیں، اس لیے ہر ٹول «read-only» کے طور پر دکھایا جاتا ہے۔</li>
            </ul>
          </Note>
        </Section>

        <p className="pb-4">
          <Link href="/tools" className="underline">
            سرور کے ٹولز کی تفصیل دیکھیں ←
          </Link>
        </p>
      </Container>
    </>
  );
}
