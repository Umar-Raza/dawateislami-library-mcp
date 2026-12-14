/**
 * LOCAL TESTING ONLY — never deployed.
 * Serves the same MCP server without OAuth, with a fixed fake user, so the
 * tools can be exercised end-to-end with MCP Inspector or curl:
 *
 *   npm run dev:noauth     ->  http://localhost:8789/mcp
 */
import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "../../src/server";

export { UsageCounter } from "../../src/ratelimit";

const handler = createMcpHandler(createServer, {
	authContext: { props: { id: "local-dev-user", name: "Local Dev", email: "dev@localhost" } },
});

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext) {
		const host = new URL(request.url).hostname;
		if (host !== "localhost" && host !== "127.0.0.1") return new Response("Forbidden", { status: 403 });
		return handler(request, env, ctx);
	},
};
