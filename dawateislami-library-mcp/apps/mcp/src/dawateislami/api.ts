import { cleanHighlight, normalizeQuery, shortenHeading } from "./normalize";
import { parseDetailPage, parseReaderPage } from "./reader";
import {
	type BookDetail,
	type BookSummary,
	type EsBookSource,
	type EsPageSource,
	type EsResponse,
	type InBookHit,
	type InBookResult,
	type Language,
	type ReaderPage,
	SEARCH_API,
	SITE,
	type TitleSearchResult,
} from "./types";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** Small string cache (Workers Cache API in production, nothing in tests). */
export interface CacheLike {
	get(key: string): Promise<string | null>;
	put(key: string, value: string, ttlSeconds: number): Promise<void>;
}

export class UpstreamError extends Error {
	constructor(
		message: string,
		readonly status?: number,
	) {
		super(message);
		this.name = "UpstreamError";
	}
}

export class InputError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "InputError";
	}
}

export interface ClientOptions {
	userAgent: string;
	fetch?: FetchLike;
	cache?: CacheLike;
	timeoutMs?: number;
	maxConcurrency?: number;
}

const TTL_SEARCH = 60 * 60 * 24; // 1 day
const TTL_PAGE = 60 * 60 * 24 * 7; // 7 days
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,200}$/i;

export function bookUrl(language: string, slug: string): string {
	return `${SITE}/bookslibrary/${language}/${slug}`;
}

export function pageUrl(language: string, slug: string, page: number): string {
	return `${bookUrl(language, slug)}/page-${page}`;
}

export function assertSlug(slug: string): string {
	const s = slug.trim();
	if (!SLUG_RE.test(s)) throw new InputError(`Invalid book slug "${slug}". Use the slug from search_books, e.g. "faizan-namaz".`);
	return s;
}

export class DawateislamiClient {
	private readonly fetchImpl: FetchLike;
	private readonly cache?: CacheLike;
	private readonly userAgent: string;
	private readonly timeoutMs: number;
	private readonly maxConcurrency: number;
	private active = 0;
	private readonly queue: Array<() => void> = [];
	/** Number of upstream HTTP requests made by this client instance (for subrequest budgeting/logging). */
	upstreamCalls = 0;

	constructor(opts: ClientOptions) {
		this.fetchImpl = opts.fetch ?? ((input, init) => fetch(input, init));
		this.cache = opts.cache;
		this.userAgent = opts.userAgent;
		this.timeoutMs = opts.timeoutMs ?? 10_000;
		this.maxConcurrency = opts.maxConcurrency ?? 6;
	}

	// ---------------------------------------------------------------- titles

	async searchTitles(query: string, language: Language, page = 1, pageSize = 10, useCache = true): Promise<TitleSearchResult> {
		const keyword = normalizeQuery(query);
		if (!keyword) throw new InputError("Query is empty after normalization.");
		const body = { keyword, language, categories: [], pn: page, ps: pageSize };
		const res = await this.postJson<EsResponse<EsBookSource>>("/search", body, useCache);
		return {
			total: res.total?.value ?? 0,
			page,
			page_size: pageSize,
			books: (res.hits ?? []).map((h) => mapBook(h._source, language)),
		};
	}

	// ---------------------------------------------------------------- in-book

	async searchInBook(bookId: number, query: string, useCache = true): Promise<InBookResult & { scores: number[] }> {
		const keyword = normalizeQuery(query);
		if (!keyword) throw new InputError("Query is empty after normalization.");
		const res = await this.postJson<EsResponse<EsPageSource>>("/search-in-book", { keyword, bookId }, useCache);
		const hits = res.hits ?? [];
		const first = hits[0]?._source;
		const lang = first?.language_code ?? null;
		const slug = first?.roman_url ?? null;
		return {
			book_id: bookId,
			book_title: first?.title ?? null,
			native_title: first?.native_name ?? null,
			slug,
			language: lang,
			total: res.total?.value ?? 0,
			...mergeByPage(hits.map((h) => ({ hit: mapPageHit(h._source, h.highlight ?? null), score: h._score ?? 0 }))),
		};
	}

	// ---------------------------------------------------------------- pages

	async readPage(language: Language, slug: string, page: number): Promise<ReaderPage & { url: string }> {
		const s = assertSlug(slug);
		if (!Number.isInteger(page) || page < 1) throw new InputError("page must be a positive integer.");
		const url = pageUrl(language, s, page);
		const html = await this.getHtml(url, TTL_PAGE);
		const parsed = parseReaderPage(html);
		if (!parsed.text) {
			throw new UpstreamError(
				`No readable text on ${url}. The page number may be beyond the book's last page${
					parsed.total_pages ? ` (${parsed.total_pages})` : ""
				}, or this book has no Unicode text (PDF only).`,
			);
		}
		return { ...parsed, url };
	}

