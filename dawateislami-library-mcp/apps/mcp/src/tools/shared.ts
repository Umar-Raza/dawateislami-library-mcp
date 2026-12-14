import { env } from "cloudflare:workers";
import { getMcpAuthContext } from "agents/mcp/server";
import { z } from "zod";
import { sha256Hex, workersCache } from "../cache";
import { DawateislamiClient, InputError, UpstreamError } from "../dawateislami/api";
import { LANGUAGES } from "../dawateislami/types";
import type { Props } from "../utils";

export const VERSION = "0.1.0";

/** Free plan: 50 subrequests per request. Leave room for rate limit + cache calls. */
export const UPSTREAM_BUDGET = 40;

export const languageSchema = z
	.enum(LANGUAGES)
	.default("ur")
	.describe('Library language: "ur" (Urdu) or "en" (English). Default "ur".');

export const querySchema = z
	.string()
	.min(1)
	.max(200)
	.describe("Search words. For Urdu books write in Urdu script (e.g. نماز), not Roman Urdu. Diacritics are removed automatically.");

export const READ_ONLY = { readOnlyHint: true, openWorldHint: true, destructiveHint: false, idempotentHint: true } as const;

export function newClient(): DawateislamiClient {
	return new DawateislamiClient({
		userAgent: `DawateislamiLibraryMCP/${VERSION} (+${env.WEBSITE_URL || "unofficial"})`,
		cache: workersCache(),
	});
}

type ToolResult = { content: Array<{ type: "text"; text: string }>; isError?: boolean };

const ok = (data: unknown): ToolResult => ({ content: [{ type: "text", text: JSON.stringify(data, null, 1) }] });
const fail = (message: string): ToolResult => ({ content: [{ type: "text", text: message }], isError: true });

/**
 * Wraps every tool: rate limit per user, error mapping, one structured log line.
 * Query text is never logged (docs/OPERATIONS.md §7).
 */
export async function runTool(name: string, fn: (client: DawateislamiClient) => Promise<unknown>): Promise<ToolResult> {
	const started = Date.now();
	const props = getMcpAuthContext()?.props as Partial<Props> | undefined;
	const userId = props?.id ?? props?.email ?? "anonymous";
	const userHash = (await sha256Hex(String(userId))).slice(0, 12);
	const client = newClient();
	let status = "ok";

	try {
		const usage = await env.USAGE_COUNTER.get(env.USAGE_COUNTER.idFromName(String(userId))).hit(
			Number(env.RATE_LIMIT_PER_MINUTE) || 20,
			Number(env.RATE_LIMIT_PER_DAY) || 300,
		);
		if (!usage.ok) {
			status = `rate_limited_${usage.reason}`;
			const wait = usage.retry_after_seconds;
			const when = wait >= 120 ? `${Math.ceil(wait / 60)} minutes` : `${wait} seconds`;
			return fail(
				usage.reason === "day"
					? `Daily limit reached (${usage.limit_per_day} tool calls per day). Please try again in about ${when}.`
					: `Too many requests in one minute. Please wait ${when} and try again.`,
			);
		}

		return ok(await fn(client));
	} catch (e) {
		if (e instanceof InputError) {
			status = "input_error";
			return fail(e.message);
		}
		if (e instanceof UpstreamError) {
			status = `upstream_${e.status ?? "error"}`;
			return fail(e.message);
		}
		status = "internal_error";
		console.error(JSON.stringify({ tool: name, error: e instanceof Error ? e.stack : String(e) }));
		return fail("Internal error in the Dawateislami Library MCP server. Please try again.");
	} finally {
		console.log(
			JSON.stringify({ event: "tool_call", tool: name, user: userHash, status, ms: Date.now() - started, upstream_calls: client.upstreamCalls }),
		);
	}
}

export const CITATION_NOTE =
	"Cite every quote as: book title, page number, and the url. Quote the text; do not issue rulings (fatwa) of your own.";
