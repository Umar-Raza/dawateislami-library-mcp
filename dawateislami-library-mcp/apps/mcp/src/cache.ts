import type { CacheLike } from "./dawateislami/api";

/**
 * Workers Cache API wrapper (DD-06). Keys are hashed into a synthetic GET URL,
 * so POST bodies can be cached too.
 *
 * Note: on a *.workers.dev hostname the Cache API is a no-op; caching only
 * takes effect once the Worker runs on a custom domain (see docs/OPERATIONS.md).
 */
export function workersCache(): CacheLike {
	const cache = (caches as unknown as { default: Cache }).default;
	return {
		async get(key) {
			try {
				const res = await cache.match(await cacheRequest(key));
				return res ? await res.text() : null;
			} catch {
				return null;
			}
		},
		async put(key, value, ttlSeconds) {
			try {
				await cache.put(
					await cacheRequest(key),
					new Response(value, {
						headers: { "content-type": "text/plain; charset=utf-8", "cache-control": `public, max-age=${ttlSeconds}` },
					}),
				);
			} catch {
				// Caching is best-effort.
			}
		},
	};
}

async function cacheRequest(key: string): Promise<Request> {
	return new Request(`https://cache.dawateislami-library-mcp.internal/${await sha256Hex(key)}`);
}

export async function sha256Hex(s: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
