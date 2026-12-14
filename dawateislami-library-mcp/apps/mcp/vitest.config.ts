import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["test/**/*.test.ts"],
		// Live tests hit dawateislami.net; run them only with `npm run smoke`.
		exclude: ["test/live/**", "node_modules/**"],
		environment: "node",
	},
});
