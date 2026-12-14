/**
 * Query normalization for the upstream search.
 *
 * Upstream (Elasticsearch) does no normalization of its own: a query with
 * diacritics ("عَزَّوَجَلَّ") or Arabic letter forms ("مفتي" with Arabic yeh)
 * returns 0 hits, while the plain Urdu form returns results. So we bring every
 * query to the plain Urdu form the indexed text mostly matches.
 */

// Arabic harakat, Quranic annotation marks, superscript alef, tatweel.
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭـ]/g;

const LETTER_MAP: Record<string, string> = {
	"ي": "ی", // ي Arabic yeh -> ی Farsi yeh
	"ى": "ی", // ى alef maksura -> ی
	"ك": "ک", // ك Arabic kaf -> ک keheh
};

// Same idea as the site's removeSpecialCharactersAndTrim(): keep letters, digits, spaces.
const SPECIAL = /[^\p{L}\p{N}\s]/gu;

export function normalizeQuery(input: string): string {
	let q = input.normalize("NFC").replace(DIACRITICS, "");
	q = q.replace(/[يىك]/g, (c) => LETTER_MAP[c] ?? c);
	q = q.replace(SPECIAL, " ");
	q = q.replace(/\s+/g, " ").trim();
	return q.toLowerCase();
}

/** Upstream highlights wrap matches in [brackets]; turn them into **bold** for the model. */
export function cleanHighlight(snippet: string): string {
	return snippet
		.replace(/\[([^\]]+)\]/g, "**$1**")
		// Upstream text sometimes contains roman heading slugs, e.g. "aurat-par-jamaat-wajib-nahi".
		.replace(/[a-z0-9]+(?:-[a-z0-9]+){2,}/gi, " ")
		.replace(/\s+/g, " ")
		.trim();
}

/** Upstream "heading" is every heading on the page joined by commas; keep it readable. */
export function shortenHeading(heading: string | null | undefined, max = 160): string | null {
	const h = heading?.replace(/\s+/g, " ").trim();
	if (!h) return null;
	return h.length > max ? `${h.slice(0, max).replace(/[,،][^,،]*$/, "")}…` : h;
}
