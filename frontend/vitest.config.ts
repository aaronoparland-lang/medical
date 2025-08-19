import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
	test: {
		environment: 'jsdom',
		setupFiles: ['./vitest.setup.ts'],
		include: ['__tests__/**/*.{test,spec}.{ts,tsx}'],
		css: true,
		globals: true,
		watch: false,
		coverage: {
			provider: 'v8',
		},
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
	},
	esbuild: {
		jsx: 'automatic',
		loader: 'tsx',
	},
});