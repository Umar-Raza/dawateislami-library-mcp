import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { assertSlug, DawateislamiClient, type FetchLike, InputError, mergeByPage, UpstreamError } from "../src/dawateislami/api";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf8");

type Call = { url: string; init?: RequestInit };

function fakeFetch(route: (url: string, body: any) => Response | Promise<Response>) {
	const calls: Call[] = [];
	const fn: FetchLike = async (url, init) => {
		calls.push({ url, init });
		const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
		return route(url, body);
	};
	return { fn, calls };
}

const json = (s: string) => new Response(s, { status: 200, headers: { "content-type": "application/json" } });
const html = (s: string) => new Response(s, { status: 200, headers: { "content-type": "text/html" } });

describe("DawateislamiClient", () => {
	it("searchTitles normalizes the query and maps books", async () => {
		const { fn, calls } = fakeFetch(() => json(fixture("search-namaz.json")));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		const r = await c.searchTitles("نَماز", "ur");

		expect(JSON.parse(calls[0].init!.body as string)).toMatchObject({ keyword: "نماز", language: "ur", pn: 1, ps: 10 });
		expect((calls[0].init!.headers as Record<string, string>)["user-agent"]).toBe("test");
		expect(r.total).toBeGreaterThan(0);
		const first = r.books[0];
		expect(first).toMatchObject({ book_id: 3980, slug: "faizan-namaz", has_text: true, language: "ur" });
		expect(first.url).toBe("https://www.dawateislami.net/bookslibrary/ur/faizan-namaz");
		expect(r.books.find((b) => b.book_id === 937)?.has_text).toBe(false);
	});

	it("searchInBook maps hits to pages, snippets and reader urls", async () => {
		const { fn } = fakeFetch(() => json(fixture("search-in-book-354.json")));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		const r = await c.searchInBook(354, "مفتي");

		expect(r.total).toBe(62);
		expect(r.hits).toHaveLength(10);
		expect(r.hits[0].page).toBe(55);
		expect(r.hits[0].url).toBe("https://www.dawateislami.net/bookslibrary/ur/mufti-e-dawateislami/page-55");
		expect(r.hits[0].snippets[0]).toContain("**مفتی**");
	});

	it("mergeByPage merges duplicate pages, keeping best score and unique snippets", () => {
		const h = (page: number, snippets: string[]) => ({ page, heading: null, snippets, url: `u${page}` });
		const r = mergeByPage([
			{ hit: h(5, ["a"]), score: 1 },
			{ hit: h(7, ["x"]), score: 3 },
			{ hit: h(5, ["a", "b"]), score: 2 },
		]);
		expect(r.hits.map((x) => x.page)).toEqual([5, 7]);
		expect(r.hits[0].snippets).toEqual(["a", "b"]);
		expect(r.scores).toEqual([2, 3]);
	});

	it("readPage returns text, toc and url", async () => {
		const { fn, calls } = fakeFetch(() => html(fixture("reader-mufti-e-dawateislami-page-55.html")));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		const p = await c.readPage("ur", "mufti-e-dawateislami", 55);

		expect(calls[0].url).toBe("https://www.dawateislami.net/bookslibrary/ur/mufti-e-dawateislami/page-55");
		expect(p.book_id).toBe(354);
		expect(p.text).toContain("مفتی");
	});

	it("readPage reports an empty page clearly", async () => {
		const { fn } = fakeFetch(() => html("<html><body>nothing</body></html>"));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		await expect(c.readPage("ur", "x", 999)).rejects.toBeInstanceOf(UpstreamError);
	});

	it("rejects unsafe slugs", () => {
		expect(() => assertSlug("../admin")).toThrow(InputError);
		expect(assertSlug("faizan-namaz")).toBe("faizan-namaz");
	});

	it("retries once on 5xx, then gives a clear error", async () => {
		const { fn, calls } = fakeFetch(() => new Response("oops", { status: 503 }));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		await expect(c.searchTitles("نماز", "ur")).rejects.toThrow(/HTTP 503/);
		expect(calls).toHaveLength(2);
	});

	it("uses the cache for repeated searches", async () => {
		const store = new Map<string, string>();
		const cache = { get: async (k: string) => store.get(k) ?? null, put: async (k: string, v: string) => void store.set(k, v) };
		const { fn, calls } = fakeFetch(() => json(fixture("search-namaz.json")));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn, cache });
		await c.searchTitles("نماز", "ur");
		await c.searchTitles("نماز", "ur");
		expect(calls).toHaveLength(1);
	});

	it("searchContent fans out over text books and respects the budget", async () => {
		const { fn, calls } = fakeFetch((url) =>
			url.endsWith("/search") ? json(fixture("search-namaz.json")) : json(fixture("search-in-book-354.json")),
		);
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		const r = await c.searchContent({ query: "نماز", language: "ur", maxBooks: 3, maxResults: 5, budget: 10 });

		const inBook = calls.filter((x) => x.url.endsWith("/search-in-book"));
		expect(inBook).toHaveLength(3); // only UNICODE books, capped by maxBooks
		expect(calls.length).toBeLessThanOrEqual(10);
		expect(r.results).toHaveLength(5);
		expect(r.books_searched).toHaveLength(3);
	});

	it("searchContent adds core books after title matches, within budget", async () => {
		const { fn, calls } = fakeFetch((url) =>
			url.endsWith("/search") ? json(fixture("search-namaz.json")) : json(fixture("search-in-book-354.json")),
		);
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		const core = [
			{ id: 3980, title: "Faizan-e-Namaz (already a title match)" },
			{ id: 579, title: "Bahar e Shariat Jild 1" },
		];
		const r = await c.searchContent({ query: "نماز", language: "ur", maxBooks: 2, maxResults: 5, budget: 40, coreBooks: core });
		const searchedIds = r.books_searched.map((b) => b.book_id);
		expect(searchedIds).toEqual([3980, 6563, 579]); // 2 title matches + 1 new core book, no duplicate
		expect(calls.filter((x) => x.url.endsWith("/search-in-book"))).toHaveLength(3);
	});

	it("searchContent ignores core books when book_ids are given", async () => {
		const { fn, calls } = fakeFetch(() => json(fixture("search-in-book-354.json")));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		await c.searchContent({ query: "مفتی", language: "ur", bookIds: [354], maxBooks: 15, maxResults: 20, budget: 40, coreBooks: [{ id: 1, title: "x" }] });
		expect(calls).toHaveLength(1);
	});

	it("searchContent uses given book_ids without a title search", async () => {
		const { fn, calls } = fakeFetch(() => json(fixture("search-in-book-354.json")));
		const c = new DawateislamiClient({ userAgent: "test", fetch: fn });
		await c.searchContent({ query: "مفتی", language: "ur", bookIds: [354], maxBooks: 15, maxResults: 20, budget: 40 });
		expect(calls).toHaveLength(1);
		expect(calls[0].url).toMatch(/search-in-book$/);
	});
});
