# Design Decisions: Dawateislami Library MCP

Har faisla ek mukhtasar record hai, jaisa ADR (Architecture Decision Record) hota hai:
- **Faisla:** kya chuna gaya
- **Wajah:** kyun chuna gaya
- **Natija / qeemat:** is ki kya qeemat hai

Naya faisla neeche aakhri number ke baad jor dein. Purana faisla badle to us ka status "Badal diya: DD-xx" kar dein.

| # | Faisla | Status |
|---|---|---|
| DD-01 | Proxy approach (Raasta A), apna index nahi | Manzoor |
| DD-02 | Hosting: Cloudflare Workers free plan | Manzoor |
| DD-03 | MCP: stateless `createMcpHandler`, Streamable HTTP `/mcp` | Manzoor |
| DD-04 | Auth: Google OAuth via `workers-oauth-provider` | Manzoor |
| DD-05 | Rate limit: per-user SQLite Durable Object | Manzoor |
| DD-06 | Cache: Workers Cache API | Manzoor |
| DD-07 | HTML parsing: apna chhota scanner, HTMLRewriter nahi | Manzoor |
| DD-08 | `search_content`: mehdood fan-out (≤40 upstream calls) | Manzoor |
| DD-09 | Website: Next.js + OpenNext, alag Worker | Manzoor |
| DD-10 | Repo: npm workspaces monorepo | Manzoor |
| DD-11 | v1 zubanein: Urdu + English | Manzoor |
| DD-12 | Deeni content ke usool: hawala lazmi, fatwa nahi, disclaimer | Manzoor |
| DD-13 | Naam: hamesha "Dawateislami" | Manzoor |
| DD-14 | Dev tooling security: vitest 5.x, install scripts sirf zaroori packages ke | Manzoor |
| DD-15 | `search_content` mein "bunyadi kitabein" hamesha shaamil | Manzoor |
| DD-16 | Login ke baghair local testing ka alag entry (kabhi deploy nahi hota) | Manzoor |
| DD-17 | Query normalization lazmi (upstream khud nahi karta) | Manzoor |

---

## DD-01: Proxy approach (Raasta A)

**Faisla:** MCP server ka apna database nahi hoga. Har tool call par Dawateislami ki live `searchapi` aur reader pages se data aayega.

**Wajah:**
- VPS nahi hai, aur content ki copy rakhne ki ijazat abhi nahi mili.
- Content hamesha up-to-date rehta hai.
- Jaldi ban jata hai.

**Natija / qeemat:**
- Poori library ke content mein asal search nahi ho sakti, kyunke upstream mein aisa koi endpoint nahi (DD-08 dekhein).
- Upstream API unofficial hai aur badal sakti hai.
- Ijazat mil jaye to Raasta B (apna D1 FTS5 index) par jaa sakte hain, aur MCP tools ka interface wohi rahega.

## DD-02: Hosting: Cloudflare Workers free plan

**Faisla:** MCP server aur website dono Cloudflare Workers par.

**Wajah:**
- VPS ki zaroorat nahi.
- 100,000 requests rozana free.
- KV, Durable Objects (SQLite) aur Cache API sab free plan mein mojood hain.
- OAuth aur MCP ke liye Cloudflare ka official template hai.

**Natija / qeemat:**
- Har call ko 10 ms CPU milta hai. Upstream ka intezar is mein shumar nahi hota, is liye kaafi hai.
- Ek call mein zyada se zyada 50 subrequests.
- Worker ka size 3 MiB tak.
- Zaroorat pare to Workers Paid plan ($5 mahana).

## DD-03: MCP: stateless handler

**Faisla:**
- Template ka `createMcpHandler` (`agents/mcp/server`) aur `@modelcontextprotocol/server` v2.
- Streamable HTTP transport, `/mcp` par.
- `McpAgent` Durable Object istemal nahi hoga.

