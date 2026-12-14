/**
 * Live smoke test against the real dawateislami.net API.
 * Run: npm run smoke   (not part of `npm test`, it makes real network calls)
 */
import { describe, expect, it } from "vitest";
import { DawateislamiClient } from "../../src/dawateislami/api";

const client = new DawateislamiClient({ userAgent: "DawateislamiLibraryMCP/smoke-test", timeoutMs: 30_000 });

describe("live: dawateislami.net", { timeout: 120_000 }, () => {
	it("search_books: Urdu title search", async () => {
		const r = await client.searchTitles("نماز", "ur");
		expect(r.total).toBeGreaterThan(0);
		expect(r.books.some((b) => b.has_text)).toBe(true);
	});

	it("search_books: English title search", async () => {
		const r = await client.searchTitles("prayer", "en");
		expect(r.books.length).toBeGreaterThan(0);
	});

	it("search_in_book: diacritics and Arabic yeh are normalized", async () => {
		const r = await client.searchInBook(354, "مُفتي");
		expect(r.total).toBeGreaterThan(0);
		expect(r.hits[0].url).toMatch(/\/bookslibrary\/ur\/mufti-e-dawateislami\/page-\d+$/);
	});

	it("read_page: Urdu text and toc", async () => {
		const p = await client.readPage("ur", "mufti-e-dawateislami", 55);
		expect(p.book_id).toBe(354);
		expect(p.text.length).toBeGreaterThan(200);
		expect(p.toc.length).toBeGreaterThan(5);
	});

	it("get_book_info: metadata and pdf link", async () => {
		const d = await client.bookDetail("ur", "mufti-e-dawateislami");
		expect(d.alternate_name).toBe("Mufti e Dawateislami");
		expect(d.pdf_url).toMatch(/\.pdf/);
	});

	it("search_content: fan-out stays within budget", async () => {
		const r = await client.searchContent({ query: "نماز", language: "ur", maxBooks: 5, maxResults: 10, budget: 10 });
		expect(client.upstreamCalls).toBeLessThan(60);
		expect(r.books_searched.length).toBeGreaterThan(0);
		expect(r.results.length).toBeGreaterThan(0);
		console.log(
			"search_content sample:",
			r.results.slice(0, 3).map((x) => `${x.book_title} p.${x.page} ${x.url}`),
		);
	});
});
