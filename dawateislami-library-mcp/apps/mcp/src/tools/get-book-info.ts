import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { UpstreamError } from "../dawateislami/api";
import { languageSchema, READ_ONLY, runTool } from "./shared";

export function registerGetBookInfo(server: McpServer) {
	server.registerTool(
		"get_book_info",
		{
			title: "Book details and table of contents",
			description:
				"Get a book's details: Urdu and English title, author, publisher, publication date, category, PDF download link, " +
				"book_id, number of online pages and the table of contents (chapter headings with page numbers). " +
				"Use the table of contents to jump to the right page with read_page.",
			inputSchema: z.object({
				language: languageSchema,
				slug: z.string().min(1).max(200).describe('Book slug from search_books, e.g. "faizan-namaz".'),
			}),
			annotations: READ_ONLY,
		},
		async ({ language, slug }) =>
			runTool("get_book_info", async (client) => {
				const detail = await client.bookDetail(language, slug);
				const has_text = (detail.online_pages ?? 0) > 0;

				let book_id: number | null = null;
				let table_of_contents: Array<{ title: string; page: number }> = [];
				let total_pages = detail.online_pages;

				if (has_text) {
					try {
						const first = await client.readPage(language, slug, 1);
						book_id = first.book_id;
						table_of_contents = first.toc;
						total_pages = first.total_pages ?? total_pages;
					} catch (e) {
						if (!(e instanceof UpstreamError)) throw e;
					}
				}
				if (book_id === null && detail.alternate_name) {
					// PDF-only books have no reader page: find the id via title search.
					const r = await client.searchTitles(detail.alternate_name, language, 1, 10);
					book_id = r.books.find((b) => b.slug === slug)?.book_id ?? null;
				}

				return {
					book_id,
					slug,
					language,
					title: detail.alternate_name,
					native_title: detail.name,
					description: detail.description,
					author: detail.author,
					publisher: detail.publisher,
					date_published: detail.date_published,
					categories: detail.genres,
					has_text,
					online_pages: total_pages,
					pdf_url: detail.pdf_url,
					url: detail.url,
					table_of_contents,
				};
			}),
	);
}
