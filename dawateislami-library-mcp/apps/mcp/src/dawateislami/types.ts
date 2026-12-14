/** Languages supported in v1 (see docs/DESIGN-DECISIONS.md DD-11). */
export const LANGUAGES = ["ur", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

export const SITE = "https://www.dawateislami.net";
export const SEARCH_API = `${SITE}/searchapi/book-library`;

/** A book as returned by the title search, mapped to our public shape. */
export interface BookSummary {
	book_id: number;
	title: string;
	native_title: string;
	slug: string;
	language: string;
	category: string | null;
	/** true when the book has Unicode text pages (content search + read_page work). */
	has_text: boolean;
	/** Number of online reader pages (only meaningful when has_text). */
	online_pages: number | null;
	url: string;
	image: string | null;
}

export interface TitleSearchResult {
	total: number;
	page: number;
	page_size: number;
	books: BookSummary[];
}

export interface InBookHit {
	page: number;
	heading: string | null;
	snippets: string[];
	url: string;
}

export interface InBookResult {
	book_id: number;
	book_title: string | null;
	native_title: string | null;
	slug: string | null;
	language: string | null;
	/** Total matches upstream reports; only the top 10 are ever returned by upstream. */
	total: number;
	hits: InBookHit[];
}

export interface TocEntry {
	title: string;
	page: number;
}

export interface ReaderPage {
	book_id: number | null;
	text: string;
	toc: TocEntry[];
	total_pages: number | null;
}

export interface BookDetail {
	name: string | null;
	alternate_name: string | null;
	description: string | null;
	author: string | null;
	publisher: string | null;
	date_published: string | null;
	genres: string[];
	image: string | null;
	pdf_url: string | null;
	online_pages: number | null;
}

/** Raw Elasticsearch shapes (only the fields we use). */
export interface EsResponse<T> {
	total?: { value?: number };
	hits?: Array<{ _id?: string; _score?: number; _source: T; highlight?: Record<string, string[]> | null }>;
}

export interface EsBookSource {
	id: number;
	title?: string;
	native_name?: string;
	roman_url?: string;
	language_code?: string;
	category_name?: string | null;
	reading_type?: string;
	total_pages?: number;
	img_url?: string;
}

export interface EsPageSource {
	book_in_lang_id: number;
	title?: string;
	native_name?: string;
	roman_url?: string;
	language_code?: string;
	page_number: number;
	heading?: string | null;
}
