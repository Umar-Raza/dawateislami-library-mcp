import type { Metadata } from "next";
import { Container, ExternalLink, PageHeader, Section } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What the Dawateislami Library server collects and why.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy" intro={`Last updated ${site.lastUpdated}`} />
      <Container className="pt-3">
        <div className="max-w-2xl">
          <Section title="What we collect">
            <ul className="list-disc space-y-2 ps-5">
              <li>
                <strong>Google account:</strong> your name, email and account ID when you sign in. We never see your
                password, mail or files.
              </li>
              <li>
                <strong>Usage count:</strong> how many tool calls you make per minute and per day, to apply the limit.
              </li>
              <li>
                <strong>Logs:</strong> which tool ran, whether it worked and how long it took. You appear as a one-way
                code, not by email. Your question is not logged.
              </li>
              <li>
                <strong>Cookies:</strong> security cookies during sign-in, and one that remembers which app you approved
                for 30 days. No tracking or ads.
              </li>
            </ul>
          </Section>

          <Section title="Your searches">
            <p>
              Search words are sent to the <ExternalLink href={site.libraryUrl}>Dawateislami library</ExternalLink>{" "}
              without your name or email. Results may be cached for a day and pages for seven days, not linked to you.
              Your chat stays with Claude or ChatGPT under their own privacy policy.
            </p>
          </Section>

          <Section title="Storage">
            <p>
              The service runs on Cloudflare. Sign-in tokens are stored there, and logs are deleted after
              Cloudflare&apos;s standard period. We do not sell any data.
            </p>
          </Section>

          <Section title="Removing access">
            <p>
              Remove the connector in your assistant&apos;s settings, or revoke access in your{" "}
              <ExternalLink href="https://myaccount.google.com/connections">Google account</ExternalLink>.
              {site.contactEmail ? (
                <>
                  {" "}
                  To have your data deleted, write to{" "}
                  <a href={`mailto:${site.contactEmail}`} className="link">
                    {site.contactEmail}
                  </a>
                  .
                </>
              ) : (
                " To have your data deleted, contact the person who runs this service."
              )}
            </p>
          </Section>
        </div>
      </Container>
    </>
  );
}
