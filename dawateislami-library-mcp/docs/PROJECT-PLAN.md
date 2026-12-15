# Project Plan: Dawateislami Library MCP

> **Status:** 2026-12-15 · Phase 0 se 4 mukammal, Phase 5 jaari: MCP server aur website live, connector test baaqi
> **Related:** [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) · [OPERATIONS.md](OPERATIONS.md)

## 1. Maqsad

**Masla:** dawateislami.net/bookslibrary par content ki search mushkil hai.
- Sirf title search mojood hai.
- Kitab ke andar search tab hi hoti hai jab pehle kitab chuni jaye.
- Tamam kitabon ke content mein ek saath search ka koi feature nahi.

**Hal:** shamela.link jaisa ek remote MCP server.
- Claude, ChatGPT ya koi bhi MCP client ise connector ki tarah jor sake.
- Chatbot kitabein dhoonde, pages parhe, aur har jawab ke saath kitab, page aur link ka hawala de.

**Qaid:**
- Koi VPS nahi.
- Content Dawateislami ke apne server se live aayega.
- MCP server aur website Cloudflare ke free plan par chalenge.

### v1 ka scope

| Shaamil hai | Shaamil nahi (baad mein) |
|---|---|
| Urdu aur English kitabein | Baaqi ~48 zubanein |
| Unicode kitabon mein content search | PDF-only kitabon ka OCR |
| Google login (OAuth) | Email/password sign-up |
| 5 MCP tools | Apna full-text index (Raasta B) |
| Next.js website: landing, guides, disclaimer | User dashboard, usage graphs |

## 2. Deliverables

1. **`apps/mcp`:** Cloudflare Worker par MCP server.
   - URL: `https://<worker>.workers.dev/mcp`
   - Google OAuth login ke saath.
2. **`apps/web`:** Next.js website, Cloudflare par OpenNext ke zariye.
3. **`docs/`:** plan, design decisions, operations runbook.
4. Dawateislami IT ke naam ijazat ki darkhwast ka draft.

## 3. MCP Tools (v1)

| Tool | Kaam | Upstream |
|---|---|---|
| `search_books(query, language, page)` | Title se kitab dhoondna | `POST searchapi/book-library/search` |
| `search_in_book(book_id, query, max_results)` | Ek kitab ke andar search, page number ke saath | `POST searchapi/book-library/search-in-book` |
| `search_content(query, language, book_ids?, max_books)` | Kai kitabon mein ek saath search (fan-out, ≤40 calls) | Upar wale dono |
| `read_page(language, slug, page)` | Page ka saaf text, aage aur peeche ke pages | `GET /bookslibrary/{lang}/{slug}/page-{n}` |
| `get_book_info(language, slug)` | Metadata, fehrist, PDF link, book_id | Reader page aur title search |

## 4. Phases aur Tasks

**Nishaniyan:**
- ✅ ho gaya
- 🔄 jaari hai
- ⬜ baaqi hai
- 👤 user karega

### Phase 0: Research aur plan ✅
- ✅ Dawateislami library ka structure, internal `searchapi` endpoints, sitemaps
- ✅ shamela.link ka model (OAuth, tools, citations, limits)
- ✅ Hosting ki research (Cloudflare Workers free plan ki limits)
- ✅ Plan, tech stack, design decisions

### Phase 1: Project setup ✅
- ✅ Monorepo `dawateislami-library-mcp/` (npm workspaces)
- ✅ `apps/mcp` mein Cloudflare ka Google OAuth MCP template
- ✅ `npm install`
- ✅ `vitest` 5.x par upgrade, `npm audit`: 0 masail
- ✅ Sirf `esbuild` aur `workerd` ke install scripts approve kiye
- ✅ Naam aur config Dawateislami ke mutabiq: `wrangler.jsonc`, server ka naam, approval screen ka text
- ✅ Type-check saaf, `wrangler dev` chalta hai, `wrangler deploy --dry-run`: 301 KiB gzip

### Phase 2: Upstream client aur parsing ✅
- ✅ `src/dawateislami/api.ts`: `searchTitles`, `searchInBook`, `readPage`, `bookDetail`, `searchContent` (timeout, retry, User-Agent, concurrency 6)
- ✅ `src/dawateislami/reader.ts`: page ka text, fehrist, `bookInLanguageId`, kul pages, detail page ka JSON-LD aur PDF link
- ✅ `src/dawateislami/normalize.ts`: aerab hatana, ي→ی, ك→ک, highlight saaf karna, lambi headings chhoti karna
- ✅ Asli fixtures (`test/fixtures/`), 28 unit tests pass
- ✅ **Tasdeeq ho gayi:** title search ka `id` hi `search-in-book` ka `bookId` hai (misal: 354)
- ✅ **Naya pata chala:** upstream khud normalize nahi karta (aerab ya Arabic ي ke saath 0 nateeje), aur `search-in-book` sirf pehle 10 nateeje deta hai, pagination nahi

