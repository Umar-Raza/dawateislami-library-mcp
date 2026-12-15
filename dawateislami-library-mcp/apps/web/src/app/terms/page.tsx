import type { Metadata } from "next";
import { Container, ExternalLink, PageHeader, Section } from "@/components/ui";
import { limits, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of use for the Dawateislami Library server.",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Terms" intro={`Last updated ${site.lastUpdated}`} />
      <Container className="pt-3">
        <div className="max-w-2xl">
          <Section title="Unofficial service">
            <p>
              Dawateislami did not make or approve this service. By using it you accept these terms, which may change. New
              versions are posted here.
            </p>
          </Section>

          <Section title="Books">
            <p>
              Books belong to their authors and publishers and are read live from the{" "}
              <ExternalLink href={site.libraryUrl}>Dawateislami library</ExternalLink>. Use them for personal study and
              research, and cite the book when you quote it.
            </p>
          </Section>

          <Section title="No fatwas">
            <p>
              This service and your assistant do not give fatwas, and AI can be wrong. Check the original page and ask a
              qualified mufti before acting on a ruling.
            </p>
          </Section>

          <Section title="Fair use">
            <p>
              The limit is {limits.perMinute} tool calls a minute and {limits.perDay} a day. Do not bulk-download the
              library, run automated scripts or work around the limit. Accounts that do may be blocked without notice.
            </p>
          </Section>

          <Section title="No warranty">
            <p>
              The service is free and provided as is. It depends on Dawateislami&apos;s website and may stop at any time.
              We are not liable for loss caused by errors or downtime.
              {site.contactEmail ? (
                <>
                  {" "}
                  Questions:{" "}
                  <a href={`mailto:${site.contactEmail}`} className="link">
                    {site.contactEmail}
                  </a>
                  .
                </>
              ) : null}
            </p>
          </Section>
        </div>
      </Container>
    </>
  );
}
