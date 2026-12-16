import { defineConfig } from 'vitest/config';

export default defineConfig({
	// The @/ alias from tsconfig.json, as Next.js resolves it
	resolve: { tsconfigPaths: true },
	test: {
		include: ['src/**/*.test.ts', 'scripts/**/*.test.ts', 'netlify/**/*.test.ts']
	}
});
