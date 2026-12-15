import type { Metadata } from "next";
import Link from "next/link";
import { Code, Container, Ltr, McpUrlBox, Note, PageHeader, Section, Steps } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Claude میں جوڑیں",
  description: "دعوتِ اسلامی لائبریری MCP سرور کو Claude میں کسٹم کنیکٹر کے طور پر شامل کرنے کا طریقہ۔",
};

export default function ClaudeGuide() {
  return (
    <>
      <PageHeader
        title="Claude میں جوڑیں"
        intro={
          <>
            یہ طریقہ <Ltr>claude.ai</Ltr> ویب سائٹ، <Ltr>Claude</Ltr> ڈیسک ٹاپ ایپ اور موبائل ایپ تینوں کے لیے ہے۔ کنیکٹر
            ایک بار شامل کریں، ہر جگہ کام کرے گا۔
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
                <Ltr>claude.ai</Ltr> کھولیں اور <strong>Settings</strong> (یا <strong>Customize</strong>) میں{" "}
                <strong>Connectors</strong> پر جائیں۔
              </>,
              <>
                <strong>Add custom connector</strong> پر کلک کریں (کچھ اکاؤنٹس میں پہلے <strong>Add</strong>، پھر{" "}
                <strong>Add custom connector</strong>)۔
              </>,
              <>
                نام میں <Code>Dawateislami Library</Code> لکھیں اور <strong>URL</strong> والے خانے میں اوپر کاپی کیا ہوا
                پتا ڈالیں۔ <strong>OAuth Client ID</strong> اور <strong>Secret</strong> کے خانے خالی چھوڑ دیں، ان کی ضرورت
                نہیں۔
              </>,
              <>
                <strong>Add</strong> دبائیں، پھر کنیکٹر کے سامنے <strong>Connect</strong> پر کلک کریں۔
              </>,
              <>
                ایک صفحہ کھلے گا جس پر <Ltr>Claude</Ltr> کو اجازت دینے کا پوچھا جائے گا۔ <strong>Approve</strong> کریں، پھر
                اپنے <Ltr>Google</Ltr> اکاؤنٹ سے سائن ان کریں۔
              </>,
              <>
                نئی چیٹ میں پیغام والے خانے کے <strong>+</strong> بٹن (یا ٹولز مینو) سے یقینی بنائیں کہ{" "}
                <Ltr>Dawateislami Library</Ltr> آن ہے۔
              </>,
              <>
                اب سوال پوچھیں، مثلاً: <span className="rounded bg-code px-2">فیضانِ نماز میں وتر کا بیان کس صفحے پر ہے؟</span>
              </>,
            ]}
          />
        </Section>

        <Section title="ضروری باتیں">
          <Note>
            <ul className="list-disc space-y-1 ps-5">
              <li>
                مفت پلان پر ایک کسٹم کنیکٹر شامل کیا جا سکتا ہے۔ <Ltr>Pro</Ltr> اور <Ltr>Max</Ltr> پر زیادہ۔
              </li>
              <li>
                <Ltr>Team</Ltr> یا <Ltr>Enterprise</Ltr> اکاؤنٹ میں کنیکٹر صرف اونر شامل کر سکتا ہے (
                <strong>Organization settings → Connectors</strong>)۔ اس کے بعد ہر رکن اپنے اکاؤنٹ سے Connect کرے۔
              </li>
              <li>
                <Ltr>Claude</Ltr> وقتاً فوقتاً مینو کے نام بدلتا رہتا ہے۔ اگر کوئی بٹن نہ ملے تو{" "}
                <Ltr>Settings</Ltr> میں <Ltr>Connectors</Ltr> تلاش کریں۔
              </li>
              <li>
                جواب میں کتاب کا نام، صفحہ نمبر اور لنک ہونا چاہیے۔ نہ ہو تو اسسٹنٹ سے کہیں: «حوالہ اور لنک بھی دیں»۔
              </li>
            </ul>
          </Note>
        </Section>

        <Section title="Claude Code (ڈیولپرز کے لیے)">
          <p className="mb-3">ٹرمینل میں یہ کمانڈ چلائیں، پھر <Code>/mcp</Code> سے سائن ان کریں:</p>
          <pre dir="ltr" className="overflow-x-auto rounded-lg bg-code p-4 text-left font-mono text-sm">
            claude mcp add --transport http dawateislami-library {site.mcpUrl}
          </pre>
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
