import type { Metadata } from "next";
import { Code, Container, McpUrlBox, Note, PageHeader, Section, Steps } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Add to Claude",
  description: "How to add the Dawateislami Library connector to Claude.",
};

export default function ClaudeGuide() {
  return (
    <>
      <PageHeader title="Add to Claude" intro="Add it once and it works on the web, desktop and mobile apps." />
      <Container className="pt-3">
        <Section>
          <McpUrlBox />
        </Section>

        <Section title="Steps">
          <Steps
            items={[
              <>
                In Claude, open <strong>Settings</strong> (or <strong>Customize</strong>), then{" "}
                <strong>Connectors</strong>.
              </>,
              <>
                Click <strong>Add custom connector</strong>. On some accounts it is under <strong>Add</strong>.
              </>,
              <>
                Name it <Code>Dawateislami Library</Code> and paste the server URL. Leave the OAuth fields empty.
              </>,
              <>
                Click <strong>Add</strong>, then <strong>Connect</strong>.
              </>,
              <>
                Click <strong>Approve</strong> and sign in with Google.
              </>,
              <>
                In a new chat, open the <strong>+</strong> menu and check that the connector is on.
              </>,
            ]}
          />
        </Section>

        <Section title="Good to know">
          <Note>
            <ul className="list-disc space-y-1.5 ps-5">
              <li>The free plan allows one custom connector.</li>
              <li>
                On Team and Enterprise, an owner adds it first in <strong>Organization settings</strong>. Each member then
                connects.
              </li>
              <li>If an answer has no page or link, ask for it.</li>
            </ul>
          </Note>
        </Section>

        <Section title="Claude Code">
          <p className="mb-3">
            Run this, then sign in with <Code>/mcp</Code>.
          </p>
          <pre className="whitespace-pre-wrap rounded-lg bg-code p-4 font-mono text-sm [overflow-wrap:anywhere]">
            claude mcp add --transport http dawateislami-library {site.mcpUrl}
          </pre>
        </Section>
      </Container>
    </>
  );
}