**Wajah:**
- Hamare tools mein session state ki zaroorat nahi, har call apne aap mein mukammal hai.
- Stateless handler simple hai aur Durable Object ka kharcha bhi nahi.

**Natija / qeemat:**
- Rate limit ka state alag Durable Object mein rakhna parega (DD-05).
- Logged-in user ki maloomat (`email`, `name`) `getMcpAuthContext()?.props` se milegi.

## DD-04: Auth: Google OAuth

**Faisla:**
- `@cloudflare/workers-oauth-provider` hamara OAuth server hoga, aur us ke peeche Google login.
- Scopes sirf `email` aur `profile`.

**Wajah:**
- Claude aur ChatGPT ke custom connectors OAuth (Dynamic Client Registration ke saath) chahte hain.
- Aam logon ke paas Gmail hota hai.
- In scopes ke liye Google ka review zaroori nahi.

**Natija / qeemat:**
- Google Cloud mein OAuth client banana parega.
- Consent screen ko "In production" par karna hoga, warna sirf 100 test users login kar sakenge.
- Tokens `MCP_RESOURCE` URL se bandhe hote hain, is liye deploy par yeh URL sahih set karna lazmi hai.
- Optional `ALLOWED_EMAILS` se closed beta chalaya ja sakta hai.

## DD-05: Rate limit: per-user Durable Object

**Faisla:**
- Ek `UsageCounter` SQLite Durable Object, har Google user ID ke liye ek instance.
- Limits: 20 calls fi minute, 300 fi din.

**Wajah:**
- KV is kaam ke liye munasib nahi: free plan mein sirf 1,000 writes rozana hain, aur KV eventually consistent hai.
- Rate Limiting binding mein sirf 10 ya 60 second ki window hoti hai, rozana kota nahi ho sakta.
- Durable Object mein dono hisaab sahih aur ek jagah rehte hain.

**Natija / qeemat:**
- Har tool call par 1 extra subrequest.
- Limits `wrangler.jsonc` vars mein rakhi jayengi, taake badalna aasaan ho.

## DD-06: Cache: Workers Cache API

**Faisla:**
- `caches.default` istemal hoga.
- Search ke nateeje 1 din cache honge, reader pages 7 din.
- POST requests ke liye body ke SHA-256 se synthetic GET key banegi.

**Wajah:**
- Upstream server par bojh kam.
- Jawab jaldi.
- Free hai aur iski koi daily write limit nahi.

**Natija / qeemat:**
- Cache sirf ek data center tak mehdood hota hai, global nahi. Is pemane par yeh qabil-e-qubool hai.
- **Cloudflare ki Cache API `*.workers.dev` par kaam nahi karti.** Cache sirf custom domain (Cloudflare par lagaya hua apna domain) par chalta hai. Code dono halaat mein chalta hai: cache na ho to seedha upstream se data aata hai.
- `search_content` ke andar wali calls cache nahi hotin, taake subrequests bachein. Sirf poora nateeja cache hota hai.

## DD-07: HTML parsing: apna scanner

**Faisla:**
- Reader page ke HTML se `#book__content__main` aur fehrist ek chhote tag-depth scanner aur regex se nikale jayenge.
- Plan mein HTMLRewriter tha. Yeh faisla us ki jagah leta hai.

**Wajah:**
- HTMLRewriter sirf Workers runtime mein chalta hai, Node/Vitest mein nahi.
- Apna scanner saved fixtures par aasaani se test hota hai.
- HTML Word-generated aur seedha sada hai.

**Natija / qeemat:**
- Upstream ka markup badle to scanner toot sakta hai. Fixture tests aur smoke test is ko foran pakar lenge.

## DD-08: `search_content`: mehdood fan-out

**Faisla:**
1. Query se title search ki jati hai.
2. Unicode kitabein chuni jati hain (`reading_type = UNICODE`), zyada se zyada `max_books`, default 15.
3. In sab mein `search-in-book` parallel chalta hai, concurrency 6.
4. Ek call mein kul ≤40 upstream calls.

