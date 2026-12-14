import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { CITATION_NOTE, languageSchema, READ_ONLY, runTool } from "./shared";

const MAX_CHARS = 12_000;

export function registerReadPage(server: McpServer) {
	server.registerTool(
		"read_page",
		{
			title: "Read a book page",
			description:
				"Read the full Unicode text of one page of a book (only books with has_text=true). " +
				"Returns the text, the page's url, previous/next page numbers and total_pages. " +
				"Use the slug and language from search_books, and page numbers from search results or the table of contents in get_book_info. " +
				CITATION_NOTE,
			inputSchema: z.object({
				language: languageSchema,
				slug: z.string().min(1).max(200).describe('Book slug from search_books, e.g. "faizan-namaz".'),
				page: z.number().int().min(1).max(5000).describe("Page number (1-based)."),
			}),
			annotations: READ_ONLY,
		},
		async ({ language, slug, page }) =>
			runTool("read_page", async (client) => {
				const p = await client.readPage(language, slug, page);
				const truncated = p.text.length > MAX_CHARS;
				return {
					book_id: p.book_id,
					slug,
					language,
					page,
					total_pages: p.total_pages,
					previous_page: page > 1 ? page - 1 : null,
					next_page: p.total_pages === null || page < p.total_pages ? page + 1 : null,
					url: p.url,
					truncated,
					text: truncated ? `${p.text.slice(0, MAX_CHARS)}…` : p.text,
				};
			}),
	);
}
