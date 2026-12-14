import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { extractElementById, htmlToText } from "../src/dawateislami/html";
import { parseDetailPage, parseReaderPage } from "../src/dawateislami/reader";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf8");

describe("html helpers", () => {
	it("extracts nested element content by id", () => {
		const html = `<div id="x"><div>a<div>b</div></div>c</div><div>after</div>`;
		expect(extractElementById(html, "x")).toBe("<div>a<div>b</div></div>c");
	});

	it("converts html to text with paragraph breaks and entities", () => {
		expect(htmlToText("<p>one&nbsp;two</p><p>three &amp; four</p><script>x()</script>")).toBe("one two\nthree & four");
	});
});

describe("parseReaderPage (mufti-e-dawateislami page 55)", () => {
	const page = parseReaderPage(fixture("reader-mufti-e-dawateislami-page-55.html"));

	it("finds the book id", () => {
		expect(page.book_id).toBe(354);
	});

	it("extracts the page text without scripts", () => {
		expect(page.text).toContain("مفتی کہلانے سے بچنے");
		expect(page.text).not.toContain("$(document)");
		expect(page.text).not.toContain("function");
	});

	it("parses the table of contents without duplicates", () => {
		expect(page.toc.length).toBeGreaterThan(10);
		expect(page.toc[0]).toEqual({ title: "اس کتاب کو پڑھنے کی 15 نیتیں", page: 1 });
		const keys = page.toc.map((t) => `${t.page}|${t.title}`);
		expect(new Set(keys).size).toBe(keys.length);
	});

	it("reads total pages from the pagination", () => {
		expect(page.total_pages).toBe(89);
	});
});

describe("parseReaderPage (page 2, title page)", () => {
	it("extracts the title page text", () => {
		const page = parseReaderPage(fixture("reader-mufti-e-dawateislami-page-2.html"));
		expect(page.text).toContain("مفتی محمد فاروق العطاری المدنی");
	});
});

describe("parseDetailPage", () => {
	const d = parseDetailPage(fixture("detail-mufti-e-dawateislami.html"));

	it("reads JSON-LD metadata", () => {
		expect(d.name).toBe("مفتی دعوت اسلامی");
		expect(d.alternate_name).toBe("Mufti e Dawateislami");
		expect(d.author).toBe("Al Madina-tul-Ilmiyah");
		expect(d.genres).toEqual(["Seerat"]);
	});

	it("finds the PDF link and online pages", () => {
		expect(d.pdf_url).toBe("https://data2.dawateislami.net/Data/Books/Download/ur/pdf/2006/158-1.pdf?fn=mufti-e-dawateislami");
		expect(d.online_pages).toBe(89);
	});
});
