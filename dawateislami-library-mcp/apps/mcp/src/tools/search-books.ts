import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { languageSchema, querySchema, READ_ONLY, runTool } from "./shared";

export function registerSearchBooks(server: McpServer) {
	server.registerTool(
		"search_books",
		{
			title: "Search book titles",
			description:
				"Search the Dawateislami Islamic books library (dawateislami.net/bookslibrary) by book TITLE. " +
				"Returns book_id, title, Urdu title, slug, category, has_text and url. " +
				"has_text=true means the book has Unicode pages: use search_in_book / read_page on it. " +
				"has_text=false means PDF only: share the url / PDF link from get_book_info instead. " +
				"This does NOT search inside book content; use search_content or search_in_book for that.",
			inputSchema: z.object({
				query: querySchema,
				language: languageSchema,
				page: z.number().int().min(1).max(50).default(1).describe("Result page (10 books per page)."),
			}),
			annotations: READ_ONLY,
		},
		async ({ query, language, page }) =>
			runTool("search_books", (client) => client.searchTitles(query, language, page, 10)),
	);
}