### Phase 3: MCP tools, cache aur rate limit ✅
- ✅ 5 tools (`src/tools/*.ts`), Zod schemas, wazeh descriptions
- ✅ Server instructions: hawala lazmi, fatwa nahi, text quote karo
- ✅ `src/cache.ts`: Cache API (sirf custom domain par kaam karti hai, workers.dev par nahi; DD-06)
- ✅ `src/ratelimit.ts`: `UsageCounter` Durable Object (20 calls fi minute, 300 fi din)
- ✅ `ALLOWED_EMAILS` (closed beta), Google ka access token props mein nahi rakha jata
- ✅ `search_content` mein bunyadi kitabein (`src/dawateislami/core-books.ts`, DD-15), aur ek page ke duplicate nateeje jor diye
- ✅ Live smoke test (`npm run smoke -w apps/mcp`): 6/6 pass
- ✅ Local end-to-end: `npm run dev:noauth -w apps/mcp` par paanchon tools MCP protocol ke zariye chalaye
- ✅ 👤 Asli Google login ke saath MCP Inspector test (2026-12-15, local)

### Phase 4: Website (Next.js) ✅ (2026-12-14)
- ✅ `apps/web` scaffold (`create-next-app`, Next.js 16.5.1) + `@opennextjs/cloudflare` 1.21, `wrangler.jsonc`, `open-next.config.ts`
- ✅ `cacheComponents` band (Workers runtime par Node.js runtime ki shart, DD-09)
- ✅ Urdu RTL layout, Noto Nastaliq Urdu + Inter font, Tailwind theme (light/dark), header/footer + disclaimer
- ✅ `/` (home) page, `src/lib/site.ts` (MCP URL), mushtarka components (`ui.tsx`, `copy-button.tsx`)
- ✅ Pages: `/guide/claude`, `/guide/chatgpt`, `/tools`, `/privacy`, `/terms`, Urdu 404 page (sab static)
- ✅ `npm run build`, lint, type-check (`next typegen && tsc`) pass
- ✅ `npm run preview` (Workers runtime): saare pages 200, ghalat URL par 404
- ✅ Worker size: 4583 KiB, gzip 958 KiB (free plan ki hadd 3 MiB)
- ✅ UI update (2026-12-15): website English mein, content kam, whatsapp.com wale rang aur buttons, mobile fixes (DD-18). Upar likha Urdu RTL layout, Nastaliq aur dark theme ab nahi hain
- ℹ️ Site ka default MCP URL `apps/web/src/lib/site.ts` mein hai. Optional: build ke waqt `NEXT_PUBLIC_MCP_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`
- ℹ️ Rate limit ke numbers `apps/web/src/lib/site.ts` (`limits`) mein bhi likhe hain: `apps/mcp/wrangler.jsonc` badlein to yahan bhi badlein
- ℹ️ `npm audit`: `terser` (moderate) `@opennextjs/cloudflare` → `@opennextjs/aws` ke zariye, sirf build tooling. "Fix" OpenNext ko 0.2.1 par le jata hai, is liye nahi kiya.

### Phase 5: Deploy aur launch 🔄
- ✅ 👤 Cloudflare free account (subdomain `umardev92.workers.dev`)
- ✅ 👤 Google Cloud OAuth client + redirect URIs
- ⬜ 👤 Consent screen "In production" (Publish app), closed beta ke baad
- ✅ KV namespace, secrets, `MCP_RESOURCE` production URL par
- ✅ `apps/mcp` aur `apps/web` deploy (2026-12-15)
- ⬜ claude.ai aur ChatGPT mein connector laga kar end-to-end test
- ⬜ Closed beta: 5 se 10 log, feedback

### Phase 6: Ijazat aur mustaqbil (saath saath) ⬜
- ⬜ Dawateislami IT ke liye ijazat ki darkhwast ka draft (Claude likhega)
- ⬜ 👤 Darkhwast bhejna (`support@dawateislami.net`)
- ⬜ Ijazat mil jaye to Raasta B: apna full-text index (D1 FTS5), poori library mein asal search
- ⬜ v2: user dashboard, mazeed zubanein, PDF OCR ka jaiza

## 5. Dependencies aur zimmedariyan

| Cheez | Kaun | Kis phase ko rokti hai |
|---|---|---|
| Cloudflare account | 👤 User | Phase 5 |
| Google OAuth client ID/secret | 👤 User (Claude guide dega) | Local login test (Phase 3) aur Phase 5 |
| Code, tests, docs | Claude | — |
| Dawateislami ki ijazat | 👤 User | Public launch aur Raasta B |

## 6. Kamyabi ka paimana (v1)

- Claude mein connector lag jaye, Google login ho, aur 5 tools nazar aayein.
- **"Faizan-e-Namaz mein witr ka bayan kis page par hai?"** jaise sawal par:
  - jawab mein kitab, page aur link ka hawala ho;
  - link khol kar wohi text mile.
- Unit tests aur smoke test pass hon.
- Free plan ki limits ke andar rahe, aur upstream par bojh na pare (cache hit ratio monitor hoga).

## 7. Khatraat

| Khatra | Asar | Bachao |
|---|---|---|
| Upstream API badal jaye ya block ho | Tools fail | Saara upstream code `api.ts` mein alag, smoke test, monitoring ([OPERATIONS.md](OPERATIONS.md)) |
| Ijazat na mile | Public service nahi ho sakti | Pehle closed beta, "unofficial" disclaimer, ijazat ki darkhwast |
| Content search mehdood (sirf mutalliqa kitabein) | Kuch nateeje chhoot jayein | Tool description mein wazahat, Raasta B ka raasta khula |
| Free plan ki limits | Zyada traffic par errors | Cache, rate limit, zaroorat pare to $5 mahana ka paid plan |
| Ghalat ya bina hawale ka deeni jawab | Bharose ka nuqsan | Server instructions: hamesha quote aur hawala, fatwa nahi |
