import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { CITATION_NOTE, querySchema, READ_ONLY, runTool } from "./shared";

export function registerSearchInBook(server: McpServer) {
	server.registerTool(
		"search_in_book",
		{
			title: "Search inside one book",
			description:
				"Full-text search inside ONE book (book_id from search_books or get_book_info). " +
				"Returns the matching pages with page number, chapter heading, highlighted snippets (**match**) and a reader url. " +
				"The library returns at most the 10 best pages per query; `total` tells how many pages matched in all. " +
				"If total > 10, refine the query with more specific words. Use read_page to read a full page. " +
				CITATION_NOTE,
			inputSchema: z.object({
				book_id: z.number().int().positive().describe("Book id from search_books / get_book_info."),
				query: querySchema,
			}),
			annotations: READ_ONLY,
		},
		async ({ book_id, query }) =>
			runTool("search_in_book", async (client) => {
				const { scores: _scores, ...result } = await client.searchInBook(book_id, query);
				return {
					...result,
					returned: result.hits.length,
					note: result.total > result.hits.length ? "Only the top 10 pages are returned by the library; refine the query to narrow down." : undefined,
				};
			}),
	);
}
