import type { Metadata } from "next";
import { Code, Container, PageHeader, Section } from "@/components/ui";
import { limits } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tools",
  description: "The five tools the Dawateislami Library server gives to your assistant.",
};

const tools = [
  {
    name: "search_books",
    title: "Find a book",
    body: "Searches by title and shows whether the book has online text or only a PDF.",
    example: "Which books are there on Ramadan?",
  },
  {
    name: "search_in_book",
    title: "Search one book",
    body: "Finds a word in one book and returns up to 10 matching pages.",
    example: "Where does Bahar-e-Shariat mention sajda sahw?",
  },
  {
    name: "search_content",
    title: "Search several books",
    body: "Looks inside books with a matching title and a few core books. It does not cover the whole library.",
    example: "Where is the method of Witr prayer explained?",
  },
  {
    name: "read_page",
    title: "Read a page",
    body: "Returns the text of a page. Very long pages are cut at 12,000 characters.",
    example: "Read page 10 of Faizan-e-Namaz.",
  },
  {
    name: "get_book_info",
    title: "Book details",
    body: "Author, publisher, table of contents and PDF link.",
    example: "Show the contents of Faizan-e-Namaz.",
  },
];

export default function ToolsPage() {
  return (
    <>
      <PageHeader title="Tools" intro="Your assistant picks these by itself. They only read, never change anything." />
      <Container className="pt-3">
        <div className="space-y-4 py-7">
          {tools.map((t) => (
            <article key={t.name} className="rounded-xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="text-lg font-bold">{t.title}</h2>
                <Code>{t.name}</Code>
              </div>
              <p className="mt-1.5">{t.body}</p>
              <p className="mt-3 rounded-lg bg-mint px-4 py-2 text-sm">{t.example}</p>
            </article>
          ))}
        </div>

        <Section title="Limits">
          <ul className="list-disc space-y-1.5 ps-5">
            <li>
              {limits.perMinute} tool calls a minute and {limits.perDay} a day for each user.
            </li>
            <li>Search matches words, not meaning. If nothing comes up, try another word.</li>
          </ul>
        </Section>
      </Container>
    </>
  );
}
