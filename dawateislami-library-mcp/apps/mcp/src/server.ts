import { McpServer } from "@modelcontextprotocol/server";
import { registerGetBookInfo } from "./tools/get-book-info";
import { registerReadPage } from "./tools/read-page";
import { registerSearchBooks } from "./tools/search-books";
import { registerSearchContent } from "./tools/search-content";
import { registerSearchInBook } from "./tools/search-in-book";
import { VERSION } from "./tools/shared";

/** Server-level guidance for the model (DD-12). */
export const INSTRUCTIONS = `
This server gives read access to the Dawateislami Islamic books library (dawateislami.net/bookslibrary), Urdu and English books.
It is an unofficial service, not affiliated with Dawateislami; all texts belong to their authors and publishers.

How to work:
1. To find where a topic is discussed: search_content (several books at once), or search_books + search_in_book for a specific book.
2. Read the full page with read_page before quoting it. Use get_book_info for the table of contents and PDF link.
3. For Urdu books, search in Urdu script (نماز, not "namaz"). Try synonyms and spelling variants when results are thin.
4. Books with has_text=false are PDF only: their content cannot be searched; give the user the PDF link.

Rules for answers:
- Every statement taken from a book must be cited: book title, page number, and the url returned by the tool.
- Quote the book's words; do not attribute to a book anything you did not read in it.
- Do not issue religious rulings (fatwa) or judgements of your own. If the user needs a ruling, quote what the book says and suggest asking a qualified mufti (e.g. Dar-ul-Ifta Ahl-e-Sunnat).
- If nothing relevant is found, say so plainly; an empty result does not mean the library is silent on the topic.
`.trim();

export function createServer(): McpServer {
	const server = new McpServer(
		{ name: "dawateislami-library", title: "Dawateislami Books Library (unofficial)", version: VERSION },
		{ instructions: INSTRUCTIONS },
	);
	registerSearchBooks(server);
	registerSearchInBook(server);
	registerSearchContent(server);
	registerReadPage(server);
	registerGetBookInfo(server);
	return server;
}
