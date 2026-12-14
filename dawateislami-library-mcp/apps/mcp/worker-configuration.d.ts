// Bindings, vars and secrets of the Dawateislami Library MCP Worker.
// Keep in sync with wrangler.jsonc and .dev.vars.example.

interface Env {
	// vars (wrangler.jsonc)
	MCP_RESOURCE: string;
	WEBSITE_URL: string;
	ALLOWED_EMAILS: string;
	RATE_LIMIT_PER_MINUTE: string;
	RATE_LIMIT_PER_DAY: string;

	// bindings
	OAUTH_KV: KVNamespace;
	USAGE_COUNTER: DurableObjectNamespace<import("./src/ratelimit").UsageCounter>;

	// secrets (wrangler secret put / .dev.vars)
	GOOGLE_CLIENT_ID: string;
	GOOGLE_CLIENT_SECRET: string;
	COOKIE_ENCRYPTION_KEY: string;
	HOSTED_DOMAIN?: string;
}

declare namespace Cloudflare {
	interface Env extends globalThis.Env {}
}