	async bookDetail(language: Language, slug: string): Promise<BookDetail & { url: string }> {
		const s = assertSlug(slug);
		const url = bookUrl(language, s);
		const html = await this.getHtml(url, TTL_SEARCH);
		return { ...parseDetailPage(html), url };
	}

	// ---------------------------------------------------------------- fan-out

	/**
	 * Searches content across several books (DD-08). Upstream has no
	 * library-wide content search, so we pick candidate books via title
	 * search (or the caller's book_ids) and run search-in-book on each.
	 *
	 * Upstream calls are bounded by `budget` (free plan: 50 subrequests per
	 * request, some of which are used by rate limiting and caching).
	 */
	async searchContent(params: {
		query: string;
		language: Language;
		bookIds?: number[];
		maxBooks: number;
		maxResults: number;
		budget: number;
		/** Always-searched reference books, added after the title matches (see core-books.ts). */
		coreBooks?: Array<{ id: number; title: string }>;
	}) {
		const { query, language, maxResults } = params;
		const coreBooks = params.bookIds?.length ? [] : (params.coreBooks ?? []);
		const maxBooks = Math.min(params.maxBooks, params.budget);
		let budget = params.budget;
		const candidates = new Map<number, { title: string | null; slug: string | null }>();

		if (params.bookIds?.length) {
			for (const id of params.bookIds.slice(0, maxBooks)) candidates.set(id, { title: null, slug: null });
		} else {
			// Title search: the full query first, then its longer words one by one.
			const words = normalizeQuery(query)
				.split(" ")
				.filter((w) => w.length >= 3);
			const titleQueries = [query, ...words.filter((w) => w !== normalizeQuery(query))].slice(0, 3);
			for (const tq of titleQueries) {
				if (candidates.size >= maxBooks || budget <= maxBooks - candidates.size + coreBooks.length) break;
				budget--;
				const r = await this.searchTitles(tq, language, 1, 30, false);
				for (const b of r.books) {
					if (b.has_text && !candidates.has(b.book_id) && candidates.size < maxBooks) {
						candidates.set(b.book_id, { title: b.title, slug: b.slug });
					}
				}
			}
		}

		for (const b of coreBooks) {
			if (!candidates.has(b.id)) candidates.set(b.id, { title: b.title, slug: null });
		}

		const ids = [...candidates.keys()].slice(0, Math.max(0, budget));
		const perBook = await Promise.all(
			ids.map(async (id) => {
				try {
					return await this.searchInBook(id, query, false);
				} catch (e) {
					return { book_id: id, error: e instanceof Error ? e.message : String(e) } as const;
				}
			}),
		);

		const results: Array<InBookHit & { book_id: number; book_title: string | null; native_title: string | null; score: number }> = [];
		const books_searched: Array<{ book_id: number; title: string | null; matches: number; error?: string }> = [];
		for (const r of perBook) {
			if ("error" in r) {
				books_searched.push({ book_id: r.book_id, title: candidates.get(r.book_id)?.title ?? null, matches: 0, error: r.error });
				continue;
			}
			books_searched.push({ book_id: r.book_id, title: r.book_title ?? candidates.get(r.book_id)?.title ?? null, matches: r.total });
			r.hits.forEach((h, i) =>
				results.push({ ...h, book_id: r.book_id, book_title: r.book_title, native_title: r.native_title, score: r.scores[i] ?? 0 }),
			);
		}
		results.sort((a, b) => b.score - a.score);

		return {
			query_used: normalizeQuery(query),
			books_searched,
			total_hits: books_searched.reduce((n, b) => n + b.matches, 0),
			results: results.slice(0, maxResults).map(({ score: _s, ...rest }) => rest),
		};
	}

	// ---------------------------------------------------------------- HTTP

	private async postJson<T>(path: string, body: unknown, useCache: boolean): Promise<T> {
		const payload = JSON.stringify(body);
		const key = `POST ${SEARCH_API}${path} ${payload}`;
		if (useCache && this.cache) {
			const hit = await this.cache.get(key);
			if (hit) return JSON.parse(hit) as T;
		}
		const res = await this.request(`${SEARCH_API}${path}`, {
			method: "POST",
			headers: { "content-type": "application/json", accept: "application/json" },
			body: payload,
		});
		const text = await res.text();
		let data: T;
		try {
			data = JSON.parse(text) as T;
		} catch {
			throw new UpstreamError(`Dawateislami search API returned non-JSON (HTTP ${res.status}).`, res.status);
		}
		if (useCache && this.cache) await this.cache.put(key, text, TTL_SEARCH);
		return data;
	}

