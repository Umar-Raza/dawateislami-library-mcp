import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["test/live/**/*.live.test.ts"],
		environment: "node",
		// Be gentle with the upstream server: one file, tests in sequence.
		fileParallelism: false,
	},
});