**Wajah:**
- Upstream mein tamam kitabon ke content mein search ka koi endpoint nahi.
- Free plan mein ek call ki hadd 50 subrequests hai.

**Natija / qeemat:**
- Sirf wahi kitabein dekhi jati hain jin ka title mutalliqa ho.
- Tool ki description mein yeh saaf likha hoga, aur model ko mashwara diya jayega ke alag alfaaz se dobara try kare ya `book_ids` de.

**Tabdeeli (DD-15):** bunyadi kitabein bhi shaamil hain. Hadd: zyada se zyada 20 title wali kitabein, 14 bunyadi kitabein aur 3 title searches, yani kul ≤37 upstream calls.

## DD-09: Website: Next.js + OpenNext

**Faisla:**
- `apps/web` Next.js (App Router, TypeScript, Tailwind) mein banegi.
- `@opennextjs/cloudflare` ke zariye usi Cloudflare account par deploy hogi.
- MCP Worker se alag rahegi.

**Wajah:**
- User Next.js mein mahir hai.
- Ek hi platform aur ek hi free account.
- Vercel ka Hobby plan sirf non-commercial use ke liye hai.
- MCP Worker chhota aur alag rahe to OAuth template mehfooz rehta hai.

**Natija / qeemat:**
- Do deployments sambhalne honge.
- Website ka Worker 3 MiB ke andar rehna chahiye, deploy se pehle `--dry-run` se check hoga.

## DD-10: npm workspaces monorepo

**Faisla:** `apps/mcp` aur `apps/web` ek repo mein, npm workspaces ke saath.

**Wajah:**
- Ek jagah code aur docs.
- Baad mein types share ho sakte hain.
- Turborepo jaise kisi extra tool ki zaroorat nahi.

## DD-11: v1 zubanein: Urdu + English

**Faisla:** tools ka `language` parameter v1 mein sirf `ur` aur `en` qabool karega.

**Wajah:** sab se zyada Unicode kitabein inhi do zubanon mein hain. Har zuban ka reader page alag test karna parta hai.

**Natija / qeemat:** baaqi zubanein enum mein izafa aur test ke baad khul jayengi.

## DD-12: Deeni content ke usool

**Faisla:**
- Server instructions aur tool descriptions mein hidayat hogi:
  - har jawab ke saath kitab, page aur URL ka hawala do;
  - text ko quote karo;
  - khud koi fatwa ya hukm na do.
- Website aur approval screen par disclaimer hoga: "Unofficial, Dawateislami se mutalliq nahi. Content unhi ka hai."

**Wajah:**
- AI ghalat baat ko kitab se mansoob kar sakta hai.
- Hawala ho to user khud tasdeeq kar sakta hai.
- Ijazat milne tak service unofficial hai.

## DD-13: Naam: hamesha "Dawateislami"

**Faisla:** folders, classes, User-Agent aur UI mein poora naam likha jayega: `dawateislami-library-mcp`, `DawateislamiMCP`, `src/dawateislami/`. "Dawat" kabhi nahi.

**Wajah:** yeh idare ka sahih naam hai (user ki hidayat).

## DD-14: Dev tooling security

**Faisla:**
- `vitest` ko 5.x par upgrade kiya jayega.
- Install scripts sirf `esbuild` aur `workerd` ke approve honge.

**Wajah:**
- `npm audit` mein vitest 3.x ki dependencies (`tinypool`, `@vitest/mocker`) mein critical aur moderate masail hain.
- Yeh sirf dev tooling hai, lekin saaf rehna behtar hai.
- `esbuild` aur `workerd` ki binaries ke baghair Wrangler nahi chalta.
- `core-js-pure` ka script zaroori nahi, is liye approve nahi hoga.

## DD-15: `search_content` mein bunyadi kitabein

