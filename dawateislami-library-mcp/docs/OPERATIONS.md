# Operations Runbook: Dawateislami Library MCP

Deploy, secrets, monitoring, aur kuch kharab ho to kya karna hai.
Design ki wajahat ke liye [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) dekhein.

## 1. Mahol (environments)

| Mahol | MCP URL | Website | Google redirect URI |
|---|---|---|---|
| Local | `http://localhost:8788/mcp` | `http://localhost:3000` | `http://localhost:8788/callback` |
| Production | `https://dawateislami-library-mcp.umardev92.workers.dev/mcp` | `https://dawateislami-library-web.umardev92.workers.dev` | `https://dawateislami-library-mcp.umardev92.workers.dev/callback` |

Baad mein custom domain lag sakta hai, misal `mcp.<domain>`. Domain badle to Google redirect URI aur `MCP_RESOURCE` dono badalne honge.

> **Cache ke liye custom domain zaroori hai:** Cloudflare ki Cache API `*.workers.dev` par kaam nahi karti (DD-06). Server is ke baghair bhi chalta hai, bas har sawal seedha Dawateislami ke server tak jata hai. Agar traffic barhe to apna domain Cloudflare par laga lein.

### Local commands

| Command | Kaam |
|---|---|
| `npm test -w apps/mcp` | Unit tests (offline, fixtures par) |
| `npm run smoke -w apps/mcp` | Live smoke test, asli dawateislami.net par |
| `npm run type-check -w apps/mcp` | TypeScript check |
| `npm run dev -w apps/mcp` | Asli server Google login ke saath, `http://localhost:8788/mcp` (`.dev.vars` mein asli Google secrets chahiye) |
| `npm run dev:noauth -w apps/mcp` | Login ke baghair, sirf local testing ke liye, `http://localhost:8789/mcp` (DD-16) |
| `npm run dev -w apps/web` | Website, Next.js dev server, `http://localhost:3000` |
| `npm run type-check -w apps/web` | `next typegen` (route types) + TypeScript check |
| `npm run lint -w apps/web` | ESLint |
| `npm run preview -w apps/web` | OpenNext build + Workers runtime mein website (`--port` na diya ho to 8787) |
| `npm run size-check -w apps/web` | OpenNext build + `wrangler deploy --dry-run`: Worker ka size (hadd 3 MiB gzip) |

## 2. Secrets aur config

**`apps/mcp` ke secrets** (`npx wrangler secret put <NAME>` se; local ke liye `apps/mcp/.dev.vars` mein, jo git mein nahi jata):

| Naam | Kya hai |
|---|---|
| `GOOGLE_CLIENT_ID` | Google Cloud ke OAuth client ki ID |
| `GOOGLE_CLIENT_SECRET` | Usi OAuth client ka secret |
| `COOKIE_ENCRYPTION_KEY` | Random 32-byte hex: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `HOSTED_DOMAIN` (optional) | Sirf ek Google Workspace domain ke users ko ijazat dene ke liye |

**`wrangler.jsonc` ke vars** (secret nahi):

| Naam | Kya hai |
|---|---|
| `MCP_RESOURCE` | Production mein deployed `/mcp` URL (local ke liye `.dev.vars` mein localhost wala). **Ghalat ho to tokens kaam nahi karenge.** |
| `ALLOWED_EMAILS` | Comma-separated emails. Khali ho to sab Google users login kar sakte hain. |
| `RATE_LIMIT_PER_MINUTE` | Default 20 |
| `RATE_LIMIT_PER_DAY` | Default 300 |

**Bindings:**

| Binding | Kya hai | Kaise banta hai |
|---|---|---|
| `OAUTH_KV` | KV namespace | `npx wrangler kv namespace create OAUTH_KV`, phir ID `wrangler.jsonc` mein |
| `USAGE_COUNTER` | Durable Object (SQLite) | Migration `wrangler.jsonc` mein |

## 3. Deploy ka tareeqa

