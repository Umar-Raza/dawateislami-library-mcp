import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { workersCache } from "../cache";
import { CORE_BOOKS } from "../dawateislami/core-books";
import { CITATION_NOTE, languageSchema, querySchema, READ_ONLY, runTool, UPSTREAM_BUDGET } from "./shared";

const TTL = 60 * 60 * 24;

export function registerSearchContent(server: McpServer) {
	server.registerTool(
		"search_content",
		{
			title: "Search content across books",
			description:
				"Search the TEXT of several books at once and return matching pages ranked by relevance " +
				"(book, page, heading, snippets, url). " +
				"How it works: the library has no library-wide content search, so this tool searches inside books whose TITLE matches " +
				"the query plus a fixed set of core reference books (Faizan-e-Namaz, Bahar-e-Shariat, Faizan-e-Ramazan, Jannati Zevar, ...), " +
				"or exactly the book_ids you give. It therefore does NOT cover the whole library. " +
				"If results are thin: retry with other words or synonyms, use search_books to find relevant books and pass their book_ids, " +
				"or use search_in_book on a specific book. " +
				CITATION_NOTE,
			inputSchema: z.object({
				query: querySchema,
				language: languageSchema,
				book_ids: z
					.array(z.number().int().positive())
					.max(25)
					.optional()
					.describe("Optional: search exactly these books (ids from search_books) instead of picking by title."),
				max_books: z
					.number()
					.int()
					.min(1)
					.max(20)
					.default(12)
					.describe("How many title-matched books to search, in addition to the core books (default 12, max 20)."),
				max_results: z.number().int().min(1).max(30).default(15).describe("How many pages to return (default 15)."),
			}),
			annotations: READ_ONLY,
		},
		async ({ query, language, book_ids, max_books, max_results }) =>
			runTool("search_content", async (client) => {
				const cache = workersCache();
				const key = `search_content ${JSON.stringify({ query, language, book_ids, max_books, max_results })}`;
				const cached = await cache.get(key);
				if (cached) return JSON.parse(cached);

				const result = await client.searchContent({
					query,
					language,
					bookIds: book_ids,
					maxBooks: max_books,
					maxResults: max_results,
					budget: UPSTREAM_BUDGET,
					coreBooks: CORE_BOOKS[language],
				});
				// Books with no matches add noise for the model; report them only as a count.
				const searched = result.books_searched.filter((b) => b.matches > 0 || b.error);
				const out = {
					...result,
					books_searched: searched,
					books_without_matches: result.books_searched.length - searched.length,
					coverage_note:
						`Searched ${result.books_searched.length} books (title matches plus core reference books), not the whole library. ` +
						"Other books may also discuss this topic.",
				};
				await cache.put(key, JSON.stringify(out), TTL);
				return out;
			}),
	);
}
