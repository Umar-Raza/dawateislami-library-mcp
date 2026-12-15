import type { Metadata } from "next";
import Link from "next/link";
import { Code, Container, McpUrlBox, Note, PageHeader, Section, Steps } from "@/components/ui";

export const metadata: Metadata = {
  title: "Add to ChatGPT",
  description: "How to add the Dawateislami Library app to ChatGPT.",
};

export default function ChatGptGuide() {
  return (
    <>
      <PageHeader
        title="Add to ChatGPT"
        intro={
          <>
            You need Developer mode, which usually comes with paid plans. On a free account, use{" "}
            <Link href="/guide/claude" className="link">
              Claude
            </Link>{" "}
            instead.
          </>
        }
      />
      <Container className="pt-3">
        <Section>
          <McpUrlBox />
        </Section>

        <Section title="Steps">
          <Steps
            items={[
              <>
                In ChatGPT, open <strong>Settings</strong>, then <strong>Apps</strong> (or{" "}
                <strong>Apps &amp; Connectors</strong>).
              </>,
              <>
                Under <strong>Advanced settings</strong>, turn on <strong>Developer mode</strong>.
              </>,
              <>
                Go back to <strong>Apps</strong> and click <strong>Create</strong> (or <strong>Add</strong>, then{" "}
                <strong>Create MCP app</strong>).
              </>,
              <>
                Name it <Code>Dawateislami Library</Code>, paste the server URL and choose <strong>OAuth</strong>. Leave
                the client ID and secret empty.
              </>,
              <>
                Tick <strong>I trust this application</strong> and click <strong>Create</strong>.
              </>,
              <>
                Click <strong>Approve</strong> and sign in with Google.
              </>,
              <>
                In a new chat, pick the app from the <strong>+</strong> menu.
              </>,
            ]}
          />
        </Section>

        <Section title="Good to know">
          <Note>
            On Business and Enterprise, an admin has to allow Developer mode first.
          </Note>
        </Section>
      </Container>
    </>
  );
}