	private async getHtml(url: string, ttl: number): Promise<string> {
		const key = `GET ${url}`;
		if (this.cache) {
			const hit = await this.cache.get(key);
			if (hit) return hit;
		}
		const res = await this.request(url, { method: "GET", headers: { accept: "text/html" } });
		const html = await res.text();
		if (this.cache) await this.cache.put(key, html, ttl);
		return html;
	}

	/** fetch with timeout, one retry on network error / 5xx, and a concurrency cap. */
	private async request(url: string, init: RequestInit): Promise<Response> {
		await this.acquire();
		try {
			for (let attempt = 0; ; attempt++) {
				this.upstreamCalls++;
				try {
					const res = await this.fetchImpl(url, {
						...init,
						headers: { ...(init.headers as Record<string, string>), "user-agent": this.userAgent },
						signal: AbortSignal.timeout(this.timeoutMs),
					});
					if (res.status >= 500 && attempt === 0) continue;
					if (res.status === 404) throw new UpstreamError(`Not found on dawateislami.net: ${url}`, 404);
					if (!res.ok) throw new UpstreamError(`dawateislami.net answered HTTP ${res.status} for ${url}`, res.status);
					return res;
				} catch (e) {
					if (e instanceof UpstreamError) throw e;
					if (attempt === 0) continue;
					const msg = e instanceof Error ? e.message : String(e);
					throw new UpstreamError(`Could not reach dawateislami.net (${msg}). Please try again shortly.`);
				}
			}
		} finally {
			this.release();
		}
	}

	private acquire(): Promise<void> {
		if (this.active < this.maxConcurrency) {
			this.active++;
			return Promise.resolve();
		}
		return new Promise((resolve) => this.queue.push(resolve));
	}

	private release() {
		const next = this.queue.shift();
		if (next) next();
		else this.active--;
	}
}

// -------------------------------------------------------------------- mapping

/**
 * Upstream can return several hits for the same page (one per section of the
 * page). Merge them: one entry per page, best score, unique snippets (max 3).
 */
export function mergeByPage(items: Array<{ hit: InBookHit; score: number }>): { hits: InBookHit[]; scores: number[] } {
	const byPage = new Map<number, { hit: InBookHit; score: number }>();
	for (const { hit, score } of items) {
		const prev = byPage.get(hit.page);
		if (!prev) {
			byPage.set(hit.page, { hit: { ...hit, snippets: [...hit.snippets] }, score });
			continue;
		}
		prev.score = Math.max(prev.score, score);
		for (const s of hit.snippets) {
			if (prev.hit.snippets.length < 3 && !prev.hit.snippets.includes(s)) prev.hit.snippets.push(s);
		}
		prev.hit.heading ??= hit.heading;
	}
	const merged = [...byPage.values()];
	return { hits: merged.map((m) => m.hit), scores: merged.map((m) => m.score) };
}

export function mapBook(s: EsBookSource, fallbackLang: string): BookSummary {
	const language = s.language_code ?? fallbackLang;
	const slug = s.roman_url ?? "";
	const has_text = s.reading_type === "UNICODE";
	return {
		book_id: s.id,
		title: s.title ?? "",
		native_title: s.native_name ?? "",
		slug,
		language,
		category: s.category_name ?? null,
		has_text,
		online_pages: has_text ? (s.total_pages ?? null) : null,
		url: bookUrl(language, slug),
		image: s.img_url || null,
	};
}

export function mapPageHit(s: EsPageSource, highlight: Record<string, string[]> | null): InBookHit {
	const lang = s.language_code ?? "ur";
	let snippets = (highlight?.search_text ?? []).map(cleanHighlight).filter(Boolean);
	if (!snippets.length) snippets = (highlight?.heading ?? []).map(cleanHighlight).filter(Boolean);
	return {
		page: s.page_number,
		heading: shortenHeading(s.heading),
		snippets: snippets.slice(0, 3),
		url: s.roman_url ? pageUrl(lang, s.roman_url, s.page_number) : `${SITE}/bookslibrary/${s.book_in_lang_id}/page/${s.page_number}`,
	};
}