1. `npm test` aur `npm run type-check` pass hon.
2. `npm run smoke -w apps/mcp` asli upstream par pass ho.
3. MCP server: `cd apps/mcp && npx wrangler deploy`
4. Website: `cd apps/web && npm run deploy`. MCP URL `src/lib/site.ts` mein hai (`NEXT_PUBLIC_MCP_URL` se badal sakta hai). Yeh build mein likha jata hai, is liye badalne par dobara deploy karna hoga.
5. Deploy ke baad:
   - MCP Inspector se production URL par login karein aur `search_books("نماز")` chalayein.
   - Website khol kar dekhein.

**Rollback:**
- `npx wrangler deployments list` se pichla version dekhein.
- `npx wrangler rollback <version-id>` se wapas jayein.

## 4. Monitoring

- **Cloudflare dashboard:** Workers & Pages → worker → Metrics. Requests, errors aur CPU time.
- **Logs:**
  - `wrangler.jsonc` mein `observability.enabled = true` hai, is liye logs dashboard mein milte hain.
  - Live logs: `npx wrangler tail dawateislami-library-mcp`
- **Har tool call ka log** (structured JSON):
  - `tool`, `user_id` (hash), `duration_ms`, `upstream_status`, `cache_hit`
  - Query ka text log nahi hoga (privacy).
- **Rozana dekhne wali cheezein:**
  - upstream errors ka tanasub
  - cache hit ratio
  - kitne users rate limit tak pohnche
  - free plan ki 100k requests rozana ki had ke qareeb to nahi

## 5. Masail aur hal (runbook)

| Alamat | Mumkina wajah | Kya karein |
|---|---|---|
| Sab tools par "upstream error" | Dawateislami ki site down, ya API ka URL ya format badal gaya | `curl` se upstream check karein. Format badla ho to `src/dawateislami/api.ts` theek karein aur fixtures update karein. Tab tak users ko saaf error paigham milta rahe. |
| `read_page` khali text de raha hai | Reader page ka HTML markup badal gaya | Naya page save karke fixture banayein, `reader.ts` ka selector theek karein, test chalayein. |
| Upstream 403 ya 429 | Hamari requests block ya throttle ho rahi hain | Concurrency kam karein, cache ki muddat barhayein, aur Dawateislami IT se raabta karein. Zabardasti bypass na karein. |
| Login par "Failed to fetch access token" | Google secret ghalat, ya redirect URI match nahi karta | Google Console aur secrets dobara check karein. |
| Client "invalid token / resource mismatch" | `MCP_RESOURCE` deployed URL se match nahi karta | `wrangler.jsonc` theek karke dobara deploy karein. |
| Error 1102 (CPU limit) | Bohat bara page parse ho raha hai | Parse se pehle HTML ko content wale hisse tak kaatein, ya paid plan. |
| "Too many subrequests" | `search_content` 50 ki hadd se aage chala gaya | `max_books` ki upper limit kam karein. |
| Rate limit ki shikayatein | Limit bohat kam hai | `RATE_LIMIT_*` vars barha kar deploy karein. |

## 6. Upstream ke saath achha rawaiya

- User-Agent saaf ho: `DawateislamiLibraryMCP/<version> (+<website URL>)`.
- Upstream concurrency zyada se zyada 6.
- Har call par 10 s timeout aur sirf 1 retry.
- Cache lazmi.
- Poori library ko crawl ya mirror karne wala koi tool nahi hoga.
- Dawateislami ki taraf se rukne ki darkhwast aaye to service foran band.

## 7. Privacy

- Sirf Google ka `email`, `name` aur `id` liye jate hain. Google access token tool calls mein istemal nahi hota.
- OAuth grants KV mein rehte hain, aur rozana ke counters Durable Object mein.
- Queries ka text store ya log nahi hota.
- User ki darkhwast par us ka data hataya ja sakta hai: KV grants revoke karna aur Durable Object ka data delete karna.

## 8. Kharcha

| Cheez | Free plan ki hadd | Andaza (v1, ~100 users) |
|---|---|---|
| Worker requests | 100,000 rozana | Kaafi |
| Durable Objects | Free plan ki SQLite DO limits | Kaafi |
| KV | 100k reads, 1k writes rozana | Sirf OAuth ke liye, kaafi |

Agar had paar hone lage to Workers Paid plan ($5 mahana) le lein.
