/**
 * Minimal HTML helpers that run in both Workers and Node (for tests).
 * We use a small tag-depth scanner instead of HTMLRewriter (DD-07).
 */

const NAMED_ENTITIES: Record<string, string> = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: '"',
	apos: "'",
	nbsp: " ",
	zwnj: "‌",
	zwj: "‍",
	rlm: "",
	lrm: "",
};

export function decodeEntities(s: string): string {
	return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
		if (e[0] === "#") {
			const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
			return Number.isFinite(code) ? String.fromCodePoint(code) : m;
		}
		return NAMED_ENTITIES[e.toLowerCase()] ?? m;
	});
}

/**
 * Returns the inner HTML of the element with the given id, honouring nesting
 * of the same tag name. Returns null when the id is not found.
 */
export function extractElementById(html: string, id: string): string | null {
	const open = new RegExp(`<([a-z][a-z0-9]*)\\b[^>]*\\bid\\s*=\\s*["']?${id}["']?[^>]*>`, "i").exec(html);
	if (!open) return null;
	const tag = open[1].toLowerCase();
	const start = open.index + open[0].length;
	const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
	re.lastIndex = start;
	let depth = 1;
	let m: RegExpExecArray | null;
	while ((m = re.exec(html))) {
		depth += m[1] ? -1 : 1;
		if (depth === 0) return html.slice(start, m.index);
	}
	return html.slice(start); // unclosed: take the rest
}

/** Converts an HTML fragment into readable plain text, keeping paragraph breaks. */
export function htmlToText(fragment: string): string {
	let s = fragment
		.replace(/<!--[\s\S]*?-->/g, "")
		.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, "")
		// Source line wraps (Word HTML wraps mid-paragraph) are just spaces.
		.replace(/\s+/g, " ")
		.replace(/<br\s*\/?>/gi, "\n")
		.replace(/<\/(p|div|h[1-6]|li|tr|table|blockquote|section)>/gi, "\n")
		.replace(/<[^>]+>/g, "");
	s = decodeEntities(s);
	return s
		.split("\n")
		.map((line) => line.replace(/[ \t\r\f\v ]+/g, " ").trim())
		.join("\n")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}
