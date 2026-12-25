// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	site: 'https://jerryhan.co',
	output: 'static',
	prefetch: {
		prefetchAll: false,
		defaultStrategy: 'hover',
	},
	integrations: [
		react(),
		mdx(),
		sitemap({
			filter: (page) =>
				!page.includes('/api/') &&
				!page.endsWith('/404/') &&
				!page.endsWith('/404'),
		}),
	],
	adapter: cloudflare({
		imageService: 'compile',
	}),
	vite: {
		plugins: [tailwindcss()],
	},
});