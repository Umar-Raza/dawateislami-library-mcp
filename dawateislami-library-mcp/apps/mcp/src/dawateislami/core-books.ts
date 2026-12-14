import type { Language } from "./types";

/**
 * "Core" Unicode books that search_content always searches in addition to the
 * books whose title matches the query (DD-08).
 *
 * Why: upstream title search is fuzzy on Roman names (e.g. "وتر" matched
 * "Hafta-war ..."), so topic questions often miss the general reference books
 * where the topic is actually discussed (witr is in Faizan-e-Namaz, Bahar-e-Shariat, ...).
 *
 * This list is only a search-coverage choice, not a ranking of books. Edit freely;
 * ids come from search_books (book_id). Keep it short: every id costs one upstream call.
 */
export const CORE_BOOKS: Record<Language, Array<{ id: number; title: string }>> = {
	ur: [
		{ id: 3980, title: "Faizan-e-Namaz (New)" },
		{ id: 4334, title: "Namaz Ka Mukhtasar Tariqa" },
		{ id: 573, title: "Islami Behno Ki Namaz" },
		{ id: 579, title: "Bahar e Shariat Jild 1" },
		{ id: 709, title: "Bahar e Shariat jild 2" },
		{ id: 822, title: "Bahar e Shariat Jild 3" },
		{ id: 494, title: "Faizan e Ramazan" },
		{ id: 590, title: "Faizan e Zakat" },
		{ id: 787, title: "Rafiq ul Haramain" },
		{ id: 361, title: "Jannati Zevar" },
		{ id: 707, title: "Kufriya Kalmaat kay Baray Main Sawal Jawab" },
		{ id: 688, title: "Parday Kay Baray Main Sawal Jawab" },
		{ id: 9004, title: "Mazoor e Sharai Ke Ahkam" },
		{ id: 7241, title: "Fatawa Ahlesunnat Musafir Ki Namaz Ke Ahkam" },
	],
	en: [],
};
