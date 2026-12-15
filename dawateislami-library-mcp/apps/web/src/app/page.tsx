import { ButtonLink, Container, ExternalLink, McpUrlBox, Note, Section, Steps } from "@/components/ui";
import { site } from "@/lib/site";

const examples = [
  "Which page of Faizan-e-Namaz covers Witr?",
  "What does Faizan-e-Ramazan say about Itikaf? Give the page.",
  "Find the rulings on Janazah prayer in Bahar-e-Shariat.",
];

export default function Home() {
  return (
    <>
      <section className="border-b border-border bg-surface py-12 md:py-14">
        <Container>
          <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight md:text-5xl md:leading-[1.15]">
            Search Dawateislami books from Claude or ChatGPT
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Ask in Urdu or English. Answers come from the{" "}
            <ExternalLink href={site.libraryUrl}>online library</ExternalLink>, with the book, page and link.
          </p>
          <div className="mt-8 max-w-3xl">
            <McpUrlBox />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/guide/claude">Add to Claude</ButtonLink>
            <ButtonLink href="/guide/chatgpt" variant="outline">
              Add to ChatGPT
            </ButtonLink>
          </div>
        </Container>
      </section>

      <Container className="pt-3">
        <Section title="Setup">
          <Steps
            items={[
              "Copy the server URL and add it as a custom connector.",
              "Sign in with Google.",
              "Ask your question in a new chat.",
            ]}
          />
        </Section>

        <Section title="Try asking">
          <ul className="space-y-2">
            {examples.map((q) => (
              <li key={q} className="rounded-lg bg-mint px-4 py-2.5">
                {q}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Before you rely on it">
          <Note tone="warning">
            <ul className="list-disc space-y-1.5 ps-5">
              <li>It does not give fatwas. For a ruling, ask a mufti.</li>
              <li>AI makes mistakes. Open the link and check the page.</li>
              <li>PDF-only books can be found by title, but not searched inside.</li>
            </ul>
          </Note>
        </Section>
      </Container>
    </>
  );
}
