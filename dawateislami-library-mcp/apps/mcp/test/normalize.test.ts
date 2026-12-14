import { describe, expect, it } from "vitest";
import { cleanHighlight, normalizeQuery, shortenHeading } from "../src/dawateislami/normalize";

describe("normalizeQuery", () => {
	it("strips Arabic diacritics (upstream returns 0 hits with them)", () => {
		expect(normalizeQuery("عَزَّوَجَلَّ")).toBe("عزوجل");
	});

	it("maps Arabic yeh/kaf to Urdu forms", () => {
		expect(normalizeQuery("مفتي")).toBe("مفتی");
		expect(normalizeQuery("كتاب")).toBe("کتاب");
	});

	it("removes punctuation, collapses spaces and lowercases latin", () => {
		expect(normalizeQuery("  Namaz,  ka   Tariqa! ")).toBe("namaz ka tariqa");
		expect(normalizeQuery("نماز۔ کا طریقہ؟")).toBe("نماز کا طریقہ");
	});

	it("removes tatweel", () => {
		expect(normalizeQuery("محمـــد")).toBe("محمد");
	});
});

describe("cleanHighlight", () => {
	it("turns [match] into **match**", () => {
		expect(cleanHighlight("سبحان اللہ [مفتی]  کہلانے")).toBe("سبحان اللہ **مفتی** کہلانے");
	});

	it("removes roman heading slugs mixed into the text", () => {
		expect(cleanHighlight("گناہ گار ہوں گے۔ aurat-par-jamaat-wajib-nahiعورت پر جماعت")).toBe("گناہ گار ہوں گے۔ عورت پر جماعت");
	});
});

describe("shortenHeading", () => {
	it("keeps short headings and trims long comma lists at a comma", () => {
		expect(shortenHeading(" وتر کا بیان ")).toBe("وتر کا بیان");
		const long = Array.from({ length: 30 }, (_, i) => `عنوان نمبر ${i}`).join(",");
		const s = shortenHeading(long, 60)!;
		expect(s.length).toBeLessThanOrEqual(61);
		expect(s.endsWith("…")).toBe(true);
		expect(s).not.toMatch(/,…$/);
	});
});
