import { decodeEntities, extractElementById, htmlToText } from "./html";
import type { BookDetail, ReaderPage, TocEntry } from "./types";

/**
 * Parses a reader page: /bookslibrary/{lang}/{slug}/page-{n}
 *
 * - text:        #book__content__main (Word-generated HTML)
 * - toc:         <a ... onclick="gotToReadWithFilters(&quot;ur&quot;,&quot;slug&quot;,...,&quot;page-N&quot;,...)">Title</a>
 * - book_id:     `bookInLanguageId = 354` in an inline script
 * - total_pages: the "Last" pagination button, onclick="pageAjax(89,12)"
 */
export function parseReaderPage(html: string): ReaderPage {
	const content = extractElementById(html, "book__content__main");
	const text = content ? htmlToText(content) : "";

	const idMatch = /bookInLanguageId\s*=\s*(\d+)/.exec(html);
	const book_id = idMatch ? Number(idMatch[1]) : null;

	return { book_id, text, toc: parseToc(html), total_pages: parseTotalPages(html) };
}

export function parseToc(html: string): TocEntry[] {
	// Only real TOC entries (id="heading-..."); Prev/Next buttons call the same function.
	const re = /<a\b[^>]*\bid="heading-[^"]*"[^>]*onclick="gotToReadWithFilters\(([^"]*)\)[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
	const seen = new Set<string>();
	const toc: TocEntry[] = [];
	let m: RegExpExecArray | null;
	while ((m = re.exec(html))) {
		const args = decodeEntities(m[1]);
		const page = /page-(\d+)/.exec(args);
		const title = htmlToText(m[2]).replace(/\s+/g, " ").trim();
		if (!page || !title) continue;
		const key = `${page[1]}|${title}`;
		if (seen.has(key)) continue; // the TOC is rendered twice (desktop + mobile)
		seen.add(key);
		toc.push({ title, page: Number(page[1]) });
	}
	return toc;
}

function parseTotalPages(html: string): number | null {
	const last = /onclick="pageAjax\((\d+),\s*\d+\)"[^>]*>\s*Last\s*</i.exec(html);
	if (last) return Number(last[1]);
	return null;
}

/**
 * Parses a book detail page: /bookslibrary/{lang}/{slug}
 * Metadata comes from the schema.org Book JSON-LD block; PDF link from the download URL.
 */
export function parseDetailPage(html: string): BookDetail {
	const detail: BookDetail = {
		name: null,
		alternate_name: null,
		description: null,
		author: null,
		publisher: null,
		date_published: null,
		genres: [],
		image: null,
		pdf_url: null,
		online_pages: null,
	};

	const ldRe = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
	let m: RegExpExecArray | null;
	while ((m = ldRe.exec(html))) {
		let data: any;
		try {
			data = JSON.parse(m[1]);
		} catch {
			continue;
		}
		if (data?.["@type"] !== "Book") continue;
		detail.name = str(data.name);
		detail.alternate_name = str(data.alternateName);
		detail.description = str(data.description);
		detail.author = str(data.author?.name);
		detail.publisher = str(data.publisher?.name);
		detail.date_published = str(data.datePublished);
		detail.genres = Array.isArray(data.genre) ? data.genre.map(String) : data.genre ? [String(data.genre)] : [];
		detail.image = str(data.image);
		break;
	}

	const pdf = /https:\/\/data2\.dawateislami\.net\/Data\/Books\/Download\/[^"'\s<>]+\.pdf[^"'\s<>]*/i.exec(html);
	if (pdf) detail.pdf_url = decodeEntities(pdf[0]);

	// "آن لائن پڑھیں صفحات: <span>89</span>" / "Read Online Pages"
	const pages = /total-page\.png[\s\S]{0,300}?<span>\s*(\d+)\s*<\/span>/i.exec(html);
	if (pages) detail.online_pages = Number(pages[1]);

	return detail;
}

function str(v: unknown): string | null {
	if (typeof v !== "string") return null;
	const t = v.trim();
	return t && t !== "N/A" ? t : null;
}