**Faisla:** title se mili kitabon ke ilawa 14 Urdu kitabein hamesha search hongi. Yeh `src/dawateislami/core-books.ts` mein hain: Faizan-e-Namaz, Bahar-e-Shariat jild 1-3, Islami Behno ki Namaz, Faizan-e-Ramazan, Faizan-e-Zakat, Rafiq ul Haramain, Jannati Zevar, waghera.

**Wajah:**
- Upstream ki title search Roman naamon par bohat dheeli hai. Misal: "وتر" par "Hafta-**war**" wali kitabein aa gayin, aur witr ke ahkam wali kitabein chhoot gayin.
- Bunyadi kitabein jor kar test kiya to nateeje bohat behtar hue: Bahar-e-Shariat ka "وتر کا بیان" aur Jannati Zevar ka "وتر کی نماز" upar aa gaye.

**Natija / qeemat:**
- Har `search_content` call mein 14 upstream calls zyada.
- Yeh fehrist sirf search ki coverage barhane ka zariya hai, kitabon ki darjabandi nahi. Isay badalna aasaan hai.
- Agar user `book_ids` de to bunyadi kitabein shaamil nahi hotin.
- English ki fehrist abhi khali hai.

## DD-16: Login ke baghair local testing

**Faisla:**
- `test/dev/noauth-entry.ts` aur `wrangler.noauth.jsonc` banaye gaye. Inhein `npm run dev:noauth` se chalaya jata hai.
- Yeh wohi MCP server OAuth ke baghair `http://localhost:8789/mcp` par chalata hai, ek nakli user ke saath.

**Wajah:** Google OAuth client ke baghair bhi tools ko MCP protocol ke zariye poori tarah test kiya ja sake.

**Bachao:**
- Yeh alag config hai jo kabhi deploy nahi hoti.
- Yeh sirf `localhost` aur `127.0.0.1` se aane wali requests qabool karta hai, baaqi sab ko 403.
- Production `wrangler.jsonc` aur `src/index.ts` mein koi bypass nahi.

## DD-17: Query normalization lazmi

**Faisla:** har query upstream ko bhejne se pehle normalize hogi:
- aerab hatana;
- ي→ی aur ك→ک;
- tatweel aur nishanat hatana.

**Wajah:** test mein pata chala ke upstream Elasticsearch khud normalize nahi karta:

| Query | Nateeje |
|---|---|
| "عَزَّوَجَلَّ" | 0 |
| "عزوجل" | 37 |
| "مفتي" (Arabic ي) | 0 |
| "مفتی" | 62 |

**Natija / qeemat:** agar kabhi koi aerab wala lafz zaroori ho to woh hamesha hat jayega. Yeh qabil-e-qubool hai, kyunke log aam taur par aerab ke baghair hi likhte hain.

## DD-18: Website ka visual design (2026-12-15)

- **Faisla:** layout Phase 4 wala sada layout hi hai. whatsapp.com se sirf do cheezein li hain: rang (cream `#fcf5eb`, ink `#111b21`, green `#25d366`, mint `#d9fdd3`) aur pill buttons ink outline ke saath. Sirf light palette.
- **Hover:** button, menu link aur text link ka hover bhi whatsapp.com wala hai (`globals.css`: `.btn::after`, `.nav-link`, `.link`). Timing un ki CSS se li hai. Touch screen aur reduced-motion par button animation nahi chalti.
- **Hadd:** WhatsApp ka logo, naam, tasveerein ya icons istemal nahi hote. Is ka layout bhi copy nahi karna.
- **Zuban:** website English mein hai (user ka faisla). Kitabein aur sawalat Urdu aur English dono mein chalte hain.
- **Content:** kam se kam aur sada jumle. Marketing jumle aur features ki grid nahi.
- **Font:** Inter. Agar kabhi website par Urdu wapas aaye to Nastaliq font ke saath next/font mein `adjustFontFallback: false` lagana hoga, warna Arial ke Arabic glyphs lag jate hain.
